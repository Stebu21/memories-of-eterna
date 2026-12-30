// Cavalli, biciclette, motorini, il Bisonte e la barca: come sono fatti, come si guidano, chi ci sale.
import { THREE, angDiff, clamp, damp, dampAng, dist2, lerp } from './core.js';
import { ANIM, ARMI, Kit, MODELS, Rig, build } from './models.js';
import { FOES, HEROES } from './data.js';
import { LOOKS } from './personaggi.js';
import { MOLI } from './provincia.js';
import * as snd from './audio.js';
import { UI } from './ui.js';
import { scontro } from './turni.js';

const S = Math.sin,
  V = new THREE.Vector3();

/* ---------- Che cosa si guida ---------- */
// v velocita', su/fuori quanto rende su strada e nei campi, gira prontezza dello sterzo, sella posto di chi guida
export const MEZZI = {
  cavallo: {
    n: 'Cavalli', uno: 'cavallo', d: 'Vanno bene dappertutto: strade, prati e boschi. Spazio per saltare.', come: 'Aspettano nel chiostro del Lazzaretto, a Vedano. Oppure li presta Agnese, alla Cascina dei Cavalli',
    si: f => f.cav_cavallo, v: 12, su: 1, fuori: 1, gira: 4.6, acc: 2.2, r: 0.7, sella: [0, 1.56, -0.08], st: 'sella', testa: 2.75, dist: 1.6, salto: 4.6,
    gatti: [[0.02, 1.53, -0.52], [0.0, 1.56, 0.4]], cane: [0, 1.55, 0.36], colpo: 0.7,
  },
  bici: {
    n: 'Biciclette', uno: 'bicicletta', d: 'Leggere e agili. Volano sulle strade, faticano nei campi. Spazio per un saltello.', come: 'Le hanno rimesse a nuovo Pasq e Laura, a Castiglione. Oppure le presta il postino, a posta consegnata',
    si: f => f.cav_bici, v: 11.5, su: 1.12, fuori: 0.72, gira: 5.4, acc: 2.6, r: 0.5, sella: [0, 0.98, -0.3], st: 'bici', testa: 1.95, dist: 1, salto: 3.2,
    gatti: [[0, 0.86, 0.66], [0, 0.82, -0.66]], cane: [0, 0.86, 0.66], colpo: 0,
  },
  scopa: {
    n: 'Scope volanti', uno: 'scopa', d: 'Una a testa, dalla rastrelliera di Sofia. Filano a un metro da terra, e l’erba non le rallenta. Spazio per un volteggio.', come: 'Le porta Sofia, quando arriva da Samarate',
    si: f => f.cav_scopa && !f.strega, v: 13.5, su: 1, fuori: 1, gira: 5.2, acc: 2.4, r: 0.5, sella: [0, 1.36, -0.1], st: 'sella', testa: 2.6, dist: 1.5, salto: 6.2,
    gatti: [[0, 1.4, -0.62], [0, 1.4, 0.52]], cane: [0, 1.4, 0.5], colpo: 0.4,
  },
  moto: {
    n: 'Motorini', uno: 'motorino', d: 'I motorini delle Officine Scavello: i più svelti su strada, meno contenti sull’erba.', come: 'Li prepara Vero, quando il Bisonte torna in sé',
    si: f => f.bisonte_ok, v: 14.5, su: 1.1, fuori: 0.7, gira: 3.8, acc: 2, r: 0.55, sella: [0, 0.8, -0.3], st: 'moto', testa: 1.85, dist: 1.3, salto: 3,
    gatti: [[0, 0.42, 0.2], [0, 0.86, -0.72]], cane: [0, 0.42, 0.2], colpo: 0.5,
  },
  bisonte: {
    n: 'Il Bisonte', uno: 'Bisonte', d: 'Il carro attrezzi di Vero, con tutta la squadra a bordo. Chi si mette in mezzo vola via. Spazio per il clacson.', come: 'Vero vi dà le chiavi quando la mappa di Ste e Mirk funziona',
    si: f => f.mappa_ok, v: 18, su: 1.05, fuori: 0.82, gira: 2.6, acc: 1.3, r: 1.45, dentro: 1, testa: 3.1, dist: 4,
    gatti: [[0.5, 1.17, -1.15], [-0.42, 1.33, -0.6]], cane: [0.1, 0.93, -0.72], colpo: 2.2,
  },
  drago: {
    n: 'Il Drago d’Acciaio', uno: 'Drago', d: 'Vola alto con tutta la squadra in groppa: sopra i nemici, l’acqua, i boschi e i tetti. Da fermo si posa, se sotto c’è posto. Spazio per il ruggito.', come: 'Lo rimettono in sesto Vero e Sofia, alle officine di Samarate',
    si: f => f.cav_drago && !f.strega, v: 20, su: 1, fuori: 1, gira: 2.8, acc: 1.4, r: 1.45, sella: [0, 1.42, 0.34], st: 'sella', testa: 3.9, dist: 5.2, vola: 11,
    posti: [[0, 1.42, -0.04, 0], [0, 1.42, -0.42, 0], [0, 1.42, -0.8, 0]], gatti: [[0.17, 1.66, 0.62], [-0.02, 1.1, -1.12]], cane: [-0.2, 1.6, 0.66], colpo: 0,
  },
  barca: {
    n: 'Barche', uno: 'barca', d: 'Per il Lago di Varese e l’Isolino. Si prendono e si lasciano ai moli.', come: 'Ormeggiate ai tre moli del lago',
    si: () => true, v: 6.4, su: 1, fuori: 1, gira: 1.5, acc: 0.9, r: 0.9, sella: [0, 0.5, -0.05], st: 'remi', testa: 1.7, dist: 2.4, acqua: 1,
    gatti: [[0.12, 0.5, 1.55], [-0.12, 0.62, -1.75]], cane: [0.05, 0.3, 0.95], colpo: 0,
  },
};
const MANTI = {
  ste: { coat: '#e9e7ee', trim: '#b9c0dc', manto: '#2a2f58' },
  riki: { coat: '#2b2628', trim: '#120f10', manto: '#8c1f24' },
  fabri: { coat: '#8a5432', trim: '#2a1a12', manto: '#2c5a34' },
  mirko: { coat: '#9a9ea8', trim: '#5a606c', manto: '#ff8a2a', macchie: 1 },
  pasq: { coat: '#5a3a28', trim: '#e6d6b8', manto: '#efe9dc' },
  elly: { coat: '#c89a62', trim: '#f2e6cc', manto: '#3fae6a' },
  vero: { coat: '#3a2a3c', trim: '#c07aff', manto: '#6f3a96' },
  sofy: { coat: '#2a2428', trim: '#e09a60', manto: '#1d4a44' },
};
export const manto = h => ({ kind: 'cavallo', mod: 'b_cavallo_' + (MANTI[h] ? h : 'fabri'), ...(MANTI[h] || MANTI.fabri) });
const mezzo = (k, h) =>
  k === 'cavallo' ? manto(h) : k === 'bici' || k === 'moto' ? { kind: k, coat: HEROES[h]?.c || '#3a86d8', trim: '#e8e4dc' } : k === 'bisonte' ? { ...LOOKS.bisonte, h: 1.5 } : k === 'scopa' ? { kind: 'scopa', coat: HEROES[h]?.c || '#5affc8' } : k === 'drago' ? { ...FOES.boss_drago_acciaio.m, mod: 'b_drago_sella', h: 1.6, sella: 1, luce: '#5affa0' } : { kind: 'barca', coat: '#3a6a8a', trim: '#e8dcc0' };

/* ---------- Modelli ---------- */
const reg = (id, make, anim) => ((MODELS[id] = make), (ANIM[id] = anim));
reg(
  'cavallo',
  o => {
    const k = new Kit(),
      c = o.coat,
      d = o.trim,
      B = [
        [-1, 0, 0, 0],
        [0, 0, 1.15, 0],
        [1, 0, 1.34, 0.55],
        [2, 0, 1.98, 0.98],
        [1, 0, 1.4, -0.78],
        [4, 0, 1.1, -0.98],
        [1, 0.18, 1.08, 0.5],
        [6, 0.18, 0.56, 0.5],
        [1, -0.18, 1.08, 0.5],
        [8, -0.18, 0.56, 0.5],
        [1, 0.19, 1.1, -0.52],
        [10, 0.19, 0.6, -0.6],
        [1, -0.19, 1.1, -0.52],
        [12, -0.19, 0.6, -0.6],
      ];
    k.b(1, () => {
      k.sph(0.37, 0, 1.2, 0.36, { c, kz: 1.15, ky: 1.02, s: 16 }).sph(0.36, 0, 1.17, -0.05, { c, kz: 1.4, ky: 0.95, s: 16 }).sph(0.4, 0, 1.22, -0.5, { c, kz: 1.02, ky: 0.98, s: 16 });
      if (o.macchie) for (let i = 0; i < 9; i++) k.sph(0.06 + (i % 3) * 0.02, (i % 2 ? 1 : -1) * 0.36, 1.1 + ((i * 7) % 5) * 0.06, -0.7 + i * 0.09, { c: '#d8dce4', kx: 0.35, s: 8, ni: 1 });
      // coperta, sella e staffe
      k.box(0.78, 0.05, 0.86, 0, 1.52, -0.08, { c: o.manto, p: 2 });
      for (const s of [-1, 1]) {
        k.box(0.05, 0.5, 0.84, s * 0.375, 1.06, -0.08, { c: o.manto, rz: s * -0.06 }).box(0.06, 0.05, 0.86, s * 0.39, 1.06, -0.08, { c: '#e6c15a' });
        k.box(0.03, 0.55, 0.05, s * 0.43, 0.78, 0.08, { c: '#4a2c1a' }).tor(0.075, 0.016, s * 0.44, 0.72, 0.08, { c: '#b8c0c8', s: 12, ry: 1.57 });
      }
      k.sph(0.24, 0, 1.52, -0.08, { c: '#6a3a20', ky: 0.4, kz: 1.25, p: 2 }).cyl(0.05, 0.1, 0.16, 0, 1.58, 0.2, { c: '#6a3a20' }).box(0.4, 0.17, 0.07, 0, 1.55, -0.36, { c: '#6a3a20', rx: -0.3 });
      k.tor(0.385, 0.022, 0, 1.17, 0.2, { c: '#4a2c1a', s: 22 });
    });
    k.b(2, () => {
      k.cyl(0.15, 0.27, 0.86, 0, 1.64, 0.72, { c, rx: 0.62, mid: 1, s: 14 });
      for (let i = 0; i < 7; i++) k.box(0.07, 0.2, 0.16, 0, 1.42 + i * 0.1, 0.36 + i * 0.075, { c: d, rx: 0.62 + (i % 2) * 0.12 });
      for (const s of [-1, 1]) k.cyl(0.012, 0.012, 1.02, s * 0.17, 1.7, 0.64, { c: '#4a2c1a', rx: 1.1, mid: 1, s: 5 });
    });
    k.b(3, () => {
      k.sph(0.17, 0, 2.02, 1.02, { c, kz: 1.12, s: 14 }).cyl(0.095, 0.14, 0.42, 0, 1.88, 1.22, { c, rx: 2.15, mid: 1, s: 12 }).sph(0.1, 0, 1.76, 1.4, { c: o.coat === '#2b2628' ? '#3c3436' : d, s: 12, kz: 1.05 });
      for (const s of [-1, 1]) {
        k.cyl(0.004, 0.05, 0.19, s * 0.085, 2.14, 0.96, { c, rz: s * -0.18, rx: 0.1, s: 6 }).sph(0.034, s * 0.142, 2.02, 1.12, { c: '#161214', s: 10, ni: 1 }).sph(0.011, s * 0.168, 2.035, 1.13, { c: '#ffffff', s: 6, e: 0.6, ni: 1 }).sph(0.018, s * 0.05, 1.76, 1.49, { c: '#161214', s: 6, ni: 1 });
        k.box(0.012, 0.03, 0.34, s * 0.128, 1.88, 1.2, { c: '#4a2c1a', rx: 0.62 });
      }
      k.tor(0.125, 0.014, 0, 1.84, 1.28, { c: '#4a2c1a', rx: 0.56, s: 16 }).box(0.09, 0.05, 0.26, 0, 2.17, 0.98, { c: d, rx: 0.3 }).box(0.08, 0.2, 0.05, 0, 2.0, 1.16, { c: d, rx: -0.55 });
    });
    k.b(4, () => k.sph(0.1, 0, 1.38, -0.86, { c: d, ky: 1.4 }).cyl(0.1, 0.07, 0.42, 0, 1.02, -0.95, { c: d, rx: 0.32, s: 9 }));
    k.b(5, () => k.cyl(0.1, 0.02, 0.62, 0, 0.5, -1.06, { c: d, rx: 0.12, s: 9 }));
    for (const [b, x, z, an] of [
      [6, 0.18, 0.5, 1],
      [8, -0.18, 0.5, 1],
      [10, 0.19, -0.52, 0],
      [12, -0.19, -0.52, 0],
    ]) {
      const q = an ? 0 : -0.08;
      k.b(b, () => k.cyl(an ? 0.135 : 0.19, 0.078, 0.56, x, 0.56, z + q / 2, { c, rx: an ? 0 : 0.15, s: 11 }).sph(0.085, x, 0.56, z + q, { c, s: 9 }));
      k.b(b + 1, () => {
        k.cyl(0.068, 0.052, 0.42, x, 0.14, z + q, { c: an || o.macchie ? c : d, s: 9 }).sph(0.066, x, 0.15, z + q, { c: d, s: 8 }).cyl(0.062, 0.088, 0.13, x, 0, z + q + 0.02, { c: '#2a2422', s: 10 });
      });
    }
    return new Rig(k, B, 'cavallo', { ...o, handBone: 3, scale: o.h || 1, bound: 2.6 });
  },
  (r, s) => {
    const { dt, sp = 0, alz = 0 } = s,
      t = r.t,
      mv = clamp(sp / 1.2),
      g = clamp((sp - 5.5) / 4);
    r.ph += dt * (sp > 0.1 ? 2.4 + sp * (0.98 - g * 0.12) : 0);
    const p = r.ph,
      a = mv * (0.4 + g * 0.42),
      zampa = (i, f, an) => {
        const c = S(p + f);
        r.set(i, -c * a + (alz > 0.05 ? (an ? -0.7 : 0.5) : 0));
        r.set(i + 1, (an ? 1 : -0.4) * Math.max(0, S(p + f + 1.7)) * a * 1.5 + (alz > 0.05 ? (an ? 1.2 : 0.4) : 0) + (an ? 0 : Math.max(0, -c) * a * 0.5));
      };
    // al trotto in diagonale, al galoppo prima dietro e poi davanti
    zampa(6, 0, 1);
    zampa(8, lerp(Math.PI, 0.55, g), 1);
    zampa(10, lerp(Math.PI, 2.5, g), 0);
    zampa(12, lerp(0, 3.0, g), 0);
    const b = S(p * (g > 0.5 ? 1 : 2));
    r.set(1, g * S(p + 0.6) * 0.09 - clamp(alz) * 0.12);
    r.set(2, 0.05 + g * 0.3 - g * S(p + 0.6) * 0.14 + S(t * 0.7) * 0.05 * (1 - mv), S(t * 0.43) * 0.18 * (1 - mv));
    r.set(3, 0.1 - g * 0.2 + S(t * 0.7 + 1) * 0.06 + (s.bruca ? 0 : 0), S(t * 0.43 + 0.6) * 0.15 * (1 - mv));
    if (s.st === 'bruca') {
      // testa giù, a brucare
      r.set(2, 1.15 + S(t * 0.6) * 0.05, S(t * 0.3) * 0.2);
      r.set(3, 0.35 + S(t * 3.4) * 0.05);
    }
    r.set(4, g * 0.75 + S(t * 1.3) * 0.06, S(t * 1.7) * 0.16);
    r.set(5, g * 0.4 + S(t * 1.3 - 0.7) * 0.1, S(t * 1.7 - 0.8) * 0.24);
    r.bob = Math.abs(b) * (0.035 * mv + 0.075 * g);
    r.apply(16, dt);
    r.inner.position.y = r.bob;
  },
);
const ruota = (k, R, y, z, o = {}) => {
  k.tor(R, o.t || 0.035, 0, y, z, { c: '#1f1e22', ry: 1.57, s: 26 }).tor(R * 0.9, 0.014, 0, y, z, { c: '#c8ccd0', ry: 1.57, s: 26 }).cyl(0.035, 0.035, o.m || 0.1, 0, y, z, { c: '#8a9096', rz: 1.57, mid: 1, s: 8 });
  for (let i = 0; i < (o.n || 7); i++) k.at(0, y, z, 0, () => k.box(0.012, R * 1.8, 0.012, 0, -R * 0.9, 0, { c: '#b8bcc4', ni: 1 }), (i * Math.PI) / (o.n || 7));
};
const tubo = (k, x0, y0, z0, x1, y1, z1, r, c) => {
  const dx = x1 - x0,
    dy = y1 - y0,
    dz = z1 - z0,
    l = Math.hypot(dx, dy, dz);
  // tutti i tubi stanno (quasi) nel piano YZ
  k.cyl(r, r, l, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, { c, mid: 1, s: 8, rx: Math.atan2(dz, dy), rz: Math.abs(dx) > 0.001 ? -Math.atan2(dx, Math.hypot(dy, dz)) : 0 });
};
reg(
  'bici',
  o => {
    const k = new Kit(),
      c = o.coat,
      B = [
        [-1, 0, 0, 0],
        [0, 0, 0.5, 0],
        [1, 0, 0.36, 0.58],
        [1, 0, 0.36, -0.56],
        [1, 0, 0.36, -0.06],
      ];
    k.b(1, () => {
      const T = [
        [-0.06, 0.36, -0.24, 0.86],
        [-0.06, 0.36, 0.44, 0.82],
        [-0.2, 0.78, 0.42, 0.9],
      ];
      for (const [z0, y0, z1, y1] of T) tubo(k, 0, y0, z0, 0, y1, z1, 0.026, c);
      for (const s of [-1, 1]) {
        tubo(k, s * 0.05, 0.36, -0.06, s * 0.05, 0.36, -0.56, 0.014, c);
        tubo(k, s * 0.05, 0.36, -0.56, s * 0.03, 0.8, -0.22, 0.014, c);
        tubo(k, s * 0.05, 0.36, 0.58, s * 0.04, 0.78, 0.45, 0.018, c);
        k.cyl(0.017, 0.017, 0.24, s * 0.17, 1.06, 0.36, { c: '#b8bcc4', rz: 1.57, ry: s * 0.45, mid: 1, s: 7 }).cyl(0.024, 0.024, 0.12, s * 0.3, 1.06, 0.28, { c: '#4a2c1a', rx: 1.57, mid: 1, s: 8 });
      }
      tubo(k, 0, 0.8, 0.45, 0, 1.06, 0.38, 0.022, '#b8bcc4');
      tubo(k, 0, 0.84, -0.23, 0, 0.94, -0.26, 0.02, '#b8bcc4');
      k.sph(0.11, 0, 0.96, -0.3, { c: '#4a2c1a', ky: 0.4, kz: 1.35, s: 12 }).cyl(0.05, 0.06, 0.09, 0, 0.98, 0.52, { c: '#f4ecd0', rx: 1.4, mid: 1, e: 0.9, s: 10 });
      // parafanghi, cestino davanti e portapacchi dietro: il posto dei gatti
      k.tor(0.41, 0.025, 0, 0.36, 0.58, { c, ry: -1.57, arc: 2, s: 16 }).tor(0.41, 0.025, 0, 0.36, -0.56, { c, ry: 1.57, arc: 2.4, s: 16 });
      k.box(0.4, 0.03, 0.3, 0, 0.84, 0.68, { c: '#a87a44', p: 2 });
      for (const s of [-1, 1]) k.box(0.025, 0.2, 0.3, s * 0.2, 0.84, 0.68, { c: '#b88a50', p: 2 }).box(0.4, 0.2, 0.025, 0, 0.84, 0.68 + s * 0.15, { c: '#b88a50', p: 2 });
      k.box(0.24, 0.03, 0.42, 0, 0.79, -0.66, { c: '#8a9096' }).box(0.03, 0.05, 0.03, 0, 0.7, -0.98, { c: '#e0301c', e: 1 });
    });
    k.b(2, () => ruota(k, 0.36, 0.36, 0.58));
    k.b(3, () => ruota(k, 0.36, 0.36, -0.56));
    k.b(4, () => {
      k.tor(0.09, 0.016, 0.06, 0.36, -0.06, { c: '#b8bcc4', ry: 1.57, s: 16 });
      for (const s of [-1, 1]) k.box(0.02, 0.17, 0.025, s * 0.09, s > 0 ? 0.36 : 0.19, -0.06, { c: '#8a9096' }).box(0.1, 0.025, 0.08, s * 0.15, 0.36 + s * 0.17, -0.06, { c: '#1f1e22' });
    });
    return new Rig(k, B, 'bici', { ...o, scale: 1, bound: 1.6 });
  },
  (r, s) => {
    const { dt, sp = 0 } = s;
    r.ph += (dt * sp) / 0.36;
    // un giro di pedali ogni tre della ruota
    r.b[2].rotation.x = r.b[3].rotation.x = r.ph;
    r.b[4].rotation.x = r.pedali = r.ph * 0.34;
    r.bob = 0;
  },
);
// la scopa di Sofia: sospesa a un metro da terra, con la lanterna del colore di chi la cavalca
reg(
  'scopa',
  o => {
    const k = new Kit();
    k.b(1, () => k.at(0, 1.36, 0.1, 0, () => ARMI.scopa(k, 0, o.coat), 1.5708));
    return new Rig(k, [[-1, 0, 0, 0], [0, 0, 1, 0]], 'scopa', { ...o, scale: 1, bound: 1.6 });
  },
  (r, s) => {
    r.bob = S(r.t * 2.1) * 0.06 + 0.04;
    r.inner.position.y = r.bob;
  },
);
reg(
  'moto',
  o => {
    const k = new Kit(),
      c = o.coat,
      P = { p: 4 },
      B = [
        [-1, 0, 0, 0],
        [0, 0, 0.4, 0],
        [1, 0, 0.24, 0.62],
        [1, 0, 0.24, -0.58],
      ];
    k.b(1, () => {
      // scudo, pedana e carena
      k.box(0.46, 0.05, 0.62, 0, 0.3, 0.12, { c: '#3a3f46', p: 2 }).box(0.5, 0.62, 0.07, 0, 0.32, 0.46, { c, rx: -0.28, ...P }).sph(0.25, 0, 0.88, 0.36, { c, ky: 0.55, kz: 0.4 });
      k.sph(0.3, 0, 0.46, -0.46, { c, kx: 0.78, ky: 0.82, kz: 1.35, s: 16 }).box(0.34, 0.3, 0.36, 0, 0.3, -0.24, { c, ...P }).box(0.36, 0.05, 0.4, 0, 0.34, -0.85, { c: o.trim });
      k.box(0.32, 0.11, 0.66, 0, 0.7, -0.38, { c: '#3a2418' }).sph(0.17, 0, 0.76, -0.12, { c: '#3a2418', ky: 0.4 });
      // manubrio, faro, specchietti
      k.cyl(0.03, 0.03, 0.34, 0, 0.8, 0.41, { c: '#c4ccd0', rx: -0.28, s: 8 }).sph(0.12, 0, 1.08, 0.4, { c, ky: 0.8 }).cyl(0.075, 0.075, 0.06, 0, 1.08, 0.5, { c: '#fff2c8', rx: 1.57, mid: 1, e: 1.6, s: 16 });
      for (const s of [-1, 1]) k.cyl(0.018, 0.018, 0.24, s * 0.17, 1.1, 0.36, { c: '#c4ccd0', rz: 1.57, mid: 1, s: 7 }).cyl(0.027, 0.027, 0.12, s * 0.3, 1.1, 0.35, { c: '#1f1e22', rz: 1.57, mid: 1, s: 8 }).cyl(0.008, 0.008, 0.18, s * 0.22, 1.12, 0.36, { c: '#c4ccd0', rz: s * -0.5, s: 5 }).cyl(0.05, 0.05, 0.015, s * 0.27, 1.3, 0.36, { c: '#a8d0e0', rx: 1.57, mid: 1, s: 12, e: 0.2 });
      k.box(0.12, 0.05, 0.03, 0, 0.6, -0.87, { c: '#e0301c', e: 1.4 }).cyl(0.035, 0.03, 0.34, 0.2, 0.22, -0.62, { c: '#a8b0b4', rx: 1.5, mid: 1, s: 9, ...P });
      // portapacchi
      k.box(0.32, 0.03, 0.3, 0, 0.82, -0.76, { c: '#c4ccd0' });
      for (const s of [-1, 1]) k.box(0.02, 0.2, 0.02, s * 0.13, 0.63, -0.72, { c: '#c4ccd0' });
      k.sph(0.2, 0, 0.3, 0.62, { c, kx: 0.7, ky: 1, kz: 1.35 });
    });
    k.b(2, () => k.cyl(0.24, 0.24, 0.13, 0, 0.24, 0.62, { c: '#1f1e22', rz: 1.57, mid: 1, s: 20 }).cyl(0.14, 0.14, 0.15, 0, 0.24, 0.62, { c: '#e8e4dc', rz: 1.57, mid: 1, s: 6 }));
    k.b(3, () => k.cyl(0.24, 0.24, 0.13, 0, 0.24, -0.58, { c: '#1f1e22', rz: 1.57, mid: 1, s: 20 }).cyl(0.14, 0.14, 0.15, 0, 0.24, -0.58, { c: '#e8e4dc', rz: 1.57, mid: 1, s: 6 }));
    return new Rig(k, B, 'moto', { ...o, scale: 1.08, bound: 1.7 });
  },
  (r, s) => {
    const { dt, sp = 0 } = s;
    r.ph += (dt * sp) / 0.26;
    r.b[2].rotation.x = r.b[3].rotation.x = r.ph;
    r.b[1].rotation.x = S(r.t * 43) * 0.004;
    r.bob = S(r.t * 39) * 0.004;
  },
);
reg(
  'barca',
  o => {
    const k = new Kit(),
      L = '#8a6240',
      B = [
        [-1, 0, 0, 0],
        [0, 0, 0.2, 0],
        [1, 0.68, 0.62, 0.15],
        [1, -0.68, 0.62, 0.15],
      ];
    k.b(1, () => {
      // fasciame: tavole che si stringono a prua e a poppa
      const lar = z => 0.72 * Math.sqrt(Math.max(0.02, 1 - ((z - 0.05) / 2.35) ** 2));
      for (let i = 0; i < 12; i++) {
        const z0 = -2.05 + i * 0.345,
          z1 = z0 + 0.345,
          a = lar(z0),
          b = lar(z1),
          m = (a + b) / 2,
          zm = (z0 + z1) / 2,
          su = Math.abs(zm) > 1.4 ? (Math.abs(zm) - 1.4) * 0.32 : 0;
        k.box(m * 1.7, 0.07, 0.36, 0, 0.1 + su * 0.6, zm, { c: L, p: 2 });
        for (const s of [-1, 1]) {
          const ry = s * Math.atan2(b - a, 0.345);
          k.box(0.06, 0.26, 0.38, s * m * 0.93, 0.14 + su, zm, { c: o.coat, p: 2, ry, rz: s * -0.3 }).box(0.06, 0.22, 0.38, s * (m + 0.03), 0.36 + su, zm, { c: o.coat, p: 2, ry, rz: s * -0.14 }).box(0.12, 0.05, 0.39, s * (m + 0.05), 0.57 + su, zm, { c: o.trim, ry });
        }
      }
      for (const [z, w] of [[-0.05, 1.36], [1.05, 1.16], [-1.15, 1.16]]) k.box(w, 0.06, 0.32, 0, 0.42, z, { c: '#a87a4a', p: 2 });
      k.cyl(0.04, 0.05, 0.6, 0, 0.7, 2.08, { c: '#4a3222', s: 7 }).sph(0.1, 0, 1.32, 2.08, { c: '#ffc060', e: 1.8, s: 10 }).tor(0.14, 0.035, 0.3, 0.25, -1.6, { c: '#d8c8a0', rx: 1.57, s: 14 });
      for (const s of [-1, 1]) k.tor(0.05, 0.018, s * 0.74, 0.64, 0.15, { c: '#8a9096', s: 10 });
    });
    for (const [b, s] of [[2, 1], [3, -1]]) k.b(b, () => k.cyl(0.028, 0.032, 2.4, s * 1.25, 0.52, 0.15, { c: '#c89a60', rz: s * 1.39, mid: 1, s: 7, p: 2 }).box(0.62, 0.03, 0.2, s * 2.5, 0.28, 0.15, { c: '#c89a60', rz: s * 0.18 * -1, p: 2 }));
    return new Rig(k, B, 'barca', { ...o, scale: 1.12, bound: 3 });
  },
  (r, s) => {
    const { dt, sp = 0 } = s,
      m = clamp(sp / 2);
    r.ph += dt * (0.4 + sp * 0.52);
    const p = r.ph;
    // spinta con i remi in acqua, ritorno con i remi alzati
    for (const [b, q] of [[2, 1], [3, -1]]) {
      const B = r.b[b].rotation;
      B.y = q * Math.cos(p) * 0.55 * m;
      B.z = q * (0.05 + Math.max(0, S(p)) * 0.26 * m - Math.max(0, -S(p)) * 0.08 * m);
    }
    r.voga = m;
    r.bob = S(r.t * 1.3) * 0.035;
    r.inner.rotation.z = S(r.t * 0.9) * 0.025;
  },
);

/* ---------- Trovati lungo la trama ---------- */
// la card che dice che cosa si e' trovato e come si usa
export function trova(G, k) {
  const f = G.S.flags,
    M = MEZZI[k];
  f['v_' + k] = 1;
  if (k !== 'moto' && k !== 'bisonte') f['cav_' + k] = 1;
  G.S.cavU = k;
  UI.dirty = 1;
  G.trovato({ n: M.n, d: `${tocco() ? 'Toccate la sella per montare e smontare' : 'Tasto V per montare e smontare'}. ${tocco() ? M.d.replace('Spazio per', 'Capriola per') : M.d}`, c: '#7ad0ff', t: 'Cavalcatura', ic: k });
}
const tocco = () => document.body.classList.contains('touch');
// chi era gia' oltre quel punto della storia li riceve appena riprende la partita
const DOVE = { cavallo: f => f.sigillo_alba, bici: f => f.sigillo_meriggio, scopa: f => f.sofy_join && !f.sofia_arriva, drago: f => f.sigillo_notte };
export function arretrati(G) {
  const f = G.S.flags;
  if (f.strega || f.sofia_arriva) return;
  for (const k in DOVE) if (DOVE[k](f) && !f['cav_' + k]) trova(G, k);
}
// i mezzi in mostra davanti alla squadra, mentre se ne parla
const VETRINA = {
  cavallo: () => ['fabri', 'mirko', 'elly', 'ste'].map((h, i) => [manto(h), (i - 1.5) * 2.1, 5.4 + (i % 2) * 0.7, -0.5]),
  bici: () => ['#d8483a', '#3a9a5a', '#e0a030', '#3a86d8'].map((coat, i) => [{ kind: 'bici', coat, trim: '#e8e4dc' }, (i - 1.5) * 1.5, 4.6, 0.9]),
  moto: () => ['#3a86d8', '#d8483a', '#3f9a5a', '#ff8a2a'].map((coat, i) => [{ kind: 'moto', coat, trim: '#e8e4dc' }, (i - 1.5) * 1.6 - 2.4, 4.4, 0.7]),
  drago: () => [[mezzo('drago'), 0, 8.2, 0.25]],
};
export async function dono(G, ST, k, d) {
  const W = G.world,
    A = W.S.arena,
    a = W.S.gateA,
    ux = S(a),
    uz = Math.cos(a),
    L = VETRINA[k]?.() || [],
    E = [];
  if (A && L.length) {
    await UI.nero(1);
    G.fx.clear?.();
    ST.raduna(A[0] + ux * 1.6, A[1] + uz * 1.6, a + Math.PI, ST.ordine(G.S.party));
    for (const [o, x, z, ry] of L) E.push(G.npc('dono', A[0] - ux * z + uz * x, A[1] - uz * z - ux * x, a + ry, o, 'dono', null, { libero: 1, fisso: 1 }));
    if (k === 'bici') E.push(G.npc('dono_laura', A[0] - ux * 2.6 + uz * 1.9, A[1] - uz * 2.6 - ux * 1.9, a - 0.2, LOOKS.laura, 'Laura', null, { libero: 1, fisso: 1 }));
    G.fuoco = { p: new THREE.Vector3(A[0] - ux * 4, 0, A[1] - uz * 4) };
    const g = k === 'drago';
    G.wide = { x: A[0] - ux * (g ? 4 : 2.4), z: A[1] - uz * (g ? 4 : 2.4), a: a + 0.62, r: g ? 13 : 8.6, h: g ? 3.4 : 2.7, y: g ? 2.3 : 1.2 };
    UI.apri();
    await UI.nero(0);
  }
  snd.sfx({ cavallo: 'nitrito', bici: 'campanello', moto: 'motore', bisonte: 'clacson', scopa: 'fischio', drago: 'ruggito' }[k]);
  await ST.dì(d);
  if (E.length) {
    await UI.nero(1);
    E.forEach(e => G.drop(e));
    G.ents = G.ents.filter(e => !E.includes(e));
    G.fuoco = G.wide = null;
    await UI.nero(0);
  }
  trova(G, k);
}

/* ---------- Salire e scendere ---------- */
export const disponibili = G => Object.keys(MEZZI).filter(k => k !== 'barca' && MEZZI[k].si(G.S.flags));
// si puo' andare in sella qui?
export function sella(G) {
  const W = G.world;
  return !!(G.S && G.P && !W.L?.inner && !W.piano && !G.festa && !G.scena && G.mode === 'play' && !W.arenaIn && !G.bossE && G.P.st !== 'die' && disponibili(G).length);
}
function sali(G, e, k, i) {
  const M = MEZZI[k],
    c = (e.cav = { k, i, pit: 0, giro: 0, alz: 0, vy: 0, r0: e.r });
  if (M.vola) c.y = e.p.y;
  if (i < 0 || (!M.dentro && !M.acqua && !M.posti)) {
    c.rig = build(mezzo(k, e.h));
    G.scene.add(c.rig.group);
    e.r = M.r;
  } else c.pass = 1;
  if (M.dentro) e.nascosto = 1;
  else {
    // in sella le armi stanno al loro posto: stesso eroe, mani libere
    e.sciolto ||= build({ ...G.look3d(e.h), weapon: 0, off: 0 });
    e.armato = e.rig;
    G.scene.remove(e.rig.group);
    e.rig = e.sciolto;
    e.rig.group.position.copy(e.p);
    G.scene.add(e.rig.group);
  }
  e.st = 'idle';
  e.sp = 0;
}
export function monta(G, k, o = {}) {
  const P = G.P;
  k ||= disponibili(G).includes(G.S.cavU) ? G.S.cavU : disponibili(G)[0];
  const M = MEZZI[k];
  if (!M) return UI.toast('Agnese, alla Cascina dei Cavalli fra Varese e Vedano, presta i suoi');
  if (P.cav) scendi(G);
  if (!M.acqua) {
    if (G.world.L.inner) return UI.toast('Non qui dentro');
    if (G.world.piano) return UI.toast('Non sul balcone');
    if (G.world.arenaIn || G.bossE || G.festa) return UI.toast('Non adesso');
    if (G.fight > 0) return UI.toast('Non mentre combattete');
    if (!M.si(G.S.flags)) return UI.toast(M.come);
    G.S.cavU = k;
  } else G.world.barca = 1;
  [P, ...G.compagni().filter(e => e.st !== 'die')].forEach((e, i) => sali(G, e, k, i - 1));
  G.camSnap = o.zitto ? 1 : 0;
  UI.dirty = 1;
  if (!o.zitto) snd.sfx({ cavallo: 'nitrito', bici: 'campanello', moto: 'motore', bisonte: 'clacson', barca: 'remo', scopa: 'fischio', drago: 'ruggito' }[k]);
}
export function smonta(G, e) {
  const c = e.cav;
  if (!c) return;
  if (c.rig) {
    G.scene.remove(c.rig.group);
    c.rig.dispose();
  }
  if (e.armato) {
    G.scene.remove(e.rig.group);
    e.rig = e.armato;
    e.armato = null;
    G.scene.add(e.rig.group);
  }
  e.rig.group.rotation.set(0, e.yaw, 0, 'XYZ');
  e.nascosto = 0;
  e.r = c.r0;
  e.cav = null;
}
// il drago e' in quota: i nemici non arrivano, acqua e ostacoli restano sotto
export const inVolo = e => !!e?.cav && !!MEZZI[e.cav.k].vola && e.cav.quota > 3;
// il posto piu' vicino dove posarsi, entro R metri
export function approdo(G, R) {
  const W = G.world,
    p = G.P.p,
    A = G.gateV && !G.gateV.open && W.arena,
    ok = (x, z) => W.libero(x, z, 0.6) && !(A && Math.hypot(x - A[0], z - A[1]) < A[2] + 1);
  if (ok(p.x, p.z)) return [p.x, p.z];
  for (let r = 1; r <= R; r += 1.2)
    for (let i = 0, n = Math.ceil(r * 3) + 5; i < n; i++) {
      const a = G.P.yaw + (i * Math.PI * 2) / n,
        x = p.x + S(a) * r,
        z = p.z + Math.cos(a) * r;
      if (ok(x, z)) return [x, z];
    }
  return null;
}
export function scendi(G) {
  const P = G.P;
  if (!P?.cav) return false;
  const M = MEZZI[P.cav.k],
    W = G.world;
  if (M.acqua) {
    const m = moloVicino(P.p.x, P.p.z, 9);
    if (!m) {
      UI.toast('Non a nuoto: accostate a un molo');
      return false;
    }
    W.barca = 0;
    P.p.set(m.capo[0], 0, m.capo[1]);
    for (const c of [...(G.gatti || []), ...(G.cani || [])]) c.p.set(m.a[0], 0, m.a[1]);
  }
  if (inVolo(P)) {
    const q = approdo(G, 130);
    if (q) P.p.set(q[0], P.p.y, q[1]);
  }
  for (const e of [P, ...G.compagni()]) {
    if (!e.cav) continue;
    const i = e.cav.i,
      dentro = e.cav.pass;
    smonta(G, e);
    e.sp = Math.min(e.sp, 3);
    if (e !== P && dentro) {
      const a = P.yaw + [-1.57, 1.57, 3.14][i];
      e.p.set(P.p.x + S(a) * 1.5, 0, P.p.z + Math.cos(a) * 1.5);
      e.yaw = P.yaw;
    }
    W.solve(e.p, 0.42);
    e.p.y = W.height(e.p.x, e.p.z);
  }
  UI.dirty = 1;
  return true;
}
// V o il pulsante: sale sull'ultimo mezzo usato, o scende
export function alterna(G) {
  if (G.mode !== 'play' || UI.open) return;
  if (G.P.cav) return smontate(G);
  monta(G);
}
// dal drago in quota si scende planando: prima si posa, poi si smonta
export function smontate(G) {
  if (!inVolo(G.P) || G.fast) return scendi(G);
  const c = G.P.cav;
  if (c.scende) return;
  c.scende = approdo(G, 18);
  if (!c.scende) UI.toast('Qui sotto non c’è posto per posarsi');
}
export const moloVicino = (x, z, R) => MOLI.filter(m => Math.hypot(m.barca[0] - x, m.barca[1] - z) < R).sort((a, b) => Math.hypot(a.barca[0] - x, a.barca[1] - z) - Math.hypot(b.barca[0] - x, b.barca[1] - z))[0];
export function imbarca(G, m) {
  const P = G.P;
  if (P.cav) scendi(G);
  P.p.set(m.barca[0], 0, m.barca[1]);
  P.yaw = m.barca[2];
  G.yaw = P.yaw + Math.PI;
  monta(G, 'barca');
  G.camSnap = 1;
}

/* ---------- Guida ---------- */
// quota del drago: in marcia sale sopra a tutto, da fermo si posa se sotto e' libero e non c'e' nessuno ad aspettarlo
function plana(G, P, dt) {
  const c = P.cav,
    M = MEZZI[c.k],
    W = G.world,
    { x, z } = P.p,
    y0 = c.y,
    suolo = W.height(x, z);
  if (c.scende) {
    c.y = damp(c.y, suolo, 3, dt);
    c.giro = damp(c.giro, 0, 5, dt);
    P.sp = damp(P.sp, 0, 5, dt);
    P.p.x = damp(x, c.scende[0], 4, dt);
    P.p.z = damp(z, c.scende[1], 4, dt);
    c.vola = (c.y - y0) / Math.max(dt, 1e-3);
    if (c.y - suolo < 0.7) {
      [P.p.x, P.p.z] = c.scende;
      scendi(G);
    }
    return true;
  }
  const giu = P.sp < 3.5 && W.libero(x, z, M.r) && W.cima(x, z, 0) - suolo < 3.5 && (G.mode !== 'play' || !G.foes().some(e => !e.nascosto && dist2(e.p, P.p) < 15));
  // appena partiti, o fermi dove non ci si puo' posare, si resta in quota
  const su = giu || (P.sp < 3.5 && c.quota < 3) ? suolo : W.rotta(x, z, P.yaw, M.vola);
  c.y = Math.max(suolo, damp(c.y, su, su > c.y ? 2.4 : 1.3, dt));
  c.vola = (c.y - y0) / Math.max(dt, 1e-3);
}
export function guida(G, P, m, corre, dt) {
  if (MEZZI[P.cav.k].vola && plana(G, P, dt)) return;
  const c = P.cav,
    M = MEZZI[c.k],
    W = G.world,
    l = Math.min(1, m.length());
  // urtato contro qualcosa: si perde la rincorsa
  if (c.px !== undefined && dt > 0) {
    const v = Math.hypot(P.p.x - c.px, P.p.z - c.pz) / dt;
    if (v < P.sp * 0.55) P.sp = damp(P.sp, v, 14, dt);
  }
  const su = W.roadW(P.p.x, P.p.z) > 0.4;
  c.terra = damp(c.terra ?? 1, su ? M.su : M.fuori, 3, dt);
  let v = 0,
    d = 0;
  if (l > 0.08) {
    d = angDiff(P.yaw, Math.atan2(m.x, m.z));
    // da quasi fermi si gira stretto, in velocita' si allarga la curva
    const g = M.gira * (M.r > 1 ? clamp(0.35 + P.sp / 5, 0, 1) : 1.25 - 0.25 * clamp(P.sp / M.v)) * dt;
    P.yaw += clamp(d, -g, g);
    v = M.v * c.terra * (corre ? 1 : 0.72) * l * Math.max(0.3, Math.cos(clamp(Math.abs(d), 0, 1.5) * 0.8));
  }
  c.giro = damp(c.giro, l > 0.08 ? clamp(d * 1.4, -1, 1) * clamp(P.sp / 6) : 0, 7, dt);
  P.sp = damp(P.sp, v, v > P.sp ? M.acc : M.acqua ? 0.8 : 3.2, dt);
  P.p.x += S(P.yaw) * P.sp * dt;
  P.p.z += Math.cos(P.yaw) * P.sp * dt;
  c.px = P.p.x - S(P.yaw) * P.sp * dt;
  c.pz = P.p.z - Math.cos(P.yaw) * P.sp * dt;
  salto(c, dt);
  // rumori e polvere
  c.passo = (c.passo || 0) - dt * P.sp;
  if (c.passo < 0 && P.sp > 1.5 && !c.alz) {
    c.passo = { cavallo: P.sp > 7 ? 3.1 : 1.7, bici: 9, moto: 4.5, bisonte: 5, barca: 5.5, scopa: 14, drago: 9 }[c.k];
    if (!['bici', 'scopa'].includes(c.k)) snd.sfx({ cavallo: 'zoccoli', moto: 'ronzio', bisonte: 'rombo', barca: 'remo', drago: 'ali' }[c.k]);
    if (c.k === 'barca') G.fx.emit(P.p.x, P.p.y + 0.1, P.p.z, '#d8f0ff', { n: 8, sp: 1.6, up: 0.8, life: 0.8, size: 0.1, g: 3, spread: 1.4 });
  }
  if (P.sp > 5 && !M.acqua && !M.vola && c.k !== 'scopa' && !c.alz && Math.random() < dt * (P.sp * 1.6)) {
    const q = -M.r - 0.3;
    G.fx.emit(P.p.x + S(P.yaw) * q, P.p.y + 0.08, P.p.z + Math.cos(P.yaw) * q, su ? '#b8a482' : '#7a7a4a', { n: 2, sp: 0.8, up: 0.8, life: 0.6, size: 0.13 + M.r * 0.06, g: 1.2 });
  }
  // chi si para davanti viene travolto, e la battaglia comincia con lui gia' ammaccato
  if (M.colpo && P.sp > 7 && !(G.time < (G.quiete || 0)))
    for (const e of G.foes())
      if (!e.boss && !e.nascosto && dist2(e.p, P.p) < e.r + M.r + 0.35) {
        G.shake = Math.max(G.shake, 0.3);
        snd.sfx('boom');
        return scontro(G, [e], { sorpresa: 1, urto: Math.min(0.6, M.colpo * 0.16) });
      }
}
const salto = (c, dt) => {
  if (!c.alz && !c.vy) return;
  c.vy -= 13 * dt;
  c.alz = Math.max(0, c.alz + c.vy * dt);
  if (!c.alz) c.vy = 0;
};
// Spazio in sella: salto, saltello o clacson
export function sprona(G) {
  const P = G.P,
    c = P.cav,
    M = MEZZI[c.k];
  if (G.time < (c.dopo || 0)) return;
  c.dopo = G.time + 0.9;
  if (c.k === 'bisonte') return snd.sfx('clacson');
  if (c.k === 'drago') {
    // una fiammata verde, per salutare
    snd.sfx('ruggito');
    G.shake = Math.max(G.shake, 0.25);
    for (let i = 0; i < 9; i++) G.later(i * 0.05, () => P.cav === c && G.fx.emit(P.p.x + S(P.yaw) * (3 + i * 0.5), P.p.y + 3 + (c.quota || 0), P.p.z + Math.cos(P.yaw) * (3 + i * 0.5), i % 2 ? '#c8ffb0' : '#5affa0', { n: 9, sp: 1.6 + i * 0.2, up: 0.6, life: 0.7, g: -0.4, size: 0.3 }));
    return;
  }
  if (!M.salto || c.alz) return;
  c.vy = M.salto;
  c.alz = 0.01;
  if (c.k === 'bici') snd.sfx('campanello');
  if (c.k === 'scopa') snd.sfx('fischio');
  G.fx.emit(P.p.x, P.p.y + 0.1, P.p.z, '#b8a482', { n: 10, sp: 2, up: 1, life: 0.4 });
}
// i compagni cavalcano dietro, uno per lato
export function scorta(G, e, dt) {
  const P = G.P,
    c = e.cav,
    M = MEZZI[c.k];
  if (e.st === 'die') return smonta(G, e);
  if (c.pass) {
    e.p.copy(P.p);
    e.yaw = P.yaw;
    e.sp = P.sp;
    return;
  }
  if (G.mode !== 'play') {
    e.sp = damp(e.sp, 0, 5, dt);
    return;
  }
  // due ai lati, il terzo chiude la fila
  const lato = [-1, 1, 0][c.i || 0],
    f = [1.5, 2.1, 4][c.i || 0] + (c.i > 1 ? P.sp * 0.12 : 0),
    q = 1.9 + clamp(P.sp / 9) * 0.5,
    tx = P.p.x - S(P.yaw) * f + Math.cos(P.yaw) * lato * q,
    tz = P.p.z - Math.cos(P.yaw) * f - S(P.yaw) * lato * q,
    dx = tx - e.p.x,
    dz = tz - e.p.z,
    d = Math.hypot(dx, dz);
  if (d > 36) {
    e.p.set(tx, 0, tz);
    G.world.solve(e.p, M.r);
    e.yaw = P.yaw;
    e.sp = P.sp;
  }
  const av = dx * S(P.yaw) + dz * Math.cos(P.yaw),
    v = d > 0.9 || P.sp > 1 ? clamp(P.sp + av * 1.5 + (av > 0 ? Math.max(0, d - 2) * 0.4 : 0), 0, M.v * 1.35) : 0,
    a = d > 1 && v > 0.4 ? Math.atan2(dx + S(P.yaw) * P.sp * 0.55, dz + Math.cos(P.yaw) * P.sp * 0.55) : P.yaw,
    g = angDiff(e.yaw, a);
  e.sp = damp(e.sp, v, 4, dt);
  if (e.sp > 0.3 || P.sp > 0.5) e.yaw = dampAng(e.yaw, a, 5, dt);
  c.giro = damp(c.giro, clamp(g, -1, 1) * clamp(e.sp / 6), 6, dt);
  e.p.x += S(e.yaw) * e.sp * dt;
  e.p.z += Math.cos(e.yaw) * e.sp * dt;
  // se chi guida salta, salta anche la scorta, un attimo dopo
  if (P.cav?.alz && !c.alz && !c.vy && M.salto && G.time > (c.dopo || 0)) {
    c.dopo = G.time + 1.2;
    G.later(0.12 + (c.i || 0) * 0.08, () => {
      if (e.cav === c) {
        c.vy = M.salto;
        c.alz = 0.01;
      }
    });
  }
  salto(c, dt);
}
const BANCHI = [
  [0, 0.36, -1.18, 0],
  [0.3, 0.36, 1.1, Math.PI],
  [-0.3, 0.36, 1.1, Math.PI],
];
// mette in scena il mezzo e chi lo cavalca
export function posa(G, e, dt, vis) {
  const c = e.cav,
    M = MEZZI[c.k],
    W = G.world,
    r = e.rig;
  if (!c.pass) {
    const g = c.rig.group,
      fx = S(e.yaw) * 0.9,
      fz = Math.cos(e.yaw) * 0.9,
      pend = M.acqua ? 0 : Math.atan2(W.height(e.p.x - fx, e.p.z - fz) - W.height(e.p.x + fx, e.p.z + fz), 1.8);
    if (M.vola) c.quota = Math.max(0, c.y - e.p.y);
    const aria = M.vola ? clamp(c.quota / 2) : 0;
    c.pit = damp(c.pit, clamp(pend, -0.5, 0.5) * (1 - aria) - clamp(c.vy * 0.06 + (c.vola || 0) * 0.035 * aria, -0.3, 0.3), M.vola ? 4 : 9, dt);
    g.position.set(e.p.x, e.p.y + c.alz + (c.quota || 0), e.p.z);
    const piega = { cavallo: 0.1, bici: 0.42, moto: 0.45, bisonte: -0.07, barca: 0.08, scopa: 0.5, drago: 0.3 }[c.k];
    g.rotation.set(c.pit, e.yaw, -c.giro * piega, 'YXZ');
    g.visible = true;
    c.rig.flash(Math.max(0, (e.fl || 0) * 0.5));
    c.rig.anim({ dt, st: 'idle', sp: M.vola ? e.sp * (1 - clamp(c.quota)) : e.sp, alz: c.alz, vola: M.vola ? clamp((c.quota || 0) / 1.7) : 0 });
    // la scia delle scope, del colore di ognuno
    if (c.k === 'scopa' && e.sp > 2.5 && Math.random() < dt * 34) G.fx.emit(e.p.x - S(e.yaw) * 0.95, e.p.y + 1.38 + c.alz, e.p.z - Math.cos(e.yaw) * 0.95, Math.random() < 0.5 ? c.rig.o.coat : '#fff4d8', { n: 1, sp: 0.35, up: 0.1, g: 0.3, life: 0.9, size: 0.11, spread: 0.12 });
    g.updateMatrixWorld();
  }
  e.fl = Math.max(0, (e.fl || 0) - dt * 7);
  if (M.dentro) {
    r.group.visible = false;
    return;
  }
  const cap = c.pass ? G.P.cav : c;
  if (!cap?.rig) return;
  const g = cap.rig.group,
    h = r.group.scale.y,
    s = c.pass ? (M.posti || BANCHI)[c.i] || BANCHI[0] : M.sella,
    sg = g.scale.y;
  // il bacino della figura sta a 0.94: lo si appoggia sulla sella
  // sul drago chi siede dietro a Elly lascia posto allo zainetto di Edo
  const largo = M.posti && c.pass && [G.P, ...G.compagni()].some(x => x.h === 'elly' && x.cav && x.cav.i < c.i) ? 0.24 : 0;
  V.set(s[0], s[1] + (cap.rig.bob || 0) / sg + (0.1 - 0.94 * h) / sg, s[2] - largo);
  r.group.position.copy(g.localToWorld(V));
  r.group.quaternion.copy(g.quaternion);
  if (c.pass && s[3]) r.group.rotateY(s[3]);
  // chi rema da' le spalle alla prua, come si fa davvero
  if (M.acqua && !c.pass) r.group.rotateY(Math.PI);
  r.group.visible = vis && !(c.pass && G.camIn);
  r.flash(e.fl * 0.75);
  r.anim({ dt, st: c.pass && !M.posti ? 'panca' : M.st, k: 0, sp: 0, ph: c.rig?.pedali || 0, voga: cap.rig.ph, forza: cap.rig.voga || 0, galoppo: clamp((e.sp - 5) / 5), passo: cap.rig.ph });
}
// dove si accoccola il gatto i quando Fabri viaggia; 's' e' Spugna, che viaggia con Sofia
export function postoGatto(G, F, i) {
  const c = F?.cav && (F.cav.pass || !F.cav.rig ? G.P.cav : F.cav);
  if (!c?.rig) return null;
  const s = i === 's' ? MEZZI[c.k].cane : MEZZI[c.k].gatti[i],
    sg = c.rig.group.scale.y;
  V.set(s[0], s[1] + (c.rig.bob || 0) / sg, s[2]);
  return { p: c.rig.group.localToWorld(V), q: c.rig.group.quaternion };
}
export const alt = P => (P.cav ? MEZZI[P.cav.k].testa + (P.cav.quota || 0) : 0);
