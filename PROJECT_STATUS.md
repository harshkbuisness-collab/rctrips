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

Inactive: fairs 122, 123, 114, 24; packages 1197–1202, 1207, 1208, 1211, 1159, 112, 1146–1148. Duplicates resolved. Mini-banners uploaded for all active fairs.

## Pending
1. Hotel photos needed from owner: Holiday Inn Shanghai Nanjing Rd, HIE Shenzhen North Stn, DoubleTree Al Jadaf, Guangzhou Asia Intl, THE FACE Style KL, Zhongtian Meijing, more of Parkhotel Frankfurt Airport.
2. EVA Air and Etihad logos.
3. Achema fair (TF 69) amount is 0.
4. CPhI fair 55 amount should be 110000 (needs owner OK).
5. Developer SEO email items: sitemap, blog redirect loop, soft-404, redirects, titles/H1, schema, llms.txt.
   Live check 2026-11-30: /blog <-> /blog/ 301 loop (still broken); unknown URLs return 200 (soft-404, still broken); http:// and www. return 200 with no redirect to https://rctrips.com (still broken); /llms.txt serves a blank HTML page titled " - Tour Package" (still broken); homepage has no H1 (only H2s); Canton fair page has no meta description and no JSON-LD schema; sitemap.xml OK (51 URLs, 15 fair pages for 2027), robots.txt OK; canonical tags present.
6. SEO content plan: Canton 2027 pillar guide, then Trade Fair Calendar 2027 + PDF lead magnet.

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
- 2026-11-28 A: audited admin flow; APPP 2027 uploaded + redesigned; CAC 2027 updated/created; China Plas 2027 created; TF fixes; Codex image setup.
- 2026-11-28 B: (inferred from admin) Gulfood, Print South China, Canton, TIMTOS, SIGN/DPES, WHX, GIFA packages created. B: please add details.
- 2026-11-30 A: repo set up as shared memory (this file, CLAUDE.md, tools, images). Duplicates found, uploads stopped, awaiting user decision.
- 2026-11-30 A: added `docs/HISTORY.md` (full log + decisions) and brochure text extracts.
- 2026-11-30: status rewritten from latest handoff (duplicates resolved, fair/package IDs, pending list).
- 2026-11-30: live SEO check of the developer items (results under Pending 5).
