
(() => {
  "use strict";

  const config = window.COOLHELP_ENQUIRY_CONFIG || {};

  const endpoint = String(
    config.googleAppsScriptUrl || ""
  ).trim();

  const whatsappNumber = String(
    config.whatsappNumber || "919660448255"
  ).replace(/\D/g, "");

  const enquiryFormIds = new Set([
    "quickBooking",
    "contactEnquiryForm",
    "repairRequest",
    "installationRequest",
    "uninstallationRequest",
    "gasFillingForm",
    "acCleaningForm",
    "amcEnquiryForm",
    "specialServiceForm",
    "vrfEnquiryForm"
  ]);

  function getPageTitle() {
    const heading = document.querySelector("main h1");

    return heading
      ? heading.textContent.trim()
      : document.title;
  }

  function getFormData(form) {
    const result = {};

    for (const [key, value] of new FormData(form).entries()) {
      const clean = String(value).trim();

      if (!clean) continue;

      if (result[key]) {
        result[key] = Array.isArray(result[key])
          ? [...result[key], clean]
          : [result[key], clean];
      } else {
        result[key] = clean;
      }
    }

    return result;
  }

  function getValue(data, keys) {
    for (const key of keys) {
      if (data[key] && !Array.isArray(data[key])) {
        return String(data[key]);
      }
    }

    return "";
  }

  function createWhatsAppMessage(data, service, page) {
    const lines = [
      "Hello Cool Help, I have a service enquiry.",
      "",
      `Service: ${service}`,
      `Page: ${page}`,
      "",
      ...Object.entries(data).map(([key, value]) => {
        const label = key
          .replace(/([A-Z])/g, " $1")
          .replace(/[_-]/g, " ")
          .replace(/^./, char => char.toUpperCase());

        return `${label}: ${
          Array.isArray(value) ? value.join(", ") : value
        }`;
      }),
      "",
      "Please contact me regarding this enquiry."
    ];

    return lines.join("\n");
  }

  function sendToGoogle(payload) {
    if (
      !endpoint ||
      endpoint.includes("PASTE_YOUR_GOOGLE_APPS_SCRIPT")
    ) {
      console.warn(
        "Please configure your Google Apps Script URL."
      );

      return false;
    }

    fetch(endpoint, {
      method: "POST",
      mode: "no-cors",
      headers: {
        "Content-Type": "text/plain;charset=utf-8"
      },
      body: JSON.stringify(payload),
      keepalive: true
    }).catch(error => {
      console.error("Google Sheet submission error:", error);
    });

    return true;
  }

  document.addEventListener("submit", event => {
    const form = event.target;

    if (
      !(form instanceof HTMLFormElement) ||
      !enquiryFormIds.has(form.id)
    ) {
      return;
    }

    event.preventDefault();
    event.stopImmediatePropagation();

    if (!form.reportValidity()) return;

    const data = getFormData(form);
    const page = getPageTitle();

    const service =
      form.dataset.service ||
      getValue(data, [
        "service",
        "requirement",
        "problem",
        "issue"
      ]) ||
      form.id;

    const payload = {
      source: "Cool Help Website",
      page,
      pageUrl: window.location.href,
      service,
      name: getValue(data, ["name"]),
      phone: getValue(data, ["phone", "mobile"]),
      email: getValue(data, ["email"]),
      fields: data,
      submittedAt: new Date().toISOString()
    };

    const whatsappMessage = createWhatsAppMessage(
      data,
      service,
      page
    );

    payload.whatsappMessage = whatsappMessage;

    const whatsappURL =
      `https://wa.me/${whatsappNumber}?text=${
        encodeURIComponent(whatsappMessage)
      }`;

    // Open WhatsApp directly from the form submission.
    const whatsappWindow = window.open(
      whatsappURL,
      "_blank"
    );

    if (whatsappWindow) {
      whatsappWindow.opener = null;
    } else {
      window.location.href = whatsappURL;
    }

    // Submit the same enquiry to Google Sheets and email.
    const googleSent = sendToGoogle(payload);

    const status =
      form.querySelector('[aria-live="polite"]') ||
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

    if (status) {
      status.textContent = googleSent
        ? "WhatsApp is opening. Your enquiry is also being submitted to Google Sheets and email."
        : "WhatsApp is opening. Google Sheets and email integration needs configuration.";
    }
  }, true);

})();
