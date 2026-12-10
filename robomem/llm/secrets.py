"""Find the API key without ever writing it anywhere. Order: env QWEN_API_KEY, then the KEY=VALUE file named by
env QWEN_ENV_FILE (default ~/.config/qwen_hackathon/qwen.env), then ./.env (git-ignored)."""
import os
from pathlib import Path

KEY_NAME = "QWEN_API_KEY"
DEFAULT_FILE = "~/.config/qwen_hackathon/qwen.env"


def _read_kv(path: Path) -> dict:
    out = {}
    if not path.is_file():
        return out
    for raw in path.read_text().splitlines():
        line = raw.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        name, value = line.removeprefix("export ").split("=", 1)
        out[name.strip()] = value.strip().strip("'\"")
    return out


def api_key() -> str:
    if os.environ.get(KEY_NAME):
        return os.environ[KEY_NAME]
    for p in (os.environ.get("QWEN_ENV_FILE", DEFAULT_FILE), ".env"):
        val = _read_kv(Path(p).expanduser()).get(KEY_NAME)
        if val:
            return val
    raise RuntimeError(f"{KEY_NAME} not found (env, $QWEN_ENV_FILE, {DEFAULT_FILE} or ./.env)")
