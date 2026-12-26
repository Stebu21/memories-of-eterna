// Intanto, a Samarate: preso il primo Sigillo si gioca un capitolo con Sofia da sola, poi lei raggiunge la squadra in volo.
import { THREE, clamp, sleep } from './core.js';
import { G } from './game.js';
import { D, UI } from './ui.js';
import { ARMI } from './models.js';
import { HEROES } from './data.js';
import { STREGA } from './trama.js';
import * as snd from './audio.js';
import { trova } from './cavalcature.js';
import { glow } from './gfx.js';

const S = () => G.S,
  F = () => G.S.flags,
  VERDE = '#5affc8',
  FUORI_CASA = ['provincia', 'varese', 'vedano', 'castiglione', 'jerago', 'gallarate', 'samarate', 'sacromonte', 'daverio'],
  // le lanterne spente: dove, che cosa le tiene spente
  LUMI = [
    { p: [8.5, -5], n: 'della piazza', g: ['vespa'] },
    { p: [-22, -8], n: 'della chiesa', g: ['vespa', 'vespa'] },
    { p: [24.5, -9], n: 'delle officine', g: ['automa'] },
  ];
export const inCorso = () => !!F()?.strega;
// livello dei nemici del capitolo: Sofia e' sola
export const livelloStrega = () => 1 + (S().lvl - 1) * 0.55;

// Entrando in un paese, o sulla strada, dopo il primo Sigillo: prima tocca a lei. Vale anche per le partite gia' cominciate.
export function tocca(id, o) {
  const f = F();
  return f.sigillo_alba && !f.sofy_join && !f.strega && !f.prologo && !S().via && !o.scena && FUORI_CASA.includes(id);
}
export function comincia(id, o) {
  const s = S();
  s.alt = { zona: id, at: o.at || null, who: s.who, team: s.team, party: s.party, check: s.check || null };
  s.who = 'sofy';
  s.team = [];
  s.party = ['sofy'];
  s.check = null;
  s.flags.strega = 1;
  G.inSella = null;
  return G.enter('casa_sofy');
}
// la squadra torna com'era, con una strega in piu'
function riprendi() {
  const s = S(),
    a = s.alt || { zona: 'varese', who: 'ste', team: [], party: ['ste'] };
  s.who = a.who;
  s.team = a.team;
  s.party = a.party;
  s.check = a.check;
  delete s.alt;
  delete s.flags.strega;
  G.recluta('sofy');
  if (!s.team.includes('sofy')) s.team = [...s.team.slice(0, 2), 'sofy'];
  s.flags.sofy_join = s.flags.sofia_arriva = 1;
  return G.enter(a.zona, a.at ? { at: a.at } : {});
}

/* ---------- Samarate di sera, senza corrente ---------- */
const lanterna = k => {
  const n = { c: '#2a2c34', p: 4 };
  k.cyl(0.26, 0.34, 0.3, 0, 0, 0, { c: '#8f8a88', p: 1, s: 10 }).cyl(0.07, 0.1, 2.5, 0, 0.3, 0, { ...n, s: 10 }).tor(0.32, 0.035, 0.32, 2.75, 0, { ...n, arc: 3.14, s: 16 });
  k.cyl(0.24, 0.16, 0.42, 0.64, 2.12, 0, { c: '#e8e0c8', s: 6 }).cyl(0.02, 0.3, 0.2, 0.64, 2.54, 0, { ...n, s: 6 }).cyl(0.19, 0.12, 0.08, 0.64, 2.04, 0, { ...n, s: 6 });
};
export function allestisci(st) {
  const W = G.world,
    f = F();
  st.lumi = LUMI.map((l, i) => {
    const p = W.solve(new THREE.Vector3(l.p[0], 0, l.p[1]), 1.2),
      o = G.thing(null, p.x, p.z, {
        m: W.obj(p.x, p.z, lanterna, 0.4, { r: 0.5 }),
        r: 3.2, glow: '#ffd08a', gs: 1.5, gy: 2.3, label: 'Accendi la lanterna ' + l.n, show: () => !o?.fatto,
        fn: () => {
          if (G.fight > 0) return UI.toast('Prima i nemici');
          G.act(G.P, 'cast', 0.8);
          f['lume' + i] = 1;
          accendi(o);
          // la luce verde rimette in forze chi l'accende
          G.P.hp = Math.min(G.P.max, G.P.hp + G.P.max * 0.5);
          G.P.pm = G.stats().pm;
          snd.sfx('fata');
          UI.toast(`Lanterne accese: ${st.lumi.filter(q => q.fatto).length} su 3`, VERDE);
          G.later(0.9, () => G.group(l.g, [o.x, o.z], 5, { aggro: 1, tag: 'lume', mite: 1 }));
          st.attesa = G.time + 1.6;
        },
      });
    if (f['lume' + i]) accendi(o);
    return o;
  });
}
function accendi(o) {
  const y = G.world.height(o.x, o.z);
  o.fatto = 1;
  o.gl.material.color.set(VERDE);
  o.gl.scale.setScalar(2.6);
  // resta accesa anche quando il segno del da farsi sparisce
  const l = glow(VERDE, 2.8, 1);
  l.position.set(o.x + 0.5, y + 2.35, o.z);
  G.world.g.add(l);
  G.fx.emit(o.x, y + 2.3, o.z, VERDE, { n: 60, sp: 2.6, up: 2.4, g: 0, life: 1.2, size: 0.26 });
}
export function tick(st) {
  if (!st.lumi || st.fine || !st.lumi.every(o => o.fatto) || G.time < st.attesa || G.fight > 0 || G.P.hp <= 0 || G.foes().some(e => e.tag === 'lume')) return;
  st.fine = 1;
  decollo().catch(e => {
    console.error(e);
    riprendi();
  });
}
export function obiettivo(st) {
  if (G.zoneId === 'casa_sofy') return { t: 'Intanto, a Samarate', d: 'Uscite: il paese è al buio', p: [0, 4.9] };
  if (!st.lumi) return { t: 'Intanto, a Samarate', d: '' };
  const P = G.P.p,
    q = st.lumi.filter(o => !o.fatto).sort((a, b) => Math.hypot(a.x - P.x, a.z - P.z) - Math.hypot(b.x - P.x, b.z - P.z))[0];
  return { t: 'Le lanterne di Samarate', d: q ? `Riaccendi le tre lanterne: ${3 - st.lumi.filter(o => !o.fatto).length} su 3` : 'Libera la piazza', p: q && [q.x, q.z], y: 4 };
}

/* ---------- Scene ---------- */
// sta() dispone chi c'e', a schermo nero; poi si parla con l'inquadratura w
async function scena(STORY, sta, w, L, dopo) {
  if (STORY.occupato) return;
  STORY.occupato = 1;
  try {
    G.mode = 'talk';
    G.peace = true;
    await UI.nero(1);
    G.fuoco = sta();
    UI.apri();
    G.wide = w();
    G.camSnap = 1;
    await UI.nero(0);
    await STORY.dì(L);
    await dopo?.();
  } finally {
    STORY.occupato = 0;
    G.fuoco = G.wide = null;
    G.peace = false;
    UI.endTalk();
  }
  G.camSnap = 1;
  G.mode = 'play';
}
export async function aCasa(STORY) {
  const P = G.P,
    metti = (n, x, z, y) => {
      const e = G.ents.find(q => q.n === n);
      if (e) {
        e.p.set(x, 0, z);
        e.yaw = y;
      }
    };
  await scena(STORY, () => {
    P.p.set(0, 0, -0.6);
    P.yaw = Math.PI;
    metti('Cinzia', -1.4, -2.6, 0.45);
    metti('Mario', 1.5, -2.5, -0.5);
    return { p: new THREE.Vector3(0, 0, -2.5) };
  }, () => ({ x: 0, z: -1.6, a: 0.95, r: 5.6, h: 2.2, y: 1.3 }), STREGA.casa);
  F().strega_casa = 1;
  P.p.set(2.9, 0, 0.1);
  P.yaw = 0;
  G.yaw = Math.PI;
  G.save(true);
  UI.banner('Le lanterne di Samarate', 'Guida Sofia: esci di casa e riaccendi le tre lanterne');
}
// Sofia sulla scopa: via(u) dice dove sta, quanto e' alta e dove guarda mentre u va da 0 a 1
function volo(e, dura, via) {
  const mano = e.rig,
    m = G.world.obj(e.p.x, e.p.z, k => k.at(0, 0, 0.1, 0, () => ARMI.scopa(k, 0, VERDE), 1.5708));
  G.scene.remove(e.rig.group);
  e.rig = G.build({ ...HEROES.sofy.look, weapon: 0 });
  G.scene.add(e.rig.group);
  let t = 0;
  return new Promise(fatto => {
    const passo = dt => {
      const u = clamp((t += Math.min(dt, 0.05)) / dura),
        [x, z, h, y, inc = 0] = via(u),
        q = G.world.height(x, z) + h;
      e.p.set(x, G.world.height(x, z), z);
      e.dy = h;
      e.yaw = y;
      e.st0 = e.st = h > 0.06 ? 'sella' : 'idle';
      m.position.set(x, q + 0.78, z);
      m.rotation.set(-inc, y, 0, 'YXZ');
      m.visible = h > 0.06;
      if (h > 0.2) for (const s of [0, 0.12]) G.fx.emit(x - Math.sin(y) * (0.7 + s), q + 0.75, z - Math.cos(y) * (0.7 + s), s ? '#c8ffb0' : VERDE, { n: 2, sp: 0.5, up: 0, g: 0.3, life: 0.9, size: 0.24, spread: 0.1 });
      if (u < 1) return;
      G.world.anims = G.world.anims.filter(f => f !== passo);
      G.world.g?.remove(m);
      m.geometry.dispose();
      G.scene.remove(e.rig.group);
      e.rig.dispose();
      e.rig = mano;
      G.scene.add(e.rig.group);
      e.dy = 0;
      e.st0 = 0;
      e.st = 'idle';
      fatto();
    };
    G.world.anims.push(passo);
    passo(0);
  });
}
async function decollo() {
  const P = G.P,
    N = G.ents.find(e => e.id === 'samarate_nonna'),
    V = G.ents.find(e => e.id === 'samarate_pilota'),
    x = 4,
    z = 11;
  await scena(G.STORY, () => {
    P.p.set(x, 0, z);
    P.yaw = 0.5;
    for (const [e, a, b, y] of [[N, x + 0.4, z + 2.7, Math.PI], [V, x + 2.7, z + 1.9, -2.3]])
      if (e) {
        e.p.set(a, G.world.height(a, b), b);
        e.yaw = y;
      }
    return { p: new THREE.Vector3(x + 1, 0, z + 1.4) };
  }, () => ({ x: x + 0.9, z: z + 1.2, a: -0.95, r: 6.4, h: 2.3, y: 1.4 }), STREGA.partenza, async () => {
    UI.endTalk();
    UI.apri();
    P.st0 = P.st = 'idle';
    snd.sfx('fischio');
    G.wide = { x, z: z - 3, a: 0.5, r: 13, h: 2.4, y: 3.2 };
    await volo(P, 2.6, u => [x - u * u * 7, z - u * u * 26, 0.5 * clamp(u * 5) + u * u * 15, Math.PI + 0.26, 0.5 * clamp(u * 2)]);
    await UI.nero(1);
  });
  await riprendi();
}
// un'inquadratura con la visuale libera: prova l'angolo voluto e poi quelli accanto, finche' niente sta in mezzo
export function libera(w) {
  const W = G.world,
    pena = a => {
      let n = 0;
      for (const d of [-0.35, 0, 0.35])
        for (let t = 0.35; t <= 1.15; t += 0.1) {
          const x = w.x + Math.sin(a + d) * w.r * t,
            z = w.z + Math.cos(a + d) * w.r * t;
          if (W.cols.some(c => Math.hypot(c.x - x, c.z - z) < c.r + 0.7) || W.camBlock(x, z, W.height(w.x, w.z) + w.h * t + 1)) n++;
        }
      return n;
    };
  let m = { n: 1e9 };
  for (const d of [0, 0.3, -0.3, 0.6, -0.6, -2.2, 2.2, 0.9, -0.9, -1.8, 1.8, -2.6]) {
    const n = pena(w.a + d);
    if (n < m.n) m = { n, a: w.a + d };
  }
  return { ...w, a: m.a };
}
// l'atterraggio in mezzo agli amici
export async function arrivo(STORY) {
  const P = G.P,
    f = F(),
    s = S(),
    a = P.yaw,
    X = P.p.x,
    Z = P.p.z;
  if (P.cav) (await import('./cavalcature.js')).scendi(G);
  const q = G.world.solve(new THREE.Vector3(X + Math.sin(a) * 3.4, 0, Z + Math.cos(a) * 3.4), 0.5),
    amici = STORY.ordine(s.party.filter(h => h !== 'sofy'));
  let e;
  await scena(STORY, () => {
    STORY.raduna(X, Z, a, amici);
    e = G.compagni().find(c => c.h === 'sofy') || G.compagno('sofy', 0, 0, { x: q.x, z: q.z, ally: 1 });
    e.p.set(q.x, G.world.height(q.x, q.z), q.z);
    e.nascosto = 1;
    return { p: q.clone() };
  }, () => libera({ x: X + Math.sin(a) * 1.7, z: Z + Math.cos(a) * 1.7, a: a + 1.15, r: 7.6, h: 2.7, y: 1.5 }), STREGA.cielo, async () => {
    UI.endTalk();
    UI.apri();
    e.nascosto = 0;
    snd.sfx('fischio');
    const fx = Math.sin(a + 0.5),
      fz = Math.cos(a + 0.5);
    G.wide = libera({ x: X + Math.sin(a) * 1.9, z: Z + Math.cos(a) * 1.9, a: a + 1.9, r: 9.5, h: 2.6, y: 2.6 });
    await volo(e, 2.3, u => {
      const w = (1 - u) ** 2;
      return [q.x + fx * w * 24, q.z + fz * w * 24, w * 13 + 0.5 * clamp((1 - u) * 6), a + Math.PI + 0.5 * (1 - u), -0.45 * clamp((1 - u) * 1.6)];
    });
    e.yaw = a + Math.PI;
    snd.sfx('quest');
    G.shake = 0.3;
    G.fx.emit(q.x, e.p.y + 0.2, q.z, VERDE, { n: 90, sp: 6, up: 1.4, life: 1, g: 0, size: 0.24 });
    UI.cutin('sofy', 'Sofia', 'Strega di Samarate');
    G.fuoco = e;
    G.wide = libera({ x: X + Math.sin(a) * 1.7, z: Z + Math.cos(a) * 1.7, a: a + 0.9, r: 6.4, h: 2.2, y: 1.45 });
    await sleep(G.fast ? 1 : 1500);
    await STORY.dì(STREGA.arrivo);
    snd.sfx('seal');
    trova(G, 'scopa');
    const n = P.n;
    G.talkE = e;
    e.scelta = await D.ask([`Continua con ${n}.`, 'Guida Sofia, da adesso.']);
  });
  delete f.sofia_arriva;
  // chi era qui solo per la scena torna in panchina
  G.spawnComps();
  if (e.scelta === 1) G.guida('sofy');
  G.save(true);
  UI.banner('Sofia è in squadra', document.body.classList.contains('touch') ? 'Per guidarla: menu, Squadra' : 'Per guidarla: tasto T, o il pannello Squadra');
}
