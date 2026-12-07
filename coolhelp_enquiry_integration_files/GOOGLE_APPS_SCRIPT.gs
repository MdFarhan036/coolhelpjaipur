/**
 * Cool Help website enquiry receiver.
 * Create/open the Google Sheet -> Extensions -> Apps Script.
 * Paste this code, save, then Deploy -> New deployment -> Web app.
 * Execute as: Me
 * Who has access: Anyone
 */
const NOTIFICATION_EMAIL = "coolhelpjaipur@gmail.com";
const SHEET_TAB_NAME = "Enquiries";

function doPost(e) {
  try {
    const raw = e && e.postData && e.postData.contents ? e.postData.contents : "{}";
    const data = JSON.parse(raw);
    const fields = data.fields || {};
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    let sheet = ss.getSheetByName(SHEET_TAB_NAME);
    if (!sheet) sheet = ss.insertSheet(SHEET_TAB_NAME);

    const headers = [
      "Received At", "Name", "Phone", "Customer Email", "Service",
      "Page", "Page URL", "Form Details", "WhatsApp Message"
    ];
    if (sheet.getLastRow() === 0) {
      sheet.appendRow(headers);
      sheet.setFrozenRows(1);
    }

    const receivedAt = new Date();
    const safeJson = JSON.stringify(fields);
    const lock = LockService.getDocumentLock();
    lock.waitLock(10000);
    try {
      sheet.appendRow([
        receivedAt,
        data.name || "",
        data.phone || "",
        data.email || "",
        data.service || "",
        data.page || "",
        data.pageUrl || "",
        safeJson,
        data.whatsappMessage || ""
      ]);
    } finally {
      lock.releaseLock();
    }

    const subject = "New Cool Help Website Enquiry - " + (data.service || "AC Service");
    const body = [
      "A new enquiry has been submitted on the Cool Help website.",
      "",
      "Name: " + (data.name || "Not provided"),
      "Phone: " + (data.phone || "Not provided"),
      "Customer email: " + (data.email || "Not provided"),
      "Service: " + (data.service || "Not specified"),
      "Page: " + (data.page || ""),
      "Page URL: " + (data.pageUrl || ""),
      "",
      "Form details:",
      safeJson,
      "",
      "WhatsApp message:",
      data.whatsappMessage || ""
    ].join("\n");

    MailApp.sendEmail({
      to: NOTIFICATION_EMAIL,
      subject: subject,
      body: body,
      name: "Cool Help Website"
    });

    // Send a short acknowledgement only when the customer supplied an email address.
    if (data.email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
      MailApp.sendEmail({
        to: data.email,
        subject: "We received your enquiry - Cool Help",
        body: "Hello " + (data.name || "there") + ",\n\nThank you for contacting Cool Help. We have received your enquiry about " +
          (data.service || "AC service") + ". Our team will get in touch with you.\n\nCool Help\n+91 96604 48255",
        name: "Cool Help"
      });
    }

    return ContentService
      .createTextOutput(JSON.stringify({ ok: true }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (error) {
    console.error(error);
    return ContentService
      .createTextOutput(JSON.stringify({ ok: false, error: String(error) }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

function doGet() {
  return ContentService
    .createTextOutput("Cool Help enquiry endpoint is running.")
    .setMimeType(ContentService.MimeType.TEXT);
}
