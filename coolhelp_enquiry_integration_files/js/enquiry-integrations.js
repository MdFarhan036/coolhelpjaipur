(() => {
  "use strict";

  const config = window.COOLHELP_ENQUIRY_CONFIG || {};
  const endpoint = String(config.googleAppsScriptUrl || "").trim();
  const whatsappNumber = String(config.whatsappNumber || "919660448255").replace(/\D/g, "");

  const enquiryFormIds = new Set([
    "quickBooking", "contactEnquiryForm", "repairRequest",
    "installationRequest", "uninstallationRequest", "gasFillingForm",
    "acCleaningForm", "amcEnquiryForm", "specialServiceForm", "vrfEnquiryForm"
  ]);

  const titleFromPage = () => {
    const h1 = document.querySelector("main h1");
    return (h1 && h1.textContent.trim()) || document.title || "Website enquiry";
  };

  const getEntries = form => {
    const result = {};
    for (const [key, value] of new FormData(form).entries()) {
      const clean = String(value).trim();
      if (!clean) continue;
      if (Object.prototype.hasOwnProperty.call(result, key)) {
        result[key] = Array.isArray(result[key]) ? [...result[key], clean] : [result[key], clean];
      } else {
        result[key] = clean;
      }
    }
    return result;
  };

  const firstValue = (data, keys) => {
    for (const key of keys) {
      if (data[key] && !Array.isArray(data[key])) return String(data[key]);
    }
    return "";
  };

  const makeMessage = (data, service, page) => {
    const lines = [
      "Hello Cool Help, I have a service enquiry.",
      `Service: ${service}`,
      `Page: ${page}`,
      ...Object.entries(data).map(([key, value]) => {
        const label = key.replace(/([A-Z])/g, " $1").replace(/[_-]/g, " ").replace(/^./, c => c.toUpperCase());
        return `${label}: ${Array.isArray(value) ? value.join(", ") : value}`;
      }),
      "Please contact me regarding this enquiry."
    ];
    return lines.join("\n");
  };

  const sendToGoogle = payload => {
    if (!endpoint || endpoint.includes("PASTE_YOUR_GOOGLE_APPS_SCRIPT")) {
      console.warn("Cool Help: Add the deployed Google Apps Script URL in js/enquiry-config.js.");
      return false;
    }
    // Apps Script Web Apps support this simple text/plain POST without a CORS preflight.
    // no-cors means the browser cannot read the response; the script still receives the POST.
    fetch(endpoint, {
      method: "POST",
      mode: "no-cors",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(payload),
      keepalive: true
    }).catch(error => console.error("Cool Help enquiry submission failed:", error));
    return true;
  };

  document.addEventListener("submit", event => {
    const form = event.target;
    if (!(form instanceof HTMLFormElement) || !enquiryFormIds.has(form.id)) return;

    event.preventDefault();
    event.stopImmediatePropagation();

    if (!form.reportValidity()) return;

    const data = getEntries(form);
    const page = titleFromPage();
    const service = form.dataset.service ||
      firstValue(data, ["service", "requirement", "problem", "issue"]) ||
      form.id.replace(/([A-Z])/g, " $1").trim();

    const name = firstValue(data, ["name"]);
    const phone = firstValue(data, ["phone", "mobile"]);
    const email = firstValue(data, ["email"]);
    const message = makeMessage(data, service, page);

    const payload = {
      source: "Cool Help Website",
      page,
      pageUrl: window.location.href,
      service,
      name,
      phone,
      email,
      fields: data,
      whatsappMessage: message,
      submittedAt: new Date().toISOString()
    };

    const status = form.querySelector('[aria-live="polite"]') ||
      document.getElementById("formMessage") ||
      document.getElementById("contactFormMessage") ||
      document.getElementById("repairFormMessage") ||
      document.getElementById("installationFormMessage") ||
      document.getElementById("uninstallationFormMessage") ||
      document.getElementById("gasFormMessage") ||
      document.getElementById("cleanFormMessage") ||
      document.getElementById("amcFormMessage") ||
      document.getElementById("specialFormMessage") ||
      document.getElementById("vrfFormMessage");

    // Open WhatsApp directly within the user's submit gesture to avoid popup blocking.
    const waUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;
    const waWindow = window.open(waUrl, "_blank");
    if (waWindow) {
      waWindow.opener = null;
    } else {
      window.location.href = waUrl;
    }

    const sent = sendToGoogle(payload);
    if (status) {
      status.textContent = sent
        ? "WhatsApp is opening. Your enquiry is also being submitted to Cool Help by email and Google Sheet."
        : "WhatsApp is opening. Google Sheet and email integration still needs its Apps Script URL configured.";
    }
  }, true);
})();
