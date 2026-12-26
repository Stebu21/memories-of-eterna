// Aggiornamenti: quando si riapre il gioco e c'e' una versione nuova, la partita viene salvata,
// la pagina si ricarica e si riprende dallo stesso punto. Mai durante una battaglia, un dialogo o una prova a meta'.
import { G } from './game.js';
import { UI } from './ui.js';
import { VERSIONE } from './data.js';
import { posizione } from './campagna.js';
import * as snd from './audio.js';

const NOTA = 'eterna3d.ripresa',
  PROVATA = 'eterna3d.provata',
  RIPOSO = 6e5; // se una ricarica non basta (copie vecchie in giro per la rete) si riprova dopo dieci minuti
let nuova = null,
  pronta = 0,
  riaperta = 0,
  chiesta = 0,
  via = 0,
  posto = null,
  arrivo = 0,
  reg = null;

const leggi = k => {
  try {
    return JSON.parse(sessionStorage.getItem(k));
  } catch {
    return null;
  }
};
const scrivi = (k, v) => {
  try {
    sessionStorage.setItem(k, JSON.stringify(v));
    return true;
  } catch {
    return false;
  }
};
// nessuna scena, nessuno scontro, niente di aperto: si puo' salvare e riprendere senza perdere nulla
export function calma() {
  const st = G.STORY.st || {},
    meta = l => l?.some(p => p.fatto) && l.some(p => !p.fatto);
  return !!(
    G.S && G.P && G.mode === 'play' && !G.B && !G.scena && !G.festa && !G.noSave && !G.bossE && !UI.open && !G.STORY.occupato && !(G.fight > 0) && G.P.hp > 0 &&
    G.P.cav?.k !== 'barca' && !G.S.flags.sofia_arriva && !G.trovati?.length && !G.S.cresce && !meta(st.pts) && !meta(st.lumi) && !G.world.arenaIn
  );
}
async function controlla() {
  if (nuova || document.hidden || Date.now() - chiesta < 2e4) return;
  chiesta = Date.now();
  try {
    const t = await (await fetch('js/data.js', { cache: 'no-store' })).text(),
      v = /VERSIONE = '([\d.]+)'/.exec(t)?.[1],
      p = leggi(PROVATA);
    if (!v || v === VERSIONE || (p?.v === v && Date.now() - p.t < RIPOSO)) return;
    nuova = v;
    // si aspetta che la versione nuova sia tutta scaricata; se tarda, si va lo stesso: i file si prendono dalla rete
    setTimeout(() => (pronta = 1), 12000);
    if (reg) reg.update().catch(() => {});
    else pronta = 1;
  } catch {}
}
function prova() {
  if (!nuova || !pronta || via || document.hidden) return;
  if (G.mode === 'title') return ricarica();
  // appena riaperto il gioco, o appena entrati in un luogo: mai nel mezzo di una passeggiata
  const ora = Date.now();
  if (posto !== G.zoneId) {
    posto = G.zoneId;
    arrivo = ora;
  }
  if ((ora - riaperta < 60000 || ora - arrivo < 5000) && calma()) ricarica(1);
}
async function ricarica(gioco) {
  // senza un salvataggio riuscito non si ricarica niente
  if (gioco) {
    G.save(true);
    if (!G.salvato()) return;
    const n = { t: Date.now(), da: VERSIONE, zone: G.zoneId, at: posizione(), cav: G.P.cav?.k };
    if (!scrivi(NOTA, n)) return;
  }
  if (!scrivi(PROVATA, { v: nuova, t: Date.now() })) return;
  via = 1;
  const e = document.createElement('div');
  e.className = 'agg';
  e.innerHTML = `<b>Nuova versione</b><p>${gioco ? 'La partita è salva: si riprende da qui.' : 'Un attimo e si parte.'}</p>`;
  document.body.append(e);
  if (gioco) G.mode = 'load';
  await new Promise(r => setTimeout(r, gioco ? 1100 : 300));
  location.reload();
}
// dopo la ricarica: niente titolo, si torna dov'eravamo
export function riprendi() {
  const n = leggi(NOTA);
  try {
    sessionStorage.removeItem(NOTA);
  } catch {}
  if (!n || Date.now() - n.t > 12e4) return false;
  const s = G.saved();
  if (!s || s.zone !== n.zone) return false;
  G.S = s;
  G.inSella = n.cav;
  document.getElementById('boot')?.remove();
  // il suono riparte al primo tocco
  const suona = () => {
    snd.start();
    for (const k of ['pointerdown', 'touchend', 'keydown']) removeEventListener(k, suona, true);
  };
  for (const k of ['pointerdown', 'touchend', 'keydown']) addEventListener(k, suona, true);
  G.enter(n.zone, { at: n.at }).then(() => UI.toast(n.da === VERSIONE ? 'La partita riprende da qui' : `Gioco aggiornato alla versione ${VERSIONE}. La partita è salva`, '#8aff9a'));
  return true;
}
// il resto dei modelli si mette da parte con calma, cosi' poi si gioca anche senza rete: mai sui dati del telefono
async function riserva() {
  const c = navigator.connection,
    casa = c?.type ? ['wifi', 'ethernet'].includes(c.type) : matchMedia('(pointer: fine), (display-mode: fullscreen), (display-mode: standalone)').matches;
  if (!casa || c?.saveData || !window.caches || !navigator.serviceWorker?.controller) return;
  try {
    for (const f of await (await fetch('modelli/elenco.json')).json()) {
      if (await caches.match('modelli/' + f)) continue;
      while (document.hidden || G.B) await new Promise(r => setTimeout(r, 4000));
      await (await fetch('modelli/' + f)).arrayBuffer();
      await new Promise(r => setTimeout(r, 400));
    }
  } catch {}
}
export function aggiornamenti() {
  // chi mette via il telefono ritrova tutto
  const via = () => calma() && G.save(true);
  addEventListener('pagehide', via);
  document.addEventListener('visibilitychange', () => document.hidden && via());
  // nell'app Android i file sono gia' tutti sul telefono
  if (window.Capacitor || !(location.protocol === 'https:' || location.hash === '#sw')) return;
  const apre = () => {
    if (document.hidden) return;
    riaperta = Date.now();
    controlla();
  };
  document.addEventListener('visibilitychange', apre);
  addEventListener('pageshow', e => e.persisted && apre());
  addEventListener('online', controlla);
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.addEventListener('controllerchange', () => nuova && (pronta = 1));
    navigator.serviceWorker
      .register('sw.js', { updateViaCache: 'none' })
      .then(r => (reg = r))
      .catch(() => {});
  }
  riaperta = Date.now();
  setTimeout(controlla, 4000);
  setInterval(controlla, RIPOSO);
  setInterval(prova, 1000);
  setTimeout(riserva, 60000);
}
