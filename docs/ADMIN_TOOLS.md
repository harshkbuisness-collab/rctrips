# Admin automation tools (tools/admin/)

Python scripts that drive rctrips.com/admin over HTTP (requests + session cookie). No credentials are stored in the repo.

## Setup
```bash
export RC_WORKDIR=/tmp/rcwork/ && mkdir -p $RC_WORKDIR && cd $RC_WORKDIR
# log in (owner supplies the credentials; role=1 = Super Admin) and save the cookie jar as $RC_WORKDIR/cj
curl -s -c cj -b cj https://rctrips.com/admin/signin -o /dev/null
curl -s -c cj -b cj --data-urlencode "emailid=<EMAIL>" --data-urlencode "password=<PASSWORD>" -d "role=1&insert=Submit" https://rctrips.com/admin/Signin -o /dev/null
pip install requests pillow
```
Scripts import each other — run them as `python3 tools/admin/<script>.py` (spec files use absolute paths from the original session: edit `SP`/image paths before reuse).

## Scripts
| Script | Purpose |
|---|---|
| rc.py | Session + generic form parser (`form(S,path)` returns all fields of an admin edit form) |
| gen.py | HTML generators: package description card, day HTML, hotel description, FAQ/facts list, flight table |
| mk.py | Build one package end-to-end from a spec: package → itinerary (activate) → hotels (activate all) → flight |
| newfair.py | Create a trade fair (thumb/banner/logo) and activate it |
| tffix.py | Re-save a trade fair with overrides (`python3 tffix.py <id> field=value ...`); always forces category 1 / subcategory 5 |
| tfbanner.py / tfthumb.py | Upload banner_image / thumb_image / logo to a trade fair |
| pkgset.py | Re-save a package with overrides (+ `THUMB=path` env to upload thumb) |
| pkgimg.py | Upload a package inner banner (fair page header) |
| itfix.py | Re-save an itinerary with text replacements |
| itimg.py + daymap.py | Classify each itinerary day and upload matching day images (`daymap.json`) |
| hotimg.py | Replace hotel photos with official-site photos (`hotj/<hotel>-official-N.jpg`) |
| merge.py | Merge same-city packages into one (extra flights + price tiles), deactivate the rest |
| regroup.py / xgroup.py | City-wise grouping: hub card per city, options hidden via parent_name, "All packages from City" block + city thumbnails |
| seo_fill.py | SEO title / sub title / description / keywords for package + itinerary |
| faq.py | FAQ section + FAQPage JSON-LD into a trade fair `faqs` field |
| thumb.py / logocard.py | Canton-style city thumbnail and full-box logo card generators (PIL, Inter fonts) |
| specs/*.py | The package data used for each fair (source of truth for what was uploaded) |

## Gotchas
See "Admin facts" in PROJECT_STATUS.md (dropdown bug, comma prices, hotel default inactive, itinerary matched by title, parent_name = fair slug).
