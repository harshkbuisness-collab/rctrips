# How writehuman.ai works (public recon, 2026-12-20)

Method: loaded the public site in a headless browser, recorded network calls, and read the public JavaScript bundles. No login, no private API calls.

- Stack: Next.js on Vercel, Supabase (storage/auth), Stripe billing, Sentry monitoring.
- Humanize flow: browser `POST /api/humanize` with JSON
  `{text, tone, language?, enhanced, numberOfVariations, sequenceId, priorRephraseId?}`.
  Response streams as NDJSON; result field `humanized_text`, plus `rephrase_id` and usage.
  Helper calls: `/api/humanize/session`, `/prepare`, `/verify` (bot check), `/observe`, `/api/usage?tool=humanizer`.
- Tones: standard, professional, academic, blog, casual, creative, scientific, technical.
- Two models: "Standard" and "Enhanced". 40+ languages, auto-detect.
- Detector: per-sentence AI probability, "under 40% reads human".
- Plans: Free 250 words/3 requests, Basic 600 words/2 variations, Pro 1,200/3, Ultra 3,000/5.
- The actual rewriting model runs on their server and is not visible from outside. It cannot be copied; this tool rebuilds the same behaviour with Claude.

## What this in-house version copies
| WriteHuman feature | RC Humanizer |
|---|---|
| Tones | Same 8 + marketing |
| Standard / Enhanced | Standard = 1 pass (low effort); Enhanced = rewrite + self-review pass (high effort) |
| Variations | 1 to 5, run in parallel |
| Language | Auto or chosen |
| Per-sentence detector | Local free heuristic checker (`detector.py`) with colour highlights |
| Word limits | `MAX_WORDS` setting (default 3,000) |
