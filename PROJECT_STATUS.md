# PROJECT_STATUS — RC Trips (rctrips.com)

Shared memory for every Claude account working on this project. Read this first, verify against the live site/admin, then continue from **Next steps**. Update it after every significant task (newest entry on top of the History section). Never delete another account's entries.

_Last updated: 2026-11-30 (session_01TZSTLdvFfjkMpuVxQRszhx) — Achema added_

## Docs
- docs/ADMIN_TOOLS.md (automation scripts in tools/admin/), docs/DECISIONS.md, docs/SEO_PLAN.md, docs/DEVELOPER_EMAIL.md, docs/SKILLS.md, docs-llms.txt

## Context
- Site: https://rctrips.com (CodeIgniter, no source code in this repo). All content work is done through the admin panel `https://rctrips.com/admin` (Super Admin role, credentials are with the owner — never commit them).
- Goal: organic Google/AI-search leads for trade-fair tour packages.
- This repo holds: process docs, image-generation tooling (`run.sh`, `launch.py`, `CLAUDE.md`), generated images (`images/`).

## Admin facts (verified)
- Packages list = `/admin/category/list`; edit `/admin/category/package_update/{id}`; status POST `/admin/category/updateStatus` (id,newStatus: 1 Active, 0 Inactive).
- Itinerary edit `/admin/itinerary/itinerary_update/{iid}`; status `/admin/itinerary/updateStatus`. The site matches an itinerary to its package **by title = package name** — rename both together.
- Hotels `/admin/hotels/update/{package_id}`, add `/admin/hotels/saving`; each hotel is its own record and new ones save **Inactive** → POST `/admin/hotels/status` (id = hotel row id, newStatus 1). Uploading `hotels[i][images][]` replaces that hotel's images only.
- Flights `/admin/flight/add`, destination value `"{package name},{package id}"`.
- Trade fair edit `/admin/tradefair/tradefair_update/{id}`. **Bugs:** Category/Sub-category dropdowns never load, so every save blanks them — always send category_name=1 (Business Tour), subcategory_name=5 (International). Amounts with commas get truncated ("1,10,000" → 1) — send plain numbers. Package edit form has the same dropdown bug (event value = `"{fair id},{fair name}"`).
- Fair page `/tradefair/package/{slug}` lists packages whose `parent_name` = slug; slug = fair name lowercased, spaces→`-`. Header image = package inner banner. Package page `/tradefair/itinerary/{slug}`.
- Display Priority: 3 High, 2 Mild, 1 None. Homepage sorts priority desc, then date asc.

## Current state (verified 2026-11-30)
Fair pages show one card per departure city; extra options live inside the city card (parent_name `{fair-slug}-{city}` or `-options`) and are linked from an "All … packages from {City}" block at the top of each package description (markers `<!--RC-OPTIONS-START-->…END`).

| Fair (id) | Active packages (ids) | Notes |
|---|---|---|
| APPP EXPO 2027 (31) | 1160 Delhi, 1161 Mumbai, 1162 Ahmedabad, 1163 Chennai | |
| CAC Agrochem 2027 (35) | 1017 Del, 1015 Mum (+1164 Vietnam inside), 1018 Che, 1016 Ahd | |
| Chinaplas 2027 (44) | 1169 Del 4N5D (+1220 via China Southern, 1166 5N6D, 1172 Macau), 1168 Mum (+1165 Shenzhen tour), 1221 Bangalore (CX), 1170 Che+Canton, 1171 Ahd+KL | 1167 inactive (merged) |
| Canton Fair China 2027 (70) | Fair page shows only phase hubs 1217 (Phase 1) & 1218 (Phase 2); hubs list city packages (parent_name canton-fair-china-2027-phase-1/-2). Phase 1: 1184 Del (+1189 Shenzhen, 1190 Macau), 1185 Mum, 1186 Che, 1188 Ahd. Phase 2: 1213 Del CX (+1222 Macau), 1215 Mum (+1216 HK 5N6D) | 1179-1183,1187,1214 inactive (merged) |
| Printing South China & Sino-Label 2027 (47) | 1174 Del (+1177 HK), 1175 Mum, 1176 Che, 1178 Ahd+HK | |
| Gulfood 2027 (38) | 1173 land package | PDF has no cities |
| WHX Dubai 2027 (111) | 1193 Del, 1194 Mum, 1195 Hyd (1196 Land inside each) | |
| TIMTOS 2027 (119, new) | 1191 Del | Etihad/EVA logo = text placeholder |
| SIGN China & DPES China 2027 (120) | 1192 Del (combined SIGN+DPES trip) | owner: keep ONE fair/package; only home flyers separate. Mini-banner = SIGN+LED (official LED China logo) |
| DPES China 2027 (123) + pkg 1211 | — | INACTIVE (split reverted 2026-11-30) |
| SIGN China + DPES China 2027 (122) | — | INACTIVE, created outside this session — left untouched |
| GIFA 2027 (121, new) | 1203 Del-Visitor, 1205 Mum+Swiss (1204 Exhibitor, 1206 Swiss land inside) | Etihad logo = text placeholder |
| Achema 2027 (69) | 1209 Visitor 5N6D land (1210 Exhibitor 7N8D inside) | fair amount still 0; hotel: only 1 official photo (frankfurtairport-hotel.de) |
| Duplicates made outside this session | 1197-1202, 1207, 1208 | set **Inactive** (unknown source — watch for more) |

Done on all active packages: city thumbnails (Canton style), new photorealistic itinerary day images (`images/it-*.png`), SEO title/description/keywords (itinerary + package), FAQs + FAQPage JSON-LD on 8 fairs (in fair `faqs` field), trade-fair logo "cards" (16 fairs), carousel banners in fair Thumb Image, priorities by date with APPP→CAC→Chinaplas→Canton on top.

Official-site hotel photos done: Days Inn Guangzhou, Novotel Baoshan, Hotel Bredeney, IntercityHotel Zurich, Caesar Park Banqiao, Regency Art Macau, Ramana Saigon (+ Harbour Plaza, Artyzen already official).

## Pending / blocked
1. Hotel photos still needed from owner (sites block automation or have no official site): Holiday Inn Shanghai Nanjing Road, Holiday Inn Express Shenzhen North Station, DoubleTree Al Jadaf Dubai, Guangzhou Asia International Hotel, THE FACE Style KL, Shenzhen Zhongtian Meijing.
2. Chinaplas 2027 banner — owner has not supplied one.
3. Achema fair amount is 0 (land packages in EUR) — owner to give a 'from' INR price; Parkhotel Frankfurt Airport has only 1 good official photo — ask owner for more.
4. Real airline logos for EVA Air and Etihad (text placeholders now).
4. CPhI China & PMEC China 2026 (fair 55) amount got truncated to 1 — restore to 110000 (edit was blocked; needs owner OK).
5. Developer email (technical SEO) — sent by owner? Items: dynamic sitemap, /blog redirect loop, soft-404, http/www 301, fair/blog titles + H1, Event/Product schema, llms.txt as text (content in `/home/user/llms.txt`, copy into repo when pushing), card CSS fix, admin dropdown/comma/hotel-status bugs.
6. Questions for owner: WHX Hyderabad stays as its own card? Gulfood city-wise prices? GIFA "from" amount (set 180000).
7. Skills (installed per session, container is temporary): marketing-skills, claude-blog, claude-seo, humanizer, avoid-ai-writing (plugins), geo-seo-claude + Illyism seo-skills (~/.claude/skills), seomachine workspace. Ryze open-seo skipped (third-party connector). Consider an environment setup script to reinstall.

## Next steps (in order)
1. Get push access to this repo so this file and `images/` are shared (attach with push access, approved by owner).
2. SEO content engine: Canton Fair 2027 topic cluster + pillar guide, then Trade Fair Calendar 2027 page + PDF lead magnet, then package-page conversion review (CTA/WhatsApp/form).
3. Upload hotel photos / banners / logos as soon as owner sends them.

## History (newest first)
- 2026-12-07 — Chinaplas fair listing page (/tradefair/package/chinaplas-2027) shows the PACKAGE banner (field 'image'), not the fair banner. Uploaded new Chinaplas banner (1600x538, q82, ~170 KB; form says max 90 KB but server accepts) to all 9 Chinaplas packages (1165,1166,1168-1172,1220,1221). Old: cp-banner-1500x600*.jpg. Gotcha: admin session expiry makes posts return 200 (login page) instead of 303.
- 2026-12-07 — Canton Phase 2 updated to owner PDF R1: Delhi 1213 now only Cathay ₹1,18,000 (CX/CZ ₹1,16,000 option dropped; flight 388 inactive; day 5 = HK airport via cross-border coach); new 1222 Delhi with Macau ₹1,35,000 (CX698 + CX4905 shuttle to Macau, CZ359 home; Regency Art Macau + Days Inn GZ; single ₹28,000; no HK PAR), grouped under Delhi (parent canton-fair-china-2027-phase-2-delhi); hub 1218 cards/prices refreshed. Spec: tools/admin/specs/canton_p2_r1.py.
- 2026-12-07 — Chinaplas updated to owner PDF v1.2 (diff vs R1.1): single supplements in hotel rooms (1165 22.5k/24.5k, 1166 24.5k/26.5k, 1168 22.5k/24.5k, 1169 22.5k/26.5k; Zhongtian single = twin diff + supplement); Macau 1172 ₹1,45,000→₹1,42,500 (price, SEO, group cards) + flights CX694 arr 08:50, CX 4909 shuttle 11 Apr 10:30–11:15; fixed stale ₹1,26,500 in 1171 itinerary SEO. New P3 options cloned from 1168: 1220 Delhi via China Southern ₹1,18,500 (CZ360/359, Guangzhou arrival) and 1221 Bangalore ₹1,20,000 (CX624/623, Holiday Inn only, HK departure via cross-border coach). Regrouped (Delhi 4 options, Bangalore new hub). Scripts: tools/admin/specs/chinaplas_v12_*.py.
- 2026-12-05 — Fair-page "Event Details + Exhibition Focus" rebuilt on 11 fairs (35,38,40,43,44,47,69,70,107,111,118): 4 equal fact tiles (Dates/Days/Venue/City) + exactly 6 equal focus cards (auto-fit grid 240px → 3x2 desktop, 2x3 tablet, 1 col mobile), short one-line texts; Canton picks 2 per phase. Markers <!-- RC-FOCUS-START/END -->; tools/admin/specs/focusfix.py; old descriptions in tools/admin/backup/fair_desc/. Gotcha: keep <div> balance or the Plan-Your-Trip sidebar drops below.
- 2026-12-05 — Coming-soon fairs (no packages) 40 WHX Labs, 43 China Refrigeration, 107 Hannover Messe: new fair banners (Codex art, no people, official logos + date pill; images/*-2027-banner-new.jpg, tools/admin/banner_logo_comp.py) and an enquiry block inserted in each description (<!-- RC-ENQUIRY-START/END -->, tools/admin/specs/comingsoon.py; WHX Labs links to WHX Dubai packages). HANNOVER MESSE dates corrected to 5–8 April 2027 (official hannovermesse.de; was 12–16 Apr) in fair date/duration/description + homepage slide (hannover-messe-2027-slide-v2.webp). DB rejects 4-byte emoji (shows ????) – use 3-byte symbols only.
- 2026-12-05 — Carousel banners re-done with space above/below text: Codex outpaint (original at ~85% centred, background extended), 1500x500, rounded corners, WebP: images/carousel-padded/*-slide.webp, uploaded to all 15 fairs (scratchpad round/cxrun.sh prompt).
- 2026-12-05 — Homepage carousel (fair thumb_image = "Homepage mini-banner", 15 fairs) now rounded corners: same images, radius 2.2% baked in as transparent WebP (images/carousel-round/, old URLs in orig_urls.json). New carousel banners: run same rounding before upload (tools/admin/tfthumb.py <fid> file.webp). Cleaner alternative for developer: CSS .tfb27-banner-image{border-radius:24px}.
- 2026-12-05 — Fair cards with EUR+INR amounts showed decimals (site converts EUR). Set Achema 69 = INR 115000, ITMA 118 = INR 135000 (single INR, rounded). Rule: fair amount[] always single round INR. Other EUR fairs (14 CPhI Milan, 19 Glasstec, 76 Automechanika) are old/not shown on homepage.
- 2026-12-05 — Chinaplas fair 44 banner replaced with ITMA-style banner (Codex art, no people + official Chinaplas logo): images/chinaplas-2027-banner-new.jpg. Old: assets/banner/CHINAPLAS 2027 Trade Fair Banner.jpg. Dates verified on chinaplasonline.com: 13–16 Apr 2027, Shenzhen World Exhibition & Convention Center (Bao'An) — site text correct; old banner (20–23 Apr) was wrong.
- 2026-12-05 — ITMA Hannover 2027 (fair 118, was coming soon): uploaded pkg 1219 "ITMA Hannover 2027 Land Package 5N6D" (15–20 Sep 2027, Hotel Stadt Hameln 4*, ₹5,000 + €1,290 twin / €1,740 single; itinerary 438, hotel 299; specs/itma.py). Fair 118 now priority 2, parent itma-hannover-2027 (MUST equal fair URL slug, else /tradefair/package/<slug> = 404), amount EUR 1290 + INR 5000 (like Achema). Fair link rctrips.com/tradefair/package/itma-hannover-2027 works. Owner PDF errors corrected: page-1 GIFA text mix, "Dusseldorf", and "Germany 3.5 hrs ahead" (India is ahead).
- 2026-12-04 — European Coatings Show 2027 (27–29 Apr 2027, Nuremberg) page-1 cover: Codex art + exact RC header/footer + official ECS logo (images/european-coatings-show-2027-package-page1.png/.pdf, tools/admin/ecs_cover.py). No fair/package on site yet.
- 2026-12-04 — WHX fair card showed ₹68,000 (land-only). Fair amount (tradefair_update/111 amount[]) set to 109000 = lowest with-flight package, like other fairs. Use tools/admin/tffix.py <fid> amount[]=N.
- 2026-12-03 — Someone replaced package banners/thumbnails site-wide with Pexels stock (.webp, e.g. guangzhou-skyline-*). Per owner, restored ORIGINAL banner+thumbnail on all 61 packages of our 11 fairs (APPP 31, CAC 35, Chinaplas 44, Canton 70, WHX 111, SIGN/DPES 120, TIMTOS 119, PSC 47, Gulfood 38, Achema 69, GIFA 121) from owner sheet old URLs (tools/admin/restore_banners.py). Other packages keep the new stock images. Admin session expires often now (another user/agent logged in?).
- 2026-12-02 — Canton Fair Phase 2 (23-27 Apr 2027) added from owner PDF: 1213 Del (CX/CZ ₹1,16,000 + CX ₹1,18,000, 1214 merged), 1215 Mum SQ ₹1,10,000, 1216 Mum+HK AI ₹1,31,000 (itins 432,434,435). Thumbnails now say 'CANTON FAIR 2027 PHASE 1/2'. Fair 70 from-price 110000. PDF has no Chennai/Ahmedabad for Phase 2. Spec: tools/admin/specs/canton_p2.py. Then restructured per owner: fair → Phase hub cards (1217/1218, spec specs/canton_hubs.py, 'hdr' arg = combined fair header) → city packages → options. Note: public URLs now 301 to rctrips.com/<slug> (dev change).
- 2026-12-02 — PSC fair 47: AI-redrawn logo replaced with organizer's official Printing South China 2027 logo (2027_PFP_LOGO.zip) on banner, homepage mini-banner, logo card and package header (1174-1178). Owner: official PSC logo only, no Sino-Label/Sino-Pack/PACKINNO logos. Files: images/final/printing-south-china-2027-official-*.jpg.
- 2026-12-02 — Organizer request: fair 47 renamed 'Printing South China & Sino-Label 2027' (fair, packages 1174-1178, itineraries 394-398). Renaming changes slugs: fair slug now printing-south-china-sino-label-2027 (parent_name on fair + packages updated, 1177 keeps '-delhi' suffix), package names kept 'Printing South China 2027 From …' (site cuts card titles at a hyphen, so no 'Sino-Label' in package names). Old URLs now empty. Pending: organizer logos (PSC&Sino-Label, Sino-Pack, PACKINNO) not yet received; Sino-Pack + PACKINNO listings to add.
- 2026-12-01 — Updated from owner PDFs (SIGN_with_DPES_China_Feb_2027, CHINA_PLAS_Shenzhen_2027_R1.1): Chinaplas Ahmedabad+KL 1171 price 1,26,500→1,29,500 (also in the 'all packages' block on 1165-1172); SIGN/DPES 1192 trip dates 20–26 Feb 2027, LED China removed from SEO keywords. All other prices/dates already matched.
- 2026-12-01 — Owner-made illustrated banner set uploaded: Trade Fairs (packagetype 1), Honeymoon (packagetype 7), Domestic (subcategory 6 banner_image), International (subcategory 5 banner_image). MICE + Contact pages use hardcoded assets/slide/home_innerbanner2.svg (contact also bn6.jpg) — no admin field; need developer/cPanel. Files images/*-banner-2027.jpg.
- 2026-12-01 — Inner page banners: .banner-header is fixed height 450px + background-size:cover, so make banners 1920x450 with content in centre 1300x400 safe zone, no border. Trade Fairs list banner now 1920x450 version.
- 2026-12-01 — Trade Fairs list banner now = owner-made v3 (images/trade-fair-list-banner-2027.jpg). Owner prefers to make banners themselves from a prompt (colours #C1373B red, #D4A537 gold, #2B2B2B text, #FAF4F3 bg).
- 2026-12-01 — Trade Fairs list page banner (/trade-fair/list) replaced: admin Package Type 1 (Business Tour) → update_banner field, /admin/packagetype/update/1. New design = world map + flight routes, no people, logo red #C1373B (source images/trade-fair-list-banner-2027.png). Rule: use logo red #C1373B, no people in banners.
- 2026-11-30 — Developer SEO brief (docs/RC_Trips_SEO_Developer_Brief.docx, 12 fixes in 3 parts). Live check: none of the dev SEO fixes are done yet (sitemap 51 URLs, /blog loop, soft-404, http/www not redirected, llms.txt html, homepage no H1).
- 2026-11-30 — Removed (set Inactive) Hotel Equipment Guangzhou 2026 (fair 114, pkg 1159) and Bearing Expo 2026 (fair 24, pkgs 112,1146,1147,1148) per owner. New mini-banners uploaded: APPP 31 (new design), Chinaplas 44 (official sharp SVG logo from chinaplasonline.com pasted by PIL — Codex blurs logos), Canton 70 (all 3 phases in one banner, logo pasted by PIL). Final files: images/final/. Tip: for logos, have Codex leave the logo area empty and paste the official logo with PIL.
- 2026-11-30 — SIGN+LED mini-banner v3 uploaded to fair 120: official SIGN CHINA 2027 'Since 2003' logo (signchinashow.com header) + LED CHINA 2027 'Since 2005' (ledchina.com). Source: images/sign-led-china-2027-carousel-v3.png.
- 2026-11-30 — Owner: SIGN/DPES stays one fair+package, only flyers separate → reverted split (fair 120 back to 'SIGN China & DPES China 2027', slug sign-china-dpes-china-2027; 123 + 1211 inactive). Mini-banners added for Bearing 24, HEG 114, WHX Labs 40, China Refrigeration 43, Hannover Messe 107 (all 17 active fairs now have one). SIGN+LED mini-banner remade with official LED China logo (ledchina.com). DPES flyer exists (images/dpes-china-2027-carousel.png) but no slot (one mini-banner per fair). Priority rule now: APPP/CAC/Chinaplas/Canton=3, fairs with packages=2, coming soon (no packages: 40,43,107,118)=1.
- 2026-11-30 — Mini-banners (Codex, owner-approved style) uploaded to thumb_image: Chinaplas 44, Gulfood 38, TIMTOS 119, Achema 69, SIGN+LED 120, DPES 123. Split SIGN/DPES: fair 120 renamed SIGN China & LED China 2027 (banner/logo/mini = sign-led), new fair 123 DPES China 2027 + package 1211; package 1192 renamed '…From Delhi with DPES' (itinerary title updated). FAQs for 120/123. Fixed newfair.py duplicate check (exact name). Banner sources in images/*-carousel.png.
- 2026-11-30 — Admin trade-fair form redesigned (sections, 'Homepage mini-banner' = thumb_image, 'Banner image', 'Exhibition logo'; category dropdowns still empty). Verified mini-banners = owner's carousel banners on APPP, CAC, Canton, PSC, WHX, ITMA, GIFA. No mini-banner yet for Chinaplas, Gulfood, TIMTOS, SIGN/DPES, Achema (owner to supply). Mini-banners not yet visible on public homepage.
- 2026-11-30 — Achema 2027 uploaded (1209, 1210): parent_name/location fixed on fair 69, new day images it-expo-chemical-1/2 + it-city-frankfurt, Parkhotel official photo, SEO, FAQs, thumbs, city-block. Spec: tools/admin/specs/achema.py.
- 2026-11-30 — Added docs/ and tools/admin/ (all automation scripts + fair specs) so the other account can continue without handover.
- 2026-11-30 — Created PROJECT_STATUS.md; repo push still blocked (read-only clone).
- 2026-11-28/30 — Uploaded APPP, CAC, Chinaplas, Canton, PSC, Gulfood, WHX, TIMTOS, SIGN/DPES, GIFA 2027 packages; regrouped city-wise; thumbnails, itinerary images, official hotel photos, SEO fields, FAQs, banners, logo cards, priorities; installed SEO/blog skills; wrote developer SEO email and llms.txt.
