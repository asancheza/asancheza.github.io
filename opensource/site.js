"use strict";

const themeToggle = document.querySelector("#theme-toggle");
const systemTheme = window.matchMedia("(prefers-color-scheme: light)");

function updateThemeButton() {
  const theme = document.documentElement.dataset.theme ||
    (systemTheme.matches ? "light" : "dark");
  const nextTheme = theme === "dark" ? "light" : "dark";
  themeToggle.dataset.nextTheme = nextTheme;
  const label = `Switch to ${nextTheme} theme`;
  themeToggle.setAttribute("aria-label", label);
  themeToggle.setAttribute("title", label);
}

themeToggle.addEventListener("click", () => {
  const currentTheme = document.documentElement.dataset.theme ||
    (systemTheme.matches ? "light" : "dark");
  document.documentElement.dataset.theme = currentTheme === "dark" ? "light" : "dark";
  updateThemeButton();
});
systemTheme.addEventListener("change", updateThemeButton);
updateThemeButton();
themeToggle.hidden = false;

const filters = document.querySelector("#filters");
const cards = [...document.querySelectorAll(".card")];
const projectCount = document.querySelector("#project-count");

function filterProjects(category) {
  let count = 0;
  for (const card of cards) {
    card.hidden = category !== "all" && card.dataset.category !== category;
    if (!card.hidden) count += 1;
  }
  for (const button of filters.querySelectorAll("button")) {
    button.setAttribute("aria-pressed", String(button.dataset.filter === category));
  }
  projectCount.textContent = `${count} of ${cards.length} projects`;
}

for (const button of filters.querySelectorAll("button")) {
  button.addEventListener("click", () => filterProjects(button.dataset.filter));
}
filterProjects("all");
filters.hidden = false;
projectCount.hidden = false;

const motionToggle = document.querySelector("#motion-toggle");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const previews = [...document.querySelectorAll("img[data-gif]")];
const visiblePreviews = new Set();
let paused = reducedMotion.matches;

for (const image of previews) {
  image.dataset.poster = image.getAttribute("src");
}

function updatePreviews() {
  for (const image of previews) {
    const source = !paused && visiblePreviews.has(image) ?
      image.dataset.gif : image.dataset.poster;
    if (image.getAttribute("src") !== source) image.setAttribute("src", source);
  }
  motionToggle.textContent = paused ? "Play demos" : "Pause demos";
  motionToggle.setAttribute("aria-pressed", String(paused));
}

const previewObserver = new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (entry.isIntersecting) visiblePreviews.add(entry.target);
    else visiblePreviews.delete(entry.target);
  }
  updatePreviews();
});
for (const image of previews) previewObserver.observe(image);
motionToggle.addEventListener("click", () => {
  paused = !paused;
  updatePreviews();
});
reducedMotion.addEventListener("change", () => {
  paused = reducedMotion.matches;
  updatePreviews();
});
updatePreviews();
motionToggle.hidden = false;
