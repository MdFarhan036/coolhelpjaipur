/* Cool Help shared interactions */
const menuButton = document.querySelector(".menu-toggle");
const nav = document.querySelector(".main-nav");

if (menuButton && nav) {
  const closeMenu = () => {
    nav.classList.remove("open");
    menuButton.setAttribute("aria-expanded", "false");
  };

  menuButton.addEventListener("click", () => {
    const isOpen = nav.classList.toggle("open");
    menuButton.setAttribute("aria-expanded", String(isOpen));
  });

  nav.querySelectorAll("a").forEach(link => link.addEventListener("click", closeMenu));
  document.addEventListener("keydown", event => {
    if (event.key === "Escape") {
      closeMenu();
      menuButton.focus();
    }
  });
  document.addEventListener("click", event => {
    if (!nav.contains(event.target) && !menuButton.contains(event.target)) closeMenu();
  });
  window.addEventListener("resize", () => {
    if (window.innerWidth > 700) closeMenu();
  });
}

const year = document.getElementById("year");
if (year) year.textContent = new Date().getFullYear();

const bookingForm = document.getElementById("quickBooking");
if (bookingForm) {
  bookingForm.addEventListener("submit", event => {
    event.preventDefault();
    const data = new FormData(bookingForm);
    const name = String(data.get("name") || "").trim();
    const phone = String(data.get("phone") || "").trim();
    const service = String(data.get("service") || "").trim();
    const status = document.getElementById("formMessage");

    if (!name || !phone || !service) {
      if (status) status.textContent = "Please complete your name, phone number and service."; 
      return;
    }
    if (!/^[+\\d()\\s-]{7,20}$/.test(phone)) {
      if (status) status.textContent = "Please enter a valid phone number.";
      return;
    }

    const message = [
      "Hello Cool Help, I would like to request a callback.",
      "Name: " + name,
      "Phone: " + phone,
      "Service: " + service
    ].join("\\n");
    const whatsappUrl = "https://wa.me/919660448255?text=" + encodeURIComponent(message);
    if (status) status.textContent = "WhatsApp is opening with your service request. Please press Send there to submit it.";
    window.open(whatsappUrl, "_blank", "noopener,noreferrer");
  });
}
