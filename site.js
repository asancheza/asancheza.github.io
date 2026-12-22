"use strict";

const themeToggle = document.querySelector("#theme-toggle");
const systemTheme = window.matchMedia("(prefers-color-scheme: light)");

function currentTheme() {
  return document.documentElement.dataset.theme ||
    (systemTheme.matches ? "light" : "dark");
}

function updateThemeButton() {
  const nextTheme = currentTheme() === "dark" ? "light" : "dark";
  const label = document.documentElement.lang === "es" ?
    `Cambiar al tema ${nextTheme === "light" ? "claro" : "oscuro"}` :
    `Switch to ${nextTheme} theme`;
  themeToggle.dataset.nextTheme = nextTheme;
  themeToggle.setAttribute("aria-label", label);
  themeToggle.setAttribute("title", label);
}

themeToggle.addEventListener("click", () => {
  document.documentElement.dataset.theme = currentTheme() === "dark" ? "light" : "dark";
  updateThemeButton();
});
systemTheme.addEventListener("change", updateThemeButton);
updateThemeButton();
themeToggle.hidden = false;
