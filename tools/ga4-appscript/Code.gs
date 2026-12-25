/**
 * RC Trips: GA4 data to Google Sheet
 * Needs: Apps Script > Services > add "Google Analytics Data API" (identifier AnalyticsData).
 * Fill the "Config" sheet (created by setup) then use menu RC Trips GA4 > Refresh all reports.
 */

const CONFIG_SHEET = 'Config';

function onOpen() {
  SpreadsheetApp.getUi().createMenu('RC Trips GA4')
    .addItem('0. Delete old data tabs', 'cleanOldData')
    .addItem('1. Setup config sheet', 'setup')
    .addItem('2. Refresh all reports', 'refreshAll')
    .addItem('2b. Refresh only channel tabs (7 to 10)', 'refreshChannelsMenu')
    .addItem('2c. Refresh only lead source tab (11)', 'refreshLeadSourceMenu')
    .addItem('3. Turn on daily auto refresh (7am)', 'createDailyTrigger')
    .addSeparator()
    .addItem('4. Check GA4 settings (read only)', 'checkGa4Settings')
    .addItem('5. Apply GA4 fixes', 'applyGa4Fixes')
    .addSeparator()
    .addItem('6. Check GTM (read only)', 'checkGtm')
    .addItem('7. Apply GTM Meta Lead fix (publishes)', 'applyGtmLeadFix')
    .addToUi();
}

/** Deletes every tab except Config, after showing the list and asking YES/NO. */
function cleanOldData() {
  const ss = SpreadsheetApp.getActive();
  const ui = SpreadsheetApp.getUi();
  if (!ss.getSheetByName(CONFIG_SHEET)) ss.insertSheet(CONFIG_SHEET);
  const toDelete = ss.getSheets().filter(sh => sh.getName() !== CONFIG_SHEET);
  if (!toDelete.length) { ui.alert('No old tabs to delete.'); return; }
  const names = toDelete.map(sh => '- ' + sh.getName()).join('\n');
  const ok = ui.alert('These tabs will be DELETED:\n\n' + names + '\n\nOld data can still be restored from File > Version history. Continue?', ui.ButtonSet.YES_NO);
  if (ok !== ui.Button.YES) { ui.alert('Nothing deleted.'); return; }
  toDelete.forEach(sh => ss.deleteSheet(sh));
  ui.alert('Deleted ' + toDelete.length + ' tabs. Now run "1. Setup config sheet".');
}

function setup() {
  const ss = SpreadsheetApp.getActive();
  let sh = ss.getSheetByName(CONFIG_SHEET);
  if (!sh) sh = ss.insertSheet(CONFIG_SHEET);
  sh.clear();
  sh.getRange('A1:B5').setValues([
    ['GA4 Property ID (numbers only)', ''],
    ['Start date (YYYY-MM-DD or 30daysAgo)', '30daysAgo'],
    ['End date (YYYY-MM-DD or today)', 'today'],
    ['Page filter (blank = all pages, e.g. chinaplas)', ''],
    ['Last refresh', '']
  ]);
  sh.getRange('A1:A5').setFontWeight('bold');
  sh.autoResizeColumn(1);
  SpreadsheetApp.getUi().alert('Config sheet ready. Put the GA4 Property ID in B1, then run Refresh all reports.');
}

function getConfig_() {
  const sh = SpreadsheetApp.getActive().getSheetByName(CONFIG_SHEET);
  if (!sh) throw new Error('Run "Setup config sheet" first.');
  const v = sh.getRange('B1:B4').getValues().map(r => String(r[0]).trim());
  if (!v[0]) throw new Error('GA4 Property ID missing in Config!B1');
  return { property: 'properties/' + v[0], start: v[1] || '30daysAgo', end: v[2] || 'today', page: v[3] };
}

function pageFilter_(cfg) {
  if (!cfg.page) return null;
  return { filter: { fieldName: 'pagePath', stringFilter: { matchType: 'CONTAINS', value: cfg.page, caseSensitive: false } } };
}

function andFilters_(a, b) {
  if (a && b) return { andGroup: { expressions: [a, b] } };
  return a || b || null;
}

/** Runs one GA4 report (with paging) and writes it to a sheet. */
function runToSheet_(cfg, sheetName, dims, mets, extraFilter, orderMetric) {
  const rows = [];
  let offset = 0;
  const limit = 100000;
  let headers = dims.concat(mets);
  while (true) {
    const req = {
      dateRanges: [{ startDate: cfg.start, endDate: cfg.end }],
      dimensions: dims.map(n => ({ name: n })),
      metrics: mets.map(n => ({ name: n })),
      limit: limit,
      offset: offset
    };
    const f = andFilters_(pageFilter_(cfg), extraFilter);
    if (f) req.dimensionFilter = f;
    if (orderMetric) req.orderBys = [{ metric: { metricName: orderMetric }, desc: true }];
    const res = AnalyticsData.Properties.runReport(req, cfg.property);
    (res.rows || []).forEach(r => {
      rows.push(r.dimensionValues.map(d => d.value).concat(r.metricValues.map(m => Number(m.value))));
    });
    const total = res.rowCount || 0;
    offset += limit;
    if (offset >= total) break;
  }
  const ss = SpreadsheetApp.getActive();
  let sh = ss.getSheetByName(sheetName);
  if (!sh) sh = ss.insertSheet(sheetName);
  sh.clear();
  sh.getRange(1, 1, 1, headers.length).setValues([headers]).setFontWeight('bold').setBackground('#f3f3f3');
  if (rows.length) sh.getRange(2, 1, rows.length, headers.length).setValues(rows);
  sh.setFrozenRows(1);
  return rows.length;
}

function refreshAll() {
  const cfg = getConfig_();
  const out = [];

  // 1. Traffic per page: kitne page pe kitna traffic
  out.push('Pages: ' + runToSheet_(cfg, '1_Pages',
    ['pagePath', 'pageTitle'],
    ['screenPageViews', 'activeUsers', 'sessions', 'engagementRate', 'userEngagementDuration', 'keyEvents'],
    null, 'screenPageViews'));

  // 2. Traffic per page by source / medium / campaign (UTM)
  out.push('Pages by source: ' + runToSheet_(cfg, '2_Pages_by_Source',
    ['pagePath', 'sessionSource', 'sessionMedium', 'sessionCampaignName'],
    ['screenPageViews', 'activeUsers', 'sessions', 'engagementRate', 'keyEvents'],
    null, 'screenPageViews'));

  // 3. Every event on every page: whatsapp_click, phone_click, email_click, generate_lead, scroll, click...
  out.push('Events by page: ' + runToSheet_(cfg, '3_Events_by_Page',
    ['pagePath', 'eventName'],
    ['eventCount', 'totalUsers'],
    null, 'eventCount'));

  // 4. Link clicks: kis page pe kis link pe click (GA4 enhanced measurement "click" = outbound links)
  out.push('Link clicks: ' + runToSheet_(cfg, '4_Link_Clicks',
    ['pagePath', 'linkUrl', 'linkText'],
    ['eventCount'],
    { filter: { fieldName: 'eventName', stringFilter: { matchType: 'EXACT', value: 'click' } } }, 'eventCount'));

  // 5. Daily funnel: date wise page views, users, leads, button clicks
  out.push('Daily: ' + runToSheet_(cfg, '5_Daily_Funnel',
    ['date', 'sessionSource', 'sessionMedium', 'eventName'],
    ['eventCount', 'totalUsers'],
    { filter: { fieldName: 'eventName', inListFilter: { values: ['page_view', 'whatsapp_click', 'phone_click', 'email_click', 'generate_lead', 'form_start', 'form_submit'] } } },
    null));

  // 6. Device and city
  out.push('Device/City: ' + runToSheet_(cfg, '6_Device_City',
    ['pagePath', 'deviceCategory', 'city'],
    ['screenPageViews', 'activeUsers', 'keyEvents'],
    null, 'screenPageViews'));

  try { out.push.apply(out, refreshChannels()); } catch (e) { out.push('Channel tabs ERROR: ' + e.message); }
  try { out.push.apply(out, refreshLeadSource()); } catch (e) { out.push('Lead source tab ERROR: ' + e.message); }

  SpreadsheetApp.getActive().getSheetByName(CONFIG_SHEET).getRange('B5').setValue(new Date());
  Logger.log(out.join('\n'));
  try { SpreadsheetApp.getUi().alert('Done\n' + out.join('\n')); } catch (e) {}
}

function createDailyTrigger() {
  ScriptApp.getProjectTriggers().filter(t => t.getHandlerFunction() === 'refreshAll').forEach(t => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('refreshAll').timeBased().everyDays(1).atHour(7).create();
  SpreadsheetApp.getUi().alert('Daily refresh at about 7am is on.');
}

function refreshChannelsMenu() {
  const log = refreshChannels();
  SpreadsheetApp.getUi().alert('Done\n' + log.join('\n'));
}
