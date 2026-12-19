# rctrips.com – wrong pages indexed → correct page (checked 2026-12-08)

## A. Old / wrong fair pages → 301 redirect to correct 2027 listing
| Wrong page (indexed) | Correct page |
|---|---|
| /canton-fair-china-2027 (info page) | /tradefair/package/canton-fair-china-2027 |
| /canton-fair-phase-1 | /tradefair/package/canton-fair-china-2027 |
| /canton-fair-2025-phase-2 | /tradefair/package/canton-fair-china-2027 |
| /canton-fair-2025-phase-3 | /tradefair/package/canton-fair-china-2027 |
| /canton-fair-2025-phase-3-from-delhi | /tradefair/package/canton-fair-china-2027 |
| /canton-fair-2025-phase-1-from-delhi---singapore-airlines | /tradefair/package/canton-fair-china-2027 |
| /canton-fair-2025-phase-1-from-chennai---thai-airlines | /tradefair/package/canton-fair-china-2027 |
| /canton-fair-2025---thai-airlines | /tradefair/package/canton-fair-china-2027 |
| /whx-dubai-2027 (info page) | /tradefair/package/whx-dubai-2027 |
| /chinaplas-2025-ex-del-chennai-package-1 | /tradefair/package/chinaplas-2027 |
| /chinaplas-canton-fair-2025 | /tradefair/package/chinaplas-2027 |
| /chinaplas-2025---singapore-airlines | /tradefair/package/chinaplas-2027 |
| /chinaplas-2025-from-mumbai | /tradefair/package/chinaplas-2027 |
| /chinaplas-2025---thai-airlines-from-ahmedabad | /tradefair/package/chinaplas-2027 |
| /printing-south-china-2026---packaging-and-printing-expo | /tradefair/package/printing-south-china-sino-label-2027 |
| /printing-south-china-2025-sino-pack | /tradefair/package/printing-south-china-sino-label-2027 |
| /sign-led-china-2026-from-delhi | /tradefair/package/sign-china-dpes-china-2027 |
| /appp-expo-shanghai-2026 | /tradefair/package/appp-expo-2027 |
| /tradefair-agrochem-2023 | /tradefair/package/cac-agrochem-2027 |
| /euroshop-2026, /korea-print-2026, /wire-cable-china-2026, /propak-china-2026-from-mumbai | /trade-fair/list |
| /contact-us | /contact |

Rule for all 15 fairs: /<fair-slug> (info page) → /tradefair/package/<fair-slug>
(except whx-labs-2027 and hannover-messe-2027 until they have packages).

## B. Site bug: soft 404
Any non-existent URL (e.g. /abcxyz-random-test-123, /vietnam-tour, /thailand-tour) returns HTTP 200
with title "- Tour Package". It must return HTTP 404 (or 410). Google keeps these junk pages indexed.

## C. Old 2025/2026 pages are still live (200) with self canonical
They compete with 2027 pages. Fix = 301 redirects in section A (not just noindex).

## D. Sitemap
- Add the 33 package pages (/<package-slug>) with lastmod.
- Add lastmod to /tradefair/package/* entries.
- Remove whx-labs-2027 and hannover-messe-2027 until they have packages.

## E. Owner steps in Google Search Console (after developer fixes A + B)
1. Sitemaps → resubmit sitemap.xml.
2. URL Inspection → Request Indexing for each correct /tradefair/package/<slug> URL (15).
3. Removals → Temporary removal for urgent wrong pages (lasts ~6 months; the 301 makes it permanent).
4. Pages report → "Indexed" → export list, send it to me to check for more wrong URLs.
