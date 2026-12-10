"""Utility of a recovery, from measured outcomes only.

own = 0.6 * recovered + 0.3 * task finished + 0.1 * speed, speed = 1 - min(t, 30 s) / 30 s (0 if not recovered).
Per situation and pattern the rates are shrunk toward the parent level: (k + 5 * prior) / (n + 5)."""
import statistics
from collections import defaultdict

W_RECOVER, W_FINISH, W_SPEED = 0.6, 0.3, 0.1
SPEED_CAP_S = 30.0
SHRINK = 5.0
MIN_GROUP = 8
LEVELS = ("L1", "L2", "L3", "L4")


def speed(seconds) -> float:
    return 0.0 if seconds is None else max(0.0, 1.0 - min(float(seconds), SPEED_CAP_S) / SPEED_CAP_S)


def own_score(recovered, finished, seconds) -> float:
    return W_RECOVER * bool(recovered) + W_FINISH * bool(finished) + W_SPEED * (speed(seconds) if recovered else 0.0)


def _shrink(k, n, prior):
    return (k + SHRINK * prior) / (n + SHRINK)


def _parent(key, level):
    p = key.split("|")
    return {"L1": "|".join(p[:3]), "L2": "|".join(p[1:3]), "L3": p[0]}.get(level)


class Tally:
    def __init__(self):
        self.n = self.rec = self.fin = 0
        self.secs = []

    def add(self, r):
        self.n += 1
        self.fin += bool(r["final_success"])
        if r["recovered"]:
            self.rec += 1
            self.secs.append(r.get("seconds_to_recover") or 0.0)


class UtilityModel:
    """Fit on recovery rows that carry keys{L1..L4}, pattern, recovered, final_success, seconds_to_recover."""

    def __init__(self, rows):
        self.sit = {lv: defaultdict(Tally) for lv in LEVELS}
        self.pat = {lv: defaultdict(Tally) for lv in LEVELS}
        total, by_pattern = Tally(), defaultdict(Tally)
        for r in rows:
            total.add(r)
            by_pattern[r["pattern"]].add(r)
            for lv in LEVELS:
                self.sit[lv][r["keys"][lv]].add(r)
                self.pat[lv][(r["keys"][lv], r["pattern"])].add(r)
        g_rec, g_fin = total.rec / max(1, total.n), total.fin / max(1, total.n)
        self.rate = {}
        for lv in reversed(LEVELS):
            for (key, pattern), t in self.pat[lv].items():
                if lv == "L4":
                    b = by_pattern[pattern]
                    p_rec, p_fin = _shrink(b.rec, b.n, g_rec), _shrink(b.fin, b.n, g_fin)
                else:
                    up = self.rate[(LEVELS[LEVELS.index(lv) + 1], _parent(key, lv), pattern)]
                    p_rec, p_fin = up["rec"], up["fin"]
                rec, fin = _shrink(t.rec, t.n, p_rec), _shrink(t.fin, t.n, p_fin)
                spd = statistics.mean(speed(s) for s in t.secs) if t.secs else 0.0
                self.rate[(lv, key, pattern)] = {"n": t.n, "k_rec": t.rec, "k_fin": t.fin, "rec": rec, "fin": fin,
                                                 "spd": spd, "u": W_RECOVER * rec + W_FINISH * fin + W_SPEED * spd}

    def level(self, keys) -> str:
        """Most specific level with enough data."""
        for lv in LEVELS:
            t = self.sit[lv].get(keys[lv])
            if t is not None and t.n >= MIN_GROUP:
                return lv
        return "L4"

    def patterns(self, level, key) -> dict:
        return {p: s for (lv, k, p), s in self.rate.items() if lv == level and k == key}
