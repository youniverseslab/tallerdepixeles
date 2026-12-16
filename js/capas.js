/* Taller de píxeles · capas (interfaz), selección, copiar y pegar */
// ---------------------------------------------------------------- capas (interfaz)
const EYE='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>';
function updLayerChip(){ const t=$("layerChipTxt"); if(!t||!layers[al]) return; t.textContent=layers.length>1?`${layers[al].name} · ${al+1}/${layers.length}`:layers[al].name; }
function useLayer(i){ syncLayers(); al=i; frames=layers[al].cels; if(!layers[al].vis) layers[al].vis=true; renderFrames(); draw(); save(); renderLayers(); }
function renderLayers(){ const el=$("layerList"); el.innerHTML="";
  for(let i=layers.length-1;i>=0;i--){ const l=layers[i], row=document.createElement("div"); row.className="pcard"+(i===al?" on":"");
    const eye=document.createElement("button"); eye.className="eye"; eye.innerHTML=EYE; eye.setAttribute("aria-pressed",l.vis); eye.setAttribute("aria-label",L_("Ver u ocultar","Show or hide"));
    eye.onclick=ev=>{ ev.stopPropagation(); l.vis=!l.vis; draw(); thumbs(); save(); renderLayers(); };
    const cv=document.createElement("canvas"); cv.width=W; cv.height=H; cv.getContext("2d").putImageData(frameImage(l.cels[cur]),0,0);
    const info=document.createElement("div"); info.className="info"; info.innerHTML=`<b data-noi18n></b><small></small>`; info.querySelector("b").textContent=l.name;
    info.querySelector("small").textContent=i===al?L_("Dibujando aquí","Drawing here"):(l.vis?"":L_("Oculta","Hidden"));
    row.append(eye,cv,info); row.onclick=()=>useLayer(i); el.appendChild(row); }
  $("layerName").value=layers[al].name; $("lyUp").disabled=al>=layers.length-1; $("lyDown").disabled=al<=0; $("lyMerge").disabled=al<=0; $("lyDel").disabled=layers.length<2; $("lyNew").disabled=$("lyDup").disabled=layers.length>=8; }
function openLayers(){ stop(); if(floatL) endFloat(true); syncLayers(); renderLayers(); showSheet("sh-layers"); }
function layerChange(fn){ snapshot("all"); fn(); frames=layers[al].cels; renderFrames(); draw(); save(); renderLayers(); }
$("layerChip").onclick=openLayers;
$("lyNew").onclick=()=>layerChange(()=>{ layers.splice(al+1,0,{name:layerName(layers.length+1),vis:true,cels:frames.map(()=>newFrame())}); al++; });
$("lyDup").onclick=()=>layerChange(()=>{ const l=layers[al]; layers.splice(al+1,0,{name:l.name+L_(" copia"," copy"),vis:true,cels:l.cels.map(f=>f.slice())}); al++; });
$("lyDel").onclick=()=>{ if(layers.length<2) return; layerChange(()=>{ layers.splice(al,1); al=Math.max(0,al-1); }); toast(L_("Capa borrada. Puedes deshacerlo","Layer deleted. You can undo")); };
$("lyUp").onclick=()=>layerChange(()=>{ if(al<layers.length-1){ [layers[al],layers[al+1]]=[layers[al+1],layers[al]]; al++; } });
$("lyDown").onclick=()=>layerChange(()=>{ if(al>0){ [layers[al],layers[al-1]]=[layers[al-1],layers[al]]; al--; } });
$("lyMerge").onclick=()=>layerChange(()=>{ if(al<1) return; const top=layers[al], bot=layers[al-1]; if(top.vis) bot.cels.forEach((c,i)=>{ const t=top.cels[i]; for(let k=0;k<c.length;k++) if(t[k]>>>24) c[k]=t[k]; }); layers.splice(al,1); al--; });
$("layerName").oninput=e=>{ layers[al].name=e.target.value||layerName(al+1); updLayerChip(); save(); const b=$("layerList").querySelector(".pcard.on b"); if(b) b.textContent=layers[al].name; };

// ---------------------------------------------------------------- selección, copiar y pegar
let sel=null, clip=null;
function selRect(){ if(!sel) return null; const x0=Math.max(0,Math.min(sel.x0,sel.x1)), x1=Math.min(W-1,Math.max(sel.x0,sel.x1)), y0=Math.max(0,Math.min(sel.y0,sel.y1)), y1=Math.min(H-1,Math.max(sel.y0,sel.y1)); return x1<x0||y1<y0?null:{x0,y0,w:x1-x0+1,h:y1-y0+1}; }
function clearSel(){ sel=null; updSelBar(); if(typeof draw==="function") draw(); }
function updSelBar(){ const has=!!selRect(), show=tool==="select"&&(has||clip)&&!floatL; $("selBar").hidden=!show;
  ["selCopy","selCut","selMove","selDel"].forEach(id=>$(id).hidden=!has); $("selPaste").hidden=!clip; }
function grab(clear){ const r=selRect(); if(!r) return null; const f=frame(), px=new Uint32Array(r.w*r.h);
  for(let y=0;y<r.h;y++) for(let x=0;x<r.w;x++){ const k=(y+r.y0)*W+x+r.x0; px[y*r.w+x]=f[k]; if(clear) f[k]=0; } return {px,w:r.w,h:r.h,x:r.x0,y:r.y0}; }
$("selCopy").onclick=()=>{ clip=grab(false); updSelBar(); toast(L_("Copiado. Pulsa Pegar (también en otro fotograma)","Copied. Tap Paste (works on other frames too)")); };
$("selCut").onclick=()=>{ snapshot("px"); clip=grab(true); draw(); thumbs(); save(); updSelBar(); toast(L_("Cortado. Pulsa Pegar para ponerlo donde quieras","Cut. Tap Paste to put it anywhere")); };
$("selMove").onclick=()=>{ snapshot("px"); const g=grab(true); clip=g; sel=null; startFloat(g,g.x,g.y,true); };
$("selDel").onclick=()=>{ snapshot("px"); grab(true); draw(); thumbs(); save(); toast(L_("Borrado","Deleted")); };
$("selPaste").onclick=()=>{ if(!clip) return; const r=selRect(); startFloat(clip,r?r.x0:clip.x,r?r.y0:clip.y); };
$("selNo").onclick=()=>{ clearSel(); };
$("floatFlip").onclick=()=>{ if(!floatL) return; const {w,h,px}=floatL, o=new Uint32Array(w*h); for(let y=0;y<h;y++) for(let x=0;x<w;x++) o[y*w+x]=px[y*w+w-1-x]; floatL.px=o; draw(); };
document.addEventListener("keydown",e=>{ if(e.target.closest("input,textarea,select")) return; const k=e.key.toLowerCase(), mod=e.ctrlKey||e.metaKey;
  if(mod&&k==="c"&&selRect()){ e.preventDefault(); $("selCopy").click(); } else if(mod&&k==="x"&&selRect()){ e.preventDefault(); $("selCut").click(); }
  else if(mod&&k==="v"&&clip){ e.preventDefault(); if(tool!=="select") setTool("select"); $("selPaste").click(); }
  else if((k==="delete"||k==="backspace")&&selRect()&&!floatL){ e.preventDefault(); $("selDel").click(); } });

