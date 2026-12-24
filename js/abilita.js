// Abilità, mosse limite e aiuti dei compagni.
import { THREE, TAU, dist2, clamp } from './core.js';
import { HEROES } from './data.js';
import * as snd from './audio.js';
import { UI } from './ui.js';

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
  gelo({ G, P, pw, C, rk }) {
    C('#a8e0ff');
    G.zone({ x: P.p.x, z: P.p.z, r: 5.6, delay: 0.18, dmg: pw * 1.25, team: 0, c: '#9fdcff', pl: { pl: 1, slow: 4 + rk }, sfx: 'ice', burst: 1 });
  },
  folgore({ G, P, pw, t, C }) {
    C('#c8b0ff');
    const l = vicini(G, t ? t.p : P.p, 9).sort((a, b) => (a === t ? -1 : b === t ? 1 : 0)).slice(0, 4);
    if (!l.length) {
      const f = dir(P.yaw);
      G.zone({ x: P.p.x + f.x * 7, z: P.p.z + f.z * 7, r: 2.4, delay: 0.25, dmg: pw, team: 0, c: '#c8b0ff', burst: 1, sfx: 'tuono' });
    }
    l.forEach((e, i) =>
      G.later(0.2 + i * 0.14, () => {
        if (e.st === 'die') return;
        fulmine(G, e.p, i ? '#c8b0ff' : '#f0e8ff');
        G.hurt(e, pw * (i ? 1.05 : 1.75), { pl: 1, stun: i ? 0.4 : 0.9, from: P.p });
      }),
    );
  },
  incendio({ G, P, pw, t, C }) {
    C('#ff9a4a');
    const f = dir(P.yaw),
      q = t ? t.p : V(P.p.x + f.x * 7, 0, P.p.z + f.z * 7);
    G.zone({ x: q.x, z: q.z, r: 4.6, delay: 0.35, live: 6, tick: 0.6, dmg: pw * 0.5, team: 0, c: '#ff8a3a', pl: { pl: 1, kb: 0 }, sfx: 'boom', burst: 1, fuoco: 1 });
  },
  meteora({ G, P, pw, t, C }) {
    C('#ffb060');
    const f = dir(P.yaw),
      q = t ? t.p : V(P.p.x + f.x * 9, 0, P.p.z + f.z * 9);
    G.zone({ x: q.x, z: q.z, r: 5, delay: 0.95, dmg: pw * 3.4, team: 0, c: '#ff9a4a', pl: { pl: 1, stun: 1.5, kb: 8 }, sfx: 'boom', burst: 1, star: 1 });
    for (let k = 0; k < 4; k++) {
      const a = Math.random() * TAU;
      G.zone({ x: q.x + Math.sin(a) * 5, z: q.z + Math.cos(a) * 5, r: 2.4, delay: 0.6 + k * 0.2, dmg: pw * 0.9, team: 0, c: '#ffb86a', pl: { pl: 1 }, sfx: 'boom', burst: 1, star: 1 });
    }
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
  ballata({ G, P, C, rk }) {
    C('#ffe07a');
    G.tb.forza = 9 + rk * 1.5;
    for (const e of amici(G)) {
      G.fx.emit(e.p.x, e.p.y + 1.4, e.p.z, '#ffd76a', { n: 26, sp: 2, up: 3, g: -1, life: 1.2 });
      UI.num(e, 'Coraggio!', '#ffd76a');
    }
    snd.sfx('liuto');
  },
  ninna({ G, P, pw, C, rk }) {
    C('#a0c8ff');
    G.zone({ x: P.p.x, z: P.p.z, r: 7.5, delay: 0.3, dmg: pw * 0.35, team: 0, c: '#a8c8ff', pl: { pl: 1, stun: 2.6 + rk * 0.3, slow: 5, kb: 0 }, holy: 1, sfx: 'liuto' });
  },
  accordo({ G, P, pw, C }) {
    C('#8ff0a0');
    G.zone({ x: P.p.x, z: P.p.z, r: 4.5, delay: 0.12, dmg: pw * 1.5, team: 0, c: '#8ff0a0', pl: { pl: 1, kb: 9 }, sfx: 'boom', burst: 1 });
    G.zone({ x: P.p.x, z: P.p.z, r: 9, hole: 4.3, delay: 0.36, dmg: pw * 1.2, team: 0, c: '#d8ff9a', pl: { pl: 1, stun: 0.8, kb: 6 }, sfx: 'tuono', burst: 1 });
    G.shake = 0.3;
    snd.sfx('liuto');
  },
  ristoro({ G, pw, C }) {
    C('#a8ffb0');
    curaTutti(G, 0.26, pw * 0.6);
    for (let k = 1; k < 4; k++) G.later(k * 1.5, () => curaTutti(G, 0.05, pw * 0.1));
    snd.sfx('liuto');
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
// una mina: si accende, lampeggia e salta
function mina(G, x, z, attesa, dmg, pl) {
  if (G.world.sdf(x, z) > 0) return;
  provvisorio(G, x, z, attesa, k => k.cyl(0.34, 0.42, 0.12, 0, 0, 0, { c: '#4a5238', p: 4, s: 14 }).cyl(0.13, 0.16, 0.08, 0, 0.11, 0, { c: '#ff5a2a', e: 2.4, s: 10 }).tor(0.36, 0.025, 0, 0.1, 0, { c: '#2a2e20', rx: 1.57, s: 16 }), (m, t, y) => (m.position.y = y - 0.2 * (1 - clamp(t * 9))));
  G.zone({ x, z, r: 2.3, delay: attesa, dmg, team: 0, c: '#ffae4a', pl: { pl, stun: 0.7, slow: 2, kb: 4 }, sfx: 'boom', burst: 1 });
}
// lancio a parabola di una granata
function lancio(G, da, x, z, c, dura) {
  const x0 = da.x,
    z0 = da.z,
    fine = G.world.height(x, z) - G.world.height(x0, z0);
  provvisorio(G, x0, z0, dura, k => k.sph(0.13, 0, 0, 0, { c: '#4a5238', ky: 1.25, p: 4, s: 10 }).cyl(0.05, 0.06, 0.1, 0, 0.14, 0, { c: '#c9a24a', s: 8 }).sph(0.05, 0, 0.27, 0, { c, e: 3, s: 7 }), (m, t, y) => {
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
      anello('#8ff0a0');
      G.tb.forza = 14;
      snd.sfx('liuto');
      su(4.4, { stun: 2.4, kb: 8 });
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
    case 'canto':
      if (G.tb.forza > 0) break;
      fai('Ballata!');
      G.tb.forza = 7;
      snd.sfx('liuto');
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
      fai(e.h === 'sofy' ? 'Aurora!' : 'Gelo!');
      G.zone({ x: t.p.x, z: t.p.z, r: 3.8, delay: 0.45, dmg: pw * 1.4, team: 0, c: e.h === 'sofy' ? '#ffe07a' : '#9fdcff', pl: { slow: 3 }, burst: 1, sfx: 'ice' });
      return true;
  }
  return false;
}
