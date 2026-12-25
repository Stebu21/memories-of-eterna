// La provincia a cielo aperto: campagna, fiume, laghi, strade e le porte degli otto paesi.
import { THREE, TAU, angDiff, clamp, col, fbm, lerp, noise, rng, smooth } from './core.js';
import { envMat, makeLiquid } from './gfx.js';
import { Kit } from './models.js';
import { HOUSES, LAND, LAY, campanile, casa, cipresso, erica, facciata, latif, pino, pioppo } from './luoghi.js';
import { insegna } from './paesi.js';

/* ---------- Geografia ---------- */
// posizione dei paesi in centesimi della mappa disegnata: vale per la mappa e per il mondo
export const POSTI = {
  sacromonte: [30, 13],
  varese: [45, 26],
  vedano: [65, 38],
  castiglione: [69, 57],
  jerago: [53, 72],
  gallarate: [55, 91],
  samarate: [36, 88],
  daverio: [31, 51],
};
const CX = -495,
  CZ = -320;
// dal disegno (1000 per 620) ai metri, e ritorno in centesimi
export const suMappa = (x, z) => [(x - CX) / 10, (z - CZ) / 6.2];
const R = 20,
  ACQUA = -1.6,
  C = Object.fromEntries(Object.entries(POSTI).map(([k, p]) => [k, [p[0] * 10 + CX, p[1] * 6.2 + CZ]]));
export const NOMI = { sacromonte: 'Sacro Monte', varese: 'Varese', vedano: 'Vedano Olona', castiglione: 'Castiglione Olona', jerago: 'Jerago', gallarate: 'Gallarate', samarate: 'Samarate', daverio: 'Daverio' };

const VIE = [
  ['varese', [2, -141], [42, -124], [65, -118], [95, -111], [122, -98], 'vedano'],
  ['vedano', [178, -48], [183, -8], 'castiglione'],
  ['castiglione', [160, 55], [127, 67], [97, 79], [70, 104], 'jerago'],
  ['jerago', [54, 165], [45, 205], 'gallarate'],
  ['gallarate', [8, 253], [-45, 240], [-92, 238], 'samarate'],
  ['varese', [-92, -126], [-134, -92], [-164, -48], 'daverio'],
  ['daverio', [-203, 52], [-180, 112], [-162, 168], 'samarate'],
  ['varese', [-88, -186], [-130, -192], [-164, -212], 'sacromonte'],
  ['varese', [-30, -102], [-24, -38], [-4, 34], [18, 82], 'jerago'],
];
const SENTIERI = [
  [[-164, -48], [-188, -56], [-207, -58]],
  [[-24, -38], [36, -16], [93, 2], [122, 0], [152, -5], [183, -8]],
  [[-45, 240], [-52, 212], [-55, 190]],
  [[-4, 34], [-40, 60], [-74, 78]],
  [[2, -141], [16, -156], [30, -166]],
  [[-203, 52], [-226, 44]],
  [[-164, -212], [-196, -196], [-232, -196]],
];
const punto = p => (typeof p === 'string' ? C[p] : p);
const spezza = (l, w) => l.slice(1).map((p, i) => [...punto(l[i]), ...punto(p), w]);
const STRADE = [...VIE.flatMap(v => spezza(v, 3.2)), ...SENTIERI.flatMap(v => spezza(v, 2.4))];
// una porta per ogni strada che arriva in paese: [direzione, x, z]
export const PORTE = Object.fromEntries(
  Object.entries(C).map(([k, c]) => [
    k,
    VIE.flatMap(v => [v[0] === k && v[1], v[v.length - 1] === k && v[v.length - 2]])
      .filter(Boolean)
      .map(p => {
        const a = Math.atan2(p[0] - c[0], p[1] - c[1]);
        return [a, c[0] + Math.sin(a) * (R - 0.6), c[1] + Math.cos(a) * (R - 0.6)];
      }),
  ]),
);
const FIUME = new THREE.CatmullRomCurve3([[112, -320], [102, -250], [84, -165], [79, -112], [97, -50], [108, 2], [112, 72], [128, 132], [150, 190], [154, 252], [168, 330]].map(p => new THREE.Vector3(p[0], 0, p[1]))).getSpacedPoints(130);
const LARGO = 5.2;
const LAGO = [-283, -58, 72, 38],
  STAGNO = [-256, 44, 25, 13],
  ISOLA = [-292, -66, 12];
export const PONTI = [
  { a: [63, -118.5], b: [97, -110.5], w: 3.4, y: 0.9, su: 1.3 },
  { a: [129, 66.2], b: [95, 79.8], w: 3.4, y: 0.9, su: 1.3 },
  { a: [92, 2], b: [124, 0], w: 1.7, y: 0.85, su: 0.7, legno: 1 },
];
export const MOLI = [
  { a: [-203, -58], b: [-218, -58], w: 1.5, y: 0.35, su: 0, n: 'la riva di Daverio' },
  { a: [-287, -60], b: [-277, -56], w: 1.5, y: 0.35, su: 0, n: 'l’isolino' },
  { a: [-283, -13], b: [-283, -27], w: 1.5, y: 0.35, su: 0, n: 'la riva della palude' },
].map(m => {
  const l = Math.hypot(m.b[0] - m.a[0], m.b[1] - m.a[1]),
    ux = (m.b[0] - m.a[0]) / l,
    uz = (m.b[1] - m.a[1]) / l;
  // capo: dove si scende; barca: dove sta ormeggiata
  return { ...m, capo: [m.b[0] - ux * 1.6, m.b[1] - uz * 1.6], barca: [m.b[0] + ux * 3.2, m.b[1] + uz * 3.2, Math.atan2(ux, uz)] };
});

export const LUOGHI = {
  cascina: { p: [30, -170], n: 'La Cascina dei Cavalli', d: 'Il fieno è di venerdì, ma fresco' },
  quercia: { p: [-48, -30], n: 'La Grande Quercia', d: 'Conta gli anni da sola, senza orologi' },
  mulino: { p: [88, 11], n: 'Il mulino sull’Olona', d: 'La ruota gira sempre lo stesso secchio d’acqua' },
  volo: { p: [-56, 182], n: 'Il campo di volo', d: 'Un biplano pronto al decollo da tre giorni' },
  castagni: { p: [-84, 84], n: 'Il bosco dei castagni', d: 'Chi ci entra parla piano' },
  palude: { p: [-229, 42], n: 'La Palude Brabbia', d: 'Canne, rane e un silenzio pieno di orecchie' },
  isolino: { p: [-294, -68], n: 'L’Isolino Virginia', d: 'Qui abitavano sulle palafitte, prima di ogni orologio' },
  belvedere: { p: [-236, -197], n: 'Il belvedere', d: 'Lago, Alpi e metà della provincia in un colpo d’occhio' },
};

/* ---------- Distanze ---------- */
const seg = (ax, az, bx, bz, x, z) => {
  const dx = bx - ax,
    dz = bz - az,
    t = clamp(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz));
  return Math.hypot(x - ax - dx * t, z - az - dz * t);
};
const ell = (L, x, z) => (Math.hypot((x - L[0]) / L[2], (z - L[1]) / L[3]) - 1) * Math.min(L[2], L[3]);
const lagoD = (x, z) => Math.max(ell(LAGO, x, z), ISOLA[2] - Math.hypot(x - ISOLA[0], z - ISOLA[1]));
function fiumeD(x, z) {
  // i punti del fiume scendono sempre verso sud: basta guardare quelli vicini
  const i0 = clamp(Math.round(((z + 320) / 650) * 130) - 9, 0, 130),
    i1 = Math.min(130, i0 + 18);
  let d = 1e9;
  for (let i = i0; i < i1; i++) {
    const q = seg(FIUME[i].x, FIUME[i].z, FIUME[i + 1].x, FIUME[i + 1].z, x, z);
    if (q < d) d = q;
  }
  return d - LARGO;
}
const acquaD = (x, z) => Math.min(fiumeD(x, z), lagoD(x, z), ell(STAGNO, x, z));
// il confine: un rettangolo dagli angoli tondi
const bordo = (x, z) => {
  const a = Math.abs(x + 71) - 261,
    b = Math.abs(z) - 232;
  return Math.hypot(Math.max(a, 0), Math.max(b, 0)) + Math.min(Math.max(a, b), 0) - 60;
};
const stradaD = (x, z) => {
  let d = 1e9;
  for (const s of STRADE) d = Math.min(d, seg(s[0], s[1], s[2], s[3], x, z) - s[4]);
  return d;
};
const paeseD = (x, z) => {
  let d = 1e9;
  for (const k in C) d = Math.min(d, Math.hypot(x - C[k][0], z - C[k][1]));
  return d;
};
// quanto manca al limite di dove si cammina (negativo: si cammina); in barca vale il lago
function sdf(x, z, barca) {
  if (barca) return Math.max(ell(LAGO, x, z) + 2.6, ISOLA[2] + 2.6 - Math.hypot(x - ISOLA[0], z - ISOLA[1]));
  let d = bordo(x, z);
  for (const k in C) {
    const c = C[k],
      q = R + 0.4 - Math.hypot(x - c[0], z - c[1]);
    if (q < -9) continue;
    let t = q;
    for (const [a] of PORTE[k]) t = Math.min(t, seg(c[0] + Math.sin(a) * 17, c[1] + Math.cos(a) * 17, c[0] + Math.sin(a) * 24, c[1] + Math.cos(a) * 24, x, z) - 2.2);
    d = Math.max(d, t);
  }
  let w = 0.7 - acquaD(x, z);
  if (w > -6) {
    for (const b of PONTI) w = Math.min(w, seg(...b.a, ...b.b, x, z) - b.w);
    for (const b of MOLI) w = Math.min(w, seg(...b.a, ...b.b, x, z) - b.w);
  }
  return Math.max(d, w);
}

/* ---------- Terreno ---------- */
const [SMx, SMz] = C.sacromonte,
  [JEx, JEz] = C.jerago;
const colli = (x, z) => {
  const f = fbm(x * 0.013 + 31, z * 0.013 + 8, 3);
  return Math.max(0, f - 0.2) * 17 + smooth(-60, -270, z) * 7 + 30 * smooth(152, 21, Math.hypot(x - SMx, z - SMz)) + 7 * smooth(74, 19, Math.hypot(x - JEx, z - JEz)) + 9 * smooth(52, 8, Math.hypot(x + 236, z + 197));
};
const quota = {};
function altezza(x, z) {
  const dw = acquaD(x, z);
  let h = colli(x, z);
  for (const k in C) {
    const d = Math.hypot(x - C[k][0], z - C[k][1]);
    if (d < 40) h = lerp(h, (quota[k] ??= colli(...C[k])), smooth(38, 21, d));
  }
  h = 0.75 + h * smooth(3, 44, dw);
  const b = bordo(x, z);
  if (b > 0) {
    // oltre il confine: monti a nord e a est, colline a sud, il Lago Maggiore a ovest
    const o = smooth(-250, -378, x),
      n = fbm(x * 0.03 + 5, z * 0.03, 3);
    h = lerp(h + smooth(0, 58, b) * (6 + smooth(80, -280, z) * 22) * (0.4 + n), -4.5, o * smooth(0, 9, b));
  }
  return dw < 3 ? lerp(h, -4.2, smooth(3, -4, dw)) : h;
}
// ponti e moli si aggiungono al terreno
function sopra(x, z, h) {
  for (const L of [PONTI, MOLI])
    for (const b of L) {
      const dx = b.b[0] - b.a[0],
        dz = b.b[1] - b.a[1],
        q = dx * dx + dz * dz,
        t = ((x - b.a[0]) * dx + (z - b.a[1]) * dz) / q;
      if (t < -0.02 || t > 1.02 || Math.abs((x - b.a[0]) * dz - (z - b.a[1]) * dx) / Math.sqrt(q) > b.w + 0.4) continue;
      h = Math.max(h, b.y + b.su * (1 - (2 * t - 1) ** 2));
    }
  return h;
}
const boscoD = (x, z) => fbm(x * 0.017 + 71, z * 0.017 + 13, 3) + 0.24 * smooth(58, 12, Math.hypot(x + 84, z - 84)) + 0.07 * smooth(-120, -260, z) - 0.1 * smooth(140, 220, z);
// i campi: ogni podere ha la sua coltura
const POD = 46;
function campo(x, z) {
  const i = Math.floor(x / POD),
    j = Math.floor(z / POD);
  let d = 1e9,
    d2 = 1e9,
    t = 0;
  for (let a = -1; a < 2; a++)
    for (let b = -1; b < 2; b++) {
      const u = i + a,
        v = j + b,
        px = (u + 0.2 + 0.6 * noise(u * 7.13 + 0.5, v * 3.7 + 0.5)) * POD,
        pz = (v + 0.2 + 0.6 * noise(u * 2.9 + 90.5, v * 5.3 + 0.5)) * POD,
        q = Math.abs(x - px) + Math.abs(z - pz) * 1.1;
      if (q < d) [d2, d, t] = [d, q, noise(u * 13.7 + 0.5, v * 17.3 + 40.5)];
      else if (q < d2) d2 = q;
    }
  return [t, d2 - d];
}
// 0 prato, 1 grano, 2 mais, 3 terra arata, 4 prato in fiore, 5 brughiera, 6 bosco, 7 canne
function suolo(x, z) {
  const w = acquaD(x, z);
  if (w < 6 && (ell(STAGNO, x, z) < 9 || (lagoD(x, z) < 5 && noise(x * 0.08, z * 0.08) > 0.45))) return 7;
  if (bordo(x, z) > -3) return 6;
  if (boscoD(x, z) > 0.56) return 6;
  if (z + 26 * fbm(x * 0.03, z * 0.03, 2) > 146 && x < 24 && fbm(x * 0.02 + 5, z * 0.02 + 5, 2) > 0.3) return 5;
  if (w < 9 || paeseD(x, z) < 34 || Math.hypot(x - SMx, z - SMz) < 110) return 0;
  for (const k in LUOGHI) if (Math.hypot(x - LUOGHI[k].p[0], z - LUOGHI[k].p[1]) < 22) return 0;
  const [t, e] = campo(x, z);
  if (e < 5) return 0;
  return t < 0.3 ? 1 : t < 0.44 ? 2 : t < 0.55 ? 3 : t < 0.72 ? 4 : 0;
}
const TINTE = (Z, d) => [Z.ground, d ? '#d8b850' : '#c49a48', d ? '#6f9438' : '#66803a', d ? '#8f6f50' : '#6f5a44', d ? '#92a84c' : '#8a9650', d ? '#a87a94' : '#8a6478', d ? '#5a7a38' : '#54663a', d ? '#8a9a58' : '#76804e'].map(col);

LAY.provincia = {
  shapes: STRADE,
  paved: [],
  dirt: [],
  S: { spawn: PORTE.varese.map(([a, x, z]) => [x + Math.sin(a) * 5, z + Math.cos(a) * 5, a])[0], hub: [0, 0] },
  campo: { x0: -462, x1: 322, z0: -350, z1: 352, st: 2.4, sdf, altezza, sopra, acquaD, bordo, suolo },
};

/* ---------- Pezzi ---------- */
const BAR = '#c8443a';
// arco d'ingresso di un paese, con il nome sulle due facce
export function porta(w, k, x, z, ry, testo, o = {}) {
  const y = w.height(x, z),
    c = o.c || '#d8c8a8',
    c2 = o.c2 || '#a84c34';
  k.at(x, y, z, ry, () => {
    for (const s of [-1, 1]) {
      k.box(1.3, 0.7, 1.3, s * 3.3, -0.4, 0, { c: '#8a8078', p: 1 }).box(1.05, 5, 1.05, s * 3.3, 0, 0, { c, p: 1 }).box(1.35, 0.28, 1.35, s * 3.3, 4.7, 0, { c: '#efe6d2' });
      k.cyl(0, 0.78, 0.9, s * 3.3, 4.98, 0, { c: c2, p: 3, s: 4, ry: Math.PI / 4 }).sph(0.12, s * 3.3, 5.95, 0, { c: '#e6c15a' });
      k.box(0.3, 0.42, 0.3, s * 2.55, 3.1, 0, { c: w.Z.day ? '#f0e8d0' : '#ffc060', e: w.Z.day ? 0.1 : 2.2 }).box(0.36, 0.07, 0.36, s * 2.55, 3.52, 0, { c: '#2b2628' });
      if (!w.Z.day) w.lamps.push([x + Math.cos(ry) * s * 2.5, y + 3.2, z - Math.sin(ry) * s * 2.5, '#ffc060']);
    }
    k.box(5.6, 0.32, 0.5, 0, 4.1, 0, { c: '#5a3a28', p: 2 }).roof(6.2, 0.55, 1.1, 0, 5.3, 0, { c: c2 });
    insegna(w, k, 0, 4.86, 0.32, 5, 0.86, testo, { sfondo: '#5a1c12', c: '#f6e4bc' });
    k.at(0, 0, 0, Math.PI, () => insegna(w, k, 0, 4.86, 0.32, 5, 0.86, o.dietro || testo, { sfondo: '#5a1c12', c: '#f6e4bc' }));
  });
  for (const s of [-1, 1]) w.prop(x + Math.cos(ry) * s * 3.3, z - Math.sin(ry) * s * 3.3, 0.8);
}
// palo con le frecce: ogni freccia punta davvero verso il paese
function cartello(w, k, x, z, dove) {
  const y = w.height(x, z);
  k.at(x, y, z, 0, () => k.cyl(0.09, 0.12, 3.5, 0, 0, 0, { c: '#4a3222', p: 2, s: 7 }).cyl(0, 0.17, 0.2, 0, 3.5, 0, { c: '#a84c34', s: 7 }));
  dove.forEach((d, i) => {
    const a = Math.atan2(C[d][0] - x, C[d][1] - z);
    // la tavola guarda di lato, la punta verso il paese
    k.at(x, y + 3.05 - i * 0.52, z, a - Math.PI / 2, () => {
      k.box(2.1, 0.42, 0.07, 1.05, -0.21, 0, { c: '#e8d8b0', p: 2 }).cyl(0.297, 0.297, 0.07, 2.1, 0, 0, { c: '#e8d8b0', rx: 1.57, mid: 1, s: 4 });
      insegna(w, k, 1.08, 0, 0.045, 1.8, 0.34, NOMI[d], { sfondo: '#e8d8b0', c: '#5a1c12', bordo: 0, telaio: '#e8d8b0' });
      k.at(0, 0, 0, Math.PI, () => insegna(w, k, -1.08, 0, 0.045, 1.8, 0.34, NOMI[d], { sfondo: '#e8d8b0', c: '#5a1c12', bordo: 0, telaio: '#e8d8b0' }));
    });
  });
  w.prop(x, z, 0.35);
}
const staccio = (w, k, x0, z0, x1, z1, c = '#7a5a40') => {
  const l = Math.hypot(x1 - x0, z1 - z0),
    n = Math.max(1, Math.round(l / 2.6)),
    a = Math.atan2(x1 - x0, z1 - z0);
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n,
      x = lerp(x0, x1, t),
      z = lerp(z0, z1, t),
      p = w.height(lerp(x0, x1, i / n), lerp(z0, z1, i / n)),
      q = w.height(lerp(x0, x1, (i + 1) / n), lerp(z0, z1, (i + 1) / n));
    k.at(x, (p + q) / 2, z, a, () => {
      k.box(0.12, 1.15, 0.12, 0, -0.1, -l / n / 2, { c, p: 2 });
      for (const h of [0.45, 0.85]) k.box(0.07, 0.12, l / n + 0.05, 0, h, 0, { c, p: 2, rx: Math.atan2(p - q, l / n) });
    });
    w.prop(x, z, 0.75);
    w.prop(lerp(x0, x1, i / n), lerp(z0, z1, i / n), 0.6);
  }
};
const ballaTonda = (w, k, x, z, a = 0) => {
  k.at(x, w.height(x, z), z, a, () => k.cyl(0.85, 0.85, 1.25, 0, 0.85, 0, { c: '#d9b458', rz: 1.57, mid: 1, p: 5, s: 14 }).tor(0.86, 0.03, 0.3, 0.85, 0, { c: '#b08a3a', ry: 1.57, s: 14 }).tor(0.86, 0.03, -0.3, 0.85, 0, { c: '#b08a3a', ry: 1.57, s: 14 }));
  w.prop(x, z, 0.95);
};
// cascina: casa, portico col fienile, aia
function cascina(w, k, x, z, ry, o = {}) {
  const y = w.height(x, z) - 0.2;
  k.at(x, y, z, ry, () => {
    k.at(-6, 0, 0, 0, () => casa(w, k, 9, 7, 5.6, HOUSES.jerago));
    k.box(9, 0.3, 7, 3.6, -0.15, 0, { c: '#8a8078', p: 1 }).box(9, 5.4, 0.5, 3.6, 0, -3.3, { c: '#b89a74', p: 1 });
    for (let i = 0; i < 4; i++) k.box(0.62, 4.6, 0.62, -0.6 + i * 2.85, 0, 3.1, { c: '#a8603f', p: 1 });
    k.box(9.4, 0.24, 7, 3.6, 2.7, 0, { c: '#6a4630', p: 2 }).box(9.4, 0.35, 0.4, 3.6, 4.6, 3.1, { c: '#5a3a28', p: 2 });
    for (let i = 0; i < 5; i++) k.sph(0.95, 0.2 + i * 1.7, 3.35, 0.6 + (i % 2) * 0.7, { c: '#d9b458', p: 5, ky: 0.72, s: 9 });
    k.at(3.6, 5, 0, Math.PI / 2, () => k.roof(9, 2.3, 10.2, 0, 0, 0, { c: '#a84c34' }));
    k.box(2.6, 0.5, 0.9, 1.6, 0, 2.2, { c: '#7a5638', p: 2 }).box(2.4, 0.16, 0.7, 1.6, 0.42, 2.2, { c: '#8fc0d0' });
  });
  const f = (u, v) => [x + Math.cos(ry) * u + Math.sin(ry) * v, z - Math.sin(ry) * u + Math.cos(ry) * v];
  for (const [u, v, r] of [[-7.5, 0, 4], [-4.4, 0, 4], [0.5, -2.6, 2.4], [4, -2.6, 2.4], [7, -2.6, 2.4], [3.6, 1.2, 2.6], [6.6, 1.2, 2.2], [0.6, 1.4, 2.2]]) w.prop(...f(u, v), r);
  if (o.balle !== 0) for (const [u, v] of [[11, 3], [12.4, 4.6], [11.4, 6.4]]) ballaTonda(w, k, ...f(u, v), u);
  return f;
}
function ponte(w, k, b) {
  const [ax, az] = b.a,
    dx = b.b[0] - ax,
    dz = b.b[1] - az,
    L = Math.hypot(dx, dz),
    ry = Math.atan2(dx, dz),
    n = 14,
    P = t => b.y + b.su * (1 - (2 * t - 1) ** 2),
    c = b.legno ? '#7a5638' : '#b8a88c',
    p = b.legno ? 2 : 1;
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n,
      y = (P(i / n) + P((i + 1) / n)) / 2,
      rx = Math.atan2(P(i / n) - P((i + 1) / n), L / n);
    k.at(ax + dx * t, y, az + dz * t, ry, () => {
      k.box(b.w * 2 + 0.3, b.legno ? 0.16 : 0.5, L / n + 0.08, 0, b.legno ? -0.16 : -0.5, 0, { c, p, rx });
      for (const s of [-1, 1])
        if (b.legno) k.box(0.1, 1, 0.1, s * (b.w + 0.05), 0, 0, { c: '#5a3a28', p: 2 }).box(0.08, 0.1, L / n + 0.05, s * (b.w + 0.05), 0.95, 0, { c: '#5a3a28', p: 2, rx }).box(0.08, 0.08, L / n + 0.05, s * (b.w + 0.05), 0.5, 0, { c: '#5a3a28', p: 2, rx });
        else k.box(0.42, 0.95, L / n + 0.08, s * (b.w + 0.1), -0.2, 0, { c: '#a89878', p: 1, rx }).box(0.56, 0.14, L / n + 0.08, s * (b.w + 0.1), 0.74, 0, { c: '#d8ccb4', rx });
    });
  }
  // pile e archi
  if (b.legno) for (const t of [0.3, 0.5, 0.7]) k.at(ax + dx * t, -4, az + dz * t, ry, () => [-1, 1].forEach(s => k.cyl(0.15, 0.18, 4 + P(t), s * b.w * 0.8, 0, 0, { c: '#5a3a28', p: 2, s: 7 })));
  else
    for (const t of [0.29, 0.71])
      k.at(ax + dx * t, -5, az + dz * t, ry, () => k.box(b.w * 2 + 1, 5 + P(t) - 0.4, 1.5, 0, 0, 0, { c: '#a89878', p: 1 }).cyl(1.3, 1.3, 1.6 + 5 - 2, b.w + 0.9, 0, 0, { c: '#a89878', p: 1, s: 3 }).cyl(1.3, 1.3, 3.6 + 1, -b.w - 0.9, 0, 0, { c: '#a89878', p: 1, s: 3, ry: Math.PI }));
  if (!b.legno) for (const [t, s] of [[0, 1], [0, -1], [1, 1], [1, -1]]) w.lamp(k, ax + dx * t + Math.cos(ry) * s * (b.w + 0.9), az + dz * t - Math.sin(ry) * s * (b.w + 0.9));
}
function molo(k, b) {
  const dx = b.b[0] - b.a[0],
    dz = b.b[1] - b.a[1],
    L = Math.hypot(dx, dz),
    ry = Math.atan2(dx, dz),
    n = Math.round(L / 0.55);
  for (let i = 0; i < n; i++) k.at(b.a[0] + (dx * (i + 0.5)) / n, b.y - 0.12, b.a[1] + (dz * (i + 0.5)) / n, ry, () => k.box(b.w * 2, 0.11, L / n - 0.05, 0, 0, 0, { c: i % 3 ? '#8a6a4a' : '#7a5a3c', p: 2 }));
  for (let i = 0; i <= 3; i++) k.at(b.a[0] + (dx * i) / 3, -3.5, b.a[1] + (dz * i) / 3, ry, () => [-1, 1].forEach(s => k.cyl(0.13, 0.15, 4.35, s * (b.w - 0.1), 0, 0, { c: '#5a4030', p: 2, s: 7 })));
}

/* ---------- I paesi visti da fuori ---------- */
const CENTRO = {
  varese(w, k, x, z) {
    campanile(w, k, x, z, 19, 1.05, '#d8b088', '#efe0c4', { cupola: 1 });
    k.at(x + 6, w.height(x, z), z + 5, 0.4, () => k.box(9, 7, 6, 0, 0, 0, { c: '#e8c98a' }).box(9.4, 0.3, 6.4, 0, 7, 0, { c: '#efe6d2' }).at(0, 7.2, 0, Math.PI / 2, () => k.roof(7, 1.9, 10, 0, 0, 0, { c: '#a84c34' })));
  },
  vedano(w, k, x, z) {
    campanile(w, k, x + 3, z, 12, 0.85, '#e0cca4', '#c8a880');
    k.at(x - 4, w.height(x, z), z, 0.2, () => facciata(w, k, 8, 7, { c: '#efe4cc', ph: 2.8, pg: 1.4 }) || k.box(7.4, 6.6, 9, 0, 0, -5, { c: '#e6d3a8' }).roof(8.2, 2.6, 9.6, 0, 6.6, -5, { c: '#a84c34' }));
  },
  castiglione(w, k, x, z) {
    campanile(w, k, x + 4, z - 3, 14, 0.85, '#b06a4a', '#e0c498', { p: 1 });
    k.at(x - 4, w.height(x, z), z + 1, -0.5, () => facciata(w, k, 9, 9, { c: '#b06a4a', c2: '#e0c498', p: 1, ph: 3.2, pg: 1.6 }) || k.box(8.4, 8.6, 9, 0, 0, -5, { c: '#a8603f', p: 1 }).roof(9.2, 3, 9.6, 0, 8.6, -5, { c: '#9a4632' }));
  },
  jerago(w, k, x, z) {
    k.at(x, w.height(x, z), z, 0.3, () => {
      const c = '#b8a084';
      for (const [u, v, h] of [[-6, -6, 12], [6, -6, 10], [6, 6, 11], [-6, 6, 16]]) {
        k.cyl(2, 2.3, h, u, -0.5, v, { c, p: 1, s: 14 }).cyl(2.5, 2.1, 0.9, u, h - 0.6, v, { c: '#a08a70', p: 1, s: 14 });
        for (let i = 0; i < 8; i++) k.box(0.8, 0.9, 0.5, u + Math.sin((i * TAU) / 8) * 2.2, h + 0.3, v + Math.cos((i * TAU) / 8) * 2.2, { c, p: 1, ry: (i * TAU) / 8 });
        k.box(0.5, 1.1, 0.3, u, h * 0.6, v + 2, { c: w.Z.day ? '#4a4038' : '#ffb850', e: w.Z.day ? 0 : 1.4 });
      }
      for (let i = 0; i < 4; i++)
        k.at(0, 0, 0, (i * Math.PI) / 2, () => {
          k.box(11, 7, 1.2, 0, -0.5, 6, { c, p: 1 });
          for (let q = 0; q < 6; q++) k.box(0.9, 0.8, 1.2, -4.5 + q * 1.8, 6.5, 6, { c, p: 1 });
        });
      k.box(8, 8.4, 8, 0, 0, 0, { c: '#a89074', p: 1 }).cyl(0, 6, 3, 0, 8.4, 0, { c: '#9c4a36', p: 3, s: 4, ry: Math.PI / 4 });
      k.box(0.08, 3.4, 0.08, -6, 16, 6, { c: '#3a2f2a' }).box(1.7, 1, 0.05, -5.1, 18.2, 6, { c: BAR });
    });
  },
  gallarate(w, k, x, z) {
    k.at(x - 2, w.height(x, z), z, 0.1, () => {
      facciata(w, k, 11, 10, { c: '#e8d8b8', ph: 3.6, pg: 1.8 });
      k.box(10.4, 9.4, 9, 0, 0, -5, { c: '#d8c49c' }).roof(11, 3, 9.6, 0, 9.4, -5, { c: '#a84c34' });
      k.cyl(4.6, 4.9, 5, 0, 9, -7, { c: '#e0cca8', s: 12 }).dome(4.8, 0, 14, -7, { c: '#6f9a8a', ky: 1.1 }).cyl(0.9, 1, 1.8, 0, 19, -7, { c: '#e0cca8', s: 8 }).cyl(0, 1.1, 1.2, 0, 20.8, -7, { c: '#6f9a8a', s: 8 });
      for (let i = 0; i < 8; i++) k.at(0, 10.4, -7, (i * TAU) / 8, () => k.box(0.9, 2.2, 0.2, 0, 0, 4.7, { c: w.Z.day ? '#5f7f98' : '#ffc060', e: w.Z.day ? 0 : 1.3 }));
    });
    campanile(w, k, x + 8, z + 2, 13, 0.8, '#b06a4a', '#e0c498', { p: 1 });
  },
  samarate(w, k, x, z) {
    k.at(x, w.height(x, z), z, 0.25, () => {
      k.box(16, 5.4, 11, 0, 0, 0, { c: '#a85a42', p: 1 });
      for (let i = 0; i < 4; i++) k.at(0, 5.4, -4.1 + i * 2.75, 0, () => k.box(16.2, 0.2, 2.9, 0, 0.8, 0, { c: '#6a7074', rx: 0.55, p: 4 }).box(16, 1.5, 0.15, 0, 0, 1.3, { c: w.Z.day ? '#8ab0c4' : '#ffb060', e: w.Z.day ? 0.1 : 1.2 }));
      for (const [u, h] of [[-9.6, 17], [9.4, 13]]) k.cyl(0.75, 1.2, h, u, 0, 2, { c: '#a85a42', p: 1, s: 14 }).cyl(1, 0.8, 0.8, u, h - 0.8, 2, { c: '#6a3a2c', s: 14 }).cyl(0.95, 0.98, 0.7, u, h * 0.7, 2, { c: '#efe6d2', s: 14 });
      // ingranaggio, insegna del paese
      k.cyl(1.9, 1.9, 0.3, 0, 6.6, 5.9, { c: '#c9973a', rx: 1.57, mid: 1, s: 20, p: 4 }).cyl(0.7, 0.7, 0.36, 0, 6.6, 5.9, { c: '#3a2f2a', rx: 1.57, mid: 1, s: 14 });
      for (let i = 0; i < 10; i++) k.at(0, 6.6, 5.9, 0, () => k.box(0.55, 0.6, 0.3, 0, 1.75, 0, { c: '#c9973a', p: 4 }), 0, (i * TAU) / 10);
    });
    const y = w.height(x, z);
    w.fumo = [[x - 9.6 * Math.cos(0.25) + 2 * Math.sin(0.25), y + 17.4, z + 9.6 * Math.sin(0.25) + 2 * Math.cos(0.25)]];
  },
  sacromonte(w, k, x, z) {
    k.at(x, w.height(x, z), z, 0.5, () => {
      facciata(w, k, 10, 9, { c: '#efe2c8', ph: 3.4, pg: 1.7, vetro: '#d8a0ff' });
      k.box(9.4, 8.4, 11, 0, 0, -6, { c: '#e6d0a4' }).roof(10, 2.8, 11.4, 0, 8.4, -6, { c: '#a84c34' }).cyl(3.6, 3.8, 4, 0, 9, -8, { c: '#efe2c8', s: 8 }).cyl(0, 4.2, 3.4, 0, 13, -8, { c: '#a84c34', p: 3, s: 8 });
    });
    campanile(w, k, x + 7, z + 2, 15, 0.9, '#d8c0a0', '#efe2c8', { cupola: 1 });
  },
  daverio(w, k, x, z) {
    campanile(w, k, x + 5, z - 4, 13, 0.85, '#f0dcae', '#e8bc90');
    k.at(x + 1, w.height(x, z), z - 1, 0.8, () => facciata(w, k, 8.4, 7.6, { c: '#f4e8d0', ph: 3, pg: 1.5 }) || k.box(7.8, 7, 9, 0, 0, -5, { c: '#f0dcae' }).roof(8.6, 2.6, 9.6, 0, 7, -5, { c: '#a84c34' }));
    // la villa bianca e i suoi cedri
    k.at(x - 8, w.height(x, z), z + 4, -1.1, () => {
      k.box(9, 6.6, 6, 0, 0, 0, { c: '#f8f2e4' }).box(9.6, 0.35, 6.6, 0, 6.6, 0, { c: '#e8dcc4' }).at(0, 6.9, 0, Math.PI / 2, () => k.roof(6.8, 1.6, 9.6, 0, 0, 0, { c: '#9c5a44' }));
      for (let i = 0; i < 5; i++) for (const h of [0.8, 3.7]) k.box(0.95, 1.8, 0.1, -3.4 + i * 1.7, h, 3.02, { c: w.Z.day ? '#5f7f98' : '#ffc060', e: w.Z.day ? 0.05 : 1.3 });
    });
  },
};
function paese(w, k, id) {
  const [x, z] = C[id],
    r = rng(id.length * 77 + id.charCodeAt(1)),
    H = HOUSES[id],
    P = PORTE[id];
  CENTRO[id](w, k, x, z);
  const r0 = w.r;
  w.r = r;
  for (const [D, n, dietro] of [[R - 4.6, 11, 0], [R - 11.4, 6, 1]])
    for (let i = 0; i < n; i++) {
      const a = P[0][0] + ((i + (dietro ? 0.5 : 0)) * TAU) / n;
      if (P.some(p => Math.abs(angDiff(p[0], a)) < (dietro ? 0.4 : 0.42))) continue;
      const u = x + Math.sin(a) * D,
        v = z + Math.cos(a) * D;
      if (dietro && ['jerago', 'samarate', 'gallarate'].includes(id)) continue;
      k.at(u, w.height(u, v) - 0.3, v, a, () => casa(w, k, dietro ? 6.6 : 7.4, 5.6, (4.9 + r() * 2.2) * Math.min(1.15, H.tall), H, dietro));
    }
  w.r = r0;
  // mura basse fra la porta e le case
  for (const [a, px, pz] of P) {
    porta(w, k, px, pz, a, NOMI[id]);
    for (const s of [-1, 1]) {
      const b = a + s * 0.33;
      k.at(x + Math.sin(b) * (R - 1), w.height(px, pz) - 0.4, z + Math.cos(b) * (R - 1), b, () => k.box(4.6, 3.1, 0.8, 0, 0, 0, { c: '#b0a084', p: 1 }).box(4.8, 0.2, 1, 0, 3.1, 0, { c: '#a84c34' }));
      w.lamp(k, x + Math.sin(a) * (R + 5) + Math.cos(a) * s * 4.2, z + Math.cos(a) * (R + 5) - Math.sin(a) * s * 4.2);
    }
  }
}

/* ---------- La campagna ---------- */
LAND.provincia = (w, k) => {
  const r = w.r,
    day = w.Z.day;
  k.lontano = 1e9;
  for (const id in C) paese(w, k, id);
  for (const b of PONTI) ponte(w, k, b);
  for (const b of MOLI) molo(k, b);
  // incroci
  cartello(w, k, -30, -44, ['varese', 'jerago', 'daverio']);
  cartello(w, k, -51, -134, ['vedano', 'jerago', 'sacromonte', 'daverio']);
  cartello(w, k, -158, -52, ['daverio', 'varese']);
  cartello(w, k, 177, -14, ['castiglione', 'vedano']);
  cartello(w, k, 28, 92, ['jerago', 'castiglione', 'varese']);
  cartello(w, k, -50, 234, ['samarate', 'gallarate']);
  cartello(w, k, -198, 47, ['samarate', 'daverio']);

  // la cascina dei cavalli e altre tre lungo le strade
  cascina(w, k, 34, -181, 0.1);
  staccio(w, k, 6, -168, 6, -186);
  staccio(w, k, 6, -186, 20, -196);
  staccio(w, k, 6, -168, 17, -162);
  cascina(w, k, -100, -72, 0.9);
  cascina(w, k, 62, 48, -1.2);
  cascina(w, k, -112, 140, 1.9);
  for (const [x, z] of [[-70, -88], [-62, -80], [38, 20], [46, 26], [-20, 116], [-28, 124], [150, 100], [158, 106], [-150, 40], [120, -160], [128, -152]]) if (stradaD(x, z) > 2 && acquaD(x, z) > 4) ballaTonda(w, k, x, z, x);

  // la Grande Quercia
  {
    const [x, z] = LUOGHI.quercia.p;
    k.at(x, w.height(x, z) - 0.2, z, 0, () => {
      k.cyl(0.95, 1.7, 6, 0, 0, 0, { c: '#5a4030', p: 2, s: 11 });
      for (let i = 0; i < 7; i++) {
        const a = (i * TAU) / 7;
        k.cyl(0.18, 0.5, 5, Math.sin(a) * 2, 6.2, Math.cos(a) * 2, { c: '#5a4030', p: 2, s: 7, mid: 1, rx: Math.cos(a) * 0.9, rz: -Math.sin(a) * 0.9 }).cyl(0.1, 0.55, 2, Math.sin(a) * 1.6, 0.1, Math.cos(a) * 1.6, { c: '#5a4030', p: 2, s: 6, mid: 1, rx: Math.cos(a) * -1.1, rz: Math.sin(a) * 1.1 });
        k.sph(2.7 + (i % 3) * 0.4, Math.sin(a) * 4, 8 + (i % 2) * 1.3, Math.cos(a) * 4, { c: i % 2 ? '#5f8440' : '#7a9448', p: 5, ky: 0.78, s: 12 });
      }
      k.sph(3.6, 0, 10.4, 0, { c: '#6f8f42', p: 5, ky: 0.8, s: 13 });
      k.tor(2.7, 0.22, 0, 0.55, 0, { c: '#7a5638', rx: 1.57, p: 2, s: 24 });
    });
    w.prop(x, z, 1.9);
  }
  // il mulino, con la ruota che gira
  {
    const x = 95.5,
      z = 14,
      y = w.height(90, z);
    k.at(89, y - 0.2, z + 1, Math.PI / 2, () => casa(w, k, 8, 7, 5.8, { ...HOUSES.castiglione, sasso: 1, cotto: 0 }));
    w.prop(87.5, z - 1, 3.6);
    w.prop(87.5, z + 3, 3.6);
    w.prop(91, z + 1, 3.6);
    const q = new Kit();
    q.tor(2.5, 0.16, 0, 0, 0.45, { c: '#5a3a28', p: 2, s: 22 }).tor(2.5, 0.16, 0, 0, -0.45, { c: '#5a3a28', p: 2, s: 22 }).cyl(0.28, 0.28, 3.2, 0, 0, -0.9, { c: '#3a2f2a', rx: 1.57, mid: 1 });
    for (let i = 0; i < 12; i++) q.at(0, 0, 0, 0, () => q.box(0.7, 0.09, 1.1, 0, 2.3, 0, { c: '#7a5638', p: 2 }).box(0.11, 2.5, 0.11, 0, 0, i % 2 ? 0.45 : -0.45, { c: '#6a4630', p: 2 }), 0, (i * TAU) / 12);
    const m = q.mesh();
    m.position.set(x, 0.35, z);
    m.rotation.y = Math.PI / 2;
    w.g.add(m);
    const asse = new THREE.Group();
    asse.position.copy(m.position);
    asse.rotation.y = Math.PI / 2;
    m.position.set(0, 0, 0);
    m.rotation.set(0, 0, 0);
    asse.add(m);
    w.g.add(asse);
    // col tempo fermo gira mezzo giro avanti e mezzo indietro
    let t0 = 0;
    w.anims.push(dt => {
      t0 += dt;
      m.rotation.z = day ? t0 * 0.7 : Math.sin(t0 * 0.6) * 0.8;
    });
    w.fonti.push([x + 0.6, 0.2, z + 1.6], [x + 0.6, -1, z - 1.6]);
  }
  // il campo di volo
  {
    const [x, z] = LUOGHI.volo.p,
      y = w.height(x, z);
    k.at(x + 2, w.height(x + 2, z - 13) - 0.2, z - 13, 0, () => {
      k.box(13, 5, 9, 0, 0, 0, { c: '#8a9298', p: 4 }).cyl(4.5, 4.5, 13, 0, 4.6, 0, { c: '#a84c34', rz: 1.57, mid: 1, s: 18, p: 4 }).box(9, 4.2, 0.2, 0, 0, 4.45, { c: '#3a3f46' });
      insegna(w, k, 0, 5.6, 4.7, 7, 1, 'Campo di volo', { sfondo: '#23405a', c: '#f4ecd8' });
    });
    for (const u of [-4, 0, 4]) w.prop(x + 2 + u, z - 13, 4.6);
    k.at(x + 5, y, z + 2, -0.7, () => {
      const c = '#c8443a';
      k.cyl(0.62, 0.3, 5.6, 0, 1.35, -0.7, { c, rx: 1.4, mid: 1, s: 12 }).cyl(0.66, 0.66, 0.6, 0, 1.75, 2.1, { c: '#e8dcc4', rx: 1.4, mid: 1, s: 14 }).cyl(0.13, 0.2, 0.4, 0, 1.85, 2.5, { c: '#3a3f46', rx: 1.4, mid: 1 }).box(0.16, 2.5, 0.07, 0, 0.62, 2.62, { c: '#7a5230', rz: 0.5, p: 2 });
      for (const h of [1.05, 2.75]) k.box(8.4, 0.12, 1.35, 0, h, 1.1, { c: '#f0e2c0' }).box(1.4, 0.13, 1.36, 0, h, 1.1, { c });
      for (const s of [-1, 1]) {
        for (const u of [1.5, 3.6]) for (const v of [0.6, 1.6]) k.box(0.07, 1.7, 0.07, s * u, 1.1, v, { c: '#5a3a28' });
        k.cyl(0.42, 0.42, 0.16, s * 0.95, 0.42, 1.5, { c: '#23262c', rz: 1.57, mid: 1, s: 16 }).box(0.08, 0.9, 0.08, s * 0.6, 0.45, 1.5, { c: '#5a3a28', rz: s * 0.7 }).cyl(0.5, 0.5, 0.03, s * 3.4, 2.89, 1.1, { c: '#3a9a5a', s: 16 }).cyl(0.34, 0.34, 0.04, s * 3.4, 2.89, 1.1, { c: '#f4f0e4', s: 16 });
      }
      k.box(2.6, 0.08, 0.8, 0, 1.15, -3.2, { c: '#f0e2c0' }).box(0.08, 1.2, 0.9, 0, 1.2, -3.3, { c }).cyl(0.42, 0.42, 0.3, 0, 1.95, 0.1, { c: '#2a1f18', s: 14 }).box(0.6, 0.35, 0.04, 0, 2.1, 0.5, { c: '#a8d0e0', rx: -0.4, e: 0.2 });
    });
    w.prop(x + 5, z + 2, 2.6);
    k.at(x - 9, w.height(x - 9, z + 4), z + 4, 0.6, () => k.cyl(0.06, 0.09, 5, 0, 0, 0, { c: '#e8e0d0', s: 7 }).cyl(0.42, 0.18, 2, 0.95, 4.8, 0, { c: '#ff8a3a', rz: -1.45, mid: 1, s: 12, open: 1 }).cyl(0.36, 0.3, 0.5, 0.9, 4.8, 0, { c: '#f4f0e4', rz: -1.45, mid: 1, s: 12 }));
    w.prop(x - 9, z + 4, 0.3);
  }
  // l'isolino: capanna su palafitte
  k.at(-299, 0.4, -70, 0.6, () => {
    for (const [u, v] of [[-2, -1.6], [2, -1.6], [-2, 1.6], [2, 1.6], [0, -1.6], [0, 1.6]]) k.cyl(0.13, 0.15, 3.4, u, -1.6, v, { c: '#5a4030', p: 2, s: 7 });
    k.box(5, 0.18, 4.2, 0, 1.5, 0, { c: '#7a5a3c', p: 2 }).box(3.8, 1.9, 3, 0, 1.68, 0, { c: '#9a7a4a', p: 5 }).roof(5.2, 2.2, 4.4, 0, 3.5, 0, { c: '#b89a58', p: 5 }).box(0.9, 1.5, 0.1, 0, 1.68, 1.52, { c: '#2a1f18' });
    for (let i = 0; i < 4; i++) k.box(0.9, 0.09, 0.3, 0, 0.1 + i * 0.4, 3.4 - i * 0.35, { c: '#6a4a30', p: 2 });
  });
  w.prop(-299, -70, 3);
  // il belvedere: ringhiera, panca e cannocchiale
  {
    const [x, z] = LUOGHI.belvedere.p,
      y = w.height(x - 4, z + 5);
    for (let i = 0; i < 9; i++) {
      const a = -0.9 - i * 0.16 + 0.6,
        u = x + Math.sin(a) * 8,
        v = z + Math.cos(a) * 8;
      k.at(u, w.height(u, v), v, a, () => k.box(0.14, 1.1, 0.14, 0, 0, 0, { c: '#d8ccb4' }).box(1.45, 0.12, 0.2, 0, 1.05, 0, { c: '#efe6d2' }).box(1.4, 0.08, 0.08, 0, 0.5, 0, { c: '#d8ccb4' }));
      w.prop(u, v, 0.6);
    }
    k.at(x - 3.4, y, z + 4.6, -0.8, () => k.cyl(0.05, 0.4, 1.3, 0, 0, 0, { c: '#3a3f46', s: 3 }).cyl(0.13, 0.17, 1.1, 0, 1.45, 0.1, { c: '#c9973a', rx: 1.35, mid: 1, p: 4 }));
    w.prop(x - 3.4, z + 4.6, 0.5);
  }
  // cinque cappelle sulla via del Sacro Monte
  for (const [x, z] of [[-96, -178], [-122, -200], [-148, -195], [-171, -208], [-172, -226]]) {
    const y = w.height(x, z) - 0.3;
    if (stradaD(x, z) < 1) continue;
    k.at(x, y, z, Math.atan2(-140 - x, -170 - z), () => {
      k.box(3.6, 3.4, 3.4, 0, 0, 0, { c: '#efe2c8' }).cyl(0, 3.1, 1.8, 0, 3.4, 0, { c: '#a84c34', p: 3, s: 4, ry: Math.PI / 4 }).box(1.3, 2, 0.1, 0, 0.3, 1.72, { c: day ? '#5a4a40' : '#d8a0ff', e: day ? 0 : 0.9 });
      for (const s of [-1, 1]) k.cyl(0.18, 0.2, 2.6, s * 1.35, 0.2, 2.3, { c: '#d8c0a0', s: 9 });
      k.box(3.4, 0.35, 1.3, 0, 2.8, 2.1, { c: '#e6d0a4' });
    });
    w.prop(x, z, 2.5);
  }
  // recinti e spaventapasseri ai bordi dei campi
  for (const [a, b, c, d] of [[-74, -96, -52, -100], [54, 24, 78, 18], [-34, 104, -20, 92], [140, -140, 128, -122], [-128, 160, -134, 184]]) staccio(w, k, a, b, c, d);
  for (const [x, z] of [[-66, -62], [48, 84], [150, 122], [-92, 34]]) {
    if (stradaD(x, z) < 2) continue;
    k.at(x, w.height(x, z), z, x, () => k.cyl(0.05, 0.06, 1.7, 0, 0, 0, { c: '#5a4030', s: 6 }).box(1.7, 0.08, 0.08, 0, 1.25, 0, { c: '#5a4030' }).box(0.6, 0.75, 0.3, 0, 0.75, 0, { c: '#3f6b8a' }).box(1.4, 0.2, 0.24, 0, 1.2, 0, { c: '#3f6b8a' }).sph(0.2, 0, 1.75, 0, { c: '#d9b458', p: 5 }).cyl(0.42, 0.42, 0.04, 0, 1.88, 0, { c: '#a87a3a', s: 14 }).cyl(0.14, 0.2, 0.22, 0, 1.9, 0, { c: '#a87a3a', s: 12 }));
    w.prop(x, z, 0.4);
  }

  /* boschi: poche forme ripetute, disegnate a riquadri e semplificate da lontano */
  const T = {
      n: [latif('#6f8f42', '#86a04c'), latif('#5f8440', '#7a9a48'), pioppo, cipresso, pino('#4f6a44', '#445e3c'), latif('#a8743a', '#8a7a3a'), erica, latif('#d890a8', '#e8a8bc')],
      f: null,
    },
    basso = {
      // versione lontana: due o tre volumi
      0: q => q.cyl(0.2, 0.3, 2.4, 0, 0, 0, { c: '#6a4a34', s: 4 }).sph(2, 0, 3.4, 0, { c: '#7a9848', p: 5, ky: 0.8, s: 6 }),
      1: q => q.cyl(0.2, 0.3, 2.4, 0, 0, 0, { c: '#6a4a34', s: 4 }).sph(2, 0, 3.4, 0, { c: '#6a8e44', p: 5, ky: 0.8, s: 6 }),
      2: q => q.sph(0.95, 0, 4.2, 0, { c: '#73933f', p: 5, ky: 3.6, s: 6 }),
      3: q => q.sph(0.85, 0, 3.2, 0, { c: '#3a5a3a', p: 5, ky: 3.4, s: 5 }),
      4: q => q.cyl(0.02, 1.6, 5, 0, 1.1, 0, { c: '#4a6440', p: 5, s: 6 }),
      5: q => q.cyl(0.2, 0.3, 2.4, 0, 0, 0, { c: '#6a4a34', s: 4 }).sph(2, 0, 3.4, 0, { c: '#9a773a', p: 5, ky: 0.8, s: 6 }),
      6: q => q.sph(0.8, 0, 0.2, 0, { c: '#a86088', p: 5, ky: 0.6, s: 5 }),
      7: q => q.cyl(0.2, 0.3, 2.4, 0, 0, 0, { c: '#6a4a34', s: 4 }).sph(2, 0, 3.4, 0, { c: '#e09cb2', p: 5, ky: 0.8, s: 6 }),
    },
    geo = T.n.map((f, i) => {
      const a = new Kit(),
        b = new Kit();
      f(a, rng(11 + i * 7));
      basso[i](b);
      return [a.geometry(), b.geometry()];
    }),
    Q = 96,
    celle = new Map(),
    M = new THREE.Matrix4(),
    q4 = new THREE.Quaternion(),
    su = new THREE.Vector3(0, 1, 0);
  const pianta = (i, x, z, s, tronco = 0.42) => {
    const c = Math.floor(x / Q) + ',' + Math.floor(z / Q);
    let m = celle.get(c);
    if (!m) celle.set(c, (m = { x: (Math.floor(x / Q) + 0.5) * Q, z: (Math.floor(z / Q) + 0.5) * Q, l: geo.map(() => []) }));
    m.l[i].push([x, w.height(x, z) - 0.15, z, s]);
    if (tronco && w.sdf(x, z) < 1) w.prop(x, z, tronco * s);
  };
  const vicinoA = (x, z, m) => Object.values(LUOGHI).some(l => Math.hypot(x - l.p[0], z - l.p[1]) < m) || w.cols.some(c => c.r > 0.55 && Math.hypot(x - c.x, z - c.z) < c.r + 2.6);
  const PS = 6.8;
  for (let gx = -452; gx < 312; gx += PS)
    for (let gz = -342; gz < 344; gz += PS) {
      const x = gx + r() * PS * 0.9,
        z = gz + r() * PS * 0.9,
        s = r(),
        v = r(),
        b = bordo(x, z);
      if (b > 46 || acquaD(x, z) < 2 || stradaD(x, z) < 2.2 || paeseD(x, z) < R + 6) continue;
      const t = suolo(x, z);
      if (b > -2) {
        if (x < -372 || s > 0.72) continue;
      } else if (t === 6) {
        if (s > 0.66) continue;
      } else if (t === 5) {
        if (s > 0.42) continue;
      } else if (t === 0 || t === 4) {
        if (s > 0.075) continue;
      } else continue;
      if (vicinoA(x, z, t === 6 ? 9 : 15)) continue;
      const alto = 0.8 + v * 0.75;
      let i;
      if (t === 5) i = s < 0.34 ? 6 : 4;
      else if (Math.hypot(x + 84, z - 84) < 62) i = s < 0.3 ? 5 : 0;
      else if (z < -170 || w.height(x, z) > 15) i = s < 0.4 ? 4 : (s * 50) & 1;
      else if (acquaD(x, z) < 16) i = 2;
      else if (x < -150 && z > -90 && z < 80 && s < 0.1) i = 7;
      else i = (s * 97) % 1 < 0.42 ? 0 : (s * 97) % 1 < 0.8 ? 1 : (s * 97) % 1 < 0.9 ? 3 : 5;
      pianta(i, x, z, i === 6 ? 0.8 + v * 0.6 : alto, i === 6 ? 0 : 0.42);
    }
  // filari di pioppi lungo le strade grandi
  for (const v of VIE)
    for (const s of spezza(v, 3.2)) {
      const l = Math.hypot(s[2] - s[0], s[3] - s[1]),
        nx = -(s[3] - s[1]) / l,
        nz = (s[2] - s[0]) / l;
      if ((s[0] * 7 + s[1]) % 3 < 0.7) continue;
      for (let t = 8; t < l - 6; t += 9)
        for (const e of [-1, 1]) {
          const x = s[0] + ((s[2] - s[0]) * t) / l + nx * e * 5.6,
            z = s[1] + ((s[3] - s[1]) * t) / l + nz * e * 5.6;
          if (stradaD(x, z) < 1.6 || acquaD(x, z) < 4 || paeseD(x, z) < R + 8 || vicinoA(x, z, 14)) continue;
          pianta(2, x, z, 0.85 + r() * 0.25);
        }
    }
  const celleL = [];
  for (const c of celle.values()) {
    const vic = new THREE.Group(),
      lon = new THREE.Group();
    c.l.forEach((l, i) => {
      if (!l.length) return;
      const a = new THREE.InstancedMesh(geo[i][0], envMat, l.length),
        b = new THREE.InstancedMesh(geo[i][1], envMat, l.length);
      l.forEach(([x, y, z, s], j) => {
        M.compose(new THREE.Vector3(x, y, z), q4.setFromAxisAngle(su, x * 3 + z), new THREE.Vector3(s, s, s));
        a.setMatrixAt(j, M);
        b.setMatrixAt(j, M);
      });
      a.castShadow = a.receiveShadow = b.receiveShadow = true;
      a.computeBoundingSphere();
      b.boundingSphere = a.boundingSphere;
      vic.add(a);
      lon.add(b);
    });
    lon.visible = false;
    w.g.add(vic, lon);
    celleL.push([c.x, c.z, vic, lon]);
  }
  let tc = 0;
  w.anims.push((dt, t, p, cam) => {
    if ((tc -= dt) > 0 && dt > 0) return;
    tc = 0.3;
    const o = cam?.position || p,
      vista = [230, 320, 420][w.q ?? 2],
      net = [58, 84, 118][w.q ?? 2];
    for (const [x, z, a, b] of celleL) {
      const d = Math.max(0, Math.hypot(x - o.x, z - o.z) - Q * 0.7);
      a.visible = d < net * 0.55;
      b.visible = !a.visible && d < vista;
    }
  });
  prato(w, r);

  // fumo delle ciminiere e dei camini
  w.anims.push((dt, t, p) => {
    if (!w.fx || !(dt > 0)) return;
    for (const f of w.fumo || []) if (Math.hypot(f[0] - p.x, f[2] - p.z) < 160 && Math.random() < dt * 5) w.fx.emit(f[0], f[1], f[2], '#5c5462', { n: 1, sp: 0.2, up: 1.4, life: 4, size: 1.1, g: -0.12, spread: 0.3 });
  });

  /* le Alpi, lontane */
  const m = new Kit();
  m.r = rng(9);
  for (const [n, d0, d1, h, c, neve, a0, a1] of [
    [15, 400, 450, 58, day ? '#6f9458' : '#5a5468', 0, 1.7, 4.5],
    [17, 520, 640, 170, day ? '#8aa0b8' : '#6a5a88', day ? '#ffffff' : '#f0b8a8', 1.5, 4.7],
    [9, 420, 470, 30, day ? '#7f9a60' : '#584e60', 0, -0.6, 1.4],
  ])
    for (let i = 0; i < n; i++) {
      const a = lerp(a0, a1, (i + r() * 0.6) / n),
        D = r.r(d0, d1),
        H = h * (0.6 + r() * 0.7);
      m.at(Math.sin(a) * D - 60, -16, Math.cos(a) * D, r() * 6, () => {
        m.peak(H * 0.85, H, 0, 0, 0, { c });
        m.peak(H * 0.5, H * 0.62, H * 0.5, 0, H * 0.2, { c });
        if (neve) m.peak(H * 0.32, H * 0.38, 0, H * 0.64, 0, { c: neve, ao: 0 });
      });
    }
  w.g.add(m.mesh(false));

  // un solo specchio d'acqua, sotto a tutto: fiume, laghi e Lago Maggiore a ovest
  const l = makeLiquid('sea', 1);
  l.geometry.dispose();
  l.geometry = new THREE.PlaneGeometry(1000, 740, 70, 52).rotateX(-Math.PI / 2);
  l.material.uniforms.a.value.set(day ? '#3f8fb8' : '#33406e');
  l.material.uniforms.b.value.set(day ? '#a8dcea' : '#c88a88');
  l.position.set(-290, ACQUA, 0);
  w.g.add(l);
};

/* ---------- Erba, grano e fiori attorno a chi gioca ---------- */
function prato(w, r) {
  const day = w.Z.day,
    G1 = col(w.Z.ground),
    G2 = col(w.Z.ground2),
    fatti = {
      ciuffo: q => [0, 1, 2, 3].forEach(i => q.cyl(0, 0.05, 0.36 + (i % 2) * 0.16, Math.sin(i * 2) * 0.16, -0.03, Math.cos(i * 2) * 0.16, { c: '#ffffff', s: 3, rx: Math.cos(i * 2) * 0.32, rz: -Math.sin(i * 2) * 0.32, ao: 0 })),
      grano: q => [0, 1, 2, 3, 4].forEach(i => q.cyl(0.012, 0.02, 0.95, Math.sin(i * 2.4) * 0.3, 0, Math.cos(i * 2.4) * 0.3, { c: '#e8d08a', s: 3, rx: 0.12, ao: 0 }).cyl(0.01, 0.05, 0.26, Math.sin(i * 2.4) * 0.3, 0.88, Math.cos(i * 2.4) * 0.3 + 0.11, { c: '#ffe08a', s: 4, rx: 0.3 })),
      mais: q => {
        q.cyl(0.03, 0.045, 1.9, 0, 0, 0, { c: '#a8c060', s: 4, ao: 0 }).cyl(0.02, 0.07, 0.3, 0.1, 0.95, 0, { c: '#ffd84a', s: 5, rz: -0.35 }).cyl(0, 0.06, 0.3, 0, 1.85, 0, { c: '#d8b860', s: 4 });
        for (let i = 0; i < 5; i++) q.at(0, 0.4 + i * 0.3, 0, i * 2.4, () => q.box(0.09, 0.02, 0.62, 0, 0, 0.27, { c: '#8fb84a', rx: -0.55 }));
      },
      fiore: q => [0, 1, 2].forEach(i => q.cyl(0.012, 0.015, 0.34, Math.sin(i * 2.1) * 0.24, 0, Math.cos(i * 2.1) * 0.24, { c: '#6f8f42', s: 3 }).sph(0.075, Math.sin(i * 2.1) * 0.24, 0.36, Math.cos(i * 2.1) * 0.24, { c: '#ffffff', s: 5 })),
      canna: q => [0, 1, 2].forEach(i => q.cyl(0.015, 0.025, 1.7 + i * 0.25, Math.sin(i * 2) * 0.22, 0, Math.cos(i * 2) * 0.22, { c: '#b0b868', s: 3, rx: 0.06, ao: 0 }).cyl(0.045, 0.045, 0.3, Math.sin(i * 2) * 0.22, 1.5 + i * 0.25, Math.cos(i * 2) * 0.22 + 0.08, { c: '#7a4a2a', s: 6 })),
      erica: q => [0, 1, 2].forEach(i => q.sph(0.2, Math.sin(i * 2.1) * 0.24, 0.1, Math.cos(i * 2.1) * 0.24, { c: '#c878a8', p: 5, ky: 0.8, s: 5 })),
    },
    MX = 900,
    I = {},
    M = new THREE.Matrix4(),
    q4 = new THREE.Quaternion(),
    su = new THREE.Vector3(0, 1, 0),
    P = new THREE.Vector3(),
    Sc = new THREE.Vector3(),
    c = new THREE.Color(),
    fiori = ['#ffffff', '#ffe070', '#e88aa0', '#d8504a', '#a8a0f0'].map(col);
  for (const n in fatti) {
    const q = new Kit();
    fatti[n](q);
    const m = (I[n] = new THREE.InstancedMesh(q.geometry(), envMat, MX));
    m.count = 0;
    m.frustumCulled = false;
    m.receiveShadow = true;
    m.setColorAt(0, c.set('#ffffff'));
    w.g.add(m);
  }
  const h = (a, b) => noise(a * 0.731 + 0.37, b * 0.517 + 0.61);
  let ox = 1e9,
    oz = 1e9;
  const metti = (n, x, z, s, k) => {
    const m = I[n];
    if (m.count >= MX) return;
    M.compose(P.set(x, w.height(x, z), z), q4.setFromAxisAngle(su, x * 5 + z * 3), Sc.setScalar(s));
    m.setMatrixAt(m.count, M);
    m.setColorAt(m.count++, k || c.set('#ffffff'));
  };
  w.anims.push((dt, t, p) => {
    if (Math.hypot(p.x - ox, p.z - oz) < 3.5) return;
    ox = p.x;
    oz = p.z;
    for (const n in I) I[n].count = 0;
    const ST = 1.35,
      RR = [17, 23, 30][w.q ?? 2],
      i0 = Math.floor((ox - RR) / ST),
      i1 = Math.ceil((ox + RR) / ST),
      j0 = Math.floor((oz - RR) / ST),
      j1 = Math.ceil((oz + RR) / ST);
    for (let i = i0; i <= i1; i++)
      for (let j = j0; j <= j1; j++) {
        const a = (i * 0.7548 + j * 0.5698) % 1,
          x = (i + 0.5 + 0.8 * (h(i, j) - 0.5)) * ST,
          z = (j + 0.5 + 0.8 * (h(j + 50, i) - 0.5)) * ST;
        if (Math.hypot(x - ox, z - oz) > RR || w.roadW(x, z) > 0.2) continue;
        const T = suolo(x, z),
          u = Math.abs(Math.sin(i * 12.9898 + j * 78.233) * 43758.5453) % 1;
        if (acquaD(x, z) < (T === 7 ? -0.6 : 1) || paeseD(x, z) < R + 0.6) continue;
        if (T === 1) metti('grano', x, z, 0.85 + u * 0.3);
        else if (T === 2) j % 2 || metti('mais', x, z, 0.85 + u * 0.3);
        else if (T === 7) metti(u < 0.7 ? 'canna' : 'ciuffo', x, z, 0.8 + u * 0.5, u < 0.7 ? 0 : c.copy(G2));
        else if (T === 3) u < 0.12 && metti('ciuffo', x, z, 0.7, c.copy(G2));
        else if (T === 5 && u < 0.42) metti('erica', x, z, 0.8 + u);
        else if (u < (T === 4 ? 0.34 : 0.07)) metti('fiore', x, z, 0.9 + u, c.copy(fiori[(Math.abs(i * 7 + j * 3 + ((i >> 3) + (j >> 3)) * 2) % 5)]));
        else if (u < 0.78) metti('ciuffo', x, z, 0.7 + a * 0.7, c.copy(G1).lerp(G2, u).multiplyScalar(day ? 1.2 : 1.25));
      }
    for (const n in I) {
      I[n].instanceMatrix.needsUpdate = true;
      if (I[n].instanceColor) I[n].instanceColor.needsUpdate = true;
    }
  });
}

/* ---------- Colori del suolo e minimappa ---------- */
export function tinteSuolo(w) {
  const T = TINTE(w.Z, w.Z.day);
  return (x, z, m) => {
    const t = suolo(x, z),
      c = T[t].clone();
    // solchi e filari
    if (t === 1 || t === 3) c.multiplyScalar(0.94 + 0.12 * (Math.floor((x + z * 0.3) / 2.4) & 1));
    return t === 0 ? c.lerp(col(w.Z.ground2), m) : c;
  };
}
export function cartaMini(H, Cc, nx, nz) {
  // un puntino di colore per ogni nodo del terreno, poi le strade e i paesi sopra
  const L = LAY.provincia.campo,
    a = document.createElement('canvas');
  a.width = nx + 1;
  a.height = nz + 1;
  const g = a.getContext('2d'),
    d = g.createImageData(nx + 1, nz + 1);
  for (let i = 0; i < H.length; i++) {
    const mare = H[i] < ACQUA + 0.2,
      l = 1.18;
    const c = mare ? [0.24, 0.43, 0.56] : [Cc[i * 3], Cc[i * 3 + 1], Cc[i * 3 + 2]].map(v => Math.pow(v, 1 / 2.2) * l * 0.92);
    d.data.set([c[0] * 255, c[1] * 255, c[2] * 255, 255], i * 4);
  }
  g.putImageData(d, 0, 0);
  const b = document.createElement('canvas');
  b.width = (L.x1 - L.x0) * 1.5;
  b.height = (L.z1 - L.z0) * 1.5;
  const x = b.getContext('2d');
  x.drawImage(a, 0, 0, b.width, b.height);
  x.scale(1.5, 1.5);
  x.translate(-L.x0, -L.z0);
  x.lineCap = 'round';
  for (const [c, u] of [['#3a2a20', 1.6], ['#e0cc9c', 0]])
    for (const s of STRADE) {
      x.strokeStyle = c;
      x.lineWidth = (s[4] + u) * 1.7;
      x.beginPath();
      x.moveTo(s[0], s[1]);
      x.lineTo(s[2], s[3]);
      x.stroke();
    }
  for (const k in C) {
    x.fillStyle = '#3a1c14';
    x.beginPath();
    x.arc(...C[k], R + 1.6, 0, 7);
    x.fill();
    x.fillStyle = '#b5573a';
    x.beginPath();
    x.arc(...C[k], R, 0, 7);
    x.fill();
  }
  return { c: b, x: L.x0, z: L.z0, w: L.x1 - L.x0, h: L.z1 - L.z0 };
}
// i punti di una strada, da un paese all'altro
export const percorso = i => VIE[i].map(punto);
// la porta di un paese che guarda verso una certa direzione
export function portaVerso(id, verso) {
  const P = PORTE[id],
    c = C[id],
    t = verso && C[verso];
  if (!t) return P[0];
  const a = Math.atan2(t[0] - c[0], t[1] - c[1]);
  return [...P].sort((p, q) => Math.abs(angDiff(p[0], a)) - Math.abs(angDiff(q[0], a)))[0];
}
// la porta piu' vicina a chi arriva
export const portaVicina = (id, x, z) => [...PORTE[id]].sort((p, q) => Math.hypot(p[1] - x, p[2] - z) - Math.hypot(q[1] - x, q[2] - z))[0];
export const paeseVicino = (x, z) => Object.keys(C).sort((a, b) => Math.hypot(C[a][0] - x, C[a][1] - z) - Math.hypot(C[b][0] - x, C[b][1] - z))[0];
export { C as CENTRI };
