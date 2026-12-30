(() => {
'use strict';
const D=window.TOURISM_SIGNALS;const rows=D.provinces;const $=id=>document.getElementById(id);
const num=n=>new Intl.NumberFormat('en-US').format(n), pct=n=>`${n>0?'+':''}${Number(n).toFixed(2)}%`, compact=n=>n>=1e9?`${(n/1e9).toFixed(2)}bn`:n>=1e6?`${(n/1e6).toFixed(2)}m`:num(n);
const title=s=>s.toLocaleLowerCase('en-US').replace(/(^|[\s.-])\p{L}/gu,m=>m.toUpperCase()).replace(/\bDki\b/g,'DKI').replace(/\bDi\b/g,'DI').replace(/\bKep\./g,'Kep.');
const obs={
 no_positive_index:{label:'No positive reported index',short:'No positive',color:'#aeb9bd',rank:0},
 below90_training:{label:'Below 90% training',short:'Below 90%',color:'#d9ac5b',rank:1},
 eligible_training90:{label:'90–<100% training',short:'90–<100%',color:'#76bab1',rank:2},
 strict_training100:{label:'100% training',short:'100%',color:'#125465',rank:3}
};
const metrics={
 trip_2023:{title:'Domestic trips — 2023',note:'Total domestic destination journeys, not unique visitors.',format:compact},
 trip_2024:{title:'Domestic trips — 2024',note:'Total domestic destination journeys, not unique visitors.',format:compact},
 trip_2026_jan_oct:{title:'Domestic trips — Jan–Oct 2026',note:'Partial year; not comparable to full-year totals.',format:compact},
 trip_2025:{title:'Domestic trips — 2025',note:'Total domestic destination journeys, not unique visitors.',format:compact},
 growth_2025_pct:{title:'Annual change — 2024–2025',note:'Full-year growth; a descriptive change, not an effect estimate.',format:pct},
 growth_jan_oct_2026_pct:{title:'Comparable Jan–Oct change',note:'2026 versus 2025, equal ten-month periods.',format:pct},
 share_2025_pct:{title:'Share of national trips — 2025',note:'Share of the reconciled national destination total.',format:n=>`${n.toFixed(2)}%`},
 digital_observability:{title:'Digital measurement observability',note:'Training-only threshold, not individual search intent.',format:n=>obs[n].short},
 scheduled_2025:{title:'Scheduled KEN event starts — 2025',note:'Published schedule; not verified realized date or attendance.',format:num},
 matched_lakin_2025:{title:'LAKIN-listed event matches — 2025',note:'Matched scheduled names, not realized times.',format:num},
 strict_name_links:{title:'Strict verified name linkage — 2025',note:'Observed bundles only. No match does not mean no promotion.',format:num}
};
let selected=rows.find(r=>r.code==='51'),metric='trip_2025';
function esc(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function val(r){return metric==='digital_observability'?obs[r[metric]].rank:Number(r[metric]);}
function render(){
 metric=$('metric').value;const cfg=metrics[metric],region=$('region').value,q=$('query').value.trim().toLowerCase(),order=$('order').value;
 const filtered=rows.filter(r=>(region==='all'||r.region===region)&&(!q||r.province.toLowerCase().includes(q)||r.code.includes(q)));
 filtered.sort((a,b)=>order==='name'?a.province.localeCompare(b.province): (order==='asc'?val(a)-val(b):val(b)-val(a))||a.province.localeCompare(b.province));
 $('metric-title').textContent=cfg.title;$('metric-note').textContent=cfg.note;$('result-count').textContent=filtered.length+' province'+(filtered.length===1?'':'s');
 const max=Math.max(1,...rows.map(r=>Math.abs(val(r))));
 const legend=metric==='digital_observability'?Object.values(obs).map(v=>`<span><i class="dot" style="background:${v.color}"></i>${esc(v.label)}</span>`).join(''):`<span><i class="dot" style="background:#167d79"></i>Positive / recorded</span>${metric.includes('growth')?'<span><i class="dot" style="background:#b75262"></i>Negative change</span>':''}`;
 $('legend').innerHTML=legend;
 if(!filtered.length){$('province-list').innerHTML='<p class="empty">No provinces match. Try a different search or region.</p>';if(window.updateProvinceMap)window.updateProvinceMap({metric,cfg,filtered,selected,obs,rows,val});return;}
 if(!filtered.some(r=>r.code===selected.code))selected=filtered[0];
 $('province-list').innerHTML=filtered.map(r=>{
 const active=r.code===selected.code,v=val(r),width=metric==='digital_observability'?(v+1)*25:Math.max(v===0?0:2,Math.abs(v)/max*100),color=metric==='digital_observability'?obs[r[metric]].color:v<0?'#b75262':'#167d79';
 return `<button role="listitem" class="province-row${active?' active':''}" data-code="${r.code}" aria-label="Select ${esc(title(r.province))}: ${esc(cfg.format(r[metric]))}" ${active?'aria-current="true"':''}><span class="province-name">${esc(title(r.province))}</span><span class="bar-track" aria-hidden="true"><span class="bar-fill" style="display:block;width:${width}%;background:${color}"></span></span><span class="province-value">${esc(cfg.format(r[metric]))}</span></button>`;
 }).join('');
 document.querySelectorAll('.province-row').forEach(b=>b.addEventListener('click',()=>{selected=rows.find(r=>r.code===b.dataset.code);document.querySelectorAll('.province-row').forEach(a=>{a.classList.toggle('active',a===b);if(a===b)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current');});detail();}));
 detail();
 if(window.updateProvinceMap)window.updateProvinceMap({metric,cfg,filtered,selected,obs,rows,val});
}
function detail(){
 const r=selected,o=obs[r.digital_observability];if(window.selectProvinceOnMap)window.selectProvinceOnMap(r.code);$('province-title').textContent=title(r.province);$('province-region').textContent=r.region.toUpperCase()+' · '+r.code;$('province-class').textContent=o.label;
 const items=[['2025 trips',num(r.trip_2025)],['2025 change',pct(r.growth_2025_pct)],['Jan–Oct 2026 trips',num(r.trip_2026_jan_oct)],['Comparable change',pct(r.growth_jan_oct_2026_pct)],['Positive training weeks',r.positive_training_weeks+' / '+r.training_weeks],['National trip share',r.share_2025_pct.toFixed(2)+'%'],['KEN scheduled starts',num(r.scheduled_2025)],['LAKIN-listed matches',num(r.matched_lakin_2025)],['Strict name links',num(r.strict_name_links)],['Jan–Oct 2025 trips',num(r.trip_2025_jan_oct)]];
 $('detail-grid').innerHTML=items.map(([label,value])=>`<div class="detail-item"><span>${esc(label)}</span><strong>${esc(value)}</strong></div>`).join('');
 const max=Math.max(r.trip_2023,r.trip_2024,r.trip_2025);
 $('province-trends').innerHTML=[2023,2024,2025].map(y=>`<div class="mini-row"><span>${y}</span><span class="bar-track"><span class="bar-fill" style="display:block;width:${r['trip_'+y]/max*100}%"></span></span><strong>${compact(r['trip_'+y])}</strong></div>`).join('');
}
for(const id of ['metric','region','order'])$(id).addEventListener('change',render);$('query').addEventListener('input',render);
function monthly(){
 const colors={2023:'#87a7ad',2024:'#dda852',2025:'#167d79',2026:'#9c5269'};
 $('monthly-legend').innerHTML=Object.keys(colors).map(y=>`<span><i class="dot" style="background:${colors[y]}"></i>${y}</span>`).join('');
 const svg=$('monthly-chart'),W=700,H=340,l=62,r=20,t=19,b=34,max=150e6;
 const x=i=>l+i*(W-l-r)/11,y=n=>H-b-(n/max)*(H-b-t);
 let content='';
 for(let g=0;g<=150;g+=50){let yy=y(g*1e6);content+=`<line x1="${l}" y1="${yy}" x2="${W-r}" y2="${yy}" stroke="#dce6e7"/><text x="${l-8}" y="${yy+4}" font-size="11" fill="#5e7179" text-anchor="end">${g}m</text>`;}
 const month=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
 month.forEach((m,i)=>content+=`<text x="${x(i)}" y="${H-12}" text-anchor="middle" font-size="10" fill="#5e7179">${m}</text>`);
 for(let yr of [2023,2024,2025,2026]){const list=D.nationalMonthly.filter(row=>row['trips_'+yr]!==null);const path=list.map((row,i)=>`${i?'L':'M'} ${x(row.month-1)} ${y(row['trips_'+yr])}`).join(' ');content+=`<path d="${path}" fill="none" stroke="${colors[yr]}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`;list.forEach(row=>content+=`<circle cx="${x(row.month-1)}" cy="${y(row['trips_'+yr])}" r="3" fill="${colors[yr]}"><title>${yr} ${month[row.month-1]}: ${num(row['trips_'+yr])}</title></circle>`);}
 svg.innerHTML='<title id="monthly-title">National destination trip totals by month, 2023–2026</title>'+content;
}
function forecast(){
 const key=$('forecast-metric').value,groups=[['blocked_validation_2025','2025 blocked validation'],['frozen_holdout_2026','2026 frozen holdout']];
 const max=25,colors=['#167d79','#d5a64e','#9c5269'];
 $('forecast-bars').innerHTML=groups.map(([phase,label])=>`<div class="forecast-group"><h4>${label} · n=${D.forecast.find(x=>x.phase===phase).n}</h4>${D.forecast.filter(x=>x.phase===phase).map((x,i)=>`<div class="forecast-row"><span>${esc(x.model)}</span><span class="bar-track"><span class="bar-fill" style="display:block;width:${x[key]/max*100}%;background:${colors[i]}"></span></span><strong>${x[key].toFixed(2)}%</strong></div>`).join('')}</div>`).join('');
}
$('forecast-metric').addEventListener('change',forecast);
const captions={
 network:'Network: native cluster colors and co-occurrence links. Terms were counted once per document, minimum occurrence two, up to 60 terms; resolution 1.0 and minimum cluster size two.',
 overlay:'Overlay: colors represent average publication year of documents containing each term (observed score range 2020.50–2025.50), not citation impact.',
 density:'Density: warmer locations represent locally concentrated terms in the selected collection, not field-wide importance.'
};
document.querySelectorAll('.vtab').forEach(b=>b.addEventListener('click',()=>{
 document.querySelectorAll('.vtab').forEach(x=>{x.classList.toggle('active',x===b);x.setAttribute('aria-selected',x===b?'true':'false');});const v=b.dataset.v;const p='assets/vos-'+v+'.png';$('vos-image').src=p;$('vos-image').alt='Native VOSviewer '+v+' visualization';$('vos-full').href=p;$('vos-caption').textContent=captions[v];
}));
window.refreshProvinceExplorer=render;render();monthly();forecast();
})();
