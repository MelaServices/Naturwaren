"use strict";
const views = document.querySelector(".demo-view");
const panel = document.querySelector(".demo-comparison");
const current = panel.querySelector(".demo-current");
const proposed = panel.querySelector(".demo-new");
const buttons = [...views.querySelectorAll("button")];
views.hidden = false;
function selectView(mode) {
  panel.dataset.mode = mode;
  for (const button of buttons) button.setAttribute("aria-pressed", String(button.dataset.view === mode));
  current.hidden = mode === "new";
  proposed.hidden = mode === "current";
}
for (const button of buttons) button.addEventListener("click", () => selectView(button.dataset.view));
selectView(matchMedia("(max-width: 700px)").matches ? "new" : "both");
