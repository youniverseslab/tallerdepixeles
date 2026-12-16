// Funciona sin conexión: primero intenta la red (para tener siempre la última versión) y si no hay, usa la copia guardada.
const CACHE="taller-pixeles-v6";
const FILES=["./","index.html","pixel.html","css/base.css","css/tema-pixel.css","css/interfaz.css","js/animar.js","js/logo.js","js/tutorials.js","js/i18n-en.js","js/i18n.js","js/iconos.js","js/tema.js","js/estado.js","js/herramientas.js","js/fotogramas.js","js/boton-animar.js","js/texto-efectos.js","js/crear-logo.js","js/proyectos.js","js/kit-canal.js","js/compartir.js","js/ayuda.js","js/capas.js","js/vista.js","js/dibujo.js","js/menu-importar.js","js/exportar.js","js/guardado.js","js/inicio.js","donut_example.json","favicon.png","icon-192.png","icon-512.png","manifest.json"];
self.addEventListener("install",e=>{ e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())); });
self.addEventListener("activate",e=>{ e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith("taller-pixeles-")&&x!==CACHE) /* solo las copias de esta app */.map(x=>caches.delete(x)))).then(()=>self.clients.claim())); });
self.addEventListener("fetch",e=>{ const r=e.request; if(r.method!=="GET"||new URL(r.url).origin!==location.origin) return;
  e.respondWith(fetch(r).then(res=>{ if(res.ok){ const cp=res.clone(); caches.open(CACHE).then(c=>c.put(r,cp)); } return res; })
    .catch(()=>caches.match(r,{ignoreSearch:true}).then(m=>m||caches.match("index.html")))); });
