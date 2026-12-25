// Combattimento a turni: chi tocca a chi, comandi, danni, stati, modalità "tutto per tutto", combo, nemici e telecamera di battaglia.
import { THREE, TAU, clamp, damp, dampAng, dist2, lerp } from './core.js';
import { HEROES, OGG, genItem } from './data.js';
import { ARTI, CAPI, COMBO, CONCENTRA, DEBOLE, DURATA, INTESA, MODI, MOSSE, SOGLIA, STATI } from './arti.js';
import { A as FX, colonna, togliMina } from './abilita.js';
import { build } from './models.js';
import { balza } from './gatti.js';
import { scendi } from './cavalcature.js';
import * as snd from './audio.js';
import { UI } from './ui.js';
import { L } from './lotta.js';
import { STORY } from './storia.js';

const V = new THREE.Vector3(),
  V2 = new THREE.Vector3(),
  caso = (a, b) => a + Math.random() * (b - a),
  uno = l => l[(Math.random() * l.length) | 0];
export const vivi = l => l.filter(e => e.st !== 'die');
const centro = l => ({ x: l.reduce((s, e) => s + e.p.x, 0) / l.length, z: l.reduce((s, e) => s + e.p.z, 0) / l.length });
const fermo = e => e.stati.fermo || e.stati.sonno;
const alta = e => (e.D ? Math.min(2.6, 1.1 * (e.D.m.h || 1) * (e.elite ? 1.35 : 1)) : 1.2);
let G = null;

/* ---------- Inizio ---------- */
// nemici: chi ha toccato la squadra; tutti quelli vicini si uniscono.
// o: capo, sorpresa (abbiamo colpito noi per primi), agguato (ci hanno presi alle spalle), urto (investiti: parte di vita persa)
// La promessa si compie solo con una vittoria.
export function scontro(g, nemici, o = {}) {
  G = g;
  if (G.B || G.mode !== 'play') return Promise.resolve(false);
  const P = G.P;
  if (P.cav && !scendi(G)) return Promise.resolve(false);
  UI.closeAll();
  document.exitPointerLock?.();
  const vicini = o.capo ? nemici : [...new Set([...nemici, ...G.foes().filter(e => !e.boss && dist2(e.p, nemici[0].p) < 13).sort((a, b) => dist2(a.p, P.p) - dist2(b.p, P.p))])].slice(0, 6);
  const comp = G.compagni().filter(e => !e.gone),
    // nella battaglia finale ci sono tutti: quattro combattono, gli altri aspettano il cambio
    ar = [P, ...comp.filter(e => !e.ally), ...comp.filter(e => e.ally)].slice(0, comp.length > 5 ? 4 : 5),
    spalti = comp.filter(e => !ar.includes(e));
  const B = (G.B = { ar, ne: vicini, spalti, capo: o.capo, T: 0, xp: 0, oro: 0, pozioni: 0, bottino: [], panca: {}, nomi: {}, lato: Math.random() < 0.5 ? 1 : -1, vista: { k: 'campo' }, taglio: 1, nascosti: [] });
  B.promessa = new Promise(r => (B.vinta = r));
  G.mode = 'turni';
  G.fight = 3;
  G.lock = G.cur = null;
  G.mob = { x: 0, y: 0 };
  for (const s of [...G.zonesFx]) s.done = 1;
  for (const e of ar) {
    e.h0 = e.h;
    if (e.st === 'die' || !(e.hp > 0)) e.hp = e.max * 0.3;
    e.pm = Math.min(e.pm ?? 1e9, G.stats(e.h).pm);
    prepara(e);
  }
  const conta = {};
  for (const e of vicini) conta[e.n] = (conta[e.n] || 0) + 1;
  for (const e of vicini) nemico(B, e, conta[e.n] > 1);
  if (o.urto) for (const e of vicini) if (!e.boss) e.hp = Math.max(1, Math.round(e.hp * (1 - o.urto)));
  piazza(B);
  // chi non c'entra si fa da parte
  for (const e of G.ents)
    if (!ar.includes(e) && !vicini.includes(e) && !spalti.includes(e) && !e.nascosto && dist2(e.p, B.c) < (e.team === 1 ? 24 : 9)) {
      e.nascosto = 1;
      e.aggro = 0;
      B.nascosti.push(e);
    }
  for (const e of ar) e.att = caso(20, 60) * (o.sorpresa ? 0.1 : 1) * (10 / vel(e));
  for (const e of vicini) e.att = (caso(35, 85) + (o.sorpresa ? 60 : 0)) * (o.agguato ? 0.15 : 1) * (10 / vel(e));
  snd.setCombat(o.capo ? 2 : 1);
  snd.sfx(o.capo ? 'boom' : 'lama');
  L.apri(B);
  avvia(B, o).catch(e => console.error(e));
  return B.promessa;
}
function prepara(e) {
  Object.assign(e, { stati: {}, scudo: 0, guardia: 0, modo: 0, conc: 0, usate: {}, st: 'idle', k: 0, sp: 0, va: null, aggro: 1 });
  e.v.set(0, 0, 0);
}
function nemico(B, e, lettera) {
  prepara(e);
  if (e.boss) B.boss = e;
  const k = (B.nomi[e.n] = (B.nomi[e.n] || 0) + 1);
  e.sigla = lettera || k > 1 ? 'ABCDEFGH'[(k - 1) % 8] : '';
}
// le due file si guardano; si prova tutto il giro e si tiene la direzione con meno ostacoli
function piazza(B) {
  const P = G.P,
    W = G.world,
    q = centro(B.ne),
    grossi = Math.max(...B.ne.map(e => e.r)),
    m = B.capo ? { x: lerp(P.p.x, q.x, 0.42), z: lerp(P.p.z, q.z, 0.42) } : { x: (P.p.x + q.x) / 2, z: (P.p.z + q.z) / 2 },
    a0 = Math.atan2(q.x - P.p.x, q.z - P.p.z);
  let meglio = null;
  for (let i = 0; i < (B.capo ? 1 : 10); i++) {
    const a = a0 + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 0.63,
      F = { x: Math.sin(a), z: Math.cos(a) },
      L = { x: Math.cos(a), z: -Math.sin(a) },
      posti = [];
    let costo = i * 0.25;
    const metti = (e, av, la) => {
      const p = V.set(m.x + F.x * av + L.x * la, 0, m.z + F.z * av + L.z * la),
        x = p.x,
        z = p.z;
      W.solve(p, Math.min(e.r, 1) + 0.15);
      costo += Math.hypot(p.x - x, p.z - z);
      posti.push([e, p.x, p.z]);
    };
    B.ar.forEach((e, k) => metti(e, -3.3 - Math.ceil(k / 2) * 0.25, posto(k) * 1.75));
    const davanti = B.ne.slice(0, B.ne.length > 4 ? 3 : 4),
      dietro = B.ne.slice(davanti.length);
    [davanti, dietro].forEach((fila, f) => {
      const passo = Math.max(2.3, grossi * 2 + 0.8);
      fila.forEach((e, k) => metti(e, 3.2 + grossi + f * 2.6, (k - (fila.length - 1) / 2) * passo + (f ? 0.6 : 0)));
    });
    // chi resta a guardare sta dietro, a semicerchio
    B.spalti.forEach((e, k) => metti(e, -7.6, (k - (B.spalti.length - 1) / 2) * 2.4));
    // la telecamera deve avere spazio alle spalle della squadra
    for (const d of [5, 8]) if (W.camBlock(m.x - F.x * d, m.z - F.z * d, P.p.y + 3)) costo += 1.5;
    if (!meglio || costo < meglio.costo) meglio = { costo, a, F, L, posti };
  }
  Object.assign(B, { c: m, a: meglio.a, F: meglio.F, S: meglio.L });
  for (const [e, x, z] of meglio.posti) {
    e.casa = { x, z };
    e.fronte = B.ne.includes(e) ? B.a + Math.PI : B.a;
  }
}
const posto = k => (k ? Math.ceil(k / 2) * (k % 2 ? -1 : 1) : 0);

async function avvia(B, o) {
  for (const e of [...B.ar, ...B.ne, ...B.spalti]) {
    if (dist2(e.p, e.casa) > 14) e.p.set(e.casa.x, G.world.height(e.casa.x, e.casa.z), e.casa.z);
    vai(e, e.casa.x, e.casa.z, { v: Math.max(7, dist2(e.p, e.casa) / 0.55) });
  }
  if (o.sorpresa) L.scritta('Colpo a sorpresa!', 'Tocca subito a voi');
  else if (o.agguato) L.scritta('Agguato!', 'Vi hanno presi alle spalle');
  await att(o.capo ? 1.5 : 0.8);
  await L.guida(B);
  await ciclo(B);
}

/* ---------- Tempo e movimento ---------- */
// aspetta t secondi di gioco; se nel frattempo la battaglia sparisce (si torna al titolo) non riprende piu'
const att = t => {
  const B = G.B;
  return new Promise(r => G.later(t, () => G.B === B && r()));
};
// o: v velocità, salto altezza dell'arco, schiena: arretra senza voltarsi
function vai(e, x, z, o = {}) {
  return new Promise(r => {
    const d = Math.hypot(x - e.p.x, z - e.p.z);
    if (d < 0.08) return r();
    e.va = { x, z, x0: e.p.x, z0: e.p.z, d, u: 0, v: o.v || 11, salto: o.salto || 0, schiena: o.schiena, r };
  });
}
const torna = e => (e.st === 'die' || dist2(e.p, e.casa) < 0.12 ? Promise.resolve() : vai(e, e.casa.x, e.casa.z, { v: Math.max(12, dist2(e.p, e.casa) / 0.42), salto: 0.7, schiena: 1 }));
const volta = (e, t) => (e.yaw = Math.atan2(t.p.x - e.p.x, t.p.z - e.p.z));
const AZIONI = ['atk', 'cast', 'hit', 'dash', 'spin', 'wind', 'cheer', 'roll'];
// un fotogramma di chi sta combattendo
export function passo(g, e, dt) {
  const B = g.B,
    W = g.world;
  if (e.st === 'die') {
    e.k = e.team ? e.k + dt / e.dur : Math.min(1, e.k + dt / e.dur);
    e.sp = 0;
    e.dy = 0;
    if (e.team) {
      e.rig.dissolve(clamp((e.k - 0.45) * 1.9));
      if (e.k >= 1) e.gone = 1;
    }
    return;
  }
  if (AZIONI.includes(e.st) && (e.k += dt / (e.dur || 1)) >= 1) e.st = 'idle';
  const v = e.va;
  if (v) {
    v.u = Math.min(1, v.u + (dt * v.v) / v.d);
    e.p.x = lerp(v.x0, v.x, v.u);
    e.p.z = lerp(v.z0, v.z, v.u);
    e.dy = v.salto ? Math.sin(v.u * Math.PI) * v.salto : 0;
    e.sp = v.salto ? 0 : Math.min(9, v.v);
    if (!v.schiena) e.yaw = dampAng(e.yaw, Math.atan2(v.x - v.x0, v.z - v.z0), 20, dt);
    if (v.u >= 1) {
      e.va = null;
      e.dy = 0;
      v.r();
    }
  } else {
    e.sp = damp(e.sp, 0, 16, dt);
    if (!AZIONI.includes(e.st) && e.casa && dist2(e.p, e.casa) < 0.5) e.yaw = dampAng(e.yaw, e.fronte, 9, dt);
  }
  const l = B.spalti.includes(e);
  // la posa di chi aspetta dice come sta
  if (!AZIONI.includes(e.st)) e.st = l ? 'idle' : fermo(e) ? 'stun' : e.carica ? 'wind' : e.guardia ? 'block' : e.team === 0 && !v && !e.modo && e.hp < e.max * SOGLIA ? 'kneel' : 'idle';
  if (e.st === 'wind' && e.carica) e.k = 0.55 + Math.sin(g.time * 14) * 0.08;
  if (l) return;
  const s = e.stati,
    q = (c, n, o) => Math.random() < dt * n && g.fx.emit(e.p.x, e.p.y + 0.3, e.p.z, c, { n: 1, sp: 0.5, up: 1.6, g: -0.6, life: 0.9, size: 0.15, spread: Math.min(1.4, e.r + 0.25), ...o });
  if (e.modo) q(HEROES[e.h].c, 60, { up: 3.2, size: 0.2 }), q('#ffffff', 12, { up: 4, size: 0.1 });
  if (e.carica) q(e.D.c || '#ff5a3a', 70, { up: 4, size: 0.24, spread: e.r + 0.8 });
  if (s.brucia) q('#ff8a3a', 22);
  if (s.veleno) q('#9fe07a', 12);
  if (s.sonno) q('#d8a0ff', 9, { up: 1, life: 1.4 });
  if (s.rigen) q('#9aff9a', 10);
  if (s.speranza) q('#c8b0ff', 18);
  if (s.nove || s.promessa) q('#ffe07a', 12);
  if (e.conc) q(HEROES[e.h].c, 26, { up: 0.6, g: -2.4, spread: 0.9 });
  if (s.zona) q('#5ae0ff', 26, { spread: 1.1 });
}

/* ---------- Giro dei turni ---------- */
export function vel(e) {
  const s = e.stati || {},
    S = G.S;
  let v = e.team ? (6.6 + e.D.sp * 0.55) * (e.boss ? 1.5 : e.elite ? 1.15 : 1) * (e.ph ? 1.12 : 1) : 10 * HEROES[e.h].spd * (1 + S.attr.des * 0.008 + 0.04 * (S.sk.lesto || 0));
  if (s.lento) v *= 0.65;
  if (s.svelto) v *= 1.4;
  if (s.speranza) v *= 1.25;
  return v;
}
// i prossimi n turni, per la striscia in alto. dopo: quanto pesa la mossa di chi tocca adesso
export function coda(B, n = 8, dopo = 100) {
  const l = vivi([...B.ar, ...B.ne]).map(e => ({ e, a: e === B.a0 ? 0 : e.att, v: vel(e) })),
    r = [];
  while (r.length < n && l.length) {
    let m = l[0];
    for (const x of l) if (x.a < m.a) m = x;
    const t = m.a;
    for (const x of l) x.a -= t;
    r.push(m.e);
    m.a += (r.length === 1 && m.e === B.a0 ? dopo : 100) / m.v * 10;
  }
  return r;
}
async function ciclo(B) {
  for (;;) {
    if (await finita(B)) return;
    const l = vivi([...B.ar, ...B.ne]);
    let a = l[0];
    for (const e of l) if (e.att < a.att) a = e;
    const t = a.att;
    for (const e of l) e.att -= t;
    B.a0 = a;
    B.T++;
    a.guardia = 0;
    B.costo = 100;
    L.aggiorna(B);
    if (await comincia(B, a)) {
      if (a.team) await turnoNemico(B, a);
      else await turnoEroe(B, a);
    }
    if (a.st !== 'die') termina(B, a);
    a.att += (B.costo / vel(a)) * 10;
    B.a0 = null;
    if (B.via) return;
  }
}
// quello che succede prima di scegliere: fiamme, veleno, mine, sonno. Falso se il turno e' perso
async function comincia(B, a) {
  const s = a.stati;
  if (a.team && B.mine?.length) {
    const m = B.mine.shift();
    togliMina(G, m);
    G.zone({ x: a.p.x, z: a.p.z, r: 2.2, delay: 0.02, c: '#ffae4a', sfx: 'boom', burst: 1 });
    ferisci(B, a, B.dMine * (debole(a, 'scoppio') ? 1.5 : 1) * caso(0.92, 1.08), { c: '#ffb04a' });
    await att(0.45);
  }
  if (a.st !== 'die' && s.rigen) cura(B, a, a.max * 0.08);
  for (const k of ['brucia', 'veleno'])
    if (s[k] && a.st !== 'die') {
      ferisci(B, a, a.team && !a.boss ? a.max * 0.07 : a.boss ? s[k].d || a.max * 0.012 : a.max * 0.06, { c: STATI[k][1], lieve: 1 });
      await att(0.35);
    }
  if (a.st === 'die') return false;
  const f = s.fermo ? 'fermo' : s.sonno ? 'sonno' : 0;
  if (!f) return true;
  UI.num(a, STATI[f][0], STATI[f][1]);
  B.costo = 80;
  await att(0.5);
  return false;
}
function termina(B, a) {
  for (const k in a.stati) {
    const s = a.stati[k];
    if (s.T === B.T || s.n > 50) continue;
    if (--s.n <= 0) {
      if (k === 'zona') scoppiaZona(B, a);
      delete a.stati[k];
    }
  }
}
async function finita(B) {
  // Eterna si rialza una volta: la battaglia continua
  if (!vivi(B.ne).length && B.ne.some(e => e.id === 'boss_eterna') && !B.ne.some(e => e.id === 'boss_eterna2')) {
    while (!(G.bossE?.st !== 'die' && G.bossE?.id === 'boss_eterna2')) await att(0.2);
    const e = G.bossE;
    nemico(B, e);
    e.casa = { x: e.p.x, z: e.p.z };
    e.fronte = B.a + Math.PI;
    e.att = 12;
    B.ne = [...B.ne.filter(x => x.st !== 'die'), e];
    B.vista = { k: 'campo' };
    L.aggiorna(B);
    await att(1.6);
  }
  if (!vivi(B.ne).length) {
    await vittoria(B);
    return true;
  }
  if (vivi(B.ar).length) return false;
  if (G.S.items.coda_fenice > 0) {
    G.S.items.coda_fenice--;
    snd.sfx('seal');
    L.scritta('Coda di Fenice', 'La squadra si rialza');
    for (const e of B.ar) rialza(B, e, 0.6);
    B.vista = { k: 'squadra' };
    await att(1.2);
    return false;
  }
  chiudi(B);
  G.defeat();
  return true;
}

/* ---------- Danni, cure, stati ---------- */
export const debole = (e, el) => !!DEBOLE[e.id]?.includes(el);
// forza di un colpo di a su t; o: m moltiplicatore, crit in piu', el tipo, arte usa la potenza delle arti
function forza(B, a, t, o) {
  const s = a.stati,
    q = t.stati;
  let d, crit = 0, deb = 0;
  if (a.team) {
    d = a.dmg * o.m;
    const st = G.stats(t.h);
    d *= 100 / (100 + st.arm * 2.2);
    if (B.boss) d *= 1 - 0.12 * Math.min(4, G.cadute?.[G.zoneId] || 0); // dopo ogni sconfitta i colpi pesano un po' meno
  } else {
    const st = G.stats(a.h);
    d = st.dmg * (o.arte ? st.abil : st.base) * o.m;
    crit = Math.random() * 100 < st.crit + (o.crit || 0) + (q.preda ? 30 : 0);
    if (crit) d *= 1.75;
    if ((deb = debole(t, o.el ?? HEROES[a.h].el))) d *= 1.5;
    if (a.modo) d *= 1.25;
  }
  if (s.forza) d *= 1.3;
  if (s.speranza) d *= 1.35;
  if (s.debole) d *= 0.72;
  if (q.rotto) d *= 1.3;
  if (q.speranza) d *= 0.7;
  if (t.modo) d *= 1.15;
  if (t.guardia) d *= 0.5;
  return { d: d * caso(0.92, 1.08), crit, deb };
}
// un colpo: puo' mancare, essere critico, trovare il punto debole
function colpisci(B, a, t, o) {
  if (!t || t.st === 'die') return 0;
  if (a.stati.cieco && Math.random() < 0.5) {
    UI.num(t, 'Mancato', '#c8c0b0');
    snd.sfx('swing');
    return 0;
  }
  const { d, crit, deb } = forza(B, a, t, o);
  if (!a.team) {
    intesa(o.combo ? 0 : deb ? 6 : crit ? 5 : 3.5);
    if (deb) {
      t.att += 6;
      if (!(G.S.deb ||= {})[t.id]?.includes(HEROES[a.h].el)) (G.S.deb[t.id] ||= []).push(HEROES[a.h].el);
      UI.num(t, 'Punto debole!', '#ffb04a');
    }
  }
  const n = ferisci(B, t, d, { crit, da: a, c: crit ? '#ffd23a' : deb ? '#ffb04a' : 0 });
  if (t.st !== 'die') for (const [k, nt, p] of o.st || []) if (!(t.team ? 0 : t.scudo > 0 && Math.random() < 0.5) && Math.random() < p * (t.elite ? 0.6 : 1)) stato(B, t, k, nt, a);
  return n;
}
function ferisci(B, t, d, o = {}) {
  if (t.st === 'die') return 0;
  d = Math.max(1, Math.round(d));
  t.hp = Math.ceil(t.hp);
  const s = t.stati;
  if (s.zona && o.da) {
    s.zona.v -= d;
    s.zona.a += d;
    UI.num(t, 'Assorbito', '#5ae0ff');
    snd.sfx('block');
    if (s.zona.v <= 0) {
      scoppiaZona(B, t);
      delete s.zona;
    }
    return 0;
  }
  if (t.scudo > 0 && !o.lieve) {
    const a = Math.min(t.scudo, d);
    t.scudo -= a;
    d -= a;
    if (d < 1) {
      UI.num(t, 'Assorbito', '#9fd0ff');
      snd.sfx('block');
      return 0;
    }
  }
  t.hp -= d;
  t.fl = 1;
  t.colpito = o.da;
  if (s.sonno && o.da) delete s.sonno;
  if (t.hp <= 0 && (s.nove || s.promessa)) t.hp = 1;
  UI.num(t, d, o.c || (t.team ? '#fff4e0' : '#ff7a6a'), o.crit);
  snd.sfx(o.crit ? 'crit' : t.team ? 'hit' : t.guardia ? 'block' : 'hurt');
  G.fx.emit(t.p.x, t.p.y + alta(t), t.p.z, t.D?.c || '#c04a5a', { n: o.crit ? 24 : 12, sp: o.crit ? 6 : 4 });
  G.shake = Math.max(G.shake, o.crit ? 0.2 : 0.09);
  if (!G.fast && o.da) G.stop = Math.max(G.stop, o.crit ? 0.09 : 0.045);
  if (!t.team) {
    UI.hurt = d > t.max * 0.12 ? 1 : 0;
    intesa((d / t.max) * 26);
  }
  if (t.hp <= 0) cadi(B, t);
  else if (o.da && !t.va && !t.guardia && !(t.boss && !o.crit) && !['atk', 'cast', 'dash'].includes(t.st)) G.act(t, 'hit', 0.34);
  L.dati(B);
  return d;
}
export const intesa = n => (G.S.lim = clamp(G.S.lim + n, 0, 100));
function cura(B, t, n) {
  if (t.st === 'die') return;
  t.hp = Math.min(t.max, t.hp + n);
  UI.num(t, '+' + Math.round(n), '#9aff9a');
  G.fx.emit(t.p.x, t.p.y + 1, t.p.z, '#c8ffb0', { n: 18, sp: 2, g: -3, life: 1 });
  L.dati(B);
}
function rialza(B, e, q) {
  if (e.st !== 'die') return cura(B, e, e.max * q);
  e.st = 'idle';
  e.stati = {};
  e.hp = Math.max(1, Math.round(e.max * q));
  e.att = 40;
  UI.num(e, 'In piedi!', '#ffe07a');
  colonna(G, e.p, '#ffe07a');
  L.dati(B);
}
function stato(B, t, k, n, da) {
  if (t.st === 'die') return;
  // i capi non si fermano: perdono un po' di tempo
  if (t.boss && (k === 'fermo' || k === 'sonno')) {
    t.att += 28;
    UI.num(t, 'Rallentato', STATI.lento[1]);
    return;
  }
  const s = (t.stati[k] = { n: Math.max(n, t.stati[k]?.n || 0), T: B.T });
  if (da && !da.team && (k === 'brucia' || k === 'veleno')) s.d = G.stats(da.h).dmg * 0.55;
  if (k === 'speranza') s.da = da;
  if (k === 'zona') {
    s.v = t.max * 0.8 + t.max * 0.9 * (t.pmDati || 0);
    s.a = 0;
  }
  if (k === 'fermo' || k === 'sonno') t.carica = null;
  if (k === 'lento') delete t.stati.svelto;
  if (k === 'svelto') delete t.stati.lento;
  UI.num(t, STATI[k][0], STATI[k][1]);
}
// la barriera di Mirk restituisce il doppio
function scoppiaZona(B, e) {
  const z = e.stati.zona,
    l = vivi(B.ne);
  if (!z || !l.length) return;
  UI.num(e, 'Restituito!', '#ff4a3a');
  const q = centro(l);
  G.zone({ x: q.x, z: q.z, r: 5.5, delay: 0.05, c: '#ff4a3a', burst: 1, sfx: 'boom' });
  G.shake = 0.8;
  const d = Math.max(z.a * 2, G.stats(e.h).dmg * 1.5);
  for (const t of l) ferisci(B, t, (d / Math.sqrt(l.length)) * caso(0.95, 1.05), { c: '#ff8a5a' });
}
function cadi(B, e) {
  G.act(e, 'die', e.boss ? 3.4 : e.team ? 1.5 : 1.1);
  e.hp = 0;
  e.va = null;
  e.carica = null;
  snd.sfx(e.boss ? 'boom' : 'die');
  if (!e.team) {
    // con Ste cade anche la speranza che ha dato agli altri
    for (const x of B.ar) if (x.stati.speranza?.da === e) delete x.stati.speranza;
    e.stati = {};
    e.modo = e.conc = e.scudo = 0;
    L.nota(`${e.n} è a terra`);
    return;
  }
  e.stati = {};
  const S = G.S;
  B.xp += e.D.xp * (1 + 0.13 * (e.lvl - 1)) * (e.elite ? 3 : 1);
  if (e.boss) {
    if (!G.fast) G.stop = 0.4;
    G.shake = 0.8;
    G.bossE = B.boss = null;
    for (const x of vivi(B.ne)) if (x !== e) cadi(B, x);
    // un capo non lascia mai la squadra con l'equipaggiamento di tre paesi prima
    if (e.id !== 'boss_eterna') for (const k of ['arma', 'armatura']) if (!(S.eq[k]?.lvl > S.lvl - 2)) B.bottino.push(genItem(k, S.lvl, 1, G.zoneId));
    G.fx.emit(e.p.x, e.p.y + 2, e.p.z, e.D.c, { n: 160, sp: 11, up: 5, life: 1.8, size: 0.22 });
  } else {
    const q = Math.random();
    if (q < 0.7) B.oro += Math.round((4 + Math.random() * 7) * (1 + e.lvl * 0.4)) * (e.elite ? 8 : 1);
    if (q > 0.9) B.pozioni++;
    if (e.elite || Math.random() < 0.13) B.bottino.push(G.rollItem(e.elite ? 1 : 0));
  }
  STORY.kill(e);
}

/* ---------- Turno di un eroe ---------- */
export const affronta = (B, a, i) => {
  // l'arte i di a: [id, nome, PM, descrizione, livello] e la sua regola
  const x = HEROES[a.h].ab[i];
  return { x, R: ARTI[`${a.h}.${x[0]}`] || ARTI[x[0]], rk: G.rank(a.h, x) };
};
export const stremo = e => e.hp <= e.max * SOGLIA;
// puo' dare il tutto per tutto: allo stremo, oppure concentrato dal turno prima
export const allo = e => !e.modo && (e.conc > 0 || stremo(e));
// perche' un'arte estrema adesso non si puo' usare
export function nienteEstrema(a, id) {
  const n = (ARTI[id].attesa || 0) - (a.modoT || 0);
  return a.usate[id] ? 'Già usata' : n > 0 && !a.disperato ? `Fra ${n} ${n > 1 ? 'turni' : 'turno'}` : '';
}
// le combo che a puo' lanciare adesso: [combo, motivo per cui no]
export function comboDi(B, a) {
  return COMBO.filter(c => c.h.includes(a.h) && c.h.every(h => B.ar.some(e => e.h === h))).map(c => {
    const giu = c.h.map(h => B.ar.find(e => e.h === h)).find(e => e.st === 'die' || fermo(e));
    return [c, c.si && !c.si(G.S.flags) ? c.manca : giu ? `${giu.n} non può` : G.S.lim < (c.intesa || INTESA) ? 'Serve più Intesa' : ''];
  });
}
export const riserva = B => (B.spalti.length ? B.spalti.map(e => e.h) : G.S.party.filter(h => !B.ar.some(e => e.h === h))).filter(h => !(B.panca[h]?.hp <= 0));

async function turnoEroe(B, a) {
  const st = G.stats(a.h);
  a.pm = Math.min(st.pm, a.pm + 4 + 2 * (G.S.sk.flusso || 0));
  if (a.modo) {
    a.modoT++;
    if (!a.disperato && a.modoT >= DURATA) {
      a.modo = 0;
      UI.num(a, `Fine ${MODI[a.h].n}`, '#c8c0b0');
      L.dati(B);
    }
  }
  B.vista = { k: 'eroe', a };
  for (;;) {
    const s = G.decidi || B.auto ? (await att(0.25), (G.decidi || consiglia)(B, a)) : await L.comanda(B, a);
    if (s.k === 'modo') {
      tuttoPerTutto(B, a);
      await att(G.fast ? 0.1 : 1.3);
      continue;
    }
    if (s.k === 'cambio') {
      await cambio(B, a, s.h);
      return;
    }
    L.esegue();
    await esegui(B, a, s);
    return;
  }
}
function tuttoPerTutto(B, a) {
  const M = MODI[a.h];
  a.modo = 1;
  a.modoT = 0;
  a.disperato = stremo(a);
  a.conc = 0;
  delete a.stati.debole;
  UI.cutin(a.h, M.n, M.d);
  snd.sfx('limite');
  G.act(a, 'cast', 0.9);
  colonna(G, a.p, HEROES[a.h].c);
  G.zone({ x: a.p.x, z: a.p.z, r: 3, delay: 0.4, c: HEROES[a.h].c, burst: 1 });
  G.shake = 0.5;
  B.vista = { k: 'posa', a };
  B.taglio = 1;
  L.dati(B);
}
async function esegui(B, a, s) {
  const S = G.S;
  if (s.k === 'attacco') await attacco(B, a, s.t);
  else if (s.k === 'arte') {
    const { x, R, rk } = affronta(B, a, s.i);
    a.pm -= x[2];
    intesa(4);
    await arte(B, a, x[0], R, x[1], s.t, 1 + 0.25 * (rk - 1));
  } else if (s.k === 'estrema') {
    const x = MODI[a.h].arti[s.i],
      R = ARTI[x[0]];
    a.usate[x[0]] = 1;
    UI.cutin(a.h, x[1], '');
    snd.sfx('limite');
    B.vista = { k: 'posa', a };
    B.taglio = 1;
    if (!G.fast) await att(0.9);
    await arte(B, a, x[0], R, x[1], s.t, 1);
  } else if (s.k === 'combo') {
    S.lim -= s.c.intesa || INTESA;
    await arte(B, a, s.c.id, s.c, s.c.n, s.t, 1, s.c);
  } else if (s.k === 'oggetto') await usa(B, a, s.o, s.t);
  else if (s.k === 'difesa') {
    a.guardia = 1;
    a.pm = Math.min(G.stats(a.h).pm, a.pm + 10);
    B.costo = 70;
    UI.num(a, 'In guardia', '#9fd0ff');
    snd.sfx('block');
    await att(0.45);
  } else if (s.k === 'concentra') {
    a.conc = 1;
    a.pm = Math.min(G.stats(a.h).pm, a.pm + 8);
    L.mossa(CONCENTRA[0], a.n, HEROES[a.h].c);
    B.vista = { k: 'posa', a };
    B.taglio = 1;
    G.act(a, 'cast', 1.1);
    snd.sfx('risucchio');
    G.zone({ x: a.p.x, z: a.p.z, r: 2.4, delay: 0.9, c: HEROES[a.h].c, holy: 1 });
    for (let i = 0; i < 4; i++) G.later(i * 0.2, () => G.fx.emit(a.p.x, a.p.y + 0.4, a.p.z, HEROES[a.h].c, { n: 16, sp: 0.4, up: 2.4, g: -1.5, life: 0.9, size: 0.18, spread: 1.4 }));
    await att(1.15);
  } else if (s.k === 'fuga') await fuga(B, a);
}
async function attacco(B, a, t) {
  const H = HEROES[a.h];
  if (t.st === 'die') t = uno(vivi(B.ne));
  a.pm = Math.min(G.stats(a.h).pm, a.pm + 6);
  B.vista = { k: 'azione', a, t };
  const v = (a.giro = ((a.giro ?? -1) + 1) % 3);
  if (H.ranged) {
    volta(a, t);
    G.act(a, H.freccia || H.tinte ? 'atk' : 'cast', 0.55, v);
    await att(0.24);
    const d = Math.max(1, dist2(a.p, t.p) - t.r);
    G.shot(a, V.set(t.p.x - a.p.x, t.p.y + alta(t) - a.p.y - 1.25, t.p.z - a.p.z).normalize().clone(), { c: H.tinte?.[v] || H.ranged, sp: 24, s: 0.95, hom: 5, tgt: t, life: d / 24 + 0.05 });
    snd.sfx(H.freccia ? 'arco' : 'swing');
    await att(d / 24);
    colpisci(B, a, t, { m: 1.25 });
    if (a.h === 'fabri' && t.st !== 'die' && Math.random() < 0.55) {
      const i = B.T % 2;
      balza(G, i, t);
      await att(0.42);
      if (t.st !== 'die') colpisci(B, a, t, { m: 0.4 });
    }
    await att(0.35);
  } else {
    await vai(a, ...accanto(a, t, 1.25), { v: 14 });
    volta(a, t);
    // Riki taglia due volte, gli altri battono una volta sola ma forte
    const n = a.h === 'riki' ? 2 : 1;
    for (let i = 0; i < n; i++) {
      G.act(a, 'atk', n > 1 ? 0.34 : 0.5, n > 1 ? i : 2);
      await att(n > 1 ? 0.15 : 0.23);
      G.slash(a, 2.6 + t.r, [0.4, 0][i], H.slash || '#ffe0c0', i === 1);
      snd.sfx('swing');
      colpisci(B, a, t, { m: 1.36 / n });
      await att(0.16);
    }
    await att(0.12);
    await torna(a);
  }
}
// un punto accanto a t, dalla parte di a
function accanto(a, t, d) {
  const x = a.p.x - t.p.x,
    z = a.p.z - t.p.z,
    l = Math.hypot(x, z) || 1;
  return [t.p.x + (x / l) * (t.r + d), t.p.z + (z / l) * (t.r + d)];
}
// arti, mosse estreme e combo: posa, effetto, colpi al momento giusto
async function arte(B, a, id, R, nome, t, gr, combo) {
  const H = HEROES[a.h],
    insieme = combo ? combo.h.map(h => B.ar.find(e => e.h === h)) : [a],
    Q = insieme.find(e => e !== a),
    // nelle combo l'effetto vuole sempre i due nello stesso ordine
    [P1, P2] = combo ? insieme : [a, null],
    tm = R.t || [0.5],
    ne = vivi(B.ne);
  B.costo = R.costo || 100;
  if (R.b === 'uno' && (!t || t.st === 'die')) t = uno(ne);
  if (R.b === 'amico' && !t) t = a;
  const giro = R.b === 'caso' ? tm.map((_, i) => ne[(i + ((Math.random() * ne.length) | 0)) % ne.length]) : [],
    m = R.b.startsWith('am') || R.b === 'se' ? { ...B.c } : R.b === 'uno' ? { x: t.p.x, z: t.p.z } : centro(ne),
    F = V2.set(m.x - P1.p.x, 0, m.z - P1.p.z).normalize().clone(),
    amici = R.b === 'amici' || R.b === 'amico' || R.b === 'se',
    pm0 = a.pm / G.stats(a.h).pm;
  L.mossa(nome, combo ? combo.h.map(h => HEROES[h].n).join(' e ') : a.n, combo ? '#ffd76a' : H.c);
  if (combo) {
    L.duo(combo);
    snd.sfx('limite');
    if (!G.fast) await att(0.85);
  }
  if (!amici) for (const e of insieme) e.yaw = Math.atan2(m.x - e.p.x, m.z - e.p.z);
  if (R.prezzo === 'pm') {
    a.pmDati = pm0;
    a.pm = 0;
  }
  // chi va a colpire di persona ci arriva prima
  if (R.cade) {
    B.vista = { k: 'azione', a, t };
    G.act(a, 'atk', 0.62, 2);
    await vai(a, ...accanto(a, t, 1), { v: dist2(a.p, t.p) / 0.42, salto: 3.4 });
  } else {
    B.vista = { k: 'posa', a };
    B.taglio = 1;
    G.later(Math.min(0.42, tm[0] * 0.6), () => {
      if (G.B !== B) return;
      B.vista = amici ? { k: 'squadra' } : R.b === 'uno' ? { k: 'azione', a: P1, t } : { k: 'campo', stretto: 1 };
      B.taglio = 1;
    });
  }
  const balena = ['danza', 'tsurugi', 'taglio_istante'].includes(id),
    C = c => {
      G.act(P1, 'cast', 0.6);
      snd.sfx('cast');
      G.fx.emit(P1.p.x, P1.p.y + 1.3, P1.p.z, c, { n: 20, sp: 3, g: 0 });
    };
  if (id === 'iaijutsu') G.later(0.12, () => {
    const [x, z] = accanto(a, t, 0);
    G.act(a, 'dash', 0.2);
    vai(a, t.p.x * 2 - x + F.x * 1.2, t.p.z * 2 - z + F.z * 1.2, { v: 40 });
  });
  const lama = combo && combo.h.includes('riki') && ['taglio_istante', 'tolleranza_zero', 'acciaio'].includes(id) ? B.ar.find(e => e.h === 'riki') : balena ? a : null;
  if (lama && R.b === 'uno') G.later(tm[0] - 0.3, () => vai(lama, ...accanto(lama, t, 1.2), { v: dist2(lama.p, t.p) / 0.26 }).then(() => (volta(lama, t), G.act(lama, 'atk', 0.5, 2))));
  // gli effetti di alcune combo sono scritti con Riki davanti
  const scambia = id === 'acciaio' ? [P1, P2] : [P1, P2];
  FX[id]({ G, P: scambia[0], Q: scambia[1], F, t, m, l: ne, giro, C, c: H.c });
  let ora = R.cade ? tm[0] : 0;
  for (let i = 0; i < tm.length; i++) {
    if (tm[i] > ora) await att(tm[i] - ora);
    ora = tm[i];
    if (i === 0) await benefici(B, a, R, t, pm0);
    if (R.b === 'uno' || R.b === 'tutti' || R.b === 'caso') {
      const l = R.b === 'uno' ? [t] : R.b === 'tutti' ? vivi(B.ne) : [giro[i].st === 'die' ? uno(vivi(B.ne)) : giro[i]];
      if (balena && l[0]) {
        const e = l[0],
          q = Math.random() * TAU;
        G.fx.emit(lama.p.x, lama.p.y + 1, lama.p.z, '#9a6aff', { n: 12, sp: 2, g: 0 });
        lama.va = null;
        lama.p.set(e.p.x + Math.sin(q) * (e.r + 0.9), 0, e.p.z + Math.cos(q) * (e.r + 0.9));
        lama.p.y = G.world.height(lama.p.x, lama.p.z);
        lama.yaw = q + Math.PI;
        G.act(lama, 'atk', 0.3, i % 2);
        G.slash(lama, 2.4 + e.r, caso(-0.7, 0.7), combo ? '#c8b0ff' : '#ffc0b0', i % 2);
        snd.sfx('lama');
      }
      for (const e of l) if (e) for (const w of combo && i === tm.length - 1 ? insieme : [a]) mena(B, w, e, R, { gr, pm0, ultimo: i === tm.length - 1, combo, n: insieme.length, solo: !(combo && i === tm.length - 1) });
      if (!vivi(B.ne).length) break;
    }
  }
  if (R.spinta) for (const e of vivi(R.b === 'uno' ? [t] : B.ne)) e.att += R.spinta * (e.boss ? 0.5 : 1);
  if (R.dopo) a.stati[R.dopo] = { n: 1, T: B.T };
  if (combo) for (const e of insieme) if (e !== a) e.att += (85 / vel(e)) * 10;
  await att(R.fine || 0.45);
  await Promise.all(insieme.map(e => ((e.va = null), torna(e))));
}
// un colpo di un'arte su un nemico; nell'ultimo di una combo ci sono dentro tutti
function mena(B, w, e, R, { gr, pm0, ultimo, combo, n, solo }) {
  if (R.ferite) {
    const d = B.ar.reduce((s, x) => s + (x.max - Math.max(0, x.hp)), 0) * 1.25;
    return ferisci(B, e, (d / Math.sqrt(vivi(B.ne).length)) * caso(0.95, 1.05), { da: w, c: '#ff9a9a' });
  }
  if (R.aUno) {
    // qualunque cosa sia, gli resta un punto solo
    if (e.hp <= 1) return UI.num(e, 'Già allo stremo', '#c8c0b0');
    G.fx.emit(e.p.x, e.p.y + 1, e.p.z, '#ff3a4a', { n: 60, sp: 8, up: 3, life: 0.9 });
    return ferisci(B, e, Math.ceil(e.hp) - 1, { crit: 1, da: w, c: '#ff3a4a' });
  }
  if (!R.m) {
    if (ultimo && R.st) for (const [k, nt, p] of R.st) if (Math.random() < p * (e.elite ? 0.6 : 1)) stato(B, e, k, nt, w);
      else UI.num(e, 'Resiste', '#c8c0b0');
    return;
  }
  const m = (R.m + (R.perPM || 0) * pm0) * gr;
  colpisci(B, w, e, { m: solo ? m : m / n, arte: 1, crit: R.crit, combo, st: ultimo && w.h === (combo?.h[0] || w.h) ? R.st : null });
}
// quello che un'arte fa alla squadra
async function benefici(B, a, R, t, pm0) {
  const st = G.stats(a.h);
  if (R.prezzo === 'uno' || R.prezzo === 'pv') {
    a.hp = 1;
    if (R.prezzo === 'uno') a.pm = 1;
    UI.num(a, 'PV 1', '#ff7a6a');
    delete a.stati.brucia;
    delete a.stati.veleno;
  }
  const l = R.b === 'amico' ? [t] : R.b === 'se' ? [a] : B.ar;
  for (const e of l) {
    // chi paga di persona non cura se stesso
    if (R.prezzo && R.prezzo !== 'pm' && e === a) continue;
    if (e.st === 'die') {
      if (R.rialza) rialza(B, e, R.rialza);
      else continue;
    } else if (R.cura && R.b.startsWith('am')) cura(B, e, Math.round(e.max * R.cura * 0.8 + e.max * R.cura * 0.2 * st.abil));
    if (R.pulisce) for (const k of ['lento', 'fermo', 'sonno', 'brucia', 'veleno', 'cieco', 'debole', 'rotto']) delete e.stati[k];
    if (R.pm && e !== a) e.pm = Math.min(G.stats(e.h).pm, e.pm + R.pm);
    if (R.subito && e !== a) e.att = 0.01 + Math.random() * 0.01;
  }
  if (R.scudo) for (const e of vivi(B.ar)) e.scudo = Math.max(e.scudo, e.max * R.scudo);
  if (R.curaA) for (const e of vivi(B.ar)) cura(B, e, e.max * R.curaA);
  for (const [k, n] of R.amici || []) for (const e of vivi(R.b === 'amico' ? [t] : B.ar)) if (!((k === 'speranza' || k === 'promessa' || k === 'svelto') && e === a)) stato(B, e, k, n, a);
  for (const [k, n] of R.mio || []) stato(B, a, k, n, a);
  if (R.mine) {
    B.dMine = st.dmg * st.abil * 1.15 * (1 + 0.25 * (G.rank(a.h, HEROES[a.h].ab.find(x => x[0] === 'mine')) - 1));
  }
  L.dati(B);
}
async function usa(B, a, o, t) {
  const S = G.S;
  B.costo = 80;
  G.act(a, 'cast', 0.6);
  B.vista = { k: 'squadra' };
  L.mossa(o === 'pozione' ? 'Pozione' : OGG[o].n, a.n, '#c8f0c0');
  if (o === 'pozione') S.pot--;
  else S.items[o]--;
  await att(0.35);
  snd.sfx('heal');
  if (o === 'pozione') cura(B, t, t.max * 0.5);
  else if (o === 'coda_fenice') rialza(B, t, 0.6);
  else {
    if (o !== 'etere') for (const e of B.ar) rialza(B, e, 1);
    if (o !== 'granpozione') for (const e of B.ar) e.pm = G.stats(e.h).pm;
    if (o === 'elisir') intesa(100);
    if (o === 'etere') for (const e of vivi(B.ar)) UI.num(e, 'PM', '#7ab8ff');
  }
  L.dati(B);
  await att(0.7);
}
async function fuga(B, a) {
  B.prove = (B.prove || 0) + 1;
  B.vista = { k: 'campo' };
  if (Math.random() > 0.55 + B.prove * 0.2) {
    L.scritta('Non si passa', 'I nemici vi tagliano la strada');
    return att(0.9);
  }
  L.scritta('Ritirata!', '');
  snd.sfx('roll');
  for (const e of vivi(B.ar)) vai(e, e.p.x - B.F.x * 7, e.p.z - B.F.z * 7, { v: 11 });
  await att(0.7);
  for (const e of vivi(B.ne)) {
    e.aggro = 0;
    e.pausa = G.time + 9;
    e.home.copy(e.p);
  }
  for (const e of vivi(B.ar)) G.world.solve(e.p, 0.42);
  G.quiete = G.time + 5;
  B.via = 1;
  chiudi(B);
}
// chi esce lascia il posto a chi aspetta: cambia il corpo, il posto resta
async function cambio(B, a, h) {
  const s = B.spalti.find(e => e.h === h);
  L.esegue();
  L.mossa(`Tocca a ${HEROES[h].n}`, 'Cambio', HEROES[h].c);
  G.fx.emit(a.p.x, a.p.y + 1, a.p.z, HEROES[h].c, { n: 40, sp: 4, up: 2, life: 0.7, g: 0 });
  snd.sfx('cambio');
  B.panca[a.h] = { hp: a.hp, pm: a.pm, usate: a.usate };
  if (s) {
    for (const k of ['h', 'rig', 'n', 'C', 'sciolto', 'max', 'hp']) [a[k], s[k]] = [s[k], a[k]];
  } else {
    a.sciolto?.dispose();
    a.sciolto = null;
    G.scene.remove(a.rig.group);
    a.rig.dispose();
    a.h = h;
    a.n = HEROES[h].n;
    if (a.comp) a.C = HEROES[h];
    a.rig = build(G.look3d(h));
    G.scene.add(a.rig.group);
    a.max = G.stats(h).hp;
  }
  prepara(a);
  const q = B.panca[h];
  a.hp = Math.min(a.max, q?.hp ?? a.max);
  a.pm = q?.pm ?? G.stats(h).pm;
  a.usate = q?.usate || {};
  a.yaw = a.fronte;
  B.costo = 35;
  L.aggiorna(B);
  await att(0.5);
}

/* ---------- Turno di un nemico ---------- */
function bersaglio(B) {
  const l = vivi(B.ar),
    m = l.find(e => e.stati.mira);
  return m && Math.random() < 0.75 ? m : uno(l);
}
// Mirk nella Zona Rossa si mette davanti a chiunque
const copre = (B, t) => vivi(B.ar).find(e => e.stati.zona) || t;
async function turnoNemico(B, a) {
  if (a.boss) return turnoCapo(B, a);
  const M = MOSSE[a.id];
  const t = copre(B, bersaglio(B));
  if (M && (a.dopo = (a.dopo || 0) + 1) > 1 && Math.random() < 0.42) {
    a.dopo = 0;
    await mossa(B, a, M[0], M[1], t);
  } else await mossa(B, a, '', { b: 'uno', m: 1 }, t);
  await risposte(B, a);
}
async function mossa(B, a, nome, R, t, fx) {
  if (nome) L.mossa(nome, a.n, '#ff9a8a');
  const D = a.D,
    c = D.c || D.shot || '#ff5a3a';
  const colpi = (e, m) => colpisci(B, a, copre(B, e), { m, st: R.st });
  if (R.b === 'uno') {
    B.vista = { k: 'azione', a, t };
    const lontano = D.shot || D.rg >= 9;
    volta(a, t);
    if (lontano) {
      G.act(a, 'wind', 0.4);
      await att(0.36);
      G.act(a, 'cast', 0.5);
      const d = Math.max(1, dist2(a.p, t.p));
      G.shot(a, V.set(t.p.x - a.p.x, 0, t.p.z - a.p.z).normalize().clone(), { c, sp: 17, s: nome ? 1.4 : 1, y: 1.1, hom: 4, tgt: t, life: d / 17 + 0.04 });
      snd.sfx('cast');
      await att(d / 17);
      colpi(t, R.m);
      await att(0.4);
    } else {
      const corre = nome && (D.dash || a.boss);
      G.act(a, 'wind', 0.34);
      await att(0.3);
      a.st = corre ? 'dash' : 'idle';
      a.k = 0;
      a.dur = 0.5;
      await vai(a, ...accanto(a, t, a.r + 0.55), { v: Math.max(corre ? 19 : 11, dist2(a.p, t.p) / 0.6) });
      volta(a, t);
      G.act(a, 'atk', 0.5, (Math.random() * 3) | 0);
      await att(0.2);
      G.slash(a, Math.max(2, a.r + 1.8), 0.3, '#ff8a7a', a.vr === 1);
      snd.sfx('swing');
      colpi(t, R.m);
      if (nome) G.shake = Math.max(G.shake, 0.25);
      await att(0.34);
      await torna(a);
    }
    return;
  }
  // su tutta la squadra, o a caso
  B.vista = { k: 'campo' };
  G.act(a, 'wind', 0.5);
  await att(0.45);
  G.act(a, R.b === 'caso' || D.shot ? 'cast' : 'atk', 0.7, 2);
  if (R.b === 'caso') {
    for (let i = 0; i < R.n + (a.ph ? 1 : 0); i++) {
      const e = copre(B, uno(vivi(B.ar)));
      if (!e) break;
      if (fx === 'volley') {
        G.shot(a, V.set(e.p.x - a.p.x, 0, e.p.z - a.p.z).normalize().clone(), { c, sp: 24, s: 1.2, y: 1.2, hom: 5, tgt: e, life: 0.42 });
        snd.sfx('cast');
        await att(0.36);
      } else {
        G.zone({ x: e.p.x, z: e.p.z, r: 1.7, delay: 0.42, c, star: 1, burst: 1, sfx: 'boom' });
        await att(0.44);
      }
      colpi(e, R.m);
    }
    await att(0.4);
    return;
  }
  const q = centro(vivi(B.ar));
  if (fx) fx === 1 || scena(B, a, fx, q, c);
  else G.zone({ x: q.x, z: q.z, r: 4.4, delay: 0.4, c, burst: 1, sfx: D.shot ? 'cast' : 'boom' });
  await att(fx === 'clock' ? 1.25 : fx ? 0.75 : 0.42);
  G.shake = Math.max(G.shake, 0.4);
  if (vivi(B.ar).some(e => e.stati.zona)) colpi(vivi(B.ar)[0], R.m * 1.5);
  else for (const e of vivi(B.ar)) colpi(e, R.m);
  await att(0.6);
}
// gli attacchi dei capi, visti da lontano
function scena(B, a, k, q, c) {
  const ang = Math.atan2(q.x - a.p.x, q.z - a.p.z),
    z = o => G.zone({ c, burst: 1, ...o }),
    d = Math.hypot(q.x - a.p.x, q.z - a.p.z);
  ({
    slam: () => (z({ x: a.p.x, z: a.p.z, r: 5, delay: 0.55, sfx: 'boom' }), z({ x: a.p.x, z: a.p.z, r: 10, hole: 5, delay: 0.7, sfx: 'boom' })),
    furia: () => (z({ x: a.p.x, z: a.p.z, r: 6, delay: 0.5, sfx: 'boom' }), z({ x: q.x, z: q.z, r: 5.5, delay: 0.7, star: 1, sfx: 'boom' })),
    lines: () => [-0.42, 0, 0.42].forEach(g => z({ x: a.p.x + Math.sin(ang + g) * 7, z: a.p.z + Math.cos(ang + g) * 7, r: 7, w: 1.1, ry: ang + g, shape: 1, delay: 0.7, sfx: g ? 0 : 'boom' })),
    spiral: () => {
      for (let i = 0; i < 16; i++) G.later(i * 0.04, () => G.shot(a, V.set(Math.sin(ang + i * 0.8), 0, Math.cos(ang + i * 0.8)).clone(), { c, sp: 12, s: 1, y: 1.1, life: 1.2 }));
      snd.sfx('cast');
    },
    spin: () => (G.act(a, 'spin', 1), vai(a, lerp(a.p.x, q.x, 0.6), lerp(a.p.z, q.z, 0.6), { v: d }), z({ x: q.x, z: q.z, r: 4.6, delay: 0.7, sfx: 'swing' })),
    clock: () => {
      G.act(a, 'cast', 1.6);
      snd.sfx('bell');
      for (let i = 0; i < 12; i++) z({ x: q.x + Math.sin((i * TAU) / 12) * 3.4, z: q.z + Math.cos((i * TAU) / 12) * 3.4, r: 3.4, w: 0.5, ry: (i * TAU) / 12, shape: 1, delay: 0.35 + i * 0.075, sfx: i % 4 ? 0 : 'boom' });
    },
    breath: () => {
      for (let i = 1; i < 6; i++) z({ x: a.p.x + Math.sin(ang) * (a.r + (d * i) / 5), z: a.p.z + Math.cos(ang) * (a.r + (d * i) / 5), r: 1.4 + i * 0.6, delay: 0.3 + i * 0.09, live: 0.9, fuoco: 1, c: '#ff7a2a', sfx: i > 1 ? 0 : 'boom' });
    },
  })[k]?.();
}
async function turnoCapo(B, a) {
  const D = a.D;
  if (a.hp < a.max * 0.5 && !a.ph) {
    a.ph = 1;
    L.scritta(D.ph || 'La sua furia cresce', D.n);
    snd.sfx('boom');
    G.shake = 0.6;
    B.vista = { k: 'capo', a };
    G.zone({ x: a.p.x, z: a.p.z, r: a.r + 5, delay: 0.6, c: D.c, burst: 1 });
    await att(1.1);
  }
  // il colpo preparato al turno prima
  if (a.carica) {
    const k = a.carica;
    a.carica = null;
    await mossa(B, a, CAPI[k][0], CAPI[k][1], null, k);
    await torna(a);
    return risposte(B, a);
  }
  // un turno si' e uno no il colpo semplice, poi la sua sequenza
  if ((a.pi = (a.pi || 0) + 1) % 2) {
    await mossa(B, a, '', { b: 'uno', m: 1.05 }, copre(B, bersaglio(B)));
    return risposte(B, a);
  }
  let k = D.pat[(a.pj = (a.pj ?? -1) + 1) % D.pat.length];
  if (a.ph && a.pj % 4 === 3 && !CAPI[k][1].carica) k = 'furia';
  if (k === 'summon' && (vivi(B.ne).length > 2 || (a.sm = (a.sm || 0) + 1) > (a.ph ? 3 : 2))) k = D.pat[++a.pj % D.pat.length];
  const [nome, R] = CAPI[k];
  if (R.passo) {
    G.fx.emit(a.p.x, a.p.y + 1.5, a.p.z, D.c, { n: 60, sp: 5, g: 0 });
    snd.sfx('ice');
    stato(B, a, 'svelto', 2, a);
    L.mossa(nome, a.n, '#ff9a8a');
    B.costo = 25;
    return att(0.6);
  }
  if (R.chiama) {
    L.mossa(nome, a.n, '#ff9a8a');
    G.act(a, 'cast', 1);
    snd.sfx('bad');
    for (const s of [-1, 1]) {
      const p = V.set(a.casa.x + B.S.x * s * (a.r + 2.6), 0, a.casa.z + B.S.z * s * (a.r + 2.6));
      G.world.solve(p, 0.8);
      const m = G.foe(D.sum, p.x, p.z, { aggro: 1, lvl: Math.max(1, a.lvl - 1.5) });
      m.hp = m.max = Math.round(m.max * 0.6);
      nemico(B, m, 1);
      m.casa = { x: p.x, z: p.z };
      m.fronte = m.yaw = B.a + Math.PI;
      m.att = caso(50, 90);
      B.ne.push(m);
    }
    L.aggiorna(B);
    return att(0.9);
  }
  if (R.carica) {
    a.carica = k;
    B.vista = { k: 'capo', a };
    L.scritta(`${nome} in arrivo`, 'Difendetevi, o fatelo rallentare');
    snd.sfx('risucchio');
    B.costo = 75;
    return att(1);
  }
  await mossa(B, a, nome, R, R.b === 'uno' ? copre(B, bersaglio(B)) : null, k);
  await torna(a);
  await risposte(B, a);
}
// le Nove Vite: chi tocca Fabri se la vede coi gatti
async function risposte(B, a) {
  const f = vivi(B.ar).find(e => e.stati.nove && e.colpito === a);
  for (const e of B.ar) e.colpito = null;
  if (!f || a.st === 'die') return;
  for (const i of [0, 1]) balza(G, i, a, null, i * 0.12);
  snd.sfx('miao');
  await att(0.5);
  for (let i = 0; i < 2; i++) if (a.st !== 'die') colpisci(B, f, a, { m: 0.9, arte: 1 });
  await att(0.4);
}

/* ---------- Fine ---------- */
// si torna al titolo o si cambia luogo nel mezzo della battaglia
export function abbandona(g) {
  g.B = null;
  L.chiudi();
}
function chiudi(B) {
  L.chiudi();
  for (const e of B.nascosti) e.nascosto = 0;
  for (const m of B.mine || []) togliMina(G, m);
  B.mine = null;
  // ognuno torna al suo posto, com'era prima dei cambi
  for (const a of B.ar) {
    if (a.h !== a.h0) {
      B.panca[a.h] = { hp: a.hp };
      const s = B.spalti.find(e => e.h === a.h0);
      if (s) for (const k of ['h', 'rig', 'n', 'C', 'sciolto', 'max', 'hp']) [a[k], s[k]] = [s[k], a[k]];
      else {
        a.sciolto?.dispose();
        a.sciolto = null;
        G.scene.remove(a.rig.group);
        a.rig.dispose();
        a.h = a.h0;
        a.n = HEROES[a.h].n;
        if (a.comp) a.C = HEROES[a.h];
        a.rig = build(G.look3d(a.h));
        G.scene.add(a.rig.group);
        a.max = G.stats(a.h).hp;
        a.hp = B.panca[a.h]?.hp ?? a.max;
        a.st = 'idle';
      }
    }
    if (B.via || B.vittoria) {
      if (a.st === 'die' || a.hp < a.max * 0.25) a.hp = a.max * 0.25;
      a.st = 'idle';
    }
  }
  for (const e of [...B.ar, ...B.spalti, ...B.ne]) {
    e.stati = {};
    e.va = e.carica = e.casa = null;
    e.modo = e.conc = e.scudo = e.guardia = e.dy = 0;
    if (AZIONI.includes(e.st) || e.st === 'block' || e.st === 'kneel' || e.st === 'stun') e.st = 'idle';
    if (e.st !== 'die') e.p.y = G.world.height(e.p.x, e.p.z);
  }
  G.B = null;
  G.fight = 0;
  G.quiete = Math.max(G.quiete || 0, G.time + 2);
  snd.setCombat(0);
  G.mode = 'play';
  G.yaw = B.a + Math.PI;
  G.pitch = 0.22;
  G.camT = null;
  G.camSnap = 1;
  UI.dirty = 1;
}
async function vittoria(B) {
  B.vittoria = 1;
  B.taglio = 1;
  B.vista = { k: 'vittoria' };
  await att(B.capo ? 1.6 : 0.55);
  for (const e of B.ar) if (e.st === 'die') rialza(B, e, 0.25);
  for (const e of [...B.ar, ...B.spalti]) {
    e.stati = {};
    G.act(e, 'cheer', 99);
  }
  snd.setCombat(0);
  snd.sfx('vittoria');
  const S = G.S,
    da = S.lvl;
  S.oro += B.oro;
  S.pot = Math.min(12, S.pot + B.pozioni);
  for (const i of B.bottino) S.inv.push(i);
  while (S.inv.length > 40) {
    S.inv.sort((x, y) => x.val - y.val);
    S.oro += S.inv.shift().val;
  }
  const xp = Math.round(B.xp);
  G.gainXp(xp, 1);
  await L.vittoria(B, { xp, da, a: S.lvl });
  chiudi(B);
  if (!B.capo) G.save(true);
  B.vinta(true);
}

/* ---------- Telecamera ---------- */
export function camera(g, dt, c) {
  const B = g.B,
    W = g.world,
    v = B.vista,
    ar = vivi(B.ar).length ? vivi(B.ar) : B.ar,
    pc = { x: 0, z: 0 },
    nv = vivi(B.ne),
    alto = innerHeight > innerWidth,
    q = Math.tan((c.fov * Math.PI) / 360) * c.aspect,
    F = B.F,
    S = B.S,
    s = B.lato,
    casa = l => ({ x: l.reduce((t, e) => t + (e.casa || e.p).x, 0) / l.length, z: l.reduce((t, e) => t + (e.casa || e.p).z, 0) / l.length });
  Object.assign(pc, casa(B.ar));
  const fc = nv.length ? casa(nv) : { x: B.c.x + F.x * 4, z: B.c.z + F.z * 4 },
    grande = Math.max(0, ...nv.map(e => (e.D.m.h || 1) * (e.elite ? 1.35 : 1))),
    y0 = W.height(B.c.x, B.c.z),
    // in verticale i comandi coprono la meta' bassa dello schermo
    giu = alto ? 1.5 : 0;
  let P = V,
    T = V2;
  const metti = (px, py, pz, tx, ty, tz) => (P.set(px, py, pz), T.set(tx, ty, tz));
  const k = v.a?.st === 'die' && v.k !== 'azione' ? 'campo' : v.k;
  const giro = Math.sin(g.time * 0.23) * 0.7;
  if (k === 'eroe' || k === 'campo') {
    const larga = (B.ar.length - 1) * 0.95 + 0.7,
      D = Math.max(k === 'eroe' ? 4 : v.stretto ? 3.4 : 4.6, (larga / q) * (k === 'eroe' ? 0.7 : 0.95)) + Math.max(0, grande - 1.4) * 1.1,
      o = k === 'eroe' ? v.a.casa || v.a.p : pc,
      lx = s * (k === 'eroe' ? 1.5 : 2.1) + giro,
      u = k === 'eroe' ? 0.62 : 0.55;
    metti(o.x - F.x * D + S.x * lx, y0 + 2.1 + D * 0.17, o.z - F.z * D + S.z * lx, lerp(o.x, fc.x, u), y0 + 1.1 + Math.max(0, grande - 1.2) * 0.55 - giu, lerp(o.z, fc.z, u));
  } else if (k === 'azione') {
    const a = v.a.p,
      t = v.t.casa || v.t.p,
      mx = lerp(a.x, t.x, 0.62),
      mz = lerp(a.z, t.z, 0.62),
      g2 = Math.max(v.a.r, v.t.r),
      D = Math.max(4.4, (Math.hypot(a.x - t.x, a.z - t.z) * 0.42 + 1 + g2) / Math.max(q, 0.45)) + g2;
    metti(mx + S.x * s * D * 0.86 - F.x * D * 0.42, y0 + 1.7 + g2 * 0.6, mz + S.z * s * D * 0.86 - F.z * D * 0.42, mx, y0 + 1.05 + g2 * 0.4 - giu * 0.6, mz);
  } else if (k === 'posa') {
    const p = v.a.p,
      h = v.a.rig.o.h || 1;
    metti(p.x + F.x * 2.5 + S.x * s * 1.2, p.y + 1.45 * h, p.z + F.z * 2.5 + S.z * s * 1.2, p.x, p.y + 1.35 * h - giu * 0.25, p.z);
  } else if (k === 'capo') {
    const p = v.a.p,
      h = 1.7 * (v.a.D.m.h || 1);
    metti(p.x - F.x * (3 + h * 1.5 + v.a.r) + S.x * s * 2.4, p.y + h * 0.75 + 0.5, p.z - F.z * (3 + h * 1.5 + v.a.r) + S.z * s * 2.4, p.x, p.y + h * 0.72 - giu * 0.4, p.z);
  } else {
    // la squadra vista di fronte
    const D = Math.max(5.2, (((B.ar.length - 1) * 0.95 + 0.9) / q) * 1.05),
      a = k === 'vittoria' ? g.time * 0.22 : giro * 0.2;
    metti(pc.x + F.x * Math.cos(a) * D + S.x * Math.sin(a) * D, y0 + 1.9, pc.z + F.z * Math.cos(a) * D + S.z * Math.sin(a) * D, pc.x, y0 + 1.05 - giu * 0.6, pc.z);
  }
  // se c'e' un muro di mezzo ci si avvicina
  const dx = P.x - T.x,
    dy = P.y - T.y,
    dz = P.z - T.z;
  let f = 1;
  for (let i = 3; i <= 12; i++)
    if (W.camBlock(T.x + (dx * i) / 12, T.z + (dz * i) / 12, T.y + (dy * i) / 12 + 0.3)) {
      f = Math.max(0.35, (i - 1) / 12);
      break;
    }
  if (f < 1) P.set(T.x + dx * f, T.y + dy * f + (1 - f) * 1.6, T.z + dz * f);
  P.y = Math.max(P.y, W.height(P.x, P.z) + 0.45);
  if (B.taglio || !g.camT || !g.camP) {
    g.camP = P.clone();
    g.camT = T.clone();
    B.taglio = 0;
  } else {
    const z = 1 - Math.exp(-(k === 'azione' ? 6 : 3.4) * dt);
    g.camP.lerp(P, z);
    g.camT.lerp(T, z);
  }
  c.position.copy(g.camP);
  if (g.shake > 0.002) {
    g.shake *= Math.exp(-6 * dt);
    c.position.x += (Math.random() - 0.5) * g.shake;
    c.position.y += (Math.random() - 0.5) * g.shake;
  }
  c.lookAt(g.camT);
}

/* ---------- Consigli: li usa il pulsante Auto, e il giocatore automatico dei test ---------- */
export function consiglia(B, a) {
  const S = G.S,
    ar = vivi(B.ar),
    ne = vivi(B.ne),
    giu = B.ar.filter(e => e.st === 'die'),
    q = e => e.hp / e.max,
    basso = [...ar].sort((x, y) => q(x) - q(y))[0],
    media = B.ar.reduce((s, e) => s + (e.st === 'die' ? 0 : q(e)), 0) / B.ar.length,
    A = HEROES[a.h].ab.map((x, i) => ({ i, x, ...affronta(B, a, i) })).filter(o => o.rk && a.pm >= o.x[2]),
    primo = [...ne].sort((x, y) => x.hp - y.hp)[0],
    primoForte = B.boss || [...ne].sort((x, y) => y.hp - x.hp)[0],
    t = ne.find(e => e.boss) && ne.length === 1 ? ne[0] : ne.find(e => debole(e, HEROES[a.h].el) && e.hp < e.max * 0.9) || primo;
  if (giu.length && S.items.coda_fenice > 0) return { k: 'oggetto', o: 'coda_fenice', t: giu[0] };
  if (allo(a) && (B.boss || ne.length > 1 || media < 0.4)) return { k: 'modo' };
  if (a.modo) {
    const l = MODI[a.h].arti.map((x, i) => [x[0], i]).filter(([k]) => !nienteEstrema(a, k)),
      male = giu.length || media < 0.5,
      s = l.find(([k]) => (['ultima_speranza', 'mani', 'promessa'].includes(k) ? male && ar.length + giu.length > 1 : k === 'squarcia_mondi' ? primoForte.hp > primoForte.max * 0.3 : ['nove_vite', 'zona_rossa', 'motore_fuso'].includes(k) ? B.boss && q(a) < 0.35 : true));
    if (s) return { k: 'estrema', i: s[1], t: primoForte };
  }
  const cura = A.filter(o => o.R.cura);
  if (media < 0.62 && cura.some(o => o.R.b === 'amici')) return { k: 'arte', i: cura.find(o => o.R.b === 'amici').i };
  if (q(basso) < 0.42) {
    const c = cura.find(o => o.R.b === 'amico');
    if (c) return { k: 'arte', i: c.i, t: basso };
    if (S.pot > 0) return { k: 'oggetto', o: 'pozione', t: basso };
  }
  if (giu.length + (media < 0.35) > 1 && S.items.granpozione > 0) return { k: 'oggetto', o: 'granpozione' };
  if (ne.some(e => e.carica) && q(a) < 0.75) return { k: 'difesa' };
  // contro un capo, con la squadra in salute, vale la pena di perdere un turno
  if (B.boss && !a.modo && !a.conc && media > 0.7 && MODI[a.h].arti.some(([k]) => !a.usate[k]) && !B.ar.some(e => e.conc) && Math.random() < 0.4) return { k: 'concentra' };
  const c = comboDi(B, a).filter(([, no]) => !no).map(([c]) => c);
  const ca = c.find(c => c.id === 'compagni') || (S.lim < 100 || !B.ar.every(e => ['ste', 'riki', 'fabri', 'mirko'].includes(e.h)) ? c.find(c => !c.b.startsWith('am') || media < 0.55) : null);
  if (ca && (B.boss || ne.length > 1)) return { k: 'combo', c: ca, t };
  const danno = A.filter(o => o.R.m && !o.R.cura).map(o => [o, o.R.m * o.R.t.length * (o.R.b === 'tutti' ? ne.length : 1)]).sort((x, y) => y[1] - x[1]);
  if (danno.length && Math.random() < (B.boss ? 0.85 : 0.6)) return { k: 'arte', i: danno[0][0].i, t };
  return { k: 'attacco', t };
}
