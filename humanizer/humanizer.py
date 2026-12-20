"""Rewrites AI-sounding text so it reads like a person wrote it (Claude API)."""
from concurrent.futures import ThreadPoolExecutor

import os
from pathlib import Path

import anthropic

_key_file = Path(__file__).with_name("api_key.txt")
if not os.environ.get("ANTHROPIC_API_KEY") and _key_file.exists():
    os.environ["ANTHROPIC_API_KEY"] = _key_file.read_text().strip()

MODEL = "claude-opus-5-5"
client = anthropic.Anthropic()  # reads ANTHROPIC_API_KEY or an `ant auth login` profile

TONES = {
    "standard": "Neutral, clear, everyday writing.",
    "professional": "Polished business writing. Confident, direct, no fluff.",
    "academic": "Formal academic register, precise wording, measured claims, but natural rhythm.",
    "blog": "Conversational blog voice. Speaks to the reader as 'you', short paragraphs.",
    "casual": "Relaxed and friendly, like a message to a friend. Contractions are fine.",
    "creative": "Vivid and expressive, varied imagery, a distinct voice.",
    "scientific": "Objective scientific style. Exact terms, cautious claims, plain structure.",
    "technical": "Technical documentation style. Precise, concrete, step-focused.",
    "marketing": "Persuasive marketing copy that sounds like a real person, not an ad template.",
}

SYSTEM = """You are an expert human editor. You rewrite text so it reads like a skilled person wrote it by hand, while keeping every fact, number, name and the original meaning.

Rules:
- Vary sentence length a lot. Mix short punchy sentences with longer ones. Avoid a steady rhythm.
- Use plain, specific words. Never use: delve, tapestry, testament, realm, landscape, embark, unlock, unleash, elevate, seamless, robust, leverage, harness, pivotal, crucial, foster, furthermore, moreover, additionally, in conclusion, game-changer, cutting-edge, transformative, myriad, plethora, holistic, vibrant, bustling, nestled, boasts, showcasing, underscores, meticulous, unparalleled.
- No em dashes. Use commas, periods or parentheses instead.
- Avoid "not only X but also Y", rule-of-three lists everywhere, and stacked transition words.
- Do not open with a summary statement or close with a generic wrap-up line.
- Allow small human touches: contractions where the tone allows, an occasional direct aside, concrete examples instead of abstract claims.
- Keep roughly the same length (within about 15%). Keep paragraph breaks.
- Do not add new facts, claims, or opinions. Do not remove key information.
- Write in the same language as the input unless told otherwise.
- Output ONLY the rewritten text. No preface, no notes, no quotes around it."""

CRITIC = """Here is your rewrite. Edit it once more. Find any sentence that still sounds machine-written (stock phrases, even rhythm, generic filler, symmetrical structure, em dashes, over-polished transitions) and fix only those. Keep the meaning and facts identical. Output ONLY the final text."""


def _call(messages, effort: str) -> str:
    resp = client.beta.messages.create(
        model=MODEL,
        max_tokens=16000,
        system=SYSTEM,
        betas=["server-side-fallback-2026-07-01"],
        fallbacks="default",
        output_config={"effort": effort},
        messages=messages,
    )
    if resp.stop_reason == "refusal":
        raise RuntimeError("The model declined this text.")
    return "".join(b.text for b in resp.content if b.type == "text").strip()


def humanize_one(text: str, tone: str, language: str, enhanced: bool, seed: int) -> str:
    tone_desc = TONES.get(tone, TONES["standard"])
    lang = "" if language in ("", "auto") else f"\nWrite the output in {language}."
    variety = "" if seed == 0 else f"\nThis is alternative version #{seed + 1}: choose noticeably different sentence structures and word choices from a typical rewrite."
    user = f"Tone: {tone_desc}{lang}{variety}\n\nText to rewrite:\n<text>\n{text}\n</text>"
    msgs = [{"role": "user", "content": user}]
    if not enhanced:
        return _call(msgs, "low")
    first = _call(msgs, "medium")
    msgs += [{"role": "assistant", "content": first}, {"role": "user", "content": CRITIC}]
    return _call(msgs, "high")


def humanize(text: str, tone="standard", language="auto", enhanced=False, variations=1) -> list[str]:
    variations = max(1, min(5, int(variations)))
    with ThreadPoolExecutor(max_workers=variations) as pool:
        futs = [pool.submit(humanize_one, text, tone, language, enhanced, i) for i in range(variations)]
        return [f.result() for f in futs]
