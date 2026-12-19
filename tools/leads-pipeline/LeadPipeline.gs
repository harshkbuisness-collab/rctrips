// FIX 08-Dec: (1) CRM table read by header (Assigned To / Date) — no more false 'assignment not confirmed'
//   (2) 'CRM session expired' → re-login once + retry same row; quick retry (2 min) for these errors
//   (3) assignment re-checked 3x  (4) mail list keyed by phone, not row number (safe after sorting)
// FIX 12-Dec: (5) SIGN China '&' / '+' (same fair twice in CRM) no longer 'not matched' — picks SIGN China & DPES China 2027
// RCT — Lead pipeline (Marketing sheet project; runs on Google's servers, no PC needed).
//
//   Leisure + Domestic "Master Leads"  →  Marketing › All Leads (Marketing format, agent assigned)
//                                       →  CRM (lead created + assigned, 10:00–18:00 IST)
//                                       →  "CRM Push" column in All Leads says sent / waiting / error
//   Status + Sales Remarks come back into All Leads through CrmSync (N = Lead Type, O = Sales Remarks).
//
// Needs CrmSync.gs (crmLogin_, crmFetch_, crmText_) and Code.gs (norm) in the same project, and the
// Script Properties CRM_EMAIL / CRM_PASSWORD that CrmSync already uses.
//
// ONE-TIME: select "pipelineSetup" → Run. It starts with the leads of today (IST) and runs every minute.

const PL = {
  SOURCES: [
    { name: 'Leisure', id: '1WppfSWosKcdeXoDGdSdNw4BDH1TqIw8FnIOFLvxh2Y0', byBranch: true },   // agent by the lead's branch (below)
    { name: 'Domestic', id: '1NzE31tyYxOO6ae7KS3-8k4TvSte7EUB-O0VqjksG7IQ', agents: ['Gayitari'] }
  ],
  // Leisure: branch → agents (in turn). Branch comes from the form's state / city / departure answer;
  // when the form doesn't say, the row waits with "📍 choose branch" and a dropdown in column H.
  BRANCH_AGENTS: {                       // LEISURE: branch → agents (in turn). Empty list = that branch's leads go to Delhi.
    Delhi: ['Shivani Manchanda', 'Mohit Kala'],
    Mumbai: ['Taneesha'],
    Ahmedabad: [],
    Chennai: ['Christine Angel']
  },
  VISA_AGENTS: {                         // VISA (Meta visa forms, Lead Type "visa")
    Delhi: ['Rohtash'],
    Mumbai: ['Pallavi Adate'],
    Ahmedabad: [],
    Chennai: ['Christine Angel']
  },
  // TRADE FAIR rows typed by hand with Branch (H) + Trade fair (G) but no agent (J): agent from this table.
  // Specialists first (in turn); else the branch's general agent; Ahmedabad without a specialist → Delhi.
  FAIR_AGENTS: {
    Delhi: { 'All in Print': ['Aryan Maxoul'], 'Printing South China': ['Aryan Maxoul'], 'Canton Fair China 2025': ['Deepak Sharma'],
      'CILF': ['Jyoti Kaur'], 'LOUPE South China': ['Jyoti Kaur'], 'WHX Dubai': ['Jyoti Kaur'],
      'Hotel Equipment Guangzhou': ['Riya Jha'], 'ITMA ASIA': ['Riya Jha'], 'Automechanika Shanghai': ['Suneet Pathela'] },
    Mumbai: { 'CAC Agrochem': ['Bajirao Sarwade'], 'CMEF China': ['Bajirao Sarwade'], 'MEDICA': ['Bajirao Sarwade'],
      'BAU China': ['Dakshata Patil'], 'ITMA ASIA': ['Dakshata Patil'], 'All in Print': ['Deepali Patil'], 'Automechanika Shanghai': ['Deepali Patil'],
      'Glasstec': ['Deepali Patil'], 'Bauma China': ['Divya Sawant'], 'Canton Fair': ['Pallavi Adate'] },
    Chennai: { 'MEDICA': ['Christine Angel'], 'ITMA ASIA': ['Christine Angel'], 'Canton Fair': ['Fazilath Banu A'],
      'BAU China': ['Madhumitha'], 'Bauma China': ['Madhumitha'] },
    Ahmedabad: { 'Auto Guangzhou': ['Shiv Rathore'], 'HKPCA': ['Shiv Rathore'], 'CILF': ['Trupti Vagela'], 'Hotel Equipment Guangzhou': ['Trupti Vagela'] }
  },
  FAIR_GENERAL: { Delhi: 'Umesh Gururani', Mumbai: 'Narayan Kabra', Chennai: 'Vimal Bhatt', Ahmedabad: '' },
  // Leads of these agents are kept in All Leads but NOT sent to the CRM (domestic is paused).
  HOLD_AGENTS: ['Sahil Gupta', 'Gayitari'],
  // MANUAL AGENT: the script fills Branch (when the form says it) but NEVER picks the agent.
  // Column J gets a dropdown of that branch's employees (Employees tab); you choose, then "Send" (Email Action).
  MANUAL_AGENT: true,
  // Leisure-sheet leads whose destination / campaign names a fair are trade-fair leads, not leisure.
  FAIR_WORDS: /canton|chinaplas|\bplas\b|sign\s*china|dpes|appp|whx|arab\s*health|cphi|cac\b|agrochem|itma|gifa|achema|gulfood|refrigeration|\bexpo\b|\bfair\b|exhibition/i,
  PICK_AGENT: '👤 agent chuno (column J), phir Send',
  HOLD: '⏸ hold — domestic band hai (CRM mein nahi bheji)',
  BRANCH_WORDS: {
    Delhi: 'delhi|new delhi|ncr|noida|greater noida|gurgaon|gurugram|ghaziabad|faridabad|haryana|punjab|chandigarh|uttar pradesh|lucknow|kanpur|agra|meerut|varanasi|rajasthan|jaipur|jodhpur|udaipur|uttarakhand|dehradun|himachal|shimla|jammu|kashmir|srinagar|bihar|patna|jharkhand|ranchi',
    Mumbai: 'mumbai|bombay|navi mumbai|thane|maharashtra|pune|nagpur|nashik|aurangabad|goa',
    Ahmedabad: 'gujarat|ahmedabad|surat|vadodara|baroda|rajkot|gandhinagar',
    Chennai: 'tamil nadu|chennai|madras|coimbatore|madurai|kerala|kochi|cochin|trivandrum|thiruvananthapuram|karnataka|bangalore|bengaluru|mysore|telangana|hyderabad|andhra|vijayawada|visakhapatnam|vizag|odisha|orissa|bhubaneswar'
  },
  MASTER: 'Master Leads',
  MARKETING_GID: 359603840,
  // All Leads columns (1-based) — Date | Name | Contact | Email | Notes | type | Destination | Branch | Pax | Sales Agent … Agent Email
  COL: { date: 1, name: 2, contact: 3, email: 4, notes: 5, type: 6, destination: 7, branch: 8, pax: 9, agent: 10, agentEmail: 13 },
  REF_HEADER: 'Meta Lead ID',            // new columns at the end of All Leads (found by header)
  PUSH_HEADER: 'CRM Push',
  WORK_START: 10, WORK_END: 18,          // CRM pushes only in this IST window; rows wait in All Leads until then
  // Daily batch: new leads wait in All Leads ("⏳ waiting"). The first run at/after 10:00 IST marks every waiting row
  // "⏳ sending (10 AM batch)" and only those go to the CRM that day; leads that come later wait for tomorrow's batch.
  // When the batch is through, the lead report mail (ReportMail.gs) goes out once by itself.
  BATCH: '⏳ sending to CRM',            // set by the mailer's "Send" (Email Action) — this project then creates the CRM lead
  REPORT_LATEST_HOUR: 12,                // report mail goes by 12:00 even if a few rows are still retrying
  MAX_NEW_PER_RUN: 30,
  MAX_PUSH_PER_RUN: 12,
  SKIP_IF_PHONE_WITHIN_DAYS: 7,          // phone already in All Leads this recently (e.g. typed by hand) → not added again
  TZ: 'Asia/Kolkata',
  CHOOSE: '📍 choose branch (column H)',
  QUEUED: '⏳ queued (manual row)',
  FAIR_ALIASES_TAB: 'Trade Fair Aliases',  // optional tab: A = name as typed, B = exact CRM trade fair name
  YELLOW: '#ffff00',                       // Master row that reached All Leads / All Leads row that reached the CRM
  HIGHLIGHT_EVERY_MIN: 5
};

function pipelineSetup() {
  const props = PropertiesService.getScriptProperties();
  if (!props.getProperty('PL_SINCE')) {
    const d = Utilities.formatDate(new Date(), PL.TZ, 'yyyy-MM-dd');
    props.setProperty('PL_SINCE', String(new Date(d + 'T00:00:00+05:30').getTime()));   // start of today (IST)
  }
  props.setProperty('PIPELINE_ON', 'true');       // tells the Chrome extension to stop its own auto-push
  ScriptApp.getProjectTriggers().filter(t => t.getHandlerFunction() === 'pipelineRun').forEach(t => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('pipelineRun').timeBased().everyMinutes(1).create();
  return pipelineRun();
}

function pipelineRun() {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(30000)) return 'busy';
  try {
    const sh = SpreadsheetApp.getActiveSpreadsheet().getSheets().filter(s => s.getSheetId() === PL.MARKETING_GID)[0];
    const cols = plEnsureCols_(sh);
    const added = plAddNewLeads_(sh, cols);
    const chosen = plAssignChosen_(sh, cols);
    const pushed = plPushToCrm_(sh, cols);          // runs before queuing, so a new manual row waits 1 minute
    const manual = plQueueManual_(sh, cols);
    plHighlight_(sh, cols, added || pushed);
    return `added to All Leads: ${added} · branch chosen: ${chosen} · CRM: ${pushed} · manual rows queued: ${manual}`;
  } finally {
    lock.releaseLock();
  }
}

// Once a day, when the 10 AM batch has reached the CRM (or by REPORT_LATEST_HOUR), mail the lead report (ReportMail.gs).
function plAutoReport_(sh, cols) {
  const p = PropertiesService.getScriptProperties(), today = Utilities.formatDate(new Date(), PL.TZ, 'yyyy-MM-dd');
  if (p.getProperty('PL_BATCH_DAY') !== today || p.getProperty('PL_REPORT_DAY') === today) return;
  if (typeof reportSend !== 'function') return;                    // ReportMail.gs not in the project
  const last = plLastDataRow_(sh);
  const left = last < 2 ? 0 : sh.getRange(2, cols.push, last - 1, 1).getDisplayValues().filter(r => r[0] === PL.BATCH).length;
  const hour = Number(Utilities.formatDate(new Date(), PL.TZ, 'H'));
  if (left && hour < PL.REPORT_LATEST_HOUR) return;               // batch still going
  p.setProperty('PL_REPORT_DAY', today);                          // set first: never two mails on one day
  try { reportSend(false); } catch (e) { console.log('auto report failed: ' + e.message); }
}

// ---- 📤 Send button (menu "📧 Lead Report" → "📤 Waiting leads bhejo"): CRM + one mail per lead ----
const PL_MAIL = {
  TO: 'REDACTED@rctrips.com,REDACTED@rctrips.com,REDACTED@rctrips.com',
  CC: 'marketing2@rctrips.com',
  NAME: 'RCT Marketing'
};
function plSendSet_() { try { return JSON.parse(PropertiesService.getScriptProperties().getProperty('PL_SEND_ROWS') || '{}'); } catch (e) { return {}; } }
function plSaveSendSet_(o) { PropertiesService.getScriptProperties().setProperty('PL_SEND_ROWS', JSON.stringify(o)); }

function plSendNow() {
  const ui = SpreadsheetApp.getUi();
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheets().filter(s => s.getSheetId() === PL.MARKETING_GID)[0];
  const cols = plEnsureCols_(sh), last = plLastDataRow_(sh);
  if (last < 2) return ui.alert('All Leads khaali hai.');
  const n = last - 1;
  const state = sh.getRange(2, cols.push, n, 1).getDisplayValues(), agents = sh.getRange(2, PL.COL.agent, n, 1).getDisplayValues();
  const held = i => PL.HOLD_AGENTS.some(a => String(agents[i][0]).toLowerCase().indexOf(a.toLowerCase()) >= 0);
  const pick = [];
  state.forEach((r, i) => { if (/^⏳ waiting|^⏳ queued|^❌ retry|^❌ agent/.test(r[0]) && !held(i) && String(agents[i][0]).trim()) pick.push(i); });
  const choose = state.filter(r => r[0] === PL.CHOOSE).length;
  if (!pick.length) return ui.alert('Bhejne ke liye koi waiting lead nahi hai.' + (choose ? '\n' + choose + ' lead(s) par branch (H) chunni baaki hai.' : ''));
  const ok = ui.alert('📤 ' + pick.length + ' leads bhejni hain?', 'Har lead CRM mein jayegi aur har lead ki alag mail jayegi:\nTo: ' + PL_MAIL.TO + '\nCC: ' + PL_MAIL.CC +
    (choose ? '\n\n(' + choose + ' lead par branch nahi chuni — wo nahi jayengi)' : ''), ui.ButtonSet.YES_NO);
  if (ok !== ui.Button.YES) return;
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(60000)) return ui.alert('Sheet abhi busy hai, 1 minute baad dobara dabao.');
  try {
    const set = plSendSet_(), phones = sh.getRange(2, PL.COL.contact, n, 1).getDisplayValues();
    pick.forEach(i => { state[i][0] = PL.BATCH; const p = norm(phones[i][0]); set[p ? 'p:' + p : i + 2] = 1; });
    sh.getRange(2, cols.push, n, 1).setValues(state);
    plSaveSendSet_(set);
    const t0 = Date.now();
    let sent = 0;
    while (Date.now() - t0 < 270000) {                              // ~4.5 min here; the rest continues every minute by itself
      const r = plPushToCrm_(sh, cols);
      const k = Number(String(r).split(' ')[0]) || 0;
      sent += k;
      if (!sh.getRange(2, cols.push, n, 1).getDisplayValues().some(x => x[0] === PL.BATCH)) break;
      if (/not reachable/i.test(String(r))) break;
    }
    plHighlight_(sh, cols, true);
    const left = sh.getRange(2, cols.push, n, 1).getDisplayValues().filter(x => x[0] === PL.BATCH).length;
    ui.alert('✅ ' + sent + ' leads CRM mein gayi + har ek ki mail gayi.' + (left ? '\n' + left + ' baaki — agle kuch minute mein apne aap jayengi.' : '') +
      '\n❌ wali rows ka reason "CRM Push" column mein dekho.');
  } finally { lock.releaseLock(); }
}

// One mail per lead (same as before: each lead separately).
function plLeadMail_(v, mark, ref) {
  const esc = x => String(x == null ? '' : x).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const type = plType_(v[5]);
  const typeName = { leisure: 'Leisure', visa: 'Visa', tradefair: 'Trade Fair', mice: 'MICE' }[type] || v[5];
  const crm = (String(mark).match(/#\d+/) || [''])[0];
  const source = /^wa:/.test(ref) ? 'WhatsApp' : ref ? 'Meta Ads' : 'Manual';
  const rows = [['Date', v[0]], ['Name', v[1]], ['Mobile', v[2]], ['Email', v[3]], ['Lead type', typeName], [type === 'tradefair' ? 'Trade fair' : 'Destination', v[6]],
    ['Branch', v[7]], ['Pax', v[8]], ['Assigned to', v[9]], ['Source', source], ['CRM lead', crm], ['Requirement / notes', v[4]]];
  const html = '<div style="font-family:Arial,sans-serif;font-size:14px;color:#111">Dear Sir / Ma\'am,<br><br>Please find the new lead details below:<br><br>' +
    '<table style="border-collapse:collapse;min-width:420px">' + rows.map(r => '<tr><td style="border:1px solid #ddd;padding:7px 10px;background:#f3f4f6;font-weight:bold;width:160px">' +
    esc(r[0]) + '</td><td style="border:1px solid #ddd;padding:7px 10px">' + esc(r[1] || '-') + '</td></tr>').join('') + '</table><br>Regards,<br>RCT Marketing</div>';
  const subject = 'New Lead: ' + (v[1] || 'Contact Person') + ' | ' + typeName + ' | ' + (v[6] || '-') + ' | ' + (v[7] || '-') + ' | ' + (v[9] || '-');
  MailApp.sendEmail(PL_MAIL.TO, subject, rows.map(r => r[0] + ': ' + (r[1] || '-')).join('\n'), { htmlBody: html, cc: PL_MAIL.CC, name: PL_MAIL.NAME, replyTo: 'marketing@rctrips.com' });
}

// ---- 1. Master Leads → All Leads ----
function plAddNewLeads_(sh, cols) {
  const props = PropertiesService.getScriptProperties();
  const since = Number(props.getProperty('PL_SINCE')) || Date.now();
  const last = plLastDataRow_(sh);
  const n = Math.max(last - 1, 0);
  const refs = {}, recentPhones = {};
  if (n) {
    sh.getRange(2, cols.ref, n, 1).getDisplayValues().forEach(r => { if (r[0]) refs[r[0]] = 1; });
    const cutoff = Date.now() - PL.SKIP_IF_PHONE_WITHIN_DAYS * 86400000;
    const dates = sh.getRange(2, PL.COL.date, n, 1).getValues(), phones = sh.getRange(2, PL.COL.contact, n, 1).getDisplayValues();
    phones.forEach((r, i) => {
      const t = dates[i][0] instanceof Date ? dates[i][0].getTime() : Date.parse(String(dates[i][0]).replace(/-/g, ' '));
      if (!isNaN(t) && t >= cutoff) String(r[0]).split(/[\/,;|\n]+/).forEach(p => { const k = norm(p); if (k) recentPhones[k] = 1; });
    });
  }
  const emps = plEmployees_();
  const out = [];
  PL.SOURCES.forEach(src => {
    const m = SpreadsheetApp.openById(src.id).getSheetByName(PL.MASTER);
    if (!m || m.getLastRow() < 2) return;
    const raw = m.getRange(2, 1, m.getLastRow() - 1, 15).getValues(), d = m.getRange(2, 1, m.getLastRow() - 1, 15).getDisplayValues();
    let rr = Number(props.getProperty('PL_RR_' + src.name)) || 0;
    for (let i = 0; i < d.length && out.length < PL.MAX_NEW_PER_RUN; i++) {
      const r = d[i];
      if (/log$/i.test(String(r[9]).trim())) continue;                       // a log tab row, not a lead
      const when = raw[i][14] instanceof Date ? raw[i][14] : raw[i][0];      // Imported At, else Date
      if (!(when instanceof Date) || when.getTime() < since) continue;
      const phone = norm(r[3]);
      const ref = String(r[10]).trim() || (src.name + ':' + phone);
      if (!phone || refs[ref]) continue;
      refs[ref] = 1;
      if (recentPhones[phone]) continue;                                     // already in All Leads (e.g. typed by hand)
      recentPhones[phone] = 1;
      let crmAgent = '', branch = '';
      const type = /visa/i.test([r[9], r[11], r[12]].join(' ')) ? 'visa'                  // VISA campaign / form → visa lead
        : PL.FAIR_WORDS.test([r[6], r[9], r[11], r[12]].join(' ')) ? 'tradefair' : 'leisure'; // fair name in destination / campaign → trade fair
      if (src.byBranch) {
        branch = plDetectBranch_(r[7], r[5]);
        if (branch && !PL.MANUAL_AGENT) { const t = plNextAgent_(props, branch, type); crmAgent = t.agent; branch = t.branch; }
      } else crmAgent = src.agents[rr++ % src.agents.length];
      const emp = crmAgent ? plFindEmp_(emps, crmAgent) : { name: '', branch: '', email: '' };
      out.push({ when: raw[i][0] instanceof Date ? raw[i][0] : when, name: plName_(r[2]), phone: phone, email: r[4] === '-' ? '' : r[4],
        notes: plCleanNotes_(r[5]), destination: plDestination_(r[6], src.name), branch: branch || emp.branch,
        pax: plPax_(r[8], r[5]), agent: emp.name || crmAgent, agentEmail: emp.email, ref: ref, type: type });
    }
    props.setProperty('PL_RR_' + src.name, String(rr));
  });
  if (!out.length) return 0;
  plSummarizeNotes_(out);
  const start = plLastDataRow_(sh) + 1;
  if (sh.getMaxRows() < start + out.length) sh.insertRowsAfter(sh.getMaxRows(), start + out.length - sh.getMaxRows());
  const block = out.map(o => [Utilities.formatDate(o.when, PL.TZ, 'dd-MMM-yyyy'), o.name, o.phone, o.email, o.notes, o.type || 'leisure', o.destination, o.branch, o.pax, o.agent]);
  sh.getRange(start, PL.COL.date, out.length, 10).setValues(block);
  sh.getRange(start, PL.COL.agentEmail, out.length, 1).setValues(out.map(o => [o.agentEmail]));
  sh.getRange(start, cols.ref, out.length, 1).setValues(out.map(o => [o.ref]));
  sh.getRange(start, cols.push, out.length, 1).setValues(out.map(o => [o.agent ? '⏳ waiting' : o.branch ? PL.PICK_AGENT : PL.CHOOSE]));
  // Branch dropdown (H) + agent dropdown (J) on rows that wait for a choice
  const rule = SpreadsheetApp.newDataValidation().requireValueInList(Object.keys(PL.BRANCH_AGENTS), true).setAllowInvalid(true).build();
  out.forEach((o, k) => {
    if (o.agent) return;
    sh.getRange(start + k, PL.COL.branch).setDataValidation(rule);
    plAgentDropdown_(sh, start + k, o.branch);
  });
  return out.length;
}

// ---- 2. All Leads rows added here → CRM (create + assign), 10:00–18:00 ----
// Rows waiting for a branch: once someone picks it in column H, give them that branch's next agent.
function plAssignChosen_(sh, cols) {
  const last = plLastDataRow_(sh);
  if (last < 2) return 0;
  const push = sh.getRange(2, cols.push, last - 1, 1).getDisplayValues();
  const props = PropertiesService.getScriptProperties(), emps = plEmployees_();
  let n = 0;
  push.forEach((p, i) => {
    if (p[0] !== PL.CHOOSE) return;
    const row = i + 2, chosen = String(sh.getRange(row, PL.COL.branch).getDisplayValue()).trim();
    const branch = Object.keys(PL.BRANCH_AGENTS).filter(b => b.toLowerCase() === chosen.toLowerCase().replace(/\s*branch$/, ''))[0];
    if (!branch) return;
    if (PL.MANUAL_AGENT) {                                      // branch chosen → agent dropdown, you pick the agent
      sh.getRange(row, PL.COL.branch).setValue(branch);
      plAgentDropdown_(sh, row, branch);
      sh.getRange(row, cols.push).setValue(PL.PICK_AGENT);
      n++;
      return;
    }
    const type = /visa/i.test(sh.getRange(row, PL.COL.type).getDisplayValue()) ? 'visa' : 'leisure';
    const t = plNextAgent_(props, branch, type), e = plFindEmp_(emps, t.agent);
    sh.getRange(row, PL.COL.branch).setValue(t.branch);
    sh.getRange(row, PL.COL.agent).setValue(e.name);
    sh.getRange(row, PL.COL.agentEmail).setValue(e.email);
    sh.getRange(row, cols.push).setValue('⏳ waiting');
    n++;
  });
  return n;
}

// Column J dropdown: ALL active employees from the Employees tab (the row's branch first).
// Other names can still be typed (allowInvalid).
function plAgentDropdown_(sh, row, branch) {
  const tab = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Employees');
  if (!tab || tab.getLastRow() < 2) return;
  const v = tab.getRange(2, 1, tab.getLastRow() - 1, Math.max(6, tab.getLastColumn())).getDisplayValues()
    .filter(r => r[1] && (!r[5] || /^(yes|active|true|1)$/i.test(String(r[5]).trim())));
  const b = String(branch || '').toLowerCase().replace(/\s*branch$/, '');
  const same = r => String(r[0]).toLowerCase().replace(/\s*branch$/, '') === b;
  let names = v.filter(same).concat(v.filter(r => !same(r))).map(r => String(r[1]).trim());   // all employees, own branch first
  names = names.filter((x, i, a) => x && a.indexOf(x) === i).slice(0, 450);
  if (!names.length) return;
  sh.getRange(row, PL.COL.agent).setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(names, true).setAllowInvalid(true).build());
}

// Next agent for a leisure / visa lead of this branch (in turn). A branch with no agents sends its leads to Delhi.
function plNextAgent_(props, branch, type) {
  const map = type === 'visa' ? PL.VISA_AGENTS : PL.BRANCH_AGENTS;
  if (!(map[branch] || []).length) branch = 'Delhi';
  const list = map[branch], k = 'PL_RR_' + (type === 'visa' ? 'VISA_' : 'BRANCH_') + branch, i = Number(props.getProperty(k)) || 0;
  props.setProperty(k, String(i + 1));
  return { agent: list[i % list.length], branch: branch };
}

// Trade fair typed by hand: agent from FAIR_AGENTS / FAIR_GENERAL ('' = no rule, the row waits for a name in J).
function plFairAgent_(props, branch, fair) {
  const key = s => String(s || '').toLowerCase().replace(/\b20\d\d\b/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
  const f = key(fair);
  if (!f) return null;
  const find = b => {
    const tab = PL.FAIR_AGENTS[b] || {};
    const hit = Object.keys(tab).filter(n => { const k = key(n); return f === k || f.indexOf(k) === 0 || k.indexOf(f) === 0; })
      .sort((x, y) => key(y).length - key(x).length)[0];
    return hit ? { list: tab[hit], name: hit } : null;
  };
  let b = branch, hit = find(b);
  if (!hit && !PL.FAIR_GENERAL[b]) { b = 'Delhi'; hit = find(b); }           // Ahmedabad without a specialist → Delhi
  if (!hit) return PL.FAIR_GENERAL[b] ? { agent: PL.FAIR_GENERAL[b], branch: b } : null;
  const k = 'PL_RR_FAIR_' + b + '_' + key(hit.name), i = Number(props.getProperty(k)) || 0;
  props.setProperty(k, String(i + 1));
  return { agent: hit.list[i % hit.list.length], branch: b };
}

// Branch from the Master "Branch" (departure city) or from answers to state / city / location questions.
function plDetectBranch_(branchCol, notes) {
  const texts = [String(branchCol || '')];
  String(notes || '').split(/\s+\|\s+(?=[^|]*?:)/).forEach(p => {
    const q = p.split(':')[0];
    if (/state|city|location|where.*(from|live|based|stay)|departure|resid|hometown/i.test(q)) texts.push(p.slice(q.length + 1));
  });
  for (const t of texts) for (const b in PL.BRANCH_WORDS) {
    if (new RegExp('\\b(' + PL.BRANCH_WORDS[b] + ')\\b', 'i').test(t)) return b;
  }
  return '';
}

function plPushToCrm_(sh, cols) {
  // MANUAL ONLY: nothing goes to the CRM by itself. The "📤 Send" button (plSendNow) marks the waiting rows
  // "⏳ sending"; this sends those (and retries them) — each one that reaches the CRM also gets its own mail.
  const last = plLastDataRow_(sh);
  if (last < 2) return 0;
  const n = last - 1;
  const state = sh.getRange(2, cols.push, n, 1).getDisplayValues();
  const sendSet = plSendSet_();
  const phonesAll = sh.getRange(2, PL.COL.contact, n, 1).getDisplayValues();
  const sKey = row => { const p = norm(phonesAll[row - 2][0]); return p && sendSet['p:' + p] ? 'p:' + p : row; };
  const todo = [];
  // ❌ rows are retried only if they were really sent (mailer "Email Status" = SENT), and at most every 30 minutes
  // — so an old broken row is not retried for ever. Fix column F / G / J and it goes on the next retry.
  const hdr = sh.getRange(1, 1, 1, sh.getLastColumn()).getDisplayValues()[0].map(x => String(x).trim().toLowerCase());
  const esCol = hdr.indexOf('email status') + 1;
  const es = esCol ? sh.getRange(2, esCol, n, 1).getDisplayValues() : [];
  const nowMs = Date.now(), yr = Utilities.formatDate(new Date(), PL.TZ, 'yyyy');
  const age = mark => { const m = String(mark).match(/(\d{2}-[A-Za-z]{3}) (\d{2}):(\d{2})\s*$/);
    if (!m) return 1e12; const t = Date.parse(m[1].replace('-', ' ') + ' ' + yr + ' ' + m[2] + ':' + m[3] + ' GMT+0530'); return isNaN(t) ? 1e12 : nowMs - t; };
  state.forEach((r, i) => {
    if (r[0] === PL.BATCH) { todo.push(i + 2); return; }
    const quick = /session expired|assignment not confirmed|CRM busy/i.test(r[0]);
    if (/^❌/.test(r[0]) && (sendSet[sKey(i + 2)] || /^sent$/i.test(String((es[i] || [''])[0]).trim())) && age(r[0]) > (quick ? 2 : 30) * 60000) todo.push(i + 2);
  });
  if (!todo.length) return 0;
  const refs = sh.getRange(2, cols.ref, n, 1).getDisplayValues();

  const props = PropertiesService.getScriptProperties();
  let jar, ref;
  try {
    jar = plSession_(props);
    ref = plCrmRef_(jar);
  } catch (e) {                                   // e.g. Google's daily URL-fetch limit, CRM down — show why on the rows
    const why = /too many times/i.test(e.message) ? 'Google daily limit reached — sends automatically after it resets (~1:30 PM IST)' : e.message;
    todo.slice(0, PL.MAX_PUSH_PER_RUN).forEach(row => {
      const cur = String(state[row - 2][0]);
      if (cur.indexOf(why) < 0) sh.getRange(row, cols.push).setValue('❌ retry: ' + why);
    });
    if (/too many times/i.test(e.message)) PropertiesService.getScriptProperties().setProperty('PL_QUOTA_AT', String(Date.now()));   // Chrome extension takes over
    return 'CRM not reachable: ' + why;
  }
  let done = 0;
  todo.slice(0, PL.MAX_PUSH_PER_RUN).forEach(row => {
    const v = sh.getRange(row, 1, 1, 10).getDisplayValues()[0];
    let res;
    const lead = () => ({ date: v[0], name: v[1], mobile: norm(v[2]), email: v[3], notes: v[4], type: v[5],
      destination: v[6], branch: v[7], pax: v[8], agent: v[9], source: /^wa:/.test(refs[row - 2][0]) ? 'WhatsApp' : refs[row - 2][0] ? 'Meta Ads' : 'Marketing Sheet' });
    try { res = plCreateAndAssign_(jar, ref, lead()); }
    catch (e) {
      if (/session expired/i.test(e.message)) {            // someone logged in elsewhere: log in again once and retry this row
        try { jar = crmLogin_(props.getProperty('CRM_EMAIL'), props.getProperty('CRM_PASSWORD')); res = plCreateAndAssign_(jar, ref, lead()); }
        catch (e2) { res = { mark: '❌ retry: ' + e2.message }; }
      } else res = { mark: '❌ retry: ' + e.message };
    }
    if (/too many times/i.test(res.mark)) props.setProperty('PL_QUOTA_AT', String(Date.now()));
    sh.getRange(row, cols.push).setValue(res.mark + ' · ' + Utilities.formatDate(new Date(), PL.TZ, 'dd-MMM HH:mm'));
    if (/^✅/.test(res.mark)) {
      done++;
      const k = sKey(row);
      const mailed = /^sent$/i.test(String((es[row - 2] || [''])[0]).trim());   // mailer already sent this lead's mail → no second mail
      if (sendSet[k]) { if (!mailed) try { plLeadMail_(v, res.mark, refs[row - 2][0]); } catch (e) { console.log('lead mail failed row ' + row + ': ' + e.message); }
        delete sendSet[k]; plSaveSendSet_(sendSet); }
    }
  });
  if (done) props.deleteProperty('PL_QUOTA_AT');         // Google quota is back: the server sends again, the extension stops
  return done + ' sent';
}

function plCreateAndAssign_(jar, ref, lead) {
  lead.agent = String(lead.agent || '').replace(/^(mr|mrs|ms|miss|dr)\.?\s+/i, '').trim();
  if (!lead.mobile) return { mark: '❌ invalid mobile' };
  const emp = ref.employees.filter(e => e.name.toLowerCase() === lead.agent.toLowerCase())[0] ||
    ref.employees.filter(e => lead.agent.toLowerCase().indexOf(e.name.toLowerCase()) === 0 || e.name.toLowerCase().indexOf(lead.agent.toLowerCase().split(' ')[0]) === 0)[0];
  if (!emp) return { mark: '❌ agent "' + lead.agent + '" not in CRM — fix column J, then clear this cell' };
  const type = plType_(lead.type);
  let fair = null;
  if (type === 'tradefair') {
    const m = plMatchFair_(lead.destination, ref);
    if (!m.fair) return { mark: '❌ trade fair "' + lead.destination + '" not matched' + (m.suggest.length ? ' — did you mean: ' + m.suggest.join(' / ') : '') +
      ' · fix column G (or add it to the "' + PL.FAIR_ALIASES_TAB + '" tab), then clear this cell' };
    fair = m.fair;
  }
  // Office = the assigned agent's branch; the customer's own location (column H) goes to Departure City.
  const custCity = String(lead.branch || '').replace(/\s*Branch$/i, '').trim();
  const office = emp.officeId || ref.offices[custCity] || ref.offices.Delhi;
  // A CRM lead for this phone created on/after the row's date IS this lead (e.g. sent earlier by the
  // extension or by hand) — never create a second one, even when the push happens on a later day.
  const since = plDayNum_(plDay_(String(lead.date).replace(/-/g, ' '))) || plDayNum_(plDay_(Utilities.formatDate(new Date(), PL.TZ, 'd MMM yyyy')));
  const found = plSearch_(jar, lead.mobile);
  const todays = found.filter(x => plDayNum_(x.date) >= since);
  let id, created = false;
  if (todays.length) {
    const t = todays.reduce((a, b) => (b.id > a.id ? b : a));
    if (t.assigned && !/unassigned|^-?$/i.test(String(t.assigned).trim())) return { mark: '✅ already in CRM · #' + t.id + ' · ' + t.assigned, agent: t.assigned };
    id = t.id;
  } else {
    const before = {};
    found.forEach(x => { before[x.id] = 1; });
    const payload = {
      name: plName_(lead.name), email: lead.email || '', mobile: lead.mobile, office_id: office,
      departure_city: custCity, travel_date: '', lead_source: lead.source || 'Marketing Sheet',
      message: [lead.notes, lead.pax && !/how many|pax|people/i.test(lead.notes || '') ? 'Pax: ' + lead.pax : ''].filter(Boolean).join(' | ')
    };
    if (fair && fair.id) { payload.service_type = 'tradefair'; payload.tradefair_id = fair.id; }
    else if (fair) { payload.service_type = 'leisure'; payload.destination = fair.name; }   // edit-only fair: switched below
    else { payload.service_type = type; payload.destination = lead.destination || 'Leisure'; }
    crmFetch_(RCT_CRM.BASE + '/marketing-leads/create', jar, { method: 'post', payload: payload });
    for (let i = 0; i < 4 && !id; i++) {
      if (i) Utilities.sleep(1500);
      const fresh = plSearch_(jar, lead.mobile).filter(x => !before[x.id]);
      if (fresh.length) id = Math.max.apply(null, fresh.map(x => x.id));
    }
    if (!id) return { mark: '❌ retry: CRM did not create the lead' };
    created = true;
    if (fair && !fair.id) {                              // fair offered only in the lead's Edit Details form
      crmFetch_(RCT_CRM.BASE + '/leads/update-details', jar, { method: 'post', payload: {
        lead_id: id, office_id: office, service_type: 'tradefair', tradefair_id: fair.value, destination: '', departure_city: custCity } });
    }
  }
  crmFetch_(RCT_CRM.BASE + '/leads/assign', jar, { method: 'post', payload: 'lead_id=' + id + '&' + encodeURIComponent('employee_ids[]') + '=' + emp.id });
  const en = emp.name.toLowerCase(), first = en.split(' ')[0];
  let ok = false;
  for (let i = 0; i < 3 && !ok; i++) {
    if (i) Utilities.sleep(2000);
    const check = plSearch_(jar, lead.mobile).filter(x => x.id === id)[0];
    const a = check ? String(check.assigned).toLowerCase() : '';
    ok = !!check && (a.indexOf(en) >= 0 || a.indexOf(first) >= 0);
  }
  return { mark: ok ? '✅ ' + (created ? 'sent' : 'assigned') + ' · #' + id + ' · ' + emp.name + (fair ? ' · ' + fair.name : '') : '❌ retry: #' + id + ' assignment not confirmed' };
}

function plSearch_(jar, phone) {
  // CRM leads table: Lead | Requirement | Related To | Office | Status | Assigned To | Date | Last Update | Action
  const res = plGet_(RCT_CRM.BASE + '/leads?keyword=' + encodeURIComponent(phone), jar);
  if (/\/login/.test(res.url)) { CacheService.getScriptCache().remove('rct_crm_jar'); throw new Error('CRM session expired'); }
  const out = [], seen = {};
  (res.text.match(/<table[\s\S]*?<\/table>/g) || [res.text]).forEach(tb => {
    const th = (tb.match(/<th[^>]*>[\s\S]*?<\/th>/g) || []).map(x => crmText_(x.replace(/<[^>]+>/g, ' ')).toLowerCase());
    let iA = th.findIndex(h => /assign/.test(h)), iD = th.findIndex(h => h === 'date' || /created/.test(h));
    if (iA < 0) iA = 5;
    if (iD < 0) iD = 6;
    (tb.match(/<tr[^>]*>[\s\S]*?<\/tr>/g) || []).forEach(tr => {
      const id = (tr.match(/\/crm\/leads\/(\d+)["?]/) || [])[1];
      const tds = (tr.match(/<td[^>]*>[\s\S]*?<\/td>/g) || []).map(td => crmText_(td.replace(/<[^>]+>/g, ' ')));
      if (!id || seen[id] || tds.length <= Math.max(iA, iD) || norm(tds[0].split('|')[0].replace(/^[^\d+]*/, '')) !== phone) return;
      seen[id] = 1;
      out.push({ id: Number(id), assigned: tds[iA], date: plDay_(tds[iD]) });
    });
  });
  return out;
}

// GET that never mistakes the host's "One moment, please..." bot-check page for a real (empty) result —
// otherwise a duplicate check could see "no leads" and create the lead twice.
function plGet_(url, jar) {
  for (let i = 0; i < 4; i++) {
    const res = crmFetch_(url, jar);
    if (!/<title>\s*One moment, please/i.test(res.text)) return res;
    Utilities.sleep(3000 * (i + 1));
  }
  throw new Error('CRM busy (bot check page) — will retry next run');
}

function plSession_(props) {
  const hit = CacheService.getScriptCache().get('rct_crm_jar');
  if (hit) return JSON.parse(hit);
  return crmLogin_(props.getProperty('CRM_EMAIL'), props.getProperty('CRM_PASSWORD'));
}

function plCrmRef_(jar) {
  const cache = CacheService.getScriptCache(), hit = cache.get('pl_ref3');
  if (hit) return JSON.parse(hit);
  const add = plGet_(RCT_CRM.BASE + '/marketing-leads', jar).text;
  const offices = {};
  (add.match(/name="office_id"[\s\S]*?<\/select>/) || [''])[0]
    .replace(/<option[^>]*value="(\d+)"[^>]*>([\s\S]*?)<\/option>/g, (m, v, t) => { offices[crmText_(t).replace(/\s*Branch$/i, '')] = v; });
  const list = plGet_(RCT_CRM.BASE + '/leads', jar).text;
  const ids = (list.match(/\/crm\/leads\/(\d+)["?]/g) || []).map(x => x.match(/\d+/)[0]).slice(0, 8);
  const employees = [], fairs = [];
  ((add.match(/name="tradefair_id"[\s\S]*?<\/select>/) || [''])[0])
    .replace(/<option[^>]*value="(\d+)"[^>]*>([\s\S]*?)<\/option>/g, (m, v, t) => { fairs.push({ id: v, name: crmText_(t) }); });
  for (const lid of ids) {
    const page = plGet_(RCT_CRM.BASE + '/leads/' + lid, jar).text;
    const edit = (page.match(/update-details[\s\S]*?name="tradefair_id"[\s\S]*?<\/select>/) || [''])[0];
    edit.replace(/<option[^>]*value="([^"]+)"[^>]*>([\s\S]*?)<\/option>/g, (m, v, t) => {
      const name = crmText_(t);
      if (!fairs.some(f => f.name.toLowerCase() === name.toLowerCase())) fairs.push({ value: crmText_(v), name: name });   // edit-only fair
    });
    const sel = (page.match(/name="employee_ids\[\]"[\s\S]*?<\/select>/) || [''])[0];
    sel.replace(/<option[^>]*value="(\d+)"[^>]*>([\s\S]*?)<\/option>/g, (m, v, t) => {
      const parts = crmText_(t).split(/\s+—\s+/);
      employees.push({ id: v, name: parts[0].replace(/^(mr|mrs|ms|miss|dr)\.?\s+/i, '').trim(), officeId: offices[(parts[1] || '').replace(/\s*Branch$/i, '')] || '' });
    });
    if (employees.length) break;
  }
  if (!employees.length) throw new Error('CRM employee list not found');
  const ref = { offices: offices, employees: employees, fairs: fairs };
  cache.put('pl_ref3', JSON.stringify(ref), 21600);
  return ref;
}

// ---- helpers ----
function plEnsureCols_(sh) {
  const lastCol = sh.getLastColumn();
  const h = sh.getRange(1, 1, 1, lastCol).getDisplayValues()[0].map(x => String(x).trim().toLowerCase());
  let ref = h.indexOf(PL.REF_HEADER.toLowerCase()) + 1, push = h.indexOf(PL.PUSH_HEADER.toLowerCase()) + 1;
  if (!ref || !push) {
    ref = lastCol + 1; push = lastCol + 2;
    if (sh.getMaxColumns() < push) sh.insertColumnsAfter(sh.getMaxColumns(), push - sh.getMaxColumns());
    sh.getRange(1, ref, 1, 2).setValues([[PL.REF_HEADER, PL.PUSH_HEADER]]).setFontWeight('bold');
    sh.setColumnWidth(push, 300);
  }
  return { ref: ref, push: push };
}

function plLastDataRow_(sh) {
  const n = sh.getLastRow();
  if (n < 2) return 1;
  const v = sh.getRange(2, PL.COL.name, n - 1, 2).getDisplayValues();       // Name + Contact
  for (let i = v.length - 1; i >= 0; i--) if (String(v[i][0]).trim() || String(v[i][1]).trim()) return i + 2;
  return 1;
}

function plEmployees_() {
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Employees');
  if (!sh || sh.getLastRow() < 2) return [];
  const v = sh.getRange(1, 1, sh.getLastRow(), sh.getLastColumn()).getDisplayValues();
  const h = v[0].map(x => String(x).trim().toLowerCase());
  const iB = h.indexOf('branch'), iN = h.indexOf('employee name'), iE = h.indexOf('email');
  return v.slice(1).map(r => ({ name: r[iN], branch: r[iB], email: r[iE] })).filter(e => e.name);
}

function plFindEmp_(emps, crmName) {
  const k = crmName.toLowerCase(), first = k.split(' ')[0];
  const e = emps.filter(x => x.name.toLowerCase() === k)[0] || emps.filter(x => x.name.toLowerCase().indexOf(first) === 0)[0];
  const fallbackBranch = /taneesha/i.test(crmName) ? 'Mumbai' : 'Delhi';
  return e ? { name: e.name, branch: (e.branch || fallbackBranch).replace(/\s*Branch$/i, ''), email: e.email } : { name: crmName, branch: fallbackBranch, email: '' };
}

// Keep only the customer's form answers; drop Meta ad/campaign/form ids and names.
function plCleanNotes_(notes) {
  return String(notes || '').split(/\s+\|\s+(?=[^|]*?:)/).map(p => p.trim())
    .filter(p => p && !/^(ad id|ad name|adset id|adset name|ad set id|ad set name|campaign id|campaign name|form id|form name|is organic|platform|page id|page name)$/i.test(p.split(':')[0].trim()))
    .join(' | ');
}

// "VN LEISURE FORM || HIGHER INTENT || OCT 26" → "Vietnam", "DOMESTIC || KANATAL || 27 NOV-V2" → "Kanatal".
function plDestination_(text, source) {
  const parts = String(text || '').split('||').map(p => p.trim()).filter(Boolean);
  let p = (/^domestic$/i.test(parts[0] || '') ? parts[1] : parts[0]) || String(text || '').trim();
  p = p.replace(/\b(leisure|form|leads?|higher intent|copy)\b/ig, '').replace(/\s+/g, ' ').trim() || p;
  const map = { vn: 'Vietnam', viet: 'Vietnam', veitnam: 'Vietnam' };
  if (map[p.toLowerCase()]) return map[p.toLowerCase()];
  return p.toLowerCase().replace(/(^|[\s\-&\/])([a-z])/g, (m, a, b) => a + b.toUpperCase());
}

function plPax_(pax, notes) {
  const t = String(pax || '').trim();
  if (/^\d+(\s*[+\-–]\s*\d+)?\+?$/.test(t)) return t;
  if (/only me|solo|just me/i.test(t)) return '1';
  const m = t.match(/\d+/) || String(notes || '').match(/how many people[^:]*:\s*(\d+)/i);
  return m ? (m[1] || m[0]) : t;
}

function plDayNum_(d) { const t = Date.parse(d); return isNaN(t) ? 0 : t; }
// CRM dates appear as "29 Oct 2026" or (since 3 Nov 2026) "03-11-2026 02:12 PM" → "3 Nov 2026".
function plDay_(s) {
  const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  let m = String(s).match(/(\d{1,2})\s+([A-Za-z]{3})[a-z]*\s+(\d{4})/);
  if (m) return Number(m[1]) + ' ' + m[2] + ' ' + m[3];
  m = String(s).match(/\b(\d{1,2})[-\/.](\d{1,2})[-\/.](\d{4})\b/);
  return m && MON[Number(m[2]) - 1] ? Number(m[1]) + ' ' + MON[Number(m[2]) - 1] + ' ' + m[3] : '';
}

// ONE-TIME FIX: CRM leads whose "Related To" got the Meta form name ("VN LEISURE FORM || …", "DOMESTIC || …")
// get the clean destination ("Vietnam", "Manali-Kasol", "Kanatal"). Only destination changes; office and
// requirement stay as they are. Run "plFixDestinations" once from the editor.
function plFixDestinations() {
  const props = PropertiesService.getScriptProperties();
  const jar = plSession_(props);
  const ref = plCrmRef_(jar);
  const fixed = [];
  let url = RCT_CRM.BASE + '/leads', pages = 0;
  while (url && pages < 100) {
    const html = crmFetch_(url, jar).text;
    (html.match(/<tr[^>]*>[\s\S]*?<\/tr>/g) || []).forEach(tr => {
      const id = (tr.match(/\/crm\/leads\/(\d+)["?]/) || [])[1];
      const tds = (tr.match(/<td[^>]*>[\s\S]*?<\/td>/g) || []).map(td => crmText_(td.replace(/<[^>]+>/g, ' ')));
      if (!id || tds.length < 8 || !/leisure/i.test(tds[1])) return;
      const related = tds[2];
      if (related.indexOf('||') < 0 && !/\bFORM\b/i.test(related)) return;
      const dest = plDestination_(related);
      const office = ref.offices[tds[3].replace(/\s*Branch$/i, '')];
      if (!office || !dest || dest === related) return;
      crmFetch_(RCT_CRM.BASE + '/leads/update-details', jar, { method: 'post', payload: {
        lead_id: id, office_id: office, service_type: 'leisure', destination: dest, departure_city: tds[4] === '-' ? '' : tds[4] } });
      fixed.push('#' + id + ': ' + related + ' → ' + dest);
    });
    pages++;
    const next = html.match(/href="([^"]*page=\d+[^"]*)"[^>]*>\s*Next/);
    url = next ? crmText_(next[1]) : null;
  }
  Logger.log(fixed.length + ' leads fixed\n' + fixed.join('\n'));
  return fixed.length + ' leads fixed';
}

// ---- Bridge for the Chrome extension (Code.gs → domesticPending / domesticLog while PIPELINE_ON) ----
// Fallback when Google's daily URL-fetch quota is used up: the Chrome extension (PC on, CRM logged in) sends the
// stuck All Leads rows instead — with the agent (J) and branch (H) chosen here, so nothing is assigned wrongly.
// Rows are handed out only while the quota is out (PL_QUOTA_AT, set by plPushToCrm_), so server and extension never
// both send the same lead. Trade fair rows wait for the server (the extension creates leisure leads only).
// All rows go out through the extension's "domestic" call; its "leisure" call gets nothing (no double handling).
function plWaitingRowsFor_(sourceId, limit) {
  const domestic = PL.SOURCES.filter(x => !x.byBranch)[0];
  if (!domestic || sourceId !== domestic.id) return [];
  const at = Number(PropertiesService.getScriptProperties().getProperty('PL_QUOTA_AT')) || 0;
  if (Date.now() - at > 6 * 3600000) return [];                  // quota fine → the server sends
  return plPendingAll_(limit, true).rows;                          // only today's 10 AM batch, never new leads
}

// Every All Leads row still waiting for the CRM (⏳ / ❌ retry) that has Branch (H) + Sales Agent (J) and is a
// leisure/domestic lead. Used by the extension's fallback and by its one-click "Pending leads → CRM" button.
function plPendingAll_(limit, batchOnly) {
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheets().filter(s => s.getSheetId() === PL.MARKETING_GID)[0];
  const cols = plEnsureCols_(sh), last = plLastDataRow_(sh);
  const out = { rows: [], needsBranch: [], tradeFair: 0 };
  if (last < 2) return out;
  const v = sh.getRange(2, 1, last - 1, 10).getDisplayValues(), raw = sh.getRange(2, 1, last - 1, 1).getValues();
  const refs = sh.getRange(2, cols.ref, last - 1, 1).getDisplayValues(), push = sh.getRange(2, cols.push, last - 1, 1).getDisplayValues();
  for (let i = 0; i < v.length; i++) {
    const st = String(push[i][0]);
    if (st.indexOf(PL.CHOOSE) === 0) { out.needsBranch.push(i + 2); continue; }
    if (!(batchOnly ? (st === PL.BATCH || /^❌ retry/.test(st)) : /^⏳ waiting|^⏳ queued|^⏳ sending|^❌ retry/.test(st))) continue;
    const r = v[i], phone = norm(r[2]), agent = String(r[9]).trim(), branch = String(r[7]).trim();
    if (!phone) continue;
    if (!agent || !branch) { out.needsBranch.push(i + 2); continue; }
    if (plType_(r[5]) !== 'leisure') { out.tradeFair++; continue; }        // trade fair rows: the server sends them
    if (out.rows.length >= limit) continue;
    const ref = String(refs[i][0]).trim();
    const d = raw[i][0] instanceof Date ? raw[i][0] : new Date(plDayNum_(plDay_(String(r[0]).replace(/-/g, ' '))) || Date.now());
    out.rows.push({ row: i + 2, key: ref || ('row:' + (i + 2) + ':' + phone), name: plName_(r[1]), phone: phone, email: r[3], notes: r[4],
      trip: r[6], branch: branch, agent: agent.replace(/^(mr|mrs|ms|miss|dr)\.?\s+/i, ''), pax: r[8],
      day: Utilities.formatDate(d, PL.TZ, 'yyyy-MM-dd'),                // CRM leads from this day on = this lead
      source: /^wa:/.test(ref) ? 'WhatsApp' : ref ? 'Meta Ads' : 'Marketing Sheet', campaign: '', form: '' });
  }
  return out;
}

// Extension one-click: write the results, then colour the rows at once.
function plMarkAndHighlight_(rows) {
  plMarkFromExtension_(rows);
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheets().filter(s => s.getSheetId() === PL.MARKETING_GID)[0];
  plHighlight_(sh, plEnsureCols_(sh), true);
  return rows.length;
}

// rows: [time, key, phone, name, '#id', agent, result] as logged by the extension.
function plMarkFromExtension_(rows) {
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheets().filter(s => s.getSheetId() === PL.MARKETING_GID)[0];
  const cols = plEnsureCols_(sh), last = plLastDataRow_(sh);
  if (last < 2) return;
  const refs = sh.getRange(2, cols.ref, last - 1, 1).getDisplayValues().map(r => String(r[0]).trim());
  const emps = plEmployees_();
  rows.forEach(r => {
    const key = String(r[1]).replace(/^'/, ''), m = key.match(/^row:(\d+):(\d+)$/);
    let i = m ? Number(m[1]) - 2 : refs.indexOf(key);
    if (m && norm(sh.getRange(i + 2, PL.COL.contact).getDisplayValue()) !== m[2]) i = -1;    // row moved: skip
    if (i < 0) return;
    const row = i + 2, ok = /^(created|assigned|already)/i.test(r[6]);
    sh.getRange(row, cols.push).setValue((ok ? '✅ ' : '❌ retry: ') + r[6] + (r[4] ? ' · ' + r[4] : '') + (r[5] ? ' · ' + r[5] : '') + ' · ' +
      Utilities.formatDate(new Date(), PL.TZ, 'dd-MMM HH:mm'));
    if (ok && r[5]) {                                   // the agent the lead really got in the CRM
      const e = plFindEmp_(emps, String(r[5]).split(',')[0].trim());
      sh.getRange(row, PL.COL.branch).setValue(e.branch);
      sh.getRange(row, PL.COL.agent).setValue(e.name);
      sh.getRange(row, PL.COL.agentEmail).setValue(e.email);
    }
  });
}

// ---- Manual rows (typed into All Leads): queue them once Branch (H) and Sales Agent (J) are filled ----
function plQueueManual_(sh, cols) {
  const props = PropertiesService.getScriptProperties();
  if (!props.getProperty('PL_MANUAL_SINCE')) {
    const d = Utilities.formatDate(new Date(), PL.TZ, 'yyyy-MM-dd');
    props.setProperty('PL_MANUAL_SINCE', String(new Date(d + 'T00:00:00+05:30').getTime()));   // only rows from today on
  }
  const since = Number(props.getProperty('PL_MANUAL_SINCE'));
  const last = plLastDataRow_(sh);
  if (last < 2) return 0;
  const n = last - 1;
  const v = sh.getRange(2, 1, n, 10).getValues(), d = sh.getRange(2, 1, n, 10).getDisplayValues();
  const push = sh.getRange(2, cols.push, n, 1).getDisplayValues();
  let q = 0;
  for (let i = 0; i < n; i++) {
    if (String(push[i][0]).trim()) continue;                                  // already handled (or being handled)
    const r = d[i];
    if (!norm(r[2]) || !String(r[7]).trim() || !plType_(r[5])) continue;
    const when = v[i][0] instanceof Date ? v[i][0].getTime() : plDayNum_(plDay_(String(r[0]).replace(/-/g, ' ')));
    if (!when || when < since) continue;
    if (!String(r[9]).trim() && PL.MANUAL_AGENT) continue;                   // agent is chosen by hand
    if (!String(r[9]).trim()) {                                               // no agent typed: rule for trade fair / visa / leisure
      const br = Object.keys(PL.BRANCH_AGENTS).filter(b => b.toLowerCase() === String(r[7]).trim().toLowerCase().replace(/\s*branch$/, ''))[0];
      if (!br) continue;
      const ty = plType_(r[5]);
      const t = ty === 'tradefair' ? plFairAgent_(props, br, r[6]) : (ty === 'visa' || ty === 'leisure') ? plNextAgent_(props, br, ty) : null;
      if (!t) continue;
      const e = plFindEmp_(plEmployees_(), t.agent);
      sh.getRange(i + 2, PL.COL.agent).setValue(e.name);
      if (e.email) sh.getRange(i + 2, PL.COL.agentEmail).setValue(e.email);
    }
    sh.getRange(i + 2, cols.push).setValue(PL.QUEUED);
    q++;
  }
  return q;
}

// Column F → CRM requirement type ('' = not a lead row we can send).
function plType_(t) {
  const k = String(t || '').trim().toLowerCase().replace(/[\s_-]+/g, '');
  if (/^(tradefair|tf|fair|trade)$/.test(k)) return 'tradefair';
  if (/^(leisure|leisuretour|domestic|holiday|holidays|tour)$/.test(k)) return 'leisure';
  if (k === 'mice') return 'mice';
  if (/^visa/.test(k)) return 'visa';
  return '';
}

// ---- Trade fair name matching ----
// Exact names, then the alias tab, then a token match that tolerates small typos/abbreviations and missing
// years. A match must be clearly better than the next candidate; otherwise the row is held with suggestions.
function plMatchFair_(text, ref) {
  const fairs = ref.fairs || [];
  const typed = String(text || '').trim();
  if (!typed) return { fair: null, suggest: [] };
  const key = x => String(x).toLowerCase().replace(/&amp;/g, '&').replace(/[^a-z0-9]+/g, '');
  const exact = fairs.filter(f => key(f.name) === key(typed));
  if (exact.length === 1) return { fair: exact[0], suggest: [] };
  if (exact.length > 1) {   // same fair twice in CRM ("SIGN China & DPES" + "SIGN China + DPES"): take the create-form one, lowest id
    const withId = exact.filter(f => f.id).sort((x, y) => Number(x.id) - Number(y.id));
    return { fair: withId[0] || exact[0], suggest: [] };
  }
  const alias = plFairAliases_()[key(typed)];
  if (alias) {
    const a = fairs.filter(f => key(f.name) === key(alias));
    if (a.length) return { fair: a[0], suggest: [] };
  }
  const T = plFairTokens_(typed);
  if (!T.words.length) return { fair: null, suggest: [] };
  const thisYear = Number(Utilities.formatDate(new Date(), PL.TZ, 'yyyy'));
  const scored = fairs.map(f => {
    const F = plFairTokens_(f.name);
    let hit = 0;
    T.words.forEach(w => { if (F.words.some(x => plTokenEq_(w, x))) hit++; });
    let score = hit / (T.words.length + F.words.length - hit);
    if (hit < Math.min(T.words.length, 2) && T.words.length > 1) score *= 0.5;            // most typed words must match
    if (T.year && F.year && T.year !== F.year) score *= 0.3;                             // typed 2026 ≠ fair 2025
    return { f: f, score: score, year: F.year || 0, words: F.words.join(' ') };
  }).filter(x => x.score > 0).sort((a, b) => b.score - a.score || b.year - a.year);
  if (!scored.length) return { fair: null, suggest: [] };
  const best = scored[0], second = scored[1];
  const suggest = scored.slice(0, 3).map(x => x.f.name);
  if (best.score < 0.5) return { fair: null, suggest: suggest };
  if (second && best.score - second.score < 0.2 && second.words !== best.words) return { fair: null, suggest: suggest };
  if (second && second.words === best.words && !T.year) {
    // same fair, several years: take the current/upcoming edition
    const same = scored.filter(x => x.words === best.words).sort((a, b) => (a.year >= thisYear ? a.year : 9999) - (b.year >= thisYear ? b.year : 9999));
    return { fair: same[0].f, suggest: [] };
  }
  return { fair: best.f, suggest: [] };
}

function plFairTokens_(s) {
  const t = String(s || '').toLowerCase().replace(/&amp;/g, '&').replace(/&/g, ' ').replace(/[^a-z0-9+]+/g, ' ').trim().split(/\s+/).filter(Boolean);
  const stop = { and: 1, the: 1, of: 1, fair: 1, expo: 1, exhibition: 1, show: 1, trade: 1, international: 1, intl: 1 };
  return { year: (t.filter(x => /^20\d\d$/.test(x))[0] || null) && Number(t.filter(x => /^20\d\d$/.test(x))[0]),
    words: t.filter(x => !/^20\d\d$/.test(x) && !stop[x]) };
}

function plTokenEq_(a, b) {
  if (a === b) return true;
  if (a.length >= 3 && b.length >= 3 && (a.indexOf(b) === 0 || b.indexOf(a) === 0)) return true;   // oct ~ october
  if (a.length >= 5 && b.length >= 5) {                                                            // one typo
    const d = []; for (let i = 0; i <= a.length; i++) { d[i] = [i]; for (let j = 1; j <= b.length; j++) d[i][j] = i ? Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)) : j; }
    return d[a.length][b.length] <= 1;
  }
  return false;
}

function plFairAliases_() {
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(PL.FAIR_ALIASES_TAB);
  const out = {};
  if (!sh || sh.getLastRow() < 2) return out;
  sh.getRange(2, 1, sh.getLastRow() - 1, 2).getDisplayValues().forEach(r => {
    if (r[0] && r[1]) out[String(r[0]).toLowerCase().replace(/[^a-z0-9]+/g, '')] = r[1];
  });
  return out;
}

// ---- Row colours ----
//   Leisure / Domestic Master Leads: row yellow once the lead is in All Leads (same Meta Lead ID or phone), else white.
//   All Leads: whole row yellow once the lead is in the CRM (CRM Push = ✅ …). Other All Leads colours are left alone.
// Only rows whose colour is wrong are written, so a normal run changes nothing.
function plHighlight_(sh, cols, force) {
  const props = PropertiesService.getScriptProperties();
  const lastAt = Number(props.getProperty('PL_HL_AT')) || 0;
  if (!force && Date.now() - lastAt < PL.HIGHLIGHT_EVERY_MIN * 60000) return;
  props.setProperty('PL_HL_AT', String(Date.now()));
  const Y = PL.YELLOW.toLowerCase();
  const last = plLastDataRow_(sh);
  const refs = {}, phones = {};
  if (last >= 2) {
    const n = last - 1;
    const width = sh.getLastColumn();
    const push = sh.getRange(2, cols.push, n, 1).getDisplayValues();
    const bg = sh.getRange(2, 1, n, 1).getBackgrounds();
    sh.getRange(2, cols.ref, n, 1).getDisplayValues().forEach(r => { if (r[0]) refs[String(r[0]).trim()] = 1; });
    sh.getRange(2, PL.COL.contact, n, 1).getDisplayValues().forEach(r =>
      String(r[0]).split(/[\/,;|\n]+/).forEach(x => { const k = norm(x); if (k) phones[k] = 1; }));
    const toYellow = [];
    push.forEach((r, i) => { if (/^✅/.test(String(r[0]).trim()) && String(bg[i][0]).toLowerCase() !== Y) toYellow.push(i + 2); });
    plPaint_(sh, toYellow, width, PL.YELLOW);
  }
  PL.SOURCES.forEach(src => {
    const m = SpreadsheetApp.openById(src.id).getSheetByName(PL.MASTER);
    if (!m || m.getLastRow() < 2) return;
    const n = m.getLastRow() - 1, width = Math.max(m.getLastColumn(), 15);
    const d = m.getRange(2, 1, n, 15).getDisplayValues(), bg = m.getRange(2, 1, n, 1).getBackgrounds();
    const yellow = [], white = [];
    d.forEach((r, i) => {
      if (!String(r[2]).trim() && !String(r[3]).trim()) return;                 // empty row
      const ref = String(r[10]).trim(), phone = norm(r[3]);
      const inAll = (ref && refs[ref]) || (phone && phones[phone]) || refs[src.name + ':' + phone];
      const isY = String(bg[i][0]).toLowerCase() === Y;
      if (inAll && !isY) yellow.push(i + 2);
      else if (!inAll && String(bg[i][0]).toLowerCase() !== '#ffffff') white.push(i + 2);
    });
    plPaint_(m, yellow, width, PL.YELLOW);
    plPaint_(m, white, width, '#ffffff');
  });
}

// Colour rows (1-based numbers) in contiguous blocks.
function plPaint_(sh, rows, width, color) {
  if (!rows.length) return;
  const col = c => { let s = ''; for (; c > 0; c = Math.floor((c - 1) / 26)) s = String.fromCharCode(65 + (c - 1) % 26) + s; return s; };
  const a1 = [];
  for (let i = 0; i < rows.length;) {
    let j = i;
    while (j + 1 < rows.length && rows[j + 1] === rows[j] + 1) j++;
    a1.push('A' + rows[i] + ':' + col(width) + rows[j]);
    i = j + 1;
  }
  for (let k = 0; k < a1.length; k += 200) sh.getRangeList(a1.slice(k, k + 200)).setBackground(color);
}

// Notes for the salesperson: AI rewrites the form answers into a short clear note (AiQualify.gs + a key).
// No key / AI down → the cleaned form answers are used, as before.
function plSummarizeNotes_(out) {
  if (typeof aiLeadSummaries_ !== 'function') return;
  const props = PropertiesService.getScriptProperties();
  if (!props.getProperty('GROQ_API_KEY') && !props.getProperty('GEMINI_API_KEY')) return;
  const idx = out.map((o, i) => i).filter(i => String(out[i].notes || '').trim());
  if (!idx.length) return;
  try {
    const sums = aiLeadSummaries_(idx.map(i => ({ notes: out[i].notes, destination: out[i].destination })));
    idx.forEach((i, k) => { if (sums[k] && sums[k].length >= 10) out[i].notes = sums[k]; });
  } catch (e) {
    Logger.log('Lead notes AI: ' + e.message);
  }
}

// "rAHUL_kumar123 🙏" → "Rahul Kumar"; "dr. priya" → "Dr. Priya"; nothing usable → "Contact Person".
function plName_(raw) {
  let t = String(raw || '').normalize('NFKC')
    .replace(/[_\-.,|\/\\]+/g, ' ')
    .replace(/[^\p{L}\p{M}\s']/gu, ' ')               // drop digits, emojis, symbols
    .replace(/\s+/g, ' ').trim();
  const words = t.split(' ').filter(Boolean);
  const letters = t.replace(/[^\p{L}]/gu, '');
  if (letters.length < 2 || /^(test|testing|na|n a|none|null|nil|no name|unknown|abc|xyz|asdf|user|customer|guest|sir|madam|mam|maam)$/i.test(t))
    return 'Contact Person';
  const title = /^(dr|mr|mrs|ms|miss|er|prof|capt|col|adv)$/i;
  return words.map(w => {
    if (title.test(w)) return w.charAt(0).toUpperCase() + w.slice(1).toLowerCase() + '.';
    if (/^\p{Lu}{2,3}$/u.test(w) && words.length > 1 && w.length <= 2) return w;   // initials like "RK"
    return w.split("'").map(x => x.charAt(0).toUpperCase() + x.slice(1).toLowerCase()).join("'");
  }).join(' ');
}