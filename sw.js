// Offline service worker: after the first visit the game also runs without a network.
const CACHE = 'memories-of-eterna-3d-v23';
// Models are large and rarely change: they live in their own cache, which survives a new release
const MODELS = 'memories-of-eterna-modelli';
const FILES = [
  './',
  'index.html',
  'manifest.webmanifest',
  'css/gioco.css',
  'js/abilita.js', 'js/arti.js', 'js/armi.js', 'js/turni.js', 'js/lotta.js',
  'js/aggiorna.js',
  'js/ateneo.js',
  'js/audio.js',
  'js/bestie.js',
  'js/borgo.js',
  'js/orchestra.js',
  'js/spartiti.js',
  'js/suoni-dati.js',
  'js/campagna.js',
  'js/cavalcature.js',
  'js/core.js',
  'js/creature.js',
  'js/data.js',
  'js/festa.js',
  'js/game.js',
  'js/gatti.js',
  'js/gfx.js',
  'js/luoghi.js',
  'js/main.js',
  'js/mappa-dati.js',
  'js/missioni.js',
  'js/models.js',
  'js/paesi.js',
  'js/pc.js',
  'js/persona.js',
  'js/personaggi.js',
  'js/provincia.js',
  'js/scene.js',
  'js/ritrovi.js',
  'js/storia.js',
  'js/strega.js',
  'js/trama.js',
  'js/ui.js',
  'js/villa.js',
  'js/world.js',
  'img/accademia.jpg',
  'img/ateneo.jpg',
  'img/borgo.jpg',
  'img/lab_rosso.jpg',
  'img/simo.jpg',
  'img/sara.jpg',
  'img/alessia.jpg',
  'img/caffe.jpg',
  'img/carluccio.jpg',
  'img/casa_pasq.jpg',
  'img/casa_sofy.jpg',
  'img/casa_ste.jpg',
  'img/castiglione.jpg',
  'img/chiesa.jpg',
  'img/cid.jpg',
  'img/cinzia.jpg',
  'img/daverio.jpg',
  'img/elena.jpg',
  'img/elly.jpg',
  'img/eterna.jpg',
  'img/fabri.jpg',
  'img/falo.jpg',
  'img/gallarate.jpg',
  'img/gianna.jpg',
  'img/giuseppe.jpg',
  'img/jerago.jpg',
  'img/lago.jpg',
  'img/laura.jpg',
  'img/mario.jpg',
  'img/martina.jpg',
  'img/mirko.jpg',
  'img/officina.jpg',
  'img/pasq.jpg',
  'img/piera.jpg',
  'img/provincia.jpg',
  'img/riki.jpg',
  'img/sacromonte.jpg',
  'img/samarate.jpg',
  'img/sergio.jpg',
  'img/sofy.jpg',
  'img/ste.jpg',
  'img/varese.jpg',
  'img/vedano.jpg',
  'img/vero.jpg',
  'img/zia.jpg',
  'img/zio.jpg',
  'fonts/alegreya-latin-400-italic.woff2',
  'fonts/alegreya-latin-400-normal.woff2',
  'fonts/alegreya-latin-700-normal.woff2',
  'fonts/cinzel.woff2',
  'suoni/ambienti.bin',
  'suoni/arpa.bin',
  'suoni/bassi.bin',
  'suoni/campane.bin',
  'suoni/celesta.bin',
  'suoni/celli.bin',
  'suoni/chitarra.bin',
  'suoni/clarinetto.bin',
  'suoni/corno.bin',
  'suoni/coro.bin',
  'suoni/dolce.bin',
  'suoni/effetti.bin',
  'suoni/fagotto.bin',
  'suoni/fisa.bin',
  'suoni/flauto.bin',
  'suoni/glock.bin',
  'suoni/marimba.bin',
  'suoni/oboe.bin',
  'suoni/organo.bin',
  'suoni/percussioni.bin',
  'suoni/piano.bin',
  'suoni/pizz.bin',
  'suoni/pizzb.bin',
  'suoni/rullo.bin',
  'suoni/spicc.bin',
  'suoni/taiko.bin',
  'suoni/timpani.bin',
  'suoni/tromba.bin',
  'suoni/trombone.bin',
  'suoni/viole.bin',
  'suoni/violini.bin',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'vendor/three/three.core.js',
  'vendor/three/three.module.js',
];
// the heroes; the rest is stored when first met, or in the background by js/aggiorna.js
const HEROES = [
  'modelli/mosse.bin',
  'modelli/piastre.webp',
  'modelli/rilievo.webp',
  'modelli/ste.bin',
  'modelli/ste.webp',
  'modelli/riki.bin',
  'modelli/riki.webp',
  'modelli/fabri.bin',
  'modelli/fabri.webp',
  'modelli/mirko.bin',
  'modelli/mirko.webp',
  'modelli/pasq.bin',
  'modelli/pasq.webp',
  'modelli/elly.bin',
  'modelli/elly.webp',
  'modelli/vero.bin',
  'modelli/vero.webp',
  'modelli/sofia.bin',
  'modelli/sofia.webp',
];
const store = url => (new URL(url).pathname.includes('/modelli/') ? MODELS : CACHE);
// GitHub Pages lets the browser keep files for ten minutes: here every file is checked with the server, so versions never mix
self.addEventListener('install', e => {
  e.waitUntil(
    Promise.all([
      caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))),
      caches.open(MODELS).then(c => c.addAll(HEROES.map(f => new Request(f, { cache: 'no-cache' })))),
    ]).then(() => self.skipWaiting()),
  );
});
self.addEventListener('activate', e => {
  e.waitUntil(
    (async () => {
      const old = (await caches.keys()).filter(k => k !== CACHE && k !== MODELS);
      await Promise.all(old.map(k => caches.delete(k)));
      await self.clients.claim(); // js/aggiorna.js then saves, reloads and resumes, at a quiet moment
    })(),
  );
});
// network first (always the latest version), then the cached copy
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(
    fetch(e.request, { cache: 'no-cache' })
      .then(r => {
        if (r.ok) {
          const copy = r.clone();
          caches.open(store(e.request.url)).then(c => c.put(e.request, copy));
        }
        return r;
      })
      .catch(() => caches.match(e.request)),
  );
});
