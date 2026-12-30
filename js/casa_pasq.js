// La casa di Pasq e Laura, di dentro: la taverna al piano terra, l'open space di sopra, le camere, i bagni e i due balconi.
import { LAND, PASQ, fiamma } from './luoghi.js';
import { BICI, GATTI, LANTERNA, PAESE, con, gufo, micio, tela } from './pasq.js';
import { finestra, lampada, sedia, tazza } from './ritrovi.js';
import { THREE } from './core.js';
import { G } from './game.js';
import { UI } from './ui.js';
import * as snd from './audio.js';

export const H = 3.5,
  S = 0.24; // spessore dei muri
const LEGNO = '#5a3826',
  CHIARO = '#b88a58',
  CREMA = '#f0dcb8',
  SALVIA = '#6f8f70',
  FERRO = '#34343c',
  OTTONE = '#d8b060',
  ACQUA = '#d4e8ea';

/* ---------- Muri e mobili ---------- */
export const stanza = (k, cx, cz, X, Z, pav, doghe) => {
  k.box(X * 2 + S, 0.1, Z * 2 + S, cx, -0.09, cz, { c: pav, p: doghe ? 2 : 0, ao: 0 });
  if (doghe) for (let i = 1; i < X * 4; i++) k.box(0.022, 0.02, Z * 2, cx - X + i * 0.5, 0, cz, { c: doghe, ao: 0 });
  k.box(X * 2 + S * 2, 0.3, Z * 2 + S * 2, cx, H, cz, { c: '#f2e6cc' });
};
export const piastrelle = (k, cx, cz, X, Z, c) => {
  for (let i = 0; i < X / 0.3; i++) for (let j = 0; j < Z / 0.3; j++) if ((i + j) % 2) {
    // l'ultima fila si taglia a filo del muro
    const a = Math.min(0.59, X * 2 - i * 0.6),
      b = Math.min(0.59, Z * 2 - j * 0.6);
    if (a > 0.02 && b > 0.02) k.box(a, 0.012, b, cx - X + i * 0.6 + a / 2, 0.006, cz - Z + j * 0.6 + b / 2, { c, ao: 0 });
  }
};
// un muro da a a b lungo x (o lungo z), coi varchi [centro, larghezza]
export function muro(k, lungoX, a, b, q, c, varchi = []) {
  const pezzo = (u, v, y, h) => (lungoX ? k.box(v - u, h, S, (u + v) / 2, y, q, { c, ao: 0.12 }) : k.box(S, h, v - u, q, y, (u + v) / 2, { c, ao: 0.12 }));
  let u = a;
  for (const [m, L] of varchi) {
    pezzo(u, m - L / 2, 0, H);
    pezzo(m - L / 2, m + L / 2, 2.45, H - 2.45);
    u = m + L / 2;
    k.at(lungoX ? m : q, 0, lungoX ? q : m, lungoX ? 0 : 1.5708, () => {
      for (const s of [-1, 1]) k.box(0.1, 2.5, S + 0.1, (s * (L + 0.02)) / 2, 0, 0, { c: LEGNO, p: 2 });
      k.box(L + 0.2, 0.1, S + 0.1, 0, 2.45, 0, { c: LEGNO, p: 2 });
    });
  }
  pezzo(u, b, 0, H);
}
// l'anta aperta, coi cardini in (x, z)
export const anta = (k, x, z, ry) =>
  k.at(x, 0, z, ry, () => {
    k.box(1.1, 2.38, 0.06, 0.55, 0.02, 0, { c: CHIARO, p: 2 });
    for (const y of [0.3, 1.35]) k.box(0.78, 0.85, 0.08, 0.55, y, 0, { c: '#a87848', p: 2 });
    for (const s of [-1, 1]) k.sph(0.045, 1, 1.05, s * 0.08, { c: OTTONE, s: 8, p: 4 });
  });
// la porta finestra che da' sul balcone
export const portafinestra = (k, x, z, ry) =>
  k.at(x, 0, z, ry, () => {
    k.box(1.9, 2.6, 0.1, 0, 0, 0, { c: '#fbf4e2' });
    for (const s of [-1, 1]) {
      k.box(0.72, 2.3, 0.13, s * 0.42, 0.12, 0, { c: '#ffb888', e: 0.75 }).box(0.06, 2.4, 0.18, s * 0.06, 0.06, 0, { c: '#fbf4e2' }).box(0.78, 0.06, 0.17, s * 0.42, 1, 0, { c: '#fbf4e2' }).box(0.78, 0.5, 0.16, s * 0.42, 0.06, 0, { c: '#f4ead2' });
      for (let i = 0; i < 3; i++) k.cyl(0.09, 0.12, 2.6, s * (0.98 + i * 0.14), 0.05, 0.15, { c: i % 2 ? CREMA : '#8fae86', s: 7 });
    }
    k.cyl(0.03, 0.03, 3, 0, 2.72, 0.16, { c: LEGNO, rz: 1.57, mid: 1, s: 7 }).box(0.05, 0.16, 0.06, 0.1, 1.08, 0.11, { c: OTTONE, p: 4 });
  });
const cuscino = (k, x, y, z, c, rz = 0) => k.box(0.46, 0.42, 0.15, x, y, z, { c, rx: -0.3, rz });
export function divano(k, x, z, ry, L, c, c2, cc) {
  k.at(x, 0, z, ry, () => {
    k.box(L, 0.4, 1, 0, 0.1, 0, { c }).box(L, 0.86, 0.28, 0, 0.1, -0.42, { c, rx: -0.08 });
    for (const s of [-1, 1]) k.box(0.26, 0.66, 1, s * (L / 2), 0.1, 0, { c });
    const n = Math.round(L / 1.2),
      l = (L - 0.3) / n;
    for (let i = 0; i < n; i++) k.box(l - 0.03, 0.17, 0.78, -L / 2 + 0.15 + (i + 0.5) * l, 0.48, 0.08, { c: c2 });
    cuscino(k, -L / 2 + 0.5, 0.64, -0.16, cc[0], -0.1);
    cuscino(k, L / 2 - 0.5, 0.64, -0.16, cc[1], 0.12);
    for (const s of [-1, 1]) for (const q of [-1, 1]) k.box(0.08, 0.1, 0.08, s * (L / 2 - 0.05), 0, q * 0.4, { c: LEGNO });
  });
}
export function letto(k, x, z, ry, coperta, testa) {
  k.at(x, 0, z, ry, () => {
    k.box(1.9, 0.3, 2.15, 0, 0.12, 0, { c: LEGNO, p: 2 }).box(1.8, 0.2, 2.05, 0, 0.42, 0, { c: '#f8f0e0' });
    k.box(2, 1.15, 0.1, 0, 0.1, -1.1, { c: testa, p: 2 }).box(2.1, 0.08, 0.16, 0, 1.25, -1.1, { c: LEGNO, p: 2 });
    k.box(1.88, 0.1, 1.35, 0, 0.57, 0.38, { c: coperta }).box(1.9, 0.42, 0.05, 0, 0.24, 1.07, { c: coperta }).box(1.88, 0.06, 0.26, 0, 0.64, -0.26, { c: '#fff8ea' });
    for (const s of [-1, 1]) k.box(0.05, 0.36, 1.3, s * 0.95, 0.28, 0.4, { c: coperta }).box(0.72, 0.17, 0.42, s * 0.44, 0.62, -0.75, { c: '#fff8ea', rx: 0.22 });
    // i comodini, con la lampada accesa
    for (const s of [-1, 1]) k.box(0.45, 0.5, 0.4, s * 1.32, 0, -0.9, { c: CHIARO, p: 2 }).sph(0.025, s * 1.32, 0.3, -0.68, { c: OTTONE, s: 8 }).cyl(0.04, 0.06, 0.2, s * 1.32, 0.5, -0.9, { c: '#c8604a', s: 10 }).cyl(0.09, 0.15, 0.18, s * 1.32, 0.7, -0.9, { c: '#ffe2b0', e: 1.1, s: 14 });
  });
}
export const armadio = (k, x, z, ry, L, c) =>
  k.at(x, 0, z, ry, () => {
    const n = Math.round(L / 0.7),
      l = L / n;
    k.box(L, 2.3, 0.6, 0, 0.06, 0, { c, p: 2 }).box(L + 0.12, 0.1, 0.7, 0, 2.36, 0, { c: LEGNO, p: 2 });
    for (let i = 0; i < n; i++) k.box(l - 0.06, 2.1, 0.03, -L / 2 + (i + 0.5) * l, 0.15, 0.31, { c: i % 2 ? '#c49a68' : '#b88a58', p: 2 }).box(0.03, 0.26, 0.04, -L / 2 + (i + (i % 2 ? 0.14 : 0.86)) * l, 1.1, 0.34, { c: OTTONE, p: 4 });
  });
export function lavabo(k, x, z, ry, c) {
  k.at(x, 0, z, ry, () => {
    k.box(1.2, 0.8, 0.5, 0, 0, 0.27, { c, p: 2 }).box(1.3, 0.06, 0.56, 0, 0.8, 0.28, { c: '#efe8da' }).cyl(0.25, 0.17, 0.13, 0, 0.86, 0.3, { c: '#fbfbf8', s: 20, kz: 0.8 }).cyl(0.21, 0.21, 0.01, 0, 0.985, 0.3, { c: ACQUA, s: 20 });
    k.cyl(0.018, 0.022, 0.24, 0, 0.86, 0.07, { c: '#c4ccd0', s: 8, p: 4 }).box(0.03, 0.03, 0.18, 0, 1.09, 0.15, { c: '#c4ccd0', p: 4 });
    for (const s of [-1, 1]) k.box(0.52, 0.6, 0.03, s * 0.29, 0.1, 0.53, { c: CHIARO, p: 2 }).sph(0.025, s * 0.08, 0.5, 0.56, { c: OTTONE, s: 8 });
    k.cyl(0.55, 0.55, 0.04, 0, 1.85, 0.03, { c: CHIARO, rx: 1.57, mid: 1, s: 30, p: 2 }).cyl(0.48, 0.48, 0.03, 0, 1.85, 0.05, { c: '#b8d0d8', rx: 1.57, mid: 1, s: 30, e: 0.15, p: 4 });
    // due spazzolini, il sapone
    k.cyl(0.04, 0.035, 0.1, 0.46, 0.86, 0.2, { c: '#8fae86', s: 10 }).box(0.012, 0.18, 0.012, 0.45, 0.9, 0.2, { c: '#d8483a', rz: 0.15 }).box(0.012, 0.18, 0.012, 0.475, 0.9, 0.21, { c: '#3a86d8', rz: -0.15 }).box(0.11, 0.035, 0.07, -0.45, 0.86, 0.3, { c: '#f0c8b0' });
  });
}
export const wc = (k, x, z, ry) =>
  k.at(x, 0, z, ry, () => {
    k.box(0.42, 0.42, 0.18, 0, 0.42, 0.1, { c: '#f8f8f4' }).box(0.46, 0.04, 0.22, 0, 0.84, 0.1, { c: '#ffffff' }).cyl(0.21, 0.13, 0.4, 0, 0, 0.42, { c: '#f8f8f4', s: 18, fz: 1.2 }).cyl(0.22, 0.22, 0.04, 0, 0.4, 0.42, { c: CHIARO, s: 20 }).cyl(0.03, 0.03, 0.01, 0, 0.88, 0.1, { c: '#c4ccd0', s: 10 });
    k.cyl(0.055, 0.055, 0.11, 0.42, 0.72, 0.08, { c: '#fffdf4', rz: 1.57, mid: 1, s: 12 });
  });
export const asciugamani = (k, x, z, ry, A, B) =>
  k.at(x, 0, z, ry, () => {
    k.cyl(0.015, 0.015, 1.1, 0, 1.5, 0.1, { c: '#c4ccd0', rz: 1.57, mid: 1, s: 8, p: 4 }).box(0.42, 0.7, 0.05, -0.26, 0.82, 0.1, { c: A }).box(0.42, 0.55, 0.05, 0.26, 0.97, 0.1, { c: B });
  });
// ogni stanza e' un pezzo a parte. vista: da quali stanze si vede (le altre restano al buio)
export const pezzo = (w, vista, f) => {
  const m = w.obj(0, 0, f);
  w.anims.push((dt, t, p) => (m.visible = vista.includes(w.stanze.indexOf(w.stanzaDi(p)))));
};
// il retro dei muri, visto da fuori, si perde nel buio
export const buio = (k, x, z, W, D) => k.box(W, H + 0.3, D, x, 0, z, { c: '#000000', ao: 0 });
// pareti e scaffali: una fila di punti che non si attraversano
export const fila = (w, x0, z0, x1, z1, r) => {
  const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, z1 - z0) / (r * 1.1)));
  for (let i = 0; i <= n; i++) w.prop(x0 + ((x1 - x0) * i) / n, z0 + ((z1 - z0) * i) / n, r);
};
export const tappeto = (k, x, z, W, D, a, b) => k.box(W, 0.02, D, x, 0.012, z, { c: a, ao: 0 }).box(W - 0.3, 0.024, D - 0.3, x, 0.013, z, { c: b, ao: 0 }).box(W - 0.6, 0.028, D - 0.6, x, 0.014, z, { c: a, ao: 0 });
export const plafone = (w, k, x, z, luce) => {
  k.cyl(0.26, 0.2, 0.12, x, H - 0.12, z, { c: '#fff0d0', e: 1.3, s: 20 });
  w.lamps.push([x, H - 0.9, z, luce]);
};

/* ---------- Piano terra: si entra in taverna, dalla parte del cortile (z positiva) ---------- */
const TX = 5.4,
  TZ = 4.4,
  PORTA = 3.2; // entrando, dritto: la porta del bagno
LAND.casa_pasq = (w, k) => {
  if (w.ter) w.ter.visible = false;
  w.stanze = [
    [TX + 0.12, TZ + 0.12, H, 0, 0, 0.6],
    [2.02, 1.87, H, PORTA, -6.4, 0.5],
    [2.57, 3.12, H, 8.1, -0.4, 0.5],
  ];
  w.stanza = w.stanze[0];
  pezzo(w, [0], k => {
    const m = '#e8cda4';
    stanza(k, 0, 0, TX, TZ, '#a87c50', '#80583a');
    muro(k, 1, -TX - S, TX + S, -TZ - S / 2, m, [[PORTA, 1.2]]);
    muro(k, 0, -TZ, TZ, -TX - S / 2, m);
    muro(k, 0, -TZ, TZ, TX + S / 2, m, [[-1, 1.2]]);
    muro(k, 1, -TX - S, TX + S, TZ + S / 2, m);
    for (let i = -2; i <= 2; i++) k.box(0.22, 0.24, TZ * 2, i * 2.2, H - 0.24, 0, { c: LEGNO, p: 2 });
    // perlinato basso, come nelle taverne
    k.box(TX + PORTA - 0.7, 1.05, 0.05, (PORTA - 0.7 - TX) / 2, 0, -TZ + 0.03, { c: CHIARO, p: 2 }).box(TX - PORTA - 0.7, 1.05, 0.05, (TX + PORTA + 0.7) / 2, 0, -TZ + 0.03, { c: CHIARO, p: 2 }).box(0.05, 1.05, TZ * 2, -TX + 0.03, 0, 0, { c: CHIARO, p: 2 }).box(0.05, 1.05, TZ + 0.3, TX - 0.03, 0, (TZ - 0.3) / 2, { c: CHIARO, p: 2 });

    /* La scala, dritto davanti a chi entra: sette gradini, il pianerottolo, e poi su lungo il muro */
    const gr = (x, y, z, W, D) => k.box(W, 0.07, D + 0.04, x, y - 0.07, z, { c: '#a06c40', p: 2 }).box(W > 1 ? W - 0.06 : W, y - 0.07, W > 1 ? D : D - 0.06, x, 0, z, { c: '#e0c49a' });
    for (let i = 0; i < 7; i++) gr(0.7, 0.2 * (i + 1), -1.35 - i * 0.28, 1.3, 0.28);
    gr(0.7, 1.6, -3.83, 1.3, 1.1);
    for (let i = 0; i < 9; i++) gr(-0.1 - i * 0.28, 1.8 + i * 0.2, -3.83, 0.28, 1.1);
    k.box(2.9, 0.04, 1.2, -1.45, H - 0.02, -3.83, { c: '#2a1c14' }).box(2.7, 0.02, 1.1, -1.45, H - 0.03, -3.83, { c: '#ffd8a0', e: 0.35 });
    const ringhiera = (x0, y0, z0, x1, y1, z1, n) => {
      for (let i = 0; i <= n; i++) k.cyl(0.02, 0.02, 0.85, x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n, z0 + ((z1 - z0) * i) / n, { c: FERRO, s: 7, p: 4 });
      const L = Math.hypot(x1 - x0, y1 - y0, z1 - z0),
        dx = x1 - x0;
      k.box(Math.abs(dx) > 0.1 ? L : 0.07, 0.06, Math.abs(dx) > 0.1 ? 0.07 : L, (x0 + x1) / 2, (y0 + y1) / 2 + 0.85, (z0 + z1) / 2, { c: LEGNO, p: 2, ...(Math.abs(dx) > 0.1 ? { rz: Math.atan2(y1 - y0, dx) + (dx < 0 ? Math.PI : 0) } : { rx: Math.atan2(y1 - y0, -(z1 - z0)) }) });
    };
    for (const x of [0.09, 1.31]) ringhiera(x, 0.2, -1.35, x, 1.5, -3.2, 7);
    ringhiera(-0.02, 1.65, -3.25, -2.2, 3.2, -3.25, 9);
    k.cyl(0.055, 0.065, 1.25, 0.09, 0, -1.2, { c: LEGNO, s: 10, p: 2 }).sph(0.085, 0.09, 1.3, -1.2, { c: OTTONE, s: 12, p: 4 }).cyl(0.055, 0.065, 1.25, 1.31, 0, -1.2, { c: LEGNO, s: 10, p: 2 }).sph(0.085, 1.31, 1.3, -1.2, { c: OTTONE, s: 12, p: 4 });
    fila(w, 0.7, -1.9, 0.7, -4, 0.62);
    fila(w, 0, -3.9, -2.4, -3.9, 0.6);
    // nel sottoscala, le bottiglie
    k.at(-3.6, 0, -4.1, 0, () => {
      k.box(1.7, 1.5, 0.5, 0, 0, 0, { c: '#4a2e1e', p: 2 });
      for (let j = 0; j < 4; j++) for (let i = 0; i < 5; i++) k.cyl(0.11, 0.11, 0.02, -0.64 + i * 0.32, 0.2 + j * 0.35, 0.255, { c: '#2a1810', rx: 1.57, mid: 1, s: 14 }).cyl(0.055, 0.055, 0.07, -0.64 + i * 0.32, 0.18 + j * 0.35, 0.27, { c: ['#4a1420', '#c9a050', '#2f5a3a', '#6a1a28'][(i * 3 + j) % 4], rx: 1.57, mid: 1, s: 12 });
      k.box(1.8, 0.06, 0.56, 0, 1.5, 0, { c: CHIARO, p: 2 });
      gufo(k, 0.45, 1.56, 0, 0.8);
      micio(k, -0.4, 1.56, 0, 0.7);
    });
    fila(w, -4.2, -4.1, -3, -4.1, 0.55);

    /* Di fronte alla scala, il divano */
    tappeto(k, -0.9, 1.7, 3.6, 2.4, '#8a3a30', CREMA);
    divano(k, -0.9, 3.45, Math.PI, 3, '#8a5a3c', '#c89468', ['#8fae86', '#c8604a']);
    fila(w, -2.2, 3.5, 0.4, 3.5, 0.7);
    k.cyl(0.36, 0.4, 0.42, -3.1, 0, 3.3, { c: '#8a6240', p: 2, s: 16 }).cyl(0.35, 0.35, 0.02, -3.1, 0.42, 3.3, { c: '#d8a868', s: 16 });
    tazza(k, -3.2, 0.44, 3.35), tazza(k, -2.95, 0.44, 3.2);
    w.prop(-3.1, 3.3, 0.5);

    /* A sinistra il camino, con gli alari battuti da Pasq */
    k.at(-TX, 0, 0.1, 1.5708, () => {
      k.box(3, 0.18, 1.4, 0, 0, 0.6, { c: '#9a9088', p: 1 });
      for (const s of [-1, 1]) k.box(0.66, 1.6, 0.85, s * 1.1, 0.18, 0.4, { c: '#a49484', p: 1 }).box(0.05, 0.42, 0.05, s * 0.56, 0.18, 0.84, { c: FERRO }).tor(0.08, 0.02, s * 0.56, 0.68, 0.84, { c: FERRO, s: 16 });
      k.box(1.6, 1.45, 0.16, 0, 0.18, 0.08, { c: '#2a2020', p: 1 }).box(3.1, 0.2, 1.1, 0, 1.75, 0.48, { c: LEGNO, p: 2 }).box(2.1, H - 1.95, 0.75, 0, 1.95, 0.32, { c: m });
      for (let i = 0; i < 4; i++) k.cyl(0.08, 0.1, 0.85, (i % 2) * 0.1 - 0.05, 0.27 + (i > 1 ? 0.14 : 0), 0.38 + (i % 2) * 0.18, { c: '#4a2c1a', rz: 1.57, ry: (i - 1.5) * 0.35, mid: 1, s: 8, p: 2 });
      for (let i = 0; i < 3; i++) micio(k, -1.25 + i * 0.36, 1.95, 0.72, 0.5, ['#9a6238', '#7a4a2a', '#b88050'][i]);
      k.cyl(0.11, 0.09, 0.26, 1.1, 1.98, 0.7, { c: '#ffd890', e: 1.8, s: 6 }).cyl(0.02, 0.15, 0.11, 1.1, 2.24, 0.7, { c: FERRO, s: 6 });
      k.cyl(0.42, 0.42, 0.05, 0, 2.75, 0.72, { c: '#8a949c', rx: 1.57, mid: 1, s: 26, p: 4 }).tor(0.42, 0.035, 0, 2.75, 0.74, { c: '#c99a3a', s: 28 }).sph(0.11, 0, 2.75, 0.76, { c: '#c99a3a', kz: 0.6, s: 14 });
    });
    fila(w, -TX + 0.5, -1.1, -TX + 0.5, 1.3, 0.75);
    fiamma(w, -TX + 0.45, 0.3, 0.1, 0.45);
    w.lamps.push([-TX + 2, 1.5, 0.1, '#c8743a']);
    // i quadri di Pasq, sulla parete di destra, e una bicicletta appesa
    k.at(TX - 0.02, 0, 1.9, -1.5708, () => {
      tela(w, k, -1.2, 2.2, 0, 1.15, 0.9, BICI);
      tela(w, k, 0.2, 2.25, 0, 1.3, 1.05, GATTI);
      tela(w, k, 1.5, 2.2, 0, 0.95, 0.9, LANTERNA);
    });
    k.at(TX - 0.45, 0, 2.6, -1.5708, () => {
      k.box(2.6, 0.7, 0.5, 0, 0.08, 0, { c: '#7a5236', p: 2 }).box(2.7, 0.06, 0.58, 0, 0.78, 0, { c: CHIARO, p: 2 });
      for (let i = 0; i < 3; i++) k.box(0.8, 0.54, 0.03, -0.86 + i * 0.86, 0.16, 0.26, { c: '#8a5e3c', p: 2 }).sph(0.03, -0.86 + i * 0.86, 0.46, 0.29, { c: OTTONE, s: 8 });
      for (const [x, c] of [[-1, '#d8483a'], [-0.72, '#3a9a5a'], [-0.44, '#3a86d8']]) k.cyl(0.11, 0.11, 0.22, x, 0.84, 0, { c: '#b8c0c6', s: 14, p: 4 }).cyl(0.098, 0.098, 0.015, x, 1.055, 0, { c, s: 14 });
      k.cyl(0.09, 0.07, 0.2, 0.9, 0.84, 0, { c: '#5a8aa0', s: 12 });
      for (let i = 0; i < 7; i++) k.sph(0.05, 0.9 + Math.sin(i * 0.9) * 0.11, 1.18 + (i % 2) * 0.06, Math.cos(i * 0.9) * 0.11, { c: ['#f0a0b8', '#fff2d8', '#e0705a'][i % 3], s: 8 });
    });
    fila(w, TX - 0.4, 1.5, TX - 0.4, 3.7, 0.5);
    lampada(w, k, -1.6, 0.6, H, '#a84a3a', '#8a6a46');
    lampada(w, k, 3.2, 0.9, H, '#a84a3a', '#7c5e3c');
    // la porta d'ingresso e la finestra, sul cortile
    k.at(PORTA, 0, TZ, Math.PI, () => k.box(1.6, 2.6, 0.08, 0, 0, 0.02, { c: '#fbf4e2' }).box(1.3, 2.4, 0.12, 0, 0, 0.04, { c: '#7a3f2a', p: 2 }).box(0.6, 0.6, 0.15, 0, 1.55, 0.04, { c: '#ffb070', e: 0.8 }));
    finestra(k, -1.4, TZ - 0.04, Math.PI, ['#c8604a', CREMA], LEGNO);
  });

  /* Dritto: il bagno, con la doccia */
  pezzo(w, [0, 1], k => {
    anta(k, PORTA + 0.6, -TZ - S - 0.05, 0);
    buio(k, PORTA - 1.9 - S - 0.02, -6.5, 0.03, 4);
    buio(k, PORTA + 1.9 + S + 0.02, -6.5, 0.03, 4);
    stanza(k, PORTA, -6.4, 1.9, 1.75, '#dfe6da');
    piastrelle(k, PORTA, -6.4, 1.9, 1.75, '#b4cdb0');
    muro(k, 1, PORTA - 1.9 - S, PORTA + 1.9 + S, -6.4 - 1.75 - S / 2, '#e4ecd8');
    for (const s of [-1, 1]) muro(k, 0, -8.15, -4.64, PORTA + s * (1.9 + S / 2), '#e4ecd8');
    k.box(3.8, 1.2, 0.04, PORTA, 0, -8.13, { c: '#a8c4a4' }).box(3.8, 0.06, 0.06, PORTA, 1.2, -8.12, { c: '#fbf8ee' });
    lavabo(k, PORTA, -8.13, 0, CHIARO);
    wc(k, PORTA + 1.45, -8.13, 0);
    k.at(PORTA - 1.42, 0, -7.6, 0, () => {
      k.box(0.96, 0.1, 1, 0, 0, 0, { c: '#f8f8f4' }).box(0.96, 2.1, 0.03, 0, 0.1, 0.5, { c: '#cfe4e8', e: 0.05 }).box(0.03, 2.1, 0.06, 0.47, 0.1, 0.5, { c: '#c4ccd0', p: 4 }).cyl(0.018, 0.018, 1.3, -0.3, 0.95, -0.46, { c: '#c4ccd0', s: 8, p: 4 }).cyl(0.025, 0.11, 0.07, -0.3, 2.2, -0.3, { c: '#c4ccd0', s: 14, p: 4 });
    });
    asciugamani(k, PORTA + 1.88, -6.6, -1.5708, '#c8604a', CREMA);
    fila(w, PORTA - 0.5, -8, PORTA + 1.5, -8, 0.5);
    fila(w, PORTA - 1.45, -8, PORTA - 1.45, -7.4, 0.5);
    k.box(1, 0.02, 0.6, PORTA, 0.014, -7, { c: '#c8604a', ao: 0 });
    plafone(w, k, PORTA, -6.3, '#74746a');
  });

  /* A destra: la camera degli ospiti */
  pezzo(w, [0, 2], k => {
    anta(k, TX + S + 0.05, -1.6, Math.PI / 2);
    buio(k, 8.3, 2.6 + S + 0.02, 5.4, 0.03);
    buio(k, 8.3, -3.4 - S - 0.02, 5.4, 0.03);
    stanza(k, 8.1, -0.4, 2.45, 3, '#b08a60', '#8a6442');
    const mc = '#d8dcc0';
    muro(k, 1, TX + S, 10.8, -3.4 - S / 2, mc);
    muro(k, 1, TX + S, 10.8, 2.6 + S / 2, mc);
    muro(k, 0, -3.4, 2.6, 10.55 + S / 2, mc);
    tappeto(k, 8.1, 0.3, 2.8, 2, '#5f8a5c', CREMA);
    letto(k, 8.3, -2.2, 0, '#c8604a', CHIARO);
    tela(w, k, 8.3, 2.3, -3.38, 1.5, 1, PAESE);
    fila(w, 7, -3, 9.6, -3, 0.5);
    fila(w, 7.8, -2, 8.8, -2, 0.72);
    armadio(k, 10.2, 0.9, -1.5708, 2.1, '#a87848');
    fila(w, 10.2, 0, 10.2, 1.8, 0.45);
    // la bicicletta verde, appoggiata al muro
    k.at(6.1, 0.36, 1.5, 1.5708, () => {
      const t = { c: '#3a9a5a', p: 4, mid: 1, s: 8 };
      for (const x of [-0.52, 0.52]) {
        k.tor(0.34, 0.022, x, 0, 0, { c: '#1c1c20', s: 26 }).cyl(0.03, 0.03, 0.08, x, 0, 0, { c: '#c4ccd0', rx: 1.57, mid: 1, s: 8 });
        for (let i = 0; i < 6; i++) k.box(0.66, 0.006, 0.006, x, 0, 0, { c: '#c4ccd0', rz: i * 0.523, mid: 1 });
      }
      k.cyl(0.02, 0.02, 0.62, 0.17, 0.24, 0, { ...t, rz: -0.95 }).cyl(0.02, 0.02, 0.56, 0.12, 0.44, 0, { ...t, rz: 1.57 }).cyl(0.02, 0.02, 0.52, -0.12, 0.22, 0, { ...t, rz: 0.2 }).cyl(0.016, 0.016, 0.46, -0.3, 0.02, 0, { ...t, rz: 1.57 }).cyl(0.016, 0.016, 0.52, -0.35, 0.22, 0, { ...t, rz: -0.62 }).cyl(0.02, 0.02, 0.6, 0.46, 0.27, 0, { ...t, rz: 0.2 });
      k.box(0.24, 0.05, 0.13, -0.19, 0.5, 0, { c: '#5a3018' }).cyl(0.016, 0.016, 0.46, 0.4, 0.58, 0, { c: '#c4ccd0', rx: 1.57, mid: 1, s: 8, p: 4 }).tor(0.09, 0.012, -0.07, 0, 0.03, { c: '#c4ccd0', s: 16 });
    });
    fila(w, 6, 1, 6, 2.1, 0.3);
    plafone(w, k, 8.1, 0.2, '#806a48');
  });
};

/* ---------- Di sopra: si sbuca dalla scala guardando verso il cortile (z negativa) ---------- */
const AX = 5.6,
  AZ = 4.2,
  COR = 4.1; // il corridoio, a destra passato il mobile della TV
LAND.casa_pasq_su = (w, k) => {
  const m = '#ecdcc0',
    legnoPav = '#b48a5c',
    fuga = '#8e6640';
  if (w.ter) w.ter.visible = false;
  w.stanze = [
    [AX + 0.12, AZ + 0.12, H, 0, 0, 0.6],
    [0.97, 2.08, H, COR, 6.4, 0.4],
    [2.02, 1.87, H, COR, 10.2, 0.5],
    [2.57, 2.12, H, 0.55, 6.4, 0.5],
  ];
  w.stanza = w.stanze[0];
  pezzo(w, [0, 1], k => {
    // il pavimento gira attorno alla tromba della scala: x da -1.95 a -0.65, z da 1.9 in poi
    k.box(AX * 2 + S, 0.1, AZ + 1.9, 0, -0.09, (1.9 - AZ) / 2, { c: legnoPav, p: 2, ao: 0 }).box(AX - 1.95, 0.1, AZ - 1.9 + S, (-AX - 1.95) / 2, -0.09, 3.17, { c: legnoPav, p: 2, ao: 0 }).box(AX + 0.65, 0.1, AZ - 1.9 + S, (AX - 0.65) / 2, -0.09, 3.17, { c: legnoPav, p: 2, ao: 0 });
    for (let i = 1; i < 22; i++) {
      const x = -AX + i * 0.51,
        foro = x > -1.98 && x < -0.62;
      k.box(0.022, 0.02, foro ? AZ + 1.9 : AZ * 2, x, 0, foro ? (1.9 - AZ) / 2 : 0, { c: fuga, ao: 0 });
    }
    k.box(AX * 2 + S * 2, 0.3, AZ * 2 + S * 2, 0, H, 0, { c: '#f2e6cc' });
    for (let i = -2; i <= 2; i++) k.box(0.2, 0.22, AZ * 2, i * 2.3, H - 0.22, 0, { c: CHIARO, p: 2 });
    muro(k, 1, -AX - S, AX + S, -AZ - S / 2, m);
    muro(k, 0, -AZ, AZ, -AX - S / 2, m);
    muro(k, 0, -AZ, AZ, AX + S / 2, m);
    muro(k, 1, -AX - S, AX + S, AZ + S / 2, m, [[COR, 1.3]]);
    // la scala che scende, con la sua ringhiera
    for (let i = 0; i < 8; i++) k.box(1.24, 0.06, 0.3, -1.3, -0.25 - i * 0.2, 2.1 + i * 0.27, { c: '#a06c40', p: 2 });
    k.box(1.3, 0.02, 2.4, -1.3, -2, 3.1, { c: '#1c120c' });
    for (const x of [-1.98, -0.62]) {
      k.box(0.06, 2, 2.3, x, -2.05, 3.05, { c: '#c8ac80' }).box(0.08, 0.07, 2.35, x, 0.92, 3.05, { c: LEGNO, p: 2 }).cyl(0.05, 0.06, 1.05, x, 0, 1.92, { c: LEGNO, s: 10, p: 2 }).sph(0.075, x, 1.1, 1.92, { c: OTTONE, s: 12, p: 4 });
      for (let i = 1; i < 9; i++) k.cyl(0.016, 0.016, 0.92, x, 0, 1.92 + i * 0.27, { c: FERRO, s: 6, p: 4 });
    }
    fila(w, -1.3, 2.7, -1.3, 4.2, 0.78);

    /* Di fronte a chi sale, il divano */
    tappeto(k, -1.2, -0.7, 4, 2.6, '#6f8f70', CREMA);
    divano(k, -1.2, -2.3, 0, 3.4, '#7f8f86', '#a8b8a8', ['#c8604a', '#e8c878']);
    fila(w, -2.7, -2.4, 0.3, -2.4, 0.68);
    k.box(1.2, 0.06, 0.6, -3.5, 0.44, -0.6, { c: CHIARO, p: 2, ry: 1.57 });
    for (const s of [-1, 1]) for (const q of [-1, 1]) k.box(0.06, 0.44, 0.06, -3.5 + s * 0.24, 0, -0.6 + q * 0.5, { c: LEGNO });
    k.box(0.2, 0.04, 0.28, -3.5, 0.5, -0.8, { c: '#8a2f2a', ry: 0.3 }).box(0.2, 0.04, 0.28, -3.48, 0.54, -0.79, { c: '#2f5a68', ry: 0.1 });
    tazza(k, -3.45, 0.5, -0.35);
    w.prop(-3.5, -0.6, 0.55);
    // i libri di Laura e la sua poltrona, a sinistra
    k.at(-AX + 0.3, 0, -1.9, 1.5708, () => {
      k.box(3, 2.7, 0.44, 0, 0, -0.05, { c: '#7a5236', p: 2 });
      for (let q = 0; q < 4; q++) {
        k.box(2.8, 0.54, 0.1, 0, 0.12 + q * 0.64, 0.14, { c: '#3a2418' }).box(2.86, 0.05, 0.36, 0, 0.08 + q * 0.64, 0.1, { c: '#a0703f', p: 2 });
        for (let b = 0; b < 22; b++) if ((b * 7 + q * 5) % 11 > 1) k.box(0.085 + (b % 3) * 0.012, 0.32 + ((b * 5 + q) % 4) * 0.04, 0.22, -1.29 + b * 0.122, 0.13 + q * 0.64, 0.17, { c: ['#8a2f2a', '#2f5a68', '#6a3f7a', '#c08a3a', '#4a6a48', '#d8c8a8'][(b * 3 + q) % 6] });
      }
    });
    fila(w, -AX + 0.4, -3.2, -AX + 0.4, -0.6, 0.5);

    /* A destra della scala, il mobile con la televisione, girato verso il divano */
    k.at(1.4, 0, AZ - 0.3, Math.PI, () => {
      k.box(2.9, 0.42, 0.46, 0, 0.12, 0, { c: '#7a5236', p: 2 }).box(3, 0.05, 0.52, 0, 0.54, 0, { c: CHIARO, p: 2 });
      for (let i = 0; i < 3; i++) k.box(0.9, 0.34, 0.03, -0.95 + i * 0.95, 0.16, 0.23, { c: i === 1 ? '#4a3020' : SALVIA });
      k.box(1.9, 1.08, 0.06, 0, 0.72, -0.05, { c: '#141418' }).box(1.8, 0.98, 0.02, 0, 0.77, -0.012, { c: '#5a9ac8', e: 0.7 }).box(1.8, 0.3, 0.022, 0, 0.77, -0.011, { c: '#4a8a4a', e: 0.6 }).box(0.5, 0.04, 0.26, 0, 0.59, -0.05, { c: '#141418' }).box(0.1, 0.14, 0.05, 0, 0.6, -0.05, { c: '#141418' });
      // in onda: una corsa in bicicletta
      for (let i = 0; i < 3; i++) k.cyl(0.07, 0.07, 0.01, -0.5 + i * 0.4, 0.98, 0.004, { c: '#1c1c20', rx: 1.57, mid: 1, s: 12 }).cyl(0.07, 0.07, 0.01, -0.3 + i * 0.4, 0.98, 0.004, { c: '#1c1c20', rx: 1.57, mid: 1, s: 12 }).box(0.13, 0.17, 0.01, -0.4 + i * 0.4, 1.02, 0.006, { c: ['#f2c230', '#e0463a', '#f4f4f0'][i], e: 0.4, rz: -0.4 });
      micio(k, 1.25, 0.59, 0, 0.55);
    });
    fila(w, 0.2, AZ - 0.2, 2.7, AZ - 0.2, 0.55);

    /* La parete di destra e' tutta cucina */
    k.at(AX, 0, -0.45, -1.5708, () => {
      const F = 0.63,
        L = 7.3,
        TOP = '#e8e0d0';
      k.box(L, 0.86, 0.58, 0, 0, 0.3, { c: SALVIA, p: 0 }).box(L + 0.06, 0.06, F, 0, 0.86, 0.32, { c: TOP, p: 7 }).box(L, 0.6, 0.03, 0, 0.92, 0.02, { c: '#f8f0dc' }).box(L, 0.1, 0.5, 0, 0, 0.32, { c: '#4a5a4a' });
      for (let i = 0; i < 24; i++) for (let j = 0; j < 2; j++) if ((i + j) % 2) k.box(0.29, 0.29, 0.012, -L / 2 + 0.16 + i * 0.304, 0.93 + j * 0.3, 0.036, { c: '#c4d8b0' });
      for (let i = 0; i < 9; i++) {
        const x = -L / 2 + 0.41 + i * 0.81;
        if (i === 3) k.box(0.74, 0.72, 0.03, x, 0.12, 0.6, { c: '#26282c', p: 4 }).box(0.56, 0.32, 0.02, x, 0.26, 0.615, { c: '#ff9a50', e: 0.5 }).box(0.56, 0.03, 0.05, x, 0.72, 0.63, { c: '#c4ccd0', p: 4 });
        else k.box(0.75, 0.72, 0.03, x, 0.12, 0.6, { c: '#84a484' }).box(0.3, 0.025, 0.04, x, 0.74, 0.625, { c: OTTONE, p: 4 });
        if (i !== 3 && i !== 0) k.box(0.77, 0.82, 0.34, x, 1.95, 0.18, { c: '#f4ead2' }).box(0.62, 0.66, 0.02, x, 2.03, 0.355, { c: '#fbf4e2' }).sph(0.025, x + (i % 2 ? 0.26 : -0.26), 2.1, 0.38, { c: OTTONE, s: 8 });
      }
      const xf = -L / 2 + 0.41 + 3 * 0.81;
      // fornelli, cappa, pentole
      k.box(0.72, 0.02, 0.48, xf, 0.92, 0.32, { c: '#1a1a1e', p: 4 });
      for (const [a, b] of [[-0.18, -0.1], [0.18, -0.1], [-0.18, 0.12], [0.18, 0.12]]) k.tor(0.075, 0.012, xf + a, 0.945, 0.32 + b, { c: '#5a5f66', rx: 1.57, s: 14 });
      k.cyl(0.14, 0.12, 0.17, xf - 0.18, 0.95, 0.22, { c: '#c8604a', s: 18, p: 4 }).cyl(0.145, 0.145, 0.02, xf - 0.18, 1.12, 0.22, { c: '#c4ccd0', s: 18, p: 4 }).cyl(0.06, 0.08, 0.1, xf + 0.18, 0.95, 0.42, { c: '#b8c0c6', s: 8, p: 4 }).cyl(0.08, 0.055, 0.11, xf + 0.18, 1.05, 0.42, { c: '#b8c0c6', s: 8, p: 4 });
      k.cyl(0.18, 0.46, 0.4, xf, 1.95, 0.28, { c: '#c4ccd0', s: 4, ry: 0.785, p: 4 }).box(0.3, H - 2.35, 0.28, xf, 2.35, 0.17, { c: '#c4ccd0', p: 4 });
      // lavello, frigorifero, tagliere, pane, piantine di basilico
      k.box(0.72, 0.02, 0.42, 1, 0.925, 0.32, { c: '#a8aeb6', p: 4 }).cyl(0.02, 0.02, 0.3, 1, 0.93, 0.1, { c: '#c4ccd0', s: 8, p: 4 }).box(0.03, 0.03, 0.2, 1, 1.22, 0.19, { c: '#c4ccd0', p: 4 });
      k.box(0.84, 2.25, 0.66, -L / 2 + 0.41, 0, 0.35, { c: '#e8e4d8', p: 0 }).box(0.85, 0.02, 0.67, -L / 2 + 0.41, 1.4, 0.35, { c: '#8a8f96' }).box(0.03, 0.4, 0.05, -L / 2 + 0.74, 0.9, 0.7, { c: '#c4ccd0', p: 4 }).box(0.03, 0.4, 0.05, -L / 2 + 0.74, 1.5, 0.7, { c: '#c4ccd0', p: 4 });
      for (const [i, c] of ['#c8604a', '#e8c878', '#3a86d8'].entries()) k.box(0.1, 0.1, 0.02, -L / 2 + 0.2 + i * 0.16, 1.7 + (i % 2) * 0.14, 0.69, { c, rz: i - 1 });
      k.box(0.5, 0.03, 0.3, 2.1, 0.92, 0.32, { c: CHIARO, p: 2 }).sph(0.12, 2.05, 1, 0.32, { c: '#c88a48', kx: 1.5, ky: 0.7, s: 12 }).box(0.2, 0.008, 0.03, 2.28, 0.955, 0.4, { c: '#c4ccd0', p: 4, ry: 0.5 });
      for (let i = 0; i < 2; i++) {
        k.cyl(0.08, 0.06, 0.13, 3 + i * 0.28, 0.92, 0.2, { c: '#b8643c', s: 12 });
        for (let j = 0; j < 8; j++) k.sph(0.045, 3 + i * 0.28 + Math.sin(j * 2.4) * 0.07, 1.1 + (j % 3) * 0.05, 0.2 + Math.cos(j * 2.4) * 0.07, { c: j % 2 ? '#4f8a48' : '#6aa858', s: 7 });
      }
      k.box(L - 1.8, 0.02, 0.04, 0.8, 1.93, 0.3, { c: '#ffe8b8', e: 1.2 });
    });
    fila(w, AX - 0.3, -4, AX - 0.3, 3.1, 0.5);
    // il tavolo, in mezzo, davanti alla cucina
    k.at(2.9, 0, -0.5, 1.5708, () => {
      k.box(2, 0.08, 1, 0, 0.75, 0, { c: '#9a6a40', p: 2 }).box(2.02, 0.012, 0.38, 0, 0.83, 0, { c: '#f4e8d0' });
      for (const s of [-1, 1]) for (const q of [-1, 1]) k.box(0.09, 0.75, 0.09, s * 0.88, 0, q * 0.4, { c: LEGNO });
      for (const s of [-1, 1]) for (const x of [-0.5, 0.5]) sedia(k, x, s * 0.78, s > 0 ? Math.PI : 0, LEGNO, '#d8b078');
      for (const x of [-0.5, 0.5]) tazza(k, x, 0.835, 0.3);
      k.cyl(0.17, 0.1, 0.1, 0, 0.842, 0, { c: '#5a8aa0', s: 16 });
      for (let i = 0; i < 5; i++) k.sph(0.06, Math.sin(i * 1.26) * 0.08, 0.96, Math.cos(i * 1.26) * 0.08, { c: ['#d8483a', '#e8a030', '#8ab048'][i % 3], s: 10 });
    });
    fila(w, 2.9, -1.1, 2.9, 0.1, 0.85);
    lampada(w, k, 2.9, -0.5, H, SALVIA, '#86683e');
    lampada(w, k, -1.3, -0.4, H, '#c8604a', '#7e6240');
    // le porte finestre: a sinistra della scala, e dalla parte del cortile
    portafinestra(k, -AX + 0.05, 2.5, 1.5708);
    portafinestra(k, 1.2, -AZ + 0.05, 0);
    finestra(k, -1.9, -AZ + 0.05, 0, ['#8fae86', CREMA], LEGNO);
    tela(w, k, 3.6, 2.2, -AZ + 0.02, 1.3, 1, PAESE);
    k.cyl(0.24, 0.17, 0.4, -4.9, 0, -3.75, { c: '#b8643c', s: 16 });
    for (let i = 0; i < 14; i++) k.sph(0.17, -4.9 + Math.sin(i * 2.4) * 0.24, 0.6 + i * 0.075, -3.75 + Math.cos(i * 2.4) * 0.24, { c: i % 2 ? '#4f8a48' : '#6a9a58', s: 8, ky: 1.4 });
    w.prop(-4.9, -3.8, 0.4);
  });

  /* Passata la TV, il corridoio: dritto il bagno, a destra la camera */
  const mz = '#e4d0ac';
  pezzo(w, [0, 1], k => {
    stanza(k, COR, 6.4, 0.85, 1.96, legnoPav, fuga);
    muro(k, 0, AZ + S, 8.36, COR - 0.85 - S / 2, mz, [[7, 1.2]]);
    muro(k, 0, AZ + S, 8.36, COR + 0.85 + S / 2, mz);
    k.at(COR + 0.83, 0, 6.3, -1.5708, () => tela(w, k, 0, 1.95, 0, 0.9, 0.85, LANTERNA));
    k.box(0.9, 0.02, 2.8, COR, 0.014, 6.3, { c: '#8a3a30', ao: 0 }).box(0.7, 0.024, 2.6, COR, 0.015, 6.3, { c: CREMA, ao: 0 });
    plafone(w, k, COR, 6.3, '#6a583e');
  });

  // il bagno, con la vasca
  const BZ = 10.2;
  pezzo(w, [0, 1, 2], k => {
    stanza(k, COR, BZ, 1.9, 1.75, '#e4e0d4');
    piastrelle(k, COR, BZ, 1.9, 1.75, '#a8c0c8');
    muro(k, 1, COR - 1.9 - S, COR + 1.9 + S, 8.45 - S / 2 + 0.03, '#dce8e8', [[COR, 1.2]]);
    muro(k, 1, COR - 1.9 - S, COR + 1.9 + S, 11.95 + S / 2, '#dce8e8');
    for (const s of [-1, 1]) muro(k, 0, 8.45, 11.95, COR + s * (1.9 + S / 2), '#dce8e8');
    lavabo(k, COR - 1.88, 9.6, 1.5708, CHIARO);
    wc(k, COR + 1.88, 9.2, -1.5708);
    k.at(COR + 1.4, 0, 10.9, 0, () => {
      k.box(0.92, 0.6, 1.9, 0, 0, 0, { c: '#fbfbf8' }).box(0.74, 0.02, 1.7, 0, 0.59, 0, { c: ACQUA, e: 0.05 }).cyl(0.02, 0.02, 0.25, 0, 0.6, -0.86, { c: '#c4ccd0', s: 8, p: 4 }).box(0.03, 0.03, 0.16, 0, 0.84, -0.79, { c: '#c4ccd0', p: 4 });
      for (let i = 0; i < 12; i++) k.sph(0.06 + (i % 3) * 0.025, Math.sin(i * 2.4) * 0.24, 0.62, 0.35 + Math.cos(i * 1.7) * 0.4, { c: '#ffffff', s: 9 });
      k.sph(0.06, -0.2, 0.66, -0.3, { c: '#f2c230', ky: 0.8, s: 10 }).sph(0.04, -0.2, 0.74, -0.26, { c: '#f2c230', s: 10 }).box(0.03, 0.015, 0.03, -0.2, 0.735, -0.215, { c: '#e88a30' });
    });
    asciugamani(k, COR - 1.88, 11.1, 1.5708, '#3a7a8a', CREMA);
    fila(w, COR - 1.7, 9.2, COR - 1.7, 10, 0.45);
    w.prop(COR + 1.6, 9.2, 0.45);
    fila(w, COR + 1.45, 10.3, COR + 1.45, 11.8, 0.52);
    k.box(0.6, 0.02, 1, COR - 0.7, 0.014, 9.6, { c: '#3a7a8a', ao: 0 });
    plafone(w, k, COR, BZ, '#6c746e');
  });

  // la camera di Pasq e Laura
  pezzo(w, [3], k => {
    muro(k, 0, AZ + S, 8.36, COR - 0.85 - S / 2, '#dcd0dc', [[7, 1.2]]);
    stanza(k, 0.55, 6.4, 2.45, 2, legnoPav, fuga);
    muro(k, 1, -1.9 - S, 3.02, 8.4 + S / 2, '#dcd0dc');
    muro(k, 0, AZ + S, 8.4, -1.9 - S / 2, '#dcd0dc');
    k.box(4.9, H, 0.04, 0.55, 0, AZ + S + 0.02, { c: '#dcd0dc' });
    tappeto(k, 0.9, 6.5, 3, 2.4, '#7a5a80', CREMA);
    letto(k, -0.72, 6.3, 1.5708, '#7f8fb0', '#a87848');
    k.at(-1.88, 0, 6.3, 1.5708, () => tela(w, k, 0, 2.3, 0, 1.4, 1.05, GATTI));
    fila(w, -1.6, 4.9, -1.6, 7.7, 0.42);
    fila(w, -1, 6.3, -0.2, 6.3, 0.85);
    armadio(k, 1.5, AZ + S + 0.36, 0, 2.1, '#a87848');
    fila(w, 0.7, AZ + S + 0.3, 2.3, AZ + S + 0.3, 0.42);
    plafone(w, k, 0.8, 6.5, '#7c684e');
    anta(k, COR - 0.85 - S - 0.05, 6.4, Math.PI / 2);
  });
};

/* ---------- Che cosa si può fare ---------- */
export const T = (x, z, o) => G.thing(null, x, z, { m: new THREE.Object3D(), glow: '#ffd08a', gs: 0.1, gy: 1.2, r: 1.6, ...o }),
  riposo = ST => {
    ST.ristora();
    UI.toast('La squadra è riposata', '#ffcf8a');
    G.save(true);
  },
  dì = f => () => UI.talk(null, f);
export const acqua = (x, z, label) => T(x, z, { r: 1.3, label, fn: () => (snd.sfx('remo'), UI.toast('Acqua fresca. Adesso si ragiona')) });
export function daPasq(ST) {
  T(-3.6, 0.1, { r: 1.7, label: 'Scaldatevi al camino', glow: '#ffb060', fn: () => riposo(ST) });
  T(0.7, -0.6, { r: 1.5, label: 'Sali di sopra', gs: 0.8, fn: () => G.enter('casa_pasq_su', { at: [-1.3, 1, Math.PI] }) });
  T(-0.9, 2.3, {
    r: 1.4, label: 'Buttatevi sul divano',
    fn: dì(async d => {
      await d.say('', 'È di quelli in cui si affonda. Da qui si vede tutta la scala, e chi scende.');
      if (con('pasq')) await d.say('Pasq', 'Il gradino che scricchiola è il quarto. L’ho lasciato apposta.');
    }),
  });
  T(4.4, 2.3, {
    r: 1.6, label: 'Guarda i quadri',
    fn: dì(async d => {
      await d.say('', 'Due biciclette, due gatti davanti alla luna e una mano che regge una lanterna. In basso a destra, piccola, una P.');
      if (con('pasq')) await d.say('Pasq', 'Quella con la lanterna è Laura. Non sta mai ferma: ho dipinto la mano.');
      if (con('fabri')) await d.say('Fabri', 'Quelli sono Gin e Whiskey. Di spalle, come quando gli parlo.');
    }),
  });
  acqua(3.2, -7, 'Sciacquatevi la faccia');
  T(8.3, -0.7, { r: 1.5, label: 'Riposatevi un momento', fn: () => riposo(ST) });
}
export function daPasqSu(ST) {
  T(-1.2, -1.1, { r: 1.5, label: 'Buttatevi sul divano', fn: () => riposo(ST) });
  T(1.4, 3, {
    r: 1.4, label: 'Guarda la TV',
    fn: dì(async d => {
      await d.say('', 'Una corsa in bicicletta. Manca un chilometro al traguardo, e manca da un pezzo.');
      if (con('pasq')) await d.say('Pasq', G.S.flags.eterna_vinta ? 'Ha vinto quello giallo. Finalmente.' : 'Venerdì, ore diciotto. La volata non arriva mai.');
    }),
  });
  T(4.4, 0.8, {
    r: 1.4, label: 'Guarda la cucina',
    fn: dì(async d => {
      await d.say('', 'Una parete intera: fornelli, forno acceso, basilico, e un tagliere di noce che riconoscete subito dalla mano.');
      if (con('pasq')) await d.say('Pasq', 'Il tagliere l’ho fatto io. Quello che ci va sopra lo fa Laura.');
      if (con('elly')) await d.say('Elly', 'Giusta divisione dei compiti.');
    }),
  });
  const fuori = (x, z, p, a) => T(x, z, { r: 1.4, label: 'Esci sul balcone', gs: 0.6, gy: 1.5, fn: () => G.enter('castiglione', { at: [...PASQ.da(...p), PASQ.p[2] + a], piano: PASQ.balconi }) });
  // si esce girati lungo il balcone: alle spalle c'e' la casa, e coprirebbe tutto
  fuori(-4.8, 2.5, [5.75, -1.2], 0.25);
  fuori(1.2, -3.4, [0.9, 4.75], -1.25);
  acqua(2.9, 9.6, 'Sciacquatevi la faccia');
  T(0.9, 6.6, { r: 1.3, label: 'Riposatevi un momento', fn: () => riposo(ST) });
}
// fuori, dalle porte finestre dei due balconi si rientra
export function suiBalconi() {
  const show = () => !!G.world.piano,
    // l'alone nasce a terra: si alza fin quassù
    rientra = (p, at) => T(...PASQ.da(...p), { r: 1.5, label: 'Rientra', gs: 0.6, gy: 1.4 + PASQ.balconi.alto, show, fn: () => G.enter('casa_pasq_su', { at }) });
  rientra([0.9, 4.1], [1.2, -3, 0]);
  rientra([5.2, -1], [-4.5, 2.5, Math.PI / 2]);
  T(...PASQ.da(-3.9, 4.1), { r: 1.3, label: 'Bussa dai vicini', gs: 0.3, gy: 1.4 + PASQ.balconi.alto, show, fn: () => UI.toast('Non risponde nessuno: saranno fuori') });
}
