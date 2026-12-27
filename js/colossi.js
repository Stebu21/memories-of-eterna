// I capi di dopo le nozze: il Conto, il Trasloco, il Bouquet e la Ambra Weapon. Modelli e movimenti, senza file esterni.
import * as THREE from 'three';
import { TAU, clamp, damp } from './core.js';
import { ANIM, Kit, MODELS, Rig, ciocca } from './models.js';

const S = Math.sin,
  C = Math.cos,
  eo = t => 1 - (1 - t) ** 3,
  LATI = [-1, 1];
const reg = (id, make, anim) => {
  MODELS[id] = make;
  ANIM[id] = anim;
};
// da fermo si affonda e si piega in avanti
const crolla = (r, st, k, dt, x = 0.5, y = -0.5) => {
  const g = st === 'die' ? eo(clamp(k * 1.6)) : 0;
  r.inner.rotation.x = damp(r.inner.rotation.x, g * x, 10, dt);
  r.inner.position.y = damp(r.inner.position.y, g * y, 10, dt);
};

/* ---------- Il Conto: un registratore di cassa che ha lavorato troppo ---------- */
reg(
  'cassa',
  o => {
    const k = new Kit(),
      c = o.coat,
      d = o.trim,
      carta = '#fbf6e6',
      B = [
        [-1, 0, 0, 0],
        [0, 0, 0.42, 0], // 1 corpo
        [1, 0, 0.62, 0.3], // 2 cassetto
        [1, 0, 1.55, -0.05], // 3 visore
        [1, 0.86, 1.15, 0], // 4 braccio della penna
        [4, 1.2, 0.86, 0.25], // 5
        [1, -0.86, 1.15, 0], // 6 braccio del timbro
        [6, -1.2, 0.86, 0.25], // 7
        [2, 0, 0.72, 0.72], // 8..11 lo scontrino
        [8, 0, 0.6, 1.02],
        [9, 0, 0.42, 1.28],
        [10, 0, 0.22, 1.5],
      ];
    k.b(0, () => {
      for (const s of LATI) for (const z of [-0.36, 0.36]) k.sph(0.16, s * 0.5, 0.15, z, { c: d, ky: 0.9, s: 14, p: 4 }).cyl(0.09, 0.12, 0.24, s * 0.5, 0.2, z, { c: d, s: 12, p: 4 });
    });
    k.b(1, () => {
      k.box(1.5, 0.16, 1.16, 0, 0.4, 0, { c: d, p: 4 }).box(1.4, 0.5, 1.02, 0, 0.56, -0.02, { c, p: 4 }).box(1.5, 0.1, 1.12, 0, 1.02, -0.02, { c: d, p: 4 });
      // la tastiera inclinata
      k.at(0, 1.1, 0.16, 0, () => {
        k.box(1.3, 0.16, 0.72, 0, 0, 0, { c, p: 4 });
        for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) k.cyl(0.062, 0.07, 0.09, -0.5 + i * 0.2, 0.15, -0.24 + j * 0.16, { c: i > 4 ? '#d8443a' : j % 2 ? '#fff4dc' : '#2a2430', s: 12, e: i > 4 ? 0.35 : 0 });
      }, 0.42);
      k.box(1.3, 0.56, 0.42, 0, 1.08, -0.32, { c, p: 4 });
      for (const s of LATI) {
        // riccioli di ottone ai lati
        k.tor(0.2, 0.035, s * 0.76, 0.82, 0.05, { c: d, ry: 1.57, s: 22, p: 4 }).tor(0.1, 0.03, s * 0.77, 0.82, 0.05, { c: d, ry: 1.57, s: 16, p: 4 }).sph(0.18, s * 0.8, 1.15, 0, { c: d, p: 4, s: 16 });
      }
    });
    // il cassetto e' la bocca: denti fatti di monete
    k.b(2, () => {
      k.box(1.26, 0.34, 0.5, 0, 0.58, 0.34, { c: '#3a2430', p: 2 }).box(1.36, 0.4, 0.08, 0, 0.55, 0.6, { c: d, p: 4 }).sph(0.07, 0, 0.74, 0.68, { c: '#fff0c0', p: 4, s: 12 });
      for (let i = 0; i < 7; i++) k.cyl(0.075, 0.075, 0.035, -0.5 + i * 0.167, 0.98, 0.56, { c: '#ffd45a', rx: 1.57, mid: 1, s: 16, p: 4, e: 0.25 }).cyl(0.07, 0.07, 0.03, -0.42 + i * 0.14, 0.93, 0.3 + (i % 2) * 0.08, { c: i % 3 ? '#ffd45a' : '#d8dce4', s: 14, p: 4 });
    });
    // il visore con due occhi accesi e il totale
    k.b(3, () => {
      k.cyl(0.07, 0.09, 0.2, 0, 1.56, -0.3, { c: d, p: 4, s: 12 }).box(1.12, 0.44, 0.3, 0, 1.7, -0.28, { c: d, p: 4 }).box(1, 0.32, 0.06, 0, 1.76, -0.12, { c: '#0e1a16' });
      for (const s of LATI) k.box(0.26, 0.13, 0.04, s * 0.27, 1.85, -0.08, { c: o.eyes, e: 2.6, rz: s * -0.22 });
      for (let i = 0; i < 5; i++) k.box(0.055, i === 3 ? 0.03 : 0.08, 0.03, -0.24 + i * 0.12, 1.785, -0.085, { c: o.eyes, e: 1.7 });
      k.box(1.2, 0.07, 0.36, 0, 2.13, -0.28, { c: d, p: 4 });
      for (let i = 0; i < 5; i++) k.cyl(0, 0.055, i === 2 ? 0.24 : 0.15, -0.48 + i * 0.24, 2.18, -0.28, { c: '#ffe08a', s: 8, p: 4, e: 0.2 });
    });
    for (const [a, s] of [[4, 1], [6, -1]]) {
      // braccia di monete impilate
      k.b(a, () => {
        for (let i = 0; i < 6; i++) k.cyl(0.12, 0.12, 0.05, s * (0.86 + i * 0.066), 1.13 - i * 0.052, i * 0.042, { c: i % 2 ? '#ffd45a' : '#d9a83c', rz: s * 0.92, mid: 1, s: 16, p: 4 });
      });
      k.b(a + 1, () => {
        for (let i = 0; i < 5; i++) k.cyl(0.115, 0.115, 0.05, s * 1.21, 0.86 - i * 0.03, 0.27 + i * 0.062, { c: i % 2 ? '#d8dce4' : '#ffd45a', rx: 1.12, mid: 1, s: 16, p: 4 });
        k.sph(0.15, s * 1.21, 0.7, 0.62, { c: d, p: 4, s: 16 });
        if (s > 0) {
          // la penna per la firma, lunga come una lancia
          k.at(1.21, 0.7, 0.62, 0, () => k.cyl(0.05, 0.065, 1.1, 0, -0.35, 0, { c: '#1c2440', s: 14, p: 4 }).cyl(0.07, 0.07, 0.08, 0, 0.05, 0, { c: '#ffd45a', s: 14, p: 4 }).lama([[0, 0.72, 0.07, 0.07, 0.05], [0, 0.9, 0.06, 0.06, 0.04], [0, 1.16, 0.002, 0.002, 0.004]], 0, 0, 0, { c: '#ffe08a', f: '#fff6d8' }), 0.85);
        } else k.box(0.42, 0.14, 0.42, -1.21, 0.38, 0.66, { c: '#b8262e', e: 0.2 }).cyl(0.08, 0.14, 0.3, -1.21, 0.5, 0.66, { c: '#5a2a1c', s: 14, p: 2 });
      });
    }
    // lo scontrino, che non finisce mai
    for (let i = 0; i < 4; i++)
      k.b(8 + i, () => {
        const [, , y, z] = B[8 + i],
          a = [0.38, 0.6, 0.72, 0.5][i];
        k.at(0, y, z, 0, () => {
          k.box(0.62, 0.02, 0.36, 0, -0.01, 0.15, { c: carta, e: 0.12 });
          for (let j = 0; j < 3; j++) k.box(0.3 + ((i + j) % 3) * 0.05, 0.012, 0.025, -0.08, 0.012, 0.05 + j * 0.1, { c: '#3a3440' }).box(0.09, 0.012, 0.025, 0.22, 0.012, 0.05 + j * 0.1, { c: '#b8262e' });
        }, a);
      });
    return new Rig(k, B, 'cassa', { ...o, handBone: 5, scale: o.h || 1 });
  },
  (r, s) => {
    const { dt, st, k = 0, sp = 0 } = s,
      t = r.t,
      passo = sp > 0.5 ? S(t * 9) : 0;
    let K = 10;
    r.set(1, 0.03 * S(t * 1.6), 0.05 * S(t * 0.8), passo * 0.1);
    // il cassetto batte come una mandibola
    r.set(2, 0.05 + Math.max(0, S(t * 2.2)) * 0.12);
    r.set(3, S(t * 1.2) * 0.05, S(t * 0.7) * 0.22, S(t * 1.7) * 0.05);
    r.set(4, 0.1 * S(t * 1.4), 0, 0.12 * S(t * 1.1));
    r.set(5, -0.2 + 0.12 * S(t * 1.9));
    r.set(6, 0.1 * S(t * 1.3 + 1), 0, -0.12 * S(t * 1.2));
    r.set(7, -0.2 + 0.12 * S(t * 1.7 + 2));
    for (let i = 0; i < 4; i++) r.set(8 + i, 0.12 * S(t * 2 - i * 0.9), 0.14 * S(t * 1.3 - i * 0.7));
    if (st === 'wind') {
      r.set(1, -0.24);
      r.set(4, -1.5, 0, 0.5);
      r.set(6, -1.7, 0, -0.5);
      r.set(2, 0.32);
    } else if (st === 'atk' || st === 'dash') {
      K = 24;
      const g = k < 0.45;
      r.set(1, g ? 0.36 : 0.1, g ? 0.4 : -0.2);
      r.set(4, g ? -0.9 : 0.35, 0, -0.35);
      r.set(6, g ? 0.4 : -0.8, 0, 0.35);
    } else if (st === 'cast') {
      K = 16;
      r.set(2, 0.45);
      r.set(3, -0.35);
      for (let i = 0; i < 4; i++) r.set(8 + i, -0.2 + 0.22 * S(t * 16 - i));
    } else if (st === 'stun') r.set(3, 0.4, 0, 0.25 * S(t * 6));
    r.apply(K, dt);
    r.inner.rotation.y = st === 'spin' ? r.inner.rotation.y + dt * 13 : 0;
    crolla(r, st, k, dt, 0.42, -0.35);
    if (st !== 'die') r.inner.position.y = Math.abs(passo) * 0.08;
  },
);

/* ---------- Il Trasloco: un gigante di scatoloni ---------- */
reg(
  'trasloco',
  o => {
    const k = new Kit(),
      c = o.coat,
      c2 = '#a87c4c',
      nastro = o.trim,
      B = [
        [-1, 0, 0, 0],
        [0, 0, 0.78, 0], // 1 bacino
        [1, 0, 0.98, 0], // 2 busto
        [2, 0, 1.78, 0.06], // 3 testa
        [2, 0.62, 1.55, 0], // 4
        [4, 0.86, 1.06, 0.08], // 5
        [2, -0.62, 1.55, 0], // 6
        [6, -0.86, 1.06, 0.08], // 7
        [0, 0.28, 0.74, 0], // 8
        [0, -0.28, 0.74, 0], // 9
        [2, 0, 1.75, -0.42], // 10 il carico sulle spalle
      ],
      // uno scatolone vero: lembi, nastro e freccia "alto"
      scatola = (w, h, d, x, y, z, t = {}) =>
        k.at(x, y, z, t.ry || 0, () => {
          k.box(w, h, d, 0, -h / 2, 0, { c: t.c || c, ao: 0.2 }).box(w * 0.16, h * 1.012, d * 1.014, 0, -h * 0.506, 0, { c: nastro }).box(w * 1.03, 0.025, d * 0.47, 0, h / 2 - 0.01, d * 0.27, { c: t.c || c, rx: -0.1 }).box(w * 1.03, 0.025, d * 0.47, 0, h / 2 - 0.01, -d * 0.27, { c: t.c || c, rx: 0.12 });
          if (t.su) for (const s of LATI) k.box(0.035, 0.2, 0.01, s * w * 0.3, -h * 0.2, d / 2 + 0.012, { c: '#5a2a1c' }).cyl(0, 0.07, 0.09, s * w * 0.3, -h * 0.2 + 0.2, d / 2 + 0.012, { c: '#5a2a1c', s: 3, fz: 0.15 });
        }, t.rx || 0, t.rz || 0);
    for (const [b, s] of [[8, 1], [9, -1]]) k.b(b, () => { scatola(0.42, 0.38, 0.5, s * 0.3, 0.19, 0.06, { c: c2, ry: s * 0.15 }); scatola(0.36, 0.34, 0.38, s * 0.28, 0.55, 0, { ry: s * -0.2 }); });
    k.b(1, () => scatola(0.78, 0.3, 0.54, 0, 0.88, 0, { c: c2, ry: 0.08 }));
    k.b(2, () => {
      scatola(1.06, 0.74, 0.74, 0, 1.4, 0, { su: 1 });
      // l'etichetta: FRAGILE
      k.box(0.42, 0.24, 0.012, 0.16, 1.2, 0.385, { c: '#f4ecd8', rz: 0.07 }).box(0.36, 0.055, 0.016, 0.16, 1.34, 0.386, { c: '#d8262e', rz: 0.07, e: 0.25 }).box(0.26, 0.022, 0.016, 0.16, 1.27, 0.386, { c: '#3a3440', rz: 0.07 });
      for (const s of LATI) scatola(0.4, 0.34, 0.44, s * 0.66, 1.68, 0, { c: c2, rz: s * -0.16 });
    });
    // la testa e' l'abat-jour del salotto, accesa
    k.b(3, () => {
      k.cyl(0.05, 0.09, 0.14, 0, 1.76, 0.05, { c: '#c9973a', p: 4, s: 14 }).cyl(0.2, 0.42, 0.44, 0, 1.92, 0.05, { c: '#f4dca0', e: 0.55, s: 22, open: 1 }).tor(0.42, 0.022, 0, 1.92, 0.05, { c: '#c0503a', rx: 1.57, s: 26 }).tor(0.2, 0.02, 0, 2.36, 0.05, { c: '#c0503a', rx: 1.57, s: 18 }).sph(0.15, 0, 2.05, 0.05, { c: '#fff6d0', e: 2.4, s: 14 });
      for (let i = 0; i < 16; i++) k.box(0.02, 0.07, 0.02, S((i * TAU) / 16) * 0.42, 1.85, 0.05 + C((i * TAU) / 16) * 0.42, { c: '#e8c46a' });
      for (const s of LATI) k.box(0.15, 0.07, 0.03, s * 0.14, 2.1, 0.375, { c: o.eyes, e: 3, rz: s * -0.3, rx: -0.45 });
    });
    for (const [a, s] of [[4, 1], [6, -1]]) {
      // braccia: due tappeti arrotolati
      k.b(a, () => k.cyl(0.14, 0.15, 0.56, s * 0.74, 1.3, 0.04, { c: s > 0 ? '#8a2f3a' : '#2f5a7a', rz: s * 0.46, mid: 1, s: 16 }).tor(0.145, 0.02, s * 0.78, 1.22, 0.05, { c: '#e8c46a', rx: 1.57, rz: 0, s: 18 }));
      k.b(a + 1, () => {
        k.cyl(0.13, 0.14, 0.46, s * 0.88, 0.88, 0.16, { c: s > 0 ? '#8a2f3a' : '#2f5a7a', rx: -0.4, mid: 1, s: 16 });
        scatola(0.44, 0.4, 0.44, s * 0.9, 0.58, 0.28, { c: s > 0 ? c : c2, ry: s * 0.3 });
      });
    }
    // in spalla: una sedia, una pianta e il materasso
    k.b(10, () => {
      k.at(0, 1.72, -0.56, 0, () => {
        k.cyl(0.25, 0.25, 1.24, 0, 0.12, 0, { c: '#e4e8f0', rz: 1.57, mid: 1, s: 18 }).tor(0.255, 0.02, 0.38, 0.12, 0, { c: '#7a8ab0', ry: 1.57, s: 18 }).tor(0.255, 0.02, -0.38, 0.12, 0, { c: '#7a8ab0', ry: 1.57, s: 18 });
        k.at(0.3, 0.42, 0, 0.5, () => {
          k.box(0.42, 0.05, 0.42, 0, 0, 0, { c: '#7a4a2a', p: 2 }).box(0.42, 0.42, 0.04, 0, 0.05, -0.19, { c: '#7a4a2a', p: 2 });
          for (const a of LATI) for (const b of LATI) k.box(0.045, 0.4, 0.045, a * 0.18, -0.38, b * 0.18, { c: '#5a3420', p: 2 });
        }, 0.3, -0.5);
        k.cyl(0.15, 0.11, 0.24, -0.38, 0.32, 0, { c: '#b8603a', s: 14 });
        for (let i = 0; i < 7; i++) ciocca(k, [[-0.38, 0.54, 0], [-0.38 + S(i * 0.9) * 0.14, 0.84, C(i * 0.9) * 0.14], [-0.38 + S(i * 0.9) * 0.34, 0.9 - (i % 3) * 0.08, C(i * 0.9) * 0.34]], 0.045, { c: i % 2 ? '#4f9a4a' : '#6fb85a', onda: 0, n: 10 });
      });
    });
    return new Rig(k, B, 'trasloco', { ...o, handBone: 5, scale: o.h || 1 });
  },
  (r, s) => {
    const { dt, st, k = 0, sp = 0 } = s,
      t = r.t,
      w = sp > 0.5 ? S(t * 6.5) : 0;
    let K = 9;
    r.set(1, 0, w * 0.12, w * 0.05);
    r.set(2, 0.05 + 0.03 * S(t * 1.3), -w * 0.16 + 0.05 * S(t * 0.6), 0.03 * S(t * 0.9));
    r.set(3, 0.06 * S(t * 1.1), 0.2 * S(t * 0.7), 0.06 * S(t * 1.9));
    r.set(4, -0.15 - w * 0.6, 0, 0.1 + 0.05 * S(t * 1.2));
    r.set(5, -0.4);
    r.set(6, -0.15 + w * 0.6, 0, -0.1 - 0.05 * S(t * 1.2 + 1));
    r.set(7, -0.4);
    r.set(8, w * 0.6);
    r.set(9, -w * 0.6);
    // il carico balla sempre un po' in ritardo
    r.set(10, 0.05 * S(t * 1.3 - 1), 0, 0.08 * S(t * 1.6 - 0.6) + w * 0.09);
    if (st === 'wind') {
      r.set(2, -0.3);
      r.set(4, -2.5, 0, 0.3);
      r.set(6, -2.5, 0, -0.3);
      r.set(5, -0.5);
      r.set(7, -0.5);
    } else if (st === 'atk' || st === 'dash') {
      K = 22;
      const g = k < 0.45;
      r.set(2, g ? 0.55 : 0.2);
      r.set(4, g ? -0.7 : -0.2, 0, -0.1);
      r.set(6, g ? -0.7 : -0.2, 0, 0.1);
      r.set(5, -0.1);
      r.set(7, -0.1);
    } else if (st === 'cast') {
      r.set(2, -0.12, S(t * 9) * 0.25);
      r.set(4, -1.2, 0, 1);
      r.set(6, -1.2, 0, -1);
      r.set(10, -0.5);
    } else if (st === 'stun') r.set(2, 0.4, 0, 0.12 * S(t * 5));
    r.apply(K, dt);
    r.inner.rotation.y = st === 'spin' ? r.inner.rotation.y + dt * 12 : 0;
    crolla(r, st, k, dt, 0.25, -1.1);
    if (st !== 'die') r.inner.position.y = Math.abs(w) * 0.06;
  },
);

/* ---------- Il Bouquet: nessuno l'ha preso, e lui se l'e' legata al dito ---------- */
// un petalo carnoso, piu' largo in mezzo
const petalo = (k, l, w, c, e = 0) => k.lama([[0, 0, w * 0.35, w * 0.35, 0.05], [0, l * 0.35, w * 0.85, w * 0.85, 0.07], [0, l * 0.7, w, w, 0.055], [0, l * 0.92, w * 0.6, w * 0.6, 0.03], [0, l, 0.01, 0.01, 0.005]], 0, 0, 0, { c, e });
reg(
  'bouquet',
  o => {
    const k = new Kit(),
      c = o.coat,
      c2 = o.trim,
      v = '#3f7a3a',
      v2 = '#5f9a4a',
      TESTE = [[0.98, 1.8, -0.02, '#ffffff', 0.27], [-0.98, 1.86, -0.04, '#ffd0de', 0.27], [0.5, 2.5, -0.3, '#ffe9a8', 0.24], [-0.54, 2.56, -0.3, '#d8b0f0', 0.24]],
      B = [
        [-1, 0, 0, 0],
        [0, 0, 0.2, 0], // 1 gambi
        [1, 0, 1.05, 0], // 2 nastro e collare
        [2, 0, 1.6, 0.1], // 3 la rosa
        [3, 0, 1.6, 0.26], // 4 labbro di sotto
        [2, 0.6, 1.16, 0.1], // 5 viticci
        [5, 1.06, 0.9, 0.3],
        [2, -0.6, 1.16, 0.1], // 7
        [7, -1.06, 0.9, 0.3],
        ...TESTE.map(([x, , z]) => [2, x * 0.4, 1.3, z * 0.6]), // 9..12
      ];
    // radici che fanno da piedi
    k.b(0, () => {
      for (let i = 0; i < 9; i++) {
        const a = (i * TAU) / 9 + 0.2;
        ciocca(k, [[S(a) * 0.12, 0.42, C(a) * 0.12], [S(a) * 0.4, 0.2, C(a) * 0.4], [S(a) * 0.72, 0.03, C(a) * 0.72], [S(a + 0.3) * 0.96, 0.02, C(a + 0.3) * 0.96]], 0.085, { c: i % 2 ? '#4a5a2c' : '#5a4a2c', onda: 0, n: 12 });
      }
    });
    k.b(1, () => {
      for (let i = 0; i < 13; i++) {
        const a = i * 2.4,
          q = 0.05 + (i % 4) * 0.055;
        k.cyl(0.05, 0.06, 0.86, S(a) * q, 0.24, C(a) * q, { c: i % 3 ? v : v2, rx: C(a) * 0.12, rz: -S(a) * 0.12, s: 9 });
      }
      for (let i = 0; i < 10; i++) k.at(S(i * 2.1) * 0.22, 0.34 + (i % 5) * 0.12, C(i * 2.1) * 0.22, i * 2.1, () => k.cyl(0, 0.028, 0.13, 0, 0, 0.03, { c: '#c8d88a', rx: 1.3, s: 6 }));
    });
    k.b(2, () => {
      // il nastro di raso, col fiocco
      k.cyl(0.36, 0.31, 0.24, 0, 0.92, 0, { c: '#fff6ea', s: 22, p: 7 }).tor(0.36, 0.025, 0, 1.14, 0, { c: '#e6c15a', rx: 1.57, s: 24, p: 4 }).tor(0.32, 0.025, 0, 0.94, 0, { c: '#e6c15a', rx: 1.57, s: 24, p: 4 }).sph(0.09, 0, 1.04, 0.36, { c: '#e6c15a', s: 14, p: 4 });
      for (const s of LATI) k.at(s * 0.05, 1.04, 0.38, s * -0.2, () => k.tor(0.13, 0.05, s * 0.15, 0, 0, { c: '#fff6ea', kz: 0.4, s: 18 }).lama([[s * 0.02, 0, 0.05, 0.05, 0.02], [s * 0.1, -0.3, 0.07, 0.07, 0.02], [s * 0.16, -0.52, 0.09, 0.02, 0.01]], 0, 0, 0, { c: '#fff6ea' }));
      // il collare di carta traforata
      for (let i = 0; i < 18; i++) k.at(0, 1.2, 0, (i * TAU) / 18, () => k.at(0, 0, 0.3, 0, () => petalo(k, 0.62, 0.13, i % 2 ? '#ffffff' : '#f4e6da'), 1.02));
      for (let i = 0; i < 12; i++) k.at(0, 1.26, 0, (i * TAU) / 12 + 0.2, () => k.at(0, 0, 0.18, 0, () => petalo(k, 0.72, 0.12, i % 2 ? v2 : v), 0.72));
    });
    // la rosa: petali a giri, denti e un occhio solo in fondo alla gola
    const GIRI = [[9, 0, 0.92, 0.32, 1.3, c], [9, 0.35, 0.8, 0.28, 1, c], [8, 0.1, 0.64, 0.23, 0.66, c2]],
      // il fiore guarda in avanti; davanti, in basso, i petali appartengono al labbro
      corolla = labbro =>
        k.at(0, 1.72, 0.16, 0, () => {
          for (const [n, a0, l, w, t, col] of GIRI)
            for (let i = 0; i < n; i++) {
              const a = a0 + (i * TAU) / n;
              if (C(a) > 0.62 !== labbro) continue;
              k.at(0, 0, 0, a, () => k.at(0, 0, 0.14, 0, () => petalo(k, l, w, col), t));
            }
          for (let i = 0; i < 14; i++) {
            const a = (i * TAU) / 14;
            if (C(a) > 0.62 !== labbro) continue;
            k.at(0, 0.06, 0, a, () => k.at(0, 0.1, 0.32, 0, () => k.cyl(0, 0.042, 0.2, 0, 0, 0, { c: '#fff6dc', s: 8 }), -0.7));
          }
          if (!labbro) k.sph(0.33, 0, 0.02, 0, { c: '#5a0f22', ky: 0.5, s: 20 }).sph(0.17, 0, 0.2, 0, { c: '#ffe9a0', e: 0.7, s: 18 }).sph(0.09, 0, 0.32, 0, { c: '#2a0a14', s: 14, kx: 0.45 }).sph(0.035, 0.03, 0.4, -0.03, { c: o.eyes, e: 3, s: 8 });
        }, 1.02);
    k.b(3, () => corolla(false));
    k.b(4, () => corolla(true));
    for (const [a, s] of [[5, 1], [7, -1]]) {
      k.b(a, () => ciocca(k, [[s * 0.3, 1.16, 0], [s * 0.62, 1.26, 0.08], [s * 0.9, 1.12, 0.2], [s * 1.07, 0.9, 0.3]], 0.085, { c: v, onda: 0, n: 18 }));
      k.b(a + 1, () => {
        ciocca(k, [[s * 1.06, 0.92, 0.3], [s * 1.2, 0.66, 0.42], [s * 1.16, 0.42, 0.62], [s * 0.98, 0.36, 0.78]], 0.075, { c: v, onda: 0, n: 16 });
        for (let i = 0; i < 4; i++) k.at(s * (1.1 + i * 0.03), 0.84 - i * 0.13, 0.34 + i * 0.09, i * 1.9, () => k.at(0, 0, 0.05, 0, () => petalo(k, 0.24, 0.07, i % 2 ? v2 : v), 0.9));
        for (let i = 0; i < 3; i++) k.at(s * 0.98, 0.36, 0.78, (i - 1) * 0.6, () => k.cyl(0, 0.045, 0.24, 0, 0, 0.02, { c: '#c8d88a', rx: 1.5, s: 7 }));
      });
    }
    // le altre teste, ognuna col suo umore
    TESTE.forEach(([x, y, z, col, R], i) =>
      k.b(9 + i, () => {
        ciocca(k, [[x * 0.4, 1.3, z * 0.6], [x * 0.75, (1.3 + y) / 2 + 0.06, z], [x, y, z]], 0.06, { c: v, onda: 0, n: 12 });
        k.at(x, y, z, x * 0.7, () => {
          for (let j = 0; j < 9; j++) k.at(0, 0, 0, 0, () => petalo(k, R * 1.35, R * 0.34, col), 0, (j * TAU) / 9);
          k.sph(R * 0.5, 0, 0, 0.03, { c: '#e8b03a', kz: 0.6, s: 16 });
          for (const s of LATI) k.sph(R * 0.11, s * R * 0.2, R * 0.08, R * 0.3, { c: '#3a1420', s: 8 });
        }, -0.25);
      }),
    );
    return new Rig(k, B, 'bouquet', { ...o, handBone: 6, scale: o.h || 1 });
  },
  (r, s) => {
    const { dt, st, k = 0, sp = 0 } = s,
      t = r.t;
    let K = 8;
    r.set(1, 0.05 * S(t * 1.1), 0, 0.06 * S(t * 0.9));
    r.set(2, 0.05 * S(t * 1.1 - 0.6), 0.1 * S(t * 0.6), 0.08 * S(t * 0.9 - 0.6));
    r.set(3, 0.08 * S(t * 1.4), 0.22 * S(t * 0.7), 0.08 * S(t * 1.1));
    r.set(4, 0.05 + 0.16 * Math.max(0, S(t * 2.4)));
    for (const [a, q] of [[5, 1], [7, -1]]) {
      r.set(a, 0.1 * S(t * 1.5 + q), 0.2 * S(t * 0.9 + q), q * 0.14 * S(t * 1.2));
      r.set(a + 1, -0.15 + 0.2 * S(t * 1.8 + q), 0.25 * S(t * 1.1 - q));
    }
    for (let i = 0; i < 4; i++) r.set(9 + i, 0.14 * S(t * 1.3 + i * 1.7), 0, 0.16 * S(t * 1.05 + i * 2.1));
    if (st === 'wind') {
      r.set(2, -0.35);
      r.set(3, -0.3);
      r.set(4, 0.55);
      r.set(5, -1.4, 0, 0.5);
      r.set(7, -1.4, 0, -0.5);
    } else if (st === 'atk' || st === 'dash') {
      K = 24;
      const g = k < 0.45;
      r.set(1, g ? 0.3 : 0.1);
      r.set(2, g ? 0.55 : 0.1);
      r.set(4, g ? 0.7 : 0);
      r.set(5, g ? -0.4 : 0.2, g ? -0.9 : 0);
      r.set(7, g ? -0.4 : 0.2, g ? 0.9 : 0);
    } else if (st === 'cast') {
      r.set(3, -0.4);
      r.set(4, 0.6);
      for (let i = 0; i < 4; i++) r.set(9 + i, -0.35 + 0.2 * S(t * 12 + i));
    } else if (st === 'stun') r.set(3, 0.5, 0, 0.2 * S(t * 5));
    else if (st === 'die') {
      K = 4;
      r.set(2, 0.6);
      r.set(3, 0.9);
      r.set(5, 0.9);
      r.set(7, 0.9);
      for (let i = 0; i < 4; i++) r.set(9 + i, 0.9);
    }
    r.apply(K, dt);
    r.inner.rotation.y = st === 'spin' ? r.inner.rotation.y + dt * 11 : 0;
    crolla(r, st, k, dt, 0.2, -0.3);
    if (st !== 'die') r.inner.position.y = Math.abs(S(t * 7)) * 0.05 * clamp(sp);
  },
);

/* ---------- La Ambra Weapon ---------- */
// un guardiano di bronzo cresciuto attorno a una goccia d'ambra: dentro, l'ora che nessuno ha mai visto passare
reg(
  'arma',
  o => {
    const k = new Kit(),
      b = o.coat,
      b2 = o.trim,
      am = o.glowC,
      oro = '#e6b84a',
      P = { p: 4 },
      B = [
        [-1, 0, 0, 0],
        [0, 0, 0.98, 0], // 1 bacino
        [1, 0, 1.12, 0], // 2 busto
        [2, 0, 1.78, 0.14], // 3 testa
        [3, 0, 1.8, 0.24], // 4 mandibola
        [2, 0.58, 1.62, 0], // 5 braccio destro
        [5, 0.86, 1.16, -0.04], // 6
        [6, 0.94, 0.7, 0.14], // 7 mano
        [2, -0.58, 1.62, 0], // 8 braccio sinistro
        [8, -0.86, 1.16, -0.04], // 9
        [9, -0.94, 0.7, 0.14], // 10
        [0, 0.27, 0.92, 0], // 11 gambe
        [11, 0.33, 0.48, 0.1],
        [0, -0.27, 0.92, 0], // 13
        [13, -0.33, 0.48, 0.1],
        [2, 0, 1.62, -0.42], // 15 il quadrante sulla schiena
        [15, 0, 1.62, -0.42], // 16 lancetta lunga
        [15, 0, 1.62, -0.42], // 17 lancetta corta
        [1, 0, 0.92, -0.2], // 18 coda
        [18, 0, 0.66, -0.62],
        [19, 0, 0.42, -1.02],
        [2, 0, 1.34, 0.12], // 21 il cuore, che pulsa
      ],
      // piastra di corazza: bronzo scuro con l'orlo d'oro
      piastra = (L, x, y, z, ry = 0, rx = 0, rz = 0, c = b) => k.at(x, y, z, ry, () => k.lama(L, 0, 0, 0, { c, f: oro, p: 4 }), rx, rz),
      // cristallo d'ambra: due punte unite alla base
      gemma = (r, h, x, y, z, rx = 0, rz = 0, e = 0.85) => k.at(x, y, z, 0, () => k.cyl(r * 0.72, r, h * 0.62, 0, 0, 0, { c: am, e: e * 0.7, s: 6 }).cyl(0, r * 0.72, h * 0.38, 0, h * 0.62, 0, { c: '#ffd890', e: e * 0.7, s: 6 }), rx, rz);

    // gambe: coscia, ginocchio di cristallo, stinco e artigli
    for (const [g, s] of [[11, 1], [13, -1]]) {
      k.b(g, () => {
        k.giro([[0.13, -0.5], [0.19, -0.36], [0.24, -0.1], [0.2, 0.08], [0, 0.12]], s * 0.29, 0.92, 0.02, { c: b2, s: 16, ...P });
        piastra([[0, 0.12, 0.13, 0.13, 0.05], [0, -0.12, 0.17, 0.17, 0.07], [0, -0.4, 0.05, 0.05, 0.03]], s * 0.34, 0.92, 0.2, s * 0.3, 0.1);
      });
      k.b(g + 1, () => {
        gemma(0.09, 0.26, s * 0.33, 0.42, 0.22, 0.5, 0);
        k.giro([[0.11, -0.38], [0.15, -0.2], [0.17, 0], [0.12, 0.1], [0, 0.12]], s * 0.33, 0.46, 0.04, { c: b2, s: 14, ...P });
        piastra([[0, 0.12, 0.08, 0.08, 0.05], [0, -0.06, 0.13, 0.13, 0.06], [0, -0.36, 0.09, 0.09, 0.04]], s * 0.34, 0.44, 0.19, s * 0.2, 0.08);
        k.sph(0.18, s * 0.34, 0.1, 0.08, { c: b, ky: 0.62, kz: 1.35, s: 16, ...P });
        for (const q of [-1, 0, 1]) k.cyl(0, 0.06, 0.26, s * 0.34 + q * 0.12, 0.055, 0.36, { c: oro, rx: 1.62, mid: 1, ry: q * 0.3, s: 8, ...P });
        k.cyl(0, 0.05, 0.2, s * 0.34, 0.06, -0.2, { c: oro, rx: -1.62, mid: 1, s: 8, ...P });
      });
    }
    k.b(1, () => {
      k.sph(0.36, 0, 1, 0, { c: b2, ky: 0.62, kz: 0.8, s: 20, ...P });
      for (const [x, ry] of [[0, 0], [0.24, 0.6], [-0.24, -0.6]]) piastra([[0, 0.1, 0.11, 0.11, 0.05], [0, -0.14, 0.13, 0.13, 0.06], [0, -0.42, 0.02, 0.02, 0.02]], x, 1, 0.3 - Math.abs(x) * 0.35, ry, 0.14);
      for (let i = 0; i < 4; i++) k.tor(0.27 + i * 0.02, 0.035, 0, 1.12 + i * 0.055, 0, { c: i % 2 ? b : oro, rx: 1.57, s: 22, ...P });
    });
    k.b(2, () => {
      // la cassa toracica: costole di bronzo attorno all'ambra
      k.giro([[0.26, 0], [0.4, 0.14], [0.5, 0.36], [0.46, 0.52], [0.26, 0.62], [0, 0.66]], 0, 1.16, -0.06, { c: b2, s: 24, ...P });
      for (const s of LATI) {
        for (let i = 0; i < 4; i++) k.at(s * 0.16, 1.24 + i * 0.12, 0.22, s * 0.7, () => k.tor(0.27 - i * 0.012, 0.034, s * 0.06, 0, -0.14, { c: i % 2 ? oro : b, rx: 1.57, rz: s > 0 ? 0.2 : 1.6, arc: 1.9, s: 14, ...P }));
        // spallacci: tre piastre una sull'altra e un ciuffo di cristalli
        for (let i = 0; i < 3; i++) k.at(s * (0.62 + i * 0.07), 1.72 - i * 0.12, 0, 0, () => k.dome(0.3 - i * 0.045, 0, 0, 0, { c: i === 1 ? oro : b, ky: 0.62, ...P }), 0, s * (-0.35 - i * 0.28));
        for (const [r, h, x, z, rx, rz] of [[0.09, 0.62, 0.6, -0.02, 0, -0.42], [0.075, 0.46, 0.74, 0.08, 0.3, -0.75], [0.07, 0.44, 0.68, -0.16, -0.5, -0.55], [0.055, 0.3, 0.5, 0.12, 0.4, -0.2]]) gemma(r, h, s * x, 1.8, z, rx, s * rz);
      }
      k.cyl(0.13, 0.17, 0.2, 0, 1.72, 0.03, { c: b2, s: 16, ...P }).tor(0.17, 0.03, 0, 1.76, 0.04, { c: oro, rx: 1.4, s: 20, ...P });
    });
    // il cuore: la goccia, e dentro un orologio fermo a un'ora che non c'e'
    k.b(21, () => {
      k.sph(0.24, 0, 1.4, 0.3, { c: am, e: 1.15, ky: 1.2, kz: 0.7, s: 24 }).tor(0.25, 0.032, 0, 1.4, 0.36, { c: oro, s: 28, ...P });
      for (let i = 0; i < 13; i++) k.at(0, 1.4, 0.47, 0, () => k.box(0.014, 0.045, 0.012, 0, 0.13, 0, { c: '#3a1a08' }), 0, (i * TAU) / 13);
      k.box(0.014, 0.11, 0.012, 0, 1.4, 0.485, { c: '#3a1a08', rz: 0 }).at(0, 1.4, 0.485, 0, () => k.box(0.018, 0.075, 0.012, 0, 0, 0, { c: '#3a1a08' }), 0, 0.48);
    });
    // la testa: un elmo di pesce abissale, sei corna e un occhio per ogni quarto d'ora
    k.b(3, () => {
      k.sph(0.23, 0, 1.93, 0.14, { c: b, ky: 0.86, kz: 1.18, s: 22, ...P });
      piastra([[0, 0.3, 0.03, 0.03, 0.04], [0, 0.1, 0.13, 0.13, 0.09], [0, -0.06, 0.1, 0.1, 0.07], [0, -0.16, 0.02, 0.02, 0.03]], 0, 1.96, 0.36, 0, -0.42);
      for (const s of LATI) {
        k.at(s * 0.115, 1.94, 0.345, s * 0.55, () => k.box(0.12, 0.034, 0.04, 0, 0, 0, { c: o.eyes, e: 3.2, rz: s * 0.32, mid: 1 }).box(0.075, 0.024, 0.04, s * 0.02, -0.065, 0, { c: o.eyes, e: 2.6, rz: s * 0.32, mid: 1 }));
        for (const [x, y, z, l, r, a, q] of [[0.16, 2.06, 0.08, 0.62, 0.06, -0.55, -0.4], [0.2, 1.98, 0, 0.46, 0.05, -0.9, -0.85], [0.18, 1.86, -0.02, 0.32, 0.04, -1.2, -1.25]]) {
          ciocca(k, [[s * x, y, z], [s * (x - q * l * 0.55), y + l * 0.35, z + a * l * 0.45], [s * (x - q * l * 0.62), y + l * 0.95, z + a * l * 0.62]], r, { c: oro, onda: 0, n: 14 });
        }
      }
      for (let i = 0; i < 4; i++) k.at(0, 2.1 - i * 0.055, 0.14 - i * 0.12, 0, () => k.lama([[0, 0, 0.05, 0.05, 0.03], [0, 0.2 - i * 0.03, 0.002, 0.002, 0.004]], 0, 0, 0, { c: am, e: 0.9 }), -0.5 - i * 0.25);
      for (let i = 0; i < 6; i++) k.cyl(0.02, 0, 0.085, (i - 2.5) * 0.048, 1.755, 0.37 - Math.abs(i - 2.5) * 0.018, { c: '#fff0d0', s: 6 });
    });
    k.b(4, () => {
      k.sph(0.15, 0, 1.77, 0.24, { c: b2, ky: 0.42, kz: 1.05, s: 16, ...P }).cyl(0, 0.05, 0.2, 0, 1.7, 0.36, { c: oro, rx: 2.3, mid: 1, s: 8, ...P });
      for (let i = 0; i < 5; i++) k.cyl(0, 0.02, 0.08, (i - 2) * 0.05, 1.79, 0.36 - Math.abs(i - 2) * 0.02, { c: '#fff0d0', s: 6 });
    });
    for (const [a, s] of [[5, 1], [8, -1]]) {
      k.b(a, () => {
        k.giro([[0.1, -0.46], [0.13, -0.3], [0.15, -0.08], [0, 0.06]], s * 0.72, 1.58, -0.02, { c: b2, s: 14, rz: s * 0.52, ...P });
      });
      // avambraccio enorme, con le lancette come lame
      k.b(a + 1, () => {
        k.sph(0.13, s * 0.86, 1.14, -0.04, { c: oro, s: 16, ...P });
        k.giro([[0.13, -0.46], [0.2, -0.3], [0.21, -0.12], [0.13, 0.02], [0, 0.06]], s * 0.9, 1.1, 0.02, { c: b, s: 16, rx: -0.32, ...P });
        k.at(s * 1.07, 1.02, 0, s * 0.35, () => k.lama([[0, 0.3, 0.004, 0.004, 0.01], [0, 0.12, 0.06, 0.1, 0.05], [0, -0.14, 0.07, 0.13, 0.05], [0, -0.52, 0.002, 0.03, 0.01]], 0, 0, 0, { c: oro, f: '#fff0c0', p: 4 }), -0.25);
        for (let i = 0; i < 3; i++) gemma(0.045 - i * 0.006, 0.22 - i * 0.03, s * 0.98, 1.06 - i * 0.13, -0.1 + i * 0.05, -0.8, s * -0.8);
      });
      k.b(a + 2, () => {
        k.sph(0.14, s * 0.94, 0.66, 0.17, { c: b2, s: 16, ...P });
        for (let i = 0; i < 4; i++) {
          const q = i < 3 ? (i - 1) * 0.1 : s * -0.13;
          k.at(s * 0.94 + q, 0.6, 0.2 + (i < 3 ? 0.04 : 0.06), 0, () => k.cyl(0.045, 0.035, 0.16, 0, -0.08, 0, { c: b, mid: 1, s: 8, ...P }).cyl(0.035, 0, 0.24, 0, -0.26, 0.03, { c: oro, mid: 1, rx: -0.22, s: 7, ...P }), -0.35, i < 3 ? (i - 1) * 0.16 : s * -0.3);
        }
      });
    }
    // il quadrante della tredicesima ora: un'aureola che gira
    k.b(15, () => {
      k.tor(0.86, 0.045, 0, 1.62, -0.44, { c: oro, s: 52, ...P }).tor(0.72, 0.022, 0, 1.62, -0.44, { c: am, e: 1.2, s: 46 }).cyl(0.13, 0.13, 0.08, 0, 1.62, -0.44, { c: b, rx: 1.57, mid: 1, s: 20, ...P });
      for (let i = 0; i < 13; i++)
        k.at(0, 1.62, -0.44, 0, () => {
          k.box(0.035, 0.1, 0.05, 0, 0.74, 0, { c: '#ffe9a8', e: 1 });
          // raggi di cristallo, piu' lunghi in alto
          const h = 0.24 + 0.3 * Math.max(0, C((i * TAU) / 13));
          k.cyl(0.05, 0.065, h * 0.6, 0, 0.88, 0, { c: am, e: 0.8, s: 6 }).cyl(0, 0.05, h * 0.55, 0, 0.88 + h * 0.6, 0, { c: '#ffd890', e: 1.1, s: 6 });
        }, 0, (i * TAU) / 13);
      for (const a of [0.8, 2.3, 3.98, 5.48]) k.at(0, 1.62, -0.44, 0, () => k.box(0.05, 0.62, 0.035, 0, 0.12, 0, { c: b, ...P }), 0, a);
    });
    k.b(16, () => k.at(0, 1.62, -0.39, 0, () => k.lama([[0, -0.12, 0.03, 0.03, 0.02], [0, 0.3, 0.035, 0.035, 0.03], [0, 0.42, 0.07, 0.07, 0.03], [0, 0.68, 0.002, 0.002, 0.01]], 0, 0, 0, { c: '#fff0c0', e: 0.7 })));
    k.b(17, () => k.at(0, 1.62, -0.37, 0, () => k.lama([[0, -0.1, 0.04, 0.04, 0.02], [0, 0.22, 0.045, 0.045, 0.03], [0, 0.32, 0.085, 0.085, 0.03], [0, 0.48, 0.002, 0.002, 0.01]], 0, 0, 0, { c: '#fff0c0', e: 0.7 })));
    // la coda, vertebra per vertebra
    for (let j = 0; j < 3; j++)
      k.b(18 + j, () => {
        const [, , y, z] = B[18 + j],
          n = j < 2 ? B[19 + j] : [0, 0, 0.36, -1.5];
        for (let i = 0; i < 4; i++) {
          const u = i / 4,
            r = 0.2 - (j * 4 + i) * 0.014;
          k.sph(r, 0, y + (n[2] - y) * u, z + (n[3] - z) * u, { c: i % 2 ? b2 : b, s: 14, ...P });
          k.at(0, y + (n[2] - y) * u + r * 0.7, z + (n[3] - z) * u, 0, () => k.lama([[0, 0, r * 0.35, r * 0.35, 0.03], [0, r * 1.5, 0.002, 0.002, 0.005]], 0, 0, 0, { c: am, e: 0.8 }), -0.7);
        }
        if (j === 2) gemma(0.1, 0.5, 0, 0.36, -1.44, -1.75, 0);
      });
    return new Rig(k, B, 'arma', { ...o, handBone: 7, scale: o.h || 1, bound: 4 });
  },
  (r, s) => {
    const { dt, st, k = 0, sp = 0 } = s,
      t = r.t,
      w = sp > 0.4 ? S(t * 3.4) : 0,
      // le lancette corrono quando sta per colpire
      giro = (r.giro = (r.giro || 0) + dt * (st === 'wind' || st === 'cast' ? 9 : 0.9));
    let K = 6;
    r.set(1, 0, w * 0.12, w * 0.04);
    r.set(2, 0.06 + 0.035 * S(t * 0.9), -w * 0.12 + 0.05 * S(t * 0.45), 0);
    r.set(3, 0.04 * S(t * 0.8), 0.18 * S(t * 0.5), 0.03 * S(t * 0.7));
    r.set(4, 0.08 + 0.06 * S(t * 1.1));
    r.set(5, -w * 0.35 - 0.1, 0, 0.1 + 0.04 * S(t * 0.9));
    r.set(6, -0.32 + 0.05 * S(t * 1.1));
    r.set(7, 0.15 * S(t * 0.9));
    r.set(8, w * 0.35 - 0.1, 0, -0.1 - 0.04 * S(t * 0.9));
    r.set(9, -0.32 + 0.05 * S(t * 1.1 + 1));
    r.set(10, 0.15 * S(t * 0.9 + 1));
    r.set(11, w * 0.45);
    r.set(12, Math.max(0, -w) * 0.6);
    r.set(13, -w * 0.45);
    r.set(14, Math.max(0, w) * 0.6);
    for (let i = 0; i < 3; i++) r.set(18 + i, 0.08 * S(t * 0.8 - i * 0.6), 0.22 * S(t * 0.7 - i * 0.7));
    if (st === 'wind') {
      r.set(2, -0.28);
      r.set(3, -0.35);
      r.set(4, 0.55);
      r.set(5, -0.5, 0, 1.25);
      r.set(8, -0.5, 0, -1.25);
      r.set(6, -1.1);
      r.set(9, -1.1);
    } else if (st === 'atk' || st === 'dash') {
      K = 18;
      const g = k < 0.5,
        m = s.v === 1 ? [8, 5] : [5, 8];
      r.set(2, g ? 0.42 : 0.15, (s.v === 1 ? 1 : -1) * (g ? 0.55 : -0.1));
      r.set(m[0], g ? -1.9 : -0.2, 0, 0);
      r.set(m[0] + 1, -0.15);
      r.set(m[1], 0.5);
      r.set(4, 0.4);
    } else if (st === 'cast') {
      K = 10;
      r.set(2, -0.2);
      r.set(3, -0.45);
      r.set(4, 0.7);
      r.set(5, -1.2, 0, 1);
      r.set(8, -1.2, 0, -1);
    } else if (st === 'stun' || st === 'die') {
      K = st === 'die' ? 3 : 6;
      r.set(2, 0.6);
      r.set(3, 0.55);
      r.set(5, 0.3, 0, 0.15);
      r.set(8, 0.3, 0, -0.15);
      r.set(11, -0.9);
      r.set(12, 1.3);
      r.set(13, -0.9);
      r.set(14, 1.3);
    }
    r.apply(K, dt);
    r.b[15].rotation.z = -t * 0.12;
    r.b[16].rotation.z = -giro;
    r.b[17].rotation.z = -giro / 13;
    r.b[21].scale.setScalar(1 + 0.05 * Math.max(0, S(t * 2.6)) ** 6);
    r.inner.rotation.y = st === 'spin' ? r.inner.rotation.y + dt * 7 : 0;
    crolla(r, st, k, dt, 0.18, -0.42);
    if (st !== 'die') r.inner.position.y = Math.abs(w) * 0.05;
  },
);
