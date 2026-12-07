const feedbackForm = document.getElementById("feedbackForm");
if (feedbackForm) {
  feedbackForm.addEventListener("submit", event => {
    event.preventDefault();
    const data = new FormData(feedbackForm);
    const name = String(data.get("name") || "").trim();
    const service = String(data.get("service") || "").trim();
    const rating = String(data.get("rating") || "").trim();
    const feedback = String(data.get("feedback") || "").trim();
    const permission = data.get("permission") ? "Yes" : "No";
    if (!name || !service || !rating || !feedback) return;

    const message = [
      "Hello Cool Help, I would like to share feedback.",
      `Name: ${name}`,
      `Service: ${service}`,
      `Rating: ${rating}`,
      `Feedback: ${feedback}`,
      `Permission to contact me about public sharing: ${permission}`
    ].join("\\n");

    const status = document.getElementById("feedbackStatus");
    if (status) status.textContent = "Opening WhatsApp with your feedback…";
    window.open(`https://wa.me/919660448255?text=${encodeURIComponent(message)}`, "_blank", "noopener,noreferrer");
  });
}
