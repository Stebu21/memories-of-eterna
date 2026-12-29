// Antonello: seduto fuori dal Caffè Lucioni, al tavolino dall'altra parte del varco rispetto a Hey Mama.
// Dice "Coca-Cola" e sa a memoria i compleanni di tutti. La Coca-Cola, da Gianna, è finita: resta la Pepsi. Portargliela è un errore.
import { G } from './game.js';
import { D, UI } from './ui.js';
import { CAPPELLINO, MARSUPIO, rifatto } from './data.js';
import { LOOKS } from './personaggi.js';
import { POSTO_ANTONELLO } from './ritrovi.js';
import { duello } from './heymama.js';
import * as snd from './audio.js';

const S = () => G.S,
  F = () => G.S.flags,
  AN = 'Antonello',
  COMPLEANNI = { riki: '7 gennaio', mirko: '3 febbraio', sofy: '9 agosto', vero: '12 agosto', fabri: '20 settembre', pasq: '21 settembre', elly: '15 ottobre', ste: '20 novembre' },
  data = h => (/^8|^11 /.test(COMPLEANNI[h]) ? 'l’' : 'il ') + COMPLEANNI[h];

const PRIMA = [['', 'Un signore sulla sessantina, piccolo, magro, un po’ curvo. Cappellino rosso, giacca a vento, marsupio. Sulla maglietta c’è un mostriciattolo verde. Nel posacenere non c’è più posto.']],
  RABBIA = [
    ['', 'Antonello prende la lattina. La gira. È blu.'],
    [AN, 'Coca-Cola?'],
    ['', 'La gira ancora. È blu anche dall’altra parte.'],
    [AN, 'Coca. Cola.'],
    ['', 'Gli trema la visiera. Si alza, e la sedia finisce a terra.'],
    [AN, 'COCA-COLAAA!'],
  ],
  DOPO = [
    [AN, 'Coca… Cola.'],
    ['', 'Antonello riprende fiato, tossisce, si accende un’altra sigaretta. Poi si toglie il cappellino, si slaccia il marsupio e ve li mette in mano.'],
    ['', 'Dalla tasca della giacca tira fuori un cappellino rosso e un marsupio. Uguali.'],
    ['Elly', 'Dovrebbe fumare di meno.', '+elly'],
    ['Riki', 'Dovevamo dirglielo prima, che era Pepsi.', '+riki'],
    [AN, 'Coca-Cola.'],
  ];

// la commissione appena presa in carico: guida la freccia finche' si resta da queste parti
let inGiro = 0;

export function antonello(ST) {
  const [x, z, ry] = POSTO_ANTONELLO,
    e = G.npc('antonello', x, z, ry, LOOKS.antonello, AN, null, { st: 'sit', fisso: 1, libero: 1, dy: 0.05 });
  G.world.cols.push({ x, z, r: 0.45 });
  G.inter.push({ e, x, z, r: 2.2, label: 'Parla con ' + AN, fn: () => parla(ST, e) });
  // il filo di fumo della sigaretta, e la nuvola dopo ogni tiro
  const p = e.p.clone();
  G.world.anims.push(dt => {
    const c = e.rig?.cicca;
    if (!c || !dt || e.nascosto || !G.fx || G.P.p.distanceTo(e.p) > 24) return;
    c.nodo.getWorldPosition(p);
    if (Math.random() < dt * 9) G.fx.emit(p.x, p.y + 0.03, p.z, '#3a3940', { n: 1, sp: 0.03, up: 0.3, life: 1.8, size: 0.055, g: -0.05, spread: 0.01 });
    if (e.rig.boccata && Math.random() < dt * 26) G.fx.emit(e.p.x + Math.sin(e.yaw) * 0.42, e.p.y + 1.13, e.p.z + Math.cos(e.yaw) * 0.42, '#33323a', { n: 1, sp: 0.12, up: 0.18, life: 1.9, size: 0.13, g: -0.06, spread: 0.03, dir: { x: Math.sin(e.yaw) * 0.45, z: Math.cos(e.yaw) * 0.45 } });
  });
}
async function parla(ST, e) {
  if (G.fight > 0) return UI.toast('Non mentre combattete');
  if (ST.occupato) return;
  const s = S(),
    f = F();
  let lotta = 0;
  await UI.talk(e, async d => {
    if (!f.vista_antonello) await ST.dì(PRIMA);
    f.vista_antonello = 1;
    await d.say(AN, 'Coca-Cola.');
    if (f.prologo || G.festa) return;
    if (s.items.pepsi) {
      if (await d.ask(['Ecco qui. È una Pepsi, va bene lo stesso?', 'Arriva, arriva.'])) return;
      await ST.dì(RABBIA);
      return void (lotta = 1);
    }
    await d.say(AN, 'Coca-Cola, Coca-Cola.');
    if (COMPLEANNI[G.P.h]) await d.say(AN, `Il tuo compleanno è ${data(G.P.h)}.`);
    await d.say(AN, 'Coca-Cola.');
    if (f.antonello_ok) {
      if (await d.ask(['Abbiamo solo la Pepsi.', 'Ciao, Antonello.'])) return;
      await d.say(AN, 'COCA-COLAAA!');
      return void (lotta = 1);
    }
    if (await d.ask(['Va bene, ti prendo una Coca-Cola.', 'Magari dopo.'])) return;
    f.coca = inGiro = 1;
    await d.say('', 'Antonello indica con la sigaretta la porta del bar, alle sue spalle. Dentro, al bancone, c’è Gianna.');
    UI.toast('Entrate al Caffè Lucioni e chiedete una Coca-Cola a Gianna', '#ffd24a');
  });
  if (!lotta) return;
  inGiro = 0;
  return duello(ST, e, {
    id: 'antonello',
    nome: AN,
    fatto: 'antonello_ok',
    dopo: async prima => {
      delete s.items.pepsi;
      if (prima) await ST.dì(DOPO);
      else await D.say(AN, 'Coca-Cola.');
      await premi(prima);
    },
    motto: 'Coca-Cola',
  });
}

// da Gianna, al bancone: vero se si è parlato di questo
export async function alBanco(d) {
  const f = F(),
    s = S();
  if (!f.coca || f.antonello_ok || f.prologo || s.items.pepsi) return false;
  if (await d.ask(['Una Coca-Cola, per favore.', 'Un caffè, grazie.'])) return false;
  await d.say('Gianna', 'La Coca-Cola l’ho finita. È per Antonello, vero? Ho la Pepsi. Va bene lo stesso?');
  if (await d.ask(['Sì, va bene lo stesso.', 'No, grazie.'])) {
    await d.say('Gianna', 'Come volete. Se cambiate idea è in frigo.');
    return true;
  }
  s.items.pepsi = 1;
  inGiro = 1;
  await d.say('Gianna', 'Ecco qua, offre la casa. Però gliela portate voi.');
  snd.sfx('pick');
  UI.toast('Avete una Pepsi: portatela ad Antonello, ai tavolini fuori', '#7ab8ff');
  return true;
}
export function cercaCoca(id) {
  if (!inGiro) return null;
  if (id !== 'castiglione' && id !== 'caffe') return void (inGiro = 0);
  const pepsi = S().items.pepsi,
    p = G.world.S.caffe;
  if (!F().coca) return void (inGiro = 0);
  if (id === 'caffe') return pepsi ? { t: 'Una Pepsi per Antonello', d: 'È seduto ai tavolini, fuori', p: [0, 5] } : { t: 'Una Coca-Cola per Antonello', d: 'Chiedetela a Gianna, al bancone', p: [0, -3.4] };
  return pepsi ? { t: 'Una Pepsi per Antonello', d: 'Portatela al suo tavolino', p: POSTO_ANTONELLO.slice(0, 2), y: 2.4 } : { t: 'Una Coca-Cola per Antonello', d: 'Entrate al Caffè Lucioni', p, y: 3 };
}

// cappellino e marsupio crescono con la squadra, a ogni rivincita
async function premi(prima) {
  const s = S(),
    l = s.lvl + 2,
    roba = [
      { id: MARSUPIO, slot: 'vita', rar: 3, lvl: l, name: 'Marsupio di Antonello', hp: 20 + l * 3, vig: 16, abil: 6, val: 260 + l * 50 },
      { id: CAPPELLINO, slot: 'testa', rar: 3, lvl: l, name: 'Cappellino Rosso di Antonello', crit: 8, hp: 10 + l * 2, abil: 6, val: 240 + l * 50 },
    ];
  let meglio = 0;
  for (const g of roba) {
    const mio = s.eq[g.slot]?.id === g.id ? s.eq[g.slot] : s.inv.find(i => i.id === g.id);
    if (!mio) G.gainItem(g);
    else if (mio.lvl < l) {
      rifatto(mio, g);
      G.trovato({ i: mio });
      meglio = 1;
    }
  }
  if (meglio) await D.say('', 'Antonello vi raddrizza la visiera e vi stringe la cinghia del marsupio. Adesso stanno meglio.');
  else if (!prima) await D.say('', 'Antonello guarda il cappellino, guarda il marsupio, e fa di sì con la testa.');
  UI.dirty = 1;
}
