/* Comunicaciones — diagramas del punto 5.6 del PROCOP 5.01 (nivel difícil: dibujar el diagrama entero) */
(function(){
"use strict";
const sect=(top,jt,jd,dt,dd,pre)=>{ // PMA + 4 jefes + 4 dotaciones
 const b={},a=[];
 for(let i=1;i<=4;i++){const j=(pre||"JEFE SECTOR ")+i,d="DOTACIONES SECTOR "+i;
  b[j]=[jt,jd[i-1]];b[d]=[dt,dd[i-1]];a.push([top,j],[j,d]);if(i<4)a.push([j,(pre||"JEFE SECTOR ")+(i+1)]);}
 return{b,a};
};
const BV=["DMO BV0","DMO BV1","DMO BV2","DMO BV3"];
const s31=sect("PMA","TMO A1",BV,"TMO C2",BV);
const s32=sect("PMA","TMO SECTOR-7V",BV,"TMO C2",BV);
const s33=sect("PMA","TMO A1",["TMO A2","TMO B1","TMO B2","TMO B3"],"TMO C2",["TMO A2","TMO B1","TMO B2","TMO B3"],"JEFE SECTOR ESTACIÓN ");
const DG=[
 {id:"0.1",t:"Dispositivo preventivo con PMP, sin zonificación",
  b:{"CECOM":["TMO RESERVA 1"],"PMP":["TMO RESERVA 1","DMO BV3"],"DOTACIÓN 1":["TMO RESERVA 1","DMO BV3"],"DOTACIÓN 2":["TMO RESERVA 1","DMO BV3"],"DOTACIÓN 3":["TMO RESERVA 1","DMO BV3"]},
  a:[["CECOM","PMP"],["PMP","DOTACIÓN 1"],["PMP","DOTACIÓN 2"],["PMP","DOTACIÓN 3"]]},
 {id:"0.2",t:"Dispositivo preventivo con PMP, con zonificación",
  b:{"CECOM":["TMO RESERVA 1"],"PMP":["TMO RESERVA 1","TMO OPERATIVOS 1","TMO OPERATIVOS 2","TMO RESERVA 2"],"DOTACIONES ZONA 1":["TMO OPERATIVOS 1","DMO BV1"],"DOTACIONES ZONA 2":["TMO OPERATIVOS 2","DMO BV2"],"DOTACIONES ZONA 3":["TMO RESERVA 2","DMO BV3"]},
  a:[["CECOM","PMP"],["PMP","DOTACIONES ZONA 1"],["PMP","DOTACIONES ZONA 2"],["PMP","DOTACIONES ZONA 3"]]},
 {id:"1.1",t:"Incidente ordinario en el término municipal de València",
  b:{"CECOM BMV":["TMO C1"],"DOTACIÓN BMV":["TMO C1","DMO BV0"]},a:[["CECOM BMV","DOTACIÓN BMV"]]},
 {id:"1.2",t:"Incidente ordinario en zona limítrofe con el CPBV",
  b:{"CECOM BMV":["TMO 1-GLOBAL"],"CECOM CPBV":["TMO 1-GLOBAL"],"DOTACIÓN BMV":["TMO 1-GLOBAL","DMO BV0"],"DOTACIÓN CPBV":["TMO 1-GLOBAL"]},
  a:[["CECOM BMV","CECOM CPBV"],["CECOM BMV","DOTACIÓN BMV"],["CECOM BMV","DOTACIÓN CPBV"],["CECOM CPBV","DOTACIÓN BMV"],["CECOM CPBV","DOTACIÓN CPBV"],["DOTACIÓN BMV","DOTACIÓN CPBV"]]},
 {id:"2",t:"Emergencia localizada de pequeña extensión (PMA sin sectorizar)",
  b:{"CECOM":["TMO C2"],"PMA":["TMO C2","TMO C1","DMO BV0"],"DOTACIÓN 1":["TMO C1","DMO BV0"],"DOTACIÓN 2":["TMO C1","DMO BV0"],"DOTACIÓN 3":["TMO C1","DMO BV0"]},
  a:[["CECOM","PMA"],["PMA","DOTACIÓN 1"],["PMA","DOTACIÓN 2"],["PMA","DOTACIÓN 3"]]},
 {id:"3.1",t:"Emergencia sectorizada sin medios ajenos",
  b:Object.assign({"CECOM":["TMO C2"],"PMA":["TMO C2","TMO A1"]},s31.b),a:[["CECOM","PMA"]].concat(s31.a)},
 {id:"3.2",t:"Emergencia sectorizada con medios ajenos",
  b:Object.assign({"CECOM":["TMO C2"],"CRM":["TMO SECTOR-7V"],"PMA":["TMO C2","TMO SECTOR-7V","TMO PMA-2-V","TMO UBE Z-6","BANDA AÉREA/GRUPOS AIRE"],"OTRAS UNIDADES BÁSICAS PMA":["TMO PMA-2-V"],"MEDIOS PEIF":["TMO UBE Z-6","BANDA AÉREA/GRUPOS AIRE"]},s32.b),
  a:[["CECOM","PMA"],["CRM","PMA"],["OTRAS UNIDADES BÁSICAS PMA","PMA"],["MEDIOS PEIF","PMA"]].concat(s32.a)},
 {id:"3.3",t:"Emergencia sectorizada en túneles de metro",
  b:Object.assign({"CECOM":["TMO C2"],"CRM":["TMO C3"],"PMA":["TMO C2","TMO PMA-1-V","TMO C3","TMO A1"],"OTRAS UNIDADES BÁSICAS PMA":["TMO PMA-1-V"]},s33.b),
  a:[["CECOM","PMA"],["CRM","PMA"],["OTRAS UNIDADES BÁSICAS PMA","PMA"]].concat(s33.a)}
];
const uniq=a=>[...new Set(a)];
const NAMES=uniq(DG.flatMap(d=>Object.keys(d.b))).sort((x,y)=>x.localeCompare(y,"es",{numeric:true}));
const GROUPS=uniq(DG.flatMap(d=>Object.values(d.b).flat())).sort((x,y)=>x.localeCompare(y,"es",{numeric:true}));
const key=(x,y)=>[x,y].sort().join(" ↔ ");

/* Corrección: devuelve nota 0-100, errores y estado por caja/flecha. Exportada para pruebas. */
function grade(d,boxes,arrows){
 const exp=d.b,errs=[],bs={},as={};let ok=0,extra=0;
 const eA=d.a.map(p=>key(p[0],p[1])),uA=uniq(arrows.map(p=>key(p[0],p[1])));
 const total=Object.keys(exp).length+eA.length;
 for(const n in exp){
  if(!(n in boxes)){errs.push("Falta la caja «"+n+"».");continue}
  const g=uniq(boxes[n]),e=exp[n],miss=e.filter(x=>!g.includes(x)),sob=g.filter(x=>!e.includes(x));
  if(!miss.length&&!sob.length){ok++;bs[n]=true}
  else{bs[n]=false;errs.push("«"+n+"»: "+[miss.length?"falta "+miss.join(", "):"",sob.length?"sobra "+sob.join(", "):""].filter(Boolean).join("; ")+".")}
 }
 for(const n in boxes)if(!(n in exp)){bs[n]=false;extra++;errs.push("Sobra la caja «"+n+"».")}
 eA.forEach(k=>{if(uA.includes(k))ok++;else errs.push("Falta la flecha "+k+".")});
 uA.forEach(k=>{as[k]=eA.includes(k);if(!as[k]){extra++;errs.push("Sobra la flecha "+k+".")}});
 return{score:Math.max(0,Math.round(100*(ok-extra)/total)),errs,bs,as};
}
window.COM={DG,grade};
if(typeof document==="undefined"||!document.getElementById("com"))return;

const $=i=>document.getElementById(i),esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const root=$("com");
const css=document.createElement("style");
css.textContent=`
.cmlist{display:grid;gap:8px}
.cmit{display:flex;gap:12px;align-items:center;width:100%;text-align:left;padding:12px 14px;border:1px solid var(--line);background:var(--card);color:var(--ink);border-radius:12px;font:inherit;cursor:pointer}
.cmit:hover{border-color:var(--acc)}
.cmit .n{flex:none;min-width:44px;font-weight:800;color:var(--acc);font-size:18px}
.cmit .s{margin-left:auto;flex:none;font-size:13px;font-weight:700;color:var(--mut);text-align:right}
.cmbar{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-bottom:10px}
.cmbar select{font:inherit;padding:9px 10px;border-radius:10px;border:1px solid var(--line);background:var(--card);color:var(--ink);max-width:100%}
.cmtag{display:inline-flex;align-items:center;gap:4px;padding:6px 10px;border-radius:999px;border:1px solid var(--line);background:var(--card);color:var(--ink);font:inherit;font-size:13px;font-weight:700;cursor:pointer}
.cmwrap{overflow:auto;border:1px dashed var(--line);border-radius:12px;background:var(--bg);margin-bottom:12px;-webkit-overflow-scrolling:touch}
.cmcv{position:relative;min-width:560px;height:720px}
.cmcv svg{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
.cmcv line{stroke:var(--mut);stroke-width:3}
.cmcv line.good{stroke:var(--ok)}.cmcv line.bad{stroke:var(--ko)}
.cmbox{position:absolute;width:166px;border:2px solid var(--line);border-radius:8px;background:var(--card);color:var(--ink);font-size:12px;font-weight:700;text-align:center;cursor:grab;touch-action:none;user-select:none;-webkit-user-select:none;overflow:hidden}
.cmbox .h{background:#8eb4e3;color:#111;padding:5px 4px}
.cmbox .g{border-top:1px solid var(--line);padding:4px;font-weight:600}
.cmbox .e{border-top:1px solid var(--line);padding:4px;color:var(--mut);font-weight:500;font-style:italic}
.cmbox.sel{border-color:var(--acc);box-shadow:0 0 0 3px var(--sel)}
.cmbox.lnk{border-style:dashed;border-color:var(--acc)}
.cmbox.good{border-color:var(--ok);background:var(--okbg)}
.cmbox.bad{border-color:var(--ko);background:var(--kobg)}
.cmerr{margin:8px 0 0;padding-left:20px}.cmerr li{margin:3px 0}
.cmimg{width:100%;height:auto;border-radius:10px;border:1px solid var(--line);background:#fff;margin-top:8px}
`;
document.head.appendChild(css);

let stats={},statsError="",statsLoaded=false;
let cur=null,boxes=[],arrows=[],sel=null,linking=false,done=null;

async function loadStats(){
 const previous=stats;statsError="";
 if(!SESSION){statsError="Inicia sesión para guardar y consultar tu progreso.";return}
 const{data,error}=await sb.from("communication_stats").select("communication_id,attempt_count,total_score,best_score,correct_count,incorrect_count");
 if(error){statsError="No se pudieron cargar las estadísticas de Comunicaciones: "+String(error.message||error);return}
 stats={};
 (data||[]).forEach(r=>{stats[String(r.communication_id)]={n:Number(r.attempt_count),total:Number(r.total_score),best:Number(r.best_score),ok:Number(r.correct_count),ko:Number(r.incorrect_count)}});
 Object.keys(previous).forEach(id=>{if(!stats[id]||previous[id].n>stats[id].n)stats[id]=previous[id]});
 statsLoaded=true;
}
function list(){
 cur=null;
 const practiced=DG.filter(d=>stats[d.id]&&stats[d.id].n>0).length;
 const attempts=Object.values(stats).reduce((a,s)=>a+s.n,0);
 const score=Object.values(stats).reduce((a,s)=>a+s.total,0);
 root.innerHTML='<div class="card"><div class="kicker">Comunicaciones · PROCOP 5.01, punto 5.6</div><div class="street" style="margin-bottom:6px">Dibuja el diagrama de cada escenario</div><div class="mut">Empiezas con el lienzo en blanco: añade las cajas, ponles sus grupos de comunicación y únelas con flechas. Al corregir verás tus fallos y el diagrama original.</div>'+
  '<div class="chips" style="margin-top:10px"><span class="chip">'+practiced+'/8 escenarios practicados</span><span class="chip">'+attempts+' intentos</span>'+(attempts?'<span class="chip">Media: '+Math.round(score/attempts)+'%</span>':"")+'</div>'+
  (statsError?'<p class="mut" role="status">'+esc(statsError)+'</p>':"")+'<div id="cmsave" class="mut" role="status" style="margin-top:8px"></div></div><div class="cmlist">'+
 DG.map((d,i)=>{const s=stats[d.id];return'<button class="cmit" type="button" data-i="'+i+'"><span class="n">'+d.id+'</span><span>'+esc(d.t)+'</span><span class="s">'+(s?"Mejor: "+s.best+"% · "+s.n+(s.n===1?" intento":" intentos"):"Sin hacer")+'</span></button>'}).join("")+'</div>';
 root.querySelectorAll(".cmit").forEach(b=>b.onclick=()=>start(+b.dataset.i));
}
async function openList(){
 if(!statsLoaded){
  root.innerHTML='<div class="card"><p class="mut" role="status">Cargando tus estadísticas…</p></div>';
  try{await loadStats()}catch(e){statsError="No se pudieron cargar las estadísticas de Comunicaciones: "+String((e&&e.message)||e||"sin detalle")}
 }
 list();
}
function start(i){
 cur=DG[i];boxes=[];arrows=[];sel=null;linking=false;done=null;
 root.innerHTML='<div class="card"><div class="kicker">Escenario '+cur.id+'</div><div class="street" style="margin-bottom:10px">'+esc(cur.t)+'</div>'+
 '<div class="cmbar" id="cmbar"></div><div class="cmwrap"><div class="cmcv" id="cmcv"><svg id="cmsvg"></svg></div></div>'+
 '<div class="cmbar"><button class="btn" id="cmfin" type="button">Corregir</button><button class="btn ghost" id="cmclr" type="button">Vaciar</button><button class="btn ghost" id="cmout" type="button">← Comunicaciones</button></div><div id="cmsave" class="mut" role="status" style="margin-bottom:8px"></div><div id="cmres"></div></div>';
 $("cmfin").onclick=finish;$("cmout").onclick=list;
 $("cmclr").onclick=()=>{if(done)return start(DG.indexOf(cur));boxes=[];arrows=[];sel=null;linking=false;draw()};
 draw();window.scrollTo(0,0);
}
const opts=(ph,arr)=>'<option value="">'+ph+'</option>'+arr.map(x=>'<option>'+esc(x)+'</option>').join("");
function bar(){
 const el=$("cmbar");if(done){el.innerHTML="";return}
 const b=boxes.find(x=>x.n===sel);
 if(!b){
  const free=NAMES.filter(n=>!boxes.some(x=>x.n===n));
  el.innerHTML='<select id="cmadd" aria-label="Añadir caja">'+opts("＋ Añadir caja…",free)+'</select><span class="mut">Toca una caja para ponerle grupos o unirla.</span>';
  $("cmadd").onchange=e=>{const n=e.target.value;if(!n)return;const k=boxes.length;boxes.push({n,g:[],x:10+(k%3)*186,y:10+(Math.floor(k/3)%5)*140});sel=n;draw()};
  return;
 }
 el.innerHTML='<b>'+esc(b.n)+'</b><select id="cmgrp" aria-label="Añadir grupo">'+opts("＋ Añadir grupo…",GROUPS.filter(g=>!b.g.includes(g)))+'</select>'+
  b.g.map((g,i)=>'<button class="cmtag" type="button" data-g="'+i+'">'+esc(g)+' ✕</button>').join("")+
  '<button class="btn '+(linking?"":"ghost ")+'small" id="cmlnk" type="button">'+(linking?"Toca la otra caja…":"↔ Unir / desunir")+'</button>'+
  '<button class="btn ghost small" id="cmdel" type="button">Quitar caja</button><button class="btn ghost small" id="cmok" type="button">Listo</button>';
 $("cmgrp").onchange=e=>{if(e.target.value){b.g.push(e.target.value);draw()}};
 el.querySelectorAll(".cmtag").forEach(t=>t.onclick=()=>{b.g.splice(+t.dataset.g,1);draw()});
 $("cmlnk").onclick=()=>{linking=!linking;draw()};
 $("cmdel").onclick=()=>{boxes=boxes.filter(x=>x!==b);arrows=arrows.filter(p=>p[0]!==b.n&&p[1]!==b.n);sel=null;linking=false;draw()};
 $("cmok").onclick=()=>{sel=null;linking=false;draw()};
}
function lines(){
 const svg=$("cmsvg"),c=n=>{const e=$("cmcv").querySelector('[data-n="'+CSS.escape(n)+'"]');return e?[e.offsetLeft+e.offsetWidth/2,e.offsetTop+e.offsetHeight/2]:null};
 svg.innerHTML=arrows.map(p=>{const a=c(p[0]),b=c(p[1]);if(!a||!b)return"";const k=done?(done.as[key(p[0],p[1])]?"good":"bad"):"";
  return'<line class="'+k+'" x1="'+a[0]+'" y1="'+a[1]+'" x2="'+b[0]+'" y2="'+b[1]+'"/>'}).join("");
}
function draw(){
 const cv=$("cmcv");cv.querySelectorAll(".cmbox").forEach(e=>e.remove());
 boxes.forEach(b=>{
  const e=document.createElement("div");
  e.className="cmbox"+(done?(done.bs[b.n]?" good":" bad"):(b.n===sel?" sel":linking?" lnk":""));
  e.dataset.n=b.n;e.style.left=b.x+"px";e.style.top=b.y+"px";
  e.innerHTML='<div class="h">'+esc(b.n)+'</div>'+(b.g.length?b.g.map(g=>'<div class="g">'+esc(g)+'</div>').join(""):'<div class="e">sin grupos</div>');
  drag(e,b);cv.appendChild(e);
 });
 bar();lines();
}
function tap(b){
 if(done)return;
 if(linking&&sel&&sel!==b.n){const k=key(sel,b.n),i=arrows.findIndex(p=>key(p[0],p[1])===k);if(i>=0)arrows.splice(i,1);else arrows.push([sel,b.n]);linking=false}
 else{sel=sel===b.n&&!linking?null:b.n;linking=false}
 draw();
}
function drag(e,b){
 let sx,sy,ox,oy,mv=false,on=false;
 e.onpointerdown=ev=>{on=true;mv=false;sx=ev.clientX;sy=ev.clientY;ox=b.x;oy=b.y;try{e.setPointerCapture(ev.pointerId)}catch(_){}ev.preventDefault()};
 e.onpointermove=ev=>{if(!on)return;const dx=ev.clientX-sx,dy=ev.clientY-sy;if(!mv&&Math.abs(dx)+Math.abs(dy)<6)return;mv=true;
  const cv=$("cmcv");b.x=Math.max(0,Math.min(cv.offsetWidth-e.offsetWidth,ox+dx));b.y=Math.max(0,Math.min(cv.offsetHeight-e.offsetHeight,oy+dy));
  e.style.left=b.x+"px";e.style.top=b.y+"px";lines()};
 e.onpointerup=()=>{if(!on)return;on=false;if(!mv)tap(b)};
 e.onpointercancel=()=>{on=false};
}
function finish(){
 if(done)return;
 const m={};boxes.forEach(b=>m[b.n]=b.g);
 done=grade(cur,m,arrows);sel=null;linking=false;
 const s=stats[cur.id]||{best:0,n:0,total:0,ok:0,ko:0};s.n++;s.total+=done.score;s.best=Math.max(s.best,done.score);if(done.score===100)s.ok++;else s.ko++;stats[cur.id]=s;
 enqueue({t:"com",id:cur.id,name:cur.t,score:done.score});
 if(typeof gAward==="function")gAward(1,done.score===100?1:0,Math.round(done.score/10)+2);
 draw();$("cmfin").classList.add("hide");$("cmclr").textContent="Repetir";
 $("cmres").innerHTML='<div class="chips" style="margin-top:6px"><span class="chip '+(done.score===100?"ok":"ko")+'">'+(done.score===100?"¡Perfecto! ":"")+done.score+'%</span><span class="chip">Mejor: '+s.best+'%</span></div>'+
  (done.errs.length?'<ul class="cmerr">'+done.errs.map(x=>'<li>'+esc(x)+'</li>').join("")+'</ul>':"")+
  '<div class="kicker" style="margin-top:14px">Diagrama original</div><img class="cmimg" alt="Diagrama original del escenario '+cur.id+'" src="diagramas/'+cur.id+'.jpg">';
}
/* Integración con el menú: se envuelve view() para mostrar/ocultar esta sección */
const old=window.view;
window.view=function(v){
 if(typeof old==="function")old(v==="com"?"func":v);
 if(v==="com"){$("func").classList.add("hide");$("hsub").textContent="Diagramas de comunicaciones"}
 root.classList.toggle("hide",v!=="com");
};
$("mCom").onclick=()=>{openList();window.view("com")};
})();
