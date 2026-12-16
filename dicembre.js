"use strict";
// Console Amazon Ads, Italia, 16/12. Centesimi interi per evitare arrotondamenti sui totali.
const ads = [
  ["Difese adulti", [4678,30440,34,190], [2597,21758,24,95]],
  ["Kids · gola e difese", [7529,35655,58,323], [7550,42502,67,300]],
  ["Gola e tosse adulti", [5029,14380,17,194], [4629,21790,26,187]],
  ["Piedi · difesa marchio", [15062,56627,67,266], [15004,51141,57,231]],
  ["Piedi · parole esatte", [7554,23340,29,119], [7521,21162,26,114]]
];
const money = new Intl.NumberFormat("it-IT", {style:"currency",currency:"EUR"});
const decimal = new Intl.NumberFormat("it-IT", {minimumFractionDigits:2,maximumFractionDigits:2});
const format = (key,n) => ["sales","spend"].includes(key) ? money.format(n/100) :
  key === "roas" ? decimal.format(n) : String(n);
const campaigns = ads.map(([name,...periods])=>({
  name, metrics:periods.map(([spend,sales,orders,clicks])=>({spend,sales,orders,clicks,roas:sales/spend}))
}));
const table = document.querySelector("#ad-rows");
for (const {name,metrics} of campaigns) {
  for (const i of [1,0]) {
    const row=table.insertRow();
    row.insertCell().textContent=name;
    row.insertCell().textContent=i?"1–15 dic":"1–15 nov";
    for (const key of ["spend","clicks","orders","sales","roas"]) {
      row.insertCell().textContent=format(key, metrics[i][key]);
    }
  }
}
const measure=document.getElementById("measure");
function render(){
  const key=measure.value;
  const rows=[...campaigns].sort((a,b)=>b.metrics[1][key]-a.metrics[1][key]);
  const max=Math.max(...rows.flatMap(row=>row.metrics.map(m=>m[key])));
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
