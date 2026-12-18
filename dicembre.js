"use strict";
// Console Amazon Ads, Italia, 16/12. Centesimi interi per evitare arrotondamenti sui totali.
const ads = [
  ["Difese adulti", [4678,30440,34,190], [2597,21758,24,95], [8402,63982,67,322]],
  ["Kids · gola e difese", [7529,35655,58,323], [7550,42502,67,300], [15010,65846,105,634]],
  ["Gola e tosse adulti", [5029,14380,17,194], [4629,21790,26,187], [8630,28234,33,334]],
  ["Piedi · difesa marchio", [15062,56627,67,266], [15004,51141,57,231], [30053,108267,123,520]],
  ["Piedi · parole esatte", [7554,23340,29,119], [7521,21162,26,114], [15071,41509,51,229]]
];
const periods = ["1–15 nov","1–15 dic","1–30 nov"];
const money = new Intl.NumberFormat("it-IT", {style:"currency",currency:"EUR"});
const decimal = new Intl.NumberFormat("it-IT", {minimumFractionDigits:2,maximumFractionDigits:2});
const format = (key,n) => ["sales","spend"].includes(key) ? money.format(n/100) :
  key === "roas" ? decimal.format(n) : String(n);
const campaigns = ads.map(([name,...periods])=>({
  name, metrics:periods.map(([spend,sales,orders,clicks])=>({spend,sales,orders,clicks,roas:sales/spend}))
}));
const table = document.querySelector("#ad-rows");
for (const {name,metrics} of campaigns) {
  for (const i of [2,0,1]) {
    const row=table.insertRow();
    row.insertCell().textContent=name;
    row.insertCell().textContent=periods[i];
    for (const key of ["spend","clicks","orders","sales","roas"]) {
      row.insertCell().textContent=format(key, metrics[i][key]);
    }
  }
}
const measure=document.getElementById("measure");
function render(){
  const key=measure.value;
  const rows=[...campaigns].sort((a,b)=>b.metrics[1][key]-a.metrics[1][key]);
  const max=Math.max(...rows.flatMap(row=>row.metrics.slice(0,2).map(m=>m[key])));
  const bars=document.getElementById("bars");
  bars.replaceChildren();
  for(const {name, metrics} of rows){
    const row=document.createElement("div");
    const label=document.createElement("strong");
    label.textContent=name;
    row.append(label);
    for(const i of [1,0]){
      const bar=document.createElement("div");
      const fill=document.createElement("span");
      fill.style.width=(metrics[i][key]/max*100)+"%";
      bar.append(fill);
      const value=document.createElement("span");
      value.textContent=format(key,metrics[i][key]);
      value.setAttribute("aria-label",(i?"Dicembre: ":"Novembre: ")+value.textContent);
      row.append(bar,value);
    }
    bars.append(row);
  }
}
measure.addEventListener("change",render);
render();

const channel = document.getElementById("annual-channel");
const activity = document.getElementById("annual-activity");
const annualRows = document.getElementById("annual-campaign-rows");
const annualTotal = document.getElementById("annual-campaign-total");
const annualCount = document.getElementById("annual-campaign-count");
const campaignType = {SP:"Sponsored Products", SB:"Sponsored Brands", SD:"Sponsored Display"};

function annualRow(label, spend, sales, orders, meta) {
  const row = document.createElement("tr");
  const heading = document.createElement("th");
  heading.scope = "row";
  heading.textContent = label;
  if (meta) {
    const detail = document.createElement("small");
    detail.textContent = meta;
    heading.append(detail);
  }
  row.append(heading);
  for (const value of [format("spend",spend), format("sales",sales), orders, spend > 0 ? format("roas",sales / spend) : "—"]) {
    row.insertCell().textContent = value;
  }
  return row;
}

function renderAnnualCampaigns() {
  if (typeof annualAdsCampaigns === "undefined") {
    annualCount.textContent = "Dettaglio campagne non disponibile al momento.";
    return;
  }
  const profile = annualAdsCampaigns[channel.value];
  const shown = activity.checked
    ? profile.filter(([, , , , spend, sales, orders, delivered]) => spend || sales || orders || delivered)
    : profile;
  annualRows.replaceChildren(...shown.map(([name, status, type, start, spend, sales, orders]) =>
    annualRow(name, spend, sales, orders, `${campaignType[type] || type} · ${status} · Dal ${start}`)));
  const totals = profile.reduce((a, row) => a.map((n, i) => n + row[i + 4]), [0, 0, 0]);
  annualTotal.replaceChildren(annualRow("Totale profilo", ...totals));
  annualCount.textContent = `${shown.length} di ${profile.length} campagne · 1 gen–18 dic 2026`;
}

channel.addEventListener("change", renderAnnualCampaigns);
activity.addEventListener("change", renderAnnualCampaigns);
renderAnnualCampaigns();
