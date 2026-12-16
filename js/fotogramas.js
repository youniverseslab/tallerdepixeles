/* Taller de píxeles · fotogramas, deshacer y reproducción */
// ---------------------------------------------------------------- frames & undo
function newFrame(){ return new Uint32Array(W*H); }
function frame(){ return frames[cur]; }
// capas: layers[0] es la de abajo. "frames" siempre apunta a los fotogramas de la capa activa.
let layers=[], al=0;
function layerName(n){ return L_("Capa ","Layer ")+n; }
function resetLayers(){ layers=[{name:layerName(1),vis:true,cels:frames}]; al=0; }
function syncLayers(){ if(!layers[al]){ resetLayers(); return; } layers[al].cels=frames; const n=frames.length;
  layers=layers.filter(l=>l===layers[al]||(l.cels[0]&&l.cels[0].length===W*H)); al=Math.max(0,layers.findIndex(l=>l.cels===frames));
  for(const l of layers){ if(l.cels===frames||l.cels.length===n) continue; const o=l.cels; l.cels=Array.from({length:n},(_,i)=>(o[i%o.length]).slice()); } }
function comp(i,activeCel){ if(layers.length<=1&&!activeCel) return (layers[0]&&!layers[0].vis)?new Uint32Array(W*H):frames[i];
  const out=new Uint32Array(W*H); layers.forEach((l,li)=>{ if(!l.vis) return; const c=li===al&&activeCel?activeCel:l.cels[i]; if(!c) return; for(let k=0;k<c.length;k++) if(c[k]>>>24) out[k]=c[k]; }); return out; }
function compFrames(){ return frames.map((_,i)=>comp(i)); }
function cloneLayers(){ return layers.map(l=>({name:l.name,vis:l.vis,cels:l.cels.map(f=>f.slice())})); }
function snapshot(kind){ syncLayers(); undoStack.push(kind==="px"?{kind,i:cur,li:al,data:frames[cur].slice()}:{kind,cur,W,H,al,layers:cloneLayers()});
  if(undoStack.length>100) undoStack.shift(); redoStack.length=0; updUndo(); }
function restore(from,to){ const e=from.pop(); if(!e) return;
  syncLayers();
  if(e.kind==="px"){ const L=layers[e.li]||layers[al]; to.push({kind:"px",i:e.i,li:e.li,data:L.cels[e.i].slice()}); L.cels[e.i]=e.data; al=layers.indexOf(L); frames=L.cels; cur=e.i; }
  else { to.push({kind:"all",cur,W,H,al,layers:cloneLayers()}); const sized=(e.W!==W||e.H!==H); W=e.W; H=e.H; layers=e.layers; al=Math.min(e.al||0,layers.length-1); frames=layers[al].cels; cur=Math.min(e.cur,frames.length-1); if(sized) fit(); }
  updUndo(); renderFrames(); draw(); save(); }
function updUndo(){ $("undoBtn").disabled=!undoStack.length; $("redoBtn").disabled=!redoStack.length; }
$("undoBtn").onclick=()=>restore(undoStack,redoStack);
$("redoBtn").onclick=()=>restore(redoStack,undoStack);
$("addFrame").onclick=()=>{ snapshot("all"); layers.forEach(l=>l.cels.splice(cur+1,0,newFrame())); cur++; renderFrames(); draw(); save(); };
$("dupFrame").onclick=()=>{ snapshot("all"); layers.forEach(l=>l.cels.splice(cur+1,0,l.cels[cur].slice())); cur++; renderFrames(); draw(); save(); toast("Fotograma "+(cur+1)+" creado"); };
$("delFrame").onclick=()=>{ snapshot("all"); if(frames.length===1) frames[0]=newFrame(); else { layers.forEach(l=>l.cels.splice(cur,1)); cur=Math.max(0,cur-1); } renderFrames(); draw(); save(); };
$("leftFrame").onclick=()=>{ if(cur<1) return; snapshot("all"); layers.forEach(l=>{ const c=l.cels; [c[cur-1],c[cur]]=[c[cur],c[cur-1]]; }); cur--; renderFrames(); draw(); save(); };
$("rightFrame").onclick=()=>{ if(cur>=frames.length-1) return; snapshot("all"); layers.forEach(l=>{ const c=l.cels; [c[cur+1],c[cur]]=[c[cur],c[cur+1]]; }); cur++; renderFrames(); draw(); save(); };
$("fpsDown").onclick=()=>setFps(fps-1); $("fpsUp").onclick=()=>setFps(fps+1);
function setFps(v){ fps=Math.max(1,Math.min(30,v)); $("fpsLbl").textContent=fps+" fps"; updMeta(); save(); }

const thumbC=[];
function renderFrames(){ syncLayers(); updLayerChip(); const el=$("frames"); el.innerHTML=""; thumbC.length=0;
  frames.forEach((f,i)=>{ const b=document.createElement("button"); b.className="fr"; b.setAttribute("aria-label","Fotograma "+(i+1)); b.setAttribute("aria-current",i===cur);
    const c=document.createElement("canvas"); c.width=W; c.height=H; c.style.width=Math.max(24,Math.round(44*W/H))+"px"; b.appendChild(c);
    const s=document.createElement("span"); s.textContent=i+1; b.appendChild(s);
    b.onclick=()=>{ stop(); cur=i; renderFrames(); draw(); };
    el.appendChild(b); thumbC.push(c); });
  thumbs(); updMeta(); const a=el.children[cur]; a&&a.scrollIntoView({block:"nearest",inline:"nearest"}); }
function frameImage(f,bg){ const id=new ImageData(W,H); const d=new Uint32Array(id.data.buffer); if(bg){ for(let i=0;i<f.length;i++) d[i]=f[i]>>>24?f[i]:bg; } else d.set(f); return id; }
let tp=false; function thumbs(){ if(tp) return; tp=true; requestAnimationFrame(()=>{ tp=false; const bg=bgColor(); frames.forEach((f,i)=>{ const c=thumbC[i]; c&&c.getContext("2d").putImageData(frameImage(comp(i),bg),0,0); }); }); }
function updMeta(){ $("meta").textContent=`${W}×${H} · ${frames.length} ${frames.length===1?"fotograma":"fotogramas"}${frames.length>1?" · "+fps+" fps":""}`; }

// ---------------------------------------------------------------- playback
const PLAY='<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>', PAUSE='<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
$("playBtn").onclick=()=>playing?stop():play();
function play(){ if(frames.length<2){ toast("Pulsa Duplicar para empezar a animar"); return; } playing=true; playIdx=cur; $("playBtn").innerHTML=PAUSE; $("playBtn").setAttribute("aria-label","Pausa");
  const tick=()=>{ playIdx=(playIdx+1)%frames.length; draw(playIdx); playTimer=setTimeout(tick,1000/fps); }; tick(); }
function stop(){ if(!playing) return; playing=false; clearTimeout(playTimer); $("playBtn").innerHTML=PLAY; $("playBtn").setAttribute("aria-label","Reproducir"); draw(); }

