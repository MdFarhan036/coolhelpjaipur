/* Shared validation for Cool Help enquiry forms.
   Indian mobile numbers must be exactly 10 digits and begin with 6-9. */
(() => {
  const PHONE_PATTERN = "[6-9][0-9]{9}";
  const FORM_SELECTOR = "form";

  function setupEnquiryForms() {
    document.querySelectorAll(FORM_SELECTOR).forEach(form => {
      const phone = form.querySelector('input[name="phone"]');
      if (!phone) return;

      phone.type = "tel";
      phone.inputMode = "numeric";
      phone.autocomplete = "tel-national";
      phone.pattern = PHONE_PATTERN;
      phone.minLength = 10;
      phone.maxLength = 10;
      phone.required = true;
      phone.title = "Enter a valid 10-digit Indian mobile number starting with 6, 7, 8 or 9.";
      phone.placeholder = "10-digit mobile number";

      const name = form.querySelector('input[name="name"]');
      if (name) {
        name.required = true;
        name.autocomplete = "name";
      }

      phone.addEventListener("input", () => {
        const cleaned = phone.value.replace(/\\D/g, "").slice(0, 10);
        if (phone.value !== cleaned) phone.value = cleaned;
        phone.setCustomValidity("");
      });

      phone.addEventListener("invalid", () => {
        phone.setCustomValidity(
          "Please enter a valid 10-digit Indian mobile number starting with 6, 7, 8 or 9."
        );
      });
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", setupEnquiryForms);
  } else {
    setupEnquiryForms();
  }
})();
