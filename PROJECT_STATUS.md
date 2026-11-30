# PROJECT_STATUS — RC Trips (rctrips.com) 2027 trade-fair packages

_Last updated: 2026-11-30 by account A. Verify live admin before trusting IDs below._

## ⚠️ In progress / needs user decision
Both accounts uploaded the same expos in parallel on 2026-11-28 → **duplicates exist**. User has NOT yet chosen which to keep. Proposal: keep the other account's set, set account A's duplicates **Inactive** (reversible).

| Expo | Account B (keep?) | Account A duplicates |
|---|---|---|
| Canton Fair 2027 Ph1 (TF 70) | 1179–1190 | 1197, 1198, 1199, 1200, 1201, 1207 (1207 partial: package only) |
| Gulfood 2027 (TF 38) | 1173 | 1202 |
| Print South China 2027 (TF 47) | 1174–1178 | 1208 (partial) |
| SIGN China & DPES 2027 | TF 120, pkg 1192 | TF 122 (already set Inactive) |
| TIMTOS 2027 | TF 119, pkg 1191 | — |
Account B also set China Plas 1167 Inactive and renamed 1168 → "Chinaplas 2027 From Mumbai" (ask user if intended). B also added WHX Dubai 1193–1196 and GIFA 2027 (TF 121, pkgs 1203–1206) — not from the PDFs; B should document them here.

## Done (account A, verified on live site)
- APPP EXPO 2027 (TF 31, parent `appp-expo-2027`): pkgs 1160 Delhi, 1161 Mumbai, 1162 Ahmedabad, 1163 Chennai. Boarding-pass description (flat site red), accordion T&C, day headlines, both hotels active, Codex thumbs per city + text-free banner. Old APPP 2026 pkgs 191,193,195,196,197,199,202,198 still Active — user never answered whether to deactivate.
- CAC 2027 (TF 35, parent fixed to `cac-agrochem-2027`, venue NECC): updated 1015 Mumbai (now 4N5D Malaysia, ₹1,15,000), 1016 AMD, 1017 DEL, 1018 MAA (dates 22–27 Mar, Chennai country fixed); created 1164 Mumbai + Vietnam 6N7D (₹1,48,000, itin 384).
- China Plas 2027 (TF 44, parent `chinaplas-2027`, venue Shenzhen, from ₹1,08,000): created 1165–1172 (8 pkgs incl. Canton/KL/Macau combos). Prices are LAND package prices (airfare quoted separately — stated in exclusions). Only 1165 verified live; others need a verify pass.
- Trade fair fixes: Canton 70 (parent `canton-fair-china-2027`, ₹1,11,000), Gulfood 38 (`gulfood-2027`, ₹65,000), Print South China 47 (`printing-south-china-label-expo-2027`, ₹1,25,000).
- Image gen set up (Codex CLI, ChatGPT Plus). Thumbs/banners in `assets/images/`.

## Next steps (exact)
1. Ask user which duplicate set to keep; then set the losers Inactive via `tools/admin` (package status: `admin/category/list` select `changeStatus(value,id)`).
2. Run `node tools/admin/verify.js tradefair/itinerary/<slug>` for 1166–1172 (expect: ticket, days, hotels:2+, flights, terms accordion).
3. Air India logo missing for Print South China "with Hong Kong" flights (Wikimedia was rate-limiting) — B's versions 1177/1178 may already have it; check.
4. Canton PDF Package 4 (Macau) says "Ex Delhi" but flights are HYD — confirm with user.
5. Gulfood PDF: price is "land package ₹65,000" but inclusions mention Emirates airfare — confirm with user.

## How the site works (learned the hard way)
- Flow: Trade Fair → Package (`category/package_add`, event = TF id, **parent_name must equal the TF's parent_name**, else the TF list card doesn't link to the packages) → Itinerary → Flight → Hotel.
- Card title on the TF group page = package name text after the first "-" (bug drops 1st char if no space). Names without "-" show in full.
- Itinerary day shows on site only with **description + image**. Headline = `<ul><strong class="text-muted">DATE – TITLE</strong><br> line<br> line </ul>`.
- Inclusion/Exclusion: one item per line; the site also splits on "." → no inner dots (write "ie", "INR" not "i.e.", "Rs.").
- Visa field: items separated by `//`.
- Terms: Bootstrap accordion HTML (`#travelAccordion`), see `tools/admin/lib.py:terms`.
- Hotel description: `<li><i class="bi ..."></i><strong>Label:</strong> text</li>`; first `<li>` = card summary. `★` breaks (saved as "?") → write "5 Star".
- **Each hotel is a separate record with its own status, saved INACTIVE.** Admin list shows only one status per package → activate every record (`POST admin/hotels/status id=<hotelId>&newStatus=1`; new records are sequential from the id in the list row). Verify with public page `id="hotelCarousel<id>"` count.
- Admin pages load jQuery/summernote/select2 from blocked CDNs → `tools/admin/common.js` stubs them (local jQuery copy).
- Description design approved by user: "boarding pass", **flat** site colors (#b1252b), no gradients/gold (user called gradient versions "AI slop").
- Image specs: package thumb 740×450, banner 1500×600 (text-free), airline logo 300×100 PNG.

## Tools (`tools/admin/`)
- `engine.js spec.json [index]` — create-or-update package + itinerary + flight + hotels; records new IDs back into the spec.
- `specs/*.py` — per-expo data builders (paths point to account A's scratchpad; edit `B=` / asset paths before reuse).
- `verify.js`, `inspect.js <pkgIds>`, `existing.js` (dump TF/pkg/itin lists), `tfupd.js <id> '<json>'`, `tfadd.js`, `grab.js` (download site images), `svg2png.js`.
- Source brochure text (pdftotext, bank details removed): `docs/source_pdfs/*.txt`. Original PDFs are NOT in git (contain bank details/QR) — ask user if images from them are needed. Full history, decisions, user preferences, open questions: `docs/HISTORY.md`.

## Task history
- 2026-11-28 A: audited admin flow; APPP 2027 uploaded + redesigned; CAC 2027 updated/created; China Plas 2027 created; TF fixes; Codex image setup.
- 2026-11-28 B: (inferred from admin) Gulfood, Print South China, Canton, TIMTOS, SIGN/DPES, WHX, GIFA packages created. B: please add details.
- 2026-11-30 A: repo set up as shared memory (this file, CLAUDE.md, tools, images). Duplicates found, uploads stopped, awaiting user decision.
- 2026-11-30 A: added `docs/HISTORY.md` (full log + decisions) and brochure text extracts.
