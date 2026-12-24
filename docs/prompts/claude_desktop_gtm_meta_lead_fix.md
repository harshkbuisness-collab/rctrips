You are helping RC Trips (rctrips.com) fix their Meta Lead tracking. Use the browser where I am already logged in to Google and Facebook. Never type or ask for any password, token or API key. Do only the steps below. Do not change, delete or publish anything else. If something looks different from what I describe, stop and tell me instead of guessing.

TASK 1: Publish the GTM fix from the Google Sheet
1. Open this Google Sheet: https://docs.google.com/spreadsheets/d/1zRmnMe09Rsw8bkIYdKmqo1wT-9fXC77Yh_YSdCubYw8/edit
2. In the top menu click "RC Trips GA4", then click "7. Apply GTM Meta Lead fix (publishes)".
3. If Google asks for permission, choose my account and click Allow.
4. A popup lists: use the trigger for form_submission_success, create tag "Meta - Lead on form success", create tag "GA4 - cta_click", create a version and PUBLISH. Click Yes.
5. Wait for the "Done" popup. Copy its full text exactly. If you see "Stopped" or an error instead, copy that text exactly and stop here.
6. Then click "RC Trips GA4" > "6. Check GTM (read only)" and copy every row of the "GTM_Check" tab.

TASK 2: Delete 2 old button click Lead rules in Meta Events Manager
1. Open https://business.facebook.com/events_manager2 and choose the dataset "Red Carpet Tours" with ID 1560588521608372.
2. Go to the Settings tab, find "Event setup" and click "Open Event Setup Tool". If it asks for a website, enter https://rctrips.com and open it.
3. In the tool, find the list of tracked button events. Before deleting anything, write down every rule you see (button text and event name).
4. Delete ONLY these two rules:
   - the button "Get a Callback" (or "get callback") that sends the event Lead
   - the button "Submit" that sends the event Lead
5. Do NOT delete or edit any other rule. Keep WhatsApp/SMS/Contact Us (Contact), Verify OTP (CompleteRegistration) and all ViewContent rules.
6. Close the tool and confirm the two Lead rules are gone.

WHAT TO SEND BACK (one message)
- Task 1: the exact "Done" (or error) text, and all rows of the GTM_Check tab.
- Task 2: the full list of rules you saw before deleting, which two you deleted, and the list left after.
- Anything that did not match these instructions.
