"use strict";
(() => {
  let selected = null;
  try { selected = localStorage.getItem("stwod-vet-theme"); } catch (_) {}
  const theme = selected === "dark" || selected === "light"
    ? selected
    : matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  document.documentElement.dataset.theme = theme;
})();
