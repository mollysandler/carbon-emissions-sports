/**
 * Receives submissions from the CO₂ Emissions Tracker website and appends them
 * to tabs in this spreadsheet. Tabs are created (with headers) on first use,
 * and columns are matched by header name, so other tabs are never touched.
 *
 * SETUP (one time):
 * 1. Open the responses spreadsheet → Extensions → Apps Script.
 * 2. Replace the contents of Code.gs with this file and click Save.
 * 3. Project Settings (gear icon) → Script Properties → Add script property:
 *      Property: SITE_SECRET   Value: the same secret set on the website
 *      (Vercel env var SHEETS_WEBHOOK_SECRET).
 * 4. Deploy → New deployment → type "Web app":
 *      Execute as: Me    Who has access: Anyone
 *    Authorize when asked, then copy the Web app URL (ends in /exec) into the
 *    website's SHEETS_WEBHOOK_URL env var.
 * After editing this script later, use Deploy → Manage deployments → Edit →
 * Version: New version, so the same URL keeps working.
 */

var TABS = {
  trip: "Trips (website)",
  action: "Climate Actions (website)",
};

function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var body = JSON.parse(e.postData.contents);

    var secret = PropertiesService.getScriptProperties().getProperty("SITE_SECRET");
    if (!secret || body.secret !== secret) return json_({ ok: false, error: "unauthorized" });

    var tabName = TABS[body.type];
    if (!tabName || !body.row || typeof body.row !== "object") {
      return json_({ ok: false, error: "bad request" });
    }

    var row = body.row;
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sheet = ss.getSheetByName(tabName);
    if (!sheet) {
      sheet = ss.insertSheet(tabName);
      sheet.appendRow(["Submitted At"].concat(Object.keys(row)));
      sheet.setFrozenRows(1);
      sheet.getRange(1, 1, 1, sheet.getLastColumn()).setFontWeight("bold");
    }

    // Match columns by header; add a column for any new field
    var headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
    Object.keys(row).forEach(function (key) {
      if (headers.indexOf(key) === -1) {
        headers.push(key);
        sheet.getRange(1, headers.length).setValue(key).setFontWeight("bold");
      }
    });

    var values = headers.map(function (h) {
      if (h === "Submitted At") return new Date();
      return safe_(row[h]);
    });
    sheet.appendRow(values);

    return json_({ ok: true });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

// Stop text that starts with = + - @ from being run as a formula
function safe_(value) {
  if (value === undefined || value === null) return "";
  if (typeof value === "string" && /^[=+\-@]/.test(value)) return "'" + value;
  return value;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(
    ContentService.MimeType.JSON,
  );
}
