"""LIBERO-10 arm with SmolVLA, through LeRobot's LIBERO environment.

What the agent side may read: camera views (RGB-D + calibration), end-effector position, gripper width, step count.
`success()` reads the simulator's goal predicates and is for scoring only.

Run with MUJOCO_GL=cgl (macOS) and LIBERO_CONFIG_PATH pointing at a LIBERO config, stdin closed."""
import os
import random
import time
from pathlib import Path

import numpy as np

from .cameras import views as render_views

SUITE = "libero_10"
HORIZON = 520             # control steps per episode (20 Hz)
POS_SCALE = 0.05          # OSC_POSE: action 1.0 moves the position target 5 cm
OPEN, CLOSE = -1.0, 1.0
SMOLVLA_REPO = "lerobot/smolvla_libero"
SMOLVLA_REV = "a24f1f380461b665158d52acd140152c79e8b36d"
RENAME = {"observation.images.image": "observation.images.camera1",
          "observation.images.image2": "observation.images.camera2"}


class HorizonReached(BaseException):
    """Raised by step() at the step limit (BaseException so skill code cannot swallow it)."""


class LiberoArm:
    def __init__(self, device=None, policy_dir=None, keep_states=True):
        import torch
        from lerobot.configs.policies import PreTrainedConfig
        from lerobot.envs.factory import make_env_config, make_env_pre_post_processors
        from lerobot.policies import make_policy, make_pre_post_processors
        self.torch = torch
        self.device = device or ("cuda" if torch.cuda.is_available() else "mps" if torch.backends.mps.is_available() else "cpu")
        pdir = policy_dir or os.environ.get("SMOLVLA_DIR")
        if not pdir:
            from huggingface_hub import snapshot_download
            pdir = snapshot_download(SMOLVLA_REPO, revision=SMOLVLA_REV)
        env_cfg = make_env_config("libero", task=SUITE)
        cfg = PreTrainedConfig.from_pretrained(pdir)
        cfg.pretrained_path, cfg.device = pdir, self.device
        self.policy = make_policy(cfg, env_cfg=env_cfg, rename_map=RENAME)
        self.policy.eval()
        self.pre, self.post = make_pre_post_processors(policy_cfg=cfg, pretrained_path=pdir, preprocessor_overrides={
            "device_processor": {"device": self.device}, "rename_observations_processor": {"rename_map": RENAME}})
        self.env_pre, self.env_post = make_env_pre_post_processors(env_cfg=env_cfg, policy_cfg=cfg)
        self.envs = {}
        self.keep_states = keep_states

    # ------------------------------------------------------------ episode
    def reset(self, task_id: int, init_id: int, seed: int | None = None) -> dict:
        from lerobot.envs.factory import make_env, make_env_config
        from lerobot.envs.utils import prepare_canonical_observation, preprocess_observation
        seed = 100000 + 100 * task_id + init_id if seed is None else seed
        if task_id not in self.envs:
            self.envs[task_id] = make_env(make_env_config("libero", task=SUITE, task_ids=[task_id]), n_envs=1,
                                          use_async_envs=False)[SUITE][task_id]
        vec = self.envs[task_id]
        vec._build()
        env = vec._envs[0]
        vec._max_steps = [10 ** 6]
        self.prep = prepare_canonical_observation if vec.metadata.get("canonical_observations") else preprocess_observation
        env.init_state_id = init_id
        random.seed(seed)
        np.random.seed(seed)
        self.torch.manual_seed(seed)
        self.obs, _ = vec.reset(seed=[seed])
        self.vec, self.env = vec, env
        self.rs = env._env.env                     # robosuite environment
        self.rs.ignore_done = True
        self.sim = self.rs.sim
        self.task_id, self.init_id, self.seed = task_id, init_id, seed
        self.language = env.task_description
        self.steps = 0
        self.grip_cmd = OPEN
        self.states = [self.sim.get_state().flatten().copy()] if self.keep_states else []
        self.success_step = None
        return {"task": self.language, "task_id": task_id, "init_id": init_id, "seed": seed}

    def goal_objects(self) -> list:
        """Natural names of the objects and fixtures in the goal (from the task's BDDL), e.g. ['alphabet soup', 'basket']."""
        import re
        out = []
        for g in self.rs.parsed_problem["goal_state"]:
            for a in g[1:]:
                n = re.sub(r"_\d+(_.*)?$", "", a).replace("_", " ")
                if n not in out:
                    out.append(n)
        return out

    def goal_pairs(self) -> list:
        """[(object, container)] for 'In' goals, natural names."""
        import re
        nat = lambda a: re.sub(r"_\d+(_.*)?$", "", a).replace("_", " ")
        return [(nat(g[1]), nat(g[2])) for g in self.rs.parsed_problem["goal_state"] if g[0].lower() == "in"]

    # ------------------------------------------------------------ proprioception
    def eef(self) -> np.ndarray:
        r = self.rs.robots[0]
        site = r.eef_site_id["right"] if isinstance(r.eef_site_id, dict) else r.eef_site_id
        return np.array(self.sim.data.site_xpos[site])

    def gripper_width(self) -> float:
        r = self.rs.robots[0]
        idx = r._ref_gripper_joint_pos_indexes
        idx = idx["right"] if isinstance(idx, dict) else idx
        q = self.sim.data.qpos[idx]
        return float(q[0] - q[1])

    def views(self, which=("front", "wrist")) -> dict:
        return render_views(self.sim, which)

    def steps_left(self) -> int:
        return HORIZON - self.steps

    # ------------------------------------------------------------ scoring only
    def success(self) -> bool:
        return bool(self.rs._check_success())

    # ------------------------------------------------------------ control
    def step(self, action):
        if self.steps >= HORIZON:
            raise HorizonReached()
        a = np.clip(np.asarray(action, np.float64), -1, 1)
        self.obs, *_ = self.vec.step(a[None].astype(np.float32))
        self.steps += 1
        if self.keep_states:
            self.states.append(self.sim.get_state().flatten().copy())
        if self.success_step is None and self.success():
            self.success_step = self.steps

    def servo(self, target, max_steps=100, tol=0.01, on_step=None) -> dict:
        """Proportional control of the end-effector position (orientation and gripper held). Stops early when there
        is no progress for 10 steps (blocked)."""
        target = np.asarray(target, float)
        best, stuck, blocked = 9.0, 0, False
        for _ in range(int(max_steps)):
            err = target - self.eef()
            d = float(np.linalg.norm(err))
            if d < tol:
                break
            if d < best - 0.002:
                best, stuck = d, 0
            else:
                stuck += 1
                if stuck >= 10:
                    blocked = True
                    break
            a = np.zeros(7)
            a[:3] = np.clip(err / POS_SCALE, -1, 1)
            a[6] = self.grip_cmd
            self.step(a)
            if on_step:
                on_step()
        err = float(np.linalg.norm(target - self.eef()))
        return {"reached": err < 2 * tol, "err_m": round(err, 4), "blocked": blocked and err >= 2 * tol}

    def gripper(self, cmd, steps=15, on_step=None):
        self.grip_cmd = cmd
        for _ in range(steps):
            a = np.zeros(7)
            a[6] = cmd
            self.step(a)
            if on_step:
                on_step()

    def vla(self, text, max_steps=150, stop=None, on_step=None) -> dict:
        """SmolVLA with this instruction for up to max_steps control steps. stop(): optional early-stop test."""
        from lerobot.utils.constants import ACTION
        self.policy.reset()
        n = 0
        for n in range(1, int(max_steps) + 1):
            o = self.prep(self.obs)
            o["task"] = [text]
            o = self.pre(self.env_pre(o))
            with self.torch.inference_mode():
                a = self.policy.select_action(o)
            a = self.env_post({ACTION: self.post(a)})[ACTION].to("cpu").numpy().astype(np.float64)[0]
            self.grip_cmd = float(np.sign(a[6])) or self.grip_cmd
            self.step(a)
            if on_step:
                on_step()
            if stop and stop():
                break
        return {"steps": n}

    def save_states(self, path) -> str | None:
        if not self.states:
            return None
        m = self.sim.model
        np.savez_compressed(path, sim_state=np.stack(self.states), task_id=self.task_id, init_id=self.init_id,
                            seed=self.seed, language=self.language, nq=int(m.nq), nv=int(m.nv), fps=20,
                            success_step=-1 if self.success_step is None else self.success_step)
        return str(path)
