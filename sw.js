// Servizio offline: dopo la prima visita il gioco funziona anche senza rete.
const CACHE = 'giorno-del-si-v2';
const FILES = [
  './', 'index.html', 'style.css', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png',
  'js/main.js',
  'js/engine/audio.js', 'js/engine/core.js', 'js/engine/input.js', 'js/engine/pix.js', 'js/engine/sprites.js', 'js/engine/state.js', 'js/engine/tiles.js',
  'js/scenes/battle.js', 'js/scenes/cutscenes.js', 'js/scenes/menu.js', 'js/scenes/shop.js', 'js/scenes/title.js', 'js/scenes/world.js',
  'js/data/abilities.js', 'js/data/characters.js', 'js/data/equipment.js', 'js/data/items.js', 'js/data/maps.js', 'js/data/monsters.js', 'js/data/quests.js', 'js/data/story.js',
];
self.addEventListener('install', e=>{ e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())); });
self.addEventListener('activate', e=>{ e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k !== CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())); });
// prima la rete (per avere sempre l'ultima versione), poi la copia salvata
self.addEventListener('fetch', e=>{
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r=>{ const copy = r.clone(); caches.open(CACHE).then(c=>c.put(e.request, copy)); return r; }).catch(()=>caches.match(e.request)));
});
