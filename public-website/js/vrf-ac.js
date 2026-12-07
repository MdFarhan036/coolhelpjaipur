document.addEventListener("DOMContentLoaded", () => {
    const form = document.getElementById("vrfEnquiryForm");
    const status = document.getElementById("vrfFormMessage");

    if (!form) return;

    const whatsappNumber = "919660448255";

    form.addEventListener("submit", (event) => {
        event.preventDefault();

        if (!form.checkValidity()) {
            form.reportValidity();
            return;
        }

        const formData = new FormData(form);

        const name = formData.get("name")?.trim() || "";
        const phone = formData.get("phone")?.trim() || "";
        const propertyType = formData.get("propertyType") || "";
        const service = formData.get("service") || "";
        const brandModel = formData.get("brandModel")?.trim() || "";
        const units = formData.get("units")?.trim() || "";
        const details = formData.get("details")?.trim() || "";

        const message = `
Hello Cool Help,

I want to enquire about VRF AC Services in Jaipur.

Name: ${name}
Phone: ${phone}
Property Type: ${propertyType}
Required Service: ${service}
AC Brand / Model: ${brandModel}
Number of Indoor Units: ${units}
Requirement Details: ${details}

Please contact me regarding this enquiry.
        `.trim();

        const whatsappURL =
            `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;

        const newWindow = window.open(whatsappURL, "_blank");

        if (newWindow) {
            if (status) {
                status.textContent =
                    "Your enquiry is ready on WhatsApp. Please send the message to complete your request.";
                status.style.color = "green";
            }

            form.reset();
        } else {
            if (status) {
                status.textContent =
                    "Unable to open WhatsApp. Please contact us at +91 96604 48255.";
                status.style.color = "red";
            }
        }
    });
});