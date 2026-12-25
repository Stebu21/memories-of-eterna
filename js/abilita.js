// Abilità, mosse limite e aiuti dei compagni.
import { THREE, TAU, dist2, clamp } from './core.js';
import { HEROES } from './data.js';
import * as snd from './audio.js';
import { UI } from './ui.js';
import { balza, fusa } from './gatti.js';
import { freccia } from './creature.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const dir = a => V(Math.sin(a), 0, Math.cos(a));
const amici = G => [G.P, ...G.compagni().filter(e => e.st !== 'die')];

export function guarisci(G, e, h) {
  if (e.st === 'die') return;
  e.hp = Math.min(e.max, e.hp + h);
  UI.num(e, '+' + Math.round(h), '#9aff9a');
  G.fx.emit(e.p.x, e.p.y + 1, e.p.z, '#c8ffb0', { n: 22, sp: 2, g: -3, life: 1 });
}
const curaTutti = (G, f, pw) => {
  for (const e of amici(G)) guarisci(G, e, e.max * f + pw);
  snd.sfx('heal');
};
const vicini = (G, p, R) => G.foes().filter(e => dist2(e.p, p) < R + e.r);
const terreno = (G, x, z) => V(x, G.world.height(x, z), z);

// x: { P chi lancia, pw potenza, F direzione, t bersaglio, pl opzioni del colpo, C posa e colore }
const A = {
  // Ste: il blu riavvolge, il rosso accelera, l'istante ferma, il viola cancella
  ora_blu({ G, P, pw, t, C, rk }) {
    C('#8ac0ff');
    const q = t ? t.p.clone() : V(P.p.x, 0, P.p.z).addScaledVector(dir(P.yaw), 7);
    sfera(G, q.x, q.z, '#3f8aff', 2.9, 0.75, 1.5);
    G.zone({ x: q.x, z: q.z, r: 4.8, delay: 0.28, live: 2.5, tick: 0.42, dmg: pw * 0.34, team: 0, c: '#5aa8ff', vc: '#5aa8ff', pl: { pl: 1, kb: 0, slow: 1 + rk }, sfx: 'risucchio', burst: 1, vortice: 1 });
  },
  ora_rossa({ G, P, pw, t, C }) {
    C('#ff9aa8');
    const q = t && dist2(t.p, P.p) < 15 ? t.p.clone() : V(P.p.x, 0, P.p.z).addScaledVector(dir(P.yaw), 5);
    // il centro dell'urto sta un passo prima del bersaglio: tutto vola via da Ste
    const a = Math.atan2(q.x - P.p.x, q.z - P.p.z);
    q.x -= Math.sin(a) * 0.8;
    q.z -= Math.cos(a) * 0.8;
    sfera(G, q.x, q.z, '#ff3a55', 0.36, 0.5, 1.2);
    G.zone({ x: q.x, z: q.z, r: 4.4, delay: 0.3, dmg: pw * 2.3, team: 0, c: '#ff5a72', pl: { pl: 1, stun: 0.7, kb: 13 }, sfx: 'boom', burst: 1 });
    G.zone({ x: q.x, z: q.z, r: 6.4, hole: 4.2, delay: 0.42, dmg: pw * 0.9, team: 0, c: '#ffa0ac', pl: { pl: 1, kb: 9 }, burst: 1 });
    G.later(0.3, () => (G.shake = 0.35));
  },
  istante({ G, P, pw, C, rk }) {
    C('#e8ecff');
    P.inv = Math.max(P.inv || 0, G.time + 3);
    for (const e of amici(G)) e.shield = Math.max(e.shield || 0, e.max * 0.16);
    P.shT = G.time + 9;
    UI.num(P, 'Fermi tutti', '#e8ecff');
    G.zone({ x: P.p.x, z: P.p.z, r: 7.2, delay: 0.12, dmg: pw * 1.2, team: 0, c: '#cfd8ff', pl: { pl: 1, stun: 2.4 + rk * 0.3, slow: 6, kb: 0 }, holy: 1, sfx: 'fermo', burst: 1 });
    bolla(G, P, 3);
  },
  crepuscolo({ G, P, pw, C, F }) {
    C('#d0a8ff');
    P.dur = 0.75;
    const n = V(F.z, 0, -F.x),
      x0 = P.p.x + F.x * 1.6,
      z0 = P.p.z + F.z * 1.6;
    // i due colori si avvicinano davanti alle mani, si toccano, e parte il viola
    for (const [s, c] of [[1, '#3f8aff'], [-1, '#ff3a55']]) {
      const m = sfera(G, x0 + n.x * s * 1.5, z0 + n.z * s * 1.5, c, 0.5, 0.32, 1.35, (o, u) => o.position.set(x0 + n.x * s * 1.5 * (1 - u * u), o.position.y, z0 + n.z * s * 1.5 * (1 - u * u)));
      m.position.y += 0;
    }
    snd.sfx('risucchio');
    G.later(0.46, () => {
      sfera(G, x0, z0, '#9a4aff', 0.62, 1.15, 1.5, (o, u) => {
        const x = x0 + F.x * 17 * u,
          z = z0 + F.z * 17 * u;
        o.position.set(x, G.world.height(x, z) + 1.5, z);
        G.fx.emit(x, o.position.y, z, '#c08aff', { n: 5, sp: 3, up: 0, g: 0, life: 0.6, size: 0.3 });
      });
      snd.sfx('raggio');
      G.shake = 0.6;
    });
    G.zone({ x: P.p.x + F.x * 9, z: P.p.z + F.z * 9, r: 9, w: 2.3, ry: P.yaw, shape: 1, delay: 0.62, dmg: pw * 5, team: 0, c: '#a86aff', pl: { pl: 1, stun: 1.4, kb: 7 }, sfx: 'boom', burst: 1 });
  },
  iaijutsu({ G, P, pw }) {
    G.act(P, 'dash', 0.3);
    P.dash = 26;
    P.dashHit = { dmg: pw * 1.8, o: { pl: 1, stun: 0.7, kb: 3, crit: 25 }, h: [] };
    P.inv = G.time + 0.38;
    G.slash(P, 3.2, 0.1, '#ffe0d8');
    G.later(0.16, () => G.slash(P, 3.4, -0.2, '#ff8a7a', 1));
    snd.sfx('lama');
  },
  vento({ G, P, pw }) {
    G.act(P, 'atk', 0.42, 1);
    P.did = 1;
    G.slash(P, 3, 0, '#d8fff0', 1);
    for (const q of [-0.16, 0, 0.16]) G.shot(P, dir(P.yaw + q), { c: '#c8ffe8', dmg: pw * 0.75, sp: 21, s: 1.5, r: 1, life: 0.95, pierce: 1, y: 1, scia: 1 });
    snd.sfx('lama');
  },
  danza({ G, P, pw, rk }) {
    P.inv = G.time + 1.3;
    P.dance = { n: 5 + rk, t: 0, d: pw * 1.05, c: '#ffc0b0' };
    snd.sfx('cast');
  },
  sisma({ G, P, pw, F }) {
    G.act(P, 'atk', 0.8, 2);
    P.did = 1;
    for (let k = 1; k < 6; k++) G.zone({ x: P.p.x + F.x * k * 2.3, z: P.p.z + F.z * k * 2.3, r: 1.7 + k * 0.35, delay: 0.3 + k * 0.09, dmg: pw * 1.7, team: 0, c: '#ffb050', pl: { pl: 1, stun: 1.2 }, sfx: k % 2 ? 'boom' : 0, burst: 1 });
  },
  scintille({ G, P, pw }) {
    G.act(P, 'atk', 0.6, 2);
    P.did = 1;
    G.later(0.24, () => {
      G.arc(P, 3.4, 1.4, pw * 0.9, { pl: 1, kb: 5 });
      for (let k = -3; k < 4; k++) G.shot(P, dir(P.yaw + k * 0.17), { c: '#ffae4a', s: 0.6, dmg: pw * 0.6, sp: 17, life: 0.55, y: 0.7 });
      G.shake = 0.2;
      snd.sfx('incudine');
    });
  },
  scudo({ G, P, pw, C }) {
    C('#ffc890');
    for (const e of amici(G)) {
      e.shield = e.max * 0.26 + pw * 0.6;
      G.fx.emit(e.p.x, e.p.y + 1, e.p.z, '#ffc890', { n: 26, sp: 3, g: 0, life: 0.8 });
    }
    P.shT = G.time + 14;
    snd.sfx('incudine');
  },
  maglio({ G, P, pw, t }) {
    const q = t && dist2(t.p, P.p) < 14 ? t.p.clone() : P.p.clone().addScaledVector(dir(P.yaw), 5);
    G.act(P, 'atk', 0.75, 2);
    P.did = 1;
    P.inv = G.time + 0.6;
    const o = P.p.clone();
    q.sub(o);
    q.setLength(Math.max(0, q.length() - (t ? t.r + 1 : 0)));
    for (let i = 1; i <= 10; i++)
      G.later(i * 0.032, () => {
        P.p.x = o.x + (q.x * i) / 10;
        P.p.z = o.z + (q.z * i) / 10;
        G.world.solve(P.p, 0.4);
      });
    G.later(0.36, () => {
      fulmine(G, P.p, '#ffd9a0');
      G.zone({ x: P.p.x, z: P.p.z, r: 4.4, delay: 0.01, dmg: pw * 2.7, team: 0, c: '#ffc070', pl: { pl: 1, stun: 1.6, kb: 7 }, sfx: 'boom', burst: 1 });
      G.shake = 0.45;
    });
  },
  colata({ G, P, pw, C, F }) {
    C('#ff8a3a');
    G.zone({ x: P.p.x + F.x * 7, z: P.p.z + F.z * 7, r: 7, w: 1.8, ry: P.yaw, shape: 1, delay: 0.3, live: 5, tick: 0.55, dmg: pw * 0.72, team: 0, c: '#ff7a2a', pl: { pl: 1, kb: 0, slow: 1 }, sfx: 'boom', burst: 1, fuoco: 1 });
  },
  // Fabri: arco, e due gatti
  raffica({ G, P, pw, t }) {
    for (let k = 0; k < 5; k++)
      G.later(k * 0.11, () => {
        if (P.st === 'die') return;
        if (P.st !== 'roll') {
          G.act(P, 'atk', 0.3);
          P.did = 1;
          P.k = 0.36;
        }
        const e = t && t.st !== 'die' ? t : G.near(P.p, 16);
        G.shot(P, dir(P.yaw + (k - 2) * 0.13), { c: '#c8ff9a', dmg: pw * 0.62, sp: 25, s: 0.9, hom: 7, tgt: e, life: 1.3 });
        snd.sfx('arco');
      });
  },
  agguato({ G, P, pw, t, C, rk }) {
    C('#e4f0d0');
    snd.sfx('fischio');
    const q = t ? t.p : V(P.p.x, 0, P.p.z).addScaledVector(dir(P.yaw), 6);
    for (const i of [0, 1]) balza(G, i, t || q.clone(), c => G.fx.emit(c.p.x, c.p.y + 0.7, c.p.z, i ? '#ffb43a' : '#8ae08a', { n: 26, sp: 5, up: 2, life: 0.6 }), i * 0.16);
    for (const i of [0, 1]) G.zone({ x: q.x, z: q.z, f: t, r: 3.4 + i * 0.5, delay: 0.42 + i * 0.16, dmg: pw * (1.25 - i * 0.2), team: 0, c: i ? '#ffc85a' : '#a8f08a', pl: { pl: 1, stun: 2 + rk * 0.25, slow: 3, kb: 1 }, sfx: i ? 0 : 'crit', burst: 1 });
    G.tb.forza = Math.max(G.tb.forza || 0, 6 + rk);
    G.later(0.5, () => UI.num(P, 'Preda!', '#d8ff9a'));
  },
  pioggia({ G, P, pw, t, C }) {
    G.act(P, 'atk', 0.6);
    P.did = 1;
    snd.sfx('arco');
    const q = t ? t.p.clone() : V(P.p.x, 0, P.p.z).addScaledVector(dir(P.yaw), 8);
    piovono(G, q.x, q.z, 5, 5, 0.3);
    G.zone({ x: q.x, z: q.z, r: 5.2, delay: 0.55, live: 2.2, tick: 0.42, dmg: pw * 0.52, team: 0, c: '#b8f08a', pl: { pl: 1, kb: 0, slow: 2 }, sfx: 'hit', burst: 1 });
  },
  fusa({ G, pw, C }) {
    C('#ffd0dc');
    curaTutti(G, 0.26, pw * 0.6);
    for (let k = 1; k < 4; k++) G.later(k * 1.5, () => curaTutti(G, 0.05, pw * 0.1));
    fusa(G);
  },
  cura({ G, pw, C }) {
    C('#ffe9a0');
    curaTutti(G, 0.24, pw * 0.9);
  },
  raggio({ G, P, pw, C, F, H }) {
    C(H.c);
    G.zone({ x: P.p.x + F.x * 7.5, z: P.p.z + F.z * 7.5, r: 7.5, w: 1.2, ry: P.yaw, shape: 1, delay: 0.22, dmg: pw * 1.8, team: 0, c: H.c, pl: { pl: 1, stun: 0.5 }, sfx: 'raggio', burst: 1 });
  },
  cerchio({ G, P, pw, C }) {
    C('#ffe9a0');
    G.zone({ x: P.p.x, z: P.p.z, r: 5, delay: 0.1, live: 7, tick: 0.6, dmg: pw * 0.42, team: 0, c: '#ffdf8a', pl: { pl: 1, kb: 0 }, heal: 0.022, holy: 1, sfx: 'heal' });
  },
  giudizio({ G, P, pw, C }) {
    C('#fff0b0');
    for (const e of vicini(G, P.p, 13).slice(0, 7)) G.zone({ x: e.p.x, z: e.p.z, r: 2.6, delay: 0.55 + Math.random() * 0.4, dmg: pw * 2.7, team: 0, c: '#fff0a0', pl: { pl: 1, stun: 1.2 }, sfx: 'boom', burst: 1, star: 1 });
  },
  granata({ G, P, pw, t, C, rk }) {
    C('#ffd08a');
    const q = t ? t.p : V(P.p.x, 0, P.p.z).addScaledVector(dir(P.yaw), 6),
      x = q.x,
      z = q.z;
    lancio(G, P.p, x, z, '#ffb04a', 0.42);
    G.zone({ x, z, r: 4.4, delay: 0.42, dmg: pw * 1.35, team: 0, c: '#fff0b0', pl: { pl: 1, stun: 1.6 + rk * 0.3, kb: 3 }, sfx: 'boom', burst: 1 });
  },
  mine({ G, P, pw, t, C }) {
    C('#ffb060');
    const q = t ? t.p : V(P.p.x, 0, P.p.z).addScaledVector(dir(P.yaw), 5);
    mina(G, q.x, q.z, 0.45, pw * 1.3, 1);
    for (let i = 0; i < 4; i++) {
      const a = P.yaw + (i * TAU) / 4 + 0.7;
      mina(G, q.x + Math.sin(a) * 3.4, q.z + Math.cos(a) * 3.4, 0.75 + i * 0.28, pw * 1.05, 1);
    }
  },
  carica({ G, P, pw, C, F }) {
    C('#ffc890');
    G.zone({ x: P.p.x + F.x * 7, z: P.p.z + F.z * 7, r: 7, w: 1.7, ry: P.yaw, shape: 1, delay: 0.5, dmg: pw * 2.5, team: 0, c: '#ff9a3a', pl: { pl: 1, stun: 0.8, kb: 7, crit: 15 }, sfx: 'boom', burst: 1 });
    for (let k = 1; k < 6; k++) G.zone({ x: P.p.x + F.x * k * 2.6, z: P.p.z + F.z * k * 2.6, r: 1.2, delay: 0.46 + k * 0.05, dmg: 0, team: 0, c: '#ffd890', burst: 1 });
  },
  ponte({ G, P, pw, t, C }) {
    C('#ffa04a');
    const q = t ? t.p : V(P.p.x, 0, P.p.z).addScaledVector(dir(P.yaw), 7),
      x = q.x,
      z = q.z;
    bailey(G, x, z, P.yaw + Math.PI / 2);
    G.zone({ x, z, r: 5.2, delay: 0.62, dmg: pw * 3.8, team: 0, c: '#ff9a3a', pl: { pl: 1, stun: 2, kb: 5 }, sfx: 'boom', burst: 1 });
    for (const s of [-1, 1]) G.zone({ x: x + Math.cos(P.yaw) * s * 5.4, z: z - Math.sin(P.yaw) * s * 5.4, r: 2.4, delay: 0.72, dmg: pw * 0.9, team: 0, c: '#ffc07a', pl: { pl: 1 }, burst: 1 });
  },
  sonno({ G, P, pw, C, F, rk }) {
    C('#e0a0ff');
    G.zone({ x: P.p.x + F.x * 5, z: P.p.z + F.z * 5, r: 5.4, delay: 0.25, dmg: pw * 0.5, team: 0, c: '#d8a0ff', pl: { pl: 1, stun: 2.8 + rk * 0.3, slow: 5, kb: 0 }, holy: 1, sfx: 'fata', burst: 1 });
  },
  rugiada({ G, pw, C }) {
    C('#a0e8ff');
    curaTutti(G, 0.2, pw * 0.8);
    G.P.vig += 14;
    snd.sfx('fata');
  },
  petali({ G, P, pw, t, C }) {
    C('#d8b0ff');
    const q = t ? t.p : V(P.p.x, 0, P.p.z).addScaledVector(dir(P.yaw), 6);
    G.zone({ x: q.x, z: q.z, r: 5.2, delay: 0.3, live: 3.6, tick: 0.42, dmg: pw * 0.55, team: 0, c: '#c89aff', pl: { pl: 1, kb: 0, slow: 1 }, sfx: 'ferro', burst: 1, vortice: 1 });
  },
  onda({ G, P, pw, C, F }) {
    C('#7ac8ff');
    for (let k = 1; k < 7; k++) G.zone({ x: P.p.x + F.x * k * 2.4, z: P.p.z + F.z * k * 2.4, r: 1.4, w: 5.5, ry: P.yaw, shape: 1, delay: 0.2 + k * 0.13, dmg: pw * (k === 1 ? 2 : 1.25), team: 0, c: '#6ac0ff', pl: { pl: 1, kb: 9, slow: 3 }, sfx: k % 2 ? 'onda' : 0, burst: 1 });
  },
  abbaglio({ G, P, pw, C, rk }) {
    C('#fff0a0');
    G.zone({ x: P.p.x, z: P.p.z, r: 6.6, delay: 0.15, dmg: pw * 0.9, team: 0, c: '#ffe98a', pl: { pl: 1, stun: 1.8 + rk * 0.25 }, sfx: 'raggio', burst: 1 });
  },
  petaliluce({ G, pw, C }) {
    C('#ffe9a0');
    curaTutti(G, 0.2, pw * 0.8);
    G.tb.forza = Math.max(G.tb.forza || 0, 4);
  },
  stelle({ G, P, pw, C }) {
    C('#ffe07a');
    const l = vicini(G, P.p, 14);
    for (let k = 0; k < 9; k++) {
      const e = l[k % (l.length || 1)],
        a = Math.random() * TAU,
        q = e ? e.p : P.p,
        R = e && k < l.length ? 0 : 1 + Math.random() * 4;
      G.zone({ x: q.x + Math.sin(a) * R, z: q.z + Math.cos(a) * R, r: 2.5, delay: 0.5 + k * 0.12, dmg: pw * 1.35, team: 0, c: '#ffe07a', pl: { pl: 1, stun: 0.5 }, sfx: k % 2 ? 0 : 'boom', burst: 1, star: 1 });
    }
  },
};
export function usa(G, i) {
  const P = G.P;
  if (!P || P.st === 'die' || P.st === 'hit' || P.dance || (P.st === 'roll' && P.k < 0.6)) return;
  const H = HEROES[P.h],
    a = H.ab[i],
    rk = G.rank(P.h, a);
  if (!rk) return UI.toast(`Si sblocca al livello ${a[5]}`);
  if (P.cd[i] > 0) return;
  if (P.vig < a[2]) return UI.toast('Vigore insufficiente');
  const st = G.stats();
  P.vig -= a[2];
  P.cd[i] = P['cm' + i] = a[3] * st.cdr;
  const t = G.aim(20);
  if (t) P.yaw = Math.atan2(t.p.x - P.p.x, t.p.z - P.p.z);
  const C = c => {
    G.act(P, 'cast', 0.5);
    snd.sfx('cast');
    G.fx.emit(P.p.x, P.p.y + 1.3, P.p.z, c, { n: 20, sp: 3, g: 0 });
  };
  A[a[0]]({ G, P, H, t, rk, C, F: dir(P.yaw), pw: st.dmg * st.abil * (1 + 0.25 * (rk - 1)) });
  UI.dirty = 1;
}

/* ---------- Effetti ---------- */
export function fulmine(G, p, c) {
  const y = G.world.height(p.x, p.z);
  let x = p.x + (Math.random() - 0.5) * 3,
    z = p.z + (Math.random() - 0.5) * 3;
  for (let h = 15; h >= 0; h -= 0.6) {
    const u = h / 15;
    x += (p.x - x) * (1 - u) * 0.4 + (Math.random() - 0.5) * 1.1 * u;
    z += (p.z - z) * (1 - u) * 0.4 + (Math.random() - 0.5) * 1.1 * u;
    G.fx.emit(x, y + h, z, c, { n: 3, sp: 0.25, up: 0, g: 0, life: 0.32, size: 0.5, spread: 0.05 });
  }
  G.fx.emit(p.x, y + 0.5, p.z, c, { n: 22, sp: 7, up: 3, life: 0.5 });
  G.shake = Math.max(G.shake, 0.16);
  snd.sfx('tuono');
}
// oggetto di scena che dura poco: passo(m, t) lo muove, a fine corsa sparisce
function provvisorio(G, x, z, dura, fai, passo, ry = 0) {
  const m = G.world.obj(x, z, fai, ry),
    y = m.position.y;
  let t = 0;
  const f = dt => {
    t += dt;
    passo?.(m, t, y);
    if (t < dura || !m.visible) return;
    m.visible = false;
    G.world.g.remove(m);
    m.geometry.dispose();
    G.world.anims = G.world.anims.filter(q => q !== f);
  };
  passo?.(m, 0, y);
  G.world.anims.push(f);
  return m;
}
// una sfera di luce: cresce, resta, si spegne. moto(m, u) la sposta, u da 0 a 1
function sfera(G, x, z, c, dura, r, y, moto) {
  const m = provvisorio(
    G, x, z, dura,
    k => k.sph(1, 0, 0, 0, { c, e: 2.2, s: 18 }).tor(1.35, 0.035, 0, 0, 0, { c: '#ffffff', e: 1.6, rx: 1.2, s: 28 }).tor(1.55, 0.03, 0, 0, 0, { c, e: 2.4, rx: -0.9, ry: 0.6, s: 28 }),
    (o, t, y0) => {
      const u = clamp(t / dura);
      if (!moto) o.position.y = y0 + y;
      o.scale.setScalar(Math.max(0.01, r * Math.min(1, u * 7, (1 - u) * 7 + 0.05) * (1 + Math.sin(t * 22) * 0.05)));
      o.rotation.set(t * 3, t * 7, 0);
      moto?.(o, u);
    },
  );
  m.position.y = G.world.height(x, z) + y;
  return m;
}
// l'istante fermo: anelli d'orologio sospesi attorno a chi lo lancia
function bolla(G, P, dura) {
  provvisorio(
    G, P.p.x, P.p.z, dura,
    k => {
      k.tor(1.75, 0.022, 0, 0, 0, { c: '#cfd8ff', e: 2, s: 48 }).tor(1.75, 0.022, 0, 0, 0, { c: '#9ab4ff', e: 2, rx: 1.57, s: 48 }).tor(1.6, 0.018, 0, 0, 0, { c: '#c08aff', e: 2, ry: 1.57, s: 48 });
      for (let i = 0; i < 12; i++) k.at(0, 0, 0, (i * TAU) / 12, () => k.box(0.03, i % 3 ? 0.12 : 0.26, 0.03, 0, i % 3 ? -0.06 : -0.13, 1.75, { c: '#ffffff', e: 2 }));
    },
    (m, t) => {
      const u = clamp(t / dura);
      m.position.set(P.p.x, P.p.y + 1.1, P.p.z);
      m.scale.setScalar(Math.max(0.01, Math.min(1, u * 14, (1 - u) * 9)));
      m.rotation.y = t * 0.5;
    },
  );
}
// frecce che cadono dal cielo, a ondate
function piovono(G, x, z, R, n, da = 0) {
  for (let w = 0; w < n; w++)
    G.later(da + w * 0.4, () => {
      const L = Array.from({ length: 9 }, () => [Math.random() * TAU, Math.sqrt(Math.random()) * R, Math.random() * 3]);
      provvisorio(
        G, x, z, 0.75,
        k => L.forEach(([a, r, h]) => k.at(Math.sin(a) * r, h, Math.cos(a) * r, 0, () => freccia(k), 1.42)),
        (m, t, y) => (m.position.y = y + Math.max(-2.6, 11 - t * 38)),
      );
      G.later(0.3, () => snd.sfx('arco'));
    });
}
// una mina: si accende, lampeggia e salta
function mina(G, x, z, attesa, dmg, pl) {
  if (G.world.sdf(x, z) > 0) return;
  provvisorio(G, x, z, attesa, k => k.cyl(0.34, 0.42, 0.12, 0, 0, 0, { c: '#e9eef2', p: 4, s: 14 }).cyl(0.13, 0.16, 0.08, 0, 0.11, 0, { c: '#ff7a2a', e: 2.4, s: 10 }).tor(0.36, 0.025, 0, 0.1, 0, { c: '#5ae0ff', e: 1.6, rx: 1.57, s: 16 }), (m, t, y) => (m.position.y = y - 0.2 * (1 - clamp(t * 9))));
  G.zone({ x, z, r: 2.3, delay: attesa, dmg, team: 0, c: '#ffae4a', pl: { pl, stun: 0.7, slow: 2, kb: 4 }, sfx: 'boom', burst: 1 });
}
// lancio a parabola di una granata
function lancio(G, da, x, z, c, dura) {
  const x0 = da.x,
    z0 = da.z,
    fine = G.world.height(x, z) - G.world.height(x0, z0);
  provvisorio(G, x0, z0, dura, k => k.sph(0.13, 0, 0, 0, { c: '#e9eef2', ky: 1.25, p: 4, s: 10 }).tor(0.13, 0.018, 0, 0, 0, { c: '#5ae0ff', e: 2, rx: 1.57, s: 14 }).cyl(0.05, 0.06, 0.1, 0, 0.14, 0, { c: '#20262e', s: 8 }).sph(0.05, 0, 0.27, 0, { c, e: 3, s: 7 }), (m, t, y) => {
    const u = clamp(t / dura);
    m.position.set(x0 + (x - x0) * u, y + 1.3 * (1 - u) + fine * u + Math.sin(u * Math.PI) * 2.6, z0 + (z - z0) * u);
    m.rotation.x = t * 14;
  });
}
// un ponte Bailey: pannelli a croce e assi, cade dal cielo e resta un attimo a terra
function bailey(G, x, z, ry) {
  provvisorio(G, x, z, 2.3, k => {
    for (const s of [-1, 1]) {
      k.box(9, 0.16, 0.14, 0, 0.1, s * 1.25, { c: '#5f6a4a', p: 4 }).box(9, 0.16, 0.14, 0, 1.3, s * 1.25, { c: '#5f6a4a', p: 4 });
      for (let i = 0; i < 6; i++) {
        k.box(0.13, 1.2, 0.13, -4.4 + i * 1.76, 0.14, s * 1.25, { c: '#4c5639', p: 4 });
        if (i < 5) for (const q of [-1, 1]) k.box(2.05, 0.08, 0.08, -3.52 + i * 1.76, 0.8, s * 1.25, { c: '#77825c', rz: q * 0.6, mid: 1, p: 4 });
      }
    }
    for (let i = 0; i < 15; i++) k.box(0.52, 0.09, 2.7, -4.2 + i * 0.6, 0.22, 0, { c: i % 2 ? '#8a6a44' : '#7a5a38', p: 2 });
  }, (m, t, y) => {
    m.position.y = t < 0.6 ? y + 14 * (1 - (t / 0.6) ** 2) : y + Math.max(0, Math.sin((t - 0.6) * 16)) * 0.22 * Math.max(0, 1 - (t - 0.6) * 3) - clamp((t - 1.8) * 2.4) * 1.6;
    m.rotation.z = t < 0.6 ? 0.12 * (1 - t / 0.6) : 0;
  }, ry);
}

/* ---------- Mosse limite ---------- */
export function limite(G, P) {
  const H = HEROES[P.h],
    st = G.stats(),
    pw = st.dmg * st.abil,
    pl = o => ({ pl: 1, ...o }),
    tutti = () => vicini(G, P.p, 20);
  UI.cutin(P.h, H.lim[0], H.lim[1]);
  snd.sfx('limite');
  G.stop = G.fast ? 0.01 : 1.05;
  G.act(P, 'cast', 0.9);
  P.inv = G.time + 3;
  G.shake = 0.5;
  const su = (mult, o, f) =>
    G.later(0.12, () => {
      for (const e of tutti()) {
        f?.(e);
        G.hurt(e, pw * mult, pl({ from: P.p, ...o }));
      }
      snd.sfx('boom');
      G.shake = 0.9;
    });
  const anello = (c, n = 3) => {
    for (let i = 1; i <= n; i++) G.zone({ x: P.p.x, z: P.p.z, r: i * 5, delay: 0.1 + i * 0.12, dmg: 0, team: 0, c, burst: 1, holy: i === n });
  };
  ({
    ste() {
      anello('#a98aff');
      su(5.5, { stun: 4, slow: 8, kb: 0 }, e => fulmine(G, e.p, '#c8b0ff'));
    },
    riki() {
      P.inv = G.time + 2.6;
      P.dance = { n: 12, t: 0.1, d: pw * 0.95, c: '#ff9a8a' };
    },
    pasq() {
      anello('#ff9a4a');
      for (const e of amici(G)) e.shield = e.max * 0.4;
      P.shT = G.time + 14;
      su(5.2, { stun: 2, kb: 9 });
    },
    fabri() {
      anello('#a8f08a');
      G.tb.forza = 14;
      snd.sfx('fischio');
      const l = tutti();
      for (const i of [0, 1]) if (l.length) balza(G, i, l[i % l.length], null, i * 0.1);
      for (const e of l.slice(0, 5)) piovono(G, e.p.x, e.p.z, 1.6, 2);
      G.later(0.3, () => su(4.4, { stun: 2.4, kb: 4 }));
    },
    elly() {
      anello('#d8ffe0');
      for (const e of G.compagni())
        if (e.st === 'die') {
          e.st = 'idle';
          e.hp = 1;
        }
      curaTutti(G, 1, 0);
      su(2.6, { stun: 1.5 });
    },
    mirko() {
      anello('#ff9a3a');
      su(4.6, { stun: 3, kb: 8 }, e => {
        for (let i = 0; i < 3; i++) mina(G, e.p.x + Math.sin(i * 2.1) * 1.6, e.p.z + Math.cos(i * 2.1) * 1.6, 0.25 + i * 0.16, pw * 0.35, 1);
      });
    },
    vero() {
      anello('#e08aff');
      curaTutti(G, 0.35, 0);
      su(4, { stun: 4.5, slow: 7, kb: 0 });
    },
    sofy() {
      anello('#ffe07a');
      const l = tutti();
      for (let k = 0; k < 28; k++)
        G.later(0.1 + k * 0.05, () => {
          const a = P.yaw + (Math.random() - 0.5) * 5;
          G.shot(P, V(Math.sin(a), 0.6, Math.cos(a)), { c: '#ffe07a', s: 0.7, dmg: pw * 0.42, hom: 9, tgt: l[k % l.length], sp: 16, life: 2.6 });
        });
    },
  })[P.h]();
}

/* ---------- Aiuti dei compagni ---------- */
// torna true se il compagno ha fatto qualcosa
export function supporto(G, e, t) {
  const st = G.stats(e.h),
    pw = st.dmg * 0.8,
    P = G.P,
    H = HEROES[e.h],
    fai = n => {
      G.act(e, 'cast', 0.6);
      e.did = 1;
      e.tg = null;
      G.fx.emit(e.p.x, e.p.y + 1.4, e.p.z, H.c, { n: 22, sp: 3, g: 0 });
      UI.num(e, n, H.c);
      return true;
    };
  const feriti = amici(G).filter(a => a.hp < a.max * 0.62);
  switch (H.sup) {
    case 'cura':
      if (!feriti.length) break;
      fai(e.h === 'vero' ? 'Rugiada!' : 'Curara!');
      curaTutti(G, 0.17, 0);
      return true;
    case 'gatti':
      if (!t || G.tb.forza > 0) return false;
      fai('Jin! Whiskey!');
      G.tb.forza = 7;
      snd.sfx('fischio');
      for (const i of [0, 1]) balza(G, i, t, null, i * 0.12);
      G.zone({ x: t.p.x, z: t.p.z, f: t, r: 2.8, delay: 0.45, dmg: pw * 0.7, team: 0, c: '#c8f08a', pl: { stun: 1 }, burst: 1, sfx: 'hit' });
      return true;
    case 'forza':
      if (P.shield > 0 || !t) break;
      fai('Scudo!');
      for (const a of amici(G)) a.shield = a.max * 0.14;
      P.shT = G.time + 10;
      snd.sfx('incudine');
      return true;
    case 'mine':
      if (!t) return false;
      fai('Mine!');
      for (let i = 0; i < 3; i++) mina(G, t.p.x + Math.sin(i * 2.1 + e.yaw) * 1.7, t.p.z + Math.cos(i * 2.1 + e.yaw) * 1.7, 0.5 + i * 0.2, pw * 0.75, 0);
      return true;
    case 'taglio':
      if (!t || dist2(t.p, e.p) > 9) return false;
      fai('Iaijutsu!');
      G.act(e, 'atk', 0.5, 1);
      e.did = 1;
      e.yaw = Math.atan2(t.p.x - e.p.x, t.p.z - e.p.z);
      e.p.set(t.p.x - Math.sin(e.yaw) * (t.r + 0.9), 0, t.p.z - Math.cos(e.yaw) * (t.r + 0.9));
      G.world.solve(e.p, 0.4);
      G.slash(e, 3.4, 0.1, H.slash);
      G.arc(e, 3.4, 1.4, pw * 1.5, { stun: 0.6 });
      snd.sfx('lama');
      return true;
    case 'area':
      if (!t) return false;
      fai(e.h === 'sofy' ? 'Aurora!' : 'Ora Blu!');
      G.zone({ x: t.p.x, z: t.p.z, r: 3.8, delay: 0.45, dmg: pw * 1.4, team: 0, c: e.h === 'sofy' ? '#ffe07a' : '#5aa8ff', pl: { slow: 3 }, burst: 1, sfx: e.h === 'sofy' ? 'fata' : 'risucchio' });
      return true;
  }
  return false;
}
