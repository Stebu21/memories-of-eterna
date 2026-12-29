// Hey Mama: seduto fuori dal Caffè Lucioni, sempre allo stesso tavolino. Dice solo "hey" e "mama", e combatte.
// Non e' segnato da nessuna parte. La sua forza si misura sulla squadra che gli va a parlare, in qualunque momento della storia.
import { THREE } from './core.js';
import { G } from './game.js';
import { D, UI } from './ui.js';
import { GIACCA, rifatto } from './data.js';
import { LOOKS } from './personaggi.js';
import { ULTIMO, grado } from './armi.js';
import { POSTO_HM, VERSO_PIAZZA, dalCaffe } from './ritrovi.js';
import * as snd from './audio.js';

const S = () => G.S,
  F = () => G.S.flags,
  HM = 'Hey Mama',
  FRASI = ['Hey mama.', 'Hey.', 'O mama.', 'O hey mama.', 'Mama.', 'Hey, hey mama.', 'Hey… mama.', 'O mama mama.'];
let ultima = '';
// mai due volte di fila la stessa
const frase = () => (ultima = FRASI.filter(f => f !== ultima)[(Math.random() * (FRASI.length - 1)) | 0]);

const PRIMA = [
    ['', 'Al tavolino vicino all’ingresso c’è un signore pelato: chiodo nero, maglia bianca, pantaloni di pelle, anfibi. Il caffè davanti a lui è lì da ieri.'],
    [HM, 'Hey mama.'],
    ['Ste', 'Buongiorno. Ci conosciamo?'],
    [HM, 'O mama.'],
    ['Riki', 'Questo parla meno di me.', '+riki'],
    ['Pasq', 'Viene qui tutte le mattine. In vent’anni non gli ho mai sentito dire altro.', '+pasq'],
    [HM, 'Hey.'],
    ['', 'Posa la tazzina. Si alza. Fa schioccare il collo.'],
    [HM, 'O hey mama.'],
  ],
  DOPO = [
    [HM, 'Hey… mama.'],
    ['', 'Hey Mama si toglie il chiodo, lo spolvera con due pacche e ve lo mette in mano. Sotto ne ha un altro, identico.'],
    ['Elly', 'Credo che voglia dire: ve la siete meritata.', '+elly'],
    ['Fabri', 'Credo che voglia dire: hey mama.', '+fabri'],
    ['Ste', 'Grazie. Davvero. È bellissima.'],
    [HM, 'O mama.'],
  ];

// chi va in campo: chi guida e i compagni che ha dietro
export const squadra = () => [...new Set([S().who, ...S().team])];
// vita e colpi in proporzione a quanto fa male e quanto regge la squadra, oggi, con quello che ha addosso
function misura(b) {
  const L = squadra(),
    st = L.map(h => G.stats(h)),
    // le armi finali portano con se' un'arte che nelle statistiche non si vede
    colpo = st.reduce((a, s, i) => a + s.dmg * ((s.base + s.abil) / 2) * (1 + s.crit / 130) * (grado(S(), L[i]) >= ULTIMO ? 1.2 : 1), 0),
    regge = st.reduce((a, s) => a + s.hp * (1 + (s.arm * 2.2) / 100), 0) / L.length,
    // al decimo livello la squadra ha imparato arti, combo e trucchi: ci vuole piu' fiato
    esperti = Math.min(1, (S().lvl - 1) / 11);
  b.max = b.hp = Math.round(colpo * (30 + 26 * esperti));
  b.dmg = regge * (0.3 + 0.1 * esperti) * (L.length < 3 ? 0.75 : 1);
}

export function heyMama(ST) {
  const [x, z, ry] = POSTO_HM,
    e = G.npc('hey_mama', x, z, ry, LOOKS.hey_mama, HM, null, { st: 'sit', fisso: 1, libero: 1, dy: 0.05 });
  G.world.cols.push({ x, z, r: 0.45 });
  G.inter.push({ e, x, z, r: 3.2, label: 'Parla con ' + HM, fn: () => parla(ST, e) });
}
const via = e => {
  G.drop(e);
  G.ents = G.ents.filter(q => q !== e);
};
async function parla(ST, e) {
  if (G.fight > 0) return UI.toast('Non mentre combattete');
  if (ST.occupato) return;
  let r = 1;
  await UI.talk(e, async d => {
    // nel prologo si va di fretta: due parole, e via
    if (F().prologo || G.festa) return void (await d.say(HM, frase()));
    if (F().vista_hey_mama) await d.say(HM, frase());
    else await ST.dì(PRIMA);
    F().vista_hey_mama = 1;
    r = await d.ask(['Hey mama.', 'Buona giornata.']);
    if (r) await d.say(HM, frase());
  });
  if (!r) return sfida(ST, e);
}
const sfida = (ST, e) =>
  duello(ST, e, {
    id: 'hey_mama',
    nome: HM,
    fatto: 'hey_mama_ok',
    dopo: async prima => {
      if (prima) await ST.dì(DOPO);
      else await D.say(HM, frase());
      await giacca(prima);
    },
    motto: 'O hey mama',
  });
// una sfida in piazza, davanti al dehors, contro chi stava seduto a un tavolino
export async function duello(ST, seduto, { id, nome, fatto, dopo, motto }) {
  const s = S(),
    f = F(),
    a = VERSO_PIAZZA,
    ux = Math.sin(a),
    uz = Math.cos(a),
    prima = !f[fatto],
    amici = ST.ordine(squadra()),
    // in piazza, davanti al dehors
    [bx, bz] = dalCaffe(0, 14.6),
    [ax, az] = dalCaffe(0, 23);
  ST.occupato = 1;
  try {
    G.mode = 'talk';
    G.peace = true;
    await UI.nero(1);
    for (const q of G.foes()) q.aggro = 0;
    seduto.nascosto = 1;
    const b = (ST.boss = G.foe(id, bx, bz, { ry: a, lvl: s.lvl + 1 }));
    misura(b);
    b.yaw = a;
    b.aggro = 0;
    s.check = { z: G.zoneId, p: [...dalCaffe(0, 16), a + Math.PI] };
    ST.raduna(ax, az, a + Math.PI, amici);
    snd.music('finale');
    G.fuoco = b;
    G.yaw = a;
    G.pitch = G.alza(G.set.dist);
    G.camSnap = 1;
    G.mode = 'play';
    await UI.nero(0);
    await ST.lotta(b);
    G.mode = 'talk';
    await UI.nero(1);
    via(b);
    f[fatto] = 1;
    const v = (ST.boss = G.npc(id + '_v', bx, bz, a, LOOKS[id], nome, null, { libero: 1, fisso: 1 }));
    ST.raduna(bx + ux * 2.4, bz + uz * 2.4, a + Math.PI, ST.ordine(squadra()));
    G.fuoco = v;
    UI.apri();
    G.wide = { x: bx + ux * 1.2, z: bz + uz * 1.2, a: a + 0.55, r: 6.4, h: 2.2, y: 1.25 };
    await UI.nero(0);
    await dopo(prima);
    await UI.nero(1);
    via(v);
  } finally {
    ST.occupato = 0;
    ST.boss = null;
    seduto.nascosto = 0;
    G.fuoco = G.wide = null;
    G.peace = false;
    UI.endTalk();
  }
  G.spawnComps();
  G.camSnap = 1;
  G.mode = 'play';
  await UI.nero(0);
  snd.music(G.zoneId);
  G.save(true);
  if (prima) UI.banner(nome, motto);
}
// la giacca segue la squadra: a ogni rivincita, se siete cresciuti, Hey Mama la rinforza
async function giacca(prima) {
  const s = S(),
    l = s.lvl + 2,
    g = { id: GIACCA, slot: 'armatura', rar: 3, lvl: l, name: 'Giacca di Pelle di Hey Mama', arm: Math.round((5 + l * 2.1) * 1.65), hp: 40 + l * 7, crit: 8, abil: 8, val: 300 + l * 60 },
    addosso = s.eq.armatura?.id === GIACCA,
    mia = addosso ? s.eq.armatura : s.inv.find(i => i.id === GIACCA);
  if (!mia) {
    if (!prima) await D.say('', 'Hey Mama nota che la giacca non l’avete più. Scuote la testa, si sfila il chiodo e ve ne dà un’altra.');
    return G.gainItem(g);
  }
  if (mia.lvl >= l) return D.say('', 'Hey Mama controlla le cuciture della vostra giacca. Annuisce.');
  rifatto(mia, g);
  await D.say('', 'Hey Mama tira fuori ago e filo da una tasca del chiodo e vi rinforza la giacca. Punti piccoli, precisi.');
  G.trovato({ i: mia });
  UI.dirty = 1;
}
