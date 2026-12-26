// Villa Morotti a Daverio: il parco coi cedri e la balaustra d'edera, e l'allestimento della festa.
import { TAU } from './core.js';
import { glow } from './gfx.js';

const S = Math.sin,
  C = Math.cos,
  X = -74;
export const FIORI = ['#ff8a2a', '#ff9a3a', '#e0342a', '#c0246a', '#7a1f4a', '#5a4ad8', '#7a9aff', '#ffb0a0', '#fff2e0'];

// composizione di fiori: r raggio, h altezza, n quanti
export function mazzo(w, k, x, y, z, r, h, n) {
  // un'anima verde scura, foglie che spuntano e fiori aperti verso fuori
  for (let i = 0; i < n * 0.35; i++) k.sph(0.13 + w.r() * 0.08, x + (w.r() - 0.5) * r * 1.3, y + w.r() * h, z + (w.r() - 0.5) * r * 1.3, { c: '#2f5230', s: 5 });
  for (let i = 0; i < n * 0.7; i++) {
    const a = w.r() * TAU,
      q = r * (0.7 + w.r() * 0.35);
    k.foglie(0.15 + w.r() * 0.1, x + S(a) * q, y + w.r() * h, z + C(a) * q, { c: w.r.pick(['#3f6a34', '#4f7a3a', '#6a9450']), ry: a, rx: 0.9 });
  }
  for (let i = 0; i < n; i++) {
    const a = w.r() * TAU,
      q = r * (0.8 + w.r() * 0.35);
    k.corolla(0.1 + w.r() * 0.08, x + S(a) * q, y + w.r() * h, z + C(a) * q, { c: w.r.pick(FIORI), ry: a, rx: 0.75 + w.r() * 0.7 });
  }
}
// cedro del Libano: palchi larghi e piatti
const cedro = (w, k, x, z, s) => {
  k.at(x, w.height(x, z) - 0.3, z, w.r() * 6, () => {
    k.cyl(0.35 * s, 0.75 * s, 13 * s, 0, 0, 0, { c: '#5a4636', s: 8, p: 2 });
    for (let i = 0; i < 9; i++) {
      const t = i / 8,
        q = (5.2 - t * 3.9) * s,
        a = i * 2.4;
      for (let j = 0; j < 3; j++) {
        const b = a + (j * TAU) / 3;
        k.sph(q * 0.62, S(b) * q * 0.5, (4 + t * 9.6) * s + j * 0.25, C(b) * q * 0.5, { c: ['#2f5a48', '#3a6a50', '#467858'][(i + j) % 3], ky: 0.2, p: 5, s: 9 });
      }
    }
  });
  w.solidi.push([x, z, 3]);
};
// balaustra di pietra coperta d'edera
const balaustra = (w, k, x, z, l) => {
  k.at(x, w.height(x, z), z, 0, () => {
    k.box(l, 0.3, 0.6, 0, 0, 0, { c: '#cfc2ac', p: 1 }).box(l + 0.1, 0.18, 0.7, 0, 1.15, 0, { c: '#d8ccb4' });
    for (let i = 0; i < l * 2.4; i++) k.cyl(0.1, 0.15, 0.9, -l / 2 + 0.25 + i / 2.4, 0.28, 0, { c: '#d8ccb4', s: 7 });
    for (const s of [-1, 1]) k.box(0.75, 1.5, 0.75, (s * l) / 2, 0, 0, { c: '#cfc2ac', p: 1 }).cyl(0.42, 0.26, 0.5, (s * l) / 2, 1.5, 0, { c: '#b0603f', s: 10 });
    for (let i = 0; i < l * 7; i++) k.sph(0.16 + w.r() * 0.12, (w.r() - 0.5) * l * 0.94, 0.15 + w.r() * 1.15, 0.3 + w.r() * 0.12, { c: w.r.pick(['#4f7a3a', '#5f8a3f', '#7a9440', '#3f6a34']), ky: 0.8, s: 5 });
  });
  for (const s of [-1, 1]) mazzo(w, k, x + (s * l) / 2, w.height(x, z) + 2, z, 0.35, 0.35, 12);
  for (let i = 0; i <= l; i += 1) w.prop(x - l / 2 + i, z, 0.5);
};
// sempre: cedri intorno al parco e balaustra davanti alla villa
export function parco(w, k) {
  for (const [x, z, s] of [[-31, -21, 1.05], [31, -23, 1.15], [-39, 0, 0.95], [-37, 24, 1.1], [36, 27, 1], [-14, 44, 1.05], [17, 45, 0.95]]) cedro(w, k, X + x, z, s);
  for (const s of [-1, 1]) balaustra(w, k, X + s * 8.1, -14.6, 9);
  if (w.Z.festa) allestimento(w, k);
}

/* ---------- La festa ---------- */
// filo di lucine tra due punti
export function filo(k, a, b, g, n) {
  const p = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    p.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - 4 * g * t * (1 - t), a[2] + (b[2] - a[2]) * t]);
  }
  p.forEach((q, i) => {
    if (i && i < n) k.sph(0.085, q[0], q[1] - 0.1, q[2], { c: '#ffc860', e: 3.2, s: 6 });
    const r = p[i + 1];
    if (!r) return;
    const dx = r[0] - q[0],
      dy = r[1] - q[1],
      dz = r[2] - q[2],
      l = Math.hypot(dx, dy, dz);
    k.at(q[0], q[1], q[2], Math.atan2(dx, dz), () => k.cyl(0.014, 0.014, l, 0, 0, 0, { c: '#2a2420', s: 3 }), Math.acos(dy / l));
  });
}
function tavolo(w, k, x, z, posti) {
  const y = w.height(x, z);
  k.at(x, y, z, 0, () => {
    k.cyl(1.25, 1.42, 0.78, 0, 0, 0, { c: '#fbf6ea', s: 18 }).cyl(1.28, 1.28, 0.05, 0, 0.78, 0, { c: '#ffffff', s: 18 });
    for (let i = 0; i < 6; i++) {
      const a = (i * TAU) / 6;
      k.cyl(0.2, 0.17, 0.03, S(a) * 0.9, 0.83, C(a) * 0.9, { c: '#f4ecd8', s: 10 }).cyl(0.05, 0.03, 0.16, S(a + 0.3) * 0.78, 0.83, C(a + 0.3) * 0.78, { c: '#ffe9a0', e: 0.3, s: 6 });
    }
    k.sph(0.09, 0.3, 1, 0, { c: '#ffd070', e: 3, ky: 1.5, s: 6 }).sph(0.09, -0.3, 1, 0, { c: '#ffd070', e: 3, ky: 1.5, s: 6 });
  });
  mazzo(w, k, x, y + 0.92, z, 0.26, 0.3, 14);
  for (let i = 0; i < 4; i++) {
    const a = (i * TAU) / 4 + TAU / 8,
      q = 1.95,
      px = x + S(a) * q,
      pz = z + C(a) * q;
    k.at(px, y, pz, a + Math.PI, () => {
      k.box(0.5, 0.07, 0.5, 0, 0.44, 0, { c: '#f2ead8' }).box(0.5, 0.62, 0.06, 0, 0.5, -0.23, { c: '#f2ead8' });
      for (const u of [-1, 1]) for (const v of [-1, 1]) k.box(0.05, 0.44, 0.05, u * 0.21, 0, v * 0.21, { c: '#c8a860' });
    });
    posti.push([px, pz, a + Math.PI]);
  }
  w.prop(x, z, 2.35);
}
function allestimento(w, k) {
  const H = (x, z) => w.height(X + x, z);
  // pista da ballo sotto un cielo di lucine
  const pz = 25,
    y = H(0, pz);
  k.cyl(6.3, 6.4, 0.07, X, y, pz, { c: '#a8744a', s: 32, p: 2 }).cyl(5.9, 5.9, 0.02, X, y + 0.07, pz, { c: '#c08a58', s: 32, p: 2 });
  k.tor(6.1, 0.05, X, y + 0.09, pz, { c: '#ffd070', rx: 1.57, s: 40, e: 1.6 });
  k.cyl(0.35, 0.5, 0.4, X, y + 7.4, pz, { c: '#d9a83c', s: 10 }).sph(0.34, X, y + 7.2, pz, { c: '#ffe0a0', e: 2.6, s: 10 });
  for (let i = 0; i < 8; i++) {
    const a = (i * TAU) / 8,
      b = ((i + 1) * TAU) / 8,
      q = 8.6,
      P = v => [X + S(v) * q, y + 4.9, pz + C(v) * q];
    k.cyl(0.07, 0.1, 5, P(a)[0], y, P(a)[2], { c: '#e8dcc4', s: 7 });
    mazzo(w, k, P(a)[0], y + 0.1, P(a)[2], 0.34, 0.9, 16);
    filo(k, P(a), P(b), 0.7, 9);
    filo(k, P(a), [X, y + 7.5, pz], 0.9, 11);
    w.prop(P(a)[0], P(a)[2], 0.45);
    if (i % 2) w.lamps.push([P(a)[0], y + 4, P(a)[2], '#ffc070']);
  }
  w.lamps.push([X, y + 5, pz, '#ffc070']);
  // fili di luce tra la villa e il parco
  const vy = H(0, -20) + 6.4;
  for (const s of [-1, 1]) {
    k.cyl(0.07, 0.1, 5.4, X + s * 6.2, H(s * 6.2, 3.2), 3.2, { c: '#e8dcc4', s: 7 });
    w.prop(X + s * 6.2, 3.2, 0.4);
    filo(k, [X + s * 4, vy, -20.4], [X + s * 6.2, H(s * 6.2, 3.2) + 5.3, 3.2], 1.6, 26);
    filo(k, [X + s * 6.2, H(s * 6.2, 3.2) + 5.3, 3.2], [X + s * S(Math.PI * 0.75) * 8.6, y + 4.9, pz + C(Math.PI * 0.75) * 8.6], 1.1, 15);
    filo(k, [X + s * 15.5, vy + 1.6, -23], [X + s * 6.2, H(s * 6.2, 3.2) + 5.3, 3.2], 2, 28);
    w.lamps.push([X + s * 9, H(0, -8) + 5, -9, '#ffc878']);
  }
  // il tavolo della torta, davanti alla villa
  const tz = -7.4,
    ty = H(0, tz);
  w.torta = [X, tz];
  k.at(X, ty, tz, 0, () => {
    k.cyl(1.15, 1.34, 0.86, 0, 0, 0, { c: '#fbf6ea', s: 20 }).cyl(1.18, 1.18, 0.05, 0, 0.86, 0, { c: '#ffffff', s: 20 });
    k.cyl(0.68, 0.68, 0.05, 0, 0.91, 0, { c: '#e6c15a', s: 24 }).cyl(0.6, 0.6, 0.24, 0, 0.95, 0, { c: '#fff6e8', s: 24 });
    for (let i = 0; i < 20; i++) k.sph(0.04, S((i * TAU) / 20) * 0.6, 0.98, C((i * TAU) / 20) * 0.6, { c: '#ffffff', s: 5 });
    for (let i = 0; i < 13; i++) k.corolla(0.085 + w.r() * 0.035, S((i * TAU) / 13) * 0.48, 1.22, C((i * TAU) / 13) * 0.48, { c: FIORI[i % FIORI.length], s: 6 });
    for (let i = 0; i < 9; i++) k.corolla(0.09 + w.r() * 0.03, S(i * 2.4) * 0.24 * Math.sqrt(i / 9), 1.22, C(i * 2.4) * 0.24 * Math.sqrt(i / 9), { c: FIORI[(i * 2) % FIORI.length], s: 6 });
    k.cyl(0.055, 0.06, 0.3, 0.86, 0.91, -0.3, { c: '#2f4a34', s: 8 }).cyl(0.022, 0.05, 0.16, 0.86, 1.21, -0.3, { c: '#d9a83c', s: 8 });
    // fontane di scintille
    for (const [x, z] of [[-1.75, -2.6], [1.75, -2.6], [-3, 1.3], [3, 1.3]]) k.cyl(0.1, 0.14, 0.42, x, 0, z, { c: '#4a4a50', s: 8 });
  });
  for (const [x, z, r, h, n] of [[-1.5, 0.9, 0.5, 0.75, 34], [1.5, 0.9, 0.5, 0.85, 34], [0, 1.45, 0.42, 0.45, 24]]) mazzo(w, k, X + x, ty + 0.05, tz + z, r, h, n);
  w.prop(X, tz, 1.75);
  // tavoli degli invitati
  w.sedie = [];
  for (const [x, z] of [[15, 27], [-15, 28], [21.8, 17.4], [-21.8, 17.4], [12.4, -7.4], [21, 0], [-21, 0]]) tavolo(w, k, X + x, z, w.sedie);
  // buffet
  const bx = -17.2,
    bz = -11.2;
  k.at(X + bx, H(bx, bz), bz, 0.75, () => {
    k.box(5.2, 0.86, 1.2, 0, 0, 0, { c: '#fbf6ea' }).box(5.3, 0.05, 1.3, 0, 0.86, 0, { c: '#ffffff' });
    k.cyl(0.42, 0.34, 0.26, -1.9, 0.91, 0, { c: '#b8863a', s: 14 }).cyl(0.38, 0.38, 0.02, -1.9, 1.16, 0, { c: '#f0c84a', s: 14 });
    for (let i = 0; i < 5; i++) k.box(0.62, 0.05, 0.42, -0.9 + i * 0.72, 0.91, i % 2 ? 0.2 : -0.2, { c: '#d9c8a0', p: 2 });
    for (let i = 0; i < 26; i++) k.sph(0.07, -1 + w.r() * 3.1, 1, (w.r() - 0.5) * 0.8, { c: w.r.pick(['#e05a4a', '#f0c84a', '#7fa84a', '#e8a0a0', '#c87a3a']), ky: 0.7, s: 6 });
  });
  for (const t of [-1.7, 0, 1.7]) w.prop(X + bx + C(0.75) * t, bz - S(0.75) * t, 1);
  // regali, con la clessidra di Eterna
  const rx = 17.4,
    rz = -11;
  w.regali = [X + rx, rz];
  k.at(X + rx, H(rx, rz), rz, -0.7, () => {
    k.box(2.8, 0.78, 1.1, 0, 0, 0, { c: '#fbf6ea' }).box(2.9, 0.05, 1.2, 0, 0.78, 0, { c: '#ffffff' });
    [[-1, 0.5, '#c8443a', '#ffe9a0'], [-0.45, 0.36, '#3f62a8', '#ffffff'], [0.95, 0.46, '#5aa88a', '#ffd6e0'], [-0.75, 0.3, '#f0c84a', '#c8443a']].forEach(([x, q, c, n], i) => {
      const h0 = i === 3 ? 1.33 : 0.83;
      k.box(q, q, q, x, h0, 0, { c, ry: i * 0.3 }).box(q * 1.03, q * 1.02, q * 0.18, x, h0, 0, { c: n, ry: i * 0.3 }).sph(q * 0.2, x, h0 + q * 1.1, 0, { c: n, s: 6 });
    });
    for (const h of [0.83, 1.32]) k.cyl(0.17, 0.17, 0.04, 0.3, h, 0, { c: '#d9a83c', s: 12 });
    k.cyl(0.03, 0.13, 0.22, 0.3, 0.87, 0, { c: '#ffe08a', e: 1.4, s: 10 }).cyl(0.13, 0.03, 0.22, 0.3, 1.1, 0, { c: '#bfe0f0', e: 0.4, s: 10 });
  });
  w.prop(X + rx, rz, 1.5);
  // fiori all'ingresso del parco
  for (const z of [-2.6, 6.6]) mazzo(w, k, X + 27.4, H(27.4, z), z, 0.55, 1.9, 44);
  // alone caldo sulla pista
  const g = glow('#ffb860', 9, 0.16);
  g.position.set(X, y + 5, pz);
  w.g.add(g);
}
