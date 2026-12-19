/** RC Trips – Google Search Console export (paste into Extensions > Apps Script of a Google Sheet) */
var SITE = '';            // leave blank = auto-detect rctrips.com property
var DAYS = 480;           // ~16 months (GSC max)
var API = 'https://searchconsole.googleapis.com/';
var WM  = 'https://www.googleapis.com/webmasters/v3/';

function onOpen() {
  SpreadsheetApp.getUi().createMenu('GSC')
    .addItem('1. Export all (pages, queries, sitemaps)', 'exportAll')
    .addItem('2. Inspect URLs (index status)', 'inspectUrls')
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
