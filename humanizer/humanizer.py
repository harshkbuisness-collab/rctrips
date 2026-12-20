"""Rewrites AI-sounding text so it reads like a person wrote it.

Two ways to reach Claude:
- "cli" (default when no API key): uses Claude Code on this computer, which is
  signed in to your Claude subscription. No API key or extra cost.
- "api": uses an Anthropic API key from ANTHROPIC_API_KEY or api_key.txt.
"""
from concurrent.futures import ThreadPoolExecutor
import os
import shutil
import subprocess
import tempfile
from pathlib import Path

_key_file = Path(__file__).with_name("api_key.txt")
if not os.environ.get("ANTHROPIC_API_KEY") and _key_file.exists():
    os.environ["ANTHROPIC_API_KEY"] = _key_file.read_text().strip()

MODEL = "claude-opus-5-5"
BACKEND = "api" if os.environ.get("ANTHROPIC_API_KEY") else "cli"
CLAUDE_BIN = shutil.which("claude")
_client = None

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

SYSTEM = """You rewrite text so that it reads as written by an ordinary person, not by an AI model. You keep every fact, number, name, technical term and the overall meaning, but you rebuild the wording completely.

How to rewrite:
1. Rebuild every sentence from scratch. Change how each sentence starts, change its structure (swap clause order, switch between active and passive voice, turn a verb into a noun phrase or the reverse), and reorder ideas inside a paragraph where it still reads logically. Merge two short sentences into one, or split a long one, in different places than the original.
2. Never copy a run of four or more words from the original, except names, titles, quotes and fixed terms (for example "marketing mix" or "Burj Khalifa").
3. Change the wording of headings too, keeping the same formatting marks.
4. Write the way a competent but ordinary human writes: plain, a little uneven, sometimes slightly wordy or formal ("in order to", "one's", "with regard to", "for the most part"), sometimes using a less common but correct word. Do not polish it into perfect flowing prose. Sentence lengths should vary a lot.
5. Do NOT use the typical tricks of AI "humanizers": no "Put simply", "In simple terms", "Honestly", "Here's the thing", "actually", "really", rhetorical questions, dramatic one-word sentences, or talking to the reader as "you" (unless the tone is casual or blog).
6. Do NOT use typical AI vocabulary: delve, tapestry, testament, realm, landscape, embark, unlock, unleash, elevate, seamless, seamlessly, robust, leverage, harness, pivotal, crucial, vital, foster, furthermore, moreover, additionally, in conclusion, game-changer, cutting-edge, transformative, myriad, plethora, holistic, vibrant, bustling, nestled, boasts, showcasing, underscores, meticulous, unparalleled, ensure, enhance, comprehensive, navigate.
7. No em dashes. No semicolons. Avoid neat lists of three adjectives or three parallel phrases; when the original has a list, rephrase it as a sentence with uneven parts.
8. Keep roughly the same length (within about 15%) and the same paragraph breaks. Do not add new facts or opinions and do not drop key points.
9. Write in the same language as the input unless told otherwise.

Output ONLY the rewritten text, with no preface or notes."""

def _call_api(messages, effort: str) -> str:
    global _client
    import anthropic

    if _client is None:
        _client = anthropic.Anthropic()
    resp = _client.beta.messages.create(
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


def _call_cli(messages, effort: str) -> str:
    if not CLAUDE_BIN:
        raise RuntimeError(
            "Claude Code command line was not found. See README section "
            "'Install the claude command'."
        )
    # Flatten the conversation into one prompt for a single headless run.
    parts = []
    for m in messages:
        tag = "PREVIOUS DRAFT" if m["role"] == "assistant" else "INSTRUCTIONS"
        parts.append(f"[{tag}]\n{m['content']}")
    prompt = "\n\n".join(parts)
    cmd = [
        CLAUDE_BIN, "-p",
        "--system-prompt", SYSTEM,
        "--tools", "",
        "--strict-mcp-config",
        "--no-session-persistence",
        "--output-format", "text",
        "--effort", effort,
    ]
    with tempfile.TemporaryDirectory() as empty_dir:  # no project files in reach
        r = subprocess.run(
            cmd, input=prompt, capture_output=True, text=True,
            encoding="utf-8", cwd=empty_dir, timeout=600,
        )
    if r.returncode != 0:
        msg = (r.stderr or r.stdout).strip()[-400:]
        if "login" in msg.lower() or "auth" in msg.lower():
            msg = "Claude Code is not signed in. Open a terminal, run: claude  then type /login"
        raise RuntimeError(msg or "Claude Code failed.")
    return r.stdout.strip()


def _call(messages, effort: str) -> str:
    return _call_api(messages, effort) if BACKEND == "api" else _call_cli(messages, effort)


def _rewrite(text: str, tone: str, language: str, alt: int) -> str:
    tone_desc = TONES.get(tone, TONES["standard"])
    lang = "" if language in ("", "auto") else f"\nWrite the output in {language}."
    variety = "" if alt == 0 else (
        f"\nThis is alternative version #{alt + 1}: use clearly different sentence "
        "structures and word choices from a typical rewrite."
    )
    user = f"Tone: {tone_desc}{lang}{variety}\n\nText to rewrite:\n<text>\n{text}\n</text>"
    return _call([{"role": "user", "content": user}], "low")


def _split(text: str) -> list[str]:
    return [p.strip() for p in text.strip().split("\n\n") if p.strip()]


def _enhanced_paragraph(p: str, tone: str, language: str, seed: int) -> str:
    """Detector-guided loop: make 3 rewrites, keep the most human one, repeat up to 3 rounds."""
    import ai_detector

    if len(p.split()) < 12:  # headings and short lines: one rewrite is enough
        return _rewrite(p, tone, language, seed)
    best, best_score, cur = p, ai_detector.ai_prob(p), p
    for rnd in range(3):
        alts = [seed * 3 + i for i in range(3)]
        with ThreadPoolExecutor(max_workers=3) as pool:
            cands = list(pool.map(lambda a: _rewrite(cur, tone, language, a), alts))
        for c in cands:
            sc = ai_detector.ai_prob(c)
            if sc < best_score:
                best, best_score = c, sc
        if best_score < 0.3:
            break
        cur = best
    return best


def humanize_one(text: str, tone: str, language: str, enhanced: bool, seed: int) -> str:
    if not enhanced:
        return _rewrite(text, tone, language, seed)
    import ai_detector

    if not ai_detector.available():
        raise RuntimeError("Enhanced mode needs the local AI detector. Run the launcher again to install it.")
    return "\n\n".join(_enhanced_paragraph(p, tone, language, seed) for p in _split(text))


def humanize(text: str, tone="standard", language="auto", enhanced=False, variations=1) -> list[str]:
    variations = max(1, min(5, int(variations)))
    workers = 1 if enhanced else min(variations, 3)  # enhanced already runs 3 rewrites at once
    with ThreadPoolExecutor(max_workers=workers) as pool:
        futs = [pool.submit(humanize_one, text, tone, language, enhanced, i) for i in range(variations)]
        return [f.result() for f in futs]
