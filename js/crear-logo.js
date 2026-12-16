/* Taller de píxeles · crear logo, sticker y emotes */
// ---------------------------------------------------------------- crear logo
const lg={shape:"Moneda",icon:"Corona",color:"Oro",font:"gruesa"}; let logoL=null;
const SHAPES=["Moneda","Escudo","Placa","Hexágono","Cinta","Solo texto"];
function updLogo(){ chipRow($("logoShape"),SHAPES.map(v=>[v,v]),lg.shape,v=>{ lg.shape=v; updLogo(); });
  chipRow($("logoIcon"),[["","Ninguno"],...Object.keys(LogoKit.ICONOS).map(v=>[v,v])],lg.icon,v=>{ lg.icon=v; updLogo(); });
  chipRow($("logoFont"),[["gruesa","Gruesa"],["clasica","Clásica"],["cursiva","Cursiva"],["mini","Mini"]],lg.font,v=>{ lg.font=v; updLogo(); });
  const sw=$("logoColor"); sw.innerHTML=""; Object.entries(LogoKit.PALETAS).forEach(([n,h])=>{ const b=document.createElement("button"); b.style.background=h; b.setAttribute("aria-label",n); b.title=n; b.setAttribute("aria-pressed",n===lg.color); b.onclick=()=>{ lg.color=n; updLogo(); }; sw.appendChild(b); });
  logoL=LogoKit.buildLogo({...lg,name:$("logoName").value,sub:$("logoSub").value}); previewLayer($("logoCv"),logoL,sheetW(),170);
  const fits=logoL.w<=W&&logoL.h<=H; $("logoPaste").disabled=!fits; $("logoPasteSub").textContent=fits?"Lo colocas tú arrastrándolo":`No cabe en tu lienzo de ${W}×${H} (el logo mide ${logoL.w}×${logoL.h})`; }
function swapDefault(id,es,en){ const el=$(id); if(el.value===es||el.value===en) el.value=L_(es,en); }
function openLogo(){ swapDefault("logoName","Mi canal","My channel"); stop(); if(floatL) endFloat(true); showSheet("sh-logo"); updLogo(); }
["logoName","logoSub"].forEach(id=>$(id).addEventListener("input",updLogo));
$("logoBtn").onclick=openLogo; $("menuLogo").onclick=openLogo;
$("logoGo").onclick=()=>{ snapshot("all"); W=logoL.w; H=logoL.h; frames=[logoL.px.slice()]; resetLayers(); cur=0; bgMode="t";
  PALETTES["Logo"]=LogoKit.ramp(LogoKit.hex(LogoKit.PALETAS[lg.color])).map(u32ToHex); palName="Logo";
  closeSheet(); renderFrames(); fit(); save(); toast("Logo listo. Prueba Animar → Moneda"); };
$("logoPaste").onclick=()=>{ startFloat(logoL); toast("Arrástralo y pulsa Listo"); };

// ---------------------------------------------------------------- sticker y emotes
const stk={border:1}; let stkWebpOk=null;
function updStk(){ segSet("stkBorder",stk.border); const c=LogoKit.stickerCanvas(comp(cur),W,H,stk.border,$("stkShadow").checked);
  const x=$("stkCv").getContext("2d"); x.clearRect(0,0,512,512); x.drawImage(c,0,0);
  if(stkWebpOk===null){ const t=document.createElement("canvas"); t.width=t.height=2; stkWebpOk=t.toDataURL("image/webp").startsWith("data:image/webp"); }
  $("stkWebp").hidden=!stkWebpOk; updAnimStk();
  $("stkNote").textContent=(frames.length>1?`Se usa el fotograma ${cur+1}. `:"")+(stkWebpOk?"":"Tu navegador no crea WebP: usa el PNG, las apps de stickers lo aceptan."); return c; }
$("stkBorder").onclick=e=>{ const b=e.target.closest("button"); if(!b) return; stk.border=+b.dataset.v; updStk(); };
$("stkShadow").onchange=updStk;
$("expStk").onclick=()=>{ if(!AutoAnim.bbox(comp(cur),W,H)){ toast("Este fotograma está vacío"); return; } showSheet("sh-sticker"); updStk(); };
$("stkPng").onclick=async()=>deliver(await toBlob(updStk(),"image/png"),"sticker-512.png","image/png");
$("stkWebp").onclick=async()=>{ const b=await new Promise(r=>updStk().toBlob(r,"image/webp",.9)); deliver(b,"sticker-512.webp","image/webp"); };
$("stkKit").onclick=async()=>{ const files=[]; const f=comp(cur);
  for(const [s,n] of [[28,"twitch-28.png"],[56,"twitch-56.png"],[112,"twitch-112.png"],[128,"discord-128.png"]]) files.push({name:n,blob:await toBlob(LogoKit.stickerCanvas(f,W,H,stk.border,false,s,0),"image/png")});
  files.push({name:"sticker-512.png",blob:await toBlob(LogoKit.stickerCanvas(f,W,H,stk.border,$("stkShadow").checked),"image/png")});
  deliver(await LogoKit.zip(files),"kit-emotes.zip","application/zip"); };

