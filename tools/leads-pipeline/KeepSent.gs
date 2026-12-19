/***********************************************************************
 * KEEP SENT  (Mailer project — add as the LAST file)
 *
 * Replaces clearEmailResultForChangedRow_ (Apps Script uses the LAST definition).
 * Before: changing Sales Agent / Branch / CC / Sender on a row cleared its
 * Email Status — so "SENT" disappeared after the mail had already gone.
 * Now: a row that is SENT keeps SENT, its time and draft ID forever.
 * Rows that are not sent yet behave as before.
 ***********************************************************************/
function clearEmailResultForChangedRow_(sheet, row) {
  const columns = getCRMColumns_(sheet);
  if (columns.EMAIL_STATUS) {
    const status = String(sheet.getRange(row, columns.EMAIL_STATUS).getDisplayValue() || '').trim();
    if (/^SENT/i.test(status)) return;                       // already mailed → never clear
    sheet.getRange(row, columns.EMAIL_STATUS).clearContent().setBackground(null).setFontColor(null);
  }
  if (columns.EMAIL_ACTION_AT) sheet.getRange(row, columns.EMAIL_ACTION_AT).clearContent();
  if (columns.OUTLOOK_DRAFT_ID) sheet.getRange(row, columns.OUTLOOK_DRAFT_ID).clearContent();
  if (columns.EMAIL_ACTION) sheet.getRange(row, columns.EMAIL_ACTION).clearContent();
}

/***********************************************************************
 * KEEP SALES AGENT  (same file, Mailer project)
 *
 * Before: crmOnEdit → any edit touching Branch (H) — a sort, a filter sort,
 * pasting rows, dragging — called updateAgentDropdownForRow_(…, true) which
 * WIPED Sales Agent (J) and Agent Email (M) on every row of that range.
 * Now: J and M are never wiped here. The dropdown is still rebuilt and the
 * Agent Email is still filled. To change an agent, just pick a new one in J.
 ***********************************************************************/
function updateAgentDropdownForRow_(sheet, row, clearExisting) {
  const columns = getCRMColumns_(sheet);
  const agentCell = sheet.getRange(row, columns.SALES_AGENT);
  const branch = normalizeBranch_(getCellDisplayValue_(sheet, row, columns.BRANCH));
  let names = [];
  try {
    names = (typeof agentNamesAll_ === 'function') ? agentNamesAll_(branch)
      : getAllActiveEmployees_().map(function (e) { return e.name; });
  } catch (err) {}
  if (names.length) {
    agentCell.setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(names, true).setAllowInvalid(true).build());
  }
  const existing = agentCell.getDisplayValue().trim();
  if (existing && columns.AGENT_EMAIL) {
    const emp = findEmployeeByFlexibleName_(getAllActiveEmployees_(), existing);
    if (emp) sheet.getRange(row, columns.AGENT_EMAIL).setValue(emp.email);
  }
}
