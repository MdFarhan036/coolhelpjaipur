const commercialForm = document.getElementById("commercialHvacForm");
if (commercialForm) {
  commercialForm.addEventListener("submit", event => {
    event.preventDefault();
    const data = new FormData(commercialForm);
    const name = String(data.get("name") || "").trim();
    const phone = String(data.get("phone") || "").trim();
    const business = String(data.get("business") || "").trim();
    const property = String(data.get("property") || "").trim();
    const service = String(data.get("service") || "").trim();
    const details = String(data.get("details") || "").trim();
    if (!name || !phone || !property || !service) return;

    const message = [
      "Hello Cool Help, I would like to discuss a commercial HVAC / AC service requirement.",
      `Contact person: ${name}`,
      `Phone: ${phone}`,
      business ? `Business / property: ${business}` : "",
      `Property type: ${property}`,
      `Service required: ${service}`,
      details ? `Location / project details: ${details}` : ""
    ].filter(Boolean).join("\\n");

    const status = document.getElementById("commercialFormMessage");
    if (status) status.textContent = "Opening WhatsApp with your commercial enquiry…";
    window.open(`https://wa.me/919660448255?text=${encodeURIComponent(message)}`, "_blank", "noopener,noreferrer");
  });
}
