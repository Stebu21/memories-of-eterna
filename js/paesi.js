// Gallarate, l'officina di Vero, la casa di Piera e Sergio a Vedano, la cartoleria Smoke One a Jerago.
import { THREE, TAU } from './core.js';
import { HOUSES, LAND, aiuola, alpi, atGate, banco, campanile, casa, facciata, fiamma, fontana, latif, panca, recinto, siepe } from './luoghi.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);

/* ---------- Pezzi ---------- */
// insegna dipinta: si usa dentro k.at, le misure sono in metri
export function insegna(w, k, x, y, z, W, H, testo, o = {}) {
  const c = document.createElement('canvas'),
    px = 512 / W;
  c.width = 512;
  c.height = Math.round(H * px);
  const g = c.getContext('2d');
  g.fillStyle = o.sfondo || '#4a2a68';
  g.fillRect(0, 0, c.width, c.height);
  g.strokeStyle = o.bordo || o.c || '#f4e6c8';
  g.lineWidth = Math.max(5, c.height * 0.045);
  if (o.bordo !== 0) g.strokeRect(g.lineWidth * 1.3, g.lineWidth * 1.3, c.width - g.lineWidth * 2.6, c.height - g.lineWidth * 2.6);
  g.fillStyle = o.c || '#f4e6c8';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  const riga = (t, yy, h, f = '700') => {
    let s = h;
    do g.font = `${f} ${s}px ${o.font || 'Cinzel, Georgia, serif'}`;
    while (g.measureText(t).width > c.width * (o.sub && W < 2 ? 0.7 : 0.86) && --s > 8);
    g.fillText(t, c.width / 2, yy);
  };
  riga(testo, c.height * (o.sub ? 0.4 : 0.53), c.height * (o.sub ? 0.46 : 0.6));
  if (o.sub) riga(o.sub, c.height * 0.76, c.height * 0.2);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(W, H), new THREE.MeshBasicMaterial({ map: t, color: o.luce || (w.Z.day ? '#e8e4dc' : '#d8ccc0') }));
  m.applyMatrix4(k.m.clone().multiply(new THREE.Matrix4().makeTranslation(x, y, z)));
  m.userData.insegna = 1;
  w.g.add(m);
  k.box(W + 0.16, H + 0.16, 0.1, x, y - H / 2 - 0.08, z - 0.07, { c: o.telaio || '#2c2228' });
}
// utilitaria di provincia
function auto(k, c, c2 = '#e8e4dc') {
  k.box(1.6, 0.5, 3.5, 0, 0.32, 0, { c, p: 4 }).box(1.5, 0.12, 3.3, 0, 0.8, 0, { c, p: 4 }).box(1.36, 0.52, 1.75, 0, 0.9, -0.2, { c: '#6fa8c0', e: 0.15 }).box(1.42, 0.09, 1.66, 0, 1.4, -0.22, { c: c2, p: 4 });
  for (const s of [-1, 1]) {
    k.box(0.07, 0.54, 0.1, s * 0.67, 0.9, 0.66, { c, rx: -0.2 }).box(0.07, 0.54, 0.1, s * 0.67, 0.9, -0.2, { c }).box(0.07, 0.54, 0.1, s * 0.67, 0.9, -1.04, { c });
    k.cyl(0.13, 0.13, 0.07, s * 0.55, 0.62, 1.77, { c: '#fff2c8', rx: 1.57, mid: 1, e: 0.5, s: 14 }).box(0.2, 0.14, 0.05, s * 0.6, 0.6, -1.77, { c: '#c0301c', e: 0.4 });
    for (const z of [-1.08, 1.12]) k.cyl(0.33, 0.33, 0.22, s * 0.74, 0.33, z, { c: '#1f1e22', rz: 1.57, mid: 1, s: 16 }).cyl(0.17, 0.17, 0.24, s * 0.74, 0.33, z, { c: '#c8ccd0', rz: 1.57, mid: 1, s: 12, p: 4 });
  }
  k.box(1.62, 0.13, 0.1, 0, 0.36, 1.8, { c: c2, p: 4 }).box(1.62, 0.13, 0.1, 0, 0.36, -1.8, { c: c2, p: 4 }).box(0.5, 0.12, 0.03, 0, 0.52, 1.79, { c: '#f4f0e4' });
}
const gomme = (k, x, z, n = 4) => {
  for (let i = 0; i < n; i++) k.tor(0.36, 0.15, x + (i % 2) * 0.05, 0.15 + i * 0.27, z, { c: i % 2 ? '#26252a' : '#1f1e22', rx: 1.57, s: 18 });
};
export const fumo = (w, x, y, z) =>
  w.anims.push(d => {
    if (w.fx && d > 0 && Math.random() < d * 5) w.fx.emit(x, y, z, '#5c5462', { n: 1, sp: 0.15, up: 0.9, life: 3.4, size: 0.55, g: -0.12, spread: 0.12 });
  });

/* ---------- Gallarate ---------- */
LAND.gallarate = (w, k) => {
  fontana(w, k, 0, 1, 0.75);
  // basilica: facciata a colonne, cupola grande e campanile antico, staccato
  k.at(-32, 0, -5, 1.57, () => {
    facciata(w, k, 17, 14, { c: '#e8d8bc', c2: '#c4a684', pg: 2.2, ph: 4.6 });
    for (const s of [-6, -3.6, 3.6, 6]) k.cyl(0.55, 0.66, 9.6, s, 0.6, 1.5, { c: '#efe4cc', s: 14 }).box(1.5, 0.6, 1.5, s, 0, 1.5, { c: '#b89a78' }).box(1.5, 0.55, 1.5, s, 10.2, 1.5, { c: '#b89a78' });
    k.box(15.4, 13, 19, 0, 0, -10, { c: '#e0ceac' }).box(16.2, 0.6, 19.4, 0, 13, -10, { c: '#c4a684' });
    k.at(0, 13.5, -10, 0, () => k.roof(17, 3.6, 19.6, 0, 0, 0, { c: '#a84c34' }));
    k.cyl(6.4, 6.6, 5.4, 0, 14.4, -13, { c: '#e8d8bc', s: 20 }).dome(6.8, 0, 19.8, -13, { c: '#6f9486', ky: 0.95 }).cyl(1, 1.2, 2.2, 0, 26, -13, { c: '#efe4cc', s: 10 }).dome(1.15, 0, 28.2, -13, { c: '#6f9486' }).box(0.16, 1.7, 0.16, 0, 29.2, -13, { c: '#e6c15a' });
    for (let i = 0; i < 10; i++) k.at(0, 15.6, -13, (i * TAU) / 10, () => k.box(1.1, 2.7, 0.2, 0, 0, 6.5, { c: w.Z.win, e: w.Z.day ? 0.15 : 1.2 }));
  });
  campanile(w, k, -37, 12, 24, 1, '#b4745a', '#e0ceac');
  w.solidi.push([-42, -5, 13], [-37, 12, 5]);
  // le Officine Scavello, dove lavora Vero
  k.at(38, 0, -6, -1.57, () => {
    const b = '#7a4aa8';
    k.box(20, 7, 14, 0, -0.3, 0, { c: '#ece4f0' }).box(20.2, 1.1, 14.2, 0, -0.3, 0, { c: b }).box(20.6, 0.5, 14.6, 0, 6.7, 0, { c: '#5a3a80' }).box(20, 0.9, 0.5, 0, 7.1, 6.9, { c: '#ece4f0' });
    // la serranda alzata, la luce dentro, la porticina
    k.box(7, 4.6, 0.3, -4.4, 0, 6.95, { c: '#ffcf8a', e: w.Z.day ? 0.4 : 1.15 }).box(7.6, 0.3, 0.7, -4.4, 4.6, 7.05, { c: '#8a929a', p: 4 });
    for (let i = 0; i < 4; i++) k.box(7, 0.22, 0.16, -4.4, 3.7 + i * 0.24, 7.14, { c: i % 2 ? '#a8b0b6' : '#8a929a', p: 4 });
    for (const s of [-1, 1]) k.box(0.35, 4.7, 0.6, -4.4 + s * 3.65, 0, 7.05, { c: b });
    k.box(1.1, 2, 0.08, -6.4, 0, 7.12, { c: '#4a3550' }).box(2.4, 1.1, 0.08, -3.4, 0, 7.12, { c: '#4a3550' }).box(1.9, 0.5, 0.08, -3.5, 1.1, 7.12, { c: '#4a3550' });
    k.box(1.5, 2.6, 0.2, 1.8, 0, 7.02, { c: '#f4eef8' }).box(1.2, 2.35, 0.24, 1.8, 0, 7.05, { c: b, p: 2 }).box(0.8, 0.8, 0.28, 1.8, 1.3, 7.05, { c: '#ffd890', e: w.Z.day ? 0.2 : 1.1 });
    for (const x of [4.8, 7.6]) k.box(2.3, 1.7, 0.2, x, 1.2, 7.02, { c: '#f4eef8' }).box(2, 1.4, 0.24, x, 1.35, 7.04, { c: w.Z.win, e: w.Z.day ? 0.15 : 1.2 }).box(0.08, 1.4, 0.3, x, 1.35, 7.05, { c: '#f4eef8' });
    insegna(w, k, 0, 5.75, 7.18, 11, 1.7, 'OFFICINE SCAVELLO', { sfondo: '#4a2a72', c: '#ffe9b8', sub: 'meccanica e buoni sogni', luce: w.Z.day ? '#f0ece4' : '#fff4e4' });
    // la chiave inglese con le ali
    k.at(8, 8.2, 6.8, 0, () => {
      k.box(0.34, 2.6, 0.2, 0, 0, 0, { c: '#c4ccd4', p: 4 }).cyl(0.55, 0.55, 0.22, 0, 2.8, 0, { c: '#c4ccd4', rx: 1.57, mid: 1, s: 18, p: 4 }).box(0.42, 0.7, 0.3, 0, 2.9, 0, { c: '#5a3a80' });
      for (const s of [-1, 1]) k.sph(1, s * 1.05, 2.1, -0.1, { c: '#b868f0', kx: 0.95, ky: 0.55, kz: 0.05, rz: s * 0.6, e: w.Z.day ? 0.2 : 0.6 }).sph(0.7, s * 0.8, 1.25, -0.1, { c: '#d08aff', kx: 0.9, ky: 0.5, kz: 0.05, rz: s * -0.35, e: w.Z.day ? 0.2 : 0.5 });
    });
    gomme(k, 9.2, 8, 4);
    gomme(k, 10.1, 8.3, 3);
    // la pompa di benzina di una volta
    k.at(10.6, 0, 10.4, -0.6, () => k.box(1.2, 0.2, 1, 0, 0, 0, { c: '#a89c8a' }).box(0.8, 1.7, 0.5, 0, 0.2, 0, { c: '#c0392b', p: 4 }).cyl(0.4, 0.4, 0.42, 0, 2.2, 0, { c: '#f6e8c8', rx: 1.57, mid: 1, s: 20, e: 0.4 }).box(0.5, 0.4, 0.54, 0, 1.2, 0, { c: '#f4f0e4' }).tor(0.35, 0.03, 0.5, 0.9, 0.1, { c: '#1f1e22', arc: 3.6, rz: -1.2, s: 14 }));
  });
  w.solidi.push([39, -6, 11]);
  w.lamps.push([29.5, 3.4, -1.8, '#ffcf8a'], [29.5, 4, -10, '#e0a8ff']);
  w.prop(27.4, 4.7, 1);
  k.at(25.6, 0, -16.4, -2.2, () => auto(k, '#3f86a8'));
  w.prop(25.6, -16.4, 1.9);
  // la sartoria con i rotoli di stoffa
  banco(w, k, 20, 12.4, -2.1, '#7a4a9a');
  k.at(22.6, 0, 9, -1.9, () => {
    for (let i = 0; i < 7; i++) k.cyl(0.2, 0.2, 1.7, -0.9 + (i % 4) * 0.5 + (i > 3 ? 0.25 : 0), 0.2 + (i > 3 ? 0.36 : 0), 0, { c: ['#2a3a7a', '#a83a4a', '#e8d8a8', '#3f7a5a', '#7a4a9a', '#d88a3a', '#f0e8e0'][i], rx: 1.57, mid: 1, s: 12 });
  });
  w.prop(22.6, 9, 1.1);
  for (const [x, z, a] of [[-8, 9, 2.4], [9, 8, -2.3], [-9, -8, 0.8]]) panca(w, k, x, z, a);
  for (const [x, z] of [[-13, -15], [13, -17]]) {
    aiuola(w, k, x, z, 5, 3, ['#e0463a', '#f0b0c8', '#f6f0e0', '#b070d0'], 0.3);
    w.prop(x, z, 2.4);
  }
  // cartello della brughiera
  k.at(5.6, w.height(5.6, -39), -39, 0.1, () => {
    k.box(0.14, 2.6, 0.14, 0, 0, 0, { c: '#4a3222' });
    insegna(w, k, 0.1, 2.3, 0.1, 2.4, 0.6, 'BRUGHIERA', { sfondo: '#efe2c4', c: '#4a3222' });
    insegna(w, k, -0.1, 1.55, 0.1, 2.4, 0.6, 'SAMARATE', { sfondo: '#efe2c4', c: '#4a3222' });
  });
  cotonificio(w, k);
  alpi(w, k);
};
function cotonificio(w, k) {
  const [x, z, R] = w.arena,
    ga = w.S.gateA,
    y = w.height(x, z) - 0.5,
    m = '#a85c42';
  // muro di cinta con finestroni ad arco
  recinto(w, k, (l, i) => {
    k.box(l, 7.6, 1, 0, 0, 0, { c: m, p: 1 }).box(l + 0.1, 0.45, 1.5, 0, 7.5, 0, { c: '#e0ceac' }).box(0.9, 8.2, 1.5, l / 2, 0, 0.1, { c: '#8f4a34', p: 1 });
    if (i % 2) {
      k.box(2.7, 3.7, 0.3, 0, 1.8, 0.42, { c: '#e0ceac' }).tor(1.25, 0.2, 0, 5.4, 0.55, { c: '#e0ceac', arc: Math.PI, s: 14 }).box(2.2, 3.5, 0.34, 0, 1.9, 0.44, { c: i % 4 === 1 ? '#ffb060' : '#4a5a78', e: w.Z.day ? 0.15 : i % 4 === 1 ? 1.1 : 0.25 });
      for (const s of [-0.55, 0, 0.55]) k.box(0.07, 3.5, 0.4, s, 1.9, 0.45, { c: '#3a3438' });
      for (const s of [0.9, 1.9, 2.8]) k.box(2.2, 0.07, 0.4, 0, 1.9 + s, 0.45, { c: '#3a3438' });
    } else if (i % 3 === 0) k.cyl(0.14, 0.14, 7, -0.6, 0.4, 0.7, { c: '#6a7074', s: 8, p: 4 }).cyl(0.14, 0.14, 7, 0.6, 0.4, 0.7, { c: '#6a7074', s: 8, p: 4 });
  });
  // cortile lastricato e rotaie dei carrelli
  k.at(x, y + 0.5, z, ga, () => {
    k.cyl(R + 2, R + 2, 0.08, 0, -0.03, 0, { c: '#7c7068', p: 9, s: 40, ao: 0 });
    for (const s of [-1, 1]) k.box(0.12, 0.1, R * 1.9, s * 0.75, 0.02, 0, { c: '#8a8f94', p: 4 });
    for (let i = -9; i <= 9; i++) k.box(2.3, 0.06, 0.26, 0, 0.02, i * 2.5, { c: '#5a4230', p: 2 });
  });
  // i capannoni a dente di sega, la ciminiera e la torre dell'acqua
  k.at(x - Math.sin(ga) * (R + 14), y, z - Math.cos(ga) * (R + 14), ga, () => {
    k.box(46, 9, 18, 0, 0, 0, { c: m, p: 1 }).box(46.4, 0.5, 18.4, 0, 8.8, 0, { c: '#e0ceac' });
    for (let i = 0; i < 7; i++) k.at(-19.8 + i * 6.6, 9, 0, 0, () => k.box(0.3, 4.2, 17.6, -3.1, 0, 0, { c: w.Z.win, e: w.Z.day ? 0.1 : 0.9 }).box(7.6, 0.3, 18, 0.1, 2, 0, { c: '#6a6470', p: 4, rz: -0.56 }));
    for (let i = 0; i < 8; i++) k.box(3, 4, 0.3, -20 + i * 5.7, 3, 9.05, { c: w.Z.win, e: w.Z.day ? 0.1 : i % 3 ? 1 : 0.15 }).tor(1.5, 0.2, -20 + i * 5.7, 7, 9.1, { c: '#e0ceac', arc: Math.PI, s: 14 }).box(0.1, 4, 0.4, -20 + i * 5.7, 3, 9.1, { c: '#3a3438' });
    k.cyl(1.3, 2.1, 34, 17, 0, -5, { c: '#9a5038', p: 1, s: 14 }).cyl(1.7, 1.4, 1.4, 17, 34, -5, { c: '#e0ceac', s: 14 });
    for (let i = 0; i < 3; i++) k.tor(1.85 - i * 0.2, 0.12, 17, 9 + i * 8, -5, { c: '#4a4f54', rx: 1.57, s: 20 });
    k.at(-19, 9, -6, 0, () => {
      for (const s of [-1, 1]) for (const q of [-1, 1]) k.box(0.3, 7, 0.3, s * 1.8, 0, q * 1.8, { c: '#5a5f64', p: 4 });
      k.cyl(2.9, 2.9, 3.6, 0, 7, 0, { c: '#8a5a44', p: 2, s: 16 }).cyl(0, 3.2, 1.5, 0, 10.6, 0, { c: '#5a5f64', s: 16 });
    });
  });
  atGate(w, k, 1.4, () => {
    for (const s of [-1, 1]) k.box(2.4, 9, 2.4, s * 6.6, 0, 0, { c: '#8f4a34', p: 1 }).box(2.9, 0.6, 2.9, s * 6.6, 9, 0, { c: '#e0ceac' }).cyl(0, 1.5, 1.6, s * 6.6, 9.6, 0, { c: '#5a5f64', s: 4, ry: 0.785 }).box(0.5, 0.8, 0.5, s * 6.6, 5.6, 1.4, { c: '#ffd890', e: 1.6 });
    k.box(11, 0.35, 0.35, 0, 6.5, 0, { c: '#3a3438' }).box(11, 0.3, 0.3, 0, 8.5, 0, { c: '#3a3438' });
    insegna(w, k, 0, 7.65, 0.3, 9.6, 1.5, 'COTONIFICIO', { sfondo: '#efe2c4', c: '#6a2a20' });
  });
  // balle di cotone lungo il muro
  for (let i = 0; i < 9; i++) {
    const a = ga + 1 + i * 0.52,
      X = x + Math.sin(a) * (R - 1.4),
      Z = z + Math.cos(a) * (R - 1.4);
    k.at(X, y + 0.5, Z, a, () => {
      for (let j = 0; j < (i % 3 ? 2 : 1); j++) k.box(1.5, 0.95, 1.1, j * 0.2, j * 0.97, 0, { c: '#f0ead8', p: 5 }).box(1.54, 0.1, 1.14, j * 0.2, 0.3 + j * 0.97, 0, { c: '#a8845a' }).box(1.54, 0.1, 1.14, j * 0.2, 0.62 + j * 0.97, 0, { c: '#a8845a' });
    });
    w.prop(X, Z, 0.95);
    if (i % 3 === 0) w.lamps.push([X, y + 4, Z, '#ffc070']);
  }
}

/* ---------- Dentro l'officina ---------- */
LAND.officina = (w, k) => {
  const X = 13.8,
    Zf = 7.8,
    H = 6.8,
    viola = '#7a4aa8';
  w.stanza = [X, Zf, H];
  k.box(X * 2, 0.1, Zf * 2, 0, -0.09, 0, { c: '#7c7872', p: 9, ao: 0 });
  k.box(X * 2, H, 0.6, 0, 0, -Zf - 0.3, { c: '#e4dcea' }).box(X * 2, H, 0.6, 0, 0, Zf + 0.3, { c: '#e4dcea' });
  k.box(X * 2, 1.1, 0.06, 0, 0, -Zf + 0.03, { c: viola }).box(X * 2, 0.1, 0.08, 0, 1.1, -Zf + 0.04, { c: '#f4ecd8' });
  for (const s of [-1, 1]) k.box(0.6, H, Zf * 2, s * (X + 0.3), 0, 0, { c: '#d8cfe0' }).box(0.06, 1.1, Zf * 2, s * (X - 0.03), 0, 0, { c: viola });
  k.box(X * 2 + 1, 0.3, Zf * 2 + 1, 0, H, 0, { c: '#6a6270', p: 2 });
  for (let i = -2; i <= 2; i++) k.box(0.3, 0.45, Zf * 2, i * 5.6, H - 0.45, 0, { c: '#5a5f64', p: 4 });
  // la serranda da cui si esce, con il tramonto dietro
  k.box(7, 4.6, 0.12, 0, 0, Zf - 0.02, { c: '#ff9a5a', e: 0.85 }).box(7.6, 0.4, 0.4, 0, 4.6, Zf - 0.2, { c: '#8a929a', p: 4 });
  for (let i = 0; i < 5; i++) k.box(7, 0.22, 0.14, 0, 3.6 + i * 0.22, Zf - 0.12, { c: i % 2 ? '#a8b0b6' : '#8a929a', p: 4 });
  for (const s of [-1, 1]) k.box(0.4, 4.8, 0.5, s * 3.7, 0, Zf - 0.2, { c: viola });
  // finestroni
  for (const s of [-1, 1]) for (const z of [-3.4, 2.4]) k.box(0.14, 2, 3.4, s * (X - 0.02), 2.9, z, { c: '#ff9a68', e: 0.75 }).box(0.2, 2, 0.12, s * (X - 0.03), 2.9, z, { c: '#4a4450' }).box(0.2, 0.12, 3.4, s * (X - 0.03), 3.85, z, { c: '#4a4450' });
  // il ponte sollevatore, con un'auto a mezz'aria
  k.at(-8, 0, -1.4, 0.12, () => {
    for (const s of [-1, 1]) k.box(0.35, 3.9, 0.5, s * 1.7, 0, 0, { c: '#d8a020', p: 4 }).box(0.7, 0.1, 1.2, s * 1.7, 0, 0, { c: '#3a3a40' }).box(1.1, 0.12, 0.2, s * 1.05, 1.62, 0.7, { c: '#3a3a40' }).box(1.1, 0.12, 0.2, s * 1.05, 1.62, -0.7, { c: '#3a3a40' });
    k.at(0, 1.5, 0, 0, () => auto(k, '#c0453a'));
    k.cyl(0.34, 0.3, 0.16, 0.2, 0, 0.3, { c: '#3a3a40', s: 14 }).cyl(0.28, 0.28, 0.02, 0.2, 0.15, 0.3, { c: '#1a1410', s: 14 });
  });
  w.prop(-8, -1.4, 2.4);
  // banco degli attrezzi e pannello
  k.at(-6.6, 0, -Zf + 0.75, 0, () => {
    k.box(6, 0.12, 1.1, 0, 0.92, 0, { c: '#8a6238', p: 2 }).box(5.8, 0.85, 0.9, 0, 0, -0.05, { c: '#5a3a80', p: 4 });
    for (let i = 0; i < 6; i++) k.box(0.86, 0.32, 0.04, -2.4 + i * 0.96, 0.48, 0.42, { c: '#7a4aa8', p: 4 }).box(0.3, 0.04, 0.05, -2.4 + i * 0.96, 0.62, 0.46, { c: '#d8dce0' });
    k.box(5.6, 1.8, 0.08, 0, 1.5, -0.62, { c: '#c8a878', p: 2 });
    for (let i = 0; i < 9; i++) k.box(0.07, 0.55 + (i % 4) * 0.16, 0.05, -2.4 + i * 0.36, 2.5 - (i % 4) * 0.16, -0.54, { c: '#b8c0c8', p: 4 }).tor(0.09, 0.03, -2.4 + i * 0.36, 2.42 - (i % 4) * 0.16, -0.54, { c: '#b8c0c8', s: 10 });
    for (let i = 0; i < 4; i++) k.box(0.16, 0.34, 0.12, 1.2 + i * 0.42, 1.9, -0.54, { c: ['#d8402a', '#e8a020', '#3a78c0', '#3f9a5a'][i] }).box(0.05, 0.4, 0.05, 1.2 + i * 0.42, 2.2, -0.54, { c: '#b8c0c8' });
    // morsa, barattoli e la radio che passa sempre la stessa canzone
    k.box(0.3, 0.26, 0.4, -1.8, 1.04, 0.2, { c: '#3a5a8a', p: 4 }).box(0.7, 0.36, 0.28, 1.9, 1.04, -0.1, { c: '#b8502f' }).cyl(0.11, 0.11, 0.04, 1.74, 1.22, 0.05, { c: '#e8d8b0', rx: 1.57, mid: 1, s: 14 }).box(0.2, 0.08, 0.02, 2.06, 1.26, 0.05, { c: '#ffd890', e: 1.6 }).cyl(0.008, 0.008, 0.7, 2.2, 1.4, -0.15, { c: '#c8ccd0', rz: -0.4, s: 4 });
    for (let i = 0; i < 4; i++) k.cyl(0.09, 0.08, 0.2, -0.6 + i * 0.28, 1.04, 0.1 + (i % 2) * 0.12, { c: ['#d8b04a', '#8a9aa8', '#a83a30', '#5a8a5a'][i], s: 10 });
  });
  // la scrivania col PC: qui nasce la mappa
  k.at(7, 0, -Zf + 0.85, 0, () => {
    k.box(4.4, 0.09, 1.25, 0, 0.76, 0, { c: '#a87a48', p: 2 });
    for (const s of [-1, 1]) k.box(0.1, 0.76, 1.1, s * 2.05, 0, 0, { c: '#5a3a24', p: 2 });
    // schermo, tastiera, unità
    k.box(1.7, 1.02, 0.09, 0, 1.12, -0.3, { c: '#26262c' }).box(1.56, 0.88, 0.04, 0, 1.19, -0.25, { c: '#dfe8dc', e: 0.18 }).box(0.3, 0.3, 0.1, 0, 0.84, -0.32, { c: '#26262c' }).box(0.6, 0.04, 0.34, 0, 0.85, -0.28, { c: '#26262c' });
    for (const [a, b, l, r, c] of [[-0.35, 1.5, 0.7, 0.5, '#f2b04a'], [0.1, 1.7, 0.9, -0.35, '#f2b04a'], [0.3, 1.4, 0.8, 0.9, '#f2b04a'], [0.0, 1.62, 0.6, 1.1, '#e02848'], [0.12, 1.36, 0.5, 0.35, '#e02848']]) k.box(l, 0.025, 0.02, a, b, -0.225, { c, rz: r, e: 0.9, mid: 1 });
    k.box(0.84, 0.05, 0.3, 0, 0.85, 0.16, { c: '#3a3a42' }).box(0.78, 0.02, 0.24, 0, 0.9, 0.16, { c: '#d8d8de' }).sph(0.07, 0.6, 0.87, 0.18, { c: '#d8d8de', ky: 0.6, kz: 1.4, s: 10 }).box(0.36, 0.7, 0.8, 1.5, 0, 0, { c: '#b8b4a8' }).box(0.05, 0.05, 0.02, 1.5, 0.56, 0.41, { c: '#6aff8a', e: 2.4 });
    // moka, tazze, carte e la carta millimetrata
    k.cyl(0.09, 0.12, 0.17, -1.3, 0.85, 0.05, { c: '#c4ccd0', s: 8, p: 4 }).cyl(0.13, 0.09, 0.17, -1.3, 1.02, 0.05, { c: '#c4ccd0', s: 8, p: 4 }).box(0.05, 0.14, 0.03, -1.14, 1.03, 0.05, { c: '#2a2226' });
    for (let i = 0; i < 4; i++) k.cyl(0.055, 0.04, 0.1, -1.75 + (i % 2) * 0.2, 0.85, -0.25 + i * 0.16, { c: ['#f4f0e4', '#d8402a', '#3a78c0', '#f4f0e4'][i], s: 10 });
    k.box(0.8, 0.012, 0.56, -0.95, 0.855, 0.3, { c: '#e8f0f4', ry: 0.2 }).box(0.5, 0.014, 0.012, -0.95, 0.865, 0.34, { c: '#e02848', ry: 0.7 }).box(0.3, 0.03, 0.02, 0.98, 0.86, 0.36, { c: '#e8a020', ry: 0.6 });
    // due sedie
    for (const s of [-1, 1]) k.at(s * 0.85, 0, 1.25, 0, () => k.cyl(0.3, 0.3, 0.07, 0, 0.44, 0, { c: '#3a4a7a', s: 16 }).cyl(0.035, 0.035, 0.42, 0, 0.04, 0, { c: '#3a3a42', s: 7 }).box(0.6, 0.05, 0.08, 0, 0.02, 0, { c: '#3a3a42' }).box(0.08, 0.05, 0.6, 0, 0.02, 0, { c: '#3a3a42' }));
    insegna(w, k, -1.5, 2.95, -0.76, 1.1, 1.3, 'VEN', { sfondo: '#f4f0e4', c: '#b83a2c', sub: 'ancora' });
    k.box(1.9, 1.3, 0.04, 0.9, 2.35, -0.78, { c: '#2f4f86' });
    for (let i = 0; i < 5; i++) k.box(1.7, 0.012, 0.05, 0.9, 2.5 + i * 0.25, -0.77, { c: '#8fb0e0' }).box(0.012, 1.15, 0.05, 0.24 + i * 0.33, 2.42, -0.77, { c: '#8fb0e0' });
    k.tor(0.3, 0.02, 0.9, 3, -0.74, { c: '#ffffff', s: 24 }).box(0.9, 0.03, 0.05, 0.9, 2.86, -0.74, { c: '#ffffff' });
  });
  for (const x of [5.4, 7, 8.6]) w.prop(x, -Zf + 0.9, 0.9);
  // al centro della parete: l'orologio fermo e le gomme in attesa
  w.clock(k, 0.4, 3.35, -Zf + 0.12, 0.62);
  for (const [x, n] of [[-0.7, 4], [0.25, 5], [1.2, 3]]) {
    gomme(k, x, -Zf + 0.7, n);
    w.prop(x, -Zf + 0.7, 0.5);
  }
  // gomme, bidoni, olio, cassettiera
  k.at(12.4, 0, 1.6, 0, () => {
    for (const y of [0.1, 1.5]) k.box(1.1, 0.08, 4, 0, y + 0.4, 0, { c: '#5a5f64', p: 4 });
    for (const s of [-1, 1]) k.box(0.1, 2.8, 0.1, -0.5, 0, s * 1.95, { c: '#5a5f64', p: 4 });
    for (let j = 0; j < 2; j++) for (let i = 0; i < 5; i++) k.tor(0.36, 0.14, 0, 0.98 + j * 1.4, -1.5 + i * 0.75, { c: '#26252a', s: 16 });
  });
  w.prop(12.4, 0.4, 0.9);
  w.prop(12.4, 2.6, 0.9);
  for (const [x, z, c] of [[-12.4, 4.6, '#3a78c0'], [-12.2, 5.8, '#b83a2c'], [11.9, 5.4, '#3f7a5a']]) {
    k.at(x, 0, z, 0, () => k.cyl(0.42, 0.42, 1.15, 0, 0, 0, { c, s: 16, p: 4 }).tor(0.43, 0.03, 0, 0.4, 0, { c: '#2a2a30', rx: 1.57, s: 18 }).tor(0.43, 0.03, 0, 0.8, 0, { c: '#2a2a30', rx: 1.57, s: 18 }));
    w.prop(x, z, 0.5);
  }
  // lampade a cono e una fila di lucine fatate
  for (const [x, z] of [[-8, 1], [0, 0], [7, -3.4]]) {
    k.cyl(0.02, 0.02, 1.3, x, H - 1.3, z, { c: '#2a2426', s: 4 }).cyl(0.1, 0.55, 0.4, x, H - 1.7, z, { c: '#5a3a80', s: 18 }).sph(0.17, x, H - 1.72, z, { c: '#ffe0a0', e: 3, s: 10 });
    w.lamps.push([x, H - 2.4, z, '#ffd49a']);
  }
  for (let i = 0; i < 34; i++) k.sph(0.055, -13 + i * 0.79, 4.75 - Math.abs(Math.sin(i * 0.52)) * 0.42, -Zf + 0.25, { c: ['#e08aff', '#ffe07a', '#8fe0ff'][i % 3], e: 2.6, s: 6 });
  w.lamps.push([7, 2.4, -5.4, '#cfe8d8']);
};

/* ---------- Vedano: la villetta di via Monetti ---------- */
const VILLA = [29.4, 34.2],
  VERSO = Math.atan2(21.5 - 29.4, 25 - 34.2);
const vedano = LAND.vedano;
LAND.vedano = (w, k) => {
  vedano(w, k);
  villetta(w, k, {
    muro: '#f0dfba', tetto: '#b5573a', persiane: '#4a7050', basso: 0, civico: '22', via: 'via Monetti', telaio: '#2f4f86',
    fiori: [['#e0463a', '#f6f0e0', '#f0b0c8'], ['#b070d0', '#f6f0e0', '#ffd050']],
    albero: (kk, r) => {
      latif('#6f9444', '#86a850')(kk, r);
      for (let i = 0; i < 8; i++) kk.sph(0.13, Math.sin(i * 2.4) * 1.3, 2.3 + (i % 4) * 0.4, Math.cos(i * 2.4) * 1.3, { c: '#d83a2a', s: 7, e: 0.1 });
    },
  });
};
// villetta singola con giardino, siepe e cancello: la usano le due famiglie degli sposi
export function villetta(w, k, o) {
  const [gx, gz] = w.S.casa,
    [hx, hz] = VILLA,
    y = w.height(gx, gz);
  k.at(hx, y - 0.2, hz, VERSO, () => {
    const luce = { c: w.Z.day ? '#8fb0c4' : '#ffc878', e: w.Z.day ? 0.1 : 1.3 },
      verde = o.persiane;
    k.box(12.4, 0.6, 8.4, 0, 0, 0, { c: '#a89c8a', p: 1 }).box(12, 6, 8, 0, 0.5, 0, { c: o.muro, ao: 0.2 }).box(12.2, 0.16, 8.2, 0, 3.4, 0, { c: '#fbf4e2' });
    if (o.basso) k.box(12.1, 2.9, 8.1, 0, 0.5, 0, { c: o.basso, p: 1 });
    // tetto a padiglione, con la gronda e il comignolo del camino
    k.box(13.4, 0.22, 9.4, 0, 6.5, 0, { c: '#7a5a40' });
    k.at(0, 6.7, 0, 1.57, () => k.roof(9.6, 2.7, 13.6, 0, 0, 0, { c: o.tetto }));
    k.box(0.9, 3, 0.9, 3.4, 7.2, -0.6, { c: '#b07a5c', p: 1 }).box(1.2, 0.2, 1.2, 3.4, 10.2, -0.6, { c: '#7a5a40' });
    const fin = (x, yy, ww = 1.1, h = 1.45, z = 4.02) => {
      k.box(ww + 0.24, h + 0.24, 0.08, x, yy - 0.12, z, { c: '#fbf4e2' }).box(ww, h, 0.12, x, yy, z, luce).box(0.06, h, 0.16, x, yy, z, { c: '#fbf4e2' });
      for (const s of [-1, 1]) k.box(0.5, h + 0.06, 0.07, x + s * (ww / 2 + 0.34), yy - 0.03, z + 0.05, { c: verde, ry: s * -0.16 });
      k.box(ww + 0.3, 0.2, 0.28, x, yy - 0.34, z + 0.16, { c: '#8a5030' });
      for (let i = 0; i < 5; i++) k.sph(0.13, x - 0.5 + i * 0.25, yy - 0.08, z + 0.18, { c: ['#e0463a', '#f0a0b8', '#e0463a', '#f4f0e0', '#e0463a'][i], s: 6, e: 0.08 });
    };
    for (const x of [-4.2, 4.2]) fin(x, 1.5, 1.5);
    for (const x of [-4.2, 0, 4.2]) fin(x, 4.4);
    // portico con due colonne e la porta di casa
    k.box(3.8, 0.24, 2, 0, 3.3, 5, { c: '#fbf4e2' });
    k.at(0, 3.5, 5, 0, () => k.roof(4.2, 1, 2.3, 0, 0, 0, { c: o.tetto }));
    for (const s of [-1, 1]) k.cyl(0.16, 0.19, 2.8, s * 1.55, 0.5, 5.7, { c: '#fbf4e2', s: 12 }).cyl(0.3, 0.24, 0.42, s * 2.2, 0.3, 5.8, { c: '#b0603f' }).sph(0.42, s * 2.2, 0.95, 5.8, { c: '#4f7a3a', p: 5, s: 9 });
    k.box(3.8, 0.36, 2.2, 0, 0.1, 5, { c: '#c8b898', p: 1 }).box(2.8, 0.2, 0.7, 0, 0.1, 6.3, { c: '#c8b898', p: 1 });
    k.box(1.6, 2.6, 0.12, 0, 0.5, 4.02, { c: '#fbf4e2' }).box(1.24, 2.35, 0.16, 0, 0.5, 4.04, { c: '#6a3c24', p: 2 }).box(0.7, 0.5, 0.2, 0, 2, 4.04, luce).sph(0.06, 0.45, 1.6, 4.16, { c: '#e6c15a', s: 8 });
    k.box(0.24, 0.34, 0.24, 1, 2.5, 4.2, { c: '#ffd890', e: w.Z.day ? 0.2 : 2 });
    // la catasta di legna per il camino, sul fianco
    for (let j = 0; j < 3; j++) for (let i = 0; i < 5 - j; i++) k.cyl(0.17, 0.17, 1, -6.6, 0.4 + j * 0.3, -1.6 + i * 0.36 + j * 0.18, { c: '#8a6238', rz: 1.57, mid: 1, p: 2, s: 9 });
  });
  w.solidi.push([hx, hz, 7]);
  {
    // fumo dal comignolo: il camino è acceso
    const p = V(3.4, 10.4, -0.6).applyAxisAngle(V(0, 1, 0), VERSO);
    fumo(w, hx + p.x, y + p.y, hz + p.z);
  }
  w.lamps.push([24.6, y + 2.8, 28.6, '#ffd08a']);
  // siepe tutt'attorno, aperta sulla piazza
  const verso = Math.atan2(-gx, -gz);
  for (let i = 0; i < 22; i++) {
    const a = (i * TAU) / 22,
      x = gx + Math.sin(a) * 8.2,
      z = gz + Math.cos(a) * 8.2,
      q = Math.abs(((a - verso + Math.PI * 3) % TAU) - Math.PI),
      c = Math.abs(((a - (verso + Math.PI) + Math.PI * 3) % TAU) - Math.PI);
    if (q < 0.75 || c < 0.95 || w.sdf(x, z) < 0.2) continue;
    siepe(w, k, x, z, 2.5, a, 1.25);
  }
  // il cancello col numero civico
  k.at(gx + Math.sin(verso) * 8, y, gz + Math.cos(verso) * 8, verso, () => {
    for (const s of [-1, 1]) {
      k.box(0.7, 1.8, 0.7, s * 2.6, 0, 0, { c: '#c8b898', p: 1 }).box(0.9, 0.16, 0.9, s * 2.6, 1.8, 0, { c: '#a89878' }).sph(0.24, s * 2.6, 2.15, 0, { c: '#ffe0a0', e: w.Z.day ? 0.2 : 1.8, s: 12 });
      // le ante aperte
      k.at(s * 2.2, 0, 0, s * 1.15, () => {
        for (let i = 0; i < 6; i++) k.box(0.05, 1.3 + Math.sin(i * 0.5) * 0.16, 0.05, -s * (0.2 + i * 0.3), 0.08, 0, { c: '#2c3a34' });
        for (const q of [0.2, 1.15]) k.box(1.8, 0.06, 0.06, -s * 0.95, q, 0, { c: '#2c3a34' });
      });
    }
    insegna(w, k, 2.6, 1.15, 0.37, 0.62, 0.42, o.civico, { sfondo: '#f4f0e6', c: o.telaio, telaio: o.telaio, sub: o.via });
    k.box(0.4, 0.3, 0.26, -2.6, 0.95, 0.46, { c: '#b83a2c', p: 4 }).box(0.3, 0.03, 0.04, -2.6, 1.14, 0.6, { c: '#2a1a14' });
  });
  for (const s of [-1, 1]) {
    const x = gx + Math.sin(verso + s * 1.85) * 5.3,
      z = gz + Math.cos(verso + s * 1.85) * 5.3;
    aiuola(w, k, x, z, 3.6, 1.7, o.fiori[s > 0 ? 0 : 1], verso + 1.57);
    w.prop(x, z, 1.4);
  }
  // tavolino, sedie e il melo del giardino
  const tx = gx - 3.2,
    tz = gz + 3.6;
  k.at(tx, y, tz, 0.4, () => {
    k.cyl(0.75, 0.75, 0.06, 0, 0.74, 0, { c: '#f4f0e6', s: 20 }).cyl(0.05, 0.05, 0.74, 0, 0, 0, { c: '#f4f0e6', s: 8 }).cyl(0.3, 0.34, 0.05, 0, 0, 0, { c: '#f4f0e6' }).cyl(0.08, 0.06, 0.16, 0.2, 0.8, 0.1, { c: '#8fb0c4', s: 9 }).sph(0.13, 0.2, 1.02, 0.1, { c: '#f0a0b8', s: 7 });
    for (const a of [0.8, 3.6]) k.at(Math.sin(a) * 1.2, 0, Math.cos(a) * 1.2, a + Math.PI, () => k.box(0.5, 0.05, 0.5, 0, 0.44, 0, { c: '#f4f0e6' }).box(0.5, 0.5, 0.05, 0, 0.49, -0.23, { c: '#f4f0e6' }).box(0.05, 0.44, 0.05, 0.2, 0, 0.2, { c: '#f4f0e6' }).box(0.05, 0.44, 0.05, -0.2, 0, 0.2, { c: '#f4f0e6' }).box(0.05, 0.44, 0.05, 0.2, 0, -0.2, { c: '#f4f0e6' }).box(0.05, 0.44, 0.05, -0.2, 0, -0.2, { c: '#f4f0e6' }));
  });
  w.prop(tx, tz, 1.3);
  k.at(gx + 5.4, y, gz - 3.4, 0, () => {
    o.albero(k, w.r);
  });
  w.prop(gx + 5.4, gz - 3.4, 0.5);
}

/* ---------- Dentro casa: soggiorno col camino ---------- */
LAND.casa_ste = (w, k) => {
  const X = 9.8,
    Zf = 6.4,
    H = 4.7,
    muro = '#f0dcb4',
    legno = '#6a4228';
  w.stanza = [X, Zf, H];
  k.box(X * 2, 0.1, Zf * 2, 0, -0.09, 0, { c: '#a8744a', p: 2, ao: 0 });
  for (let i = 0; i < 20; i++) k.box(0.03, 0.02, Zf * 2, -X + i * 1.03, 0, 0, { c: '#7a4e2e' });
  for (const s of [-1, 1]) {
    k.box(X * 2, H, 0.5, 0, 0, s * (Zf + 0.25), { c: muro, ao: 0.14 }).box(0.5, H, Zf * 2, s * (X + 0.25), 0, 0, { c: muro, ao: 0.14 });
    k.box(X * 2, 0.9, 0.08, 0, 0, s * (Zf - 0.04), { c: '#d8c09a' }).box(X * 2, 0.1, 0.12, 0, 0.9, s * (Zf - 0.05), { c: legno }).box(0.08, 0.9, Zf * 2, s * (X - 0.04), 0, 0, { c: '#d8c09a' }).box(0.12, 0.1, Zf * 2, s * (X - 0.05), 0.9, 0, { c: legno });
  }
  k.box(X * 2 + 1, 0.3, Zf * 2 + 1, 0, H, 0, { c: '#e8d8b8' });
  for (let i = -3; i <= 3; i++) k.box(0.28, 0.32, Zf * 2, i * 2.9, H - 0.32, 0, { c: legno, p: 2 });
  // il camino di pietra
  k.at(0, 0, -Zf, 0, () => {
    k.box(3.6, 0.22, 1.7, 0, 0, 0.7, { c: '#9a8f80', p: 1 });
    for (const s of [-1, 1]) k.box(0.7, 1.9, 1, s * 1.25, 0.2, 0.45, { c: '#b0a290', p: 1 });
    k.box(1.8, 1.7, 0.2, 0, 0.2, 0.06, { c: '#2a2020', p: 1 }).box(3.6, 0.24, 1.3, 0, 1.95, 0.55, { c: legno, p: 2 }).box(2.5, 2.6, 0.9, 0, 2.15, 0.35, { c: '#b0a290', p: 1 });
    for (let i = 0; i < 4; i++) k.cyl(0.1, 0.12, 1.1, (i % 2) * 0.1 - 0.05, 0.32 + (i > 1 ? 0.18 : 0), 0.42 + (i % 2) * 0.22, { c: '#4a2c1a', rz: 1.57, ry: (i - 1.5) * 0.35, mid: 1, s: 8, p: 2 });
    k.sph(0.3, 0, 0.28, 0.5, { c: '#ff7a2a', e: 2.6, ky: 0.35, kx: 1.4, s: 10 });
    // sulla mensola: foto, orologio fermo, candele
    for (const [x, c] of [[-1.35, '#8a5a34'], [-0.85, '#c9a24a'], [1.3, '#8a5a34']]) k.box(0.36, 0.44, 0.05, x, 2.2, 0.7, { c, rx: -0.12 }).box(0.26, 0.34, 0.06, x, 2.25, 0.71, { c: '#e8dcc4', rx: -0.12 }).sph(0.05, x - 0.05, 2.46, 0.76, { c: '#d8a482', s: 8 }).sph(0.05, x + 0.06, 2.45, 0.76, { c: '#e4b492', s: 8 }).box(0.2, 0.1, 0.03, x, 2.29, 0.75, { c: '#5f86b0' });
    w.clock(k, 0.2, 2.55, 0.82, 0.3);
    for (const x of [0.75, 0.95]) k.cyl(0.04, 0.04, 0.24, x, 2.19, 0.75, { c: '#f4ecd8', s: 8 }).sph(0.045, x, 2.49, 0.75, { c: '#ffcf70', e: 3, s: 6, ky: 1.6 });
    k.cyl(0.02, 0.02, 0.9, 1.9, 0.1, 1, { c: '#2a2426', s: 5 }).cyl(0.02, 0.02, 0.9, 2, 0.1, 1.06, { c: '#2a2426', s: 5, rz: 0.1 });
    for (let i = 0; i < 6; i++) k.cyl(0.11, 0.11, 0.7, -2.3 + (i % 3) * 0.24 + (i > 2 ? 0.12 : 0), 0.13 + (i > 2 ? 0.2 : 0), 0.6, { c: '#8a6238', rx: 1.57, mid: 1, s: 8, p: 2 });
  });
  w.prop(0, -Zf + 0.7, 1.5);
  w.prop(-2.1, -Zf + 0.6, 0.6);
  fiamma(w, 0, 0.36, -Zf + 0.5, 0.8);
  w.lamps.push([0, 1.6, -Zf + 1.6, '#ff9a4a']);
  // tappeto, divano e poltrona davanti al fuoco
  k.box(5, 0.03, 3.2, 0, 0.01, -2.7, { c: '#a83a34', ao: 0 }).box(4.5, 0.035, 2.7, 0, 0.012, -2.7, { c: '#e0b878', ao: 0 }).box(4.1, 0.04, 2.3, 0, 0.014, -2.7, { c: '#7a2a30', ao: 0 });
  const divano = (x, z, ry, W, c) => {
    k.at(x, 0, z, ry, () => {
      k.box(W, 0.42, 0.95, 0, 0.08, 0, { c }).box(W, 0.75, 0.25, 0, 0.3, -0.45, { c, rx: -0.1 });
      for (const s of [-1, 1]) k.box(0.24, 0.62, 0.95, s * (W / 2 - 0.05), 0.08, 0, { c });
      for (let i = 0; i < Math.round(W / 0.9); i++) k.box(W / Math.round(W / 0.9) - 0.06, 0.16, 0.72, (i + 0.5) * (W / Math.round(W / 0.9)) - W / 2, 0.48, 0.06, { c: '#e8dcc0' });
    });
  };
  divano(-5.4, -2.7, 1.15, 2.5, '#5a7a68');
  w.prop(-5.4, -2.7, 1.2);
  divano(4.4, -4.3, -0.75, 1.15, '#8a5a3a');
  w.prop(4.4, -4.3, 0.8);
  // tavola lunga, apparecchiata per la domenica
  k.at(5.4, 0, 1.5, 1.57, () => {
    k.box(3.6, 0.09, 1.3, 0, 0.76, 0, { c: '#8a5a34', p: 2 }).box(3.3, 0.02, 1, 0, 0.86, 0, { c: '#f4ecdc' }).box(3.34, 0.018, 0.14, 0, 0.862, 0.44, { c: '#b83a2c' }).box(3.34, 0.018, 0.14, 0, 0.862, -0.44, { c: '#b83a2c' });
    for (const s of [-1, 1]) for (const q of [-1, 1]) k.box(0.12, 0.76, 0.12, s * 1.65, 0, q * 0.5, { c: legno });
    for (let i = 0; i < 4; i++)
      for (const s of [-1, 1]) {
        k.cyl(0.16, 0.13, 0.03, -1.25 + i * 0.83, 0.88, s * 0.36, { c: '#fbf7ee', s: 16 });
        k.at(-1.25 + i * 0.83, 0, s * 1.05, s > 0 ? Math.PI : 0, () => k.box(0.46, 0.06, 0.44, 0, 0.44, 0, { c: '#c8a068', p: 2 }).box(0.46, 0.62, 0.05, 0, 0.5, -0.2, { c: legno }).box(0.05, 0.44, 0.05, 0.19, 0, 0.17, { c: legno }).box(0.05, 0.44, 0.05, -0.19, 0, 0.17, { c: legno }).box(0.05, 0.44, 0.05, 0.19, 0, -0.18, { c: legno }).box(0.05, 0.44, 0.05, -0.19, 0, -0.18, { c: legno }));
      }
    // la teglia di lasagne e una torta
    k.box(0.66, 0.12, 0.42, -0.3, 0.88, 0, { c: '#a85030' }).box(0.58, 0.05, 0.35, -0.3, 0.97, 0, { c: '#e8b860' }).cyl(0.2, 0.2, 0.14, 0.7, 0.88, 0, { c: '#f4e0c0', s: 18 }).cyl(0.2, 0.2, 0.03, 0.7, 1.02, 0, { c: '#d84a5a', s: 18 }).cyl(0.05, 0.07, 0.3, 0.2, 0.88, 0.05, { c: '#3f6a4a', s: 10 });
  });
  for (const z of [0.2, 1.5, 2.8]) w.prop(5.4, z, 1.35);
  k.cyl(0.02, 0.02, 0.9, 5.4, H - 0.9, 1.5, { c: '#2a2426', s: 4 }).cyl(0.16, 0.5, 0.36, 5.4, H - 1.25, 1.5, { c: '#c8503a', s: 18 }).sph(0.14, 5.4, H - 1.25, 1.5, { c: '#ffe0a0', e: 3, s: 10 });
  w.lamps.push([5.4, H - 1.8, 1.5, '#ffd49a'], [-5, 3, 2, '#ffd49a']);
  // finestre sul giardino con le tende
  const fin = (x, z, ry) =>
    k.at(x, 1.35, z, ry, () => {
      k.box(2.3, 1.9, 0.1, 0, -0.1, 0, { c: '#fbf4e2' }).box(2, 1.65, 0.14, 0, 0, 0, { c: '#ffa878', e: 0.8 }).box(0.08, 1.65, 0.2, 0, 0, 0, { c: '#fbf4e2' }).box(2, 0.08, 0.2, 0, 0.8, 0, { c: '#fbf4e2' }).cyl(0.03, 0.03, 3, 0, 1.95, 0.14, { c: legno, rz: 1.57, mid: 1, s: 7 });
      for (const s of [-1, 1]) for (let i = 0; i < 4; i++) k.cyl(0.09, 0.11, 2.1, s * (1 + i * 0.13), -0.15, 0.13, { c: i % 2 ? '#e8d0a8' : '#f4e4c4', s: 7 });
    });
  fin(-X + 0.06, 1.4, 1.57);
  fin(-X + 0.06, -3.4, 1.57);
  fin(-4.6, Zf - 0.06, Math.PI);
  // porta d'ingresso
  k.box(1.9, 2.9, 0.1, 0, 0, Zf - 0.05, { c: '#fbf4e2' }).box(1.5, 2.65, 0.16, 0, 0, Zf - 0.07, { c: legno, p: 2 }).box(0.9, 0.7, 0.2, 0, 1.6, Zf - 0.07, { c: '#ffa878', e: 0.8 });
  // credenza, quadri e libreria
  k.at(X - 0.5, 0, -3.2, -1.57, () => {
    k.box(2.6, 0.95, 0.7, 0, 0, 0, { c: '#7a4e2e', p: 2 }).box(2.7, 0.08, 0.8, 0, 0.95, 0, { c: legno }).box(2.4, 1.6, 0.4, 0, 1.03, -0.12, { c: '#7a4e2e', p: 2 }).box(2.1, 1.35, 0.1, 0, 1.13, 0.08, { c: '#ffe0b0', e: 0.35 });
    for (let j = 0; j < 2; j++) for (let i = 0; i < 6; i++) k.cyl(0.13, 0.13, 0.03, -0.85 + i * 0.34, 1.32 + j * 0.62, 0.15, { c: i % 2 ? '#8fb0d8' : '#fbf7ee', rx: 1.4, mid: 1, s: 14 });
  });
  w.prop(X - 0.6, -3.2, 1.2);
  k.at(-3.6, 0, -Zf + 0.35, 0, () => {
    k.box(1.7, 3.2, 0.5, 0, 0, 0, { c: '#6a4228', p: 2 });
    for (let q = 0; q < 4; q++) for (let b = 0; b < 8; b++) k.box(0.14, 0.44 + w.r() * 0.14, 0.3, -0.64 + b * 0.18, 0.16 + q * 0.77, 0.16, { c: w.r.pick(['#8a2f2a', '#2f5a48', '#33458a', '#b8862f', '#6a3f7a', '#d8c8a0']) });
  });
  w.prop(-3.6, -Zf + 0.5, 1);
  for (const [x, yy, W2, H2, c] of [[3.4, 2.5, 1.3, 1, '#7a9ab8'], [-6.6, 2.4, 1.5, 1.05, '#88a868']])
    k.box(W2 + 0.2, H2 + 0.2, 0.07, x, yy - 0.1, -Zf + 0.04, { c: '#c9a24a' }).box(W2, H2, 0.09, x, yy, -Zf + 0.05, { c }).box(W2, H2 * 0.4, 0.1, x, yy, -Zf + 0.05, { c: '#5a7a48' }).sph(H2 * 0.24, x + W2 * 0.2, yy + H2 * 0.64, -Zf + 0.1, { c: '#ffd890', kz: 0.1, e: 0.4 });
};

/* ---------- Jerago: Smoke One, la cartoleria degli zii ---------- */
const jerago = LAND.jerago;
LAND.jerago = (w, k) => {
  jerago(w, k);
  k.at(-36.4, -0.2, -6, 1.57, () => {
    casa(w, k, 12, 9, 7.4, { ...HOUSES.jerago, wall: ['#efe0c0'], legno: 0, sasso: 0, port: 0, cotto: 0, fiori: 1 });
    // la vetrina a piano terra
    const luce = { c: '#f0c488', e: w.Z.day ? 0.2 : 0.42 },
      blu = '#234a8a';
    k.box(11.4, 3.3, 0.5, 0, 0, 4.7, { c: blu, p: 2 });
    for (const s of [-1, 1]) k.box(3.6, 2.1, 0.3, s * 3.4, 0.75, 4.86, luce).box(3.8, 0.14, 0.7, s * 3.4, 0.62, 4.95, { c: '#f4e8cc' });
    k.box(1.7, 2.7, 0.3, 0, 0, 4.86, { c: '#f4e8cc' }).box(1.4, 2.5, 0.34, 0, 0, 4.88, { c: '#3a68b0', p: 2 }).box(1, 1.5, 0.38, 0, 0.8, 4.88, luce);
    // quaderni, matite e scatole in mostra
    for (let i = 0; i < 9; i++) k.box(0.28, 0.4, 0.05, 2 + i * 0.34, 0.78, 5.12, { c: ['#d8402a', '#3f9a5a', '#e8b030', '#3a78c0', '#a85ac0'][i % 5], rx: -0.12, ry: (i % 3) * 0.1 - 0.1 });
    for (let i = 0; i < 8; i++) k.cyl(0.028, 0.028, 0.62, -4.8 + i * 0.16, 0.86, 5.08, { c: ['#e8b030', '#d8402a', '#3a78c0', '#3f9a5a'][i % 4], s: 6, rz: (i % 3) * 0.12 - 0.12 }).cyl(0, 0.028, 0.07, -4.8 + i * 0.16, 1.46, 5.08, { c: '#f0dcb8', s: 6 });
    for (let i = 0; i < 5; i++) k.box(0.36, 0.24, 0.24, -3.2 + i * 0.42, 0.78, 5.06, { c: i % 2 ? '#8a5a34' : '#c89a5a' });
    // tende a righe, insegna e la T dei tabacchi
    for (let i = 0; i < 12; i++) k.box(0.95, 0.07, 1.5, -5.2 + i * 0.95, 3.15, 5.5, { c: i % 2 ? '#f4e8cc' : '#c0392b', rx: 0.34 });
    k.box(8.3, 1.55, 1, 0, 3.38, 5.02, { c: '#1c3a72', p: 2 });
    insegna(w, k, 0, 4.15, 5.62, 8, 1.35, 'SMOKE ONE', { sfondo: '#1c3a72', c: '#ffe9b0', sub: 'cartoleria · tabaccheria', luce: w.Z.day ? '#f0ece4' : '#fff4e4' });
    k.at(5.9, 4.2, 5.4, 1.57, () => k.box(0.1, 0.1, 1.2, 0, 1.3, -0.2, { c: '#2a2426' }).box(1.05, 1.35, 0.14, 0, 0, 0.1, { c: '#1c3a72' }).box(0.7, 0.18, 0.2, 0, 0.98, 0.1, { c: '#ffffff', e: 0.8 }).box(0.2, 0.85, 0.2, 0, 0.18, 0.1, { c: '#ffffff', e: 0.8 }));
    // una matita gigante appesa in facciata
    k.at(-5.2, 5.9, 4.9, 0, () => k.cyl(0.24, 0.24, 2.6, 0, 0, 0, { c: '#e8b030', s: 6, mid: 1 }).cyl(0.24, 0.02, 0.6, 0, -1.6, 0, { c: '#f0dcb8', s: 6, mid: 1 }).cyl(0.08, 0.01, 0.2, 0, -1.82, 0, { c: '#2a2426', s: 6, mid: 1 }).cyl(0.25, 0.25, 0.22, 0, 1.4, 0, { c: '#c8ccd0', s: 12, mid: 1 }).cyl(0.23, 0.23, 0.3, 0, 1.64, 0, { c: '#e88a9a', s: 12, mid: 1 }), 0, 0.5);
  });
  w.solidi.push([-37, -6, 8]);
  w.lamps.push([-29.6, 2.6, -6, '#ffd89a']);
  // l'espositore delle cartoline
  k.at(-27.4, 0, -11.4, 1.4, () => {
    k.cyl(0.03, 0.03, 1.8, 0, 0, 0, { c: '#8a929a', s: 7 }).cyl(0.3, 0.36, 0.06, 0, 0, 0, { c: '#5a5f64', s: 14 });
    for (let q = 0; q < 4; q++) k.at(0, 0, 0, (q * Math.PI) / 2, () => { for (let i = 0; i < 4; i++) k.box(0.3, 0.2, 0.02, 0, 0.62 + i * 0.29, 0.22, { c: ['#7ab0d8', '#e0a878', '#8ab870', '#d88aa0'][(i + q) % 4], rx: -0.15 }); });
  });
  w.prop(-27.4, -11.4, 0.5);
};
