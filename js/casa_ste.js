// La casa di Piera e Sergio, i genitori di Ste, a Vedano: la villetta col portico, il cortile con le due auto, i tre piani.
import { THREE, TAU } from './core.js';
import { CASA, LAND, aiuola, fiamma, latif, panca, siepe } from './luoghi.js';
import { fumo, insegna } from './paesi.js';
import { telo } from './parco.js';
import { guscio } from './riki.js';
import { PAESE, con, tela } from './pasq.js';
import { finestra, lampada, sedia, tazza } from './ritrovi.js';
import { H, S, T, acqua, anta, armadio, asciugamani, buio, divano, dì, fila, lavabo, letto, muro, pezzo, piastrelle, plafone, portafinestra, riposo, stanza, tappeto, wc } from './casa_pasq.js';
import { G } from './game.js';
import { UI } from './ui.js';

const LEGNO = '#5a3826',
  CHIARO = '#b88a58',
  CREMA = '#f0dcb8',
  PIETRA = '#c8b898',
  VERDE = '#4a7050',
  FERRO = { c: '#2c3a34', p: 4 },
  METALLO = { c: '#c4ccd0', p: 4 };

/* ---------- Le auto ---------- */
// carena, vetri, tetto, ruote; niente marchi e niente targhe
function auto(k, o) {
  const c = { c: o.c },
    nero = { c: '#17181c' },
    [L, W, A, R] = [o.L / 2, o.W / 2, o.A, o.R],
    y0 = R * 0.62,
    cin = A * 0.62; // la linea di cintura
  guscio(k, [[-L, W * 0.78, y0 + 0.14, cin * 0.94], [-L + 0.12, W * 0.93, y0 + 0.04, cin * 1.04], [-L * 0.62, W, y0, cin * 1.04], [0, W * 0.97, y0, cin], [L * 0.5, W * 0.99, y0, cin * 0.98], [L * 0.8, W * 0.94, y0, cin * 0.9], [L - 0.06, W * 0.8, y0 + 0.06, cin * 0.76], [L, W * 0.7, y0 + 0.1, cin * 0.68]], c, 4, 0.06);
  // vetri e tetto: o.coda dice quanto scende il lunotto
  const v = W * 0.88;
  guscio(k, [[-L + 0.14, v * 0.9, cin * 0.9, cin * 1.04], [-L + 0.4, v * 0.96, cin * 0.9, A * o.coda], [-L * 0.45, v, cin * 0.9, A * 0.965], [-0.1, v, cin * 0.9, A * 0.975], [L * 0.14, v * 0.98, cin * 0.9, A * 0.93], [L * 0.42, v * 0.92, cin * 0.9, cin * 1.06]], { c: '#263440', e: 0.05 }, 4, 0.18);
  guscio(k, [[-L + 0.34, v * 0.76, A * o.coda - 0.05, A * o.coda + 0.03], [-L * 0.45, v * 0.84, A * 0.93, A * 0.995], [-0.1, v * 0.85, A * 0.94, A], [L * 0.13, v * 0.8, A * 0.9, A * 0.955]], { c: o.tetto }, 3.4);
  guscio(k, [[-L * 0.62, v * 1.01, cin * 0.9, A * 0.93], [-L * 0.48, v * 1.015, cin * 0.9, A * 0.955]], { c: o.montante || o.c }, 4, 0.18);
  guscio(k, [[-0.12, v * 1.01, cin * 0.9, A * 0.968], [0, v * 1.01, cin * 0.9, A * 0.965]], nero, 4, 0.18);
  k.box(v * 1.5, 0.045, 0.24, 0, A * o.coda, -L + 0.3, { c: o.tetto, rx: 0.12 });
  for (const s of [-1, 1]) {
    for (const z of [-0.1, -L * 0.48]) k.box(0.03, 0.035, 0.18, s * W * 0.975, cin * 0.86, z, c);
    for (const z of [L * 0.36, -0.28, -L * 0.6]) k.box(0.012, cin * 0.6, 0.014, s * W * 0.985, y0 + 0.1, z, { c: '#1c2026' });
    k.sph(0.12, s * (W + 0.07), cin * 1.05, L * 0.31, { c: o.specchi || o.c, ky: 0.72, kz: 0.6, s: 14 }).box(0.14, 0.03, 0.05, s * W * 0.95, cin, L * 0.31, nero);
    // fari tirati verso il fianco, fanali
    k.box(0.42, 0.13, 0.24, s * W * 0.64, cin * 0.7, L - 0.14, { c: '#dfe8f0', e: 0.18, ry: s * 0.42, rz: s * 0.12 }).box(0.36, 0.13, 0.14, s * W * 0.68, cin * 0.84, -L + 0.08, { c: '#c01c26', e: 0.35, ry: s * -0.3 });
    if (o.fascia) k.box(0.05, 0.16, L * 1.5, s * W * 0.985, y0 - 0.02, 0, nero);
    for (const z of [-L * 0.6, L * 0.63]) {
      k.cyl(R * 1.17, R * 1.17, 0.12, s * (W - 0.05), R * 1.06, z, { c: '#17181c', rz: 1.57, mid: 1, s: 26 }).cyl(R, R, 0.23, s * (W - 0.09), R, z, { c: '#222227', rz: 1.57, mid: 1, s: 24 }).cyl(R * 0.72, R * 0.72, 0.245, s * (W - 0.09), R, z, { c: o.cerchi === 'neri' ? '#0f1013' : '#5a5e66', rz: 1.57, mid: 1, s: 20, p: 4 });
      for (let i = 0; i < 5; i++) {
        const a = (i * TAU) / 5;
        k.box(0.03, R * 0.64, 0.07, s * (W + 0.035), R + Math.cos(a) * R * 0.35, z + Math.sin(a) * R * 0.35, { c: o.cerchi === 'neri' ? '#2c2e34' : '#c8ced4', p: 4, rx: a, mid: 1 });
      }
    }
  }
  k.box(W * 1.1, 0.13, 0.08, 0, y0 + 0.12, L - 0.02, nero).box(W * 0.8, 0.06, 0.06, 0, cin * 0.66, L - 0.01, nero).box(W * 1.2, 0.14, 0.1, 0, y0 + 0.06, -L + 0.05, nero);
}
const IBIZA = { L: 4.05, W: 1.76, A: 1.45, R: 0.32, c: '#6c7279', tetto: '#6c7279', coda: 0.88 },
  CHR = { L: 4.37, W: 1.8, A: 1.57, R: 0.37, c: '#1f5fae', tetto: '#121317', montante: '#121317', specchi: '#121317', coda: 0.8, cerchi: 'neri', fascia: 1 };

/* ---------- Fuori ---------- */
const { da, GIU, SU, X0, X1, FONDO, quota } = CASA,
  [HX, F, D] = [6.5, -6.5, 10.6], // mezza larghezza, filo della facciata, profondità della casa
  R = F - D, // il retro
  [BX0, BX1, BZ0, BZ1] = [5.5, 10.6, -21.8, -26.2]; // il box
const vedano = LAND.vedano;
LAND.vedano = (w, k) => {
  const [ox, oz, ry] = CASA.p,
    giorno = w.Z.day,
    pr = (x, z, r) => w.prop(...da(x, z), r),
    riga = (x0, z0, x1, z1, r) => {
      const n = Math.ceil(Math.hypot(x1 - x0, z1 - z0) / (r * 1.3));
      for (let i = 0; i <= n; i++) w.cols.push({ x: da(x0 + ((x1 - x0) * i) / n, z0 + ((z1 - z0) * i) / n)[0], z: da(x0 + ((x1 - x0) * i) / n, z0 + ((z1 - z0) * i) / n)[1], r });
    },
    muri = (x, z, W, P, h) => {
      const [a, b] = da(x, z);
      w.muri?.push({ x: a, z: b, s: Math.sin(ry), c: Math.cos(ry), w: W / 2, d: P / 2, h, m: 0.02 });
    },
    lume = (x, y, z, c) => w.lamps.push([...da(x, z).toSpliced(1, 0, y), c]),
    luce = { c: giorno ? '#8fb0c4' : '#ffc878', e: giorno ? 0.1 : 1.2 };
  for (const [x, z, r] of [[-3, -11, 6], [4, -11, 6], [0, -15, 6], [-7, -21, 6], [2, -21, 6], [9, -22, 5], [0, -3, 3]]) w.solidi.push([...da(x, z), r, 1]);
  vedano(w, k);
  k.at(ox, 0, oz, ry, () => {
    /* La casa: il basamento della taverna, due piani, il tetto a padiglione */
    const cz = F - D / 2,
      Y = SU + 6.1;
    k.box(HX * 2 + 0.24, SU - GIU + 0.3, D + 0.24, 0, GIU - 0.3, cz, { c: '#a89c8a', p: 1 }).box(HX * 2, 6.1, D, 0, SU, cz, { c: '#f0dfba', ao: 0.2 }).box(HX * 2 + 0.14, 0.16, D + 0.14, 0, SU + 2.95, cz, { c: '#fbf4e2' });
    k.box(HX * 2 + 1.5, 0.2, D + 1.5, 0, Y, cz, { c: '#7a5a40', p: 2 });
    // quattro falde, quasi a punta
    const [tx, tz, co] = [HX + 0.85, D / 2 + 0.85, 1.2],
      falda = (a, b, c, d) => telo(k, (i, j) => [0, 1, 2].map(q => (a[q] + (b[q] - a[q]) * i) * (1 - j) + (d[q] + (c[q] - d[q]) * i) * j), 1, 1, { c: '#a07a66', p: 3 }),
      v = (x, y, z) => [x, Y + 0.18 + y, cz + z],
      [A, B, C, E, P, Q] = [v(-tx, 0, tz), v(tx, 0, tz), v(tx, 0, -tz), v(-tx, 0, -tz), v(-co, 2.5, 0), v(co, 2.5, 0)];
    falda(A, B, Q, P), falda(C, E, P, Q), falda(B, C, Q, Q), falda(E, A, P, P);
    k.box(co * 2 + 0.3, 0.14, 0.3, 0, Y + 2.62, cz, { c: '#8a6654' });
    // i due comignoli: la sala e la taverna
    for (const x of [2.6, -2.2]) k.box(0.75, 2.2, 0.75, x, Y + 0.8, R + 3, { c: '#b07a5c', p: 1 }).box(1, 0.16, 1, x, Y + 3, R + 3, { c: '#7a5a40' });
    fumo(w, ...da(2.6, R + 3).toSpliced(1, 0, Y + 3.3));
    muri(0, cz, HX * 2 + 1.5, D + 2.6, Y + 3), muri(-0.4, R - 0.8, 3, 1.4, GIU + 3.2);
    // una finestra con le persiane: x e z sulla parete, ry il verso
    const fin = (x, y, z, a, L = 1.2, h = 1.4, pers = 1) =>
      k.at(x, y, z, a, () => {
        k.box(L + 0.22, h + 0.22, 0.08, 0, -0.11, 0.02, { c: '#fbf4e2' }).box(L, h, 0.12, 0, 0, 0.02, luce).box(0.06, h, 0.16, 0, 0, 0.02, { c: '#fbf4e2' }).box(L + 0.34, 0.08, 0.24, 0, -0.18, 0.1, { c: PIETRA });
        if (!pers) return;
        for (const s of [-1, 1]) {
          k.box(L / 2, h + 0.06, 0.06, s * (L * 0.75 + 0.12), -0.03, 0.06, { c: VERDE, ry: s * -0.12 });
          for (let i = 0; i < 6; i++) k.box(L / 2 - 0.1, 0.03, 0.03, s * (L * 0.75 + 0.12), 0.12 + i * 0.21, 0.1, { c: '#3a5a40', ry: s * -0.12 });
        }
      });
    fin(-4.6, SU + 0.95, F, 0, 1.4);
    for (const x of [-4.6, -0.2, 4.2]) fin(x, SU + 3.95, F, 0);
    for (const z of [-9, -13]) fin(-HX, SU + 0.95, z, -1.5708), fin(-HX, SU + 3.95, z, -1.5708);
    fin(HX, SU + 0.95, -9.4, 1.5708);
    for (const x of [-4.4, 4.4]) fin(x, SU + 0.95, R, Math.PI), fin(x, SU + 3.95, R, Math.PI);
    fin(0, SU + 3.95, R, Math.PI);
    for (const x of [-4.6, 3.6]) fin(x, GIU + 0.62, R - 0.12, Math.PI, 1.3, 0.62, 0);

    /* Il portico: tre gradoni larghi, quattro colonne, la porta e il finestrone della sala */
    const [pa, pb] = [-2.3, HX];
    k.box(pb - pa, SU + 0.3, 2.35, (pa + pb) / 2, -0.3, F + 1.17, { c: PIETRA, p: 1 }).box(pb - pa + 0.06, 0.05, 2.4, (pa + pb) / 2, SU - 0.04, F + 1.18, { c: '#dccfb4', p: 8 });
    for (let i = 0; i < 3; i++) k.box(pb - pa + 0.1, 0.18 * (3 - i) - 0.02 + 0.3, 0.42 * (i + 1), (pa + pb) / 2, -0.3, F + 2.35 + 0.21 * (i + 1), { c: i % 2 ? '#d2c5a8' : '#dccfb4', p: 1 });
    for (const x of [pa + 0.25, 1.4, 3.9, pb - 0.25]) k.cyl(0.15, 0.18, 2.42, x, SU, F + 2.05, { c: '#fbf4e2', s: 14 }).box(0.44, 0.14, 0.44, x, SU, F + 2.05, { c: PIETRA }).box(0.44, 0.14, 0.44, x, SU + 2.36, F + 2.05, { c: PIETRA });
    k.box(pb - pa + 0.4, 0.26, 2.7, (pa + pb) / 2, SU + 2.5, F + 1.25, { c: '#fbf4e2' });
    k.at((pa + pb) / 2, SU + 3.02, F + 1.32, 0, () => k.box(pb - pa + 0.7, 0.12, 3, 0, 0, 0, { c: '#a07a66', p: 3, rx: 0.2, mid: 1 }));
    k.at(0, SU, F, 0, () => {
      k.box(1.6, 2.4, 0.1, 0, 0, 0.02, { c: '#fbf4e2' }).box(1.24, 2.2, 0.16, 0, 0, 0.03, { c: '#6a3c24', p: 2 }).box(0.7, 0.55, 0.19, 0, 1.45, 0.03, luce).sph(0.05, 0.45, 1, 0.14, { c: '#e6c15a', s: 8, p: 4 }).box(1.1, 0.03, 0.6, 0, 0, 0.6, { c: '#8a5a3a' });
      k.box(0.2, 0.3, 0.2, -1.1, 1.75, 0.14, { c: '#ffd890', e: giorno ? 0.2 : 2 });
      insegna(w, k, 1.12, 1.45, 0.1, 0.62, 0.26, 'Piera e Sergio', { sfondo: '#f4f0e6', c: '#2f4f86', bordo: 0, telaio: '#2f4f86' });
    });
    k.at(4, SU, F, 0, () => {
      k.box(3.5, 2.35, 0.08, 0, 0, 0.02, { c: '#fbf4e2' }).box(3.26, 2.12, 0.12, 0, 0.08, 0.02, luce);
      for (const x of [-1.09, 0, 1.09]) k.box(0.07, 2.12, 0.16, x, 0.08, 0.02, { c: '#fbf4e2' });
      k.box(3.26, 0.06, 0.16, 0, 1.6, 0.02, { c: '#fbf4e2' });
    });
    for (const x of [pa + 0.3, 1.9, pb - 0.35]) {
      k.cyl(0.24, 0.18, 0.36, x, SU, F + 0.5, { c: '#b0603f', s: 14 });
      for (let i = 0; i < 8; i++) k.sph(0.12, x + Math.sin(i * 2.4) * 0.16, SU + 0.46 + (i % 3) * 0.07, F + 0.5 + Math.cos(i * 2.4) * 0.16, { c: i % 3 ? '#e0463a' : '#4f7a3a', s: 7 });
    }

    /* Il balcone della camera grande, sul fianco */
    {
      const [x0, x1, z0, z1] = CASA.balcone.r,
        y = CASA.balcone.alto,
        zc = (z0 + z1) / 2;
      k.box(x1 - x0, 0.2, z1 - z0, (x0 + x1) / 2, y - 0.2, zc, { c: '#cbbfaa', p: 1 });
      for (const z of [z0 + 0.5, z1 - 0.5]) k.box(1.1, 0.14, 0.16, x0 + 0.5, y - 0.34, z, { c: '#a89878' });
      const ringhiera = (ax, az, bx, bz) => {
        const L = Math.hypot(bx - ax, bz - az),
          m = Math.round(L / 0.15);
        k.at((ax + bx) / 2, y, (az + bz) / 2, Math.atan2(-(bz - az), bx - ax), () => {
          k.box(L + 0.06, 0.06, 0.08, 0, 0.98, 0, FERRO).box(L, 0.035, 0.04, 0, 0.1, 0, FERRO);
          for (let i = 0; i <= m; i++) k.box(0.018, 0.9, 0.018, -L / 2 + (L * i) / m, 0.1, 0, FERRO);
        });
      };
      ringhiera(x0, z0, x1, z0), ringhiera(x1, z0, x1, z1), ringhiera(x1, z1, x0, z1);
      k.at(HX, y, zc, 1.5708, () => {
        k.box(1.9, 2.3, 0.08, 0, 0, 0.02, { c: '#fbf4e2' });
        for (const s of [-1, 1]) k.box(0.76, 2.1, 0.12, s * 0.42, 0.08, 0.02, luce).box(0.66, 2.16, 0.06, s * 1.32, 0.04, 0.06, { c: VERDE, ry: s * -0.12 });
      });
    }

    /* Il retro: la porta della taverna, una tettoia, la legna */
    k.at(-0.4, GIU, R, Math.PI, () => {
      k.box(1.7, 2.4, 0.1, 0, 0, 0.14, { c: '#fbf4e2' }).box(1.36, 2.24, 0.16, 0, 0, 0.14, { c: '#4a6a50', p: 2 }).box(0.9, 1, 0.19, 0, 1.05, 0.14, luce).sph(0.05, 0.52, 0.95, 0.26, { c: '#e6c15a', s: 8, p: 4 });
      k.box(2.6, 0.1, 1.2, 0, 2.62, 0.62, { c: '#a07a66', p: 3, rx: 0.18 }).box(0.2, 0.28, 0.2, 1.15, 1.8, 0.24, { c: '#ffd890', e: giorno ? 0.2 : 2 });
      for (let j = 0; j < 4; j++) for (let i = 0; i < 7 - j; i++) k.cyl(0.12, 0.12, 0.5, -5 + i * 0.25 + j * 0.125, 0.12 + j * 0.21, 0.4, { c: i % 2 ? '#8a6238' : '#7a5434', rx: 1.57, mid: 1, p: 2, s: 9 });
    });

    /* Il cortile in autobloccanti, il vialetto */
    k.box(16.6, 0.05, 9.4, -3, GIU - 0.03, -21.7, { c: '#b4a594', p: 8, ao: 0 }).box(5.4, 0.05, 4.8, 8, GIU - 0.032, -19.2, { c: '#a89a8a', p: 8, ao: 0 });
    k.box(1.9, 0.05, 3.2, 0, -0.02, -1.6, { c: '#c0664e', p: 8, ao: 0 }).box(pb - pa, 0.05, 0.9, (pa + pb) / 2, -0.022, F + 4, { c: '#c0664e', p: 8, ao: 0 });

    /* In fondo a destra il box con la Ibiza; accanto, verso la casa, la C-HR */
    k.at(BX0, GIU, (BZ0 + BZ1) / 2, -1.5708, () => {
      const [B, P, A] = [BZ0 - BZ1, BX1 - BX0, 2.75];
      k.box(B, 0.04, P, 0, 0, -P / 2, { c: '#8a8680', p: 9, ao: 0 });
      for (const s of [-1, 1]) k.box(0.24, A, P, s * (B / 2 - 0.12), -0.1, -P / 2, { c: '#ead9b8', ao: 0.2 });
      k.box(B, A, 0.24, 0, -0.1, -P + 0.12, { c: '#ead9b8' }).box(B, 0.45, 0.3, 0, A - 0.5, -0.12, { c: '#ead9b8' }).box(B + 0.6, 0.18, P + 0.6, 0, A - 0.1, -P / 2, { c: '#7a5a40' });
      k.at(0, A + 0.06, -P / 2, 0, () => k.roof(B + 0.8, 0.7, P + 0.8, 0, 0, 0, { c: '#9a8c82' }));
      for (let i = 0; i < 3; i++) k.box(B - 0.5, 0.05, 0.6, 0, A - 0.62, -0.5 - i * 0.62, { c: i % 2 ? '#d8d2c4' : '#c8c0b0' });
      k.box(1.4, 0.06, 0.14, 0, A - 0.24, -3, { c: '#fff4dc', e: giorno ? 0.8 : 2 });
      k.box(3, 0.06, 0.4, 0, 1.6, -P + 0.45, { c: CHIARO, p: 2 });
      for (let i = 0; i < 7; i++) k.box(0.28, 0.2 + (i % 3) * 0.08, 0.28, -1.2 + i * 0.4, 1.66, -P + 0.45, { c: ['#3a78b8', '#d8a03a', '#b83a2c', '#6a8a5a'][i % 4] });
      k.at(0, 0.03, -2.45, 0, () => auto(k, IBIZA));
    });
    muri((BX0 + BX1) / 2, (BZ0 + BZ1) / 2, BX1 - BX0 + 0.6, BZ0 - BZ1 + 0.6, GIU + 3.8);
    k.at(8, GIU, -19.8, -1.5708, () => auto(k, CHR));

    /* La cancellata: muretto e ringhiera, che scende col giardino */
    const tratto = (ax, az, bx, bz) => {
      const L = Math.hypot(bx - ax, bz - az),
        n = Math.max(1, Math.round(L / 2.4));
      for (let i = 0; i < n; i++) {
        const x = ax + ((bx - ax) * (i + 0.5)) / n,
          z = az + ((bz - az) * (i + 0.5)) / n,
          l = L / n;
        k.at(x, quota(z), z, Math.atan2(-(bz - az), bx - ax), () => {
          k.box(l + 0.02, 1.1, 0.3, 0, -0.6, 0, { c: '#d8c8a4', p: 1 }).box(l + 0.02, 0.07, 0.4, 0, 0.5, 0, { c: '#f0e6cc' });
          for (let j = 0; j < 9; j++) k.box(0.035, 0.95, 0.035, -l / 2 + ((j + 0.5) * l) / 9, 0.55, 0, FERRO);
          for (const y of [0.68, 1.42]) k.box(l, 0.05, 0.05, 0, y, 0, FERRO);
          k.box(0.34, 2.2, 0.38, -l / 2, -0.5, 0, { c: '#d8c8a4', p: 1 }).box(0.46, 0.08, 0.5, -l / 2, 1.7, 0, { c: '#f0e6cc' });
        });
      }
    };
    tratto(X0, 0, -1.2, 0), tratto(1.2, 0, X1, 0), tratto(X1, 0, X1, FONDO), tratto(X1, FONDO, X0, FONDO), tratto(X0, FONDO, X0, -23.7), tratto(X0, -18.7, X0, 0);
    // il cancelletto sulla piazza e il cancellone del cortile, tutti e due aperti
    for (const s of [-1, 1]) {
      k.box(0.5, 2.1, 0.5, s * 1.2, -0.2, 0, { c: '#d8c8a4', p: 1 }).box(0.66, 0.12, 0.66, s * 1.2, 1.9, 0, { c: '#f0e6cc' }).sph(0.18, s * 1.2, 2.16, 0, { c: '#ffe0a0', e: giorno ? 0.2 : 1.8, s: 12 });
      k.at(X0, GIU, -21.2 + s * 2.5, 1.5708, () => k.box(0.6, 2.7, 0.6, 0, -0.3, 0, { c: '#d8c8a4', p: 1 }).box(0.78, 0.14, 0.78, 0, 2.4, 0, { c: '#f0e6cc' }).box(0.24, 0.3, 0.24, 0, 2.54, 0, { c: '#ffe0a0', e: giorno ? 0.2 : 1.8 }));
      k.at(X0 + 0.15, GIU, -21.2 + s * 2.25, s * -0.12, () => {
        for (let i = 0; i < 11; i++) k.box(0.04, 1.75, 0.04, 0.1 + i * 0.21, 0.1, 0, FERRO);
        for (const y of [0.16, 0.9, 1.8]) k.box(2.25, 0.07, 0.06, 1.15, y, 0, FERRO);
      });
    }
    k.at(0.98, 0, -0.1, 1.3, () => {
      for (let i = 0; i < 8; i++) k.box(0.035, 1.3, 0.035, 0.08 + i * 0.22, 0.1, 0, FERRO);
      for (const y of [0.16, 1.38]) k.box(1.65, 0.05, 0.05, 0.84, y, 0, FERRO);
    });
    k.box(0.42, 0.3, 0.22, -1.2, 1.05, 0.36, { c: '#b83a2c', p: 4 }).box(0.3, 0.03, 0.03, -1.2, 1.24, 0.48, { c: '#2a1a14' });

    /* Gli alberi, su tutti e due i fianchi: a sinistra due meli, a destra un ciliegio e un ulivo; in fondo al cortile un acero rosso */
    for (const [x, z, c, c2, f, s] of [[-10.4, -6.2, '#6f9444', '#86a850', '#d83a2a', 0.85], [-10.5, -13.5, '#6a8f40', '#80a04c', '#e8c040', 0.8], [12.2, -5, '#5f8a44', '#7a9f50', '#c01c30', 0.9], [12.4, -11.5, '#8a9a70', '#a0ae84', 0, 0.75], [-6.2, -25.5, '#b8606a', '#d08a88', 0, 0.8], [-9.8, -25.3, '#4f7a3e', '#6a964c', 0, 0.75]])
      k.at(x, quota(z) - 0.05, z, x, () => {
        latif(c, c2)(k, w.r);
        if (f) for (let i = 0; i < 9; i++) k.sph(0.12, Math.sin(i * 2.4) * 1.3, 2.3 + (i % 4) * 0.4, Math.cos(i * 2.4) * 1.3, { c: f, s: 7, e: 0.1 });
      }, 0, 0, s);
    // tavolino e sedie sull'erba
    k.at(8.8, 0, -3, 0.4, () => {
      k.cyl(0.7, 0.7, 0.06, 0, 0.74, 0, { c: '#f4f0e6', s: 20 }).cyl(0.05, 0.05, 0.74, 0, 0, 0, { c: '#f4f0e6', s: 8 }).cyl(0.3, 0.34, 0.05, 0, 0, 0, { c: '#f4f0e6' });
      sedia(k, 0.95, 0.2, -1.4, '#f4f0e6', '#f4f0e6'), sedia(k, -0.8, -0.6, 0.9, '#f4f0e6', '#f4f0e6');
    });
  });
  for (const [x, z] of [[-10.4, -6.2], [-10.5, -13.5], [12.2, -5], [12.4, -11.5], [-6.2, -25.5], [-9.8, -25.3]]) pr(x, z, 0.4);
  pr(8.8, -3, 1);
  // quel che non si attraversa: i pilastri, le colonne, i lati dei gradoni, le auto, il box
  for (const s of [-1, 1]) pr(s * 1.2, 0, 0.32), pr(X0, -21.2 + s * 2.5, 0.42);
  riga(1.1, -0.4, 1.4, -1.5, 0.12);
  riga(-2.35, F + 0.2, -2.35, F + 3.3, 0.12), riga(6.6, F + 0.2, 6.6, F + 3.3, 0.12);
  for (const x of [-2.05, 1.4, 3.9, 6.25]) pr(x, F + 2.05, 0.2);
  for (const x of [6.7, 8, 9.3]) pr(x, -19.8, 1);
  riga(BX0 + 0.1, BZ0, BX1, BZ0, 0.2), riga(BX0 + 0.1, BZ0, BX0 + 0.1, BZ1, 0.25), riga(BX1, BZ0, BX1, BZ1, 0.2);
  // siepi basse dietro la cancellata, le aiuole sotto il portico e la cucina
  for (const x of [-10, -7.4, -4.8, 4.2, 6.8, 9.4, 12]) siepe(w, k, ...da(x, -0.75), 2.5, ry, 0.85), riga(x - 1.1, -0.75, x + 1.1, -0.75, 0.3);
  for (const x of [-3, -0.4, 2.2]) siepe(w, k, ...da(x, -26), 2.5, ry, 0.9), riga(x - 1.1, -26, x + 1.1, -26, 0.3);
  // i cespugli fioriti lungo il fianco del cancellone
  aiuola(w, k, ...da(-7.3, -14.2), 3.6, 0.9, ['#fbf7ee', '#f6f0e0', '#fff6dc'], ry + 1.5708), riga(-7.3, -12.8, -7.3, -15.6, 0.45);
  aiuola(w, k, ...da(-4.6, -5.6), 3.4, 1.1, ['#e0463a', '#f6f0e0', '#f0b0c8'], ry), riga(-6, -5.6, -3.2, -5.6, 0.6);
  aiuola(w, k, ...da(7.4, -10.4), 2.6, 0.9, ['#b070d0', '#f6f0e0', '#ffd050'], ry + 1.5708), riga(7.4, -9.4, 7.4, -11.4, 0.5);
  panca(w, k, ...da(-7.4, -9), ry - 1.5708);
  if (!giorno) lume(0.6, 2.6, F + 1.4, '#ffd08a'), lume(-0.4, GIU + 2.4, R - 1.6, '#ffc880'), lume(4.6, GIU + 2, -24, '#d8c8a0'), lume(-10.6, GIU + 2.4, -21.2, '#ffd08a');
  else lume(6.6, GIU + 1.9, -24, '#a89a80');
};

/* ---------- Pezzi di casa ---------- */
const MURO = '#f0dcb4';
// un gradino di legno: x, y del piano, z, larghezza, profondità
const gradino = (k, x, y, z, W, P) => k.box(W, 0.06, P + 0.03, x, y - 0.06, z, { c: '#a06c40', p: 2 });
// corrimano e ferri lungo una rampa che va in profondità
const corrimano = (k, x, y0, z0, y1, z1, n = 8) => {
  for (let i = 0; i <= n; i++) k.cyl(0.018, 0.018, 0.86, x, y0 + ((y1 - y0) * i) / n, z0 + ((z1 - z0) * i) / n, { c: '#34343c', s: 6, p: 4 });
  k.box(0.07, 0.06, Math.hypot(y1 - y0, z1 - z0) + 0.1, x, (y0 + y1) / 2 + 0.88, (z0 + z1) / 2, { c: LEGNO, p: 2, mid: 1, rx: Math.atan2(y1 - y0, z0 - z1) });
};
// una scala che scende dal pavimento: il foro va da z0 a z1, largo W, attorno a x
function scende(k, x, W, z0, z1) {
  const v = Math.sign(z1 - z0),
    n = Math.round(Math.abs(z1 - z0) / 0.28);
  for (let i = 0; i < n; i++) gradino(k, x, -0.2 - i * 0.22, z0 + v * (0.14 + i * 0.28), W - 0.08, 0.28);
  k.box(W, 0.02, Math.abs(z1 - z0), x, -2.6, (z0 + z1) / 2, { c: '#1c120c' });
  for (const s of [-1, 1]) k.box(0.05, 2.55, Math.abs(z1 - z0), x + (s * W) / 2, -2.6, (z0 + z1) / 2, { c: '#c8ac80' });
}
const quadretto = (k, x, y, z, W, A, c) => k.box(W + 0.12, A + 0.12, 0.05, x, y, z, { c: '#8a5a34', mid: 1 }).box(W, A, 0.07, x, y, z, { c, mid: 1 }).box(W, A * 0.4, 0.075, x, y - A * 0.3, z, { c: '#6a8a58', mid: 1 });
function camino(w, k, x, z, c) {
  k.at(x, 0, z, 0, () => {
    k.box(2.7, 0.18, 1.35, 0, 0, 0.58, { c: '#9a8f80', p: 1 });
    for (const s of [-1, 1]) k.box(0.58, 1.55, 0.85, s * 1, 0.18, 0.4, { c: '#b0a290', p: 1 });
    k.box(1.44, 1.4, 0.16, 0, 0.18, 0.08, { c: '#2a2020', p: 1 }).box(2.9, 0.2, 1.08, 0, 1.7, 0.48, { c: LEGNO, p: 2 }).box(2, H - 1.9, 0.72, 0, 1.9, 0.32, { c });
    for (let i = 0; i < 4; i++) k.cyl(0.08, 0.1, 0.85, (i % 2) * 0.1 - 0.05, 0.27 + (i > 1 ? 0.14 : 0), 0.38 + (i % 2) * 0.18, { c: '#4a2c1a', rz: 1.57, ry: (i - 1.5) * 0.35, mid: 1, s: 8, p: 2 });
    for (let i = 0; i < 6; i++) k.cyl(0.09, 0.09, 0.55, -1.72 + (i % 3) * 0.19 + (i > 2 ? 0.1 : 0), 0.1 + (i > 2 ? 0.17 : 0), 0.4, { c: '#8a6238', rx: 1.57, mid: 1, s: 8, p: 2 });
  });
  fiamma(w, x, 0.3, z + 0.45, 0.45);
  w.lamps.push([x, 1.5, z + 1.8, '#c8743a']);
  fila(w, x - 1.5, z + 0.45, x + 1.2, z + 0.45, 0.72);
}
// una cucina lunga L contro la parete, col piano, i pensili, il forno e il frigorifero
function cucina(k, x, z, ry, L, c, c2) {
  k.at(x, 0, z, ry, () => {
    const n = Math.round(L / 0.75),
      l = L / n;
    k.box(L, 0.86, 0.58, 0, 0, 0.3, { c }).box(L + 0.04, 0.06, 0.63, 0, 0.86, 0.32, { c: '#e8e0d0', p: 7 }).box(L, 0.56, 0.03, 0, 0.92, 0.02, { c: '#f8f0dc' });
    for (let i = 0; i < n; i++) {
      const u = -L / 2 + (i + 0.5) * l;
      if (i === 0) {
        k.box(l - 0.02, 2.2, 0.66, u, 0, 0.35, { c: '#ecebe4' }).box(l, 0.02, 0.67, u, 1.38, 0.35, { c: '#8a8f96' }).box(0.03, 0.4, 0.05, u + l / 2 - 0.1, 0.9, 0.7, METALLO).box(0.03, 0.4, 0.05, u + l / 2 - 0.1, 1.5, 0.7, METALLO);
        for (const [j, q] of ['#c8604a', '#e8c878', '#3a86d8'].entries()) k.box(0.1, 0.1, 0.02, u - 0.2 + j * 0.15, 1.7 + (j % 2) * 0.14, 0.69, { c: q, rz: j - 1 });
        continue;
      }
      if (i === 2) {
        k.box(l - 0.06, 0.72, 0.03, u, 0.12, 0.6, { c: '#26282c', p: 4 }).box(l - 0.2, 0.32, 0.02, u, 0.26, 0.615, { c: '#ff9a50', e: 0.5 }).box(l - 0.2, 0.03, 0.05, u, 0.72, 0.63, METALLO).box(l - 0.08, 0.02, 0.48, u, 0.92, 0.32, { c: '#1a1a1e', p: 4 });
        for (const [a, b] of [[-0.16, -0.1], [0.16, -0.1], [-0.16, 0.12], [0.16, 0.12]]) k.tor(0.07, 0.012, u + a, 0.945, 0.32 + b, { c: '#5a5f66', rx: 1.57, s: 14 });
        k.cyl(0.14, 0.12, 0.17, u - 0.16, 0.95, 0.22, { c: '#c8604a', s: 18, p: 4 }).cyl(0.06, 0.08, 0.1, u + 0.16, 0.95, 0.42, { ...METALLO, s: 8 }).cyl(0.08, 0.055, 0.11, u + 0.16, 1.05, 0.42, { ...METALLO, s: 8 }).cyl(0.16, 0.42, 0.36, u, 1.9, 0.28, { ...METALLO, s: 4, ry: 0.785 }).box(0.28, H - 2.26, 0.26, u, 2.26, 0.17, METALLO);
        continue;
      }
      k.box(l - 0.06, 0.72, 0.03, u, 0.12, 0.6, { c: c2 }).box(0.26, 0.025, 0.04, u, 0.74, 0.625, { c: '#d8b060', p: 4 }).box(l - 0.04, 0.8, 0.34, u, 1.95, 0.18, { c }).box(l - 0.16, 0.64, 0.02, u, 2.03, 0.355, { c: c2 });
      if (i === n - 1) k.box(0.55, 0.02, 0.42, u, 0.925, 0.32, { c: '#a8aeb6', p: 4 }).cyl(0.02, 0.02, 0.3, u, 0.93, 0.1, { ...METALLO, s: 8 }).box(0.03, 0.03, 0.2, u, 1.22, 0.19, METALLO);
      if (i === 1) k.box(0.4, 0.03, 0.28, u, 0.92, 0.32, { c: CHIARO, p: 2 }).sph(0.12, u, 1, 0.32, { c: '#c88a48', kx: 1.4, ky: 0.7, s: 12 });
    }
  });
}
const doccia = (k, x, z, ry = 0) =>
  k.at(x, 0, z, ry, () => k.box(0.96, 0.1, 1, 0, 0, 0, { c: '#f8f8f4' }).box(0.96, 2.05, 0.03, 0, 0.1, 0.5, { c: '#cfe4e8', e: 0.05 }).box(0.03, 2.05, 0.06, 0.47, 0.1, 0.5, METALLO).cyl(0.018, 0.018, 1.3, -0.3, 0.95, -0.46, { ...METALLO, s: 8 }).cyl(0.025, 0.11, 0.07, -0.3, 2.2, -0.3, { ...METALLO, s: 14 }));
const tele = (k, L = 1.7) => k.box(L, L * 0.58, 0.06, 0, 0, 0, { c: '#141418' }).box(L - 0.1, L * 0.58 - 0.1, 0.02, 0, 0.05, 0.035, { c: '#5a9ac8', e: 0.7 }).box(L - 0.1, L * 0.17, 0.022, 0, 0.05, 0.036, { c: '#4a8a4a', e: 0.6 });
// un bagno di mezze misure X e Z attorno a (x, z): muri tutt'attorno tranne quello con la porta (lato: est o sud)
function bagno(w, k, x, z, X, Z, lato, c, c2) {
  stanza(k, x, z, X, Z, '#e4e4da');
  piastrelle(k, x, z, X, Z, c);
  muro(k, 0, z - Z - S, z + Z + S, x - X - S / 2, c2);
  muro(k, 1, x - X - S, x + X + S - 0.08, z - Z - S / 2, c2);
  if (lato === 'est') muro(k, 1, x - X - S, x + X + S - 0.08, z + Z + S / 2, c2);
  else muro(k, 0, z - Z - S, z + Z + S, x + X + S / 2, c2);
  plafone(w, k, x, z, '#74746a');
}
// una pianta nel vaso, e un cassettone con la lampada
function pianta(w, k, x, z, s = 1) {
  k.at(x, 0, z, x * 3, () => {
    k.cyl(0.26, 0.19, 0.42, 0, 0, 0, { c: '#b0603f', s: 16 }).cyl(0.03, 0.04, 0.6, 0, 0.4, 0, { c: '#6a4a34', s: 7 });
    for (let i = 0; i < 9; i++) k.sph(0.24, Math.sin(i * 2.4) * 0.24, 0.85 + (i % 4) * 0.2, Math.cos(i * 2.4) * 0.24, { c: i % 2 ? '#4f8a4a' : '#6aa456', p: 5, s: 9, ky: 1.2 });
  }, 0, 0, s);
  w.prop(x, z, 0.32 * s);
}
function como(w, k, x, z, ry) {
  k.at(x, 0, z, ry, () => {
    k.box(1.4, 0.86, 0.48, 0, 0, 0, { c: '#a87848', p: 2 }).box(1.5, 0.06, 0.54, 0, 0.86, 0, { c: LEGNO, p: 2 });
    for (let i = 0; i < 3; i++) k.box(1.28, 0.23, 0.03, 0, 0.08 + i * 0.26, 0.25, { c: CHIARO, p: 2 }).sph(0.025, -0.35, 0.2 + i * 0.26, 0.28, { c: '#d8b060', s: 8 }).sph(0.025, 0.35, 0.2 + i * 0.26, 0.28, { c: '#d8b060', s: 8 });
    k.cyl(0.04, 0.06, 0.2, 0.45, 0.92, 0, { c: '#c8604a', s: 10 }).cyl(0.09, 0.15, 0.18, 0.45, 1.12, 0, { c: '#fff0d0', e: 1.2, s: 14 }).box(0.9, 0.7, 0.04, -0.15, 1.35, -0.2, { c: LEGNO, p: 2 }).box(0.8, 0.6, 0.05, -0.15, 1.4, -0.2, { c: '#b8ccd8', e: 0.12, p: 4 });
  });
  const [a, b] = [Math.cos(ry) * 0.5, -Math.sin(ry) * 0.5];
  fila(w, x - a, z - b, x + a, z + b, 0.34);
}
const via = w => {
  if (w.ter) w.ter.visible = false;
};

/* ---------- Piano terra: si entra dal portico (z positiva) ---------- */
LAND.casa_ste = (w, k) => {
  via(w);
  w.stanze = [
    [3.12, 6.52, H, 0, -2, 0.6],
    [4.32, 3.12, H, -7.44, 1.4, 0.5],
    [2.62, 1.92, H, -5.74, -3.64, 0.5],
    [5.12, 5.92, H, 8.24, -1.4, 0.9],
  ];
  w.stanza = w.stanze[0];
  /* Il disimpegno: a sinistra le porte della cucina e del bagno, in fondo la scala che sale e, alla sua destra, quella che scende */
  pezzo(w, [0], k => {
    k.box(6.4, 0.1, 9.1, 0, -0.09, -0.05, { c: '#c89a6a', p: 8, ao: 0 }).box(3.2, 0.1, 3.9, -1.6, -0.09, -6.5, { c: '#c89a6a', p: 8, ao: 0 }).box(6.5, 0.3, 13.1, 0, H, -2, { c: '#f2e6cc' });
    muro(k, 1, -3 - S, 3 + S, 4.4 + S / 2, MURO);
    muro(k, 1, -3 - S, 3 + S, -8.4 - S / 2, MURO);
    muro(k, 0, -8.4, 4.4, -3 - S / 2, MURO, [[-3.4, 1.2], [2, 1.2]]);
    muro(k, 0, -8.4, 4.4, 3 + S / 2, MURO, [[2, 2.4]]);
    for (let i = 0; i < 12; i++) {
      gradino(k, -1.5, 0.27 * (i + 1), -4.74 - i * 0.28, 2.6, 0.28);
      k.box(2.58, 0.27 * (i + 1) - 0.06, 0.27, -1.5, 0, -4.74 - i * 0.28, { c: '#e0c49a' });
    }
    k.box(2.6, 0.02, 2, -1.5, H - 0.03, -7.2, { c: '#ffd8a0', e: 0.35 });
    scende(k, 1.6, 2.7, -4.6, -8.3);
    corrimano(k, -0.06, 0.2, -4.7, 3.1, -7.9, 12);
    k.box(0.12, 0.07, 0.12, -0.06, 1.24, -4.62, { c: LEGNO }).cyl(0.05, 0.06, 1.2, -0.06, 0, -4.62, { c: LEGNO, s: 10, p: 2 }).sph(0.08, -0.06, 1.3, -4.62, { c: '#d8b060', s: 12, p: 4 });
    corrimano(k, 2.9, 0, -4.7, -2.2, -7.9, 10);
    fila(w, -2.6, -5.15, -0.3, -5.15, 0.5), fila(w, 0.3, -5.15, 2.6, -5.15, 0.5);
    // attaccapanni, scarpe, lo specchio
    k.at(-2.1, 0, 4.25, Math.PI, () => {
      k.box(1, 0.08, 0.05, 0, 1.75, 0, { c: LEGNO, p: 2 });
      for (const [x, c] of [[-0.32, '#4a6070'], [0, '#8f8e8a'], [0.32, '#a83a34']]) k.sph(0.03, x, 1.78, 0.07, { c: '#d8b060', s: 8 }).cyl(0.06, 0.19, 0.8, x, 0.92, 0.1, { c, s: 10 });
      k.box(1, 0.35, 0.3, 0, 0, 0.05, { c: CHIARO, p: 2 });
    });
    w.prop(-2.1, 4.2, 0.4);
    // la consolle con lo specchio e le chiavi, una pianta
    k.at(2.75, 0, -1.6, -1.5708, () => k.box(1.5, 0.06, 0.4, 0, 0.82, 0, { c: LEGNO, p: 2 }).box(1.4, 0.16, 0.34, 0, 0.66, 0, { c: CHIARO, p: 2 }).box(0.06, 0.82, 0.3, -0.68, 0, 0, { c: LEGNO }).box(0.06, 0.82, 0.3, 0.68, 0, 0, { c: LEGNO }).box(1, 1.2, 0.06, 0, 1.3, -0.2, { c: LEGNO, p: 2 }).box(0.88, 1.08, 0.07, 0, 1.36, -0.19, { c: '#b8ccd8', e: 0.12, p: 4 }).cyl(0.13, 0.08, 0.06, 0.4, 0.88, 0, { c: '#c8604a', s: 14 }));
    fila(w, 2.75, -2.1, 2.75, -1.1, 0.3);
    pianta(w, k, -2.5, 0.2);
    tappeto(k, 0, 2.7, 2, 2.4, '#7a2a30', '#e0b878');
    tappeto(k, 0, -1.6, 1.6, 4.2, '#7a2a30', '#e0b878');
    plafone(w, k, 0, -3, '#7a6646');
    lampada(w, k, 0, 2.2, H, '#c8503a', '#8a6a46');
    k.at(0, 0, 4.4, Math.PI, () => k.box(1.6, 2.6, 0.08, 0, 0, 0.02, { c: '#fbf4e2' }).box(1.3, 2.4, 0.12, 0, 0, 0.04, { c: '#6a3c24', p: 2 }).box(0.7, 0.6, 0.15, 0, 1.55, 0.04, { c: '#ffb070', e: 0.8 }));
  });

  /* A sinistra la cucina di Piera */
  pezzo(w, [0, 1], k => {
    stanza(k, -7.44, 1.4, 4.2, 3, '#d8b890');
    piastrelle(k, -7.44, 1.4, 4.2, 3, '#c89a78');
    muro(k, 1, -11.64 - S, -3, 4.4 + S / 2, '#f4e8c4');
    muro(k, 0, -1.6 - S, 4.4, -11.64 - S / 2, '#f4e8c4');
    muro(k, 1, -11.64 - S, -8.3, -1.6 - S / 2, '#f4e8c4');
    k.box(8.4, H, 0.03, -7.44, 0, -1.59, { c: '#f4e8c4' });
    k.box(0.03, H, 2.9, -3.26, 0, -0.15, { c: '#f4e8c4' }).box(0.03, H, 1.7, -3.26, 0, 3.55, { c: '#f4e8c4' });
    cucina(k, -11.64, 1.4, 1.5708, 5.25, '#d8c49a', '#c8a870');
    fila(w, -11.3, -1.1, -11.3, 3.9, 0.45);
    // la dispensa e una credenza coi barattoli
    armadio(k, -5, -1.25, 0, 2.1, '#d8c49a');
    fila(w, -5.8, -1.25, -4.2, -1.25, 0.4);
    pianta(w, k, -11.1, 3.95, 0.7);
    k.at(-7.2, 0, 1.4, 0, () => {
      k.box(2.5, 0.07, 1.05, 0, 0.75, 0, { c: '#a8784a', p: 2 }).box(2.52, 0.012, 0.36, 0, 0.82, 0, { c: '#f4e8d0' });
      for (const s of [-1, 1]) for (const q of [-1, 1]) k.box(0.08, 0.75, 0.08, s * 1.14, 0, q * 0.42, { c: LEGNO });
      for (const s of [-1, 1]) for (const x of [-0.8, 0, 0.8]) sedia(k, x, s * 0.8, s > 0 ? Math.PI : 0, LEGNO, '#d8b078');
      // la teglia delle lasagne
      k.box(0.62, 0.12, 0.4, 0, 0.83, 0, { c: '#a85030' }).box(0.54, 0.05, 0.33, 0, 0.92, 0, { c: '#e8b860' });
      tazza(k, 0.6, 0.83, 0.2), tazza(k, -0.6, 0.83, -0.2);
    });
    fila(w, -8.1, 1.4, -6.3, 1.4, 0.82);
    finestra(k, -7.2, 4.36, Math.PI, ['#c8604a', CREMA], LEGNO);
    lampada(w, k, -7.2, 1.4, H, '#c8503a', '#8a6a42');
    plafone(w, k, -10, 0.2, '#6a5a3c');
    quadretto(k, -8, 1.9, -1.55, 0.6, 0.45, '#8ab0d0');
  });
  /* Il bagno, dietro la cucina: ci si entra dal disimpegno, con la sua porta */
  pezzo(w, [0, 2], k => {
    anta(k, -3 - S - 0.05, -4, -2.9);
    k.box(5, H, 0.04, -5.74, 0, -1.86, { c: '#f0e4dc' }).box(0.03, H, 1.4, -3.26, 0, -4.72, { c: '#f0e4dc' }).box(0.03, H, 0.95, -3.26, 0, -2.32, { c: '#f0e4dc' });
    bagno(w, k, -5.74, -3.64, 2.5, 1.8, 'est', '#c8b0a0', '#f0e4dc');
    lavabo(k, -6, -5.42, 0, CHIARO);
    wc(k, -4.5, -5.42, 0);
    doccia(k, -7.72, -4.9);
    asciugamani(k, -8.22, -2.9, 1.5708, '#4a7050', CREMA);
    fila(w, -7.8, -5, -4.4, -5.15, 0.4);
  });

  /* A destra la sala: il finestrone sul portico, e di fronte il camino */
  pezzo(w, [0, 3], k => {
    stanza(k, 8.24, -1.4, 5, 5.8, '#a8744a', '#7a4e2e');
    muro(k, 1, 3, 13.24 + S, 4.4 + S / 2, MURO);
    muro(k, 1, 3, 13.24 + S, -7.2 - S / 2, MURO);
    muro(k, 0, -7.2, 4.4, 13.24 + S / 2, MURO);
    k.box(0.03, H, 7.9, 3.26, 0, -3.25, { c: MURO }).box(0.03, H, 1.1, 3.26, 0, 3.85, { c: MURO });
    for (let i = -2; i <= 2; i++) k.box(0.24, 0.26, 11.6, 8.24 + i * 2.1, H - 0.26, -1.4, { c: LEGNO, p: 2 });
    camino(w, k, 8.24, -7.2, MURO);
    // sulla mensola: le foto di famiglia, l'orologio fermo
    for (const [x, c] of [[-1, '#8a5a34'], [-0.6, '#c9a24a'], [1, '#8a5a34']]) k.at(8.24 + x, 1.9, -6.6, 0, () => k.box(0.32, 0.38, 0.05, 0, 0, 0, { c, rx: -0.12 }).box(0.24, 0.3, 0.06, 0, 0.04, 0.01, { c: '#e8dcc4', rx: -0.12 }).sph(0.045, -0.05, 0.22, 0.05, { c: '#d8a482', s: 8 }).sph(0.045, 0.06, 0.21, 0.05, { c: '#e4b492', s: 8 }));
    w.clock(k, 8.3, 2.2, -6.6, 0.27);
    // il finestrone
    k.at(8.24, 0, 4.4, Math.PI, () => {
      k.box(4.3, 2.75, 0.08, 0, 0.1, 0.02, { c: '#fbf4e2' }).box(4, 2.5, 0.12, 0, 0.22, 0.02, { c: '#ffb888', e: 0.7 });
      for (const x of [-1.33, 0, 1.33]) k.box(0.08, 2.5, 0.16, x, 0.22, 0.02, { c: '#fbf4e2' });
      k.box(4, 0.07, 0.16, 0, 1.9, 0.02, { c: '#fbf4e2' }).cyl(0.03, 0.03, 5.2, 0, 3, 0.16, { c: LEGNO, rz: 1.57, mid: 1, s: 7 });
      for (const s of [-1, 1]) for (let i = 0; i < 4; i++) k.cyl(0.09, 0.12, 2.85, s * (2.1 + i * 0.14), 0.08, 0.16, { c: i % 2 ? '#e8d0a8' : '#f4e4c4', s: 7 });
    });
    tappeto(k, 8.24, -4.1, 4.8, 3, '#a83a34', '#e0b878');
    for (const s of [-1, 1]) divano(k, 8.24 + s * 1.3, -1.9, Math.PI, 1.25, '#5a7a68', '#e8dcc0', ['#e8c878', '#c8604a']), w.prop(8.24 + s * 1.3, -1.85, 0.68);
    // il divano lungo la parete, di fronte alla televisione nell'angolo accanto al camino
    k.box(1.5, 0.06, 0.8, 8.24, 0.42, -3.7, { c: LEGNO, p: 2 }).box(1.3, 0.42, 0.6, 8.24, 0, -3.7, { c: CHIARO, p: 2 }).box(0.3, 0.05, 0.22, 8, 0.48, -3.7, { c: '#3f6aa8', ry: 0.3 });
    fila(w, 7.9, -3.7, 8.6, -3.7, 0.5);
    divano(k, 3.9, -3.5, 1.5708, 3.4, '#5a7a68', '#e8dcc0', ['#c8604a', '#e8c878']);
    fila(w, 3.95, -4.8, 3.95, -2.2, 0.66);
    k.at(12.3, 0, -6.3, -0.7854, () => k.box(2, 0.55, 0.5, 0, 0, 0, { c: '#7a4e2e', p: 2 }).box(2.1, 0.05, 0.56, 0, 0.55, 0, { c: LEGNO, p: 2 }).box(0.4, 0.06, 0.24, 0, 0.6, 0.02, { c: '#141418' }).box(0.1, 0.12, 0.08, 0, 0.62, 0, { c: '#141418' }).at(0, 0.74, 0, 0, () => tele(k, 1.75)));
    fila(w, 11.9, -6.7, 12.7, -5.9, 0.5);
    finestra(k, 13.2, -1.6, -1.5708, ['#e8d0a8', CREMA], LEGNO);
    pianta(w, k, 12.7, 0.3), pianta(w, k, 4, 3.9);
    k.at(12.85, 0, 2.3, -1.5708, () => {
      k.box(2.2, 0.9, 0.55, 0, 0, 0, { c: '#7a4e2e', p: 2 }).box(2.3, 0.07, 0.62, 0, 0.9, 0, { c: LEGNO, p: 2 }).box(2, 1.4, 0.34, 0, 1, -0.08, { c: '#7a4e2e', p: 2 }).box(1.8, 1.2, 0.05, 0, 1.1, 0.1, { c: '#e8dcc4' });
      for (let j = 0; j < 2; j++) for (let i = 0; i < 5; i++) k.cyl(0.13, 0.13, 0.03, -0.7 + i * 0.35, 1.32 + j * 0.56, 0.15, { c: i % 2 ? '#8fb0d8' : '#fbf7ee', rx: 1.4, mid: 1, s: 14 });
    });
    fila(w, 12.9, 1.4, 12.9, 3.2, 0.4);
    // il tavolo buono, davanti al finestrone
    k.at(8.7, 0, 2, 0, () => {
      k.box(3.3, 0.08, 1.1, 0, 0.75, 0, { c: '#8a5a34', p: 2 }).box(3.1, 0.015, 0.9, 0, 0.83, 0, { c: '#f4ecdc' });
      for (const s of [-1, 1]) for (const q of [-1, 1]) k.box(0.1, 0.75, 0.1, s * 1.5, 0, q * 0.44, { c: LEGNO });
      for (const s of [-1, 1]) for (const x of [-1.15, -0.38, 0.38, 1.15]) sedia(k, x, s * 0.84, s > 0 ? Math.PI : 0), k.cyl(0.15, 0.12, 0.025, x, 0.845, s * 0.26, { c: '#fbf7ee', s: 16 });
      k.cyl(0.08, 0.06, 0.2, 0, 0.845, 0, { c: '#5a8aa0', s: 12 });
      for (let i = 0; i < 7; i++) k.sph(0.05, Math.sin(i * 0.9) * 0.1, 1.14 + (i % 2) * 0.06, Math.cos(i * 0.9) * 0.1, { c: ['#f0a0b8', '#fff2d8', '#e0705a'][i % 3], s: 8 });
    });
    fila(w, 7.5, 2, 9.9, 2, 0.88);
    quadretto(k, 10.7, 2.2, -7.16, 1, 0.8, '#7a9ab8'), quadretto(k, 5.1, 2.2, -7.16, 1.1, 0.85, '#d8a878');
    lampada(w, k, 8.7, 2, H, '#c8503a', '#8a6a42');
  });
};

/* ---------- Di sopra ---------- */
LAND.casa_ste_su = (w, k) => {
  via(w);
  const pav = '#b48a5c',
    fuga = '#8e6640';
  w.stanze = [
    [2.02, 5.32, H, 0, 1, 0.5],
    [4.32, 1.62, H, 6.24, 0.3, 0.5],
    [2.62, 2.32, H, -4.64, 1.9, 0.5],
    [3.72, 2.95, H, -5.74, -3.37, 0.5],
    [3.72, 2.92, H, 2.1, -7.24, 0.5],
    [4.02, 3.92, H, 14.54, 0.3, 0.9],
  ];
  w.stanza = w.stanze[0];
  pezzo(w, [0, 1], k => {
    // l'arrivo della scala: a sinistra le porte del bagno e di una camera, dritto quella dell'altra
    k.box(3.8 + S, 0.1, 7.6, 0, -0.09, -0.4, { c: pav, p: 2, ao: 0 }).box(4.3, 0.3, 10.9, 0, H, 1, { c: '#f2e6cc' });
    for (let i = -2; i <= 2; i++) k.box(0.02, 0.02, 7.6, i * 0.76, 0, -0.4, { c: fuga, ao: 0 });
    scende(k, 0, 3.8, 3.4, 6.2);
    muro(k, 0, -4.2, 6.2, -1.9 - S / 2, MURO, [[-2.4, 1.2], [1.9, 1.2]]);
    muro(k, 0, -4.2, 6.2, 1.9 + S / 2, MURO, [[0.3, 2.6]]);
    muro(k, 1, -1.9 - S, 1.9 + S, 6.2 + S / 2, MURO);
    muro(k, 1, -1.9 - S, 1.9 + S, -4.2 - S / 2, MURO, [[0, 1.2]]);
    for (const x of [-1.84, 1.84]) k.box(0.06, 0.07, 2.8, x, 0.6, 4.8, { c: LEGNO, p: 2, rx: 0 });
    fila(w, -1.6, 4.05, 1.6, 4.05, 0.5);
    k.box(1.4, 0.02, 5.8, 0, 0.014, -0.8, { c: '#7a2a30', ao: 0 }).box(1.16, 0.024, 5.56, 0, 0.015, -0.8, { c: '#e0b878', ao: 0 });
    for (const [z, c] of [[-1.9, '#8ab0d0'], [-3, '#d8a878']]) k.at(1.88, 0, z, -1.5708, () => quadretto(k, 0, 1.9, 0, 0.55, 0.7, c));
    plafone(w, k, 0, -1.6, '#7a6646');
    pianta(w, k, 1.45, -3.7, 0.8);
    // il corridoio verso destra: un armadio per parete e, in fondo, la porta della matrimoniale
    stanza(k, 6.26, 0.3, 4.12, 1.5, pav, fuga);
    for (const s of [-1, 1]) muro(k, 1, 2.14, 10.4, 0.3 + s * (1.5 + S / 2), MURO);
    k.box(7, 0.02, 1.1, 6.4, 0.014, 0.3, { c: '#7a2a30', ao: 0 }).box(6.76, 0.024, 0.86, 6.4, 0.015, 0.3, { c: '#e0b878', ao: 0 });
    armadio(k, 4.9, -0.85, 0, 2.2, '#8a5e3c'), armadio(k, 7.7, 1.45, Math.PI, 2.2, '#8a5e3c');
    fila(w, 4.2, -0.8, 5.6, -0.8, 0.42), fila(w, 7, 1.4, 8.4, 1.4, 0.42);
    k.at(7.9, 0, -1.18, 0, () => quadretto(k, 0, 1.9, 0, 0.8, 0.6, '#c8b0d0'));
    plafone(w, k, 4, 0.3, '#7a6646'), plafone(w, k, 8.4, 0.3, '#7a6646');
  });
  pezzo(w, [0, 2], k => {
    anta(k, -1.9 - S - 0.05, 1.3, -2.9);
    bagno(w, k, -4.64, 1.9, 2.5, 2.2, 'est', '#a8c0c8', '#e4ecec');
    k.box(5, H, 0.04, -4.64, 0, -0.28, { c: '#e4ecec' });
    tappeto(k, -4.6, 1.9, 1.6, 1.1, '#5f8a9c', CREMA);
    lavabo(k, -7.12, 1.8, 1.5708, CHIARO);
    wc(k, -7.12, 0.4, 1.5708);
    k.at(-5.2, 0, 3.6, 0, () => k.box(1.9, 0.6, 0.9, 0, 0, 0, { c: '#fbfbf8' }).box(1.7, 0.02, 0.72, 0, 0.59, 0, { c: '#d4e8ea', e: 0.05 }).cyl(0.02, 0.02, 0.25, -0.86, 0.6, 0, { ...METALLO, s: 8 }).box(0.16, 0.03, 0.03, -0.79, 0.84, 0, METALLO));
    fila(w, -6.9, 0.4, -6.9, 2.3, 0.42), fila(w, -6, 3.65, -4.4, 3.65, 0.5);
  });
  // le due camere
  pezzo(w, [0, 3], k => {
    anta(k, -1.9 - S - 0.05, -3, -2.9);
    muro(k, 0, -6.2 - S, -4.2, -1.9 - S / 2, '#d8dcc0');
    stanza(k, -5.74, -3.37, 3.6, 2.83, pav, fuga);
    muro(k, 0, -6.2 - S, -0.3, -9.34 - S / 2, '#d8dcc0');
    muro(k, 1, -9.34 - S, -1.9, -6.2 - S / 2, '#d8dcc0');
    k.box(7.2, H, 0.2, -5.74, 0, -0.44, { c: '#d8dcc0' });
    tappeto(k, -5.6, -3, 3.6, 2.2, '#5f8a5c', CREMA);
    letto(k, -6.2, -5, 0, '#7f9fb0', CHIARO);
    fila(w, -7.5, -5.8, -4.9, -5.8, 0.42), fila(w, -6.6, -4.8, -5.8, -4.8, 0.72);
    armadio(k, -3.35, -5.85, 0, 2.1, '#a87848');
    fila(w, -4, -5.8, -2.7, -5.8, 0.42);
    como(w, k, -9.05, -4.9, 1.5708);
    k.at(-9.32, 0, -2.8, 1.5708, () => finestra(k, 0, 0, 0, ['#8fae86', CREMA], LEGNO));
    plafone(w, k, -5.6, -3, '#806a48');
  });
  pezzo(w, [0, 4], k => {
    anta(k, 0.6, -4.2 - S - 0.05, 0);
    stanza(k, 2.1, -7.24, 3.6, 2.8, pav, fuga);
    muro(k, 0, -10.04 - S, -4.44, -1.5 - S / 2, '#dcd0dc');
    muro(k, 0, -10.04 - S, -4.44, 5.7 + S / 2, '#dcd0dc');
    muro(k, 1, -1.5 - S, 5.7 + S, -10.04 - S / 2, '#dcd0dc');
    k.box(3.8, H, 0.2, 4.02, 0, -4.34, { c: '#dcd0dc' });
    tappeto(k, 1.8, -7.2, 3, 2.4, '#7a5a8a', CREMA);
    como(w, k, -1.2, -6.6, 1.5708);
    letto(k, 4.5, -7.3, -1.5708, '#c8a050', '#a87848');
    fila(w, 5.3, -8.6, 5.3, -6, 0.42), fila(w, 4.1, -7.3, 4.8, -7.3, 0.8);
    armadio(k, 4.5, -9.7, 0, 2.1, '#a87848');
    fila(w, 3.8, -9.65, 5.2, -9.65, 0.42);
    // un tavolino da stiro col vestito per il matrimonio, gia' pronto
    k.at(-0.8, 0, -9, 1.5708, () => k.cyl(0.02, 0.02, 1.8, 0, 0, 0, { ...METALLO, s: 8 }).box(0.7, 0.03, 0.03, 0, 1.75, 0, METALLO).cyl(0.12, 0.34, 1.15, 0, 0.5, 0.02, { c: '#7a8fc0', s: 14 }).box(0.4, 0.3, 0.16, 0, 1.4, 0.02, { c: '#7a8fc0' }).cyl(0.25, 0.25, 0.03, 0, 0, 0, { c: '#34343c' }));
    w.prop(-0.8, -9, 0.4);
    finestra(k, 1.8, -10, 0, ['#b090c0', CREMA], LEGNO);
    plafone(w, k, 2, -7, '#7c684e');
  });
  /* In fondo a destra la camera di Piera e Sergio, col balcone */
  pezzo(w, [1, 5], k => {
    stanza(k, 14.54, 0.3, 3.9, 3.8, pav, fuga);
    muro(k, 0, -3.5 - S, 4.1 + S, 10.52, '#e8d4b8', [[0.3, 1.2]]);
    muro(k, 0, -3.5 - S, 4.1 + S, 18.44 + S / 2, '#e8d4b8');
    muro(k, 1, 10.48, 18.68, -3.5 - S / 2, '#e8d4b8');
    muro(k, 1, 10.48, 18.68, 4.1 + S / 2, '#e8d4b8');
    anta(k, 10.7, -0.3, 1.3);
    como(w, k, 18.15, -2.2, -1.5708), pianta(w, k, 17.8, 3.4), pianta(w, k, 11.3, -2.9, 0.8);
    tappeto(k, 14.7, 0.4, 4.6, 3, '#8a3a30', CREMA);
    letto(k, 14.7, -2.35, 0, '#a83a4a', '#8a5a34');
    fila(w, 13.4, -3.2, 16.1, -3.2, 0.42), fila(w, 14.3, -2.1, 15.1, -2.1, 0.75);
    armadio(k, 11, 2.55, 1.5708, 2.8, '#8a5e3c');
    fila(w, 11.05, 1.6, 11.05, 3.6, 0.42);
    k.at(14.7, 0, -3.48, 0, () => tela(w, k, 0, 2.3, 0, 1.4, 0.9, PAESE));
    portafinestra(k, 18.4, 0.6, -1.5708);
    lampada(w, k, 14.6, 0.6, H, '#c8604a', '#806848');
  });
};

/* ---------- Giù: la taverna ---------- */
// la laurea appesa: carta avorio, il sigillo, le righe
const LAUREA = (g, r) => {
  g.fillStyle = '#f8f0d8';
  g.fillRect(0, 0, r, 1);
  g.strokeStyle = '#b8863a';
  g.lineWidth = 0.02;
  g.strokeRect(0.05, 0.05, r - 0.1, 0.9);
  g.fillStyle = '#3a2a24';
  g.textAlign = 'center';
  g.font = '700 0.13px Cinzel, Georgia, serif';
  g.fillText('LAUREA', r / 2, 0.27);
  g.font = '700 0.095px Cinzel, Georgia, serif';
  g.fillText('IN INFORMATICA', r / 2, 0.4);
  for (const [y, l] of [[0.54, 0.7], [0.62, 0.55]]) g.fillRect(r / 2 - l / 2, y, l, 0.012);
  g.fillStyle = '#a82a2a';
  g.beginPath();
  g.arc(r / 2, 0.79, 0.07, 0, TAU);
  g.fill();
};
LAND.casa_ste_giu = (w, k) => {
  via(w);
  const pav = '#b8835a',
    perlina = '#c08a54',
    [XA, XB, ZA, ZB] = [-7.4, 5.6, -7, 4.6];
  w.stanze = [
    [6.62, 5.92, H, -0.9, -1.2, 0.6],
    [2.62, 2.02, H, -10.14, 2.7, 0.5],
    [2.82, 3.32, H, -10.34, -3.6, 0.5],
    [3.72, 4.12, H, 9.44, -0.6, 0.5],
  ];
  w.stanza = w.stanze[0];
  pezzo(w, [0, 2], k => {
    stanza(k, -0.9, -1.2, 6.5, 5.8, pav);
    piastrelle(k, -0.9, -1.2, 6.5, 5.8, '#c8966a');
    muro(k, 1, XA - S, XB + S, ZB + S / 2, MURO);
    muro(k, 1, XA - S, XB + S, ZA - S / 2, MURO);
    muro(k, 0, ZA, ZB, XB + S / 2, MURO, [[-1, 1.2]]);
    muro(k, 0, ZA, ZB, XA - S / 2, MURO, [[-3.6, 2.4], [3, 1.2]]);
    for (let i = -2; i <= 2; i++) k.box(0.26, 0.28, 11.6, -0.9 + i * 2.7, H - 0.28, -1.2, { c: LEGNO, p: 2 });
    // la scala da cui si arriva, contro la parete di fondo
    for (let i = 0; i < 7; i++) k.box(2, 0.25 * (i + 1) - 0.06, 0.24, 4.5, 0, 2.95 + i * 0.235, { c: '#e0c49a' }), gradino(k, 4.5, 0.25 * (i + 1), 2.95 + i * 0.235, 2, 0.235);
    k.box(2.1, 1.75, 0.06, 4.5, 1.75, ZB - 0.02, { c: '#2a1c14' }).box(1.9, 1.65, 0.07, 4.5, 1.75, ZB - 0.02, { c: '#ffd8a0', e: 0.3 });
    corrimano(k, 3.45, 0.2, 2.9, 1.7, 4.4, 5);
    fila(w, 3.6, 3.3, 5.3, 3.3, 0.4), fila(w, 3.7, 4.1, 5.3, 4.1, 0.6);

    /* Il muretto di perline, alto un metro e trenta: di qua il corridoio del bagno, di là la taverna */
    k.box(8.8, 1.24, 0.14, -3, 0, 1.9, { c: '#8a5e3a' }).box(8.9, 0.07, 0.26, -3, 1.23, 1.9, { c: LEGNO, p: 2 }).box(0.2, 1.36, 0.24, 1.4, 0, 1.9, { c: LEGNO, p: 2 });
    for (let i = 0; i < 73; i++) for (const s of [-1, 1]) k.box(0.112, 1.18, 0.02, -7.34 + i * 0.12, 0.05, 1.9 + s * 0.075, { c: i % 2 ? perlina : '#b47e4a', p: 2 });
    fila(w, -7.3, 1.9, 1.4, 1.9, 0.22);
    k.box(7.4, 0.02, 1.2, -3.2, 0.016, 3.2, { c: '#4a6a50', ao: 0 }).box(7.2, 0.024, 1, -3.2, 0.017, 3.2, { c: CREMA, ao: 0 });
    for (const [x, c] of [[-6, '#8ab0d0'], [-4, '#d8a878'], [-2, '#c8b0d0'], [0, '#a8c8a0']]) k.at(x, 0, ZB - 0.02, Math.PI, () => quadretto(k, 0, 1.9, 0.02, 0.7, 0.55, c));

    /* La porta sul cortile e, alla sua destra, il camino */
    k.at(-0.6, 0, ZA, 0, () => k.box(1.6, 2.6, 0.08, 0, 0, 0.02, { c: '#fbf4e2' }).box(1.3, 2.4, 0.12, 0, 0, 0.04, { c: '#4a6a50', p: 2 }).box(0.9, 1.1, 0.15, 0, 1.15, 0.04, { c: '#ffb070', e: 0.8 }).sph(0.05, 0.5, 1.05, 0.13, { c: '#e6c15a', s: 8, p: 4 }));
    camino(w, k, 2.9, ZA, MURO);
    k.cyl(0.4, 0.4, 0.04, 2.9, 2.7, ZA + 0.7, { c: '#b87040', rx: 1.57, mid: 1, s: 24, p: 4 });
    // la tavolata delle feste
    k.at(-3.6, 0, -3, 1.5708, () => {
      k.box(3.6, 0.09, 1.1, 0, 0.75, 0, { c: '#9a6a40', p: 2 });
      for (const s of [-1, 1]) k.box(0.12, 0.75, 0.8, s * 1.4, 0, 0, { c: LEGNO, p: 2 }).box(3.4, 0.07, 0.32, 0, 0.44, s * 0.85, { c: '#8a5e3a', p: 2 }).box(0.08, 0.44, 0.28, 1.4, 0, s * 0.85, { c: LEGNO }).box(0.08, 0.44, 0.28, -1.4, 0, s * 0.85, { c: LEGNO });
      k.cyl(0.05, 0.07, 0.3, -0.4, 0.84, 0.05, { c: '#3f6a4a', s: 10 }).cyl(0.17, 0.12, 0.1, 0.4, 0.84, 0, { c: '#c8604a', s: 16 });
      for (const x of [-0.9, -0.65, 0.8]) k.cyl(0.035, 0.03, 0.1, x, 0.84, 0.24, { c: '#d4e4e8', s: 10 });
    });
    fila(w, -3.6, -4.2, -3.6, -1.8, 0.95);
    // il calcio balilla
    k.at(-0.4, 0, 0.2, 0, () => {
      k.box(1.5, 0.34, 0.86, 0, 0.6, 0, { c: '#7a4e2e', p: 2 }).box(1.36, 0.02, 0.72, 0, 0.93, 0, { c: '#3f8a4c' }).box(0.02, 0.024, 0.72, 0, 0.935, 0, { c: '#f4f0e6' });
      for (const s of [-1, 1]) for (const q of [-1, 1]) k.box(0.1, 0.6, 0.1, s * 0.66, 0, q * 0.34, { c: LEGNO });
      for (let i = 0; i < 6; i++) {
        const c = i % 2 ? '#c8342c' : '#2f5fb0';
        k.cyl(0.012, 0.012, 1.3, -0.58 + i * 0.232, 1.05, 0, { c: '#c4ccd0', rx: 1.57, mid: 1, s: 8, p: 4 }).cyl(0.03, 0.03, 0.14, -0.58 + i * 0.232, 1.05, i % 2 ? 0.68 : -0.68, { c: '#1c1c22', rx: 1.57, mid: 1, s: 8 });
        for (const z of [-0.22, 0, 0.22]) k.box(0.04, 0.16, 0.06, -0.58 + i * 0.232, 0.95, z, { c }).sph(0.03, -0.58 + i * 0.232, 1.13, z, { c: '#e8b898', s: 6 });
      }
    });
    fila(w, -0.8, 0.2, 0, 0.2, 0.6);
    pianta(w, k, -6.8, -6.4), pianta(w, k, 5, -6.4);
    divano(k, 2.9, -2.6, Math.PI, 2.9, '#8a5a3c', '#c89468', ['#8fae86', '#c8604a']);
    fila(w, 1.8, -2.55, 4, -2.55, 0.62);
    tappeto(k, 2.9, -4.4, 3.6, 2, '#8a3a30', CREMA);
    lampada(w, k, -3.6, -3, H, '#a84a3a', '#8a6a46');
    lampada(w, k, 2, 0.6, H, '#a84a3a', '#7c5e3c');
  });
  pezzo(w, [0, 1], k => {
    anta(k, XA - S - 0.05, 2.4, -2.9);
    bagno(w, k, -10.14, 2.7, 2.5, 1.9, 'est', '#b4cdb0', '#e4ecd8');
    k.box(5, H, 0.04, -10.14, 0, 0.82, { c: '#e4ecd8' });
    lavabo(k, -12.62, 3, 1.5708, CHIARO);
    wc(k, -12.62, 1.6, 1.5708);
    doccia(k, -9.6, 4.05, Math.PI);
    fila(w, -12.4, 1.6, -12.4, 3.5, 0.42), w.prop(-9.6, 4.1, 0.5);
  });
  /* A sinistra la seconda cucina: una parete, e il passaggio senza porta */
  pezzo(w, [0, 2], k => {
    stanza(k, -10.34, -3.6, 2.7, 3.2, '#d8b890');
    piastrelle(k, -10.34, -3.6, 2.7, 3.2, '#c89a78');
    muro(k, 0, -6.8 - S, -0.4 + S, -13.04 - S / 2, '#f4e8c4');
    muro(k, 1, -13.04 - S, XA - S, -6.8 - S / 2, '#f4e8c4');
    muro(k, 1, -13.04 - S, XA - S, -0.4 + S / 2, '#f4e8c4');
    cucina(k, -13.04, -3.6, 1.5708, 6, '#a87848', '#c49a68');
    fila(w, -12.75, -6.4, -12.75, -0.8, 0.45);
    k.box(1.6, 0.05, 0.3, -9.4, 1.6, -6.62, { c: CHIARO, p: 2 });
    for (let i = 0; i < 7; i++) k.cyl(0.08, 0.08, 0.2, -10 + i * 0.2, 1.65, -6.62, { c: ['#c83a2a', '#e8c040', '#6a8a48'][i % 3], s: 12 }).cyl(0.082, 0.082, 0.03, -10 + i * 0.2, 1.85, -6.62, { c: '#f4f0e6', s: 12 });
    k.at(-9.6, 0, -3.6, 0, () => {
      k.cyl(0.6, 0.6, 0.06, 0, 0.74, 0, { c: '#a8784a', p: 2, s: 24 }).cyl(0.06, 0.2, 0.74, 0, 0, 0, { c: LEGNO, s: 12 }).cyl(0.16, 0.1, 0.08, 0, 0.8, 0, { c: '#c8604a', s: 14 });
      for (const a of [0.5, 2.6, 4.7]) sedia(k, Math.sin(a) * 0.85, Math.cos(a) * 0.85, a + Math.PI, LEGNO, '#d8b078');
    });
    w.prop(-9.6, -3.6, 0.85);
    plafone(w, k, -10, -3.6, '#80704e');
  });

  /* A destra, appena scesi: la camera di Ste */
  pezzo(w, [0, 3], k => {
    const c = '#c8d0dc',
      [x0, x1, z0, z1] = [5.84, 13.04, -4.6, 3.4];
    anta(k, 5.9, -1.6, 1.2);
    stanza(k, 9.44, -0.6, 3.6, 4, '#a87c50', '#80583a');
    muro(k, 1, x0 - S, x1 + S, z0 - S / 2, c);
    muro(k, 1, x0 - S, x1 + S, z1 + S / 2, c);
    muro(k, 0, z0, z1, x1 + S / 2, c);
    k.box(0.03, H, 2.9, x0 + 0.02, 0, -3.13, { c }).box(0.03, H, 3.7, x0 + 0.02, 0, 1.53, { c });
    pianta(w, k, 12.4, 2.9), pianta(w, k, 6.4, -4, 0.8);
    tappeto(k, 9.9, -1.2, 4, 2.6, '#3a4a7a', CREMA);
    // il letto, con la testata sulla parete di destra
    letto(k, 10, 2.25, Math.PI, '#33508a', '#8a5a34');
    fila(w, 8.7, 3.05, 11.3, 3.05, 0.4), fila(w, 9.6, 2, 10.4, 2, 0.75);
    // sopra la testata: la laurea con la corona d'alloro e la katana di Riki
    k.at(10, 0, z1 - 0.02, Math.PI, () => {
      tela(w, k, 0.72, 2.45, 0, 0.95, 0.7, LAUREA, '#6a4228');
      k.at(-0.6, 2.42, 0.06, 0, () => {
        for (let i = 0; i < 26; i++) {
          const a = 0.35 + (i / 25) * (TAU - 0.7);
          for (const q of [-1, 1]) k.sph(0.06, Math.sin(a) * (0.27 + q * 0.035), -Math.cos(a) * (0.27 + q * 0.035), 0.01 * (i % 3), { c: i % 2 ? '#3f7a3a' : '#5a9448', kx: 0.5, ky: 1.35, kz: 0.35, rz: a + 1.57 + q * 0.5, s: 8 });
        }
        for (const s of [-1, 1]) k.box(0.05, 0.3, 0.015, s * 0.05, -0.55, 0.02, { c: '#c0242c', rz: s * 0.25 });
      });
      // la katana, nel fodero, sui suoi due sostegni
      k.at(0, 1.72, 0.1, 0, () => {
        for (const s of [-1, 1]) k.box(0.05, 0.2, 0.14, s * 0.42, -0.08, -0.03, { c: LEGNO, p: 2 });
        k.cyl(0.026, 0.03, 1.1, 0.22, 0.03, 0.03, { c: '#1a1a22', rz: 1.5, mid: 1, s: 12, p: 4 }).cyl(0.055, 0.055, 0.02, -0.34, 0.07, 0.03, { c: '#c9a050', rz: 1.5, mid: 1, s: 16, p: 4 }).cyl(0.027, 0.027, 0.34, -0.52, 0.083, 0.03, { c: '#a82028', rz: 1.5, mid: 1, s: 10 });
        for (let i = 0; i < 5; i++) k.box(0.02, 0.05, 0.06, -0.4 - i * 0.06, 0.08, 0.03, { c: '#f4ecd8', rz: 0.6, mid: 1 });
        k.box(0.03, 0.18, 0.02, -0.1, -0.12, 0.05, { c: '#a82028' });
      });
    });
    // di fronte al letto, la televisione
    k.at(10, 0, z0 + 0.3, 0, () => {
      k.box(2.1, 0.42, 0.44, 0, 0.1, 0, { c: '#4a4f5c', p: 2 }).box(2.2, 0.05, 0.5, 0, 0.52, 0, { c: CHIARO, p: 2 }).at(0, 0.66, -0.04, 0, () => tele(k, 1.7));
      k.box(0.32, 0.07, 0.24, -0.85, 0.57, 0.02, { c: '#1c1c22' }).box(0.14, 0.03, 0.08, 0.86, 0.57, 0.1, { c: '#e8e8ec', ry: 0.4 });
    });
    fila(w, 9.1, z0 + 0.3, 10.9, z0 + 0.3, 0.42);
    // sulla parete della porta, a destra di chi entra: la scrivania, col computer appeso al muro
    k.at(x0 + 0.42, 0, 1.7, 1.5708, () => {
      k.box(1.9, 0.06, 0.72, 0, 0.74, 0, { c: '#d8c8a8', p: 2 });
      for (const s of [-1, 1]) k.box(0.06, 0.74, 0.6, s * 0.88, 0, 0, { c: '#3a3f4a' });
      // schermo e computer a vista, sul muro, con le ventole accese
      k.box(1, 0.58, 0.04, 0.1, 1.12, -0.33, { c: '#141418' }).box(0.94, 0.52, 0.02, 0.1, 1.15, -0.305, { c: '#16202c', e: 0.3 });
      for (let i = 0; i < 9; i++) k.box(0.16 + ((i * 7) % 5) * 0.09, 0.02, 0.01, -0.28 + ((i * 3) % 4) * 0.05 + 0.1, 1.6 - i * 0.048, -0.292, { c: ['#7ae0a0', '#8ac8ff', '#ffd070', '#f08ab0'][i % 4], e: 1.2 });
      k.box(0.5, 0.62, 0.14, -0.72, 1.12, -0.32, { c: '#1c1e26' }).box(0.44, 0.56, 0.02, -0.72, 1.15, -0.24, { c: '#2a3040', e: 0.1 });
      for (const [y, c] of [[1.3, '#5ac8ff'], [1.56, '#b07aff']]) k.tor(0.09, 0.014, -0.8, y, -0.22, { c, e: 2, s: 20 }).box(0.16, 0.02, 0.01, -0.8, y, -0.22, { c: '#6a7080', mid: 1 }).box(0.02, 0.16, 0.01, -0.8, y, -0.22, { c: '#6a7080', mid: 1 });
      k.box(0.2, 0.05, 0.02, -0.62, 1.42, -0.225, { c: '#4a9a6a' }).box(0.5, 0.025, 0.17, 0.1, 0.8, 0.12, { c: '#22242c' }).box(0.46, 0.008, 0.13, 0.1, 0.825, 0.12, { c: '#8ab0ff', e: 0.5 }).sph(0.04, 0.5, 0.815, 0.14, { c: '#22242c', ky: 0.6, kz: 1.4, s: 10 });
      tazza(k, 0.75, 0.8, 0);
    });
    k.at(7.15, 0, 1.6, -1.5708, () => k.cyl(0.26, 0.3, 0.05, 0, 0.02, 0, { c: '#22242c', s: 5 }).cyl(0.03, 0.03, 0.4, 0, 0.06, 0, { ...METALLO, s: 8 }).box(0.5, 0.09, 0.48, 0, 0.46, 0, { c: '#2c3e6a' }).box(0.46, 0.66, 0.08, 0, 0.6, -0.22, { c: '#2c3e6a', rx: -0.1 }));
    fila(w, 6.2, 0.95, 6.2, 2.5, 0.4), w.prop(7.1, 1.6, 0.24);
    // sull'altra parete lo scaffale coi giochi e i manga (uno è il volume sette)
    k.at(x1 - 0.2, 0, -1.2, -1.5708, () => {
      for (const y of [1.25, 1.75, 2.25]) {
        k.box(2, 0.05, 0.28, 0, y, 0, { c: CHIARO, p: 2 });
        for (let b = 0; b < 15; b++) if ((b * 5 + y * 4) % 7 > 1) k.box(0.07 + (b % 3) * 0.012, 0.24 + (b % 4) * 0.03, 0.2, -0.88 + b * 0.125, y + 0.05, 0, { c: ['#f2c230', '#2f6fc0', '#a82a2a', '#f4efe4', '#3a7a5a'][(b * 3 + Math.round(y * 4)) % 5] });
      }
    });
    plafone(w, k, 9.6, -0.6, '#6c6a72');
  });
};

/* ---------- Che cosa si può fare ---------- */
const libero = f => () => (G.fight > 0 ? UI.toast('Non mentre combattete') : f());
export function alPianoTerra(ST) {
  T(-1.5, -4.2, { r: 1, label: 'Sali di sopra', gs: 0.8, fn: () => G.enter('casa_ste_su', { at: [0, 1.4, Math.PI] }) });
  T(1.5, -4.2, { r: 1, label: 'Scendi in taverna', gs: 0.8, fn: () => G.enter('casa_ste_giu', { at: [4.4, 2, Math.PI] }) });
  T(8.24, -5.6, { r: 1.5, label: 'Scaldatevi al camino', glow: '#ffb060', fn: () => riposo(ST) });
  T(11.2, -5, {
    r: 1.3, label: 'Guarda la TV', fn: dì(async d => {
      await d.say('', 'Il telegiornale regionale. Il meteo dà sole per venerdì, da tre giorni.');
      if (con('ste')) await d.say('Ste', 'Papà la tiene accesa anche quando esce. Dice che fa compagnia alla casa.');
    }),
  });
  acqua(-6, -4.3, 'Sciacquatevi la faccia');
  T(-10.3, 2.1, { r: 1.2, label: 'Guarda i fornelli', fn: dì(async d => {
    await d.say('', 'Una pentola, una moka e una teglia già pronta sul tavolo. Il profumo arriva fino alla porta.');
    if (con('ste')) await d.say('Ste', 'Sono lasagne. Sono sempre lasagne.');
  }) });
}
export function diSopra(ST) {
  acqua(-6.1, 1.8, 'Sciacquatevi la faccia');
  T(-5.6, -3.2, { r: 1.4, label: 'Riposatevi un momento', fn: () => riposo(ST) });
  T(17.6, 0.6, { r: 1.2, label: 'Esci sul balcone', gs: 0.6, gy: 1.5, fn: () => G.enter('vedano', { at: [...da(7.25, -11.5), CASA.p[2] + 1.2], piano: CASA.balcone }) });
}
export function inTaverna(ST) {
  T(-0.6, -6.4, { r: 1.2, label: 'Esci in cortile', gs: 0.8, gy: 1.6, fn: () => G.enter('vedano', { at: [...da(-0.4, -18.6), CASA.p[2] + Math.PI] }) });
  T(2.9, -5.4, { r: 1.4, label: 'Scaldatevi al camino', glow: '#ffb060', fn: () => riposo(ST) });
  acqua(-11.6, 3, 'Sciacquatevi la faccia');
  T(10, 0.6, { r: 1.4, label: 'Guarda sopra il letto', fn: dì(async d => {
    // intanto l'inquadratura sale sulla parete; in verticale serve piu' distanza
    G.wide = { x: 10.02, z: 3.3, a: Math.PI, r: innerWidth < innerHeight ? 3.5 : 2.6, h: 2.35, y: 2.12 };
    await d.say('', 'La laurea in informatica, la corona d’alloro e, sotto, una katana nel suo fodero.');
    if (con('ste')) await d.say('Ste', 'La katana me l’ha regalata Riki. L’alloro ha smesso di profumare, ma lo tengo lo stesso.');
    if (con('riki')) await d.say('Riki', 'È appesa dritta. Bravo.');
  }) });
  T(7.5, 0.7, { r: 0.9, label: 'Guarda il computer', fn: dì(async d => {
    await d.say('', 'È appeso al muro, coi pezzi in vista e le ventole accese. Sullo schermo c’è del codice, fermo a venerdì.');
    if (con('ste')) await d.say('Ste', G.S.flags.eterna_vinta ? 'Ha ricominciato a girare da solo.' : 'Compila da tre giorni.');
    if (con('mirko')) await d.say('Mirk', 'Quel cavo lo avrei passato dietro.');
  }) });
}
// fuori: la porta sul portico, quella della taverna, il balcone, le due auto
export function attornoACasa() {
  const R_ = (x, z, o) => T(...da(x, z), { gs: 0.9, gy: 1.6, ...o });
  R_(0, F + 0.7, { r: 1.5, label: 'Entra da Piera e Sergio', gs: 1.6, fn: libero(() => G.enter('casa_ste')) });
  R_(-0.4, R - 0.9, { r: 1.4, label: 'Entra in taverna', fn: libero(() => G.enter('casa_ste_giu', { at: [-0.6, -5.6, 0] })) });
  R_(6.9, -11.5, { r: 1.2, label: 'Rientra', gs: 0.6, gy: 1.4 + CASA.balcone.alto, show: () => !!G.world.piano, fn: () => G.enter('casa_ste_su', { at: [16.9, 0.6, -Math.PI / 2] }) });
  R_(4.4, -23.8, { r: 1.6, label: 'Guarda la Ibiza', gs: 0.2, fn: dì(async d => {
    await d.say('', 'Una Ibiza grigia, nel box, parcheggiata al centimetro.');
    if (con('ste')) await d.say('Ste', 'Ci ho imparato a guidare. Il segno sul muro non è mio.');
  }) });
  R_(5, -19.4, { r: 1.5, label: 'Guarda la C-HR', gs: 0.2, fn: dì(async d => {
    await d.say('', 'Una C-HR blu, col tetto e i cerchi neri, lucida come il giorno che è arrivata.');
    if (con('vero')) await d.say('Vero', 'Ibrida. Silenziosa. Non mi dà niente da fare, ma è bella.');
  }) });
}
