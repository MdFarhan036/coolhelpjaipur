const SPREADSHEET_ID = "1AE3qQoyp_nq5XrXnfr1C6inA5McG1qoI7WPx3JOAlEM";
const NOTIFICATION_EMAIL = "coolhelpjaipur@gmail.com";
const ENQUIRY_SHEET = "Enquiries";
const FEEDBACK_SHEET = "Feedback";

function doPost(e) {
  try {
    const raw = e && e.postData && e.postData.contents ? e.postData.contents : "{}";
    const data = JSON.parse(raw);

    if (data.type === "feedback") {
      return saveFeedback(data);
    }

    return saveEnquiry(data);
  } catch (error) {
    console.error("Cool Help submission failed: " + error);
    return ContentService.createTextOutput(JSON.stringify({
      success: false,
      error: String(error)
    })).setMimeType(ContentService.MimeType.JSON);
  }
}

function saveEnquiry(data) {
  const fields = data.fields || {};
  const spreadsheet = SpreadsheetApp.openById(SPREADSHEET_ID);
  let sheet = spreadsheet.getSheetByName(ENQUIRY_SHEET);
  if (!sheet) sheet = spreadsheet.insertSheet(ENQUIRY_SHEET);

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
      new Date(), data.name || "", data.phone || "", data.email || "",
      data.service || "", data.page || "", data.pageUrl || "",
      JSON.stringify(fields), data.whatsappMessage || ""
    ]);
  } finally {
    lock.releaseLock();
  }

  const subject = "New Cool Help Website Enquiry - " + (data.service || "AC Service");
  const body = [
    "A new enquiry has been received.", "",
    "Name: " + (data.name || ""),
    "Phone: " + (data.phone || ""),
    "Customer Email: " + (data.email || ""),
    "Service: " + (data.service || ""),
    "Page: " + (data.page || ""),
    "Page URL: " + (data.pageUrl || ""),
    "", "Complete Form Details:", JSON.stringify(fields, null, 2),
    "", "WhatsApp Message:", data.whatsappMessage || ""
  ].join("\n");
  MailApp.sendEmail({to: NOTIFICATION_EMAIL, subject: subject, body: body, name: "Cool Help Website"});

  if (data.email && /^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(data.email)) {
    MailApp.sendEmail({
      to: data.email,
      subject: "We received your enquiry - Cool Help",
      body: "Hello " + (data.name || "there") +
        ",\n\nThank you for contacting Cool Help. We have received your enquiry about " +
        (data.service || "AC service") +
        ". Our team will get in touch with you.\n\nCool Help\n+91 96604 48255",
      name: "Cool Help"
    });
  }

  return ContentService.createTextOutput(JSON.stringify({success: true, type: "enquiry"}))
    .setMimeType(ContentService.MimeType.JSON);
}

function saveFeedback(data) {
  const spreadsheet = SpreadsheetApp.openById(SPREADSHEET_ID);
  let sheet = spreadsheet.getSheetByName(FEEDBACK_SHEET);
  if (!sheet) sheet = spreadsheet.insertSheet(FEEDBACK_SHEET);

  const headers = [
    "Received At", "Name", "Phone", "Rating", "Feedback",
    "Service", "Page", "Page URL", "Submitted At"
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
      data.rating || "",
      data.feedback || "",
      data.service || "",
      data.page || "",
      data.pageUrl || "",
      data.submittedAt || ""
    ]);
  } finally {
    lock.releaseLock();
  }

  const subject = "New Cool Help Customer Feedback - " + (data.service || "Website");
  const body = [
    "New customer feedback has been received.",
    "",
    "Name: " + (data.name || ""),
    "Phone: " + (data.phone || ""),
    "Rating: " + (data.rating || "") + " / 5",
    "Service: " + (data.service || ""),
    "Page: " + (data.page || ""),
    "Page URL: " + (data.pageUrl || ""),
    "",
    "Feedback:",
    data.feedback || ""
  ].join("\n");
  MailApp.sendEmail({to: NOTIFICATION_EMAIL, subject: subject, body: body, name: "Cool Help Website"});

  return ContentService.createTextOutput(JSON.stringify({success: true, type: "feedback"}))
    .setMimeType(ContentService.MimeType.JSON);
}

function doGet() {
  return ContentService.createTextOutput("Cool Help enquiry and feedback endpoint is running.")
    .setMimeType(ContentService.MimeType.TEXT);
}
