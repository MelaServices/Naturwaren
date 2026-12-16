"use strict";

const views = document.querySelector(".view-tabs");
const tabs = [...views.querySelectorAll("button")];

function showView(tab) {
  for (const option of tabs) {
    const active = option === tab;
    option.setAttribute("aria-selected", String(active));
    option.tabIndex = active ? 0 : -1;
    document.getElementById(option.getAttribute("aria-controls")).hidden = !active;
  }
}

for (const [index, tab] of tabs.entries()) {
  tab.addEventListener("click", () => showView(tab));
  tab.addEventListener("keydown", event => {
    const next = {
      ArrowLeft: (index + tabs.length - 1) % tabs.length,
      ArrowRight: (index + 1) % tabs.length,
      Home: 0,
      End: tabs.length - 1,
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    showView(tabs[next]);
    tabs[next].focus();
  });
}
showView(tabs[0]);
views.hidden = false;

const search = document.getElementById("catalog-search");
const result = document.getElementById("catalog-result");
const count = document.getElementById("catalog-count");
const empty = document.getElementById("catalog-empty");
const normalize = text => text.toLocaleLowerCase("it").normalize("NFD").replace(/\p{M}/gu, "");
const catalog = [...document.querySelectorAll("#catalog-rows tr[data-result]")]
  .map(row => ({ row, name: normalize(row.cells[0].textContent) }));

function filterCatalog() {
  const terms = normalize(search.value).trim().split(/\s+/).filter(Boolean);
  let visible = 0;
  for (const { row, name } of catalog) {
    row.hidden = !terms.every(term => name.includes(term)) || Boolean(result.value && row.dataset.result !== result.value);
    if (!row.hidden) visible++;
  }
  count.value = `${visible} di ${catalog.length}`;
  empty.hidden = visible !== 0;
}

search.addEventListener("input", filterCatalog);
result.addEventListener("change", filterCatalog);
filterCatalog();
document.querySelector(".catalog-controls").hidden = false;
