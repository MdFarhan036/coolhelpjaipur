(() => {
  const cards = [...document.querySelectorAll(".blog-card")];
  const chips = [...document.querySelectorAll(".filter-chip")];
  const search = document.getElementById("blogSearch");
  const empty = document.getElementById("noResults");
  let category = "all";

  function filterArticles() {
    const term = (search?.value || "").trim().toLowerCase();
    let visible = 0;
    cards.forEach(card => {
      const categoryMatch = category === "all" || card.dataset.category === category;
      const searchText = `${card.dataset.search || ""} ${card.textContent || ""}`.toLowerCase();
      const searchMatch = !term || searchText.includes(term);
      const show = categoryMatch && searchMatch;
      card.hidden = !show;
      if (show) visible++;
    });
    if (empty) empty.hidden = visible !== 0;
  }

  chips.forEach(chip => chip.addEventListener("click", () => {
    category = chip.dataset.category || "all";
    chips.forEach(item => {
      const active = item === chip;
      item.classList.toggle("active", active);
      item.setAttribute("aria-pressed", String(active));
    });
    filterArticles();
  }));
  search?.addEventListener("input", filterArticles);
})();
