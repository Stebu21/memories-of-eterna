// Caffè Lucioni a Castiglione, l'Università dell'Insubria a Varese, la casa dei genitori di Sofia a Samarate.
import { TAU } from './core.js';
import { ARMI } from './models.js';
import { HOUSES, LAND, aiuola, casa, fiamma, latif, panca, siepe } from './luoghi.js';
import { insegna, villetta } from './paesi.js';

// muri, zoccolo, travi: la scatola di ogni stanza
function stanza(w, k, { X, Z, H, muro, zocc, legno, pav, doghe, soff = '#e8d8b8' }) {
  w.stanza = [X, Z, H];
  k.box(X * 2, 0.1, Z * 2, 0, -0.09, 0, { c: pav, p: 2, ao: 0 });
  if (doghe) for (let i = 0; i < 20; i++) k.box(0.03, 0.02, Z * 2, -X + i * (X / 9.5), 0, 0, { c: doghe });
  for (const s of [-1, 1]) {
    k.box(X * 2, H, 0.5, 0, 0, s * (Z + 0.25), { c: muro, ao: 0.14 }).box(0.5, H, Z * 2, s * (X + 0.25), 0, 0, { c: muro, ao: 0.14 });
    k.box(X * 2, 0.9, 0.08, 0, 0, s * (Z - 0.04), { c: zocc }).box(X * 2, 0.1, 0.12, 0, 0.9, s * (Z - 0.05), { c: legno }).box(0.08, 0.9, Z * 2, s * (X - 0.04), 0, 0, { c: zocc }).box(0.12, 0.1, Z * 2, s * (X - 0.05), 0.9, 0, { c: legno });
  }
  k.box(X * 2 + 1, 0.3, Z * 2 + 1, 0, H, 0, { c: soff });
  for (let i = -3; i <= 3; i++) k.box(0.26, 0.3, Z * 2, i * (X / 3.4), H - 0.3, 0, { c: legno, p: 2 });
}
function finestra(k, x, z, ry, tenda, legno) {
  k.at(x, 1.35, z, ry, () => {
    k.box(2.3, 1.9, 0.1, 0, -0.1, 0, { c: '#fbf4e2' }).box(2, 1.65, 0.14, 0, 0, 0, { c: '#ffa878', e: 0.8 }).box(0.08, 1.65, 0.2, 0, 0, 0, { c: '#fbf4e2' }).box(2, 0.08, 0.2, 0, 0.8, 0, { c: '#fbf4e2' }).cyl(0.03, 0.03, 3, 0, 1.95, 0.14, { c: legno, rz: 1.57, mid: 1, s: 7 });
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) k.cyl(0.09, 0.11, 2.1, s * (1 + i * 0.13), -0.15, 0.13, { c: tenda[i % 2], s: 7 });
  });
}
function lampada(w, k, x, z, H, c, luce = '#ffd49a') {
  k.cyl(0.02, 0.02, 0.9, x, H - 0.9, z, { c: '#2a2426', s: 4 }).cyl(0.14, 0.42, 0.32, x, H - 1.2, z, { c, s: 18 }).sph(0.13, x, H - 1.2, z, { c: '#ffe0a0', e: 3, s: 10 });
  w.lamps.push([x, H - 1.8, z, luce]);
}
const sedia = (k, x, z, ry, c = '#6a4228', c2 = '#c8a068') =>
  k.at(x, 0, z, ry, () => {
    k.box(0.46, 0.06, 0.44, 0, 0.44, 0, { c: c2, p: 2 }).box(0.46, 0.5, 0.05, 0, 0.56, -0.2, { c });
    for (const s of [-1, 1]) for (const q of [-1, 1]) k.box(0.05, 0.46, 0.05, s * 0.19, 0, q * 0.17, { c });
  });
// tazzina col piattino
const tazza = (k, x, y, z) => k.cyl(0.075, 0.06, 0.012, x, y, z, { c: '#f6f0e4', s: 14 }).cyl(0.042, 0.03, 0.06, x, y + 0.012, z, { c: '#f6f0e4', s: 12 }).cyl(0.036, 0.036, 0.008, x, y + 0.062, z, { c: '#3a2014', s: 12 }).tor(0.02, 0.006, x + 0.05, y + 0.042, z, { c: '#f6f0e4', s: 8 });
const brioche = (k, x, y, z, ry = 0) =>
  k.at(x, y, z, ry, () => {
    for (let i = -2; i <= 2; i++) k.sph(0.05 - Math.abs(i) * 0.009, i * 0.045, 0.035, Math.abs(i) * -0.014, { c: i % 2 ? '#d8913c' : '#e8a850', ky: 0.8, s: 9 });
  });

/* ---------- Castiglione: Caffè Lucioni ---------- */
const castiglione = LAND.castiglione;
LAND.castiglione = (w, k) => {
  w.solidi.push([-25.5, -26.5, 8]);
  castiglione(w, k);
  const a = Math.atan2(25, 26),
    rosso = '#8a2a2a',
    crema = '#f6e8cc';
  k.at(-25, -0.2, -26, a, () => {
    casa(w, k, 12, 9, 7.2, { ...HOUSES.castiglione, wall: ['#ecd2a0'], cotto: 0, legno: 0, port: 0, fiori: 1 });
    const luce = { c: '#ffcf8c', e: w.Z.day ? 0.25 : 0.85 };
    k.box(11.4, 3.2, 0.5, 0, 0, 4.7, { c: '#4a2418', p: 2 });
    for (const s of [-1, 1]) k.box(3.5, 2.1, 0.3, s * 3.4, 0.75, 4.86, luce).box(0.08, 2.1, 0.36, s * 3.4, 0.75, 4.88, { c: '#4a2418' }).box(3.8, 0.14, 0.7, s * 3.4, 0.6, 4.95, { c: crema });
    k.box(1.8, 2.75, 0.3, 0, 0, 4.86, { c: crema }).box(1.45, 2.55, 0.34, 0, 0, 4.88, { c: rosso, p: 2 }).box(1.05, 1.5, 0.38, 0, 0.85, 4.88, luce);
    // in vetrina: brioche e moka
    for (let i = 0; i < 6; i++) brioche(k, 2.2 + i * 0.46, 0.76, 5.12, i * 0.3);
    for (let i = 0; i < 4; i++) k.cyl(0.09, 0.13, 0.17, -4.6 + i * 0.62, 0.76, 5.1, { c: '#c4ccd0', s: 8, p: 4 }).cyl(0.13, 0.09, 0.17, -4.6 + i * 0.62, 0.93, 5.1, { c: '#c4ccd0', s: 8, p: 4 });
    k.box(9, 1.5, 0.9, 0, 3.32, 4.98, { c: '#4a1a18', p: 2 });
    insegna(w, k, 0, 4.07, 5.52, 8.7, 1.3, 'CAFFÈ LUCIONI', { sfondo: '#4a1a18', c: '#ffe3ac', sub: 'bar in piazza', luce: w.Z.day ? '#f0ece4' : '#fff4e4' });
    // la tazza fumante appesa in facciata
    k.at(5.7, 5.4, 5.2, 0, () => k.box(0.1, 0.1, 0.9, 0, 0.95, -0.4, { c: '#2a2426' }).cyl(0.62, 0.42, 0.72, 0, 0, 0, { c: '#fbf4e4', s: 20 }).cyl(0.54, 0.54, 0.04, 0, 0.7, 0, { c: '#4a2414', s: 20 }).tor(0.24, 0.07, 0.72, 0.38, 0, { c: '#fbf4e4', s: 16 }).cyl(0.8, 0.7, 0.07, 0, -0.08, 0, { c: rosso, s: 22 }));
  });
  const X = -25 + Math.sin(a) * 4.7,
    Z = -26 + Math.cos(a) * 4.7;
  if (!w.Z.day) w.lamps.push([X + 1, 2.7, Z + 1, '#ffcf8c']);
  // di giorno, all'ombra della tenda, basta un riflesso della piazza
  const [lx, lz] = dalCaffe(2.4, 8.6);
  w.lamps.push([lx, 2.2, lz, w.Z.day ? '#7a6a56' : '#ffcf8c']);
  dehors(w, k, rosso, crema);
};

// Il dehors: una tenda dalla parete copre otto tavolini, e una cancellata bassa li racchiude. Misure davanti alla facciata.
const [CX, CZ, CA] = [-25, -26, Math.atan2(25, 26)],
  LARGO = 6.3, // mezza larghezza
  FONDO = 10.6, // dove finisce, dal centro della casa
  VARCO = 1.35, // mezza apertura davanti alla porta
  TAVOLI = [-4.95, -2.65, 2.65, 4.95].flatMap(x => [6.35, 8.85].map(z => [x, z]));
// dal dehors alla piazza
export const dalCaffe = (x, z) => [CX + Math.cos(CA) * x + Math.sin(CA) * z, CZ - Math.sin(CA) * x + Math.cos(CA) * z];
const alCaffe = (x, z) => [(x - CX) * Math.cos(CA) - (z - CZ) * Math.sin(CA), (x - CX) * Math.sin(CA) + (z - CZ) * Math.cos(CA)];
// il posto di Hey Mama: di fianco al varco, girato verso chi entra
export const POSTO_HM = [...dalCaffe(3.42, 8.85), CA - Math.PI / 2];
// Antonello: dall'altra parte del varco, girato verso Hey Mama
export const POSTO_ANTONELLO = [...dalCaffe(-3.42, 8.85), CA + Math.PI / 2];
export const VERSO_PIAZZA = CA;
function dehors(w, k, rosso, crema) {
  const ferro = '#26282c';
  k.at(CX, w.height(...dalCaffe(0, 9)), CZ, CA, () => {
    // la pedana di legno
    k.box(LARGO * 2, 0.05, FONDO - 4.9, 0, 0, (FONDO + 4.9) / 2, { c: '#8a6a4c', p: 2, ao: 0 });
    for (let i = 1; i < 14; i++) k.box(LARGO * 2, 0.012, 0.025, 0, 0.046, 4.9 + i * 0.41, { c: '#5a4230' });
    TAVOLI.forEach(([x, z], i) => {
      k.cyl(0.46, 0.46, 0.045, x, 0.74, z, { c: '#f4ece0', s: 20 }).tor(0.46, 0.018, x, 0.762, z, { c: '#a8784a', rx: 1.57, s: 24 }).cyl(0.04, 0.04, 0.74, x, 0, z, { c: ferro, s: 8 }).cyl(0.25, 0.29, 0.05, x, 0.04, z, { c: ferro, s: 14 });
      for (const s of [-1, 1]) sedia(k, x + s * 0.77, z, s * -1.57, rosso, '#d8b078');
      if (i === 5) return tazza(k, x + 0.2, 0.785, z + 0.05);
      if (i === 3) {
        // il tavolo di Antonello: un posacenere pieno e le lattine rosse, vuote
        k.cyl(0.085, 0.07, 0.03, x - 0.1, 0.785, z - 0.14, { c: '#c4ccd0', s: 16 }).cyl(0.068, 0.068, 0.006, x - 0.1, 0.812, z - 0.14, { c: '#6a665f', s: 14 });
        for (let j = 0; j < 9; j++) k.cyl(0.0065, 0.0065, 0.05, x - 0.1 + Math.sin(j * 2.4) * 0.035, 0.825 + (j % 3) * 0.006, z - 0.14 + Math.cos(j * 2.4) * 0.035, { c: j % 3 ? '#f4f0e6' : '#e0a060', rz: 1.2 + (j % 4) * 0.12, ry: j * 1.7, mid: 1, s: 6 });
        for (const [u, v, a] of [[0.2, 0.16, 0], [0.29, 0.06, 0], [0.16, -0.24, 1.57]]) k.cyl(0.033, 0.033, 0.115, x + u, a ? 0.82 : 0.785, z + v, { c: '#d8222a', rx: a, mid: a ? 1 : 0, s: 14, p: 4 }).cyl(0.0335, 0.0335, 0.018, x + u, a ? 0.82 : 0.83, z + v, { c: '#f8f4f0', rx: a, mid: a ? 1 : 0, s: 14 });
        return;
      }
      if (i % 3) tazza(k, x - 0.18, 0.785, z + 0.1);
      if (i % 2) tazza(k, x + 0.18, 0.785, z - 0.08);
      // zuccheriera e fiore
      k.cyl(0.05, 0.04, 0.09, x, 0.785, z + 0.02, { c: i % 2 ? '#c4ccd0' : '#e8f0f4', s: 10 });
      if (i % 2 === 0) k.cyl(0.006, 0.006, 0.16, x, 0.86, z + 0.02, { c: '#4f7a48', s: 4 }).sph(0.045, x, 1.03, z + 0.02, { c: ['#e0463a', '#f4c84a', '#f0a0b8'][i % 3], s: 8 });
    });
    // la cancellata, poco piu' alta dei tavolini
    const tratto = (x0, z0, x1, z1) => {
      const l = Math.hypot(x1 - x0, z1 - z0),
        n = Math.round(l / 0.16);
      k.at((x0 + x1) / 2, 0, (z0 + z1) / 2, Math.atan2(-(z1 - z0), x1 - x0), () => {
        k.box(l, 0.045, 0.06, 0, 0.92, 0, { c: ferro, p: 4 }).box(l, 0.03, 0.035, 0, 0.13, 0, { c: ferro, p: 4 }).box(l, 0.025, 0.03, 0, 0.76, 0, { c: ferro, p: 4 });
        for (let i = 0; i <= n; i++) k.box(0.02, 0.86, 0.02, -l / 2 + (l * i) / n, 0.08, 0, { c: ferro });
        for (let i = 0; i < n; i += 2) k.tor(0.055, 0.009, -l / 2 + (l * (i + 0.5)) / n, 0.84, 0, { c: ferro, s: 10 });
      });
      for (let i = 0, m = Math.ceil(l / 0.55); i <= m; i++) w.cols.push({ x: 0, z: 0, r: 0.2, q: [x0 + ((x1 - x0) * i) / m, z0 + ((z1 - z0) * i) / m] });
    };
    tratto(-LARGO, 5, -LARGO, FONDO);
    tratto(LARGO, 5, LARGO, FONDO);
    for (const s of [-1, 1]) {
      tratto(s * VARCO, FONDO, s * LARGO, FONDO);
      // ai lati del varco, due vasi di gerani
      k.cyl(0.24, 0.17, 0.42, s * (VARCO + 0.32), 0.04, FONDO - 0.36, { c: '#b8643c', s: 14 });
      for (let i = 0; i < 9; i++) k.sph(0.09, s * (VARCO + 0.32) + Math.sin(i * 2.4) * 0.17, 0.56 + (i % 3) * 0.07, FONDO - 0.36 + Math.cos(i * 2.4) * 0.17, { c: i % 3 ? '#e0463a' : '#4f7a48', s: 7 });
      for (const [x, z] of [[s * LARGO, FONDO], [s * VARCO, FONDO], [s * LARGO, 5]]) k.box(0.07, 1.02, 0.07, x, 0, z, { c: ferro, p: 4 }).sph(0.055, x, 1.06, z, { c: '#c9a050', s: 10 });
    }
  });
  for (const c of w.cols) if (c.q) ([c.x, c.z] = dalCaffe(...c.q)), delete c.q;
  for (const [x, z] of TAVOLI) w.prop(...dalCaffe(x, z), 0.72);
  // la tenda e' un pezzo a parte: si alza quando ci si passa sotto, altrimenti nasconderebbe chi gioca
  const [x, z] = dalCaffe(0, 0),
    tenda = w.obj(x, z, t => {
      const da = 4.9,
        a = FONDO + 0.15,
        su = 3.18,
        giu = 2.62,
        l = Math.hypot(a - da, su - giu),
        inc = Math.atan2(su - giu, a - da),
        n = 14,
        p = (LARGO * 2 + 0.3) / n;
      for (let i = 0; i < n; i++) {
        const q = -LARGO - 0.15 + (i + 0.5) * p,
          c = i % 2 ? crema : rosso;
        t.box(p, 0.05, l, q, (su + giu) / 2, (da + a) / 2, { c, rx: inc });
        // la balza davanti, a smerlo
        t.box(p, 0.24, 0.035, q, giu - 0.22, a, { c }).cyl(p / 2, p / 2, 0.035, q, giu - 0.22, a, { c, rx: 1.57, mid: 1, s: 16 });
      }
      t.cyl(0.05, 0.05, LARGO * 2 + 0.4, 0, su + 0.03, da + 0.08, { c: ferro, rz: 1.57, mid: 1, s: 10 }).cyl(0.035, 0.035, LARGO * 2 + 0.3, 0, giu - 0.02, a, { c: ferro, rz: 1.57, mid: 1, s: 10 });
      for (const s of [-1, 1]) t.box(0.05, 0.05, l, s * (LARGO + 0.1), (su + giu) / 2 - 0.07, (da + a) / 2, { c: ferro, rx: inc });
    }, CA);
  tenda.position.y = w.height(...dalCaffe(0, 9));
  // i pali restano anche a tenda alzata
  k.at(CX, tenda.position.y, CZ, CA, () => {
    for (const s of [-1, 1]) k.cyl(0.045, 0.045, 2.62, s * (LARGO + 0.05), 0, FONDO + 0.1, { c: ferro, s: 10 });
  });
  w.anims.push((dt, t, p, cam) => {
    if (!p || !cam) return;
    const [x, z] = alCaffe(p.x, p.z);
    tenda.visible = !(Math.abs(x) < LARGO + 0.6 && z > 4 && z < FONDO + 0.9 && cam.position.y > 1.8);
  });
}

/* ---------- La casa di Pasq e Laura, fra il caffè e la Chiesa di Villa ---------- */
// il portafedi: noce, due nicchie per le fedi, una clessidra in mezzo e due gatti ai lati
export function portafedi(k, s = 1) {
  const n = '#7a4a2a',
    n2 = '#9a6238',
    B = (w, h, d, x, y, z, o) => k.box(w * s, h * s, d * s, x * s, y * s, z * s, o),
    P = (r, x, y, z, o) => k.sph(r * s, x * s, y * s, z * s, o);
  B(0.44, 0.045, 0.24, 0, 0, 0, { c: n, p: 2 });
  B(0.4, 0.014, 0.2, 0, 0.045, 0, { c: n2, p: 2 });
  // le due nicchie, con le fedi
  for (const q of [-1, 1]) {
    k.cyl(0.05 * s, 0.05 * s, 0.006 * s, q * 0.075 * s, 0.059 * s, 0.04 * s, { c: '#4a2a18', s: 20 }).tor(0.032 * s, 0.0085 * s, q * 0.075 * s, 0.094 * s, 0.04 * s, { c: '#ffd24a', e: 0.55, s: 24, ry: q * 0.35 });
    // i gatti, seduti a guardarle
    const x = q * 0.16;
    P(0.034, x, 0.092, -0.035, { c: n2, ky: 1.25, s: 12 });
    P(0.026, x, 0.15, -0.026, { c: n2, s: 12 });
    for (const e of [-1, 1]) k.cyl(0.001, 0.01 * s, 0.026 * s, (x + e * 0.015) * s, 0.168 * s, -0.026 * s, { c: n2, s: 4, rz: e * -0.2 + (q > 0 && e > 0 ? -0.95 : 0) });
    k.tor(0.03 * s, 0.007 * s, (x + q * 0.012) * s, 0.066 * s, -0.012 * s, { c: n2, rx: 1.57, arc: 3.6, s: 14 });
  }
  // la clessidra
  for (const y of [0.059, 0.186]) k.cyl(0.036 * s, 0.036 * s, 0.01 * s, 0, y * s, -0.045 * s, { c: n, s: 16 });
  k.cyl(0.006 * s, 0.028 * s, 0.058 * s, 0, 0.069 * s, -0.045 * s, { c: '#ffe2a0', e: 0.35, s: 14 }).cyl(0.028 * s, 0.006 * s, 0.058 * s, 0, 0.127 * s, -0.045 * s, { c: '#f4ead4', e: 0.15, s: 14 });
  for (const q of [-1, 1]) k.cyl(0.004 * s, 0.004 * s, 0.12 * s, q * 0.03 * s, 0.068 * s, -0.045 * s, { c: n, s: 6 });
}
const conCaffe = LAND.castiglione;
LAND.castiglione = (w, k) => {
  const [X, Z, a] = [-30.8, -17, 1.02];
  w.solidi.push([X, Z, 4.6]);
  conCaffe(w, k);
  const luce = { c: '#ffcf8c', e: w.Z.day ? 0.25 : 0.95 },
    verde = '#4a6a58';
  k.at(X, w.height(-26, -14) - 0.15, Z, a, () => {
    // una casetta stretta: sasso sotto, intonaco sopra
    k.box(6.3, 0.6, 6.2, 0, -0.35, 0, { c: '#8a8078', p: 1 }).box(6, 2.9, 5.9, 0, 0, 0, { c: '#a89a8a', p: 1, ao: 0.2 }).box(6, 2.9, 5.9, 0, 2.9, 0, { c: '#ecc9a0', ao: 0.15 }).box(6.16, 0.16, 6.06, 0, 2.86, 0, { c: '#7a5238', p: 2 });
    k.box(6.7, 0.2, 6.9, 0, 5.78, 0, { c: '#6a4630', p: 2 });
    k.at(0, 5.95, 0, Math.PI / 2, () => k.roof(7.2, 2, 6.9, 0, 0, 0, { c: '#a04a34' }));
    k.box(0.7, 1.9, 0.7, -1.7, 6.7, -0.7, { c: '#a88a70', p: 1 }).box(0.9, 0.12, 0.9, -1.7, 8.6, -0.7, { c: '#6a5a50' });
    // porta, con la tettoia e la lanterna
    k.box(1.5, 2.45, 0.2, 0.9, 0, 2.96, { c: '#d8ccb4' }).box(1.12, 2.2, 0.26, 0.9, 0, 2.97, { c: '#7a3f2a', p: 2 }).box(0.5, 0.5, 0.3, 0.9, 1.45, 2.97, luce).sph(0.05, 1.3, 1.05, 3.13, { c: '#e6c15a', s: 8 });
    for (let i = 0; i < 5; i++) k.box(0.42, 0.06, 1.1, 0.06 + i * 0.42, 2.72, 3.4, { c: i % 2 ? '#8a5a3a' : '#7a4c30', rx: 0.3, p: 2 });
    k.box(0.06, 0.06, 0.4, 2.1, 2.35, 3.1, { c: '#26242a' }).cyl(0.12, 0.09, 0.26, 2.1, 1.98, 3.28, { c: '#ffd890', e: 2.4, s: 6 }).cyl(0.02, 0.15, 0.1, 2.1, 2.24, 3.28, { c: '#26242a', s: 6 });
    // finestre: sotto, la luce del banco; sopra, i gerani
    const fin = (x, y, l = 1) => {
      k.box(1.1 * l, 1.45, 0.1, x, y - 0.08, 2.96, { c: '#efe6d2' }).box(0.9 * l, 1.25, 0.14, x, y, 2.97, luce).box(0.05, 1.25, 0.18, x, y, 2.97, { c: '#efe6d2' }).box(0.9 * l, 0.05, 0.18, x, y + 0.6, 2.97, { c: '#efe6d2' });
      for (const s of [-1, 1]) k.box(0.42, 1.4, 0.07, x + s * (0.45 * l + 0.28), y - 0.05, 3.03, { c: verde, ry: s * -0.16 });
      k.box(1.25 * l, 0.22, 0.3, x, y - 0.32, 3.14, { c: '#7a4a30', p: 2 });
      for (let i = 0; i < 5; i++) k.sph(0.13, x + (i - 2) * 0.23 * l, y - 0.04, 3.18, { c: ['#e0463a', '#f0a0b8', '#e0463a', '#f4f0e0', '#d83a6a'][i], s: 7, e: 0.08 }).sph(0.1, x + (i - 1.5) * 0.23 * l, y - 0.12, 3.24, { c: '#4f7a48', s: 6 });
    };
    fin(-1.45, 0.95, 1.15);
    fin(-1.45, 3.75);
    fin(1.45, 3.75);
    insegna(w, k, 0.9, 3.12, 3.03, 2.2, 0.42, 'PASQ E LAURA', { sfondo: '#6a4228', c: '#ffe3ac', bordo: 0, telaio: '#4a2c1a' });
    // davanti a casa: la panca, il ceppo con l'accetta, le biciclette ancora da verniciare
    k.box(1.7, 0.08, 0.42, -1.5, 0.44, 3.62, { c: '#8a5e3c', p: 2 });
    for (const s of [-1, 1]) k.box(0.1, 0.45, 0.36, -1.5 + s * 0.7, 0, 3.62, { c: '#6a4630', p: 2 });
    for (let i = 0; i < 9; i++) k.cyl(0.11, 0.11, 0.7, 2.55, 0.12 + ((i / 3) | 0) * 0.2, 3.2 + (i % 3) * 0.22, { c: i % 2 ? '#8a6240' : '#7a5434', rz: 1.57, mid: 1, s: 8, p: 2 });
  });
  w.prop(X + Math.sin(a) * 3.6, Z + Math.cos(a) * 3.6, 1.4);
  if (!w.Z.day) w.lamps.push([X + Math.sin(a) * 4.2 + Math.cos(a) * 2, w.height(-26, -14) + 2.4, Z + Math.cos(a) * 4.2 - Math.sin(a) * 2, '#ffcf8c']);
};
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
  // il banco da intaglio, contro la parete di sinistra
  k.at(-7.4, 0, -1.4, 1.5708, () => {
    k.box(3.4, 0.14, 1.1, 0, 0.82, 0, { c: '#a87648', p: 2 });
    for (const s of [-1, 1]) for (const q of [-1, 1]) k.box(0.16, 0.84, 0.16, s * 1.5, 0, q * 0.4, { c: '#6a4630', p: 2 });
    k.box(3.1, 0.08, 0.9, 0, 0.22, 0, { c: '#8a5e3c', p: 2 }).box(0.5, 0.3, 0.3, -1.35, 0.66, 0.66, { c: '#8a5e3c', p: 2 }).cyl(0.03, 0.03, 0.5, -1.35, 0.76, 0.86, { c: ferro, rz: 1.57, mid: 1, s: 7 });
    // gli scalpelli in fila, dal più largo al più sottile
    for (let i = 0; i < 6; i++) k.cyl(0.026, 0.03, 0.15, 0.55 + i * 0.16, 0.985, 0.26, { c: '#c08a4a', rx: 1.57, mid: 1, s: 8 }).box(0.048 - i * 0.006, 0.012, 0.19, 0.55 + i * 0.16, 0.975, 0.08, { c: '#c8d0d6', p: 4 });
    // la prova, il mazzuolo, il disegno di Laura
    k.at(-0.15, 0.96, 0.05, 0.25, () => portafedi(k, 1.15));
    k.cyl(0.075, 0.09, 0.2, -0.85, 1.03, 0.2, { c: '#b88050', rx: 1.57, mid: 1, s: 10, p: 2 }).cyl(0.022, 0.026, 0.3, -0.66, 0.99, 0.2, { c: '#7a5434', rz: 1.57, mid: 1, s: 7 });
    k.box(0.5, 0.008, 0.36, -0.95, 0.96, -0.24, { c: '#f8f0dc', ry: 0.2 }).box(0.2, 0.01, 0.012, -0.97, 0.962, -0.2, { c: '#5a4a3a', ry: 0.2 }).box(0.28, 0.01, 0.012, -0.95, 0.962, -0.28, { c: '#5a4a3a', ry: 0.2 });
    for (let i = 0; i < 26; i++) k.tor(0.03 + (i % 3) * 0.008, 0.007, S1(i * 2.4) * 1.5, i % 3 ? 0.03 : 0.97, S1(i * 4.1 + 1) * (i % 3 ? 0.95 : 0.4), { c: i % 2 ? '#d8a868' : '#c08a50', arc: 4.4, ry: i, rx: i * 0.7, s: 9 });
    // gli attrezzi appesi alla parete
    k.at(0, 1.55, -1.95, 0, () => {
      k.box(3, 1.4, 0.08, 0, 0, 0, { c: '#7a5434', p: 2 });
      for (let i = 0; i < 5; i++) k.cyl(0.024, 0.028, 0.62, -1.15 + i * 0.56, 0.3, 0.08, { c: '#a87648', s: 7 });
      k.box(0.3, 0.14, 0.12, -1.15, 0.9, 0.09, { c: ferro, p: 4 }).box(0.36, 0.1, 0.1, -0.59, 0.92, 0.09, { c: '#6a727a', p: 4 }).cyl(0.02, 0.13, 0.26, -0.03, 0.9, 0.09, { c: '#8a949c', s: 4, p: 4 }).box(0.5, 0.2, 0.02, 0.56, 0.86, 0.09, { c: '#b8c0c6', p: 4 }).tor(0.13, 0.03, 1.09, 0.98, 0.09, { c: ferro, arc: 4.6, s: 14 });
    });
    // la lanterna di Laura
    k.cyl(0.11, 0.09, 0.26, 1.35, 1.0, -0.3, { c: '#ffd890', e: 2.2, s: 6 }).cyl(0.02, 0.14, 0.12, 1.35, 1.26, -0.3, { c: ferro, s: 6 }).tor(0.07, 0.01, 1.35, 1.42, -0.3, { c: ferro, s: 14 });
  });
  for (const z of [-2.6, -1.4, -0.2]) w.prop(-7.4, z, 0.95);
  w.lamps.push([-5.2, 2.9, -1.4, '#c89a60']);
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
const S1 = Math.sin;

/* ---------- Dentro il caffè ---------- */
LAND.caffe = (w, k) => {
  const X = 10.2,
    Zf = 6.4,
    H = 4.5,
    legno = '#4a2a1c',
    rosso = '#8a2a2a';
  stanza(w, k, { X, Z: Zf, H, muro: '#f0d8a4', zocc: '#8a3a30', legno, pav: '#c8a888', soff: '#e8d4ac' });
  // pavimento a scacchi, come una volta
  for (let i = 0; i < 20; i++) for (let j = 0; j < 12; j++) if ((i + j) % 2) k.box(1.02, 0.03, 1.06, -X + 0.51 + i * 1.02, 0.005, -Zf + 0.53 + j * 1.066, { c: '#a8584a', ao: 0 });
  // il bancone
  k.at(0.4, 0, -2.9, 0, () => {
    k.box(8.4, 1, 0.8, 0, 0, 0, { c: legno, p: 2 }).box(8.7, 0.09, 1.05, 0, 1, 0, { c: '#b8a890' }).box(8.5, 0.09, 0.9, 0, 0, 0, { c: '#2a1a14' }).cyl(0.035, 0.035, 8.2, 0, 0.24, 0.62, { c: '#d8a84a', rz: 1.57, mid: 1, s: 8, p: 4 });
    for (let i = 0; i < 6; i++) k.box(1.12, 0.62, 0.05, -3.42 + i * 1.37, 0.2, 0.41, { c: '#6a3a26', p: 2 }).box(0.9, 0.42, 0.06, -3.42 + i * 1.37, 0.3, 0.42, { c: rosso });
    // la macchina del caffè: cromata, con l'aquila sopra
    k.at(-1.9, 1.09, -0.1, 0, () => {
      k.box(1.7, 0.14, 0.62, 0, 0, 0, { c: '#3a3a40', p: 4 }).box(1.7, 0.42, 0.42, 0, 0.42, -0.06, { c: '#a8b0b4', p: 4 }).box(1.74, 0.07, 0.5, 0, 0.84, -0.04, { c: rosso, p: 4 }).box(1.5, 0.34, 0.2, 0, 0.12, -0.18, { c: '#a8b0b6', p: 4 });
      for (const s of [-0.5, 0, 0.5]) k.cyl(0.08, 0.08, 0.09, s, 0.34, 0.12, { c: '#8a929a', s: 12, p: 4 }).cyl(0.02, 0.026, 0.26, s, 0.34, 0.24, { c: '#2a1a14', rx: 1.4, s: 8 });
      for (const s of [-1, 1]) k.cyl(0.014, 0.014, 0.34, s * 0.78, 0.2, 0.2, { c: '#d4dade', s: 6 }).cyl(0.07, 0.07, 0.03, s * 0.5, 0.62, 0.17, { c: '#fbf4e4', rx: 1.57, mid: 1, s: 14 });
      for (let i = 0; i < 9; i++) k.cyl(0.045, 0.034, 0.06, -0.68 + i * 0.17, 0.92, 0.02, { c: '#fbf4e4', s: 10 });
      k.sph(0.07, 0, 1.02, 0, { c: '#d8a84a', s: 10, e: 0.2 });
      for (const s of [-1, 1]) k.box(0.3, 0.05, 0.1, s * 0.18, 1.04, 0, { c: '#d8a84a', rz: s * 0.5, e: 0.2 });
    });
    // la vetrinetta delle brioche
    k.at(1.1, 1.09, 0, 0, () => {
      k.box(1.9, 0.05, 0.66, 0, 0, 0, { c: '#d8a84a', p: 4 }).box(1.9, 0.04, 0.6, 0, 0.32, 0, { c: '#e8f0f0' }).box(1.96, 0.06, 0.7, 0, 0.64, 0, { c: '#d8a84a', p: 4 }).box(1.7, 0.02, 0.1, 0, 0.61, 0.2, { c: '#ffe0a0', e: 0.9 });
      for (const s of [-1, 1]) for (const q of [-1, 1]) k.box(0.035, 0.6, 0.035, s * 0.93, 0.04, q * 0.3, { c: '#d8a84a', p: 4 });
      for (let j = 0; j < 2; j++) for (let i = 0; i < 6; i++) brioche(k, -0.72 + i * 0.29, 0.05, -0.12 + j * 0.24, i * 0.4);
      for (let i = 0; i < 5; i++) k.cyl(0.09, 0.07, 0.07, -0.68 + i * 0.34, 0.36, 0.06, { c: ['#f4e0c0', '#d84a5a', '#f0c050'][i % 3], s: 12 }).sph(0.045, -0.68 + i * 0.34, 0.46, 0.06, { c: ['#d83a3a', '#fbf4e4', '#6a3a1c'][i % 3], s: 8 });
    });
    // cassa e tazzine
    k.at(3.3, 1.09, -0.05, -0.15, () => k.box(0.6, 0.24, 0.5, 0, 0, 0, { c: '#6a3a26', p: 2 }).box(0.54, 0.36, 0.3, 0, 0.24, -0.08, { c: '#b88a3a', p: 4 }).box(0.4, 0.13, 0.04, 0, 0.44, 0.08, { c: '#ffe0a0', e: 0.8 }));
    for (const x of [-3.6, -3.2, 0, 2.3]) tazza(k, x, 1.09, 0.28);
  });
  for (let i = 0; i < 7; i++) w.prop(-3.4 + i * 1.27, -2.9, 0.72);
  for (const x of [-3, -1.7, -0.4, 2.2]) {
    k.cyl(0.21, 0.21, 0.08, x, 0.74, -1.85, { c: rosso, s: 16 }).cyl(0.035, 0.035, 0.74, x, 0, -1.85, { c: '#c4ccd0', s: 8, p: 4 }).cyl(0.2, 0.23, 0.04, x, 0, -1.85, { c: '#c4ccd0', s: 14, p: 4 }).tor(0.15, 0.014, x, 0.3, -1.85, { c: '#c4ccd0', rx: 1.57, s: 16 });
    w.prop(x, -1.85, 0.26);
  }
  // scaffali con le bottiglie, lo specchio e la lavagna
  k.at(0, 0, -Zf + 0.3, 0, () => {
    k.box(7.6, 0.95, 0.5, 0, 0, 0, { c: legno, p: 2 });
    for (let j = 0; j < 3; j++) {
      k.box(7.4, 0.07, 0.34, 0, 1.35 + j * 0.62, 0, { c: '#6a3a26', p: 2 });
      for (let i = 0; i < 17; i++) {
        if (j < 2 && i > 5 && i < 11) continue;
        const c = ['#3f6a4a', '#a8582a', '#d8b04a', '#7a2a3a', '#e8e0c8', '#3a5a8a'][(i * 5 + j * 3) % 6];
        k.cyl(0.062, 0.062, 0.24, -3.45 + i * 0.43, 1.42 + j * 0.62, 0, { c, s: 9 }).cyl(0.022, 0.05, 0.13, -3.45 + i * 0.43, 1.66 + j * 0.62, 0, { c, s: 8 }).box(0.09, 0.09, 0.02, -3.45 + i * 0.43, 1.48 + j * 0.62, 0.06, { c: '#fbf4e4' });
      }
    }
    k.box(2, 1.15, 0.06, 0, 1.42, -0.02, { c: '#d8a84a', p: 4 }).box(1.84, 1, 0.08, 0, 1.49, -0.02, { c: '#c8dce0', e: 0.12 });
  });
  insegna(w, k, 0, 3.72, -Zf + 0.42, 5.4, 0.72, 'CAFFÈ LUCIONI', { sfondo: '#4a1a18', c: '#ffe3ac', luce: '#fff0dc' });
  insegna(w, k, 5.6, 2.55, -Zf + 0.1, 1.7, 1.25, 'Oggi: venerdì', { sfondo: '#22302a', c: '#f4f0e0', telaio: '#8a5a34', sub: 'brioche · cappuccino', font: 'Alegreya, Georgia, serif' });
  w.clock(k, -5.6, 2.9, -Zf + 0.1, 0.55);
  // tavolini
  for (const [x, z, a] of [[-6.4, -0.6, 0.3], [-5.6, 3.4, -0.4], [5.8, 3.2, 0.2], [7, -0.6, 1.1]]) {
    k.at(x, 0, z, a, () => {
      k.cyl(0.62, 0.62, 0.05, 0, 0.74, 0, { c: '#efe6d8', s: 22 }).tor(0.62, 0.02, 0, 0.765, 0, { c: '#d8a84a', rx: 1.57, s: 24 }).cyl(0.045, 0.045, 0.74, 0, 0, 0, { c: '#2a1a14', s: 8 }).cyl(0.3, 0.34, 0.05, 0, 0, 0, { c: '#2a1a14', s: 14 });
      tazza(k, -0.24, 0.79, 0.12);
      tazza(k, 0.22, 0.79, -0.16);
      brioche(k, 0.12, 0.79, 0.24, 0.6);
      sedia(k, -1, 0, 1.57, legno, rosso);
      sedia(k, 1, 0, -1.57, legno, rosso);
    });
    w.prop(x, z, 1.2);
  }
  // il juke-box: un disco solo, sempre lo stesso
  k.at(-X + 0.75, 0, 1.4, 1.57, () => {
    k.box(1.1, 1.05, 0.7, 0, 0, 0, { c: '#7a2a24', p: 4 }).cyl(0.55, 0.55, 0.7, 0, 1.05, 0, { c: '#7a2a24', rx: 1.57, mid: 1, s: 26, p: 4 }).cyl(0.42, 0.42, 0.74, 0, 1.05, 0, { c: '#ffd890', rx: 1.57, mid: 1, s: 26, e: 0.9 }).cyl(0.24, 0.24, 0.78, 0, 1.05, 0, { c: '#1a1416', rx: 1.57, mid: 1, s: 24 }).cyl(0.07, 0.07, 0.8, 0, 1.05, 0, { c: '#d84a3a', rx: 1.57, mid: 1, s: 14 });
    for (const [s, c] of [[-1, '#5affc8'], [1, '#ff8a5a']]) k.box(0.09, 0.95, 0.74, s * 0.5, 0.08, 0.02, { c, e: 1.4 });
    for (let i = 0; i < 5; i++) k.box(0.13, 0.05, 0.04, -0.3 + i * 0.15, 0.5, 0.36, { c: '#f4ecd8', e: 0.5 });
  });
  w.prop(-X + 0.8, 1.4, 0.8);
  finestra(k, -5.8, Zf - 0.06, Math.PI, ['#c85a48', '#e8c49a'], legno);
  finestra(k, 5.8, Zf - 0.06, Math.PI, ['#c85a48', '#e8c49a'], legno);
  finestra(k, X - 0.06, 1.4, -1.57, ['#c85a48', '#e8c49a'], legno);
  k.box(2.1, 2.9, 0.1, 0, 0, Zf - 0.05, { c: '#fbf4e2' }).box(1.7, 2.7, 0.16, 0, 0, Zf - 0.07, { c: rosso, p: 2 }).box(1.25, 1.7, 0.2, 0, 0.8, Zf - 0.07, { c: '#ffa878', e: 0.8 });
  // foto del paese in bianco e nero
  for (const [z, W2] of [[-3.8, 0.9], [-2.4, 0.7]]) k.box(0.07, 0.8, W2 + 0.16, X - 0.05, 2, z, { c: '#2a1a14' }).box(0.09, 0.64, W2, X - 0.05, 2.08, z, { c: '#c8c0b0' }).box(0.1, 0.22, W2, X - 0.05, 2.08, z, { c: '#6a645a' }).box(0.11, 0.3, 0.12, X - 0.05, 2.24, z + 0.1, { c: '#8a8274' });
  for (const [x, z] of [[-6, 1.6], [6.2, 1.6]]) lampada(w, k, x, z, H, rosso, '#e8b078');
  lampada(w, k, 0.4, 1, H, rosso, '#d8a070');
};

/* ---------- Varese: l'Università dell'Insubria ---------- */
const varese = LAND.varese;
LAND.varese = (w, k) => {
  w.solidi.push([29, 61, 15]);
  varese(w, k);
  k.at(27, 0, 61, -Math.PI / 2, () => {
    const vetro = { c: w.Z.day ? '#8fb8c8' : '#ffcf90', e: w.Z.day ? 0.12 : 1 },
      verde = '#1f6a4a',
      pietra = '#efe8dc';
    // corpo in mattoni, ala di vetro, gradinata
    k.box(26, 0.5, 13, 0, -0.35, 1.5, { c: '#b8ae9e', p: 1 }).box(25, 11, 10, 0, 0, -1, { c: '#b4694c', p: 1 }).box(25.6, 0.7, 10.6, 0, 11, -1, { c: pietra }).box(25.2, 0.35, 10.2, 0, 5.4, -1, { c: pietra });
    for (let i = 0; i < 4; i++) k.box(12 - i, 0.18, 0.8, 0, 0.1 + i * 0.16, 7 - i * 0.62, { c: '#d8cfc0' });
    for (const s of [-1, 1])
      for (let i = 0; i < 3; i++)
        for (const y of [1.3, 6.6]) k.box(2.1, 3.1, 0.2, s * (5.6 + i * 2.75), y, 4.02, { c: pietra }).box(1.75, 2.75, 0.24, s * (5.6 + i * 2.75), y + 0.17, 4.04, { ...vetro, e: vetro.e * ((i + y) % 2 > 0.8 ? 1 : 0.5) }).box(0.1, 2.75, 0.3, s * (5.6 + i * 2.75), y + 0.17, 4.05, { c: pietra }).box(1.75, 0.1, 0.3, s * (5.6 + i * 2.75), y + 1.5, 4.05, { c: pietra });
    // l'ingresso: portico alto e parete di vetro
    k.box(8, 10, 0.3, 0, 0.6, 4.05, vetro);
    for (let i = -3; i <= 3; i++) k.box(0.12, 10, 0.4, i * 1.32, 0.6, 4.1, { c: '#e8e4da' });
    for (const y of [3.4, 6.2, 9]) k.box(8, 0.14, 0.42, 0, y, 4.1, { c: '#e8e4da' });
    for (const s of [-1, 1]) k.box(1.05, 2.5, 0.5, s * 0.62, 0.6, 4.1, { c: verde, p: 2 }).box(0.72, 1.7, 0.54, s * 0.62, 1.2, 4.1, { c: '#ffe6b8', e: 0.8 });
    for (const s of [-3.9, -1.5, 1.5, 3.9]) k.cyl(0.36, 0.42, 7.6, s, 0.6, 6, { c: pietra, s: 16 }).box(1, 0.3, 1, s, 0.5, 6, { c: '#c8bca8' }).box(1, 0.35, 1, s, 8.1, 6, { c: '#c8bca8' });
    k.box(10.4, 2, 2.8, 0, 8.4, 5.2, { c: pietra }).box(10.8, 0.3, 3.2, 0, 10.4, 5.2, { c: '#c8bca8' });
    insegna(w, k, 0, 9.4, 6.72, 9.9, 1.66, 'UNIVERSITÀ DEGLI STUDI', { sfondo: '#f6f0e4', c: verde, bordo: 0, sub: 'DELL’INSUBRIA', telaio: '#c8bca8', luce: w.Z.day ? '#f4f0e8' : '#fff0dc' });
    // stendardi verdi con l'orologio fermo, e la torretta
    for (const s of [-1, 1]) k.box(1.5, 5.2, 0.1, s * 12, 4.6, 4.2, { c: verde }).box(1.5, 0.18, 0.14, s * 12, 4.6, 4.2, { c: '#e6c15a' }).cyl(0.42, 0.42, 0.14, s * 12, 7.6, 4.24, { c: '#e6c15a', rx: 1.57, mid: 1, s: 20 });
    k.box(4.4, 4, 4.4, 0, 11.6, -1, { c: '#b4694c', p: 1 }).box(4.9, 0.4, 4.9, 0, 15.6, -1, { c: pietra }).cyl(0, 3.3, 1.7, 0, 16, -1, { c: verde, s: 4, ry: Math.PI / 4, p: 3 });
    for (let q = 0; q < 4; q++) k.at(0, 0, -1, (q * Math.PI) / 2, () => w.clock(k, 0, 13.7, 2.26, 1.25));
    // biciclette degli studenti
    for (let i = 0; i < 4; i++)
      k.at(7.4 + i * 0.7, 0, 6.4, 0.15, () => {
        for (const z of [-0.5, 0.5]) k.tor(0.33, 0.028, 0, 0.35, z, { c: '#22242a', ry: 1.57, s: 20 });
        const c = ['#d8402a', '#3a78c0', '#e8b030', '#f0ece0'][i];
        k.box(0.04, 0.04, 0.8, 0, 0.62, 0, { c }).box(0.04, 0.5, 0.04, 0, 0.35, -0.22, { c, rx: 0.2 }).box(0.04, 0.6, 0.04, 0, 0.4, 0.45, { c, rx: -0.2 }).box(0.14, 0.05, 0.24, 0, 0.92, -0.3, { c: '#2a2226' }).box(0.5, 0.035, 0.035, 0, 1, 0.38, { c: '#2a2226' });
      });
  });
  w.lamps.push([18.6, 3.6, 61, '#ffd8a0']);
  for (const s of [-1, 1]) {
    aiuola(w, k, 19, 61 + s * 7.6, 3, 5, ['#f6f0e0', '#8ad0a8', '#ffd050'], 0);
    w.prop(19, 61 + s * 7.6, 2.4);
  }
  panca(w, k, 10.4, 67, -2.2);
};

/* ---------- Samarate: la casa dei genitori di Sofia ---------- */
const samarate = LAND.samarate;
LAND.samarate = (w, k) => {
  samarate(w, k);
  const [gx, gz] = w.S.casa;
  villetta(w, k, {
    muro: '#f3d9c4', tetto: '#8e4a34', persiane: '#2f6f78', basso: '#b4694c', civico: 'via Ferrini', telaio: '#2f6f78',
    fiori: [['#f0a0b8', '#e0463a', '#f6f0e0'], ['#8ad0a8', '#f6f0e0', '#c89af0']],
    albero: (kk, r) => {
      // ciliegio in fiore, rimasto a venerdì
      latif('#f0a8bc', '#f8c8d4')(kk, r);
      for (let i = 0; i < 12; i++) kk.sph(0.07, Math.sin(i * 2.4) * 1.2, 0.04, Math.cos(i * 2.4) * 1.2, { c: '#f8c8d4', ky: 0.3, s: 6 });
    },
  });
  // la targhetta di famiglia, la lanterna verde e una scopa appoggiata al muretto
  const v = Math.atan2(-gx, -gz),
    y = w.height(gx, gz),
    cx = gx + Math.sin(v) * 8,
    cz = gz + Math.cos(v) * 8;
  k.at(cx, y, cz, v, () => {
    insegna(w, k, -2.6, 1.55, 0.37, 0.6, 0.24, 'GENITORI DI SOFIA', { sfondo: '#d8b45a', c: '#3a2014', bordo: 0, telaio: '#8a6a2a' });
    k.at(3.15, 1.5, 0.3, 0, () => ARMI.scopa(k, 0, '#5affc8'), 0, 0.16, 1.1);
  });
  w.lamps.push([cx, y + 2.6, cz, '#8affc8']);
};
// il cuscino di Spugna, a destra del camino (lo usa anche js/gatti.js)
export const CUCCIA = [3, -4.5];
// la cucina ad angolo: basi, piano, lavello sotto i pensili, forno acceso con la cappa, frigorifero
function cucina(w, k, X, Zf, { legno, verde, rame }) {
  const base = '#c9bda2',
    piano = '#7a4e30',
    ante = '#8fb0a0';
  const modulo = (x, l, cass) => {
    k.box(l - 0.03, 0.8, 0.6, x, 0.1, 0.32, { c: base }).box(l - 0.03, 0.1, 0.5, x, 0, 0.3, { c: '#4a3a30' });
    if (cass) for (let i = 0; i < 3; i++) k.box(l - 0.12, 0.22, 0.03, x, 0.14 + i * 0.26, 0.63, { c: ante }).cyl(0.012, 0.012, 0.2, x, 0.27 + i * 0.26, 0.67, { c: rame, rz: 1.57, mid: 1, s: 6 });
    else for (const s of [-1, 1]) k.box(l / 2 - 0.09, 0.72, 0.03, x + (s * l) / 4, 0.14, 0.63, { c: ante }).box(l / 2 - 0.25, 0.54, 0.035, x + (s * l) / 4, 0.23, 0.635, { c: base }).sph(0.028, x + s * 0.09, 0.6, 0.68, { c: rame, s: 8 });
  };
  const pensile = (x, l, y = 1.75) => {
    k.box(l - 0.03, 0.85, 0.36, x, y, 0.2, { c: base });
    for (const s of [-1, 1]) k.box(l / 2 - 0.07, 0.77, 0.03, x + (s * l) / 4, y + 0.04, 0.39, { c: ante }).box(l / 2 - 0.22, 0.58, 0.035, x + (s * l) / 4, y + 0.13, 0.395, { c: base }).sph(0.026, x + s * 0.08, y + 0.14, 0.43, { c: rame, s: 8 });
    k.box(l, 0.05, 0.42, x, y + 0.85, 0.21, { c: piano, p: 2 });
  };
  const piastrelle = l => {
    for (let q = 0; q < 3; q++) for (let i = 0; i < Math.round(l / 0.3); i++) k.box(0.28, 0.26, 0.02, -l / 2 + 0.15 + i * 0.3, 0.97 + q * 0.27, 0.02, { c: (i + q) % 4 ? '#d8cfba' : verde });
  };
  // parete di fondo
  k.at(7.5, 0, -Zf + 0.02, 0, () => {
    const L = 4.5;
    piastrelle(L);
    modulo(-1.65, 1.2);
    modulo(0.9, 0.9, 1);
    modulo(1.8, 0.9);
    // la cucina a gas: il forno acceso, la torta dentro da tre giorni
    k.box(1.4, 0.88, 0.64, -0.3, 0, 0.33, { c: '#d8dcdc', p: 4 }).box(1.1, 0.46, 0.04, -0.3, 0.16, 0.65, { c: '#2a2426' }).box(0.86, 0.28, 0.05, -0.3, 0.25, 0.655, { c: '#ffb45a', e: 1.5 }).cyl(0.02, 0.02, 1, -0.3, 0.7, 0.72, { c: '#eef0f0', rz: 1.57, mid: 1, s: 8 });
    for (let i = 0; i < 5; i++) k.cyl(0.035, 0.035, 0.04, -0.74 + i * 0.22, 0.79, 0.67, { c: '#3a3436', rx: 1.57, mid: 1, s: 10 });
    k.box(1.42, 0.05, 0.68, -0.3, 0.9, 0.34, { c: '#c4caca', p: 4 });
    for (const x of [-0.62, 0.02]) for (const z of [0.2, 0.48]) k.cyl(0.11, 0.12, 0.03, x, 0.95, z, { c: '#2a2628', s: 14 });
    k.cyl(0.2, 0.18, 0.24, -0.62, 0.98, 0.22, { c: rame, s: 18, p: 4 }).cyl(0.21, 0.21, 0.03, -0.62, 1.22, 0.22, { c: '#e8a06a', s: 18 }).sph(0.035, -0.62, 1.28, 0.22, { c: legno, s: 8 });
    // il piano, con la cappa sopra i fuochi
    k.box(1.24, 0.07, 0.68, -1.65, 0.9, 0.34, { c: piano, p: 2 }).box(1.86, 0.07, 0.68, 1.33, 0.9, 0.34, { c: piano, p: 2 });
    k.box(1.5, 0.12, 0.7, -0.3, 1.85, 0.36, { c: rame, p: 4 }).box(1.1, 0.35, 0.52, -0.3, 1.97, 0.28, { c: base }).box(0.62, 2.4, 0.4, -0.3, 2.3, 0.22, { c: base });
    pensile(-1.65, 1.2);
    pensile(1.05, 1.2);
    // tagliere, pane, limoni
    k.box(0.5, 0.03, 0.3, 1, 0.97, 0.36, { c: '#c89a60', p: 2 }).sph(0.15, 1.02, 1.06, 0.36, { c: '#c8843f', ky: 0.6, kx: 1.3, s: 12 }).cyl(0.17, 0.1, 0.09, -1.75, 0.97, 0.36, { c: verde, s: 18 });
    for (const [x, z] of [[-1.8, 0.33], [-1.7, 0.4], [-1.73, 0.29]]) k.sph(0.055, x, 1.08, z, { c: '#f0d040', s: 8 });
  });
  // parete di destra: lavello, credenza, frigorifero
  k.at(X - 0.02, 0, -3.9, -1.5708, () => {
    piastrelle(3.6);
    modulo(-1.35, 0.9, 1);
    modulo(-0.3, 1.2);
    modulo(0.75, 0.9);
    k.box(3.1, 0.07, 0.68, -0.32, 0.9, 0.34, { c: piano, p: 2 }).box(0.78, 0.03, 0.46, -0.3, 0.955, 0.34, { c: '#d8dede', p: 4 }).box(0.64, 0.035, 0.34, -0.3, 0.956, 0.36, { c: '#8a9494' });
    k.cyl(0.02, 0.025, 0.34, -0.3, 0.97, 0.12, { c: '#d8dede', s: 10, p: 4 }).cyl(0.017, 0.017, 0.24, -0.3, 1.3, 0.22, { c: '#d8dede', rx: 1.57, mid: 1, s: 8, p: 4 });
    pensile(-1.35, 0.9);
    pensile(0.75, 0.9);
    // la mensola coi piatti
    k.box(1.2, 0.05, 0.28, -0.3, 1.95, 0.15, { c: piano, p: 2 });
    for (let i = 0; i < 5; i++) k.cyl(0.14, 0.14, 0.02, -0.74 + i * 0.22, 2.14, 0.13, { c: i % 2 ? '#f6f0e4' : '#cfe6dc', rx: 1.4, mid: 1, s: 18 });
    // il frigorifero, coi disegni attaccati
    k.box(0.95, 2.05, 0.72, 1.78, 0.03, 0.38, { c: '#cfe2da' }).box(0.96, 0.03, 0.73, 1.78, 1.32, 0.385, { c: '#8fb0a4' });
    for (const y of [0.85, 1.5]) k.cyl(0.02, 0.02, 0.3, 1.42, y, 0.78, { c: '#eef2f0', s: 8, p: 4 });
    k.box(0.24, 0.3, 0.01, 1.9, 1.5, 0.748, { c: '#fff8e8', rz: 0.06 }).box(0.2, 0.16, 0.01, 1.72, 0.95, 0.748, { c: '#ffe0a8', rz: -0.08 }).sph(0.025, 1.9, 1.78, 0.755, { c: '#e0463a', s: 6 }).sph(0.025, 1.72, 1.1, 0.755, { c: '#5a8ae0', s: 6 });
  });
  for (const x of [5.6, 6.6, 7.6, 8.6]) w.prop(x, -Zf + 0.4, 0.7);
  for (const z of [-5.2, -4.4, -3.6, -2.8, -2.1]) w.prop(X - 0.4, z, 0.7);
}
LAND.casa_sofy = (w, k) => {
  const X = 9.8,
    Zf = 6.4,
    H = 4.7,
    legno = '#5a3826',
    verde = '#2f6f68',
    rame = '#d8824a';
  stanza(w, k, { X, Z: Zf, H, muro: '#f4dcc4', zocc: '#a8c4b4', legno, pav: '#b08058', doghe: '#8a5e3c', soff: '#efdcc0' });
  // il camino, col calderone di Sofia appeso
  k.at(0, 0, -Zf, 0, () => {
    k.box(3.8, 0.2, 1.7, 0, 0, 0.7, { c: '#a89c90', p: 1 });
    for (const s of [-1, 1]) k.box(0.75, 2, 1, s * 1.35, 0.2, 0.45, { c: '#b4694c', p: 1 });
    k.box(2, 1.8, 0.2, 0, 0.2, 0.06, { c: '#2a2020', p: 1 }).box(3.9, 0.24, 1.3, 0, 2.1, 0.55, { c: legno, p: 2 }).box(2.6, 2.4, 0.9, 0, 2.3, 0.35, { c: '#f4dcc4' }).box(2.62, 0.2, 0.92, 0, 2.34, 0.35, { c: verde });
    for (let i = 0; i < 4; i++) k.cyl(0.09, 0.11, 1, (i % 2) * 0.1 - 0.05, 0.3 + (i > 1 ? 0.16 : 0), 0.42 + (i % 2) * 0.2, { c: '#4a2c1a', rz: 1.57, ry: (i - 1.5) * 0.35, mid: 1, s: 8, p: 2 });
    k.cyl(0.015, 0.015, 0.75, 0, 1.35, 0.5, { c: '#2a2426', s: 5 }).sph(0.36, 0, 1, 0.5, { c: '#2a2e36', ky: 0.8, s: 18, p: 4 }).tor(0.32, 0.035, 0, 1.23, 0.5, { c: rame, rx: 1.57, s: 22 }).cyl(0.3, 0.3, 0.02, 0, 1.21, 0.5, { c: '#5affc8', e: 1.6, s: 18 });
    // sulla mensola: foto di famiglia, candele verdi, una luna di rame
    for (const x of [-1.4, -0.95]) k.box(0.34, 0.42, 0.05, x, 2.35, 0.75, { c: rame, rx: -0.12, p: 4 }).box(0.25, 0.32, 0.06, x, 2.4, 0.76, { c: '#efe4cc', rx: -0.12 }).sph(0.045, x - 0.04, 2.6, 0.81, { c: '#e8b898', s: 8 }).sph(0.045, x + 0.05, 2.59, 0.81, { c: '#e8b898', s: 8 }).sph(0.05, x + 0.05, 2.62, 0.79, { c: '#c0502a', s: 8, ky: 0.7 });
    for (const x of [0.5, 0.72, 0.94]) k.cyl(0.04, 0.04, 0.2 + (x % 0.3), x, 2.34, 0.8, { c: '#cfeede', s: 8 }).sph(0.04, x, 2.62 + (x % 0.3), 0.8, { c: '#8affc8', e: 3, s: 6, ky: 1.6 });
    k.tor(0.2, 0.03, 1.42, 2.6, 0.78, { c: '#ffd8a0', arc: 4.2, rz: 1, s: 22, e: 0.4 });
  });
  w.prop(0, -Zf + 0.7, 1.6);
  fiamma(w, 0, 0.34, -Zf + 0.5, 0.55);
  w.lamps.push([0, 1.6, -Zf + 2.6, '#e8894a']);
  k.box(4.6, 0.03, 3, 0, 0.01, -2.6, { c: verde, ao: 0 }).box(4.2, 0.035, 2.6, 0, 0.012, -2.6, { c: '#e8c890', ao: 0 }).box(3.8, 0.04, 2.2, 0, 0.014, -2.6, { c: '#3f8a80', ao: 0 });
  // il divano, di fianco al camino
  k.at(-3.75, 0, -3, 1.42, () => {
    k.box(2.6, 0.42, 0.95, 0, 0.08, 0, { c: '#c8705a' }).box(2.6, 0.75, 0.25, 0, 0.3, -0.45, { c: '#c8705a', rx: -0.1 });
    for (const s of [-1, 1]) k.box(0.24, 0.62, 0.95, s * 1.25, 0.08, 0, { c: '#c8705a' }).box(0.42, 0.42, 0.16, s * 0.8, 0.52, -0.22, { c: s > 0 ? verde : '#e8c890', rx: -0.25 });
    k.box(2.1, 0.14, 0.72, 0, 0.48, 0.06, { c: '#f0dcc4' });
  });
  for (const z of [-3.7, -2.3]) w.prop(-3.75, z, 0.85);
  // la tavola in mezzo alla stanza, col caffè e la torta cruda
  k.at(0, 0, 1.3, 0, () => {
    k.box(3.2, 0.09, 1.2, 0, 0.76, 0, { c: '#9a6a40', p: 2 });
    for (const s of [-1, 1]) for (const q of [-1, 1]) k.box(0.11, 0.76, 0.11, s * 1.45, 0, q * 0.48, { c: legno });
    for (const s of [-1, 1]) for (const x of [-0.9, 0.1, 1]) sedia(k, x, s * 1, s > 0 ? Math.PI : 0, legno, '#d8b078');
    for (const x of [-0.95, 0.05, 0.9]) tazza(k, x, 0.85, 0.3);
    k.cyl(0.09, 0.12, 0.17, -0.4, 0.85, 0, { c: '#c4ccd0', s: 8, p: 4 }).cyl(0.13, 0.09, 0.17, -0.4, 1.02, 0, { c: '#c4ccd0', s: 8, p: 4 }).cyl(0.3, 0.3, 0.05, 0.6, 0.85, -0.1, { c: rame, s: 22, p: 4 }).cyl(0.27, 0.27, 0.09, 0.6, 0.88, -0.1, { c: '#f8ecc8', s: 22 });
  });
  for (const x of [-1.2, 0, 1.2]) w.prop(x, 1.3, 0.95);
  lampada(w, k, 0, 1.3, H, verde);
  w.lamps.push([-5, 3, 2, '#ffd49a']);
  // l'angolo di Sofia: barattoli, libri, la rastrelliera delle scope
  k.at(X - 0.45, 0, 3, -1.57, () => {
    k.box(2.8, 3, 0.5, 0, 0, -0.05, { c: '#6a4430', p: 2 });
    for (let q = 0; q < 4; q++) {
      k.box(2.5, 0.6, 0.1, 0, 0.12 + q * 0.72, 0.18, { c: '#3a2418' }).box(2.6, 0.06, 0.4, 0, 0.08 + q * 0.72, 0.12, { c: '#8a5e3c', p: 2 });
      for (let i = 0; i < 7; i++) {
        const x = -1.05 + i * 0.35,
          y = 0.14 + q * 0.72;
        if ((i + q) % 3) k.cyl(0.095, 0.095, 0.24, x, y, 0.24, { c: ['#5affc8', '#c89af0', '#ffb870', '#8ad0ff'][(i + q * 2) % 4], e: 0.7, s: 12 }).cyl(0.07, 0.09, 0.06, x, y + 0.24, 0.24, { c: '#d8d0c0', s: 12 }).cyl(0.06, 0.06, 0.07, x, y + 0.29, 0.24, { c: '#8a5a34', s: 10 });
        else for (let b = 0; b < 3; b++) k.box(0.08, 0.36 + b * 0.04, 0.24, x - 0.1 + b * 0.1, y, 0.2, { c: ['#8a2f2a', '#2f5a68', '#6a3f7a'][(b + i) % 3] });
      }
    }
  });
  w.prop(X - 0.6, 3, 1.35);
  k.at(-6.4, 0, -Zf + 0.24, 0, () => {
    k.box(1.9, 0.12, 0.16, 0, 1.75, 0, { c: legno, p: 2 });
    for (const [x, c] of [[-0.6, '#5affc8'], [0, '#c89af0'], [0.6, '#ffb870']]) k.at(x, 1.1, 0.12, 0, () => ARMI.scopa(k, 0, c), 0, 0.03, 0.95);
  });
  // erbe appese alle travi
  for (let i = 0; i < 7; i++) {
    const x = 4.9 + i * 0.6;
    k.cyl(0.01, 0.01, 0.5, x, H - 0.85, -4.7, { c: '#8a6a44', s: 4 }).cyl(0.03, 0.15, 0.42, x, H - 1.3, -4.7, { c: ['#7a9a5a', '#a87ac0', '#8aa86a', '#d8a848'][i % 4], s: 8, p: 5 });
  }
  cucina(w, k, X, Zf, { legno, verde, rame });
  // la cuccia di Spugna: un cuscinone davanti al fuoco
  k.at(CUCCIA[0], 0, CUCCIA[1], 0.3, () => {
    k.sph(0.72, 0, 0.09, 0, { c: '#d8b078', ky: 0.17, kz: 0.8, s: 22 }).sph(0.56, 0, 0.15, 0, { c: '#f0e2c8', ky: 0.13, kz: 0.8, s: 20 });
    for (const a of [0.8, 2.35, 3.95, 5.5]) k.sph(0.07, Math.sin(a) * 0.68, 0.1, Math.cos(a) * 0.55, { c: verde, s: 8 });
    // l'osso di gomma e la ciotola
    k.cyl(0.026, 0.026, 0.2, 0.78, 0.04, 0.5, { c: '#e8604a', rz: 1.57, ry: 0.5, mid: 1, s: 8 });
    for (const q of [-1, 1]) for (const e of [-1, 1]) k.sph(0.04, 0.78 + q * 0.09 + e * 0.02, 0.04, 0.5 - q * 0.05 + e * 0.035, { c: '#e8604a', s: 8 });
    k.cyl(0.13, 0.17, 0.09, 0.95, 0, -0.1, { c: verde, s: 18 }).cyl(0.11, 0.11, 0.01, 0.95, 0.085, -0.1, { c: '#8ac8e0', s: 16 });
  });
  // il vestito, sotto un lenzuolo
  k.at(-7.6, 0, 2.7, 1.9, () => {
    k.cyl(0.4, 0.44, 0.06, 0, 0, 0, { c: legno, s: 18 }).cyl(0.2, 0.72, 1.05, 0, 0.12, 0, { c: '#f6f2ea', s: 16 }).cyl(0.26, 0.2, 0.42, 0, 1.15, 0, { c: '#f6f2ea', s: 14 }).sph(0.25, 0, 1.6, 0, { c: '#f6f2ea', ky: 0.7, s: 14 }).sph(0.1, 0, 1.8, 0, { c: '#f6f2ea', s: 10 });
    for (let i = 0; i < 10; i++) k.at(0, 0, 0, (i * TAU) / 10, () => k.box(0.06, 1.1, 0.05, 0, 0.1, 0.5, { c: '#e2dccf', rx: -0.42 }));
    insegna(w, k, 0, 1.25, 0.42, 0.62, 0.4, 'STE, NO', { sfondo: '#fff8e8', c: '#b83a2c', sub: 'non sbirciare', telaio: '#d8c8a8' });
  });
  w.prop(-7.6, 2.7, 0.9);
  finestra(k, -X + 0.06, 0.2, 1.57, ['#8ac0b0', '#e8dcc0'], legno);
  finestra(k, 4.8, Zf - 0.06, Math.PI, ['#8ac0b0', '#e8dcc0'], legno);
  finestra(k, -4.8, Zf - 0.06, Math.PI, ['#8ac0b0', '#e8dcc0'], legno);
  k.box(1.9, 2.9, 0.1, 0, 0, Zf - 0.05, { c: '#fbf4e2' }).box(1.5, 2.65, 0.16, 0, 0, Zf - 0.07, { c: verde, p: 2 }).box(0.9, 0.7, 0.2, 0, 1.6, Zf - 0.07, { c: '#ffa878', e: 0.8 });
  w.clock(k, 3.4, 2.7, -Zf + 0.1, 0.45);
};
