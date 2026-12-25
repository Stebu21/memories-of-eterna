import './creature.js';
import { G } from './game.js';
import { UI } from './ui.js';
import { STORY } from './storia.js';
import { titolo, parti } from './scene.js';
import { build } from './models.js';

G.build = build;
G.UI = UI;
UI.title = titolo;
UI.go = parti;
G.STORY = STORY;
G.applySet0 = () => {
  UI.sound.setVol(G.set.m, G.set.s);
  try {
    localStorage.setItem('eterna3d.opzioni', JSON.stringify(G.set));
  } catch {}
};
try {
  // al tocco la qualita' media e' la partenza giusta
  if (matchMedia('(pointer: coarse)').matches) G.set.q = 1;
  UI.init();
  G.init(document.getElementById('c'));
  UI.title();
} catch (e) {
  console.error(e);
  const b = document.querySelector('#boot p');
  if (b) b.textContent = 'Il gioco ha bisogno di WebGL 2. Aggiorna il browser o attiva l’accelerazione grafica.';
}
// Aggiornamenti: dalla schermata del titolo si passa subito alla versione nuova, a partita in corso si aspetta
// nell'app Android i file sono gia' tutti sul telefono: niente copia per giocare senza rete
if ('serviceWorker' in navigator && !window.Capacitor && (location.protocol === 'https:' || location.hash === '#sw')) {
  const sw = navigator.serviceWorker,
    prima = !!sw.controller;
  let nuova = 0;
  const cambia = () => {
    if (!nuova || G.mode !== 'title') return;
    nuova = 0;
    location.reload();
  };
  sw.addEventListener('controllerchange', () => {
    nuova = prima ? 1 : 0;
    cambia();
  });
  sw.register('sw.js', { updateViaCache: 'none' })
    .then(r =>
      document.addEventListener('visibilitychange', () => {
        if (document.hidden) return;
        cambia();
        r.update().catch(() => {});
      }),
    )
    .catch(() => {});
  G.aggiorna = cambia;
}
