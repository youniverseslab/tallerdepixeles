/* Taller de píxeles · arranque (se carga el último para que todo esté definido) */
if("serviceWorker" in navigator && location.protocol==="https:" && !inFrame) navigator.serviceWorker.register("sw.js").catch(()=>{});
new ResizeObserver(resize).observe(view);
// ---------------------------------------------------------------- start
PALETTES["Mis colores"]=custom;
if(!load()){ W=32; H=32; frames=[newFrame()]; resetLayers(); }
PALETTES["Mis colores"]=custom;
setColor(color); setTool("pencil"); updSize(); setFps(fps); updUndo(); renderFrames(); updBg();
requestAnimationFrame(async()=>{ resize(); fit(); await loadDb(); const shared=await openShared(); if(!shared) maybeWelcome(); });
fetch("donut_example.json").then(r=>r.json()).then(ex=>{ PALETTES["Donut"]=ex.palette; }).catch(()=>{ delete PALETTES["Donut"]; });
(async()=>{ try{ downloads=await window.claude?.use?.("downloads"); }catch(e){} })();
