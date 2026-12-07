# Homepage top slider – replace slides

Upload the 8 WebP files from homepage-slides-2027.zip to `assets/slide/`. Then replace the `carousel-item` blocks inside `#bannerCarousel9` on the home page with these (first one keeps `active`):

| Image (assets/slide/) | Link | Alt text |
|---|---|---|
| canton-fair-2027-hero.webp | https://rctrips.com/tradefair/package/canton-fair-china-2027 | Canton Fair 2027 tour packages |
| chinaplas-2027-hero.webp | https://rctrips.com/tradefair/package/chinaplas-2027 | Chinaplas 2027 tour packages |
| appp-expo-2027-hero.webp | https://rctrips.com/tradefair/package/appp-expo-2027 | APPP Expo 2027 tour packages |
| cac-2027-hero.webp | https://rctrips.com/tradefair/package/cac-agrochem-2027 | CAC Agrochem 2027 tour packages |
| whx-dubai-2027-hero.webp | https://rctrips.com/tradefair/package/whx-dubai-2027 | WHX Dubai 2027 tour packages |
| itma-2027-hero.webp | https://rctrips.com/tradefair/package/itma-hannover-2027 | ITMA 2027 tour packages |
| gulfood-2027-hero.webp | https://rctrips.com/tradefair/package/gulfood-2027 | Gulfood 2027 tour packages |
| achema-2027-hero.webp | https://rctrips.com/tradefair/package/achema-2027 | Achema 2027 tour packages |

Example:
```html
<div class="carousel-item active">
  <a href="https://rctrips.com/tradefair/package/canton-fair-china-2027">
    <img src="https://rctrips.com/assets/slide/canton-fair-2027-hero.webp" class="carousel-image" alt="Canton Fair 2027 tour packages" width="1550" height="630">
  </a>
</div>
```
Do not delete the old files (Japan-2025.webp, swiss.webp, etc.) – they are also backed up. Optional: wire the admin "Website Banners → Home Page" list to this slider so the team can change slides without code.

## Update – slides already loaded in admin
All 8 slides are now in Admin → Website Banners → Home Page (banners #4–#11, priority 1–8, with redirect URLs). The home page does not read this table yet (no page renders assets/banners/*). Easiest fix: render active `page_type=home` banners, ordered by priority, inside `#bannerCarousel9` instead of the hardcoded `assets/slide/*` items. Banner #2 ("home", redirect /home/admin/list) looks like a test entry – deactivate it before going live.
