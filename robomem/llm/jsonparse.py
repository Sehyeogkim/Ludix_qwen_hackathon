"""Pull one JSON object out of a model reply.

Qwen replies are not always a clean object even with response_format=json_object (qwen4-max with thinking off
ignores it): we have seen code fences, prose around the JSON, a list holding the object, and the answer split
over several objects. Every dict found, at top level or inside a top-level list, is merged left to right."""
import json

_DEC = json.JSONDecoder()


def _candidates(text: str):
    i, n = 0, len(text)
    while i < n:
        if text[i] in "{[":
            try:
                value, end = _DEC.raw_decode(text, i)
            except json.JSONDecodeError:
                i += 1
                continue
            yield value
            i = end
        else:
            i += 1


def extract_json(text: str) -> dict:
    merged, found = {}, False
    for value in _candidates(text or ""):
        items = value if isinstance(value, list) else [value]
        for item in items:
            if isinstance(item, dict):
                merged.update(item)
                found = True
    if not found:
        raise ValueError("reply has no JSON object")
    return merged
