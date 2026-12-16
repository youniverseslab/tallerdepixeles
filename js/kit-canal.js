/* Taller de píxeles · kit de canal y stickers animados */
// ---------------------------------------------------------------- kit de canal
const kit={pattern:"ninguno",style:"radial",font:"gruesa",init:false}; let kitRes=null, kitT=null;
const KIT_BGS=["#0e3b29","#24140a","#1a2c70","#43186a","#6e1222","#1c2233","#3a0c26","#0d4f2a"];
function domColor(f){ const m=new Map(); for(const c of f) if(c>>>24) m.set(c,(m.get(c)||0)+1); let best=0,bn=0; for(const [c,n] of m) if(n>bn){ bn=n; best=c; } return best; }
function kitControls(){ chipRow($("kitPattern"),[["ninguno",L_("Ninguno","None")],["cuadros",L_("Cuadros","Checks")],["puntos",L_("Puntos","Dots")],["rayas",L_("Rayas","Stripes")]],kit.pattern,v=>{ kit.pattern=v; openKitRender(); });
  chipRow($("kitFont"),[["gruesa",L_("Gruesa","Bold")],["clasica",L_("Clásica","Classic")],["cursiva",L_("Cursiva","Italic")],["mini","Mini"]],kit.font,v=>{ kit.font=v; openKitRender(); });
  segSet("kitStyle",kit.style); const sw=$("kitBgSw"); sw.innerHTML="";
  KIT_BGS.forEach(h=>{ const b=document.createElement("button"); b.style.background=h; b.setAttribute("aria-label",h); b.setAttribute("aria-pressed",$("kitBg").value.toLowerCase()===h); b.onclick=()=>{ $("kitBg").value=h; openKitRender(); }; sw.appendChild(b); }); }
function openKit(){ if(!AutoAnim.bbox(comp(cur),W,H)){ toast(L_("Este fotograma está vacío","This frame is empty")); return; }
  if(!kit.init){ kit.init=true; $("kitBg").value=bgMode==="c"?$("bgIn").value:u32ToHex(LogoKit.darken(domColor(comp(cur))||hexToU32("#334455"),.62)); }
  showSheet("sh-kit"); openKitRender(); }
function kitOpts(){ return {bg:hexToU32($("kitBg").value),bgStyle:kit.style,pattern:kit.pattern,glow:$("kitGlow").checked,name:$("kitName").value,nameColor:hexToU32($("kitNameColor").value),font:kit.font}; }
function openKitRender(){ kitControls(); clearTimeout(kitT); kitT=setTimeout(()=>{ kitRes=LogoKit.channelKit({px:comp(cur),w:W,h:H},kitOpts());
    const b=$("kitBanner").getContext("2d"); b.imageSmoothingEnabled=true; b.drawImage(kitRes.banner,0,0,640,360); const p=$("kitProfile").getContext("2d"); p.drawImage(kitRes.perfil,0,0,176,176); },60); }
$("kitStyle").onclick=e=>{ const b=e.target.closest("button"); if(!b) return; kit.style=b.dataset.v; openKitRender(); };
$("kitGlow").onchange=openKitRender;
["kitName","kitBg","kitNameColor"].forEach(id=>$(id).addEventListener("input",openKitRender));
$("expKit").onclick=openKit;
$("kitBannerBtn").onclick=async()=>{ if(kitRes) deliver(await toBlob(kitRes.banner,"image/png"),"banner-2560x1440.png","image/png"); };
$("kitProfileBtn").onclick=async()=>{ if(kitRes) deliver(await toBlob(kitRes.perfil,"image/png"),"perfil-800x800.png","image/png"); };
$("kitZip").onclick=async()=>{ if(!kitRes) return; const z=await LogoKit.zip([{name:"perfil-800x800.png",blob:await toBlob(kitRes.perfil,"image/png")},{name:"youtube-banner-2560x1440.png",blob:await toBlob(kitRes.banner,"image/png")},{name:"x-cabecera-1500x500.png",blob:await toBlob(kitRes.x,"image/png")},{name:"twitch-banner-1200x480.png",blob:await toBlob(kitRes.twitch,"image/png")},{name:"marca-de-agua-150x150.png",blob:await toBlob(kitRes.marca,"image/png")}]);
  deliver(z,"kit-de-canal.zip","application/zip"); };

// ---------------------------------------------------------------- stickers animados
function animStickerCanvases(size){ const FR=compFrames(), crop=LogoKit.unionCrop(FR,W,H,stk.border); return FR.map(f=>LogoKit.stickerCanvas(f,W,H,stk.border,$("stkShadow").checked,size,Math.round(size/32),crop)); }
function canVp9(){ return typeof MediaRecorder!=="undefined"&&MediaRecorder.isTypeSupported&&MediaRecorder.isTypeSupported("video/webm;codecs=vp9"); }
function updAnimStk(){ const many=frames.length>1; $("stkAnimWa").hidden=!(many&&stkWebpOk); $("stkAnimTg").hidden=!(many&&canVp9()); }
$("stkAnimWa").onclick=async()=>{ const btn=$("stkAnimWa"); btn.disabled=true; toast(L_("Creando sticker animado…","Making animated sticker…"));
  try{ const cs=animStickerCanvases(512); let blob=null; for(const q of [.8,.6,.45,.3]){ blob=await LogoKit.animWebp(cs,1000/fps,q); if(blob.size<=500*1024) break; }
    if(blob.size>500*1024) toast(L_("Pesa más de 500 KB: WhatsApp puede rechazarlo. Prueba con menos fotogramas","Over 500 KB: WhatsApp may reject it. Try fewer frames"));
    await deliver(blob,"sticker-animado-512.webp","image/webp"); }catch(e){ toast(L_("Tu navegador no puede crear WebP animado","Your browser can't make animated WebP")); } finally{ btn.disabled=false; } };
$("stkAnimTg").onclick=async()=>{ const btn=$("stkAnimTg"); btn.disabled=true;
  try{ const cs=animStickerCanvases(512), c=document.createElement("canvas"); c.width=c.height=512; const x=c.getContext("2d");
    const per=1000/fps, cycle=frames.length*per, total=Math.min(2900,Math.max(cycle,Math.floor(2900/cycle)*cycle)), n=Math.max(1,Math.floor(total/per));
    const rec=new MediaRecorder(c.captureStream(fps),{mimeType:"video/webm;codecs=vp9",videoBitsPerSecond:550000}), chunks=[]; rec.ondataavailable=e=>e.data.size&&chunks.push(e.data); const done=new Promise(r=>rec.onstop=r);
    x.clearRect(0,0,512,512); x.drawImage(cs[0],0,0); rec.start();
    for(let i=0;i<n;i++){ x.clearRect(0,0,512,512); x.drawImage(cs[i%cs.length],0,0); progressStk((i+1)/n); await new Promise(r=>setTimeout(r,per)); }
    await new Promise(r=>setTimeout(r,60)); rec.stop(); await done;
    if(cycle>3000) toast(L_("Telegram solo admite 3 segundos: se ha recortado","Telegram allows 3 seconds max: it was trimmed"));
    await deliver(new Blob(chunks,{type:"video/webm"}),"sticker-telegram-512.webm","video/webm"); }catch(e){ toast(L_("No se pudo grabar el vídeo","Couldn't record the video")); } finally{ btn.disabled=false; } };
function progressStk(p){ $("stkNote").textContent=L_(`Grabando… ${Math.round(p*100)} %`,`Recording… ${Math.round(p*100)}%`); }

