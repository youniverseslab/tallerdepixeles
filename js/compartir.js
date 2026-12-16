/* Taller de píxeles · compartir para remezclar e instalar como app */
// ---------------------------------------------------------------- compartir para remezclar
const b64u={ enc(u8){ let s=""; for(let i=0;i<u8.length;i+=8192) s+=String.fromCharCode.apply(null,u8.subarray(i,i+8192)); return btoa(s).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,""); },
  dec(str){ const s=atob(str.replace(/-/g,"+").replace(/_/g,"/")); const u=new Uint8Array(s.length); for(let i=0;i<s.length;i++) u[i]=s.charCodeAt(i); return u; } };
async function zipStream(u8,mode){ const st=new Blob([u8]).stream().pipeThrough(mode==="c"?new CompressionStream("deflate"):new DecompressionStream("deflate")); return new Uint8Array(await new Response(st).arrayBuffer()); }
async function encodeShare(){ const pal=[0], map=new Map([[0,0]]), idx=new Uint8Array(frames.length*W*H); let k=0;
  for(const f of compFrames()) for(const c0 of f){ const c=c0>>>24?(c0|0xff000000)>>>0:0; let i=map.get(c); if(i===undefined){ if(pal.length>=256) return null; i=pal.length; pal.push(c); map.set(c,i); } idx[k++]=i; }
  const head=new TextEncoder().encode(JSON.stringify({v:1,W,H,fps,n:frames.length,bg:bgMode==="c"?$("bgIn").value:null,pal:pal.slice(1).map(u32ToHex)}));
  const all=new Uint8Array(4+head.length+idx.length); new DataView(all.buffer).setUint32(0,head.length); all.set(head,4); all.set(idx,4+head.length); return b64u.enc(await zipStream(all,"c")); }
async function decodeShare(str){ const all=await zipStream(b64u.dec(str),"d"); const hl=new DataView(all.buffer).getUint32(0); const h=JSON.parse(new TextDecoder().decode(all.subarray(4,4+hl))); const idx=all.subarray(4+hl);
  const pal=[0,...h.pal.map(hexToU32)], fr=[]; for(let i=0;i<h.n;i++){ const f=new Uint32Array(h.W*h.H); for(let j=0;j<f.length;j++) f[j]=pal[idx[i*h.W*h.H+j]]; fr.push(f); } return {h,fr}; }
let inFrame=false; try{ inFrame=window.top!==window; }catch(e){ inFrame=true; }
$("menuShare").onclick=async()=>{ if(typeof CompressionStream==="undefined"){ toast(L_("Tu navegador no puede crear enlaces","Your browser can't create links")); return; }
  const data=await encodeShare(); if(!data){ toast(L_("Demasiados colores para un enlace: usa Efectos → 8 colores","Too many colours for a link: use Effects → 8 colours")); return; }
  const url=location.href.split("#")[0]+"#d="+data; $("shareUrl").value=url;
  $("shareNote").textContent=(url.length>30000?L_("El enlace es muy largo; algunos chats lo cortan. Para dibujos grandes comparte el GIF. ","This link is very long and some chats cut it. For big drawings share the GIF. "):"")+(inFrame?L_("Aquí dentro de Claude el enlace es solo de prueba: funcionará cuando la web esté publicada (por ejemplo en Netlify).","Inside Claude this link is only for testing: it works once the site is published (e.g. on Netlify)."):"");
  $("shareSend").hidden=!navigator.share; showSheet("sh-share"); };
$("shareCopy").onclick=async()=>{ try{ await navigator.clipboard.writeText($("shareUrl").value); toast(L_("Enlace copiado","Link copied")); }catch(e){ $("shareUrl").select(); toast(L_("Selecciona y copia el enlace","Select and copy the link")); } };
$("shareSend").onclick=async()=>{ try{ await navigator.share({title:L_("Mi pixel art","My pixel art"),text:L_("Mira mi dibujo y haz tu versión:","Check out my drawing and remix it:"),url:$("shareUrl").value}); }catch(e){} };
async function openShared(){ const m=/#d=([A-Za-z0-9_-]+)/.exec(location.hash); if(!m) return false;
  try{ const {h,fr}=await decodeShare(m[1]);
    if(frames.some(f=>AutoAnim.bbox(f,W,H))){ try{ await DB.put({...getState(),id:"auto-"+Date.now().toString(36),name:L_("Copia de seguridad ","Backup ")+fmtDate(Date.now())}); }catch(e){} }
    snapshot("all"); W=h.W; H=h.H; frames=fr; resetLayers(); cur=0; setFps(h.fps||8); if(h.bg){ bgMode="c"; $("bgIn").value=h.bg; } else bgMode="t"; PALETTES[L_("Compartido","Shared")]=h.pal; palName=L_("Compartido","Shared"); setCurProj(null);
    renderFrames(); updBg(); fit(); save(); history.replaceState(null,"",location.href.split("#")[0]);
    toast(L_("Dibujo compartido abierto: cámbialo y crea tu versión","Shared drawing opened: change it and make your own")); return true;
  }catch(e){ toast(L_("Ese enlace está incompleto o dañado","That link is incomplete or broken")); return false; } }

// ---------------------------------------------------------------- instalar como app
let installEv=null;
window.addEventListener("beforeinstallprompt",e=>{ e.preventDefault(); installEv=e; $("menuInstall").hidden=false; });
$("menuInstall").onclick=async()=>{ if(!installEv) return; installEv.prompt(); try{ await installEv.userChoice; }catch(e){} installEv=null; $("menuInstall").hidden=true; };

