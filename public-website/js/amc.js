
document.addEventListener("DOMContentLoaded", function () {
  // Automatically update the copyright year
  const year = document.getElementById("year");

  if (year) {
    year.textContent = new Date().getFullYear();
  }

  // Get AMC enquiry form
  const form = document.getElementById("amcEnquiryForm");

  if (!form) return;

  const status = document.getElementById("amcFormMessage");

  form.addEventListener("submit", function (event) {
    event.preventDefault();

    // Validate required fields
    if (!form.reportValidity()) return;

    const data = new FormData(form);

    const name = (data.get("name") || "").toString().trim();
    const phone = (data.get("phone") || "").toString().trim();
    const propertyType = (data.get("propertyType") || "").toString().trim();
    const acType = (data.get("acType") || "").toString().trim();
    const units = (data.get("units") || "").toString().trim();
    const details = (data.get("details") || "").toString().trim();

    // Prepare WhatsApp message
    const message = [
      "Hello Cool Help!",
      "I want to enquire about an AC Annual Maintenance Contract (AMC) in Jaipur.",
      "",
      `Name: ${name}`,
      `Mobile: ${phone}`,
      `Property Type: ${propertyType}`,
      `AC Type: ${acType}`,
      `Number of AC Units: ${units}`,
      details ? `Location / Requirements: ${details}` : ""
    ]
      .filter(Boolean)
      .join("\n");

    // WhatsApp destination
    const whatsappURL =
      "https://wa.me/919660448255?text=" +
      encodeURIComponent(message);

    const popup = window.open(
      whatsappURL,
      "_blank",
      "noopener,noreferrer"
    );

    // Show form status
    if (status) {
      status.textContent = popup
        ? "Your AMC enquiry is ready in WhatsApp. Please send the message to complete your enquiry."
        : "Your browser blocked WhatsApp. Please contact Cool Help at +91 96604 48255.";
    }
  });
});
