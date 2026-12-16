/* Taller de píxeles · mis proyectos y plantillas */
// ---------------------------------------------------------------- mis proyectos
let curProj=null; try{ curProj=JSON.parse(localStorage.getItem("pixeles-proyecto")||"null"); }catch(e){}
function setCurProj(p){ curProj=p; try{ localStorage.setItem("pixeles-proyecto",JSON.stringify(p)); }catch(e){} }
function L_(es,en){ return (window.I18N&&I18N.lang==="en")?en:es; }
function fmtDate(t){ try{ return new Date(t).toLocaleDateString(L_("es","en"),{day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"}); }catch(e){ return ""; } }
function openProj(){ $("projName").value=curProj?curProj.name:""; $("projCur").textContent=curProj?L_(`Estás editando «${curProj.name}». Guardar con el mismo nombre lo actualiza; con otro nombre crea uno nuevo.`,`You're editing “${curProj.name}”. Saving with the same name updates it; a different name creates a new one.`):""; showSheet("sh-proj"); renderProj(); }
async function renderProj(){ const el=$("projList"); let list;
  try{ list=await DB.all(); }catch(e){ el.innerHTML=`<p class="note">${L_("Este navegador no deja guardar proyectos (¿modo privado?).","This browser can't store projects (private mode?).")}</p>`; return; }
  list.sort((a,b)=>b.t-a.t); el.innerHTML="";
  if(!list.length){ el.innerHTML=`<p class="note">${L_("Aún no tienes proyectos. Ponle nombre a tu dibujo y pulsa Guardar.","No projects yet. Name your drawing and tap Save.")}</p>`; return; }
  for(const p of list){ const card=document.createElement("div"); card.className="pcard"; const cv=document.createElement("canvas"); cv.width=p.W; cv.height=p.H;
    try{ cv.getContext("2d").putImageData(new ImageData(new Uint8ClampedArray(p.frames[0].slice(0)),p.W,p.H),0,0); }catch(e){}
    const info=document.createElement("div"); info.className="info"; info.innerHTML=`<b data-noi18n></b><small>${p.W}×${p.H} · ${p.frames.length} ${p.frames.length===1?L_("fotograma","frame"):L_("fotogramas","frames")} · ${fmtDate(p.t)}</small>`; info.querySelector("b").textContent=p.name;
    const op=document.createElement("button"); op.textContent=L_("Abrir","Open"); op.onclick=()=>{ snapshot("all"); setState(p); setCurProj({id:p.id,name:p.name}); closeSheet(); save(); toast(L_(`Abierto: ${p.name}`,`Opened: ${p.name}`)); };
    const del=document.createElement("button"); del.className="del"; del.textContent=L_("Borrar","Delete");
    del.onclick=async()=>{ if(!del.classList.contains("sure")){ del.classList.add("sure"); del.textContent=L_("¿Seguro?","Sure?"); setTimeout(()=>{ del.classList.remove("sure"); del.textContent=L_("Borrar","Delete"); },3000); return; }
      await DB.del(p.id); if(curProj&&curProj.id===p.id) setCurProj(null); toast(L_("Proyecto borrado","Project deleted")); renderProj(); };
    card.append(cv,info,op,del); el.appendChild(card); } }
$("projSave").onclick=async()=>{ const name=$("projName").value.trim()||L_("Sin título","Untitled"); const id=curProj&&curProj.name===name?curProj.id:Date.now().toString(36)+Math.random().toString(36).slice(2,6);
  try{ await DB.put({...getState(),id,name}); setCurProj({id,name}); toast(L_(`Guardado: ${name}`,`Saved: ${name}`)); openProj(); }catch(e){ toast(L_("No se pudo guardar (¿sin espacio?)","Couldn't save (out of space?)")); } };
$("menuProj").onclick=openProj;

// ---------------------------------------------------------------- plantillas
function openTpl(){ const g=$("tplGrid"); g.innerHTML="";
  const addCard=(name,draw,on)=>{ const b=document.createElement("button"); const cv=document.createElement("canvas"); draw(cv); const sp=document.createElement("span"); sp.textContent=name; b.append(cv,sp); b.onclick=on; g.appendChild(b); };
  addCard(L_("Donut rodando","Rolling donut"),cv=>{ const im=new Image(); im.onload=()=>{ cv.width=im.width; cv.height=im.height; cv.getContext("2d").drawImage(im,0,0); }; im.src="favicon.png"; },()=>{ closeSheet(); $("exDonut").click(); });
  for(const [k,t] of Object.entries(LogoKit.TEMPLATES)){ const d=t.make(); addCard(t.name,cv=>{ cv.width=d.w; cv.height=d.h; cv.getContext("2d").putImageData(new ImageData(new Uint8ClampedArray(d.frames[0].buffer.slice(0)),d.w,d.h),0,0); },()=>{
      const n=t.make(); snapshot("all"); W=n.w; H=n.h; frames=n.frames.map(f=>f.slice()); resetLayers(); cur=0; PALETTES["Plantilla"]=n.pal.map(c=>typeof c==="number"?u32ToHex(c):c); palName="Plantilla"; bgMode="t"; setCurProj(null);
      closeSheet(); renderFrames(); updBg(); fit(); save(); toast(L_(`Plantilla abierta: ${t.name}`,`Template opened: ${t.name}`)); }); }
  showSheet("sh-tpl"); }
$("menuTpl").onclick=openTpl;

