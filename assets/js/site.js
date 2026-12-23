// keeps the year in the footer current
document.querySelectorAll("[data-year]").forEach((el) => { el.textContent = new Date().getFullYear(); });
