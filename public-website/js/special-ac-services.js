
document.addEventListener("DOMContentLoaded", () => {

    // FAQ toggle icons
    document.querySelectorAll(".special-faq-list details").forEach(item => {
        const updateMarker = () => {
            const marker = item.querySelector("summary span");

            if (marker) {
                marker.textContent = item.open ? "×" : "＋";
            }
        };

        updateMarker();
        item.addEventListener("toggle", updateMarker);
    });


    // Special AC service enquiry form
    const specialForm = document.getElementById("specialServiceForm");

    if (specialForm) {
        specialForm.addEventListener("submit", event => {
            event.preventDefault();

            if (!specialForm.checkValidity()) {
                specialForm.reportValidity();
                return;
            }

            const data = new FormData(specialForm);

            const name = String(data.get("name") || "").trim();
            const phone = String(data.get("phone") || "").trim();
            const service = specialForm.dataset.service || "AC Service";
            const property = String(data.get("property") || "").trim();
            const requirement = String(data.get("requirement") || "").trim();
            const details = String(data.get("details") || "").trim();

            if (!name || !phone || !property || !requirement) {
                return;
            }

            const message = [
                "Hello Cool Help, I would like to enquire about a service.",
                `Service: ${service}`,
                `Name: ${name}`,
                `Phone: ${phone}`,
                `Property: ${property}`,
                `Requirement: ${requirement}`,
                details ? `Details: ${details}` : ""
            ].filter(Boolean).join("\n");

            const whatsappURL =
                `https://wa.me/919660448255?text=${encodeURIComponent(message)}`;

            const status = document.getElementById("specialFormMessage");

            if (status) {
                status.textContent = "Opening WhatsApp with your enquiry…";
            }

            window.open(
                whatsappURL,
                "_blank",
                "noopener,noreferrer"
            );
        });
    }


    // Automatic footer year
    const yearElement = document.getElementById("year");

    if (yearElement) {
        yearElement.textContent = new Date().getFullYear();
    }

});
