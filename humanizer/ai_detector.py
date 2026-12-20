"""Local AI-text detector (open-source RoBERTa model, runs on your computer, free).

Used to score each paragraph and to pick the most human-sounding rewrite.
If the model libraries are not installed, `available()` returns False and the
app falls back to the simple pattern checker in detector.py.
"""
import threading
import warnings

MODEL_ID = "fakespot-ai/roberta-base-ai-text-detection-v1"
_clf = None
_lock = threading.Lock()
_failed = False


def _load():
    global _clf, _failed
    if _clf is not None or _failed:
        return _clf
    with _lock:
        if _clf is None and not _failed:
            try:
                warnings.filterwarnings("ignore")
                from transformers import pipeline
                from transformers.utils import logging

                logging.set_verbosity_error()
                _clf = pipeline("text-classification", model=MODEL_ID, truncation=True)
            except Exception as e:  # not installed, no internet on first download, etc.
                print("Local AI detector not available:", e)
                _failed = True
    return _clf


def available() -> bool:
    return _load() is not None


def ai_prob(text: str) -> float:
    """Probability (0 to 1) that the text is AI-written."""
    clf = _load()
    if clf is None or not text.strip():
        return 0.0
    with _lock:
        r = clf(text)[0]
    return r["score"] if r["label"].lower().startswith("ai") else 1 - r["score"]


def score_text(text: str) -> dict:
    """Word-weighted AI probability over paragraphs (model reads max ~400 words at once)."""
    paras = [p for p in text.split("\n\n") if p.strip()]
    rows, total, words = [], 0.0, 0
    for p in paras:
        w = len(p.split())
        s = ai_prob(p) if w >= 12 else None  # headings / tiny lines are not scored
        rows.append({"text": p, "ai": None if s is None else round(s * 100)})
        if s is not None:
            total += s * w
            words += w
    overall = round(100 * total / words) if words else 0
    return {"overall": overall, "paragraphs": rows}
