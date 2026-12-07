const contactForm = document.getElementById("contactEnquiryForm");
if (contactForm) {
  contactForm.addEventListener("submit", event => {
    event.preventDefault();
    const data = new FormData(contactForm);
    const name = String(data.get("name") || "").trim();
    const phone = String(data.get("phone") || "").trim();
    const email = String(data.get("email") || "").trim();
    const service = String(data.get("service") || "").trim();
    const location = String(data.get("location") || "").trim();
    const messageText = String(data.get("message") || "").trim();
    if (!name || !phone || !service || !messageText) return;

    const message = [
      "Hello Cool Help, I have a service enquiry.",
      `Name: ${name}`,
      `Phone: ${phone}`,
      email ? `Email: ${email}` : "",
      `Service: ${service}`,
      location ? `Location: ${location}` : "",
      `Message: ${messageText}`
    ].filter(Boolean).join("\\n");

    const status = document.getElementById("contactFormMessage");
    if (status) status.textContent = "Opening WhatsApp with your enquiry…";
    window.open(`https://wa.me/919660448255?text=${encodeURIComponent(message)}`, "_blank", "noopener,noreferrer");
  });
}
