// Dopo i titoli di coda: le Ore Avanzate. Tre crepe nei luoghi dei vecchi capi, una quarta quando le prime tre sono chiuse,
// e il Drago Antico, svegliato da tutto quel rumore. Poi le faccende di dopo il si' (poi: 1), altre tre crepe, e la Ambra Weapon (js/ambra.js).
// Ogni sfida si puo' ripetere: i capi crescono con la squadra.
import { THREE } from './core.js';
import { G } from './game.js';
import { D, UI } from './ui.js';
import { FOES, HEROES, genItem } from './data.js';
import { ULTIMO, grado } from './armi.js';
import { ORE, luogoOra, prossimaOra } from './trama.js';
import { libera } from './strega.js';
import { obiettivoAmbra, sveglia } from './ambra.js';
import * as snd from './audio.js';

const S = () => G.S,
  F = () => G.S.flags,
  FUORI = ['varese', 'vedano', 'castiglione', 'jerago', 'gallarate', 'samarate', 'sacromonte', 'daverio'];
// quanto stanno sopra la squadra, e sotto quale livello non scendono mai. Le armi finali in campo li rendono piu' duri
const livello = o => Math.max(9, S().lvl) + o.su + [S().who, ...S().team].filter(h => grado(S(), h) >= ULTIMO).length * 0.6;
// quante sono chiuse: le prime tre, oppure (poi) le tre faccende di dopo il si'
const chiuse = poi => Object.values(ORE).filter(o => o.capo && (poi ? o.poi : !o.vuole) && F()[o.flag]).length;
export const aperta = id => {
  const o = ORE[id];
  return !!(o && F().ore_via && (o.vuole || []).every(k => F()[k]));
};
// le crepe aperte in un paese
const crepeIn = zona => Object.keys(ORE).filter(k => ORE[k].capo && luogoOra(k) === zona && aperta(k));
// dove sta la crepa: nell'arena del paese, o dove dice la trama
const posto = o => o.posto || [...G.world.S.arena.slice(0, 2), G.world.S.gateA];

/* ---------- La crepa ---------- */
// un orologio spaccato in due, sospeso a un palmo da terra
const quadrante = c => k => {
  const n = '#1a1626';
  k.cyl(1.25, 1.25, 0.05, 0, 1.9, 0, { c: n, rx: 1.57, mid: 1, s: 36 });
  for (const [a, dx, dy] of [[0.25, 0.1, 0.1], [3.4, -0.1, -0.1]]) k.at(dx, 1.9 + dy, 0, 0, () => k.tor(1.3, 0.07, 0, 0, 0, { c, s: 40, arc: 2.75, e: 1.1 }), 0, a);
  for (let i = 0; i < 12; i++) k.at(0, 1.9, 0, 0, () => k.box(0.05, i % 3 ? 0.12 : 0.24, 0.1, 0, 1.02, 0, { c: '#fff4d8', e: 1.3 }), 0, (i * Math.PI) / 6);
  // la spaccatura
  let x = 0.62,
    y = 3.15;
  for (const [a, b] of [[0.2, 2.6], [0.42, 2.2], [-0.12, 1.75], [0.08, 1.35], [-0.5, 0.8]]) {
    k.at((x + a) / 2, (y + b) / 2, 0.03, 0, () => k.box(0.09, Math.hypot(a - x, b - y) + 0.05, 0.1, 0, 0, 0, { c: '#ffffff', e: 2.2, mid: 1 }), 0, Math.atan2(x - a, b - y));
    [x, y] = [a, b];
  }
};
const lancetta = (l, c) => k => k.box(0.07, l, 0.06, 0, l / 2, 0, { c, e: 1.4 });

export function crepa(ST, zona) {
  const K = crepeIn(zona);
  for (const k of K) apri(ST, k);
  return K.length > 0;
}
function apri(ST, id) {
  if (ORE[id].dorme) return collina(ST, id);
  const o = ORE[id],
    W = G.world,
    A = posto(o),
    a = A[2],
    m = W.obj(A[0], A[1], quadrante(o.c), a),
    pezzi = [m];
  // le lancette girano al contrario, ognuna per conto suo
  for (const [l, v] of [[0.62, -0.5], [0.95, -2.3]]) {
    const q = W.obj(A[0], A[1], lancetta(l, o.c), a, { y: 1.9 });
    q.rotation.order = 'YXZ';
    q.position.x += Math.sin(a) * 0.08;
    q.position.z += Math.cos(a) * 0.08;
    W.anims.push((dt, t) => (q.rotation.z = -t * v));
    pezzi.push(q);
  }
  const t = G.thing(null, A[0], A[1], {
    m, r: 4.2, glow: o.c, gs: 4, gy: 1.9,
    label: F()[o.flag] ? `Riaprite la crepa: ${o.n}` : 'Toccate la crepa',
    fn: () =>
      sfida(ST, id, `La crepa è chiusa, ma dall’altra parte qualcuno bussa ancora. ${o.n} vorrebbe la rivincita.`, ['Affrontiamolo.', 'Non adesso.'], () => {
        for (const q of pezzi) q.visible = false;
        G.unthing(t);
      }),
  });
}
async function sfida(ST, id, ancora, voci, via) {
  if (G.fight > 0) return UI.toast('Non mentre combattete');
  if (ST.occupato) return;
  let r = 1;
  await UI.talk(null, async d => {
    await d.say('', F()[ORE[id].flag] ? ancora : ORE[id].soglia);
    r = await d.ask(voci);
  });
  if (!r) return scontroOra(ST, id, via);
}
// il Drago Antico addormentato: sembra una collina, finche' non respira
const drago = (o, x, z, a, st) => G.npc(o.capo, x, z, a, FOES[o.capo].m, o.n, null, { libero: 1, fisso: 1, st });
function collina(ST, id) {
  const o = ORE[id],
    [x, z] = G.world.S.arena,
    a = G.world.S.gateA,
    e = drago(o, x - Math.sin(a) * 3, z - Math.cos(a) * 3, a, 'dorme'),
    c = { x: e.p.x, z: e.p.z, r: 2.6 };
  G.world.cols.push(c);
  const t = G.thing(null, x, z, {
    m: new THREE.Object3D(), r: 7, glow: o.c, gs: 0.1, gy: 2,
    label: F()[o.flag] ? 'Svegliate il Drago Antico' : 'Avvicinatevi alla collina',
    fn: () =>
      sfida(ST, id, 'Il Drago Antico dorme con gli occhi aperti. Tutti e due. L’alberello sale e scende piano.', [F()[o.flag] ? 'Svegliamolo.' : 'Bussiamo.', 'Piano, piano, andiamo via.'], () => {
        togli(e);
        c.off = 1;
        G.unthing(t);
      }),
  });
}
const togli = e => {
  G.drop(e);
  G.ents = G.ents.filter(q => q !== e);
};

async function scontroOra(ST, id, via) {
  const o = ORE[id],
    s = S(),
    f = F(),
    [x, z, a] = posto(o),
    ux = Math.sin(a),
    uz = Math.cos(a),
    prima = !f[o.flag],
    amici = ST.ordine(o.vuole ? s.party : [...new Set([s.who, ...s.team])]);
  ST.occupato = 1;
  try {
    G.mode = 'talk';
    G.peace = true;
    await UI.nero(1);
    for (const e of G.foes()) e.aggro = 0;
    via();
    const b = (ST.boss = G.foe(o.capo, x - ux * o.dr, z - uz * o.dr, { ry: a, lvl: livello(o) }));
    b.yaw = a;
    b.aggro = 0;
    s.check = { z: luogoOra(id), p: o.posto ? [x + ux * 11, z + uz * 11] : [G.gateV.x + ux * 7, G.gateV.z + uz * 7] };
    ST.raduna(x + ux * 3.5, z + uz * 3.5, a + Math.PI, amici);
    snd.music(o.vuole && !o.poi ? 'finale' : luogoOra(id));
    if (o.dorme) snd.sfx('ruggito');
    G.fuoco = b;
    if (!f['vista_' + o.flag]) {
      UI.apri();
      G.wide = { x, z, a: a + 0.55, r: 11, h: 3.6, y: 1.9 };
      await UI.nero(0);
      await ST.dì(o.prima);
      f['vista_' + o.flag] = 1;
      UI.endTalk();
      await UI.nero(1);
    }
    G.yaw = a;
    G.pitch = G.alza(G.set.dist);
    G.camSnap = 1;
    G.mode = 'play';
    await UI.nero(0);
    await ST.lotta(b);
    G.mode = 'talk';
    await UI.nero(1);
    ST.boss = o.dorme ? drago(o, x - ux * 5, z - uz * 5, a, 'idle') : null;
    ST.raduna(x + ux * 2, z + uz * 2, o.dorme ? a + Math.PI : a, amici);
    G.fuoco = ST.boss || { p: new THREE.Vector3(x, 0, z) };
    f[o.flag] = 1;
    UI.apri();
    G.wide = o.dorme ? { x, z, a: a + 0.55, r: 11, h: 3.6, y: 1.9 } : { x: x + ux * 2, z: z + uz * 2, a: a + 0.4, r: 7.5, h: 2.6, y: 1.3 };
    await UI.nero(0);
    if (prima) {
      await ST.dì(o.dopo);
      premia(ST, o);
      if (!o.vuole && chiuse() === 3) await ST.dì(ORE.sacromonte.annuncio);
      if (o.poi && chiuse(1) === 3) await ST.dì(ORE.annuncio);
    } else await D.say('', o.ancora);
  } finally {
    ST.occupato = 0;
    G.fuoco = G.wide = null;
    G.peace = false;
    UI.endTalk();
  }
  if (ST.boss) togli(ST.boss);
  ST.boss = null;
  G.spawnComps();
  G.camSnap = 1;
  G.mode = 'play';
  apri(ST, id);
  snd.music(luogoOra(id));
  G.save(true);
  if (!prima) return;
  const m = prossimaOra(F());
  if (o.poi) UI.banner(`${o.n}: sistemato`, chiuse(1) < 3 ? `Faccende sbrigate: ${chiuse(1)} su 3` : 'Qualcosa brilla sul Lago di Varese');
  else if (o.vuole) {
    if (o.dorme) UI.banner('Il Drago Antico dorme', 'Abbassate la voce, uscendo');
    else UI.banner('È martedì', 'Il calendario è di nuovo al completo');
    // il tempo di leggerlo e di chiudere i pannelli, e succede dell'altro
    const trema = () => {
      if (G.zoneId !== luogoOra(id) || !daRaccontare(id)) return;
      if (G.mode !== 'play' || UI.open || G.fight > 0 || ST.occupato) return G.later(1, trema);
      dopoTitoli(ST);
    };
    G.later(3.4, trema);
  }
  else if (m === 'sacromonte') UI.banner('La quarta crepa', 'Al Santuario del Sacro Monte');
  else UI.banner(`${o.n}: chiusa`, `Crepe chiuse: ${chiuse()} su 3`);
}
function premia(ST, o) {
  const l = S().lvl + 2;
  if (o.ricordo) ST.dai(o.ricordo);
  if (o.dorme) {
    G.gainItem({ id: 'manto', slot: 'armatura', rar: 3, lvl: l, name: 'Manto del Drago Antico', arm: Math.round((5 + l * 2.1) * 1.62), hp: 150, abil: 12, crit: 6, val: 1400 });
    return ST.dai('scaglia');
  }
  if (!o.vuole || o.poi) return G.gainItem(genItem(o.premio, l, 3, G.zoneId));
  G.gainItem({ id: 'sveglia', slot: 'amuleto', rar: 3, lvl: l, name: 'Sveglia del Lunedì', crit: 12, hp: 130, abil: 18, vig: 24, val: 990 });
  ST.dai('calendario');
}

/* ---------- La scena dopo i titoli ---------- */
// vale anche per chi aveva gia' finito: parte al primo paese in cui si entra
const scenaOra = () => (!F().ore_via ? 'scena' : F().lunedi_ok && !F().drago_via ? 'risveglio' : F().drago_antico_ok && !F().faccende_via ? 'faccende' : '');
export const daRaccontare = id => !!F().game_done && !!scenaOra() && !G.festa && FUORI.includes(id);
export async function dopoTitoli(ST) {
  if (ST.occupato) return;
  const P = G.P,
    quale = scenaOra(),
    a = P.yaw,
    s = S(),
    { x, z } = P.p;
  ST.occupato = 1;
  try {
    G.mode = 'talk';
    G.peace = true;
    await UI.nero(1);
    ST.raduna(x, z, a, ST.ordine([...new Set([s.who, 'ste', G.pro, 'sofy', ...s.team])].filter(h => s.party.includes(h) && HEROES[h])).slice(0, 5));
    UI.apri();
    G.wide = libera({ x: x + Math.sin(a) * 0.5, z: z + Math.cos(a) * 0.5, a: a + 0.4, r: 7.4, h: 2.6, y: 1.5 });
    G.camSnap = 1;
    snd.sfx(quale === 'risveglio' ? 'boom' : 'bell');
    if (quale === 'risveglio') G.shake = 0.8;
    await UI.nero(0);
    await ST.dì(ORE[quale]);
    F()[{ scena: 'ore_via', risveglio: 'drago_via', faccende: 'faccende_via' }[quale]] = 1;
  } finally {
    ST.occupato = 0;
    G.wide = null;
    G.peace = false;
    UI.endTalk();
  }
  G.spawnComps();
  G.camSnap = 1;
  G.mode = 'play';
  G.save(true);
  crepa(ST, G.zoneId);
  if (quale === 'scena') UI.banner('Le Ore Avanzate', 'Tre crepe da chiudere: Vedano, Gallarate e Jerago');
  else if (quale === 'faccende') UI.banner('Tre faccende', 'Il Conto e il Trasloco a Varese, il Bouquet a Daverio');
  else UI.banner('Il Drago Antico', 'Si è svegliato alla Collegiata di Castiglione Olona');
}

/* ---------- Obiettivo e diario ---------- */
export function obiettivoDopo(ST) {
  const m = prossimaOra(F()),
    id = G.zoneId;
  if (!m) return obiettivoAmbra(ST);
  // una crepa ancora da chiudere proprio qui viene prima di quella consigliata
  const qui = crepeIn(id).find(k => !F()[ORE[k].flag]);
  if (qui) return { t: ORE[qui].dorme ? 'Il Drago Antico' : ORE[qui].poi ? ORE[qui].n : ORE[qui].vuole ? 'La quarta crepa' : 'Una crepa nel tempo', d: ORE[qui].dorme ? 'Alla Collegiata c’è una collina nuova' : 'Toccatela quando siete pronti', p: posto(ORE[qui]), y: 5 };
  return { t: `Verso ${ST.luoghi[luogoOra(m)][2]}`, d: `${ORE[m].dorme ? 'Qualcuno si è svegliato' : ORE[m].poi ? `C’è una faccenda da sbrigare, ${ORE[m].dove}` : 'C’è una crepa da chiudere'}: aprite la mappa, o prendete la strada`, p: ST.carro, y: 4.6 };
}
export const diarioDopo = () =>
  F().ore_via
    ? `<h3>Le Ore Avanzate</h3>${Object.entries(ORE)
        .filter(([k, o]) => o.capo && (!o.vuole || aperta(k)))
        .map(([k, o]) => `<div class="it"><i style="background:${F()[o.flag] ? o.c : 'transparent'}"></i><div><b>${F()[o.flag] || F()['vista_' + o.flag] ? o.n : o.dorme ? 'Una collina che respira' : 'Una crepa'}</b><small>${F()[o.flag] ? (o.dorme ? 'Dorme di nuovo. Si può svegliare per la rivincita' : 'Chiusa. Si può riaprire per la rivincita') : `${G.STORY.luoghi[luogoOra(k)][2]}, ${o.dorme ? 'da affrontare' : 'da chiudere'}`}</small></div></div>`)
        .join('')}${sveglia(F()) ? `<div class="it"><i style="background:${F().ambra_ok ? '#ffa52e' : 'transparent'}"></i><div><b>Ambra Weapon</b><small>${F().ambra_ok ? 'Sconfitta. Dalla riva del lago si può tornare sull’ambra per la rivincita' : 'Aspetta nel Lago di Varese. Si parte dalla riva, vicino al traghettatore'}</small></div></div>` : ''}`
    : '';
