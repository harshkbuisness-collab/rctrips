/**
 * Canton Fair 2027 landing page → Google Sheet
 * Paste this in: Google Sheet > Extensions > Apps Script, then Deploy as Web app.
 * Each lead is saved once. If the person finishes the form later, the same row is updated
 * (status changes from Partial to Complete).
 */

// Optional: email address to get an alert for every completed lead. Leave "" to switch off.
var NOTIFY_EMAIL = "";

var SHEET_NAME = "Leads";
// Google Sheet ID (works even if this script was created outside the sheet)
var SHEET_ID = "1oYu_QfjTb3F2nyCqIcgydj-xS_EospaP1j_dRV5x8a8";
var HEADERS = [
  "Timestamp", "Lead ID", "Status", "Lead Label", "Lead Score",
  "Name", "Phone", "City", "Company", "Business", "Wants to Source", "Travellers",
  "Package", "Been Before", "Visa/PAR Refused Before", "Passport", "Booking Timeline",
  "Email", "Best Time to Call", "Consent",
  "Sales Status", "Sales Notes",
  "UTM Source", "UTM Medium", "UTM Campaign", "UTM Content", "UTM Term", "fbclid", "gclid",
  "Page URL", "Referrer", "Seconds on Form", "User Agent", "Last Updated"
];
var KEYS = [
  null, "lead_id", "status", "lead_label", "lead_score",
  "name", "phone", "city", "company", "business", "source", "travellers",
  "package", "visited", "visa_history", "passport", "timeline",
  "email", "call_time", "consent",
  null, null,
  "utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "fbclid", "gclid",
  "page_url", "referrer", "seconds_on_form", "user_agent", null
];

function getSheet_() {
  var ss = SHEET_ID ? SpreadsheetApp.openById(SHEET_ID) : SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);
  if (sh.getLastRow() === 0) {
    sh.appendRow(HEADERS);
    sh.getRange(1, 1, 1, HEADERS.length).setFontWeight("bold").setBackground("#C8102E").setFontColor("#ffffff");
    sh.setFrozenRows(1);
  }
  return sh;
}

function clean_(v) {
  v = (v === undefined || v === null) ? "" : String(v);
  v = v.slice(0, 500);
  // Stop spreadsheet formula injection
  if (/^[=+\-@]/.test(v) && !/^\+\d+$/.test(v)) v = "'" + v;
  return v;
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var p = (e && e.parameter) ? e.parameter : {};
    if (p.website) return json_({ ok: true }); // bot trap
    if (!p.lead_id || !p.phone) return json_({ ok: false, error: "missing fields" });

    var sh = getSheet_();
    var now = new Date();
    var row = KEYS.map(function (k) { return k ? clean_(p[k]) : ""; });
    row[0] = now;
    row[KEYS.length - 1] = now;

    // Find existing row for this lead (Partial → Complete)
    var last = sh.getLastRow();
    var found = 0;
    if (last > 1) {
      var ids = sh.getRange(2, 2, last - 1, 1).getValues();
      for (var i = ids.length - 1; i >= 0; i--) {
        if (ids[i][0] === p.lead_id) { found = i + 2; break; }
      }
    }

    if (found) {
      var old = sh.getRange(found, 1, 1, HEADERS.length).getValues()[0];
      row[0] = old[0];          // keep first timestamp
      row[20] = old[20];        // keep Sales Status
      row[21] = old[21];        // keep Sales Notes
      // never overwrite a filled value with a blank one
      for (var c = 1; c < row.length; c++) { if (row[c] === "" && old[c] !== "") row[c] = old[c]; }
      sh.getRange(found, 1, 1, HEADERS.length).setValues([row]);
    } else {
      sh.appendRow(row);
      found = sh.getLastRow();
    }

    var color = { HOT: "#d9f2e3", WARM: "#fff4cc", COLD: "#f1f1f1", PARTIAL: "#fde7ea" }[p.lead_label] || null;
    if (color) sh.getRange(found, 1, 1, HEADERS.length).setBackground(color);

    if (NOTIFY_EMAIL && p.status === "Complete") {
      MailApp.sendEmail(NOTIFY_EMAIL,
        "New Canton Fair lead [" + (p.lead_label || "") + "]: " + (p.name || "") + ", " + (p.city || ""),
        "Name: " + p.name + "\nPhone: " + p.phone + "\nCity: " + p.city + "\nCompany: " + p.company +
        "\nBusiness: " + p.business + "\nTravellers: " + p.travellers + "\nPackage: " + p.package +
        "\nVisa/PAR refused before: " + p.visa_history + "\nPassport: " + p.passport +
        "\nTimeline: " + p.timeline + "\nBest time to call: " + p.call_time +
        "\nScore: " + p.lead_score + " (" + p.lead_label + ")\nSource: " + p.utm_source + " / " + p.utm_campaign);
    }
    return json_({ ok: true, row: found });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

function doGet() { return json_({ ok: true, msg: "Canton Fair lead endpoint is live" }); }

function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

/** Run once from the editor to create the Leads tab with headers. */
function setup() { getSheet_(); }
