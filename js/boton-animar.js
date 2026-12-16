/* Taller de píxeles · botón Animar: panel y vista previa (los movimientos están en animar.js) */
// ---------------------------------------------------------------- auto animate
let animFx="rodar", animN=12, animSp=1, animSrc=0, animOut=null, animTimer=null, animI=0;
const animCv=$("animCv"), animCtx=animCv.getContext("2d");
function renderAnimUI(){
  const ef=$("effects"); ef.innerHTML="";
  Object.entries(AutoAnim.EFFECTS).forEach(([k,v])=>{ const b=document.createElement("button");
    b.innerHTML=`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ANIM_ICONS[k]}</svg>${v.name}`;
    b.setAttribute("aria-pressed",k===animFx); b.onclick=()=>{ animFx=k; renderAnimUI(); buildAnim(); }; ef.appendChild(b); });
  const nn=$("animN"); nn.innerHTML="";
  [8,12,16,24].forEach(n=>{ const b=document.createElement("button"); b.textContent=n; b.setAttribute("aria-pressed",n===animN); b.onclick=()=>{ animN=n; renderAnimUI(); buildAnim(); }; nn.appendChild(b); });
  [...$("animSp").children].forEach(b=>b.setAttribute("aria-pressed",+b.dataset.sp===animSp));
  $("animDesc").textContent=AutoAnim.EFFECTS[animFx].desc; }
$("animSp").onclick=e=>{ const b=e.target.closest("button"); if(!b) return; animSp=+b.dataset.sp; renderAnimUI(); runAnimPreview(); };
function animFps(){ return Math.max(1,Math.min(30,Math.round(AutoAnim.EFFECTS[animFx].fps*animSp))); }
function buildAnim(){ animOut=AutoAnim.autoAnimate(frames[animSrc],W,H,animFx,animN); animI=0; runAnimPreview(); }
function runAnimPreview(){ clearInterval(animTimer); if(!animOut) return;
  animCv.width=W; animCv.height=H; const sc=Math.max(1,Math.floor(Math.min(124/H,(innerWidth-80)/W)));
  animCv.style.width=W*sc+"px"; animCv.style.height=H*sc+"px";
  const bg=bgColor(); animCv.style.background=bg?u32ToHex(bg):`repeating-conic-gradient(${CHK[0]} 0 25%, ${CHK[1]} 0 50%) 0 0/${sc*2}px ${sc*2}px`;
  const step=()=>{ animCtx.putImageData(frameImage(animOut[animI%animOut.length]),0,0); animI++; };
  step(); animTimer=setInterval(step,1000/animFps()); }
function stopAnimPreview(){ clearInterval(animTimer); animTimer=null; }
$("animBtn").onclick=()=>{ stop(); if(!AutoAnim.bbox(frame(),W,H)){ toast("Dibuja algo o abre una imagen primero"); return; }
  animSrc=cur; $("animNote").textContent=frames.length>1?`Se anima el fotograma ${cur+1} y sustituye a los ${frames.length} que hay ahora. Puedes deshacerlo.`:"Se crean los fotogramas a partir de tu dibujo. Puedes deshacerlo."; if(layers.length>1) $("animNote").textContent+=L_(` Solo se anima la capa «${layers[al].name}»; las demás se mantienen.`,` Only the “${layers[al].name}” layer moves; the others stay put.`);
  renderAnimUI(); showSheet("sh-anim"); buildAnim(); };
$("animGo").onclick=()=>{ if(!animOut) return; snapshot("all"); frames=animOut.map(f=>f.slice()); cur=0; setFps(animFps());
  closeSheet(); renderFrames(); draw(); save(); play(); toast(`Animación creada: ${frames.length} fotogramas`); };

