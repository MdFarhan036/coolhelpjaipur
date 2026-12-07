
document.addEventListener("DOMContentLoaded", function () {
  const year = document.getElementById("currentYear");

  if (year) {
    year.textContent = new Date().getFullYear();
  }

  const form = document.getElementById("uninstallationRequest");

  if (!form) return;

  const status = document.getElementById("uninstallationFormMessage");

  form.addEventListener("submit", function (event) {
    event.preventDefault();

    if (!form.reportValidity()) return;

    const data = new FormData(form);

    const name = (data.get("name") || "").toString().trim();
    const phone = (data.get("phone") || "").toString().trim();
    const area = (data.get("area") || "").toString().trim();
    const acType = (data.get("acType") || "").toString().trim();
    const requirement = (data.get("requirement") || "").toString().trim();
    const details = (data.get("details") || "").toString().trim();

    const message = [
      "Hello Cool Help, I want to enquire about AC uninstallation in Jaipur.",
      `Name: ${name}`,
      `Mobile: ${phone}`,
      `Area: ${area}`,
      `AC Type: ${acType}`,
      `Reason: ${requirement}`,
      details ? `Additional Details: ${details}` : ""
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
