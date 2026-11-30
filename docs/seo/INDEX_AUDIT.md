# rctrips.com — Indexing & technical SEO audit (2026-11-30)

Method: `tools/seo/crawl.py` crawled sitemap + every internal link → **223 URLs** (raw data: `crawl_2026-11-30.csv`). Google check: `site:rctrips.com` shows only a handful of pages (home, contact, about, services, /trade-fair/list, a few 2026 fairs, WHX Dubai 2027). Real index numbers need **Google Search Console → Indexing → Pages** (not yet set up / not shared).

## Summary
| Check | Result |
|---|---|
| URLs found | 223 (sitemap has only **51**) |
| Working pages NOT in sitemap | **171** — incl. **all 2027 package pages** (money pages) |
| Internal links that 301-redirect | 51 (`/tradefair/itinerary/*` → `/{slug}`, `/domestic/itinerary/*` → `/{slug}`) |
| Soft-404 (shows "Error 404" but returns 200) | 4 — and all 4 are **in the sitemap** |
| Sitemap URLs that redirect | 4 |
| Pages with no H1 | 101 (all package pages, all blogs, homepage) |
| Pages with no meta description | 38 (12 fair pages, 6 blogs, 4 legal, …) |
| Pages with no canonical | 17 |
| Broken / generic titles | 13 (all 6 blogs titled "top most visited places \| family tour"; 4 titled "-"; 3 "- Tour Package") |
| noindex | 0 (good) |
| Site-wide (earlier check) | http:// and www. don't redirect to https://rctrips.com; `/blog` ↔ `/blog/` 301 loop; unknown URLs return 200; `/llms.txt` blank |

## P1 — Why the main pages are not indexed (fix first)
1. **Package pages missing from sitemap.** Sitemap = 22 honeymoon, 15 fair group, 6 blog, 5 domestic, 2 home, 2 other. None of these are in it:
   - 2027 packages: `/appp-expo-2027---from-delhi` (+mumbai/ahmedabad/chennai), `/cac-agrochem-2027-from-{delhi,mumbai,ahmedabad,chennai}`, `/cac-agrochem-2027-from-mumbai-with-vietnam`, `/canton-fair-2027-phase-1-from-{delhi,mumbai,chennai,ahmedabad}`, `/canton-fair-2027-phase-1-from-delhi-with-shenzhen-market-tour-5n6d`, `/canton-fair-2027-phase-1-from-delhi-with-macau-5n6d`, `/chinaplas-2027-from-*` (7), `/printing-south-china-2027-from-*` (5), `/gulfood-2027-dubai-land-package-5n6d`, `/sign-china-dpes-china-2027-from-delhi`, `/timtos-2027-from-delhi`, `/whx-dubai-2027-*` (4), `/gifa-2027-*` (4), `/achema-2027-*` (2), `/whx-labs-2027`, `/china-refrigeration-2027`, `/hannover-messe-2027`, `/itma-hannover-2027`.
   - 56 `/international/itinerary/*`, 3 `/mice/itinerary/*`, `/domestic`, `/international`, `/services`, `/about`, `/contact`, legal pages.
   → **Fix:** generate sitemap dynamically from DB: all Active packages (final slug URL), fair pages, blogs, category pages. Exclude Inactive/expired.
2. **Internal links point to redirecting URLs.** Fair pages link `/tradefair/itinerary/{slug}` which 301s to `/{slug}`. Google wastes crawl budget and may index the wrong one. → **Fix:** link directly to the final `/{slug}`.
3. **Soft-404 fair pages in sitemap:** `/tradefair/package/china-refrigeration-2027`, `/hannover-messe-2027`, `/itma-hannover-2027`, `/whx-labs-2027` show "Error 404" with status 200 (fair has no package with that parent_name). → Either add packages / fix `parent_name`, or remove from sitemap and return real 404 / link to the itinerary page.
4. **Sitemap contains redirects:** `/domestic/itinerary/agra-vrindavan`, `manali-solang-kasol-strangers-trip`, `manali-solang-valley-strangers-trip`, `rishikesh-haridwar` → replace with final URLs (`/agra`, `/manali-kasol`, `/manali`, `/rishikesh`).
5. **Duplicate hosts:** Google has `www.rctrips.com/` and `/trade-fair/list` as well as `rctrips.com` / `/tradefair/list`. → 301 http/www → `https://rctrips.com`; 301 `/trade-fair/list` → `/tradefair/list`.

## P2 — On-page (affects ranking once indexed)
- **H1 missing on 101 pages:** every package page, every blog, homepage. → Package name / blog title as H1 in the template.
- **Blog titles all identical** ("top most visited places | family tour"). → Use each post's own SEO title.
- **Titles "-" / "- Tour Package":** `/honeymoon/itinerary/prague-magic`, `/honeymoon/itinerary/romantic-amsterdam`, `/international/itinerary/prague-magic`, `/international/itinerary/romantic-amsterdam`, `/manali-kasol`, `/domestic/itinerary/manali-solang-kasol-strangers-trip`, `/shopping/itinerary/dubai-shopping-festival` → fill SEO title/sub-title in admin.
- **No meta description (38):** 12 fair group pages, 6 blogs, 4 legal, home-type pages. → Template: use fair `seo_description` / blog excerpt.
- **No canonical (17):** /about, /contact, /services, /domestic, /international, /mice/list, /honeymoon/tours, 4 legal, 6 blogs → self-canonical.
- **Duplicate content:** same package reachable at `/international/itinerary/x` and `/honeymoon/itinerary/x` (e.g. prague-magic, romantic-amsterdam, best-of-bali) → one canonical URL per package.
- **Titles > 65 chars: 16** → shorten.
- Schema: none on fair/package/blog pages → add Event, Product/Offer, Article, FAQPage, Organization.

## Developer checklist (in order)
1. 301: http→https, www→non-www, `/trade-fair/list`→`/tradefair/list`; fix `/blog` loop; real 404 for unknown URLs.
2. Dynamic sitemap.xml (active packages final slugs + fairs + blogs + categories); remove redirects & soft-404s.
3. Internal links → final URLs (no `/tradefair/itinerary/` hops).
4. Template: H1, meta description, self canonical, unique blog titles.
5. Schema markup.
6. Then in Search Console: submit sitemap, request indexing for the 2027 fair + package pages.

## Admin-side fixes we can do ourselves (no developer)
- Fill SEO title / description for the 7 bad-title pages and 12 fair pages without meta (`tradefair_update` → `seo_description`).
- Fix soft-404 fairs by checking `parent_name` of China Refrigeration / Hannover Messe / ITMA / WHX Labs 2027 vs their packages.
