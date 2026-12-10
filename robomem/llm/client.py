"""Small chat client for Qwen's OpenAI-compatible endpoint, with cost accounting and a JSON-answer helper."""
import base64
import io
import json
import time
import urllib.error
import urllib.request
from dataclasses import dataclass, field

from .jsonparse import extract_json
from .ledger import CostLedger
from .models import ModelSpec
from .secrets import api_key


@dataclass
class Reply:
    text: str
    reasoning: str
    prompt_tokens: int
    completion_tokens: int
    usd: float
    seconds: float
    raw: dict = field(repr=False, default_factory=dict)


def image_part(image, fmt="png") -> dict:
    """An image message part from PNG/JPEG bytes or an HxWx3 uint8 array."""
    if not isinstance(image, (bytes, bytearray)):
        from PIL import Image
        buf = io.BytesIO()
        Image.fromarray(image).save(buf, format=fmt.upper())
        image = buf.getvalue()
    b64 = base64.b64encode(image).decode()
    return {"type": "image_url", "image_url": {"url": f"data:image/{fmt};base64,{b64}"}}


class QwenClient:
    def __init__(self, spec: ModelSpec, ledger: CostLedger | None = None, timeout_s: float = 180, retries: int = 2):
        self.spec = spec
        self.ledger = ledger or CostLedger()
        self.timeout_s = timeout_s
        self.retries = retries

    def _post(self, body: dict) -> dict:
        req = urllib.request.Request(
            self.spec.base_url.rstrip("/") + "/chat/completions",
            data=json.dumps(body).encode(),
            headers={"Authorization": f"Bearer {api_key()}", "Content-Type": "application/json"},
        )
        err = None
        for attempt in range(self.retries + 1):
            try:
                with urllib.request.urlopen(req, timeout=self.timeout_s) as r:
                    return json.loads(r.read())
            except urllib.error.HTTPError as e:
                msg = e.read()[:300].decode("utf-8", "replace")
                err = RuntimeError(f"HTTP {e.code} from {self.spec.model}: {msg}")
                if e.code not in (429, 500, 502, 503, 504):
                    break
            except (urllib.error.URLError, TimeoutError) as e:
                err = RuntimeError(f"network error from {self.spec.model}: {e}")
            time.sleep(2 * (attempt + 1))
        raise err

    def ask(self, messages: list, tag: str = "", json_mode: bool = False, **overrides) -> Reply:
        self.ledger.check()
        body = {"model": self.spec.model, "messages": messages, **self.spec.params, **overrides}
        if json_mode:
            body["response_format"] = {"type": "json_object"}
        t0 = time.time()
        data = self._post(body)
        secs = time.time() - t0
        usage = data.get("usage") or {}
        pt, ct = int(usage.get("prompt_tokens") or 0), int(usage.get("completion_tokens") or 0)
        usd = (pt * self.spec.usd_in_per_m + ct * self.spec.usd_out_per_m) / 1e6
        self.ledger.add(role=self.spec.role, model=self.spec.model, tag=tag, prompt_tokens=pt,
                        completion_tokens=ct, usd=round(usd, 7), seconds=round(secs, 2))
        msg = (data.get("choices") or [{}])[0].get("message") or {}
        return Reply(msg.get("content") or "", msg.get("reasoning_content") or "", pt, ct, usd, secs, data)

    def ask_json(self, messages: list, check=None, tag: str = "", tries: int = 2):
        """(object, replies). `check(obj)` may raise to reject an answer; the error is sent back once for a fix."""
        replies = []
        for _ in range(tries):
            rep = self.ask(messages, tag=tag, json_mode=True)
            replies.append(rep)
            try:
                obj = extract_json(rep.text)
                return (check(obj) if check else obj), replies
            except Exception as e:  # noqa: BLE001 - any rejection is fed back to the model
                messages = messages + [
                    {"role": "assistant", "content": rep.text},
                    {"role": "user", "content": f"That answer was rejected: {e}. Reply with only the corrected JSON object."},
                ]
        raise ValueError(f"{self.spec.model}: no valid JSON after {tries} tries; last reply {replies[-1].text[:300]!r}")
