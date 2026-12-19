/***********************************************************************
 * CRM LOGIN GUARD  (Marketing project — add as the LAST file)
 *
 * The CRM now allows only a limited number of logins per day per account.
 * This file replaces the login / fetch / search helpers of CrmSync.gs and
 * LeadPipeline.gs (Apps Script uses the LAST definition of a function name):
 *
 *  • ONE login is kept (Script Properties) and reused for up to 12 hours —
 *    a new login only when the CRM really ends the session.
 *  • Never more than one real login per 10 minutes (no login storms).
 *  • "Daily login limit reached" from the CRM → all CRM work pauses until the
 *    time the CRM gives; rows stay ❌ retry and go by themselves afterwards.
 *  • CRM's new required "Lead Source" field is filled (Marketing) on create.
 *  • Lead search reads the "Assigned" / "Date" columns by their headings
 *    (fixes the false "assignment not confirmed").
 *  • Session expired in the middle of a batch → one fresh login, then continue.
 *  • The CRM changes its session cookie every ~5 min and kills the old one:
 *    every new cookie is saved at once and all runs use the newest one.
 *  • "One moment, please..." busy page → wait and retry.
 ***********************************************************************/

const CRMG = {
  PROP: 'CRM_JAR_V2',
  BLOCK_PROP: 'CRM_LOGIN_BLOCKED_UNTIL',
  LAST_LOGIN_PROP: 'CRM_LAST_LOGIN',
  MAX_AGE_MS: 12 * 3600000,
  MIN_GAP_MS: 2 * 60000,
  LEAD_TYPE_MARKETING: '5'
};
let CRMG_CUR = null, CRMG_SAVED_AT = 0;

function crmgProps_() { return PropertiesService.getScriptProperties(); }

function crmgSave_(jar, extra) {
  const p = crmgProps_();
  let st = {};
  try { st = JSON.parse(p.getProperty(CRMG.PROP) || '{}'); } catch (e) {}
  st = Object.assign(st, { jar: jar }, extra || {});
  p.setProperty(CRMG.PROP, JSON.stringify(st));
  CacheService.getScriptCache().put('rct_crm_jar', JSON.stringify(jar), 21600);
  CRMG_SAVED_AT = Date.now();
}

// The stored session; a real login only when there is none, it is too old, or it was marked stale.
function crmJar_(force) {
  const p = crmgProps_(), now = Date.now();
  let st = null;
  try { st = JSON.parse(p.getProperty(CRMG.PROP) || 'null'); } catch (e) {}
  if (!force && st && st.jar && !st.stale && now - (st.at || 0) < CRMG.MAX_AGE_MS) { CRMG_CUR = st.jar; return st.jar; }

  const blocked = Number(p.getProperty(CRMG.BLOCK_PROP)) || 0;
  if (blocked > now) throw new Error('CRM login band hai (daily limit) — ' + Math.ceil((blocked - now) / 60000) + ' min baad apne aap chalega');
  const last = Number(p.getProperty(CRMG.LAST_LOGIN_PROP)) || 0;
  if (now - last < CRMG.MIN_GAP_MS) {
    if (st && st.jar && !force) { CRMG_CUR = st.jar; return st.jar; }
    throw new Error('CRM session expired — naya login ' + Math.ceil((CRMG.MIN_GAP_MS - (now - last)) / 60000) + ' min baad (login limit bachane ke liye)');
  }

  p.setProperty(CRMG.LAST_LOGIN_PROP, String(now));
  const email = p.getProperty('CRM_EMAIL'), password = p.getProperty('CRM_PASSWORD');
  const jar = {};
  crmgRaw_(RCT_CRM.BASE + '/login', jar);
  const res = crmgRaw_(RCT_CRM.BASE + '/login', jar, { method: 'post', payload: { email: email, password: password } });
  if (res.code === 429 || /login attempt limit|temporarily restricted/i.test(res.text)) {
    const m = res.text.match(/Try again in\s*(\d+):(\d+)/i);
    const mins = m ? Number(m[1]) + 1 : 60;
    p.setProperty(CRMG.BLOCK_PROP, String(now + mins * 60000));
    throw new Error('CRM ne login roka (daily limit) — ' + mins + ' min baad apne aap chalega');
  }
  if (/\/login/.test(res.url) || /type="password"/.test(res.text)) throw new Error('CRM login failed — check CRM_EMAIL / CRM_PASSWORD');
  p.deleteProperty(CRMG.BLOCK_PROP);
  crmgSave_(jar, { at: now, stale: false });
  CRMG_CUR = jar;
  return jar;
}

// Old entry points now reuse the stored session.
function crmLogin_(email, password) { return crmJar_(false); }
function plSession_(props) { return crmJar_(false); }

// Plain HTTP with cookies + redirects (the original crmFetch_).
// The CRM server shows a "One moment, please..." page when many requests come together
// (bulk Send). That page is not a real answer: wait and ask again, up to 5 times.
let CRMG_LAST_REQ = 0;
function crmgRaw_(url, jar, opts) {
  for (let attempt = 0; attempt < 6; attempt++) {
    const r = crmgRawOnce_(url, jar, opts);
    if (!/One moment, please/i.test(r.text)) return r;
    Utilities.sleep(8000 + attempt * 4000);
  }
  throw new Error('CRM busy ("One moment" page) — row retry mein jayegi');
}

function crmgRawOnce_(url, jar, opts) {
  opts = opts || {};
  for (let hop = 0; hop < 6; hop++) {
    const gap = Date.now() - CRMG_LAST_REQ;                 // ~1 s between CRM requests
    if (gap < 1000) Utilities.sleep(1000 - gap);
    CRMG_LAST_REQ = Date.now();
    if (!/\/login/.test(url)) crmgAdopt_(jar);               // use the newest cookie any run has saved
    const res = UrlFetchApp.fetch(url, {
      method: opts.method || 'get', payload: opts.payload, followRedirects: false, muteHttpExceptions: true,
      headers: { Cookie: Object.keys(jar).map(k => k + '=' + jar[k]).join('; ') }
    });
    const h = res.getAllHeaders();
    let changed = false;
    [].concat(h['Set-Cookie'] || h['set-cookie'] || []).forEach(c => {
      const m = String(c).match(/^([^=;]+)=([^;]*)/);
      if (m) { jar[m[1].trim()] = m[2]; changed = true; }
    });
    const code = res.getResponseCode();
    const loc = h['Location'] || h['location'];
    // CRM changes the cookie every ~5 min and kills the old one → save the new one at once
    // (but never a cookie from a login page / redirect to login, that one is not logged in).
    if (changed && jar.ci_session && !/\/login/.test(url) && !(loc && /\/login/.test(loc))) crmgSave_(jar, { stale: false });
    if (code >= 300 && code < 400 && loc) { url = /^https?:/.test(loc) ? loc : 'https://rctrips.com' + loc; opts = {}; continue; }
    return { url: url, code: code, text: res.getContentText() };
  }
  throw new Error('Too many redirects');
}

// Copy the newest saved session cookie into this jar (several runs share one CRM login).
function crmgAdopt_(jar) {
  if (!jar || !('ci_session' in jar)) return;
  try {
    const st = JSON.parse(crmgProps_().getProperty(CRMG.PROP) || '{}');
    if (st.jar && st.jar.ci_session && !st.stale && st.jar.ci_session !== jar.ci_session) Object.assign(jar, st.jar);
  } catch (e) {}
}

// Every CRM request: fills Lead Source on create, marks the session stale when the CRM sends us to /login.
function crmFetch_(url, jar, opts) {
  opts = opts || {};
  if (/\/marketing-leads\/create/.test(url) && opts.payload && typeof opts.payload === 'object' && !opts.payload.lead_type) {
    opts = Object.assign({}, opts, { payload: Object.assign({ lead_type: CRMG.LEAD_TYPE_MARKETING }, opts.payload) });
  }
  const used = jar.ci_session;
  let res = crmgRaw_(url, jar, opts);
  if (/\/login/.test(res.url) && !/\/login/.test(url)) {     // another run may have just got a newer cookie → try that once
    crmgAdopt_(jar);
    if (jar.ci_session && jar.ci_session !== used) res = crmgRaw_(url, jar, opts);
  }
  if (/\/login/.test(res.url) && !/\/login/.test(url)) {
    try { const st = JSON.parse(crmgProps_().getProperty(CRMG.PROP) || '{}'); st.stale = true; crmgProps_().setProperty(CRMG.PROP, JSON.stringify(st)); } catch (e) {}
  }
  return res;
}

// Replace the contents of the caller's jar with a fresh session (callers keep their jar object).
function crmgRefresh_(jar) {
  const fresh = crmJar_(true);
  Object.keys(jar).forEach(k => delete jar[k]);
  Object.assign(jar, fresh);
  CRMG_CUR = jar;
  return jar;
}

// All CRM leads (CrmSync). Same output as before: { leads, jar }.
function crmReadAll_(email, password) {
  let jar = crmJar_(false);
  const leads = [], seen = {};
  let url = RCT_CRM.BASE + '/leads', pages = 0, retried = false;
  while (url && pages < RCT_CRM.MAX_PAGES) {
    let res = crmFetch_(url, jar);
    if (/\/login/.test(res.url) && !retried) { retried = true; jar = crmgRefresh_(jar); res = crmFetch_(url, jar); }
    if (/\/login/.test(res.url)) throw new Error('CRM session lost while reading leads');
    if (res.code !== 200) throw new Error('CRM leads page HTTP ' + res.code);
    const html = res.text;
    (html.match(/<tr[^>]*>[\s\S]*?<\/tr>/g) || []).forEach(tr => {
      const id = (tr.match(/\/crm\/leads\/(\d+)"/) || [])[1];
      const phone = (tr.match(/<small>\s*([^|<]*)/) || [])[1];
      const status = (tr.match(/class="crm-badge[^"]*"[^>]*>\s*([^<]*?)\s*<\/span>/) || [])[1];
      const name = (tr.match(/<strong>\s*([^<]*?)\s*<\/strong>/) || [])[1] || '';
      if (id && phone && status && !seen[id]) { seen[id] = 1; leads.push({ id: id, phone: phone.trim(), status: crmText_(status), name: crmText_(name) }); }
    });
    pages++;
    const next = html.match(/href="([^"]*page=\d+[^"]*)"[^>]*>\s*Next/);
    url = next ? crmText_(next[1]) : null;
  }
  if (!leads.length) throw new Error('No leads parsed — CRM layout may have changed');
  return { leads: leads, jar: jar };
}

// Search by phone. Columns found by their headings (Assigned To / Date), so a CRM layout change cannot break it.
function plSearch_(jar, phone) {
  let res = plGet_(RCT_CRM.BASE + '/leads?keyword=' + encodeURIComponent(phone), jar);
  if (/\/login/.test(res.url)) { crmgRefresh_(jar); res = plGet_(RCT_CRM.BASE + '/leads?keyword=' + encodeURIComponent(phone), jar); }
  if (/\/login/.test(res.url)) throw new Error('CRM session expired');
  const heads = (res.text.match(/<th[^>]*>[\s\S]*?<\/th>/g) || []).map(th => crmText_(th.replace(/<[^>]+>/g, ' ')).toLowerCase());
  let iAs = heads.findIndex(x => /assign/.test(x)), iDt = heads.findIndex(x => /^date|created/.test(x));
  if (iAs < 0) iAs = 5;
  if (iDt < 0) iDt = 6;
  const out = [];
  (res.text.match(/<tr[^>]*>[\s\S]*?<\/tr>/g) || []).forEach(tr => {
    const id = (tr.match(/\/crm\/leads\/(\d+)"/) || [])[1];
    const tds = (tr.match(/<td[^>]*>[\s\S]*?<\/td>/g) || []).map(td => crmText_(td.replace(/<[^>]+>/g, ' ')));
    if (!id || tds.length <= Math.max(iAs, iDt) || norm(tds[0].split('|')[0].replace(/^[^\d+]*/, '')) !== phone) return;
    out.push({ id: Number(id), assigned: tds[iAs], date: plDay_(tds[iDt]) });
  });
  return out;
}

// Editor helpers
function crmLoginStatus() {
  const p = crmgProps_();
  let st = {};
  try { st = JSON.parse(p.getProperty(CRMG.PROP) || '{}'); } catch (e) {}
  const blocked = Number(p.getProperty(CRMG.BLOCK_PROP)) || 0;
  Logger.log('Session saved: ' + (st.at ? new Date(st.at) : 'none') + (st.stale ? ' (stale)' : '') +
    ' | Last real login: ' + new Date(Number(p.getProperty(CRMG.LAST_LOGIN_PROP)) || 0) +
    ' | Blocked until: ' + (blocked > Date.now() ? new Date(blocked) : 'not blocked'));
}
function crmLoginUnblock() { crmgProps_().deleteProperty(CRMG.BLOCK_PROP); crmgProps_().deleteProperty(CRMG.LAST_LOGIN_PROP); Logger.log('Unblocked — next CRM call will log in.'); }

// Pipeline page reads (employee list, fairs, offices, lead pages). Replaces plGet_ of LeadPipeline.gs.
// Before: when the CRM session had ended (e.g. someone logged in elsewhere), the login page came back
// silently → "CRM employee list not found" and rows waited 30 min. Now: one fresh login, then read again;
// still the login page → "CRM session expired" (rows retry after 2 min by themselves).
function plGet_(url, jar) {
  let res = null;
  for (let i = 0; i < 4; i++) {
    res = crmFetch_(url, jar);
    if (!/<title>\s*One moment, please/i.test(res.text)) break;
    Utilities.sleep(3000 * (i + 1));
    res = null;
  }
  if (!res) throw new Error('CRM busy (bot check page) — will retry next run');
  const isLogin = r => /\/login/.test(r.url) || /<title>\s*CRM Login/i.test(r.text);
  if (isLogin(res) && !/\/login/.test(url)) {
    crmgRefresh_(jar);
    res = crmFetch_(url, jar);
    if (isLogin(res)) throw new Error('CRM session expired — will retry next run');
  }
  return res;
}
