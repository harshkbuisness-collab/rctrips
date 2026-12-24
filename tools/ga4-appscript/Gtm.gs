/**
 * RC Trips: GTM fix for Meta Lead (fires only after a successful form submit).
 * Container GTM-WHJHLLTN. Step "6. Check GTM" only reads. Step "7. Apply GTM Meta Lead fix"
 * creates the tag, makes a version and publishes it, after a YES, and only if the workspace
 * has no other unpublished changes (so nothing else goes live by mistake).
 * Needs appsscript.json scopes: tagmanager.edit.containers, tagmanager.edit.containerversions, tagmanager.publish
 */

const GTM = 'https://tagmanager.googleapis.com/tagmanager/v2/';
const GTM_PUBLIC_ID = 'GTM-WHJHLLTN';
const GTM_EVENT = 'form_submission_success';
const GTM_TAG_NAME = 'Meta - Lead on form success';
const CTA_TAG_NAME = 'GA4 - cta_click';
const CTA_TRIGGER_NAME = 'Click - CTA buttons';
const CTA_REGEX = 'enquire|callback|get quote|read more|itinerary|package details|book|join the|whatsapp';
const GA4_ID = 'G-3DBM3KV46V';
const GTM_TAG_HTML = "<script>if (typeof fbq === 'function') { fbq('track', 'Lead', { content_name: document.title }); }</script>";

function gtm_(method, path, body) {
  const opt = { method: method, muteHttpExceptions: true, contentType: 'application/json',
    headers: { Authorization: 'Bearer ' + ScriptApp.getOAuthToken() } };
  if (body) opt.payload = JSON.stringify(body);
  const res = UrlFetchApp.fetch(GTM + path, opt);
  const txt = res.getContentText();
  const json = txt ? JSON.parse(txt) : {};
  if (res.getResponseCode() >= 300) throw new Error(method + ' ' + path + ' -> ' + res.getResponseCode() + ': ' + (json.error ? json.error.message : txt));
  return json;
}

function gtmState_() {
  const accounts = gtm_('get', 'accounts').account || [];
  let container = null;
  accounts.some(a => {
    const cs = gtm_('get', a.path + '/containers').container || [];
    container = cs.find(c => c.publicId === GTM_PUBLIC_ID) || null;
    return !!container;
  });
  if (!container) throw new Error(GTM_PUBLIC_ID + ' not found for this Google account (no GTM access?)');
  const wss = gtm_('get', container.path + '/workspaces').workspace || [];
  const ws = wss.find(w => w.name === 'Default Workspace') || wss[0];
  const status = gtm_('get', ws.path + '/status');
  const changes = (status.workspaceChange || []).map(c => {
    const o = c.tag || c.trigger || c.variable || c.folder || c.client || c.transformation || {};
    return (c.changeStatus || '') + ' ' + (o.name || JSON.stringify(c).slice(0, 60));
  });
  const triggers = gtm_('get', ws.path + '/triggers').trigger || [];
  const trig = triggers.find(t => t.type === 'customEvent' && (t.customEventFilter || []).some(f =>
    (f.parameter || []).some(p => p.key === 'arg1' && p.value === GTM_EVENT)));
  const tags = gtm_('get', ws.path + '/tags').tag || [];
  const leadTags = tags.filter(t => t.name === GTM_TAG_NAME ||
    (t.parameter || []).some(p => p.key === 'html' && /fbq\(\s*['"]track['"]\s*,\s*['"]Lead['"]/.test(p.value || '')));
  const ctaTag = tags.find(t => t.name === CTA_TAG_NAME || (t.parameter || []).some(p => p.key === 'eventName' && p.value === 'cta_click'));
  const ctaTrig = triggers.find(t => t.name === CTA_TRIGGER_NAME);
  return { container, ws, changes, trig, triggers, tags, leadTags, ctaTag, ctaTrig, conflicts: (status.mergeConflict || []).length };
}

function checkGtm() {
  const s = gtmState_();
  const rows = [
    ['Item', 'Value'],
    ['Container', s.container.name + ' (' + s.container.publicId + ')'],
    ['Workspace', s.ws.name],
    ['Unpublished changes in workspace', s.changes.length ? s.changes.join(' | ') : 'none'],
    ['Merge conflicts', s.conflicts],
    ['Trigger for ' + GTM_EVENT, s.trig ? s.trig.name + ' (id ' + s.trig.triggerId + ')' : 'missing (will be created)'],
    ['Existing Meta Lead tags', s.leadTags.length ? s.leadTags.map(t => t.name + ' (id ' + t.tagId + ')').join(', ') : 'none (will be created)'],
    ['Button click tag (cta_click)', s.ctaTag ? 'exists: ' + s.ctaTag.name : 'missing (will be created)'],
    ['Total tags / triggers', s.tags.length + ' / ' + s.triggers.length],
    ['Checked at', new Date()]
  ];
  const ss = SpreadsheetApp.getActive();
  const sh = ss.getSheetByName('GTM_Check') || ss.insertSheet('GTM_Check');
  sh.clear();
  sh.getRange(1, 1, rows.length, 2).setValues(rows);
  sh.getRange(1, 1, 1, 2).setFontWeight('bold').setBackground('#f3f3f3');
  sh.autoResizeColumns(1, 2);
  ss.setActiveSheet(sh);
  return s;
}

function applyGtmLeadFix() {
  const ui = SpreadsheetApp.getUi();
  const s = checkGtm();
  if (s.changes.length || s.conflicts) {
    ui.alert('Stopped. The GTM workspace already has unpublished changes:\n\n' + s.changes.join('\n') +
      '\n\nPublishing now would also make those live. Nothing was changed. Send this to Claude.');
    return;
  }
  if (s.leadTags.length && s.ctaTag) {
    ui.alert('Both tags already exist (Meta Lead and cta_click). Nothing to do.');
    return;
  }
  const ok = ui.alert('Publish to ' + s.container.publicId + '?\n\n1. ' + (s.trig ? 'Use trigger "' + s.trig.name + '"' : 'Create trigger for ' + GTM_EVENT) +
    '\n2. ' + (s.leadTags.length ? 'Meta Lead tag already there, skip' : 'Create tag "' + GTM_TAG_NAME + '" (Meta Lead only after a successful form)') +
    '\n3. ' + (s.ctaTag ? 'cta_click tag already there, skip' : 'Create tag "' + CTA_TAG_NAME + '" (GA4 event for Enquire, Callback, Read More, WhatsApp... clicks)') +
    '\n4. Create a version and PUBLISH it live', ui.ButtonSet.YES_NO);
  if (ok !== ui.Button.YES) { ui.alert('Nothing changed.'); return; }

  let trig = s.trig;
  if (!trig) {
    trig = gtm_('post', s.ws.path + '/triggers', { name: 'CE - ' + GTM_EVENT, type: 'customEvent',
      customEventFilter: [{ type: 'equals', parameter: [{ type: 'template', key: 'arg0', value: '{{_event}}' }, { type: 'template', key: 'arg1', value: GTM_EVENT }] }] });
  }
  const done = [];
  if (!s.leadTags.length) {
    const tag = gtm_('post', s.ws.path + '/tags', { name: GTM_TAG_NAME, type: 'html', tagFiringOption: 'oncePerEvent',
      parameter: [{ type: 'template', key: 'html', value: GTM_TAG_HTML }, { type: 'boolean', key: 'supportDocumentWrite', value: 'false' }],
      firingTriggerId: [trig.triggerId] });
    done.push('Meta Lead tag id ' + tag.tagId + ' on ' + trig.name);
  }
  if (!s.ctaTag) {
    try { gtm_('post', s.ws.path + '/built_in_variables?type=clickText&type=clickUrl&type=clickElement&type=clickClasses&type=clickId'); }
    catch (e) { if (!/already|exist|409/i.test(e.message)) throw e; }
    let ct = s.ctaTrig;
    if (!ct) ct = gtm_('post', s.ws.path + '/triggers', { name: CTA_TRIGGER_NAME, type: 'click',
      filter: [{ type: 'matchRegex', parameter: [{ type: 'template', key: 'arg0', value: '{{Click Text}}' },
        { type: 'template', key: 'arg1', value: CTA_REGEX }, { type: 'boolean', key: 'ignore_case', value: 'true' }] }] });
    const map = (k, v) => ({ type: 'map', map: [{ type: 'template', key: 'parameter', value: k }, { type: 'template', key: 'parameterValue', value: v }] });
    const cta = gtm_('post', s.ws.path + '/tags', { name: CTA_TAG_NAME, type: 'gaawe', tagFiringOption: 'oncePerEvent',
      parameter: [{ type: 'template', key: 'eventName', value: 'cta_click' },
        { type: 'template', key: 'measurementIdOverride', value: GA4_ID },
        { type: 'list', key: 'eventSettingsTable', list: [map('button_text', '{{Click Text}}'), map('page_path', '{{Page Path}}'), map('click_url', '{{Click URL}}')] }],
      firingTriggerId: [ct.triggerId] });
    done.push('cta_click tag id ' + cta.tagId + ' on ' + ct.name);
  }
  const ver = gtm_('post', s.ws.path + ':create_version', { name: 'Meta Lead fix + cta_click', notes: 'Added by RC Trips script: ' + done.join('; ') });
  if (ver.compilerError || !ver.containerVersion) throw new Error('Version not created: ' + JSON.stringify(ver).slice(0, 300));
  const pub = gtm_('post', ver.containerVersion.path + ':publish');
  ui.alert('Done\n\n' + done.join('\n') + '\nPublished version ' +
    (pub.containerVersion ? pub.containerVersion.containerVersionId : '?') +
    '\n\nLast manual step: Events Manager > dataset 1560588521608372 > delete the 2 button Lead rules ("Get a Callback", "Submit").');
}
