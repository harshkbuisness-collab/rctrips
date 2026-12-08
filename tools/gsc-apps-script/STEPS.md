# Setup (5 minutes) – use the Google account that owns rctrips.com in Search Console
1. Open sheets.new (new Google Sheet). Name it "RC Trips GSC".
2. Extensions > Apps Script.
3. Delete everything in Code.gs, paste Code.gs from this folder. Save.
4. Project Settings (gear) > tick "Show appsscript.json manifest file in editor".
   Open appsscript.json, replace with the file from this folder. Save.
5. Run > select function `exportAll` > Run. Allow the permissions (Advanced > Go to project > Allow).
6. Back in the Sheet, reload. Menu "GSC" > "2. Inspect URLs". It continues by itself every minute until done.
7. Share the Sheet with me (or download as .xlsx and upload here). I will mark every wrong page.

Tabs created: Pages (all URLs that got impressions = indexed & showing), Queries, Sitemaps,
Inspect (index status + Google-chosen canonical for every URL).
Look at Inspect column "canonical OK?" = NO and old 2025/2026 URLs with verdict PASS.
