// Il Parco Fara Forni di Vedano: il cancellone, la pista attorno al campo da basket, a destra il prato
// col Colosso, a sinistra i due campi da tennis, come nel parco vero. Misure sue: x a destra di chi entra, z negativa verso il fondo.
import { THREE, TAU } from './core.js';
import { LAND, PARCO, colosso, latif, panca, siepe } from './luoghi.js';
import { insegna } from './paesi.js';

const { da, X0, X1, FONDO } = PARCO,
  FERRO = { c: '#2c3a34' },
  RIGA = { c: '#f4f0e6', ao: 0 },
  // la pista: mezzo rettilineo, raggio interno, larghezza di una corsia, corsie
  [MR, RI, CO, NC] = [16, 11.5, 1.1, 4],
  RE = RI + CO * NC,
  ZC = -21; // la mezzeria del parco
// dalla misura del parco all'angolo del mondo, per chi guarda verso (x, z)
const verso = (x, z) => PARCO.p[2] + Math.atan2(x, z);

// una superficie qualunque, visibile da tutte e due le parti se o.due
export function telo(k, f, nu, nv, o) {
  const P = [],
    N = [],
    a = new THREE.Vector3(),
    b = new THREE.Vector3();
  const tri = (p, q, r) => {
    a.subVectors(q, p);
    b.subVectors(r, p);
    a.cross(b).normalize();
    for (const v of [p, q, r]) P.push(v.x, v.y, v.z), N.push(a.x, a.y, a.z);
  };
  const V = (i, j) => new THREE.Vector3(...f(i / nu, j / nv));
  for (let i = 0; i < nu; i++)
    for (let j = 0; j < nv; j++) {
      const [p, q, r, s] = [V(i, j), V(i + 1, j), V(i + 1, j + 1), V(i, j + 1)];
      tri(p, q, r);
      tri(p, r, s);
      if (o.due) tri(p, r, q), tri(p, s, r);
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
  k.add(g, 1, 1, 1, 0, 0, 0, { ao: 0, ...o });
}
// anello da stadio: due rettilinei e due curve, fra i raggi r0 e r1
const giro = (t, r) => {
  const c = Math.PI * RI,
    L = 4 * MR + 2 * c;
  let d = t * L;
  if (d < 2 * MR) return [-MR + d, ZC + r];
  if ((d -= 2 * MR) < c) return [MR + Math.sin(d / RI) * r, ZC + Math.cos(d / RI) * r];
  if ((d -= c) < 2 * MR) return [MR - d, ZC - r];
  d -= 2 * MR;
  return [-MR - Math.sin(d / RI) * r, ZC - Math.cos(d / RI) * r];
};
const anello = (k, r0, r1, y, c) =>
  telo(k, (u, v) => {
    const [x, z] = giro(u, r1 + (r0 - r1) * v);
    return [x, y, z];
  }, 200, 1, { c });
// righe per terra: un segmento e un arco
const riga = (k, x0, z0, x1, z1, y, L = 0.07) => k.box(Math.abs(x1 - x0) + L, 0.012, Math.abs(z1 - z0) + L, (x0 + x1) / 2, y, (z0 + z1) / 2, RIGA);
const arco = (k, x, z, R, a0, a1, y) =>
  telo(k, (u, v) => {
    const a = a1 + (a0 - a1) * u,
      r = R + 0.035 - v * 0.07;
    return [x + Math.sin(a) * r, y, z + Math.cos(a) * r];
  }, 28, 1, RIGA);

function cancellata(w, k) {
  const lato = (x0, z0, x1, z1) => {
    const L = Math.hypot(x1 - x0, z1 - z0),
      n = Math.round(L / 0.36),
      m = Math.max(1, Math.round(L / 5.5));
    k.at((x0 + x1) / 2, 0, (z0 + z1) / 2, z0 === z1 ? 0 : Math.PI / 2, () => {
      k.box(L, 0.95, 0.36, 0, -0.4, 0, { c: '#b8ac98', p: 1 }).box(L, 0.08, 0.46, 0, 0.55, 0, { c: '#d8cdb8' });
      for (let i = 1; i < n; i++) k.box(0.04, 1.65, 0.04, -L / 2 + (L * i) / n, 0.6, 0, FERRO).cyl(0, 0.05, 0.16, -L / 2 + (L * i) / n, 2.25, 0, { ...FERRO, s: 4 });
      for (const y of [0.78, 2.05]) k.box(L, 0.06, 0.07, 0, y, 0, FERRO);
      for (let i = 0; i <= m; i++) k.box(0.44, 2.6, 0.44, -L / 2 + (L * i) / m, -0.3, 0, { c: '#b8ac98', p: 1 }).box(0.58, 0.1, 0.58, -L / 2 + (L * i) / m, 2.3, 0, { c: '#d8cdb8' });
    });
  };
  lato(X0, 0, -3.9, 0);
  lato(3.9, 0, X1, 0);
  lato(X0, FONDO, X1, FONDO);
  lato(X0, 0, X0, FONDO);
  lato(X1, 0, X1, FONDO);
  // il cancellone: due pilastri, le ante spalancate e l'arco col nome
  for (const s of [-1, 1]) {
    k.box(1.1, 4.4, 1.1, s * 3.75, -0.3, 0, { c: '#c9bba4', p: 1 }).box(1.4, 0.22, 1.4, s * 3.75, 4.1, 0, { c: '#e4dac6' }).sph(0.34, s * 3.75, 4.6, 0, { c: '#ffe0a0', e: w.Z.day ? 0.2 : 2, s: 14 });
    k.at(s * 3.15, 0, -0.1, s * 1.32, () => {
      for (let i = 0; i < 11; i++) k.box(0.05, 2.5 + Math.sin((i / 10) * 1.57) * 0.6, 0.05, -s * (0.1 + i * 0.28), 0.1, 0, FERRO);
      for (const y of [0.16, 1.2, 2.45]) k.box(2.95, 0.08, 0.07, -s * 1.5, y, 0, FERRO);
    });
    w.prop(...da(s * 3.75, 0), 0.8);
  }
  for (const y of [4.25, 5.35]) k.box(6.6, 0.1, 0.1, 0, y, 0, FERRO);
  insegna(w, k, 0, 4.85, 0.1, 6.2, 0.95, 'PARCO FARA FORNI', { sfondo: '#2f4a3c', c: '#f4ecd0' });
  k.box(6.3, 1.05, 0.08, 0, 4.32, 0.03, { c: '#2c3a34' });
  if (!w.Z.day) w.lamps.push([...da(0, -1.5).toSpliced(1, 0, 3.6), '#ffd49a']);
}

function canestro(w, k, s) {
  const x = s * 14;
  k.at(x, 0, ZC, s > 0 ? -Math.PI / 2 : Math.PI / 2, () => {
    // qui z guarda il centro del campo
    k.box(0.7, 0.3, 0.9, 0, 0, -1, { c: '#3a4a6a' }).cyl(0.11, 0.13, 3.5, 0, 0, -1, { c: '#3a4a6a', s: 10, p: 4 }).box(0.12, 0.12, 1.9, 0, 3.4, -0.1, { c: '#3a4a6a', p: 4 }).box(0.08, 0.08, 1.7, 0, 2.95, -0.2, { c: '#3a4a6a', rx: -0.3 });
    k.box(1.8, 1.05, 0.05, 0, 2.9, 0.9, { c: '#f4f2ec' });
    for (const y of [2.9, 3.9]) k.box(1.8, 0.05, 0.02, 0, y, 0.94, { c: '#c0392b' });
    for (const q of [-1, 1]) k.box(0.05, 1.05, 0.02, q * 0.88, 2.9, 0.94, { c: '#c0392b' }).box(0.04, 0.45, 0.02, q * 0.29, 3.05, 0.94, { c: '#c0392b' });
    for (const y of [3.05, 3.46]) k.box(0.6, 0.04, 0.02, 0, y, 0.94, { c: '#c0392b' });
    k.tor(0.23, 0.02, 0, 3.05, 1.24, { c: '#e8602a', rx: 1.57, s: 20 }).box(0.14, 0.05, 0.16, 0, 3.02, 0.98, { c: '#e8602a' });
    for (let i = 0; i < 12; i++) {
      const a = (i * TAU) / 12;
      k.cyl(0.007, 0.007, 0.42, Math.sin(a) * 0.185, 2.63, 1.24 + Math.cos(a) * 0.185, { c: '#f8f8f4', s: 4, rx: Math.cos(a) * 0.2, rz: -Math.sin(a) * 0.2 });
    }
    k.tor(0.16, 0.008, 0, 2.75, 1.24, { c: '#f8f8f4', rx: 1.57, s: 14 });
  });
  w.prop(...da(x + s, ZC), 0.55);
}

function pista(w, k) {
  anello(k, RI, RE, 0.03, '#b04a38');
  for (let i = 0; i <= NC; i++) anello(k, RI + i * CO - 0.035, RI + i * CO + 0.035, 0.05, '#f4f0e6');
  // il traguardo a scacchi e le partenze scalate, sul rettilineo davanti all'ingresso
  for (let i = 0; i < 16; i++) for (const j of [0, 1]) k.box(0.27, 0.012, 0.27, 10 + j * 0.27, 0.052, ZC + RI + 0.14 + i * 0.275, { c: (i + j) % 2 ? '#22242a' : '#f4f0e6', ao: 0 });
  for (let i = 0; i < NC; i++) riga(k, -13 + i * 1.3, ZC + RI + i * CO, -13 + i * 1.3, ZC + RI + (i + 1) * CO, 0.052, 0.09);
  k.at(12.4, 0, ZC + RE + 0.9, 0, () => {
    for (const s of [-1, 1]) k.cyl(0.04, 0.04, 1.75, s * 0.8, 0, 0, { ...FERRO, s: 8 });
    k.box(1.8, 0.6, 0.05, 0, 1.15, 0, FERRO);
    insegna(w, k, 0, 1.45, 0.04, 1.7, 0.52, '200 METRI', { sfondo: '#b04a38', c: '#fff6e4' });
  });
  w.prop(...da(12.4, ZC + RE + 0.9), 0.7);

  // il campo da basket, col lato lungo verso l'ingresso
  const y = 0.062;
  k.box(30.4, 0.05, 17.4, 0, -0.01, ZC, { c: '#6cb0e0', ao: 0 }).box(28, 0.012, 15, 0, 0.041, ZC, { c: '#e4684e', ao: 0 });
  for (const s of [-1, 1]) {
    riga(k, -14, ZC + s * 7.5, 14, ZC + s * 7.5, y);
    riga(k, s * 14, ZC - 7.5, s * 14, ZC + 7.5, y);
    k.box(5.8, 0.012, 4.9, s * 11.1, 0.048, ZC, { c: '#6cb0e0', ao: 0 });
    for (const q of [-1, 1]) riga(k, s * 14, ZC + q * 2.45, s * 8.2, ZC + q * 2.45, y), riga(k, s * 14, ZC + q * 6.6, s * 11, ZC + q * 6.6, y);
    riga(k, s * 8.2, ZC - 2.45, s * 8.2, ZC + 2.45, y);
    arco(k, s * 8.2, ZC, 1.8, s > 0 ? Math.PI : 0, s > 0 ? TAU : Math.PI, y + 0.012);
    const a = Math.acos(6.6 / 6.75);
    arco(k, s * 12.43, ZC, 6.75, s > 0 ? Math.PI + a : a, s > 0 ? TAU - a : Math.PI - a, y + 0.012);
    canestro(w, k, s);
  }
  riga(k, 0, ZC - 7.5, 0, ZC + 7.5, y);
  k.cyl(1.8, 1.8, 0.012, 0, 0.046, ZC, { c: '#6cb0e0', ao: 0, s: 32 });
  arco(k, 0, ZC, 1.8, 0, TAU, y + 0.012);
  k.sph(0.12, 10.6, 0.18, ZC + 3.4, { c: '#d8702a', s: 14 });
}

/* Un albero del parco: chioma larga, come i tigli e i cedri di quello vero */
const VERDI = [['#6a8f44', '#86a850'], ['#557a3e', '#739a4a'], ['#5f8466', '#7da084'], ['#7a9640', '#98b058']];
function albero(w, k, u, v, s, i = 0) {
  k.at(...da(u, v).toSpliced(1, 0, -0.1), u * 1.7, () => latif(...VERDI[i % 4])(k, w.r), 0, 0, s);
  w.prop(...da(u, v), 0.42 * s);
}
// il tavolo di legno con le due panche
function picnic(w, k, u, v, ry) {
  k.at(...da(u, v).toSpliced(1, 0, 0), PARCO.p[2] + ry, () => {
    k.box(1.8, 0.07, 0.8, 0, 0.74, 0, { c: '#9a6a40', p: 2 });
    for (const s of [-1, 1]) k.box(1.8, 0.06, 0.28, 0, 0.44, s * 0.72, { c: '#8a5e3a', p: 2 }).box(0.08, 0.76, 0.1, s * 0.65, 0, 0.28, { c: '#6a4630', rx: 0.35 }).box(0.08, 0.76, 0.1, s * 0.65, 0, -0.28, { c: '#6a4630', rx: -0.35 }).box(0.08, 0.07, 1.6, s * 0.65, 0.38, 0, { c: '#6a4630' });
  });
  w.prop(...da(u, v), 0.95);
}

/* A destra: il prato con le panchine e il Colosso, lo slargo coi tavoli, gli alberi grandi verso il fondo */
function prato(w, k) {
  const [gx, gz] = [45.6, -15],
    [x, z] = da(gx, gz);
  colosso(w, k, x, z, verso(-34, 18));
  for (const [u, v] of [[37, -9.5], [36.6, -16.5], [44, -4.9]]) panca(w, k, ...da(u, v), verso(gx - u, gz - v));
  for (const [u, v] of [[40.3, -27.4], [37.8, -33]]) panca(w, k, ...da(u, v), verso(39 - u, -30.4 - v));
  picnic(w, k, 46.2, -29.4, 0.5), picnic(w, k, 44.4, -34.6, -0.3);
  for (const [i, [u, v, s]] of [[52, -5, 1.15], [52.2, -22.5, 1.3], [51.6, -30, 1.2], [52, -38, 1.25], [42.6, -39.2, 1.05], [37.2, -23, 1.25], [43, -24, 1.1], [36.8, -37.4, 1.15], [30.6, -36.8, 1.1], [29.8, -5.9, 1]].entries()) albero(w, k, u, v, s, i);
  for (let i = 0; i < 6; i++) siepe(w, k, ...da(37.5 + i * 2.6, -1.2), 2.5, PARCO.p[2], 0.8);
}
// fra il tennis e il basket: l'ombra, la panchina, le sbarre per allenarsi
function boschetto(w, k) {
  for (const [i, [u, v, s]] of [[-30.8, -6.2, 1.2], [-25.6, -4.9, 0.95], [-31.4, -36.2, 1.1], [-32.8, -40.2, 1.15], [-17, -39.9, 0.9], [2, -40.2, 0.95], [17, -39.9, 0.9]].entries()) albero(w, k, u, v, s, i + 1);
  panca(w, k, ...da(-28.2, -7), verso(20, -14));
  k.at(...da(-27, -39.3).toSpliced(1, 0, 0), PARCO.p[2], () => {
    k.box(5, 0.04, 2.4, 0, -0.01, 0, { c: '#3a4048', ao: 0 });
    for (const [x, y] of [[-2, 2.4], [-0.4, 2.4], [1.1, 1.3], [2.1, 1.3]]) k.cyl(0.05, 0.05, y, x, 0, 0, { c: '#e8b040', s: 10, p: 4 });
    k.cyl(0.03, 0.03, 1.6, -1.2, 2.32, 0, { ...FERRO, s: 10, rz: 1.57, mid: 1 }).cyl(0.03, 0.03, 1, 1.6, 1.24, 0, { ...FERRO, s: 10, rz: 1.57, mid: 1 });
  });
  for (const x of [-29, -27.4, -25.9, -24.9]) w.prop(...da(x, -39.3), 0.15);
}

/* A sinistra i due campi da tennis affiancati, blu nel verde: uno all'aperto, l'altro sotto la tensostruttura */
const TX = -46.7,
  [TA, TB] = [-11.4, -29.3],
  [M, L, CAMP] = [8.4, 25.8, 4], // della tensostruttura: mezza luce, lunghezza, campate
  alto = u => 3.5 + 4.8 * Math.pow(Math.max(0, Math.cos(u * Math.PI * 0.5)), 0.75);
// un campo, col lato lungo lungo la sua z
function campo(k, W) {
  k.box(W, 0.05, L, 0, -0.01, 0, { c: '#7fa874', ao: 0 }).box(10.97, 0.012, 23.77, 0, 0.041, 0, { c: '#4468b4', ao: 0 });
  const y = 0.055,
    [d, s, f, b] = [5.485, 4.115, 11.885, 6.4];
  for (const q of [-1, 1]) {
    riga(k, q * d, -f, q * d, f, y);
    riga(k, q * s, -f, q * s, f, y);
    riga(k, -d, q * f, d, q * f, y);
    riga(k, -s, q * b, s, q * b, y);
    riga(k, 0, q * f, 0, q * (f - 0.25), y);
    k.cyl(0.05, 0.05, 1.1, q * 6.2, 0, 0, { ...FERRO, s: 10 });
  }
  riga(k, 0, -b, 0, b, y);
  // la rete
  for (let i = 0; i <= 62; i++) k.box(0.012, 0.86, 0.012, -6.2 + i * 0.2, 0.06, 0, { c: '#1c2226' });
  for (let i = 0; i < 7; i++) k.box(12.4, 0.012, 0.012, 0, 0.08 + i * 0.13, 0, { c: '#1c2226' });
  k.box(12.4, 0.08, 0.03, 0, 0.91, 0, { c: '#f8f6ee' }).box(0.06, 0.9, 0.03, 0, 0.04, 0, { c: '#f8f6ee' });
  // la sedia dell'arbitro
  k.at(7, 0, 0, -Math.PI / 2, () => {
    for (const q of [-1, 1]) for (const e of [-1, 1]) k.box(0.05, 1.7, 0.05, q * 0.3, 0, e * 0.32, { c: '#e8e4d8', rx: e * -0.08 });
    for (let i = 1; i < 5; i++) k.box(0.6, 0.04, 0.05, 0, i * 0.33, 0.36, { c: '#e8e4d8' });
    k.box(0.7, 0.06, 0.6, 0, 1.68, 0, { c: '#3f7a4c' }).box(0.7, 0.6, 0.05, 0, 1.74, -0.28, { c: '#3f7a4c' });
  });
  for (const [u, v] of [[1.8, 3], [-3.2, -7.5], [4.6, 9]]) k.sph(0.05, u, 0.1, v, { c: '#d8f04a', s: 8, e: 0.2 });
}
function tennis(w, k) {
  k.at(TX, 0, TA, Math.PI / 2, () => campo(k, 13.6));
  k.at(TX, 0, TB, Math.PI / 2, () => {
    campo(k, 16);
    // il telo: fra un'arcata e l'altra si abbassa un poco
    const telaio = (u, v) => [u * M, alto(u) - 0.3 * Math.abs(Math.sin(v * Math.PI * CAMP)) * Math.cos(u * 1.2), (v - 0.5) * L];
    for (let c = 0; c < CAMP; c++) telo(k, (i, j) => telaio(i * 2 - 1, (c + j) / CAMP), 20, 6, { c: '#efeee6', due: 1, e: w.Z.day ? 0.08 : 0.14 });
    for (const q of [-1, 1]) {
      // la bordura verde e le lunette in testa
      telo(k, (i, j) => [q * (M + 0.02), 3.5 - j * 0.45 * (0.7 + 0.3 * Math.abs(Math.sin(i * Math.PI * 16))), (i - 0.5) * L], 96, 1, { c: '#3f7a4c', due: 1 });
      telo(k, (i, j) => [(i * 2 - 1) * M, 3.5 + (alto(i * 2 - 1) - 3.5) * j, (q * L) / 2], 20, 1, { c: '#e4e6e0', due: 1, e: w.Z.day ? 0.08 : 0.14 });
      k.box(M * 2, 0.12, 0.12, 0, 3.42, (q * L) / 2, { c: '#a87848', p: 2 });
    }
    // le arcate di legno lamellare coi loro montanti
    for (let c = 0; c <= CAMP; c++) {
      const z = (c / CAMP - 0.5) * L;
      for (const q of [-1, 1]) k.box(0.24, 3.55, 0.3, q * M, 0, z, { c: '#a87848', p: 2 }).box(0.5, 0.2, 0.5, q * M, 0, z, { c: '#8a8478' });
      for (let i = 0; i < 20; i++) {
        const [u0, u1] = [i / 10 - 1, (i + 1) / 10 - 1],
          [dx, dy] = [(u1 - u0) * M, alto(u1) - alto(u0)];
        k.box(Math.hypot(dx, dy) + 0.05, 0.26, 0.2, ((u0 + u1) / 2) * M * 0.97, (alto(u0) + alto(u1)) / 2 - 0.24, z, { c: '#a87848', p: 2, rz: Math.atan2(dy, dx), mid: 1 });
      }
      if (c % 2) k.box(0.9, 0.1, 0.3, 0, 7.7, z, { c: '#fff4d8', e: w.Z.day ? 0.4 : 2.4 });
    }
  });
  w.tetti.push((x, z, y) => {
    const [a, b] = PARCO.a(x, z),
      u = Math.abs(b - TB) / M,
      v = Math.abs(a - TX) - L / 2;
    if (u > 1.05 || v > 0.4 || y > alto(u) + 0.8) return false;
    return y > alto(u) - 0.9 || (v > -0.6 && y > 3);
  });
  for (let c = 0; c <= CAMP; c++) for (const q of [-1, 1]) w.prop(...da(TX + (c / CAMP - 0.5) * L, TB + q * M), 0.35);
  for (const z of [TA, TB]) {
    for (let i = 0; i <= 14; i++) w.prop(...da(TX, z - 6.2 + i * 0.886), 0.3);
    w.prop(...da(TX, z - 7), 0.5);
  }
  for (const x of [-54, -39.4]) panca(w, k, ...da(x, -19.2), verso(0, 1));
  for (const v of [-7, 7]) if (!w.Z.day) w.lamps.push([...da(TX + v, TB).toSpliced(1, 0, 5), '#fff0d0']);
}

const vedano = LAND.vedano;
LAND.vedano = (w, k) => {
  // niente case ne' ciuffi d'erba sulla pista, sul campo e sotto il telo
  for (const [x, z, r] of [[-20, ZC, 12.5], [-8, ZC, 12.5], [8, ZC, 12.5], [20, ZC, 12.5], [0, -3, 1], [-54, -11, 7], [-41, -11, 7], [-54, -29, 8], [-40, -29, 8], [34, -21, 1.5], [34, -34, 1.5], [39, -30.4, 3.5]]) w.solidi.push([...da(x, z), r, 1]);
  vedano(w, k);
  const [ox, oz, ry] = PARCO.p;
  k.at(ox, 0, oz, ry, () => {
    // il viale: dal cancellone alla pista, e lungo la cancellata verso il prato e il tennis
    k.box(6, 0.05, 5.6, 0, -0.02, -2.6, { c: '#b4a594', p: 8, ao: 0 });
    const VIA = { c: '#b89a8c', p: 8, ao: 0 };
    for (const [a, b, z] of [[-36, -3, -3], [3, 50, -3], [-23, 35, -38.1]]) k.box(b - a, 0.05, 1.8, (a + b) / 2, -0.025, z, VIA);
    k.box(1.8, 0.05, 33.3, 34.1, -0.026, -20.55, VIA).box(3.2, 0.05, 1.8, 36.4, -0.027, -30.4, VIA);
    k.at(39, -0.028, -30.4, Math.PI / 4, () => k.box(4.6, 0.05, 4.6, 0, 0, 0, VIA));
    cancellata(w, k);
    pista(w, k);
    tennis(w, k);
  });
  prato(w, k);
  boschetto(w, k);
  for (const [x, z] of [[-20, -1.4], [20, -1.4], [-33, -19.6], [9, -40], [32.7, -33.5], [32.7, -9]]) {
    w.lamp(k, ...da(x, z));
    w.prop(...da(x, z), 0.3);
  }
};
