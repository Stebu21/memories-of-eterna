// La provincia a piedi: porte dei paesi, incontri, luoghi da scoprire, la corsa e le lettere.
import { THREE, TAU } from './core.js';
import { G } from './game.js';
import { GROUPS, genItem } from './data.js';
import { LOOKS } from './personaggi.js';
import { LUOGHI, MOLI, NOMI, PORTE, paeseVicino, percorso, portaVerso, portaVicina } from './provincia.js';
import { MEZZI, approdo, disponibili, imbarca, inVolo, manto, moloVicino, monta, scendi } from './cavalcature.js';
import { LAY } from './luoghi.js';
import { Kit, build } from './models.js';
import { obiettivoAmbra } from './ambra.js';
import * as snd from './audio.js';
import { UI } from './ui.js';

const S = () => G.S,
  F = () => G.S.flags,
  vuoto = () => new THREE.Object3D(),
  tocco = () => document.body.classList.contains('touch'),
  VELO = { vedano: '#ffb07a', castiglione: '#ffd84a', jerago: '#ff7a5a', gallarate: '#ffb04a', samarate: '#ffe07a', sacromonte: '#c08aff', daverio: '#ffd0a0', varese: '#ffc58a' };

// un avviso alla volta, senza riempire lo schermo
let detto = 0;
const avvisa = t => {
  if (G.time < detto && detto - G.time < 9) return;
  detto = G.time + 3;
  UI.toast(t);
};

/* ---------- Passaggi fra paesi e campagna ---------- */
export function uscita(id) {
  const u = LAY[id]?.S.uscita;
  if (!u) return;
  G.thing(null, u[0], u[1], {
    m: vuoto(), auto: 1, r: 2.4, glow: '#ffe0a0', gs: 0.8, gy: 2.6,
    fn: () => {
      if (G.fight > 0) return avvisa('Non mentre combattete');
      if (F().prologo && S().prol !== 2) return avvisa('Prima il vostro compito, poi la strada');
      G.inSella = G.P.cav?.k;
      const [a, x, z] = portaVerso(id, G.STORY.meta());
      G.enter('provincia', { at: [x + Math.sin(a) * 5, z + Math.cos(a) * 5, a] });
    },
  });
}
export const arrivo = id => {
  const u = LAY[id].S.uscita;
  return [u[0], u[1] - 6.5, Math.PI];
};

/* ---------- Chi si incontra ---------- */
const LETTERE = {
  agnese: ['Agnese', '«Arrivo venerdì alle sei e un quarto», scrive mia sorella. Allora faccio in tempo a spazzare l’aia. Tre volte.'],
  mugnaio: ['Mugnaio', 'La bolletta dell’acqua. Con un fiume fermo. Questa la incornicio.'],
  pilota: ['Pilota', '«Autorizzato al decollo, ore diciotto e uno.» È il minuto che aspetto da tre giorni.'],
  pittore: ['Pittore', 'La galleria vuole il quadro finito entro sabato. Il tramonto ce l’ho davanti: è il sabato che manca.'],
};
const consegnate = () => Object.keys(LETTERE).filter(k => F()['lett_' + k]).length;
async function lettera(d, k) {
  const f = F();
  if (!f.lettere || f['lett_' + k]) return false;
  f['lett_' + k] = 1;
  snd.sfx('quest');
  await d.say(...LETTERE[k]);
  UI.toast(`Lettere consegnate: ${consegnate()} su 4`, '#ffd24a');
  if (consegnate() === 4) UI.toast('Tornate dal postino, alla Grande Quercia', '#8aff9a');
  return true;
}
const V_ = () => (tocco() ? 'Toccate la sella per montare e smontare' : 'Tasto V per montare e smontare');
const GENTE = {
  async agnese(d) {
    const f = F(),
      n = 'Agnese';
    await lettera(d, 'agnese');
    if (!f.cav_cavallo) {
      await d.say(n, 'Da venerdì alle sei il fieno non finisce, l’acqua non cala e loro non hanno sonno. In compenso hanno una gran voglia di correre.');
      await d.say(n, 'Prendetene uno a testa. Non sceglieteli voi, che si offendono: fanno loro.');
      if (G.gatti?.length) await d.say(n, 'E i gatti? Sulla groppa. I miei ci dormono da sempre.');
      f.cav_cavallo = 1;
      S().cavU = 'cavallo';
      snd.sfx('nitrito');
      UI.dirty = 1;
      UI.banner('Avete i cavalli', V_());
      return;
    }
    if (f.v_cavallo && !f.agnese_sa) {
      f.agnese_sa = 1;
      await d.say(n, 'Ma quelli sono i miei! Li cerco dappertutto da venerdì.');
      await d.say(n, 'Al Lazzaretto, dite? Hanno più giudizio di me. Teneteli voi finché il tempo non riparte: con voi corrono, e a loro piace.');
    }
    await d.say(n, f.eterna_vinta ? 'È sabato, e il fieno è finito. Non sono mai stata così contenta di doverne comprare.' : 'Li trattate bene, si vede. Quello col muso lungo è lungo di natura.');
    const r = S().gara;
    if (!(await d.ask([r ? `Un’altra corsa. (Il vostro tempo: ${r.toFixed(1)} s)` : 'Si può correre, qui?', 'Solo un saluto.']))) {
      if (!r) await d.say(n, 'Nove cerchi: giù verso Varese, su per i prati, un giro largo e ritorno. Va bene tutto quello che ha zampe o due ruote. Il Bisonte no, che mi spiana i cerchi. E niente draghi.');
      if (!r) await d.say(n, `Sotto i ${ORI[0]} secondi c’è l’oro. Il tempo parte dal primo cerchio: per una volta, parte.`);
      st.via = 1;
    }
  },
  async postino(d) {
    const f = F(),
      n = 'Postino';
    if (f.posta_ok) return d.say(n, f.eterna_vinta ? 'Ieri ho consegnato la posta di oggi. Mi sembra giusto: ero in anticipo di tre giorni.' : 'Le biciclette vanno? In salita spingono indietro, ma quello è il loro mestiere.');
    if (!f.lettere) {
      await d.say(n, 'Quattro lettere: affrancate, timbrate e ferme da venerdì. Io pedalo, ma appena suonano le sei mi ritrovo qui sotto la quercia con la borsa piena.');
      await d.say(n, 'Agnese alla cascina, il mugnaio sull’Olona, il pilota al campo di volo e un pittore al belvedere, sopra il lago.');
      if (await d.ask(['Le consegniamo noi.', 'Adesso non possiamo.'])) return d.say(n, 'Vi aspetto. Tanto dove vado.');
      f.lettere = 1;
      snd.sfx('quest');
      await d.say(n, 'Grazie! Sono segnate sulla mappa tonda. ' + (f.cav_bici ? 'L’ufficio ha un premio chiuso in un cassetto: a giro finito è vostro.' : 'L’ufficio ha quattro biciclette ferme in rimessa: a giro finito sono vostre.'));
      UI.toast('Nuova missione: La posta di venerdì', '#ffd24a');
      return segnaLettere();
    }
    if (consegnate() < 4) return d.say(n, `Ne restano ${4 - consegnate()}. Senza fretta: le lettere d’amore reggono, le bollette pure.`);
    await d.say(n, 'Quattro su quattro! La prima posta consegnata da venerdì. Se lo sa la direzione, vi assume.');
    const gia = f.cav_bici;
    if (gia) await d.say(n, 'Le biciclette le avete già, e più belle delle nostre. Allora ecco il premio del cassetto: affrancato, timbrato e vostro.');
    else await d.say(n, 'Ecco le biciclette. Il cestino davanti è per i pacchi, ma vedo che avete già dei passeggeri.');
    f.posta_ok = f.cav_bici = 1;
    snd.sfx('seal');
    G.gainXp(60 + S().lvl * 20);
    G.gainMoney(gia ? 300 : 150);
    UI.dirty = 1;
    if (gia) return G.STORY.dai('elisir', 2);
    S().cavU = 'bici';
    UI.banner('Avete le biciclette', V_());
  },
  async mugnaio(d) {
    if (await lettera(d, 'mugnaio')) return;
    await d.say('Mugnaio', F().eterna_vinta ? 'Gira! Gira tutta! Ho macinato più oggi che nelle ultime tre giornate di venerdì messe insieme.' : 'La ruota va avanti mezzo giro e poi ci ripensa. Farina ne esce, ma è sempre la stessa.');
    if (!F().eterna_vinta) await d.say('Mugnaio', 'Dall’altra parte del ponticello, verso Castiglione, c’è un forziere che non reclama nessuno.');
  },
  async pilota(d) {
    if (await lettera(d, 'pilota')) return;
    await d.say('Pilota', F().eterna_vinta ? 'Sono decollato alle diciotto e uno, sono atterrato alle diciotto e nove. Otto minuti nuovi di zecca!' : 'L’elica gira, il motore canta, la manica a vento tira. È l’orologio di bordo che non dà il permesso.');
    if (!F().eterna_vinta) await d.say('Pilota', 'Dall’alto si vedeva tutto: il lago con la sua isoletta, l’Olona, e in mezzo ai castagni una bestia grossa come un trattore.');
  },
  async pittore(d) {
    if (await lettera(d, 'pittore')) return;
    await d.say('Pittore', F().eterna_vinta ? 'Finito! Certo, adesso è mezzogiorno e il quadro è un tramonto. Ma io c’ero.' : 'Tutti si lamentano del tempo fermo. Io è una vita che chiedo al tramonto di aspettare un attimo.');
  },
  async traghettatore(d) {
    await d.say('Traghettatore', F().eterna_vinta ? 'L’acqua ha ripreso a fare le onde per conto suo. Remate comunque voi.' : 'Le barche sono di tutti, una per molo. Il lago è fermo, quindi remate voi.');
    await d.say('Traghettatore', 'In mezzo c’è l’Isolino. Ci vivevano sulle palafitte migliaia di anni fa: niente orologi, e arrivavano puntuali lo stesso.');
  },
};
const VOCI_STRADA = [
  ['Viandante', ['Si va a piedi, come una volta. Cioè come venerdì.', 'Agnese, alla cascina fra Varese e Vedano, presta i cavalli a chi sa dire grazie.'], ['Sono arrivato! Tre giorni che camminavo verso Vedano e oggi Vedano è venuta avanti.', 'Buona strada. Finalmente ha un fondo.']],
  ['Viandante', ['Nei castagni c’è un cinghiale che si è incoronato da solo. La corona è d’ottone, le zanne no.', 'Le edicole lungo la strada fanno riposare. Provate: funziona anche col tempo fermo.'], ['Adesso i castagni fanno ombra a orari diversi. Una rivoluzione.', 'Salutatemi gli sposi!']],
  ['Viandante', ['Sul lago ci sono le barche, in brughiera i forzieri. Io ho solo le scarpe.', 'Le porte dei paesi col velo si aprono quando è ora. Che di questi tempi è un modo di dire.'], ['Il velo dalle porte è sparito. Si entra e si esce, come nei paesi veri.', 'Che bel sabato, eh?']],
];

/* ---------- La corsa di Agnese ---------- */
const ORI = [32, 42, 60],
  GIRO = [[8, -147], [-28, -126], [-29, -96], [-24, -58], [10, -36], [42, -62], [58, -96], [42, -124], [14, -152]];
function anello(x, z, i) {
  const k = new Kit(),
    n = GIRO[(i + 1) % GIRO.length],
    p = GIRO[Math.max(0, i - 1)],
    q = i ? p : [30, -166];
  k.tor(2.7, 0.16, 0, 0, 0, { c: '#ffd76a', e: 1.5, s: 30 });
  for (let j = 0; j < 12; j++) k.at(0, 0, 0, 0, () => k.box(0.12, 0.42, 0.24, 0, 2.2, 0, { c: j % 3 ? '#fff0c0' : '#ff8a4a', e: 1.4 }), 0, (j * TAU) / 12);
  const m = k.mesh(false);
  m.position.copy(G.world.p(x, z, 2.2));
  m.rotation.y = Math.atan2(n[0] - q[0], n[1] - q[1]);
  G.world.g.add(m);
  return m;
}
let st = {};
function corsaVia() {
  if (!G.P.cav) monta(G);
  st.gara = { i: 0, t: 0, m: GIRO.map((p, i) => anello(...p, i)) };
  snd.sfx('quest');
  UI.banner('La corsa delle ore', 'Il tempo parte dal primo cerchio');
}
function corsaFine(ok) {
  const g = st.gara,
    s = S();
  st.gara = null;
  g.m.forEach(m => (G.world.g.remove(m), m.geometry.dispose()));
  if (!ok) return UI.banner('Corsa finita', ok === false ? 'Fuori tempo. Agnese dice che i cavalli si sono divertiti lo stesso' : 'Con quel mezzo i cerchi si offendono');
  const t = Math.round(g.t * 10) / 10,
    p = ORI.findIndex(o => t <= o),
    nuovo = !s.gara || t < s.gara;
  if (nuovo) s.gara = t;
  snd.sfx('seal');
  UI.banner(`${t.toFixed(1)} secondi`, ['Oro! La vigilia non è mai corsa così', 'Argento. Agnese batte le mani', 'Bronzo. I cavalli ci credono ancora'][p] || 'In fondo ci siete arrivati, ed è già molto');
  // ogni medaglia si vince una volta sola; l'oro porta con sé anche le altre
  if (p >= 0)
    for (let i = 2; i >= p; i--) {
      if (F()['gara_' + i]) continue;
      F()['gara_' + i] = 1;
      if (i) G.gainMoney(i === 1 ? 160 : 80);
      else {
        G.gainItem(genItem('amuleto', s.lvl + 1, 3, 'provincia'));
        G.gainXp(80 + s.lvl * 20);
      }
    }
  G.save(true);
}
function corsaTick(dt) {
  const g = st.gara,
    P = G.P;
  if (g.i) g.t += dt;
  if (['bisonte', 'barca', 'drago'].includes(P.cav?.k)) return corsaFine(null);
  if (g.t > 100) return corsaFine(false);
  g.m.forEach((m, i) => {
    m.visible = i >= g.i && i < g.i + 3;
    m.scale.setScalar(i === g.i ? 1 + Math.sin(G.time * 5) * 0.04 : 0.8);
  });
  const p = GIRO[g.i];
  if (Math.hypot(P.p.x - p[0], P.p.z - p[1]) > 3.3) return;
  G.fx.emit(p[0], P.p.y + 2, p[1], '#ffd76a', { n: 46, sp: 5, up: 2, life: 0.8, g: 1 });
  snd.sfx('pick');
  if (++g.i === GIRO.length) corsaFine(true);
}

/* ---------- Branchi: compaiono quando ci si avvicina ---------- */
const LIV = { varese: 0, vedano: 0, castiglione: 1, jerago: 2, gallarate: 2.5, samarate: 3, sacromonte: 4, daverio: 1 };
export function livello(x, z) {
  if (F().prologo) return 1;
  const k = paeseVicino(x, z);
  return 1 + Math.max(LIV[k], ['varese', 'vedano', 'daverio'].includes(k) ? G.sigilli() * 0.6 : 0) * 1.6;
}
const BRANCHI = [
  [-92, -158, 'varese', 'r'], [4, -76, 'varese', 'A'], [-108, -34, 'varese', 'A'], [62, -178, 'vedano', 'r'], [132, -156, 'vedano', 'A'], [134, -58, 'vedano', 'r'], [214, -64, 'vedano', 'A'],
  [222, -6, 'castiglione', 'r'], [144, 26, 'castiglione', 'A'], [172, 96, 'castiglione', 'r'], [208, 160, 'castiglione', 'A'], [62, 20, 'vedano', 'r'], [-104, 14, 'vedano', 'A'], [-140, 76, 'jerago', 'r'],
  [96, 136, 'jerago', 'A'], [-14, 142, 'jerago', 'r'], [106, 222, 'gallarate', 'A'], [6, 212, 'gallarate', 'r'], [-92, 196, 'samarate', 'r'], [-214, 218, 'samarate', 'A'], [-230, 124, 'castiglione', 'r'],
  [-300, 96, 'castiglione', 'A'], [-352, 20, 'jerago', 'r'], [-330, -150, 'castiglione', 'A'], [-250, -262, 'sacromonte', 'r'], [-108, -252, 'castiglione', 'r'], [200, 236, 'gallarate', 'r'],
];
function branchiTick(dt) {
  const P = G.P.p;
  if ((st.coda ||= []).length && (st.cd = (st.cd || 0) - dt) < 0) {
    st.cd = 0.22;
    const [b, id, x, z, o] = st.coda.shift();
    b.e.push(G.foe(id, x, z, o));
  }
  if ((st.tb = (st.tb || 0) - dt) > 0) return;
  st.tb = 0.5;
  for (const b of st.branchi) {
    const d = Math.hypot(b.x - P.x, b.z - P.z);
    if (b.su) {
      if (b.attesi === b.e.length && b.e.every(e => e.gone || e.st === 'die')) {
        // sconfitti: il posto resta tranquillo per un po'
        b.su = 0;
        b.dopo = G.time + (b.re ? 1e9 : 260);
      } else if (d > 138 && b.attesi === b.e.length && !b.e.some(e => e.aggro && e.st !== 'die')) {
        for (const e of b.e) if (!e.gone) e.gone = 1;
        b.su = 0;
      }
    } else if (d < 92 && d > (G.time < (b.dopo || 0) + 1 ? 60 : 18) && G.time > (b.dopo || 0) && !b.re?.no()) {
      b.su = 1;
      b.e = [];
      const L = b.re ? b.re.con : GROUPS[b.k][b.t];
      b.attesi = L.length + (b.re ? 1 : 0);
      const l = livello(b.x, b.z);
      L.forEach((id, i) => {
        const a = (i * TAU) / L.length + 1,
          R = b.t === 'A' ? 5 : 2.4,
          p = G.world.solve(new THREE.Vector3(b.x + Math.sin(a) * R, 0, b.z + Math.cos(a) * R), 1);
        st.coda.push([b, id, p.x, p.z, { lvl: l }]);
      });
      if (b.re) st.coda.push([b, b.re.id, b.x, b.z, { lvl: Math.max(l, S().lvl), elite: 1, n: b.re.n, tag: b.re.tag }]);
    }
  }
}
// quelle che il Rettore ha visto passare: la missione conta solo le tre piu' grosse
const BESTIE = [['amb_lupo', 196, -110, 'La Lupa d’Ambra'], ['amb_serpe', 48, 176, 'La Serpe d’Ambra'], ['amb_viverna', -286, 132, 'La Viverna d’Ambra']];
const cerca = () => {
  const q = S().quests?.nozze_bestie;
  return !!q && !q.done;
};
// il Re dei Castagni lascia la corona
export function abbattuto(e) {
  if (e.tag === 'ambra') {
    F()['presa_' + e.id] = 1;
    UI.banner(e.n, 'Si scioglie in luce, senza far rumore');
    return G.gainItem(genItem(['arma', 'armatura', 'amuleto'][(Math.random() * 3) | 0], S().lvl + 1, 2, 'provincia'));
  }
  if (e.tag !== 'castagni') return;
  F().re_castagni = 1;
  UI.banner('Il Re dei Castagni', 'La corona era d’ottone, il bottino no');
  G.gainItem(genItem('arma', S().lvl + 1, 3, 'provincia'));
  G.gainMoney(120 + S().lvl * 30);
  G.stop = 0.15;
}

/* ---------- Allestimento ---------- */
function segnaLettere() {
  for (const e of G.ents) if (LETTERE[e.id] && e.npc && !e.busta && F().lettere && !F()['lett_' + e.id]) e.busta = 1;
}
export function campagna(ST) {
  const W = G.world,
    f = F();
  st = { branchi: BRANCHI.map(([x, z, k, t]) => ({ x, z, k, t })), visti: 0 };
  st.branchi.push({ x: -90, z: 92, re: { id: 'cinghiale', n: 'Il Re dei Castagni', tag: 'castagni', con: ['cinghiale', 'cinghiale'], no: () => f.re_castagni }, t: 'A' });
  // le bestie d'ambra compaiono a chi ha dato retta al Rettore
  for (const [id, x, z, n] of BESTIE) st.branchi.push({ x, z, t: 'A', re: { id, n, tag: 'ambra', con: [id], no: () => !cerca() || f['presa_' + id] } });
  // porte dei paesi: aperte o ancora velate, secondo la storia
  for (const id in PORTE)
    for (const [a, x, z] of PORTE[id]) {
      const no = ST.puoi(id);
      if (no) {
        W.veil(x, z, a, 6, VELO[id]);
        W.prop(x - Math.sin(a) * 1.2, z - Math.cos(a) * 1.2, 1.9);
        G.thing(null, x + Math.sin(a) * 1.5, z + Math.cos(a) * 1.5, { m: vuoto(), r: 3.2, inSella: 1, label: `${NOMI[id]}: porta chiusa`, fn: () => UI.toast(no) });
      } else
        G.thing(null, x - Math.sin(a) * 0.6, z - Math.cos(a) * 0.6, {
          m: vuoto(), auto: 1, r: 2.3, glow: '#ffe0a0', gs: 0.9, gy: 2.4,
          fn: () => {
            if (G.fight > 0) return avvisa('Non mentre combattete');
            G.inSella = G.P.cav?.k;
            G.enter(id, { at: arrivo(id) });
          },
        });
    }
  // chi vive qui
  const chi = (id, l, n, x, z, ry) => G.npc(id, x, z, ry, LOOKS[l], n, e => UI.talk(G.ents.find(q => q.id === id), GENTE[id]).then(dopo), {});
  chi('agnese', 'contadina', 'Agnese', 25, -168, 0.5);
  chi('postino', 'custode', 'Postino', -42.5, -33.5, 1.1);
  chi('mugnaio', 'bottegaio', 'Mugnaio', 86, 6.5, 0.4);
  chi('pilota', 'pilota', 'Pilota', -54, 188, 0.3);
  chi('pittore', 'pittore', 'Pittore', -238, -194, -0.6);
  chi('traghettatore', 'anziano', 'Traghettatore', -200, -55, 1.2);
  segnaLettere();
  for (const [h, x, z, a] of [['fabri', 11, -174, 0.6], ['mirko', 15, -183, 2.4], ['elly', 9.5, -181, -0.9]]) G.npc('cavallo_' + h, x, z, a, manto(h), 'Cavallo', null, { fisso: 1, st: 'bruca' });
  // viandanti lungo le strade
  st.via = 0;
  st.vie = [[0, 'passante1'], [5, 'passante2'], [3, 'passante3']].map(([v, l], i) => {
    const p = percorso(v),
      e = G.npc('viandante' + i, p[1][0], p[1][1], 0, LOOKS[l], VOCI_STRADA[i][0], () => UI.talk(e, async d => {
        for (const t of VOCI_STRADA[i][F().eterna_vinta ? 2 : 1]) await d.say(VOCI_STRADA[i][0], t);
      }), { libero: 1 });
    return { e, p, i: 1, v: 1 };
  });
  // barche ai moli
  for (const m of MOLI) {
    const r = ormeggio(m);
    G.thing(null, m.capo[0], m.capo[1], { m: r, r: 2.6, label: 'Salite in barca', glow: '#a8dcff', gs: 0.9, gy: 1.6, show: () => !G.P.cav, fn: () => imbarca(G, m) });
  }
  G.thing(null, 0, 0, { m: vuoto(), r: 9, inSella: 1, segue: 1, label: 'Scendete al molo', show: () => G.P.cav?.k === 'barca' && !!moloVicino(G.P.p.x, G.P.p.z, 6.5), fn: () => scendi(G) });
  // edicole e forzieri
  for (const [x, z] of [[-20, -46], [140, 78], [-196, 60], [-114, -196], [30, 250]]) ST.edicola(x, z);
  [
    [-287, -73, 2, 'elisir'], [-240, 34, 1, 'etere'], [-98, 98, 2, 'granpozione'], [134, -8, 1, 'etere'], [212, -128, 1, 'granpozione'], [-16, 178, 1, 'granpozione'],
    [-262, 236, 2, 'etere'], [-352, -74, 2, 'elisir'], [-26, -256, 1, 'etere'], [222, 212, 2, 'coda_fenice'], [-300, 170, 1, 'granpozione'], [-244, -206, 1, 'granpozione'],
  ].forEach(([x, z, r, it], i) => ST.forziere('prov' + i, x, z, r, it));
  G.thing('board', -36, -52, { ry: 0.6, cr: 1.2, label: 'Leggete il cartello', fn: () => UI.talk(null, async d => {
    await d.say('', 'PROVINCIA DI VARESE. A piedi: con calma. A cavallo: da Agnese, alla cascina fra Varese e Vedano. In barca: ai moli del lago.');
    await d.say('', 'Luoghi da vedere: ' + Object.values(LUOGHI).map(l => l.n).join(', ') + '.');
  }) });
}
function ormeggio(m) {
  const e = G.actor({ team: 0, npc: 1, id: 'barca', n: 'Barca', rig: buildBarca(), x: m.barca[0], z: m.barca[1], ry: m.barca[2], r: 0.1, fisso: 1, galleggia: 1 });
  e.ry0 = e.yaw;
  e.molo = m;
  return e.rig.group;
}
const buildBarca = () => build({ kind: 'barca', coat: '#3a6a8a', trim: '#e8dcc0' });
const dopo = () => {
  if (st.via === 1) {
    st.via = 0;
    if (!st.gara) corsaVia();
  }
};
// appena arrivati: di nuovo in sella, e le novità dell'officina
export function arrivati() {
  const f = F(),
    s = S();
  if (G.inSella && MEZZI[G.inSella]?.si(f) && !G.P.cav) monta(G, G.inSella, { zitto: 1 });
  G.inSella = null;
  if (G.zoneId !== 'provincia') return;
  if (!f.v_provincia) {
    f.v_provincia = 1;
    setTimeout(() => UI.toast('Ogni strada porta a un paese: seguite la freccia o andate dove vi pare'), G.fast ? 1 : 4600);
  }
  for (const [k, t, u] of [['moto', 'I motorini di Vero', 'Quattro, col pieno'], ['bisonte', 'Le chiavi del Bisonte', 'Vero dice: riportatelo intero']])
    if (MEZZI[k].si(f) && !f['v_' + k]) {
      f['v_' + k] = 1;
      s.cavU = k;
      G.later(G.fast ? 0.1 : 4.8, () => UI.banner(t, `${u}. ${V_()}`));
      UI.dirty = 1;
      break;
    }
}

/* ---------- Ogni istante ---------- */
export function campagnaTick(ST, dt) {
  const P = G.P,
    s = S(),
    f = F();
  for (const e of G.ents) if (e.galleggia) {
    // la barca che si sta usando non è più al molo
    e.dy = Math.sin(G.time * 1.2 + e.p.x) * 0.04;
    e.nascosto = P.cav?.k === 'barca' && st.presa === e.molo ? 1 : 0;
  }
  if (P.cav?.k === 'barca') st.presa ||= moloVicino(P.p.x, P.p.z, 5);
  else st.presa = null;
  const q = G.inter.find(i => i.segue);
  if (q) [q.x, q.z] = [P.p.x, P.p.z];
  if (st.gara) corsaTick(dt);
  else branchiTick(dt);
  // luoghi scoperti
  for (const k in LUOGHI) {
    const l = LUOGHI[k];
    if (f['luogo_' + k] || Math.hypot(P.p.x - l.p[0], P.p.z - l.p[1]) > 17) continue;
    f['luogo_' + k] = 1;
    const n = scoperti();
    snd.sfx('quest');
    UI.banner(l.n, l.d);
    G.gainXp(24 + s.lvl * 10);
    UI.toast(`Luoghi scoperti: ${n} su ${Object.keys(LUOGHI).length}`, '#ffd24a');
    if (n === Object.keys(LUOGHI).length) {
      G.gainItem(genItem('armatura', s.lvl + 1, 3, 'provincia'));
      ST.dai('elisir', 2);
      UI.toast('La provincia non ha più segreti', '#8aff9a');
    }
    G.save(true);
  }
  // viandanti
  for (const v of st.vie || []) {
    const e = v.e,
      d = Math.hypot(e.p.x - P.p.x, e.p.z - P.p.z);
    if (d < 4.5 || G.mode !== 'play') {
      e.goal = null;
      e.sp = 0;
      e.ry0 = e.yaw;
      continue;
    }
    const t = v.p[v.i];
    if (Math.hypot(t[0] - e.p.x, t[1] - e.p.z) < 1.2) {
      v.i += v.v;
      if (v.i < 1 || v.i > v.p.length - 2) {
        v.v *= -1;
        v.i += v.v * 2;
      }
      e.goal = null;
    }
    e.goal ||= { x: v.p[v.i][0], z: v.p[v.i][1], v: 1.5 };
  }
  // confine
  if (LAY.provincia.campo.bordo(P.p.x, P.p.z) > -1.2) avvisa(P.p.x < -360 ? 'Di là c’è il Lago Maggiore: oggi si resta di qua' : 'La provincia finisce qui. Per oggi');
  // la strada fatta non si perde
  if ((st.sa = (st.sa ?? 25) - dt) < 0 && G.fight <= 0 && !st.gara) {
    st.sa = 25;
    G.save(true);
  }
}
export const scoperti = () => Object.keys(LUOGHI).filter(k => F()['luogo_' + k]).length;
export const posizione = () => {
  const P = G.P,
    m = P?.cav?.k === 'barca' && [...MOLI].sort((a, b) => Math.hypot(a.capo[0] - P.p.x, a.capo[1] - P.p.z) - Math.hypot(b.capo[0] - P.p.x, b.capo[1] - P.p.z))[0];
  // dal drago in volo si riprende da terra
  const q = inVolo(P) && approdo(G, 130);
  if (q) return [...q.map(v => Math.round(v * 10) / 10), Math.round(P.yaw * 100) / 100];
  return m ? [...m.a, 0] : [Math.round(P.p.x * 10) / 10, Math.round(P.p.z * 10) / 10, Math.round(P.yaw * 100) / 100];
};
export function obiettivoCampagna(ST) {
  const f = F(),
    P = G.P.p,
    g = st.gara;
  if (g) return { t: 'La corsa delle ore', d: `Cerchio ${g.i + 1} di ${GIRO.length}, ${g.t.toFixed(0)} s`, p: GIRO[g.i], y: 5.4 };
  if (cerca() && !ST.meta()) {
    const b = BESTIE.filter(([id]) => !f['presa_' + id]).sort((a, c) => Math.hypot(a[1] - P.x, a[2] - P.z) - Math.hypot(c[1] - P.x, c[2] - P.z))[0];
    if (b) return { t: b[3], d: 'Seguite la luce dorata', p: [b[1], b[2]], y: 5 };
  }
  if (f.game_done && !ST.meta()) return obiettivoAmbra(ST) || { t: 'La provincia', d: `Luoghi scoperti: ${scoperti()} su ${Object.keys(LUOGHI).length}` };
  const m = f.prologo ? 'varese' : ST.meta(),
    [, x, z] = portaVicina(m, P.x, P.z);
  return { t: `Verso ${NOMI[m]}`, d: disponibili(G).length || f.prologo ? 'Seguite la strada fino alla porta' : 'Seguite la strada, o chiedete un cavallo ad Agnese', p: [x, z], y: 7 };
}
export function diarioCampagna() {
  const f = F();
  if (!f.v_provincia) return '';
  const mezzi = disponibili(G).map(k => MEZZI[k].n.toLowerCase().replace('il bisonte', 'il Bisonte').replace('il drago d’acciaio', 'il Drago d’Acciaio'));
  return `<h3>Per le strade della provincia</h3><p>${mezzi.length ? `Avete ${mezzi.join(', ')}. ` : ''}${S().gara ? `Corsa delle ore: ${S().gara.toFixed(1)} secondi. ` : ''}${f.lettere && !f.posta_ok ? `La posta di venerdì: ${consegnate()} lettere su 4. ` : ''}Luoghi scoperti: ${scoperti()} su ${Object.keys(LUOGHI).length}.</p>${Object.entries(LUOGHI)
    .map(([k, l]) => `<div class="it"><i style="background:${f['luogo_' + k] ? '#7fc27a' : 'transparent'}"></i><div><b>${f['luogo_' + k] ? l.n : 'Da scoprire'}</b>${f['luogo_' + k] ? `<small>${l.d}</small>` : ''}</div></div>`)
    .join('')}`;
}
// punti da segnare sulla mappa tonda e su quella grande
export const segni = () =>
  Object.entries({ agnese: 'cascina', mugnaio: 'mulino', pilota: 'volo', pittore: 'belvedere' })
    .filter(([k]) => F().lettere && !F()['lett_' + k])
    .map(([, l]) => LUOGHI[l].p)
    .concat(cerca() ? BESTIE.filter(([id]) => !F()['presa_' + id]).map(([, x, z]) => [x, z]) : []);
