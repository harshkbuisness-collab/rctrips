/**
 * RC Trips: channel reports (Meta Ads vs Google Ads vs Organic ...).
 * Tabs: 7_Channel_Daily, 8_Channel_Monthly, 9_Campaigns, 10_Summary.
 * Channel is worked out from session source / medium with the same rules as the
 * GA4 channel group "RC Trips Channels". Page filter in Config is NOT applied here (whole site).
 */

const CH_METRICS = ['totalUsers', 'sessions', 'engagedSessions', 'keyEvents:generate_lead', 'keyEvents:whatsapp_click', 'keyEvents:phone_click'];
const CH_LABELS = ['Users', 'Sessions', 'Engaged sessions', 'Leads', 'WhatsApp clicks', 'Call clicks'];

function channelOf_(source, medium) {
  const s = String(source || '').toLowerCase(), m = String(medium || '').toLowerCase();
  const social = /(^|\.)(meta|facebook|fb|instagram|ig)(\.|$)|facebook\.com|instagram\.com/.test(s);
  if (social && /^(sponsored|paid|cpc|ppc|paid_social|paidsocial)$/.test(m)) return 'Meta Ads';
  if (s === 'google' && /^(cpc|sponsored|ppc)$/.test(m)) return 'Google Ads';
  if (/whatsapp/.test(s) || m === 'broadcast') return 'WhatsApp';
  if (/aiema/.test(s)) return 'AIEMA';
  if (m === 'email' || /mail/.test(s)) return 'Email';
  if (social) return 'Meta Organic / Referral';
  if (m === 'organic' && s === 'google') return 'Google Organic';
  if (m === 'organic') return 'Other Search Organic';
  if (/chatgpt|perplexity|gemini|copilot|claude/.test(s) || m === 'ai-assistant') return 'AI tools';
  if (s === '(direct)') return 'Direct';
  if (m === 'referral') return 'Referral';
  return 'Other';
}

function fetchRows_(property, start, end, dims, mets, orderDim) {
  const out = [];
  let offset = 0;
  while (true) {
    const req = { dateRanges: [{ startDate: start, endDate: end }], dimensions: dims.map(n => ({ name: n })),
      metrics: mets.map(n => ({ name: n })), limit: 100000, offset: offset };
    if (orderDim) req.orderBys = [{ dimension: { dimensionName: orderDim } }];
    const res = AnalyticsData.Properties.runReport(req, property);
    (res.rows || []).forEach(r => out.push({ d: r.dimensionValues.map(x => x.value), m: r.metricValues.map(x => Number(x.value)) }));
    offset += 100000;
    if (offset >= (res.rowCount || 0)) break;
  }
  return out;
}

/** Groups rows by key(row) and sums metrics. */
function groupSum_(rows, keyFn) {
  const map = {};
  rows.forEach(r => {
    const k = keyFn(r);
    if (!map[k]) map[k] = r.m.map(() => 0);
    r.m.forEach((v, i) => map[k][i] += v);
  });
  return map;
}

function rate_(a, b) { return b ? Math.round(a / b * 10000) / 100 : 0; }

function writeTab_(name, header, rows, pctCols) {
  const ss = SpreadsheetApp.getActive();
  const sh = ss.getSheetByName(name) || ss.insertSheet(name);
  sh.clear();
  sh.getRange(1, 1, 1, header.length).setValues([header]).setFontWeight('bold').setBackground('#f3f3f3');
  if (rows.length) sh.getRange(2, 1, rows.length, header.length).setValues(rows);
  sh.setFrozenRows(1);
  sh.autoResizeColumns(1, header.length);
  return rows.length;
}

function ymd_(s) { return s.length === 8 ? s.slice(0, 4) + '-' + s.slice(4, 6) + '-' + s.slice(6) : s.slice(0, 4) + '-' + s.slice(4); }

function refreshChannels() {
  const cfg = getConfig_();
  const head = CH_LABELS.concat(['Engagement %', 'Lead conv %']);
  const extra = v => v.concat([rate_(v[2], v[1]), rate_(v[3], v[1])]);
  const log = [];

  // 7. Daily by channel
  const daily = fetchRows_(cfg.property, cfg.start, cfg.end, ['date', 'sessionSource', 'sessionMedium'], CH_METRICS, 'date');
  const dMap = groupSum_(daily, r => r.d[0] + '|' + channelOf_(r.d[1], r.d[2]));
  const dRows = Object.keys(dMap).sort().reverse().map(k => { const p = k.split('|'); return [ymd_(p[0]), p[1]].concat(extra(dMap[k])); });
  log.push('Daily: ' + writeTab_('7_Channel_Daily', ['Date', 'Channel'].concat(head), dRows));

  // 8. Monthly by channel (last 13 months, independent of Config dates)
  const monthly = fetchRows_(cfg.property, '395daysAgo', 'today', ['yearMonth', 'sessionSource', 'sessionMedium'], CH_METRICS, 'yearMonth');
  const mMap = groupSum_(monthly, r => r.d[0] + '|' + channelOf_(r.d[1], r.d[2]));
  const mRows = Object.keys(mMap).sort().reverse().map(k => { const p = k.split('|'); return [ymd_(p[0]), p[1]].concat(extra(mMap[k])); });
  log.push('Monthly: ' + writeTab_('8_Channel_Monthly', ['Month', 'Channel'].concat(head), mRows));

  // 9. Campaigns (Config date range)
  const camp = fetchRows_(cfg.property, cfg.start, cfg.end, ['sessionSource', 'sessionMedium', 'sessionCampaignName'], CH_METRICS, null);
  const cRows = camp.map(r => [channelOf_(r.d[0], r.d[1]), r.d[0], r.d[1], r.d[2]].concat(extra(r.m)))
    .sort((a, b) => b[5] - a[5]);
  log.push('Campaigns: ' + writeTab_('9_Campaigns', ['Channel', 'Source', 'Medium', 'Campaign'].concat(head), cRows));

  // 10. Summary: this month vs last month, per channel
  const months = Object.keys(mMap).map(k => k.split('|')[0]).filter((v, i, a) => a.indexOf(v) === i).sort().reverse();
  const thisM = months[0], lastM = months[1];
  const chans = Object.keys(mMap).map(k => k.split('|')[1]).filter((v, i, a) => a.indexOf(v) === i);
  const zero = CH_METRICS.map(() => 0);
  const sRows = chans.map(c => {
    const a = mMap[thisM + '|' + c] || zero, b = (lastM && mMap[lastM + '|' + c]) || zero;
    return [c, a[1], a[3], rate_(a[3], a[1]), a[4] + a[5], b[1], b[3], rate_(b[3], b[1]), a[1] - b[1], a[3] - b[3]];
  }).sort((x, y) => y[1] - x[1]);
  const tot = sRows.reduce((t, r) => t.map((v, i) => i === 0 ? 'TOTAL' : v + (typeof r[i] === 'number' ? r[i] : 0)), ['TOTAL', 0, 0, 0, 0, 0, 0, 0, 0, 0]);
  tot[3] = rate_(tot[2], tot[1]); tot[7] = rate_(tot[6], tot[5]);
  sRows.push(tot);
  const tm = thisM ? ymd_(thisM) : '-', lm = lastM ? ymd_(lastM) : '-';
  log.push('Summary: ' + writeTab_('10_Summary',
    ['Channel', 'Sessions ' + tm, 'Leads ' + tm, 'Lead conv % ' + tm, 'WhatsApp + call ' + tm, 'Sessions ' + lm, 'Leads ' + lm, 'Lead conv % ' + lm, 'Sessions change', 'Leads change'],
    sRows));
  const sh = SpreadsheetApp.getActive().getSheetByName('10_Summary');
  sh.getRange(sRows.length + 1, 1, 1, 10).setFontWeight('bold');
  sh.getRange(sRows.length + 3, 1).setValue('Leads = generate_lead (successful website form). This month is month to date. Meta instant form leads are not on the website, so they are not here.');
  return log;
}
