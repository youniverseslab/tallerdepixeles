/* Taller de píxeles · tutoriales y pantalla de bienvenida (los textos están en tutorials.js) */
// ---------------------------------------------------------------- tutoriales y bienvenida
const TRY={new:()=>{ closeSheet(); $("newBtn").click(); }, tools:()=>{ closeSheet(); showSheet("sh-more"); }, color:()=>{ closeSheet(); $("colorBtn").click(); }, frames:()=>{ closeSheet(); $("dupFrame").scrollIntoView({inline:"center"}); toast(L_("Pulsa Duplicar para crear el siguiente fotograma","Tap Duplicate to make the next frame")); },
  anim:()=>{ closeSheet(); $("animBtn").click(); }, logo:()=>openLogo(), text:()=>openText(), fx:()=>openFx(), tpl:()=>openTpl(), import:()=>{ closeSheet(); $("importFile").click(); }, export:()=>{ closeSheet(); $("exportBtn").click(); },
  sticker:()=>{ closeSheet(); $("exportBtn").click(); $("expStk").click(); }, kit:()=>openKit(), proj:()=>openProj(), share:()=>$("menuShare").click(), app:()=>{ closeSheet(); $("menuBtn").click(); },
  select:()=>{ closeSheet(); setTool("select"); toast(L_("Arrastra sobre el dibujo para seleccionar","Drag over the drawing to select")); }, layers:()=>openLayers(),
  install:()=>{ if(installEv) $("menuInstall").click(); else toast(L_("Ábrela desde Chrome (Android) o Safari (iPhone) con la web publicada","Open it in Chrome (Android) or Safari (iPhone) on the published site")); }};
function openTut(){ const el=$("tutList"); el.innerHTML=""; const en=window.I18N&&I18N.lang==="en";
  TUTORIALS.forEach(t=>{ const [title,html]=en?t.en:t.es; const d=document.createElement("details"); d.setAttribute("data-noi18n","");
    d.innerHTML=`<summary></summary>${html}`; d.querySelector("summary").textContent=title; const b=document.createElement("button"); b.className="pill soft"; b.textContent=en?"Try it":"Pruébalo"; b.onclick=()=>TRY[t.go]&&TRY[t.go](); d.appendChild(b); el.appendChild(d); });
  showSheet("sh-tut"); }
$("menuTut").onclick=openTut;
window.addEventListener("langchange",()=>{ const id=openSheet&&openSheet.id; if(id==="sh-tut") openTut(); else if(id==="sh-proj") openProj(); else if(id==="sh-kit") openKitRender(); });
function maybeWelcome(){ let seen=false; try{ seen=!!localStorage.getItem("pixeles-bienvenida"); localStorage.setItem("pixeles-bienvenida","1"); }catch(e){}
  if(seen||frames.length>1||frames.some(f=>AutoAnim.bbox(f,W,H))) return; showSheet("sh-welcome"); }
$("wDraw").onclick=()=>{ closeSheet(); $("newBtn").click(); }; $("wTpl").onclick=openTpl; $("wLogo").onclick=openLogo; $("wTut").onclick=openTut;

