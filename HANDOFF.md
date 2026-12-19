# HANDOFF — rctrips.com work (updated 2026-12-19, re-checked)

Start here in a new Claude account:
1. `git clone` this repo, `git checkout claude/shared-memory`, `git pull`.
2. Read `CLAUDE.md`, this file, then `PROJECT_STATUS.md` (History, newest first).
3. Admin login: `RC_USER=<from owner> RC_PASS=<from owner> RC_WORKDIR=/tmp/rc/ bash tools/admin/login.sh` (credentials come from the owner and are never committed). The session expires often: re-run login right before every admin script. Signs it expired: posts return 200 instead of 303, or forms come back empty.
4. Reply style the owner wants: short, English by default (Hindi/Hinglish only when asked), WhatsApp-ready messages, Excel for lists.

## Site facts
- CodeIgniter admin. Fair listing = /tradefair/package/<slug> (packages whose parent_name = slug). Package page = /<slug from package name> (/tradefair/itinerary/<slug> 301s there).
- Listing <title> = first package's seo_title + " - " + seo_sub_title.
- RULE: when a fair gets packages, set fair parent_name = slug (homepage card links to listing).
- Admin endpoints: category/package_update/{pid}, itinerary/itinerary_update/{iid}, hotels/update/{pid}, tradefair/tradefair_update/{fid}; status: category/updateStatus, itinerary/updateStatus, flight/status, tradefair/updateStatus.
- Build tools: tools/admin/mk.py (mk.build(spec) creates pkg+itinerary+hotel+flight; reuses a package with the same name → check for duplicates), regroup.py (city grouping), specs/*.py (one per fair update).
- Banner rules: logo red #C1373B, no people in generated images; owner-supplied banners used as-is. Images via Codex CLI only (see CLAUDE.md), never an OpenAI API key.

## Google Search Console / Analytics
- Apps Script: tools/gsc-apps-script (menu "GSC": 1 export, 2 Inspect URLs, 3 Health check). Writes to owner sheet 1zRmnMe09Rsw8bkIYdKmqo1wT-9fXC77Yh_YSdCubYw8.
- Read tabs as CSV: https://docs.google.com/spreadsheets/d/<id>/gviz/tq?tqx=out:csv&sheet=<tab> (missing tab returns first sheet).
- Latest findings (16 Dec): weekly clicks 105 → 244; keyEvents 0 (form_submit inflated by "View" card forms); /hotel-equipment-guangzhou-2026 gets ~545 WhatsApp sessions but 404s; WhatsApp broadcast 1,050 sessions, 13% engaged.
- Tracking: GTM-WNLLHVKK (all pages) + GTM-WHJHLLTN (homepage only, duplicate). Site pushes dataLayer 'form_submission_success' on enquiry popups. Plan: GTM → GA4 event generate_lead → mark as key event. Homepage misfires it on destination dropdown; contact page fires nothing.

## Deliverables
All files sent to the owner are in `handoff/deliver/` (redirect sheets, sitemap.xml 88 URLs, 404 designs 1–5, blog/404 pages, developer emails, tracking links).
- Latest: `handoff/deliver/RCTrips_Tracking_Links_Canton_GIFA_TIMTOS.xlsx` — 24 UTM links (utm_source=whatsapp&utm_medium=broadcast&utm_campaign=<fair>_2027&utm_content=<pkg id>).

## OPEN — developer (re-checked 2026-12-19)
DONE: 81 CMEF/Glass/CPHI redirects (81/81 OK), real 404 (/abcxyz-test, /blogs), sitemap.xml live (88 URLs), single domain.
1. /blog <-> /blog/ redirect loop still there (301 back and forth).
2. Redirect /hotel-equipment-guangzhou-2026 -> /trade-fair/list (still 404, ~545 WhatsApp visits).
3. REMOVE wrong redirects that hijack LIVE packages (301 to listing): /canton-fair-2027-phase-1-from-mumbai (1185), -from-ahmedabad (1188), -from-delhi-with-shenzhen-market-tour-5n6d (1189). Also check cac-agrochem-2027-from-mumbai, chinaplas-2027-from-delhi-5n6d, printing-south-china-2027-from-delhi-with-hong-kong.
4. Tracking: homepage dataLayer misfire (destination dropdown), contact page sends no event, duplicate GTM container. GA4 key events = 0.

## OPEN — waiting on owner
- Pick 404 design (handoff/deliver/404_Option1..5).
- Who manages GTM?
- 2027 coming-soon pages for top old fairs (Automechanika Shanghai, ITMA Asia, Medica, Interpack, Bearing Expo, Automechanika Frankfurt, ASGA, SNEC)?
- Hotel Equipment 2027 page vs redirect.
- Run "GSC → 2. Inspect URLs"; delete old www sitemaps in GSC.
- Whether to send the developer message for item 5 above (last question asked).
