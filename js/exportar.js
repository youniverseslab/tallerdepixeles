/* Taller de píxeles · exportar (GIF, vídeo, PNG, tira) */
// ---------------------------------------------------------------- export
function scaleOptions(){ const m=Math.max(W,H); return [1,2,4,6,8,10,16,20].filter(s=>m*s<=2048); }
let expScale=1;
$("exportBtn").onclick=()=>{ stop(); const opts=scaleOptions(); expScale=opts.filter(s=>Math.max(W,H)*s<=1080).pop()||1; renderScale();
  const many=frames.length>1; $("expGif").disabled=$("expVid").disabled=$("expSheet").disabled=!many;
  $("expNote").textContent=many?`${frames.length} fotogramas a ${fps} fps.`:"Solo hay un fotograma: se guarda como imagen. Duplica el fotograma para animar.";
  $("pngSub").textContent=many?`Solo el fotograma ${cur+1}`:"Tu dibujo";
  if(typeof MediaRecorder==="undefined") $("vidSub").textContent="Tu navegador no graba vídeo; usa GIF";
  $("bar").hidden=true; showSheet("sh-export"); };
function renderScale(){ const el=$("scaleChips"); el.innerHTML=""; scaleOptions().forEach(s=>{ const b=document.createElement("button"); b.textContent=`${W*s}×${H*s}`; b.setAttribute("aria-pressed",s===expScale); b.onclick=()=>{ expScale=s; renderScale(); }; el.appendChild(b); }); }
function scaled(f,s,bg){ const c=document.createElement("canvas"); c.width=W*s; c.height=H*s; const x=c.getContext("2d"); off.width=W; off.height=H; octx.putImageData(frameImage(f,bg),0,0); x.imageSmoothingEnabled=false; x.drawImage(off,0,0,W*s,H*s); return c; }
function progress(p){ $("bar").hidden=false; $("barFill").style.width=Math.round(p*100)+"%"; }
const toBlob=(c,t)=>new Promise(r=>c.toBlob(r,t));
$("expPng").onclick=async()=>deliver(await toBlob(scaled(comp(cur),expScale,bgColor()),"image/png"),`pixel-art-${W}x${H}.png`,"image/png");
$("expSheet").onclick=async()=>{ const FR=compFrames(), s=expScale, c=document.createElement("canvas"); c.width=W*s*FR.length; c.height=H*s; const x=c.getContext("2d");
  FR.forEach((f,i)=>x.drawImage(scaled(f,s,bgColor()),i*W*s,0)); deliver(await toBlob(c,"image/png"),`tira-${FR.length}-fotogramas.png`,"image/png"); };
$("expGif").onclick=async()=>{ const FR=compFrames(), s=expScale, bg=bgColor(); progress(0); $("expGif").disabled=true;
  try{ const cnt=new Map(); for(const f of FR) for(const c of f){ const v=c>>>24?c:bg; cnt.set(v,(cnt.get(v)||0)+1); }
    let cols=[...cnt.keys()].filter(c=>c); const hasT=cnt.has(0); const maxC=hasT?255:256; if(cols.length>maxC){ cols.sort((a,b)=>cnt.get(b)-cnt.get(a)); cols=cols.slice(0,maxC); }
    const pal=hasT?[0,...cols]:cols, idx=new Map(pal.map((c,i)=>[c,i]));
    const near=c=>{ if(idx.has(c)) return idx.get(c); const [r,g,b]=rgb(c); let best=hasT?1:0,bd=1e9; for(let i=hasT?1:0;i<pal.length;i++){ const [R,G,B]=rgb(pal[i]); const d=(r-R)**2+(g-G)**2+(b-B)**2; if(d<bd){bd=d;best=i;} } idx.set(c,best); return best; };
    const out=new ByteOut(), GW=W*s, GH=H*s; out.str("GIF89a"); out.u16(GW); out.u16(GH); out.u8(0xF7); out.u8(0); out.u8(0);
    for(let i=0;i<256;i++){ const [r,g,b]=rgb(pal[i]||0); out.u8(r); out.u8(g); out.u8(b); }
    out.bytes([0x21,0xFF,0x0B]); out.str("NETSCAPE2.0"); out.bytes([3,1,0,0,0]); const delay=Math.max(2,Math.round(100/fps));
    for(let fi=0;fi<FR.length;fi++){ const f=FR[fi], px=new Uint8Array(GW*GH);
      for(let y=0;y<H;y++) for(let x=0;x<W;x++){ const c=f[y*W+x], v=c>>>24?c:bg, k=v?near(v):0; for(let dy=0;dy<s;dy++){ const row=(y*s+dy)*GW+x*s; px.fill(k,row,row+s); } }
      out.bytes([0x21,0xF9,4,hasT?(2<<2)|1:0,delay&255,delay>>8,0,0]); out.u8(0x2C); out.u16(0); out.u16(0); out.u16(GW); out.u16(GH); out.u8(0);
      lzw(px,8,out); progress((fi+1)/FR.length); await new Promise(r=>setTimeout(r,0)); }
    out.u8(0x3B); await deliver(new Blob([out.data()],{type:"image/gif"}),`animacion-${FR.length}f.gif`,"image/gif");
  } finally { $("expGif").disabled=false; } };
class ByteOut{ constructor(){ this.b=new Uint8Array(1<<16); this.n=0; } grow(k){ if(this.n+k>this.b.length){ let L=this.b.length; while(this.n+k>L) L*=2; const nb=new Uint8Array(L); nb.set(this.b); this.b=nb; } }
  u8(v){ this.grow(1); this.b[this.n++]=v; } u16(v){ this.u8(v&255); this.u8(v>>8&255); } bytes(a){ for(const v of a) this.u8(v); } str(s){ for(const c of s) this.u8(c.charCodeAt(0)); } data(){ return this.b.slice(0,this.n); } }
function lzw(px,ms,out){ out.u8(ms); const clear=1<<ms, eoi=clear+1; let size=ms+1, next=eoi+1, dict=new Map(); const blk=new Uint8Array(255); let bl=0, acc=0, bits=0;
  const fb=b=>{ blk[bl++]=b; if(bl===255){ out.u8(255); for(let i=0;i<255;i++) out.u8(blk[i]); bl=0; } };
  const emit=c=>{ acc|=c<<bits; bits+=size; while(bits>=8){ fb(acc&255); acc>>=8; bits-=8; } };
  emit(clear); let pre=px[0];
  for(let i=1;i<px.length;i++){ const k=px[i], key=pre<<8|k, v=dict.get(key); if(v!==undefined){ pre=v; continue; } emit(pre);
    if(next<4096){ dict.set(key,next++); if(next>(1<<size)&&size<12) size++; } else { emit(clear); dict=new Map(); size=ms+1; next=eoi+1; } pre=k; }
  emit(pre); emit(eoi); if(bits>0) fb(acc&255); if(bl){ out.u8(bl); for(let i=0;i<bl;i++) out.u8(blk[i]); } out.u8(0); }
$("expVid").onclick=async()=>{
  if(typeof MediaRecorder==="undefined"){ toast("Tu navegador no graba vídeo. Usa GIF."); return; }
  const types=["video/mp4;codecs=avc1.42E01E","video/mp4","video/webm;codecs=vp9","video/webm"], type=types.find(t=>MediaRecorder.isTypeSupported(t));
  if(!type){ toast("Tu navegador no graba vídeo. Usa GIF."); return; }
  const FR=compFrames(); const ext=type.startsWith("video/mp4")?"mp4":"webm", s=expScale, bg=bgColor()||hexToU32("#000000");
  const c=document.createElement("canvas"); c.width=W*s-(W*s)%2; c.height=H*s-(H*s)%2; const x=c.getContext("2d"); x.imageSmoothingEnabled=false;
  const imgs=FR.map(f=>scaled(f,s,bg)); const loops=Math.max(1,Math.ceil(3*fps/FR.length));
  const rec=new MediaRecorder(c.captureStream(fps),{mimeType:type,videoBitsPerSecond:8e6}); const chunks=[]; rec.ondataavailable=e=>e.data.size&&chunks.push(e.data); const done=new Promise(r=>rec.onstop=r);
  $("expVid").disabled=true; x.drawImage(imgs[0],0,0); rec.start(); const total=FR.length*loops;
  for(let i=0;i<total;i++){ x.drawImage(imgs[i%FR.length],0,0); progress((i+1)/total); await new Promise(r=>setTimeout(r,1000/fps)); }
  await new Promise(r=>setTimeout(r,120)); rec.stop(); await done; $("expVid").disabled=false;
  await deliver(new Blob(chunks,{type}),`animacion-${FR.length}f.${ext}`,type.split(";")[0]); };

// saving: Claude's downloads when present; otherwise share sheet (mobile) + download link
let lastFile=null;
async function deliver(blob,name,mime){
  try{ if(!downloads) downloads=await window.claude?.use?.("downloads"); }catch(e){ downloads=null; }
  if(downloads){ try{ await downloads.save({filename:name,data:blob}); toast("Guardado: "+name); closeSheet(); } catch(err){ toast(err&&err.code==="declined"?"Descarga cancelada":"No se pudo guardar aquí"); } return; }
  lastFile=new File([blob],name,{type:mime||blob.type});
  const url=URL.createObjectURL(blob); const a=$("saveLink"); a.href=url; a.download=name;
  const canShare=!!(navigator.canShare&&navigator.canShare({files:[lastFile]}));
  $("shareBtn").hidden=!canShare;
  $("savedNote").textContent=`${name} · ${(blob.size/1024).toFixed(0)} KB`;
  showSheet("sh-saved");
}
$("shareBtn").onclick=async()=>{ try{ await navigator.share({files:[lastFile],title:lastFile.name}); closeSheet(); }catch(e){ if(e.name!=="AbortError") toast("No se pudo compartir; usa Descargar"); } };

