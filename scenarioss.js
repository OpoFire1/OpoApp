/* Escenarios: una llamada completa que une Callejero + Movilización + Funciones.
   Pasos: parque que actúa → parque que coopera → tren y mando → funciones del PROCOP activado. */
(()=>{
const el=document.createElement("section");el.id="esc";el.className="hide";
$("mov").after(el);
const mc=document.createElement("button");mc.className="mcard";mc.type="button";
mc.innerHTML='<span class="mi" aria-hidden="true">🎯</span><span><b>Escenarios</b><span class="d">Una llamada completa: parque que actúa y coopera, movilización y funciones del PROCOP.</span></span>';
document.querySelector("#menu .menu").appendChild(mc);

const rnd=a=>a[Math.floor(Math.random()*a.length)];
const procs=e=>{const s=new Set();e.obs.forEach(o=>(o.match(/PROCOP \d+\.\d+/g)||[]).forEach(m=>s.add(m.slice(7))));return[...s]};
const TA='display:block;width:100%;min-height:110px;padding:12px;border-radius:12px;border:2px solid var(--line);background:var(--card);color:var(--ink);font:inherit;box-sizing:border-box;resize:vertical';
let S=null;

function make(){
 const pool=MALL.filter(e=>e.hasData);
 const withFun=e=>procs(e).filter(p=>FDATA.some(q=>q.procop===p&&q.type==="Funciones"));
 const wp=pool.filter(e=>withFun(e).length);
 const e=wp.length&&Math.random()<.6?rnd(wp):rnd(pool),d=rnd(D);
 const steps=[
  {k:"park",title:"¿Qué parque actúa?",ans:d[1]},
  {k:"park",title:"¿Qué parque coopera?",ans:d[2]},
  {k:"mov",title:"Movilización: tren de salida y nivel de mando mínimo"}];
 const pr=withFun(e);
 if(pr.length){const p=rnd(pr),q=rnd(FDATA.filter(x=>x.procop===p&&x.type==="Funciones"));steps.push({k:"fun",q,title:"Activas PROCOP "+p+". ¿Qué funciones tiene: «"+q.role+"»?"})}
 else if(e.obs.length&&mObsKeys(e.obs).length)steps.push({k:"obs",title:"¿Qué observaciones del protocolo hay que tener en cuenta?"});
 return{e,d,steps,i:0,scores:[],complete:[],checked:false,sel:new Set(),statsRecorded:false};
}

function grade(st){
 const e=S.e;
 if(st.k==="park"){
  const a=new Set(st.ans),hit=[...S.sel].filter(i=>a.has(i)).length,bad=S.sel.size-hit;
  const score=Math.max(0,(hit-bad)/a.size)*10;
  return{score,complete:score===10,miss:[],ans:esc(st.ans.map(i=>P[i]).join(" + "))};
 }
 const v=$("esc-a").value;
 let U,ans;
 if(st.k==="mov"){U=mUnits(e,"trenmando",v).slice(1);ans=mAnsHTML(e)}
 else if(st.k==="obs"){U=mUnits(e,"all",v).filter(u=>u.title==="Observaciones");ans=e.obs.map(o=>"• "+esc(o)).join("<br>")}
 else{
  const ev=fEvaluate(st.q,v);
  return{score:ev.score,complete:ev.complete,miss:ev.units.filter(u=>!u.matched).map(u=>u.text),ans:esc(st.q.answer||"").replace(/\n/g,"<br>")};
 }
 return{score:mScore(U),complete:U.length>0&&U.every(u=>mRatio(u)===1),miss:U.flatMap(u=>u.keys.filter(k=>!k.matched).map(k=>k.text)),ans};
}

function paint(){
 if(!S)return;
 const st=S.steps[S.i];
 if(!st){return end()}
 let h='<div class="card"><div class="xhead"><span class="chip">Paso '+(S.i+1)+' / '+S.steps.length+'</span><div class="xprog"><i style="width:'+Math.round(S.i/S.steps.length*100)+'%"></i></div></div>'+
 '<div class="kicker">🚨 Llamada entrante</div><div class="street" style="font-size:22px">'+esc(S.e.code)+' · '+esc(S.e.tip)+'</div>'+
 '<div class="mut" style="margin:-6px 0 14px">📍 '+esc(S.d[0])+(S.d[5]?' · '+esc(S.d[5]):'')+'</div>'+
 '<div class="lab" style="margin-top:0">'+esc(st.title)+'</div>';
 if(st.k==="park"){
  h+='<div class="opts">'+P.map((n,i)=>{
   let c="opt";if(S.checked)c+=st.ans.includes(i)?" good":S.sel.has(i)?" bad":"";else if(S.sel.has(i))c+=" sel";
   return'<button type="button" class="'+c+'" data-i="'+i+'"'+(S.checked?" disabled":"")+'>'+esc(n)+'</button>'}).join("")+'</div>'+
   (S.checked?'':'<div class="mut" style="margin-top:6px;font-size:12px">Marca todos los que correspondan.</div>');
 }else{
  h+='<textarea id="esc-a" style="'+TA+'" placeholder="Escribe de memoria…"'+(S.checked?" disabled":"")+'>'+esc(S.text||"")+'</textarea>';
 }
 if(S.checked){
  const r=S.last,ic=r.score>=7?"✅":r.score>=4?"⚠️":"❌";
  h+='<div class="note">'+ic+' <b>Nota '+r.score.toFixed(1).replace(".0","")+'/10</b>'+(r.miss.length?'<br>Te faltó: '+esc(r.miss.join(", ")):"")+(st.k==="park"?'':'<br><br>'+r.ans)+(st.k==="park"&&r.score<10?'<br>Correcto: '+r.ans:"")+'</div>'+
   '<div class="row foot"><span></span><button class="btn" id="esc-n" type="button">'+(S.i+1<S.steps.length?"Siguiente":"Ver resultado")+'</button></div>';
 }else{
  h+='<div class="row foot"><button class="btn ghost small" id="esc-s" type="button">No lo sé</button><button class="btn" id="esc-c" type="button">Comprobar</button></div>';
 }
 el.innerHTML=h+'</div>';
 el.querySelectorAll(".opt").forEach(b=>b.onclick=()=>{const i=+b.dataset.i;S.sel.has(i)?S.sel.delete(i):S.sel.add(i);paint()});
 const c=$("esc-c"),s=$("esc-s"),n=$("esc-n");
 const fin=skip=>{if(S.steps[S.i].k!=="park"){S.text=skip?"":$("esc-a").value}const r=grade(S.steps[S.i]);S.last=skip?{score:0,complete:false,miss:[],ans:r.ans}:r;S.scores.push(S.last.score);S.complete.push(!skip&&r.complete);S.checked=true;paint()};
 if(c)c.onclick=()=>fin(false);
 if(s)s.onclick=()=>{S.sel=new Set();fin(true)};
 if(n)n.onclick=()=>{S.i++;S.checked=false;S.sel=new Set();S.text="";paint()};
}

function end(){
 const sc=S.scores,tot=sc.reduce((a,b)=>a+b,0)/sc.length,ok=sc.filter(x=>x>=7).length;
 const xp=Math.round(sc.reduce((a,b)=>a+b,0)*2)+(ok===sc.length?10:0);
 if(!S.statsRecorded){
  const parkScores=S.steps.flatMap((step,i)=>step.k==="park"?[sc[i]]:[]);
  recordScenarioStreet(S.d,parkScores.length===2&&parkScores.every(score=>score===10));
  S.steps.forEach((step,i)=>{
   if(step.k==="mov")enqueue({t:"mov",id:S.e.id,name:S.e.name,ok:S.complete[i]});
   else if(step.k==="fun")fRecord(step.q,S.complete[i]);
  });
  S.statsRecorded=true;
 }
 if(!S.paid){S.paid=true;if(typeof gAward==="function")gAward(sc.length,ok,xp)}
 const names=["Parque que actúa","Parque que coopera","Tren y mando",S.steps[3]&&S.steps[3].k==="fun"?"Funciones PROCOP":"Observaciones"];
 el.innerHTML='<div class="card"><div class="kicker">Resultado del escenario</div><div class="grade"><div class="big" style="font-size:42px;font-weight:800;color:var(--acc)">'+tot.toFixed(1).replace(".0","")+'/10</div></div>'+
  '<div class="mut" style="text-align:center">'+esc(S.e.code+" · "+S.e.tip)+' · '+esc(S.d[0])+'</div>'+
  '<div class="wrap" style="margin-top:12px">'+sc.map((x,i)=>'<span class="chip">'+(x>=7?"✅":x>=4?"⚠️":"❌")+' '+names[i]+' '+x.toFixed(1).replace(".0","")+'</span>').join(" ")+'</div>'+
  '<div class="row foot"><span class="mut">+'+xp+' XP</span><button class="btn" id="esc-new" type="button">Otro escenario</button></div></div>';
 $("esc-new").onclick=()=>{S=make();paint()};
}

async function open(){
 view("esc");
 el.innerHTML='<div class="card"><p class="mut" role="status">Cargando datos…</p></div>';
 try{
  const r=await Promise.all([D?Promise.resolve():loadData(),mLoad(),fLoadData(),progressLoaded?Promise.resolve():load()]);
  if(!D||!MALL.length||!FDATA.length)throw new Error("faltan datos (Callejero, Movilización o Funciones)");
  S=make();paint();
 }catch(err){
  el.innerHTML='<div class="card"><p class="mut" role="status">No se pudieron cargar los datos: '+esc(String((err&&err.message)||err))+'</p></div>';
 }
}
mc.onclick=open;

const _v=view;
view=function(v){_v(v);el.classList.toggle("hide",v!=="esc");if(v==="esc")$("hsub").textContent="Escenarios: una llamada completa"};
})();
