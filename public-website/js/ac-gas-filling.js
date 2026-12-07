const gasForm = document.getElementById("gasFillingForm");
if (gasForm) {
  gasForm.addEventListener("submit", event => {
    event.preventDefault();
    const data = new FormData(gasForm);
    const name = String(data.get("name") || "").trim();
    const phone = String(data.get("phone") || "").trim();
    const acType = String(data.get("acType") || "").trim();
    const issue = String(data.get("issue") || "").trim();
    const details = String(data.get("details") || "").trim();
    if (!name || !phone || !acType || !issue) return;

    const message = [
      "Hello Cool Help, I would like to request an AC inspection / gas service enquiry.",
      `Name: ${name}`,
      `Phone: ${phone}`,
      `AC type: ${acType}`,
      `Issue: ${issue}`,
      details ? `Location / details: ${details}` : ""
    ].filter(Boolean).join("\\n");

    const status = document.getElementById("gasFormMessage");
    if (status) status.textContent = "Opening WhatsApp with your enquiry…";
    window.open(`https://wa.me/919660448255?text=${encodeURIComponent(message)}`, "_blank", "noopener,noreferrer");
  });
}
