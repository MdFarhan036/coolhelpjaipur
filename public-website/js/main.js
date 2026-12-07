const menuButton = document.querySelector(".menu-toggle");
const nav = document.querySelector(".main-nav");

if (menuButton && nav) {
  menuButton.addEventListener("click", () => {
    const isOpen = nav.classList.toggle("open");
    menuButton.setAttribute("aria-expanded", String(isOpen));
  });
  nav.querySelectorAll("a").forEach(link => link.addEventListener("click", () => {
    nav.classList.remove("open");
    menuButton.setAttribute("aria-expanded", "false");
  }));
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

    if (!name || !phone || !service) return;

    const message = `Hello Cool Help, I would like to request a callback.%0AName: ${encodeURIComponent(name)}%0APhone: ${encodeURIComponent(phone)}%0AService: ${encodeURIComponent(service)}`;
    const whatsappUrl = `https://wa.me/919660448255?text=${message}`;
    const status = document.getElementById("formMessage");
    if (status) status.textContent = "Opening WhatsApp with your service request…";
    window.open(whatsappUrl, "_blank", "noopener,noreferrer");
  });
}
