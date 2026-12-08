document.addEventListener("DOMContentLoaded", function () {
  const year = document.getElementById("currentYear");

  if (year) {
    year.textContent = new Date().getFullYear();
  }

  const form = document.getElementById("uninstallationRequest");

  if (!form) return;

  // Keep this ID in sync with the status paragraph in ac-uninstallation.html.
  const status = document.getElementById("uninstallFormMessage");

  form.addEventListener("submit", function (event) {
    event.preventDefault();

    if (!form.reportValidity()) return;

    const data = new FormData(form);

    const name = (data.get("name") || "").toString().trim();
    const phone = (data.get("phone") || "").toString().trim();
    const reason = (data.get("reason") || "").toString().trim();
    const acType = (data.get("acType") || "").toString().trim();
    const details = (data.get("details") || "").toString().trim();

    const message = [
      "Hello Cool Help, I want to enquire about AC uninstallation in Jaipur.",
      `Name: ${name}`,
      `Mobile: ${phone}`,
      reason ? `Reason for removal: ${reason}` : "",
      acType ? `AC type: ${acType}` : "",
      details ? `Location and additional details: ${details}` : ""
    ]
      .filter(Boolean)
      .join("\n");

    const whatsappURL =
      "https://wa.me/919660448255?text=" +
      encodeURIComponent(message);

    const popup = window.open(
      whatsappURL,
      "_blank",
      "noopener,noreferrer"
    );

    if (!popup && status) {
      status.textContent =
        "Your browser blocked the WhatsApp window. Please contact us at +91 96604 48255.";
    } else if (status) {
      status.textContent =
        "Your enquiry is ready in WhatsApp. Please send the message to complete your enquiry.";
    }
  });
});
