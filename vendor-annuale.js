"use strict";
(() => {
  const get = id => document.getElementById(id);
  if (typeof vendorAnnual === "undefined") {
    get("vendor-report-error").hidden = false;
    return;
  }
  const money = new Intl.NumberFormat("it-IT", {style:"currency",currency:"EUR"});
  const pct = new Intl.NumberFormat("it-IT", {style:"percent",maximumFractionDigits:1,signDisplay:"exceptZero"});
  const euros = n => n == null ? "—" : money.format(n / 100);
  const delta = (now, before) => now == null || !before ? "—" : pct.format((now - before) / before);
  const months = ["Gennaio","Febbraio","Marzo","Aprile","Maggio","Giugno","Luglio","Agosto","Settembre","Ottobre","Novembre","Dicembre"];

  function row(name, [now, before], note = "") {
    const r = document.createElement("tr");
    const th = document.createElement("th");
    th.scope = "row";
    th.textContent = name;
    if (note) {
      const small = document.createElement("small");
      small.textContent = note;
      th.append(small);
    }
    r.append(th);
    [euros(now), euros(before), delta(now, before)].forEach(value => { r.insertCell().textContent = value; });
    if (now != null && before && now !== before) r.lastElementChild.className = now > before ? "gain" : "loss";
    return r;
  }

  function render(prefix, data, labels, lastLabel, totalLabel) {
    const entries = data.months || data.quarters;
    get(prefix + "-rows").replaceChildren(...entries.map((values, i) =>
      row(labels[i], values, i === entries.length - 1 ? lastLabel : "")));
    if (data.ytd.some(value => value != null)) {
      const total = row(totalLabel, data.ytd);
      total.className = "focus";
      get(prefix + "-foot").replaceChildren(total);
    }
  }

  for (const [prefix, data] of [["out", vendorAnnual.sellOut], ["in", vendorAnnual.sellIn]]) {
    render(prefix, data, months, "1–16 dic", "Totale al 16 dic");
    const annual = data.ytd.every(value => value != null);
    const [now, before] = annual ? data.ytd : data.months[11];
    get(prefix + "-period").textContent += annual ? " · 1 gen–16 dic" : " · 1–16 dic";
    get(prefix + "-total").textContent = euros(now);
    get(prefix + "-prior").textContent = before == null ? "Stesso periodo 2025 non verificato"
      : euros(before) + " nel 2025 · " + delta(now, before);
    const notes = ["Il confronto di dicembre usa solo i giorni 1–16."];
    if (data.fullDecember2025 != null) notes.push("Dicembre 2025 intero: " + euros(data.fullDecember2025) + ".");
    if (data.full2025 != null) notes.push("Totale 2025 intero: " + euros(data.full2025) + ".");
    get(prefix + "-note").textContent = notes.join(" ");
    if (data.months.some(pair => pair.includes(null))) get("vendor-coverage").hidden = false;
  }

  const invoices = vendorAnnual.invoices;
  render("invoice", invoices, ["Q1 · gen–mar","Q2 · apr–giu","Q3 · lug–set","Q4 · ott–dic"],
    "Fino al 18 dic", "Totale al 18 dic");
  get("invoice-note").textContent = "Q4 confrontato dal 1° ottobre al 18 dicembre di entrambi gli anni. Q4 2025 intero: "
    + euros(invoices.fullQ42025) + " · Totale 2025 intero: " + euros(invoices.full2025)
    + ". Dal 1° al 18 dicembre 2026 non risultano documenti nella vista Inviata.";
  const invoiceLink = document.querySelector('.jump a[href="#fatture"]');
  const openInvoices = () => { get("fatture-dettaglio").open = true; };
  invoiceLink.addEventListener("click", openInvoices);
  if (location.hash === "#fatture") openInvoices();
})();
