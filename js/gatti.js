// Gin e Whiskey, i due gatti grigi di Fabri, e Spugna, il bulldog francese di Sofia. Seguono i loro padroni dovunque siano, in gioco e nelle scene.
import { clamp, damp, dampAng } from './core.js';
import { build } from './models.js';
import * as snd from './audio.js';
import { UI } from './ui.js';
import { postoGatto } from './cavalcature.js';

const DATI = [
  { n: 'Gin', lato: -1, look: { kind: 'gatto', mod: 'b_gin', coat: '#84878c', trim: '#6c6f75', petto: '#a2a5aa', zampe: '#94979c', occhi: '#8ae08a', collare: '#2f9e5a', fase: 0 } },
  { n: 'Whiskey', lato: 1, look: { kind: 'gatto', mod: 'b_whiskey', coat: '#66686d', trim: '#3f4145', petto: '#85878c', occhi: '#ffb43a', collare: '#d9822b', tigre: 1, h: 1.08, fase: 2.4 } },
];
// Spugna: il bulldog francese di Sofia. Testa nera con la riga bianca, sella nera, il resto macchiettato
const CANE = [{ n: 'Spugna', lato: 1, cane: 1, look: { kind: 'gatto', mod: 'b_spugna', coat: '#e9e7ea', trim: '#232227', petto: '#f6f4f5', zampe: '#f1eff1', occhi: '#4a2a18', collare: '#1f8a78', h: 1.14, fase: 1.1 } }];
const BRANCHI = [
  { k: 'gatti', h: 'fabri', d: DATI },
  { k: 'cani', h: 'sofy', d: CANE },
];
const via = (G, k) => {
  for (const c of G[k] || []) {
    G.scene.remove(c.rig.group);
    c.rig.dispose();
  }
  G[k] = [];
};
export const togli = G => BRANCHI.forEach(b => via(G, b.k));
// il padrone: Fabri per i gatti, Sofia per Spugna, chiunque li guidi e in qualunque scena compaiano
const padrone = (G, h) => G.ents.find(e => (e.h || e.id) === h && (!e.nascosto || e.cav) && !e.gone);
const terra = (G, c) => (c.p.y = G.world.height(c.p.x, c.p.z));

// un posto libero accanto al padrone: dietro di lui quando cammina, davanti quando si parla
function posto(G, F, c, gioca) {
  const a = F.yaw + c.lato * (gioca ? 2.3 : 0.8),
    r = gioca ? 1.35 : 0.95;
  return { x: F.p.x + Math.sin(a) * r, z: F.p.z + Math.cos(a) * r };
}
// salto su un punto o su un nemico; poi() scatta all'atterraggio. i: 0 Gin, 1 Whiskey, 's' Spugna
export function balza(G, i, a, poi, attesa = 0) {
  const c = i === 's' ? G.cani?.[0] : G.gatti?.[i];
  if (!c) return false;
  G.later(attesa, () => {
    if (!(c.cane ? G.cani : G.gatti).includes(c)) return;
    c.da = c.p.clone();
    c.a = a;
    c.off = c.cane ? 0 : c.lato * 0.45;
    c.k = 0;
    c.st = 'salto';
    c.poi = poi;
    c.meta = null;
  });
  return true;
}
export function gattiSu(G, dt) {
  for (const b of BRANCHI) segui(G, dt, b);
}
function segui(G, dt, { k: K, h, d: D }) {
  const F = padrone(G, h);
  if (!F) {
    if (G[K]?.length) via(G, K);
    return;
  }
  const gioca = (G.mode === 'play' || G.mode === 'turni') && !F.npc;
  if (!G[K]?.length)
    G[K] = D.map((d, i) => {
      const c = { ...d, i, rig: build(d.look), p: F.p.clone(), yaw: F.yaw, sp: 0, st: 'idle', k: 0, fermo: 1 + i * 1.4, voce: 9 + i * 14 };
      const q = posto(G, F, c, gioca);
      c.p.x = q.x;
      c.p.z = q.z;
      if (gioca) G.world.solve(c.p, 0.2);
      terra(G, c);
      G.scene.add(c.rig.group);
      return c;
    });
  for (const c of G[K]) {
    // quando il padrone viaggia, viaggiano con lui: sulla groppa, nel cestino, sul cassone. O sulla scopa
    const s = F.cav ? postoGatto(G, F, c.cane ? 's' : c.i) : c.cane && F.dy > 0.06 && F.st === 'sella' ? inVolo(F) : null;
    if (s) {
      c.p.copy(s.p);
      c.yaw = F.yaw + (G.P.cav?.k === 'barca' && c.i ? Math.PI : 0);
      c.sp = 0;
      c.poi = c.meta = null;
      c.st = 'sit';
      c.rig.group.position.copy(c.p);
      c.rig.group.quaternion.copy(s.q);
      if (G.P.cav?.k === 'barca' && c.i) c.rig.group.rotateY(Math.PI);
      c.rig.group.visible = !(F === G.P && G.camIn);
      c.rig.anim({ dt, st: 'sit', k: 0, sp: 0 });
      c.inSella = 1;
      continue;
    }
    if (c.inSella) {
      c.inSella = 0;
      c.rig.group.rotation.set(0, c.yaw, 0, 'XYZ');
    }
    if (c.st === 'salto') {
      // i gatti saltano, Spugna carica a testa bassa e salta solo all'ultimo
      c.k += dt / (c.cane ? 0.5 : 0.42);
      const u = clamp(c.k),
        b = c.a.p || c.a;
      c.p.x = c.da.x + (b.x + c.off - c.da.x) * u;
      c.p.z = c.da.z + (b.z - c.da.z) * u;
      terra(G, c);
      c.p.y += c.cane ? Math.sin(clamp((u - 0.6) / 0.4) * Math.PI) * 0.5 : Math.sin(u * Math.PI) * 1.25;
      c.yaw = Math.atan2(b.x - c.da.x, b.z - c.da.z);
      if (c.k >= 1) {
        c.st = 'idle';
        c.sp = 0;
        const f = c.poi;
        c.poi = null;
        f?.(c);
      }
    } else {
      const q = c.meta || posto(G, F, c, gioca),
        dx = q.x - c.p.x,
        dz = q.z - c.p.z,
        d = Math.hypot(dx, dz);
      if (d > 22 && !c.meta) {
        // rimasto indietro: ricompare accanto al padrone
        c.p.set(q.x, 0, q.z);
        if (gioca) G.world.solve(c.p, 0.2);
        c.sp = 0;
      }
      // si muove solo se il padrone si allontana davvero: seduto resta seduto
      if (d > (c.sp > 0.3 || c.meta ? 0.22 : 0.9)) c.va = 1;
      if (d < 0.25) c.va = 0;
      const w = c.va ? clamp(d * 3, 0.7, c.meta?.v || 9.5) : 0;
      c.sp = damp(c.sp, w, 9, dt);
      if (c.sp > 0.05 && d > 0.02) {
        const m = Math.min(c.sp * dt, d);
        c.p.x += (dx / d) * m;
        c.p.z += (dz / d) * m;
        if (gioca) G.world.solve(c.p, 0.18);
      }
      if (c.va) c.yaw = dampAng(c.yaw, Math.atan2(dx, dz), 12, dt);
      else {
        const v = c.meta?.guarda || (G.mode !== 'play' && G.fuoco?.p);
        c.yaw = dampAng(c.yaw, v ? Math.atan2(v.x - c.p.x, v.z - c.p.z) : c.meta?.ry ?? F.yaw, 5, dt);
      }
      c.fermo = c.sp < 0.3 ? c.fermo + dt : 0;
      c.st = c.fermo > 1.6 ? (G.nanna ? 'nanna' : 'sit') : 'idle';
      terra(G, c);
      if (gioca && G.fight <= 0 && c.fermo > 3 && (c.voce -= dt) < 0) {
        c.voce = 26 + Math.random() * 30;
        UI.num({ p: c.p, rig: { o: { h: 0.45 } } }, { Gin: 'Miao', Whiskey: 'Mrao', Spugna: 'Grunf' }[c.n], '#e4e8ee');
        snd.sfx(c.cane ? 'grunf' : 'miao');
      }
    }
    c.rig.group.position.copy(c.p);
    c.rig.group.rotation.y = c.yaw;
    c.rig.group.visible = !(F === G.P && G.camIn);
    const carica = c.cane && c.st === 'salto' && c.k < 0.6;
    c.rig.anim({ dt, st: carica ? 'idle' : c.st, k: clamp(c.cane ? (c.k - 0.6) / 0.4 : c.k), sp: carica ? 9 : c.st === 'salto' ? 0 : c.sp });
  }
}
// Spugna sulla scopa, davanti a Sofia, quando la scopa la muove una scena
const inVolo = F => {
  const p = F.p.clone();
  p.x += Math.sin(F.yaw) * 0.5;
  p.z += Math.cos(F.yaw) * 0.5;
  p.y += F.dy + 0.82;
  return { p, q: F.rig.group.quaternion };
};
// le fusa: cuori e un ronzio, uno per gatto
export function fusa(G) {
  for (const c of G.gatti || []) {
    c.fermo = 2;
    G.fx.emit(c.p.x, c.p.y + 0.6, c.p.z, '#ffb0c8', { n: 20, sp: 1, up: 2, g: -1, life: 1.4 });
  }
  snd.sfx('fusa');
}
