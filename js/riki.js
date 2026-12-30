// La casa di Riki a Vedano: una trifamiliare col cancello, il cortile, il box e la scala che sale al balcone del secondo piano.
import { LAND, RIKI, aiuola, panca, siepe } from './luoghi.js';
import { insegna } from './paesi.js';
import { THREE, TAU } from './core.js';
import { G } from './game.js';
import { UI } from './ui.js';
import { scendi } from './cavalcature.js';

const FERRO = { c: '#2a2c32', p: 4 },
  BIANCO = '#f4efe4',
  LEGNO = '#8a5e3c',
  MORO = '#4a3226',
  ROSSO = '#c81e26';
// un numero sempre uguale da 0 a 1, senza toccare il caso degli altri luoghi
const cas = n => {
  const s = Math.sin(n * 127.1 + 11.7) * 43758.5453;
  return s - Math.floor(s);
};

/* ---------- L'auto: piccola, rossa, col tetto nero ---------- */
// un guscio tirato da una sezione all'altra: [z, mezza larghezza, y sotto, y sopra], angoli tondi, fianchi che rientrano di `su`
export function guscio(k, S, o, n = 3.4, su = 0) {
  const N = 28,
    A = [],
    U = [],
    I = [],
    pt = ([z, w, y0, y1], j) => {
      const a = (j / N) * TAU,
        c = Math.cos(a),
        s = Math.sin(a),
        v = Math.sign(s) * Math.abs(s) ** (2 / n);
      return [Math.sign(c) * Math.abs(c) ** (2 / n) * w * (1 - su * (v * 0.5 + 0.5)), (y0 + y1) / 2 + (v * (y1 - y0)) / 2, z];
    };
  // un po' di sezioni in mezzo, su una curva morbida
  const M = 4,
    q = [];
  for (let i = 0; i + 1 < S.length; i++)
    for (let m = 0; m < M; m++) {
      const [p0, p1, p2, p3] = [S[Math.max(0, i - 1)], S[i], S[i + 1], S[Math.min(S.length - 1, i + 2)]],
        t = m / M;
      q.push(p1.map((_, c) => (c ? p1[c] + (t * (p2[c] - p0[c] + t * (2 * p0[c] - 5 * p1[c] + 4 * p2[c] - p3[c] + t * (3 * (p1[c] - p2[c]) + p3[c] - p0[c])))) / 2 : p1[0] + (p2[0] - p1[0]) * t)));
    }
  q.push(S.at(-1));
  for (const e of q) for (let j = 0; j <= N; j++) (A.push(...pt(e, j)), U.push(j / N, e[0]));
  for (let i = 0; i + 1 < q.length; i++)
    for (let j = 0; j < N; j++) {
      const a = i * (N + 1) + j,
        d = a + N + 1;
      I.push(a, a + 1, d, a + 1, d + 1, d);
    }
  for (const [i, f] of [[0, 0], [q.length - 1, 1]]) {
    const e = q[i],
      c = A.length / 3;
    A.push(0, (e[2] + e[3]) / 2, e[0]);
    U.push(0, 0);
    for (let j = 0; j <= N; j++) (A.push(...pt(e, j)), U.push(0, 0));
    for (let j = 0; j < N; j++) I.push(c, ...(f ? [c + 1 + j, c + 2 + j] : [c + 2 + j, c + 1 + j]));
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(A, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2));
  g.setIndex(I);
  g.computeVertexNormals();
  k.add(g.toNonIndexed(), 1, 1, 1, 0, 0, 0, { ao: 0, ...o });
}
function utilitaria(k) {
  const rosso = { c: ROSSO },
    nero = { c: '#141418' },
    vetro = { c: '#2c3c48', e: 0.05 };
  // la carrozzeria: coda alta, fianchi pieni, muso corto e tondo
  guscio(k, [[-1.84, 0.66, 0.36, 0.86], [-1.72, 0.79, 0.24, 0.98], [-1.2, 0.86, 0.2, 1], [-0.3, 0.83, 0.2, 0.95], [0.5, 0.83, 0.2, 0.94], [1.12, 0.86, 0.2, 0.89], [1.6, 0.8, 0.22, 0.78], [1.84, 0.62, 0.28, 0.64]], rosso, 3.6, 0.07);
  // l'abitacolo di vetro, il tetto nero, l'alettone
  guscio(k, [[-1.68, 0.6, 0.8, 0.98], [-1.42, 0.7, 0.8, 1.3], [-1, 0.74, 0.8, 1.45], [-0.2, 0.75, 0.8, 1.49], [0.25, 0.74, 0.8, 1.42], [0.75, 0.72, 0.8, 1.12], [1.08, 0.66, 0.8, 0.9]], vetro, 3.4, 0.2);
  // i montanti: neri in mezzo, rossi dietro i finestrini
  guscio(k, [[-0.4, 0.758, 0.8, 1.488], [-0.3, 0.759, 0.8, 1.49]], nero, 3.4, 0.2);
  guscio(k, [[-1.42, 0.722, 0.8, 1.32], [-1.28, 0.742, 0.8, 1.39], [-1.12, 0.756, 0.8, 1.44]], rosso, 3.4, 0.2);
  guscio(k, [[-1.52, 0.56, 1.33, 1.4], [-1, 0.63, 1.38, 1.49], [-0.2, 0.64, 1.42, 1.53], [0.24, 0.61, 1.37, 1.46]], nero, 3);
  k.box(0.98, 0.045, 0.26, 0, 1.35, -1.55, { ...nero, rx: 0.12 }).box(0.5, 0.03, 0.03, 0, 1.33, -1.7, { c: '#e0202a', e: 0.5 });
  for (const s of [-1, 1]) {
    // maniglie, porte, specchietti neri
    for (const z of [-0.12, -0.96]) k.box(0.03, 0.04, 0.19, s * 0.835, 0.76, z, nero);
    for (const z of [0.62, -0.32]) k.box(0.012, 0.5, 0.016, s * 0.829, 0.34, z, { c: '#6a0f14' });
    k.box(0.03, 0.09, 1.7, s * 0.845, 0.22, 0.02, nero).sph(0.12, s * 0.9, 0.98, 0.62, { ...nero, kx: 1, ky: 0.72, kz: 0.6, s: 14 }).box(0.12, 0.03, 0.05, s * 0.8, 0.94, 0.62, nero);
    // fari allungati e fanali
    k.sph(0.2, s * 0.62, 0.64, 1.62, { c: '#dfe8f4', e: 0.08, kx: 0.95, ky: 0.42, kz: 0.72, ry: s * 0.5, s: 16 });
    k.sph(0.17, s * 0.6, 0.8, -1.74, { c: '#d01c28', e: 0.3, kx: 1.05, ky: 0.5, kz: 0.45, s: 14 });
    // passaruota, gomme, cerchi a razze
    for (const z of [-1.14, 1.14]) {
      k.cyl(0.385, 0.385, 0.1, s * 0.815, 0.35, z, { c: '#17171b', rz: 1.57, mid: 1, s: 26 }).cyl(0.325, 0.325, 0.22, s * 0.77, 0.325, z, { c: '#232328', rz: 1.57, mid: 1, s: 24 }).cyl(0.225, 0.225, 0.235, s * 0.77, 0.325, z, { c: '#4a4d54', rz: 1.57, mid: 1, s: 20, p: 4 });
      for (let i = 0; i < 5; i++) {
        const a = (i * TAU) / 5;
        k.box(0.03, 0.2, 0.055, s * 0.885, 0.325 + Math.cos(a) * 0.11, z + Math.sin(a) * 0.11, { c: '#d4d8de', p: 4, rx: a, mid: 1 });
      }
      k.cyl(0.045, 0.045, 0.24, s * 0.78, 0.325, z, { c: '#d4d8de', rz: 1.57, mid: 1, s: 12, p: 4 });
    }
  }
  // la bocca nera del muso, il paraurti di dietro; niente marchi
  guscio(k, [[1.6, 0.58, 0.27, 0.5], [1.84, 0.5, 0.29, 0.48], [1.87, 0.46, 0.31, 0.46]], nero, 3);
  k.box(0.44, 0.1, 0.03, 0, 0.35, 1.88, { c: BIANCO }).box(1.2, 0.16, 0.12, 0, 0.26, -1.74, nero).box(0.44, 0.1, 0.03, 0, 0.55, -1.84, { c: BIANCO });
}

/* ---------- Fuori ---------- */
const [Z0, F1, F2] = [-14.3, 3.2, 6.4]; // la facciata, il primo piano, il secondo
const GRIGIO = '#b2b3b5',
  GRIGIO2 = '#9fa0a3',
  FASCIA = '#e6e6e2',
  ABETE = '#f2dcb4', // le travi chiare dei tetti
  ORLO = { c: '#3a3634', p: 4 },
  ACCIAIO = { c: '#6a6e74', p: 4 };
// tetto a due falde col colmo che va da z0 a z1: tegole sopra, tavolato e travi d'abete sotto, la lattoneria scura sull'orlo
function falde(k, cx, m, y, su, z0, z1, passo = 1.1) {
  const L = Math.hypot(m, su),
    a = Math.atan2(su, m),
    P = Math.abs(z1 - z0),
    zc = (z0 + z1) / 2;
  for (const s of [-1, 1])
    k.at(cx + (s * m) / 2, y - su / 2, zc, 0, () => {
      k.box(L + 0.06, 0.12, P, 0, 0.16, 0, { c: '#80685a', p: 3, mid: 1 }).box(L, 0.08, P - 0.06, 0, 0.05, 0, { c: ABETE, p: 2, mid: 1 });
      k.box(0.1, 0.24, P + 0.08, (s * L) / 2, 0.12, 0, { ...ORLO, mid: 1 });
      for (const q of [-1, 1]) k.box(L + 0.1, 0.22, 0.07, 0, 0.12, (q * P) / 2, { ...ORLO, mid: 1 }).box(L, 0.24, 0.12, 0, -0.08, q * (P / 2 - 0.14), { c: ABETE, p: 2, mid: 1 });
      const n = Math.max(1, Math.round(P / passo));
      for (let i = 1; i < n; i++) k.box(L, 0.16, 0.11, 0, -0.06, -P / 2 + (P * i) / n, { c: ABETE, p: 2, mid: 1 });
      // gli arcarecci che sporgono
      for (const u of [-0.36, 0.05, 0.42]) k.box(0.16, 0.22, P - 0.1, u * L, -0.22, 0, { c: '#d4b888', p: 2, mid: 1 });
    }, 0, -s * a);
  k.box(0.34, 0.12, P + 0.06, cx, y + 0.2, zc, { c: '#6a564a' });
}
const vedano = LAND.vedano;
LAND.vedano = (w, k) => {
  const [ox, oz, ry] = RIKI.p,
    mondo = (x, z) => RIKI.da(x, z),
    muro = (x, z, W, D, h) => {
      const [a, b] = mondo(x, z);
      w.muri?.push({ x: a, z: b, s: Math.sin(ry), c: Math.cos(ry), w: W / 2, d: D / 2, h, m: 0.02 });
    };
  for (const [x, z, r] of [[-3, -19, 6.5], [3.5, -19, 6.5], [-10.7, -14.6, 4.5], [8, -14, 4.5]]) w.solidi.push([...mondo(x, z), r, 1]);
  vedano(w, k);
  const luce = (n = 0) => (w.Z.day ? { c: '#8fb0c4', e: 0.1 } : cas(n) < 0.7 ? { c: '#ffc878', e: 1.3 } : { c: '#3a3c50', e: 0.05 });
  k.at(ox, 0, oz, ry, () => {
    // il cortile in autobloccanti, con la cordonatura e il vialetto fino al cancello
    k.box(17, 0.05, 9.4, -1.7, -0.03, -6.5, { c: '#b4a594', p: 8, ao: 0 }).box(5, 0.05, 5, 0, -0.025, 0.6, { c: '#b4a594', p: 8, ao: 0 }).box(4.6, 0.05, 4, 8.6, -0.03, -11.4, { c: '#b4a594', p: 8, ao: 0 }).box(6, 0.05, 4, -10.6, -0.03, -9.6, { c: '#a89a8a', p: 8, ao: 0 });
    // il muretto con la ringhiera
    const ringhiera = (x0, x1, z, y = 0.62, h = 0.95) => {
      const n = Math.round(Math.abs(x1 - x0) / 0.16);
      for (let i = 0; i <= n; i++) k.box(0.022, h, 0.022, x0 + ((x1 - x0) * i) / n, y, z, ACCIAIO);
      for (const q of [0.06, h]) k.box(Math.abs(x1 - x0), 0.045, 0.05, (x0 + x1) / 2, y + q, z, ACCIAIO);
    };
    // basso, di cemento, col telo verde teso dietro le sbarre; a destra il cancelletto pedonale, chiuso
    for (const [a, b] of [[-13.6, -3], [3, 6.9], [8.1, 11.2]]) {
      k.box(b - a, 0.55, 0.28, (a + b) / 2, 0, -0.5, { c: '#a29c90', p: 1 });
      k.box(b - a, 1.02, 0.02, (a + b) / 2, 0.62, -0.56, { c: '#3f8c6a', ao: 0 });
      ringhiera(a, b, -0.5, 0.55, 1.12);
      for (let x = a; x < b + 0.1; x += (b - a) / Math.round((b - a) / 2.4)) k.box(0.08, 1.3, 0.08, x, 0.5, -0.5, ORLO);
    }
    k.box(0.1, 2, 0.1, 6.95, 0, -0.5, ACCIAIO).box(0.1, 2, 0.1, 8.05, 0, -0.5, ACCIAIO).box(1.1, 0.08, 0.08, 7.5, 1.94, -0.5, ACCIAIO).box(0.22, 0.34, 0.12, 6.95, 1.2, -0.4, { c: '#d4d6d8', p: 4 });
    for (let i = 0; i < 9; i++) k.box(0.03, 1.7, 0.03, 7.08 + i * 0.105, 0.1, -0.5, ACCIAIO);
    for (const y of [0.1, 0.95, 1.78]) k.box(0.98, 0.05, 0.05, 7.5, y, -0.5, ACCIAIO);
    // il cancello: pilastri, ante aperte, citofono con i tre nomi e cassetta delle lettere
    for (const s of [-1, 1]) {
      k.box(0.62, 2, 0.62, s * 2.72, 0, -0.5, { c: GRIGIO }).box(0.8, 0.12, 0.8, s * 2.72, 2, -0.5, { c: FASCIA }).box(0.24, 0.34, 0.24, s * 2.72, 2.12, -0.5, { c: '#ffe0a0', e: w.Z.day ? 0.2 : 2 }).box(0.32, 0.06, 0.32, s * 2.72, 2.46, -0.5, FERRO);
      k.at(s * 2.38, 0, -0.5, s * 1.35, () => {
        for (let i = 0; i < 9; i++) k.box(0.035, 1.55 + Math.sin((i / 8) * 1.57) * 0.22, 0.035, -s * (0.1 + i * 0.25), 0.1, 0, FERRO);
        for (const q of [0.14, 0.85, 1.55]) k.box(2.1, 0.06, 0.05, -s * 1.08, q, 0, FERRO);
      });
    }
    k.box(0.4, 0.56, 0.06, 2.72, 1.1, -0.16, { c: '#c8ccd2', p: 4 });
    insegna(w, k, 2.72, 1.52, -0.1, 0.34, 0.12, 'Riki', { sfondo: '#fbf6ea', c: '#22242a', bordo: 0, telaio: '#5a5f66' });
    insegna(w, k, 2.72, 1.36, -0.1, 0.34, 0.12, 'Lino e Raffa', { sfondo: '#fbf6ea', c: '#22242a', bordo: 0, telaio: '#5a5f66' });
    insegna(w, k, 2.72, 1.2, -0.1, 0.34, 0.12, 'Bruna e Giovanni', { sfondo: '#fbf6ea', c: '#22242a', bordo: 0, telaio: '#5a5f66' });
    k.box(0.46, 0.32, 0.24, -2.72, 1.05, -0.1, { c: '#a8323a', p: 4 }).box(0.34, 0.03, 0.03, -2.72, 1.26, 0.03, { c: '#1c1418' });

    /* La casa: tre piani grigi, fasce chiare tra uno e l'altro, tetto a due falde con le travi a vista */
    const [cx, W, D, H] = [0.1, 15.4, 9, 9.7],
      cz = Z0 - D / 2;
    k.box(W + 0.3, 0.5, D + 0.3, cx, -0.12, cz, { c: '#77787a' }).box(W, H, D, cx, 0, cz, { c: GRIGIO, ao: 0.2 }).box(W + 0.04, F1 - 0.1, D + 0.04, cx, 0, cz, { c: GRIGIO2 });
    for (const y of [F1, F2]) k.box(W + 0.08, 0.2, D + 0.08, cx, y - 0.14, cz, { c: FASCIA });
    k.roof(W, 2.5, D, cx, H - 0.02, cz, { c: GRIGIO, p: 0 });
    falde(k, cx, W / 2 + 1.35, H + 2.72, 2.94, Z0 + 0.55, Z0 - D - 1.1, 1.3);
    // il fianco sulla strada: portafinestra col balcone, la loggia in alto, il secondo balcone in fondo
    k.at(cx + W / 2, 0, cz, Math.PI / 2, () => {
      const porta = (u, y, n) => k.box(1.25, 2.35, 0.08, u, y, 0.02, { c: FASCIA }).box(1.05, 2.1, 0.1, u, y + 0.08, 0.03, luce(n)).box(0.05, 2.1, 0.13, u, y + 0.08, 0.03, { c: FASCIA }).box(1.2, 0.28, 0.14, u, y + 2.2, 0.04, { c: '#c8cacc' });
      const balcone = (u, L, y) => {
        k.box(L, 0.2, 1.15, u, y - 0.18, 0.57, { c: FASCIA });
        ringhiera(u - L / 2, u + L / 2, 1.1, y, 1);
        for (const q of [-1, 1]) k.at(u + (q * L) / 2, 0, 0.55, Math.PI / 2, () => ringhiera(-0.55, 0.55, 0, y, 1));
      };
      porta(1.6, F1, 9), balcone(1.6, 3.2, F1);
      k.box(1.1, 1.15, 0.05, 2.2, F1 - 0.12, 1.15, { c: '#4aa898' }).box(1.1, 0.05, 0.12, 2.2, F1 + 1.02, 1.11, { c: '#4aa898' });
      porta(-3.2, F1, 12), balcone(-3.2, 2, F1);
      k.box(2, 1.7, 0.06, 1.9, F2 + 1.05, 0.01, { c: '#3c3e42' }).box(2, 0.08, 0.2, 1.9, F2 + 1, 0.06, { c: FASCIA }).box(0.24, 1.7, 0.12, 1.3, F2 + 1.05, 0.04, { c: GRIGIO });
      for (const [u, y, n] of [[-0.6, 1.1, 10], [2.6, 1.1, 13], [-2.8, F2 + 1, 11]]) k.box(0.92, 1.4, 0.08, u, y, 0.02, { c: FASCIA }).box(0.74, 1.22, 0.1, u, y + 0.09, 0.03, luce(n));
      for (const u of [-4.3, 4.3]) k.cyl(0.05, 0.05, H, u, 0, 0.08, { ...ORLO, s: 8 });
    });
    k.box(0.8, 2.6, 0.8, 4.6, H + 0.6, cz - 1, { c: GRIGIO2 }).box(1.1, 0.16, 1.1, 4.6, H + 3.2, cz - 1, { c: '#7a5a40' });
    muro(cx, cz, W + 0.4, D + 0.4, H + 3);
    // finestre senza persiane, col cassonetto; x, piano, larghezza
    const fin = (x, y, L = 1.2, n = 0, h = 1.4) => {
      k.box(L + 0.22, h + 0.22, 0.08, x, y - 0.11, Z0 + 0.03, { c: BIANCO }).box(L, h, 0.1, x, y, Z0 + 0.04, luce(n)).box(0.06, h, 0.14, x, y, Z0 + 0.04, { c: BIANCO }).box(L + 0.34, 0.08, 0.24, x, y - 0.18, Z0 + 0.1, { c: FASCIA });
      k.box(L + 0.1, 0.2, 0.14, x, y + h, Z0 + 0.06, { c: '#c8cacc' });
    };
    // dietro la prima rampa resta la bocca di lupo della cantina; le finestre stanno dove non passano i gradini
    fin(-0.9, 1.05, 1.3, 1);
    fin(-2.9, F1 + 0.75, 1.3, 3);
    fin(-5.6, F1 + 0.75, 1.3, 4);
    fin(6.2, F1 + 0.95, 1.3, 5);
    for (const [x, n] of [[-0.4, 6], [2.6, 7], [5.8, 8]]) fin(x, F2 + 0.95, 1.3, n);
    // le porte: terra, primo piano, e quella di Riki in cima
    const portone = (x, y, c, nome) => {
      k.box(1.5, 2.5, 0.1, x, y, Z0 + 0.03, { c: BIANCO }).box(1.16, 2.28, 0.12, x, y, Z0 + 0.06, { c, p: 2 }).box(0.62, 0.55, 0.14, x, y + 1.45, Z0 + 0.07, luce(2)).sph(0.05, x + 0.42, y + 1.05, Z0 + 0.17, { c: '#e6c15a', s: 8, p: 4 }).box(1.1, 0.03, 0.55, x, y + 0.01, Z0 + 0.5, { c: '#6a4a3a' });
      k.box(0.2, 0.3, 0.2, x + 1.05, y + 1.85, Z0 + 0.16, { c: '#ffd890', e: w.Z.day ? 0.2 : 2.2 });
      insegna(w, k, x + 1.12, y + 1.42, Z0 + 0.1, 0.72, 0.24, nome, { sfondo: '#fbf6ea', c: '#22242a', bordo: 0, telaio: '#b89a5a' });
    };
    portone(-5.2, 0.08, '#6a3c24', 'Bruna e Giovanni');
    portone(2.4, F1, '#5a4634', 'Lino e Raffa');
    portone(-5.2, F2, '#7a1f24', 'Riki');

    /* La scala: pedate di pietra, pianerottolo, balcone */
    const ZS = -13.22,
      rampa = (x0, y0) => {
        for (let i = 0; i < 19; i++) k.box(0.27, 0.3, 2.06, x0 - 0.12 - i * 0.242, y0 + i * 0.1684 - 0.13, ZS, { c: i % 2 ? '#b4b4b2' : '#a6a6a4' });
        for (const z of [ZS - 1, ZS + 1]) k.box(5.72, 0.24, 0.12, x0 - 2.3, y0 + 1.36, z, { c: GRIGIO, rz: -0.6085, mid: 1 });
        // corrimano sul lato del cortile
        for (let i = 0; i < 28; i++) k.box(0.022, 1, 0.022, x0 - 0.2 - i * 0.165, y0 + 0.23 + i * 0.1148, ZS + 1.03, ACCIAIO);
        k.box(5.5, 0.07, 0.08, x0 - 2.35, y0 + 2.82, ZS + 1.03, { ...ACCIAIO, rz: -0.6085, mid: 1 });
      };
    rampa(8.2, 0);
    rampa(1.4, F1);
    k.box(2.3, 0.2, 2.1, 2.5, F1 - 0.18, ZS, { c: GRIGIO }).box(4.5, 0.2, 2.1, -5.4, F2 - 0.18, ZS, { c: GRIGIO });
    ringhiera(3.6, 1.4, ZS + 1.03, F1, 1);
    ringhiera(-5.4, -3.2, ZS + 1.03, F2, 1);
    // la loggia: parapetto pieno in cima e, sotto, quella del primo piano coi panni stesi
    k.box(4, 0.2, 2.1, -5.65, F1 - 0.18, ZS, { c: GRIGIO });
    for (const y of [F1, F2]) k.box(2.25, 1.05, 0.16, -6.5, y - 0.1, ZS + 1, { c: GRIGIO }).box(2.3, 0.06, 0.24, -6.5, y + 0.95, ZS + 1, { c: FASCIA });
    ringhiera(-5.4, -3.7, ZS + 1.03, F1, 1);
    k.at(-3.68, 0, ZS, 1.57, () => ringhiera(-1, 1, 0, F1, 1));
    k.at(-7.62, 0, ZS, 1.57, () => ringhiera(-1, 1, 0, F1, 1));
    for (const [i, c] of ['#f2ead8', '#3f6aa8', '#e8b040', '#f4f0ea'].entries()) k.box(0.3, 0.5, 0.03, -5.1 + i * 0.36, F1 + 0.5, ZS + 1.1, { c });
    // i pilastri salgono fino al tetto, che ha due falde sue
    for (const x of [-7.45, -6.3, -3.35, 1.55, 3.5]) k.box(0.34, 10.75 - Math.abs(x + 1.95) * 0.32, 0.34, x, 0, ZS + 0.98, { c: GRIGIO });
    falde(k, -1.95, 6.5, 11, 2.08, Z0 + 0.02, ZS + 2.1, 0.85);
    k.at(-7.62, 0, ZS, 1.57, () => ringhiera(-1, 1, 0, F2, 1));
    // vasi sul balcone, la bici appoggiata sotto la scala, l'aiuola sotto il balcone
    for (const [x, c] of [[-3.7, '#e0463a'], [-7.2, '#f0a0b8']]) {
      k.cyl(0.2, 0.15, 0.3, x, F2, ZS + 0.74, { c: '#b0603f', s: 14 });
      for (let i = 0; i < 6; i++) k.sph(0.1, x + Math.sin(i * 2.4) * 0.13, F2 + 0.4 + (i % 3) * 0.06, ZS + 0.74 + Math.cos(i * 2.4) * 0.13, { c: i % 3 ? c : '#5a8a44', s: 7, p: i % 3 ? 0 : 5 });
    }
    k.box(1.2, 0.5, 0.06, 5.2, 0.9, Z0 + 0.03, { c: '#5a5f66', p: 4 });
    // il fianco verso il giardino, e la luce sotto il balcone
    k.box(0.2, 0.2, 0.2, -4.2, 2.75, Z0 + 0.16, { c: '#ffd890', e: w.Z.day ? 0.2 : 1.6 });

    /* La tettoia delle auto: pilastri grigi, travi chiare, copertura bassa con l'orlo scuro */
    k.at(-10.7, 0, -11.3, 0, () => {
      const [B, T, A] = [5, 6.4, 3];
      k.box(B, 0.04, T, 0, 0, -T / 2, { c: '#8a8680', p: 9, ao: 0 });
      k.box(B, A - 0.1, 0.24, 0, 0, -T + 0.12, { c: GRIGIO, ao: 0.2 });
      for (const s of [-1, 1]) {
        for (const z of [-0.2, -T / 2]) k.box(0.34, A - 0.1, 0.34, s * (B / 2 - 0.17), 0, z, { c: GRIGIO });
        k.box(0.2, 1, T - 0.4, s * (B / 2 - 0.12), 0, -T / 2, { c: GRIGIO2 }).box(0.2, 0.3, T + 1.6, s * (B / 2 - 0.17), A - 0.12, -T / 2 + 0.6, { c: ABETE, p: 2 });
      }
      for (let i = 0; i < 9; i++) k.box(B + 0.9, 0.16, 0.12, 0, A + 0.16, -T + 0.2 + i * 0.96, { c: ABETE, p: 2 });
      k.box(B + 1, 0.06, T + 1.8, 0, A + 0.32, -T / 2 + 0.7, { c: ABETE, p: 2 }).box(B + 1.2, 0.26, T + 2, 0, A + 0.36, -T / 2 + 0.7, ORLO);
      k.box(1.6, 0.06, 0.16, 0, A + 0.08, -3, { c: '#fff4dc', e: 2.2 });
      // in fondo: scaffale, attrezzi, gomme da neve
      k.box(3.2, 0.06, 0.5, 0, 1.3, -T + 0.5, { c: LEGNO, p: 2 }).box(3.2, 0.06, 0.5, 0, 1.9, -T + 0.5, { c: LEGNO, p: 2 });
      for (let i = 0; i < 8; i++) k.box(0.28, 0.2 + cas(i) * 0.2, 0.3, -1.4 + i * 0.4, i % 2 ? 1.36 : 1.96, -T + 0.5, { c: ['#3a78b8', '#d8a03a', '#b83a2c', '#6a8a5a'][i % 4] });
      for (let i = 0; i < 4; i++) k.tor(0.28, 0.12, 1.95, 0.14 + i * 0.25, -T + 1, { c: '#1f1e22', rx: 1.57, s: 18 });
      k.at(0, 0.03, -2.5, 0, () => utilitaria(k), 0, 0, 1.08);
      
    });
    muro(-10.7, -14.5, 5.6, 7, 3.4);
    for (const s of [-1, 1]) for (const z of [-3, -8]) aiuolaVerde(k, s > 0 ? 10.4 : -13.6, z, s);
    // un albero di cachi nell'angolo del cortile
    k.at(-12.4, 0, -4.3, 0, () => {
      k.cyl(0.1, 0.17, 1.7, 0, 0, 0, { c: '#5a4434', p: 2, s: 8 });
      for (let i = 0; i < 7; i++) k.sph(0.62, Math.sin(i * 2.4) * 0.62, 2.15 + (i % 3) * 0.42, Math.cos(i * 2.4) * 0.62, { c: i % 2 ? '#6f8a3a' : '#8a9440', p: 5, s: 10 });
      for (let i = 0; i < 9; i++) k.sph(0.1, Math.sin(i * 1.9) * 1.1, 1.8 + (i % 4) * 0.36, Math.cos(i * 1.9) * 1.1, { c: '#f08a28', s: 8, e: 0.12 });
    });
  });
  // la telecamera resta sotto il tetto della scala
  w.tetti.push((x, z, y) => {
    const [a, b] = RIKI.a(x, z);
    return b < -10.9 && b > Z0 - 0.4 && Math.abs(a + 1.95) < 6.6 && y > 10.4 - Math.abs(a + 1.95) * 0.32 && y < 11.6;
  });
  const pr = (x, z, r) => w.prop(...mondo(x, z), r);
  pr(-12.4, -4.3, 0.6);
  for (const s of [-1, 1]) pr(s * 2.72, -0.5, 0.42);
  // le siepi sui fianchi
  for (const [x, z, a] of [[11.3, -2.6, 1.57], [11.6, -5.2, 1.57], [11.6, -7.8, 1.57], [-14, -2.6, 1.57], [-14.2, -5.2, 1.57], [-14.2, -7.8, 1.57]]) siepe(w, k, ...mondo(x, z), 2.5, ry + a, 1.3);
  aiuola(w, k, ...mondo(7.2, -3), 2.8, 1.5, ['#e0463a', '#f6f0e0', '#ffd050'], ry);
  pr(7.2, -3, 1.2);
  panca(w, k, ...mondo(3.4, -2), ry + Math.PI);
  const lume = (x, y, z, c) => w.lamps.push([...mondo(x, z).toSpliced(1, 0, y), c]);
  lume(-10.7, 2.5, -15.4, '#a89a80');
  lume(-5, 8.6, -11.6, '#c89a60');
  lume(3.4, 5.6, -11.2, '#b08a58');
  lume(0, 2.4, -2, '#ffd08a');
};
function aiuolaVerde(k, x, z, s) {
  for (let i = 0; i < 5; i++) k.sph(0.3, x + s * 0.1, 0.18, z - 1 + i * 0.5, { c: i % 2 ? '#5f8440' : '#6f9448', p: 5, s: 9, ky: 0.8 });
}

/* ---------- Dentro ---------- */
// muri di una serie: volumi della stessa altezza, dello stesso colore, col numero in testa
const COSTE = ['#f2c230', '#e84a3a', '#2f6fc0', '#f4efe4', '#26262c', '#5ab07a', '#e88a2a', '#8a5ac0', '#d8386a', '#4ab8c8', '#b8bcc4', '#1f3f78'];
function manga(k, x0, x1, y, z, n) {
  let x = x0,
    i = n * 31;
  while (x < x1 - 0.06) {
    const vol = 5 + Math.floor(cas(i) * 13),
      c = COSTE[Math.floor(cas(i + 1) * COSTE.length)],
      f = COSTE[Math.floor(cas(i + 2) * COSTE.length)],
      h = 0.31 + cas(i + 3) * 0.07,
      s = 0.052 + cas(i + 4) * 0.022;
    for (let v = 0; v < vol && x < x1 - s; v++, x += s + 0.004) {
      k.box(s, h, 0.2, x + s / 2, y, z, { c, ao: 0 });
      k.box(s * 0.7, 0.055, 0.012, x + s / 2, y + h - 0.1, z + 0.102, { c: f === c ? '#f4efe4' : f, ao: 0 });
    }
    // l'ultimo della serie pende un po'
    i += 7;
    x += cas(i) < 0.4 ? 0.09 : 0.012;
  }
}
const foto = (k, x, y, z, W, H, c, n = 2) => {
  k.box(W, H, 0.04, x, y, z, { c, rx: -0.1 }).box(W - 0.07, H - 0.07, 0.05, x, y + 0.035, z + 0.004, { c: '#9ac0d8', rx: -0.1 }).box(W - 0.07, (H - 0.07) * 0.3, 0.054, x, y + 0.035, z + 0.004, { c: '#6a9a58', rx: -0.1 });
  for (let i = 0; i < n; i++) {
    const u = x + (i - (n - 1) / 2) * (W / (n + 0.6));
    k.sph(0.028, u, y + H * 0.56, z + 0.035, { c: '#e8b898', s: 8 }).box(0.05, H * 0.28, 0.02, u, y + H * 0.2, z + 0.045, { c: ['#26262c', '#c0392b', '#3a6a48', '#e8e4dc'][i % 4] });
  }
};
// un pupazzetto da mensola
const figura = (k, x, y, z, c, c2, s = 1) =>
  k.at(x, y, z, (cas(x * 9 + y) - 0.5) * 0.8, () => {
    k.cyl(0.075, 0.085, 0.025, 0, 0, 0, { c: '#1c1c22', s: 14 }).box(0.03, 0.1, 0.03, -0.025, 0.025, 0, { c: '#2a2c38' }).box(0.03, 0.1, 0.03, 0.025, 0.025, 0, { c: '#2a2c38' }).cyl(0.035, 0.055, 0.11, 0, 0.12, 0, { c, s: 10 }).sph(0.042, 0, 0.27, 0, { c: '#f0c8a8', s: 10 });
    for (let i = 0; i < 5; i++) k.cyl(0, 0.022, 0.07, Math.sin(i * 1.26) * 0.022, 0.295, Math.cos(i * 1.26) * 0.022 - 0.006, { c: c2, s: 5, rx: Math.cos(i * 1.26) * 0.5, rz: -Math.sin(i * 1.26) * 0.5 });
    k.box(0.012, 0.2, 0.012, 0.075, 0.12, 0.03, { c: '#d8dce4', p: 4, rz: -0.6 }).box(0.09, 0.02, 0.02, 0.04, 0.19, 0.02, { c });
  }, 0, 0, s);

function libreria(w, k, L, H) {
  const P = 0.34,
    n = 6,
    col = 6,
    pas = (H - 0.24) / n,
    lar = L / col;
  k.box(L, H, 0.05, 0, 0, -P / 2, { c: '#3a2a22', p: 2 }).box(L + 0.06, 0.09, P + 0.08, 0, H, 0, { c: '#5a4030', p: 2 }).box(L, 0.12, P, 0, 0, 0, { c: '#5a4030', p: 2 });
  for (let i = 0; i <= col; i++) k.box(0.06, H, P, -L / 2 + i * lar, 0, 0, { c: '#5a4030', p: 2 });
  for (let r = 0; r < n; r++) {
    const y = 0.12 + r * pas;
    if (r) k.box(L, 0.04, P, 0, y - 0.04, 0, { c: '#6a4c38', p: 2 });
    for (let c = 0; c < col; c++) {
      const a = -L / 2 + c * lar + 0.05,
        b = a + lar - 0.1,
        m = (a + b) / 2,
        q = (c * 5 + r * 7) % 9;
      // i ricordi stanno tra una serie e l'altra, all'altezza degli occhi
      if (r === 3 && c === 2) {
        // la spada luminosa da allenamento, sul suo supporto
        for (const s of [-1, 1]) k.box(0.04, 0.2, 0.12, m + s * 0.28, y, 0.03, { c: '#1c1c22' });
        k.cyl(0.026, 0.03, 0.34, m - 0.3, y + 0.21, 0.04, { c: '#c4c8d0', rz: 1.57, mid: 1, s: 14, p: 4 }).cyl(0.018, 0.018, 0.78, m + 0.26, y + 0.21, 0.04, { c: '#7ac8ff', e: 2.6, rz: 1.57, mid: 1, s: 12 }).box(0.03, 0.03, 0.03, m - 0.24, y + 0.24, 0.05, { c: '#e0303a', e: 1 });
      } else if (r === 3 && c === 4) {
        foto(k, m, y, 0.02, 0.62, 0.42, '#d8b060', 4);
        figura(k, a + 0.14, y, 0.04, '#c0392b', '#1c1a20');
        figura(k, b - 0.14, y, 0.04, '#3a78b8', '#f0d060');
      } else if (r === 2 && c === 1) {
        for (let i = 0; i < 5; i++) figura(k, a + 0.16 + i * ((lar - 0.4) / 4), y, 0.05, ['#e88a2a', '#2f6fc0', '#26262c', '#5ab07a', '#d8386a'][i], ['#1c1a20', '#f0d060', '#e84a3a', '#f4efe4', '#5a3a8a'][i], 1.1);
      } else if (q === 4) {
        manga(k, a, m - 0.1, y, 0, r * 8 + c);
        foto(k, m + 0.24, y, 0.03, 0.34, 0.27, c % 2 ? '#2a2426' : '#e8e0d0', 2);
      } else if (q === 7) {
        manga(k, a + 0.42, b, y, 0, r * 8 + c);
        // una coppa, o un drago di resina
        if (c % 2) k.cyl(0.05, 0.08, 0.05, a + 0.2, y, 0.04, { c: '#1c1c22', s: 12 }).cyl(0.09, 0.03, 0.15, a + 0.2, y + 0.09, 0.04, { c: '#e6c15a', s: 16, p: 4 }).tor(0.05, 0.012, a + 0.11, y + 0.18, 0.04, { c: '#e6c15a', s: 10 }).tor(0.05, 0.012, a + 0.29, y + 0.18, 0.04, { c: '#e6c15a', s: 10 });
        else {
          for (let i = 0; i < 9; i++) k.sph(0.05 - i * 0.003, a + 0.2 + Math.sin(i * 0.9) * 0.09, y + 0.05 + i * 0.025, 0.05 + Math.cos(i * 0.9) * 0.05, { c: '#3a9a6a', s: 8 });
          k.cyl(0, 0.035, 0.09, a + 0.27, y + 0.27, 0.08, { c: '#e6c15a', s: 6, rx: 1.2 });
        }
      } else manga(k, a, b, y, 0, r * 8 + c);
    }
  }
}
const [NORD, SUD, X] = [-5.2, 4, 8.5];
const H = 4.4;
// la porta dell'anticamera, accanto alla libreria, e quella chiusa, dall'altra parte della TV
const [PA, PC] = [-6.9, 4.9];
LAND.casa_riki = (w, k) => {
  const muro = '#ece6da',
    scuro = '#39414e';
  // il pavimento lo mette la casa
  if (w.ter) w.ter.visible = false;
  // openspace e anticamera: ognuna perde la parete dal lato della telecamera
  w.stanza = [X, (SUD - NORD) / 2, H, 0, (SUD + NORD) / 2, 0.75];
  w.stanze = [
    [3, 1.55, H, PA + 0.6, 5.75, 0.3],
    [X, (SUD - NORD) / 2 + 0.2, H, 0, (SUD + NORD) / 2 + 0.2, 0.75],
  ];
  const zm = (SUD + NORD) / 2,
    zl = SUD - NORD;
  k.box(X * 2, 0.1, zl + 0.3, 0, -0.09, zm + 0.15, { c: '#a87c54', p: 2, ao: 0 }).box(6, 0.1, 3.1, PA + 0.6, -0.09, 5.75, { c: '#b8a894', p: 8, ao: 0 });
  for (let i = 0; i < 22; i++) k.box(0.025, 0.02, zl, -X + i * 0.81, 0, zm, { c: '#7d5838', ao: 0 });
  // muri: di fronte uno scuro, dietro il divano; gli altri chiari
  k.box(X * 2 + 0.6, H, 0.3, 0, 0, NORD - 0.15, { c: scuro, ao: 0.14 });
  k.box(0.3, H, zl, -X - 0.15, 0, zm, { c: muro, ao: 0.14 }).box(0.3, H, zl, X + 0.15, 0, zm, { c: muro, ao: 0.14 });
  // il retro del muro, visto dall'anticamera, si perde nel buio
  k.box(0.03, H + 0.3, zl + 0.3, -X - 0.33, 0, zm - 0.1, { c: '#000000', ao: 0 });
  // la parete della TV, col varco verso l'anticamera
  k.box(14.6, H, 0.2, 1.2, 0, SUD + 0.1, { c: muro, ao: 0.14 }).box(1.7, H, 0.2, -8.55, 0, SUD + 0.1, { c: muro, ao: 0.14 }).box(1.6, H - 2.7, 0.2, PA, 2.7, SUD + 0.1, { c: muro });
  for (const s of [-1, 1]) k.box(0.12, 2.76, 0.34, PA + s * 0.82, 0, SUD + 0.1, { c: BIANCO });
  k.box(1.76, 0.12, 0.34, PA, 2.7, SUD + 0.1, { c: BIANCO });
  // l'anta aperta contro il muro dell'anticamera
  k.box(1.5, 2.62, 0.07, PA + 1.6, 0.02, SUD + 0.27, { c: LEGNO, p: 2 }).sph(0.05, PA + 2.2, 1.05, SUD + 0.36, { c: '#c8ccd2', s: 8, p: 4 });
  // battiscopa, soffitto, travetti
  k.box(X * 2, 0.14, 0.05, 0, 0, NORD + 0.03, { c: BIANCO }).box(14.6, 0.14, 0.05, 1.2, 0, SUD - 0.03, { c: BIANCO }).box(0.05, 0.14, zl, X - 0.03, 0, zm, { c: BIANCO });
  k.box(X * 2 + 0.6, 0.3, zl + 0.4, 0, H, zm, { c: '#f2ece0' }).box(6.4, 0.3, 3.4, PA + 0.6, H, 5.9, { c: '#f2ece0' });
  for (let i = -3; i <= 3; i++) k.box(0.2, 0.22, zl, i * 2.6, H - 0.22, zm, { c: MORO, p: 2 });

  /* L'anticamera, scritta come se la porta fosse a 4.9 */
  const DA = PA - 4.9;
  k.at(DA, 0, 0, 0, () => {
    k.box(0.3, H, 3.6, 8.65, 0, 5.8, { c: muro, ao: 0.14 });
    k.box(0.3, H, 1.1, 2.35, 0, 4.7, { c: muro }).box(0.3, H, 0.75, 2.35, 0, 6.95, { c: muro }).box(0.3, H - 2.6, 1.4, 2.35, 2.6, 5.9, { c: muro }).box(6.3, H, 0.3, 5.5, 0, 7.45, { c: '#c9b79a', ao: 0.14 });
    // la porta sul balcone
    k.box(0.12, 2.6, 1.4, 2.36, 0, 5.9, { c: '#7a1f24', p: 2 }).box(0.16, 0.6, 0.66, 2.36, 1.55, 5.9, { c: '#ffb070', e: 0.9 }).sph(0.05, 2.48, 1.05, 6.42, { c: '#e6c15a', s: 8, p: 4 });
    k.box(0.9, 0.03, 1.3, 3.1, 0.005, 5.9, { c: '#4a5a4a' });
    // l'appendiabiti: assi, pomoli, giacche, una sciarpa, lo zaino dell'allenamento
    k.at(5.6, 0, 7.28, Math.PI, () => {
      k.box(3.2, 0.9, 0.06, 0, 1.25, 0, { c: LEGNO, p: 2 }).box(3.3, 0.06, 0.34, 0, 2.18, 0.14, { c: MORO, p: 2 });
      for (let i = 0; i < 6; i++) k.cyl(0.03, 0.03, 0.14, -1.3 + i * 0.52, 1.94, 0.09, { c: '#c8ccd2', rx: 1.57, mid: 1, s: 8, p: 4 });
      const giacca = (x, c, c2, h = 1) => k.box(0.42, h, 0.16, x, 1.9 - h, 0.14, { c }).box(0.13, h * 0.85, 0.14, x - 0.27, 1.84 - h * 0.85, 0.13, { c, rz: -0.07 }).box(0.13, h * 0.85, 0.14, x + 0.27, 1.84 - h * 0.85, 0.13, { c, rz: 0.07 }).box(0.03, h * 0.94, 0.17, x, 1.92 - h, 0.146, { c: c2 }).sph(0.13, x, 1.9, 0.13, { c, ky: 0.7, s: 10 });
      giacca(-1.3, '#a8242c', '#1c1c22', 0.95);
      giacca(-0.52, '#26262c', '#c8ccd2', 1.15);
      giacca(0.78, '#3f5a48', '#d8b878', 0.9);
      k.box(0.16, 0.95, 0.07, 0.24, 0.98, 0.13, { c: '#e8e0cc' }).box(0.17, 0.08, 0.08, 0.24, 1.1, 0.13, { c: '#c0392b' });
      k.sph(0.26, 1.3, 1.45, 0.24, { c: '#2a3040', ky: 1.25, kz: 0.7, s: 14 }).box(0.3, 0.2, 0.08, 1.3, 1.26, 0.41, { c: '#3a4258' });
      // sulla mensola cappelli e casco; sotto, la panchetta e le scarpe
      k.sph(0.17, -0.9, 2.26, 0.14, { c: '#22242c', ky: 0.75, s: 14 }).sph(0.21, 0.9, 2.36, 0.14, { c: '#c81e26', s: 18, p: 4 }).box(0.3, 0.11, 0.06, 0.9, 2.32, 0.32, { c: '#1a2028', p: 4 });
      k.box(2.6, 0.08, 0.42, 0, 0.42, 0.2, { c: LEGNO, p: 2 });
      for (const s of [-1, 1]) k.box(0.08, 0.42, 0.4, s * 1.22, 0, 0.2, { c: MORO, p: 2 });
      for (let i = 0; i < 4; i++) for (const s of [-1, 1]) k.box(0.1, 0.09, 0.28, -0.9 + i * 0.6 + s * 0.07, 0.02, 0.22, { c: ['#c81e26', '#1c1c22', '#e8e4dc', '#4a5a6a'][i] }).box(0.1, 0.03, 0.3, -0.9 + i * 0.6 + s * 0.07, 0, 0.23, { c: '#f0ece4' });
    });
    for (const x of [4.6, 5.6, 6.6]) w.prop(x + DA, 7.5, 0.6);
    // in fondo, specchio e portaombrelli
    k.box(0.06, 1.7, 0.8, X - 0.04, 0.5, 5.6, { c: MORO, p: 2 }).box(0.07, 1.56, 0.66, X - 0.05, 0.57, 5.6, { c: '#b8ccd8', e: 0.12, p: 4 }).cyl(0.17, 0.14, 0.5, 8.1, 0, 6.85, { c: '#5a5f66', s: 14, p: 4 });
    for (const [i, c] of ['#1c1c22', '#c81e26'].entries()) k.cyl(0.035, 0.02, 0.8, 8.06 + i * 0.09, 0.12, 6.85, { c, s: 7, rz: i ? -0.12 : 0.1 });
    w.lamps.push([5.4 + DA, 3, 5.6, '#ffdca8']);
    k.cyl(0.3, 0.24, 0.14, 5.4, H - 0.14, 5.7, { c: '#fff0d0', e: 1.6, s: 20 });
  });

  /* A sinistra: la parete dei manga, da muro a muro e quasi fino al soffitto */
  k.at(-X + 0.2, 0, zm, 1.57, () => libreria(w, k, zl - 0.06, 3.7));
  for (let z = NORD + 0.4; z < SUD; z += 0.7) w.prop(-X + 0.05, z, 0.5);
  // la scaletta e la pila di quelli da rimettere a posto
  k.at(-7.72, 0, 1.6, 1.57, () => {
    for (const s of [-1, 1]) k.box(0.05, 3.3, 0.07, s * 0.24, 0, 0.1, { c: LEGNO, p: 2, rx: -0.14 });
    for (let i = 0; i < 8; i++) k.box(0.46, 0.04, 0.09, 0, 0.36 + i * 0.38, 0.06 - i * 0.053, { c: MORO, p: 2 });
  });
  for (let i = 0; i < 9; i++) k.box(0.2, 0.055, 0.29, -7.5, i * 0.057, -2.3, { c: COSTE[(i * 5) % 12], ry: (cas(i) - 0.5) * 0.5, ao: 0 });

  /* Di fronte: il divano lungo mezza parete, con la penisola */
  const DV = '#59626e',
    DC = '#6b7582',
    dx = -3.75,
    dz = NORD + 0.62;
  k.box(6.9, 0.36, 1.06, dx, 0.08, dz, { c: DV }).box(6.9, 0.8, 0.28, dx, 0.3, NORD + 0.2, { c: DV, rx: -0.08 }).box(1.15, 0.36, 1.1, dx - 2.87, 0.08, dz + 1, { c: DV });
  for (let i = 0; i < 6; i++) k.box(1.1, 0.17, 0.82, dx - 2.87 + i * 1.148, 0.44, dz + 0.1, { c: DC }).box(1.08, 0.46, 0.2, dx - 2.87 + i * 1.148, 0.58, NORD + 0.4, { c: DC, rx: -0.16 });
  k.box(1.1, 0.17, 1.02, dx - 2.87, 0.44, dz + 1.02, { c: DC }).box(0.24, 0.62, 1.06, dx + 3.44, 0.08, dz, { c: DV }).box(0.24, 0.62, 2.1, dx - 3.5, 0.08, dz + 0.5, { c: DV });
  for (const [x, c, r] of [[-6.3, '#c81e26', 0.2], [-4.6, '#e8dcc4', -0.15], [-2.2, '#c81e26', 0.1], [-1, '#26262c', -0.22]]) k.box(0.46, 0.46, 0.16, x, 0.62, dz + 0.02, { c, rx: -0.3, rz: r });
  k.box(1, 0.05, 1.3, -5.2, 0.6, dz + 0.16, { c: '#d8c090' });
  for (let x = -6.9; x < -0.2; x += 0.75) w.prop(x, dz - 0.05, 0.62);
  w.prop(-6.6, dz + 1, 0.6);
  // tappeto e tavolino, con quello che si sta leggendo
  k.box(5.2, 0.025, 2.7, -3.6, 0.01, -1.5, { c: '#8a2a30', ao: 0 }).box(4.8, 0.03, 2.3, -3.6, 0.012, -1.5, { c: '#d8c8ac', ao: 0 }).box(4.4, 0.035, 1.9, -3.6, 0.014, -1.5, { c: '#39414e', ao: 0 });
  k.box(1.7, 0.07, 0.8, -3.4, 0.4, -1.8, { c: LEGNO, p: 2 }).box(1.5, 0.04, 0.6, -3.4, 0.16, -1.8, { c: MORO, p: 2 });
  for (const s of [-1, 1]) for (const q of [-1, 1]) k.box(0.07, 0.4, 0.07, -3.4 + s * 0.76, 0, -1.8 + q * 0.32, { c: MORO });
  k.box(0.2, 0.05, 0.29, -3.9, 0.47, -1.8, { c: '#f2c230', ry: 0.4 }).box(0.2, 0.05, 0.29, -3.88, 0.52, -1.79, { c: '#e84a3a', ry: 0.1 }).box(0.4, 0.02, 0.29, -3.3, 0.47, -1.72, { c: '#f8f4ea', ry: -0.2 }).box(0.01, 0.024, 0.29, -3.3, 0.47, -1.72, { c: '#8a8a94', ry: -0.2 }).cyl(0.05, 0.04, 0.1, -2.8, 0.47, -1.9, { c: '#c81e26', s: 12 });
  w.prop(-3.8, -1.8, 0.6);
  w.prop(-3, -1.8, 0.6);
  // sopra il divano: la rastrelliera delle katane e due stampe
  k.at(-3.75, 2.2, NORD + 0.06, 0, () => {
    k.box(2.5, 0.09, 0.08, 0, 0.9, 0.02, { c: MORO, p: 2 }).box(2.5, 0.09, 0.08, 0, 0, 0.02, { c: MORO, p: 2 });
    for (const s of [-1, 1]) k.box(0.1, 1.1, 0.1, s * 0.86, -0.05, 0.03, { c: MORO, p: 2 });
    for (const [i, c] of ['#1c1c24', '#7a1f24', '#26384a'].entries()) {
      const y = 0.18 + i * 0.3,
        L = 1.9 - i * 0.24;
      // il fodero, appena curvo
      for (let j = 0; j < 8; j++) {
        const u = j / 7 - 0.5;
        k.box((L * 0.72) / 7.4, 0.055, 0.04, 0.16 + u * L * 0.72, y + 0.07 * (0.25 - u * u) * 4, 0.14, { c, rz: -u * 0.3, p: 4 });
      }
      k.cyl(0.07, 0.07, 0.02, 0.16 - L * 0.38, y - 0.005, 0.14, { c: '#d8b060', rz: 1.57, mid: 1, s: 16, p: 4 }).box(L * 0.22, 0.05, 0.045, 0.16 - L * 0.5, y - 0.055, 0.14, { c: '#e8e0cc', rz: 0.12 });
      for (let j = 0; j < 4; j++) k.box(0.03, 0.052, 0.05, 0.16 - L * 0.42 - j * 0.09, y - 0.045 - j * 0.01, 0.14, { c: '#1c1c22', rz: 0.8 });
    }
  });
  for (const [x, a, b] of [[-6.5, '#e8d8b8', '#c81e26'], [-1.1, '#c8d8e0', '#1f3f78']]) {
    k.box(1.2, 1.6, 0.06, x, 1.75, NORD + 0.05, { c: '#1c1a20' }).box(1.06, 1.46, 0.07, x, 1.82, NORD + 0.06, { c: a });
    k.cyl(0.28, 0.28, 0.02, x + 0.14, 2.86, NORD + 0.1, { c: b, rx: 1.57, mid: 1, s: 26 });
    // il monte, o l'onda
    if (x < -3) k.cyl(0.08, 0.5, 0.6, x - 0.02, 1.84, NORD + 0.09, { c: '#4a5a78', s: 4, kz: 0.05 }).cyl(0.02, 0.14, 0.16, x - 0.02, 2.3, NORD + 0.1, { c: '#f8f4ea', s: 4, kz: 0.05 });
    else for (let i = 0; i < 4; i++) k.tor(0.22, 0.045, x - 0.3 + i * 0.2, 2.05 + (i % 2) * 0.12, NORD + 0.1, { c: i % 2 ? '#f8f4ea' : '#2f6fc0', arc: 2.6, s: 14 });
  }

  /* Di fronte al divano: il mobile della TV; di fianco la porta chiusa */
  k.at(-3.4, 0, SUD - 0.3, Math.PI, () => {
    k.box(4.4, 0.44, 0.5, 0, 0.12, 0, { c: '#2c313a' }).box(4.5, 0.05, 0.54, 0, 0.56, 0, { c: LEGNO, p: 2 });
    for (let i = 0; i < 4; i++) k.box(1.04, 0.36, 0.03, -1.63 + i * 1.086, 0.16, 0.25, { c: i % 3 ? '#1c2028' : '#e8e2d6' });
    k.box(2.9, 1.66, 0.07, 0, 0.98, -0.1, { c: '#101014' }).box(0.7, 0.05, 0.3, 0, 0.61, -0.05, { c: '#101014' }).box(0.1, 0.4, 0.06, 0, 0.62, -0.1, { c: '#101014' });
    // sullo schermo, un duello al tramonto
    k.box(2.76, 1.52, 0.02, 0, 1.05, -0.055, { c: '#f07a3a', e: 0.8 }).box(2.76, 0.46, 0.022, 0, 1.05, -0.053, { c: '#3a1c34', e: 0.5 }).cyl(0.3, 0.3, 0.012, 0.1, 1.86, -0.045, { c: '#ffe8a0', rx: 1.57, mid: 1, e: 1.5, s: 28 });
    for (const s of [-1, 1]) k.box(0.13, 0.36, 0.012, s * 0.62, 1.45, -0.04, { c: '#1c1018' }).sph(0.07, s * 0.62, 1.88, -0.04, { c: '#1c1018', kz: 0.1, s: 10 }).box(0.5, 0.025, 0.012, s * 0.34, 1.72, -0.038, { c: s > 0 ? '#ffffff' : '#7ac8ff', e: 1.6, rz: s * 0.5 });
    // console, due controller, casse, una pila di dischi
    k.box(0.5, 0.09, 0.34, 1.6, 0.61, 0, { c: '#e8ecf2' }).box(0.46, 0.012, 0.01, 1.6, 0.65, 0.172, { c: '#4ab8ff', e: 2 });
    for (const x of [-1.75, -1.4]) k.box(0.18, 0.05, 0.1, x, 0.61, 0.1, { c: x < -1.5 ? '#26262c' : '#c81e26', ry: x }).sph(0.045, x - 0.08, 0.63, 0.13, { c: '#26262c', s: 8 }).sph(0.045, x + 0.08, 0.63, 0.13, { c: '#26262c', s: 8 });
  });
  for (let x = -5.4; x < -1.3; x += 0.7) w.prop(x, SUD, 0.62);
  k.box(1.5, 2.72, 0.1, PC, 0, SUD - 0.03, { c: BIANCO }).box(1.2, 2.55, 0.14, PC, 0, SUD - 0.05, { c: LEGNO, p: 2 }).box(0.86, 0.95, 0.17, PC, 1.4, SUD - 0.05, { c: '#7a5030', p: 2 }).box(0.86, 0.9, 0.17, PC, 0.3, SUD - 0.05, { c: '#7a5030', p: 2 }).sph(0.05, PC - 0.48, 1.05, SUD - 0.17, { c: '#e6c15a', s: 8, p: 4 });
  k.box(1.5, 2.1, 0.05, 1.3, 1.2, SUD - 0.02, { c: '#1c1a20' }).box(1.36, 1.96, 0.06, 1.3, 1.27, SUD - 0.03, { c: '#e0d4b8' });
  for (const [x, y, c] of [[0.95, 2.5, '#c81e26'], [1.65, 2.5, '#2f6fc0'], [0.95, 1.6, '#3f8a5a'], [1.65, 1.6, '#e6a030']]) k.sph(0.24, x, y, SUD - 0.07, { c, kz: 0.1, s: 20 }).sph(0.1, x, y, SUD - 0.09, { c: '#f8f4ea', kz: 0.15, s: 14 });

  /* A destra del divano: la cucina, con l'isola a C */
  const CU = '#e8e4da',
    TOP = '#2e2c30';
  k.box(5.4, 0.86, 0.62, 4.1, 0, NORD + 0.33, { c: '#6a2026' }).box(5.5, 0.06, 0.68, 4.1, 0.86, NORD + 0.34, { c: TOP, p: 7 }).box(5.4, 0.62, 0.03, 4.1, 0.92, NORD + 0.03, { c: '#d8d0c0', p: 1 });
  for (let i = 0; i < 6; i++) k.box(0.84, 0.72, 0.03, 1.86 + i * 0.9, 0.08, NORD + 0.65, { c: i === 2 ? '#1c1c22' : '#7a262c', p: i === 2 ? 4 : 0 }).box(0.5, 0.025, 0.03, 1.86 + i * 0.9, 0.7, NORD + 0.68, { c: '#c8ccd2', p: 4 });
  k.box(0.6, 0.3, 0.02, 3.66, 0.3, NORD + 0.67, { c: '#ff9a50', e: 0.5 });
  // fuochi, cappa, pensili, lavello, frigo
  k.box(0.8, 0.02, 0.5, 3.66, 0.92, NORD + 0.34, { c: '#101014', p: 4 });
  for (const [a, b] of [[-0.2, -0.11], [0.2, -0.11], [-0.2, 0.12], [0.2, 0.12]]) k.tor(0.075, 0.012, 3.66 + a, 0.945, NORD + 0.34 + b, { c: '#5a5f66', rx: 1.57, s: 14 });
  k.cyl(0.15, 0.13, 0.17, 3.46, 0.95, NORD + 0.24, { c: '#c81e26', s: 18, p: 4 }).cyl(0.16, 0.16, 0.02, 3.46, 1.12, NORD + 0.24, { c: '#c8ccd2', s: 18, p: 4 });
  k.box(0.9, 0.1, 0.5, 3.66, 2, NORD + 0.26, { c: '#c8ccd2', p: 4 }).box(0.34, 1.5, 0.3, 3.66, 2.1, NORD + 0.17, { c: '#c8ccd2', p: 4 });
  for (const x of [1.9, 2.75, 4.65, 5.5, 6.35]) k.box(0.82, 0.85, 0.34, x, 2, NORD + 0.18, { c: CU }).box(0.3, 0.025, 0.03, x, 2.08, NORD + 0.36, { c: '#8a8f96', p: 4 });
  k.box(0.7, 0.03, 0.44, 5.3, 0.915, NORD + 0.34, { c: '#a8aeb6', p: 4 }).cyl(0.02, 0.02, 0.32, 5.3, 0.94, NORD + 0.12, { c: '#c8ccd2', s: 8, p: 4 }).box(0.03, 0.03, 0.2, 5.3, 1.25, NORD + 0.21, { c: '#c8ccd2', p: 4 });
  k.box(0.95, 2.35, 0.75, 7.7, 0, NORD + 0.39, { c: '#b8bec6', p: 4 }).box(0.96, 0.02, 0.76, 7.7, 1.5, NORD + 0.39, { c: '#5a5f66' });
  for (const [y, h] of [[0.95, 0.45], [1.62, 0.45]]) k.box(0.03, h, 0.05, 7.34, y, NORD + 0.8, { c: '#5a5f66', p: 4 });
  for (const [i, c] of ['#c81e26', '#f2c230', '#3a78b8', '#5ab07a'].entries()) k.box(0.1, 0.1, 0.02, 7.55 + (i % 2) * 0.24, 1.75 + (i >> 1) * 0.2, NORD + 0.77, { c, rz: cas(i) - 0.5 });
  k.box(0.32, 0.34, 0.3, 6.5, 0.92, NORD + 0.28, { c: '#1c1c22', p: 4 }).cyl(0.05, 0.04, 0.09, 6.5, 0.94, NORD + 0.5, { c: '#f4efe4', s: 10 });
  for (let x = 1.6; x < 8.3; x += 0.7) w.prop(x, NORD + 0.1, 0.62);
  // la C: il bancone lungo e le due ali verso il muro
  const isola = (x, z, W, D) => k.box(W - 0.1, 0.86, D - 0.1, x, 0, z, { c: CU }).box(W + 0.1, 0.07, D + 0.1, x, 0.86, z, { c: TOP, p: 7 }).box(W - 0.04, 0.1, D - 0.04, x, 0, z, { c: '#4a4640' });
  isola(4.5, -1.35, 4.3, 0.8);
  isola(2.75, -2.25, 0.8, 1.1);
  isola(6.25, -2.25, 0.8, 1.1);
  for (let i = 0; i < 7; i++) k.box(0.03, 0.66, 0.02, 2.7 + i * 0.6, 0.12, -0.98, { c: '#c8c0b0' });
  for (let x = 2.6; x < 6.6; x += 0.62) w.prop(x, -1.35, 0.5);
  for (const x of [2.75, 6.25]) w.prop(x, -2.2, 0.5);
  // sgabelli, fruttiera, tagliere, tre lampade
  for (const x of [3.2, 4.1, 5, 5.9]) {
    k.cyl(0.19, 0.19, 0.07, x, 0.62, -0.62, { c: '#7a1f24', s: 18 }).cyl(0.025, 0.025, 0.62, x, 0, -0.62, { c: '#c8ccd2', s: 8, p: 4 }).cyl(0.17, 0.2, 0.03, x, 0, -0.62, { c: '#c8ccd2', s: 18, p: 4 }).tor(0.13, 0.012, x, 0.26, -0.62, { c: '#c8ccd2', rx: 1.57, s: 14, p: 4 });
    w.prop(x, -0.66, 0.3);
  }
  k.cyl(0.26, 0.14, 0.1, 3.5, 0.93, -1.4, { c: '#d8b878', s: 20, p: 2 });
  for (const [i, c] of ['#e88a2a', '#c81e26', '#7aa840', '#e88a2a', '#f2c230'].entries()) k.sph(0.075, 3.5 + Math.sin(i * 1.4) * 0.12, 1.06 + (i === 4 ? 0.07 : 0), -1.4 + Math.cos(i * 1.4) * 0.12, { c, s: 10 });
  k.box(0.5, 0.03, 0.3, 5.3, 0.93, -1.35, { c: LEGNO, p: 2, ry: 0.15 }).sph(0.11, 5.22, 1, -1.35, { c: '#d8a868', kx: 1.5, ky: 0.7, s: 12 }).cyl(0.04, 0.035, 0.09, 4.4, 0.93, -1.15, { c: '#c81e26', s: 12 }).cyl(0.04, 0.035, 0.09, 4.65, 0.93, -1.2, { c: '#f4efe4', s: 12 });
  for (const x of [3.3, 4.5, 5.7]) k.cyl(0.012, 0.012, 1.3, x, H - 1.5, -1.35, { c: '#1c1c22', s: 4 }).cyl(0.05, 0.22, 0.2, x, H - 1.68, -1.35, { c: '#1c1c22', s: 18 }).sph(0.08, x, H - 1.7, -1.35, { c: '#ffe0a8', e: 3, s: 10 });
  w.lamps.push([4.5, 2.5, -1.1, '#ffd49a'], [-3.6, 2.8, -0.6, '#ffdcb0'], [-6.6, 2.6, 1.2, '#ffd8a0']);
  // la finestra grande sul lato della cucina, con la tenda a pannello
  k.at(X - 0.03, 1.1, 0.6, -1.57, () => {
    k.box(2.6, 2.1, 0.08, 0, -0.1, 0, { c: BIANCO }).box(2.34, 1.86, 0.1, 0, 0.02, 0, { c: '#ffa878', e: 0.8 }).box(0.08, 1.86, 0.13, 0, 0.02, 0, { c: BIANCO });
    for (const s of [-1, 1]) k.box(0.42, 2.5, 0.05, s * 1.42, -0.3, 0.09, { c: '#8a2a30' });
  });
  // piantana accanto alla penisola e pianta vicino alla porta dell'anticamera
  k.cyl(0.18, 0.2, 0.03, -7.5, 0, -3, { c: '#1c1c22', s: 16 }).cyl(0.018, 0.018, 1.7, -7.5, 0, -3, { c: '#1c1c22', s: 6 }).cyl(0.16, 0.26, 0.3, -7.5, 1.66, -3, { c: '#ffe6bc', e: 1.4, s: 18 });
  k.cyl(0.24, 0.17, 0.36, 7.9, 0, 3.4, { c: '#39414e', s: 16 });
  for (let i = 0; i < 9; i++) k.at(7.9, 0.34, 3.4, i * 2.4, () => k.box(0.1, 0.75, 0.02, 0, 0, 0.06, { c: i % 2 ? '#4a7a44' : '#5f9450', rx: 0.25 + (i % 3) * 0.16 }));
  w.prop(7.9, 3.4, 0.4);
  w.clock(k, 0.55, 2.9, NORD + 0.06, 0.34);
};

/* ---------- Che cosa si puo' fare ---------- */
const vuoto = () => new THREE.Object3D();
const mai = () => G.fight > 0 && (UI.toast('Non mentre combattete'), true);
const conRiki = () => G.S.party.includes('riki');
export function fuoriDaRiki() {
  const T = (x, z, o) => G.thing(null, ...RIKI.da(x, z), { m: vuoto(), glow: '#ffd08a', gs: 1.4, gy: 1.6, ...o });
  // sulla scala si sale a piedi
  T(9.9, -11.4, { r: 2.2, auto: 1, gs: 0.01, show: () => !!G.P.cav && !G.world.volo, fn: () => scendi(G) });
  T(-5.2, -13.7, {
    r: 1.7, label: 'Entra da Riki',
    fn: () => {
      if (mai()) return;
      if (!conRiki()) return UI.toast('La porta è chiusa: Riki non è in casa');
      G.enter('casa_riki');
    },
  });
  T(2.4, -13.7, { r: 1.5, label: 'Suona da Lino e Raffa', gs: 0.7, fn: () => UI.toast('Non risponde nessuno: saranno fuori') });
  T(-5.2, -11.6, { r: 2, label: 'Suona da Bruna e Giovanni', gs: 0.7, show: () => G.P.p.y < 2, fn: () => UI.toast('Non risponde nessuno: saranno fuori') });
  T(-10.7, -10.6, { r: 2.4, label: 'Guarda l’auto di Riki', gs: 0.3, gy: 1.4, fn: () => auto() });
}
function auto() {
  if (mai()) return;
  return UI.talk(null, async d => {
    await d.say('', 'Rossa, col tetto nero, tirata a lucido. Sul sedile dietro c’è una borsa lunga e stretta: dentro qualcosa ronza, e fa luce.');
    if (!conRiki()) return;
    await d.say('Riki', G.S.flags.game_done ? 'Domenica si va al lago con la Yaris. Guido io.' : 'La mia Yaris. Il carro è più scenografico, ma questa ha l’aria condizionata.');
    if (G.S.party.includes('vero')) await d.say('Vero', 'Il tagliando l’ho fatto io. Quel motore canta.');
  });
}
export function dentroDaRiki(ST) {
  const T = (x, z, o) => G.thing(null, x, z, { m: vuoto(), glow: '#ffd08a', gs: 0.1, gy: 1.2, ...o }),
    ha = h => G.S.party.includes(h);
  T(-7.6, -0.6, {
    r: 2.4, label: 'Guarda la libreria',
    fn: () =>
      UI.talk(null, async d => {
        await d.say('', 'Manga da un muro all’altro, in ordine di serie. Tra un volume e l’altro, i ricordi: coppe, pupazzetti, una spada di luce sul suo supporto e una foto di quattro amici.');
        await d.say('Riki', 'Si leggono da destra a sinistra. E si rimettono dove erano.');
        if (ha('mirko')) {
          await d.say('Mirk', 'Ne manca uno: il volume sette, terza fila.');
          await d.say('Riki', 'Ce l’ha Ste. Da un pezzo.');
        } else await d.say('Riki', ha('ste') ? 'Manca il volume sette. Vero, Ste?' : 'Manca il volume sette. Ce l’ha Ste, da un pezzo.');
        if (ha('ste')) await d.say('Ste', 'Lo sto finendo.');
      }),
  });
  T(-3.6, -3.1, {
    r: 1.7, label: 'Buttatevi sul divano',
    fn: () => {
      ST.ristora();
      UI.toast('La squadra è riposata', '#ffcf8a');
      G.save(true);
    },
  });
  T(-3.4, 3.1, {
    r: 1.6, label: 'Guarda la TV',
    fn: () =>
      UI.talk(null, async d => {
        await d.say('', 'Due samurai, un tramonto, nessuno che si muove da un minuto buono.');
        await d.say('Riki', 'Zitti. Adesso viene il bello.');
        if (ha('fabri')) await d.say('Fabri', 'Lo dicevi anche dieci minuti fa.');
      }),
  });
  T(PC, 3.3, { r: 1.3, label: 'Prova la porta', fn: () => UI.talk(null, d => d.say('Riki', 'Di là c’è il resto della casa. E non ho ancora messo in ordine.')) });
  T(4.5, -0.3, {
    r: 1.9, label: 'Siediti all’isola',
    fn: () =>
      UI.talk(null, async d => {
        await d.say('Riki', 'Caffè? L’isola l’ho voluta a C: così chi cucina sta in mezzo, e nessuno gli ruba niente dal tagliere.');
        if (ha('ste')) await d.say('Ste', 'Ci ho provato. Funziona.');
      }),
  });
  ST.forziere('casa_riki', 7.4, 1.9, 2, 'elisir');
}
