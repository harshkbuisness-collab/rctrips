/***********************************************************************
 * AGENT FILL  (Marketing project — new file, add LAST, next to BranchFill.gs)
 *
 * Menu 📍 Branch → "Branch + Sales Agent bharo": trade fair name → exact CRM name (G), empty Branch (H), then empty Sales Agent (J)
 * for NEW leads, using the rules in the tab "Agent Rules" (you can edit that tab any time).
 *
 *  • Only rows of the last 3 days, or rows whose CRM Push (Q) says "agent chuno".
 *  • Never rows already in CRM ("✅ already in CRM").
 *  • A Sales Agent that is already filled is NEVER changed — what you type stays.
 *  • Cells filled by the script get a note "🤖 ..." so you can see which rule was used.
 *  • Several agents in one rule (comma separated) = round robin, one by one.
 *  • No rule matches → J stays empty and the row is listed in the message.
 *
 * Setup (once): run setupBranchFill (menu) — the "Agent Rules" tab is created on first use.
 ***********************************************************************/

const AF = {
  SHEET: 'All Leads', RULES: 'Agent Rules',
  COL_DATE: 1, COL_TYPE: 6, COL_DEST: 7, COL_BRANCH: 8, COL_AGENT: 10, COL_PUSH: 17,
  DAYS: 3, PROP_RR: 'AGENT_RR',
  DEFAULT_RULES: [
    ['Lead Type', 'Destination / Fair contains (khaali = koi bhi)', 'Branch (khaali = koi bhi)', 'Agent (kai naam = baari-baari)'],
    ['visa', '', 'Delhi', 'Rohtash'],
    ['visa', '', 'Mumbai', 'Pallavi Adate'],
    ['visa', '', 'Ahmedabad', 'Pallavi Adate'],
    ['visa', '', 'Chennai', 'Christine Angel'],
    ['leisure', '', '', 'Shivani Manchanda, Mohit Kala, Mayank Sati, Gayitari'],
    ['tradefair', 'Canton', 'Ahmedabad', 'Shiv Rathod'],
    ['tradefair', 'Canton', 'Chennai', 'Christine Angel'],
    ['tradefair', 'Canton', '', 'Deepak Sharma'],
    ['tradefair', 'CAC Agrochem', 'Ahmedabad', 'Trupti Vagela'],
    ['tradefair', 'CAC Agrochem', 'Chennai', 'Christine Angel'],
    ['tradefair', 'CAC Agrochem', '', 'Suneet Pathela'],
    ['tradefair', 'APPP', '', 'Aryan Maxoul'],
    ['tradefair', 'Chinaplas', 'Ahmedabad', 'Panara Harshkumar Kamleshbhai'],
    ['tradefair', 'Chinaplas', 'Chennai', 'Christine Angel'],
    ['tradefair', 'Chinaplas', '', 'Riya Jha'],
    ['tradefair', 'SIGN China', 'Ahmedabad', 'Trupti Vagela'],
    ['tradefair', 'SIGN China', 'Chennai', 'Christine Angel'],
    ['tradefair', 'SIGN China', 'Mumbai', 'Deepali Patil'],
    ['tradefair', 'SIGN China', '', 'Aryan Maxoul'],
    ['tradefair', 'WHX', '', 'Jyoti Kaur'],
    ['tradefair', 'CPHI', '', 'Jyoti Kaur'],
    ['tradefair', 'Hotel Equipment', '', 'Suneet Pathela'],
    ['tradefair', 'Automechanika', '', 'Suneet Pathela'],
    ['tradefair', 'Bearing', '', 'Suneet Pathela'],
    ['tradefair', 'Achema', '', 'Suneet Pathela'],
    ['tradefair', '', 'Chennai', 'Christine Angel'],
    ['tradefair', '', 'Ahmedabad', 'Trupti Vagela']
  ]
};

function afRules_() {
  const ss = SpreadsheetApp.getActive();
  let sh = ss.getSheetByName(AF.RULES);
  if (!sh) {
    sh = ss.insertSheet(AF.RULES);
    sh.getRange(1, 1, AF.DEFAULT_RULES.length, 4).setValues(AF.DEFAULT_RULES);
    sh.getRange(1, 1, 1, 4).setFontWeight('bold').setBackground('#d9ead3');
    sh.setFrozenRows(1); sh.autoResizeColumns(1, 4);
    sh.getRange(AF.DEFAULT_RULES.length + 2, 1).setValue('Upar se neeche pehla matching rule lagta hai. Rule badalna ho to yahin badlo.');
  }
  return sh.getRange(2, 1, Math.max(sh.getLastRow() - 1, 1), 4).getDisplayValues()
    .filter(r => r[0].trim() && r[3].trim())
    .map((r, i) => ({ type: r[0].trim().toLowerCase(), dest: r[1].trim().toLowerCase(), branch: r[2].trim().toLowerCase(),
                      agents: r[3].split(',').map(x => x.trim()).filter(Boolean), id: i + 2 }));
}

function afMatch_(rules, type, dest, branch) {
  type = String(type).trim().toLowerCase(); dest = String(dest).trim().toLowerCase(); branch = String(branch).trim().toLowerCase();
  return rules.find(r => r.type === type && (!r.dest || dest.indexOf(r.dest) >= 0) && (!r.branch || r.branch === branch));
}

function agentFill_() {
  const sh = SpreadsheetApp.getActive().getSheetByName(AF.SHEET);
  const last = sh.getLastRow();
  if (last < 2) return { filled: 0, skipped: [] };
  const rules = afRules_(), props = PropertiesService.getScriptProperties();
  let rr = {}; try { rr = JSON.parse(props.getProperty(AF.PROP_RR) || '{}'); } catch (e) {}
  const vals = sh.getRange(2, 1, last - 1, AF.COL_PUSH).getValues();
  const disp = sh.getRange(2, AF.COL_PUSH, last - 1, 1).getDisplayValues();
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const cutoff = today.getTime() - (AF.DAYS - 1) * 86400000;
  let saved = {}; try { saved = JSON.parse(props.getProperty('AGENT_SAVED') || '{}'); } catch (e) {}
  let filled = 0, restored = 0; const skipped = [];
  for (let i = 0; i < vals.length; i++) {
    const v = vals[i], push = disp[i][0], row = i + 2;
    const phone = String(v[2]).replace(/\D/g, '').slice(-10);
    const cur = String(v[AF.COL_AGENT - 1]).trim();
    if (cur) { if (phone && saved[phone] !== cur && (d0_(v) >= cutoff || /agent chuno/i.test(push))) saved[phone] = cur; continue; } // remember (incl. your changes)
    if (!phone) continue;                                               // no contact
    if (saved[phone] && !/already in CRM/i.test(push)) {               // agent was here and got wiped → put SAME agent back
      sh.getRange(row, AF.COL_AGENT).setValue(saved[phone]).setNote('♻️ wapas bhara (pehle se yahi agent tha)');
      restored++; continue;
    }
    if (/already in CRM/i.test(push)) continue;
    const d = v[AF.COL_DATE - 1] instanceof Date ? v[AF.COL_DATE - 1].getTime() : Date.parse(v[AF.COL_DATE - 1]);
    if (!(/agent chuno/i.test(push) || (d && d >= cutoff))) continue;   // only new rows
    if (/^domestic$/i.test(String(v[AF.COL_TYPE - 1]).trim())) continue;
    const r = afMatch_(rules, v[AF.COL_TYPE - 1], v[AF.COL_DEST - 1], v[AF.COL_BRANCH - 1]);
    if (!r) { skipped.push(row); continue; }
    let agent = r.agents[0];
    if (r.agents.length > 1) { const k = 'r' + r.id + ':' + r.agents.join('|'); rr[k] = ((rr[k] || 0) % r.agents.length); agent = r.agents[rr[k]]; rr[k]++; }
    sh.getRange(row, AF.COL_AGENT).setValue(agent).setNote('🤖 Agent Rules row ' + r.id + (r.agents.length > 1 ? ' (baari-baari)' : ''));
    saved[phone] = agent; filled++;
  }
  props.setProperty(AF.PROP_RR, JSON.stringify(rr));
  const keys = Object.keys(saved); if (keys.length > 1500) keys.slice(0, keys.length - 1500).forEach(k => delete saved[k]);
  props.setProperty('AGENT_SAVED', JSON.stringify(saved));
  return { filled: filled + restored, restored: restored, skipped: skipped };
}

// Menu: fair name → Branch (BranchFill.gs) → Sales Agent.
function branchAndAgentFillNow() {
  const f = fairNameFill_();
  let nb = (typeof branchFill_ === 'function') ? branchFill_(true, 30000) : 0;
  if (nb < 0) { SpreadsheetApp.getActive().toast('Sheet busy hai (pipeline chal raha hai), 1 min baad dobara try karo', '⏳ Branch + Agent', 8); return; }
  const a = agentFill_();
  SpreadsheetApp.getActive().toast('Fair naam theek: ' + f.fixed + (f.moved ? ' (leisure→tradefair: ' + f.moved + ')' : '') + (f.unknown.length ? ' (CRM mein nahi: rows ' + f.unknown.join(', ') + ')' : '') +
    ' · Branch: ' + nb + ' · Sales Agent: ' + a.filled +
    (a.skipped.length ? ' · Rule nahi mila (J khaali): rows ' + a.skipped.slice(0, 15).join(', ') + (a.skipped.length > 15 ? '…' : '') : ''), '📍 Branch + Agent', 12);
}

function agentFillNow() {
  const a = agentFill_();
  SpreadsheetApp.getActive().toast('Sales Agent: ' + a.filled +
    (a.skipped.length ? ' · Rule nahi mila: rows ' + a.skipped.slice(0, 15).join(', ') : ''), '🤖 Sales Agent', 12);
}


/***********************************************************************
 * TRADE FAIR NAME → exact CRM name (column G), for new tradefair rows.
 * "Chinaplas" → "Chinaplas 2027", "Canton Fair 2027 | 3 Phases" → "Canton Fair China 2027", …
 * Each row is checked once (note "🎯" on G). If you change G yourself afterwards it stays as you typed.
 * Not found in the CRM list → G unchanged, light purple + note, so you can pick the right name.
 * When CRM adds a new fair, add its exact name to AF_FAIRS below.
 ***********************************************************************/
const AF_FAIRS = ["Achema 2027", "AgroChemEx 2025", "All in Print 2026", "Aluminium China 2026", "APPP EXPO 2027", "ArabPlast 2026", "ASGA Expo 2026", "Auto Guangzhou & AUTO TECH China 2026", "Automechanika Frankfurt 2026", "Automechanika Shanghai 2026", "BAU China 2026", "Bauma China 2026", "Bauma Munich 2025", "Bearing Expo 2026", "CAC Agrochem 2027", "Canton Fair 2026", "Canton Fair China 2027", "Canton Fair October 2026", "China Agricultural Trade Fair 2026", "China Beauty Expo 2026", "China Cycle 2025", "China Fire 2025", "China Glass 2026", "China Interdye 2026", "China International Pet Show 2026", "China Print 2025", "China Refrigeration 2027", "China Silver Industry Exhibition 2026", "China Sourcing 2026", "Chinacoat 2026", "ChinaJoy 2026", "Chinaplas 2027", "CHTF & CNIBF 2026 Shenzhen 2026", "CIBE Guangzhou 2026", "CILF 2026", "CMEF China 2025", "CMEF China 2025 Shenzhen", "CMEF China 2026", "Copper China 2026", "CPHI & PMEC Shenzhen 2026", "CPhI China & PMEC China 2026", "CPHI Japan 2026", "CPhI Korea 2026", "CPHI Middle East 2026", "CPhI Milan 2026", "DMP 2026", "DPES China 2026 - Signage and Advertising Industry", "DPES China 2027", "Dubai Shopping Festival 2026", "Electric Vehicle Supply Equipment Fair 2026", "EuroShop 2026", "GIFA 2027", "GIFA Indonesia 2026", "Glasstec 2026", "Gulfood 2027", "HANNOVER MESSE 2027", "HKPCA Show 2026", "Hosiery Purchasing Expo 2026", "Hotel Equipment Guangzhou 2026", "in-cosmetics 2026", "Inagrichem 2026", "Interpack China 2026", "Intertextile Shanghai 2026", "ITMA ASIA + CITME 2026", "ITMA Hannover 2027", "K Fair 2025", "Korea Print 2026", "LED China 2026 Shanghai", "Lightweight Asia 2026", "LOUPE South China 2026", "MEDICA 2026", "Medica Dusseldorf 2025", "Metal China & Diecasting China & Nonferrous 2026", "Metal Recycling Expo 2026", "Paper Vietnam 2025", "Pet Fair Asia 2026", "Pharmapack Asia 2026", "Plastech Expo Vietnam 2025", "Printing South China & Sino-Label 2027", "ProPak China 2026", "PU China - UTECH Asia 2026", "Rubber & Tyre Vietnam 2025", "RubberTech China 2026", "SFCHINA & Chinacoat 2026", "ShanghaiTex 2025", "SIGN & LED China 2026", "SIGN China & DPES China 2027", "SIGN China + DPES China 2027", "SinoCorrugated 2026", "SNEC PV 2026 & ES EXPO", "TIMTOS 2027", "Vietnam Plas 2026", "WHX Dubai 2026", "WHX Dubai 2027", "WHX Labs 2027", "Wire & Tube 2026", "Wire & Tube China 2026", "World Elevator & Escalator Expo 2026"];
const AF_ALIAS = [
  [/canton/i, 'Canton Fair China 2027'], [/chinaplas/i, 'Chinaplas 2027'], [/cac|agrochem/i, 'CAC Agrochem 2027'],
  [/appp/i, 'APPP EXPO 2027'], [/whx.*lab/i, 'WHX Labs 2027'], [/whx|arab health/i, 'WHX Dubai 2027'],
  [/sign.*china|dpes/i, 'SIGN China + DPES China 2027'], [/gulfood/i, 'Gulfood 2027'], [/itma.*hann/i, 'ITMA Hannover 2027'],
  [/hannover messe/i, 'HANNOVER MESSE 2027'], [/achema/i, 'Achema 2027'], [/timtos/i, 'TIMTOS 2027'], [/gifa indonesia/i, 'GIFA Indonesia 2026'],
  [/gifa/i, 'GIFA 2027'], [/refrigeration/i, 'China Refrigeration 2027'], [/bearing/i, 'Bearing Expo 2026']
];

// Strict check for leisure rows: only a clear fair name, so "Dubai" / "China" holidays stay leisure.
const AF_STRONG = /canton|chinaplas|agrochem|\bcac\b|appp|\bwhx\b|arab health|\bdpes\b|sign china|gulfood|hannover|achema|timtos|\bgifa\b|trade ?fair|\bexpo\b|exhibition/i;
function afLeisureFair_(g, notes) {
  const raw = String(g || '').trim();
  const ci = AF_FAIRS.find(n => afNorm_(n) === afNorm_(raw));
  if (ci) return ci;
  if (AF_STRONG.test(raw)) return afFairName_(raw.replace(/\|.*$/, '').trim() || raw) || afFairName_(raw);
  const n = String(notes || '');
  if (!raw && /canton|chinaplas|agrochem|\bcac\b|appp|\bwhx\b|arab health|\bdpes\b|sign china/i.test(n)) {
    for (const [re, name] of AF_ALIAS) if (re.test(n)) return name;
  }
  return null;
}

function afNorm_(s) { return String(s).toLowerCase().replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, ' ').trim(); }

function afFairName_(g) {
  const raw = String(g || '').trim();
  if (!raw) return null;
  const exact = AF_FAIRS.find(n => n === raw);
  if (exact) return exact;
  const ci = AF_FAIRS.find(n => afNorm_(n) === afNorm_(raw));
  if (ci) return ci;
  for (const [re, name] of AF_ALIAS) if (re.test(raw)) return name;
  // Same name without the year → newest year in the list
  const strip = s => afNorm_(s).replace(/\b20\d\d\b/g, '').replace(/\s+/g, ' ').trim();
  const base = strip(raw);
  const cands = AF_FAIRS.filter(n => strip(n) === base || (base.length > 4 && strip(n).indexOf(base) === 0));
  if (cands.length) return cands.sort((a, b) => (b.match(/20\d\d/) || ['0'])[0] - (a.match(/20\d\d/) || ['0'])[0])[0];
  return null;
}

function fairNameFill_() {
  const sh = SpreadsheetApp.getActive().getSheetByName(AF.SHEET);
  const last = sh.getLastRow();
  if (last < 2) return { fixed: 0, unknown: [] };
  const vals = sh.getRange(2, 1, last - 1, AF.COL_PUSH).getValues();
  const disp = sh.getRange(2, AF.COL_PUSH, last - 1, 1).getDisplayValues();
  const gNotes = sh.getRange(2, AF.COL_DEST, last - 1, 1).getNotes();
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const cutoff = today.getTime() - (AF.DAYS - 1) * 86400000;
  let fixed = 0, moved = 0; const unknown = [];
  const props = PropertiesService.getScriptProperties();
  let saved = {}; try { saved = JSON.parse(props.getProperty('AGENT_SAVED') || '{}'); } catch (e) {}
  for (let i = 0; i < vals.length; i++) {
    const v = vals[i], row = i + 2;
    if (gNotes[i][0]) continue;                                          // already checked once → your edits stay
    if (/already in CRM/i.test(disp[i][0])) continue;
    const d = v[AF.COL_DATE - 1] instanceof Date ? v[AF.COL_DATE - 1].getTime() : Date.parse(v[AF.COL_DATE - 1]);
    if (!(/agent chuno|queued/i.test(disp[i][0]) || (d && d >= cutoff))) continue;
    const type = String(v[AF.COL_TYPE - 1]).trim();
    const g = String(v[AF.COL_DEST - 1]).trim(), cell = sh.getRange(row, AF.COL_DEST);

    // Leisure-sheet lead that is really a trade fair (Canton ad etc.) → tradefair + CRM fair name
    if (/^leisure$/i.test(type)) {
      const fair = afLeisureFair_(g, v[4]);
      if (!fair) continue;
      sh.getRange(row, AF.COL_TYPE).setValue('tradefair').setNote('🎯 leisure → tradefair (fair ka ad/lead)');
      cell.setValue(fair).setBackground(null).setNote('🎯 CRM naam (pehle: "' + g + '")');
      const h = sh.getRange(row, AF.COL_BRANCH);                         // Delhi came from the leisure rule → find real branch
      if (String(v[AF.COL_BRANCH - 1]).trim() === 'Delhi' || /^📍/.test(h.getNote())) h.clearContent().clearNote().setBackground(null);
      const j = sh.getRange(row, AF.COL_AGENT), jn = j.getNote();       // leisure agent given by script → pick again by fair rule
      if (!String(v[AF.COL_AGENT - 1]).trim() || /^(🤖|♻️)/.test(jn)) {
        j.clearContent().clearNote();
        delete saved[String(v[2]).replace(/\D/g, '').slice(-10)];
      }
      moved++; continue;
    }
    if (!/^tradefair$/i.test(type)) continue;
    const name = afFairName_(g);
    if (!name) { cell.setBackground('#d9d2e9').setNote('🎯 CRM list mein ye fair nahi mila — sahi naam chuno'); unknown.push(row); continue; }
    if (name !== g) { cell.setValue(name); fixed++; }
    cell.setBackground(null).setNote('🎯 CRM naam' + (name !== g ? ' (pehle: "' + g + '")' : ''));
  }
  props.setProperty('AGENT_SAVED', JSON.stringify(saved));
  return { fixed: fixed + moved, moved: moved, unknown: unknown };
}

function d0_(v) { const x = v[AF.COL_DATE - 1]; return x instanceof Date ? x.getTime() : (Date.parse(x) || 0); }
