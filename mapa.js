/* Progreso por zona, PROCOP y grupo de movilización. */
(()=>{
const el=document.createElement("section");el.id="mapa";el.className="hide";
$("mov").after(el);
const mc=document.createElement("button");mc.className="mcard";mc.type="button";
mc.innerHTML='<span class="mi" aria-hidden="true">🧭</span><span><b>Mapa de dominio</b><span class="d">Qué dominas y qué te falta: parques, PROCOP, movilización y comunicaciones de un vistazo.</span></span>';
document.querySelector("#menu .menu").appendChild(mc);

const AMB="#d9a21b";
const style=document.createElement("style");
style.textContent=`
#mapa .mprogress-list{display:grid;gap:8px}
#mapa .mprogress-row{display:grid;width:100%;gap:7px;padding:11px 12px;text-align:left;background:var(--card);color:var(--ink);border:1px solid var(--line);border-radius:11px;font:inherit;cursor:pointer}
#mapa .mprogress-row:hover{border-color:var(--mut)}
#mapa .mprogress-row:focus-visible{outline:3px solid var(--acc);outline-offset:2px}
#mapa .mprogress-head{display:flex;justify-content:space-between;align-items:center;gap:10px;font-size:14px}
#mapa .mprogress-head strong{font-size:13px;white-space:nowrap}
#mapa .mprogress-row .bar{height:9px;margin:0}
#mapa .mprogress-meta{font-size:12px}
`;
document.head.appendChild(style);
let T=[],open=null,msg="";

function mk(label,total,rows){
 const ok=rows.reduce((a,r)=>a+r.ok,0),ko=rows.reduce((a,r)=>a+r.ko,0);
 const seen=rows.length;
 return{label,total,seen,ok,ko,acc:pct(ok,ko),coverage:total?Math.round(seen/total*100):0,rows};
}
function build(fs,ms,cs){
 const call=P.map((n,i)=>{
  const rows=[];let tot=0;
  D.forEach(d=>{if(!d[1].includes(i))return;tot++;const r=S[d[3]];if(r&&r[0]+r[1])rows.push({name:d[0],ok:r[0],ko:r[1]})});
  return mk(n,tot,rows)});
 const procs=[...new Set(FDATA.map(q=>q.procop))].sort((a,b)=>parseFloat(a)-parseFloat(b)||a.localeCompare(b));
 const fun=procs.map(p=>mk("PROCOP "+p,FDATA.filter(q=>q.procop===p).length,
  fs.filter(r=>r.id.split(":")[1]===p)));
 const mov=MV_GR.map(([k,l])=>mk(l.replace(/\s*\(.*\)/,""),MALL.filter(e=>e.hasData&&e.group===k).length,
  ms.filter(r=>mGroup(r.id.split(":")[1])===k)));
 const com=(window.COM?window.COM.DG:[]).map(d=>{
  const r=cs.find(x=>x.id===d.id);
  return mk("Diagrama "+d.id,1,r?[{name:d.id+" · "+d.name,ok:r.ok,ko:r.ko}]:[]);
 });
 return[["🗺️ Callejero · por parque/zona",call],["📋 Funciones y material · por PROCOP",fun],["🚨 Movilización · por grupo",mov.filter(t=>t.total)],["📡 Comunicaciones · por diagrama",com]];
}
function progressRow(t,si,ti){
 const color=!t.seen?"var(--line)":t.acc>=70?"var(--ok)":t.acc<40?"var(--ko)":AMB;
 const isOpen=open&&open[0]===si&&open[1]===ti;
 const status=t.seen?t.acc+"% aciertos":"Aún sin practicar";
 return'<button type="button" class="mprogress-row" data-s="'+si+'" data-t="'+ti+'" aria-expanded="'+!!isOpen+'" aria-label="'+esc(t.label)+': '+t.coverage+'% completado, '+t.seen+' de '+t.total+' practicadas, '+status+'" style="border-color:'+color+(isOpen?';outline:2px solid '+color:'')+'">'+
  '<span class="mprogress-head"><b>'+esc(t.label)+'</b><strong>'+t.coverage+'% completado</strong></span>'+
  '<span class="bar" aria-hidden="true"><i style="width:'+t.coverage+'%;background:'+color+'"></i></span>'+
  '<span class="mprogress-meta mut">'+t.seen+'/'+t.total+' practicadas · '+status+'</span></button>';
}
function detail(t){
 const worst=t.rows.filter(r=>r.ko>0).sort((a,b)=>pct(a.ok,a.ko)-pct(b.ok,b.ko)||b.ko-a.ko).slice(0,5);
 let h='<div class="note"><b>'+esc(t.label)+'</b> · '+t.coverage+'% completado · '+(t.seen?t.acc+'% de acierto':'sin respuestas')+' · '+t.seen+' de '+t.total+' practicadas';
 if(worst.length)h+='<br><br>Lo que más fallas:<br>'+worst.map(r=>"• "+esc(r.name)+' ('+r.ko+' fallo'+(r.ko===1?"":"s")+' de '+(r.ok+r.ko)+')').join("<br>");
 else if(t.seen)h+='<br><br>Sin fallos registrados 🎉';
 if(t.total>t.seen)h+='<br><br>Te quedan '+(t.total-t.seen)+' sin practicar.';
 return h+'</div>';
}
function paint(){
 let h='<div class="card">'+(msg?'<p class="mut" role="status">'+esc(msg)+'</p>':'')+
  '<div class="kicker">Progreso por contenido</div><div class="mut">La barra muestra lo practicado del total; debajo tienes el porcentaje de aciertos. Pulsa una línea para ver detalles.</div></div>';
 T.forEach(([title,L],si)=>{
  h+='<div class="card"><div class="lab" style="margin-top:0">'+title+'</div><div class="mprogress-list">'+L.filter(t=>t.total).map((t,ti)=>progressRow(t,si,ti)).join("")+'</div>'+
   (open&&open[0]===si?detail(L[open[1]]):"")+'</div>';
 });
 el.innerHTML=h;
 el.querySelectorAll(".mprogress-row").forEach(b=>b.onclick=()=>{const k=[+b.dataset.s,+b.dataset.t];open=open&&open[0]===k[0]&&open[1]===k[1]?null:k;paint()});
}

async function show(){
 view("mapa");open=null;msg="";
 el.innerHTML='<div class="card"><p class="mut" role="status">Cargando tu progreso…</p></div>';
 try{
  await Promise.all([D?Promise.resolve():loadData(),mLoad(),fLoadData(),progressLoaded?Promise.resolve():load()]);
  if(SESSION&&!progressLoaded)throw new Error("No se pudo cargar el progreso del Callejero.");
  if(!D||!MALL.length||!FDATA.length)throw new Error("faltan datos");
  let fs=[],ms=[],cs=[];
  if(SESSION){
   const [a,b,c]=await Promise.all([
    sb.from("function_stats").select("function_id,function_name,correct_count,incorrect_count"),
    sb.from("mobilization_stats").select("mov_id,mov_name,correct_count,incorrect_count"),
    sb.from("communication_stats").select("communication_id,correct_count,incorrect_count")]);
   if(a.error||b.error||c.error)msg="No se pudo cargar parte del progreso: "+String((a.error||b.error||c.error).message||"error");
   fs=(a.data||[]).map(r=>({id:String(r.function_id),name:r.function_name,ok:+r.correct_count,ko:+r.incorrect_count})).filter(r=>r.ok+r.ko>0);
   ms=(b.data||[]).map(r=>({id:String(r.mov_id),name:r.mov_name,ok:+r.correct_count,ko:+r.incorrect_count})).filter(r=>r.ok+r.ko>0);
   cs=(c.data||[]).map(r=>({id:String(r.communication_id),ok:+r.correct_count,ko:+r.incorrect_count})).filter(r=>r.ok+r.ko>0);
  }
  T=build(fs,ms,cs);paint();
 }catch(err){
  el.innerHTML='<div class="card"><p class="mut" role="status">No se pudo cargar: '+esc(String((err&&err.message)||err))+'</p></div>';
 }
}
mc.onclick=show;

const _v=view;
view=function(v){_v(v);el.classList.toggle("hide",v!=="mapa");if(v==="mapa")$("hsub").textContent="Mapa de dominio"};
})();
