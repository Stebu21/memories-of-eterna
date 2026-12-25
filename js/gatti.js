// Jin e Whiskey: i due gatti grigi di Fabri. Lo seguono dovunque sia, in gioco e nelle scene.
import { TAU, clamp, damp, dampAng, dist2 } from './core.js';
import { build } from './models.js';
import * as snd from './audio.js';
import { UI } from './ui.js';
import { postoGatto } from './cavalcature.js';

const DATI = [
  { n: 'Jin', lato: -1, look: { kind: 'gatto', coat: '#a3abb8', trim: '#8b94a3', petto: '#e9edf2', zampe: '#f2f4f7', occhi: '#8ae08a', collare: '#2f9e5a', fase: 0 } },
  { n: 'Whiskey', lato: 1, look: { kind: 'gatto', coat: '#6d737f', trim: '#434852', petto: '#8d939f', occhi: '#ffb43a', collare: '#d9822b', tigre: 1, h: 1.08, fase: 2.4 } },
];
export const togli = G => {
  for (const c of G.gatti || []) {
    G.scene.remove(c.rig.group);
    c.rig.dispose();
  }
  G.gatti = [];
};
// il padrone: Fabri, chiunque lo guidi e in qualunque scena compaia
const padrone = G => G.ents.find(e => (e.h || e.id) === 'fabri' && (!e.nascosto || e.cav) && !e.gone);
const terra = (G, c) => (c.p.y = G.world.height(c.p.x, c.p.z));

// un posto libero accanto al padrone: dietro di lui quando cammina, davanti quando si parla
function posto(G, F, c, gioca) {
  const a = F.yaw + c.lato * (gioca ? 2.3 : 0.8),
    r = gioca ? 1.35 : 0.95;
  return { x: F.p.x + Math.sin(a) * r, z: F.p.z + Math.cos(a) * r };
}
// salto su un punto o su un nemico; poi() scatta all'atterraggio
export function balza(G, i, a, poi, attesa = 0) {
  const c = G.gatti?.[i];
  if (!c) return false;
  G.later(attesa, () => {
    if (!G.gatti.includes(c)) return;
    c.da = c.p.clone();
    c.a = a;
    c.off = c.lato * 0.45;
    c.k = 0;
    c.st = 'salto';
    c.poi = poi;
    c.meta = null;
  });
  return true;
}
export function gattiSu(G, dt) {
  const F = padrone(G);
  if (!F) {
    if (G.gatti?.length) togli(G);
    return;
  }
  const gioca = G.mode === 'play' && !F.npc;
  if (!G.gatti?.length)
    G.gatti = DATI.map((d, i) => {
      const c = { ...d, i, rig: build(d.look), p: F.p.clone(), yaw: F.yaw, sp: 0, st: 'idle', k: 0, fermo: 1 + i * 1.4, cd: 1 + i * 0.8, voce: 9 + i * 14 };
      const q = posto(G, F, c, gioca);
      c.p.x = q.x;
      c.p.z = q.z;
      if (gioca) G.world.solve(c.p, 0.2);
      terra(G, c);
      G.scene.add(c.rig.group);
      return c;
    });
  for (const c of G.gatti) {
    // quando Fabri viaggia, i gatti viaggiano con lui: sulla groppa, nel cestino, sul cassone
    const s = F.cav && postoGatto(G, F, c.i);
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
      c.k += dt / 0.42;
      const u = clamp(c.k),
        b = c.a.p || c.a;
      c.p.x = c.da.x + (b.x + c.off - c.da.x) * u;
      c.p.z = c.da.z + (b.z - c.da.z) * u;
      terra(G, c);
      c.p.y += Math.sin(u * Math.PI) * 1.25;
      c.yaw = Math.atan2(b.x - c.da.x, b.z - c.da.z);
      if (c.k >= 1) {
        c.st = 'idle';
        c.sp = 0;
        const f = c.poi;
        c.poi = null;
        f?.(c);
      }
    } else if (gioca && caccia(G, F, c, dt)) {
      /* sta saltando addosso a qualcuno */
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
        UI.num({ p: c.p, rig: { o: { h: 0.45 } } }, c.n === 'Jin' ? 'Miao' : 'Mrao', '#e4e8ee');
        snd.sfx('miao');
      }
    }
    c.rig.group.position.copy(c.p);
    c.rig.group.rotation.y = c.yaw;
    c.rig.group.visible = !(F === G.P && G.camIn);
    c.rig.anim({ dt, st: c.st, k: clamp(c.k), sp: c.st === 'salto' ? 0 : c.sp });
  }
}
// in battaglia, ogni tanto, un gatto si lancia su chi minaccia il padrone
function caccia(G, F, c, dt) {
  if (G.fight <= 0 || G.peace || F.st === 'die') return false;
  c.cd -= dt;
  if (c.cd > 0) return false;
  const t = G.near(F.p, 13);
  if (!t?.aggro) return false;
  c.cd = 2.6 + Math.random() * 1.2;
  balza(G, c.i, t, () => {
    if (t.st === 'die' || dist2(t.p, c.p) > t.r + 1.4) return;
    G.hurt(t, G.stats('fabri').dmg * 0.3, { from: F.p, kb: 1 });
    G.fx.emit(c.p.x, c.p.y + 0.7, c.p.z, '#e4e8ee', { n: 8, sp: 3, life: 0.35 });
  });
  return true;
}
// le fusa: cuori e un ronzio, uno per gatto
export function fusa(G) {
  for (const c of G.gatti || []) {
    c.fermo = 2;
    G.fx.emit(c.p.x, c.p.y + 0.6, c.p.z, '#ffb0c8', { n: 20, sp: 1, up: 2, g: -1, life: 1.4 });
  }
  snd.sfx('fusa');
}
