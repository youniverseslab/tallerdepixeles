/* Taller de píxeles · menú, lienzo nuevo, importar (imagen o GIF) y ejemplo */
// ---------------------------------------------------------------- menu, new canvas
function updThemeSeg(){ segSet("themeSeg",document.documentElement.dataset.theme); }
$("menuBtn").onclick=()=>{ updBg(); updThemeSeg(); showSheet("sh-menu"); };
$("themeSeg").onclick=e=>{ const b=e.target.closest("button"); if(!b) return; applyTheme(b.dataset.v); updThemeSeg(); draw(); thumbs(); };
const ASPECTS={"Cuadrado":{r:[1,1],s:[[16,16],[32,32],[64,64],[128,128],[256,256],[512,512]]},"Horizontal":{r:[16,9],s:[[64,36],[128,72],[256,144],[384,216],[512,288]]},"Vertical":{r:[9,16],s:[[36,64],[72,128],[144,256],[216,384],[288,512]]}};
let pickA="Cuadrado", pickS=[32,32];
function renderNew(){ const a=$("aspects"); a.innerHTML="";
  Object.entries(ASPECTS).forEach(([k,v])=>{ const b=document.createElement("button"); const s=34/Math.max(...v.r);
    b.innerHTML=`<i style="width:${v.r[0]*s}px;height:${v.r[1]*s}px"></i>${k}`; b.setAttribute("aria-pressed",k===pickA);
    b.onclick=()=>{ pickA=k; pickS=v.s[1]; renderNew(); }; a.appendChild(b); });
  const s=$("sizes"); s.innerHTML="";
  const list=ASPECTS[pickA].s.slice(); if(!Object.values(ASPECTS).some(a=>a.s.some(([w,h])=>w===pickS[0]&&h===pickS[1]))) list.push(pickS);
  list.forEach(([w,h])=>{ const b=document.createElement("button"); b.textContent=`${w}×${h}`; b.setAttribute("aria-pressed",w===pickS[0]&&h===pickS[1]); b.onclick=()=>{ pickS=[w,h]; renderNew(); }; s.appendChild(b); });
  $("cusW").value=pickS[0]; $("cusH").value=pickS[1]; }
$("newBtn").onclick=()=>{ renderNew(); showSheet("sh-new"); };
$("cusOk").onclick=()=>{ const w=Math.round(+$("cusW").value), h=Math.round(+$("cusH").value); if(!(w>=4&&w<=512&&h>=4&&h<=512)){ toast("Usa medidas entre 4 y 512"); return; } pickS=[w,h]; renderNew(); toast(`Tamaño ${w}×${h} elegido`); };
$("createBtn").onclick=()=>{ snapshot("all"); W=pickS[0]; H=pickS[1]; frames=[newFrame()]; resetLayers(); cur=0; closeSheet(); renderFrames(); fit(); save(); toast(`Lienzo ${W}×${H} listo`); };

// ---------------------------------------------------------------- import (image or full GIF)
$("importBtn").onclick=()=>$("importFile").click();
$("importFile").onchange=async e=>{ const file=e.target.files[0]; if(!file) return; e.target.value=""; closeSheet();
  if(file.type==="image/gif"||/\.gif$/i.test(file.name)){ try{ importGif(new Uint8Array(await file.arrayBuffer())); }catch(err){ toast("No se pudo leer ese GIF"); } return; }
  try{ const bmp=await createImageBitmap(file); const c=document.createElement("canvas"); c.width=W; c.height=H; const x=c.getContext("2d"); x.imageSmoothingEnabled=false;
    const s=Math.min(W/bmp.width,H/bmp.height), w=Math.max(1,Math.round(bmp.width*s)), h=Math.max(1,Math.round(bmp.height*s));
    x.drawImage(bmp,Math.floor((W-w)/2),Math.floor((H-h)/2),w,h); const d=new Uint32Array(x.getImageData(0,0,W,H).data.buffer);
    snapshot("px"); const f=frame(); for(let i=0;i<f.length;i++) f[i]=(d[i]>>>24)<128?0:(d[i]|0xff000000)>>>0; draw(); thumbs(); save(); toast("Imagen colocada. Pulsa Animar para darle movimiento");
  }catch(err){ toast("No se pudo leer esa imagen"); } };
function decodeGif(b){
  let p=0; const u8=()=>b[p++], u16=()=>{ const v=b[p]|b[p+1]<<8; p+=2; return v; };
  if(String.fromCharCode(b[0],b[1],b[2])!=="GIF") throw new Error("no gif"); p=6;
  const gw=u16(), gh=u16(), pk=u8(); u8(); u8();
  const table=n=>{ const t=new Uint32Array(n); for(let i=0;i<n;i++){ t[i]=mk(b[p],b[p+1],b[p+2]); p+=3; } return t; };
  const gct=pk&0x80?table(1<<((pk&7)+1)):null; const cv=new Uint32Array(gw*gh), out=[];
  let gce={disp:0,trans:-1,delay:10}, prevDisp=0, prevRect=null, saved=null;
  while(p<b.length){ const t=u8(); if(t===0x3B) break;
    if(t===0x21){ const lab=u8(); if(lab===0xF9){ u8(); const f=u8(), d=u16(), ti=u8(); u8(); gce={disp:(f>>2)&7,trans:f&1?ti:-1,delay:d||10}; } else { let n; while((n=u8())) p+=n; } continue; }
    if(t!==0x2C) break;
    const ix=u16(), iy=u16(), iw=u16(), ih=u16(), ipk=u8(); const lct=ipk&0x80?table(1<<((ipk&7)+1)):null, tb=lct||gct, inter=ipk&0x40;
    const ms=u8(); const ch=[]; let n; while((n=u8())){ ch.push(b.subarray(p,p+n)); p+=n; }
    const data=new Uint8Array(ch.reduce((a,c)=>a+c.length,0)); let o=0; for(const c of ch){ data.set(c,o); o+=c.length; }
    const idx=lzwDecode(data,ms,iw*ih);
    if(prevDisp===2&&prevRect){ const [rx,ry,rw,rh]=prevRect; for(let y=ry;y<ry+rh&&y<gh;y++) for(let x=rx;x<rx+rw&&x<gw;x++) cv[y*gw+x]=0; } else if(prevDisp===3&&saved) cv.set(saved);
    if(gce.disp===3) saved=cv.slice();
    const rows=[]; if(inter){ for(const [s0,st] of [[0,8],[4,8],[2,4],[1,2]]) for(let y=s0;y<ih;y+=st) rows.push(y); } else for(let y=0;y<ih;y++) rows.push(y);
    for(let r=0;r<ih;r++){ const y=iy+rows[r]; if(y>=gh) continue; for(let x=0;x<iw;x++){ const k=idx[r*iw+x]; if(k===gce.trans) continue; const X=ix+x; if(X<gw&&tb) cv[y*gw+X]=tb[k]; } }
    out.push({px:cv.slice(),delay:gce.delay}); prevDisp=gce.disp; prevRect=[ix,iy,iw,ih]; gce={disp:0,trans:-1,delay:10}; }
  return {w:gw,h:gh,frames:out}; }
function lzwDecode(data,ms,np){ const out=new Uint8Array(np); let op=0; const clear=1<<ms, eoi=clear+1; let size=ms+1, next=eoi+1, old=-1;
  const pre=new Int32Array(4096), suf=new Uint8Array(4096); for(let i=0;i<clear;i++){ pre[i]=-1; suf[i]=i; } let bit=0; const stk=new Uint8Array(4097);
  const read=()=>{ let v=0; for(let i=0;i<size;i++){ const by=data[bit>>3]; if(by===undefined) return eoi; v|=((by>>(bit&7))&1)<<i; bit++; } return v; };
  while(op<np){ const code=read(); if(code===eoi) break; if(code===clear){ size=ms+1; next=eoi+1; old=-1; continue; }
    if(old===-1){ out[op++]=suf[code]; old=code; continue; } let first, sp=0, k=code<next?code:old;
    while(k>=0){ stk[sp++]=suf[k]; k=pre[k]; } first=stk[sp-1]; while(sp&&op<np) out[op++]=stk[--sp]; if(code>=next&&op<np) out[op++]=first;
    if(next<4096){ pre[next]=old; suf[next]=first; next++; if(next===(1<<size)&&size<12) size++; } old=code; }
  return out; }
function blockScale(px,w,h){ for(let k=Math.min(40,w,h);k>=2;k--){ if(w%k||h%k) continue; let ok=true;
  for(let y=0;y<h&&ok;y++){ const by=y-y%k; for(let x=0;x<w;x++) if(px[y*w+x]!==px[by*w+(x-x%k)]){ ok=false; break; } } if(ok) return k; } return 1; }
function importGif(bytes){ const g=decodeGif(bytes); if(!g.frames.length){ toast("Ese GIF está vacío"); return; }
  let k=blockScale(g.frames[0].px,g.w,g.h); for(const f of g.frames.slice(1,4)) if(k>1&&blockScale(f.px,g.w,g.h)%k) k=1;
  const w=g.w/k, h=g.h/k, fk=Math.max(w,h)>256?Math.max(w,h)/256:1;
  snapshot("all"); W=Math.max(1,Math.round(w/fk)); H=Math.max(1,Math.round(h/fk));
  frames=g.frames.map(f=>{ const o=new Uint32Array(W*H); for(let y=0;y<H;y++) for(let x=0;x<W;x++){ const sx=Math.min(g.w-1,Math.floor((x+.5)*fk*k)), sy=Math.min(g.h-1,Math.floor((y+.5)*fk*k)); o[y*W+x]=f.px[sy*g.w+sx]; } return o; });
  resetLayers(); setFps(Math.round(100/(g.frames.reduce((a,f)=>a+f.delay,0)/g.frames.length))); cur=0; renderFrames(); fit(); save();
  toast(`GIF abierto: ${W}×${H}, ${frames.length} fotogramas`+(k>1?` (recuperados de ×${k})`:"")); }

// ---------------------------------------------------------------- example
$("exDonut").onclick=async()=>{ try{ const ex=await (await fetch("donut_example.json")).json();
    const bin=Uint8Array.from(atob(ex.data),c=>c.charCodeAt(0)); const idx=new Uint8Array(await new Response(new Blob([bin]).stream().pipeThrough(new DecompressionStream("deflate"))).arrayBuffer());
    const pal=[0,...ex.palette.map(hexToU32)]; PALETTES["Donut"]=ex.palette;
    snapshot("all"); W=ex.w; H=ex.h; frames=[]; for(let i=0;i<ex.frames;i++){ const f=new Uint32Array(W*H), o=i*W*H; for(let k=0;k<W*H;k++) f[k]=pal[idx[o+k]]; frames.push(f); }
    resetLayers(); cur=0; setFps(ex.fps); palName="Donut"; bgMode="c"; $("bgIn").value="#ffecd6"; setColor(pal.slice(1).reduce((a,c)=>{const[r,g]=rgb(c),[R,G]=rgb(a);return r-g>R-G?c:a;}));
    closeSheet(); renderFrames(); fit(); save(); toast("Donut abierto: pulsa ▶ para verlo rodar");
  }catch(e){ toast("No se pudo abrir el ejemplo"); } };

