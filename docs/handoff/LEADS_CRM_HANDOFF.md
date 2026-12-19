# Handoff — Marketing Leads Sheet → CRM pipeline (2026-12-19)

Continuation notes for the leads / CRM work (separate from the rctrips.com admin package work).
**This repo is PUBLIC: never commit credentials, customer names/phones, or the sheet ID.** Ask the owner for those in chat.

## Systems
- **Marketing sheet** (Google Sheets, ID from owner). Main tab `All Leads` (gid 359603840).
  Columns: A Date · B Name · C Contact · D Email · E Notes · F Type (leisure/tradefair/visa) · G Destination/Fair ·
  H Branch (customer city) · I Pax · J Sales Agent · K CC · L Sender · M Agent Email · N Qualified · O Sales Remarks ·
  P Meta Lead ID (`l:` = Meta, `wa:` = WhatsApp) · Q CRM Push status · R Email Action ("Send") · S Email Status (SENT) · T timestamp.
  Rows get re-sorted live → always re-read column C right before writing.
- Other tabs used by code: `Employees` (B name, A branch, E email, F Active; G–I = CRM requirement / fairs / CRM active, added 19-Dec),
  `Agent Rules` (Type, Fair contains, Branch, Agent; first match wins; comma list = round robin), `Trade Fair Aliases`.
- **CRM**: https://rctrips.com/crm (CodeIgniter). One login per account at a time — a manual/scripted login ends the Apps Script session.
  - Lead list `/crm/leads?keyword=PHONE` (links now `/crm/leads/{id}?from=leads`), lead page `/crm/leads/{id}`.
  - Create `POST /crm/marketing-leads/create` (name, email, mobile, office_id, departure_city, lead_type=5, lead_source, message,
    service_type tradefair+tradefair_id | leisure/visa+destination).
  - Assign `POST /crm/leads/assign` (lead_id, employee_ids[]). Edit `POST /crm/leads/update-details`.
  - Assign Project page `/crm/assignments` = employee list + branch + assigned fairs (`/crm/employees` is 403 for our login).
  - Offices: Delhi 1, Mumbai 2, Chennai 3, Ahmedabad 4. Fair ids: APPP 31, CAC 35, Chinaplas 44, Canton China 2027 70, WHX 111, GIFA 121.

## Apps Script (live code copies in `tools/leads-pipeline/`)
- `LeadPipeline.gs` — `pipelineRun` every minute: new Meta/WhatsApp leads → All Leads, branch/agent, push BATCH rows to CRM
  (max 12/run), queue manual rows. Lead mail only for rows in the Send set and S≠SENT (no duplicate mails).
  Mail TO addresses are redacted here — real ones stay in Apps Script.
- `CrmLoginGuard.gs` (must be the LAST file) — one stored CRM session, login rate-limits, cookie rotation.
  **19-Dec fix (to paste/verify in Apps Script):** new `plGet_` at the end — on a login page it re-logs in once and retries,
  so "❌ retry: CRM employee list not found" no longer happens after someone else logs in.
- `BranchFill.gs` (number series / notes → branch), `AgentFill.gs` (fair-name fix + Agent Rules), `KeepSent.gs`.
- Mailer (separate project) handles column R "Send" via onEdit → API writes to R do NOT trigger it.

## State at 19-Dec-2026
- All pending rows of 17–19 Dec are in CRM (#9815–#9857), Q column shows the CRM #. Old duplicates were re-created as
  same-day leads on owner's request (rule: no duplicate on the same day; a new lead on a later day is OK).
- Employees tab synced with CRM (inactive marked No; Serena Nathan, Neeta Sakat, Mohd Rafi added — emails blank, owner to fill).
- Column J dropdown reset to the 23 active CRM employees.
- CRM report (Oct–Dec) was delivered as xlsx to the owner (not in repo).

## Open items
1. Owner to paste the `plGet_` fix into CrmLoginGuard.gs and check the `pipelineRun` trigger exists (it seemed stalled once).
2. DONE in repo 19-Dec (owner to paste into Apps Script): `branchFill_(allRows, waitMs)` returns -1 if lock busy; menu calls
   (`branchFillNow`, `branchAndAgentFillNow`, `branchFillAll`) wait 30 s, then toast "Sheet busy hai…". Files: BranchFill.gs, AgentFill.gs.
3. Agent Rules: GIFA → Serena Nathan row added (row 27, above Chennai catch-all) 19-Dec. Chinaplas rules set from CRM assignments 19-Dec (owner: "do it own"): Ahmedabad → Panara, Trupti, Prashant (round robin); Chennai → Christine (no Chennai employee has Chinaplas in CRM); others → Umesh Gururani (was Riya). Riya is not on Chinaplas in CRM. Serena's email blank in Employees.
4. `plMatchFair_` assumes current year when fair name has no year (offer: pick the upcoming edition) — awaiting OK.
5. CRM lead #9389 (Malaysia booking, Mayank) is marked Closed/Lost — owner/Mayank to correct.
6. Old CRM lead #9528 (visa) still assigned to Riya; new #9856 assigned to Pallavi.

7. Check 19-Dec: 2 new rows waiting (Dubai leisure Mumbai: J blank though leisure rule exists → check AgentFill; Vietnam: H blank). 18-Dec manual row (Printing South China) still "queued", not in CRM.

## Owner rules for this work
- Plan first for code changes; change only after OK. Never break the Meta form → Sheet → CRM sync.
- Never ask for / write API keys, tokens, passwords in chat or repo.
- Questions = answer only, no edits. Don't create CRM leads unless asked. Minimise own CRM logins.
- No duplicate emails. WhatsApp leads are not sent to CAPI. Reply in the owner's language (Hinglish/Hindi/English), short.
