// La festa di nozze nel parco di Villa Morotti: si gira tra gli invitati, si salutano gli amici, si taglia la torta.
import { THREE, TAU } from './core.js';
import { G } from './game.js';
import { UI, D } from './ui.js';
import { HEROES } from './data.js';
import { LOOKS, FESTA, SPOSO, SPOSA } from './personaggi.js';
import { Kit } from './models.js';
import * as snd from './audio.js';

const X = -74,
  AMICI = { riki: 'Riki', fabri: 'Fabri', mirko: 'Mirk' },
  // chi si incontra in giro, e che cosa dice
  CHI = {
    piera: ['Piera', 9.3, -0.6, -1.9, [['Piera', 'Sei bellissimo. Anche i capelli. Quasi.'], ['Piera', 'E mangia, che avete combattuto a stomaco vuoto per un venerdì intero.']]],
    sergio: ['Sergio', 10.6, 0.1, -2, [['Sergio', 'Ho controllato il prato palmo a palmo. Tenuto come si deve. Si può ballare.'], ['Sergio', 'Bravo, Ste.']]],
    cinzia: ['Cinzia', 9.2, -6.4, -1.9, [['Cinzia', 'Guardala, la mia Sofia: ride da stamattina. A una mamma non serve altro.'], ['Cinzia', 'La scopa buona è nell’ingresso della villa. Stasera la guida qualcun altro.']]],
    mario: ['Mario', 10.5, -5.6, -2, [['Mario', 'Ho fatto il giro delle lanterne del parco: tutte accese, e stavolta solo per bellezza.'], ['Mario', 'La porta di casa la sapete. Per voi due è sempre aperta.']]],
    vero: ['Vero', 12.2, 22.4, -2, [['Vero', 'Il Bisonte è qui fuori coi nastri bianchi e il serbatoio pieno. Quando volete scappare, fischiate.'], ['Vero', 'Mirk ha misurato la pista tre volte. Se non balla almeno una canzone, lo sollevo con la gru.']]],
    giuseppe: ['Giuseppe', 14.4, 21, -1.7, [['Giuseppe', 'Esteban, Sofia, permettetemi un brindisi, a bassa voce: a voi due, e al tempo che da oggi riprende a camminare.'], ['Giuseppe', 'Vero ride da tutta la sera. Per un padre non c’è musica più bella. Vi ringrazio, Esteban.']]],
    elly: ['Elly', -13, 23.6, 2.1, [['Elly', 'Edo ha deciso che il draghetto è il quarto testimone. Non ho avuto il coraggio di dirgli di no.'], ['Elly', 'Siate felici, voi due. È una prescrizione della curatrice.']]],
    martina: ['Martina', 15.6, -7.4, -2.2, [['Martina', 'Sofia ha già ballato con tutti gli zii. La sposa è lei, ma la maratona è nostra.']]],
    alessia: ['Alessia', 14.2, -8.6, -1.9, [['Alessia', 'Il bouquet lo prendo io. Non è una speranza, è un piano: ho già studiato la traiettoria con Mirk.']]],
    pasq: ['Pasq', -18.6, -12.4, 0.75, [['Pasq', 'Risotto. Mescolato con la pala della fucina. Pulita. Quasi.'], ['Pasq', 'Le fedi tengono? Bene. Le ho battute per durare. E il portafedi tenetelo in casa: il noce vuole compagnia.']]],
    laura: ['Laura', -20.1, -11.6, 1.1, [['Laura', 'L’orecchio storto di Whiskey l’hanno fotografato tutti. Pasq è diventato rosso come la fucina.'], ['Laura', 'Io il portafedi l’avevo solo disegnato. Lui l’ha fatto respirare.']]],
    cid: ['Rettore Cid', -8.4, -1.6, 1.9, [['Rettore Cid', 'In tutta l’Accademia non c’è un solo libro che spieghi una festa così. Domani ne scrivo uno.'], ['Rettore Cid', 'Domani! Che parola meravigliosa.']]],
    simo: ['Simo', -19.9, 18.6, 2.2, [['Simo', 'Abbiamo dato l’esame e siamo venuti di corsa. Com’è andato? Oggi si parla della sposa.'], ['Simo', 'Il vostro computer è ancora acceso. Vi saluta.']], 'lab_invito'],
    sara: ['Sara', -18.6, 17.4, 1.1, [['Sara', 'Che bella coppia che siete! Simo si è commosso. Dice che è il polline.'], ['Sara', 'Ho visto Mirk misurare la pista. In laboratorio misurava la moka.']], 'lab_invito'],
  };

export const lookFesta = h => ({ ...(h === 'ste' ? SPOSO : h === 'sofy' ? SPOSA : FESTA[h]), calice: h === 'sofy' ? 0 : 1 });
const attore = (look, x, z, ry, o = {}) => {
  const e = G.actor({ npc: 1, team: 0, fisso: 1, r: 0.4, rig: G.build(look), x: X + x, z, ry, ...o });
  e.ry0 = ry;
  if (o.st) e.st0 = e.st = o.st;
  return e;
};

/* ---------- Chi c'è ---------- */
function invitati() {
  const parla = (e, f) => G.inter.push({ e, x: e.p.x, z: e.p.z, r: 2.5, label: 'Parla con ' + e.n, fn: () => UI.talk(e, f) });
  const T = {};
  const amico = (h, x, z, ry, L) => {
    const e = (T[h] = attore(lookFesta(h), x, z, ry, { n: AMICI[h], h, fisso: 0 }));
    G.world.prop(X + x, z, 0.5);
    parla(e, async d => {
      if (G.festa.visti[h]) return d.say(...L[L.length - 1]);
      for (const [w, t] of L) await d.say(w, t);
      G.festa.visti[h] = 1;
      snd.sfx('quest');
      const n = Object.keys(AMICI).filter(k => !G.festa.visti[k]).length;
      UI.toast(n ? `Amici da salutare: ${n}` : 'È l’ora della torta!', '#ffcf8a');
    });
  };
  amico('riki', -14.6, -8.2, 0.9, [
    ['Riki', 'Ho affettato il prosciutto con la katana. Trecento fette, tutte uguali. Pasq si è commosso.'],
    ['Ste', 'Grazie, Riki. Per oggi e per tutte le altre volte.'],
    ['Riki', 'Le altre volte sono la parte bella. Adesso mangia: hai la faccia di uno che ha salvato il mondo senza fare merenda.'],
  ]);
  amico('fabri', -11.4, 22.6, 2, [
    ['Fabri', 'Ho seguito tracce in tutta la provincia, e la più facile è stata quella del tonno. Portava a Whiskey.'],
    ['Ste', 'E Gin?'],
    ['Fabri', 'Gin faceva il palo. Senti, Ste: quando serve, fischia. Arrivo io, e arrivano anche loro. Se ne hanno voglia.'],
  ]);
  amico('mirko', 10.4, 22, -1.9, [
    ['Mirk', 'Duecento lampadine, un quadro solo, zero cali di tensione. E sotto la pista ho messo i giunti elastici.'],
    ['Ste', 'Mirk, è perfetto.'],
    ['Mirk', 'È collaudato. ...Va bene, è perfetto. Come la mappa: quando la strada non c’era, l’abbiamo disegnata.'],
  ]);
  for (const [k, [n, x, z, ry, L, se]] of Object.entries(CHI)) {
    // Simo e Sara vengono solo se li si è invitati
    if (se && !G.S.flags[se]) continue;
    const e = (T[k] = attore({ ...(FESTA[k] || LOOKS[k]), weapon: k === 'giuseppe' ? 'chiave' : 0, apron: 0, calice: ['elly', 'giuseppe'].includes(k) ? 0 : 1 }, x, z, ry, { n, h: HEROES[k] ? k : undefined, fisso: 0 }));
    G.world.prop(X + x, z, 0.5);
    parla(e, async d => {
      for (const [w, t] of L) await d.say(w, t);
    });
  }
  // chi balla sulla pista e chi siede ai tavoli
  const ballo = ['dama', 'anziano', 'bimba2', 'bambino', 'passante1', 'passante2'];
  T.pista = ballo.map((k, i) => {
    const a = (i * TAU) / ballo.length + 0.3;
    return attore({ ...LOOKS[k], weapon: 0, apron: 0 }, Math.sin(a) * 3.6, 25 + Math.cos(a) * 3.6, a + Math.PI, { st: i % 3 === 2 ? 'cheer' : 'dance' });
  });
  const seduti = ['zio', 'zia', 'castellano', 'nonna', 'sarto', 'commessa', 'garzone', 'meccanico', 'pittore', 'bibliotecaria', 'giardiniere', 'contadina'];
  G.world.sedie.slice(0, seduti.length).forEach(([x, z, ry], i) => {
    const e = attore({ ...LOOKS[seduti[i]], weapon: 0, apron: 0 }, x - X, z, ry, { st: 'sit' });
    e.dy = 0.06;
  });
  return T;
}

/* ---------- La lancetta che riparte ---------- */
function lancetta() {
  const k = new Kit(),
    q = G.world.orologioVilla;
  k.box(0.08, 0.82, 0.06, 0, 0, 0, { c: '#2a1c14' });
  const m = k.mesh(false);
  m.position.set(...q);
  G.world.g.add(m);
  return m;
}

// ogni inquadratura e' [da, sguardo, deriva]
const V = (a, b, c) => new THREE.Vector3(a, b, c);
function regia() {
  let Q = [V(0, 0, 0), V(0, 0, 0), V(0, 0, 0)],
    k = 0;
  const R = {
    y: G.world.height(X, 0),
    taglia(a, b, d = V(0, 0, -0.5)) {
      Q = [V(X + a[0], R.y + a[1], a[2]), V(X + b[0], R.y + b[1], b[2]), d];
      k = 0;
    },
    su(e, a = 0.5, r = 2.4) {
      const h = 1.6 * (e.rig.o.h || 1);
      Q = [V(e.p.x + Math.sin(e.yaw + a) * r, e.p.y + h + 0.1, e.p.z + Math.cos(e.yaw + a) * r), V(e.p.x, e.p.y + h - 0.12, e.p.z), V(0, 0, 0)];
      k = 0;
    },
    ogni: null,
  };
  G.regia = (dt, c) => {
    k = Math.min(1, k + dt / 7);
    c.position.copy(Q[0]).addScaledVector(Q[2], k);
    c.lookAt(Q[1]);
    R.ogni?.(dt);
  };
  return R;
}

/* ---------- La festa ---------- */
export async function festa() {
  const S = G.S;
  let T, sposa, L;
  G.festa = { S, s: { who: S.who, team: [...S.team] }, visti: {} };
  S.who = 'ste';
  S.team = [];
  await G.enter('daverio', {
    look: lookFesta('ste'),
    musica: 'festa',
    cielo: 'festa',
    at: [X - 0.7, -0.6, Math.PI],
    scena: () => {
      G.STORY.trig = [];
      G.STORY.st = {};
      G.peace = true;
      T = invitati();
      sposa = G.compagno('sofy', 0, 0, { x: X + 0.7, z: -0.6, ry: Math.PI, look: lookFesta('sofy') });
      L = lancetta();
      L.rotation.z = 0.1;
    },
  });
  const F = G.festa,
    fine = new Promise(r => (F.fine = r));
  // le sei in punto, e poi le sei e un minuto
  const R = regia();
  UI.apri();
  R.taglia([5, 3.4, 9], [0, 5, -20], V(-1.4, 0.3, -2));
  R.ogni = () => {};
  G.regia(0, G.cam);
  UI.banner('Villa Morotti', 'Sabato, le sei di sera. E stavolta le sei passano');
  await D.say('', 'Il parco di Villa Morotti, sabato sera. Si accendono le lucine tra i cedri, e tutti gli invitati guardano la stessa cosa: l’orologio della facciata.');
  R.su(T.mirko, 0.4);
  await D.say('Mirk', 'Cinque secondi alle sei. L’ultima volta che abbiamo visto le sei, ci siamo rimasti dentro.');
  R.su(T.riki, -0.4);
  await D.say('Riki', 'Se si ferma di nuovo, stavolta lo taglio.');
  R.su(T.fabri, 0.4);
  await D.say('Fabri', 'Gin ha le orecchie dritte, Whiskey fissa il buffet. Direi che siamo tranquilli.');
  R.taglia([1.6, 12.4, -15.4], [0, 13.2, -22.6], V(-0.5, 0.2, -1));
  let g = 0;
  R.ogni = dt => {
    g += dt;
    L.rotation.z = 0.1 - Math.min(1, g / 1.6) * 0.1;
  };
  await D.say('', 'Le sei. Nessuno respira.');
  snd.sfx('bell');
  L.rotation.z = 0;
  g = 0;
  R.ogni = dt => {
    g += dt;
    L.rotation.z = -Math.min(1, g / 0.5) * (TAU / 60);
  };
  await D.say('Sofia', 'Le sei e un minuto.');
  L.rotation.z = -TAU / 60;
  R.ogni = null;
  for (const h in AMICI) T[h].st0 = T[h].st = 'cheer';
  R.taglia([0.4, 1.9, -4.6], [0, 1.45, -0.6], V(0, 0, 0.3));
  await D.say('', 'L’applauso dura un minuto intero. Il più bello dell’anno, perché dopo ne arriva un altro.');
  await D.say('Sofia', 'Vieni, marito. Prima della torta salutiamo gli amici.');
  for (const h in AMICI) T[h].st0 = 0;
  for (const h in AMICI) T[h].st = 'idle';
  UI.endTalk();
  G.regia = null;
  G.camSnap = 1;
  G.mode = 'play';
  // da qui la lancetta gira davvero
  G.world.anims.push(dt => (L.rotation.z -= (dt * TAU) / 3600));
  posti(T, sposa, fine);
  await fine;
}

function posti(T, sposa) {
  const [tx, tz] = G.world.torta;
  G.thing(null, tx, tz + 1, {
    m: new THREE.Object3D(),
    r: 3,
    label: 'Tagliate la torta',
    glow: '#ffe0a0',
    gs: 1.2,
    gy: 2.6,
    fn: async () => {
      const n = Object.keys(AMICI).filter(h => !G.festa.visti[h]).map(h => AMICI[h]);
      if (n.length) return UI.talk(null, d => d.say('Sofia', `Prima gli amici. ${n.length > 1 ? 'Mancano' : 'Manca'} ancora ${n.join(' e ')}: senza di loro qui non ci sarebbe nemmeno una torta.`));
      await torta(T, sposa);
      G.festa.fine();
    },
  });
  const [gx, gz] = G.world.regali;
  G.thing(null, gx, gz, {
    m: new THREE.Object3D(),
    r: 2.6,
    label: 'Guardate i regali',
    glow: '#ffd86a',
    gs: 0.8,
    gy: 1.6,
    fn: () => UI.talk(null, async d => {
      await d.say('', 'Tra i pacchi c’è una clessidra senza biglietto di negozio. La sabbia scende piano, granello dopo granello.');
      await d.say('', '«Per gli sposi. Va girata, ogni tanto: è questo il bello. E.»');
      await d.say('Sofia', 'È passata di qui. ...E ci ha fatto un regalo che funziona.');
    }),
  });
  G.thing(null, X, 25, {
    m: new THREE.Object3D(),
    r: 2.6,
    label: 'Ballate',
    glow: '#ffc0d8',
    gs: 1,
    gy: 1.8,
    fn: async () => {
      const P = G.P;
      await UI.nero(1);
      P.p.set(X - 0.55, P.p.y, 25);
      sposa.p.set(X + 0.55, P.p.y, 25);
      P.yaw = Math.PI / 2;
      sposa.yaw = -Math.PI / 2;
      const Rg = regia();
      UI.apri();
      P.st0 = P.st = 'dance';
      sposa.st0 = sposa.st = 'dance';
      Rg.taglia([3.6, 2, 30.2], [0, 1.3, 25], V(-3.4, 0.2, 0));
      await UI.nero(0);
      await D.say('', 'Ste e Sofia girano piano sotto le lucine. Gin e Whiskey girano intorno a loro, ma per il tonno.');
      await D.say('Sofia', 'Non mi stai pestando i piedi.');
      await D.say('Ste', 'Sto fermando il tempo un attimo prima. Un istante per volta, nessuno se ne accorge.');
      P.st0 = 0;
      P.st = 'idle';
      sposa.st0 = 0;
      sposa.st = 'idle';
      G.regia = null;
      G.camSnap = 1;
      UI.endTalk();
      G.mode = 'play';
    },
  });
}

/* ---------- La torta e il brindisi ---------- */
async function torta(T, sposa) {
  const P = G.P,
    [tx, tz] = G.world.torta,
    metti = (e, x, z, ry, st = 0) => {
      e.p.set(tx + x, G.world.height(tx + x, tz + z), tz + z);
      e.yaw = e.ry0 = ry;
      e.fisso = 1;
      e.st0 = st;
      e.st = st || 'idle';
      e.sp = 0;
      e.v.set(0, 0, 0);
    };
  await UI.nero(1);
  // la sposa smette di seguire lo sposo e si mette in posa
  sposa.npc = 1;
  sposa.comp = 0;
  metti(P, 0.36, -1.5, -0.12);
  metti(sposa, -0.36, -1.5, 0.12, 'hold');
  P.st0 = 'hold';
  [['riki', 2.2, -1.5, -0.5], ['fabri', 3.2, -0.7, -0.8], ['mirko', 4, 0.4, -1.1], ['vero', -2.2, -1.5, 0.5], ['martina', -3.2, -0.7, 0.8], ['alessia', -4, 0.4, 1.1], ['piera', -2.4, -3, 0.3], ['sergio', -3.6, -2.6, 0.4], ['elly', 3.5, -2.5, -0.4], ['pasq', 2.4, -3, -0.3], ['laura', 1.3, -3.3, -0.15]].forEach(([h, x, z, a]) => metti(T[h], x, z, a));
  const R = regia();
  let scintille = 0;
  R.ogni = dt => {
    if (!scintille) return;
    for (const [x, z] of [[-1.75, -2.6], [1.75, -2.6], [-3, 1.3], [3, 1.3]])
      for (let i = 0; i < 3; i++)
        if (Math.random() < dt * 60) G.fx.emit(tx + x, R.y + 0.5, tz + z, ['#ffe9b0', '#ffd070', '#fff6e0'][(Math.random() * 3) | 0], { n: 2, sp: 1.1, up: 7.5, g: 9, life: 1.3, size: 0.09, spread: 0.06 });
  };
  UI.apri();
  R.taglia([0, 2.5, tz + 6.6], [0, 1.5, tz - 2], V(0, -0.2, -1.2));
  await UI.nero(0);
  await D.say('', 'Il tavolo tondo è pieno di fiori arancio, rossi e blu. Ste e Sofia prendono insieme il coltello.');
  R.su(T.mirko, 0.5);
  await D.say('Mirk', 'Fontane di scintille pronte. Distanza di sicurezza verificata. Tre, due, uno...');
  scintille = 1;
  snd.sfx('seal');
  R.taglia([-0.8, 2.25, tz + 2.9], [0, 1.25, tz - 1.2], V(0.8, 0, -0.3));
  for (const h of ['riki', 'fabri', 'mirko', 'vero', 'martina', 'alessia', 'piera', 'pasq', 'laura']) T[h].st0 = T[h].st = 'cheer';
  await D.say('', 'La lama affonda nella panna. Tutto intorno, l’oro sale più alto delle siepi, e nel prato nessuno guarda l’orologio.');
  await D.say('Sofia', 'Discorso!');
  for (const h of ['riki', 'fabri', 'mirko', 'vero', 'martina', 'alessia', 'piera', 'pasq', 'laura']) T[h].st0 = T[h].st = 'brinda';
  P.st0 = P.st = 'brinda';
  snd.sfx('applauso');
  R.su(P, 0.45, 2.2);
  await D.say('Ste', 'Volevo solo farvi una domanda. Ci abbiamo messo un venerdì lungo quanto un inverno, per trovarci tutti e quattro.');
  R.taglia([0.6, 1.7, tz + 2.6], [3.1, 1.35, tz - 0.6], V(-0.3, 0, 0.2));
  await D.say('Ste', 'Riki, Fabri, Mirk. Siete venuti tutti e tre, senza chiedere quanto fosse lunga la strada. Compagni di tante avventure.');
  R.su(P, 0.45, 2.2);
  await D.say('Ste', 'La storia era la mia e di Sofia. Ma questa avventura è vostra.');
  if (G.S.flags.arte_ok) {
    R.su(T.fabri, -0.5);
    await D.say('Fabri', 'Un momento. Questa è del primo anno a Castiglione, e l’avevo promessa a stasera.');
    snd.sfx('pick');
    await D.say('', 'Il tappo salta con un colpo secco. Gin e Whiskey spariscono sotto il tavolo, e Fabri versa per tutti.');
    await D.say('Fabri', 'Ci vediamo qui l’anno prossimo. Qui, là, dove volete. Ma ci vediamo.');
  }
  for (const [h, t] of [['riki', 'Agli sposi!'], ['fabri', 'Agli sposi! E a chi sotto il tavolo ha già finito il tonno.'], ['mirko', 'Agli sposi. Struttura solidissima.']]) {
    R.su(T[h], h === 'mirko' ? 0.5 : -0.5);
    await D.say(AMICI[h], t);
  }
  snd.sfx('bell');
  R.taglia([0, 3.1, tz + 8], [0, 2.6, tz - 4], V(0, 1.6, 2.2));
  await D.say('', 'I bicchieri si alzano tutti insieme. Sopra il parco l’orologio della villa segna le sette, poi le otto, e la musica ricomincia.');
  await UI.nero(1);
  UI.endTalk();
  G.regia = null;
}

// restituisce la squadra di prima: alla fine, o se si lascia la festa a metà
export function fineFesta() {
  const f = G.festa;
  G.festa = null;
  if (f && f.S === G.S) Object.assign(G.S, f.s);
}
export function obiettivoFesta() {
  const L = Object.keys(AMICI).filter(h => !G.festa.visti[h]);
  if (!L.length) return { t: 'La festa a Villa Morotti', d: 'Tagliate la torta con Sofia', p: G.world.torta && [G.world.torta[0], G.world.torta[1] + 1.9], y: 3.4 };
  const P = G.P.p,
    v = L.map(h => G.ents.find(e => e.h === h)).filter(Boolean).sort((a, b) => a.p.distanceTo(P) - b.p.distanceTo(P))[0];
  return { t: 'La festa a Villa Morotti', d: `Salutate gli amici: ${L.map(h => AMICI[h]).join(', ')}`, p: v && [v.p.x, v.p.z] };
}
