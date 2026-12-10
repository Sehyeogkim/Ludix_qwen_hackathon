"""Grounding DINO (boxes from text) + SAM 2 (mask from a box). Models load lazily from the Hugging Face cache.

The two LIBERO cans (alphabet soup, tomato sauce) look alike to DINO tiny: asked for both names it gives the same
box to both. So cans are found with one generic "can" query, filtered by shape, and named by label colour
(tomato sauce has an orange-red label: mean R - B over the label band above ~18; alphabet soup is blue)."""
from dataclasses import dataclass

import numpy as np

DINO = "IDEA-Research/grounding-dino-tiny"
SAM = "facebook/sam2.1-hiera-small"

# object name -> text query. Names not listed are used as they are.
QUERIES = {
    "basket": "basket",
    "water bottle": "water bottle",
    "milk": "milk carton",
    "orange juice": "orange juice carton",
    "butter": "butter box",
    "cream cheese": "cream cheese box",
    "ketchup": "ketchup bottle",
    "bbq sauce": "barbecue sauce bottle",
}
CANS = ("tomato sauce", "alphabet soup")
BOX_THRESHOLD, TEXT_THRESHOLD = 0.25, 0.20
CAN_THRESHOLD = 0.15
SOUP_MIN_SCORE = 0.20      # weaker "can" boxes were the blue cream-cheese box (0.16-0.19 in LIBERO-10 task 0)
TOMATO_RB = 18.0           # label colour split between the cans (mean R - B)
MAX_AREA_FRAC = 0.5        # a box covering half the image is DINO's way of saying "not here"


@dataclass
class Detection:
    box: list              # [x0, y0, x1, y1] pixels
    score: float
    label: str


def query_for(name: str) -> str:
    n = " ".join(name.lower().split())
    return QUERIES.get(n, n)


def _label_rb(rgb, box) -> float:
    x0, y0, x1, y1 = box
    w, h = x1 - x0, y1 - y0
    band = rgb[int(y0 + 0.35 * h):int(y1 - 0.1 * h) + 1, int(x0 + 0.15 * w):int(x1 - 0.15 * w) + 1].astype(np.int32)
    return float((band[..., 0] - band[..., 2]).mean()) if band.size else 0.0


def _cover(a, b) -> float:
    """Intersection over the smaller box."""
    iw = max(0.0, min(a[2], b[2]) - max(a[0], b[0]))
    ih = max(0.0, min(a[3], b[3]) - max(a[1], b[1]))
    small = min((a[2] - a[0]) * (a[3] - a[1]), (b[2] - b[0]) * (b[3] - b[1]))
    return iw * ih / (small + 1e-9)


class Detector:
    def __init__(self, device: str | None = None):
        self.device = device
        self._m = None

    def load(self):
        if self._m is None:
            import torch
            from transformers import AutoModelForZeroShotObjectDetection, AutoProcessor, Sam2Model, Sam2Processor
            dev = self.device or ("cuda" if torch.cuda.is_available() else "mps" if torch.backends.mps.is_available() else "cpu")
            self._m = {
                "dev": dev,
                "dino_proc": AutoProcessor.from_pretrained(DINO),
                "dino": AutoModelForZeroShotObjectDetection.from_pretrained(DINO).to(dev).eval(),
                "sam_proc": Sam2Processor.from_pretrained(SAM),
                "sam": Sam2Model.from_pretrained(SAM).to(dev).eval(),
            }
        return self._m

    def _dino(self, rgb, text, box_th, text_th):
        import torch
        from PIL import Image
        m = self.load()
        img = Image.fromarray(np.ascontiguousarray(rgb))
        with torch.no_grad():
            inp = m["dino_proc"](images=img, text=text, return_tensors="pt").to(m["dev"])
            out = m["dino"](**inp)
        r = m["dino_proc"].post_process_grounded_object_detection(
            out, inp["input_ids"], threshold=box_th, text_threshold=text_th, target_sizes=[img.size[::-1]])[0]
        labels = r.get("text_labels", r.get("labels"))
        return [(b, float(s), str(l).strip()) for b, s, l in
                zip(r["boxes"].cpu().numpy().tolist(), r["scores"].cpu().numpy().tolist(), labels)]

    def mask(self, rgb, box) -> np.ndarray:
        import torch
        from PIL import Image
        m = self.load()
        with torch.no_grad():
            inp = m["sam_proc"](images=Image.fromarray(np.ascontiguousarray(rgb)), input_boxes=[[list(box)]],
                                return_tensors="pt").to(m["dev"])
            out = m["sam"](**inp, multimask_output=False)
        masks = m["sam_proc"].post_process_masks(out.pred_masks.cpu(), inp["original_sizes"])[0]
        return masks[0, 0].numpy() > 0.5

    # ---- named objects (one query for all, so the labels compete)
    def _named(self, rgb, names):
        queries = [query_for(n) for n in names]
        hits = self._dino(rgb, ". ".join(queries) + ".", BOX_THRESHOLD, TEXT_THRESHOLD)
        area = rgb.shape[0] * rgb.shape[1]
        out = {}
        for n, q in zip(names, queries):
            best = None
            for box, score, label in hits:
                if (box[2] - box[0]) * (box[3] - box[1]) > MAX_AREA_FRAC * area:
                    continue
                # DINO labels a box with the words it matched; accept only words that belong to this query alone,
                # or the whole query (a shared word such as "can" or "box" is ambiguous)
                owners = [x for x in queries if label and label in x]
                if not (label and label in q and (len(owners) == 1 or label == q)):
                    continue
                if best is None or score > best.score:
                    best = Detection(box, score, label)
            out[n] = best
        return out

    # ---- the two LIBERO cans
    def _cans(self, rgb, names, held):
        H, W = rgb.shape[:2]
        hits = sorted(self._dino(rgb, "can. tin can." if not held else "can.", CAN_THRESHOLD, CAN_THRESHOLD),
                      key=lambda h: -h[1])
        out = {n: None for n in names}
        if held:
            # a can held in the fingers: wide box at the bottom centre of the wrist image
            held = [h for h in hits if 0.25 * W < (h[0][0] + h[0][2]) / 2 < 0.75 * W
                    and h[0][3] > 0.75 * H and h[0][2] - h[0][0] > 0.15 * W]
            if held:
                box, score, _ = held[0]
                rb = _label_rb(rgb, box)
                n = "tomato sauce" if rb > TOMATO_RB else "alphabet soup"
                if n in out:
                    out[n] = Detection(box, score, f"held can rb={rb:.0f}")
            return out
        cands = []
        for box, score, _ in hits:
            w, h = box[2] - box[0], box[3] - box[1]
            if not (8 < w < 0.2 * W and 1.0 <= h / max(w, 1e-6) <= 2.3):     # upright can, or half of one behind another object
                continue
            if any(_cover(box, c[0]) > 0.6 for c in cands):
                continue
            cands.append((box, score, _label_rb(rgb, box)))
        tomato = next((c for c in cands if c[2] > TOMATO_RB), None)
        if "tomato sauce" in out and tomato:
            out["tomato sauce"] = Detection(tomato[0], tomato[1], f"can rb={tomato[2]:.0f}")
        if "alphabet soup" in out:
            soup = next((c for c in cands if c is not tomato and c[2] <= TOMATO_RB and c[1] >= SOUP_MIN_SCORE), None)
            if soup:
                out["alphabet soup"] = Detection(soup[0], soup[1], f"can rb={soup[2]:.0f}")
        return out

    def can_boxes(self, rgb, top_view: bool = True) -> list:
        """All can-like boxes, best first: [(Detection)]. From above (wrist camera) a can is a round lid, so the
        shape test is looser and the label colour is not used."""
        H, W = rgb.shape[:2]
        lo, hi, wmax = (0.7, 1.7, 0.35 * W) if top_view else (1.0, 1.7, 0.2 * W)
        out = []
        for box, score, _ in sorted(self._dino(rgb, "can. tin can.", CAN_THRESHOLD, CAN_THRESHOLD), key=lambda h: -h[1]):
            w, h = box[2] - box[0], box[3] - box[1]
            if 8 < w < wmax and lo <= h / max(w, 1e-6) <= hi and not any(_cover(box, d.box) > 0.6 for d in out):
                out.append(Detection(box, score, "can"))
        return out

    def find(self, rgb, names, held: bool = False) -> dict:
        """{name: Detection or None} for one image. held=True (wrist image, gripper closed on something): cans are
        looked for between the fingers only. With an open gripper the wrist image is searched like the front one."""
        norm = {n: " ".join(n.lower().split()) for n in names}
        cans = [n for n in names if norm[n] in CANS]
        rest = [n for n in names if n not in cans]
        out = self._named(rgb, rest) if rest else {}
        if cans:
            found = self._cans(rgb, [norm[n] for n in cans], held)
            out.update({n: found.get(norm[n]) for n in cans})
        return out
