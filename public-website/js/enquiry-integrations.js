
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


  function addFeedbackWidget() {
    const hasServiceForm = document.querySelector(
      "form#quickBooking, form#repairRequest, form#installationRequest, form#uninstallationRequest, form#acCleaningForm, form#gasFillingForm, form#amcEnquiryForm, form#specialServiceForm, form#vrfEnquiryForm"
    );
    if (!hasServiceForm || document.getElementById("coolhelp-feedback-launcher")) return;

    const style = document.createElement("style");
    style.textContent = ".ch-feedback-launcher{position:fixed;left:22px;bottom:24px;z-index:39;border:0;border-radius:999px;padding:13px 18px;background:#fff;color:#063c81;font-weight:800;box-shadow:0 8px 28px #063c8130;cursor:pointer}.ch-feedback-backdrop{position:fixed;inset:0;z-index:60;background:#061d36a8;display:none;align-items:center;justify-content:center;padding:18px}.ch-feedback-backdrop.is-open{display:flex}.ch-feedback-dialog{width:min(100%,480px);max-height:90vh;overflow:auto;background:#fff;border-radius:20px;padding:24px;color:#102b46;box-shadow:0 24px 80px #001d3c55}.ch-feedback-head{display:flex;justify-content:space-between;gap:12px}.ch-feedback-head h2{margin:0;color:#063c81;font-size:22px}.ch-feedback-head p,.ch-feedback-status{font-size:13px;color:#60758a}.ch-feedback-close{border:0;border-radius:50%;width:34px;height:34px;font-size:20px;cursor:pointer}.ch-feedback-form label{display:block;font-size:12px;font-weight:700;margin:12px 0}.ch-feedback-form input,.ch-feedback-form textarea{display:block;width:100%;margin-top:6px;padding:11px;border:1px solid #dceaf4;border-radius:10px;font:14px 'DM Sans',sans-serif}.ch-feedback-rating{display:flex;gap:6px;margin-top:8px}.ch-feedback-rating label{flex:1;margin:0}.ch-feedback-rating input{position:absolute;opacity:0}.ch-feedback-rating span{display:block;text-align:center;padding:8px 2px;border:1px solid #dceaf4;border-radius:9px;color:#a8b7c5;cursor:pointer}.ch-feedback-rating input:checked+span{background:#eef7fc;border-color:#3a81b6;color:#e6a300}.ch-feedback-submit{width:100%;border:0;border-radius:999px;padding:13px;background:#063c81;color:#fff;font-weight:800;cursor:pointer}.ch-feedback-submit:disabled{opacity:.6}.ch-feedback-status{min-height:18px}@media(max-width:520px){.ch-feedback-launcher{left:12px;bottom:16px;padding:11px 14px}.ch-feedback-dialog{padding:18px}}";
    document.head.appendChild(style);

    const launcher = document.createElement("button");
    launcher.type = "button";
    launcher.id = "coolhelp-feedback-launcher";
    launcher.className = "ch-feedback-launcher";
    launcher.textContent = "★ Share Feedback";

    const backdrop = document.createElement("div");
    backdrop.className = "ch-feedback-backdrop";
    backdrop.innerHTML = [
      '<section class="ch-feedback-dialog" role="dialog" aria-modal="true" aria-labelledby="ch-feedback-title">',
      '<div class="ch-feedback-head"><div><h2 id="ch-feedback-title">How was your service?</h2><p>Your feedback helps Cool Help improve.</p></div>',
      '<button type="button" class="ch-feedback-close" aria-label="Close">×</button></div>',
      '<form class="ch-feedback-form" id="coolhelpFeedbackForm">',
      '<label>Your name *<input name="name" required maxlength="100" autocomplete="name" placeholder="Enter your name"></label>',
      '<label>Mobile number (optional)<input name="phone" type="tel" maxlength="20" autocomplete="tel" placeholder="Your contact number"></label>',
      '<fieldset style="border:0;padding:0;margin:12px 0"><legend style="font-size:12px;font-weight:700">Your rating *</legend><div class="ch-feedback-rating">',
      '<label><input type="radio" name="rating" value="1" required><span>★</span></label>',
      '<label><input type="radio" name="rating" value="2"><span>★★</span></label>',
      '<label><input type="radio" name="rating" value="3"><span>★★★</span></label>',
      '<label><input type="radio" name="rating" value="4"><span>★★★★</span></label>',
      '<label><input type="radio" name="rating" value="5"><span>★★★★★</span></label>',
      '</div></fieldset>',
      '<label>Your feedback *<textarea name="feedback" rows="4" required maxlength="2000" placeholder="Tell us about your experience…"></textarea></label>',
      '<button class="ch-feedback-submit" type="submit">Submit Feedback</button>',
      '<p class="ch-feedback-status" id="chFeedbackStatus" aria-live="polite">Your feedback will be recorded for Cool Help’s team.</p>',
      '</form></section>'
    ].join("");
    document.body.append(launcher, backdrop);

    const close = () => { backdrop.classList.remove("is-open"); launcher.focus(); };
    launcher.addEventListener("click", () => {
      backdrop.classList.add("is-open");
      backdrop.querySelector('input[name="name"]').focus();
    });
    backdrop.querySelector(".ch-feedback-close").addEventListener("click", close);
    backdrop.addEventListener("click", event => { if (event.target === backdrop) close(); });
    document.addEventListener("keydown", event => {
      if (event.key === "Escape" && backdrop.classList.contains("is-open")) close();
    });

    backdrop.querySelector("#coolhelpFeedbackForm").addEventListener("submit", event => {
      event.preventDefault();
      const form = event.currentTarget;
      if (!form.reportValidity()) return;
      const values = Object.fromEntries(new FormData(form).entries());
      const page = getPageTitle();
      const serviceForm = document.querySelector("form[data-service]");
      const service = (serviceForm && serviceForm.dataset.service) || page;
      const payload = {
        type: "feedback",
        source: "Cool Help Website",
        name: String(values.name || "").trim(),
        phone: String(values.phone || "").trim(),
        rating: Number(values.rating),
        feedback: String(values.feedback || "").trim(),
        service: service,
        page: page,
        pageUrl: window.location.href,
        submittedAt: new Date().toISOString()
      };
      const status = document.getElementById("chFeedbackStatus");
      const submit = form.querySelector('button[type="submit"]');
      if (!endpoint) {
        status.textContent = "Feedback form is not configured. Please contact Cool Help.";
        return;
      }
      submit.disabled = true;
      submit.textContent = "Submitting…";
      status.textContent = "Sending your feedback to Cool Help…";
      fetch(endpoint, {
        method: "POST",
        mode: "no-cors",
        headers: {"Content-Type": "text/plain;charset=utf-8"},
        body: JSON.stringify(payload),
        keepalive: true
      }).then(() => {
        status.textContent = "Thank you. Your feedback submission was attempted, but this page cannot confirm that it was saved. Please contact Cool Help if you need confirmation.";
        form.reset();
        submit.textContent = "Submit Feedback";
        submit.disabled = false;
      }).catch(error => {
        console.error("Feedback submission error:", error);
        status.textContent = "We couldn’t send your feedback. Please try again or contact us on WhatsApp.";
        submit.textContent = "Try Again";
        submit.disabled = false;
      });
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", addFeedbackWidget);
  } else {
    addFeedbackWidget();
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
        ? "WhatsApp is opening. Please tap Send there to contact Cool Help. The website is also attempting to record your enquiry, but this page cannot confirm that it was saved."
        : "WhatsApp is opening. Please tap Send there to contact Cool Help. The website could not start the Google Sheets submission; please contact Cool Help directly if needed.";
    }
  }, true);

})();
