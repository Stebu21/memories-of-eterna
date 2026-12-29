// Il calzolaio di Castiglione: un negozietto a sinistra della farmacia. Sistema quello che si ha addosso, e non vuole soldi.
import { LAND, HOUSES, casa } from './luoghi.js';
import { insegna } from './paesi.js';
import { FARMACIA } from './pasq.js';
import { lampada, stanza } from './ritrovi.js';
import { THREE } from './core.js';
import { SCARPE, finituraMassima, rifinisci } from './data.js';
import { G } from './game.js';
import { UI } from './ui.js';
import * as snd from './audio.js';

const CUOIO = ['#7a4426', '#2a2426', '#a8683a', '#5a2a22', '#c89a5a', '#3a4a5e'],
  LEGNO = '#6a4228',
  VERDONE = '#2f4a3a';

// una scarpa, con la punta verso z; alta: uno stivaletto
function scarpa(k, x, y, z, ry, c, alta = 0) {
  k.at(x, y, z, ry, () => {
    k.box(0.095, 0.018, 0.16, 0, 0, 0.045, { c: '#d8b888' }).box(0.075, 0.03, 0.07, 0, 0, -0.085, { c: '#33231a' });
    k.sph(0.052, 0, 0.042, 0.085, { c, ky: 0.72, kz: 1.35, s: 10 }).sph(0.045, 0, 0.055, 0, { c, ky: 0.95, kz: 1.7, s: 10 });
    k.cyl(0.046, 0.044, alta ? 0.19 : 0.075, 0, 0.04, -0.065, { c, s: 12 }).cyl(0.036, 0.036, 0.006, 0, alta ? 0.228 : 0.112, -0.065, { c: '#1c1412', s: 12 });
    for (let i = 0; i < 3; i++) k.box(0.05, 0.006, 0.01, 0, 0.1 - i * 0.012, 0.005 + i * 0.024, { c: '#efe2c4' });
  });
}
const paio = (k, x, y, z, ry, c, alta) => k.at(x, y, z, ry, () => (scarpa(k, -0.065, 0, 0, 0.06, c, alta), scarpa(k, 0.065, 0, 0, -0.06, c, alta)));
// lo stivale grande dell'insegna
function stivale(k, c) {
  k.box(0.34, 0.07, 0.9, 0, 0, 0.12, { c: '#d8a850' }).box(0.3, 0.16, 0.26, 0, -0.1, -0.2, { c: '#33231a' });
  k.sph(0.2, 0, 0.17, 0.32, { c, ky: 0.8, kz: 1.3, s: 14 }).box(0.32, 0.24, 0.46, 0, 0.05, 0.02, { c }).cyl(0.2, 0.17, 0.72, 0, 0.12, -0.14, { c, s: 16 }).cyl(0.215, 0.215, 0.1, 0, 0.78, -0.14, { c: '#d8a850', s: 16 });
}

/* ---------- Fuori ---------- */
// il posto del negozio, nelle misure della farmacia: x negativa e' la sinistra di chi la guarda
const [FX, FZ, FA] = FARMACIA,
  CX = FX - Math.cos(FA) * 7.3 + Math.sin(FA) * 0.5,
  CZ = FZ + Math.sin(FA) * 7.3 + Math.cos(FA) * 0.5,
  CA = FA + 0.12,
  davanti = (x, z) => [CX + Math.cos(CA) * x + Math.sin(CA) * z, CZ - Math.sin(CA) * x + Math.cos(CA) * z];
const castiglione = LAND.castiglione;
LAND.castiglione = (w, k) => {
  w.solidi.push([CX, CZ, 3.4]);
  castiglione(w, k);
  const giorno = w.Z.day,
    luce = { c: '#ffd49a', e: giorno ? 0.25 : 0.9 };
  k.at(CX, -0.1, CZ, CA, () => {
    casa(w, k, 4.6, 5, 4.7, { ...HOUSES.castiglione, wall: ['#d8a878'], cotto: 0, legno: 0, sasso: 0, port: 0, fiori: 1 });
    // la facciata di legno verde scuro: vetrina a sinistra, porta a destra
    k.box(4.3, 2.9, 0.3, 0, 0, 2.55, { c: VERDONE, p: 2 }).box(4.5, 0.14, 0.5, 0, 2.86, 2.62, { c: '#d8a850', p: 2 }).box(4.4, 0.4, 0.36, 0, 0, 2.58, { c: '#8a8078', p: 1 });
    k.box(2.1, 1.55, 0.12, -0.9, 0.78, 2.68, luce).box(2.3, 0.1, 0.42, -0.9, 0.68, 2.84, { c: LEGNO, p: 2 });
    for (const q of [-1.09, 0, 1.09]) k.box(0.07, 1.65, 0.16, -0.9 + q, 0.76, 2.72, { c: LEGNO });
    k.box(2.26, 0.08, 0.18, -0.9, 2.33, 2.72, { c: LEGNO }).box(2.1, 0.05, 0.2, -0.9, 1.52, 2.78, { c: LEGNO });
    for (let i = 0; i < 5; i++) {
      k.at(-1.74 + i * 0.42, 0.78, 2.88, 0, () => paio(k, 0, 0, 0, i % 2 ? 0.5 : -0.4, CUOIO[i], i % 2), 0, 0, 1.15);
      if (i !== 2) k.at(-1.74 + i * 0.42, 1.57, 2.82, 0, () => scarpa(k, 0, 0, 0, 1.2, CUOIO[(i + 3) % 6], !(i % 2)), 0, 0, 1.15);
    }
    k.box(1.1, 2.35, 0.14, 1.3, 0.05, 2.66, { c: LEGNO, p: 2 }).box(0.74, 1.15, 0.16, 1.3, 1, 2.68, luce).box(0.05, 1.15, 0.2, 1.3, 1, 2.68, { c: LEGNO }).sph(0.05, 0.88, 1.05, 2.78, { c: '#e2b04a', s: 10 }).box(1.4, 0.16, 0.7, 1.3, -0.06, 2.95, { c: '#a89a8a', p: 1 });
    insegna(w, k, 0, 3.32, 2.74, 4, 0.62, 'CALZOLAIO', { sfondo: '#23382c', c: '#ffe3ac', luce: giorno ? '#f0ece4' : '#fff4e4' });
    // lo stivale appeso a bandiera
    k.box(0.06, 0.06, 1.15, 2, 4.32, 3, { c: '#2a2c32' });
    for (const q of [3.05, 3.35]) k.cyl(0.012, 0.012, 0.26, 2, 4.08, q, { c: '#2a2c32', s: 6 });
    k.at(2, 3.22, 3.2, -1.05, () => stivale(k, '#8a3a22'));
    // la sedia di chi aspetta, col paio da ritirare
    k.box(0.9, 0.07, 0.36, -1.1, 0.46, 3.3, { c: '#a87648', p: 2 });
    for (const s of [-1, 1]) k.box(0.07, 0.46, 0.32, -1.1 + s * 0.38, 0, 3.3, { c: LEGNO, p: 2 });
    paio(k, -0.86, 0.53, 3.3, 0.2, CUOIO[2], 1);
  });
  for (let i = 0; i < 4; i++) w.prop(...davanti(-1.8 + i * 1.2, 1.9), 0.95);
  w.prop(...davanti(-1.1, 3.3), 0.5);
  if (!giorno) {
    const [x, z] = davanti(0, 4.1);
    w.lamps.push([x, 2.6, z, '#ffc888']);
  }
};
export function fuoriDalCalzolaio() {
  const f = G.S.flags;
  G.thing(null, ...davanti(1.3, 3.7), {
    m: new THREE.Object3D(), r: 1.8, label: 'Entra dal calzolaio', glow: '#ffd08a', gs: 1.5, gy: 1.7,
    fn: () => (G.fight > 0 ? UI.toast('Non mentre combattete') : f.prologo || f.strega ? UI.toast('Un cartello sulla porta: «Torno subito»') : G.enter('calzolaio')),
  });
}
export const FUORI_CALZOLAIO = [...davanti(1.3, 4.6), CA];

/* ---------- Dentro ---------- */
LAND.calzolaio = (w, k) => {
  const X = 5.6,
    Zf = 4.8,
    H = 3.7;
  stanza(w, k, { X, Z: Zf, H, muro: '#c8a87c', zocc: '#4a6452', legno: LEGNO, pav: '#94704e', doghe: '#6e4e34', soff: '#d8c4a0' });
  // le scarpe aggiustate, sugli scaffali dietro al banco: ogni paio col suo cartellino
  k.at(0, 0, -Zf + 0.25, 0, () => {
    k.box(7.4, 0.12, 0.44, 0, 2.98, 0, { c: LEGNO, p: 2 });
    for (let q = 0; q <= 4; q++) k.box(0.09, 2.98, 0.42, -3.65 + q * 1.825, 0, 0, { c: LEGNO, p: 2 });
    for (let j = 0; j < 5; j++) {
      const y = 0.42 + j * 0.54;
      k.box(7.3, 0.05, 0.42, 0, y, 0, { c: '#a87648', p: 2 });
      for (let i = 0; i < 16; i++) {
        if ((i * 7 + j * 5) % 9 === 0) continue;
        const x = -3.42 + i * 0.456;
        if ((i + j * 3) % 7 === 3) k.box(0.34, 0.2, 0.3, x, y + 0.05, 0, { c: ['#c8b48a', '#8a5a4a', '#5a7a6a'][(i + j) % 3], p: 0 }).box(0.36, 0.05, 0.32, x, y + 0.22, 0, { c: '#b8a888' });
        else k.at(x, y + 0.05, 0.03, 0, () => (paio(k, 0, 0, 0, ((i * 5 + j) % 5) * 0.12 - 0.24, CUOIO[(i * 5 + j * 2) % 6], (i + j) % 3 === 0), k.box(0.07, 0.045, 0.006, 0.02, 0.02, 0.19, { c: '#c4b898' })), 0, 0, 1.2);
      }
    }
  });
  for (let i = -3; i <= 3; i++) w.prop(i * 1.15, -Zf + 0.3, 0.7);
  // il banco: piano basso, cuoio, forme, colla, attrezzi
  k.at(0, 0, -1.95, 0, () => {
    k.box(3.9, 0.09, 0.95, 0, 0.8, 0, { c: '#a87648', p: 2 }).box(3.7, 0.8, 0.07, 0, 0, 0.36, { c: '#4a6452', p: 2 });
    for (const s of [-1, 1]) k.box(0.09, 0.8, 0.8, s * 1.83, 0, 0, { c: LEGNO, p: 2 });
    for (let i = 0; i < 4; i++) k.box(0.74, 0.5, 0.03, -1.38 + i * 0.92, 0.16, 0.4, { c: '#3c5444', p: 2 });
    // il piede di ferro, con una suola ancora da battere
    k.at(-0.95, 0.89, 0, 0.3, () => {
      k.cyl(0.05, 0.13, 0.05, 0, 0, 0, { c: '#34343c', s: 14, p: 4 }).cyl(0.026, 0.03, 0.2, 0, 0.05, 0, { c: '#34343c', s: 10, p: 4 }).box(0.08, 0.03, 0.24, 0, 0.25, 0.02, { c: '#4a4c54', p: 4 }).box(0.095, 0.016, 0.28, 0, 0.28, 0.02, { c: '#c89458' });
    });
    // martello, lesina, trincetto, spago
    k.cyl(0.014, 0.017, 0.28, -0.45, 0.91, 0.14, { c: '#a87648', rx: 1.57, ry: 0.7, mid: 1, s: 8 }).box(0.13, 0.045, 0.045, -0.36, 0.89, 0.25, { c: '#5a5c64', p: 4, ry: 0.7 });
    k.cyl(0.02, 0.016, 0.09, 0.95, 0.905, 0.22, { c: '#8e2f1e', rz: 1.57, mid: 1, s: 8 }).cyl(0.002, 0.006, 0.1, 1.045, 0.905, 0.22, { c: '#c4ccd0', rz: -1.57, mid: 1, s: 6 }).box(0.2, 0.006, 0.03, 0.95, 0.895, 0.32, { c: '#c4ccd0', p: 4, ry: 0.2 });
    k.cyl(0.055, 0.055, 0.1, 1.35, 0.89, -0.12, { c: '#efe2c4', s: 14 }).cyl(0.065, 0.065, 0.014, 1.35, 0.89, -0.12, { c: LEGNO, s: 14 }).cyl(0.065, 0.065, 0.014, 1.35, 0.985, -0.12, { c: LEGNO, s: 14 });
    // il barattolo della colla col pennello, i chiodini, un foglio di cuoio
    k.cyl(0.075, 0.075, 0.13, 1.65, 0.89, 0.06, { c: '#c8a040', s: 16, p: 4 }).cyl(0.01, 0.012, 0.22, 1.67, 0.98, 0.06, { c: '#a87648', rz: -0.3, s: 7 });
    k.cyl(0.07, 0.055, 0.03, 0.62, 0.89, 0.24, { c: '#8a9098', s: 14, p: 4 });
    for (let i = 0; i < 9; i++) k.cyl(0.003, 0.003, 0.03, 0.62 + Math.sin(i * 2.4) * 0.035, 0.925, 0.24 + Math.cos(i * 2.4) * 0.035, { c: '#d8c070', rz: 1.4, ry: i * 1.3, mid: 1, s: 5 });
    k.box(0.52, 0.012, 0.4, -1.5, 0.89, 0.12, { c: '#9a5a30', ry: 0.2 }).cyl(0.05, 0.05, 0.5, -1.52, 0.94, -0.22, { c: '#7a4426', rz: 1.57, mid: 1, s: 14 });
  });
  for (let i = -2; i <= 2; i++) w.prop(i * 0.85, -1.95, 0.6);
  // la macchina da cucire, a sinistra, con lo stivale sotto l'ago
  k.at(-4.55, 0, -0.9, 1.5708, () => {
    k.box(1.3, 0.06, 0.6, 0, 0.76, 0, { c: '#a87648', p: 2 });
    for (const s of [-1, 1]) k.box(0.05, 0.76, 0.5, s * 0.52, 0, 0, { c: '#26282c', p: 4 });
    k.tor(0.2, 0.016, 0.1, 0.36, 0, { c: '#26282c', ry: 1.57, s: 22 }).box(0.5, 0.03, 0.3, -0.05, 0.12, 0, { c: '#26282c' });
    k.box(0.62, 0.05, 0.2, 0, 0.82, 0, { c: '#1f2126', p: 4 }).cyl(0.07, 0.09, 0.34, 0.22, 0.87, 0, { c: '#1f2126', s: 14, p: 4 }).box(0.5, 0.11, 0.11, 0.02, 1.16, 0, { c: '#1f2126', p: 4 }).box(0.09, 0.2, 0.1, -0.2, 1.02, 0, { c: '#1f2126', p: 4 }).cyl(0.008, 0.008, 0.15, -0.2, 0.88, 0, { c: '#c4ccd0', s: 6 }).cyl(0.1, 0.1, 0.03, 0.33, 1.2, 0, { c: '#c9a050', rz: 1.57, mid: 1, s: 18, p: 4 }).box(0.3, 0.02, 0.115, 0, 1.2, 0, { c: '#d8a850' });
    k.at(-0.2, 0.83, 0.12, 0.4, () => scarpa(k, 0, 0, 0, 0, CUOIO[3], 1), 0, 0, 1.2);
  });
  w.prop(-4.6, -1.3, 0.55), w.prop(-4.6, -0.5, 0.55);
  // le forme di legno appese, i rotoli di cuoio, la panca di chi aspetta
  k.at(X - 0.06, 0, -0.6, -1.5708, () => {
    k.box(3.1, 0.08, 0.1, 0, 2.55, 0, { c: LEGNO, p: 2 }).box(3.1, 0.08, 0.1, 0, 1.95, 0, { c: LEGNO, p: 2 });
    for (let j = 0; j < 2; j++) for (let i = 0; i < 9; i++) k.at(-1.36 + i * 0.34, 2.3 - j * 0.6, 0.12, 0, () => k.sph(0.05, 0, 0, 0.0, { c: '#d8a868', ky: 2.2, kz: 0.8, s: 10 }).sph(0.055, 0, 0.12, 0.03, { c: '#c89458', ky: 1.1, s: 10 }).cyl(0.006, 0.006, 0.1, 0, 0.17, 0, { c: '#34343c', s: 5 }));
    k.box(2.2, 0.08, 0.46, 0, 0.45, 0.42, { c: '#a87648', p: 2 }).box(2.2, 0.5, 0.06, 0, 0.62, 0.18, { c: '#8a5e3c', p: 2 });
    for (const s of [-1, 1]) k.box(0.08, 0.45, 0.42, s * 0.98, 0, 0.42, { c: LEGNO, p: 2 });
  });
  for (const z of [-1.4, -0.6, 0.2]) w.prop(X - 0.5, z, 0.6);
  for (let i = 0; i < 5; i++) k.cyl(0.1, 0.1, 1.1 + (i % 3) * 0.2, -4.9 + (i % 2) * 0.24, 0, 1.6 + i * 0.2, { c: ['#7a4426', '#a8683a', '#3a2a26', '#c89a5a', '#6a2e24'][i], s: 14, rz: 0.05 });
  w.prop(-4.8, 2, 0.6);
  // il tappeto, la vetrina vista da dentro, la porta
  k.box(3, 0.02, 2, 0, 0.005, 0.9, { c: '#7a2e24', ao: 0 }).box(2.7, 0.022, 1.7, 0, 0.007, 0.9, { c: '#b8864a', ao: 0 }).box(2.5, 0.024, 1.5, 0, 0.009, 0.9, { c: '#7a2e24', ao: 0 });
  k.box(2.3, 1.6, 0.1, -2.9, 0.9, Zf - 0.05, { c: '#ffa878', e: 0.8 }).box(2.6, 0.1, 0.5, -2.9, 0.8, Zf - 0.25, { c: LEGNO, p: 2 });
  for (const q of [-1.2, 0, 1.2]) k.box(0.08, 1.7, 0.16, -2.9 + q, 0.86, Zf - 0.07, { c: LEGNO });
  for (let i = 0; i < 4; i++) paio(k, -3.7 + i * 0.54, 0.9, Zf - 0.27, Math.PI + 0.2, CUOIO[i + 1], i % 2);
  k.box(1.5, 2.6, 0.1, 0, 0, Zf - 0.05, { c: '#d8a850' }).box(1.3, 2.45, 0.16, 0, 0, Zf - 0.07, { c: LEGNO, p: 2 }).box(0.8, 1.1, 0.2, 0, 1.05, Zf - 0.07, { c: '#ffa878', e: 0.8 }).cyl(0.03, 0.09, 0.1, 0, 2.62, Zf - 0.2, { c: '#e2b04a', s: 14, p: 4 });
  lampada(w, k, -2.5, 0, H, VERDONE, '#a88458');
  lampada(w, k, 2.5, 0, H, VERDONE, '#a88458');
  w.lamps.push([0, 2.6, 2.4, '#5a4430']);
};

/* ---------- Il lavoro ---------- */
const nuove = l => ({ id: SCARPE, slot: 'piedi', rar: 2, lvl: l, name: 'Scarpe Risuolate', crit: 3, hp: 12 + l * 2, vig: 8, val: 120 + l * 30 });
export async function calzolaio(d) {
  const s = G.S,
    f = s.flags,
    C = 'Calzolaio',
    prima = !f.v_calzolaio;
  f.v_calzolaio = 1;
  if (prima) {
    await d.say('', 'Suona una campanella. Odore di cuoio e di colla. Il calzolaio guarda prima le scarpe, poi le facce.');
    await d.say(C, 'Io faccio scarpe. Ma il cuoio è cuoio: giacche, cinghie, cappelli. Quello che avete addosso, ve lo sistemo.');
  } else await d.say(C, ['Avete camminato, eh? Si sente dal tacco.', 'Eccovi. Fate vedere come vanno.', 'Pulitevi i piedi. Anzi no, che poi li guardo.'][(Math.random() * 3) | 0]);
  // le scarpe: un paio alla prima visita, e un altro se nel frattempo non ci sono piu'
  const mie = s.eq.piedi?.id === SCARPE ? s.eq.piedi : s.inv.find(i => i.id === SCARPE);
  let dono = 0;
  if (!mie && f.scarpe_cal !== s.lvl) {
    f.scarpe_cal = s.lvl;
    dono = 1;
    await d.say(C, prima ? 'E prendete queste. Le ho risuolate per uno che non è più passato. Il numero è giusto: è sempre giusto.' : 'Senza scarpe non si va da nessuna parte. Ne ho un altro paio.');
  }
  const max = finituraMassima(s.lvl),
    vecchie = i => i.id === SCARPE && i.lvl < s.lvl,
    daFare = () => ['armatura', 'testa', 'vita', 'piedi', 'amuleto'].map(k => s.eq[k]).filter(i => i && ((i.cal || 0) < max || vecchie(i))),
    fatti = [];
  while (daFare().length) {
    const L = daFare(),
      n = await d.ask([...(L.length > 1 ? ['Tutto quello che abbiamo addosso.'] : []), ...L.map(i => `${i.name}.`), fatti.length ? 'Basta così.' : 'Siamo a posto, grazie.']),
      q = L.length > 1 ? n - 1 : n;
    if (q >= L.length) break;
    const O = q < 0 ? L : [L[q]];
    for (const i of O) {
      const v = i.name;
      if (vecchie(i)) Object.assign(i, nuove(s.lvl), { base: null });
      rifinisci(i, max);
      fatti.push([v, i]);
    }
    G.valori();
    snd.sfx('pick');
    await d.say('', O.length > 1 ? 'Taglia, incolla, cuce, batte. Quando rialza la testa è tutto in fila sul banco, lucido.' : 'Punti piccoli, un filo di colla, tre colpi di martello.');
  }
  if (fatti.length) {
    UI.toast(`Migliorat${fatti.length > 1 ? 'i' : 'o'}: ${fatti.map(([, i]) => i.name).join(', ')}`, '#c3d6a0');
    await d.ask(['Quant’è il conto?']);
    await d.say(C, 'No, no, no, figurati.');
    if (prima) await d.say('', 'Ha già ripreso il martello. Non c’è neanche la cassa.');
  } else if (!daFare().length) {
    if (['armatura', 'testa', 'vita', 'piedi', 'amuleto'].some(k => s.eq[k])) await d.say(C, max < 5 ? 'Qui è tutto a posto. Fateci ancora un po’ di strada, e poi tornate.' : 'Meglio di così non si può. Lo dico io, che le cose le guardo da sotto.');
    else await d.say(C, dono ? 'Infilatele e tornate qui, che vi prendo le misure.' : 'E che cosa vi sistemo? Siete venuti senza niente addosso.');
  }
  UI.dirty = 1;
  if (dono) G.gainItem(nuove(s.lvl));
  G.save(true);
}
