// Castiglione Olona, il borgo antico: la festa «Arte e degustazione» e la caccia di Fabri alle annate.
import { THREE, TAU } from './core.js';
import { G } from './game.js';
import { UI } from './ui.js';
import { genItem } from './data.js';
import { LOOKS } from './personaggi.js';
import { NPCS } from './trama.js';
import { HOUSES, LAND, TREES, aiuola, alpi, campanile, casa, panca } from './luoghi.js';
import { insegna } from './paesi.js';
import { porta } from './provincia.js';
import { filo } from './villa.js';
import * as snd from './audio.js';

const S = Math.sin,
  C = Math.cos,
  F = () => G.S.flags,
  vuoto = () => new THREE.Object3D(),
  LEGNO = { c: '#7a5434', p: 2 },
  SCURO = '#4a3020';

HOUSES.borgo = { ...HOUSES.castiglione, cotto: 0.35, sasso: 0.5, fiori: 1, tall: 1.12 };
TREES.borgo = TREES.castiglione;

/* ---------- Quello che sta sui banchi ---------- */
const bottiglia = (k, x, y, z, c, et = '#f4ead0') => k.cyl(0.05, 0.05, 0.21, x, y, z, { c, s: 10 }).cyl(0.018, 0.048, 0.07, x, y + 0.21, z, { c, s: 10 }).cyl(0.018, 0.018, 0.07, x, y + 0.27, z, { c: '#7a1f2a', s: 8 }).box(0.075, 0.09, 0.012, x, y + 0.06, z + 0.046, { c: et });
const calice = (k, x, y, z, c = '#8a1a34') => k.cyl(0.034, 0.034, 0.007, x, y, z, { c: '#eaf4f8', s: 12 }).cyl(0.006, 0.006, 0.09, x, y, z, { c: '#eaf4f8', s: 5 }).cyl(0.04, 0.018, 0.05, x, y + 0.085, z, { c, s: 12, e: 0.25 }).cyl(0.034, 0.04, 0.05, x, y + 0.135, z, { c: '#eaf4f8', s: 12 });
export const botte = (k, x, y, z, R, L, c = '#8a5a34') => {
  // in piedi: le doghe panciute e tre cerchi di ferro
  k.cyl(R, R * 0.84, L * 0.5, x, y, z, { c, p: 2, s: 20 }).cyl(R * 0.84, R, L * 0.5, x, y + L * 0.5, z, { c, p: 2, s: 20 }).cyl(R * 0.76, R * 0.76, 0.03, x, y + L - 0.01, z, { c: '#a8784a', p: 2, s: 20 });
  for (const [t, r] of [[0.1, 0.885], [0.5, 1.015], [0.9, 0.885]]) k.cyl(R * r, R * r, L * 0.055, x, y + L * t - L * 0.027, z, { c: '#4a4a52', p: 4, s: 20 });
};
const MERCE = {
  rosso(k, r) {
    for (let i = 0; i < 9; i++) bottiglia(k, -1.35 + i * 0.2, 1, -0.28, i % 3 ? '#2a3a24' : '#3a1a20');
    for (let i = 0; i < 5; i++) for (let j = 0; j < 2; j++) calice(k, -1.2 + i * 0.24, 1, 0.12 + j * 0.2);
    k.at(1.1, 1, -0.1, 0, () => {
      for (const s of [-1, 1]) k.box(0.08, 0.16, 0.5, s * 0.22, 0, 0, LEGNO);
      k.cyl(0.26, 0.26, 0.6, 0, 0.4, 0, { c: '#8a5a34', p: 2, rx: 1.57, mid: 1, s: 18 }).cyl(0.24, 0.24, 0.63, 0, 0.4, 0, { c: '#a8784a', rx: 1.57, mid: 1, s: 18 });
      for (const z of [-0.2, 0.2]) k.cyl(0.27, 0.27, 0.04, 0, 0.4, z, { c: '#4a4a52', rx: 1.57, mid: 1, p: 4, s: 18 });
      k.cyl(0.02, 0.02, 0.12, 0, 0.27, 0.37, { c: '#d8a84a', rx: 1.57, mid: 1, s: 8, p: 4 }).box(0.09, 0.02, 0.02, 0, 0.32, 0.4, { c: '#d8a84a', p: 4 });
    });
  },
  bianco(k, r) {
    for (let i = 0; i < 8; i++) bottiglia(k, -1.35 + i * 0.2, 1, -0.28, i % 2 ? '#a8b45a' : '#7a9a4a', '#ffffff');
    for (let i = 0; i < 6; i++) calice(k, -1.3 + i * 0.22, 1, 0.22, '#f0d878');
    for (const x of [0.6, 1.2]) {
      k.cyl(0.2, 0.16, 0.26, x, 1, 0, { c: '#c4ccd2', p: 4, s: 18 }).cyl(0.18, 0.18, 0.02, x, 1.23, 0, { c: '#eaf6ff', s: 18 });
      for (const s of [-0.07, 0.07]) k.at(x + s, 1.06, 0, 0, () => bottiglia(k, 0, 0, 0, '#5a7a3a', '#f4d878'), 0, s * -2.4);
    }
  },
  formaggi(k, r) {
    for (const [x, z, R, h, c] of [[-1.25, -0.15, 0.3, 0.16, '#e0a848'], [-1.25, -0.15, 0.27, 0.32, '#c88a3a'], [-0.55, 0.05, 0.24, 0.13, '#f4ead0'], [0.05, -0.2, 0.28, 0.2, '#d8983c'], [0.62, 0.1, 0.2, 0.1, '#fbf6ea']]) k.cyl(R, R, h, x, 1, z, { c, s: 24 });
    // la fetta già tagliata
    for (let i = 0; i < 4; i++) k.box(0.05, 0.1, 0.22, 1.05 + i * 0.075, 1.03, 0.18, { c: '#f6dc8a', rz: 0.12 });
    k.box(0.62, 0.03, 0.36, 1.15, 1, 0.18, LEGNO);
    for (let i = 0; i < 9; i++) k.sph(0.032, 0.9 + (i % 5) * 0.07, 1.04, -0.22 + ((i / 5) | 0) * 0.07, { c: '#5a2a6a', s: 7 });
    for (let i = 0; i < 6; i++) k.at(-1.3 + i * 0.52, 2.05, -0.62, 0, () => k.cyl(0.006, 0.006, 0.34, 0, 0.18, 0, { c: '#c8b890', s: 4 }).sph(0.12, 0, 0.05, 0, { c: '#e8c878', ky: 1.2, s: 12 }).sph(0.06, 0, 0.2, 0, { c: '#e8c878', s: 9 }));
  },
  salumi(k, r) {
    for (let i = 0; i < 9; i++) k.at(-1.45 + i * 0.36, 1.72 + (i % 2) * 0.08, -0.62, 0, () => k.cyl(0.055, 0.055, 0.42, 0, 0, 0, { c: i % 3 ? '#9a3a34' : '#7a2a28', s: 10 }).cyl(0.03, 0.055, 0.06, 0, 0.42, 0, { c: '#d8c8a8', s: 8 }).cyl(0.006, 0.006, 0.22, 0, 0.46, 0, { c: '#d8c8a8', s: 4 }));
    // il prosciutto sulla morsa
    k.box(0.9, 0.05, 0.3, -0.9, 1, 0, LEGNO).sph(0.2, -1.05, 1.28, 0, { c: '#a8483a', kx: 1.5, ky: 0.8, s: 14 }).cyl(0.035, 0.05, 0.42, -0.62, 1.34, 0, { c: '#e8d0a8', rz: -1.2, mid: 1, s: 9 });
    k.box(1.1, 0.03, 0.46, 0.7, 1, 0.1, { c: '#e8dcc0', p: 2 });
    for (let i = 0; i < 14; i++) k.cyl(0.055, 0.055, 0.012, 0.28 + (i % 7) * 0.14, 1.035 + (i % 2) * 0.012, 0 + ((i / 7) | 0) * 0.18, { c: i % 2 ? '#b8483e' : '#c85a4c', s: 12 });
  },
  miele(k, r) {
    for (let j = 0; j < 3; j++) for (let i = 0; i < 9 - j; i++) k.cyl(0.06, 0.06, 0.12, -1.35 + i * 0.17 + j * 0.085, 1 + j * 0.155, -0.24, { c: ['#f0a020', '#e07a14', '#f8d060'][(i + j) % 3], e: 0.45, s: 12 }).cyl(0.062, 0.062, 0.03, -1.35 + i * 0.17 + j * 0.085, 1.12 + j * 0.155, -0.24, { c: '#f6ead0', s: 12 });
    k.cyl(0.15, 0.13, 0.2, 0.85, 1, 0.05, { c: '#c8883a', s: 16 }).cyl(0.14, 0.14, 0.015, 0.85, 1.19, 0.05, { c: '#ffb830', e: 0.6, s: 16 }).cyl(0.014, 0.014, 0.4, 0.9, 1.1, 0.05, { c: '#a8784a', rz: -0.4, s: 6 });
    // un piccolo alveare di paglia
    for (let i = 0; i < 5; i++) k.tor(0.17 - i * i * 0.007, 0.045, 1.35, 1.05 + i * 0.075, -0.12, { c: i % 2 ? '#d8a848' : '#c89438', rx: 1.57, s: 18 });
    k.sph(0.09, 1.35, 1.4, -0.12, { c: '#d8a848', s: 10 });
    for (let i = 0; i < 6; i++) k.cyl(0.05, 0.05, 0.02, -1.1 + i * 0.22, 1, 0.24, { c: '#f8e8c0', s: 12 }).sph(0.024, -1.1 + i * 0.22, 1.03, 0.24, { c: '#ffb830', e: 0.5, s: 7 });
  },
  polenta(k, r) {
    k.cyl(0.42, 0.42, 0.12, -0.7, 1, 0, { c: '#3a3436', s: 20 }).cyl(0.36, 0.36, 0.02, -0.7, 1.11, 0, { c: '#ff8a3a', e: 1.6, s: 20 });
    k.cyl(0.46, 0.32, 0.42, -0.7, 1.16, 0, { c: '#c8703a', p: 4, s: 24 }).tor(0.46, 0.025, -0.7, 1.58, 0, { c: '#e08a4a', rx: 1.57, p: 4, s: 26 }).cyl(0.43, 0.43, 0.02, -0.7, 1.53, 0, { c: '#ffcf4a', e: 0.3, s: 24 }).cyl(0.022, 0.03, 0.95, -0.62, 1.5, 0, { c: '#a8784a', rz: -0.5, s: 8 });
    for (let i = 0; i < 6; i++) {
      const x = 0.15 + (i % 3) * 0.48,
        z = -0.2 + ((i / 3) | 0) * 0.42;
      k.cyl(0.17, 0.12, 0.04, x, 1, z, { c: '#fbf6ea', s: 18 }).cyl(0.12, 0.13, 0.05, x, 1.035, z, { c: '#ffcf4a', s: 16 }).sph(0.05, x, 1.09, z, { c: '#8a4a28', ky: 0.7, s: 9 });
    }
  },
  castagne(k, r) {
    k.cyl(0.4, 0.34, 0.5, -0.75, 1, 0, { c: '#3a3436', p: 4, s: 18 }).cyl(0.36, 0.36, 0.02, -0.75, 1.49, 0, { c: '#ff7a2a', e: 2, s: 18 }).cyl(0.46, 0.42, 0.08, -0.75, 1.54, 0, { c: '#2a2628', p: 4, s: 20 }).cyl(0.03, 0.03, 0.7, -0.05, 1.6, 0, { c: '#2a2628', rz: 1.57, mid: 1, s: 7 });
    for (let i = 0; i < 26; i++) k.sph(0.05, -0.75 + (r() - 0.5) * 0.62, 1.63 + r() * 0.04, (r() - 0.5) * 0.6, { c: r.pick(['#6a3418', '#7a4020', '#8a4c26']), ky: 0.8, s: 7 });
    for (let i = 0; i < 6; i++) k.at(0.5 + (i % 3) * 0.32, 1, -0.12 + ((i / 3) | 0) * 0.34, 0, () => { k.cyl(0.11, 0.02, 0.26, 0, 0, 0, { c: '#f4ead0', s: 12 }); for (let j = 0; j < 4; j++) k.sph(0.045, S(j * 1.6) * 0.05, 0.27, C(j * 1.6) * 0.05, { c: '#7a4020', s: 7 }); });
  },
  ceramiche(k, r) {
    const T = ['#3a78b8', '#d8583a', '#3a9a7a', '#e0a83a', '#8a5aa8'];
    for (let i = 0; i < 7; i++) {
      const h = 0.2 + (i % 3) * 0.09,
        c = T[i % 5];
      k.at(-1.35 + i * 0.3, 1, -0.2, 0, () => k.cyl(0.1, 0.06, h * 0.6, 0, 0, 0, { c, s: 14 }).cyl(0.045, 0.1, h * 0.3, 0, h * 0.6, 0, { c, s: 14 }).cyl(0.07, 0.045, h * 0.16, 0, h * 0.9, 0, { c, s: 14 }).cyl(0.102, 0.098, 0.03, 0, h * 0.48, 0, { c: '#fbf6ea', s: 14 }));
    }
    for (let i = 0; i < 5; i++) k.at(-1.1 + i * 0.5, 1.13, 0.24, 0, () => k.cyl(0.17, 0.12, 0.03, 0, 0, 0, { c: '#fbf6ea', s: 20 }).cyl(0.1, 0.1, 0.012, 0, 0.03, 0, { c: T[(i + 2) % 5], s: 18 }).sph(0.03, 0, 0.045, 0, { c: '#e0a83a', s: 8 }), 1.05);
  },
};
// un banco della festa: tenda a righe con la mantovana, insegna e lanterna
function bancarella(w, k, x, z, ry, merce, nome, c, c2 = '#f8eed8') {
  const y = w.height(x, z),
    r = w.r;
  k.at(x, y, z, ry, () => {
    k.box(3.6, 0.95, 1.15, 0, 0, 0, LEGNO).box(3.8, 0.06, 1.35, 0, 0.95, 0, { c: '#a8784a', p: 2 });
    // il telo davanti, a pieghe
    for (let i = 0; i < 12; i++) k.box(0.31, 0.8, 0.05, -1.7 + i * 0.31, 0.12, 0.6 + (i % 2) * 0.03, { c: i % 4 < 2 ? c : c2 });
    for (const s of [-1, 1]) k.box(0.11, 2.95, 0.11, s * 1.85, 0, 0.68, { c: SCURO, p: 2 }).box(0.11, 2.5, 0.11, s * 1.85, 0, -0.85, { c: SCURO, p: 2 });
    k.box(3.8, 0.09, 0.09, 0, 2.24, -0.62, { c: SCURO });
    for (let i = 0; i < 8; i++) {
      const u = -1.79 + i * 0.511,
        q = { c: i % 2 ? c2 : c };
      k.box(0.515, 0.06, 1.95, u, 2.72, -0.08, { ...q, rx: 0.24 }).box(0.5, 0.2, 0.04, u, 2.5, 0.92, q).cyl(0.25, 0.25, 0.04, u, 2.52, 0.92, { ...q, rx: 1.57, mid: 1, s: 14 });
    }
    MERCE[merce](k, r);
    insegna(w, k, 0, 3.28, 0.72, 2.9, 0.62, nome, { sfondo: '#4a1a24', c: '#ffe6b0', telaio: '#d8a84a', luce: w.Z.day ? '#f0ece4' : '#d8c4ac' });
    for (const s of [-1, 1]) k.cyl(0.05, 0.05, 0.18, s * 1.5, 2.3, 0.72, { c: '#ffd890', e: w.Z.day ? 0.4 : 1.5, s: 8 }).cyl(0.02, 0.075, 0.05, s * 1.5, 2.48, 0.72, { c: '#2a2226', s: 8 });
  });
  w.prop(x, z, 1.75);
  if (!w.Z.day) w.lamps.push([x + S(ry) * 3, y + 3.6, z + C(ry) * 3, '#7a5c38']);
}
// una botte in piedi che fa da tavolino, coi calici sopra
function tavolino(w, k, x, z) {
  k.at(x, w.height(x, z), z, x, () => {
    botte(k, 0, 0, 0, 0.42, 1);
    for (let i = 0; i < 3; i++) calice(k, S(i * 2.1) * 0.2, 1, C(i * 2.1) * 0.2, i % 2 ? '#f0d878' : '#8a1a34');
    k.cyl(0.12, 0.09, 0.03, 0.06, 1, -0.06, { c: '#fbf6ea', s: 14 }).box(0.09, 0.05, 0.05, 0.05, 1.03, -0.07, { c: '#f0c860' }).box(0.07, 0.05, 0.05, 0.09, 1.03, -0.02, { c: '#b8483e' });
  });
  w.prop(x, z, 0.5);
}

/* ---------- I quadri: tele dipinte a pennellate ---------- */
const pennello = (g, r, x, y, l, a, c, w = 7) => {
  g.strokeStyle = c;
  g.lineWidth = w * (0.6 + r() * 0.8);
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(x, y);
  g.lineTo(x + C(a) * l, y + S(a) * l);
  g.stroke();
};
const cielo = (g, r, T, H) => {
  for (let i = 0; i < 520; i++) {
    const y = r() * H;
    pennello(g, r, r() * 256, y, 16 + r() * 16, (r() - 0.5) * 0.5, T[Math.min(T.length - 1, ((y / H) * T.length + (r() - 0.5) * 0.9) | 0) < 0 ? 0 : Math.min(T.length - 1, Math.max(0, ((y / H) * T.length + (r() - 0.5) * 0.9) | 0))], 8);
  }
};
const QUADRI = {
  borgo(g, r) {
    cielo(g, r, ['#3a2f6a', '#8a4a78', '#e0785a', '#ffc070'], 170);
    for (let i = 0; i < 7; i++) {
      const x = i * 38 - 6,
        h = 60 + ((i * 37) % 44);
      g.fillStyle = ['#c87a4a', '#e0b070', '#b8643c'][i % 3];
      g.fillRect(x, 256 - h - 30, 36, h + 30);
      g.fillStyle = '#8a3422';
      g.beginPath();
      g.moveTo(x - 4, 256 - h - 28);
      g.lineTo(x + 18, 256 - h - 48);
      g.lineTo(x + 40, 256 - h - 28);
      g.fill();
      g.fillStyle = '#ffd870';
      for (let j = 0; j < 4; j++) if ((i + j) % 3) g.fillRect(x + 7 + (j % 2) * 14, 256 - h - 14 + ((j / 2) | 0) * 26, 8, 12);
    }
  },
  gatti(g, r) {
    cielo(g, r, ['#e8b04a', '#e09a3a', '#c87a30'], 256);
    for (const [x, s, o] of [[92, 1, 1], [168, 0.9, -1]]) {
      g.fillStyle = o > 0 ? '#7a828c' : '#8f97a0';
      g.beginPath();
      g.ellipse(x, 200, 34 * s, 52 * s, 0, 0, 7);
      g.ellipse(x, 126 + (1 - s) * 60, 27 * s, 24 * s, 0, 0, 7);
      g.fill();
      for (const q of [-1, 1]) {
        g.beginPath();
        g.moveTo(x + q * 24 * s, 120 + (1 - s) * 60);
        // uno dei due ha l'orecchio storto
        g.lineTo(x + q * (o < 0 && q > 0 ? 34 : 20) * s, (o < 0 && q > 0 ? 100 : 86) + (1 - s) * 60);
        g.lineTo(x + q * 4 * s, 106 + (1 - s) * 60);
        g.fill();
      }
      g.lineWidth = 10;
      g.strokeStyle = g.fillStyle;
      g.beginPath();
      g.moveTo(x + o * -26, 236);
      g.quadraticCurveTo(x + o * -66, 230, x + o * -52, 176);
      g.stroke();
      g.fillStyle = '#ffe070';
      for (const q of [-1, 1]) {
        g.beginPath();
        g.ellipse(x + q * 10 * s, 124 + (1 - s) * 60, 5, 6, 0, 0, 7);
        g.fill();
      }
      g.fillStyle = '#1a1418';
      for (const q of [-1, 1]) g.fillRect(x + q * 10 * s - 1, 119 + (1 - s) * 60, 3, 10);
    }
  },
  uva(g, r) {
    cielo(g, r, ['#4a3428', '#5a4030', '#8a6440'], 256);
    g.fillStyle = '#d8b480';
    g.fillRect(0, 190, 256, 66);
    for (let j = 0; j < 7; j++)
      for (let i = 0; i < 7 - j; i++) {
        const x = 70 + i * 21 + j * 10.5,
          y = 116 + j * 17;
        g.fillStyle = ['#5a2a78', '#6f3a90', '#48206a'][(i + j) % 3];
        g.beginPath();
        g.arc(x, y, 12, 0, 7);
        g.fill();
        g.fillStyle = 'rgba(255,235,255,.65)';
        g.beginPath();
        g.arc(x - 4, y - 4, 3, 0, 7);
        g.fill();
      }
    g.fillStyle = '#5a8a3a';
    for (const [x, y] of [[104, 92], [150, 88], [128, 78]]) {
      g.beginPath();
      g.ellipse(x, y, 26, 14, x * 0.02, 0, 7);
      g.fill();
    }
    g.fillStyle = '#f0c850';
    g.beginPath();
    g.moveTo(26, 216);
    g.lineTo(88, 224);
    g.lineTo(38, 184);
    g.fill();
  },
  lago(g, r) {
    cielo(g, r, ['#5a78b8', '#a8b8d8', '#ffd8a8'], 130);
    g.fillStyle = '#6a6a98';
    g.beginPath();
    g.moveTo(0, 130);
    for (const [x, y] of [[40, 70], [80, 104], [126, 52], [170, 98], [214, 66], [256, 112], [256, 130]]) g.lineTo(x, y);
    g.fill();
    for (let i = 0; i < 300; i++) pennello(g, r, r() * 256, 130 + r() * 126, 18 + r() * 14, 0, r.pick(['#3a6a98', '#5a88b0', '#ffd0a0', '#4a78a4']), 5);
    g.fillStyle = '#3a2420';
    g.fillRect(150, 178, 54, 9);
    g.fillStyle = '#fbf0dc';
    g.beginPath();
    g.moveTo(178, 176);
    g.lineTo(178, 122);
    g.lineTo(208, 172);
    g.fill();
  },
  // la tavolata: sempre gli stessi amici, di spalle, sotto le lucine
  tavolata(g, r, W, anno) {
    cielo(g, r, ['#20204a', '#3a2c5c', '#7a4a60', '#b8705a'], 256);
    for (let i = 0; i < 26; i++) {
      const x = i * 10.4,
        y = 34 + Math.sin(i * 0.4) * 10 + (i % 9) * 1.5;
      g.fillStyle = '#ffd870';
      g.beginPath();
      g.arc(x, y, 3.6, 0, 7);
      g.fill();
    }
    g.fillStyle = '#f4e8d0';
    g.fillRect(14, 168, 228, 16);
    // di spalle: mantello blu con la spazzola di capelli, rosso con la coda, cappotto scuro col gatto, camice bianco
    const A = [['#2c3568', '#1b181d'], ['#a02a2c', '#141210'], ['#4a5648', '#2a1c14'], ['#eef2f5', '#1a1512']];
    A.forEach(([c, h], i) => {
      const x = 42 + i * 57;
      g.fillStyle = '#7a4a2a';
      g.fillRect(x - 26, 222, 52, 8);
      g.fillStyle = c;
      g.beginPath();
      g.moveTo(x - 20, 256);
      g.bezierCurveTo(x - 24, 214, x - 27, 186, x - 17, 174);
      g.quadraticCurveTo(x, 164, x + 17, 174);
      g.bezierCurveTo(x + 27, 186, x + 24, 214, x + 20, 256);
      g.fill();
      g.strokeStyle = '#00000050';
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(x, 178);
      g.lineTo(x, 256);
      g.stroke();
      g.fillStyle = '#d8a07c';
      g.fillRect(x - 6, 156, 12, 13);
      g.beginPath();
      g.arc(x - 16, 146, 4, 0, 7);
      g.arc(x + 16, 146, 4, 0, 7);
      g.fill();
      g.fillStyle = h;
      g.beginPath();
      g.arc(x, 143, 16, 0, 7);
      g.fill();
      for (let q = -2; q <= 2; q++) {
        g.beginPath();
        g.arc(x + q * 6, 131 + Math.abs(q) * 2.4, 6, 0, 7);
        g.fill();
      }
      if (i === 1) {
        g.fillRect(x - 5, 150, 10, 46);
        g.fillStyle = '#e8b030';
        g.fillRect(x - 6, 158, 12, 4);
      }
      // il braccio col calice alzato
      g.strokeStyle = c;
      g.lineWidth = 10;
      g.lineCap = 'round';
      g.beginPath();
      g.moveTo(x + 19, 182);
      g.lineTo(x + 27, 160);
      g.stroke();
      g.fillStyle = i % 2 ? '#f0d878' : '#c83a58';
      g.beginPath();
      g.arc(x + 28, 143, 6, 0, Math.PI);
      g.fill();
      g.fillStyle = '#f8f4ec';
      g.fillRect(x + 27, 148, 2, 9);
    });
    // Gin, sulla panca, che non voleva stare in posa
    g.fillStyle = '#8a929a';
    g.beginPath();
    g.ellipse(184, 212, 11, 17, 0, 0, 7);
    g.fill();
    g.beginPath();
    g.arc(184, 192, 9, 0, 7);
    g.fill();
    for (const s of [-1, 1]) {
      g.beginPath();
      g.moveTo(184 + s * 9, 190);
      g.lineTo(184 + s * 8, 176);
      g.lineTo(184 + s * 1, 185);
      g.fill();
    }
    g.strokeStyle = '#8a929a';
    g.lineWidth = 5;
    g.beginPath();
    g.moveTo(192, 224);
    g.quadraticCurveTo(208, 226, 204, 206);
    g.stroke();
    if (anno) {
      g.fillStyle = '#ffe8b0';
      g.font = '700 22px Alegreya, Georgia, serif';
      g.textAlign = 'right';
      g.fillText('il primo anno', 246, 250);
    }
  },
  astratto(g, r) {
    g.fillStyle = '#f4ead0';
    g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 26; i++) {
      g.fillStyle = r.pick(['#d8402a', '#2a4a8a', '#e8b030', '#1a1a22', '#3a9a7a', '#8a1a34']);
      const x = r() * 220,
        y = r() * 220,
        s = 16 + r() * 60;
      if (i % 3) g.fillRect(x, y, s, s * (0.2 + r()));
      else {
        g.beginPath();
        g.arc(x, y, s * 0.5, 0, 7);
        g.fill();
      }
    }
  },
};
function tela(w, k, x, y, z, W, H, chi, o = {}) {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d');
  QUADRI[chi](g, w.r, 256, o.anno);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(W, H), new THREE.MeshBasicMaterial({ map: t, color: w.Z.day ? '#f0ece4' : '#eadfd4' }));
  m.applyMatrix4(k.m.clone().multiply(new THREE.Matrix4().makeTranslation(x, y, z)));
  m.userData.insegna = 1;
  w.g.add(m);
  k.box(W + 0.2, H + 0.2, 0.08, x, y - H / 2 - 0.1, z - 0.06, { c: o.telaio || '#b8863a', p: 2 });
  return m;
}
// cavalletto con la tela e il faretto
function cavalletto(w, k, x, z, ry, chi, o) {
  k.at(x, w.height(x, z), z, ry, () => {
    for (const s of [-1, 1]) k.cyl(0.03, 0.035, 2.3, s * 0.45, 0, 0, { c: '#8a5c38', rz: s * 0.16, rx: -0.09, s: 6 });
    k.cyl(0.03, 0.035, 2.1, 0, 0, -0.75, { c: '#8a5c38', rx: 0.33, s: 6 }).box(1.4, 0.07, 0.16, 0, 0.72, 0.06, { c: '#8a5c38' });
    tela(w, k, 0, 1.5, 0.12, 1.35, 1.35, chi, o);
    k.box(0.5, 0.05, 0.05, 0, 2.42, 0.2, { c: '#2a2226' }).box(0.4, 0.05, 0.09, 0, 2.37, 0.22, { c: '#fff0c8', e: w.Z.day ? 0.4 : 2 });
  });
  w.prop(x, z, 0.75);
}

/* ---------- Il borgo ---------- */
LAND.borgo = (w, k) => {
  const [cx, cz] = w.S.corteArte,
    [tx, tz] = w.S.corteGusto,
    [bx, bz] = w.S.arena,
    H = (x, z, y) => [x, w.height(x, z) + y, z];
  // Palazzo del Cardinale in fondo alla cantina, la torre e i tetti intorno
  w.solidi.push([0, -58, 10], [-17, -40, 6]);
  porta(w, k, 0, 31, Math.PI, 'Borgo antico', { dietro: 'Arte e degustazione', c: '#c89468' });
  // il palco coi musicanti, sotto l'albero delle lucine
  k.at(0, 0, 0, 0, () => {
    k.cyl(3.4, 3.6, 0.42, 0, -0.05, 0, { c: '#8a5c38', p: 2, s: 28 }).cyl(3.5, 3.5, 0.06, 0, 0.36, 0, { c: '#a8784a', p: 2, s: 28 });
    for (let i = 0; i < 14; i++) k.at(0, 0, 0, (i * TAU) / 14, () => k.box(1.55, 0.34, 0.05, 0, 0.02, 3.52, { c: i % 2 ? '#8a1a34' : '#f8eed8' }));
    k.cyl(0.13, 0.2, 8.4, 0, 0.4, 0, { c: '#5a3a28', p: 2, s: 10 }).sph(0.34, 0, 8.9, 0, { c: '#ffe0a0', e: 2.4, s: 12 });
    k.tor(1.1, 0.06, 0, 6.4, 0, { c: '#5a3a28', rx: 1.57, s: 24 });
    // il grappolo d'uva della festa
    for (let j = 0; j < 5; j++) for (let i = 0; i < 6 - j; i++) for (const s of [0, 1]) k.sph(0.2, S((i * TAU) / (6 - j) + s) * (0.44 - j * 0.08), 6.1 - j * 0.3, C((i * TAU) / (6 - j) + s) * (0.44 - j * 0.08), { c: ['#6a2a88', '#8a3aa8', '#52206e'][(i + j) % 3], e: w.Z.day ? 0.1 : 0.5, s: 9 });
    for (let i = 0; i < 3; i++) k.at(0, 6.4, 0, i * 2.1, () => k.box(0.6, 0.06, 0.5, 0.45, 0, 0, { c: '#5a8a3a', rz: -0.3 }));
  });
  w.prop(0, 0, 3.75);
  for (let i = 0; i < 12; i++) {
    const a = (i * TAU) / 12 + 0.1;
    filo(k, [0, w.height(0, 0) + 8.6, 0], H(S(a) * 19.5, C(a) * 19.5, 5.2), 1.1, 13);
  }
  // le bancarelle, tutte rivolte alla piazza
  for (const [g, merce, nome, c] of BANCHI) {
    const a = (g * Math.PI) / 180;
    bancarella(w, k, S(a) * 14.6, C(a) * 14.6, a + Math.PI, merce, nome, c);
  }
  for (const [x, z] of TAVOLINI) tavolino(w, k, x, z);
  // botti accatastate e viti in vaso
  for (const [x, z] of [[8.4, 16], [-8.2, 16.2]]) {
    k.at(x, w.height(x, z), z, x > 0 ? 0.4 : -0.4, () => {
      for (const s of [-0.62, 0.62]) botte(k, s, 0, 0, 0.55, 1.25);
      botte(k, 0, 1.25, 0, 0.5, 1.1, '#9a6a3c');
    });
    w.prop(x, z, 1.3);
  }
  // stendardi lungo la via
  for (const z of [20.5, 25.5])
    for (const s of [-1, 1])
      k.at(s * 4.1, w.height(s * 4.1, z), z, 0, () => {
        k.cyl(0.05, 0.07, 4.6, 0, 0, 0, { c: '#3a2f2a', s: 6 }).box(1, 2.3, 0.05, s * -0.5, 2.1, 0, { c: (z > 22) === (s > 0) ? '#8a1a34' : '#d8a03a' }).box(1, 0.12, 0.08, s * -0.5, 2.1, 0, { c: '#ffe6b0' });
        for (let i = 0; i < 6; i++) k.sph(0.1, s * -0.5 + ((i % 3) - 1) * 0.15 * (i < 3 ? 1 : 0.5), 3.4 - ((i / 3) | 0) * 0.2, 0.05, { c: '#ffe6b0', kz: 0.4, s: 7 });
      });
  for (let i = 0; i < 3; i++) filo(k, H(-4.1, 20 + i * 5.2, 4.7), H(4.1, 20 + i * 5.2, 4.7), 0.5, 9);

  // la corte dell'arte: cavalletti in cerchio e due sculture
  for (const [a, chi, o] of [[-1.95, 'borgo'], [-1.15, 'gatti'], [2.75, 'uva'], [2.05, 'lago'], [-2.75, 'astratto']]) cavalletto(w, k, cx + S(a) * 7.8, cz + C(a) * 7.8, a + Math.PI, chi, o);
  // il quadro grande della tavolata, appoggiato al muro in fondo
  {
    const [qx, qz] = w.S.quadro;
    k.at(qx, w.height(qx, qz), qz, w.S.quadroA, () => {
      k.box(3.9, 0.7, 0.8, 0, 0, -0.2, { c: '#8f8578', p: 1 });
      w.tavolata = [tela(w, k, 0, 2.15, 0.1, 3.2, 2.5, 'tavolata', { telaio: '#d8a84a' }), tela(w, k, 0, 2.15, 0.1, 3.2, 2.5, 'tavolata', { telaio: '#d8a84a', anno: 1 })];
      k.box(1.6, 0.06, 0.12, 0, 3.75, 0.3, { c: '#fff0c8', e: w.Z.day ? 0.4 : 2 });
      insegna(w, k, 0, 0.42, 0.26, 2.4, 0.44, 'La tavolata', { sfondo: '#efe2c4', c: '#4a3222', sub: '' });
    });
    w.prop(qx, qz, 1.9);
  }
  k.at(cx, w.height(cx, cz), cz, 0.4, () => {
    // la scultura: una clessidra di calici
    k.cyl(1, 1.15, 0.7, 0, 0, 0, { c: '#cfc2ac', p: 1, s: 20 });
    for (let j = 0; j < 4; j++) for (let i = 0; i < 9; i++) k.sph(0.13, S((i * TAU) / 9 + j * 0.3) * (0.72 - j * 0.18), 0.82 + j * 0.26, C((i * TAU) / 9 + j * 0.3) * (0.72 - j * 0.18), { c: j % 2 ? '#a8d8e8' : '#d8f0f8', e: 0.35, s: 9 }).sph(0.13, S((i * TAU) / 9 + j * 0.3) * (0.18 + j * 0.18), 1.98 + j * 0.26, C((i * TAU) / 9 + j * 0.3) * (0.18 + j * 0.18), { c: j % 2 ? '#a8d8e8' : '#d8f0f8', e: 0.35, s: 9 });
    k.sph(0.2, 0, 1.86, 0, { c: '#8a1a34', e: 0.8, s: 12 });
  });
  w.prop(cx, cz, 1.25);
  panca(w, k, cx + 3.6, cz + 4.4, -2.4);
  for (let i = 0; i < 5; i++) filo(k, H(cx + S(i * 1.257) * 10, cz + C(i * 1.257) * 10, 5), H(cx + S(i * 1.257 + 2.5) * 10, cz + C(i * 1.257 + 2.5) * 10, 5), 1, 15);

  // la corte del gusto: tavolate, polenta e castagne
  bancarella(w, k, tx + 6.6, tz - 1.4, -1.35, 'polenta', 'Polenta nel paiolo', '#c8703a');
  bancarella(w, k, tx + 1.2, tz - 7, 0.1, 'castagne', 'Castagne', '#6a4a2a');
  w.sedie = [];
  for (const [x, z, a] of [[tx - 1.6, tz + 1.4, 0.5], [tx + 1.8, tz + 5, 0.5]]) {
    k.at(x, w.height(x, z), z, a, () => {
      k.box(4.6, 0.07, 1, 0, 0.74, 0, LEGNO);
      for (const s of [-1, 1]) {
        k.box(0.1, 0.74, 0.8, s * 1.9, 0, 0, { c: SCURO }).box(4.4, 0.06, 0.36, 0, 0.42, s * 0.92, LEGNO);
        for (const q of [-1.7, 1.7]) k.box(0.08, 0.42, 0.3, q, 0, s * 0.92, { c: SCURO });
      }
      k.box(4.62, 0.02, 0.5, 0, 0.81, 0, { c: '#c8443a' }).box(4.62, 0.021, 0.1, 0, 0.81, 0, { c: '#f8eed8' });
      for (let i = 0; i < 5; i++) {
        const u = -1.8 + i * 0.9;
        k.cyl(0.16, 0.12, 0.03, u, 0.82, 0.26, { c: '#fbf6ea', s: 16 }).cyl(0.1, 0.11, 0.04, u, 0.85, 0.26, { c: i % 2 ? '#ffcf4a' : '#c8703a', s: 14 });
        calice(k, u + 0.3, 0.83, -0.14, i % 2 ? '#f0d878' : '#8a1a34');
        if (i % 2) bottiglia(k, u, 0.83, -0.02, '#2a3a24');
      }
    });
    for (const s of [-1, 1]) for (const u of [-1.4, 0, 1.4]) w.sedie.push([x + C(a) * u + S(a) * s * 0.92, z - S(a) * u + C(a) * s * 0.92, a + (s > 0 ? Math.PI : 0)]);
    for (const u of [-1.4, 0, 1.4]) w.prop(x + C(a) * u, z - S(a) * u, 1.15);
  }
  for (let i = 0; i < 5; i++) filo(k, H(tx + S(i * 1.257 + 0.5) * 9.4, tz + C(i * 1.257 + 0.5) * 9.4, 4.8), H(tx + S(i * 1.257 + 3) * 9.4, tz + C(i * 1.257 + 3) * 9.4, 4.8), 1, 14);

  // la cantina: il palazzo in sasso, il torchio, le botti lungo il muro
  k.at(0, w.height(0, -56) - 0.3, -57, 0, () => {
    k.box(26, 11, 9, 0, 0, 0, { c: '#a8927a', p: 1 }).box(26.8, 0.5, 9.8, 0, 10.8, 0, { c: '#d8c8a8' });
    k.at(0, 11.2, 0, Math.PI / 2, () => k.roof(10.6, 3.2, 27, 0, 0, 0, { c: '#a84c34' }));
    for (const x of [-9, -5, 5, 9]) k.box(1.5, 2.4, 0.2, x, 6.2, 4.55, { c: w.Z.win, e: w.Z.day ? 0.12 : 1.2 }).tor(0.8, 0.15, x, 8.6, 4.6, { c: '#e6d6b4', arc: Math.PI, s: 14 });
    // il portone ad arco, spalancato sul buio fresco
    k.box(5, 3.8, 0.3, 0, 0, 4.5, { c: '#1c1418' }).cyl(2.5, 2.5, 0.3, 0, 3.8, 4.5, { c: '#1c1418', rx: 1.57, mid: 1, s: 28 }).tor(2.65, 0.34, 0, 3.8, 4.65, { c: '#d8c8a8', arc: Math.PI, s: 22 });
    for (const s of [-1, 1]) k.box(0.7, 3.8, 0.6, s * 2.75, 0, 4.6, { c: '#d8c8a8', p: 1 }).box(0.3, 3.7, 2.4, s * 3.1, 0, 5.8, { c: '#5a3a24', p: 2 });
    insegna(w, k, 0, 7.35, 4.7, 4.6, 0.95, 'CANTINA', { sfondo: '#4a1a24', c: '#ffe6b0', sub: 'delle annate', telaio: '#d8a84a' });
  });
  for (const [a, R] of [[-1.9, 9.6], [-1.55, 9.8], [-1.2, 9.6], [1.9, 9.6], [1.55, 9.8], [1.2, 9.6]]) {
    const x = bx + S(a) * R,
      z = bz + C(a) * R;
    k.at(x, w.height(x, z), z, a, () => botte(k, 0, 0, 0, 0.85, 1.9));
    w.prop(x, z, 1);
  }
  k.at(bx - 6.4, w.height(bx - 6.4, bz - 6), bz - 6, 0.7, () => {
    // il torchio
    k.box(2.6, 0.3, 2.2, 0, 0, 0, { c: '#8f8578', p: 1 }).cyl(0.9, 0.9, 1.1, 0, 0.3, 0, { c: '#8a5a34', p: 2, s: 16 });
    for (let i = 0; i < 16; i++) k.at(0, 0.3, 0, (i * TAU) / 16, () => k.box(0.24, 1.15, 0.05, 0, 0, 0.92, { c: '#a8784a' }));
    for (const s of [-1, 1]) k.box(0.3, 3.2, 0.3, s * 1.35, 0, 0, { c: '#5a3a24', p: 2 });
    k.box(3.2, 0.4, 0.4, 0, 3, 0, { c: '#5a3a24', p: 2 }).cyl(0.1, 0.1, 1.8, 0, 1.5, 0, { c: '#4a4a52', p: 4, s: 10 }).box(2, 0.1, 0.1, 0, 2.5, 0, { c: '#4a4a52', ry: 0.5 });
  });
  w.prop(bx - 6.4, bz - 6, 1.7);
  for (const s of [-1, 1]) {
    k.at(s * 3.6, w.height(s * 3.6, -23), -23, 0, () => k.cyl(0.42, 0.3, 0.55, 0, 0, 0, { c: '#b0603f', s: 14 }).cyl(0.04, 0.05, 1.7, 0, 0.5, 0, { c: '#5a3a24', s: 6 }).sph(0.55, 0, 2.2, 0, { c: '#5a8a3a', p: 5, ky: 0.8, s: 9 }).sph(0.12, 0.2, 1.85, 0.3, { c: '#6a2a88', s: 7 }).sph(0.12, -0.15, 1.9, 0.35, { c: '#6a2a88', s: 7 }));
    w.prop(s * 3.6, -23, 0.45);
    if (!w.Z.day) w.lamps.push([bx + s * 5, w.height(bx + s * 5, bz) + 3.4, bz - 5, '#ffb060']);
  }
  for (let i = 0; i < 3; i++) filo(k, H(-3.9, -20 - i * 4.4, 4.7), H(3.9, -20 - i * 4.4, 4.7), 0.5, 9);
  campanile(w, k, -17, -40, 21, 0.95, '#b08a68', '#e0ceac');
  aiuola(w, k, -10.6, -14.2, 2.6, 1.6, ['#8a1a34', '#f0c860', '#f6f0e0'], 0.5);
  w.prop(-10.6, -14.2, 1.4);
  // il fumo buono del paiolo e delle castagne
  for (const [x, z] of [[tx + 6.3, tz - 0.6], [tx + 0.4, tz - 7]]) {
    const y = w.height(x, z) + 1.9;
    w.anims.push(d => {
      if (w.fx && d > 0 && Math.random() < d * 4) w.fx.emit(x, y, z, '#e8dccc', { n: 1, sp: 0.12, up: 0.8, life: 2.4, size: 0.42, g: -0.1, spread: 0.12 });
    });
  }
  alpi(w, k, -20);
};
// [angolo in piazza, merce, insegna, tenda]
const BANCHI = [
  [30, 'rosso', 'Vini rossi', '#8a1a34'], [56, 'formaggi', 'Formaggi di valle', '#d8a03a'], [80, 'salumi', 'Salumi', '#a8443a'],
  [130, 'ceramiche', 'Ceramiche', '#3a78b8'], [154, 'miele', 'Miele', '#e0951e'], [-30, 'bianco', 'Vini bianchi', '#7a9a4a'],
];
const TAVOLINI = [[6.4, 6.6], [-6.8, 5.4], [-7.4, -4.2], [6.8, -6.2], [2.4, 9.8]];

/* ---------- La gente ---------- */
// un visitatore qualunque: stesso taglio, colori suoi
const TINTE = ['#8a5a9a', '#c8643c', '#3f7a6a', '#4a5f8a', '#b8864a', '#a83a4a', '#5f7a3f', '#d8a86a', '#2f4f6a', '#7a4a3a', '#c88aa8', '#6a6a7a'],
  CAPELLI = ['#1c1512', '#4a2e1e', '#7a4a24', '#2a2018', '#a87a4a', '#5a3420', '#b8b0a8'],
  BASI = ['passante1', 'passante2', 'commessa', 'passante3', 'dama', 'anziano', 'studentessa', 'allievo', 'contadina', 'autista', 'nonna', 'sarto'];
const visita = (i, o) => ({ ...LOOKS[BASI[i % BASI.length]], coat: TINTE[(i * 5) % TINTE.length], hair: CAPELLI[(i * 3) % CAPELLI.length], weapon: 0, apron: 0, cape: 0, ...(i % 3 ? {} : { hat: 0 }), calice: 1, ...o });
let folla = [],
  giro = [],
  conto = 0;
// chi passeggia va da una bancarella all'altra
const PASSI = [[8.8, 10], [11.4, 3.4], [9, -4], [4.4, -11.4], [-4, -12], [-10.4, -7.4], [-11.6, 0.6], [-9.4, 8.6], [-3.6, 12.8], [0.6, 22], [3.4, 14.6]];
const comparsa = (i, x, z, ry, o = {}, l) => {
  const e = G.actor({ npc: 1, team: 0, fisso: 1, r: 0.4, rig: G.build(visita(i, l)), x, z, ry, ...o });
  e.ry0 = ry;
  if (o.st) e.st0 = e.st = o.st;
  folla.push(e);
  return e;
};
function gente(W) {
  folla = [];
  giro = [];
  conto = 0;
  // sul telefono lento ce ne sono un po' meno
  const q = [0.55, 0.8, 1][G.set.q] ?? 1,
    vuole = i => (i * 0.618) % 1 < q;
  // i capannelli attorno alle botti
  let n = 0;
  for (const [x, z] of TAVOLINI)
    for (let i = 0; i < 3; i++) {
      const a = (i * TAU) / 3 + x + 0.5;
      if (!vuole(n++) && i) continue;
      const e = comparsa(n, x + S(a) * 1.05, z + C(a) * 1.05, a + Math.PI, { st: (n + i) % 4 === 0 ? 'brinda' : 0 });
      W.prop(e.p.x, e.p.z, 0.4);
    }
  // i musicanti sul palco, chi balla e chi batte le mani
  for (const [x, l] of [[-1.3, { weapon: 'fisa', hat: 'paglia', calice: 0 }], [1.35, { weapon: 'tamburo', calice: 0 }]]) comparsa(x > 0 ? 6 : 5, x, 1.7, 0, { st: 'play' }, l).dy = 0.42;
  for (let i = 0; i < 4; i++) {
    const a = 0.15 + ((i >> 1) - 0.5) * 1.1 + (i % 2 ? 0.1 : -0.1),
      R = 5.3 + (i % 2) * 1.1;
    if (vuole(i + 30) || i < 2) comparsa(20 + i, S(a) * R, C(a) * R, a + (i % 2 ? Math.PI : 0), { st: 'dance' }, { calice: 0 });
  }
  // a tavola nella corte del gusto
  W.sedie.forEach(([x, z, ry], i) => vuole(i + 40) && (comparsa(i + 7, x, z, ry, { st: 'sit' }).dy = 0.02));
  // davanti ai quadri
  const [cx, cz] = W.S.corteArte;
  for (const [i, x, z, ry] of [[0, -4.4, -1.7, -1.9], [1, -4.2, 1.2, -1.5], [2, 1.4, -4.8, 2.9], [3, 3.2, -3.4, 2.2], [4, -1.6, -5, -2.8]]) if (vuole(i + 60)) W.prop(cx + x, cz + z, 0.4), comparsa(i + 12, cx + x, cz + z, ry);
  for (let i = 0; i < 7; i++) if (vuole(i + 80)) giro.push(Object.assign(comparsa(i + 30, ...PASSI[(i * 2) % PASSI.length], 0), { tappa: (i * 2) % PASSI.length, sosta: i }));
}
function passeggio(dt) {
  const P = G.P.p;
  for (const e of giro) {
    if (e.goal || (e.sosta -= dt) > 0) continue;
    e.tappa = (e.tappa + 1 + ((Math.random() * 3) | 0)) % PASSI.length;
    const [x, z] = PASSI[e.tappa];
    e.goal = { x: x + Math.random() * 1.4 - 0.7, z: z + Math.random() * 1.4 - 0.7, v: 1.25 };
    e.sosta = 2 + Math.random() * 5;
  }
  // chi è lontano, dietro le case, non si disegna
  if ((conto -= dt) > 0) return;
  conto = 0.4;
  const [tx, tz] = G.world.S.corteGusto,
    ombre = G.foes().some(e => e.tag === 'arte');
  for (const e of folla) e.nascosto = Math.hypot(e.p.x - P.x, e.p.z - P.z) > [20, 28, 38][G.set.q] || (ombre && Math.hypot(e.p.x - tx, e.p.z - tz) < 11) ? 1 : 0;
}
// quando arrivano le ombre la corte del gusto si svuota
function fuggi() {
  conto = 0;
  passeggio(0);
}

/* ---------- Gli assaggi ---------- */
const ASSAGGI = ['rosso', 'formaggi', 'miele', 'polenta', 'castagne'],
  presi = () => ASSAGGI.filter(k => F()['assaggio_' + k]).length;
async function assaggia(e, k) {
  const f = F(),
    A = NPCS['borgo_' + k];
  await UI.talk(e, async d => {
    const v = A.find(v => !v.if || ((v.if.has || []).every(q => f[q]) && !(v.if.not || []).some(q => f[q])));
    for (const t of v.lines) await d.say(e.n, t);
    if (f['assaggio_' + k]) return;
    if (await d.ask(['Un assaggio, grazie.', 'Più tardi.'])) return;
    f['assaggio_' + k] = 1;
    snd.sfx('quest');
    for (const [n, t, c] of ASSAGGIO[k]) if (G.vale(c)) await d.say(n, t);
  });
  if (!f['assaggio_' + k]) return;
  G.STORY.ristora();
  const n = presi();
  if (f.tessera_ok) return;
  UI.toast(n < 5 ? `Tessera degli assaggi: ${n} timbri su 5` : 'Tessera piena! Mostratela al Maestro di cantina', '#ffcf8a');
}
// chi assaggia, che cosa dice
const ASSAGGIO = {
  rosso: [['Fabri', 'Frutti rossi, un po’ di legno… e la pioggia di quell’anno là.', '+fabri'], ['Riki', 'Io sento il vino.', '+riki'], ['Ste', 'Anch’io sento il vino.', '+ste']],
  formaggi: [['Pasq', 'Stagionato. Come si deve.', '+pasq'], ['Fabri', 'Whiskey dice che è lui il giudice della giuria. Non esiste nessuna giuria.', '+fabri']],
  miele: [['Elly', 'Questo va benissimo per la gola. E per tutto il resto.', '+elly'], ['Fabri', 'Edo ne vorrebbe un barattolo. Va bene, lo vorrei io.', '+fabri']],
  polenta: [['Riki', 'Il paiolo si gira sempre dalla stessa parte. È come la spada: ci vuole polso.', '+riki'], ['Pasq', 'E pazienza.', '+pasq']],
  castagne: [['Fabri', 'Scottano! Scottano! Buone, però scottano.', '+fabri'], ['Ste', 'Lo dici ogni anno, e ogni anno non aspetti.', '+ste +fabri']],
};
async function maestro(e) {
  const f = F(),
    s = G.S;
  await UI.talk(e, async d => {
    if (presi() === 5 && !f.tessera_ok) {
      f.tessera_ok = 1;
      await d.say(e.n, 'Cinque timbri su cinque! Rosso, formaggi, miele, polenta e castagne. La tessera piena la vedo una volta l’anno, e quasi sempre è la vostra.');
      await d.say(e.n, 'Ecco il premio. Appendetelo dove volete: porta bene.');
      snd.sfx('seal');
      G.gainItem(genItem('amuleto', s.lvl + 1, 3, 'borgo'));
      G.gainXp(70 + s.lvl * 20);
      G.gainMoney(120 + s.lvl * 10);
      return;
    }
    for (const t of G.STORY.righe('borgo_maestro')) await d.say(e.n, t);
    if (!f.v_tessera) {
      f.v_tessera = 1;
      await d.say(e.n, 'E questa è la tessera degli assaggi: cinque banchi, cinque timbri. A chi la riempie, un premio.');
      UI.toast('Tessera degli assaggi: 0 timbri su 5', '#ffcf8a');
    }
  });
}

/* ---------- La pista delle annate ---------- */
// la storia parte solo se ci sono Ste e Fabri, e solo dopo la Collegiata
const pronti = () => F().sigillo_meriggio && G.S.party.includes('ste') && G.S.party.includes('fabri');
const passo = f => (f.arte_ok ? 5 : !f.arte_via ? 0 : !f.arte_1 ? 1 : !f.arte_2 ? 2 : !f.arte_3 ? 3 : 4);
const TRACCE = [null, ['goccia', 'Cerca le tracce'], ['quadro', 'Guarda il quadro'], ['tappi', 'Cerca tra i tappi']];

export function borgo(ST) {
  const W = G.world,
    f = F(),
    P = W.S;
  gente(W);
  G.thing(null, 0, 36.6, { m: vuoto(), r: 3.2, label: 'Sali in piazza', glow: '#ffd08a', gs: 1.6, gy: 2.4, fn: () => (G.fight > 0 ? UI.toast('Non mentre combattete') : G.enter('castiglione', { at: [24.4, -2.2, -1.57] })) });
  // dietro i banchi
  const via = (id, l, n, x, z, ry, fn, r = 4.2) => {
    const e = G.npc('borgo_' + id, x, z, ry, l, n, () => fn(e), { libero: 1 });
    G.inter[G.inter.length - 1].r = r;
    return e;
  };
  const banco = g => [S((g * Math.PI) / 180) * 15.9, C((g * Math.PI) / 180) * 15.9, (g * Math.PI) / 180 + Math.PI],
    parla = id => e => ST.parla(e, 'borgo_' + id);
  via('rosso', { ...LOOKS.oste, coat: '#7a2a3a' }, 'Vignaiola', ...banco(30), e => assaggia(e, 'rosso'));
  via('formaggi', { ...LOOKS.bottegaio, coat: '#d8b04a' }, 'Casaro', ...banco(56), e => assaggia(e, 'formaggi'));
  via('salumi', { ...LOOKS.carluccio, coat: '#a8443a', apron: '#f8f0e0' }, 'Norcino', ...banco(80), parla('salumi'));
  via('ceramiche', { ...LOOKS.elena, coat: '#3a78b8', hair: '#8a4a22' }, 'Ceramista', ...banco(130), parla('ceramiche'));
  via('miele', { ...LOOKS.giardiniere, coat: '#e0a83a', apron: 0 }, 'Apicoltore', ...banco(154), e => assaggia(e, 'miele'));
  via('bianco', { ...LOOKS.sarto, coat: '#7a9a4a' }, 'Vignaiolo', ...banco(-30), parla('bianco'));
  const [tx, tz] = P.corteGusto;
  via('polenta', { ...LOOKS.contadina, coat: '#c8703a', apron: '#f8f0e0' }, 'Polentaia', tx + 7.9, tz - 1.7, -1.35, e => assaggia(e, 'polenta'));
  via('castagne', { ...LOOKS.anziano, coat: '#6a4a2a' }, 'Caldarrostaio', tx + 1, tz - 8.4, 0.1, e => assaggia(e, 'castagne'));
  const [cx, cz] = P.corteArte;
  via('pittrice', { ...LOOKS.commessa, coat: '#d8a83a', hair: '#8a3a1c', hat: 'basco', apron: '#efe6d2' }, 'Pittrice', cx - 5.4, cz - 4.4, 0.9, parla('pittrice'), 2.8);
  via('maestro', LOOKS.maestro, 'Maestro di cantina', P.maestro[0], P.maestro[1], P.maestro[2], maestro, 2.8);
  for (const id of ['pittrice', 'maestro']) {
    const e = G.ents.find(e => e.id === 'borgo_' + id);
    W.prop(e.p.x, e.p.z, 0.5);
  }
  via('nonna', { ...LOOKS.nonna, calice: 1 }, 'Signora col calice', -3, 17.4, 2.4, parla('nonna'), 2.6);
  via('bimbo', { ...LOOKS.bambino, coat: '#c85a48' }, 'Bimbo', 3.7, 12, 2.2, parla('bimbo'), 2.6);
  // il quadro: finché le annate mancano, la scritta non c'è
  const scritta = () => W.tavolata.forEach((m, i) => (m.visible = !!f.arte_ok === !!i));
  scritta();
  // le tre tracce, una dopo l'altra
  for (const i of [1, 2, 3]) {
    const [k, label] = TRACCE[i],
      [x, z] = P[k],
      o = G.thing(null, x, z, { m: vuoto(), r: k === 'quadro' ? 3.8 : 3, label, glow: '#d8a0ff', gs: 1.5, gy: k === 'quadro' ? 2.2 : 0.8, show: () => passo(f) === i && !o?.preso, fn: () => traccia(ST, i, o) });
  }
  G.thing(null, ...P.quadro, { m: vuoto(), r: 3.8, label: 'Guarda il quadro', glow: '#ffe0a0', gs: 0.4, gy: 2.2, show: () => passo(f) !== 2, fn: () => ST.scenaBreve(f.arte_ok ? 'arte_quadro_dopo' : 'arte_quadro') });
  if (f.arte_ok) return;
  // la corte della cantina, e chi ci dorme dentro
  G.gateV = { x: P.gate[0], z: P.gate[1], a: P.gateA, open: true, v: W.veil(P.gate[0], P.gate[1], P.gateA, 10, '#b86ae0') };
  G.gateV.v.visible = false;
  const B = W.obj(P.arena[0], P.arena[1] - 6.5, k => botte(k, 0, 0, 0, 1.25, 2.7, '#7a4a3a'), 0, { r: 1.3 });
  ST.botte = B;
  W.anims.push((d, t) => (B.rotation.z = passo(f) === 4 ? S(t * 9) * 0.03 : S(t * 1.6) * 0.012));
  G.thing(null, P.arena[0], P.arena[1] - 4.6, { m: vuoto(), r: 2.6, label: 'Ascolta la botte', glow: '#d8a0ff', gs: 0.4, gy: 2, show: () => passo(f) < 4, fn: () => ST.scenaBreve('arte_botte') });
  ST.trig.push({ x: P.arena[0], z: P.arena[1], r: 5.4, se: () => passo(f) === 4 && pronti(), f: () => ST.evento({ ev: 'arte', capo: 'boss_spirito', con: [] }) });
}
async function traccia(ST, i, o) {
  if (G.fight > 0) return UI.toast('Non mentre combattete');
  if (!pronti()) return UI.toast('Per questa pista servono Ste e Fabri');
  const f = F(),
    e = ST.actor('Fabri');
  o.preso = 1;
  if (e && i !== 2) {
    snd.sfx('fischio');
    G.act(e, 'kneel', 1.1);
    ST.fiuta(o);
    await new Promise(r => G.later(1.2, r));
    if (G.zoneId !== 'borgo' || G.mode !== 'play') return (o.preso = 0);
  }
  await ST.scenetta(o.x, o.z, 'arte_' + i);
  if (i === 3) {
    // le ombre che finivano i bicchieri degli altri
    G.group(['spettro', 'spettro', 'spettro'], [o.x - 1.5, o.z + 1.5], 4.2, { aggro: 1, tag: 'arte', n: 'Ombra Assaggiatrice' });
    UI.banner('Ombre assaggiatrici', 'Finiscono i calici degli altri');
    fuggi();
  } else UI.banner('La pista continua', i === 1 ? 'Le gocce salgono verso i quadri' : 'I tappi portano alla corte del gusto');
}
export async function entraBorgo(ST) {
  const f = F();
  f.v_borgo = 1;
  if (f.arte_ok || f.arte_via || !pronti()) return;
  await ST.scenetta(0, 13.4, 'arte_apre');
  UI.banner('La pista delle annate', 'Seguite Gin e Whiskey tra le bancarelle');
}
export const borgoTick = dt => passeggio(dt);
export function obiettivoBorgo() {
  const f = F(),
    P = G.world.S,
    n = passo(f);
  if (!f.arte_ok && pronti() && n) {
    const T = [0, ['Seguite le gocce viola', P.goccia], ['Salite alla corte dei quadri', P.quadro], ['Cercate i tappi nella corte del gusto', P.tappi]][n];
    if (T) return { t: 'La pista delle annate', d: T[0], p: T[1], y: 2.6 };
    if (G.foes().some(e => e.tag === 'arte')) return { t: 'Ombre assaggiatrici', d: 'Cacciatele dalla corte del gusto' };
    return { t: 'La cantina delle annate', d: 'Oltre il palco, in fondo alla via', p: P.arena, y: 4 };
  }
  if (!f.tessera_ok && f.v_tessera) return { t: 'Arte e degustazione', d: presi() < 5 ? `Tessera degli assaggi: ${presi()} su 5` : 'Mostrate la tessera al Maestro di cantina', p: f.game_done || presi() < 5 ? null : P.maestro };
  return { t: 'Arte e degustazione', d: 'Girate tra i banchi, poi risalite in piazza', p: [0, 36.6], y: 3.4 };
}
// la botte lascia il posto a chi ci abita; a battaglia finita il quadro ritrova il suo anno
export function festaFinita(ST, prima) {
  const W = G.world;
  if (ST.botte) ST.botte.visible = false;
  for (const c of W.cols) if (Math.hypot(c.x - W.S.arena[0], c.z - W.S.arena[1] + 6.5) < 0.1) c.off = 1;
  if (!prima) W.tavolata.forEach((m, i) => (m.visible = !!i));
}

/* ---------- La gradinata: il borgo antico sta piu' in basso della piazza ---------- */
// (x, z) e' il primo gradino in alto; si scende verso ry
const GRADINI = 17;
function gradinata(w, k, x, z, ry, y0) {
  k.at(x, y0, z, ry, () => {
    for (let i = 0; i < GRADINI; i++) k.box(6, 1.3, 0.72, 0, -1.3 - i * 0.345, i * 0.66, { c: i % 2 ? '#cbb898' : '#bfa988', p: 1 });
    for (const s of [-1, 1]) {
      // i muretti scendono coi gradini
      for (let i = 0; i < 6; i++) {
        const y = 0.95 - i * 1.04;
        k.box(0.6, 3.6, 2, s * 3.25, y - 3.6, 0.7 + i * 1.95, { c: '#a8927a', p: 1 }).box(0.82, 0.18, 2.06, s * 3.25, y, 0.7 + i * 1.95, { c: '#d8c8a8' });
        if (i % 2) k.cyl(0.05, 0.07, 1.5, s * 3.25, y + 0.15, 0.7 + i * 1.95, { c: '#2f2a30', s: 8 }).sph(0.17, s * 3.25, y + 1.75, 0.7 + i * 1.95, { c: '#ffd890', e: w.Z.day ? 0.4 : 2.4, s: 10 });
      }
    }
    for (let i = 0; i < 3; i++) {
      const y = 3.3 - i * 1.3;
      filo(k, [-3.2, y, 2.6 + i * 3.6], [3.2, y, 2.6 + i * 3.6], 0.4, 7);
    }
  });
}
const castiglione = LAND.castiglione;
LAND.castiglione = (w, k) => {
  const [x, z] = w.S.borgo;
  w.solidi.push([x + 8, z, 8], [x + 22, z, 15], [x + 40, z, 15]);
  castiglione(w, k);
  porta(w, k, x + 2.4, z, -Math.PI / 2, 'Borgo antico', { c: '#c89468' });
  for (const s of [-1, 1]) {
    w.prop(x + 2.4, z + s * 3.3, 0.8);
    k.box(1, 2.3, 0.05, x + 2.4, 2.1, z + s * 5, { c: s > 0 ? '#8a1a34' : '#d8a03a', ry: Math.PI / 2 });
  }
  k.box(3.2, 0.5, 6.2, x + 2.2, -0.44, z, { c: '#cbb898', p: 1 });
  gradinata(w, k, x + 3.8, z, Math.PI / 2, 0);
  // il muraglione sotto Palazzo Branda
  k.at(32.3, -7.6, 20, Math.PI + 1.082, () => k.box(34.4, 7.3, 10.4, 0, 0, 0, { c: '#8a7260', p: 1 }));
  // laggiu' il borgo in festa: tetti, torre, lucine, lo slargo in fondo ai gradini
  const y = -5.7;
  k.cyl(7.5, 7.8, 0.5, x + 21, y - 0.45, z, { c: '#b89a76', p: 1, s: 28 });
  for (const [a, b, W, h, r] of [[17, -11, 7, 6.4, 0.2], [27, -11.5, 7.4, 7.4, -0.15], [34, -3.5, 7, 6.8, -1.5], [32, 7, 7.6, 7.6, -2.1], [21, 11.5, 7, 6.2, 3.1], [41, -13, 7.4, 7.8, -0.6], [43, 5, 7, 7.2, -1.7]])
    k.at(x + a, w.height(x + a, z + b) - 0.25, z + b, r, () => casa(w, k, W, 6.4, h, HOUSES.borgo));
  campanile(w, k, x + 40, z - 24, 18, 0.95, '#b08a68', '#e0ceac');
  for (let i = 0; i < 9; i++) {
    const a = (i * TAU) / 9;
    filo(k, [x + 21, y + 7.4, z], [x + 21 + S(a) * 9, y + 4.6, z + C(a) * 9], 0.7, 9);
  }
  k.cyl(0.1, 0.16, 7.6, x + 21, y, z, { c: '#5a3a28', p: 2, s: 8 }).sph(0.3, x + 21, y + 7.7, z, { c: '#ffe0a0', e: 2.4, s: 10 });
  for (const [a, b, c] of [[17.5, 4.2, '#8a1a34'], [23, 5, '#d8a03a'], [24.6, -4.4, '#3a78b8']]) k.box(2.6, 0.9, 1, x + a, y, z + b, LEGNO).box(3, 0.14, 1.7, x + a, y + 2.3, z + b, { c }).box(0.08, 2.3, 0.08, x + a - 1.3, y, z + b, LEGNO).box(0.08, 2.3, 0.08, x + a + 1.3, y, z + b, LEGNO);
  if (!w.Z.day) w.lamps.push([x + 6, 2.2, z, '#ffcf8a'], [x + 21, y + 4, z, '#ffc070']);
};
// dal basso: i gradini che risalgono, e in cima le case della piazza
const giu = LAND.borgo;
LAND.borgo = (w, k) => {
  w.solidi.push([0, 45, 8], [0, 58, 13]);
  giu(w, k);
  gradinata(w, k, 0, 50.6, Math.PI, 5.9);
  k.box(13, 0.5, 5, 0, 5.5, 53, { c: '#b89a76', p: 1 });
  for (const [x, z, W, h, r] of [[-12, 57, 7.6, 6.8, 2.8], [-4, 60.5, 7.8, 7.6, 3.14], [4.6, 60.5, 7.6, 6.6, 3.14], [12.6, 57, 7.4, 7.4, -2.8]]) k.at(x, w.height(x, z) - 0.25, z, r, () => casa(w, k, W, 6.4, h, HOUSES.castiglione));
  for (const s of [-1, 1]) w.lamp?.(k, s * 5, 52);
};
export function discesa(W) {
  const f = F();
  G.thing(null, ...W.S.borgo, {
    m: vuoto(), r: 3.2, label: 'Scendi al borgo antico: Arte e degustazione', glow: '#ffd08a', gs: 2, gy: 2.2,
    fn: () => (G.fight > 0 ? UI.toast('Non mentre combattete') : f.prologo ? UI.toast('La festa può aspettare: prima il vostro compito') : G.enter('borgo')),
  });
}
