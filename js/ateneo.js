// Varese, l'Università dell'Insubria da dentro: l'atrio e, al secondo piano, il Laboratorio Rosso con Simo e Sara.
import { THREE, TAU } from './core.js';
import { G } from './game.js';
import { UI } from './ui.js';
import { LOOKS } from './personaggi.js';
import { LAND } from './luoghi.js';
import { insegna } from './paesi.js';
import { pc } from './pc.js';
import * as snd from './audio.js';

const F = () => G.S.flags,
  vuoto = () => new THREE.Object3D(),
  VERDE = '#1f6a4a',
  ROSSO = '#b8262e',
  PIETRA = '#efe8dc';

/* ---------- Pezzi ---------- */
// muri con zoccolo e fascia colorata, controsoffitto a pannelli
function aula(w, k, { X, Z, H, muro, fascia, pav, soff = '#e8e4da', luce }) {
  w.stanza = [X, Z, H];
  k.box(X * 2, 0.1, Z * 2, 0, -0.09, 0, { c: pav, ao: 0 });
  for (const s of [-1, 1]) {
    k.box(X * 2, H, 0.5, 0, 0, s * (Z + 0.25), { c: muro, ao: 0.12 }).box(0.5, H, Z * 2, s * (X + 0.25), 0, 0, { c: muro, ao: 0.12 });
    k.box(X * 2, 1.05, 0.06, 0, 0, s * (Z - 0.03), { c: fascia }).box(X * 2, 0.07, 0.09, 0, 1.05, s * (Z - 0.045), { c: PIETRA }).box(0.06, 1.05, Z * 2, s * (X - 0.03), 0, 0, { c: fascia }).box(0.09, 0.07, Z * 2, s * (X - 0.045), 1.05, 0, { c: PIETRA });
  }
  k.box(X * 2 + 1, 0.3, Z * 2 + 1, 0, H, 0, { c: soff });
  for (let i = -2; i <= 2; i++)
    for (const z of [-Z * 0.5, Z * 0.5]) k.box(2.5, 0.05, 0.62, i * (X / 2.6), H - 0.05, z, { c: luce, e: 0.75 });
}
const sediaRuote = (k, x, z, ry, c) =>
  k.at(x, 0, z, ry, () => {
    k.box(0.48, 0.07, 0.46, 0, 0.44, 0, { c }).box(0.44, 0.46, 0.06, 0, 0.62, -0.23, { c, rx: -0.08 }).cyl(0.035, 0.035, 0.34, 0, 0.12, 0, { c: '#2a2a30', s: 8, p: 4 });
    for (let i = 0; i < 5; i++) k.at(0, 0, 0, (i * TAU) / 5, () => k.box(0.05, 0.04, 0.27, 0, 0.1, 0.13, { c: '#2a2a30' }).sph(0.035, 0, 0.04, 0.25, { c: '#1a1a20', s: 7 }));
  });
// computer da laboratorio: schermo, tastiera, case sotto il banco
function computer(k, x, z, ry, luce, o = {}) {
  k.at(x, 0.76, z, ry, () => {
    k.box(0.24, 0.02, 0.18, 0, 0, -0.12, { c: '#22242a' }).box(0.05, 0.16, 0.05, 0, 0.02, -0.14, { c: '#22242a' }).box(0.66, 0.42, 0.045, 0, 0.14, -0.12, { c: '#22242a' }).box(0.6, 0.35, 0.05, 0, 0.175, -0.115, { c: luce, e: o.spento ? 0 : 0.8 });
    if (!o.spento) for (let i = 0; i < 4; i++) k.box(0.18 + ((i * 7) % 5) * 0.06, 0.018, 0.052, -0.12 + ((i * 3) % 4) * 0.04, 0.24 + i * 0.065, -0.113, { c: '#ffffff', e: 0.7 });
    k.box(0.46, 0.022, 0.16, 0, 0, 0.14, { c: '#32343c' }).box(0.42, 0.024, 0.12, 0, 0.004, 0.14, { c: '#565a66' }).sph(0.034, 0.33, 0.012, 0.14, { c: '#32343c', ky: 0.5, kz: 1.4, s: 9 });
  });
}
const pianta = (k, x, z, s = 1) =>
  k.at(x, 0, z, 0, () => {
    k.cyl(0.34 * s, 0.26 * s, 0.55 * s, 0, 0, 0, { c: '#d8d0c4', s: 16 }).cyl(0.03, 0.05, 1 * s, 0, 0.5 * s, 0, { c: '#5a3a24', s: 6 });
    for (let i = 0; i < 11; i++) k.sph(0.2 * s, Math.sin(i * 2.4) * 0.3 * s, (1.25 + (i % 5) * 0.16) * s, Math.cos(i * 2.4) * 0.3 * s, { c: i % 2 ? '#4a8a3f' : '#3a7436', ky: 0.6, s: 8 });
  });
// una lavagna o una bacheca disegnata su tela
function foglio(w, k, x, y, z, W, H, px, disegna, telaio = '#b8bcc4') {
  const c = document.createElement('canvas');
  c.width = px;
  c.height = Math.round((px * H) / W);
  disegna(c.getContext('2d'), c.width, c.height);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(W, H), new THREE.MeshBasicMaterial({ map: t, color: '#f0e8e4' }));
  m.applyMatrix4(k.m.clone().multiply(new THREE.Matrix4().makeTranslation(x, y, z)));
  m.userData.insegna = 1;
  w.g.add(m);
  k.box(W + 0.14, H + 0.14, 0.06, x, y - H / 2 - 0.07, z - 0.04, { c: telaio, p: 4 });
}

/* ---------- L'atrio ---------- */
LAND.ateneo = (w, k) => {
  const X = 10.8,
    Z = 7,
    H = 5.4;
  aula(w, k, { X, Z, H, muro: '#d8ccb4', fascia: VERDE, pav: '#b8ac98', soff: '#c4baa6', luce: '#fff0d4' });
  // marmo a losanghe
  for (let i = 0; i < 14; i++) for (let j = 0; j < 9; j++) if ((i + j) % 2) k.box(1.5, 0.02, 1.5, -X + 0.85 + i * 1.54, 0.002, -Z + 0.8 + j * 1.55, { c: '#8fa294', ao: 0 });
  // la scala che sale verso sinistra, col corrimano
  for (let i = 0; i < 12; i++) k.box(0.56, 0.24 * (i + 1), 2, -4.4 - i * 0.54, 0, -5.9, { c: i % 2 ? '#d8d0c4' : '#cfc6b8' }).box(0.6, 0.05, 2.06, -4.4 - i * 0.54, 0.24 * (i + 1), -5.9, { c: '#f4efe4' }).cyl(0.022, 0.022, 0.95, -4.4 - i * 0.54, 0.24 * (i + 1), -4.95, { c: '#3a4a44', s: 6, p: 4 });
  k.box(7, 0.07, 0.09, -7.35, 2.62, -4.95, { c: VERDE, rz: -0.418, mid: 1 }).cyl(0.07, 0.08, 1.2, -4.1, 0, -4.95, { c: VERDE, s: 10 }).sph(0.1, -4.1, 1.26, -4.95, { c: '#e6c15a', s: 12, p: 4 });
  for (let i = 0; i < 5; i++) w.prop(-5 - i * 1.2, -5.9, 1.1);
  // il tabellone dei piani, di fianco al primo gradino
  insegna(w, k, -1.6, 3.05, -Z + 0.12, 3.3, 0.62, '2° piano', { sfondo: ROSSO, c: '#fff4ea', sub: 'LABORATORIO ROSSO', telaio: PIETRA, luce: '#fff4ec' });
  insegna(w, k, -1.6, 2.32, -Z + 0.12, 3.3, 0.5, '1° piano · Aule', { sfondo: VERDE, c: '#fff4ea', bordo: 0, telaio: PIETRA, luce: '#f4f0e8' });
  insegna(w, k, -1.6, 1.68, -Z + 0.12, 3.3, 0.5, 'Terra · Segreteria', { sfondo: '#4a5a6a', c: '#fff4ea', bordo: 0, telaio: PIETRA, luce: '#f4f0e8' });
  k.box(0.7, 0.16, 0.08, -3.75, 3.1, -Z + 0.1, { c: ROSSO }).cyl(0, 0.26, 0.34, -4.2, 3.0, -Z + 0.1, { c: ROSSO, rz: 1.57, s: 3, fz: 0.4 });
  // la portineria
  k.at(6.6, 0, -4, 0, () => {
    k.box(4, 1.08, 0.7, 0, 0, 0, { c: '#7a4a30', p: 2 }).box(4.2, 0.08, 0.92, 0, 1.08, 0, { c: PIETRA }).box(3.7, 0.7, 0.04, 0, 0.2, 0.36, { c: VERDE });
    k.box(0.5, 0.04, 0.34, -1.2, 1.16, 0.05, { c: '#f8f4ea', ry: 0.2 }).cyl(0.05, 0.05, 0.12, -0.7, 1.16, 0, { c: '#3a78b8', s: 12 }).cyl(0.13, 0.15, 0.03, 1.2, 1.16, 0.1, { c: '#e6c15a', s: 16, p: 4 }).sph(0.1, 1.2, 1.19, 0.1, { c: '#e6c15a', ky: 0.7, s: 14, p: 4 });
  });
  for (let i = -2; i < 3; i++) w.prop(6.6 + i * 0.85, -4, 0.55);
  // le chiavi appese dietro
  k.box(2.6, 1.3, 0.08, 6.9, 1.6, -Z + 0.05, { c: '#7a4a30', p: 2 });
  for (let i = 0; i < 24; i++) k.box(0.05, 0.16, 0.03, 5.85 + (i % 8) * 0.3, 1.8 + ((i / 8) | 0) * 0.36, -Z + 0.12, { c: i === 11 ? ROSSO : '#e6c15a', p: 4 });
  w.clock(k, 3, 3.9, -Z + 0.12, 0.62);
  // bacheca, panche, piante e distributore
  k.at(-X + 0.1, 0, 1.2, Math.PI / 2, () =>
    foglio(w, k, 0, 1.95, 0.08, 3.6, 1.7, 640, (g, W, Y) => {
      g.fillStyle = '#b88a58';
      g.fillRect(0, 0, W, Y);
      const A = [['ESAMI', 'rinviati a domani', '#fff8e8', 26, 20, 150, 120], ['CERCO', 'coinquilino puntuale', '#d8f0e0', 200, 34, 160, 96], ['VENDO', 'orologio (fermo)', '#ffe8a8', 388, 18, 150, 110], ['LAB. ROSSO', 'sempre aperto', '#ffd0cc', 60, 168, 190, 104], ['RIPETIZIONI', 'di pazienza', '#d8e4ff', 290, 160, 170, 112], ['GATTI', 'grigi: non dargli il tonno', '#fff8e8', 486, 150, 130, 122]];
      for (const [t, s, c, x, y, a, b] of A) {
        g.save();
        g.translate(x + a / 2, y + b / 2);
        g.rotate(((x * 7) % 11) * 0.012 - 0.06);
        g.fillStyle = c;
        g.fillRect(-a / 2, -b / 2, a, b);
        g.fillStyle = '#c0302a';
        g.beginPath();
        g.arc(0, -b / 2 + 9, 6, 0, 7);
        g.fill();
        g.fillStyle = '#2a2a34';
        g.textAlign = 'center';
        g.font = '700 24px Alegreya, Georgia, serif';
        g.fillText(t, 0, 0, a - 14);
        g.font = '500 17px Alegreya, Georgia, serif';
        g.fillText(s, 0, 26, a - 14);
        g.restore();
      }
    }, '#7a4a30'));
  for (const [x, z, r] of [[-7.6, 4.9, Math.PI], [7.4, 4.9, Math.PI]]) {
    k.at(x, 0, z, r, () => k.box(2.8, 0.09, 0.6, 0, 0.44, 0, { c: '#a8784a', p: 2 }).box(0.1, 0.44, 0.5, 1.1, 0, 0, { c: '#3a4a44', p: 4 }).box(0.1, 0.44, 0.5, -1.1, 0, 0, { c: '#3a4a44', p: 4 }));
    for (const q of [-0.8, 0.8]) w.prop(x + q, z, 0.6);
  }
  pianta(k, -9.6, -2.6, 1.2);
  pianta(k, 3.4, 6.2, 1.1);
  pianta(k, -3.4, 6.2, 1.1);
  k.at(X - 0.55, 0, 0.6, -Math.PI / 2, () => {
    k.box(1.3, 2.1, 0.8, 0, 0, 0, { c: '#c8443a', p: 4 }).box(0.8, 1.3, 0.05, -0.14, 0.6, 0.4, { c: '#fff0d0', e: 0.7 }).box(0.24, 0.5, 0.05, 0.44, 1, 0.41, { c: '#2a2a30' });
    for (let i = 0; i < 12; i++) k.box(0.14, 0.22, 0.06, -0.42 + (i % 4) * 0.19, 0.72 + ((i / 4) | 0) * 0.38, 0.42, { c: ['#e8b030', '#3a78b8', '#5a9a4a', '#a85a9a'][i % 4] });
  });
  w.prop(X - 0.6, 0.6, 0.9);
  // la vetrata d'ingresso, con la luce delle sei
  k.box(5.6, 3.9, 0.08, 0, 0, Z - 0.05, { c: w.Z.day ? '#bfe0f0' : '#ffb070', e: 0.75 });
  for (let i = -2; i <= 2; i++) k.box(0.12, 3.9, 0.2, i * 1.36, 0, Z - 0.08, { c: '#e8e4da' });
  k.box(5.8, 0.16, 0.24, 0, 2.7, Z - 0.08, { c: '#e8e4da' }).box(5.9, 0.2, 0.26, 0, 3.86, Z - 0.08, { c: '#e8e4da' });
  for (const s of [-1, 1]) k.box(0.06, 0.7, 0.1, s * 0.18, 0.95, Z - 0.22, { c: VERDE, p: 4 });
  k.box(3, 0.03, 1.6, 0, 0, 5.4, { c: VERDE, ao: 0 });
  for (const x of [-6, 0, 6]) w.lamps.push([x, 4.2, 0, '#8a7454']);
};

/* ---------- Il Laboratorio Rosso ---------- */
LAND.lab_rosso = (w, k) => {
  const X = 10.4,
    Z = 6.6,
    H = 4.6;
  aula(w, k, { X, Z, H, muro: '#cdb8ac', fascia: ROSSO, pav: '#8e807a', soff: '#b8aaa2', luce: '#fff0e4' });
  for (let i = 0; i < 14; i++) k.box(0.025, 0.02, Z * 2, -X + i * 1.5, 0, 0, { c: '#74686a', ao: 0 });
  // la riga rossa che gira tutta la stanza
  for (const s of [-1, 1]) k.box(X * 2, 0.34, 0.07, 0, 3.5, s * (Z - 0.03), { c: ROSSO }).box(0.07, 0.34, Z * 2, s * (X - 0.03), 3.5, 0, { c: ROSSO });
  // le file di computer lungo i muri
  const banco = (x, z, ry, L, n, luci) => {
    k.at(x, 0, z, ry, () => {
      k.box(L, 0.06, 0.85, 0, 0.7, 0, { c: '#f0e8e0' }).box(L, 0.08, 0.05, 0, 0.68, 0.43, { c: ROSSO });
      for (let i = 0; i <= n; i++) k.box(0.06, 0.7, 0.75, -L / 2 + 0.06 + (i * (L - 0.12)) / n, 0, 0, { c: '#8a8a94', p: 4 });
      for (let i = 0; i < n; i++) {
        const u = -L / 2 + (L / n) * (i + 0.5);
        computer(k, u, -0.05, 0, luci[i % luci.length], { spento: i % 4 === 3 });
        sediaRuote(k, u + ((i * 5) % 3) * 0.08, 0.85, Math.PI + ((i * 3) % 5) * 0.16 - 0.3, i % 2 ? '#a8323a' : '#32343c');
      }
    });
    for (let i = 0; i < Math.ceil(L / 1.1); i++) {
      const u = -L / 2 + 0.55 + i * 1.1;
      w.prop(x + Math.cos(ry) * u, z - Math.sin(ry) * u, 0.72);
    }
  };
  banco(-X + 0.6, 0.2, Math.PI / 2, 8, 4, ['#5a8ac8', '#4ab0a0', '#5a6ac0']);
  banco(X - 0.6, 1.6, -Math.PI / 2, 5.4, 3, ['#4ab0a0', '#5a8ac8', '#c86a7a']);
  // il tavolo in mezzo, dove si studia
  k.at(0, 0, -1.1, 0, () => {
    k.box(4.2, 0.07, 1.25, 0, 0.71, 0, { c: '#a87c52', p: 2 }).box(4.2, 0.1, 0.06, 0, 0.64, 0.6, { c: ROSSO });
    for (const s of [-1, 1]) for (const q of [-1, 1]) k.box(0.09, 0.7, 0.09, s * 1.95, 0, q * 0.5, { c: '#4a4a54', p: 4 });
    // i portatili di Simo e Sara, aperti verso di loro
    for (const [x, c] of [[-1.05, '#3a3e48'], [1.0, '#b88a92']]) k.box(0.5, 0.025, 0.34, x, 0.78, -0.12, { c }).box(0.5, 0.33, 0.025, x, 0.8, 0.07, { c, rx: 0.22 }).box(0.45, 0.28, 0.02, x, 0.83, 0.052, { c: '#a8d0f0', e: 0.7, rx: 0.22 });
    for (const [x, z, n] of [[-0.1, -0.1, 4], [1.75, 0.15, 3], [-1.8, 0.1, 5]]) for (let i = 0; i < n; i++) k.box(0.36 - i * 0.015, 0.055, 0.26, x, 0.78 + i * 0.056, z, { c: ['#b8262e', '#2a5a8a', '#e0a83a', '#3a7a5a', '#6a4a8a'][(i + n) % 5], ry: i * 0.14 });
    for (const [x, z, r] of [[-0.55, 0.32, 0.3], [0.45, 0.28, -0.2], [0.35, -0.3, 0.1]]) k.box(0.21, 0.008, 0.3, x, 0.78, z, { c: '#fbf8ee', ry: r }).box(0.15, 0.01, 0.012, x, 0.781, z - 0.05, { c: '#5a6a9a', ry: r }).box(0.15, 0.01, 0.012, x, 0.781, z + 0.02, { c: '#5a6a9a', ry: r });
    for (const [x, c] of [[-1.55, '#b8262e'], [0.62, '#f4efe4']]) k.cyl(0.05, 0.042, 0.1, x, 0.78, 0.36, { c, s: 14 }).cyl(0.043, 0.043, 0.01, x, 0.868, 0.36, { c: '#3a2014', s: 14 });
    // la moka, a riposo tra un ripasso e l'altro
    k.at(0.05, 0.78, 0.4, 0.5, () => k.cyl(0.07, 0.095, 0.13, 0, 0, 0, { c: '#b8c0c8', s: 8, p: 4 }).cyl(0.1, 0.07, 0.15, 0, 0.13, 0, { c: '#c8d0d8', s: 8, p: 4 }).cyl(0, 0.09, 0.05, 0, 0.28, 0, { c: '#b8c0c8', s: 8, p: 4 }).sph(0.02, 0, 0.34, 0, { c: '#1a1a1e', s: 8 }).box(0.03, 0.14, 0.03, 0.14, 0.13, 0, { c: '#1a1a1e' }));
  });
  sediaRuote(k, -1.05, -2.15, 0, '#a8323a');
  sediaRuote(k, 1, -2.15, 0, '#a8323a');
  sediaRuote(k, -2.9, 0.3, 2.4, '#32343c');
  for (const x of [-1.6, -0.5, 0.5, 1.6]) w.prop(x, -1.1, 0.75);
  for (const x of [-1.05, 1]) w.prop(x, -2.2, 0.45);
  // la lavagna, che nessuno può cancellare
  k.at(-3.6, 0, -Z + 0.06, 0, () => {
    foglio(w, k, 0, 2.15, 0.08, 4.4, 1.9, 1024, lavagna);
    k.box(4.2, 0.05, 0.14, 0, 1.12, 0.12, { c: '#b8bcc4', p: 4 }).box(0.34, 0.07, 0.09, 1.4, 1.17, 0.12, { c: '#3a3a44' });
    for (let i = 0; i < 3; i++) k.cyl(0.015, 0.015, 0.13, -1 + i * 0.2, 1.19, 0.12, { c: ['#c0302a', '#2a5ab0', '#2a8a4a'][i], rz: 1.57, mid: 1, s: 7 });
  });
  insegna(w, k, 2.9, 2.75, -Z + 0.13, 4.2, 0.95, 'LABORATORIO ROSSO', { sfondo: ROSSO, c: '#fff4ea', sub: 'secondo piano', telaio: '#7a1a20', luce: '#fff0ec' });
  w.clock(k, 6.4, 2.75, -Z + 0.12, 0.46);
  // il computer in fondo: vecchio, grande, con lo schermo ai fosfori rossi
  {
    const [x, z] = w.S.pc;
    k.at(x, 0, z, -0.72, () => {
      k.box(1.7, 0.07, 0.95, 0, 0.7, 0, { c: '#a8784a', p: 2 });
      for (const s of [-1, 1]) k.box(0.08, 0.7, 0.8, s * 0.78, 0, 0, { c: '#7a5434', p: 2 });
      k.box(0.8, 0.14, 0.62, 0, 0.77, -0.08, { c: '#d8ccb0' }).box(0.26, 0.03, 0.02, 0.2, 0.83, 0.24, { c: '#3a3428' }).box(0.03, 0.03, 0.02, -0.3, 0.83, 0.24, { c: '#ff4a3a', e: 2.4 });
      k.box(0.72, 0.6, 0.5, 0, 0.91, -0.08, { c: '#d8ccb0' }).box(0.5, 0.46, 0.2, 0, 0.98, -0.38, { c: '#c4b898' }).box(0.6, 0.46, 0.03, 0, 0.98, 0.17, { c: '#2a1c18' }).box(0.53, 0.39, 0.03, 0, 1.015, 0.178, { c: '#5a0f10', e: 0.7 });
      for (let i = 0; i < 5; i++) k.box([0.3, 0.2, 0.36, 0.16, 0.08][i], 0.022, 0.03, -0.2 + [0.15, 0.1, 0.18, 0.08, 0.04][i], 1.33 - i * 0.065, 0.184, { c: '#ff5a48', e: 2 });
      k.box(0.6, 0.035, 0.2, 0, 0.77, 0.36, { c: '#c4b898' }).box(0.54, 0.02, 0.15, 0, 0.795, 0.36, { c: '#8a8068' });
      // il biglietto
      k.box(0.24, 0.17, 0.012, 0.3, 1.42, 0.185, { c: '#ffe870', rz: -0.12 });
    });
    w.prop(x, z, 0.95);
    w.lamps.push([x - 1, 2, z + 1.2, '#7a2018']);
  }
  // la porta, i manifesti e le finestre sulla città
  k.box(1.9, 2.9, 0.1, 0, 0, Z - 0.05, { c: PIETRA }).box(1.5, 2.65, 0.16, 0, 0, Z - 0.07, { c: ROSSO, p: 2 }).box(0.36, 1.1, 0.2, 0.36, 1.2, Z - 0.07, { c: '#fff0d8', e: 0.6 });
  for (const x of [-5.6, 5.6])
    k.at(x, 1.3, Z - 0.06, Math.PI, () => {
      k.box(3, 1.9, 0.1, 0, 0, 0, { c: PIETRA }).box(2.7, 1.6, 0.14, 0, 0.15, 0, { c: w.Z.day ? '#a8d4f0' : '#ffa878', e: 0.75 }).box(0.08, 1.6, 0.2, 0, 0.15, 0, { c: PIETRA });
      for (let i = 0; i < 7; i++) k.box(2.7, 0.03, 0.05, 0, 1.68 - i * 0.075, 0.13, { c: '#f4ece4', rx: 0.5 });
    });
  pianta(k, -8.9, -5.2, 0.9);
  // il plotter, che sta ancora finendo una mappa
  k.at(-2.9, 0, Z - 0.75, Math.PI, () => {
    k.box(2, 0.34, 0.6, 0, 0.8, 0, { c: '#d8d4cc' }).box(2.06, 0.1, 0.66, 0, 1.14, 0, { c: '#4a4a54' }).box(0.34, 0.03, 0.2, 0.75, 1.25, 0.1, { c: '#5ad0a0', e: 0.9 }).box(1.6, 0.9, 0.02, -0.05, 0.02, 0.33, { c: '#f6f2e6', rx: -0.12 });
    for (const s of [-1, 1]) k.box(0.08, 0.8, 0.5, s * 0.85, 0, 0, { c: '#4a4a54', p: 4 });
    for (const [x, y, l, r, c] of [[-0.5, 0.3, 0.5, 0.5, ROSSO], [-0.1, 0.5, 0.5, -0.3, ROSSO], [0.35, 0.42, 0.55, 0.4, '#3a6ab0'], [-0.3, 0.68, 0.6, 0.1, '#3a8a5a']]) k.box(l, 0.025, 0.02, x, y, 0.355 + (0.5 - y) * 0.12, { c, rz: r });
  });
  for (const x of [-3.6, -2.9, -2.2]) w.prop(x, Z - 0.75, 0.55);
  for (const [x, z] of [[-5.4, 0], [0, 0.4], [5.4, 0.4]]) w.lamps.push([x, 4, z, '#75605a']);
};
// grafo delle strade, moka e promemoria: la calligrafia è di due persone diverse
function lavagna(g, W, H) {
  g.fillStyle = '#f8f8f6';
  g.fillRect(0, 0, W, H);
  g.lineCap = g.lineJoin = 'round';
  const N = [[70, 120], [170, 70], [280, 130], [200, 220], [330, 250], [420, 90], [480, 200], [400, 330], [120, 320], [250, 370]],
    E = [[0, 1], [1, 2], [2, 3], [3, 0], [2, 5], [5, 6], [6, 4], [4, 3], [4, 7], [3, 8], [8, 9], [9, 7]],
    via = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 7]];
  const linee = (L, c, s) => {
    g.strokeStyle = c;
    g.lineWidth = s;
    for (const [a, b] of L) {
      g.beginPath();
      g.moveTo(...N[a]);
      g.quadraticCurveTo((N[a][0] + N[b][0]) / 2 + 9, (N[a][1] + N[b][1]) / 2 - 9, ...N[b]);
      g.stroke();
    }
  };
  linee(E, '#2a5ab0', 5);
  linee(via, '#d0302c', 8);
  N.forEach(([x, y], i) => {
    g.fillStyle = i === 7 ? '#d0302c' : '#ffffff';
    g.strokeStyle = '#1f2430';
    g.lineWidth = 4;
    g.beginPath();
    g.arc(x, y, 14, 0, 7);
    g.fill();
    g.stroke();
  });
  g.fillStyle = '#1f2430';
  g.font = '700 30px Alegreya, Georgia, serif';
  g.fillText('casa', 40, 90);
  g.fillText('esame', 372, 384);
  g.save();
  g.translate(545, 66);
  g.rotate(-0.02);
  g.fillStyle = '#d0302c';
  g.font = '800 48px Alegreya, Georgia, serif';
  g.fillText('NON CANCELLARE!', 0, 0, 440);
  g.fillStyle = '#2a5ab0';
  g.font = '700 38px Alegreya, Georgia, serif';
  g.fillText('PC in fondo, password:', 0, 78, 440);
  g.fillStyle = '#1f2430';
  g.font = '800 44px Alegreya, Georgia, serif';
  g.fillText('colore del lab + piano', 0, 134, 440);
  g.fillStyle = '#2a8a4a';
  g.font = '600 32px Alegreya, Georgia, serif';
  g.fillText('tentativi: 73 (uno solo giusto)', 0, 206, 440);
  g.fillText('moka: 14 (tutte giuste)', 0, 250, 440);
  g.restore();
  g.strokeStyle = '#d0302c';
  g.lineWidth = 6;
  g.beginPath();
  g.ellipse(745, 188, 222, 42, -0.02, 0, 7);
  g.stroke();
}

/* ---------- Chi c'è, e che cosa dice ---------- */
export function atrio(ST) {
  const [x, z] = G.world.S.scale;
  G.thing(null, x, z, { m: vuoto(), r: 2.6, label: 'Sali al secondo piano', glow: '#ff7a6a', gs: 1.6, gy: 1.9, fn: () => G.enter('lab_rosso') });
  G.thing(null, -9, 1.2, { m: vuoto(), r: 2.4, label: 'Leggi la bacheca', glow: '#ffe0a0', gs: 0.5, gy: 2, fn: () => UI.talk(null, async d => {
    await d.say('', `«Esami: rinviati a domani.» Qualcuno ha aggiunto a penna: «${F().eterna_vinta ? 'È domani! AIUTO!' : 'Quale domani?'}»`);
    await d.say('', '«Vendo orologio, fermo. Segna l’ora esatta da tre giorni.»');
  }) });
}

const ENTRA = [
  ['', 'La porta è rossa, la fascia sul muro è rossa, le sedie sono quasi tutte rosse. Qualcuno, a suo tempo, ha preso il nome sul serio.'],
  ['Mirk', 'Un’aula computer accesa di venerdì sera. A te non viene in mente niente?', '+ste +mirko ~eterna_vinta'],
  ['Ste', 'Un esame, due moka e nessuna voglia di parlarne.', '+ste +mirko ~eterna_vinta'],
  ['Mirk', 'Stesso odore. Plastica calda e caffè.', '+ste +mirko #eterna_vinta'],
];
const INCONTRO = [
  ['Simo', 'Ste? Mirk? Non ci credo. Sara, guarda chi c’è!', '+ste +mirko'],
  ['Simo', 'Ste? Non ci credo. Sara, guarda chi c’è! E Mirk?', '+ste -mirko'],
  ['Ste', 'Mirk arriva. Prima devo andarlo a riprendere.', '+ste -mirko'],
  ['Simo', 'Ciao! Siete amici di Ste e Mirk? Noi facciamo lo stesso corso.', '-ste'],
  ['Sara', 'I nostri compagni di corso preferiti. Quelli che venivano a studiare e poi parlavano di draghi.', '+ste'],
  ['Mirk', 'Erano draghi molto didattici.', '+mirko'],
  ['Ste', 'Siete qui da venerdì?', '+ste ~eterna_vinta'],
  ['Simo', 'Abbiamo prenotato fino alle sei e un quarto. Sono ancora le sei.', '~eterna_vinta'],
  ['Sara', 'So il programma a memoria. Anche al contrario.', '~eterna_vinta'],
  ['Simo', 'Io so il programma. Il contrario lo lascio a lei.', '~eterna_vinta'],
  ['Sara', 'È sabato, l’avete visto? L’esame è lunedì. E adesso lunedì esiste davvero.', '#eterna_vinta'],
  ['Simo', 'Era meglio quando non esisteva.', '#eterna_vinta'],
  ['Ste', 'Sentite: mi sposo con Sofia. Sabato, a Daverio. Siete invitati.', '+ste ~eterna_vinta'],
  ['Sara', 'Se arriva sabato, ci siamo!', '+ste ~eterna_vinta'],
  ['Ste', 'Oggi mi sposo con Sofia, a Daverio. Siete invitati.', '+ste #eterna_vinta ~game_done'],
  ['Sara', 'Oggi? Chiudi i libri, Simo!', '+ste #eterna_vinta ~game_done'],
  ['Simo', 'Intanto guardate là in fondo. Il vostro computer è ancora acceso: nessuno ha mai avuto il coraggio di spegnerlo.', '+ste ~pc_rosso'],
  ['Simo', 'Se li vedete, dite che il loro computer in fondo è ancora acceso. Nessuno ha mai avuto il coraggio di spegnerlo.', '-ste'],
];
const PAROLE = {
  simo: [
    ['Simo', 'Bella festa, a Villa Morotti. Io ho ballato. Ci sono testimoni, purtroppo.', '#game_done'],
    ['Simo', 'Lunedì c’è l’esame. Stasera però c’è la torta. Un problema alla volta.', '#eterna_vinta ~game_done'],
    ['Simo', 'Una mappa vera, che porta in un posto vero? In PHP? Siete completamente matti. Complimenti.', '#mappa_ok ~eterna_vinta'],
    ['Simo', 'Se vi serve la password del vostro computer, è scritta sulla lavagna. Sicurezza informatica: insufficiente.', '~mappa_ok ~pc_rosso'],
    ['Simo', 'Settantatré tentativi. Io alla terza mappa finita nel lago avrei cambiato facoltà.', '~mappa_ok #pc_rosso'],
  ],
  sara: [
    ['Sara', 'La sposa era bellissima. E voi quattro davanti all’altare sembravate quasi seri.', '#game_done'],
    ['Sara', 'Io ho il vestito pronto. Simo ha una cravatta sola, ed è rossa. Ovviamente.', '#eterna_vinta ~game_done'],
    ['Sara', 'Allora la mappa funziona! Portatela al professore. Così smette di chiedere a noi che fine ha fatto.', '#mappa_ok ~eterna_vinta'],
    ['Ste', 'Mirk, quella mappa dovremmo portargliela.', '#mappa_ok ~eterna_vinta +ste +mirko'],
    ['Mirk', 'Settantatré tentativi, tre paline e un carro attrezzi. Ci danno trenta lo stesso.', '#mappa_ok ~eterna_vinta +ste +mirko'],
    ['Sara', 'Quando il tempo riparte vi aspettiamo per un caffè. Stesso tavolo, stessa moka.', '~mappa_ok'],
  ],
};
export function laboratorio(ST) {
  const W = G.world,
    f = F(),
    amici = {};
  const parla = k => e => UI.talk(e, async d => {
    if (!f.v_lab) {
      for (const [n, t, c] of INCONTRO) if (G.vale(c)) await d.say(n, t);
      f.v_lab = 1;
      if (G.S.party.includes('ste')) f.lab_invito = 1;
      return;
    }
    // chi era con gli altri mentre Ste e Mirk erano via li ritrova qui
    if (!f.lab_invito && G.vale('+ste')) {
      f.lab_invito = 1;
      await d.say('Sara', 'Ste! Ci avevano detto che eri in giro a salvare il tempo.');
      await d.say('Ste', 'E a invitare gente. Mi sposo, a Daverio: vi voglio lì tutti e due.');
      return;
    }
    for (const [n, t, c] of PAROLE[k]) if (G.vale(c)) await d.say(n, t);
  });
  for (const [k, n, x] of [['simo', 'Simo', -1.05], ['sara', 'Sara', 1]]) {
    const e = (amici[k] = G.npc(k, x, -2.12, 0, LOOKS[k], n, () => parla(k)(e), { st: 'sit', fisso: 1, libero: 1 }));
    e.dy = k === 'sara' ? 0.04 : 0;
    G.inter[G.inter.length - 1].r = 3.1;
  }
  G.thing(null, -3.6, -5.3, { m: vuoto(), r: 2.3, label: 'Guarda la lavagna', glow: '#ffe0d0', gs: 0.5, gy: 2.2, fn: () => ST.scritta([
    ['', 'Una rete di strade, una sola linea rossa che arriva dall’altra parte e una nota cerchiata: «PC in fondo, password: colore del lab + piano».'],
    ['Mirk', 'È la mia calligrafia. «Non cancellare» invece è la tua.', '+ste +mirko'],
    ['Ste', 'Ha funzionato: non l’ha cancellata nessuno.', '+ste +mirko'],
  ]) });
  const [px, pz] = W.S.pc;
  G.thing(null, px - 0.6, pz + 0.6, { m: vuoto(), r: 2.4, label: 'Accendi lo schermo', glow: '#ff5a48', gs: 1.1, gy: 1.5, fn: () => schermo(ST) });
}
export function entraLab(ST) {
  const f = F();
  if (f.v_lab_entra) return;
  f.v_lab_entra = 1;
  return ST.scritta(ENTRA);
}

/* ---------- Il computer che nessuno ha mai spento ---------- */
async function schermo(ST) {
  const f = F();
  let r = -1;
  await UI.talk(null, async d => {
    if (!f.pc_rosso) await d.say('', 'Un vecchio computer coi fosfori rossi. Sul monitor, un biglietto: «NON SPEGNERE. STA CALCOLANDO.»');
    if (!G.vale('+ste')) {
      await d.say('', 'Sullo schermo lampeggia una riga sola: «utente: ste_e_mirk, password:».');
      await d.say('Simo', 'Quello è di Ste e Mirk. Senza di loro non parla con nessuno.');
      return;
    }
    if (f.pc_rosso) return (r = 1);
    await d.say('Ste', 'Non può essere ancora acceso.');
    if (G.vale('+mirko')) await d.say('Mirk', 'L’alimentatore l’avevo montato io. Certo che è ancora acceso.');
  });
  if (!G.vale('+ste')) return;
  if (r < 0)
    await UI.talk(null, async d => {
      for (let n = 1; ; n++) {
        await d.say('', 'utente: ste_e_mirk. Password?');
        r = await d.ask(['moka', 'rosso2', '12345678', 'Lasciamo stare.']);
        if (r === 1 || r === 3) return;
        snd.sfx('bad');
        await d.say('', r ? 'ACCESSO NEGATO. «Quella era la password del professore.»' : 'ACCESSO NEGATO. «Quella è la password della moka.»');
        if (!r) await d.say('Ste', 'Avevamo una password anche per la moka?');
        if (n > 2) {
          await d.say('Simo', '«rosso2». È scritto sulla lavagna, in grande, da anni.');
          r = 1;
          return;
        }
        await d.say('Sara', 'Leggete la lavagna!');
      }
    });
  if (r !== 1) return;
  G.mode = 'talk';
  const mappa = await terminale();
  if (mappa) await pc('traccia');
  G.mode = 'play';
  if (f.pc_rosso) return;
  f.pc_rosso = 1;
  snd.sfx('seal');
  await ST.scritta([
    ['Ste', 'C’è ancora tutto. Anche la lista delle cose da fare.', '+ste'],
    ['Mirk', 'Una non l’abbiamo spuntata: «spegnere il computer».', '+mirko'],
    ['Simo', 'Non provateci nemmeno.'],
    ['Sara', 'Tenete: era nel cassetto, sotto dodici filtri del caffè. È vostro.'],
  ]);
  ST.dai('badge');
  G.S.lim = Math.min(100, (G.S.lim || 0) + 40);
  G.gainXp(50 + G.S.lvl * 14);
  UI.toast('Avete trovato il segreto del Laboratorio Rosso', '#ff9a8a');
  G.save(true);
}
const RIGHE = [
  ['login: ste_e_mirk', 0.5], ['password: ******', 0.6], ['Bentornati. Ultimo accesso: venerdì, 18:00', 0.5], ['', 0.1],
  ['$ ls', 0.5], ['appunti.txt   appunti_definitivi.txt', 0.1], ['appunti_definitivi_VERI.txt', 0.1], ['da_fare.txt   mappa.php   moka.php', 0.4], ['', 0.1],
  ['$ php moka.php', 0.5], ['      ( (', 0.05], ['     ___) )', 0.05], ['    |___|/|', 0.05], ['     )_( _|', 0.05], ['    /___\\', 0.05], ['caffè pronto. È il numero 14.', 0.5], ['', 0.1],
  ['$ php mappa.php', 0.5], ['tentativo  1: la strada finisce nel lago', 0.25], ['tentativo  2: nel lago, ma da nord', 0.25], ['tentativo 17: torna in laboratorio', 0.25], ['tentativo 41: errore, manca il caffè', 0.25], ['tentativo 72: quasi', 0.6], ['tentativo 73: OK', 0.5],
  ['  casa o--.      .--o esame', 0.08], ["          '-o--o-'", 0.5], ['', 0.1],
  ['$ cat da_fare.txt', 0.5], ['[x] tracciare la mappa', 0.25], ['[x] passare l’esame', 0.25], ['[ ] spegnere il computer', 0.25], ['[x] restare amici', 0.6],
];
// lo schermo rosso: scrive da solo, un tocco lo fa correre; restituisce 1 se si vuole rifare la mappa
function terminale() {
  if (G.fast && !G.pcLento) return Promise.resolve(0);
  const t = document.createElement('template');
  t.innerHTML = `<div class="term" role="dialog" aria-label="Il vecchio computer del Laboratorio Rosso"><section><pre></pre><footer>${F().mappa_ok ? '<button class="btn s" data-m>Ritracciate la mappa</button>' : ''}<button class="btn s" data-x>Salta</button></footer></section></div>`;
  const E = t.content.firstElementChild,
    pre = E.querySelector('pre'),
    x = E.querySelector('[data-x]'),
    m = E.querySelector('[data-m]');
  document.getElementById('ui').append(E);
  let T = 0;
  const Q = RIGHE.map(([s, p]) => {
    const da = T;
    T += (s[0] === '$' ? s.length * 0.06 : s.length * 0.008) + p;
    return { s, da, v: s[0] === '$' ? 1 / 0.06 : 125 };
  });
  return new Promise(fatto => {
    let ora = 0,
      prima = performance.now(),
      clic = 0,
      vivo = 1;
    const chiudi = r => {
      if (!vivo) return;
      vivo = 0;
      snd.sfx('ui');
      removeEventListener('keydown', tasto, true);
      E.remove();
      fatto(r);
    };
    const avanti = () => (ora < T ? (ora = T) : chiudi(0));
    const tasto = e => {
      e.stopImmediatePropagation();
      if (e.repeat) return;
      if (['Enter', 'Space', 'KeyE', 'Escape'].includes(e.code)) {
        e.preventDefault();
        avanti();
      }
    };
    addEventListener('keydown', tasto, true);
    x.onclick = avanti;
    if (m) m.onclick = () => chiudi(1);
    pre.onclick = () => ora < T && (ora = T);
    const giro = t => {
      if (!vivo) return;
      const dt = Math.min(0.1, Math.max(0, (t - prima) / 1000));
      prima = t;
      ora += dt;
      const L = Q.filter(q => ora >= q.da);
      pre.textContent = L.map(q => q.s.slice(0, Math.ceil((ora - q.da) * q.v))).join('\n') + (ora % 0.8 < 0.45 ? '█' : ' ');
      pre.scrollTop = pre.scrollHeight;
      const u = L[L.length - 1];
      clic -= dt;
      if (u && clic < 0 && (ora - u.da) * u.v < u.s.length) {
        clic = 0.075;
        snd.sfx('tasto');
      }
      const n = ora < T ? 'Salta' : 'Tornate in laboratorio';
      if (x.textContent !== n) x.textContent = n;
      requestAnimationFrame(giro);
    };
    requestAnimationFrame(giro);
  });
}
