/** RC Trips – Google Search Console export (paste into Extensions > Apps Script of a Google Sheet) */
var SITE = '';            // leave blank = auto-detect rctrips.com property
var DAYS = 480;           // ~16 months (GSC max)
var API = 'https://searchconsole.googleapis.com/';
var WM  = 'https://www.googleapis.com/webmasters/v3/';

function onOpen() {
  SpreadsheetApp.getUi().createMenu('GSC')
    .addItem('1. Export all (pages, queries, sitemaps)', 'exportAll')
    .addItem('2. Inspect URLs (index status)', 'inspectUrls')
    .addItem('3. Health check (last 28 days + Analytics)', 'healthCheck')
    .addItem('Stop auto inspect', 'stopTrigger')
    .addToUi();
}

function call_(url, payload) {
  var o = {muteHttpExceptions: true, headers: {Authorization: 'Bearer ' + ScriptApp.getOAuthToken()}};
  if (payload) { o.method = 'post'; o.contentType = 'application/json'; o.payload = JSON.stringify(payload); }
  var r = UrlFetchApp.fetch(url, o);
  if (r.getResponseCode() >= 300) throw new Error(r.getResponseCode() + ' ' + r.getContentText().slice(0, 300));
  return JSON.parse(r.getContentText() || '{}');
}

function site_() {
  if (SITE) return SITE;
  var s = (call_(WM + 'sites').siteEntry || []).filter(function (e) { return /rctrips\.com/.test(e.siteUrl); });
  if (!s.length) throw new Error('No rctrips.com property in this Google account');
  s.sort(function (a, b) { return a.siteUrl.indexOf('sc-domain') === 0 ? -1 : 1; });
  return SITE = s[0].siteUrl;
}

function sheet_(name, header) {
  var ss = SpreadsheetApp.getActive(), sh = ss.getSheetByName(name) || ss.insertSheet(name);
  sh.clear(); sh.appendRow(header); sh.setFrozenRows(1); return sh;
}

function write_(sh, rows) { if (rows.length) sh.getRange(2, 1, rows.length, rows[0].length).setValues(rows); }

function query_(dims) {
  var end = new Date(), start = new Date(end - DAYS * 864e5), rows = [], startRow = 0;
  var f = function (d) { return Utilities.formatDate(d, 'Asia/Kolkata', 'yyyy-MM-dd'); };
  while (true) {
    var res = call_(WM + 'sites/' + encodeURIComponent(site_()) + '/searchAnalytics/query',
      {startDate: f(start), endDate: f(end), dimensions: dims, rowLimit: 25000, startRow: startRow, dataState: 'all'});
    var r = res.rows || [];
    r.forEach(function (x) { rows.push(x.keys.concat([x.clicks, x.impressions, Math.round(x.ctr * 1e4) / 100, Math.round(x.position * 10) / 10])); });
    if (r.length < 25000) break; startRow += 25000;
  }
  return rows;
}

function exportAll() {
  var site = site_();
  write_(sheet_('Pages', ['page', 'clicks', 'impressions', 'ctr %', 'position']), query_(['page']));
  write_(sheet_('Queries', ['query', 'page', 'clicks', 'impressions', 'ctr %', 'position']), query_(['query', 'page']));
  var sm = call_(WM + 'sites/' + encodeURIComponent(site) + '/sitemaps').sitemap || [];
  write_(sheet_('Sitemaps', ['path', 'lastSubmitted', 'lastDownloaded', 'errors', 'warnings', 'submitted', 'indexed']),
    sm.map(function (s) {
      var c = (s.contents || [])[0] || {};
      return [s.path, s.lastSubmitted || '', s.lastDownloaded || '', s.errors || 0, s.warnings || 0, c.submitted || '', c.indexed || ''];
    }));
  buildInspectList_();
  SpreadsheetApp.getActive().toast('Export done for ' + site + '. Now run GSC > 2. Inspect URLs');
}

/** URL list to inspect = every page Google showed + every sitemap URL */
function buildInspectList_() {
  var ss = SpreadsheetApp.getActive(), set = {};
  ss.getSheetByName('Pages').getDataRange().getValues().slice(1).forEach(function (r) { if (r[0]) set[r[0]] = 1; });
  try {
    var xml = UrlFetchApp.fetch('https://rctrips.com/sitemap.xml').getContentText();
    (xml.match(/<loc>[^<]+<\/loc>/g) || []).forEach(function (l) { set[l.replace(/<\/?loc>/g, '')] = 1; });
  } catch (e) {}
  var sh = sheet_('Inspect', ['url', 'verdict', 'coverageState', 'indexingState', 'pageFetchState',
    'googleCanonical', 'userCanonical', 'canonical OK?', 'lastCrawlTime', 'robotsTxtState', 'in sitemap?', 'checked']);
  write_(sh, Object.keys(set).sort().map(function (u) { return [u, '', '', '', '', '', '', '', '', '', '', '']; }));
}

/** Inspects ~150 URLs per run (6-min limit), then re-schedules itself until done. Quota 2000/day. */
function inspectUrls() {
  var t0 = Date.now(), sh = SpreadsheetApp.getActive().getSheetByName('Inspect');
  if (!sh) throw new Error('Run "1. Export all" first');
  var v = sh.getDataRange().getValues(), site = site_(), done = true;
  for (var i = 1; i < v.length; i++) {
    if (v[i][11]) continue;
    if (Date.now() - t0 > 4.5 * 60e3) { done = false; break; }
    try {
      var r = call_(API + 'v1/urlInspection/index:inspect', {inspectionUrl: v[i][0], siteUrl: site}).inspectionResult.indexStatusResult || {};
      var row = [r.verdict, r.coverageState, r.indexingState, r.pageFetchState, r.googleCanonical || '', r.userCanonical || '',
        (r.googleCanonical && r.googleCanonical !== v[i][0]) ? 'NO' : 'yes', r.lastCrawlTime || '', r.robotsTxtState,
        (r.sitemap || []).length ? 'yes' : 'no', new Date()];
    } catch (e) {
      if (/429|quota/i.test(e.message)) { done = false; break; }
      row = ['ERROR', e.message.slice(0, 200), '', '', '', '', '', '', '', '', new Date()];
    }
    sh.getRange(i + 1, 2, 1, 11).setValues([row]);
  }
  stopTrigger();
  if (!done) ScriptApp.newTrigger('inspectUrls').timeBased().after(60e3).create();
  SpreadsheetApp.getActive().toast(done ? 'Inspection finished' : 'Continuing automatically in 1 min…');
}

function stopTrigger() {
  ScriptApp.getProjectTriggers().forEach(function (t) { if (t.getHandlerFunction() === 'inspectUrls') ScriptApp.deleteTrigger(t); });
}


/* ===================== 3. HEALTH CHECK (added 16 Dec 2026) ===================== */
var GA = 'https://analyticsdata.googleapis.com/v1beta/';
var GAADMIN = 'https://analyticsadmin.googleapis.com/v1beta/';
function d_(n) { return Utilities.formatDate(new Date(Date.now() - n * 864e5), 'Asia/Kolkata', 'yyyy-MM-dd'); }
function sc_(dims, a, b, limit) {
  var res = call_(WM + 'sites/' + encodeURIComponent(site_()) + '/searchAnalytics/query',
    {startDate: d_(a), endDate: d_(b), dimensions: dims, rowLimit: limit || 25000, dataState: 'all'});
  return res.rows || [];
}
function healthCheck() {
  var ss = SpreadsheetApp.getActive(), log = [];
  // 1) Daily Search Console trend, last 90 days
  write_(sheet_('SC_Daily', ['date', 'clicks', 'impressions', 'ctr %', 'position']),
    sc_(['date'], 92, 0).map(function (x) { return [x.keys[0], x.clicks, x.impressions, Math.round(x.ctr * 1e4) / 100, Math.round(x.position * 10) / 10]; }));
  // 2) Pages: last 28 days vs previous 28 days
  var cur = {}, prev = {};
  sc_(['page'], 30, 2).forEach(function (x) { cur[x.keys[0]] = x; });
  sc_(['page'], 58, 30).forEach(function (x) { prev[x.keys[0]] = x; });
  var all = {}; Object.keys(cur).concat(Object.keys(prev)).forEach(function (k) { all[k] = 1; });
  var rows = Object.keys(all).map(function (k) {
    var c = cur[k] || {clicks: 0, impressions: 0, position: 0}, p = prev[k] || {clicks: 0, impressions: 0, position: 0};
    return [k, c.clicks, p.clicks, c.clicks - p.clicks, c.impressions, p.impressions, c.impressions - p.impressions,
      Math.round((c.position || 0) * 10) / 10, Math.round((p.position || 0) * 10) / 10];
  }).sort(function (a, b) { return (b[4] + b[5]) - (a[4] + a[5]); });
  write_(sheet_('SC_Pages28', ['page', 'clicks 28d', 'clicks prev 28d', 'clicks change', 'impr 28d', 'impr prev 28d', 'impr change', 'pos 28d', 'pos prev']), rows);
  // 3) Queries last 28 days
  write_(sheet_('SC_Queries28', ['query', 'page', 'clicks', 'impressions', 'ctr %', 'position']),
    sc_(['query', 'page'], 30, 2, 5000).map(function (x) { return x.keys.concat([x.clicks, x.impressions, Math.round(x.ctr * 1e4) / 100, Math.round(x.position * 10) / 10]); }));
  // 4) Sitemaps
  var sm = call_(WM + 'sites/' + encodeURIComponent(site_()) + '/sitemaps').sitemap || [];
  write_(sheet_('Sitemaps', ['path', 'lastSubmitted', 'lastDownloaded', 'errors', 'warnings', 'submitted', 'indexed']),
    sm.map(function (s) { var c = (s.contents || [])[0] || {}; return [s.path, s.lastSubmitted || '', s.lastDownloaded || '', s.errors || 0, s.warnings || 0, c.submitted || '', c.indexed || '']; }));
  // 5) Google Analytics 4 (optional – needs Analytics Data + Admin API enabled in the Cloud project)
  try { ga_(); log.push('Analytics OK'); } catch (e) { sheet_('GA_Error', ['error']).appendRow([e.message]); log.push('Analytics ERROR – see GA_Error tab'); }
  // 6) Index status of current sitemap URLs + top old URLs (runs in background until done)
  var set = {};
  try {
    var xml = UrlFetchApp.fetch('https://rctrips.com/sitemap.xml').getContentText();
    (xml.match(/<loc>[^<]+<\/loc>/g) || []).forEach(function (l) { set[l.replace(/<\/?loc>/g, '').trim()] = 1; });
  } catch (e) {}
  rows.slice(0, 60).forEach(function (r) { set[r[0]] = 1; });
  var sh = sheet_('Inspect', ['url', 'verdict', 'coverageState', 'indexingState', 'pageFetchState',
    'googleCanonical', 'userCanonical', 'canonical OK?', 'lastCrawlTime', 'robotsTxtState', 'in sitemap?', 'checked']);
  write_(sh, Object.keys(set).sort().map(function (u) { return [u, '', '', '', '', '', '', '', '', '', '', '']; }));
  ss.toast(log.join(' | ') + ' – URL inspection continues in background (~5–10 min).', 'Health check', 15);
  inspectUrls();
}
function gaProp_() {
  var acc = call_(GAADMIN + 'accountSummaries?pageSize=200').accountSummaries || [], props = [];
  acc.forEach(function (a) { (a.propertySummaries || []).forEach(function (p) { props.push(p); }); });
  if (!props.length) throw new Error('No GA4 property visible to this Google account');
  var m = props.filter(function (p) { return /rc|red ?carpet|trips/i.test(p.displayName); });
  return (m[0] || props[0]).property;
}
function gaRun_(prop, body) {
  var r = call_(GA + prop + ':runReport', body), dh = r.dimensionHeaders || [], mh = r.metricHeaders || [];
  return {head: dh.map(function (h) { return h.name; }).concat(mh.map(function (h) { return h.name; })),
    rows: (r.rows || []).map(function (x) { return x.dimensionValues.map(function (v) { return v.value; }).concat(x.metricValues.map(function (v) { return Number(v.value); })); })};
}
function ga_() {
  var p = gaProp_(), r;
  r = gaRun_(p, {dateRanges: [{startDate: '90daysAgo', endDate: 'today'}], dimensions: [{name: 'date'}, {name: 'sessionDefaultChannelGroup'}],
    metrics: [{name: 'sessions'}, {name: 'totalUsers'}, {name: 'engagedSessions'}, {name: 'keyEvents'}], limit: 5000});
  write_(sheet_('GA_Daily', r.head), r.rows.sort());
  r = gaRun_(p, {dateRanges: [{startDate: '28daysAgo', endDate: 'today'}], dimensions: [{name: 'landingPage'}, {name: 'sessionDefaultChannelGroup'}],
    metrics: [{name: 'sessions'}, {name: 'engagedSessions'}, {name: 'averageSessionDuration'}, {name: 'keyEvents'}], limit: 1000,
    orderBys: [{metric: {metricName: 'sessions'}, desc: true}]});
  write_(sheet_('GA_Landing28', r.head), r.rows);
  r = gaRun_(p, {dateRanges: [{startDate: '28daysAgo', endDate: 'today'}], dimensions: [{name: 'sessionSource'}, {name: 'sessionMedium'}],
    metrics: [{name: 'sessions'}, {name: 'engagedSessions'}, {name: 'keyEvents'}], limit: 200, orderBys: [{metric: {metricName: 'sessions'}, desc: true}]});
  write_(sheet_('GA_Sources28', r.head), r.rows);
  r = gaRun_(p, {dateRanges: [{startDate: '28daysAgo', endDate: 'today'}], dimensions: [{name: 'pagePath'}, {name: 'pageTitle'}],
    metrics: [{name: 'screenPageViews'}], limit: 500, orderBys: [{metric: {metricName: 'screenPageViews'}, desc: true}],
    dimensionFilter: {filter: {fieldName: 'pageTitle', stringFilter: {matchType: 'CONTAINS', value: '404', caseSensitive: false}}}});
  write_(sheet_('GA_404', r.head), r.rows);
  r = gaRun_(p, {dateRanges: [{startDate: '28daysAgo', endDate: 'today'}], dimensions: [{name: 'eventName'}], metrics: [{name: 'eventCount'}], limit: 100});
  write_(sheet_('GA_Events28', r.head), r.rows);
  sheet_('GA_Info', ['property']).appendRow([p]);
}
