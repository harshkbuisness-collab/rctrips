# PROJECT_STATUS — RC Trips (rctrips.com) 2027 trade-fair packages

_Last updated: 2026-11-30 (latest handoff; supersedes earlier duplicate notes). Verify live admin before trusting IDs._

## Rules (owner)
- All site work via admin https://rctrips.com/admin (creds from owner in chat, never commit).
- Images: Codex CLI only (ChatGPT login). Never OpenAI API key / api.openai.com.
- Hotel photos ONLY from each hotel's official website.
- Fair page: one card per city (Delhi/Mumbai/Chennai/Ahmedabad); extra options inside the city card.
- Priority: APPP, CAC, Chinaplas, Canton = 3; other fairs with packages = 2; coming-soon = 1.
- SIGN China & DPES = ONE fair + ONE package; only home flyers are separate.

## Admin facts
- Packages: list `/admin/category/list`, edit `/admin/category/package_update/{id}`, status `POST /admin/category/updateStatus` (id, newStatus 1/0).
- Itinerary `/admin/itinerary/itinerary_update/{iid}` — matched to package BY TITLE = package name → rename both together.
- Hotels: `/admin/hotels/update/{pkg_id}`, save `/admin/hotels/saving`; new hotels save Inactive → `POST /admin/hotels/status` (id = hotel row id, newStatus 1).
- Flights: `/admin/flight/add`, destination `"name,pid"`.
- Trade fair edit: `/admin/tradefair/tradefair_update/{id}` (thumb_image = home mini-banner, banner_image, logo).
- BUGS: category dropdowns blank on every save → always send `category_name=1`, `subcategory_name=5` (package event = `"fid,fname"`); amounts plain numbers, no commas.
- Fair page `/tradefair/package/{slug}` lists packages whose parent_name = slug.
- Codex logos blurry → leave logo area empty, paste official logo with PIL.

## Fairs (id: active packages)
| Fair | TF id | Active packages |
|---|---|---|
| APPP 2027 | 31 | 1160–1163 |
| CAC 2027 | 35 | 1015–1018, 1164 |
| Chinaplas 2027 | 44 | 1168–1172, 1165, 1166 |
| Canton 2027 | 70 | 1184–1186, 1188, 1189, 1190 |
| PSC & Label 2027 | 47 | 1174–1178 |
| Gulfood 2027 | 38 | 1173 |
| WHX Dubai 2027 | 111 | 1193–1196 |
| TIMTOS 2027 | 119 | 1191 |
| SIGN China & DPES China 2027 | 120 | 1192 |
| GIFA 2027 | 121 | 1203–1206 |
| Achema 2027 | 69 | 1209, 1210 |
| MoreFood Expo 2027 (+FME, NECC Shanghai 25–27 Feb) | 127 | 1240 Delhi ₹1,28,000 (itin 459, MU flights), 1241 Land ₹70,000 (itin 460); hotel Artyzen Taopu, single +22,500 |

Inactive: fairs 122, 123, 114, 24; packages 1197–1202, 1207, 1208, 1211, 1159, 112, 1146–1148. Duplicates resolved. Mini-banners uploaded for all active fairs.

## Pending
1. Hotel photos (owner rule: official hotel website only). Tried 2026-11-30 (A): IHG (Holiday Inn Shanghai Nanjing Rd, HIE Shenzhen North Stn) and Hilton (DoubleTree Al Jadaf) block automated access — do NOT try to bypass bot protection (classifier blocks it, and it's not allowed). No official site found for Zhongtian Meijing, THE FACE Style KL, Parkhotel Frankfurt Airport; Guangzhou Asia Intl maybe aihotel.com (unverified). → Owner must download from the official sites in a browser and send them; then upload with `hotels/update/{pkg}` (keep record order).
2. Airline logos: Etihad DONE (flight 384, GIFA, official Wikimedia SVG → `assets/airline/logo/etihad-airways-logo.png`). EVA Air DONE (flight 374, TIMTOS, official Wikimedia SVG).
3. Achema fair (TF 69) amount is 0.
4. CPhI fair 55 amount should be 110000 (needs owner OK).
5. Developer SEO email items: sitemap, blog redirect loop, soft-404, redirects, titles/H1, schema, llms.txt.
   Live check 2026-11-30: /blog <-> /blog/ 301 loop (still broken); unknown URLs return 200 (soft-404, still broken); http:// and www. return 200 with no redirect to https://rctrips.com (still broken); /llms.txt serves a blank HTML page titled " - Tour Package" (still broken); homepage has no H1 (only H2s); Canton fair page has no meta description and no JSON-LD schema; sitemap.xml OK (51 URLs, 15 fair pages for 2027), robots.txt OK; canonical tags present.
5b. **Full indexing audit done 2026-11-30 → `docs/seo/INDEX_AUDIT.md` (+ CSV).** Key: sitemap has 51 URLs, 171 live pages missing incl. ALL 2027 package pages; 51 internal links 301-hop; 4 soft-404 fair pages in sitemap; 101 pages no H1; blogs share one title. Admin-side fixes listed at end of that file (owner said: no site updates without asking).
6. SEO content plan: Canton 2027 pillar guide, then Trade Fair Calendar 2027 + PDF lead magnet.

## Leads → CRM pipeline (separate workstream)
See `docs/handoff/LEADS_CRM_HANDOFF.md` (systems, live state, open items) and code copies in `tools/leads-pipeline/`.

## Next step
Wait for owner's next task; otherwise work Pending in order.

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
- 2026-12-29: MoreFood Expo 2027 added from owner PDF: fair 127 (slug morefood-expo-2027, banner/logo card/home slide), packages 1240 Delhi + 1241 Land, itineraries 459/460, hotels, flight. Builder `tools/admin/specs/morefood_build.py`.
- 2026-12-23: Morning "CRM employee list not found" fixed: removed duplicate plGet_ from LeadPipeline.gs (CrmLoginGuard.gs version must be the only one). Owner must delete it in Apps Script too.
- 2026-11-28 A: audited admin flow; APPP 2027 uploaded + redesigned; CAC 2027 updated/created; China Plas 2027 created; TF fixes; Codex image setup.
- 2026-11-28 B: (inferred from admin) Gulfood, Print South China, Canton, TIMTOS, SIGN/DPES, WHX, GIFA packages created. B: please add details.
- 2026-11-30 A: repo set up as shared memory (this file, CLAUDE.md, tools, images). Duplicates found, uploads stopped, awaiting user decision.
- 2026-11-30 A: added `docs/HISTORY.md` (full log + decisions) and brochure text extracts.
- 2026-11-30: status rewritten from latest handoff (duplicates resolved, fair/package IDs, pending list).
- 2026-11-30: live SEO check of the developer items (results under Pending 5).
- 2026-12-02: Canton Fair 2027 Meta-ads campaign assets pushed to `campaigns/canton-2027/` (landing page + Google Sheet/WhatsApp form, 18 final creatives with all 3 phases at ₹1,18,000, earlier versions, brochures). See its README for TODOs (landing page → 3 phases; developer hosting URL pending).
- 2026-12-04: Meta ads: Audience Network turned OFF on Canton 2027 ad sets A/B/C (120251455799810633, …801520633, …802790633); targeting otherwise unchanged. Pending (owner said tomorrow): exclude existing leads (custom audience from lead list) in every campaign; Dubai Gold Flyer pause, new angles for Dubai/VN/Thailand, form-open retargeting. SOP: `docs/marketing/IG_COMPETITOR_SOP.md`. Chinaplas prompts: `campaigns/chinaplas-2027/PROMPTS.md` (awaiting ChatGPT images).
- 2026-12-04: Chinaplas 2027 Meta campaign 120251484882150633 published (2 ad sets live ₹1,500/day, RT paused till Day 8, form 2345170106325295). Details: `campaigns/chinaplas-2027/META_BUILD.md`.
- 2026-11-30 A: audited all 11 active fair logos (official marks OK). TF 120 card showed only DPES → rebuilt with official SIGN China + DPES marks (cropped from brochure cover, same file name `assets/logo/sign-china-dpes-china-2027-card.jpg`). Etihad logo on flight 384, EVA Air logo on flight 374. Added `tools/admin/flogo.js`. Hotel photo sites blocked (see Pending 1).

- 2026-11-30 A: crawled 223 URLs (`tools/seo/crawl.py`), wrote `docs/seo/INDEX_AUDIT.md` with developer + admin fix lists.
- 2026-11-30 A: analysed owner's GSC coverage export → `docs/seo/GSC_COVERAGE_2026-11-30.md` (375 indexed / 707 not; impressions -60% since Sep). Need per-reason URL exports from owner.
- 2026-11-30 A: owner sent GSC drill-downs (705 URLs) → re-checked live (`tools/seo/check_gsc.py`) → `docs/seo/GSC_FIX_PLAN_2026-11-30.md` (7 root causes, dev + admin fix lists). Security flag: public `/admin/category/package_list_using_slug` and GET-able OTP endpoints.
- 2026-11-30 A: developer email ready → `docs/seo/DEVELOPER_EMAIL.html` (security first, then 8 fixes with tests).
- 2026-11-30 A: package banner audit (`tools/admin/pkgimgs.js`): new logo+mosaic style already on APPP, CAC, Canton, PSC, Gulfood, TIMTOS, SIGN/DPES (2164x727) and WHX, GIFA, Achema (2000px, same style). **Missing: China Plas 2027 pkgs 1165,1166,1168-1172** (still old 1500x600 hall banner). Owner wants: official logo pasted (not AI), official brand colours, mosaic right.
- 2026-11-30 A: ticket descriptions now show full place names instead of airport codes (big = city, small = country / extra stop) on all 40 active 2027 packages + their itineraries (`tools/admin/ticketnames.js`). New packages: use full names in lib.py ticket too.
- 2026-12-01 A: **CAC 2027 updated to brochure R2** (`tools/admin/specs/cac_r2.py` → `spec_cac_r2.json`). 1017 Delhi ₹1,16,500 · 1016 Ahmedabad ₹1,19,500 · 1018 Chennai ₹1,16,500 (4N5D; Novotel base, Artyzen +₹3,000, single ₹19,500). 1015 renamed → "CAC Agrochem 2027 From Mumbai with Kuala Lumpur" 6N7D ₹1,23,500 (land price; MH; + Furama Bukit Bintang, photos from furama.com). 1164 Vietnam ₹1,45,000. NEW 1212 "From Delhi 5N6D" SQ ₹1,16,500 (parent `cac-agrochem-2027-delhi`, itin 431, flight 387, hotels 290-291). TF 35 amount 116500 + FAQ prices updated (FAQ lives in TF `faqs` field incl. JSON-LD). All 6 verified live.
  - Old URL `/cac-agrochem-2027-from-mumbai` now returns 200 blank "- Tour Package" → developer should 301 it to `/cac-agrochem-2027-from-mumbai-with-kuala-lumpur`.
  - **Admin form changes found:** package banner max **200 KB**, thumb max **80 KB** (client validation blocks save silently); continent options load only after country is chosen. `engine.js` now waits for continent, skips missing options and prints the validation reason when a form doesn't submit.
- 2026-12-19: VISA campaign 120251303698730633 PAUSED (owner: "stop visa ads"). Reason: 81 CRM leads, 0 qualified, 47 never contacted.
- 2026-12-19: BAKU campaign 120251326360250633 PAUSED (owner: "stop baku, no closure"). BAKU AUG 31 (120250159645780633) was already paused.
- 2026-12-19: Leads/CRM handoff added (`docs/handoff/LEADS_CRM_HANDOFF.md`, `tools/leads-pipeline/*.gs`). Pending rows 17–19 Dec pushed to CRM (#9815–#9857); Employees tab synced with CRM; CrmLoginGuard `plGet_` re-login fix written (owner to paste).
- 2026-12-19: Leads: BranchFill lock fix (30 s wait + "Sheet busy" toast) in `tools/leads-pipeline/` (owner to paste); Agent Rules GIFA → Serena row added. Chinaplas Agent Rules set from CRM assignments (Ahd round robin Panara/Trupti/Prashant, Chennai Christine, rest Umesh).
- 2026-12-22: Website pixel test (Chinaplas page): Lead fires on EMPTY form submit (no ajax POST) -> inflated Lead counts. Lead must fire only after /contact/tradefair_list_popup_using_ajax success. Page URL in event is correct. One TEST lead created (TEST RC Claude, 9000000000).
- 2026-12-22: Pixel form audit (all page types). Lead comes from Event Setup Tool rules ('get callback'->Lead, 'submit'->Lead), not site code. Empty click fires Lead on: homepage popup, tradefair package popup (/contact/tradefair_list_popup_using_ajax), itinerary inline formId + popup-form (/contact/popup) on tradefair/international/domestic/honeymoon, MICE popup. Contact page (/contact/form_submit_using_ajax) fires NO Lead even on valid submit. Fix: fbq Lead in each ajax success, then delete the 2 ESD rules.
- 2026-12-22: CRITICAL: package-page sidebar form (/contact/itinerary_enquiry_form_submit_using_ajax) returns HTTP 500 on Chinaplas Mumbai, Canton Ph1 Delhi, Amazing Dubai (PHP Notice 'Object of class stdClass could not be converted to string'; ci_csrf_token empty). Real enquiries fail. Lead still fires on click. Also Lead URL = homepage, no fbc shown; /tradefair/itinerary/* 301 drops query string (fbclid/UTM). Owner informed.
- 2026-12-22: Re-test after dev fix: sidebar form saves OK (200). Name with dot ('R.C.') rejected server-side 422 'Please enter a valid name' -> ask dev to allow . ' -. Lead still fires on empty click and on rejected submit (ESD rules still active, no fbq-on-success yet). 2 more TEST leads 'TEST RC Claude' created.
- 2026-12-23: Chinaplas Combo swap done: v2 19Apr ads ON, old 17Apr Combo ads PAUSED (owner approved).
- 2026-12-23: Created Claude Doc 'Meta ads from scratch to advanced' (English, 16 sections, 6 diagrams, 10 real case studies from account): https://claude.ai/artifact/B9Y2DLj5NXZjeXj66SMLr1
- 2026-12-23: DRAFT (not published) Chinaplas website leads campaign 120251731506860633 "CHINAPLAS 2027 || WEBSITE LEADS || Dec24" (OUTCOME_LEADS, ₹500/day CBO). Ad set 120251731512860633 (website, pixel 1560588521608372 LEAD, Broad targeting copy, A+A off). 4 draft ads with old flyers (Combo 120251731517080633, Offer ...517260633, Proof ...517280633, Pain ...517310633), link /tradefair/package/chinaplas-2027, utm_medium=sponsored. User wants 4 NEW creatives for it; pending.
- 2026-12-23: GA4 Apps Script (tools/ga4-appscript/Code.gs) running in user's GCP sheet, GA4 property 371191507 (G-3DBM3KV46V). 23 Nov to 23 Dec: 10,962 views, 123 generate_lead, form_submit 517 vs generate_lead 123 (Canton page 327 vs 41) = many submits not succeeding, check. Clarity project ytd9byidcs installed. Second GA4 tag G-NWJY5KBTFT also on site.
- 2026-12-23: VERIFIED GA4 form_submit gap: package pages put each 'Read More' button inside a <form action=/tradefair/itinerary/...>; clicking Read More fires GA4 enhanced form_start+form_submit (tested on Canton page, Playwright). So form_submit (517) = mostly Read More clicks, NOT lost leads. Real leads = generate_lead (Canton 41 matches CRM 40). Fix: GA4 Admin > Data stream > Enhanced measurement > turn off Form interactions (or ignore form_submit).
- 2026-12-23: GA4 property 371191507 fixed via tools/ga4-appscript/Admin.gs (added analytics.edit scope to appsscript.json): form interactions OFF (verified live: Read More click no longer sends form_start/form_submit), key events incl generate_lead, retention 14 months, custom dim form_name, channel group 'RC Trips Channels' (Meta Ads / Google Ads for medium sponsored). Manual pending: office IP filter, Search Console link, Google Ads link; GTM cta_click + Meta Lead tag.
- 2026-12-24: PUBLISHED (owner: 'publish kardo') Chinaplas website leads campaign 120251731506860633, ₹500/day, ACTIVE; 4 ads ACTIVE / IN_PROCESS (review). Published before GTM Meta Lead fix (owner chose). Pending: run Gtm.gs menu 6+7, delete 2 Event Setup Tool Lead rules, then verify 0 Lead on empty click / 1 on valid.
- 2026-12-25: VERIFIED Chinaplas page lead form (#formId, popup rct-tfp-form) sends hidden utm_source/utm_medium/utm_campaign filled from the landing URL, and they persist across pages; _fbc/_fbp cookies set. Google Ads traffic has only gclid (no UTM) so its leads arrive with blank UTM unless a Final URL suffix is added. Need: check CRM/lead sheet shows these UTM fields per lead.
- 2026-12-26: PAUSED Chinaplas instant form campaign 120251484882150633 (owner: 'chinaplass instant form wale band kardo'). Chinaplas website campaign 120251731506860633 stays ACTIVE (₹1,142 spent, 58 LPV, 11 Meta leads to date; GTM Lead fix still not live).
- 2026-12-26: Website enquiry dashboard DOES show Medium + Source per lead. Chinaplas website campaign (meta/sponsored) leads 24-26 Dec = 12 (Meta Ads Manager showed 11) at ~₹95 CPL vs instant form ~₹240. Same period: google/sponsored 6, fb|ig/paid (Canton Meta) 2, organic/website 7. Note: exhibition_name hidden field defaults to 'Chinaplas 2027 From Mumbai', so it does not mean the lead chose Mumbai.
- 2026-12-26: Developer changed Chinaplas popup hidden exhibition_name default to 'chinaplas 2027' (verified live; city removed, not empty). Canton page checked too. Watch next meta lead on dashboard to confirm form still submits.
- 2026-12-29: Checked Dec tax invoices zip (30 PDFs, act 1556926605150418): no duplicate transactions; line items match each subtotal. Paid ₹1,43,908.66 (prepaid ₹40,000 in 5 invoices to 8 Dec + Visa 0520 ₹1,03,908.66 in 22). 2 Visa charges FAILED on 6 Dec (₹4,956 each), 1 PENDING 28 Dec. Daily ₹4,956 = ₹4,200 threshold + 18% IGST. Spend by campaign (pre-GST): Chinaplas instant 32,886, Canton 24,707, VN 14,643, Dubai 14,634, Thailand 11,811, Visa 10,904, Baku 10,853, Chinaplas web 1,520. META_ADS connector needs re-sign-in.
