import './creature.js';
import './colossi.js';
import './persona.js';
import { G } from './game.js';
import { UI } from './ui.js';
import { STORY } from './storia.js';
import { titolo, parti } from './scene.js';
import { build } from './models.js';
import { aggiornamenti, riprendi } from './aggiorna.js';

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
  if (!riprendi()) UI.title();
} catch (e) {
  console.error(e);
  const b = document.querySelector('#boot p');
  if (b) b.textContent = 'Il gioco ha bisogno di WebGL 2. Aggiorna il browser o attiva l’accelerazione grafica.';
}
aggiornamenti();
