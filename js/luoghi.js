// I luoghi della provincia: atmosfera, piante, architetture.
import { THREE, TAU, clamp, fbm, lerp, smooth } from './core.js';
import { U, crinali, glow, makeLiquid, vasca } from './gfx.js';
import { Kit } from './models.js';
import { mazzo, parco } from './villa.js';

/* ---------- Atmosfera: sempre venerdì alle sei, finché il tempo non riparte ---------- */
const sera = (top, hor, low, sunC, cl, cloud, sun = [-0.7, 0.16, -0.7], star = 0.25) => ({ top, hor, low, sunC, cl, cloud, sun, star });
const Z = (name, sub, o) => ({
  name,
  sub,
  sun: ['#ffc896', 2.7],
  hemi: ['#9a94d8', '#6a4a48', 1.55],
  amb: 'motes',
  win: '#ffc060',
  sh: '#d2ccf4',
  hi: '#fff2e0',
  rock: '#7d7468',
  road: '#a8977f',
  ground: '#6f7d42',
  ground2: '#8b9350',
  fog: ['#a77a80', 0.0058],
  ...o,
});
export const ZONES = {
  varese: Z('Varese', 'La città giardino', {
    sky: sera('#2c2560', '#f09a5e', '#6a4a5a', '#ffb870', '#9a6a88', 0.54),
    fog: ['#b98074', 0.005],
    road: '#b0a290',
  }),
  accademia: Z('Accademia del Sacro Monte', 'Aula magna. Venerdì, ore 18:00. Di nuovo', {
    sky: sera('#2c2560', '#f09a5e', '#6a4a5a', '#ffb870', '#9a6a88', 0.5),
    fog: ['#4a3448', 0.008],
    sun: ['#ffc48a', 2.3],
    hemi: ['#a89ae0', '#7a5444', 1.7],
    ground: '#8a6a4c',
    ground2: '#8a6a4c',
    road: '#a88762',
    inner: 1,
  }),
  vedano: Z('Vedano Olona', 'Il paese sul fiume', {
    sky: sera('#1f2a58', '#c98a78', '#4a5060', '#ffbe88', '#6f7098', 0.6),
    fog: ['#7f8296', 0.0082],
    sun: ['#ffd0a4', 2.6],
    hemi: ['#94a4dc', '#56584a', 1.6],
    ground: '#5a7444',
    ground2: '#7a8a4a',
  }),
  castiglione: Z('Castiglione Olona', 'Il borgo del Cardinale Branda', {
    sky: sera('#3a2350', '#f0a050', '#7a5038', '#ffc45a', '#a8687a', 0.56),
    fog: ['#b88a62', 0.0064],
    sun: ['#ffd08a', 2.9],
    hemi: ['#a090c8', '#7a5238', 1.45],
    ground: '#7f8040',
    ground2: '#a08c46',
    road: '#b89a76',
    climb: 9,
  }),
  jerago: Z('Jerago con Orago', 'Il castello sulla collina', {
    sky: sera('#301a4a', '#e8704a', '#5a3448', '#ff8a58', '#7a4a70', 0.6),
    fog: ['#8f5c66', 0.0066],
    sun: ['#ffae84', 2.8],
    hemi: ['#9a88d0', '#6a4640', 1.5],
    ground: '#6a743c',
    ground2: '#94803e',
    climb: 11,
  }),
  gallarate: Z('Gallarate', 'La città delle tessiture', {
    sky: sera('#2a1f50', '#ec8058', '#5e4048', '#ffa468', '#86587a', 0.52),
    fog: ['#a06a6a', 0.0056],
    sun: ['#ffba8c', 2.7],
    hemi: ['#a090d4', '#6a4a46', 1.6],
    ground: '#6f7440',
    ground2: '#86605e',
    road: '#a59a8e',
  }),
  officina: Z('Officine Scavello', 'Gallarate. Qui lavora Vero, soprattutto di venerdì', {
    sky: sera('#2a1f50', '#ec8058', '#5e4048', '#ffa468', '#86587a', 0.5),
    fog: ['#3c3440', 0.006],
    sun: ['#ffd8a8', 1.9],
    hemi: ['#b0a8e0', '#6a5048', 1.75],
    ground: '#77736e',
    ground2: '#6d6964',
    road: '#7a7671',
    inner: 1,
  }),
  casa_ste: Z('Casa di Piera e Sergio', 'Vedano Olona, il piano terra', {
    sky: sera('#1f2a58', '#c98a78', '#4a5060', '#ffbe88', '#6f7098', 0.5),
    fog: ['#4a3630', 0.006],
    sun: ['#ffcf98', 2],
    hemi: ['#b8a4c8', '#8a5a3c', 1.7],
    ground: '#9a6a42',
    ground2: '#8f623c',
    road: '#9a6a42',
    inner: 1,
    amb: 'ember',
  }),
  casa_ste_su: Z('Casa di Piera e Sergio', 'Vedano Olona, il piano di sopra', {
    sky: sera('#1f2a58', '#c98a78', '#4a5060', '#ffbe88', '#6f7098', 0.5),
    fog: ['#4a3630', 0.006],
    sun: ['#ffcf98', 2],
    hemi: ['#b8a4c8', '#8a5a3c', 1.7],
    ground: '#9a6a42',
    ground2: '#8f623c',
    road: '#9a6a42',
    inner: 1,
    amb: 'ember',
  }),
  casa_ste_giu: Z('Casa di Piera e Sergio', 'Vedano Olona, la taverna', {
    sky: sera('#1f2a58', '#c98a78', '#4a5060', '#ffbe88', '#6f7098', 0.5),
    fog: ['#4a3630', 0.006],
    sun: ['#ffcf98', 2],
    hemi: ['#b8a4c8', '#8a5a3c', 1.7],
    ground: '#9a6a42',
    ground2: '#8f623c',
    road: '#9a6a42',
    inner: 1,
    amb: 'ember',
  }),
  caffe: Z('Caffè Lucioni', 'Castiglione Olona, il bar in piazza', {
    sky: sera('#1f2a58', '#c98a78', '#4a5060', '#ffbe88', '#6f7098', 0.5),
    fog: ['#4a3228', 0.006],
    sun: ['#ffcf98', 1.35],
    hemi: ['#c0a8b8', '#8a5a3c', 1.35],
    ground: '#c8a888',
    ground2: '#c8a888',
    road: '#c8a888',
    inner: 1,
    amb: 'ember',
  }),
  borgo: Z('Il borgo antico', 'Castiglione Olona, Arte e degustazione', {
    sky: sera('#2a1c4c', '#e88a58', '#6a4048', '#ffb45a', '#9a5a7a', 0.5, [-0.7, 0.16, -0.7], 0.5),
    fog: ['#a0705c', 0.0062],
    sun: ['#ffc088', 2.5],
    hemi: ['#9a8ad0', '#7a5238', 1.5],
    ground: '#7f8040',
    ground2: '#a08c46',
    road: '#b89a76',
    amb: 'ember',
  }),
  ateneo: Z('Università dell’Insubria', 'Varese, l’atrio', {
    sky: sera('#2c2560', '#f09a5e', '#6a4a5a', '#ffb870', '#9a6a88', 0.5),
    fog: ['#4a4a48', 0.005],
    sun: ['#ffd8a8', 1.8],
    hemi: ['#b8c0d0', '#7a7060', 1.7],
    ground: '#cfc6b6',
    ground2: '#cfc6b6',
    road: '#cfc6b6',
    inner: 1,
  }),
  lab_rosso: Z('Laboratorio Rosso', 'Università dell’Insubria, secondo piano', {
    sky: sera('#2c2560', '#f09a5e', '#6a4a5a', '#ffb870', '#9a6a88', 0.5),
    fog: ['#4a2c30', 0.006],
    sun: ['#ffd0b0', 1.7],
    hemi: ['#c8b8c4', '#8a4a44', 1.6],
    ground: '#b8aca4',
    ground2: '#b8aca4',
    road: '#b8aca4',
    inner: 1,
  }),
  casa_riki: Z('Casa di Riki', 'Vedano Olona, l’ultimo piano', {
    sky: sera('#1f2a58', '#c98a78', '#4a5060', '#ffbe88', '#6f7098', 0.5),
    fog: ['#30303c', 0.006],
    sun: ['#ffd8b0', 1.35],
    hemi: ['#b8bcd8', '#7a5a48', 1.4],
    ground: '#8a6a4c',
    ground2: '#8a6a4c',
    road: '#8a6a4c',
    inner: 1,
    amb: 'ember',
  }),
  lab_pasq: Z('Laboratorio di Pasq', 'Castiglione Olona, in fondo al cortile', {
    sky: sera('#1f2a58', '#c98a78', '#4a5060', '#ffbe88', '#6f7098', 0.5),
    fog: ['#3a3230', 0.006],
    sun: ['#ffe0b8', 1.9],
    hemi: ['#ccc4bc', '#8a6a4c', 1.7],
    ground: '#a88a68',
    ground2: '#a88a68',
    road: '#a88a68',
    inner: 1,
    amb: 'ember',
  }),
  calzolaio: Z('Il calzolaio', 'Castiglione Olona, accanto alla farmacia', {
    sky: sera('#1f2a58', '#c98a78', '#4a5060', '#ffbe88', '#6f7098', 0.5),
    fog: ['#3a3230', 0.006],
    sun: ['#ffe0b8', 1.9],
    hemi: ['#ccc4bc', '#8a6a4c', 1.7],
    ground: '#a88a68',
    ground2: '#a88a68',
    road: '#a88a68',
    inner: 1,
    amb: 'ember',
  }),
  casa_pasq: Z('Casa di Pasq e Laura', 'Castiglione Olona, a due passi dal caffè', {
    sky: sera('#1f2a58', '#c98a78', '#4a5060', '#ffbe88', '#6f7098', 0.5),
    fog: ['#40322a', 0.006],
    sun: ['#ffd0a0', 1.9],
    hemi: ['#c4b4a8', '#8a5a3c', 1.65],
    ground: '#b08a60',
    ground2: '#b08a60',
    road: '#b08a60',
    inner: 1,
    amb: 'ember',
  }),
  casa_pasq_su: Z('Casa di Pasq e Laura', 'Al piano di sopra', {
    sky: sera('#1f2a58', '#c98a78', '#4a5060', '#ffbe88', '#6f7098', 0.5),
    fog: ['#40322a', 0.006],
    sun: ['#ffd0a0', 1.9],
    hemi: ['#c4b4a8', '#8a5a3c', 1.65],
    ground: '#b08a60',
    ground2: '#b08a60',
    road: '#b08a60',
    inner: 1,
    amb: 'ember',
  }),
  casa_sofy: Z('Casa dei genitori di Sofia', 'Samarate, via Ferrini', {
    sky: sera('#1f2a58', '#c98a78', '#4a5060', '#ffbe88', '#6f7098', 0.5),
    fog: ['#3f3a34', 0.006],
    sun: ['#ffd4a4', 2],
    hemi: ['#a8c0bc', '#8a5a3c', 1.7],
    ground: '#b08058',
    ground2: '#a87850',
    road: '#b08058',
    inner: 1,
    amb: 'ember',
  }),
  samarate: Z('Samarate', 'Le officine e la brughiera', {
    sky: sera('#241c44', '#d8584a', '#5a3040', '#ff7a4a', '#6a4058', 0.5),
    fog: ['#8a5658', 0.006],
    sun: ['#ffa880', 2.7],
    hemi: ['#a090d0', '#6a4a44', 1.65],
    ground: '#7a6c42',
    ground2: '#8a5f6a',
    road: '#8f8a88',
  }),
  provincia: Z('La provincia', 'Strade, campi e un fiume che va piano', {
    sky: sera('#29245a', '#f0985e', '#6a4a5a', '#ffb870', '#96688a', 0.52),
    fog: ['#a87678', 0.0034],
    road: '#b8a482',
    ground: '#6c7f42',
    ground2: '#8b9350',
  }),
  ambra: Z('Il lago d’ambra', 'Tutti i minuti che non sono mai passati', {
    sky: sera('#120b30', '#d8742c', '#3a2030', '#ffc04a', '#5a3458', 0.6, [-0.3, 0.07, -1], 0.85),
    fog: ['#5a3640', 0.0062],
    sun: ['#ffd0a0', 2.4],
    hemi: ['#9088e0', '#a8602a', 1.6],
    ground: '#4a3020',
    ground2: '#6a4424',
    rock: '#5a3c28',
    road: '#c88a3a',
    sh: '#d8c4e8',
    hi: '#fff0d0',
    amb: 'ember',
  }),
  falo: Z('I prati di Samarate', 'Quella sera, la stessa sera, per la quarta volta', {
    sky: sera('#0c0c2c', '#5a3a68', '#2a2038', '#c08ab0', '#2f2850', 0.44, [-0.7, 0.05, -0.7], 0.95),
    fog: ['#2c2444', 0.0088],
    sun: ['#9aa4e8', 1.5],
    hemi: ['#7078c0', '#5a3c34', 1.15],
    ground: '#4a5636',
    ground2: '#5a5a3a',
    amb: 'ember',
  }),
  sacromonte: Z('Sacro Monte', 'Il viale delle quattordici cappelle', {
    sky: sera('#1c0f3c', '#a04a98', '#3a2450', '#e08ad0', '#583a80', 0.64, [-0.5, 0.2, -0.8], 0.7),
    fog: ['#5e4078', 0.0068],
    sun: ['#ecc4f0', 2.7],
    hemi: ['#9484dc', '#5e4456', 1.75],
    ground: '#4e6040',
    ground2: '#66704a',
    rock: '#6d6474',
    road: '#a89a98',
    climb: 34,
    amb: 'star',
    win: '#ffce7a',
  }),
  daverio: Z('Daverio', 'Il paese delle nozze', {
    sky: sera('#2a2c64', '#f0a878', '#6a5a60', '#ffcf90', '#a87a90', 0.5),
    fog: ['#b08a88', 0.0054],
    ground: '#6f8644',
    ground2: '#93a054',
    road: '#bba98c',
  }),
  chiesa: Z('La chiesa di Daverio', 'Sabato, mezzogiorno', {
    sky: { top: '#5a9ade', hor: '#ffeecb', low: '#c8d0b0', sunC: '#fff0c0', cl: '#ffffff', cloud: 0.45, sun: [0.5, 0.8, -0.3], star: 0 },
    fog: ['#e8d8b8', 0.0035],
    sun: ['#fff0cc', 2.4],
    hemi: ['#b8c4ea', '#a88a6c', 1.35],
    ground: '#c9b8a0',
    ground2: '#c9b8a0',
    road: '#d8c8b0',
    sh: '#e4e2f8',
    hi: '#fffaec',
    inner: 1,
  }),
  lago: Z('Lago di Varese', '', {
    sky: sera('#1c1a4e', '#e8855c', '#5a4060', '#ffb070', '#7a5688', 0.55, [-0.35, 0.1, -1], 0.55),
    fog: ['#8c6480', 0.0034],
    ground: '#5a6a3a',
    ground2: '#7a7a42',
  }),
};
const DAY = {
  sky: { top: '#2f74c8', hor: '#a8d4ee', low: '#9ab884', sunC: '#ffe9b0', cl: '#eef4fb', cloud: 0.42, sun: [0.45, 0.7, -0.55], star: 0 },
  fog: ['#a4cbe2', 0.0028],
  sun: ['#fff0d0', 2.7],
  hemi: ['#a4c4f0', '#6f7a4c', 1.15],
  sh: '#d4ddf8',
  hi: '#fffaf0',
  amb: 'motes',
  win: '#9fc4dc',
};
// la festa di nozze: sabato, le sei di sera, e il sole che finalmente può tramontare
const FESTA = {
  sky: { top: '#3f62b0', hor: '#ffc890', low: '#8a8a78', sunC: '#ffcf8a', cl: '#f4c8b8', cloud: 0.44, sun: [-0.75, 0.2, 0.35], star: 0.12 },
  fog: ['#c8a49a', 0.0036],
  sun: ['#ffcf98', 2.2],
  hemi: ['#a8b0ea', '#7a6a50', 1.25],
  sh: '#d2ccf0',
  hi: '#fff2de',
  win: '#ffc860',
  festa: 1,
};
export const zoneLook = (id, day, cielo) => (cielo === 'festa' ? { ...ZONES[id], ...DAY, ...FESTA, day: 1 } : day && !['falo', 'ambra', 'chiesa', 'lago', 'accademia', 'officina', 'casa_ste', 'casa_ste_su', 'casa_ste_giu', 'casa_sofy', 'casa_pasq', 'casa_pasq_su', 'lab_pasq', 'calzolaio', 'casa_riki', 'caffe', 'ateneo', 'lab_rosso'].includes(id) ? { ...ZONES[id], ...DAY, day: 1 } : { ...ZONES[id], day: id === 'chiesa' ? 1 : 0 });

/* ---------- Piante: cerchi [x,z,raggio,margine] e strade [ax,az,bx,bz,larghezza] ---------- */
const link = (a, b, w) => [a[0], a[1], b[0], b[1], w];
function chain({ r = 29, m = 6, A, B, arena, n1, n2, w = 4.5, oltre = [], posti = {}, ...o }) {
  const u = Math.hypot(B[0] - arena[0], B[1] - arena[1]),
    k = (arena[2] + 1) / u,
    h = [0, 0, r, m];
  return {
    shapes: [h, [...A, 2], [...B, 2], [...arena, 3.5], [...n1, 1], [...n2, 1], link(h, A, w), link(A, B, w), link(B, arena, w), link(A, n1, 3), link(B, n2, 3), ...oltre, [0, r, 0, r + 15, 3.6]],
    arena,
    paved: [0, 3],
    dirt: [3],
    S: { spawn: [0, r - 5], hub: [0, 0], A, B, arena, n1, n2, gate: [lerp(arena[0], B[0], k), lerp(arena[1], B[1], k)], gateA: Math.atan2(B[0] - arena[0], B[1] - arena[1]), uscita: [0, r + 13], ...posti },
    city: [[0, 0, r, 2, 8.4]],
    ...o,
  };
}
// la casa di Riki, a Vedano: il cancello sulla piazza e, da li', un sistema suo (x a destra, z verso la piazza)
const [RX, RZ, RY] = [-19.1, 24.4, 2.478],
  RS = Math.sin(RY),
  RC = Math.cos(RY);
export const RIKI = {
  p: [RX, RZ, RY],
  da: (x, z) => [RX + x * RC + z * RS, RZ - x * RS + z * RC],
  a: (x, z) => [(x - RX) * RC - (z - RZ) * RS, (x - RX) * RS + (z - RZ) * RC],
  // la scala lungo la facciata: due rampe, il pianerottolo del primo piano, il balcone del secondo
  scala: x => (x > 8.2 ? 0 : x > 3.6 ? (3.2 * (8.2 - x)) / 4.6 : x > 1.4 ? 3.2 : x > -3.2 ? 3.2 + (3.2 * (1.4 - x)) / 4.6 : 6.4),
  su: (x, z) => z < -12.05 && z > -14.4 && x > -7.6 && x < 10.8,
};
// dalla porta di casa si esce sul balcone
RIKI.fuori = [...RIKI.da(-5.2, -13.1), RY];
// il Parco Fara Forni, a Vedano: x a destra di chi entra, z negativa verso il fondo
const [FX, FZ] = [51, 18];
export const PARCO = {
  p: [FX, FZ, -Math.PI / 2],
  da: (x, z) => [FX - z, FZ + x],
  a: (x, z) => [z - FZ, FX - x],
  X0: -60.6,
  X1: 54.6,
  FONDO: -42,
  // quanto si e' fuori dalla cancellata
  fuori(x, z) {
    const [a, b] = this.a(x, z);
    return Math.hypot(Math.max(this.X0 - a, a - this.X1, 0), Math.max(this.FONDO - b, b, 0));
  },
};
// dove si cammina nel parco: strisce larghe accostate, piu' una per lato; 'prato' le lascia senza selciato
const PRATO = (() => {
  const { X0, X1, FONDO, da } = PARCO,
    r = 3.5,
    m = r + 0.5,
    s = (x0, z0, x1, z1) => [...da(x0, z0), ...da(x1, z1), r, 'prato'];
  return [
    ...Array.from({ length: 8 }, (_, i) => -m + (i * (FONDO + 2 * m)) / 7).map(z => s(X0 + m, z, X1 - m, z)),
    ...[X0 + m, X1 - m].map(x => s(x, -m, x, FONDO + m)),
    // un cerchio, perche' gli alberi arrivino anche dietro al parco
    [...da(44, -21), 3.5, 0],
    [25, 6, 43, FZ, 3.4], [43, FZ, FX + 4, FZ, 2.9],
  ];
})();
// la casa di Piera e Sergio, a Vedano: x a destra di chi guarda dalla strada, z verso la piazza, col cancelletto nell'origine
const [CX, CZ, CY] = [18.65, 22.2, -2.443],
  CS = Math.sin(CY),
  CC = Math.cos(CY);
export const CASA = {
  p: [CX, CZ, CY],
  da: (x, z) => [CX + x * CC + z * CS, CZ - x * CS + z * CC],
  a: (x, z) => [(x - CX) * CC - (z - CZ) * CS, (x - CX) * CS + (z - CZ) * CC],
  X0: -11.5,
  X1: 13.5,
  FONDO: -26.6,
  // il cortile sta piu' in basso della strada: ci si esce dalla taverna
  GIU: -0.95,
  // il pavimento del portico, in cima ai tre gradoni
  SU: 0.54,
  fuori(x, z) {
    const [a, b] = this.a(x, z);
    return Math.hypot(Math.max(this.X0 - a, a - this.X1, 0), Math.max(this.FONDO - b, b, 0));
  },
  quota: b => CASA.GIU * smooth(-7, -15.5, b),
  portico(x, z) {
    const [a, b] = CASA.a(x, z);
    return a > -2.5 && a < 6.6 && b < -3 && b > -7 ? CASA.SU * clamp((-3.05 - b) / 1.1) : null;
  },
  // il balcone della camera grande, sul fianco del giardino
  balcone: {
    r: [6.5, 8, -13.6, -9.4],
    alto: 3.55,
    sdf(x, z) {
      const [a, b] = CASA.a(x, z),
        [x0, x1, z0, z1] = this.r,
        u = Math.abs(a - (x0 + x1) / 2) - (x1 - x0) / 2,
        v = Math.abs(b - (z0 + z1) / 2) - (z1 - z0) / 2;
      return Math.hypot(Math.max(u, 0), Math.max(v, 0)) + Math.min(Math.max(u, v), 0);
    },
  },
};
// dove si cammina attorno alla casa: davanti, i due fianchi, il cortile, dietro le auto, e la rampa del cancellone
const GIARDINO = (() => {
  const s = (x0, z0, x1, z1, r) => [...CASA.da(x0, z0), ...CASA.da(x1, z1), r, 'prato'];
  return [
    s(-8.3, -3.3, 10.3, -3.3, 2.6), s(-1.6, -5.3, 5.8, -5.3, 0.9), s(-9, -3, -9, -20, 2), s(9.9, -3, 9.9, -14.6, 2.9), s(11.9, -14, 11.9, -25, 1),
    s(-8.7, -19.5, 2.6, -19.5, 2.3), s(-8.7, -21.4, 2.6, -21.4, 2.3), s(-8.7, -23.7, 2.2, -23.7, 2.3), s(0, -17.95, 12, -17.95, 0.8),
    s(0, 2, 0, -3, 1.05), s(-9, -21.2, -15.5, -21.2, 2.1),
    [...CASA.da(-15.5, -21.2), 45, FZ, 2.4],
  ];
})();
// la casa di Pasq, a Castiglione: x a destra, z verso il cancello
const [QX, QZ, QY] = [12.3, -36.1, -1.37],
  QS = Math.sin(QY),
  QC = Math.cos(QY);
export const PASQ = {
  p: [QX, QZ, QY],
  da: (x, z) => [QX + x * QC + z * QS, QZ - x * QS + z * QC],
  a: (x, z) => [(x - QX) * QC - (z - QZ) * QS, (x - QX) * QS + (z - QZ) * QC],
  // i due balconi del primo piano, nelle misure della casa: x0, x1, z0, z1
  balconi: Object.assign([[-7.2, 4.2, 3.9, 5.4], [5.1, 6.45, -2.4, 0.4]], {
    alto: 3.12,
    sdf(x, z) {
      const [a, b] = PASQ.a(x, z);
      return Math.min(...this.map(([x0, x1, z0, z1]) => {
        const u = Math.abs(a - (x0 + x1) / 2) - (x1 - x0) / 2,
          v = Math.abs(b - (z0 + z1) / 2) - (z1 - z0) / 2;
        return Math.hypot(Math.max(u, 0), Math.max(v, 0)) + Math.min(Math.max(u, v), 0);
      }));
    },
  }),
};
// una stanza rettangolare in cui si cammina: strisce accostate, coi bordi a filo del muro
const rett = (cx, cz, X, Z, r = 0.8) => {
  const a = Math.max(X - r, 0.01),
    b = Math.max(Z - r, 0),
    n = Math.max(1, Math.ceil(b / 0.25));
  return Array.from({ length: n + 1 }, (_, i) => [cx - a, cz - b + (2 * b * i) / n, cx + a, cz - b + (2 * b * i) / n, r, 0]);
};
const colline = (a, b) => (w, x, z, d) => a + fbm(x * 0.035 + 40, z * 0.035, 4) * b + d * 0.05;
export const LAY = {
  varese: {
    shapes: [
      [0, 0, 30, 6],
      [0, -28, 0, -54, 6],
      [0, 28, 0, 52, 5],
      [0, 60, 12, 5],
      [-28, 4, -54, 8, 4.6],
      [-76, 12, 25, 5],
      [28, 6, 60, 0, 4.6],
      [82, -6, 22, 2],
      [96, -20, 116, -52, 4.4],
      [124, -68, 20, 2],
      [82, 12, 84, 38, 3],
      [84, 42, 8, 1],
      [138, -78, 156, -90, 3],
      [160, -93, 8, 1],
      [0, 70, 0, 83, 3.6],
    ],
    paved: [0, 3],
    dirt: [5],
    S: { spawn: [0, 58], hub: [0, 0], A: [82, -6, 22], B: [124, -68, 20], n1: [84, 42, 8], n2: [160, -93, 8], acc: [0, -57], gia: [-76, 12], uscita: [0, 80] },
    city: [
      [0, 0, 30, 3, 9],
      [0, 60, 12, 2, 8],
    ],
    block: (x, z) => (Math.abs(x) < 22 && z < -30) || (x < -46 && z > -30 && z < 44) || x > 56,
    rise: (w, x, z, d) => (x > 132 ? -7 : 0.5 + fbm(x * 0.035 + 40, z * 0.035, 4) * (x > 60 ? 6 : 3)),
    water: [250, -40, 240, 300, -1.6],
  },
  accademia: { shapes: [[0, 12, 0, -24, 9, 0]], paved: [], S: { spawn: [0, 14], hub: [0, 0], cid: [0, -25] }, passo: (x, z) => (Math.hypot(x, z + 27.6) < 5.7 ? 0.7 : Math.hypot(x, z + 27) < 6.6 ? 0.36 : 0), inner: 1.2, rise: () => 0 },
  vedano: chain({
    A: [20, -80, 20],
    B: [-26, -122, 21],
    arena: [6, -184, 23],
    n1: [60, -90, 9],
    n2: [-68, -134, 9],
    rise: colline(0.6, 9),
    river: { w: 6.5, p: [[-150, -10], [-90, -30], [-40, -50], [10, -46], [62, -61], [112, -54], [190, -64]] },
    walls: 'cappella',
    oltre: [
      ...GIARDINO,
      // il cortile di Riki, il cancello, la scala e il suo primo gradino
      [...RIKI.da(-7.5, -6.3), ...RIKI.da(4.5, -6.3), 5.3], [...RIKI.da(0, 4), ...RIKI.da(0, -4), 2.2], [...RIKI.da(9.8, -13.2), ...RIKI.da(-6.2, -13.2), 0.95], [...RIKI.da(7.5, -8), ...RIKI.da(9.8, -13.2), 1.1],
      ...PRATO,
    ],
    posti: { casa: CASA.da(0, -6.2) },
    // il terreno resta piano sotto la casa e nel parco
    scava(x, z, h) {
      const [a, b] = RIKI.a(x, z);
      const f = CASA.fuori(x, z);
      return CASA.quota(CASA.a(x, z)[1]) * smooth(8, 0, f) + h * smooth(0, 5, f) * smooth(0, 6, PARCO.fuori(x, z)) * (1 - smooth(19, 14.5, Math.abs(a + 1.5)) * smooth(-29, -24, b) * smooth(4, 1, b));
    },
    sali(x, z) {
      const [a, b] = RIKI.a(x, z);
      return RIKI.su(a, b) ? RIKI.scala(a) : CASA.portico(x, z);
    },
    // da terra alla scala e ritorno: prima il piede della scala
    tappa(da, a) {
      const p = RIKI.a(da.x, da.z),
        q = RIKI.a(a.x, a.z),
        su = RIKI.su(...p),
        giu = RIKI.su(...q);
      if (su === giu) return null;
      const [x, z] = RIKI.da(...(su ? (p[0] < 8.3 ? [9.4, -13.2] : [8.6, -10.4]) : p[1] < -11.1 && p[0] > 7.4 ? [9.7, -13.3] : [8.9, -11.6]));
      return { x, z };
    },
  }),
  castiglione: chain({
    A: [-16, -78, 20],
    B: [36, -118, 20],
    arena: [8, -180, 23],
    n1: [-58, -92, 9],
    n2: [78, -128, 9],
    rise: colline(0.8, 12),
    river: { w: 6, p: [[190, -20], [120, -44], [60, -58], [22, -58], [-8, -47.5], [-40, -52], [-90, -36], [-170, -50]] },
    walls: 'gotico',
    // fra i tavolini del Caffè Lucioni si arriva fino alla porta
    oltre: [
      [-20.3, -21.1, -16.5, -17.2, 1.5],
      // il cortile di Pasq, fino alla porta del laboratorio
      [...PASQ.da(-4.6, 8.4), ...PASQ.da(6.6, 8.4), 4.2], [...PASQ.da(6.6, 8.4), ...PASQ.da(10.7, 7.4), 2.2], [...PASQ.da(0, 9), ...PASQ.da(0, 16), 1.9],
      // fino al doccino, sul fianco del laboratorio; e in piazza le porte del calzolaio e della farmacia
      [...PASQ.da(6.4, 7.4), ...PASQ.da(6.6, 4.4), 1.1],
      [12.6, 23.8, 14.5, 27.4, 1.7], [8.6, 24, 9.1, 28.2, 2.2],
    ],
    posti: { caffe: [-20.4, -21.2], casa_pasq: PASQ.da(-0.2, 5.4), lab_pasq: PASQ.da(10.7, 7), farmacia: [8.6, 26.4], borgo: [28.6, -2.2] },
    // a est la piazza finisce: la gradinata scende nella conca del borgo antico
    scava(x, z, h) {
      if (x < 31) {
        // il terreno resta piano sotto la casa di Pasq
        const [a, b] = PASQ.a(x, z);
        return h * (1 - smooth(16.5, 12.5, Math.abs(a - 2.6)) * smooth(-8.5, -5, b) * smooth(19, 15, b));
      }
      const q = Math.abs(z + 2.2);
      h = lerp(h, -6 + fbm(x * 0.05, z * 0.05, 3) * 0.8, smooth(33, 44, x) * smooth(34, 18, q) * smooth(104, 84, x));
      return lerp(h, Math.min(h, -0.5 - 5.8 * clamp((x - 32) / 11)), smooth(4.9, 3.3, q) * smooth(31, 32.2, x));
    },
  }),
  // il borgo della festa: la piazza, la corte dei quadri, quella del gusto e la cantina in fondo
  borgo: {
    shapes: [
      [0, 0, 17.6, 5],
      [0, 14, 0, 38, 4.4],
      [-34, -6, 10.6, 4],
      [0, 0, -34, -6, 3.4],
      [33, -9, 10, 4],
      [0, 0, 33, -9, 3.4],
      [0, -10, 0, -36, 4.4],
      [0, -41, 11.2, 4],
    ],
    paved: [0, 2, 4, 7],
    S: {
      spawn: [0, 32, Math.PI], hub: [0, 0], corteArte: [-34, -6], corteGusto: [33, -9], arena: [0, -41], gate: [0, -29.4], gateA: 0,
      quadro: [-43.2, -5.8], quadroA: 1.59, goccia: [8.8, 9.2], tappi: [29.4, -13.6], maestro: [-3.4, -17.4, 0.35],
    },
    city: [
      [0, 0, 17.6, 3, 7.6],
      [-34, -6, 10.6, 1, 7],
      [33, -9, 10, 1, 7],
    ],
    rise: colline(0.5, 5),
    // si arriva dall'alto: alle spalle la gradinata risale alla piazza
    scava(x, z, h) {
      if (z < 34) return h;
      const q = Math.abs(x);
      h = Math.max(h, lerp(h, 6.4, smooth(36, 49, z) * smooth(46, 26, q)));
      return lerp(h, 5.9 * clamp((z - 39.4) / 11) - 0.4 * smooth(39, 40, z), smooth(5.6, 4.4, q));
    },
  },
  ateneo: { shapes: [[-4, 0, 4, 0, 6.4, 0]], paved: [], S: { spawn: [0, 4], hub: [0, 0], scale: [-3.2, -4.8] }, inner: 0.6, alto: 4.9, pietra: 1, rise: () => 0 },
  lab_rosso: { shapes: [[-4.4, 0, 4.4, 0, 6.2, 0]], paved: [], S: { spawn: [0, 3.8], hub: [0, 0], pc: [8.4, -4.2] }, inner: 0.6, alto: 4.2, pietra: 1, rise: () => 0 },
  jerago: chain({ A: [16, -78, 21], B: [-30, -120, 20], arena: [4, -180, 24], n1: [56, -92, 9], n2: [-72, -130, 9], rise: colline(0.8, 10), walls: 'castello' }),
  gallarate: chain({ A: [18, -80, 22], B: [-28, -122, 21], arena: [2, -186, 25], n1: [62, -94, 9], n2: [-72, -132, 9], rise: colline(0.3, 4), walls: 'cotonificio', posti: { piazza: [-21.5, -5], brughiera: [27, -89], officina: [27.4, -6] } }),
  officina: { shapes: [[-6, 0, 6, 0, 6.6, 0]], paved: [], S: { spawn: [0, 2.6], hub: [0, 0], pc: [7, -4] }, inner: 0.7, alto: 6, rise: () => 0 },
  // l'anticamera con le due scale, la cucina e il bagno a sinistra, la sala a destra
  casa_ste: {
    shapes: [...rett(0, -0.3, 2.9, 4.6), ...rett(-7.44, 1.4, 4.1, 2.9), ...rett(-5.74, -3.64, 2.4, 1.7), ...rett(8.24, -1.4, 4.9, 5.7), [-1, 2, -6, 2, 0.75, 0], [-1, -3.4, -5, -3.4, 0.75, 0], [1, 2, 6, 2, 1.2, 0]],
    paved: [], S: { spawn: [0, 3, Math.PI], hub: [0, 1.2], camino: [8.24, -6] }, inner: 0.6, alto: 3.2, rise: () => 0,
  },
  // a sinistra il bagno e una camera, dritto un'altra; a destra il corridoio, con la matrimoniale in fondo
  casa_ste_su: {
    shapes: [...rett(0, -0.4, 1.8, 3.7), ...rett(-4.64, 1.9, 2.4, 2.1), ...rett(-5.74, -3.37, 3.5, 2.73), ...rett(2.1, -7.24, 3.5, 2.7), ...rett(6.2, 0.3, 4.1, 1.4), [0, 0.3, 3, 0.3, 1.25, 0], [9, 0.3, 12, 0.3, 0.75, 0], ...rett(14.54, 0.3, 3.8, 3.7), [0, 1.9, -4, 1.9, 0.75, 0], [0, -2.4, -4, -2.4, 0.75, 0], [0, -3, 0, -6, 0.75, 0]],
    paved: [], S: { spawn: [0, 1.4, Math.PI], hub: [0, 0] }, inner: 0.6, alto: 3.2, rise: () => 0,
  },
  // la taverna col corridoio dietro il muretto, il bagno, la cucina, la camera di Ste
  casa_ste_giu: {
    shapes: [...rett(-0.9, -1.2, 6.4, 5.7), ...rett(-10.14, 2.7, 2.4, 1.8), ...rett(-10.34, -3.6, 2.6, 3.1), ...rett(9.44, -0.6, 3.5, 3.9), [-6, 3, -9.5, 3, 0.75, 0], [-6, -3.6, -9.5, -3.6, 1.2, 0], [4.5, -1, 8, -1, 0.75, 0]],
    paved: [], S: { spawn: [4.4, 2, Math.PI], hub: [0, 0], camino: [2.9, -6] }, inner: 0.6, alto: 3.2, rise: () => 0,
  },
  casa_sofy: { shapes: [[-3.6, 0, 3.6, 0, 5.3, 0]], paved: [], S: { spawn: [0, 2.85], hub: [0, 0], camino: [0, -4.4] }, inner: 0.6, alto: 4.1, rise: () => 0 },
  calzolaio: { shapes: [[-1.6, 0.2, 1.6, 0.2, 3.7, 0]], paved: [], S: { spawn: [0, 2.6], hub: [0, 0] }, inner: 0.6, alto: 3.4, rise: () => 0 },
  lab_pasq: { shapes: [[-3, 0, 3, 0, 4.6, 0]], paved: [], S: { spawn: [0, 2.2], hub: [0, 0] }, inner: 0.6, alto: 3.9, rise: () => 0 },
  // la taverna, il bagno in fondo, la camera a destra
  casa_pasq: { shapes: [...rett(0, 0, 5.3, 4.3), ...rett(3.2, -6.4, 1.8, 1.65), ...rett(8.1, -0.4, 2.35, 2.9), [3.2, -3, 3.2, -6, 0.85, 0], [4, -1, 7, -1, 0.85, 0]], paved: [], S: { spawn: [3.2, 3.2, Math.PI], hub: [0, 0], camino: [-4.4, 0.1] }, inner: 0.6, alto: 3.2, rise: () => 0 },
  // l'open space, il corridoio, il bagno e la camera
  casa_pasq_su: { shapes: [...rett(0, 0, 5.5, 4.1), [4.1, 3, 4.1, 9.6, 0.85, 0], ...rett(4.1, 10.2, 1.8, 1.65), ...rett(0.55, 6.4, 2.35, 1.9), [4.1, 7, 1.6, 7, 0.85, 0]], paved: [], S: { spawn: [-1.3, 1, Math.PI], hub: [0, 0] }, inner: 0.6, alto: 3.2, rise: () => 0 },
  // l'openspace, l'anticamera e la porta tra le due
  casa_riki: {
    shapes: [[-3.4, -0.6, 3.4, -0.6, 4.35, 0], [-7.1, -3.9, 7.1, -3.9, 1.2], [-7.1, 2.65, 7.1, 2.65, 1.2], [-7.1, -3.9, -7.1, 2.65, 1.2], [7.1, -3.9, 7.1, 2.65, 1.2], [-6.9, 5.7, -6.9, 3, 0.75], [-8, 5.7, -4.6, 5.7, 1.2]],
    paved: [], S: { spawn: [-8.1, 5.7, Math.PI / 2], hub: [0, 0] }, inner: 0.6, alto: 4, rise: () => 0,
  },
  caffe: { shapes: [[-3.8, 0, 3.8, 0, 5.4, 0]], paved: [], S: { spawn: [0, 3.4], hub: [0, 0] }, inner: 0.6, alto: 4, rise: () => 0 },
  samarate: chain({
    A: [-14, -80, 22],
    B: [30, -122, 22],
    arena: [0, -186, 26],
    n1: [-56, -94, 9],
    n2: [74, -130, 9],
    rise: colline(0.2, 3),
    walls: 'pista',
    // il giardino di via Ferrini
    oltre: [[21.5, 25, 7.6, 8], [15, 17.4, 21.5, 25, 2.4]],
    posti: { casa: [21.5, 25] },
  }),
  sacromonte: chain({
    r: 17,
    A: [14, -60, 17],
    B: [-18, -116, 18],
    arena: [0, -184, 25],
    n1: [46, -68, 7],
    n2: [-54, -122, 7],
    w: 5,
    rise: (w, x, z, d) => (x > (z < -90 ? 8 : 0) ? 2 + fbm(x * 0.04, z * 0.04, 4) * 12 + d * 0.45 : -1 - d * 0.75 + fbm(x * 0.05, z * 0.05, 3) * 4),
    city: [[0, 0, 17, 1, 7]],
    walls: 'santuario',
  }),
  daverio: {
    shapes: [
      [0, 0, 24, 6],
      [0, 22, 0, 42, 5],
      [0, 48, 10, 5],
      [-22, 2, -46, 6, 4.6],
      [-74, 8, 29, 5],
      [0, 57, 0, 68, 3.6],
    ],
    paved: [0, 2],
    dirt: [4],
    S: { spawn: [0, 46], hub: [0, 0], chiesa: [0, -19], villa: [-74, -14], parco: [-74, 8], uscita: [0, 65] },
    city: [
      [0, 0, 24, 2, 8],
      [0, 48, 10, 1, 7.5],
    ],
    block: (x, z) => (Math.abs(x) < 15 && z < -20) || (x < -36 && z > -40 && z < 50),
    rise: colline(0.4, 4),
  },
  ambra: { shapes: [[0, 0, 17.5, 2]], paved: [], S: { spawn: [0, 10], hub: [0, 0], arena: [0, 0, 17], gateA: 0 }, rise: () => -7, water: [0, 0, 900, 900, -0.55], mare: ['#4a1f10', '#ff9a34'] },
  falo: { shapes: [[0, 0, 17, 4]], paved: [], S: { spawn: [0, 8], hub: [0, 0] }, rise: colline(0, 3.4) },
  chiesa: { shapes: [[0, 13, 0, -17, 7.6]], paved: [], S: { spawn: [0, 16], hub: [0, 0], altare: [0, -17] }, passo: (x, z) => (z < -17.2 ? 0.52 : z < -16.2 ? 0.35 : z < -15.2 ? 0.18 : 0), inner: 1, rise: () => 0 },
  lago: { shapes: [[0, 0, 12, 2]], paved: [], S: { spawn: [0, 0], hub: [0, 0] }, rise: (w, x, z, d) => (z < -4 ? -7 : 0.5 + fbm(x * 0.05, z * 0.05, 3) * 5), water: [0, -300, 900, 588, -0.9] },
};
const HO = (wall, o) => ({ wall, roof: ['#b5573a', '#a84c34', '#c0653f', '#9c4a36'], shut: ['#3f6b45', '#4a5f3a', '#5a3f2e', '#38586a'], tall: 1, ...o });
export const HOUSES = {
  varese: HO(['#e8c98a', '#d9a86a', '#efe0c0', '#d98f6a', '#e6d3a8', '#c9b89a'], { port: 0.55, tall: 1.35 }),
  vedano: HO(['#e6d3a8', '#d9b88a', '#efe4cc', '#cfa07a'], { tall: 0.95, legno: 0.4 }),
  castiglione: HO(['#d8b078', '#c98a5a', '#e0c498', '#b87850'], { cotto: 0.45, tall: 1.05 }),
  jerago: HO(['#d0b88a', '#b89a74', '#e0ccA0', '#c08a64'], { legno: 0.6, sasso: 0.4 }),
  gallarate: HO(['#e6cfa0', '#d9a88a', '#efe2c6', '#c98a72', '#d8c8b0'], { cotto: 0.25, port: 0.4, tall: 1.2 }),
  samarate: HO(['#c8785a', '#b86a50', '#e0cca8', '#d8b890'], { cotto: 0.4, tall: 0.95 }),
  sacromonte: HO(['#efe2c8', '#e6d0a4', '#d8c0a0'], { sasso: 0.5, tall: 0.9 }),
  daverio: HO(['#f0dcae', '#f4e8d0', '#e8bc90', '#e0a888', '#dcd8b0'], { legno: 0.3, fiori: 1 }),
};

/* ---------- Case lombarde: intonaco, coppi, persiane ---------- */
export function casa(w, k, W, D, h, H, dietro = 0) {
  const r = w.r,
    day = w.Z.day,
    wall = r.pick(H.wall),
    roof = r.pick(H.roof),
    sh = r.pick(H.shut),
    cotto = r() < (H.cotto || 0),
    sasso = !cotto && r() < (H.sasso || 0),
    port = !dietro && r() < (H.port || 0) && W > 5.5,
    F = Math.max(2, Math.round(h / 2.9)),
    fh = h / F,
    n = Math.max(2, Math.round(W / 2.5)),
    lit = () => (day ? { c: '#5f7f98', e: 0.05 } : r() < 0.62 ? { c: r() > 0.3 ? '#ffc060' : '#ff9a4a', e: 1.35 } : { c: '#2c2838', e: 0 });
  const m = k.m.elements;
  w.muri?.push({ x: m[12], z: m[14], s: m[8], c: m[0], w: W / 2 + 0.7, d: D / 2 + 0.7, h: m[13] + h + 1.8 });
  k.box(W + 0.24, 0.7, D + 0.24, 0, -0.3, 0, { c: '#8a8078', p: 1 });
  k.box(W, h, D, 0, 0, 0, { c: cotto ? '#b06a4a' : wall, p: cotto ? 1 : 0, ao: 0.22 });
  if (sasso) k.box(W + 0.1, fh, D + 0.1, 0, 0, 0, { c: '#9a9084', p: 1 });
  k.box(W + 0.16, 0.14, D + 0.16, 0, fh, 0, { c: '#efe6d2' });
  if (!dietro) {
    // cantonali di pietra, cornicione su mensole
    if (!sasso && r() < 0.55) for (const s of [-1, 1]) for (let i = 0; i * 0.62 < h - 0.5; i++) k.box(i % 2 ? 0.62 : 0.42, 0.54, i % 2 ? 0.42 : 0.62, s * (W / 2 - (i % 2 ? 0.27 : 0.17)), i * 0.62, D / 2 - (i % 2 ? 0.17 : 0.27), { c: '#d6c8ac', p: 7 });
    k.box(W + 0.3, 0.16, D + 0.3, 0, h - 0.34, 0, { c: '#efe6d2' }).box(W + 0.62, 0.12, D + 0.62, 0, h - 0.13, 0, { c: '#e2d6bc' });
    for (let i = 0, q = Math.round(W / 0.8); i <= q; i++) k.box(0.13, 0.17, 0.3, (i / q - 0.5) * (W - 0.1), h - 0.3, D / 2 + 0.2, { c: '#8a6a4c', p: 2 });
  }
  const win = (x, y, z, ry, big) =>
    k.at(x, y, z, ry, () => {
      const g = lit(),
        a = 0.86,
        b = big ? 1.75 : 1.4;
      if (dietro) return k.box(a, b, 0.12, 0, 0, 0.01, g).box(a + 1, b, 0.06, 0, 0, 0.01, { c: sh });
      k.box(a + 0.22, b + 0.22, 0.08, 0, -0.11, 0, { c: '#efe6d2' }).box(a, b, 0.12, 0, 0, 0.01, g).box(a + 0.4, 0.1, 0.24, 0, -0.16, 0.06, { c: '#e2d6bc' }).box(a + 0.36, 0.12, 0.2, 0, b + 0.08, 0.05, { c: '#e2d6bc' });
      k.box(0.05, b, 0.15, 0, 0, 0.01, { c: '#efe6d2' });
      for (const s of [-1, 1]) k.box(0.44, b + 0.06, 0.07, s * (a / 2 + 0.3), -0.03, 0.07, { c: sh, ry: s * -0.16 });
      if (H.fiori || r() < 0.3) {
        k.box(a + 0.3, 0.2, 0.26, 0, -0.26, 0.2, { c: '#7a4a30' });
        for (let i = 0; i < 4; i++) k.sph(0.13, -0.38 + i * 0.25, 0, 0.24, { c: r.pick(['#e0463a', '#f0a0b8', '#f4f0e0', '#d83a6a']), s: 6, e: 0.08 });
      }
    });
  for (let f = dietro ? 1 : 0; f < F; f++)
    for (let i = 0; i < n; i++) {
      const x = (i - (n - 1) / 2) * (W / n);
      if (f === 0) {
        if (port || i === (n >> 1)) continue;
        win(x, 0.95, D / 2 + 0.03, 0);
      } else win(x, f * fh + 0.75, D / 2 + 0.03, 0, f === 1 && port);
    }
  for (const s of [-1, 1]) for (let f = 1; f < F; f++) win((s * W) / 2 + s * 0.03, f * fh + 0.75, 0, (s * Math.PI) / 2);
  if (port) {
    k.box(W - 0.5, fh - 0.4, 0.1, 0, 0, D / 2 + 0.02, { c: '#3a2c2c' });
    for (let i = 0; i <= n; i++) k.box(0.5, fh, 0.55, (i / n - 0.5) * (W - 0.4), 0, D / 2 + 0.16, { c: '#d8ccb4', p: 1 });
    for (let i = 0; i < n; i++) {
      const x = ((i + 0.5) / n - 0.5) * (W - 0.4);
      k.tor(W / n / 2 - 0.16, 0.13, x, fh - 0.85, D / 2 + 0.3, { c: '#d8ccb4', arc: Math.PI, s: 12 }).box(W / n - 0.6, fh * 0.55, 0.06, x, 0, D / 2 + 0.09, lit());
    }
    if (r() > 0.4) for (let i = 0; i < 6; i++) k.box(W / 6 - 0.02, 0.07, 1.4, (i - 2.5) * (W / 6), fh - 0.15, D / 2 + 0.95, { c: i % 2 ? '#f0e8d4' : r.pick(['#a83a30', '#3f6b45', '#c08a30']), rx: 0.3 });
  } else {
    k.box(1.5, 2.45, 0.16, W / n / 2 - (n % 2 ? W / n / 2 : 0), 0, D / 2 + 0.05, { c: '#d8ccb4' }).box(1.1, 2.15, 0.2, W / n / 2 - (n % 2 ? W / n / 2 : 0), 0, D / 2 + 0.07, { c: '#5a3826', p: 2 });
    if (r() < (H.legno || 0)) {
      const y = fh * (F - 1) - 0.05;
      k.box(W * 0.94, 0.14, 1.15, 0, y, D / 2 + 0.6, { c: '#6a4630', p: 2 }).box(W * 0.94, 0.1, 0.1, 0, y + 0.95, D / 2 + 1.12, { c: '#6a4630' });
      for (let i = 0; i <= 8; i++) k.box(0.07, 0.95, 0.07, (i / 8 - 0.5) * W * 0.92, y, D / 2 + 1.12, { c: '#6a4630' });
      for (const s of [-1, 1]) k.box(0.16, h - y + 0.3, 0.16, s * W * 0.45, y, D / 2 + 1.1, { c: '#5a3a28' });
    } else if (r() > 0.55) {
      k.box(2, 0.14, 0.9, 0, fh + 0.55, D / 2 + 0.45, { c: '#c8bca4' });
      for (let i = 0; i < 9; i++) k.box(0.035, 0.85, 0.035, -0.95 + i * 0.237, fh + 0.65, D / 2 + 0.86, { c: '#26242a' });
      k.box(2, 0.05, 0.06, 0, fh + 1.48, D / 2 + 0.86, { c: '#26242a' });
    }
  }
  k.box(W + 0.7, 0.2, D + 0.9, 0, h - 0.05, 0, { c: '#7a5a40' });
  k.at(0, h + 0.13, 0, Math.PI / 2, () => k.roof(D + 1.3, (D + 1.3) * 0.27, W + 0.9, 0, 0, 0, { c: roof }));
  if (r() > 0.35) k.box(0.62, 1.5, 0.62, (r() - 0.5) * W * 0.6, h + D * 0.12, -D * 0.12, { c: '#b08a70', p: 1 });
}

/* ---------- Pezzi ricorrenti ---------- */
export const monti = (w, R0, R1, h, c, neve, cz, seme) => {
  const m = crinali(R0, R1, h, c, seme, neve);
  m.position.set(0, 0, cz);
  w.g.add(m);
};
export const alpi = (w, k, cz = -70) => {
  const g = w.Z.day,
    s = (w.id?.length || 3) * 1.7;
  monti(w, 185, 310, 46, g ? ['#5f8a4a', '#8a8a78', '#8a8a78'] : ['#4c4a5e', '#6a5f78', '#6a5f78'], 900, cz, s);
  monti(w, 300, 560, 165, g ? ['#7d9a92', '#8fa0b4', '#ffffff'] : ['#5c5078', '#75648e', '#f2bdae'], 74, cz, s + 4);
};
const bandiera = (k, x, y, z, c, h = 5, c2 = '#e6c15a') =>
  k
    .cyl(0.05, 0.07, h, x, y, z, { c: '#3a2f2a', s: 5 })
    .box(1.7, 1.1, 0.05, x + 0.9, y + h - 1.3, z, { c })
    .box(0.42, 0.42, 0.08, x + 0.9, y + h - 1.0, z, { c: c2, rz: 0.78 });
// campanile lombardo: canna, cella campanaria con bifore, orologio fermo alle sei
export function campanile(w, k, x, z, h, s, c, c2, o = {}) {
  k.at(x, w.height(x, z) - 1, z, o.ry || 0, () => {
    const a = 4.4 * s;
    k.box(a + 0.8, 2, a + 0.8, 0, 0, 0, { c: '#8f8578', p: 1 }).box(a, h, a, 0, 0, 0, { c, p: o.p ?? 1 });
    for (let i = 1; i < 4; i++) k.box(a + 0.3, 0.3, a + 0.3, 0, (h * i) / 4, 0, { c: c2 });
    for (const q of [0, 1, 2, 3])
      k.at(0, 0, 0, (q * Math.PI) / 2, () => {
        for (const e of [-1, 1]) k.box(a * 0.13, 4.6 * s, 0.4, e * a * 0.44, h, a / 2 - 0.2, { c });
        k.box(a * 0.1, 3.6 * s, 0.3, 0, h, a / 2 - 0.15, { c: c2 });
        for (const e of [-1, 1]) k.tor(a * 0.2, 0.1, e * a * 0.22, h + 3.1 * s, a / 2 - 0.1, { c: c2, arc: Math.PI, s: 10 });
        if (o.clock !== 0) w.clock(k, 0, h - 2.1 * s, a / 2 + 0.06, 1.35 * s);
      });
    k.box(a * 0.86, 0.3, a * 0.86, 0, h, 0, { c: '#4a3a30' }).cyl(0.45 * s, 0.85 * s, 1.3 * s, 0, h + 1.5 * s, 0, { c: '#c9973a', s: 12 }).box(a * 0.9, 0.15, 0.15, 0, h + 2.9 * s, 0, { c: '#4a3222' });
    k.box(a + 0.5, 0.5, a + 0.5, 0, h + 4.5 * s, 0, { c: c2 });
    if (o.cupola) k.cyl(a * 0.42, a * 0.45, 2 * s, 0, h + 5 * s, 0, { c, s: 8 }).dome(a * 0.46, 0, h + 7 * s, 0, { c: '#6f9a8a', ky: 1.2 });
    else k.cyl(0, a * 0.76, 4.4 * s, 0, h + 5 * s, 0, { c: '#a84c34', p: 3, s: 4, ry: Math.PI / 4 });
    k.box(0.12, 1.6, 0.12, 0, h + 9.2 * s, 0, { c: '#e6c15a' }).box(0.8, 0.12, 0.12, 0, h + 10 * s, 0, { c: '#e6c15a' });
  });
}
// facciata di chiesa: portale, rosone, lesene, timpano
export function facciata(w, k, W, H, o = {}) {
  const c = o.c || '#e8d8b8',
    c2 = o.c2 || '#c8a880',
    p = o.p ?? 0,
    lum = w.Z.day ? 0.5 : 1.7;
  const g = o.pg || 2.4,
    gh = o.ph || 4.4;
  if (o.open === 'varco') {
    // portale vero: ci si passa attraverso
    const sw = W / 2 - g;
    for (const s of [-1, 1]) {
      k.box(sw, H, 1.4, s * (g + sw / 2), 0, 0, { c, p });
      for (let i = 0; i < 6; i++) {
        const x = g * (1 - (i + 0.5) / 6),
          y = gh + Math.sqrt(g * g - x * x);
        k.box(g / 6 + 0.01, gh + g + 0.2 - y, 1.4, s * x, y, 0, { c, p });
      }
    }
    k.box(g * 2, H - gh - g - 0.1, 1.4, 0, gh + g + 0.1, 0, { c, p });
  } else k.box(W, H, 1.4, 0, 0, 0, { c, p });
  k.roof(W + 1.2, W * 0.3, 1.9, 0, H, 0, { c, p }).roof(W + 1.6, W * 0.3 + 0.35, 0.5, 0, H + 0.3, -0.6, { c: '#a84c34' });
  for (const s of o.open === 'varco' ? [-1, -0.62, 0.62, 1] : [-1, -0.34, 0.34, 1]) k.box(0.7, H, 0.5, s * (W / 2 - 0.4), 0, 0.75, { c: c2, p }).box(0.95, 0.4, 0.7, s * (W / 2 - 0.4), H - 0.4, 0.8, { c: c2 });
  k.box(W + 0.8, 0.5, 1.9, 0, H, 0.1, { c: c2 });
  if (o.open === 'varco') for (const s of [-1, 1]) k.box(0.6, gh, 0.6, s * (g + 0.3), 0, 0.72, { c: c2 });
  else k.box(g * 2 + 1.2, gh + 0.7, 0.4, 0, 0, 0.72, { c: c2 });
  k.tor(g, 0.35, 0, gh, 0.9, { c: c2, arc: Math.PI, s: 16 }).tor(g + 0.55, 0.22, 0, gh, 0.86, { c, arc: Math.PI, s: 16 });
  if (o.open === 'varco');
  else if (o.open) k.box(g * 2, gh, 0.5, 0, 0, 0.72, { c: '#ffdf9a', e: w.Z.day ? 0.6 : 1.1 }).cyl(g, g, 0.5, 0, gh, 0.72, { c: '#ffdf9a', rx: 1.57, mid: 1, e: w.Z.day ? 0.6 : 1.1 });
  else {
    k.box(g * 2, gh, 0.5, 0, 0, 0.72, { c: '#5a3420', p: 2 }).cyl(g, g, 0.5, 0, gh, 0.72, { c: '#8a6a3a', rx: 1.57, mid: 1 }).box(0.12, gh, 0.56, 0, 0, 0.72, { c: '#2a1a14' });
    for (const s of [-1, 1]) for (let i = 0; i < 6; i++) k.box(g * 0.62, 0.5, 0.54, s * g * 0.48, 0.35 + i * 0.68, 0.74, { c: '#6f452c', p: 2 });
  }
  const y = H * 0.74,
    R = Math.min(W * 0.14, 2.2);
  k.cyl(R + 0.35, R + 0.35, 0.3, 0, y, 0.72, { c: c2, rx: 1.57, mid: 1, s: 24 }).cyl(R, R, 0.36, 0, y, 0.74, { c: o.vetro || '#ffb868', rx: 1.57, mid: 1, s: 24, e: lum });
  for (let i = 0; i < 8; i++) k.at(0, y, 0.95, 0, () => k.box(0.1, R, 0.08, 0, 0, 0, { c: c2 }), 0, (i * TAU) / 8);
  k.box(0.18, 2, 0.18, 0, H + W * 0.3, 0, { c: '#e6c15a' }).box(1.1, 0.18, 0.18, 0, H + W * 0.3 + 1.2, 0, { c: '#e6c15a' });
}
// giro di mura attorno all'arena, aperto sulla porta
export function recinto(w, k, f, n = 26, off = 2.6) {
  const [ax, az, R] = w.arena,
    ga = w.S.gateA;
  for (let i = 0; i < n; i++) {
    const a = ga + ((i + 0.5) * TAU) / n,
      q = Math.abs((((a - ga) % TAU) + TAU + Math.PI) % TAU - Math.PI);
    if (q < 7.2 / (R + off)) continue;
    const x = ax + Math.sin(a) * (R + off),
      z = az + Math.cos(a) * (R + off);
    k.at(x, w.height(ax, az) - 0.5, z, a + Math.PI, () => f((TAU * (R + off)) / n + 0.35, i, q));
  }
}
export const atGate = (w, k, d, f) => {
  const [gx, gz] = w.S.gate,
    a = w.S.gateA;
  k.at(gx + Math.sin(a) * d, w.height(...w.arena) - 0.4, gz + Math.cos(a) * d, a, f);
};
export const aiuola = (w, k, x, z, a, b, c, ry = 0) =>
  k.at(x, w.height(x, z), z, ry, () => {
    k.box(a, 0.34, b, 0, 0, 0, { c: '#3a5a2c', p: 5 }).fogliame(a, 0.36, b, '#5a8a42').box(a - 0.5, 0.36, b - 0.5, 0, 0, 0, { c: '#5a4632' });
    for (let i = 0; i < a * b * 1.5; i++) k.fiore((w.r() - 0.5) * (a - 0.4), 0.46 + w.r() * 0.14, (w.r() - 0.5) * (b - 0.4), 0.13 + w.r() * 0.07, Array.isArray(c) ? w.r.pick(c) : c);
  });
export const siepe = (w, k, x, z, l, ry = 0, h = 1) => k.at(x, w.height(x, z) - 0.05, z, ry, () => k.box(l, h, 0.8, 0, 0, 0, { c: '#2c4c26', p: 5 }).fogliame(l, h, 0.8, '#4a7a3c'));
const cono = (w, k, x, z) => k.at(x, w.height(x, z), z, 0, () => k.cyl(0.4, 0.3, 0.5, 0, 0, 0, { c: '#b0603f' }).cyl(0.05, 0.62, 2, 0, 0.45, 0, { c: '#3f6a34', p: 5, s: 9 }));
export const panca = (w, k, x, z, ry) => {
  k.at(x, w.height(x, z), z, ry, () => {
    // fianchi di ghisa con la voluta, seduta e schienale a listelli
    for (const s of [-1, 1]) {
      k.box(0.07, 0.42, 0.07, s * 0.86, 0, 0.22, { c: '#24282c', p: 4, rx: 0.12 }).box(0.07, 0.95, 0.07, s * 0.86, 0, -0.24, { c: '#24282c', p: 4, rx: -0.16 });
      k.box(0.06, 0.06, 0.6, s * 0.86, 0.4, 0, { c: '#24282c', p: 4 }).box(0.06, 0.05, 0.5, s * 0.86, 0.68, 0.0, { c: '#24282c', p: 4 }).tor(0.075, 0.018, s * 0.86, 0.62, 0.26, { c: '#24282c', ry: 1.57, s: 12 }).tor(0.13, 0.016, s * 0.86, 0.2, 0, { c: '#24282c', ry: 1.57, s: 14 });
    }
    for (let i = 0; i < 5; i++) k.box(1.9, 0.045, 0.09, 0, 0.45, 0.22 - i * 0.107, { c: i % 2 ? '#8a5e3a' : '#7c5232', p: 2 });
    for (let i = 0; i < 4; i++) k.box(1.9, 0.09, 0.04, 0, 0.56 + i * 0.115, -0.285 - i * 0.02, { c: i % 2 ? '#7c5232' : '#8a5e3a', p: 2, rx: -0.16 });
  });
  w.prop(x, z, 0.8);
};
// fontana di pietra: due gradini, vasca ottagonale bombata, balaustro tornito, piatto e pigna da cui sgorga l'acqua
const PIETRA = '#dcd0b8',
  PIETRA2 = '#c4b698';
export const fontana = (w, k, x, z, s = 1) => {
  const y = w.height(x, z),
    g = w.Z.day,
    L = P => P.map(p => [p[0] * s, p[1] * s]);
  k.at(x, y, z, 0, () => {
    k.cyl(5.0 * s, 5.05 * s, 0.16, 0, 0, 0, { c: PIETRA2, s: 32, p: 1 });
    k.giro(L([[4.5, 0.14], [4.5, 0.3], [4.2, 0.3], [4.12, 0.42], [4.2, 0.62], [4.3, 0.74], [4.42, 0.8], [4.42, 0.96], [4.36, 1.0], [3.86, 1.0], [3.8, 0.94], [3.8, 0.5]]), 0, 0, 0, { c: PIETRA, s: 32, p: 7 });
    for (let i = 0; i < 8; i++) {
      const a = (i * TAU) / 8;
      k.at(Math.sin(a) * 4.18 * s, 0.3 * s, Math.cos(a) * 4.18 * s, a, () => k.box(0.62 * s, 0.7 * s, 0.4 * s, 0, 0, 0.06 * s, { c: PIETRA2, p: 7 }).sph(0.17 * s, 0, 0.36 * s, 0.26 * s, { c: PIETRA, kz: 0.5, s: 12 }));
    }
    // il fusto
    k.giro(L([[1.15, 0.4], [1.15, 0.86], [0.95, 0.94], [0.62, 1.02], [0.5, 1.16], [0.58, 1.34], [0.66, 1.52], [0.56, 1.76], [0.36, 2.02], [0.34, 2.16], [0.52, 2.24], [0.46, 2.34]]), 0, 0, 0, { c: PIETRA, s: 20, p: 7 });
    // il piatto, bombato sotto e baccellato
    k.giro(L([[0.4, 2.3], [0.9, 2.36], [1.42, 2.5], [1.76, 2.7], [1.84, 2.82], [1.9, 2.86], [1.88, 2.94], [1.74, 2.96], [1.66, 2.88], [1.4, 2.8]]), 0, 0, 0, { c: PIETRA, s: 28, p: 7 });
    for (let i = 0; i < 14; i++) k.at(0, 0, 0, (i * TAU) / 14, () => k.sph(0.17 * s, 0, 2.52 * s, 1.36 * s, { c: PIETRA2, kx: 0.8, ky: 0.55, kz: 2, rx: -0.42, s: 8 }));
    // la pigna
    k.giro(L([[0.3, 2.78], [0.24, 2.98], [0.16, 3.12], [0.2, 3.24], [0.32, 3.36], [0.36, 3.5], [0.3, 3.68], [0.17, 3.86], [0.0, 3.96]]), 0, 0, 0, { c: PIETRA, s: 16, p: 7 });
  });
  const acqua = (R, h, vela) => {
    const q = vela ? new THREE.CylinderGeometry(1.86 * s, 2.35 * s, 1.95 * s, 40, 1, true) : new THREE.CircleGeometry(R, 40).rotateX(-Math.PI / 2),
      m = new THREE.Mesh(q, vasca(R, g, vela));
    m.position.set(x, y + h, z);
    m.renderOrder = vela ? 2 : 0;
    w.g.add(m);
  };
  acqua(3.84 * s, 0.88 * s);
  acqua(1.72 * s, 2.9 * s);
  acqua(1, 1.86 * s, 1);
  w.prop(x, z, 4.8 * s);
  w.fonti.push([x, y + 3.95 * s, z]);
};
export const banco = (w, k, x, z, ry, c) => {
  const r = w.r;
  k.at(x, w.height(x, z), z, ry, () => {
    k.box(3.4, 1, 1.3, 0, 0, 0, { c: '#7a5a3c', p: 2 });
    for (const s of [-1, 1]) k.box(0.12, 2.8, 0.12, s * 1.7, 0, 0.6, { c: '#4a3222' }).box(0.12, 2.4, 0.12, s * 1.7, 0, -0.8, { c: '#4a3222' });
    for (let j = 0; j < 6; j++) k.box(0.62, 0.07, 2.3, -1.55 + j * 0.62, 2.62, 0, { c: j % 2 ? '#f4e8d0' : c, rx: 0.18 });
    for (let j = 0; j < 14; j++) k.sph(0.13 + r() * 0.08, (r() - 0.5) * 2.9, 1.1, (r() - 0.5) * 0.9, { c: r.pick(['#c0392b', '#e0a030', '#5a8a3c', '#8a4a2a', '#e8d8a0']), s: 6 });
  });
  w.prop(x, z, 1.9);
};
const ponte = (w, k, x, z, ry, l, c = '#a89a88') =>
  k.at(x, w.height(x, z), z, ry, () => {
    for (const s of [-1, 1]) {
      k.box(0.6, 1.05, l, s * 4.95, -0.05, 0, { c, p: 1 }).box(0.8, 0.18, l + 0.2, s * 4.95, 1, 0, { c: '#cfc2ac' });
      for (const q of [-1, 0, 1]) k.box(0.95, 1.5, 0.95, s * 4.95, -0.05, q * l * 0.49, { c, p: 1 }).sph(0.32, s * 4.95, 1.65, q * l * 0.49, { c: '#cfc2ac' });
      k.box(0.8, 4.4, l, s * 4.75, -4.5, 0, { c, p: 1 }).cyl(2.5, 2.5, 0.9, s * 4.85, -2.4, 0, { c: '#2a2630', rz: 1.57, mid: 1, s: 18 });
    }
  });
const cappella = (w, k, x, z, ry, c = '#efe2c8', gl = '#ffd27a') => {
  k.at(x, w.height(x, z) - 0.3, z, ry, () => {
    k.box(5.4, 0.5, 6.4, 0, 0, 0, { c: '#a09484', p: 1 }).box(4.4, 4.2, 3.6, 0, 0.4, -1, { c }).box(5, 0.35, 4.2, 0, 4.5, -1, { c: '#c8b08a' });
    k.cyl(0, 3.6, 2.2, 0, 4.85, -1, { c: '#a85238', p: 3, s: 4, ry: Math.PI / 4 }).cyl(0.5, 0.6, 0.9, 0, 6.6, -1, { c, s: 8 }).dome(0.62, 0, 7.4, -1, { c: '#7a9a8a' }).box(0.1, 0.8, 0.1, 0, 8, -1, { c: '#e6c15a' });
    for (const s of [-1.9, -0.75, 0.75, 1.9]) k.cyl(0.2, 0.24, 3.3, s, 0.4, 2.3, { c: '#e8dcc4', s: 10 }).box(0.6, 0.2, 0.6, s, 3.6, 2.3, { c: '#c8b08a' });
    k.box(5, 0.4, 3, 0, 3.75, 1.7, { c: '#e8dcc4' });
    k.at(0, 4.15, 1.75, 0, () => k.roof(5.4, 1.3, 3.2, 0, 0, 0, { c: '#a85238' }));
    k.box(1.7, 2.6, 0.2, 0, 0.5, 0.82, { c: gl, e: 1.5 }).tor(0.85, 0.14, 0, 3.1, 0.86, { c: '#c8b08a', arc: Math.PI, s: 12 });
    for (let i = -2; i < 3; i++) k.box(0.05, 2.5, 0.05, i * 0.32, 0.5, 0.96, { c: '#26222a' });
  });
  w.prop(x, z, 2.9);
  w.lamps.push([x + Math.sin(ry) * 3.4, w.height(x, z) + 2.4, z + Math.cos(ry) * 3.4, gl]);
};
const muretto = (w, k, x, z, ry, l) => k.at(x, w.height(x, z) - 0.2, z, ry, () => k.box(l, 1, 0.55, 0, 0, 0, { c: '#a09686', p: 1 }).box(l + 0.1, 0.14, 0.7, 0, 1, 0, { c: '#c2b8a4' }));
const lapide = (w, k, x, z) => {
  k.at(x, w.height(x, z), z, w.r() * 6, () => k.cyl(0.7, 0.8, 0.5, 0, 0, 0, { c: '#a09686', p: 1 }).cyl(0.25, 0.35, 2.2, 0, 0.5, 0, { c: '#c8bca4', s: 8 }));
  w.prop(x, z, 0.8);
};
// robot gigante del parco di Vedano: bianco, blu e rosso
export function colosso(w, k, x, z, ry) {
  k.at(x, w.height(x, z), z, ry, () => {
    const B = '#eceae4',
      b = '#3f62a8',
      rr = '#c0392b',
      g = '#e8b84a',
      P = { p: 4 },
      bx = (a, h, d, X, Y, Zz, c, o) => k.box(a, h, d, X, Y, Zz, { c, ...P, ...o });
    k.cyl(5, 6, 6, 0, -5.2, 0, { c: '#9a9084', p: 1, s: 8 });
    for (const s of [-1, 1]) {
      bx(1.9, 0.8, 3, s * 1.4, 0.8, 0.4, rr);
      bx(1.6, 3.6, 1.7, s * 1.4, 1.5, 0, B);
      bx(1.7, 0.9, 1.9, s * 1.4, 4.4, 0.1, '#8a929a');
      bx(1.4, 2.6, 1.5, s * 1.35, 5.2, 0, B);
      bx(1.9, 2.1, 2.1, s * 3.3, 10.6, 0, B);
      bx(1.15, 2.4, 1.2, s * 3.5, 8.3, 0, '#8a929a');
      bx(1.5, 2.6, 1.6, s * 3.6, 5.8, s > 0 ? 0 : 0.3, B);
      bx(0.95, 0.9, 1, s * 3.6, 5, 0, '#4a5058');
      bx(0.4, 1.9, 0.5, s * 1.2, 12.8, -1.5, B);
      k.cyl(0.05, 0.14, 1.7, s * 0.55, 14.6, 0.7, { c: g, rz: s * -0.85, s: 4 });
    }
    bx(2.6, 1.1, 1.7, 0, 7.6, 0, b);
    bx(0.9, 1, 1.9, 0, 7.4, 0.1, rr);
    bx(4.2, 3.1, 2.3, 0, 9.2, 0, b);
    bx(1.5, 1.2, 0.5, 0, 9.3, 1.1, rr);
    for (const s of [-1, 1]) bx(1.1, 0.6, 0.3, s * 1.3, 11, 1.15, g);
    bx(2.4, 2.2, 0.9, 0, 9.8, -1.4, '#8a929a');
    bx(1.5, 1.6, 1.6, 0, 12.7, 0.1, B);
    bx(0.5, 0.5, 0.3, 0, 14.1, 0.8, rr);
    bx(1.1, 0.28, 0.3, 0, 13.6, 0.82, '#ffe27a', { e: 2 });
    bx(0.6, 0.35, 0.3, 0, 12.7, 0.9, rr);
    k.at(4.6, 7, 0.4, 0.2, () => bx(0.35, 5.4, 2.6, 0, -1.8, 0, rr).box(0.45, 3.6, 0.5, 0, -0.9, 0, { c: g }).box(0.45, 0.5, 1.6, 0, 0.8, 0, { c: g }));
  });
  w.prop(x, z, 5.6);
}
function aereo(k, c = '#d8dcdc', c2 = '#c0392b') {
  k.sph(1, 0, 1.9, 0, { c, kx: 0.95, ky: 1, kz: 4.8, s: 14, p: 4 }).cyl(0.2, 0.55, 0.6, 0, 1.9, 4.5, { c: c2, rx: 1.57, mid: 1 });
  k.box(13, 0.2, 1.9, 0, 1.6, 0.7, { c, p: 4 }).box(1.6, 0.22, 1.95, 5.6, 1.6, 0.7, { c: c2 }).box(1.6, 0.22, 1.95, -5.6, 1.6, 0.7, { c: c2 }).box(4.4, 0.14, 1.1, 0, 2.2, -4, { c, p: 4 }).box(0.16, 1.8, 1.3, 0, 2.2, -4.1, { c: c2 });
  k.sph(0.55, 0, 2.65, 0.9, { c: '#8fc4dc', kz: 1.8, e: 0.25 }).box(0.18, 3.6, 0.1, 0, 0.1, 4.85, { c: '#3a2a20', rz: 0.5 });
  for (const s of [-1, 1]) k.cyl(0.4, 0.4, 0.24, s * 1.2, 0.4, 1.3, { c: '#26242a', rz: 1.57, mid: 1 }).box(0.1, 1, 0.1, s * 1.1, 0.5, 1.3, { c: '#555' });
}
const hangar = (w, k, x, z, ry, W = 18, D = 20, c = '#8a8f94') =>
  k.at(x, w.height(x, z) - 0.4, z, ry, () => {
    k.cyl(W / 2, W / 2, D, 0, 3, 0, { c, rx: 1.57, mid: 1, p: 4, s: 20 }).box(W, 3.4, D, 0, 0, 0, { c, p: 4 });
    k.box(W * 0.78, 6.4, 0.4, 0, 0, D / 2, { c: '#2a2630' }).box(W * 0.76, 0.3, 0.5, 0, 6.3, D / 2 + 0.05, { c: '#e0a03a', e: 0.5 });
    for (const s of [-1, 1]) k.box(W * 0.2, 6.2, 0.3, s * W * 0.32, 0, D / 2 + 0.2, { c: '#a8502f', p: 4 });
    for (let i = 0; i < 5; i++) k.box(1.6, 0.8, 0.2, (i - 2) * 2.4, 8.4, D / 2, { c: w.Z.win, e: w.Z.day ? 0.1 : 1.2 });
  });

/* ---------- Luoghi simbolo ---------- */
const lumi = (w, n, x0, x1, z0, z1, y) => {
  if (w.Z.day) return;
  const p = [];
  for (let i = 0; i < n; i++) p.push(w.r.r(x0, x1), y + w.r() * 5, w.r.r(z0, z1));
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  const m = new THREE.Points(g, new THREE.PointsMaterial({ color: '#ffc46a', size: 2.4, sizeAttenuation: true, fog: false, transparent: true, opacity: 0.85 }));
  w.g.add(m);
};
const sacroMonte = (w, k, x, z, s) => {
  // il monte in lontananza, con le cappelle accese e il santuario in cima
  const c = w.Z.day ? '#5f8a50' : '#4a3a5e';
  k.at(x, -10, z, 0, () => {
    k.peak(95 * s, 92 * s, 0, 0, 0, { c }).peak(80 * s, 66 * s, 62 * s, 0, -10, { c }).peak(80 * s, 60 * s, -66 * s, 0, 8, { c });
    k.box(16 * s, 7 * s, 9 * s, 0, 86 * s, 4 * s, { c: '#e8d4b8', ao: 0 }).box(4 * s, 16 * s, 4 * s, 9 * s, 86 * s, 4 * s, { c: '#e8d4b8', ao: 0 }).cyl(0, 3.4 * s, 5 * s, 9 * s, 102 * s, 4 * s, { c: '#a84c34', s: 4 });
    for (let i = 0; i < 14; i++) {
      const t = i / 14;
      k.box(1.8 * s, 2.2 * s, 1.8 * s, Math.sin(i * 1.15) * (28 - t * 18) * s, (18 + t * 66) * s, (66 - t * 54) * s, { c: '#ffd27a', e: w.Z.day ? 0.2 : 2, ao: 0 });
    }
  });
};
export const LAND = {
  varese(w, k) {
    fontana(w, k, 0, 0, 0.92);
    // Torre Civica
    k.at(19, 0, -16, -0.7, () => {
      k.box(6.4, 1, 6.4, 0, 0, 0, { c: '#a89c8a', p: 1 }).box(5, 27, 5, 0, 0, 0, { c: '#b87050', p: 1 });
      for (const s of [-1, 1]) for (const q of [-1, 1]) k.box(0.9, 27.4, 0.9, s * 2.3, 0, q * 2.3, { c: '#e0d2b8', p: 0 });
      k.box(5.8, 0.6, 5.8, 0, 21, 0, { c: '#e0d2b8' }).box(5.8, 0.6, 5.8, 0, 27, 0, { c: '#e0d2b8' });
      for (let q = 0; q < 4; q++)
        k.at(0, 0, 0, (q * Math.PI) / 2, () => {
          w.clock(k, 0, 24.2, 2.6, 1.9);
          for (let i = 0; i < 5; i++) k.box(0.7, 2, 0.1, 0, 4 + i * 3.2, 2.52, { c: w.Z.win, e: w.Z.day ? 0.1 : 1.3 });
          k.box(5.2, 0.5, 0.5, 0, 30.6, 2.4, { c: '#e0d2b8' });
          for (const s of [-1, 0, 1]) k.box(0.55, 3, 0.55, s * 2.3, 27.6, 2.3, { c: '#e0d2b8' });
        });
      k.cyl(0.6, 1, 1.5, 0, 28.6, 0, { c: '#c9973a' });
      bandiera(k, 0, 31, 0, '#c0392b', 5, '#ffffff');
    });
    w.prop(19, -16, 3.9);
    campanile(w, k, -38, -40, 34, 1.35, '#e6d0a0', '#c8a878', { p: 0, cupola: 1 });
    k.at(-52, 0, -52, 0.6, () => facciata(w, k, 20, 15, { c: '#ead9b4', c2: '#c8ab80' }));
    for (const [x, z, a, c] of [
      [16, 4, -1.7, '#a83a30'],
      [15.5, 10.5, -2.1, '#3f6b45'],
      [-14, 13, 2.2, '#c08a30'],
    ])
      banco(w, k, x, z, a, c);
    for (let i = 0; i < 6; i++) {
      const a = 0.5 + (i * TAU) / 6;
      panca(w, k, Math.sin(a) * 9.5, Math.cos(a) * 9.5, a);
    }
    // Accademia
    k.at(0, 0, -64, 0, () => {
      k.box(40, 1.2, 16, 0, -0.4, 0, { c: '#a89c8a', p: 1 }).box(38, 13, 11, 0, 0.6, -1, { c: '#e8d8b4' });
      for (let i = 0; i < 5; i++) k.box(14 - i, 0.24, 1.2, 0, 0.1 + i * 0.2, 9.6 - i * 0.7, { c: '#cfc2ac' });
      for (let i = -4; i <= 4; i++) {
        if (Math.abs(i) > 1) {
          k.box(1.6, 2.6, 0.2, i * 4.1, 2.2, 4.6, { c: w.Z.win, e: 1.2 }).box(1.6, 2.4, 0.2, i * 4.1, 7.6, 4.6, { c: w.Z.win, e: 1.2 });
          for (const y of [2.1, 7.5]) k.box(2.1, 0.25, 0.4, i * 4.1, y - 0.2, 4.7, { c: '#c8ab80' }).box(2.1, 0.3, 0.5, i * 4.1, y + 2.7, 4.7, { c: '#c8ab80' });
        }
        k.box(0.55, 12, 0.5, i * 4.1 + 2.05, 0.6, 4.6, { c: '#d8c49a' });
      }
      k.box(39, 0.8, 12, 0, 13.2, -1, { c: '#c8ab80' });
      k.at(0, 14, -1, Math.PI / 2, () => k.roof(12.5, 4, 40, 0, 0, 0, { c: '#a84c34' }));
      for (const s of [-2.6, -0.9, 0.9, 2.6]) k.cyl(0.42, 0.5, 7, s * 1.7, 0.9, 6.4, { c: '#f0e6d0', s: 12 }).box(1.2, 0.4, 1.2, s * 1.7, 7.7, 6.4, { c: '#c8ab80' });
      k.box(11.4, 1, 3.4, 0, 8.1, 5.6, { c: '#e8d8b4' });
      k.at(0, 9.1, 5.6, 0, () => k.roof(12, 2.4, 3.6, 0, 0, 0, { c: '#e8d8b4' }));
      k.box(3.4, 5.2, 0.4, 0, 0.8, 4.8, { c: '#ffcf80', e: 1.4 }).box(7, 10, 7, 0, 13, -1, { c: '#e8d8b4' });
      for (let q = 0; q < 4; q++) k.at(0, 0, -1, (q * Math.PI) / 2, () => w.clock(k, 0, 19.4, 3.56, 2.3));
      k.box(8, 0.7, 8, 0, 23, -1, { c: '#c8ab80' }).cyl(0, 5.4, 7, 0, 23.7, -1, { c: '#34458a', p: 3, s: 4, ry: Math.PI / 4 }).sph(0.6, 0, 31, -1, { c: '#e6c15a', e: 0.4 });
      for (const s of [-1, 1]) k.box(1.8, 5.4, 0.12, s * 7.4, 6, 5, { c: '#2c3a80' }).cyl(0.55, 0.55, 0.16, s * 7.4, 9.4, 5.04, { c: '#e6c15a', rx: 1.57, mid: 1 });
    });
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) cono(w, k, s * 5.2, -34 - i * 6.4);
    // Giardini Estensi e palazzo
    const gx = -76,
      gz = 12;
    k.at(gx, 0, gz - 38, 0, () => {
      k.box(54, 11, 10, 0, -0.4, 0, { c: '#ecc878' }).box(55, 0.6, 11, 0, 10.6, 0, { c: '#f0e6d0' }).box(55, 0.3, 10.6, 0, 5.2, 0, { c: '#f0e6d0' });
      for (let i = -8; i <= 8; i++)
        for (const y of [1, 6.3]) k.box(1.2, 2.5, 0.2, i * 3.1, y, 5.05, { c: w.Z.win, e: w.Z.day ? 0.1 : 1.1 }).box(0.6, 2.6, 0.14, i * 3.1 - 0.95, y, 5.1, { c: '#4a7050' }).box(0.6, 2.6, 0.14, i * 3.1 + 0.95, y, 5.1, { c: '#4a7050' });
      k.at(0, 11.2, 0, Math.PI / 2, () => k.roof(11.4, 3.4, 56, 0, 0, 0, { c: '#a84c34' }));
      k.box(13, 3, 1, 0, 11, 4.8, { c: '#ecc878' });
      k.at(0, 14, 4.8, 0, () => k.roof(13.6, 2.4, 1.4, 0, 0, 0, { c: '#ecc878' }));
      w.clock(k, 0, 12.6, 5.4, 1.1);
    });
    fontana(w, k, gx, gz, 1.15);
    for (const s of [-1, 1])
      for (const q of [-1, 1]) {
        aiuola(w, k, gx + s * 11, gz + q * 11, 8, 6, ['#e0463a', '#f0b0c8', '#f6f0e0', '#e8c040'], s * q * 0.5);
        w.prop(gx + s * 11, gz + q * 11, 3.4);
        cono(w, k, gx + s * 5.6, gz + q * 7.4);
        w.prop(gx + s * 5.6, gz + q * 7.4, 0.7);
      }
    for (let i = 0; i < 26; i++) {
      const a = (i * TAU) / 26,
        x = gx + Math.sin(a) * 25.8,
        z = gz + Math.cos(a) * 25.8;
      if (w.sdf(x, z) > 0.2) siepe(w, k, x, z, 6.3, a, 1.5);
    }
    // pontile sul lago
    k.at(172, -1, -96, 1.35, () => {
      k.box(3.4, 0.25, 30, 0, 1, 0, { c: '#7a5a3e', p: 2 });
      for (let i = 0; i < 7; i++) for (const s of [-1, 1]) k.cyl(0.16, 0.16, 4.4, s * 1.6, -2.4, -13 + i * 4.4, { c: '#5a4230', s: 6 });
    });
    for (const [x, z, a] of [[186, -70, 0.7], [204, -20, 2], [180, 20, 1.2]]) w.g.add(barca(w, x, z, a));
    sacroMonte(w, k, -150, -260, 1.25);
    alpi(w, k, -40);
  },
  accademia(w, k) {
    const C = '#d8c4a0',
      n = 8;
    k.box(24, 0.1, 54, 0, -0.08, -6, { c: '#7a5038', p: 2, ao: 0 }).box(5, 0.05, 44, 0, 0.03, -4, { c: '#3a3f8a' }).box(5.6, 0.04, 44.6, 0, 0.02, -4, { c: '#d9b45a' });
    for (const s of [-1, 1]) {
      k.box(1, 13, 54, s * 11.4, 0, -6, { c: C, ao: 0.2 });
      for (let i = 0; i < n; i++) {
        const z = 16 - i * 6.2;
        k.cyl(0.5, 0.6, 9.4, s * 10, 0, z, { c: '#efe4cc', s: 14 }).box(1.5, 0.5, 1.5, s * 10, 9.4, z, { c: '#c8a860' }).box(1.4, 0.5, 1.4, s * 10, 0, z, { c: '#a08a6a' });
        k.tor(9.9, 0.32, 0, 9.6, z, { c: '#8a6440', arc: Math.PI, s: 30, p: 2 });
        w.prop(s * 10, z, 0.7);
        if (i < n - 1) {
          const Zm = z - 3.1;
          if (i % 2) {
            k.at(s * 10.7, 0, Zm, -s * 1.57, () => {
              k.box(4, 5.4, 0.7, 0, 0, 0, { c: '#5a3a26', p: 2 });
              for (let q = 0; q < 5; q++) for (let b = 0; b < 13; b++) k.box(0.22, 0.6 + w.r() * 0.22, 0.4, -1.7 + b * 0.28, 0.25 + q * 1.02, 0.25, { c: w.r.pick(['#8a2f2a', '#2f5a48', '#33458a', '#b8862f', '#6a3f7a', '#d8c8a0']) });
            });
            w.prop(s * 9.9, Zm, 1.2);
          }
          k.box(0.3, 5.2, 2.4, s * 10.85, 5.6, Zm, { c: '#ffb878', e: 1.1 }).tor(1.25, 0.15, s * 10.7, 10.8, Zm, { c: '#efe4cc', ry: 1.57, arc: Math.PI, s: 14 }).box(0.36, 5.2, 0.12, s * 10.8, 5.6, Zm, { c: '#5a3a26' }).box(0.36, 0.12, 2.4, s * 10.8, 8, Zm, { c: '#5a3a26' });
        }
      }
    }
    k.box(24, 13, 1, 0, 0, -33.6, { c: C }).box(24, 13, 1, 0, 0, 21.4, { c: C }).box(3.6, 5, 0.6, 0, 0, 20.9, { c: '#5a3420', p: 2 });
    k.cyl(6.4, 6.8, 0.36, 0, 0, -27, { c: '#a08a6a', s: 24 }).cyl(5.6, 5.8, 0.6, 0, 0.1, -27.6, { c: '#c0a880', s: 24 });
    w.clock(k, 0, 7.4, -32.9, 3.1);
    for (const s of [-1, 1]) k.box(2, 7, 0.14, s * 6.2, 4, -32.9, { c: '#2c3a80' }).cyl(0.6, 0.6, 0.2, s * 6.2, 8.4, -32.8, { c: '#e6c15a', rx: 1.57, mid: 1 });
    k.at(0, 0.6, -27, 0, () => k.box(1.6, 1.15, 0.7, 0, 0, 0, { c: '#5a3420', p: 2 }).box(1.8, 0.1, 0.9, 0, 1.15, 0, { c: '#8a5a34', rx: 0.2 }).box(0.8, 0.08, 0.5, 0, 1.24, 0, { c: '#f4e8c8', rx: 0.2 }));
    w.prop(0, -27, 1);
    for (const s of [-1, 1])
      for (let i = 0; i < 4; i++) {
        const z = 6 - i * 5.4,
          x = s * 5.8;
        k.at(x, 0, z, 0, () => k.box(3.2, 0.12, 0.9, 0, 0.8, 0, { c: '#7a5030', p: 2 }).box(3, 0.8, 0.1, 0, 0, -0.35, { c: '#6a4428', p: 2 }).box(3.2, 0.1, 0.5, 0, 0.45, 1, { c: '#7a5030', p: 2 }).box(0.5, 0.06, 0.36, w.r() - 0.5, 0.93, 0, { c: '#f4e8c8' }).cyl(0.06, 0.06, 0.2, 1.1, 0.92, 0, { c: '#2c3a80', s: 6 }));
        w.prop(x - 0.9, z + 0.3, 0.95);
        w.prop(x + 0.9, z + 0.3, 0.95);
      }
    for (const z of [10, 0, -10, -20]) {
      k.cyl(0.02, 0.02, 3.4, 0, 9.6, z, { c: '#2a2426', s: 4 }).tor(1.4, 0.07, 0, 9.4, z, { c: '#c9973a', rx: 1.57, s: 20 });
      for (let i = 0; i < 8; i++) k.at(0, 9.4, z, (i * TAU) / 8, () => k.cyl(0.06, 0.06, 0.3, 0, 0.05, 1.4, { c: '#f4e8c8', s: 6 }).sph(0.08, 0, 0.44, 1.4, { c: '#ffcf70', e: 3, s: 6, ky: 1.6 }));
      w.lamps.push([0, 8, z, '#ffc070']);
    }
    // astrolabio
    k.at(6.8, 0, -19.5, 0, () => k.cyl(0.6, 0.9, 1.1, 0, 0, 0, { c: '#5a3420', s: 8 }).tor(0.9, 0.05, 0, 2.2, 0, { c: '#d9b45a', s: 30 }).tor(0.78, 0.045, 0, 2.2, 0, { c: '#d9b45a', s: 30, rx: 1.2 }).tor(0.68, 0.04, 0, 2.2, 0, { c: '#d9b45a', s: 30, ry: 1.3 }).sph(0.24, 0, 2.2, 0, { c: '#a98aff', e: 1.6 }));
    w.prop(6.8, -19.5, 1.1);
  },
  vedano(w, k) {
    ponte(w, k, 10, -46.5, -0.24, 17);
    campanile(w, k, -39, 12, 24, 1.05, '#d8c09a', '#b89a74');
    k.at(-33, 0, 2, 1.57, () => facciata(w, k, 13, 11, { c: '#ecdcb8', c2: '#c8a880' }));
    fontana(w, k, 0, 2, 0.7);
    panca(w, k, -8, 8, 2.3);
    panca(w, k, 9, 7, -2.3);
    // mulino sull'Olona
    k.at(-34, w.height(-34, -56) - 0.6, -57, 0.1, () => {
      casa(w, k, 9, 7, 6.5, { ...HOUSES.vedano, sasso: 1 });
      k.at(0, 2, 4.6, 0, () => {
        k.tor(3, 0.16, 0, 0, 0, { c: '#5a4030', s: 24 }).tor(3, 0.16, 0, 0, 0.9, { c: '#5a4030', s: 24 });
        for (let i = 0; i < 12; i++) k.at(0, 0, 0.45, 0, () => k.box(0.7, 0.1, 1.1, 0, 2.9, 0, { c: '#7a5638', p: 2 }).box(0.1, 3, 0.1, 0, 0, 0, { c: '#5a4030' }), 0, (i * TAU) / 12);
      });
    });
    // chiesetta del Lazzaretto
    recinto(w, k, (l, i) => {
      k.box(l, 7.4, 1, 0, 0, 0, { c: '#c8b890', p: 1 }).box(l + 0.1, 0.4, 1.5, 0, 7.2, 0, { c: '#a08c6c' }).box(0.9, 8, 1.6, l / 2, 0, 0.1, { c: '#a89878', p: 1 });
      if (i % 2) k.box(1.3, 3, 0.3, 0, 2.6, 0.45, { c: '#8fd0ff', e: w.Z.day ? 0.2 : 1.1 }).tor(0.65, 0.14, 0, 5.6, 0.6, { c: '#e0d2b0', arc: Math.PI, s: 12 });
      else k.box(2.2, 2.6, 0.12, 0, 2.4, 0.48, { c: '#a87858' }).sph(0.4, 0, 4.1, 0.5, { c: '#e6c15a', kz: 0.2 }).box(0.8, 1.4, 0.16, 0, 2.6, 0.52, { c: '#5a4a68' });
      if (i % 3 === 0) k.tor(8, 0.3, 0, 7.4, 8, { c: '#a89878', ry: 1.57, arc: 1.5, s: 14 });
    });
    atGate(w, k, 1.2, () => {
      facciata(w, k, 17, 11, { c: '#d8c8a0', c2: '#a89878', pg: 3.6, ph: 4.6, open: 'varco', vetro: '#8fd0ff' });
      k.box(1.4, 4, 1.2, -1.6, 15.6, 0, { c: '#d8c8a0' }).box(1.4, 4, 1.2, 1.6, 15.6, 0, { c: '#d8c8a0' }).cyl(0.4, 0.8, 1.2, 0, 17, 0, { c: '#c9973a' });
      k.at(0, 19.6, 0, 0, () => k.roof(5.6, 1.6, 2.2, 0, 0, 0, { c: '#a84c34' }));
    });
    altare(w, k, '#c8b890');
    candele(w, k, 8, '#ffcf80');
    alpi(w, k);
  },
  castiglione(w, k) {
    ponte(w, k, -7, -47, 0.2, 16, '#b08a68');
    // Palazzo Branda e portico, a lato della strada per la provincia
    w.solidi.push([32.3, 20, 9], [27.4, 29.2, 7], [37.2, 10.8, 7]);
    k.at(32.3, 0, 20, Math.PI + 1.082, () => {
      k.box(34, 11, 10, 0, -0.4, 0, { c: '#c98a5c', p: 1 }).box(35, 0.5, 11, 0, 10.4, 0, { c: '#e6d6b4' });
      for (let i = -4; i <= 4; i++) {
        k.box(1.4, 2.8, 0.2, i * 3.6, 6, 5.05, { c: w.Z.win, e: w.Z.day ? 0.1 : 1.3 }).tor(0.8, 0.16, i * 3.6, 8.8, 5.1, { c: '#e6d6b4', arc: Math.PI, s: 12 }).cyl(0.09, 0.09, 2.8, i * 3.6, 6, 5.2, { c: '#efe4cc', s: 6 });
        k.box(2.6, 3.6, 0.2, i * 3.6, 0, 5.05, { c: '#3a2824' }).tor(1.35, 0.2, i * 3.6, 3.5, 5.15, { c: '#e6d6b4', arc: Math.PI, s: 14 });
      }
      k.at(0, 11, 0, Math.PI / 2, () => k.roof(11.6, 3.4, 35, 0, 0, 0, { c: '#a84c34' }));
    });
    // Chiesa di Villa: cupola rinascimentale
    k.at(-37, 0, -8, 1.45, () => {
      k.box(13, 10, 13, 0, 0, 0, { c: '#e0cca4' }).box(13.8, 0.6, 13.8, 0, 10, 0, { c: '#c8ab80' }).cyl(5.4, 5.6, 4.4, 0, 10.6, 0, { c: '#e0cca4', s: 18 }).cyl(0, 6.3, 3.4, 0, 15, 0, { c: '#a84c34', p: 3, s: 18 }).cyl(0.9, 1, 2, 0, 18, 0, { c: '#efe4cc', s: 10 }).dome(1, 0, 20, 0, { c: '#6f9a8a' });
      k.box(3, 5, 0.4, 0, 0, 6.5, { c: '#5a3420', p: 2 }).tor(1.6, 0.3, 0, 5, 6.7, { c: '#c8ab80', arc: Math.PI, s: 14 });
      for (const s of [-1, 1]) k.at(s * 3.4, 0.4, 7.4, 0, () => k.cyl(0.6, 0.9, 1, 0, 0, 0, { c: '#cfc2ac' }).cyl(0.42, 0.6, 4.6, 0, 1, 0, { c: '#d8ccb0', s: 9 }).sph(0.5, 0, 6, 0, { c: '#d8ccb0' }));
    });
    fontana(w, k, 0, 2, 0.7);
    // fucina di Pasq
    k.at(17, 0, -8, -1.1, () => {
      for (const s of [-1, 1]) for (const q of [-1, 1]) k.box(0.3, 3.4, 0.3, s * 2.8, 0, q * 1.9, { c: '#5a3a28' });
      k.at(0, 3.4, 0, 0, () => k.roof(6.8, 1.7, 5, 0, 0, 0, { c: '#8a4030' }));
      k.box(2.4, 1.3, 1.6, 0.6, 0, -1.4, { c: '#7a6a60', p: 1 }).box(1.8, 0.4, 1.1, 0.6, 1.2, -1.3, { c: '#ff7a2a', e: 2.6 }).cyl(0.5, 0.9, 4.6, 0.6, 1.6, -1.9, { c: '#6a5a52', p: 1 });
      k.box(0.6, 0.6, 0.6, -1.3, 0, 0.6, { c: '#4a3222', p: 2 }).box(1.1, 0.32, 0.45, -1.3, 0.6, 0.6, { c: '#3a3a42' }).cyl(0, 0.2, 0.55, -0.55, 0.78, 0.6, { c: '#3a3a42', rz: -1.57, mid: 1, s: 6 });
      k.box(0.1, 1.4, 1.6, 2.7, 1, 0, { c: '#6a4a34', p: 2 });
    });
    w.prop(17, -8, 3);
    w.lamps.push([16, 1.8, -7, '#ff7a2a']);
    // affreschi e Collegiata
    const F = [['#c0504a', '#e8c890'], ['#3f6a9a', '#e6d6b4'], ['#5a8a5a', '#f0dca8'], ['#8a4a7a', '#e8c890']];
    recinto(w, k, (l, i) => {
      k.box(l, 11, 1.2, 0, 0, 0, { c: '#b06a4a', p: 1 }).box(l + 0.1, 0.5, 1.7, 0, 10.8, 0, { c: '#e6d6b4' }).cyl(0.4, 0.46, 11, l / 2, 0, 0.7, { c: '#e6d6b4', s: 10 });
      const f = F[i % 4];
      if (i % 2) k.box(1.5, 5.6, 0.3, 0, 3.2, 0.55, { c: ['#ff8a5a', '#7ab8ff', '#ffd76a', '#b88aff'][(i >> 1) % 4], e: w.Z.day ? 0.3 : 1.2 }).cyl(0, 0.75, 1.3, 0, 8.8, 0.56, { c: '#ffd76a', e: 1, s: 4, fz: 0.3 }).box(0.12, 5.8, 0.4, 0, 3.2, 0.58, { c: '#e6d6b4' });
      else {
        k.box(l - 1.6, 5.2, 0.1, 0, 2.6, 0.6, { c: f[0] }).box(l - 1.2, 0.2, 0.16, 0, 2.5, 0.62, { c: '#d9a83c' }).box(l - 1.2, 0.2, 0.16, 0, 7.8, 0.62, { c: '#d9a83c' });
        for (const s of [-1, 0, 1]) k.box(0.6, 2.2, 0.06, s * 1.15, 2.9, 0.66, { c: s ? f[1] : '#5a3a68' }).sph(0.27, s * 1.15, 5.4, 0.66, { c: '#e0b48a', kz: 0.2, s: 10 }).tor(0.38, 0.05, s * 1.15, 5.45, 0.66, { c: '#ffd76a', s: 16, e: 0.5 });
      }
      if (i % 2 === 0) k.tor(10, 0.34, 0, 10.8, 10, { c: '#c98a5c', ry: 1.57, arc: 1.5, s: 14 });
    });
    atGate(w, k, 1.4, () => facciata(w, k, 20, 16, { c: '#b06a4a', c2: '#e6d6b4', p: 1, pg: 3.7, ph: 5.2, open: 'varco', vetro: '#ff9a5a' }));
    {
      const [x, z, R] = w.arena;
      campanile(w, k, x - R - 9, z + 6, 30, 1.2, '#b06a4a', '#e6d6b4');
    }
    altare(w, k, '#e6d6b4');
    candele(w, k, 10, '#ffb85a');
    alpi(w, k);
  },
  jerago(w, k) {
    // la chiesa sta di lato: davanti passa la strada per la provincia
    w.solidi.push([-26.5, 26.5, 7], [-33.5, 33.5, 8], [-14.5, 38, 4]);
    k.at(-25.5, 0, 25.5, Math.PI - Math.PI / 4, () => {
      facciata(w, k, 13, 11, { c: '#e6d0a4', c2: '#b89a74' });
      k.box(12.6, 10.6, 18, 0, 0, -9.4, { c: '#e6d0a4' });
      k.roof(14, 4, 19, 0, 10.6, -9.4, { c: '#a84c34' });
    });
    campanile(w, k, -14.5, 38, 23, 1, '#c8a87c', '#9a805e');
    fontana(w, k, 0, 0, 0.95);
    for (let i = 0; i < 4; i++) panca(w, k, Math.sin(i * 1.57 + 0.8) * 8, Math.cos(i * 1.57 + 0.8) * 8, i * 1.57 + 0.8);
    // covoni e spaventapasseri nei campi
    for (const [x, z] of [[30, -86], [2, -92], [8, -64], [-44, -112]]) {
      const y = w.height(x, z);
      if (w.sdf(x, z) < -2) {
        k.at(x, y, z, 0, () => k.cyl(1.2, 1.3, 1.7, 0, 0, 0, { c: '#d9b458', p: 5, s: 12 }).cyl(0.15, 1.35, 1, 0, 1.7, 0, { c: '#c9a044', p: 5, s: 12 }));
        w.prop(x, z, 1.4);
      }
    }
    // mura del castello
    const T = (h, R, c = '#a89478') => {
      k.cyl(R, R * 1.12, h, 0, 0, 0, { c, p: 1, s: 14 }).cyl(R * 1.22, R * 1.05, 1.1, 0, h, 0, { c: '#8f7d66', p: 1, s: 14 });
      for (let i = 0; i < 9; i++) k.at(0, h + 1.1, 0, (i * TAU) / 9, () => k.box(0.8, 1.1, 0.45, 0, 0, R * 1.08, { c, p: 1 }));
    };
    recinto(w, k, (l, i) => {
      k.box(l, 8.4, 1.6, 0, 0, 0, { c: '#a89478', p: 1 }).box(l + 0.1, 0.5, 2.3, 0, 8, 0, { c: '#8f7d66', p: 1 });
      for (let j = 0; j < 3; j++) k.box(l / 5, 1.1, 0.7, (j - 1) * (l / 3), 8.5, 0.6, { c: '#a89478', p: 1 });
      if (i % 4 === 1) k.box(1.7, 4.4, 0.14, 0, 2.6, 0.9, { c: '#5a2a80' }).box(0.8, 0.8, 0.18, 0, 4.6, 0.92, { c: '#e6c15a', rz: 0.78 });
      // le difese di Mirk: sacchi di sabbia e travi puntellate
      if (i % 2 === 0) {
        for (let q = 0; q < 2; q++) for (let j = 0; j < 4 - q; j++) k.sph(0.42, -1.1 + j * 0.74 + q * 0.37, 0.55 + q * 0.34, 1.3, { c: (j + q) % 2 ? '#b8a478' : '#a08c62', ky: 0.5, kz: 0.75, s: 9 });
      } else for (const s of [-1, 1]) k.box(0.24, 4.6, 0.24, s * l * 0.28, 0.2, 1.5, { c: '#74502e', p: 2, rx: -0.3 }).box(l * 0.7, 0.2, 0.16, 0, 1.9 + s * 0.8, 1.05, { c: '#8a6238', p: 2 });
    });
    const [x, z, R] = w.arena,
      y = w.height(x, z) - 0.6;
    for (let i = 0; i < 4; i++) {
      const a = w.S.gateA + Math.PI / 4 + (i * Math.PI) / 2;
      k.at(x + Math.sin(a) * (R + 4), y, z + Math.cos(a) * (R + 4), a, () => T(13, 2.7));
    }
    k.at(x, y, z - R - 13, 0, () => {
      k.box(11, 26, 11, 0, 0, 0, { c: '#9a876c', p: 1 }).box(12.6, 1.2, 12.6, 0, 26, 0, { c: '#8f7d66', p: 1 });
      for (let q = 0; q < 4; q++)
        k.at(0, 0, 0, (q * Math.PI) / 2, () => {
          for (let i = -2; i <= 2; i++) k.box(1.3, 1.6, 0.8, i * 2.7, 27.2, 5.8, { c: '#9a876c', p: 1 });
          for (const s of [-1, 1]) k.box(1.1, 2.4, 0.2, s * 2.6, 17, 5.55, { c: '#d07aff', e: 1.5 });
        });
      bandiera(k, 0, 28, 0, '#5a2a80', 8);
    });
    atGate(w, k, 1.6, () => {
      for (const s of [-1, 1]) k.at(s * 7, 0, 0, 0, () => T(14, 2.9));
      k.box(9, 3.8, 3, 0, 8.4, 0, { c: '#a89478', p: 1 }).tor(4.2, 0.7, 0, 5.4, 0.9, { c: '#8f7d66', arc: Math.PI, s: 18 });
      for (let i = -3; i <= 3; i++) k.box(0.7, 1, 1, i * 1.25, 12.2, 1, { c: '#a89478', p: 1 }).cyl(0.02, 0.1, 2.2, i * 1.1, 6.4, 0, { c: '#2a2630', s: 5 });
    });
    candele(w, k, 8, '#d08aff');
    alpi(w, k);
  },
  samarate(w, k) {
    campanile(w, k, -39, 10, 25, 1.05, '#b8694c', '#e0ccA8');
    k.at(-34, 0, -2, 1.57, () => facciata(w, k, 13, 11, { c: '#c07a58', c2: '#e6d6b4', p: 1 }));
    // monumento: aliante sul piedistallo
    k.at(0, 0, 1, 0.4, () => {
      k.cyl(2.6, 3, 0.8, 0, 0, 0, { c: '#a89c8a', p: 1, s: 10 }).cyl(0.4, 0.8, 4, 0, 0.8, 0, { c: '#8a929a', s: 8, p: 4 });
      k.at(0, 4.4, 0, 0, () => aereo(k, '#e6e2d6', '#c0392b'), -0.16, 0.2, 0.62);
    });
    w.prop(0, 1, 3.1);
    // officine a dente di sega
    k.at(40, 0, -8, -1.57, () => {
      k.box(34, 8, 16, 0, -0.4, 0, { c: '#b06a4c', p: 1 });
      for (let i = 0; i < 5; i++) k.at(-13.6 + i * 6.8, 7.6, 0, 0, () => k.box(0.3, 4, 16, -3.3, 0, 0, { c: w.Z.win, e: w.Z.day ? 0.1 : 0.9 }).box(7.8, 0.3, 16.4, 0.1, 1.9, 0, { c: '#6a6470', p: 4, rz: -0.52 }));
      for (let i = 0; i < 6; i++) k.box(3.4, 3.4, 0.2, -13.5 + i * 5.4, 2.4, 8.05, { c: w.Z.win, e: w.Z.day ? 0.1 : 1.1 }).box(0.12, 3.4, 0.3, -13.5 + i * 5.4, 2.4, 8.1, { c: '#3a3438' }).box(3.4, 0.12, 0.3, -13.5 + i * 5.4, 4, 8.1, { c: '#3a3438' });
      k.cyl(1.2, 1.7, 25, 14, 0, -9, { c: '#a85a40', p: 1, s: 12 }).cyl(1.5, 1.3, 1.2, 14, 25, -9, { c: '#e0d0b0', s: 12 });
    });
    // relitti e pista
    for (const [x, z, a, t] of [[-24, -92, 0.6, 0.12], [44, -112, 2.4, -0.2]]) {
      k.at(x, w.height(x, z) - 0.2, z, a, () => aereo(k, '#a8acaa', '#8a4a3a'), 0, t, 0.8);
      w.prop(x, z, 3.2);
    }
    const [ax, az, R] = w.arena;
    k.at(ax, w.height(ax, az), az, w.S.gateA, () => {
      k.cyl(R + 2, R + 2, 0.08, 0, -0.03, 0, { c: '#6f6c70', p: 9, s: 40, ao: 0 });
      for (let i = -4; i <= 4; i++) k.box(0.9, 0.05, 3.4, 0, 0.05, i * 5.6, { c: '#efe6c8' });
      for (const s of [-1, 1]) k.box(0.4, 0.05, R * 1.5, s * 11, 0.05, 0, { c: '#e8b43a' });
    });
    for (let i = 0; i < 18; i++) {
      const a = w.S.gateA + ((i + 0.5) * TAU) / 18,
        x = ax + Math.sin(a) * (R + 1.8),
        z = az + Math.cos(a) * (R + 1.8);
      if (w.sdf(x, z) < 0.8) continue;
      const y = w.height(ax, az);
      k.cyl(0.14, 0.3, 4.4, x, y - 0.4, z, { c: '#8a6a30', s: 6 }).rock(0.45, x, y + 4.7, z, { c: '#ffe07a', e: 2.6, p: 0, ky: 1.6 });
      if (i % 3 === 0) w.lamps.push([x, y + 4, z, '#ffd870']);
    }
    for (const [a, d] of [[2.2, 18], [3.14, 20], [4.1, 18]]) hangar(w, k, ax + Math.sin(w.S.gateA + a) * (R + d), az + Math.cos(w.S.gateA + a) * (R + d), w.S.gateA + a + Math.PI);
    k.at(ax - R - 10, 0, az + 16, 0, () => {
      k.box(5, 15, 5, 0, -0.4, 0, { c: '#d8d0bc' }).cyl(4.2, 3.2, 3, 0, 14.6, 0, { c: '#9fd0e0', s: 8, e: 0.6 }).cyl(4.6, 4.6, 0.5, 0, 17.6, 0, { c: '#c0392b', s: 8 }).cyl(0.05, 0.1, 6, 0, 18, 0, { c: '#444', s: 5 });
    });
    atGate(w, k, 1, () => {
      for (const s of [-1, 1]) k.box(1.3, 8, 1.3, s * 6.4, 0, 0, { c: '#8a929a', p: 4 }).cyl(0.9, 0.7, 0.6, s * 6.4, 8, 0, { c: '#ffe07a', e: 2, s: 8 });
      k.box(14, 1.6, 0.6, 0, 6.8, 0, { c: '#34586a', p: 4 });
      for (let i = 0; i < 8; i++) k.box(1, 0.7, 0.7, -4.4 + i * 1.26, 7.25, 0, { c: '#f0e6c8' });
    });
    alpi(w, k);
  },
  sacromonte(w, k) {
    // Prima Cappella e arco del Rosario
    k.at(0, w.height(0, -19) - 0.3, -19, 0, () => {
      for (const s of [-1, 1]) k.box(3, 9, 3, s * 6.6, 0, 0, { c: '#e8d6b0' }).box(0.7, 8, 0.6, s * 5.3, 0, 1.6, { c: '#c8ab80' }).box(0.7, 8, 0.6, s * 7.9, 0, 1.6, { c: '#c8ab80' });
      k.box(16.4, 2.6, 3, 0, 8.4, 0, { c: '#e8d6b0' }).tor(5, 0.4, 0, 4.6, 1.4, { c: '#c8ab80', arc: Math.PI, s: 20 }).box(17.4, 0.6, 3.8, 0, 11, 0, { c: '#c8ab80' });
      k.at(0, 11.6, 0, 0, () => k.roof(9, 2.4, 3, 0, 0, 0, { c: '#e8d6b0' }));
      k.sph(0.6, 0, 14.6, 0, { c: '#e6c15a', e: 0.6 });
    });
    fontana(w, k, 0, 0, 0.6);
    for (const [x, z, a, main] of w.S.cap) cappella(w, k, x, z, a, main ? '#f0e2c4' : '#e0d0b4', main ? '#d8a0ff' : '#ffd27a');
    // muretti sul lato della valle
    for (const s of w.shapes)
      if (s.length >= 5) {
        const [ax, az, bx, bz, W] = s,
          L = Math.hypot(bx - ax, bz - az),
          a = Math.atan2(bx - ax, bz - az);
        for (let t = 3; t < L; t += 5.5)
          for (const q of [-1, 1]) {
            const x = ax + ((bx - ax) * t) / L + Math.cos(a) * q * (W + 0.5),
              z = az + ((bz - az) * t) / L - Math.sin(a) * q * (W + 0.5);
            if (w.sdf(x, z) > 0.2 && x < 14) muretto(w, k, x, z, a + Math.PI / 2, 5.6);
          }
      }
    const [ax, az, R] = w.arena,
      y = w.height(ax, az);
    k.cyl(R + 1.5, R + 1.5, 0.08, ax, y - 0.03, az, { c: '#a89aa8', p: 9, s: 48, ao: 0 });
    // balaustra
    recinto(w, k, (l, i, q) => {
      if (q > 2.35) return;
      k.box(l, 0.35, 0.8, 0, 0.3, 0, { c: '#d8c8b4' }).box(l, 0.25, 0.9, 0, 1.6, 0, { c: '#e8dcc8' });
      for (let j = 0; j < 6; j++) k.cyl(0.12, 0.2, 1, (j / 6 - 0.42) * l, 0.6, 0, { c: '#e8dcc8', s: 8 });
      if (i % 3 === 0) k.box(1, 2.1, 1, l / 2, 0, 0, { c: '#d8c8b4' }).cyl(0.5, 0.25, 0.5, l / 2, 2.1, 0, { c: '#7a6a58' }).sph(0.4, l / 2, 2.7, 0, { c: '#8a5a48', s: 8 });
    });
    // santuario in fondo alla scalinata
    k.at(ax, y - 0.3, az - R - 9, 0, () => {
      for (let i = 0; i < 9; i++) k.box(24 - i * 0.7, 0.36, 1.1, 0, i * 0.33, 7.4 - i * 0.95, { c: '#cfc0b0' });
      k.at(0, 2.8, -2.4, 0, () => facciata(w, k, 22, 15, { c: '#ecdcc0', c2: '#c0a07c', pg: 2.6, ph: 5, vetro: '#d89aff' }));
      k.box(21, 14, 26, 0, 2.6, -16, { c: '#e4d2b4' });
      k.roof(23, 6, 27, 0, 16.6, -16, { c: '#a04a3a' });
      k.cyl(6.4, 6.6, 5, 0, 19, -20, { c: '#ecdcc0', s: 16 }).dome(6.8, 0, 24, -20, { c: '#6f8a92', ky: 1.05 }).cyl(1, 1.2, 2.4, 0, 30.8, -20, { c: '#ecdcc0', s: 8 }).cyl(0, 1.2, 2, 0, 33.2, -20, { c: '#e6c15a', s: 8 });
      // fiori di un matrimonio di cent'anni fa
      for (const s of [-1, 1])
        for (let i = 0; i < 3; i++) {
          k.cyl(0.4, 0.3, 0.9, s * (4 + i * 2.6), 0.2, 8.8, { c: '#b8a890' });
          for (let j = 0; j < 8; j++) k.sph(0.2, s * (4 + i * 2.6) + (w.r() - 0.5) * 0.8, 1.2 + w.r() * 0.6, 8.8 + (w.r() - 0.5) * 0.7, { c: w.r.pick(['#a88a78', '#c0a890', '#8a6a68']), s: 6 });
        }
    });
    campanile(w, k, ax + 20, az - R - 14, 26, 1.25, '#e4d2b4', '#b89a78', { p: 0 });
    // ingranaggi e quadranti sospesi
    if (!w.Z.day)
      for (let i = 0; i < 9; i++) {
        const a = i * 0.7 + 2.2,
          Q = R + 10 + (i % 3) * 7,
          m = quadrante(w, 1.6 + (i % 4) * 0.9);
        m.position.set(ax + Math.sin(a) * Q, y + 6 + ((i * 5) % 13), az + Math.cos(a) * Q);
        m.rotation.set(0.3 * S(i), -a + Math.PI + 0.4 * S(i * 3), 0.3 * S(i * 2));
        const y0 = m.position.y;
        w.anims.push((d, t) => {
          m.position.y = y0 + S(t * 0.5 + i) * 0.5;
          m.rotation.z += d * 0.05 * (i % 2 ? 1 : -1);
        });
      }
    candele(w, k, 8, '#e0a0ff');
    lumi(w, 420, -420, -60, -420, 200, -8);
    monti(w, 270, 520, 160, w.Z.day ? ['#7d9a92', '#8fa0b4', '#ffffff'] : ['#40345f', '#54447a', '#c890c0'], 74, -70, 9);
  },
  daverio(w, k) {
    const open = w.Z.day;
    // niente alberi dentro la chiesa, il campanile e la villa
    w.solidi.push([0, -32, 9], [0, -44, 9], [13.5, -34, 3], [-87, -29, 7], [-74, -29, 8], [-61, -29, 7]);
    k.at(0, 0, -25, 0, () => {
      for (let i = 0; i < 3; i++) k.box(13 - i * 0.8, 0.22, 1.2, 0, i * 0.2 - 0.05, 3.4 - i * 0.8, { c: '#d8ccb8' });
      k.at(0, 0.5, 0, 0, () => facciata(w, k, 16, 12.5, { c: '#f4e6c6', c2: '#d9b890', open, pg: 2, ph: 4, vetro: '#ffd07a' }));
      k.box(15.6, 12.6, 26, 0, 0, -13.6, { c: '#f0e0bc' });
      k.roof(17.4, 4.8, 27, 0, 12.6, -13.6, { c: '#b5573a' });
      for (const s of [-1, 1]) for (let i = 0; i < 4; i++) k.box(0.3, 4.4, 1.6, s * 7.8, 4.6, -4.6 - i * 6, { c: '#ffd890', e: open ? 0.2 : 1.1 }).box(0.8, 11.6, 0.8, s * 7.9, 0, -1.6 - i * 6, { c: '#d9b890' });
      if (open) {
        for (const s of [-1, 1]) for (let i = 0; i < 7; i++) mazzo(w, k, s * (2.75 - i * 0.03), 0.3 + i * 0.6, 1.8, 0.56 - i * 0.035, 0.6, 20);
        for (let i = 0; i < 15; i++) mazzo(w, k, Math.cos((i / 14) * Math.PI) * 2.6, 4.5 + S((i / 14) * Math.PI) * 2.4, 1.75, 0.32, 0.3, 9);
      }
    });
    campanile(w, k, 13.5, -34, 25, 1.1, '#f0e0bc', '#d9b890', { p: 0 });
    fontana(w, k, 0, 5, 0.72);
    for (const [x, z, a] of [[-9, 9, 2.4], [9, 9, -2.4], [-12, -4, 1.4], [12, -4, -1.4]]) panca(w, k, x, z, a);
    if (open)
      for (let i = 0; i < 10; i++) {
        const a = ((i + 0.5) * TAU) / 10,
          x0 = S(a) * 21,
          z0 = Math.cos(a) * 21;
        for (let j = 0; j < 9; j++) {
          const t = j / 8,
            b = a + (t * TAU) / 10,
            q = 21;
          k.box(0.5, 0.6, 0.04, S(b) * q, 6.4 - S(t * Math.PI) * 1.1, Math.cos(b) * q, { c: ['#ffffff', '#ffd6e0', '#ffe9a0', '#cfe4ff'][j % 4], ry: b, rx: 0.1 });
        }
        k.cyl(0.07, 0.09, 6.8, x0, 0, z0, { c: '#e8dcc4', s: 6 });
      }
    // Villa Morotti e parco
    const vx = -74,
      vz = -29;
    k.at(vx, w.height(vx, vz) - 0.3, vz, 0, () => {
      k.box(36, 1, 14, 0, 0, 0, { c: '#cfc2ac', p: 1 }).box(34, 11, 11, 0, 0.6, 0, { c: '#f2dfae' }).box(12, 14, 12.6, 0, 0.6, 0, { c: '#f4e6c0' });
      for (const y of [5.8, 11.4]) k.box(34.6, 0.35, 11.6, 0, y, 0, { c: '#fff6e2' });
      for (let i = -6; i <= 6; i++) {
        const z = Math.abs(i) < 2.5 ? 6.35 : 5.55;
        for (const y of [1.6, 7]) {
          if (y < 2 && Math.abs(i) < 1) continue;
          k.box(1.15, 2.6, 0.16, i * 2.6, y, z, { c: w.Z.win, e: w.Z.festa || !open ? 1.2 : 0.1 });
          for (const s of [-1, 1]) k.box(0.52, 2.7, 0.14, i * 2.6 + s * 0.88, y, z + 0.06, { c: '#4f7a5a' });
        }
      }
      k.box(2.4, 4, 0.3, 0, 0.8, 6.3, { c: '#5a3826', p: 2 });
      for (const s of [-2, -0.75, 0.75, 2]) k.cyl(0.25, 0.3, 4.6, s * 1.7, 0.6, 8.2, { c: '#fff6e2', s: 12 });
      k.box(8.4, 0.5, 3, 0, 5.2, 7.4, { c: '#fff6e2' });
      for (let i = 0; i < 12; i++) k.cyl(0.07, 0.11, 0.9, -3.8 + i * 0.7, 5.7, 8.7, { c: '#fff6e2', s: 6 });
      k.box(8.4, 0.2, 0.4, 0, 6.6, 8.7, { c: '#fff6e2' });
      k.at(0, 14.6, 0, 0, () => k.roof(13, 3, 13.4, 0, 0, 0, { c: '#b5573a' }));
      for (const s of [-1, 1]) k.at(s * 11.6, 11.7, 0, Math.PI / 2, () => k.roof(12, 3, 11.8, 0, 0, 0, { c: '#b5573a' }));
      w.clock(k, 0, 13, 6.4, 0.9);
    });
    w.orologioVilla = [vx, w.height(vx, vz) + 12.7, vz + 6.6];
    parco(w, k);
    fontana(w, k, -74, 10, 1.05);
    for (const s of [-1, 1]) {
      for (const [x, z] of [[11, 2], [11, 17], [20, 9]]) {
        aiuola(w, k, -74 + s * x, z + 1, 6.4, 5, ['#f0b0c8', '#ffffff', '#e8c040', '#e0463a', '#b88ad8'], s * 0.2);
        w.prop(-74 + s * x, z + 1, 2.9);
      }
      for (let i = 0; i < 4; i++) {
        cono(w, k, -74 + s * 5, -14 + i * 4.6);
        w.prop(-74 + s * 5, -14 + i * 4.6, 0.6);
      }
      panca(w, k, -74 + s * 7.4, 22, Math.PI + s * 0.5);
    }
    for (let i = 0; i < 30; i++) {
      const a = (i * TAU) / 30,
        x = -74 + S(a) * 29.8,
        z = 8 + Math.cos(a) * 29.8;
      if (w.sdf(x, z) > 0.2) siepe(w, k, x, z, 6.4, a, 1.6);
    }
    alpi(w, k, -20);
  },
  // la lastra: un quadrante di tredici ore, e intorno quello che era rimasto a mezz'aria
  ambra(w, k) {
    const am = '#ff8a1c',
      r = w.r;
    k.cyl(17.2, 16.2, 1.3, 0, -1.26, 0, { c: '#a8561a', e: 0.1, s: 52, ao: 0 }).cyl(16.4, 16.4, 0.05, 0, 0.02, 0, { c: '#8a4a1e', p: 7, s: 52, ao: 0 });
    for (const [R, t] of [[15.6, 0.16], [10.4, 0.09], [4.2, 0.12]]) k.tor(R, t, 0, 0.07, 0, { c: '#5a3416', rx: 1.57, s: 64, kz: 0.3, p: 4 });
    for (let i = 0; i < 13; i++)
      k.at(0, 0, 0, (i * TAU) / 13, () => {
        k.box(i ? 0.5 : 0.9, 0.05, 2.6, 0, 0.06, 13.2, { c: '#5a3416', p: 4 }).box(i ? 0.14 : 0.3, 0.06, 2, 0, 0.075, 13.2, { c: '#ffd890', e: 0.9 });
        for (const q of [-0.16, 0, 0.16]) k.at(0, 0, 0, q, () => k.box(0.1, 0.05, 0.7, 0, 0.06, 14.6, { c: '#5a3416' }));
      });
    // le lancette, ferme
    k.at(0, 0.1, 0, 0.48, () => k.lama([[0, -0.6, 0.4, 0.4, 0.05], [0, 6, 0.3, 0.3, 0.05], [0, 8, 0.9, 0.9, 0.05], [0, 11.6, 0.02, 0.02, 0.03]], 0, 0, 0, { c: '#6a4018', p: 4 }), Math.PI / 2);
    k.at(0, 0.1, 0, -1.9, () => k.lama([[0, -0.6, 0.5, 0.5, 0.05], [0, 3.6, 0.4, 0.4, 0.05], [0, 5, 1.1, 1.1, 0.05], [0, 7.4, 0.02, 0.02, 0.03]], 0, 0, 0, { c: '#6a4018', p: 4 }), Math.PI / 2);
    // corona di cristalli attorno alla lastra, aperta verso chi guarda
    for (let i = 0; i < 46; i++) {
      const a = r() * TAU,
        d = 20.5 + r() * 16,
        h = (2 + r() * 7) * (Math.cos(a) > 0.55 ? 0.35 : 1);
      k.at(S(a) * d, -1.6, Math.cos(a) * d, r() * 6, () => k.cyl(h * 0.12, h * 0.17, h * 0.7, 0, 0, 0, { c: am, e: 0.3, s: 6 }).cyl(0, h * 0.12, h * 0.34, 0, h * 0.7, 0, { c: '#ff9c30', e: 0.42, s: 6 }), (r() - 0.5) * 0.7, (r() - 0.5) * 0.7);
    }
    // guglie lontane
    for (let i = 0; i < 26; i++) {
      const a = (i * TAU) / 26 + r() * 0.2,
        d = 95 + r() * 120,
        h = 16 + r() * 46;
      k.at(S(a) * d, -3, Math.cos(a) * d, r() * 6, () => k.cyl(h * 0.09, h * 0.14, h * 0.72, 0, 0, 0, { c: '#a8561a', e: 0.12, s: 6 }).cyl(0, h * 0.09, h * 0.3, 0, h * 0.72, 0, { c: '#b8621e', e: 0.2, s: 6 }), (r() - 0.5) * 0.3, (r() - 0.5) * 0.3);
    }
    // sospesi: ingranaggi, quadranti, tazzine e un pallone
    for (let i = 0; i < 24; i++) {
      const q = new Kit(),
        a = r() * TAU,
        d = 21 + r() * 26,
        y = 3 + r() * 15,
        t = i % 4,
        R = 0.7 + r() * 1.5;
      if (t === 0) {
        q.tor(R, R * 0.16, 0, 0, 0, { c: '#b8863a', s: 26, p: 4 });
        for (let j = 0; j < 12; j++) q.at(0, 0, 0, 0, () => q.box(R * 0.2, R * 0.28, R * 0.24, 0, R * 1.02, 0, { c: '#b8863a', p: 4 }), 0, (j * TAU) / 12);
      } else if (t === 1) {
        q.cyl(R, R, 0.16, 0, 0, 0, { c: '#8a5a24', rx: 1.57, mid: 1, s: 28, p: 4 }).cyl(R * 0.86, R * 0.86, 0.2, 0, 0, 0, { c: '#ffd890', rx: 1.57, mid: 1, s: 28, e: 0.5 });
        q.box(R * 0.07, R * 0.6, 0.24, 0, 0, 0, { c: '#2a1c14' }).box(R * 0.09, R * 0.42, 0.24, 0, -R * 0.42, 0, { c: '#2a1c14' });
      } else if (t === 2) q.cyl(0.3, 0.2, 0.34, 0, 0, 0, { c: '#fff4e4', s: 18 }).cyl(0.44, 0.34, 0.05, 0, -0.06, 0, { c: '#fff4e4', s: 20 }).tor(0.12, 0.03, 0.34, 0.18, 0, { c: '#fff4e4', s: 14 }).cyl(0.26, 0.26, 0.02, 0, 0.3, 0, { c: '#4a2a16', s: 18 });
      else q.sph(0.42, 0, 0, 0, { c: i % 8 === 3 ? '#e8e4da' : am, e: i % 8 === 3 ? 0 : 0.5, s: 16 });
      const m = q.mesh(false),
        v = 0.1 + r() * 0.25;
      m.position.set(S(a) * d, y, Math.cos(a) * d);
      m.rotation.set(r() * 3, r() * 6, r());
      w.g.add(m);
      w.anims.push((dt, T) => {
        m.position.y = y + S(T * v * 2 + i) * 0.5;
        m.rotation.y += dt * v;
      });
    }
    for (const a of [0.6, 2.2, 3.9, 5.4]) w.lamps.push([S(a) * 15, 2.4, Math.cos(a) * 15, '#ff9a2a']);
    alpi(w, k, -30);
  },
  falo(w, k) {
    for (let i = 0; i < 6; i++) k.at(0, 0, 0, (i * TAU) / 6, () => k.cyl(0.12, 0.15, 1.7, 0, 0.25, 0.42, { c: '#4a2f20', rx: -0.75, s: 7 }));
    for (let i = 0; i < 13; i++) k.rock(0.27, S((i * TAU) / 13) * 1.3, 0.08, Math.cos((i * TAU) / 13) * 1.3, { c: '#8a8078' });
    k.sph(0.75, 0, 0.18, 0, { c: '#ff7a2a', e: 2, ky: 0.3 });
    for (let i = 0; i < 8; i++) {
      const a = (i * TAU) / 8 + TAU / 16;
      k.at(S(a) * 4.1, 0, Math.cos(a) * 4.1, a, () => k.cyl(0.32, 0.34, 2.1, 0, 0.3, 0, { c: '#5a3f2c', rz: 1.57, mid: 1, p: 2, s: 10 }));
    }
    w.fuoco = fiamma(w, 0, 0.3, 0, 1.5);
    w.lamps.push([0, 1.6, 0, '#ff9a4a']);
    w.lamps.push([0.4, 1.3, 0.4, '#ff8a3a']);
    hangar(w, k, -34, -44, 0.5);
    hangar(w, k, 30, -52, -0.3);
    k.at(20, w.height(20, -18), -18, 2.2, () => aereo(k, '#b8bcba', '#a04a3a'));
    lumi(w, 60, -90, 90, -110, -70, 1);
    alpi(w, k, 0);
  },
  chiesa(w, k) {
    const C = '#f2e6cc',
      n = 7;
    k.box(22, 0.1, 50, 0, -0.08, -4, { c: '#d8c4a4', p: 8, ao: 0 }).box(2.6, 0.05, 34, 0, 0.02, 1.5, { c: '#b83a48' }).box(3, 0.04, 34.4, 0, 0.01, 1.5, { c: '#e6c15a' });
    for (const s of [-1, 1]) {
      k.box(1, 12, 50, s * 9.6, 0, -4, { c: C });
      for (let i = 0; i < n; i++) {
        const z = 17 - i * 6;
        k.box(1, 9, 1, s * 8.8, 0, z, { c: '#e0c8a0' }).box(1.4, 0.5, 1.4, s * 8.8, 9, z, { c: '#d9a83c' });
        k.tor(8.8, 0.3, 0, 9.3, z, { c: '#e0c8a0', arc: Math.PI, s: 28 });
        if (i < n - 1) {
          const zz = z - 3,
            c = ['#ff9a8a', '#8ab8ff', '#ffe08a', '#a8e0a0', '#d0a0ff', '#ffb870'];
          k.tor(1.1, 0.18, s * 8.9, 8.3, zz, { c: '#e0c8a0', ry: 1.57, arc: Math.PI, s: 14 });
          for (let q = 0; q < 4; q++) for (let e = 0; e < 2; e++) k.box(0.3, 1.1, 0.94, s * 9.05, 4 + q * 1.12, zz - 0.48 + e * 0.96, { c: c[(i + q * 2 + e * 3) % 6], e: 0.95 });
          raggio(w, s * 8.6, 7, zz, s, c[i % 6]);
          for (let b = 0; b < 6; b++) k.corolla(0.15, s * 4.95, 1.14 + 0.05 * S(b * 2), 12.6 - i * 3.6 + (b - 2.5) * 0.12, { c: ['#fff', '#ffd6e0', '#f6e2a0'][b % 3], s: 6 });
        }
      }
      for (let i = 0; i < 7; i++) {
        const z = 13 - i * 3.6;
        k.at(s * 4.6 + s * 0.7, 0, z, 0, () => k.box(4.6, 0.1, 0.7, 0, 0.46, 0, { c: '#8a5a34', p: 2 }).box(4.6, 0.62, 0.08, 0, 0.5, 0.36, { c: '#8a5a34', p: 2 }).box(0.1, 1.15, 0.8, -2.3, 0, 0.05, { c: '#6a4428' }).box(0.1, 1.15, 0.8, 2.3, 0, 0.05, { c: '#6a4428' }));
      }
    }
    k.box(20, 14, 1, 0, 0, 21, { c: C }).box(20, 14, 1, 0, 0, -29, { c: C }).box(4, 5.4, 0.5, 0, 0, 20.5, { c: '#fff2c8', e: 1.6 }).tor(2, 0.3, 0, 5.4, 20.4, { c: '#d9a83c', arc: Math.PI, s: 16 });
    // presbiterio
    for (let i = 0; i < 3; i++) k.box(15 - i * 1.4, 0.18, 9.6 - i, 0, i * 0.17, -20 - i * 0.5, { c: '#e8dcc4', p: 8 });
    k.box(4.2, 1.05, 1.3, 0, 0.5, -22.6, { c: '#f8f0dc' }).box(4.5, 0.12, 1.5, 0, 1.55, -22.6, { c: '#d9a83c' }).box(4.3, 0.5, 1.4, 0, 1.12, -22.55, { c: '#fff' });
    for (const s of [-1, 1]) {
      k.cyl(0.05, 0.12, 0.5, s * 1.6, 1.67, -22.6, { c: '#d9a83c' }).cyl(0.05, 0.05, 0.6, s * 1.6, 2.1, -22.6, { c: '#fffbe8' }).sph(0.07, s * 1.6, 2.78, -22.6, { c: '#ffd070', e: 3, ky: 1.6 });
      k.cyl(0.5, 0.35, 1.1, s * 3.9, 0.5, -21.4, { c: '#e8dcc4' });
      mazzo(w, k, s * 3.9, 1.55, -21.4, 0.62, 1.1, 46);
      k.cyl(0.4, 0.45, 9, s * 5.4, 0.4, -27.6, { c: '#f8f0dc', s: 12 }).box(1.2, 0.4, 1.2, s * 5.4, 9.3, -27.6, { c: '#d9a83c' });

    }
    k.box(12.6, 0.8, 1.4, 0, 9.7, -27.6, { c: '#f8f0dc' });
    k.at(0, 10.5, -27.6, 0, () => k.roof(13, 2.4, 1.4, 0, 0, 0, { c: '#f8f0dc' }));
    k.cyl(2.3, 2.3, 0.2, 0, 6.2, -28.3, { c: '#d9a83c', rx: 1.57, mid: 1, s: 28 }).cyl(2, 2, 0.3, 0, 6.2, -28.3, { c: '#ffe9a8', rx: 1.57, mid: 1, s: 28, e: 0.6 });
    for (let i = 0; i < 16; i++) k.at(0, 6.2, -28.1, 0, () => k.box(0.08, 1.5, 0.05, 0, 2.3, 0, { c: '#ffd76a', e: 0.8 }), 0, (i * TAU) / 16);
    // registro delle firme
    k.at(-4.6, 0.36, -18.8, 0.6, () => k.box(1.4, 0.95, 0.8, 0, 0, 0, { c: '#7a5030', p: 2 }).box(1.6, 0.08, 1, 0, 0.95, 0, { c: '#fff' }).box(0.7, 0.05, 0.46, 0, 1.04, 0, { c: '#f4e8c8' }).cyl(0.01, 0.02, 0.4, 0.3, 1.05, 0, { c: '#3a4a8a', s: 5, rz: -0.4 }));
    for (const z of [9, -3]) {
      k.cyl(0.02, 0.02, 3, 0, 9.6, z, { c: '#8a6a30', s: 4 }).tor(1.2, 0.06, 0, 9.5, z, { c: '#d9a83c', rx: 1.57, s: 20 });
      for (let i = 0; i < 8; i++) k.at(0, 9.5, z, (i * TAU) / 8, () => k.sph(0.09, 0, 0.3, 1.2, { c: '#ffe0a0', e: 3, s: 6, ky: 1.6 }));
    }
  },
  lago(w, k) {
    k.at(-3.4, -0.4, -13, 0.05, () => {
      k.box(3.2, 0.22, 26, 0, 0.75, 0, { c: '#7a5a3e', p: 2 });
      for (let i = 0; i < 7; i++) for (const s of [-1, 1]) k.cyl(0.15, 0.17, 4, s * 1.55, -2.3, -11.6 + i * 3.9, { c: '#5a4230', s: 6 });
      k.box(0.14, 2.6, 0.14, 1.5, 0.8, -12.6, { c: '#3a2a22' }).box(0.34, 0.46, 0.34, 1.5, 3.3, -12.6, { c: '#ffce7a', e: 2.8 });
    });
    w.lamps.push([-1.7, 3.2, -25.6, '#ffc070']);
    w.g.add(barca(w, 7, -15, 0.7));
    const r = w.r;
    for (let i = 0; i < 130; i++) {
      const x = r.r(-34, 34),
        z = -7.4 - r() * 6 - Math.abs(x) * 0.05;
      if (Math.abs(x + 3.4) < 3.2) continue;
      const h = 1.2 + r() * 1.5;
      k.cyl(0.012, 0.035, h, x, -1.1, z, { c: '#5a6a34', s: 4, rz: (r() - 0.5) * 0.25 });
      if (r() > 0.6) k.cyl(0.05, 0.05, 0.32, x, h - 1.2, z, { c: '#6a4228', s: 6 });
    }
    sacroMonte(w, k, 60, -420, 1.5);
    for (let i = 0; i < 13; i++) {
      const x = -420 + i * 70;
      k.at(x, -16, -430 - Math.abs(x) * 0.1, i, () => k.peak(70, 34 + ((i * 17) % 22), 0, 0, 0, { c: '#4a3a60' }));
      k.at(x + 30, -16, -640, i * 2, () => {
        const h = 110 + ((i * 37) % 60);
        k.peak(90, h, 0, 0, 0, { c: '#6a5488' });
        k.peak(36, h * 0.36, 0, h * 0.66, 0, { c: '#f0b0a0', ao: 0 });
      });
    }
    lumi(w, 90, -260, 260, -330, -318, -1);
  },
};
const S = Math.sin;
function altare(w, k, c) {
  const [x, z, R] = w.arena,
    a = w.S.gateA + Math.PI,
    X = x + Math.sin(a) * (R - 0.6),
    Z = z + Math.cos(a) * (R - 0.6);
  k.at(X, w.height(x, z), Z, a + Math.PI, () => {
    k.box(6, 0.3, 3, 0, 0, 0, { c, p: 1 }).box(3.4, 1.1, 1.2, 0, 0.3, 0, { c: '#efe4cc' }).box(3.7, 0.14, 1.4, 0, 1.4, 0, { c: '#d9a83c' }).box(0.16, 1.7, 0.16, 0, 1.5, 0, { c: '#d9a83c' }).box(0.9, 0.16, 0.16, 0, 2.5, 0, { c: '#d9a83c' });
  });
  w.prop(X, Z, 2.1);
}
function candele(w, k, n, c) {
  const [x, z, R] = w.arena,
    y = w.height(x, z);
  for (let i = 0; i < n; i++) {
    const a = w.S.gateA + ((i + 0.5) * TAU) / n,
      X = x + Math.sin(a) * (R - 0.9),
      Z = z + Math.cos(a) * (R - 0.9);
    k.at(X, y, Z, a, () => {
      k.cyl(0.05, 0.3, 1.7, 0, 0, 0, { c: '#3a2f34', s: 7 }).box(1.1, 0.07, 0.07, 0, 1.6, 0, { c: '#3a2f34' });
      for (const s of [-1, 0, 1]) k.cyl(0.06, 0.06, 0.3, s * 0.48, 1.67, 0, { c: '#f4ead0', s: 6 }).sph(0.09, s * 0.48, 2.06, 0, { c, e: 3, ky: 1.7, s: 6 });
    });
    w.lamps.push([X, y + 2.2, Z, c]);
  }
}
function quadrante(w, R) {
  const k = new Kit();
  k.tor(R, R * 0.07, 0, 0, 0, { c: '#d9a83c', s: 30, e: 0.35 }).tor(R * 0.72, R * 0.03, 0, 0, 0, { c: '#ffd86a', s: 30, e: 1 });
  for (let i = 0; i < 12; i++) k.at(0, 0, 0, 0, () => k.box(R * 0.06, R * 0.16, 0.06, 0, R * 0.76, 0, { c: '#ffe9a0', e: 1.2 }), 0, (i * TAU) / 12);
  k.box(R * 0.05, R * 0.62, 0.06, 0, 0, 0, { c: '#ffe9a0', e: 1.2 }).box(R * 0.07, R * 0.45, 0.06, 0, -R * 0.45, 0, { c: '#ffe9a0', e: 1.2 });
  const m = k.mesh(false);
  w.g.add(m);
  return m;
}
function barca(w, x, z, a) {
  const k = new Kit();
  for (let i = -5; i <= 5; i++) {
    const u = 1 - (Math.abs(i) / 6) ** 2.2;
    k.box(1.7 * u + 0.1, 0.5 + 0.012 * i * i, 0.42, 0, -0.1 + 0.01 * i * i, i * 0.4, { c: '#7a4a30', p: 2 });
  }
  k.box(1.3, 0.08, 0.4, 0, 0.42, 0.5, { c: '#a87a50' }).box(1.3, 0.08, 0.4, 0, 0.42, -0.8, { c: '#a87a50' }).cyl(0.03, 0.03, 3, 0.9, 0.55, 0, { c: '#a87a50', rx: 1.4, rz: 0.4, mid: 1, s: 5 });
  const m = k.mesh();
  m.position.set(x, -1.1, z);
  m.rotation.y = a;
  w.anims.push((d, t) => {
    m.position.y = (LAY[w.id].water?.[4] ?? -1) + 0.12 + S(t * 0.9 + x) * 0.06;
    m.rotation.z = S(t * 0.7 + z) * 0.04;
  });
  return m;
}
// fiamma stilizzata: coni luminosi che respirano
export function fiamma(w, x, y, z, s) {
  const g = new THREE.Group(),
    ms = [];
  for (let i = 0; i < 6; i++) {
    const k = new Kit();
    k.cyl(0, 0.3 - i * 0.03, 1.1 - i * 0.08, 0, 0, 0, { c: ['#ff5a1a', '#ff8a2a', '#ffc04a'][i % 3], e: 2.2, s: 6 });
    const m = k.mesh(false);
    m.position.set(S(i * 2.1) * 0.24, 0, Math.cos(i * 2.1) * 0.24);
    g.add(m);
    ms.push(m);
  }
  const gl = glow('#ff9a4a', 5, 0.7);
  gl.position.y = 0.8;
  g.add(gl);
  g.position.set(x, y, z);
  g.scale.setScalar(s);
  w.g.add(g);
  w.anims.push((d, t) => {
    ms.forEach((m, i) => {
      m.scale.set(1, 0.75 + 0.4 * Math.abs(S(t * (5 + i) + i)), 1);
      m.rotation.z = S(t * 4 + i * 2) * 0.16;
    });
    gl.material.opacity = 0.6 + 0.12 * S(t * 11);
  });
  return g;
}
function raggio(w, x, y, z, s, c) {
  const g = new THREE.PlaneGeometry(1.9, 11);
  const m = new THREE.Mesh(
    g,
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      uniforms: { c: { value: new THREE.Color(c) }, t: U.time },
      vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: 'varying vec2 u;uniform vec3 c;uniform float t;void main(){float a=smoothstep(0.,.3,u.x)*smoothstep(1.,.7,u.x)*u.y*u.y;gl_FragColor=vec4(mix(c,vec3(1.),.4)*a*(.2+.03*sin(t+u.x*9.)),1.);}',
    }),
  );
  m.position.set(x - s * 3.4, y - 3.6, z);
  m.rotation.z = s * -0.72;
  w.g.add(m);
}

/* ---------- Alberi e oggetti sparsi ---------- */
export const latif = (a, b, t = '#6a4a34') => (k, r) => {
  k.cyl(0.16, 0.3, 2.4, 0, 0, 0, { c: t, s: 7 });
  for (let i = 0; i < 5; i++) k.sph(1.1 + r() * 0.5, (r() - 0.5) * 1.9, 2.7 + r() * 1.6, (r() - 0.5) * 1.9, { c: i % 2 ? a : b, p: 5, ky: 0.8, s: 9 });
};
export const pino = (a, b) => (k, r) => {
  k.cyl(0.12, 0.22, 1.6, 0, 0, 0, { c: '#4a3426', s: 6 });
  for (let i = 0; i < 4; i++) k.palco(1.65 - i * 0.34, 1.7, 1.1 + i * 1.05, i % 2 ? a : b);
};
export const cipresso = k => k.cyl(0.1, 0.16, 0.8, 0, 0, 0, { c: '#5a4030', s: 6 }).sph(0.85, 0, 3.4, 0, { c: '#3a5a3a', p: 5, ky: 3.4, s: 9 });
export const pioppo = (k, r) => k.cyl(0.13, 0.2, 1.6, 0, 0, 0, { c: '#8a7a68', s: 6 }).sph(0.95, 0, 4.4, 0, { c: r() > 0.5 ? '#7a9a48' : '#6a8a40', p: 5, ky: 3.6, s: 9 });
export const erica = (k, r) => {
  for (let i = 0; i < 5; i++) k.sph(0.4 + r() * 0.2, (r() - 0.5) * 1.6, 0.25, (r() - 0.5) * 1.6, { c: r.pick(['#a85a8a', '#b87098', '#7a6a4a']), p: 5, ky: 0.7, s: 7 });
};
const mix = (...l) => (k, r, R = 1) => r.pick(l)(k, r, R);
export const TREES = {
  varese: mix(latif('#6f8f42', '#86a04c'), latif('#5f8440', '#7a9a48'), cipresso, latif('#d890a8', '#e8a8bc')),
  vedano: mix(pioppo, latif('#5f8440', '#789448'), latif('#6a8a48', '#4f7a40')),
  castiglione: mix(latif('#b08a3c', '#98803a'), cipresso, latif('#7a8a40', '#8f9444')),
  jerago: mix(latif('#a8743a', '#8a7a3a'), latif('#6f8040', '#7f8a44'), pino('#4f6a44', '#445e3c')),
  gallarate: mix(erica, erica, pino('#56704a', '#4a6242'), latif('#8a9a58', '#7a8a4c', '#e4dcd0'), latif('#b0803c', '#9a7a3a')),
  samarate: mix(erica, erica, pino('#56704a', '#4a6242'), latif('#8a9a78', '#7a8a68', '#d8d0c4')),
  sacromonte: mix(pino('#44603f', '#38543a'), latif('#5a7444', '#6a8048'), cipresso),
  daverio: mix(latif('#6f9444', '#86a850'), latif('#e8a8bc', '#f0bcc8'), cipresso, latif('#5f8a44', '#789a4c')),
  falo: mix(latif('#4a6238', '#56703e'), erica, pino('#3f5640', '#364c38')),
  lago: mix(latif('#5a6a3a', '#6a7440'), pioppo),
};
const masso = c => (k, r, R) => k.rock(R * 1.2, 0, 0.2, 0, { c, d: 1 });
const legna = (k, r) => {
  for (let i = 0; i < 3; i++) k.cyl(0.26, 0.26, 2, 0, 0.26 + (i > 1 ? 0.44 : 0), i > 1 ? 0 : i ? 0.28 : -0.28, { c: '#7a5638', rz: 1.57, mid: 1, p: 2, s: 9 });
};
const balla = k => k.cyl(0.9, 0.9, 1.3, 0, 0.9, 0, { c: '#d9b458', rz: 1.57, mid: 1, p: 5, s: 14 });
const botte = k => k.cyl(0.52, 0.46, 1.15, 0, 0, 0, { c: '#7a5030', p: 2, s: 12 }).tor(0.52, 0.035, 0, 0.85, 0, { c: '#4a4a50', rx: 1.57, s: 14 }).tor(0.49, 0.035, 0, 0.25, 0, { c: '#4a4a50', rx: 1.57, s: 14 });
const rottame = (k, r) => k.box(1.6, 0.9, 1.1, 0, 0, 0, { c: '#7a7f84', p: 4, ry: r() }).cyl(0.4, 0.4, 0.3, 0.7, 0.5, 0.6, { c: '#3a3a40', rz: 1.2 }).box(2.2, 0.14, 0.5, 0, 0.9, 0, { c: '#a8502f', rz: 0.3 });
const colonna = (k, r, R) => k.box(R * 1.5, 0.4, R * 1.5, 0, 0, 0, { c: '#a89c8a', p: 1 }).cyl(R * 0.42, R * 0.5, 1.2 + r() * 2.4, 0, 0.4, 0, { c: '#d8ccb4', s: 12 });
export const RUIN = {
  varese: mix(masso('#8a8276'), legna, balla),
  vedano: mix(masso('#7d8478'), legna, masso('#8a8276')),
  castiglione: mix(colonna, masso('#9a8468'), botte),
  jerago: mix(balla, legna, masso('#8a7a68'), botte),
  gallarate: mix(balla, rottame, masso('#7a7470'), legna),
  samarate: mix(rottame, rottame, masso('#7a7470')),
  sacromonte: mix(colonna, masso('#6d6474')),
  daverio: masso('#9a9284'),
  falo: masso('#6a6460'),
  lago: masso('#6a6460'),
};
// cappelle del Sacro Monte: quattro accolgono i Sigilli
{
  const { A, B, n1 } = LAY.sacromonte.S,
    c = (o, a, main) => [o[0] + Math.sin(a) * (o[2] + 0.6), o[1] + Math.cos(a) * (o[2] + 0.6), a + Math.PI, main];
  LAY.sacromonte.S.cap = [c(A, 2.7, 1), c(A, -1.9, 1), c(B, 1.55, 1), c(B, -2.6, 1), c([0, 0, 17], 1.7), c([0, 0, 17], -1.7), c(A, 1.0), c(B, 0.1), c(n1, 1.6), [14.5, -88, -2.1, 0], [-19, -146, 1.2, 0], [4.5, -146, -1.9, 0]];
}
/* ---------- L'orologio fermo nel cielo ---------- */
export function orologio() {
  const c = document.createElement('canvas');
  c.width = c.height = 1024;
  const g = c.getContext('2d');
  g.translate(512, 512);
  const G = g.createRadialGradient(0, 0, 60, 0, 0, 500);
  G.addColorStop(0, 'rgba(150,90,220,.05)');
  G.addColorStop(0.82, 'rgba(150,90,220,.2)');
  G.addColorStop(0.9, 'rgba(190,130,255,.34)');
  G.addColorStop(1, 'rgba(120,60,200,0)');
  g.fillStyle = G;
  g.fillRect(-512, -512, 1024, 1024);
  g.strokeStyle = 'rgba(226,190,255,.85)';
  for (const [R, l] of [[452, 7], [436, 2], [336, 3], [120, 2]]) {
    g.lineWidth = l;
    g.beginPath();
    g.arc(0, 0, R, 0, 7);
    g.stroke();
  }
  g.fillStyle = 'rgba(240,214,255,.95)';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.font = '700 74px Cinzel, Georgia, serif';
  'XII,I,II,III,IV,V,VI,VII,VIII,IX,X,XI'.split(',').forEach((t, i) => {
    g.save();
    g.rotate((i * TAU) / 12);
    g.translate(0, -386);
    g.fillText(t, 0, 0);
    g.restore();
  });
  for (let i = 0; i < 60; i++) {
    g.save();
    g.rotate((i * TAU) / 60);
    g.fillRect(-2, -436, i % 5 ? 3 : 7, i % 5 ? 14 : 24);
    g.restore();
  }
  const lanc = (a, L, w) => {
    g.save();
    g.rotate(a);
    g.beginPath();
    g.moveTo(0, -L);
    g.lineTo(w, -L * 0.7);
    g.lineTo(w * 0.35, 50);
    g.lineTo(-w * 0.35, 50);
    g.lineTo(-w, -L * 0.7);
    g.fill();
    g.restore();
  };
  lanc(0, 318, 15);
  lanc(Math.PI, 220, 21);
  g.beginPath();
  g.arc(0, 0, 22, 0, 7);
  g.fill();
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending, color: '#cfa8ff' }));
  m.renderOrder = -9;
  m.frustumCulled = false;
  return m;
}
// nastro d'acqua lungo il corso di un fiume
export function fiume(R, y) {
  const m = makeLiquid('sea', 4),
    P = [],
    I = [],
    pts = [];
  const cu = new THREE.CatmullRomCurve3(R.p.map(p => new THREE.Vector3(p[0], 0, p[1])));
  for (let i = 0; i <= 90; i++) pts.push(cu.getPoint(i / 90));
  pts.forEach((p, i) => {
    const a = pts[Math.max(0, i - 1)],
      b = pts[Math.min(90, i + 1)],
      l = Math.hypot(b.x - a.x, b.z - a.z),
      nx = -(b.z - a.z) / l,
      nz = (b.x - a.x) / l;
    for (let j = 0; j <= 4; j++) {
      const q = (j / 4 - 0.5) * 2 * (R.w + 5);
      P.push(p.x + nx * q, y, p.z + nz * q);
      if (i < 90 && j < 4) {
        const s = i * 5 + j;
        I.push(s, s + 1, s + 5, s + 1, s + 6, s + 5);
      }
    }
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  g.setIndex(I);
  m.geometry.dispose();
  m.geometry = g;
  m.material.side = THREE.DoubleSide;
  R.pts = pts;
  return m;
}
