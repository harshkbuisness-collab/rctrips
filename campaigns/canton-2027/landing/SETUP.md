# Canton Fair 2027 Landing Page: Setup (approx. 15 minutes)

## Folder me kya hai
- `index.html`: poora landing page
- `img/`: images. Logos official website rctrips.com se liye gaye hain. Banners Codex se bane hain. Group photos aapki package PDF se hain.
- `apps-script/Code.gs`: ye code form ki leads ko Google Sheet me bhejta hai

## Step 1: Google Sheet ready karo
1. Ye sheet kholo: https://docs.google.com/spreadsheets/d/1oYu_QfjTb3F2nyCqIcgydj-xS_EospaP1j_dRV5x8a8/edit
2. Menu me **Extensions → Apps Script** pe jao.
3. Wahan jo code pehle se hai, use hata do. `apps-script/Code.gs` ka poora code paste karo, phir **Save** dabao.
4. Upar function dropdown me **setup** chuno aur **Run** dabao. Google permission maangega, **Allow** kar do.
   Isse sheet me "Leads" naam ka tab ban jayega, saare column headings ke saath.
5. (Optional) Har nayi lead ka email chahiye to code me `NOTIFY_EMAIL = ""` ke andar apna email daal do, aur dobara Save karo.

## Step 2: Web app deploy karo
1. Apps Script me **Deploy → New deployment** pe jao.
2. Type me **Web app** chuno.
3. Ye settings rakho:
   - Execute as: **Me**
   - Who has access: **Anyone**
4. **Deploy** dabao aur jo **Web app URL** mile, use copy kar lo. Wo `https://script.google.com/macros/s/.../exec` jaisa dikhega.

## Step 3: URL page me daalo
`index.html` kholo. Upar SETTINGS section me:
- `SCRIPT_URL: "PASTE_YOUR_APPS_SCRIPT_WEB_APP_URL_HERE"` ki jagah apna Web app URL daalo.
- `PIXEL_ID: ""`: Meta Pixel ID ho to yahan daalo. Isse Meta ko Lead event jayega aur ads khud behtar optimise honge.

## Step 4: Page live karo
Sabse achha hai ki page apni website pe lage, jaise `rctrips.com/canton-fair-2027/`. Isse logon ka bharosa badhta hai, aur Meta domain bhi verify ho jata hai.
Website developer ko poora `canton_landing` folder de do.

Jaldi live karna ho to free option bhi hai: https://app.netlify.com/drop pe folder drag and drop kar do.

## Step 5: Test karo
Page pe form bharo, apna number daal ke. Sheet ke "Leads" tab me kya dikhna chahiye:
- Step 1 ke baad ek row aayegi: Status **Partial**. Isse un logon ke number bhi mil jaate hain jo form beech me chhod dete hain.
- Form poora bharne pe wahi row update hogi: Status **Complete**, saath me Lead Score aur Label (HOT / WARM / COLD).
- Row ka rang: HOT hara, WARM peela, COLD grey, Partial gulabi.

## Har ad ke liye alag headline (message match)
Page ki headline URL ke `angle` se badalti hai, taaki jo ad dekha wahi baat page pe dikhe:
- `?angle=visa`: Visa / PAR wale ad ke liye
- `?angle=b2b`: B2B seller meetings wale ad ke liye
- `?angle=first`: pehli baar China jaane walon ke liye
- `?angle=dinner`: networking dinner wale ad ke liye
- `?angle=market`: market tour / Yiwu wale ad ke liye
- Agar angle nahi diya, to normal headline dikhegi.

Example: `https://<aapka-page>/?angle=visa&utm_source=meta&utm_medium=paid&utm_campaign=canton_apr27&utm_content={{ad.name}}`

## Meta ads me URL kaise daalein
Ad me website URL ye rakho:
```
https://<aapka-page>/?utm_source=meta&utm_medium=paid&utm_campaign=canton_apr27&utm_content={{ad.name}}
```
Isse sheet me dikhega ki kaun si lead kis ad se aayi.

## Lead quality kaise aati hai
- Form 4 chhote steps me hai. Isse sirf serious log poora bharte hain, aur casual log Partial me reh jaate hain.
- Form me ₹75,000 registration amount pehle hi bata diya gaya hai.
- Mobile number check hota hai: 10 digit, aur 6 se 9 se shuru hona chahiye.
- Spam rokne ke liye do jaanch hain: ek chhupa hua field jo sirf bots bharte hain, aur bahut jaldi submit karne pe block.
- Lead Score se sales team ko pata chalta hai ki pehle kisko call karna hai. Score in cheezon se banta hai: passport ready hai ya nahi, kab tak book karna hai, kitne log aa rahe hain, aur kis cheez ka business hai.
- Sheet me **Sales Status** aur **Sales Notes** column team ke update karne ke liye hain.
