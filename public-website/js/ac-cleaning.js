const acCleaningForm = document.getElementById("acCleaningForm");
if (acCleaningForm) {
  acCleaningForm.addEventListener("submit", event => {
    event.preventDefault();
    const data = new FormData(acCleaningForm);
    const name = String(data.get("name") || "").trim();
    const phone = String(data.get("phone") || "").trim();
    const acType = String(data.get("acType") || "").trim();
    const units = String(data.get("units") || "").trim();
    const details = String(data.get("details") || "").trim();
    if (!name || !phone || !acType) return;

    const message = [
      "Hello Cool Help, I would like to enquire about AC cleaning.",
      `Name: ${name}`,
      `Phone: ${phone}`,
      `AC type: ${acType}`,
      units ? `Number of units: ${units}` : "",
      details ? `Location / requirements: ${details}` : ""
    ].filter(Boolean).join("\\n");

    const status = document.getElementById("cleanFormMessage");
    if (status) status.textContent = "Opening WhatsApp with your cleaning enquiry…";
    window.open(`https://wa.me/919660448255?text=${encodeURIComponent(message)}`, "_blank", "noopener,noreferrer");
  });
}
