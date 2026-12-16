/* Taller de píxeles · avisos y guardado en el navegador */
// ---------------------------------------------------------------- toast & storage
let tt; function toast(m){ const t=$("toast"); t.textContent=m; t.classList.add("show"); clearTimeout(tt); tt=setTimeout(()=>t.classList.remove("show"),2400); }
let st; function flushSave(){ clearTimeout(st); doSave(); }
function save(){ clearTimeout(st); st=setTimeout(doSave,500); }
const DB={ p:null, open(){ return this.p||(this.p=new Promise((res,rej)=>{ const r=indexedDB.open("taller-pixeles",1); r.onupgradeneeded=()=>{ const d=r.result; d.createObjectStore("kv"); d.createObjectStore("projects",{keyPath:"id"}); }; r.onsuccess=()=>res(r.result); r.onerror=()=>rej(r.error); })); },
  async run(store,mode,fn){ const d=await this.open(); return new Promise((res,rej)=>{ const t=d.transaction(store,mode), q=fn(t.objectStore(store)); t.oncomplete=()=>res(q&&q.result); t.onerror=()=>rej(t.error); t.onabort=()=>rej(t.error); }); },
  get(k){ return this.run("kv","readonly",s=>s.get(k)); }, set(k,v){ return this.run("kv","readwrite",s=>s.put(v,k)); },
  all(){ return this.run("projects","readonly",s=>s.getAll()); }, put(p){ return this.run("projects","readwrite",s=>s.put(p)); }, del(id){ return this.run("projects","readwrite",s=>s.delete(id)); } };
function getState(){ return {pal:PALETTES[palName],W,H,fps,palName,custom:custom.slice(),color,bgMode,bgc:$("bgIn").value,frames:compFrames().map(f=>f.buffer.slice(0)),al,layers:layers.map(l=>({name:l.name,vis:l.vis,cels:l.cels.map(f=>f.buffer.slice(0))})),t:Date.now()}; }
function setState(s){ if(s.palName&&s.pal&&!PALETTES[s.palName]) PALETTES[s.palName]=s.pal; W=s.W; H=s.H; fps=s.fps||8; if(s.custom){ custom=s.custom; PALETTES["Mis colores"]=custom; } palName=PALETTES[s.palName]?s.palName:"Básica"; if(s.color) color=s.color; bgMode=s.bgMode||"t"; if(s.bgc) $("bgIn").value=s.bgc;
  if(s.layers&&s.layers.length){ layers=s.layers.map(l=>({name:l.name,vis:l.vis!==false,cels:l.cels.map(b=>new Uint32Array(b.slice?b.slice(0):b))})); al=Math.min(s.al||0,layers.length-1); frames=layers[al].cels; }
  else { frames=s.frames.map(b=>new Uint32Array(b.slice?b.slice(0):b)); resetLayers(); }
  cur=0; setColor(color); setFps(fps); renderFrames(); updBg(); fit(); }
function doSave(){ syncLayers(); const st=getState(); const CF=st.frames.map(b=>new Uint32Array(b)); DB.set("current",st).catch(()=>{});
  try{ if(W*H*frames.length>1500000) throw 0;
    const all=new Uint8Array(CF.length*W*H*4); CF.forEach((f,i)=>all.set(new Uint8Array(f.buffer.slice(0)),i*W*H*4));
    let bin=""; for(let i=0;i<all.length;i+=8192) bin+=String.fromCharCode.apply(null,all.subarray(i,i+8192));
    localStorage.setItem("pixeles-movil-v1",JSON.stringify({W,H,fps,palName,custom,color,bgMode,bgc:$("bgIn").value,n:frames.length,data:btoa(bin),t:st.t}));
  }catch(e){ try{ localStorage.removeItem("pixeles-movil-v1"); }catch(_){} } }
let lsT=null;
function load(){ try{ const s=JSON.parse(localStorage.getItem("pixeles-movil-v1")); if(!s) return false; lsT=s.t||0;
  W=s.W; H=s.H; fps=s.fps||8; palName=PALETTES[s.palName]?s.palName:"Básica"; custom=s.custom||[]; PALETTES["Mis colores"]=custom; color=s.color||color; bgMode=s.bgMode||s.bg||"t"; if(s.bgc) $("bgIn").value=s.bgc;
  const bin=atob(s.data), all=new Uint8Array(bin.length); for(let i=0;i<bin.length;i++) all[i]=bin.charCodeAt(i);
  frames=[]; for(let i=0;i<s.n;i++) frames.push(new Uint32Array(all.buffer.slice(i*W*H*4,(i+1)*W*H*4))); resetLayers(); return frames.length>0; }catch(e){ return false; } }
async function loadDb(){ try{ const s=await DB.get("current"); if(!s||!s.frames) return; if(lsT===0) return; /* lo último lo guardó Pixel Edition */
    if(lsT===null||s.t>=lsT){ setState(s); } }catch(e){} }

