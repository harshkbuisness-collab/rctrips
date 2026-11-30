# GSC not-indexed URLs → exact fix plan (2026-11-30)

Input: owner's 9 GSC drill-down exports (705 URLs). Every URL re-checked live with `tools/seo/check_gsc.py` → `gsc_urls_checked_2026-11-30.csv` (reason, type, year, live status, final URL, soft-404 now, title, canonical). `http://` URLs show `ERR` (proxy can't fetch http); separate live check showed http/www return 200 with no redirect.

## Root causes (7) — fixing these clears ~90% of the list
| # | Root cause | GSC reasons it creates | Size |
|---|---|---|---|
| 1 | **No host redirect**: `http://` and `www.` versions serve 200 | Duplicate (84), Crawled-not indexed (46), Page with redirect (35), 404s on www | ~170 |
| 2 | **Fair pages link `/tradefair/itinerary/{slug}` which 301s to `/{slug}`**; final URLs not in sitemap | Page with redirect (244), Crawled-not indexed (69, incl. **all 2027 packages**) | ~313 |
| 3 | **Same package served under any category path** (`/asia/…`, `/europe/…`, `/africa/…`, `/trending/…`, `/international/…`, `/honeymoon/…`) e.g. `best-of-bali` at 4 paths, `dreamland-singapore` at 5 | Duplicate, Alternative canonical, Crawled-not indexed | 73 URLs / 15 packages |
| 4 | **Expired/empty fair pages return 200 with "Error 404"** (fair Inactive or no package with matching parent_name) | Soft 404 (21 still soft-404), Discovered (achem-2027, bauma-china-2026) | ~25 |
| 5 | **Old 2022–2026 pages still live** (486 of 705 URLs carry an old year) and compete with 2027 pages | Duplicate (64×2026), Crawled-not indexed (95×2024–26) | ~480 |
| 6 | **AJAX/API endpoints crawlable** (`/otp/*`, `/msg91/*`, `/coupons/*`, `/promo/validate_code` (500), `/twilioController/send_otp`, `/booking/package?data=…`, `/booking/submitDetails?data=…`, `/search/fetchTours`, `/OnlineBooking/get*`, `/contact/*_ajax`, `/razorPayBooking/createBooking`, **`/admin/category/package_list_using_slug` (public admin endpoint)**) | Crawled-not indexed, Soft 404, 4xx, 5xx | 31 |
| 7 | Broken legacy URLs & template bugs: `/tradefiar/canton-fair`, `/tradefairs/china-plas`, `/tradefairs/anuga-with-switzerland-mumbai`, `/tradefairs/k-tradefair-with-switzerland-mumbai`, `/tradefair/canton-fair-2024`; `/assets/hotel/${image}` (unrendered JS template); `/assets/logo/` redirect loop; page `/-` (empty slug) | 404, 4xx, Redirect error, Duplicate | ~10 |

## Developer fixes (priority order)
1. **301 `http://*` and `www.*` → `https://rctrips.com/*`** (one rule in .htaccess / server).
2. **Change all internal links** from `/tradefair/itinerary/{slug}` (and `/domestic/itinerary/{slug}`) to the final `/{slug}`. Keep the 301s for old links.
3. **One URL per package**: route only the real category; 301 any other category prefix to the canonical URL (e.g. `/europe/itinerary/best-of-bali` → `/international/itinerary/best-of-bali`). Self-canonical on that URL.
4. **Real status codes**: fair page with no active packages → 301 to `/tradefair/list` (or 410 if fair is over). Unknown slugs → 404 (not 200). Remove page `/-`.
5. **robots.txt `Disallow`** for: `/otp/`, `/msg91/`, `/coupons/`, `/promo/`, `/twilioController/`, `/booking/`, `/OnlineBooking/`, `/search/`, `/contact/` ajax paths, `/razorPayBooking/`, `/gstcontroller/`, `/admin/`, `/assets/` dirs. Make these endpoints POST-only and add `X-Robots-Tag: noindex`. **Security:** `/admin/category/package_list_using_slug` must require admin login; OTP send endpoints should not work via GET (abuse/SMS cost risk).
6. **Dynamic sitemap**: only Active packages (final URLs) + active fairs + blogs + category pages. No redirects, no soft-404s, no old years.
7. 301 legacy URLs: `/tradefiar/canton-fair*` & `/tradefair/canton-fair-2024` → `/tradefair/package/canton-fair-china-2027`; `/tradefairs/china-plas` → `/tradefair/package/chinaplas-2027`; anuga/k-fair → `/tradefair/list`. Fix `${image}` template and `/assets/logo/` loop.

## Admin/content fixes (we can do)
- Old-year packages/fairs: set Inactive or point their pages (301) to the 2027 edition of the same fair (e.g. `/canton-fair-2026-phase-3` → `/tradefair/package/canton-fair-china-2027`). Needs owner OK per fair.
- Make 2027 package pages unique (city-specific intro, H1, title/meta) so "Crawled – not indexed" turns into indexed.
- After dev fixes 1–2–6: GSC → Sitemaps (submit) → URL Inspection → Request indexing for the 2027 fair group pages first (`/tradefair/package/{appp-expo,cac-agrochem,chinaplas,canton-fair-china,printing-south-china-label-expo,gulfood,whx-dubai,timtos,sign-china-dpes-china,gifa,achema}-2027`), then their packages. Then "Validate fix" on each GSC reason.

## Not a problem
- "Alternative page with proper canonical tag" (45): Google is already using the right page.
- "Page with redirect" after fix 2: redirect sources stay not-indexed by design; the targets get indexed.
