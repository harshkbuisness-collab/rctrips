# CHINAPLAS 2027: Meta Ads Campaign Plan (RC Trips / Red Carpet Tours)

Handover for the Meta Ads session. Create everything **PAUSED**. Show the owner the full setup and get approval before activating anything.

---

## 0. Confirm before building
1. **Ad account:** confirm with the owner. Writable options: Red Carpet Tours (167472573308224), 1556926605150418, 1412198640458911. The others are read-only.
2. **Facebook Page + Instagram account:** RC Trips / Red Carpet Tours. Check that the Page has **accepted the Lead Ads Terms**.
3. **Privacy policy URL:** needed for the lead form. Confirm the exact URL on www.rctrips.com.
4. **Pixel:** check that the Meta Pixel is on www.rctrips.com. It is needed for the website-visitor retargeting audience.
5. **Customer list:** past ChinaPlas/Canton Fair travellers (name, phone, email). Upload it as a Custom Audience to use for exclusion and as a signal.

---

## 1. Event facts (use only these)
- CHINAPLAS 2027: 13 to 16 April 2027, Shenzhen World Exhibition & Convention Center (Bao'an), China
- Proof: CHINAPLAS 2026 Champion Agency (Overseas Travel Agency Award, Destination of the Year) | 677 Indian Delegates
- Prices (per person, twin sharing, GST 5% + TCS 2% extra):
  - Ex Mumbai ₹1,08,000 | Ex Delhi ₹1,11,000 | Ex Bengaluru ₹1,20,000
  - CHINAPLAS + Canton Fair Phase 1 (Ex Chennai) ₹1,35,000
  - CHINAPLAS + Kuala Lumpur (Ex Ahmedabad) ₹1,29,500
  - CHINAPLAS + Macau (Ex Delhi) ₹1,38,500
- Inclusions: return flights, 4 star hotel, China visa charges, overseas travel insurance, daily buffet breakfast, daily Indian dinner, AC coach to the fairground, city tour with shopping, Red Carpet tour manager, exclusive travel kit
- Contact: +91 7290012474 | info@rctrips.com | www.rctrips.com

---

## 2. Structure

```
CAMPAIGN: RC | CHINAPLAS27 | Leads | ABO Test
 ├─ AD SET 1: RC | CP27 | Broad | IN 25-65        ₹750/day (Days 1-7), then ₹650/day
 │    └─ 4 ads (Flyer 5 Pain, Flyer 4 Offer, Flyer 3 Combo, Flyer 2 Proof)
 ├─ AD SET 2: RC | CP27 | Interest | IN 28-65     ₹750/day (Days 1-7), then ₹650/day
 │    └─ 4 ads (Flyer 5 Pain, Flyer 4 Offer, Flyer 3 Combo, Flyer 2 Proof)
 └─ AD SET 3: RC | CP27 | Retargeting | 180D       ₹200/day   (activate from Day 8)
      └─ 3 ads (Carousel, Flyer 1 Extensions, Flyer 4 Complete Package)
```
**Total: ₹1,500/day fixed** (Days 1-7: 750 + 750. From Day 8: 650 + 650 + 200). Runs until 5 April 2027. About ₹1.7 lakh total, plus 18% GST on ad spend.
4 ads per test ad set (not 5) so each ad gets enough spend at this budget. Flyer 1 (Extensions) moves to Retargeting, where people already know the main offer.

---

## 3. Campaign-level settings
| Setting | Value |
|---|---|
| Buying type | Auction |
| Objective | **Leads** |
| Special ad category | None |
| Budget | **Ad set budget (ABO)**. Advantage campaign budget OFF |
| A/B test | Off |
| Bid strategy | Highest volume (no cap) |
| Status | **PAUSED** |

---

## 4. Ad set settings

### Common to all 3 ad sets
| Setting | Value |
|---|---|
| Conversion location | **Instant forms** |
| Performance goal | Maximize number of leads |
| Page | RC Trips / Red Carpet Tours |
| Schedule | Start on the owner's approval date. End 5 Apr 2027, 23:59 IST |
| Location | **Selected plastics-industry cities only** (see section 4A). Not all of India |
| Language | Leave blank |
| Placements | **Manual**: Facebook Feed, Instagram Feed, Instagram Explore, Facebook Stories, Instagram Stories, Facebook Reels, Instagram Reels |
| Placements to turn OFF | **Audience Network**, Messenger, Right column, Marketplace, Search, In-stream video |
| Attribution | Default (7-day click, 1-day view) |

### 4A. Locations (same list for all 3 ad sets)
Location type: **People living in or recently in this location**. Add each city with the radius shown.
These are India's main plastics, packaging and moulding hubs, plus the 5 departure cities in the package.

**Gujarat (biggest plastics hub, Ex Ahmedabad package)**
- Ahmedabad +40 km (covers Vatva, Naroda, Changodar, Sanand, Kathwada)
- Vadodara +25 km
- Surat +25 km
- Rajkot +25 km
- Vapi +25 km (covers Valsad, Umbergaon)
- Silvassa +20 km (Dadra and Nagar Haveli)
- Daman +15 km

**Maharashtra (Ex Mumbai package)**
- Mumbai +40 km (covers Thane, Navi Mumbai, Taloja, Vasai, Palghar)
- Bhiwandi +15 km
- Pune +35 km (covers Chakan, Pimpri-Chinchwad, Ranjangaon)
- Aurangabad +25 km (Waluj, Shendra)
- Nashik +20 km

**Delhi NCR + North (Ex Delhi package)**
- Delhi +40 km (covers Narela, Bawana, Okhla, Mundka)
- Noida +20 km
- Ghaziabad +20 km
- Gurugram +20 km (covers Manesar)
- Faridabad +20 km
- Sonipat +20 km (Kundli, Rai)
- Bahadurgarh +15 km
- Ludhiana +25 km

**South (Ex Chennai / Ex Bengaluru packages)**
- Chennai +40 km (covers Ambattur, Sriperumbudur, Oragadam, Guindy)
- Coimbatore +25 km
- Hosur +20 km
- Bengaluru +40 km (covers Peenya, Bommasandra, Nelamangala)
- Hyderabad +35 km (covers Jeedimetla, Patancheru, Balanagar)

**Central / East (smaller, optional)**
- Indore +30 km (covers Pithampur, Sanwer)
- Kolkata +30 km (covers Howrah)

Rules:
- Do not add the optional Central/East cities in the first 7 days. Add them only if the core cities give a CPL under ₹300.
- After 14 days, check the "Region" and "DMA/City" breakdown. Remove cities with spend above ₹1,000 and no qualified lead.

### Ad Set 1: Broad
- Daily budget ₹750 (Days 1-7), then ₹650
- Age 25 to 65, all genders
- **Advantage+ audience ON**, no suggestions (fully broad)
- Exclude: Custom Audience "CP27 Leads Submitted" (and the past-customer list, if the owner wants only new people)

### Ad Set 2: Interest
- Daily budget ₹750 (Days 1-7), then ₹650
- **Advantage+ audience OFF** (use original audience options)
- Age 28 to 65, all genders
- Detailed targeting (OR between all):
  - Interests: Plastic, Plastics engineering, Injection moulding, Polymer, Extrusion, Packaging, Packaging and labeling, Rubber, Manufacturing, Industrial machinery, Trade fair, Canton Fair (use whichever exist in Ads Manager search)
  - Behaviours: Small business owners, Business page admins
- Detailed targeting expansion: OFF
- Exclude: "CP27 Leads Submitted"

### Ad Set 3: Retargeting (create now, keep paused until Day 8)
- Daily budget ₹200
- Age 25 to 65
- Advantage+ audience OFF
- Include (OR):
  - Facebook Page engagers: last 180 days
  - Instagram account engagers: last 180 days
  - Lead form: opened but did not submit, last 90 days
  - Website visitors (Pixel): last 90 days
  - Video viewers 50%+ (if any video ads run later)
- Exclude: "CP27 Leads Submitted" (lead form submitted, 180 days)

---

## 5. Instant form

**Form name:** RC | CP27 | Lead Form | Higher Intent
**Form type:** **Higher intent** (adds a review screen and cuts fake leads)

### Intro
- **Background image:** Flyer 4 (Complete Business Package)
- **Headline:** CHINAPLAS 2027 Business Package from India
- **Description (paragraph):**
  Join India's CHINAPLAS 2026 Champion Agency (677 Indian delegates) for CHINAPLAS 2027, 13 to 16 April, Shenzhen.
  Flights, 4 star hotel, visa charges, insurance, Indian dinner, fairground transfers and a tour manager. Starting ₹1,08,000 per person (twin sharing, GST and TCS extra).
  Fill this form and our team will share the full itinerary and price for your city.

### Questions
**Custom questions (multiple choice, all required):**
1. **Which city will you travel from?**
   Mumbai / Delhi / Bengaluru / Chennai / Ahmedabad / Other city
2. **Which package are you interested in?**
   CHINAPLAS only / CHINAPLAS + Canton Fair / CHINAPLAS + Kuala Lumpur / CHINAPLAS + Macau / Not sure yet
3. **How many people will travel?**
   1 / 2 / 3 to 5 / 6 or more
4. **What is your business?**
   Plastic product manufacturer / Machinery or moulds / Raw materials or chemicals / Packaging / Trader or distributor / Other

**Prefill questions (contact info):**
- Full name
- Phone number (must be a WhatsApp number)
- Email
- Company name

### Privacy policy
- Link text: Privacy Policy
- URL: [confirm the rctrips.com privacy page]

### Completion screen
- **Headline:** Thank you! Your enquiry is received.
- **Description:** Our CHINAPLAS team will call or WhatsApp you shortly with the full itinerary and price. For a faster reply, WhatsApp us now.
- **CTA:** Call business, +91 7290012474. Alternatively: View website, www.rctrips.com

---

## 6. Ads (one per creative)

Ad placement: Ads 1-4 go in Ad Sets 1 and 2. Ads 5 and 6 go in Ad Set 3 (Retargeting), together with Ad 2.

Common settings for every ad:
- Identity: RC Trips Facebook Page + Instagram account
- Format: Single image (Flyers 1 to 5, 1080x1350, 4:5). Carousel (3 cards, 4:5)
- **Advantage+ creative enhancements: turn ALL OFF** (no auto music, filters, text changes or image expansion)
- Multi-advertiser ads: OFF
- Form: RC | CP27 | Lead Form | Higher Intent
- URL parameters: utm_source=meta&utm_medium=paid&utm_campaign=chinaplas27&utm_content={{ad.name}}

### Ad 1: Flyer 5, "Going to CHINAPLAS 2027?" (Pain)
- **Ad name:** CP27 | Pain | Going To
- **Primary text:**
  Going to CHINAPLAS 2027 in Shenzhen? Visa, hotel, transfers and food can take weeks to sort out.
  We handle it all for you:
  ✅ Flights + 4 star hotel
  ✅ China visa charges included
  ✅ Daily AC coach to the fairground
  ✅ Daily Indian dinner
  ✅ Red Carpet tour manager with the group
  CHINAPLAS 2026 Champion Agency with 677 Indian delegates.
  Starting ₹1,08,000 per person (twin sharing, GST and TCS extra).
  Tap below to get the full itinerary and price for your city.
- **Headline:** CHINAPLAS 2027 Package from India
- **Description:** 13 to 16 April | Shenzhen
- **CTA button:** Get quote

### Ad 2: Flyer 4, Complete Business Package (Offer)
- **Ad name:** CP27 | Offer | Complete Package
- **Primary text:**
  CHINAPLAS 2027 | 13 to 16 April | Shenzhen
  Complete business package from India:
  ✈️ Return flights
  🏨 4 star hotel
  🛂 Visa charges + travel insurance
  🍛 Breakfast + daily Indian dinner
  🚌 Fairground transfers
  Ex Mumbai ₹1,08,000 | Ex Delhi ₹1,11,000 | Ex Bengaluru ₹1,20,000
  (Per person, twin sharing. GST and TCS extra.)
  Book with the CHINAPLAS 2026 Champion Agency.
- **Headline:** Starting ₹1,08,000 per person
- **Description:** Flights + Hotel + Visa
- **CTA button:** Book now

### Ad 3: Flyer 3, 2 Fairs, 1 Trip (Combo)
- **Ad name:** CP27 | Combo | 2 Fairs 1 Trip
- **Primary text:**
  Visit 2 fairs in 1 trip.
  CHINAPLAS 2027 in Shenzhen (13 to 16 April) + Canton Fair Phase 1 in Guangzhou.
  6 nights / 7 days with 4 star hotels in both cities, flights, visa, insurance and daily Indian dinner.
  ₹1,35,000 per person Ex Chennai (twin sharing, GST and TCS extra).
  More suppliers, more deals, one trip.
- **Headline:** CHINAPLAS + Canton Fair 2027
- **Description:** 6N/7D complete package
- **CTA button:** Get quote

### Ad 4: Flyer 2, Trust (Proof)
- **Ad name:** CP27 | Proof | Champion Agency
- **Primary text:**
  At CHINAPLAS 2026, Red Carpet Tours took 677 Indian delegates and was named Champion Agency.
  Now taking bookings for CHINAPLAS 2027, Shenzhen.
  ✅ Group travel with our tour manager
  ✅ 4 star hotel with daily fair transfers
  ✅ Visa and insurance handled
  ✅ Exclusive travel kit
  Starting ₹1,08,000 per person (twin sharing, GST and TCS extra).
- **Headline:** Join the 2027 Group
- **Description:** India's CHINAPLAS Champion Agency
- **CTA button:** Sign up

### Ad 5: Flyer 1, Extensions
- **Ad name:** CP27 | Extension | Business Then Explore
- **Primary text:**
  Business first. Then explore.
  Add a short holiday to your CHINAPLAS 2027 trip:
  🇲🇴 CHINAPLAS + Macau: ₹1,38,500 Ex Delhi
  🇲🇾 CHINAPLAS + Kuala Lumpur: ₹1,29,500 Ex Ahmedabad
  🇨🇳 CHINAPLAS + Canton Fair: ₹1,35,000 Ex Chennai
  City tour + Indian meals included.
  (Per person, twin sharing. GST and TCS extra.)
- **Headline:** CHINAPLAS 2027 + Holiday
- **Description:** Choose your package
- **CTA button:** Get quote

### Ad 6: Carousel (Retargeting ad set only, once card 3 is ready)
- **Ad name:** CP27 | RT | Carousel
- Cards: Card 1 (Intro), Card 2 (What's Included), Card 3 (Choose Your Package)
- **Primary text:**
  Still planning your CHINAPLAS 2027 trip? Swipe to see everything included and the price for your city.
  Group seats are filling. Fill the form and our team will share the full itinerary.
- Card headlines: 1) CHINAPLAS 2027 Package | 2) What's Included | 3) Choose Your Package
- **CTA button:** Get quote
- Note: only use "seats filling" wording if it is true. Otherwise delete that line.

---

## 7. Launch timeline
| Day | Action |
|---|---|
| Day 0 | Build everything PAUSED. Owner reviews previews. Owner approves. Activate Ad Sets 1 and 2 (₹750 each) |
| Days 1 to 7 | **No edits** (learning phase). Only check that ads are delivering and leads are arriving |
| Day 8 | Review results (rules below). Lower Ad Sets 1 and 2 to ₹650 each, activate Ad Set 3 (Retargeting, ₹200). Total stays ₹1,500 |
| Days 10 to 14 | Create the scaling campaign `RC \| CHINAPLAS27 \| Leads \| CBO Scale` (CBO, broad, Advantage+ audience) with the 2 best ads. Pause the test ad sets; scaling campaign gets ₹1,300/day, Retargeting stays ₹200. Total stays ₹1,500 |
| Every 3 days after | Total budget stays ₹1,500/day unless the owner approves more. Any increase: 20% max at a time |
| 15 Mar 2027 | Switch to "last call" copy |
| 5 Apr 2027 | Stop all ads |

---

## 8. Rules for judging ads
- **Target CPL:** ₹300. Acceptable up to ₹500 (B2B travel)
- Judge each ad only after **7 days or ₹1,000 spend**, whichever comes later
- **Pause an ad** if CPL is above ₹600 after ₹1,000 spend
- **Pause an ad** with CTR below 0.6% after 3,000 impressions
- **Winner:** CPL below ₹300 and at least 30% of leads qualified (sales team feedback)
- Optional automated rule in Ads Manager: "Turn off ad if cost per lead > ₹600 AND amount spent > ₹1,000, checked daily"

---

## 9. Lead handling (most important for results)
1. Connect the form to a Google Sheet or CRM (Meta Leads Center, or Zapier / Pabbly)
2. **Call or WhatsApp every lead within 15 minutes** (9 am to 9 pm)
3. WhatsApp first message:
   "Hi {Name}, thank you for your interest in CHINAPLAS 2027 with RC Trips. Sharing the full itinerary for your city ({City}). When is a good time for a 5 minute call? Team RC Trips, +91 7290012474"
4. Tag each lead in the sheet: Hot / Warm / Cold / Fake
5. Share lead quality with the ads manager every 3 days, because the winner is judged by **quality**, not just CPL

---

## 10. Pending before launch
- [ ] Ad account confirmed
- [ ] Page Lead Ads Terms accepted
- [ ] Privacy policy URL
- [ ] Carousel card 3 (prices) made
- [ ] Group photo in the flyers checked against the real 2026 photo
- [ ] Past customer list uploaded (optional)
