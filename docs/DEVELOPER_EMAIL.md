# Developer email (final version sent to owner for forwarding)
Priority 1–4: dynamic sitemap from DB (all Active fairs/packages/blogs, lastmod); /blog ↔ /blog/ redirect loop; real 404 for missing URLs (currently 200 empty " - Tour Package" page); 301 http + www → https://rctrips.com.
5 Titles/H1: homepage H1 "Trade Fair Business Tours from India"; fair page title "{Fair} Tour Package from India | RC Trips" (+ SEO Title field in admin), meta = fair SEO Description, H1 "{Fair} Tour Packages"; package page H1 = package name (title/meta already from itinerary SEO fields); blog title "{Blog Title} | RC Trips", meta = Short Description, H1 = title, add SEO fields to blog form. One H1 per page.
6 Schema JSON-LD: Event (fair), Product+Offer INR (package), Article (blog), BreadcrumbList (all). Keep existing FAQPage.
7 llms.txt served as text/plain (content: docs-llms.txt).
8 Package URLs open on /tradefair/itinerary/{slug} and /{slug}: pick one, canonical + sitemap + links, 301 the other.
9 Alt text for 12 homepage partner logos; remove empty <img>.
10 "More Packages" button → normal link (low).
11 Admin bugs: tradefair + package edit dropdowns don't load (category cleared on save), comma prices truncated, new hotels default Inactive.
12 Trade Fairs list card CSS: `.hhyyy{padding:0;overflow:hidden} .hhyyy .hhyyychild{width:100%;height:100%} .hhyyy img.fixed-height-img11{width:100%;height:100%;max-width:none;max-height:none;object-fit:cover}`
