"""Local AI-pattern checker. No API calls, no cost.

Scores each sentence 0-100 for "AI-likeness" using known tells:
stock AI phrases, em dashes, uniform sentence length, rule-of-three lists,
hedging openers and low vocabulary variety. It is a heuristic, not a
replacement for commercial detectors.
"""
import re
import statistics

AI_PHRASES = [
    "delve", "tapestry", "testament to", "in today's fast-paced", "in the realm of",
    "it's important to note", "it is important to note", "it's worth noting",
    "navigate the complexities", "ever-evolving", "ever-changing", "landscape",
    "embark on", "unlock the potential", "unleash", "elevate", "seamless",
    "seamlessly", "robust", "leverage", "harness", "pivotal", "crucial", "vital",
    "foster", "furthermore", "moreover", "additionally", "in conclusion",
    "in summary", "overall,", "ultimately,", "game-changer", "game changer",
    "cutting-edge", "transformative", "revolutionize", "revolutionized",
    "a myriad of", "plethora", "holistic", "synergy", "paramount", "meticulous",
    "meticulously", "intricate", "vibrant", "bustling", "nestled", "boasts",
    "showcasing", "underscores", "highlighting the", "serves as a",
    "stands as a", "not only", "but also", "whether you're", "look no further",
    "dive into", "dive deep", "deep dive", "rest assured", "at the end of the day",
    "when it comes to", "plays a crucial role", "plays a vital role",
    "a wide range of", "commitment to", "rich history", "unparalleled",
]

SENT_SPLIT = re.compile(r"(?<=[.!?])\s+(?=[A-Z0-9\"'(])")


def split_sentences(text: str) -> list[str]:
    text = text.strip()
    if not text:
        return []
    return [s.strip() for s in SENT_SPLIT.split(text) if s.strip()]


def _sentence_score(s: str, avg_len: float) -> tuple[int, list[str]]:
    low = s.lower()
    score = 15
    reasons = []
    hits = [p for p in AI_PHRASES if p in low]
    if hits:
        score += min(45, 18 * len(hits))
        reasons.append("AI phrases: " + ", ".join(hits[:4]))
    if "\u2014" in s or " -- " in s:
        score += 15
        reasons.append("em dash")
    words = s.split()
    n = len(words)
    if avg_len and abs(n - avg_len) < 3 and n > 12:
        score += 10
        reasons.append("same length as other sentences")
    if re.search(r"\b\w+, \w+(?: \w+)?,? and \w+", s):
        score += 8
        reasons.append("rule-of-three list")
    if re.match(r"^(additionally|furthermore|moreover|however|overall|ultimately|in conclusion)\b", low):
        score += 10
        reasons.append("formal transition opener")
    if n > 8:
        uniq = len({w.lower().strip(".,!?;:") for w in words}) / n
        if uniq < 0.6:
            score += 5
    if re.search(r"\b(I|I'm|I've|we're|you'll|don't|can't|it's|that's)\b", s):
        score -= 10
    if n < 6:
        score -= 5
    return max(0, min(100, score)), reasons


def analyze(text: str) -> dict:
    sents = split_sentences(text)
    if not sents:
        return {"overall": 0, "sentences": [], "burstiness": 0}
    lens = [len(s.split()) for s in sents]
    avg = statistics.mean(lens)
    stdev = statistics.pstdev(lens) if len(lens) > 1 else 0
    burstiness = round(stdev / avg, 2) if avg else 0
    out = []
    for s in sents:
        sc, why = _sentence_score(s, avg)
        out.append({"text": s, "score": sc, "reasons": why})
    overall = statistics.mean(x["score"] for x in out)
    # Low variation in sentence length is a strong AI signal.
    if len(sents) >= 4 and burstiness < 0.35:
        overall += 12
    elif burstiness > 0.6:
        overall -= 8
    return {
        "overall": int(max(0, min(100, overall))),
        "burstiness": burstiness,
        "sentences": out,
    }
