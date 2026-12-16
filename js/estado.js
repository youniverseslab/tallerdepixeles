/* Taller de píxeles · estado del dibujo y hojas (paneles inferiores) */
// ---------------------------------------------------------------- state
const view=$("view"), vctx=view.getContext("2d");
let W=32,H=32, frames=[], cur=0, fps=8;
let color=hexToU32("#e0483e"), palName="Básica", custom=[];
let tool="pencil", size=1, zoom=8, panX=0, panY=0;
let playing=false, playTimer=null, playIdx=0;
const undoStack=[], redoStack=[];
let downloads=null;

function hexToU32(h){ const n=parseInt(h.slice(1),16); return (0xff<<24|(n&0xff)<<16|(n>>8&0xff)<<8|(n>>16&0xff))>>>0; }
function u32ToHex(c){ if(!(c>>>24)) return null; return "#"+[c&255,c>>8&255,c>>16&255].map(v=>v.toString(16).padStart(2,"0")).join(""); }
function rgb(c){ return [c&255,c>>8&255,c>>16&255,c>>>24]; }
function mk(r,g,b){ return (255<<24|b<<16|g<<8|r)>>>0; }

// ---------------------------------------------------------------- sheets
let openSheet=null;
function showSheet(id){ closeSheet(); $("toast").classList.remove("show"); openSheet=$(id); openSheet.classList.add("open"); $("scrim").classList.add("open"); }
function closeSheet(){ if(typeof stopAnimPreview==="function") stopAnimPreview(); if(openSheet) openSheet.classList.remove("open"); openSheet=null; $("scrim").classList.remove("open"); }
$("scrim").onclick=closeSheet;
document.querySelectorAll(".sheet").forEach(sh=>{ // swipe down to close
  let y0=null; sh.addEventListener("touchstart",e=>{ if(sh.scrollTop<=0) y0=e.touches[0].clientY; },{passive:true});
  sh.addEventListener("touchmove",e=>{ if(y0!==null && e.touches[0].clientY-y0>70){ y0=null; closeSheet(); } },{passive:true});
  sh.addEventListener("touchend",()=>y0=null);
});

