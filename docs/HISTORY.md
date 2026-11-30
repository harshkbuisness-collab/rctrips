# Full project history & decisions (account A, 2026-11-28 → 2026-11-30)

Read `PROJECT_STATUS.md` first for current state. This file is the detailed log behind it.

## 1. Goal
User (RC Trips / Red Carpet Tours) wants 2027 trade-fair packages from their PDF brochures uploaded to the rctrips.com admin, correctly live, in a consistent design. Priority order given by user: **CAC → China Plas → Canton → rest** (Gulfood, Print South China, SIGN+DPES, TIMTOS). APPP 2027 was done first as the pilot. Source brochure text: `docs/source_pdfs/*.txt` (pdftotext -layout; PDFs kept out of git because they contain bank details).

## 2. Chronology
1. **Admin audit.** Logged in (role must be Super Admin). Mapped flow TF → Package → Itinerary → Flight → Hotel. Found why packages don't go live (see PROJECT_STATUS "How the site works"). 44 Active packages had no itinerary (list in admin; not fixed — not asked).
2. **APPP EXPO 2027** (PDF `APPP Expo ... R1_1.pdf`): created 1160–1163 (Delhi China Eastern ₹1,20,000; Mumbai SQ ₹1,22,000; Ahmedabad SQ ₹1,25,000; Chennai SQ ₹1,25,000; Artyzen / Holiday Inn Nanjing Road; Holiday Inn = +₹8,000 (+₹7,000 AMD/MAA), single ₹22,500 / ₹28,000). Itineraries 380–383. Hotel records 218–225 (pairs, all activated).
   - Renamed to "APPP EXPO 2027 - From <City>" so group-page cards read "From Delhi" etc.
   - Fixed TF 31: venue SNIEC→NECC, price ₹1,20,000, parent_name `appp-expo-2027`.
   - Hotel photos: Artyzen from artyzen.com; Holiday Inn from PDF (IHG blocks bots). Airline logos Wikimedia. Itinerary photos: Wikimedia CC0 (Unsplash blocks bots) + PDF images.
3. **Description design iterations (user decisions):**
   - v1 tile cards → user: "acha nahi lag rha".
   - 5 options shown → user picked **#2 Boarding pass**.
   - Simplified table version → user rejected ("design to esa hi rkhna h, colour AI wale h").
   - **Final: boarding pass with flat site colors** (#b1252b red, white badge, gray borders, no gradient/gold). Builder: `tools/admin/lib.py` (`city_desc`, `group_desc`).
4. **Inclusions / T&C / hotels fixed** by copying the format of old package "Hotel Supplier Expo 2026" (1159, itinerary 379): exclusions one per line without inner dots; T&C as Bootstrap accordion; hotel `<li>` format. Discovered second hotel records saved INACTIVE → activated.
5. **Image generation** set up: Codex CLI (`@openai/codex` 0.172) logged in with user's ChatGPT Plus (device auth). Thumb style = user's sample "Intertextile Shanghai / Delhi" (collage left, big city word, city landmark right, plane + truck). Banner = text-free expo hall. All in `assets/images/`.
6. **CAC 2027** (TF 35): updated 1015–1018 in place (kept URLs), created 1164 (Mumbai + Vietnam). Fixed: dates 22–27 Mar, Chennai country (was Antarctica), Mumbai package mixed Vietnam itinerary with Malaysia flights, day 5 "2026", TF parent typo `cac-agochem-2027`, venue SNIEC→NECC.
7. **China Plas 2027** (TF 44): created 1165–1172 (8 options). TF venue was still NECC Shanghai → fixed to Shenzhen World Exhibition Center; parent `chinaplas-2027`; price from ₹1,08,000. Hotel photos from PDF. Day photos via Codex (Shenzhen, KL, Macau).
8. **Canton / Gulfood / Print South China**: specs built (`tools/admin/specs/canton.py`, `gf_ps.py`), uploads started, then **stopped** when account B's parallel uploads were found (duplicates listed in PROJECT_STATUS).
9. **Repo set up** as shared memory (CLAUDE.md, PROJECT_STATUS.md, tools, images, PDFs).

## 3. User preferences that matter here
- Replies in English (Hinglish only when explicitly asked), short, no fluff.
- Plan first for Google Ads changes (not relevant to this project).
- Designs: must not look "AI-made" — no gradients, gold, colored side borders; use site's flat red.
- Thumbnail/banner: banner has **no text**; thumbs follow the approved Intertextile-style layout.
- Images: hotel photos from official sites; generic photos copyright-free; generate with Codex, never an API key.

## 4. Open questions for the user (never answered yet)
- Keep which duplicate set (A vs B)?
- Deactivate old APPP 2026 packages 191,193,195,196,197,199,202,198?
- China Plas 1167 set Inactive / 1168 renamed by B — intended?
- Canton Pkg 4 Macau: "Ex Delhi" vs flights from HYD.
- Gulfood: "land package ₹65,000" vs inclusion "airfare on Emirates".
- APPP TF logo file is still `appp-expo-2026.png` (needs 2027 logo from user).

## 5. Environment notes (cloud session)
- Allowed hosts added to the environment: rctrips.com, www.rctrips.com, artyzen.com, www.ihg.com, upload/commons/thumb.wikimedia.org, unsplash.com, auth.openai.com, chatgpt.com, harbour-plaza.com.
- Playwright request API ignores the proxy → download images with `curl` (see `grab.js`).
- Wikimedia rate-limits fast requests (wait ~1 min).
- Codex login is per container; a new session must re-run `codex login --device-auth`.
