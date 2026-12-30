(() => {
'use strict';
const el=id=>document.getElementById(id), data=window.TOURISM_SIGNALS.provinces;
const byCode=new Map(data.map(r=>[r.code,r]));
const map=L.map('geo-map',{preferCanvas:true,minZoom:2,maxZoom:13,zoomSnap:0.25,zoomDelta:1,scrollWheelZoom:false,worldCopyJump:false,maxBounds:[[-15,88],[10,148]],maxBoundsViscosity:1});
const nationalBounds=L.latLngBounds([[-11.3,94.2],[6.3,141.5]]);
map.fitBounds(nationalBounds,{padding:[13,13]});
const tiles=L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>',noWrap:true});
tiles.on('tileerror',()=>{el('map-status').textContent='Some optional OSM background tiles are unavailable; province boundaries and indicators remain usable.';});
L.control.layers({'Plain geography':L.layerGroup().addTo(map),'OpenStreetMap Standard':tiles},{},{position:'topright',collapsed:true}).addTo(map);
L.control.scale({imperial:false,position:'bottomleft'}).addTo(map);
map.attributionControl.addAttribution('Display boundaries: &copy; <a href="https://www.openstreetmap.org/copyright">OSM contributors</a> · <a href="https://opendatacommons.org/licenses/odbl/1-0/">ODbL</a>');
let layer,parts=new Map(),context,selected='51',visible=new Set(data.map(r=>r.code));
const colors=['#cde9e2','#a0d2c7','#66b6a8','#338c83','#125465'];
const neg=['#efc8cc','#da929d','#b75262','#983e51','#773145'];
function paint(r){if(!visible.has(r.code))return '#dce3e4';const k=context.metric, v=context.val(r);
 if(k==='digital_observability')return context.obs[r[k]].color;
 if(v===0)return '#b7c3c5';const max=Math.max(1,...data.map(a=>Math.abs(context.val(a))));
 return (v<0?neg:colors)[Math.min(4,Math.max(0,Math.ceil(Math.abs(v)/max*5)-1))];
}
function styling(r){return {color:r.code===selected?'#e5a945':'#fff',weight:r.code===selected?3:0.75,fillColor:paint(r),fillOpacity:visible.has(r.code)?0.83:0.28,opacity:1};}
function restyle(){if(!layer||!context)return;for(const [code,l] of parts){const r=byCode.get(code); l.setStyle(styling(r));l.setTooltipContent('<b>'+r.province+'</b><br>'+context.cfg.title+'<br>'+context.cfg.format(r[context.metric]));}const p=parts.get(selected);if(p)p.bringToFront();}
window.selectProvinceOnMap=code=>{selected=code;restyle();};
window.updateProvinceMap=c=>{context=c;selected=c.selected.code;visible=new Set(c.filtered.map(r=>r.code));
 const k=c.metric, max=Math.max(1,...data.map(a=>Math.abs(c.val(a))));
 const legend=k==='digital_observability'?Object.values(c.obs).map(a=>[a.color,a.label]):[['#b7c3c5','Zero reported'],...colors.map((col,i)=>[col,(i===0?'0–':'> '+c.cfg.format(max*i/5)+'–')+c.cfg.format(max*(i+1)/5)]),...(k.includes('growth')?[[neg[4],'Negative change (darker = larger absolute change)']]:[])];
 el('map-legend').innerHTML=legend.map(([color,label])=>'<span><i style="background:'+color+'"></i>'+label+'</span>').join('')+'<span><i style="background:#dce3e4"></i>Filtered out</span><span><i style="background:white;border:3px solid #e5a945"></i>Selected</span>';
 el('map-caption').textContent=c.cfg.title+' · '+c.cfg.note+' Drag to pan; +/− to zoom.'; restyle();
};
el('map-reset').addEventListener('click',()=>map.fitBounds(nationalBounds,{padding:[13,13]}));
window.refreshProvinceExplorer();
fetch('data/indonesia-province-boundaries-odbl.geojson').then(r=>{if(!r.ok)throw Error('HTTP '+r.status);return r.json();}).then(g=>{
  const codes=g.features.map(f=>f.properties.bps_code);if(codes.length!==38||new Set(codes).size!==38||codes.some(c=>!byCode.has(c)))throw Error('Province crosswalk invalid');
  layer=L.geoJSON(g,{smoothFactor:2,style:f=>styling(byCode.get(f.properties.bps_code)),onEachFeature:(f,l)=>{
    const code=f.properties.bps_code,r=byCode.get(code);parts.set(code,l);l.bindTooltip('<b>'+r.province+'</b>',{sticky:true});
    l.on('click',()=>{if(!visible.has(code))return;const row=document.querySelector('.province-row[data-code="'+code+'"]');if(row)row.click();});
    l.on('mouseover',()=>{if(code!==selected&&visible.has(code))l.setStyle({weight:2,color:'#234c5b'});});
    l.on('mouseout',()=>l.setStyle(styling(r)));
  }}).addTo(map);
  restyle();el('map-status').textContent='38/38 geographic province polygons loaded · choose an indicator or region above; click a province to update its profile.';
 }).catch(e=>{el('map-status').textContent='Geographic layer could not load. Use the accessible province ranking below.';console.error(e);});
})();
