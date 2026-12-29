// La casa di Pasq a Castiglione: il cancello, il cortile con la Polo, la bifamiliare e il laboratorio dove dipinge e intaglia.
import { HOUSES, LAND, PASQ, aiuola, casa, fiamma, panca, siepe } from './luoghi.js';
import { fumo, insegna } from './paesi.js';
import { finestra, lampada, portafedi, sedia, stanza, tazza } from './ritrovi.js';
import { guscio } from './riki.js';
import { THREE, TAU } from './core.js';
import { ARMI } from './models.js';
import { ASCIA, money } from './data.js';
import { G } from './game.js';
import { UI } from './ui.js';
import * as snd from './audio.js';

const FERRO = { c: '#2a2c32', p: 4 },
  BIANCO = '#ded8ca',
  PISTACCHIO = '#b4cc90',
  MORO = '#5a3c2a';

/* ---------- Le mani di Pasq: quadri e sculture ---------- */
// una tela dipinta: f disegna in un quadrato da 0 a 1, largo r volte l'altezza
function tela(w, k, x, y, z, W, H, f, cornice = '#8a5a34') {
  const c = document.createElement('canvas');
  c.height = 384;
  c.width = Math.round((384 * W) / H);
  const g = c.getContext('2d');
  g.scale(384, 384);
  g.lineCap = g.lineJoin = 'round';
  f(g, W / H);
  // le pennellate: un velo di tratti corti, uguali a ogni visita
  for (let i = 0; i < 900; i++) {
    const a = Math.sin(i * 12.9898) * 43758.5453,
      b = Math.sin(i * 78.233) * 12543.123,
      u = (a - Math.floor(a)) * (W / H),
      v = b - Math.floor(b);
    g.strokeStyle = i % 2 ? 'rgba(255,250,235,.07)' : 'rgba(40,20,30,.06)';
    g.lineWidth = 0.008;
    g.beginPath();
    g.moveTo(u, v);
    g.lineTo(u + 0.03 * Math.cos(i), v + 0.03 * Math.sin(i * 0.7));
    g.stroke();
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(W, H), new THREE.MeshBasicMaterial({ map: t, color: '#d8ccbc' }));
  m.applyMatrix4(k.m.clone().multiply(new THREE.Matrix4().makeTranslation(x, y, z + 0.035)));
  w.g.add(m);
  if (cornice) {
    for (const s of [-1, 1]) k.box(0.07, H + 0.14, 0.07, x + s * (W / 2 + 0.035), y - H / 2 - 0.07, z + 0.02, { c: cornice, p: 2 }).box(W + 0.14, 0.07, 0.07, x, y + s * (H / 2 + 0.035) - 0.035, z + 0.02, { c: cornice, p: 2 });
  }
  k.box(W, H, 0.03, x, y - H / 2, z, { c: '#d8c8a8' });
}
const sfuma = (g, r, ...C) => {
    const q = g.createLinearGradient(0, 0, 0, 1);
    C.forEach((c, i) => q.addColorStop(i / (C.length - 1), c));
    g.fillStyle = q;
    g.fillRect(0, 0, r, 1);
  },
  macchia = (g, c, x, y, a, b = a, ro = 0) => {
    g.fillStyle = c;
    g.beginPath();
    g.ellipse(x, y, a, b, ro, 0, TAU);
    g.fill();
  },
  tratto = (g, c, l, ...P) => {
    g.strokeStyle = c;
    g.lineWidth = l;
    g.beginPath();
    P.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
    g.stroke();
  },
  forma = (g, c, ...P) => {
    g.fillStyle = c;
    g.beginPath();
    P.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
    g.fill();
  };
// la piazza al tramonto, coi tetti e il campanile
function PAESE(g, r) {
  sfuma(g, r, '#3a4a86', '#c87a8a', '#ffc070', '#f0a058');
  macchia(g, '#fff0b8', r * 0.72, 0.5, 0.09);
  forma(g, '#6a5a88', [0, 0.62], [r * 0.25, 0.46], [r * 0.5, 0.58], [r * 0.8, 0.44], [r, 0.56], [r, 1], [0, 1]);
  for (let i = 0; i < 7; i++) {
    const x = (i / 7) * r,
      y = 0.6 + (i % 3) * 0.05,
      l = r / 6.4;
    forma(g, ['#e8c08a', '#d89a70', '#f0d0a0'][i % 3], [x, y], [x + l, y], [x + l, 1], [x, 1]);
    forma(g, i % 2 ? '#a84c34' : '#8a3a30', [x - 0.02, y], [x + l / 2, y - 0.1], [x + l + 0.02, y]);
    for (let j = 0; j < 2; j++) forma(g, '#ffe090', [x + l * (0.2 + j * 0.42), y + 0.08], [x + l * (0.4 + j * 0.42), y + 0.08], [x + l * (0.4 + j * 0.42), y + 0.18], [x + l * (0.2 + j * 0.42), y + 0.18]);
  }
  forma(g, '#b06a4a', [r * 0.3, 0.24], [r * 0.4, 0.24], [r * 0.4, 0.95], [r * 0.3, 0.95]);
  forma(g, '#8a3a30', [r * 0.28, 0.24], [r * 0.35, 0.08], [r * 0.42, 0.24]);
  macchia(g, '#fff0c8', r * 0.35, 0.34, 0.035);
}
// due gatti seduti, di spalle, davanti alla luna
function GATTI(g, r) {
  sfuma(g, r, '#1c2450', '#3a4a8a', '#6a6aa8');
  macchia(g, '#fff0c0', r * 0.5, 0.4, 0.27);
  macchia(g, '#ffe4a0', r * 0.46, 0.44, 0.2);
  forma(g, '#2c3a2c', [0, 0.84], [r, 0.8], [r, 1], [0, 1]);
  for (const [x, c, s] of [[0.36, '#3a3038', 1], [0.64, '#c08848', -1]]) {
    macchia(g, c, r * x, 0.7, 0.11, 0.17);
    macchia(g, c, r * x, 0.47, 0.085, 0.078);
    for (const e of [-1, 1]) forma(g, c, [r * x + e * 0.075, 0.45], [r * x + e * 0.062, 0.345], [r * x + e * 0.012, 0.41]);
    tratto(g, c, 0.035, [r * x - s * 0.08, 0.84], [r * x - s * 0.18, 0.82], [r * x - s * 0.21, 0.72], [r * x - s * 0.17, 0.66]);
  }
}
// le due biciclette verniciate con Laura
function BICI(g, r) {
  sfuma(g, r, '#f4e4b8', '#f0d090', '#c8c080');
  for (const [x, y, c] of [[0.33, 0.6, '#c83a30'], [0.67, 0.68, '#3a8a50']]) {
    for (const d of [-0.13, 0.13]) {
      g.strokeStyle = '#3a3230';
      g.lineWidth = 0.014;
      g.beginPath();
      g.arc(r * x + d, y, 0.095, 0, TAU);
      g.stroke();
    }
    tratto(g, c, 0.022, [r * x - 0.13, y], [r * x - 0.05, y - 0.15], [r * x + 0.09, y - 0.15], [r * x - 0.01, y], [r * x - 0.13, y]);
    tratto(g, c, 0.022, [r * x - 0.01, y], [r * x - 0.06, y - 0.19]);
    tratto(g, c, 0.022, [r * x + 0.13, y], [r * x + 0.08, y - 0.21], [r * x + 0.03, y - 0.22]);
    tratto(g, '#5a3a28', 0.03, [r * x - 0.09, y - 0.195], [r * x - 0.03, y - 0.195]);
  }
}
// una mano, una lanterna, il buio intorno
function LANTERNA(g, r) {
  sfuma(g, r, '#241a30', '#3a2434', '#1c1420');
  for (const [a, c] of [[0.4, 'rgba(255,180,80,.18)'], [0.28, 'rgba(255,200,100,.28)'], [0.18, 'rgba(255,224,140,.5)']]) macchia(g, c, r * 0.5, 0.58, a);
  forma(g, '#ffe49a', [r * 0.5 - 0.09, 0.46], [r * 0.5 + 0.09, 0.46], [r * 0.5 + 0.07, 0.72], [r * 0.5 - 0.07, 0.72]);
  forma(g, '#2a2024', [r * 0.5 - 0.11, 0.46], [r * 0.5, 0.36], [r * 0.5 + 0.11, 0.46]);
  tratto(g, '#2a2024', 0.02, [r * 0.5 - 0.08, 0.73], [r * 0.5 + 0.08, 0.73]);
  tratto(g, '#2a2024', 0.012, [r * 0.5, 0.46], [r * 0.5, 0.73]);
  tratto(g, '#e8b088', 0.06, [r, 0.12], [r * 0.62, 0.26], [r * 0.5, 0.32]);
}
// sul cavalletto: due sposi sotto un orologio. Le facce arrivano a matrimonio fatto
const SPOSI = finito => (g, r) => {
  sfuma(g, r, '#ffe8c0', '#f8c8a0', '#d8e0a8');
  macchia(g, '#fff6dc', r * 0.5, 0.25, 0.17);
  g.strokeStyle = '#b8863a';
  g.lineWidth = 0.022;
  g.beginPath();
  g.arc(r * 0.5, 0.25, 0.17, 0, TAU);
  g.stroke();
  tratto(g, '#5a4030', 0.014, [r * 0.5, 0.25], [r * 0.5, finito ? 0.13 : 0.38]);
  tratto(g, '#5a4030', 0.018, [r * 0.5, 0.25], [r * 0.5, 0.17]);
  forma(g, '#2c2c3c', [r * 0.36, 0.62], [r * 0.47, 0.62], [r * 0.48, 0.97], [r * 0.35, 0.97]);
  forma(g, '#ffffff', [r * 0.55, 0.62], [r * 0.63, 0.62], [r * 0.74, 0.97], [r * 0.5, 0.97]);
  for (const [x, c] of [[0.415, '#4a3226'], [0.59, '#6a4028']]) {
    macchia(g, c, r * x, 0.535, 0.062, 0.066);
    macchia(g, '#f0c8a4', r * x, 0.55, 0.047, 0.052);
    if (!finito) continue;
    for (const e of [-1, 1]) macchia(g, '#3a2a24', r * x + e * 0.018, 0.545, 0.006, 0.008);
    tratto(g, '#a8483a', 0.007, [r * x - 0.018, 0.57], [r * x, 0.58], [r * x + 0.018, 0.57]);
  }
  tratto(g, '#f0c8a4', 0.02, [r * 0.47, 0.74], [r * 0.55, 0.74]);
  if (finito) for (let i = 0; i < 26; i++) macchia(g, ['#e0463a', '#f0a0b8', '#ffffff', '#ffd050'][i % 4], ((i * 0.377) % 1) * r, 0.86 + ((i * 0.61) % 1) * 0.12, 0.014);
  else for (let i = 0; i < 9; i++) tratto(g, 'rgba(90,70,60,.5)', 0.005, [r * (0.08 + i * 0.1), 0.99], [r * (0.1 + i * 0.1), 0.9]);
};
function gufo(k, x, y, z, s, c = '#9a6238', c2 = '#d8a868') {
  k.at(x, y, z, 0, () => {
    k.sph(0.16, 0, 0.17, 0, { c, ky: 1.2, s: 16 }).sph(0.115, 0, 0.17, 0.065, { c: c2, ky: 1.25, kz: 0.9, s: 14 }).sph(0.125, 0, 0.4, 0.01, { c, s: 16 });
    for (const e of [-1, 1]) k.sph(0.05, e * 0.05, 0.42, 0.095, { c: c2, kz: 0.5, s: 14 }).sph(0.024, e * 0.05, 0.42, 0.122, { c: '#2a1a14', s: 10 }).cyl(0, 0.03, 0.09, e * 0.08, 0.49, 0, { c, s: 5, rz: e * -0.3 }).sph(0.1, e * 0.13, 0.19, -0.01, { c: '#7a4a2a', kx: 0.45, ky: 1.4, s: 12 });
    k.cyl(0, 0.018, 0.05, 0, 0.375, 0.125, { c: '#e2b04a', rx: 2.4, s: 5 });
    for (let i = 0; i < 9; i++) k.tor(0.022, 0.004, ((i % 3) - 1) * 0.05, 0.1 + ((i / 3) | 0) * 0.055, 0.165 - Math.abs((i % 3) - 1) * 0.014, { c: '#a87040', arc: 3.14, rz: 3.14, s: 8 });
  }, 0, 0, s);
}
function micio(k, x, y, z, s, c = '#8a5630') {
  k.at(x, y, z, 0, () => {
    k.sph(0.2, 0, 0.21, 0, { c, ky: 1.25, kz: 0.95, s: 16 }).sph(0.14, 0, 0.55, 0.05, { c, s: 16 }).tor(0.2, 0.04, 0.05, 0.06, 0.02, { c, rx: 1.57, arc: 3.9, s: 18 });
    for (const e of [-1, 1]) k.cyl(0, 0.055, 0.13, e * 0.08, 0.65, 0.04, { c, s: 5, rz: e * -0.2 }).cyl(0.04, 0.045, 0.3, e * 0.07, 0, 0.17, { c, s: 10 }).sph(0.018, e * 0.05, 0.57, 0.175, { c: '#2a1a14', s: 8 });
    k.sph(0.02, 0, 0.525, 0.185, { c: '#2a1a14', s: 8 });
  }, 0, 0, s);
}

/* ---------- La Polo bianca ---------- */
function polo(k) {
  const bianco = { c: '#d2d5d6' },
    nero = { c: '#17181c' },
    vetro = { c: '#2a3844', e: 0.05 },
    cromo = { c: '#c8ced4', p: 4 };
  // due volumi puliti: cofano teso, linea di cintura dritta, coda quasi verticale
  guscio(k, [[-1.99, 0.72, 0.34, 0.86], [-1.9, 0.82, 0.24, 0.95], [-1.3, 0.87, 0.2, 0.96], [-0.3, 0.87, 0.2, 0.94], [0.6, 0.87, 0.2, 0.92], [1.3, 0.86, 0.2, 0.87], [1.8, 0.8, 0.22, 0.77], [2, 0.66, 0.28, 0.66]], bianco, 4.6, 0.06);
  guscio(k, [[-1.86, 0.68, 0.8, 0.96], [-1.68, 0.74, 0.8, 1.26], [-1.4, 0.765, 0.8, 1.42], [-0.4, 0.775, 0.8, 1.47], [0.2, 0.77, 0.8, 1.42], [0.75, 0.74, 0.8, 1.14], [1.12, 0.68, 0.8, 0.9]], vetro, 4.2, 0.17);
  // montanti e tetto
  guscio(k, [[-1.7, 0.752, 0.8, 1.27], [-1.52, 0.774, 0.8, 1.38], [-1.3, 0.785, 0.8, 1.436]], bianco, 4.2, 0.17);
  guscio(k, [[-0.42, 0.783, 0.8, 1.462], [-0.3, 0.783, 0.8, 1.465]], nero, 4.2, 0.17);
  guscio(k, [[-1.76, 0.6, 1.24, 1.32], [-1.4, 0.655, 1.36, 1.46], [-0.4, 0.665, 1.41, 1.505], [0.2, 0.645, 1.36, 1.455], [0.36, 0.62, 1.3, 1.39]], bianco, 3.4);
  k.box(1.14, 0.04, 0.2, 0, 1.33, -1.78, { ...bianco, rx: 0.1 }).box(0.4, 0.025, 0.02, 0, 1.31, -1.885, { c: '#e0202a', e: 0.5 });
  for (const s of [-1, 1]) {
    // le nervature sul fianco, le porte, le maniglie, gli specchi
    k.box(0.02, 0.025, 3.1, s * 0.868, 0.72, -0.1, { c: '#d4d8da' }).box(0.03, 0.1, 1.95, s * 0.872, 0.21, 0.02, nero);
    for (const z of [0.72, -0.36, -1.24]) k.box(0.012, 0.52, 0.014, s * 0.866, 0.34, z, { c: '#a4a8ac' });
    for (const z of [-0.14, -1.02]) k.box(0.03, 0.035, 0.18, s * 0.872, 0.77, z, bianco);
    k.sph(0.12, s * 0.95, 0.98, 0.66, { ...bianco, ky: 0.72, kz: 0.6, s: 14 }).box(0.14, 0.03, 0.05, s * 0.84, 0.93, 0.66, nero);
    // fari squadrati uniti dalla mascherina, fanali quadrati
    k.box(0.4, 0.17, 0.3, s * 0.6, 0.56, 1.83, { c: '#1c1e24', ry: s * 0.36 }).box(0.34, 0.11, 0.3, s * 0.6, 0.59, 1.845, { c: '#9ab0c0', e: 0.1, p: 4, ry: s * 0.36 }).cyl(0.045, 0.045, 0.03, s * 0.56, 0.645, 2.0, { c: '#fff8e4', e: 0.6, rx: 1.57, mid: 1, s: 14 });
    k.box(0.3, 0.22, 0.14, s * 0.62, 0.68, -1.88, { c: '#c01c26', e: 0.3, ry: s * -0.24 }).box(0.16, 0.05, 0.15, s * 0.6, 0.74, -1.89, { c: '#f4f0ec', ry: s * -0.24 });
    k.cyl(0.07, 0.07, 0.04, s * 0.6, 0.36, 1.98, { c: '#e8eef2', e: 0.15, rx: 1.57, mid: 1, s: 14 });
    for (const z of [-1.24, 1.24]) {
      k.cyl(0.39, 0.39, 0.1, s * 0.835, 0.35, z, { c: '#1a1b1f', rz: 1.57, mid: 1, s: 26 }).cyl(0.33, 0.33, 0.22, s * 0.79, 0.33, z, { c: '#232328', rz: 1.57, mid: 1, s: 24 }).cyl(0.235, 0.235, 0.235, s * 0.79, 0.33, z, { c: '#5a5e66', rz: 1.57, mid: 1, s: 20, p: 4 });
      for (let i = 0; i < 6; i++) {
        const a = (i * TAU) / 6;
        k.box(0.03, 0.21, 0.07, s * 0.905, 0.33 + Math.cos(a) * 0.115, z + Math.sin(a) * 0.115, { ...cromo, rx: a, mid: 1 });
      }
      k.cyl(0.05, 0.05, 0.245, s * 0.795, 0.33, z, { ...cromo, rz: 1.57, mid: 1, s: 12 });
    }
  }
  // mascherina nera col filo cromato, presa d'aria, targhe; niente marchi
  k.box(0.86, 0.12, 0.08, 0, 0.575, 1.99, nero).box(0.86, 0.018, 0.09, 0, 0.625, 1.995, cromo).box(0.94, 0.12, 0.08, 0, 0.29, 1.985, nero).box(0.46, 0.1, 0.03, 0, 0.445, 2.03, { c: '#fafafa' }).box(0.46, 0.1, 0.03, 0, 0.56, -2, { c: '#fafafa' }).box(1.2, 0.12, 0.08, 0, 0.26, -1.95, nero);
  // dietro il lunotto spunta un pezzo di noce
  k.box(0.9, 0.09, 0.14, 0.06, 1, -1.46, { c: '#8a5a34', p: 2, ry: 0.2 });
}

// il doccino sul fianco del laboratorio: due rubinetti, il soffione e una pedana di larice
function doccino(k, x, z) {
  const rame = { c: '#c07a48', p: 4 };
  k.at(x, 0, z, -1.5708, () => {
    // piastrelle verdi e bianche, sul legno
    k.box(1.3, 2.35, 0.05, 0, 0.12, 0.05, { c: '#e8ecdc' });
    for (let i = 0; i < 5; i++) for (let j = 0; j < 9; j++) if ((i + j) % 2) k.box(0.25, 0.25, 0.012, -0.52 + i * 0.26, 0.14 + j * 0.26, 0.078, { c: PISTACCHIO });
    for (const s of [-1, 1]) k.box(0.08, 2.5, 0.12, s * 0.69, 0.06, 0.07, { c: MORO, p: 2 });
    k.box(1.46, 0.09, 0.16, 0, 2.5, 0.08, { c: MORO, p: 2 });
    k.cyl(0.022, 0.022, 1.3, 0, 0.98, 0.13, { ...rame, s: 10 }).cyl(0.022, 0.022, 0.42, 0, 2.27, 0.33, { ...rame, rx: 1.57, mid: 1, s: 10 }).cyl(0.03, 0.12, 0.09, 0, 2.17, 0.54, { ...rame, s: 18 }).cyl(0.115, 0.115, 0.012, 0, 2.165, 0.54, { c: '#5a4436', s: 18 });
    k.cyl(0.02, 0.02, 0.44, 0, 1, 0.13, { ...rame, rz: 1.57, mid: 1, s: 10 });
    for (const [s, c] of [[-1, '#d8483a'], [1, '#3a86d8']]) k.cyl(0.028, 0.028, 0.1, s * 0.2, 1, 0.17, { ...rame, rx: 1.57, mid: 1, s: 10 }).box(0.13, 0.026, 0.026, s * 0.2, 0.99, 0.225, { c: '#f4f0e4' }).box(0.026, 0.13, 0.026, s * 0.2, 0.94, 0.225, { c: '#f4f0e4' }).cyl(0.018, 0.018, 0.02, s * 0.2, 1, 0.245, { c, rx: 1.57, mid: 1, s: 10 });
    // la mensolina col sapone, l'asciugamano al chiodo, la pedana sulla ghiaia
    k.box(0.36, 0.03, 0.16, 0.42, 1.32, 0.14, { c: '#a87648', p: 2 }).box(0.11, 0.045, 0.07, 0.36, 1.35, 0.15, { c: '#f0e0a8' }).cyl(0.03, 0.034, 0.15, 0.52, 1.35, 0.14, { c: '#5a9a7a', s: 10 });
    k.sph(0.028, -0.96, 1.72, 0.06, { c: '#c9a050', s: 8 }).box(0.36, 0.72, 0.045, -0.96, 0.98, 0.06, { c: '#e8705a' }).box(0.37, 0.08, 0.05, -0.96, 1.08, 0.06, { c: '#f6f0e4' });
    k.box(1.3, 0.05, 1.05, 0, 0, 0.6, { c: '#6a5038' });
    for (let i = 0; i < 7; i++) k.box(1.3, 0.035, 0.115, 0, 0.05, 0.14 + i * 0.15, { c: i % 2 ? '#b08050' : '#a07044', p: 2 });
  });
}

/* ---------- La farmacia, in piazza ---------- */
export const FARMACIA = [10.4, 33.4, -2.89];
function farmacia(w, k) {
  const [x, z, a] = FARMACIA,
    giorno = w.Z.day,
    verde = '#1f8a4c',
    luce = { c: '#eafff0', e: giorno ? 0.3 : 0.95 };
  k.at(x, -0.1, z, a, () => {
    casa(w, k, 9, 7, 7, { ...HOUSES.castiglione, wall: ['#e8d6b0'], cotto: 0, legno: 0, port: 0, fiori: 1 });
    k.box(8.4, 3.1, 0.4, 0, 0, 3.6, { c: '#e9efe6' }).box(8.4, 0.5, 0.46, 0, 0, 3.6, { c: '#9a9088', p: 1 });
    // due vetrine con flaconi e scatole, la porta di vetro
    for (const s of [-1, 1]) {
      k.box(2.5, 1.9, 0.2, s * 2.55, 0.7, 3.74, luce);
      for (const q of [-1.29, 0, 1.29]) k.box(0.07, 2, 0.3, s * 2.55 + q, 0.66, 3.76, { c: verde });
      k.box(2.7, 0.09, 0.44, s * 2.55, 0.6, 3.84, { c: '#f6f4ec' });
      for (let i = 0; i < 9; i++) k.box(0.2, 0.2 + (i % 3) * 0.09, 0.12, s * 2.55 - 1.05 + i * 0.26, 0.69, 3.94, { c: ['#f6f4ec', '#3a86d8', '#e0584a', '#8ad0a0'][i % 4] });
    }
    k.box(1.7, 2.6, 0.2, 0, 0, 3.74, { c: verde }).box(1.4, 2.4, 0.24, 0, 0.05, 3.75, luce).box(0.05, 2.4, 0.3, 0, 0.05, 3.76, { c: verde });
    insegna(w, k, 0, 3.72, 3.92, 6.6, 0.86, 'FARMACIA', { sfondo: '#176a3a', c: '#f4fff4', luce: giorno ? '#f0f4ec' : '#ffffff' });
    // la croce verde a bandiera, che si vede da tutta la piazza
    k.box(0.08, 0.08, 1, -4, 4.7, 4, { c: '#2a2c32' });
    k.at(-4, 4.3, 4.6, 1.5708, () => {
      for (const [c, e, q, d] of [['#0f5a30', 0.1, 1, 0.16], ['#4aff8a', giorno ? 1.2 : 2.6, 0.82, 0.22]]) k.box(1.2 * q, 0.42 * q, d, 0, -0.21 * q, 0, { c, e }).box(0.42 * q, 1.2 * q, d, 0, -0.6 * q, 0, { c, e });
    });
  });
  const f = (u, v) => [x + Math.cos(a) * u + Math.sin(a) * v, z - Math.sin(a) * u + Math.cos(a) * v];
  for (let i = 0; i < 6; i++) w.prop(...f(-3.75 + i * 1.5, 3), 0.95);
  const [lx, lz] = f(0, 5);
  if (!giorno) w.lamps.push([lx, 2.8, lz, '#9affc0']);
}

/* ---------- Fuori ---------- */
const castiglione = LAND.castiglione;
LAND.castiglione = (w, k) => {
  const [ox, oz, ry] = PASQ.p,
    mondo = PASQ.da,
    pr = (x, z, r) => w.prop(...mondo(x, z), r),
    muro = (x, z, W, D, h) => {
      const [a, b] = mondo(x, z);
      w.muri.push({ x: a, z: b, s: Math.sin(ry), c: Math.cos(ry), w: W / 2, d: D / 2, h, m: 0.02 });
    },
    luce = { c: w.Z.day ? '#8fb0c4' : '#f0b060', e: w.Z.day ? 0.1 : 0.62 };
  for (const [x, z, r] of [[-5, 0, 5], [2, 0, 5], [10.7, 2.6, 4], [0, 8, 6], [9, 9, 5], [-7, 9, 4]]) w.solidi.push([...mondo(x, z), r, 1]);
  w.solidi.push([FARMACIA[0], FARMACIA[1], 5.5]);
  castiglione(w, k);
  farmacia(w, k);
  k.at(ox, 0, oz, ry, () => {
    // il cortile: ghiaia chiara, il vialetto di pietra dal cancello alle porte, il prato di lato
    k.box(23.2, 0.05, 10.2, 2.5, -0.03, 8.1, { c: '#a2957f', p: 1, ao: 0 }).box(3.4, 0.05, 10.4, 0, -0.018, 8.6, { c: '#a89a8a', p: 8, ao: 0 }).box(4.4, 0.05, 4.6, 0, -0.02, 15.2, { c: '#a89a8a', p: 8, ao: 0 }).box(12, 0.05, 1.7, -1.5, -0.016, 4.8, { c: '#a89a8a', p: 8, ao: 0 }).box(9, 0.05, 1.5, 6, -0.014, 6.6, { c: '#a89a8a', p: 8, ao: 0 });

    /* La bifamiliare: a sinistra verde pistacchio, a destra bianca, un tetto solo */
    const [cx, W, D, H] = [-1.5, 13, 7.6, 6.1],
      F = D / 2;
    k.box(W + 0.3, 0.55, D + 0.3, cx, -0.2, 0, { c: '#a49888', p: 1 });
    for (const s of [-1, 1]) k.box(W / 2, H, D, cx + (s * W) / 4, 0, 0, { c: s < 0 ? PISTACCHIO : BIANCO, ao: 0.2 });
    // il giunto fra le due meta', col pluviale di rame, e la fascia del marcapiano
    k.box(0.1, H, 0.06, cx, 0, F + 0.02, { c: '#8a8478' }).cyl(0.06, 0.06, H - 0.1, cx, 0.1, F + 0.12, { c: '#a8683e', s: 10, p: 4 });
    for (const s of [-1, 1]) k.box(W / 2 + 0.05, 0.14, D + 0.12, cx + (s * W) / 4, 3.02, 0, { c: s < 0 ? '#e4ecd0' : '#d8d0c0' });
    k.box(W + 1.5, 0.2, D + 1.5, cx, H - 0.05, 0, { c: MORO, p: 2 }).at(cx, H + 0.14, 0, Math.PI / 2, () => k.roof(D + 1.7, 2.5, W + 1.6, 0, 0, 0, { c: '#a85038' }));
    k.cyl(0.08, 0.08, W + 1.5, cx, H - 0.02, F + 0.84, { c: '#a8683e', rz: 1.57, mid: 1, s: 10, p: 4 });
    for (const [x, h] of [[-5.6, 2.1], [2.8, 1.8]]) k.box(0.75, h, 0.75, x, H + 0.7, -0.9, { c: '#b07a5c', p: 1 }).box(1.05, 0.14, 1.05, x, H + 0.7 + h, -0.9, { c: '#7a5a40' });
    muro(cx, 0, W + 1.7, D + 1.8, H + 2.8);
    // finestre: persiane verdi di qua, marroni di là
    const fin = (x, y, L = 1.15, h = 1.4) => {
      const v = x < cx;
      k.box(L + 0.24, h + 0.24, 0.08, x, y - 0.12, F + 0.02, { c: v ? '#f4f6e8' : '#d8d0c0' }).box(L, h, 0.1, x, y, F + 0.03, luce).box(0.06, h, 0.14, x, y, F + 0.03, { c: '#fbf8ee' }).box(L, 0.05, 0.14, x, y + h * 0.6, F + 0.03, { c: '#fbf8ee' }).box(L + 0.36, 0.08, 0.26, x, y - 0.18, F + 0.1, { c: '#d8ccb4' });
      for (const s of [-1, 1]) {
        k.box(L / 2, h + 0.06, 0.06, x + s * (L * 0.75 + 0.13), y - 0.03, F + 0.07, { c: v ? '#4a7050' : '#7a4a30', ry: s * -0.12 });
        for (let i = 0; i < 6; i++) k.box(L / 2 - 0.12, 0.03, 0.03, x + s * (L * 0.75 + 0.13), y + 0.12 + i * 0.21, F + 0.11, { c: v ? '#3a5a40' : '#643a24', ry: s * -0.12 });
      }
      k.box(L + 0.1, 0.2, 0.26, x, y - 0.34, F + 0.2, { c: '#a8603c' });
      for (let i = 0; i < 5; i++) k.sph(0.13, x + (i - 2) * 0.24, y - 0.08, F + 0.22, { c: (v ? ['#e0463a', '#f4f0e0', '#e0463a', '#f0a0b8', '#e0463a'] : ['#f0a0b8', '#e070a0', '#f4f0e0', '#f0a0b8', '#e070a0'])[i], s: 7, e: 0.08 }).sph(0.1, x + (i - 1.5) * 0.24, y - 0.16, F + 0.28, { c: '#4f7a48', s: 6, p: 5 });
    };
    fin(-6, 1.05, 1.3);
    fin(3, 1.05, 1.3);
    for (const x of [-6.2, -3.4, 0.4, 3.2]) fin(x, 3.95);
    // le due porte, vicine al giunto, ognuna con la sua tettoia
    for (const [x, c, t] of [[-2.8, '#44607a', ''], [-0.2, '#7a3f2a', 'PASQ E LAURA']]) {
      k.box(1.5, 2.5, 0.1, x, 0.06, F + 0.02, { c: '#f4f0e4' }).box(1.16, 2.28, 0.14, x, 0.08, F + 0.05, { c, p: 2 }).box(0.56, 0.56, 0.18, x, 1.5, F + 0.05, luce).sph(0.05, x + 0.42, 1.1, F + 0.17, { c: '#e6c15a', s: 8, p: 4 }).box(1.7, 0.1, 0.8, x, 0, F + 0.4, { c: '#cbbfaa', p: 1 });
      k.at(x, 2.78, F + 0.45, 0, () => k.box(1.8, 0.09, 1.05, 0, 0, 0, { c: '#a85038', rx: 0.26, p: 3 }));
      for (const s of [-1, 1]) k.box(0.07, 0.07, 0.8, x + s * 0.78, 2.5, F + 0.38, { c: MORO, rx: -0.6 });
      if (t) insegna(w, k, x + 1.13, 1.82, F + 0.09, 0.66, 0.26, t, { sfondo: '#6a4228', c: '#ffe3ac', bordo: 0, telaio: '#4a2c1a' });
    }
    // la panca di Pasq accanto alla porta, col gatto di legno
    k.box(1.7, 0.09, 0.42, 3, 0.44, F + 0.5, { c: '#8a5e3c', p: 2 });
    for (const s of [-1, 1]) k.box(0.1, 0.45, 0.36, 3 + s * 0.7, 0, F + 0.5, { c: '#6a4630', p: 2 });
    micio(k, 3.6, 0.53, F + 0.5, 0.75);

    /* Il laboratorio: assi di larice su un basamento di sasso, una vetrata grande e il comignolo della stufa */
    k.at(10.7, 0, 2.6, 0, () => {
      const [w2, d2, h2] = [5.6, 5, 2.9];
      k.box(w2 + 0.24, 0.75, d2 + 0.24, 0, -0.2, 0, { c: '#9a9084', p: 1 }).box(w2, h2, d2, 0, 0, 0, { c: '#b07c4c', p: 2, ao: 0.2 });
      for (let i = 0; i <= 14; i++) k.box(0.05, h2 - 0.55, 0.05, -w2 / 2 + (i * w2) / 14, 0.55, d2 / 2 + 0.02, { c: '#7a5232' });
      for (const s of [-1, 1]) for (const q of [-1, 1]) k.box(0.22, h2, 0.22, (s * w2) / 2, 0, (q * d2) / 2, { c: MORO, p: 2 });
      k.box(w2 + 0.9, 0.16, d2 + 1.2, 0, h2, 0.1, { c: MORO, p: 2 }).at(0, h2 + 0.14, 0.1, 0, () => k.roof(w2 + 1.1, 1.75, d2 + 1.3, 0, 0, 0, { c: '#a85038' }));
      // il timpano di assi, con l'insegna fatta a mano
      insegna(w, k, 0, h2 + 0.62, d2 / 2 + 0.86, 1.9, 0.46, 'LABORATORIO', { sfondo: '#6a4228', c: PISTACCHIO, bordo: 0, telaio: '#4a2c1a' });
      // porta a due ante, dipinta
      const z = d2 / 2 + 0.05;
      k.box(1.62, 2.4, 0.1, 0, 0, z, { c: '#f4ecd8' });
      for (const s of [-1, 1]) k.box(0.68, 2.24, 0.14, s * 0.36, 0.04, z + 0.02, { c: '#5f8a5c', p: 2 }).box(0.44, 0.8, 0.17, s * 0.36, 1.25, z + 0.02, luce).box(0.04, 0.24, 0.06, s * 0.09, 1, z + 0.12, FERRO).sph(0.05, s * 0.36, 0.7, z + 0.1, { c: '#e2b04a', kz: 0.4, s: 10 });
      for (const x of [-1.95, 1.95]) {
        k.box(1.3, 1.45, 0.1, x, 0.85, z, { c: '#f4ecd8' }).box(1.12, 1.27, 0.13, x, 0.94, z + 0.01, luce);
        for (const q of [-0.19, 0.19]) k.box(0.05, 1.27, 0.17, x + q, 0.94, z + 0.01, { c: '#f4ecd8' });
        k.box(1.12, 0.05, 0.17, x, 1.55, z + 0.01, { c: '#f4ecd8' });
      }
      // il comignolo della stufa: mattoni, un cappello di coppi e il fumo di chi sta lavorando
      k.box(0.72, 2.3, 0.72, -1.5, h2 + 0.55, 0.5, { c: '#a8644a', p: 1 }).box(0.92, 0.12, 0.92, -1.5, h2 + 2.85, 0.5, { c: '#d8ccb4', p: 1 });
      for (const s of [-1, 1]) for (const q of [-1, 1]) k.box(0.12, 0.3, 0.12, -1.5 + s * 0.28, h2 + 2.97, 0.5 + q * 0.28, { c: '#a8644a' });
      k.box(0.66, 0.02, 0.66, -1.5, h2 + 2.97, 0.5, { c: '#1c1614' }).box(0.96, 0.09, 0.96, -1.5, h2 + 3.27, 0.5, { c: '#a85038', p: 3 });
      const cima = new THREE.Vector3(-1.5, h2 + 3.45, 0.5).applyMatrix4(k.m);
      fumo(w, cima.x, cima.y, cima.z);
      doccino(k, -w2 / 2, d2 / 2 - 1);
      k.box(0.06, 0.06, 0.34, 1.02, 2.42, z + 0.18, FERRO).cyl(0.11, 0.08, 0.24, 1.02, 2.1, z + 0.32, { c: '#ffd890', e: w.Z.day ? 0.3 : 2.4, s: 6 }).cyl(0.02, 0.14, 0.1, 1.02, 2.34, z + 0.32, { ...FERRO, s: 6 });
    });
    muro(10.7, 2.85, 6.9, 6.7, 5);
    // davanti al laboratorio: il ceppo con l'accetta, la legna, un cavalletto all'aria, i barattoli
    k.cyl(0.36, 0.42, 0.55, 5.8, 0, 2.6, { c: '#8a6240', p: 2, s: 16 }).cyl(0.34, 0.34, 0.02, 5.8, 0.55, 2.6, { c: '#d8a868', s: 16 });
    k.at(5.86, 0.72, 2.6, 0.5, () => k.cyl(0.022, 0.026, 0.62, 0.2, 0.2, 0, { c: '#a87648', rz: -0.9, mid: 1, s: 8 }).box(0.2, 0.15, 0.035, -0.06, -0.12, 0, { c: '#9aa4ac', p: 4, rz: 0.6 }));
    for (let j = 0; j < 4; j++) for (let i = 0; i < 6 - j; i++) k.cyl(0.13, 0.13, 0.9, 7, 0.13 + j * 0.23, 0.6 + i * 0.27 + j * 0.135, { c: (i + j) % 2 ? '#8a6240' : '#7a5434', rz: 1.57, mid: 1, s: 9, p: 2 });
    k.at(12.9, 0, 6.6, -0.5, () => {
      for (const s of [-1, 1]) k.box(0.05, 1.75, 0.05, s * 0.3, 0, 0, { c: '#a87648', rz: s * 0.09, rx: -0.12 });
      k.box(0.05, 1.7, 0.05, 0, 0, -0.42, { c: '#a87648', rx: 0.2 }).box(0.8, 0.05, 0.12, 0, 0.72, 0.02, { c: '#a87648' });
      k.at(0, 1.22, 0.0, 0, () => tela(w, k, 0, 0, 0, 1.05, 0.8, PAESE, null), -0.12);
      for (const [x, c] of [[-0.75, '#d8483a'], [-0.98, '#3a86d8'], [-0.86, PISTACCHIO]]) k.cyl(0.1, 0.1, 0.2, x, 0, x === -0.86 ? 0.3 : 0.1, { c: '#b8c0c6', s: 12, p: 4 }).cyl(0.088, 0.088, 0.015, x, 0.197, x === -0.86 ? 0.3 : 0.1, { c, s: 12 });
    });
    // il gufo grande, intagliato in un tronco, di guardia al vialetto
    k.cyl(0.34, 0.4, 0.8, 4.2, 0, 11.2, { c: '#7a5434', p: 2, s: 14 });
    gufo(k, 4.2, 0.78, 11.2, 1.9);

    // la Polo
    k.at(...POLO.slice(0, 1), 0, POLO[1], POLO[2], () => polo(k), 0, 0, 1.04);

    /* Il muretto, la siepe e il cancello */
    for (const [a, b] of [[-9.6, -2.6], [2.6, 14.4]]) k.box(b - a, 0.5, 0.36, (a + b) / 2, 0, 13, { c: '#c4b8a2', p: 1 }).box(b - a, 0.08, 0.46, (a + b) / 2, 0.5, 13, { c: '#e4dac6' });
    for (const s of [-1, 1]) {
      k.box(0.66, 2.15, 0.66, s * 2.4, 0, 13, { c: '#c4b8a2', p: 1 }).box(0.86, 0.13, 0.86, s * 2.4, 2.15, 13, { c: '#e4dac6' }).box(0.26, 0.36, 0.26, s * 2.4, 2.28, 13, { c: '#ffe0a0', e: w.Z.day ? 0.2 : 2 }).box(0.36, 0.06, 0.36, s * 2.4, 2.64, 13, FERRO);
      // le ante di ferro battuto, aperte verso il cortile: volute, punte e una foglia al centro
      k.at(s * 2.06, 0, 13, s * 1.38, () => {
        for (let i = 0; i < 10; i++) {
          const h = 1.5 + Math.sin((i / 9) * 1.57) * 0.42;
          k.box(0.032, h, 0.032, -s * (0.06 + i * 0.205), 0.1, 0, FERRO).cyl(0, 0.035, 0.13, -s * (0.06 + i * 0.205), h + 0.1, 0, { c: '#c9a050', s: 6 });
        }
        for (const q of [0.16, 0.72, 1.45]) k.box(1.95, 0.055, 0.05, -s * 0.98, q, 0, FERRO);
        for (let i = 0; i < 4; i++) k.tor(0.13, 0.016, -s * (0.3 + i * 0.46), 1.1, 0, { ...FERRO, arc: 4.8, rz: i, s: 16 }).tor(0.09, 0.014, -s * (0.3 + i * 0.46), 0.44, 0, { ...FERRO, s: 14 });
        k.sph(0.09, -s * 0.98, 1.1, 0, { c: '#c9a050', ky: 1.6, kz: 0.3, s: 10 });
      });
    }
    k.box(0.36, 0.44, 0.06, 2.4, 1.12, 13.35, { c: '#c8ccd2', p: 4 });
    insegna(w, k, 2.4, 1.43, 13.42, 0.3, 0.12, 'Pasq e Laura', { sfondo: '#fbf6ea', c: '#22242a', bordo: 0, telaio: '#5a5f66' });
    k.box(0.46, 0.32, 0.24, -2.4, 1.05, 13.42, { c: '#a8323a', p: 4 }).box(0.34, 0.03, 0.03, -2.4, 1.26, 13.55, { c: '#1c1418' });
  });
  // la siepe: folta sul davanti dietro il muretto, piu' alta sui fianchi e fra la casa e il laboratorio
  const verde = (x, z, l, a, h) => {
    siepe(w, k, ...mondo(x, z), l, ry + a, h);
    for (let i = 0, n = Math.ceil(l / 0.8); i <= n; i++) {
      const q = -l / 2 + (l * i) / n;
      pr(x + Math.cos(a) * q, z - Math.sin(a) * q, 0.45);
    }
  };
  for (const [x, l] of [[-4.45, 3.3], [-7.8, 3.4], [4.7, 3.6], [8.3, 3.6], [12.1, 4]]) verde(x, 12.6, l, 0, 1.35);
  for (const z of [10.6, 7.2, 3.8]) verde(-9.6, z, 3.4, Math.PI / 2, 1.6);
  for (const z of [10.6, 7.2, 3.8]) verde(14.4, z, 3.4, Math.PI / 2, 1.6);
  verde(6.6, -0.6, 3, 0, 1.6);
  // quel che non si attraversa
  for (const s of [-1, 1]) pr(s * 2.4, 13, 0.45), pr(s * 2.2, 12.1, 0.2), pr(s * 2.35, 11.4, 0.2);
  for (let i = 0; i < 8; i++) pr(-7.4 + i * 1.7, 3.2, 0.95);
  for (let i = 0; i < 5; i++) pr(8.5 + i * 1.1, 4.4, 0.75);
  pr(5.8, 2.6, 0.42), pr(7.4, 4.1, 0.35), pr(7, 1.4, 0.8), pr(7, 2.6, 0.8), pr(12.9, 6.6, 0.6), pr(4.2, 11.2, 0.5), pr(3, 4.4, 0.6);
  for (const q of [-1.3, 0, 1.3]) pr(POLO[0] + Math.sin(POLO[2]) * q, POLO[1] + Math.cos(POLO[2]) * q, 1);
  aiuola(w, k, ...mondo(8.4, 10.6), 3.2, 1.4, ['#e0463a', '#f6f0e0', '#ffd050'], ry);
  pr(7.6, 10.6, 0.8), pr(9.2, 10.6, 0.8);
  panca(w, k, ...mondo(12.4, 10.9), ry + Math.PI);
  const lume = (x, y, z, c) => {
    const [a, b] = mondo(x, z);
    w.lamps.push([a, y, b, c]);
  };
  if (!w.Z.day) lume(-1.5, 2.7, 6.4, '#a07c50'), lume(11.4, 2.3, 7, '#a07c50'), lume(0, 2.6, 12.4, '#b89060');
};
// dove sta la Polo: x, z e verso, nel cortile
const POLO = [-6.1, 8.6, 0.12];

/* ---------- Dentro casa ---------- */
LAND.casa_pasq = (w, k) => {
  const X = 9.8,
    Zf = 6.4,
    H = 4.7,
    legno = '#5a3826',
    verde = '#4a6a58',
    ferro = '#34343c';
  stanza(w, k, { X, Z: Zf, H, muro: '#f0d4ae', zocc: '#b88a5c', legno, pav: '#a87c50', doghe: '#80583a', soff: '#ecd8b4' });
  // il camino, con gli alari battuti da Pasq
  k.at(0, 0, -Zf, 0, () => {
    k.box(3.8, 0.2, 1.7, 0, 0, 0.7, { c: '#9a9088', p: 1 });
    for (const s of [-1, 1]) k.box(0.8, 2, 1, s * 1.35, 0.2, 0.45, { c: '#a49484', p: 1 }).box(0.06, 0.5, 0.06, s * 0.7, 0.2, 0.95, { c: ferro }).tor(0.09, 0.022, s * 0.7, 0.78, 0.95, { c: ferro, s: 16 });
    k.box(2, 1.8, 0.2, 0, 0.2, 0.06, { c: '#2a2020', p: 1 }).box(3.9, 0.24, 1.3, 0, 2.1, 0.55, { c: legno, p: 2 }).box(2.6, 2.4, 0.9, 0, 2.3, 0.35, { c: '#f0d4ae' });
    for (let i = 0; i < 4; i++) k.cyl(0.09, 0.11, 1, (i % 2) * 0.1 - 0.05, 0.3 + (i > 1 ? 0.16 : 0), 0.42 + (i % 2) * 0.2, { c: '#4a2c1a', rz: 1.57, ry: (i - 1.5) * 0.35, mid: 1, s: 8, p: 2 });
    // sulla mensola: gattini intagliati e una lanterna
    for (let i = 0; i < 4; i++) k.sph(0.07, -1.35 + i * 0.32, 2.42, 0.8, { c: ['#9a6238', '#7a4a2a', '#b88050', '#8a5630'][i], ky: 1.3, s: 10 }).sph(0.052, -1.35 + i * 0.32, 2.55, 0.82, { c: ['#9a6238', '#7a4a2a', '#b88050', '#8a5630'][i], s: 10 });
    k.cyl(0.12, 0.1, 0.28, 1.2, 2.36, 0.8, { c: '#ffd890', e: 2, s: 6 }).cyl(0.03, 0.16, 0.12, 1.2, 2.64, 0.8, { c: ferro, s: 6 }).cyl(0.14, 0.14, 0.04, 1.2, 2.33, 0.8, { c: ferro, s: 6 });
    // lo scudo appeso sopra
    k.cyl(0.52, 0.52, 0.06, 0, 3.4, 0.84, { c: '#8a949c', rx: 1.57, mid: 1, s: 26, p: 4 }).tor(0.52, 0.04, 0, 3.4, 0.86, { c: '#c99a3a', s: 28 }).sph(0.13, 0, 3.4, 0.88, { c: '#c99a3a', kz: 0.6, s: 14 });
  });
  w.prop(0, -Zf + 0.7, 1.6);
  fiamma(w, 0, 0.34, -Zf + 0.5, 0.55);
  w.lamps.push([0, 1.6, -Zf + 2.6, '#e8894a']);
  k.box(4.6, 0.03, 3, 0, 0.01, -2.6, { c: '#8a3a30', ao: 0 }).box(4.2, 0.035, 2.6, 0, 0.012, -2.6, { c: '#ecd0a0', ao: 0 }).box(3.8, 0.04, 2.2, 0, 0.014, -2.6, { c: '#a84a3a', ao: 0 });
  // il divano, sotto le prove di Pasq: tre quadri e un gufo di legno
  k.at(-X + 1.3, 0, -1.4, 1.5708, () => {
    k.box(3.2, 0.42, 1.05, 0, 0.1, 0, { c: '#8a5a3c' }).box(3.2, 0.95, 0.3, 0, 0.1, -0.46, { c: '#9a6a48', rx: -0.08 });
    for (const s of [-1, 1]) k.box(0.3, 0.72, 1.05, s * 1.6, 0.1, 0, { c: '#9a6a48' }).box(1.42, 0.18, 0.8, s * 0.73, 0.5, 0.08, { c: '#c89468' }).box(0.46, 0.4, 0.16, s * 1.15, 0.66, -0.2, { c: s > 0 ? '#a9cc86' : '#c8604a', rx: -0.3, rz: s * 0.12 });
    k.box(1.1, 0.03, 1, 0.3, 0.69, 0.1, { c: '#e8dcc0' });
  });
  for (const z of [-2.6, -1.4, -0.2]) w.prop(-X + 1.3, z, 0.9);
  k.at(-X + 0.06, 0, -1.4, 1.5708, () => {
    tela(w, k, -1.25, 2.6, 0, 1.15, 0.9, BICI);
    tela(w, k, 0.15, 2.7, 0, 1.3, 1.05, GATTI);
    tela(w, k, 1.5, 2.6, 0, 0.95, 0.9, LANTERNA);
  });
  w.lamps.push([-6, 2.9, -1.4, '#c89a60']);
  // il tavolino col gufo intagliato
  k.at(-6.4, 0, 1.6, 0.3, () => {
    k.cyl(0.42, 0.46, 0.5, 0, 0, 0, { c: '#8a6240', p: 2, s: 16 }).cyl(0.4, 0.4, 0.02, 0, 0.5, 0, { c: '#d8a868', s: 16 });
    gufo(k, 0, 0.52, 0, 1);
  });
  w.prop(-6.4, 1.6, 0.55);
  // la tavola per due (e per chi capita)
  k.at(5.7, 0, 1.9, 1.57, () => {
    k.box(2.6, 0.09, 1.2, 0, 0.76, 0, { c: '#9a6a40', p: 2 }).box(2.62, 0.02, 0.5, 0, 0.845, 0, { c: '#f4e8d0' });
    for (const s of [-1, 1]) for (const q of [-1, 1]) k.box(0.11, 0.76, 0.11, s * 1.15, 0, q * 0.48, { c: legno });
    for (const s of [-1, 1]) for (const x of [-0.6, 0.6]) sedia(k, x, s * 1, s > 0 ? Math.PI : 0, legno, '#d8b078');
    for (const x of [-0.6, 0.6]) tazza(k, x, 0.86, 0.3);
    k.cyl(0.1, 0.07, 0.22, 0, 0.86, 0, { c: '#5a8aa0', s: 12 });
    for (let i = 0; i < 7; i++) k.sph(0.055, Math.sin(i * 0.9) * 0.12, 1.2 + (i % 2) * 0.07, Math.cos(i * 0.9) * 0.12, { c: ['#f0a0b8', '#fff2d8', '#e0705a'][i % 3], s: 8 }).cyl(0.007, 0.007, 0.2, Math.sin(i * 0.9) * 0.07, 1.02, Math.cos(i * 0.9) * 0.07, { c: '#5a8a4a', s: 4 });
  });
  for (const z of [1, 2.8]) w.prop(5.7, z, 1.25);
  lampada(w, k, 5.7, 1.9, H, '#a84a3a');
  // i libri di Laura, con la poltrona e la coperta
  k.at(X - 0.45, 0, -3, -1.57, () => {
    k.box(3, 3, 0.5, 0, 0, -0.05, { c: '#7a5236', p: 2 });
    for (let q = 0; q < 4; q++) {
      k.box(2.7, 0.6, 0.1, 0, 0.12 + q * 0.72, 0.18, { c: '#3a2418' }).box(2.8, 0.06, 0.4, 0, 0.08 + q * 0.72, 0.12, { c: '#a0703f', p: 2 });
      for (let b = 0; b < 21; b++) if ((b * 7 + q * 5) % 11 > 1) k.box(0.085 + (b % 3) * 0.012, 0.36 + ((b * 5 + q) % 4) * 0.04, 0.24, -1.22 + b * 0.122, 0.14 + q * 0.72, 0.2, { c: ['#8a2f2a', '#2f5a68', '#6a3f7a', '#c08a3a', '#4a6a48', '#d8c8a8'][(b * 3 + q) % 6] });
    }
  });
  w.prop(X - 0.6, -3, 1.45);
  k.at(6.6, 0, -3.6, -0.9, () => {
    k.box(1, 0.4, 0.9, 0, 0.1, 0, { c: verde }).box(1, 0.9, 0.24, 0, 0.3, -0.42, { c: verde, rx: -0.14 }).box(0.8, 0.14, 0.72, 0, 0.48, 0.04, { c: '#e8d0a4' });
    for (const s of [-1, 1]) k.box(0.2, 0.66, 0.9, s * 0.5, 0.1, 0, { c: verde });
    k.box(0.56, 0.05, 0.9, 0.2, 0.64, 0.06, { c: '#c8604a', rx: 0.1 });
  });
  w.prop(6.6, -3.6, 0.85);
  finestra(k, -X + 0.06, 3, 1.57, ['#c8604a', '#f0dcb8'], legno);
  finestra(k, 4.8, Zf - 0.06, Math.PI, ['#c8604a', '#f0dcb8'], legno);
  finestra(k, -4.8, Zf - 0.06, Math.PI, ['#c8604a', '#f0dcb8'], legno);
  // i barattoli di vernice delle biciclette
  for (const [x, c] of [[-5.4, '#d8483a'], [-5.05, '#3a9a5a'], [-4.72, '#3a86d8']]) k.cyl(0.14, 0.14, 0.28, x, 0, 5.5, { c: '#b8c0c6', s: 14, p: 4 }).cyl(0.125, 0.125, 0.02, x, 0.275, 5.5, { c, s: 14 });
  k.box(1.9, 2.9, 0.1, 0, 0, Zf - 0.05, { c: '#fbf4e2' }).box(1.5, 2.65, 0.16, 0, 0, Zf - 0.07, { c: '#7a3f2a', p: 2 }).box(0.9, 0.7, 0.2, 0, 1.6, Zf - 0.07, { c: '#ffa878', e: 0.8 });
};

/* ---------- Dentro il laboratorio ---------- */
const STUFA = [-4.7, -4.35];
const RASTRELLIERA = [0, -5.3]; // dove sta appesa l'ascia
LAND.lab_pasq = (w, k) => {
  const X = 8.2,
    Zf = 5.6,
    H = 4.3,
    legno = MORO,
    ferro = '#34343c',
    presa = !!G.S?.flags?.ascia_pasq;
  stanza(w, k, { X, Z: Zf, H, muro: '#e4d2b0', zocc: '#a87a4e', legno, pav: '#a08058', doghe: '#7a5c3c', soff: '#d8c4a0' });
  // il banco da intaglio, contro la parete di sinistra
  k.at(-X + 1.25, 0, -0.6, 1.5708, () => {
    k.box(3.4, 0.14, 1.1, 0, 0.82, 0, { c: '#a87648', p: 2 });
    for (const s of [-1, 1]) for (const q of [-1, 1]) k.box(0.16, 0.84, 0.16, s * 1.5, 0, q * 0.4, { c: '#6a4630', p: 2 });
    k.box(3.1, 0.08, 0.9, 0, 0.22, 0, { c: '#8a5e3c', p: 2 }).box(0.5, 0.3, 0.3, -1.35, 0.66, 0.66, { c: '#8a5e3c', p: 2 }).cyl(0.03, 0.03, 0.5, -1.35, 0.76, 0.86, { c: ferro, rz: 1.57, mid: 1, s: 7 });
    // gli scalpelli in fila, dal più largo al più sottile
    for (let i = 0; i < 6; i++) k.cyl(0.026, 0.03, 0.15, 0.55 + i * 0.16, 0.985, 0.26, { c: '#c08a4a', rx: 1.57, mid: 1, s: 8 }).box(0.048 - i * 0.006, 0.012, 0.19, 0.55 + i * 0.16, 0.975, 0.08, { c: '#c8d0d6', p: 4 });
    // la prova, il mazzuolo, il disegno di Laura
    k.at(-0.15, 0.96, 0.05, 0.25, () => portafedi(k, 1.15));
    k.cyl(0.075, 0.09, 0.2, -0.85, 1.03, 0.2, { c: '#b88050', rx: 1.57, mid: 1, s: 10, p: 2 }).cyl(0.022, 0.026, 0.3, -0.66, 0.99, 0.2, { c: '#7a5434', rz: 1.57, mid: 1, s: 7 });
    k.box(0.5, 0.008, 0.36, -0.95, 0.96, -0.24, { c: '#f8f0dc', ry: 0.2 }).box(0.2, 0.01, 0.012, -0.97, 0.962, -0.2, { c: '#5a4a3a', ry: 0.2 }).box(0.28, 0.01, 0.012, -0.95, 0.962, -0.28, { c: '#5a4a3a', ry: 0.2 });
    for (let i = 0; i < 26; i++) k.tor(0.03 + (i % 3) * 0.008, 0.007, Math.sin(i * 2.4) * 1.5, i % 3 ? 0.03 : 0.97, Math.sin(i * 4.1 + 1) * (i % 3 ? 0.95 : 0.4), { c: i % 2 ? '#d8a868' : '#c08a50', arc: 4.4, ry: i, rx: i * 0.7, s: 9 });
    // gli attrezzi appesi alla parete
    k.at(0, 1.55, -1.17, 0, () => {
      k.box(3, 1.4, 0.08, 0, 0, 0, { c: '#7a5434', p: 2 });
      for (let i = 0; i < 5; i++) k.cyl(0.024, 0.028, 0.62, -1.15 + i * 0.56, 0.3, 0.08, { c: '#a87648', s: 7 });
      k.box(0.3, 0.14, 0.12, -1.15, 0.9, 0.09, { c: ferro, p: 4 }).box(0.36, 0.1, 0.1, -0.59, 0.92, 0.09, { c: '#6a727a', p: 4 }).cyl(0.02, 0.13, 0.26, -0.03, 0.9, 0.09, { c: '#8a949c', s: 4, p: 4 }).box(0.5, 0.2, 0.02, 0.56, 0.86, 0.09, { c: '#b8c0c6', p: 4 }).tor(0.13, 0.03, 1.09, 0.98, 0.09, { c: ferro, arc: 4.6, s: 14 });
    });
    // la lanterna di Laura
    k.cyl(0.11, 0.09, 0.26, 1.35, 1.0, -0.3, { c: '#ffd890', e: 2.2, s: 6 }).cyl(0.02, 0.14, 0.12, 1.35, 1.26, -0.3, { c: ferro, s: 6 }).tor(0.07, 0.01, 1.35, 1.42, -0.3, { c: ferro, s: 14 });
  });
  for (const z of [-1.8, -0.6, 0.6]) w.prop(-X + 1.25, z, 0.95);
  // la rastrelliera: un'asse di noce, due pioli e il posto per un'ascia sola
  k.at(RASTRELLIERA[0], 0, -Zf + 0.06, 0, () => {
    k.box(2.9, 1.9, 0.1, 0, 1.25, 0, { c: '#7a4e30', p: 2 }).box(3.06, 0.1, 0.18, 0, 3.15, 0.03, { c: legno, p: 2 }).box(3.06, 0.1, 0.18, 0, 1.17, 0.03, { c: legno, p: 2 }).box(2.3, 1.3, 0.03, 0, 1.55, 0.05, { c: '#4c6448' });
    for (const s of [-0.42, 0.42]) k.cyl(0.03, 0.035, 0.26, s, 2.02, 0.16, { c: '#d8a868', rx: 1.4, mid: 1, s: 10 });
    k.box(1.7, 0.09, 0.4, 0, 3.32, 0.16, { ...FERRO }).box(1.5, 0.03, 0.3, 0, 3.3, 0.16, { c: '#ffe0a8', e: 0.9 });
    // il segno a matita di quello che ci stava
    if (presa) k.box(1.3, 0.012, 0.012, 0.05, 2.2, 0.07, { c: '#c8d4b8' }).box(0.012, 0.42, 0.012, 0.72, 1.8, 0.07, { c: '#c8d4b8' }).box(0.012, 0.42, 0.012, 0.4, 1.8, 0.07, { c: '#c8d4b8' }).box(0.33, 0.012, 0.012, 0.56, 1.8, 0.07, { c: '#c8d4b8' });
    k.box(3, 0.85, 0.7, 0, 0, 0.4, { c: '#8a5e3c', p: 2 }).box(3.1, 0.07, 0.8, 0, 0.85, 0.4, { c: '#a87648', p: 2 });
    for (let i = 0; i < 3; i++) k.box(0.9, 0.3, 0.04, -0.98 + i * 0.98, 0.42, 0.76, { c: '#7a4e30', p: 2 }).sph(0.035, -0.98 + i * 0.98, 0.57, 0.8, { c: '#e2b04a', s: 8 });
    // pietre per affilare, olio, stracci
    k.box(0.36, 0.07, 0.14, -0.9, 0.92, 0.42, { c: '#8a9098', p: 1 }).box(0.3, 0.06, 0.12, -0.45, 0.92, 0.5, { c: '#c8a878', p: 1, ry: 0.3 }).cyl(0.06, 0.07, 0.2, 0.85, 0.92, 0.4, { c: '#c88a2a', s: 12, e: 0.1 }).cyl(0.02, 0.04, 0.08, 0.85, 1.12, 0.4, { c: '#5a4030', s: 8 }).box(0.4, 0.05, 0.3, 0.35, 0.92, 0.4, { c: '#c8604a', ry: 0.4 });
  });
  for (const x of [-1, 0, 1]) w.prop(x, -Zf + 0.5, 0.75);
  w.lamps.push([0, 3, -Zf + 2.6, '#5a4a34']);
  // l'incudine, nell'angolo di sinistra: il fabbro non va mai del tutto in ferie
  k.at(-7.1, 0, -4.4, 0.9, () => {
    k.cyl(0.36, 0.42, 0.55, 0, 0, 0, { c: '#7a5434', p: 2, s: 16 }).box(0.36, 0.14, 0.3, 0, 0.55, 0, { c: ferro, p: 4 }).box(0.2, 0.16, 0.2, 0, 0.69, 0, { c: ferro, p: 4 }).box(0.7, 0.17, 0.27, 0, 0.85, 0, { c: '#4a4c54', p: 4 }).cyl(0, 0.12, 0.4, 0.52, 0.94, 0, { c: '#4a4c54', rz: -1.57, mid: 1, s: 10, p: 4 });
    k.box(0.2, 0.11, 0.11, -0.1, 1.03, 0, { c: '#6a727a', p: 4, ry: 0.4 }).cyl(0.018, 0.02, 0.5, 0.06, 1.08, 0.18, { c: '#a87648', rx: 1.57, ry: 0.4, mid: 1, s: 8 });
  });
  w.prop(-7.1, -4.4, 0.65);
  // la stufa di ghisa, sul suo pavimento di mattoni: il tubo sale, fa gomito ed esce dal tetto
  k.at(STUFA[0], 0, STUFA[1], 0.25, () => {
    k.box(1.9, 0.08, 1.7, 0, 0, 0.1, { c: '#a8644a', p: 1 }).box(2, 1.7, 0.08, 0, 0, -0.82, { c: '#a8644a', p: 1 });
    const g = { c: '#2c2c32', p: 4 };
    for (const s of [-1, 1]) for (const q of [-1, 1]) k.cyl(0.05, 0.03, 0.24, s * 0.4, 0.08, q * 0.28, { ...g, s: 8 });
    k.box(1.06, 0.95, 0.8, 0, 0.3, 0, g).box(1.2, 0.07, 0.94, 0, 1.25, 0, { c: '#3a3a42', p: 4 }).box(1.16, 0.07, 0.9, 0, 0.27, 0, { c: '#3a3a42', p: 4 });
    // lo sportello col vetro, il fuoco dietro, la maniglia d'ottone
    k.box(0.76, 0.62, 0.05, 0, 0.5, 0.41, { c: '#3a3a42', p: 4 }).box(0.6, 0.46, 0.05, 0, 0.58, 0.425, { c: '#ff8a34', e: 1.7 });
    for (const q of [-0.1, 0.1]) k.box(0.025, 0.46, 0.05, q * 1.5, 0.58, 0.45, { c: ferro });
    k.box(0.6, 0.025, 0.05, 0, 0.8, 0.45, { c: ferro }).cyl(0.018, 0.018, 0.2, 0.44, 0.7, 0.47, { c: '#c9a050', s: 8, p: 4 }).box(0.5, 0.05, 0.03, 0, 0.38, 0.42, { c: '#c9a050', p: 4 });
    // il tubo
    k.cyl(0.13, 0.13, 1.25, 0, 1.3, -0.1, { ...g, s: 16 }).sph(0.15, 0, 2.55, -0.1, { ...g, s: 14 }).cyl(0.13, 0.13, 0.6, 0.27, 2.62, -0.1, { ...g, rz: 1.3, mid: 1, s: 16 }).sph(0.15, 0.55, 2.7, -0.1, { ...g, s: 14 }).cyl(0.13, 0.13, H - 2.7, 0.55, 2.7, -0.1, { ...g, s: 16 }).cyl(0.2, 0.2, 0.05, 0.55, H - 0.06, -0.1, { c: '#3a3a42', s: 18 });
    for (const y of [1.36, 2.3]) k.tor(0.135, 0.018, 0, y, -0.1, { c: '#c9a050', rx: 1.57, s: 18 });
    // il bollitore, e la cesta della legna di fianco
    k.sph(0.15, -0.3, 1.43, 0.12, { c: '#b8643c', ky: 0.8, s: 14, p: 4 }).cyl(0.05, 0.07, 0.04, -0.3, 1.53, 0.12, { c: '#b8643c', s: 12 }).cyl(0.016, 0.03, 0.18, -0.13, 1.46, 0.12, { c: '#b8643c', rz: -0.9, mid: 1, s: 8 }).tor(0.11, 0.012, -0.3, 1.55, 0.12, { c: '#2a1a16', arc: Math.PI, s: 14 });
    k.cyl(0.33, 0.27, 0.36, 1.35, 0, 0.2, { c: '#a87a48', s: 16, p: 2 });
    for (let i = 0; i < 6; i++) k.cyl(0.065, 0.065, 0.6, 1.23 + (i % 3) * 0.12, 0.46 + (i > 2) * 0.1, 0.2 + (i % 2) * 0.08, { c: i % 2 ? '#8a6240' : '#6a4630', rx: 0.25, rz: (i - 2.5) * 0.1, mid: 1, s: 9, p: 2 });
  });
  w.prop(STUFA[0], STUFA[1], 0.95), w.prop(STUFA[0] + 1.35, STUFA[1], 0.45);
  w.lamps.push([STUFA[0] + 0.3, 1, STUFA[1] + 1.3, '#a8582c']);
  // il cavalletto, col quadro degli sposi
  k.at(5, 0, -2.9, -0.55, () => {
    for (const s of [-1, 1]) k.box(0.07, 2.5, 0.07, s * 0.42, 0, 0, { c: '#a87648', p: 2, rz: s * 0.1, rx: -0.1 });
    k.box(0.07, 2.4, 0.07, 0, 0, -0.62, { c: '#a87648', p: 2, rx: 0.2 }).box(1.5, 0.08, 0.2, 0, 0.92, 0.06, { c: '#8a5e3c', p: 2 });
    k.at(0, 1.62, -0.06, 0, () => tela(w, k, 0, 0, 0.06, 1.7, 1.25, SPOSI(!!G.S?.flags?.game_done), null), -0.1);
  });
  w.prop(5, -2.9, 0.9);
  // lo sgabello, la tavolozza, il carrello dei colori
  k.cyl(0.23, 0.23, 0.07, 3.9, 0.6, -1.5, { c: '#8a5e3c', s: 16, p: 2 });
  for (let i = 0; i < 3; i++) k.cyl(0.022, 0.026, 0.62, 3.9 + Math.sin(i * 2.1) * 0.17, 0, -1.5 + Math.cos(i * 2.1) * 0.17, { c: '#6a4630', s: 7 });
  k.cyl(0.24, 0.24, 0.025, 3.9, 0.68, -1.5, { c: '#d8a868', s: 20, fz: 0.75 });
  ['#e0463a', '#ffd050', '#3a86d8', '#f6f2e8', '#5a9a50', '#8a4a9a'].forEach((c, i) => k.sph(0.035, 3.9 + Math.sin(i * 0.9 - 1.6) * 0.16, 0.71, -1.5 + Math.cos(i * 0.9 - 1.6) * 0.11, { c, ky: 0.5, s: 8 }));
  w.prop(3.9, -1.5, 0.35);
  k.at(6.9, 0, -1.3, -1.57, () => {
    for (const y of [0.12, 0.46, 0.82]) k.box(1.3, 0.05, 0.6, 0, y, 0, { c: '#9a6a40', p: 2 });
    for (const s of [-1, 1]) for (const q of [-1, 1]) k.box(0.05, 0.86, 0.05, s * 0.62, 0, q * 0.27, { c: '#6a4630' });
    for (let i = 0; i < 3; i++) {
      k.cyl(0.07, 0.055, 0.16, -0.45 + i * 0.24, 0.87, -0.12, { c: ['#c8604a', '#e8e0cc', '#5a8aa0'][i], s: 12 });
      for (let j = 0; j < 5; j++) k.cyl(0.007, 0.009, 0.24, -0.45 + i * 0.24 + Math.sin(j * 1.3) * 0.03, 0.95, -0.12 + Math.cos(j * 1.3) * 0.03, { c: '#c89058', rz: Math.sin(j * 1.3) * -0.22, s: 6 }).sph(0.016, -0.45 + i * 0.24 + Math.sin(j * 1.3) * 0.085, 1.2, -0.12 + Math.cos(j * 1.3) * 0.03, { c: ['#3a2a20', '#d8a040', '#7a2a2a'][j % 3], ky: 1.8, s: 7 });
    }
    for (let i = 0; i < 9; i++) k.cyl(0.026, 0.02, 0.15, -0.48 + i * 0.12, 0.895, 0.16, { c: ['#e0463a', '#ffd050', '#3a86d8', '#5a9a50', '#8a4a9a', '#f08a3a', '#f6f2e8', '#2a2a32', '#c3d6a0'][i], rx: 1.57, ry: (i % 3) * 0.12, mid: 1, s: 10 });
    for (let i = 0; i < 5; i++) k.cyl(0.1, 0.1, 0.2, -0.48 + i * 0.24, 0.51, 0, { c: '#b8c0c6', s: 14, p: 4 }).cyl(0.088, 0.088, 0.015, -0.48 + i * 0.24, 0.7, 0, { c: ['#c3d6a0', '#f2f4f4', '#d8483a', '#3a9a5a', '#e2b04a'][i], s: 14 });
  });
  w.prop(6.9, -1.7, 0.6), w.prop(6.9, -0.9, 0.6);
  // i quadri finiti: alla parete di destra e appoggiati per terra
  k.at(X - 0.06, 0, 2.2, -1.5708, () => {
    tela(w, k, -1.05, 2.45, 0, 1.9, 1.3, PAESE);
    tela(w, k, 1, 2.6, 0, 1.2, 1, GATTI);
  });
  k.at(X - 0.55, 0, 1.4, -1.45, () => {
    k.at(0, 0.62, -0.12, 0, () => tela(w, k, 0, 0, 0, 1.3, 1, LANTERNA), -0.2);
    k.at(0.5, 0.52, 0.1, 0.12, () => tela(w, k, 0, 0, 0, 1.15, 0.85, BICI), -0.24);
  });
  w.prop(X - 0.6, 1.2, 0.7), w.prop(X - 0.6, 2, 0.7);
  // le sculture: il tavolo del gufo, il gatto grande sul tronco, un tronco ancora da cominciare
  k.at(-6.6, 0, 3.4, 1.1, () => {
    k.cyl(0.42, 0.48, 0.7, 0, 0, 0, { c: '#7a5434', p: 2, s: 16 }).cyl(0.4, 0.4, 0.02, 0, 0.7, 0, { c: '#d8a868', s: 16 });
    micio(k, 0, 0.72, 0, 1.25, '#a87040');
  });
  w.prop(-6.6, 3.4, 0.6);
  k.at(-4.6, 0, 4.4, 2.6, () => {
    k.cyl(0.3, 0.36, 1.25, 0, 0, 0, { c: '#8a6240', p: 2, s: 14 });
    gufo(k, 0, 1.15, 0.02, 1.5, '#b88050', '#e8c890');
  });
  w.prop(-4.6, 4.4, 0.5);
  // assi e tronchi in piedi nell'angolo, trucioli ovunque
  for (let i = 0; i < 6; i++) k.box(0.24, 2.4 + (i % 3) * 0.3, 0.05, 4.4 + i * 0.3, 0, Zf - 0.28 - (i % 2) * 0.07, { c: ['#a87648', '#8a5e3c', '#c89468'][i % 3], p: 2, rx: -0.09 });
  w.prop(4.8, Zf - 0.4, 0.45), w.prop(5.7, Zf - 0.4, 0.45);
  for (let i = 0; i < 34; i++) k.tor(0.035 + (i % 3) * 0.01, 0.007, -5 + Math.sin(i * 2.4) * 1.6, 0.03, -0.4 + Math.sin(i * 4.1 + 1) * 1.8, { c: i % 2 ? '#d8a868' : '#c08a50', arc: 4.4, ry: i, rx: i * 0.7, s: 9 });
  for (let i = 0; i < 22; i++) k.cyl(0.04 + (i % 4) * 0.02, 0.04 + (i % 4) * 0.02, 0.006, 4.6 + Math.sin(i * 2.4) * 1.3, 0.012, -1.9 + Math.sin(i * 4.3 + 1) * 1.1, { c: ['#e0463a', '#ffd050', '#3a86d8', '#c3d6a0', '#f2f4f4'][i % 5], s: 10 });
  finestra(k, -X + 0.06, -3.4 + 6.2, 1.57, ['#a9cc86', '#f0ecd8'], legno);
  finestra(k, 3, Zf - 0.06, Math.PI, ['#a9cc86', '#f0ecd8'], legno);
  finestra(k, -2.9, Zf - 0.06, Math.PI, ['#a9cc86', '#f0ecd8'], legno);
  lampada(w, k, -5.2, -0.6, H, '#5f8a5c');
  lampada(w, k, 4.6, -0.8, H, '#5f8a5c');
  k.box(1.9, 2.8, 0.1, 0, 0, Zf - 0.05, { c: '#f4ecd8' });
  for (const s of [-1, 1]) k.box(0.76, 2.6, 0.16, s * 0.4, 0, Zf - 0.07, { c: '#5f8a5c', p: 2 }).box(0.5, 0.9, 0.2, s * 0.4, 1.4, Zf - 0.07, { c: '#ffa878', e: 0.8 });
};

/* ---------- Che cosa si può fare ---------- */
const vuoto = () => new THREE.Object3D(),
  T = (x, z, o) => G.thing(null, x, z, { m: vuoto(), glow: '#ffd08a', gs: 0.1, gy: 1.2, r: 2.2, ...o }),
  con = h => G.S.party.includes(h),
  F = () => G.S.flags;
export function fuoriDaPasq() {
  T(FARMACIA[0] + Math.sin(FARMACIA[2]) * 4.7, FARMACIA[1] + Math.cos(FARMACIA[2]) * 4.7, { r: 1.9, label: 'Guarda la vetrina della farmacia', gs: 0.5, fn: () => UI.toast(F().eterna_vinta ? 'Un cartello sulla porta: «Chiuso per matrimonio»' : 'Un cartello sulla porta: «Di turno venerdì». È di turno da un pezzo') });
  // il doccino: si apre, l'acqua scende per un po'
  T(...PASQ.da(6.7, 4.6), {
    r: 1.7, label: 'Apri il doccino', gs: 0.3, gy: 1.5,
    fn: async () => {
      if (G.doccia) return;
      const mondo = G.world,
        [x, z] = PASQ.da(7.36, 4.1),
        y = mondo.height(x, z) + 2.15,
        fine = G.time + 5;
      G.doccia = 1;
      snd.sfx('remo');
      UI.toast('Acqua gelida. Però funziona');
      while (G.world === mondo && G.time < fine) {
        G.fx.emit(x, y, z, '#bfe4ff', { n: 5, sp: 0.35, up: -2.2, g: 7, life: 0.55, size: 0.05, spread: 0.1 });
        await new Promise(r => setTimeout(r, 40));
      }
      G.doccia = 0;
    },
  });
  const S = G.world.S,
    entra = (p, label, zona) => T(...p, { r: 2.1, label, gs: 1.6, gy: 1.8, fn: () => (G.fight > 0 ? UI.toast('Non mentre combattete') : G.enter(zona)) });
  entra(S.casa_pasq, 'Entra da Pasq e Laura', 'casa_pasq');
  entra(S.lab_pasq, 'Entra nel laboratorio di Pasq', 'lab_pasq');
  T(...PASQ.da(-3.2, 5.4), { r: 1.2, label: 'Suona dai vicini', gs: 0.5, fn: () => UI.toast('Non risponde nessuno: saranno fuori') });
  T(...PASQ.da(POLO[0] + 1.9, POLO[1] + 0.4), {
    r: 1.9, label: 'Guarda la Polo di Pasq', gs: 0.3, gy: 1.3,
    fn: () =>
      UI.talk(null, async d => {
        await d.say('', 'Una Polo bianca, pulita fuori. Dentro: segatura, due pennelli sul cruscotto e un’asse di noce che va dal lunotto al cambio.');
        if (con('pasq')) await d.say('Pasq', 'Ci sta tutto. Basta non portare persone.');
        if (con('riki')) await d.say('Riki', 'La mia ha l’aria condizionata.');
      }),
  });
}
export function daPasq() {
  T(-6.8, -1.4, {
    label: 'Guarda i quadri',
    fn: () =>
      UI.talk(null, async d => {
        await d.say('', 'Due biciclette, due gatti davanti alla luna e una mano che regge una lanterna. In basso a destra, piccola, una P.');
        if (con('pasq')) await d.say('Pasq', 'Quella con la lanterna è Laura. Non sta mai ferma: ho dipinto la mano.');
        if (con('fabri')) await d.say('Fabri', 'Quelli sono Gin e Whiskey. Di spalle, come quando gli parlo.');
      }),
  });
}
export function nelLaboratorio(ST) {
  T(-5.4, -0.6, { r: 2.1, label: 'Guarda il banco da intaglio', fn: banco });
  T(4.2, -2.2, {
    label: 'Guarda il cavalletto',
    fn: () =>
      UI.talk(null, async d => {
        if (F().game_done) {
          await d.say('', 'Due sposi sotto un orologio che segna mezzogiorno. Adesso hanno la faccia, e ridono tutti e due.');
          if (con('pasq')) await d.say('Pasq', 'È finito. Ve lo porto a casa io, sulla Polo.');
          return;
        }
        await d.say('', 'Un quadro a metà: due sposi sotto un orologio fermo alle sei. Le facce non ci sono ancora.');
        if (con('pasq')) await d.say('Pasq', 'Quelle le faccio dopo. Prima voglio vederle.');
      }),
  });
  // la stufa accesa: ci si riposa, come ai camini
  T(STUFA[0] + 0.2, STUFA[1] + 1.3, {
    r: 1.7, label: 'Scaldatevi alla stufa', glow: '#ffb060',
    fn: () => {
      ST.ristora();
      UI.toast('La squadra è riposata', '#ffcf8a');
      G.save(true);
    },
  });
  T(-6, 3.3, {
    r: 1.8, label: 'Guarda le sculture',
    fn: () =>
      UI.talk(null, async d => {
        await d.say('', 'Un gatto seduto e un gufo, ricavati da due tronchi. Se passate la mano sul legno non trovate uno spigolo.');
        if (con('pasq')) await d.say('Pasq', 'Il gatto era già dentro. Io ho tolto il resto.');
      }),
  });
  // l'ascia sulla rastrelliera, finche' non la si prende
  let m = null;
  if (!F().ascia_pasq) {
    m = G.world.obj(-0.12, RASTRELLIERA[1] + 0.02, k => ARMI.intarsio(k, '#b9c4cc', '#8fd08a'), 0, { y: 2.1 });
    m.rotation.z = -Math.PI / 2;
    m.scale.setScalar(1.25);
  }
  const t = T(0, -4.1, { r: 1.9, label: m ? 'Guarda l’ascia di Pasq' : 'Alla rastrelliera di Pasq', gs: m ? 0.35 : 0.1, gy: 1.2, fn: () => ascia(t, m) });
}
// il banco di Pasq: prima il legno, poi quello che ne è rimasto
function banco() {
  return UI.talk(null, async d => {
    if (!F().r_portafedi) return d.say('', 'Un banco pieno di trucioli, gli scalpelli in fila dal più largo al più sottile. Al centro, un pezzo di noce ancora intero. Sul bordo, a matita: «per un’occasione».');
    await d.say('', 'Tra i trucioli è rimasta la prova: due nicchie, una clessidra e due gatti, uno senza orecchie. Accanto, il disegno di Laura, con le misure a matita.');
    if (con('fabri')) await d.say('Fabri', 'Quello senza orecchie è Gin quando fa finta di non sentire.');
    if (con('pasq')) await d.say('Pasq', 'La prima serve a sbagliare. La seconda ce l’avete voi.');
  });
}

/* ---------- L'ascia ---------- */
const forgia = l => ({ id: ASCIA, slot: 'arma', rar: 3, lvl: l, name: 'Ascia Intagliata di Pasq', dmg: Math.round((11 + l * 3.3) * 1.55), crit: 6, abil: 6, val: 260 + l * 55 });
function ascia(t, m) {
  const s = G.S,
    f = F();
  return UI.talk(null, async d => {
    if (!f.ascia_pasq) {
      await d.say('', 'Un’ascia con il manico di noce, intagliato a tralcio dall’inizio alla fine. Sulla lama, due gatti d’ottone. Un lato taglia, l’altro è un martello da fabbro.');
      if (!con('pasq')) return d.say('', 'Sotto, un cartellino: «Chiedere a Pasq». Meglio tornare con lui.');
      await d.say('Pasq', 'Questa l’ho fatta per vedere se ferro e legno vanno d’accordo. Vanno d’accordo.');
      if (con('elly')) await d.say('Elly', 'È troppo bella per usarla.');
      await d.say('Pasq', 'È un’ascia. Se resta al muro si annoia.');
      if (await d.ask(['Prendiamola.', 'Lasciamola lì, per ora.'])) return;
      f.ascia_pasq = 1;
      if (m) m.visible = false;
      t.label = 'Alla rastrelliera di Pasq';
      if (t.gl) t.gl.visible = false;
      snd.sfx('quest');
      G.gainItem(forgia(s.lvl));
      UI.toast('Indossatela dallo zaino: vale per tutta la squadra, e Pasq la impugna', '#c3d6a0');
      return void G.save(true);
    }
    const mia = s.eq.arma?.id === ASCIA ? s.eq.arma : s.inv.find(i => i.id === ASCIA);
    await d.say('', 'Sull’asse è rimasto il segno a matita dell’ascia. Sotto ci sono le pietre per affilare.');
    if (!con('pasq')) return;
    // venduta o smontata: Pasq ha tenuto il disegno
    if (!mia) {
      await d.say('Pasq', 'Non l’avete più? Il disegno ce l’ho ancora.');
      const c = 60 + s.lvl * 40;
      if (await d.ask([`Rifalla. (${money(c)})`, 'Lascia stare.'])) return;
      if (s.oro < c) return d.say('Pasq', 'Il noce buono costa. Tornate con l’oro.');
      s.oro -= c;
      snd.sfx('quest');
      G.gainItem(forgia(s.lvl));
      UI.dirty = 1;
      return void G.save(true);
    }
    if (mia.lvl >= s.lvl) return d.say('Pasq', 'Il filo è buono. Tornate quando l’avrete consumato.');
    const c = 20 + (s.lvl - mia.lvl) * 30;
    await d.say('Pasq', 'Si è consumata. Buon segno: datemela.');
    if (await d.ask([`Rifai il filo. (${money(c)})`, 'Un’altra volta.'])) return;
    if (s.oro < c) return d.say('Pasq', 'Le pietre buone finiscono in fretta. Tornate con l’oro.');
    s.oro -= c;
    Object.assign(mia, forgia(s.lvl));
    snd.sfx('quest');
    G.trovato({ i: mia });
    UI.dirty = 1;
    G.save(true);
  });
}
