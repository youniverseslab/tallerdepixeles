/* Taller de píxeles · capa flotante (texto y logos), texto y efectos */
// ---------------------------------------------------------------- floating layer (texto y logos que se colocan arrastrando)
let floatL=null;
function pasteLayer(f,L){ for(let y=0;y<L.h;y++){ const Y=y+L.y; if(Y<0||Y>=H) continue; for(let x=0;x<L.w;x++){ const X=x+L.x; if(X<0||X>=W) continue; const c=L.px[y*L.w+x]; if(c>>>24) f[Y*W+X]=c; } } }
function startFloat(L,x,y,moving){ stop(); closeSheet(); floatL={px:L.px.slice(),w:L.w,h:L.h,x:x??Math.floor((W-L.w)/2),y:y??Math.floor((H-L.h)/2),moving:!!moving}; $("floatBar").hidden=false; $("floatAll").hidden=frames.length<2||!!moving; $("selBar").hidden=true; draw(); }
function endFloat(cancel){ const f=floatL; floatL=null; $("floatBar").hidden=true; if(cancel&&f&&f.moving){ restore(undoStack,redoStack); redoStack.pop(); updUndo(); } draw(); thumbs(); save(); if(typeof updSelBar==="function") updSelBar(); }
$("floatNo").onclick=()=>endFloat(true);
$("floatOk").onclick=()=>{ if(!floatL.moving) snapshot("px"); pasteLayer(frame(),floatL); endFloat(); toast("Colocado. Puedes deshacerlo"); };
$("floatAll").onclick=()=>{ snapshot("all"); frames.forEach(f=>pasteLayer(f,floatL)); endFloat(); toast(`Colocado en los ${frames.length} fotogramas`); };
function previewLayer(cv,L,maxW,maxH){ cv.width=L.w; cv.height=L.h; const s=Math.max(1,Math.floor(Math.min(maxW/L.w,maxH/L.h))); cv.style.width=L.w*Math.min(s,Math.max(1,maxW/L.w))+"px"; cv.style.width=Math.min(maxW,L.w*s)+"px"; cv.style.height="auto";
  cv.getContext("2d").putImageData(new ImageData(new Uint8ClampedArray(L.px.buffer.slice(0)),L.w,L.h),0,0); }
function sheetW(){ return Math.min(600,innerWidth)-60; }
function chipRow(el,items,cur,on){ el.innerHTML=""; items.forEach(([v,label])=>{ const b=document.createElement("button"); b.textContent=label; b.setAttribute("aria-pressed",v===cur); b.onclick=()=>on(v); el.appendChild(b); }); }
function segSet(id,v){ [...$(id).children].forEach(b=>b.setAttribute("aria-pressed",b.dataset.v===String(v))); }

// ---------------------------------------------------------------- texto
const txt={font:"gruesa",size:1,fill:"degradado"};
function txtLayer(){ return LogoKit.styledText($("txtIn").value||" ",txt.font,txt.size,{color:hexToU32($("txtColor").value),fill:txt.fill,outline:$("txtOutline").checked?hexToU32($("txtOutColor").value):null,shadow:$("txtShadow").checked}); }
function updTxt(){ chipRow($("txtFont"),Object.entries(LogoKit.FONTS),txt.font,v=>{ txt.font=v; updTxt(); });
  chipRow($("txtSize"),[[1,"×1"],[2,"×2"],[3,"×3"],[4,"×4"]],txt.size,v=>{ txt.size=v; updTxt(); });
  segSet("txtFill",txt.fill); $("txtOutRow").style.display=$("txtOutline").checked?"flex":"none";
  const L=txtLayer(); previewLayer($("txtCv"),L,sheetW(),110); }
function openText(){ swapDefault("txtIn","Hola","Hello"); stop(); if(floatL) endFloat(true); const h=u32ToHex(color); if(h) $("txtColor").value=h; showSheet("sh-text"); updTxt(); }
["txtIn","txtColor","txtOutColor"].forEach(id=>$(id).addEventListener("input",updTxt));
["txtOutline","txtShadow"].forEach(id=>$(id).addEventListener("change",updTxt));
$("txtFill").onclick=e=>{ const b=e.target.closest("button"); if(!b) return; txt.fill=b.dataset.v; updTxt(); };
$("txtGo").onclick=()=>{ if(!$("txtIn").value.trim()){ toast("Escribe algo primero"); return; } const L=txtLayer(); startFloat(L);
  toast(L.w>W||L.h>H?"El texto no cabe entero: prueba un tamaño menor o la letra Mini":"Arrástralo y pulsa Listo"); };

// ---------------------------------------------------------------- efectos
const FXLIST=[["contorno","Contorno",'<rect x="5" y="5" width="14" height="14" rx="3"/><rect x="9" y="9" width="6" height="6" fill="currentColor"/>'],
  ["sombra","Sombra",'<rect x="4" y="4" width="12" height="12" rx="2"/><path d="M8 20h12V8" />'],
  ["relieve","Relieve 3D",'<path d="M4 8l8-4 8 4v8l-8 4-8-4z"/><path d="M4 8l8 4 8-4M12 12v8"/>'],
  ["brillo","Brillo",'<circle cx="12" cy="12" r="8"/><path d="M8 13l5-5M10 16l6-6"/>'],
  ["degradado","Degradado",'<rect x="5" y="4" width="14" height="16" rx="2"/><path d="M5 9h14M5 14h14"/>'],
  ["sticker","Pegatina",'<path d="M4 4h16v10l-6 6H4z"/><path d="M14 20v-6h6"/>'],
  ["quitarFondo","Quitar fondo",'<rect x="4" y="4" width="16" height="16" rx="2" stroke-dasharray="3 3"/><circle cx="12" cy="12" r="4"/>'],
  ["pocosColores","8 colores",'<circle cx="8" cy="8" r="3"/><circle cx="16" cy="8" r="3"/><circle cx="8" cy="16" r="3"/><circle cx="16" cy="16" r="3"/>'],
  ["espejo","Espejo",'<path d="M12 3v18"/><path d="M8 7l-4 5 4 5zM16 7l4 5-4 5z"/>']];
let fxScope="one";
function updFxPrev(){ previewLayer($("fxCv"),{px:frame(),w:W,h:H},sheetW(),120); $("fxCv").style.background=bgColor()?u32ToHex(bgColor()):`repeating-conic-gradient(${CHK[0]} 0 25%, ${CHK[1]} 0 50%) 0 0/12px 12px`; }
function openFx(){ stop(); if(floatL) endFloat(true); const g=$("fxGrid"); g.innerHTML="";
  FXLIST.forEach(([k,label,svg])=>{ const b=document.createElement("button"); b.innerHTML=`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${svg}</svg>${label}`; b.onclick=()=>applyFx(k,label); g.appendChild(b); });
  $("fxScopeRow").style.display=frames.length>1?"block":"none"; if(frames.length<2) fxScope="one"; segSet("fxScope",fxScope); showSheet("sh-fx"); updFxPrev(); }
$("fxScope").onclick=e=>{ const b=e.target.closest("button"); if(!b) return; fxScope=b.dataset.v; segSet("fxScope",fxScope); };
function applyFx(k,label){ if(!frames.some(f=>AutoAnim.bbox(f,W,H))){ toast("Dibuja algo o abre una imagen primero"); return; }
  const c=hexToU32($("fxColor").value), arg=k==="contorno"||k==="sombra"?c:k==="sticker"?1:k==="pocosColores"?8:undefined;
  if(fxScope==="all"&&frames.length>1){ snapshot("all"); frames=frames.map(f=>LogoKit.FX[k](f,W,H,arg)); renderFrames(); }
  else { snapshot("px"); frames[cur]=LogoKit.FX[k](frame(),W,H,arg); thumbs(); }
  draw(); save(); updFxPrev(); toast(label+" aplicado. Puedes deshacerlo"); }
$("fxBtn").onclick=openFx;

