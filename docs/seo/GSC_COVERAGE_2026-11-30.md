# Google Search Console — Page indexing export (2026-11-30)

Source: owner's export `rctrips.com-Coverage-2026-11-30.zip` (summary only — no URL lists).

**Indexed 375 · Not indexed 707** (2026-11-27). Trend: indexed 352 → 375 since Sep; not indexed 658 → 707. **Impressions fell ~60%**: avg 3,917/day (Sep) → 1,521/day (last 30 days).

| Reason | Pages | Cause on rctrips.com (from crawl `INDEX_AUDIT.md`) | Fix |
|---|---|---|---|
| Page with redirect | 296 | Internal links use `/tradefair/itinerary/x`, `/domestic/itinerary/x` that 301 to `/x`; http/www variants; old renamed slugs | Link final URLs; sitemap with final URLs only. (Redirected URLs are fine to stay "not indexed" — the target must be indexed.) |
| Crawled – currently not indexed | 172 | Thin/duplicate package pages: same template text, many near-identical city variants, no H1, generic titles | Unique intro per package, H1, unique title/meta, internal links from fair + blog pages |
| Duplicate, Google chose different canonical | 134 | Same package at `/international/itinerary/x` and `/honeymoon/itinerary/x` and `/x`; old 2026/2025 copies of 2027 packages | One URL per package, canonical = that URL, deactivate/301 old year duplicates |
| Alternative page with proper canonical | 45 | Duplicates that already canonicalise correctly | None needed (OK) |
| Soft 404 | 30 | Fair pages whose `parent_name` has no packages show "Error 404" with 200 (e.g. china-refrigeration-2027, hannover-messe-2027, itma-hannover-2027, whx-labs-2027); unknown URLs return 200 | Fix parent_name / real 404 status |
| Discovered – currently not indexed | 18 | Low crawl priority (not in sitemap, few internal links) | Add to sitemap + internal links |
| Not found (404) | 7 | Deleted pages still linked/known | 301 to closest live page |
| Server error (5xx) | 2 | Intermittent | Check URLs in GSC, re-test |
| Blocked due to other 4xx | 2 | — | Check URLs in GSC |
| Redirect error | 1 | `/blog` ↔ `/blog/` loop | Fix rewrite rule |

Sitemap setting in export: "All known pages" → no sitemap-specific report; submit `https://rctrips.com/sitemap.xml` (after it lists all active packages).

**Next:** in GSC open each reason (Page with redirect, Crawled-not indexed, Duplicate…, Soft 404, Not found, 5xx, 4xx) → Export → send the CSVs to map exact URLs.
