/* AC Repair enquiry form — opens WhatsApp with all submitted details */
(() => {
  const repairForm = document.getElementById("repairRequest");

  if (!repairForm) return;

  repairForm.addEventListener("submit", event => {
    event.preventDefault();

    // Validate required fields.
    if (!repairForm.reportValidity()) return;

    const formData = new FormData(repairForm);
    const getValue = name =>
      String(formData.get(name) || "").trim();

    const name = getValue("name");
    const phone = getValue("phone");
    const area = getValue("area");
    const acType = getValue("acType");
    const problem = getValue("problem");
    const details = getValue("details");

    if (!name || !phone || !problem) return;

    const message = [
      "Hello Cool Help, I would like to request AC repair / servicing.",
      "",
      `Name: ${name}`,
      `Phone: ${phone}`,
      area ? `Area: ${area}` : "",
      acType ? `AC type: ${acType}` : "",
      `AC problem / service: ${problem}`,
      details ? `Details: ${details}` : ""
    ]
      .filter(Boolean)
      .join("\n");

    const status = document.getElementById("repairFormMessage");

    if (status) {
      status.textContent =
        "Opening WhatsApp with your repair request…";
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