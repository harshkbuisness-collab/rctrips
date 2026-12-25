/**
 * RC Trips: one row per website lead (GA4 generate_lead) with time, page, source and campaign.
 * Tab 11_Lead_Source. Match the time with the CRM lead time to know if a lead came from
 * Meta Ads, Google Ads, organic, WhatsApp... Uses the Config date range (whole site, page filter ignored).
 * Times are in the GA4 property time zone.
 */
function refreshLeadSource() {
  const cfg = getConfig_();
  const dims = ['dateHourMinute', 'pagePath', 'sessionSource', 'sessionMedium', 'sessionCampaignName', 'customEvent:form_name', 'deviceCategory', 'city'];
  const req = {
    dateRanges: [{ startDate: cfg.start, endDate: cfg.end }],
    dimensions: dims.map(n => ({ name: n })),
    metrics: [{ name: 'eventCount' }],
    dimensionFilter: { filter: { fieldName: 'eventName', stringFilter: { matchType: 'EXACT', value: 'generate_lead' } } },
    orderBys: [{ dimension: { dimensionName: 'dateHourMinute' }, desc: true }],
    limit: 100000
  };
  const res = AnalyticsData.Properties.runReport(req, cfg.property);
  const rows = (res.rows || []).map(r => {
    const d = r.dimensionValues.map(x => x.value);
    const t = d[0]; // YYYYMMDDHHmm
    const when = t.slice(0, 4) + '-' + t.slice(4, 6) + '-' + t.slice(6, 8) + ' ' + t.slice(8, 10) + ':' + t.slice(10, 12);
    return [when, channelOf_(d[2], d[3]), d[2], d[3], d[4], d[1], d[5], d[6], d[7], Number(r.metricValues[0].value)];
  });
  const n = writeTab_('11_Lead_Source', ['Lead time', 'Channel', 'Source', 'Medium', 'Campaign', 'Page', 'Form', 'Device', 'City', 'Leads'], rows);
  const sh = SpreadsheetApp.getActive().getSheetByName('11_Lead_Source');
  sh.getRange(n + 3, 1).setValue('One row = website leads in that minute (GA4 generate_lead). Match "Lead time" with the CRM lead time. GA4 may miss a few leads (ad blockers, no consent), so CRM is the final count.');
  return ['Lead source rows: ' + n];
}

function refreshLeadSourceMenu() {
  const log = refreshLeadSource();
  SpreadsheetApp.getUi().alert('Done\n' + log.join('\n'));
}
