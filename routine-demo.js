"use strict";
const beforeLink = document.querySelector("#open-before");
const beforeDialog = document.querySelector("#before-dialog");
if (typeof beforeDialog?.showModal === "function") {
  beforeLink.addEventListener("click", event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || beforeDialog.open) return;
    event.preventDefault();
    beforeDialog.showModal();
  });
  beforeDialog.addEventListener("close", () => beforeLink.focus());
}
