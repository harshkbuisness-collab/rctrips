# Canton Fair 2027 — Meta Ads campaign (landing page + creatives)

Work done 2026-11-30 to 2026-12-02 (Claude, Meta ads account 1556926605150418).

## Folders
| Folder | What |
|---|---|
| `landing/` | **Live-ready landing page** (`index.html`, `img/`, `media/`, `apps-script/Code.gs`, `SETUP.md`). Form on top, cinematic video hero, RC Trips branding. |
| `landing-versions/` | Earlier page versions v1–v6 (kept for reference). |
| `creatives/final-3phases/` | **CURRENT ad creatives (18)**: all 3 phases, single price ₹1,18,000, RC Trips gold-tab logo, phone + website + email on every creative. |
| `creatives/phase1-rctrips-logo/` | Same 18, Phase 1 only (₹1,11,000) with RC Trips logo — superseded. |
| `creatives/phase1-redcarpet-logo/` | Older set with Red Carpet square logo — superseded. |
| `creatives/codex-drafts/` | First Codex-generated drafts and AI background images (not used in ads). |
| `creatives/removed-17-22/` | 6 creatives removed from the final list on owner's request. |
| `previews/` | Scroll videos of the landing page (desktop, mobile). |
| `source-pdfs/` | Package brochures: Phase 1, Phase 1 R1, Phase 2. |

## Landing page
- Form (3 steps) → Google Sheet **"Canton Fair 2027 Landing Page Leads"** (`1oYu_QfjTb3F2nyCqIcgydj-xS_EospaP1j_dRV5x8a8`, tab `Leads`) via Apps Script web app (URL in `index.html` → `RC_CONFIG.SCRIPT_URL`).
- Saves a **Partial** row after step 1, updates to **Complete** with lead score (HOT/WARM/COLD).
- After submit, opens WhatsApp (+91 72900 12474) pre-filled with all form answers + Lead ID.
- `?angle=visa|b2b` changes the headline to match the ad. UTM params saved to the sheet.
- Meta Pixel: set `RC_CONFIG.PIXEL_ID` (empty now).
- Status: sent to developer to host at `rctrips.com/canton-fair-2027/` (URL pending).
- **TODO:** page still says Phase 1 / ₹1,11,000 → update to 3 phases + ₹1,18,000 and add a "Which phase?" question to the form.

## Pricing rule (owner decision 2026-12-02)
One price on all ads: **₹1,18,000** (Cathay Pacific ex Delhi, same in Phase 1 and Phase 2). Not the cheapest fare on purpose.
- Phase 1: 15–19 Apr 2027 · Phase 2: 23–27 Apr 2027 · Phase 3: 1–5 May 2027 (no package yet, no price shown).

## Brochure errors found (owner to fix)
- Phase 1 R1, Pkg 2 Day 5 says "19th Oct'2026" (should be 19 Apr 2027).
- Phase 1 R1, Pkg 4 says "Ex DEL" but flights are from HYD.
- Phase 2, both packages: Day 1 date blank. Pkg 1 prices "I/II - Ex DEL" missing airline names.

## Rules followed
- No "4★/5★" (hotel is 4★ only), no fake phone numbers / BNPL logos, no visa guarantee wording.
- Logo: official RC Trips logo from rctrips.com (`TRIPS` text recoloured dark for white tab); never stretched.
