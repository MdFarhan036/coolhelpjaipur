const SPREADSHEET_ID = "1AE3qQoyp_nq5XrXnfr1C6inA5McG1qoI7WPx3JOAlEM";
const NOTIFICATION_EMAIL = "coolhelpjaipur@gmail.com";
const SHEET_TAB_NAME = "Enquiries";

function doPost(e) {
  let data = {};
  try {
    const raw = e && e.postData && e.postData.contents ? e.postData.contents : "{}";
    data = JSON.parse(raw);
    const fields = data.fields || {};

    // Open the exact spreadsheet by ID; this works for standalone web apps too.
    const spreadsheet = SpreadsheetApp.openById(SPREADSHEET_ID);
    let sheet = spreadsheet.getSheetByName(SHEET_TAB_NAME);
    if (!sheet) sheet = spreadsheet.insertSheet(SHEET_TAB_NAME);

    const headers = [
      "Received At", "Name", "Phone", "Customer Email", "Service",
      "Page", "Page URL", "Form Details", "WhatsApp Message"
    ];
    if (sheet.getLastRow() === 0) {
      sheet.appendRow(headers);
      sheet.setFrozenRows(1);
    }

    const lock = LockService.getScriptLock();
    lock.waitLock(10000);
    try {
      sheet.appendRow([
        new Date(),
        data.name || "",
        data.phone || "",
        data.email || "",
        data.service || "",
        data.page || "",
        data.pageUrl || "",
        JSON.stringify(fields),
        data.whatsappMessage || ""
      ]);
    } finally {
      lock.releaseLock();
    }

    // Notify the business. Sheet append is completed before email is attempted.
    const subject = "New Cool Help Website Enquiry - " + (data.service || "AC Service");
    const body = [
      "A new enquiry has been received.",
      "",
      "Name: " + (data.name || ""),
      "Phone: " + (data.phone || ""),
      "Customer Email: " + (data.email || ""),
      "Service: " + (data.service || ""),
      "Page: " + (data.page || ""),
      "Page URL: " + (data.pageUrl || ""),
      "",
      "Complete Form Details:",
      JSON.stringify(fields, null, 2),
      "",
      "WhatsApp Message:",
      data.whatsappMessage || ""
    ].join("\n");
    MailApp.sendEmail({to: NOTIFICATION_EMAIL, subject, body, name: "Cool Help Website"});

    if (data.email && /^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(data.email)) {
      MailApp.sendEmail({
        to: data.email,
        subject: "We received your enquiry - Cool Help",
        body: "Hello " + (data.name || "there") +
          ",\\n\\nThank you for contacting Cool Help. We have received your enquiry about " +
          (data.service || "AC service") +
          ". Our team will get in touch with you.\\n\\nCool Help\\n+91 96604 48255",
        name: "Cool Help"
      });
    }

    return ContentService.createTextOutput(JSON.stringify({success: true}))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (error) {
    console.error("Cool Help lead capture failed: " + error);
    return ContentService.createTextOutput(JSON.stringify({
      success: false,
      error: String(error)
    })).setMimeType(ContentService.MimeType.JSON);
  }
}

function doGet() {
  return ContentService.createTextOutput("Cool Help enquiry endpoint is running.")
    .setMimeType(ContentService.MimeType.TEXT);
}
