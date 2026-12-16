"use strict";
const eur = v => v == null ? 'n.d.' : new Intl.NumberFormat('it-IT',{style:'currency',currency:'EUR',useGrouping:'always'}).format(v);
const pct = v => v == null ? 'n.d.' : new Intl.NumberFormat('it-IT',{maximumFractionDigits:1,signDisplay:'exceptZero'}).format(v)+'%';
const monthNames = ['Gennaio','Febbraio','Marzo','Aprile','Maggio','Giugno','Luglio','Agosto','Settembre','Ottobre','Novembre','Dicembre'];
const sum = (a,n=12) => a.slice(0,n).reduce((s,v)=>s+(v??0),0);
const deltaPct = (a,b) => b ? (a/b-1)*100 : null;
const esc = s => String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function kpi(label,value,note=''){return `<dl><dt>${esc(label)}</dt><dd>${value}</dd><small>${esc(note)}</small></dl>`;}
function finding(title,text){return `<article><h3>${esc(title)}</h3><p>${esc(text)}</p></article>`;}
function chart(id,series,partial=10){
  return new Chart(document.getElementById(id),{type:'line',data:{labels:monthNames.map(x=>x.slice(0,3)),datasets:series.map((s,i)=>({label:s.label,data:s.values,borderColor:i?'#a17016':'#16764f',backgroundColor:i?'#a17016':'#16764f',borderDash:i?[5,5]:[],pointRadius:4,pointHoverRadius:7,borderWidth:2,tension:.16,spanGaps:false}))},options:{responsive:true,maintainAspectRatio:false,interaction:{mode:'index',intersect:false},plugins:{legend:{display:true},tooltip:{callbacks:{label:c=>`${c.dataset.label}: ${eur(c.parsed.y)}`,afterTitle:items=>items[0]?.dataIndex===partial?'2026 parziale; confronto non omogeneo':''}}},scales:{y:{beginAtZero:true,ticks:{callback:v=>v>=1000?`${v/1000}k €`:`${v} €`},grid:{color:'#dce3dc'}},x:{grid:{display:false}}}}});
}
async function run(){
 const response=await fetch('vendite-data.json?v=20261216'); if(!response.ok)throw Error('Dati non disponibili'); const d=await response.json();
 document.getElementById('load-state').hidden=true; document.getElementById('report-content').hidden=false;
 const combined=y=>d.vendor[y].map((v,i)=>v==null?null:v+(d.seller[y][i]??0));
 const renderHeadline=()=>{const n=Number(document.getElementById('period').value);const old=sum(combined('2025'),n===11?12:n),now=sum(combined('2026'),n);document.getElementById('headline').innerHTML=kpi('2026 · Fatture Vendor + Seller IT',eur(now),n===10?'Gennaio-ottobre':'Vendor al 16/11; Seller al 15/11')+kpi('2025 · Fatture Vendor + Seller IT',eur(old),n===10?'Gennaio-ottobre':'Anno completo')+kpi(n===10?'Variazione sullo stesso periodo':'Confronto annuale',n===10?pct(deltaPct(now,old)):'Non omogeneo',n===10?eur(now-old):'2026 ancora incompleto');document.getElementById('channel-kpis').innerHTML=['vendor','seller'].map((key)=>`<article><h3>${key==='vendor'?'Fatturato Amazon Vendor':'Amazon Seller IT'}</h3><p>2026: <strong>${eur(sum(d[key]['2026'],n))}</strong></p><p>2025: ${eur(sum(d[key]['2025'],n===11?12:n))}</p></article>`).join('');};
 document.getElementById('period').addEventListener('change',renderHeadline);renderHeadline();
 chart('revenue-chart',[{label:'2026',values:combined('2026')},{label:'2025',values:combined('2025')}]);
 // Keep the historical Seller + Vendor snapshot separate from the latest invoice view.
 const update=d.invoiceUpdates?.[document.getElementById('mensile')?.dataset.invoices];
 const vendor=update ? [...d.vendor['2026'].slice(0,10),update.november,update.december] : d.vendor['2026'];
 const partial=update?11:10;
 chart('vendor-chart',[{label:'2026 · Fatture Vendor',values:vendor},{label:'2025 · Fatture Vendor',values:d.vendor['2025']}], partial);
 document.getElementById('month-rows').innerHTML=monthNames.map((m,i)=>{let a=d.vendor['2025'][i],b=vendor[i];return `<tr class="${i>=partial?'partial':''}"><td>${m}${i===partial?' · 2026 parziale':''}</td><td>${eur(a)}</td><td>${eur(b)}</td><td class="${i>=partial?'':b<a?'loss':'gain'}">${i<partial?eur(b-a):'—'}</td><td>${i<partial?pct(deltaPct(b,a)):'Non confrontabile'}</td></tr>`;}).join('');
 document.getElementById('monthly-findings').innerHTML=finding('Il divario piu\' ampio e\' a luglio',`Luglio: ${eur(d.vendor['2026'][6]-d.vendor['2025'][6])}. Marzo e aprile insieme: ${eur(d.vendor['2026'][2]+d.vendor['2026'][3]-d.vendor['2025'][2]-d.vendor['2025'][3])}.`)+finding('Maggio e giugno recuperano',`Maggio: ${eur(d.vendor['2026'][4]-d.vendor['2025'][4])}; giugno: ${eur(d.vendor['2026'][5]-d.vendor['2025'][5])}. Il calo non e' uniforme in tutti i mesi.`);
 document.getElementById('cogs-kpis').innerHTML=kpi('COGS 2026 · gennaio-ottobre',eur(d.cogs['2026']),'Escluso dal fatturato')+kpi('COGS 2025 · gennaio-ottobre',eur(d.cogs['2025']),'Stesso perimetro Approvvigionamento')+kpi('Variazione COGS',pct(deltaPct(d.cogs['2026'],d.cogs['2025'])),eur(d.cogs['2026']-d.cogs['2025']));
 document.getElementById('supply-findings').innerHTML=d.findings.map(f=>finding(f.title,f.text)).join('');
 function renderProducts(){let q=document.getElementById('product-search').value.toLowerCase(),sort=document.getElementById('product-sort').value;let rows=d.products.filter(p=>(p.asin+' '+p.title).toLowerCase().includes(q));rows.sort((a,b)=>sort==='gain'?b.delta-a.delta:sort==='receipts'?(a.received26??0)-(a.received25??0)-((b.received26??0)-(b.received25??0)):a.delta-b.delta);document.getElementById('product-rows').innerHTML=rows.map(p=>`<tr><td>${esc(p.title)}<small>${esc(p.asin)}</small></td><td>${eur(p.cogs25)}</td><td>${eur(p.cogs26)}</td><td class="${p.delta<0?'loss':'gain'}">${eur(p.delta)}</td><td>${eur(p.received25)}<br>${eur(p.received26)}</td><td>${p.stock25??'n.d.'} / ${p.stock26??'n.d.'}</td><td>${esc(p.signal)}</td></tr>`).join('');document.getElementById('product-count').textContent=`${rows.length} prodotti · ${d.productCoverage}`;}
 document.getElementById('product-search').addEventListener('input',renderProducts);document.getElementById('product-sort').addEventListener('change',renderProducts);renderProducts();
 document.getElementById('tiktok-kpis').innerHTML=kpi('Vendite nette prodotti 2026',eur(sum(d.tiktok.months)),'Prima di spedizioni e costi TikTok')+kpi('Ordini con vendite positive','5','Campioni e annullati esclusi')+kpi('Regolamento sui cinque ordini',eur(d.tiktok.saleOrderSettlement),'Non equivale ad accrediti ricevuti');chart('tiktok-chart',[{label:'2026 · Vendite nette prodotti',values:d.tiktok.months}]);
}
run().catch(e=>{document.getElementById('load-state').hidden=false;document.getElementById('load-state').textContent='Impossibile caricare il report. Ricarica la pagina.';console.error(e);});
