/* AC Installation enquiry form — opens WhatsApp with submitted details */
(() => {
  const installationForm = document.getElementById("installationRequest");

  if (!installationForm) return;

  installationForm.addEventListener("submit", event => {
    event.preventDefault();

    // Validate required fields.
    if (!installationForm.reportValidity()) return;

    const formData = new FormData(installationForm);

    const getValue = name =>
      String(formData.get(name) || "").trim();

    const name = getValue("name");
    const phone = getValue("phone");
    const area = getValue("area");
    const acType = getValue("acType");
    const requirement = getValue("requirement");
    const details = getValue("details");

    if (!name || !phone || !area || !acType || !requirement) {
      return;
    }

    const message = [
      "Hello Cool Help, I would like to enquire about AC installation.",
      "",
      `Name: ${name}`,
      `Phone: ${phone}`,
      `Installation location: ${area}`,
      `AC type: ${acType}`,
      `Installation requirement: ${requirement}`,
      details
        ? `AC brand / model / site details: ${details}`
        : ""
    ]
      .filter(Boolean)
      .join("\n");

    const status = document.getElementById(
      "installationFormMessage"
    );

    if (status) {
      status.textContent =
        "Opening WhatsApp with your installation enquiry…";
    }

    const url =
      `https://wa.me/919660448255?text=${encodeURIComponent(message)}`;

    const whatsappWindow = window.open(
      url,
      "_blank",
      "noopener,noreferrer"
    );

    // Fallback if the browser blocks a new tab.
    if (!whatsappWindow) {
      window.location.href = url;
    }
  });
})();