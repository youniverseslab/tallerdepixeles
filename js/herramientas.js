/* Taller de píxeles · herramientas, color y fondo */
// ---------------------------------------------------------------- tools
const TOOLS=[["pencil","Lápiz",'<path d="M4 20l1-5L16 4l4 4L9 19z"/><path d="M13 7l4 4"/>'],["eraser","Goma",'<path d="M8 20h12"/><path d="M3 15l9-9 6 6-7 7H7z"/>'],
  ["fill","Relleno",'<path d="M5 11l7-7 7 7-7 7z"/><path d="M19 15c1 1.5 2 2.7 2 4a2 2 0 0 1-4 0c0-1.3 1-2.5 2-4z"/>'],["picker","Coger",'<path d="M14 4l6 6-2 2-6-6z"/><path d="M13 9l-8 8v3h3l8-8"/>'],
  ["shapes","Formas",'<path d="M4 20L11 13"/><rect x="13" y="3" width="8" height="8" rx="1"/><circle cx="7" cy="7" r="3.5"/><path d="M15 21l3-6 3 6z"/>'],
  ["dither","Trama",'<path d="M4 4h4v4H4zM12 4h4v4h-4zM8 8h4v4H8zM16 8h4v4h-4zM4 12h4v4H4zM12 12h4v4h-4zM8 16h4v4H8zM16 16h4v4h-4z" fill="currentColor" stroke="none"/>'],
  ["shade","Sombra",'<circle cx="12" cy="12" r="8"/><path d="M12 4a8 8 0 0 1 0 16z" fill="currentColor"/>'],["select","Selección",'<path d="M4 8V4h4M16 4h4v4M20 16v4h-4M8 20H4v-4" /><path d="M11 4h2M11 20h2M4 11v2M20 11v2"/>'],["text","Texto",'<path d="M5 7V4h14v3M12 4v16M9 20h6"/>'],["move","Mover",'<path d="M12 3v18M3 12h18M12 3l-3 3M12 3l3 3M12 21l-3-3M12 21l3-3M3 12l3-3M3 12l3 3M21 12l-3-3M21 12l-3 3"/>']];
const ts=$("toolsScroll");
TOOLS.forEach(([id,label,svg])=>{ const b=document.createElement("button"); b.className="tb"; b.dataset.tool=id; b.setAttribute("aria-label",label);
  b.innerHTML=`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${svg}</svg>${label}`;
  if(id==="shapes") b.insertAdjacentHTML("beforeend",'<i class="caret"></i>');
  b.onclick=()=>setTool(id); ts.appendChild(b); });
const SHAPE_T=["line","rect","ellipse"], SHAPE_ICON={line:'<path d="M5 19L19 5"/>',rect:'<rect x="4" y="6" width="16" height="12" rx="1"/>',ellipse:'<ellipse cx="12" cy="12" rx="8" ry="7"/>'}, SHAPE_LBL={line:"Línea",rect:"Rectáng.",ellipse:"Círculo"};
let lastShape="line";
function shapeBtn(){ return ts.querySelector('[data-tool="shapes"]'); }
function setShapeBtn(t){ const b=shapeBtn(); if(!b) return; b.innerHTML=`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${SHAPE_ICON[t]}</svg>${SHAPE_LBL[t]}<i class="caret"></i>`; b.setAttribute("aria-label",L_("Formas","Shapes")); }
function openShapePop(){ const pop=$("shapePop"), b=shapeBtn(); pop.querySelectorAll("[data-shape]").forEach(o=>o.setAttribute("aria-pressed",o.dataset.shape===tool)); $("fillShapes2").checked=$("fillShapes").checked;
  pop.hidden=false; const r=b.getBoundingClientRect(), pw=pop.offsetWidth, ph=pop.offsetHeight; pop.style.left=Math.max(8,Math.min(innerWidth-pw-8,r.left+r.width/2-pw/2))+"px"; pop.style.top=(r.top-ph-8)+"px"; }
function closeShapePop(){ $("shapePop").hidden=true; }
$("shapePop").addEventListener("click",e=>{ const o=e.target.closest("[data-shape]"); if(!o) return; setTool(o.dataset.shape); closeShapePop(); });
$("fillShapes2").onchange=e=>{ $("fillShapes").checked=e.target.checked; };
document.addEventListener("pointerdown",e=>{ if($("shapePop").hidden) return; if(e.target.closest("#shapePop")||e.target.closest('[data-tool="shapes"]')) return; closeShapePop(); },true);
function setTool(t){ if(t==="text"){ openText(); return; }
  if(t==="shapes"){ if(!SHAPE_T.includes(tool)) setTool(lastShape); if($("shapePop").hidden) openShapePop(); else closeShapePop(); return; }
  if(SHAPE_T.includes(t)){ lastShape=t; setShapeBtn(t); } tool=t; if(t!=="select") clearSel(); else updSelBar(); document.querySelectorAll("[data-tool]").forEach(b=>b.setAttribute("aria-pressed",b.dataset.tool===t||(b.dataset.tool==="shapes"&&SHAPE_T.includes(t))));
  const a=ts.querySelector(`[data-tool="${SHAPE_T.includes(t)?"shapes":t}"]`); a&&a.scrollIntoView({block:"nearest",inline:"nearest"}); }
$("moreBtn").onclick=()=>showSheet("sh-more");
const sizeSeg=$("sizeSeg");
[1,2,3,4,6].forEach(s=>{ const b=document.createElement("button"); b.textContent=s+" px"; b.setAttribute("aria-label","Grosor "+s); b.onclick=()=>{ size=s; updSize(); }; sizeSeg.appendChild(b); });
function updSize(){ [...sizeSeg.children].forEach(b=>b.setAttribute("aria-pressed",parseInt(b.textContent)===size)); }
["grid","onion"].forEach(id=>$(id).addEventListener("change",()=>draw()));

// ---------------------------------------------------------------- color
function palColors(){ return palName==="Mis colores"?custom:PALETTES[palName]; }
function renderChips(){ const el=$("palChips"); el.innerHTML="";
  Object.keys(PALETTES).forEach(n=>{ const b=document.createElement("button"); b.textContent=n; b.setAttribute("aria-pressed",n===palName); b.onclick=()=>{ palName=n; renderChips(); renderPal(); save(); }; el.appendChild(b); }); }
function renderPal(){ const el=$("pal"); el.innerHTML=""; const cols=palColors();
  if(!cols.length){ el.innerHTML='<p class="note" style="grid-column:1/-1">Aún no hay colores aquí. Elige uno en «Otro color» y guárdalo.</p>'; return; }
  cols.forEach(h=>{ const b=document.createElement("button"); b.style.background=h; b.setAttribute("aria-label","Color "+h); b.setAttribute("aria-pressed",u32ToHex(color)===h.toLowerCase());
    b.onclick=()=>{ setColor(hexToU32(h)); if(tool==="eraser"||tool==="picker") setTool("pencil"); closeSheet(); }; el.appendChild(b); }); }
function setColor(c){ color=c; const h=u32ToHex(c)||"#ffffff"; $("swatch").style.background=h; $("colorIn").value=h; renderPal(); }
$("colorBtn").onclick=()=>{ renderChips(); renderPal(); showSheet("sh-color"); };
$("colorIn").oninput=e=>setColor(hexToU32(e.target.value));
$("addColor").onclick=()=>{ const h=u32ToHex(color); if(h&&!custom.includes(h)) custom.push(h); palName="Mis colores"; renderChips(); renderPal(); save(); toast("Guardado en Mis colores"); };

// ---------------------------------------------------------------- background
let bgMode="t";
function bgColor(){ return bgMode==="c"?hexToU32($("bgIn").value):0; }
function updBg(){ [...$("bgSeg").children].forEach(b=>b.setAttribute("aria-pressed",b.dataset.bg===bgMode)); $("bgRow").style.display=bgMode==="c"?"flex":"none"; draw(); thumbs(); }
$("bgSeg").onclick=e=>{ const b=e.target.closest("button"); if(!b) return; bgMode=b.dataset.bg; updBg(); save(); };
$("bgIn").oninput=()=>{ draw(); thumbs(); save(); };

