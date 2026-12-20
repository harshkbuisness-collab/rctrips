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
    with ThreadPoolExecutor(max_workers=min(variations, 3)) as pool:
        futs = [pool.submit(humanize_one, text, tone, language, enhanced, i) for i in range(variations)]
        return [f.result() for f in futs]
