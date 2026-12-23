/**
 * RC Trips: GA4 settings fixer (Admin API).
 * Needs: Services > "Google Analytics Admin API" (identifier AnalyticsAdmin) so the edit permission is asked.
 * Uses the same Config sheet (B1 = GA4 property ID).
 * Step 1 "Check GA4 settings" only reads. Step 2 "Apply GA4 fixes" changes, after a YES.
 */

const ADMIN = 'https://analyticsadmin.googleapis.com/';
const TARGET = {
  measurementId: 'G-3DBM3KV46V',
  keyEvent: 'generate_lead',
  retention: 'FOURTEEN_MONTHS',
  dims: [{ parameterName: 'form_name', displayName: 'Form Name', scope: 'EVENT' }, { parameterName: 'button_text', displayName: 'Button Text', scope: 'EVENT' }],
  channelGroupName: 'RC Trips Channels'
};

function adminScopeHint_() {
  // Never called. Referencing the service makes Apps Script ask for the GA4 edit permission.
  return AnalyticsAdmin;
}

function api_(method, path, body) {
  const opt = { method: method, muteHttpExceptions: true, contentType: 'application/json',
    headers: { Authorization: 'Bearer ' + ScriptApp.getOAuthToken() } };
  if (body) opt.payload = JSON.stringify(body);
  const res = UrlFetchApp.fetch(ADMIN + path, opt);
  const code = res.getResponseCode();
  const txt = res.getContentText();
  const json = txt ? JSON.parse(txt) : {};
  if (code >= 300) throw new Error(method + ' ' + path + ' -> ' + code + ': ' + (json.error ? json.error.message : txt));
  return json;
}

function propId_() {
  const v = String(SpreadsheetApp.getActive().getSheetByName(CONFIG_SHEET).getRange('B1').getValue()).trim();
  if (!v) throw new Error('GA4 Property ID missing in Config!B1');
  return 'properties/' + v;
}

function webStream_(prop) {
  const list = api_('get', 'v1beta/' + prop + '/dataStreams').dataStreams || [];
  const s = list.find(d => d.webStreamData && d.webStreamData.measurementId === TARGET.measurementId);
  if (!s) throw new Error('Web stream ' + TARGET.measurementId + ' not found in ' + prop + '. Check Config!B1.');
  return s;
}

function readState_() {
  const prop = propId_();
  const st = webStream_(prop);
  const em = api_('get', 'v1alpha/' + st.name + '/enhancedMeasurementSettings');
  const kes = (api_('get', 'v1beta/' + prop + '/keyEvents').keyEvents || []).map(k => k.eventName);
  const ret = api_('get', 'v1beta/' + prop + '/dataRetentionSettings');
  const dims = (api_('get', 'v1beta/' + prop + '/customDimensions').customDimensions || []);
  const cgs = (api_('get', 'v1alpha/' + prop + '/channelGroups').channelGroups || []);
  return { prop, st, em, kes, ret, dims, cgs };
}

function checkGa4Settings() {
  const s = readState_();
  const missingDims = TARGET.dims.filter(t => !s.dims.some(d => d.parameterName === t.parameterName)).map(t => t.parameterName);
  const hasDim = missingDims.length === 0;
  const hasCg = s.cgs.some(c => c.displayName === TARGET.channelGroupName);
  const rows = [
    ['Setting', 'Now', 'Target', 'OK?'],
    ['Property / stream', s.prop + ' / ' + s.st.displayName + ' (' + TARGET.measurementId + ')', '', ''],
    ['1. Form interactions (Read More counted as form_submit)', String(s.em.formInteractionsEnabled), 'false', s.em.formInteractionsEnabled ? 'NO' : 'yes'],
    ['2. Key events', s.kes.join(', ') || '(none)', 'includes ' + TARGET.keyEvent, s.kes.indexOf(TARGET.keyEvent) >= 0 ? 'yes' : 'NO'],
    ['3. Data retention', s.ret.eventDataRetention, TARGET.retention, s.ret.eventDataRetention === TARGET.retention ? 'yes' : 'NO'],
    ['4. Custom dimensions form_name, button_text', hasDim ? 'exist' : 'missing: ' + missingDims.join(', '), 'exist', hasDim ? 'yes' : 'NO'],
    ['5. Channel group "' + TARGET.channelGroupName + '"', hasCg ? 'exists' : 'missing', 'exists (Meta Ads + Google Ads for medium sponsored)', hasCg ? 'yes' : 'NO'],
    ['Other enhanced measurement', 'page views ' + s.em.streamEnabled + ', scrolls ' + s.em.scrollsEnabled + ', outbound ' + s.em.outboundClicksEnabled + ', search ' + s.em.siteSearchEnabled + ', downloads ' + s.em.fileDownloadsEnabled, 'keep on', ''],
    ['Checked at', new Date(), '', '']
  ];
  const ss = SpreadsheetApp.getActive();
  let sh = ss.getSheetByName('GA4_Settings_Check') || ss.insertSheet('GA4_Settings_Check');
  sh.clear();
  sh.getRange(1, 1, rows.length, 4).setValues(rows);
  sh.getRange(1, 1, 1, 4).setFontWeight('bold').setBackground('#f3f3f3');
  sh.autoResizeColumns(1, 4);
  ss.setActiveSheet(sh);
  return s;
}

function metaRule_() {
  return { displayName: 'Meta Ads', expression: { andGroup: { filterExpressions: [
    { orGroup: { filterExpressions: [{ filter: { fieldName: 'eachScopeMedium', stringFilter: { matchType: 'EXACT', value: 'sponsored' } } },
                                     { filter: { fieldName: 'eachScopeMedium', stringFilter: { matchType: 'EXACT', value: 'paid' } } }] } },
    { orGroup: { filterExpressions: [{ filter: { fieldName: 'eachScopeSource', stringFilter: { matchType: 'FULL_REGEXP', value: 'meta|facebook|fb|instagram|ig' } } }] } }
  ] } } };
}
function googleAdsRule_() {
  return { displayName: 'Google Ads', expression: { andGroup: { filterExpressions: [
    { orGroup: { filterExpressions: [{ filter: { fieldName: 'eachScopeMedium', stringFilter: { matchType: 'EXACT', value: 'sponsored' } } },
                                     { filter: { fieldName: 'eachScopeMedium', stringFilter: { matchType: 'EXACT', value: 'cpc' } } }] } },
    { orGroup: { filterExpressions: [{ filter: { fieldName: 'eachScopeSource', stringFilter: { matchType: 'EXACT', value: 'google' } } }] } }
  ] } } };
}

function applyGa4Fixes() {
  const ui = SpreadsheetApp.getUi();
  const s = checkGa4Settings();
  const ok = ui.alert('Apply GA4 fixes to ' + s.prop + '?\n\n1. Form interactions OFF\n2. generate_lead as key event\n3. Data retention 14 months\n4. Custom dimensions Form Name + Button Text\n5. Channel group RC Trips Channels\n\nOnly items marked NO in GA4_Settings_Check will change.', ui.ButtonSet.YES_NO);
  if (ok !== ui.Button.YES) { ui.alert('Nothing changed.'); return; }
  const log = [];
  const step = (name, fn) => { try { log.push(name + ': ' + fn()); } catch (e) { log.push(name + ': ERROR ' + e.message); } };

  step('1. Form interactions', () => {
    if (!s.em.formInteractionsEnabled) return 'already off';
    api_('patch', 'v1alpha/' + s.em.name + '?updateMask=formInteractionsEnabled', { formInteractionsEnabled: false });
    return 'turned off';
  });
  step('2. Key event', () => {
    if (s.kes.indexOf(TARGET.keyEvent) >= 0) return 'already key event';
    api_('post', 'v1beta/' + s.prop + '/keyEvents', { eventName: TARGET.keyEvent, countingMethod: 'ONCE_PER_EVENT' });
    return 'created';
  });
  step('3. Data retention', () => {
    if (s.ret.eventDataRetention === TARGET.retention) return 'already 14 months';
    api_('patch', 'v1beta/' + s.prop + '/dataRetentionSettings?updateMask=eventDataRetention', { eventDataRetention: TARGET.retention });
    return 'set to 14 months';
  });
  step('4. Custom dimension', () => {
    const todo = TARGET.dims.filter(t => !s.dims.some(d => d.parameterName === t.parameterName));
    if (!todo.length) return 'already exist';
    todo.forEach(t => api_('post', 'v1beta/' + s.prop + '/customDimensions', t));
    return 'created ' + todo.map(t => t.parameterName).join(', ');
  });
  step('5. Channel group', () => {
    if (s.cgs.some(c => c.displayName === TARGET.channelGroupName)) return 'already exists';
    const sys = s.cgs.find(c => c.systemDefined);
    if (!sys) throw new Error('Default channel group not found');
    const rules = [metaRule_(), googleAdsRule_()].concat(sys.groupingRule || []);
    api_('post', 'v1alpha/' + s.prop + '/channelGroups', { displayName: TARGET.channelGroupName, description: 'Default channels plus Meta Ads and Google Ads for utm_medium=sponsored', groupingRule: rules });
    return 'created (' + rules.length + ' channels)';
  });

  checkGa4Settings();
  ui.alert('Result\n\n' + log.join('\n') + '\n\nManual still: office IP internal traffic filter, Search Console link, Google Ads link.');
}
