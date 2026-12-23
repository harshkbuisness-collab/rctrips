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
  return { container, ws, changes, trig, triggers, tags, leadTags, conflicts: (status.mergeConflict || []).length };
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
  if (s.leadTags.length) {
    ui.alert('A Meta Lead tag already exists: ' + s.leadTags.map(t => t.name).join(', ') + '\nNothing was changed. Send this to Claude.');
    return;
  }
  const ok = ui.alert('Publish to ' + s.container.publicId + '?\n\n1. ' + (s.trig ? 'Use trigger "' + s.trig.name + '"' : 'Create trigger for ' + GTM_EVENT) +
    '\n2. Create tag "' + GTM_TAG_NAME + '" (Meta Lead only after a successful form)\n3. Create a version and PUBLISH it live', ui.ButtonSet.YES_NO);
  if (ok !== ui.Button.YES) { ui.alert('Nothing changed.'); return; }

  let trig = s.trig;
  if (!trig) {
    trig = gtm_('post', s.ws.path + '/triggers', { name: 'CE - ' + GTM_EVENT, type: 'customEvent',
      customEventFilter: [{ type: 'equals', parameter: [{ type: 'template', key: 'arg0', value: '{{_event}}' }, { type: 'template', key: 'arg1', value: GTM_EVENT }] }] });
  }
  const tag = gtm_('post', s.ws.path + '/tags', { name: GTM_TAG_NAME, type: 'html', tagFiringOption: 'oncePerEvent',
    parameter: [{ type: 'template', key: 'html', value: GTM_TAG_HTML }, { type: 'boolean', key: 'supportDocumentWrite', value: 'false' }],
    firingTriggerId: [trig.triggerId] });
  const ver = gtm_('post', s.ws.path + ':create_version', { name: 'Meta Lead on form success', notes: 'Added by RC Trips script: Meta Lead fires only on ' + GTM_EVENT });
  if (ver.compilerError || !ver.containerVersion) throw new Error('Version not created: ' + JSON.stringify(ver).slice(0, 300));
  const pub = gtm_('post', ver.containerVersion.path + ':publish');
  ui.alert('Done\n\nTag id ' + tag.tagId + ' on trigger ' + trig.name + '\nPublished version ' +
    (pub.containerVersion ? pub.containerVersion.containerVersionId : '?') +
    '\n\nLast manual step: Events Manager > dataset 1560588521608372 > delete the 2 button Lead rules ("Get a Callback", "Submit").');
}
