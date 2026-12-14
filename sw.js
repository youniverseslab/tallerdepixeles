// Funciona sin conexión: primero intenta la red (para tener siempre la última versión) y si no hay, usa la copia guardada.
const CACHE="taller-pixeles-v5";
const FILES=["./","index.html","pixel.html","animar.js","logo.js","tutorials.js","i18n.js","i18n-en.js","donut_example.json","favicon.png","icon-192.png","icon-512.png","manifest.json"];
self.addEventListener("install",e=>{ e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())); });
self.addEventListener("activate",e=>{ e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith("taller-pixeles-")&&x!==CACHE) /* solo las copias de esta app */.map(x=>caches.delete(x)))).then(()=>self.clients.claim())); });
self.addEventListener("fetch",e=>{ const r=e.request; if(r.method!=="GET"||new URL(r.url).origin!==location.origin) return;
  e.respondWith(fetch(r).then(res=>{ if(res.ok){ const cp=res.clone(); caches.open(CACHE).then(c=>c.put(r,cp)); } return res; })
    .catch(()=>caches.match(r,{ignoreSearch:true}).then(m=>m||caches.match("index.html")))); });
