// si legge nella schermata del titolo: dice quale versione sta girando
export const VERSIONE = '5.21.0';
// Regole e dati: eroi, abilità, equipaggiamento, nemici e capi.
export const ATTR = {
  pot: ['Potenza', 'Danni di tutta la squadra'],
  tem: ['Tempra', 'Punti vita e resistenza'],
  arc: ['Arcano', 'Potenza delle arti e PM'],
  des: ['Destrezza', 'Colpi critici e velocità nei turni'],
};

// ab: [id, nome, costo in PM, descrizione, livello]; che cosa fanno è in arti.js
// hp, dm, pm e spd: moltiplicatori di vita, danno, PM e velocità. ranged: colore del colpo a distanza. el: tipo dei suoi colpi. arti: nome del menu delle arti
export const HEROES = {
  ste: {
    n: 'Ste', t: 'Stregone', el: 'ore', arti: 'Ore', pm: 1.15, c: '#a98aff', hp: 0.95, dm: 1.08, spd: 1, ranged: '#a98aff', tinte: ['#5aa8ff', '#ff5a72', '#b07aff'], reach: 16,
    d: 'Il più forte stregone uscito dall’Accademia del Sacro Monte, e lo sa. Divisa nera, capelli corti, barba corta e un orologio ricamato sulla schiena: le ore le sente arrivare prima degli altri. Niente bastone, bastano le mani. Promesso sposo di Sofia, l’unica che lo fa arrossire.',
    look: { mod: 'ste', skin: '#dba585', hair: '#1b181d', barba: '#231c1b', beard: 3, ciocche: '#2b2527', hs: 'normali', eyes: '#5a3620', eyeE: 0, coat: '#23263f', trim: '#4a55c8', divisa: '#6a8aff', pants: '#1a1c2c', boots: '#12131c', belt: '#12131c', glove: '#23263f', skirt: 0.3, gonna: 0.5, mani: 1, weapon: 0, h: 1.07, bulk: 0.96 },
    ab: [
      ['ora_blu', 'Ora Blu', 18, 'Riavvolge il tempo in un punto: tutti i nemici ci vengono trascinati dentro e rallentano.', 1],
      ['ora_rossa', 'Ora Rossa', 16, 'Un’ora in un istante: un urto durissimo su un nemico, che perde anche il posto nel giro dei turni.', 1],
      ['istante', 'Istante Infinito', 30, 'Tra te e loro il tempo non passa: i nemici saltano il turno e la squadra guadagna una barriera.', 3],
      ['crepuscolo', 'Crepuscolo', 42, 'Il blu e il rosso si toccano. Resta un viola che cancella tutto quello che trova.', 5],
    ],
  },
  riki: {
    n: 'Riki', t: 'Samurai', el: 'lama', arti: 'Shura', pm: 0.85, c: '#ff6a5a', hp: 1.08, dm: 1.1, spd: 1.04, reach: 2.8, slash: '#ffc0b0',
    d: 'Capelli lunghi legati indietro, braccia tatuate e barba lunga. Amico di Ste da una vita: dove va uno, va l’altro. La sua katana dello stile Shura non conosce esitazione.',
    look: { mod: 'riki', skin: '#cf9870', hair: '#101010', beard: 1, beardL: 0.6, hs: 'coda', coat: '#8c1f24', trim: '#e6d2a8', bare: 1, tattoo: '#28384c', skirt: 0.5, weapon: 'katana', wc: '#dfe8f0', h: 0.95, bulk: 1.18, strap: 1, pants: '#23232c' },
    ab: [
      ['iaijutsu', 'Iaijutsu', 12, 'Estrazione fulminea su un nemico: spesso critica, e il turno dopo arriva prima.', 1],
      ['vento', 'Lama del Vento', 18, 'Un fendente che viaggia col vento e trapassa tutti i nemici.', 1],
      ['danza', 'Danza delle Quattro Lune', 28, 'Cinque tagli in sequenza, dove capita.', 3],
      ['sisma', 'Taglio Sismico', 36, 'La lama incide la terra: colpisce tutti, e qualcuno resta fermo.', 5],
    ],
  },
  pasq: {
    n: 'Pasq', t: 'Fabbro', el: 'fuoco', arti: 'Forgia', pm: 0.85, c: '#ff9a4a', hp: 1.3, dm: 1.15, spd: 0.94, reach: 2.9, slash: '#ffd0a0', slow: 1.16,
    d: 'Fabbro di Castiglione e cavaliere templare: cotta di maglia, sopravveste con la croce rossa e un’ascia che si è forgiato da solo. Parla poco, batte molto.',
    look: { mod: 'pasq', skin: '#d8a282', hair: '#291c15', beard: 1, viso: 'fiero', folta: 4.5, hs: 'calvo', eyes: '#3b7dd8', iride: ['#173a68', '#8cc0f2'], eyeE: 0, coat: '#efe9dc', trim: '#9a1c1c', croce: 1, sleeve: '#8d949c', metal: '#9aa4b0', pauldron: 1, skirt: 0.62, weapon: 'ascia', wc: '#c8d0d8', bulk: 1.26, h: 1.01 },
    ab: [
      ['scintille', 'Pioggia di Scintille', 16, 'L’ascia batte a terra: scintille su tutti i nemici, che continuano a bruciare.', 1],
      ['scudo', 'Scudo Forgiato', 20, 'Piastre battute a mano assorbono i danni per tutti. E i nemici guardano lui.', 1],
      ['maglio', 'Ascia del Tuono', 20, 'Un salto, e l’ascia cade come un fulmine su un nemico. Può stordirlo.', 3],
      ['colata', 'Colata Fusa', 38, 'Metallo fuso su tutti i nemici: brucia adesso, e per parecchi turni.', 5],
    ],
  },
  fabri: {
    n: 'Fabri', t: 'Ranger', el: 'freccia', arti: 'Caccia', pm: 0.95, c: '#6fe08a', hp: 1, dm: 0.96, spd: 1.08, ranged: '#a8f08a', freccia: 1, reach: 15,
    d: 'Ranger della valle dell’Olona: giaccone scuro, arco nero e un passo che non si sente. Fidanzato di Elly e papà del piccolo Edo. Lo seguono due gatti grigi, Gin e Whiskey, che lo aiutano a cacciare. Quando ne hanno voglia.',
    look: { mod: 'fabri', skin: '#d6a07c', hair: '#1c1512', ciocche: '#33261f', viso: 'fiero', hs: 'sfumati', eyes: '#54301a', caccia: 1, coat: '#3a4046', fodera: '#14573f', sciarpa: '#1d8a5e', trim: '#5f6a73', off: 'arco', wg: '#4dffa6', skirt: 0, pants: '#23272b', boots: '#2e221c', belt: '#5b3a26', glove: '#2a211d', gloved: 1, h: 1.03, bulk: 1 },
    ab: [
      ['raffica', 'Raffica', 16, 'Cinque frecce, una dietro l’altra. Trovano la strada da sole.', 1],
      ['agguato', 'Gin e Whiskey!', 18, 'I gatti saltano addosso a un nemico e ne fanno una preda: per tre turni i colpi critici fioccano.', 1],
      ['pioggia', 'Pioggia di Frecce', 30, 'Il cielo si riempie di frecce: tre ondate su tutti, e qualcuno rallenta.', 3],
      ['fusa', 'Fusa', 34, 'Gin e Whiskey fanno le fusa. Funziona meglio delle bende: guarisce tutti, e continua per tre turni.', 5],
    ],
  },
  elly: {
    n: 'Elly', t: 'Curatrice', el: 'luce', arti: 'Cure', pm: 1.2, c: '#a8ffc0', hp: 1, dm: 0.88, spd: 1, ranged: '#d8ffe0', reach: 14,
    d: 'Curatrice dell’ospedale di Castiglione, ha rimesso in piedi mezza valle dell’Olona. Fidanzata di Fabri, che richiama all’ordine con un solo sguardo, e mamma di Edo, che viaggia sempre con lei nello zainetto sulle spalle.',
    look: { mod: 'elly', bimboInSpalla: 1, skin: '#ecbb96', hair: '#33201a', ciocche: '#432b21', ombra: '#241613', punte: '#9a6640', eyes: '#7a4824', iride: ['#2a140a', '#c08a50'], ciglia: '#2e1a14', eyeE: 0, fem: 1, bella: 1, sorriso: 1, hs: 'chioma', cura: 1, rimedi: 1, coat: '#2843a6', corpetto: '#f6efe0', trim: '#e8c46a', sleeve: '#ecbb96', skirt: 0.76, gonna: 1.25, weapon: 'verga', wg: '#a8ffc0', belt: '#e8c46a', pants: '#e8e0d2', boots: '#7a5236', bulk: 0.85, h: 0.96 },
    ab: [
      ['cura', 'Curara', 14, 'Mani calde e un unguento: cura molto un compagno e gli toglie ogni malanno.', 1],
      ['raggio', 'Luce Punitiva', 16, 'Anche chi cura sa farsi rispettare: un raggio su un nemico, che può restare accecato.', 1],
      ['cerchio', 'Preghiera del Mattino', 32, 'Un cerchio di luce guarisce tutta la squadra, e continua per tre turni.', 3],
      ['giudizio', 'Sacra', 40, 'La collera serena di chi ha visto troppe ferite, su tutti i nemici.', 5],
    ],
  },
  mirko: {
    n: 'Mirk', t: 'Geniere', el: 'scoppio', arti: 'Genio', pm: 1, c: '#ff9a3a', hp: 1.16, dm: 1.02, spd: 0.97, reach: 3.1, slash: '#ffc07a',
    d: 'Mirko, per tutti Mirk: camice tecnico, visore sulla fronte, computer al polso e un’asta laser per misurare qualunque cosa. Geniere, ma del tipo che i ponti prima li simula. Cuore d’oro, già dato a Vero, sua moglie. All’università ha tracciato mappe con Ste per tre notti di fila.',
    look: { mod: 'mirko', skin: '#cf9a78', hair: '#1a1512', beard: 1, beardL: 0.5, hs: 'corti', hat: 'visore', coat: '#eef2f5', trim: '#ff8a2a', tech: '#5ae0ff', weapon: 'asta', wg: '#5ae0ff', bulk: 1.1, pants: '#2a3038', boots: '#20262e', belt: '#20262e', glove: '#20262e', gloved: 1, skirt: 0.52, gonna: 0.6 },
    ab: [
      ['granata', 'Granata a Impulso', 16, 'Un lampo azzurro, un botto: colpisce tutti, e qualcuno resta fermo.', 1],
      ['mine', 'Mine Intelligenti', 20, 'Cinque mine attorno ai nemici: a ogni loro turno ne salta una.', 1],
      ['carica', 'Carica Cava', 22, 'Apre un varco nella corazza di un nemico: per tre turni subisce più danni da tutti.', 3],
      ['ponte', 'Ponte Bailey', 40, 'Un ponte intero montato in quattro minuti. Sopra i nemici.', 5],
    ],
  },
  vero: {
    n: 'Vero', t: 'Fata Meccanica', el: 'sogno', arti: 'Officina', pm: 1.1, c: '#e08aff', hp: 0.95, dm: 1.02, spd: 1.03, ranged: '#e08aff', reach: 15,
    d: 'Veronica, solare, lunghi capelli neri e ali viola come l’ora del tramonto. Moglie di Mirk, lavora alle Officine Scavello di Gallarate: la sua polvere di fata addormenta gli incubi, la sua chiave inglese sveglia i motori.',
    look: { mod: 'vero', skin: '#d8a27e', hair: '#0e0b10', eyes: '#2a1a10', eyeE: 0, fem: 1, hs: 'lunghi', coat: '#6f3a96', trim: '#e8c8ff', skirt: 0.72, ali: '#c07aff', hat: 'diadema', weapon: 'inglese', wg: '#e08aff', cintura: '#7a5230', h: 0.9, bulk: 1.08 },
    ab: [
      ['sonno', 'Sonno Fatato', 18, 'Polvere dei sogni: i nemici crollano addormentati, finché qualcuno non li colpisce.', 1],
      ['rugiada', 'Rugiada del Mattino', 20, 'Gocce fatate ridanno PV e PM a tutta la squadra.', 1],
      ['petali', 'Turbine di Bulloni', 28, 'Polvere di fata e una cassetta di bulloni: quattro giri addosso a tutti.', 3],
      ['onda', 'Onda dei Sogni', 40, 'Il lago di Varese si alza come in un sogno, e travolge tutti.', 5],
    ],
  },
  sofy: {
    n: 'Sofia', t: 'Strega', el: 'incanto', arti: 'Incanti', pm: 1.15, c: '#36e2b4', hp: 0.97, dm: 1.1, spd: 1.06, ranged: '#5affc8', reach: 16,
    d: 'Lunghi capelli rossi e mossi, occhi verdi, un bastone antico che fa luce da solo e una scopa per volare. Strega di Samarate, di quelle buone: guarisce con un calderone, trasforma i prepotenti in rospi e tra un incantesimo e l’altro sposa Ste. La segue Spugna, il suo bulldog francese, che pesa più di quanto sembra.',
    look: { mod: 'sofia', skin: '#f4cdb2', hair: '#b8371a', ciocche: '#dc5a28', ombra: '#8e2412', eyes: '#2fae5e', fem: 1, bella: 1, hs: 'mossi', strega: 1, coat: '#1d4a44', corpetto: '#14262c', trim: '#e09a60', pants: '#1a2024', boots: '#2a1c1c', belt: '#5a3424', skirt: 0.78, gonna: 1.35, hat: 'luna', weapon: 'antico', wg: '#5affc8', h: 0.94, bulk: 0.84 },
    ab: [
      ['rospo', 'Rospo!', 16, 'Un nemico diventa un rospo per due turni: colpisce pianissimo e subisce più danni. I capi resistono, ma si indeboliscono.', 1],
      ['calderone', 'Calderone', 24, 'Un mestolo a testa: cura tutta la squadra, e per tre turni si colpisce più forte.', 1],
      ['spugna', 'Vai, Spugna!', 14, 'Il bulldog di Sofia parte a testa bassa e travolge un nemico: gli rompe la guardia, e spesso lo lascia seduto per terra un turno.', 1],
      ['fatuo', 'Fuoco Fatuo', 26, 'Fiamme verdi escono da terra sotto tutti i nemici, e continuano a bruciare.', 3],
      ['lunarossa', 'Luna Rossa', 40, 'Sofia tira giù la luna. Su tutti i nemici, tutta intera.', 5],
    ],
  },
};
export const ORDER = Object.keys(HEROES);
export const PASSIVE = {
  vigore: ['Vigore', '+8% ai danni degli attacchi base per grado', 3],
  scorza: ['Scorza', '+10% ai punti vita per grado', 3],
  flusso: ['Flusso', '+2 PM recuperati a ogni turno per grado', 3],
  lesto: ['Passo lesto', '+4% alla velocità, in battaglia e in cammino, per grado', 3],
};

/* ---------- Equipaggiamento: vale per tutta la squadra ---------- */
export const RAR = [
  ['Comune', '#c9bfae'],
  ['Pregiato', '#7fc27a'],
  ['Raro', '#6aa8f0'],
  ['Leggendario', '#f0a63c'],
];
const LUOGO = { varese: 'di Varese', vedano: 'dell’Olona', castiglione: 'di Castiglione', jerago: 'di Jerago', gallarate: 'di Gallarate', samarate: 'delle Officine', sacromonte: 'del Sacro Monte', daverio: 'di Daverio', provincia: 'delle strade', borgo: 'del Borgo Antico' };
const ADJ = [['consunta', 'da viaggio', 'semplice'], ['lucente', 'fidata', 'ben battuta'], ['runica', 'del Capitano', 'cesellata'], ['dell’Alba', 'delle Ore', 'del Giorno del Sì']];
const r = Math.random, pick = a => a[(r() * a.length) | 0];
export function genItem(slot, lvl, rar, zone) {
  const m = 1 + rar * 0.16, it = { id: r().toString(36).slice(2, 9), slot, rar, lvl }, L = LUOGO[zone] || 'di Varese';
  const bonus = () => {
    const k = pick(['crit', 'hp', 'abil', 'vig']);
    it[k] = (it[k] || 0) + { crit: 3, hp: 12 + lvl * 3, abil: 6, vig: 8 }[k];
  };
  if (slot === 'arma') {
    it.dmg = Math.round((11 + lvl * 3.3) * m * (0.95 + r() * 0.1));
    it.name = `Tempra ${pick(ADJ[rar])} ${L}`;
  } else if (slot === 'armatura') {
    it.arm = Math.round((5 + lvl * 2.1) * m);
    it.name = `${pick(['Cotta', 'Giubba', 'Veste'])} ${pick(ADJ[rar])} ${L}`;
  } else {
    it.name = `${pick(['Medaglione', 'Anello', 'Ciondolo'])} ${L}`;
    bonus();
  }
  for (let i = 0; i < rar; i++) bonus();
  it.val = Math.round((14 + lvl * 7) * (1 + rar * 1.1));
  return it;
}
export const statLine = i => [i.dmg && `${i.dmg} danno`, i.arm && `${i.arm} armatura`, i.crit && `+${i.crit}% critico`, i.hp && `+${i.hp} vita`, i.abil && `+${i.abil}% arti`, i.vig && `+${i.vig} PM`].filter(Boolean).join(', ');
// quanto vale un pezzo rispetto a un altro dello stesso posto: prima il danno o l'armatura, poi il resto
export const pregio = i => (i ? (i.dmg || i.arm || 0) * 1000 + i.val : 0);
// voce per voce, che cosa cambia indossando i al posto di e: [nome, valore, differenza]
export const confronto = (i, e) =>
  [['dmg', 'danno', ''], ['arm', 'armatura', ''], ['crit', 'critico', '%'], ['hp', 'vita', ''], ['abil', 'arti', '%'], ['vig', 'PM', '']]
    .filter(([k]) => i[k] || e?.[k])
    .map(([k, n, u]) => [n, `${i[k] || 0}${u}`, (i[k] || 0) - (e?.[k] || 0), u]);
// la giacca di pelle di Hey Mama: chi la indossa si vede (js/game.js, look3d)
export const GIACCA = 'giacca_hm';
// l'ascia che Pasq tiene nel suo laboratorio: vale per tutti come Tempra, e lui la impugna
export const ASCIA = 'ascia_pasq';
// il cappellino e il marsupio di Antonello: posti a parte, si portano insieme a tutto il resto
export const CAPPELLINO = 'cappellino_an',
  MARSUPIO = 'marsupio_an';
// le scarpe del calzolaio di Castiglione
export const SCARPE = 'scarpe_cal';
// il lavoro del calzolaio: ogni punto rinforza tutte le voci del pezzo, partendo da com'era in origine
export const finituraMassima = lvl => Math.min(5, 1 + Math.floor(lvl / 3));
export function rifinisci(i, n) {
  i.base ||= Object.fromEntries(['name', 'val', 'arm', 'crit', 'hp', 'abil', 'vig'].filter(k => i[k]).map(k => [k, i[k]]));
  i.cal = n;
  for (const k in i.base) i[k] = k === 'name' ? `${i.base.name} +${n}` : Math.ceil(i.base[k] * (1 + 0.06 * n));
}
// un pezzo rifatto da chi l'ha dato si tiene i punti del calzolaio
export function rifatto(i, g) {
  Object.assign(i, g, { base: null });
  if (i.cal) rifinisci(i, i.cal);
}
export const POSTO = { arma: 'Tempra delle armi', armatura: 'Armatura', amuleto: 'Amuleto', testa: 'Cappello', vita: 'Alla vita', piedi: 'Ai piedi' };
export const money = m => `${Math.max(0, Math.round(m)).toLocaleString('it-IT')} oro`;

/* ---------- Scorte e ricordi ---------- */
export const OGG = {
  granpozione: { n: 'Granpozione', d: 'Rimette in forze tutta la squadra e rialza chi è a terra.', c: '#7aff9a', uso: 1 },
  etere: { n: 'Etere', d: 'Riempie i PM di tutta la squadra.', c: '#7ab8ff', uso: 1 },
  elisir: { n: 'Elisir', d: 'Cura tutti, riempie i PM e porta l’Intesa al massimo.', c: '#ffd76a', uso: 1 },
  coda_fenice: { n: 'Coda di Fenice', d: 'Rialza un compagno a terra. Se cade tutta la squadra, agisce da sola.', c: '#ff9a4a' },
  pepsi: { n: 'Pepsi', d: 'Fresca di frigo. Antonello, fuori dal Caffè Lucioni, aspetta da bere. Non proprio questa.', c: '#2a6ae0' },
  campana: { n: 'Campanella di Ambrogio', d: 'Finché la tenete, +3% ai colpi critici.', c: '#e6c15a' },
  vernice: { n: 'Vernice Speciale', d: 'Per il Colosso del parco di Vedano.', c: '#e0463a' },
  reliquia: { n: 'Reliquia del Cardinale', d: 'La dama di Castiglione la sta cercando.', c: '#c04a5a' },
  pacco_smoke: { n: 'Pacco di Smoke One', d: 'Carta millimetrata, matite, squadre e compasso. Sul biglietto: «Per il nostro Mirko».', c: '#3a6fd0' },
  appunti: { n: 'Foglio di Appunti', d: 'Diritto privato, forse. La studentessa di Varese li rivuole.', c: '#8ab8ff' },
  piatto: { n: 'Piatto del Servizio Buono', d: 'Bordo dorato, da non mettere in lavastoviglie. È della nonna di Samarate.', c: '#e8f0ff' },
  compasso_zii: { n: 'Compasso degli Zii', d: 'Regalo di Smoke One: fa cerchi perfetti. Finché lo tenete, +4% ai danni delle arti.', c: '#d8b45a' },
};
export const RICORDI = {
  anello: ['Anello di Fidanzamento', 'Ste lo tiene in tasca da venerdì. Tutti i venerdì.'],
  cuscino: ['Cuscino delle Fedi', 'Lo porteranno all’altare Gin e Whiskey, i gatti di Fabri. Se quel giorno ne avranno voglia.'],
  portafedi: ['Portafedi di Noce', 'Intagliato da Pasq, con Laura a tenere la lanterna: una clessidra, due gatti e due nicchie per le fedi. L’orecchio di Whiskey è storto, come quello vero.'],
  fedi: ['Fedi Nuziali', 'Forgiate da Pasq con un filo d’oro del Sigillo del Meriggio.'],
  bouquet: ['Bouquet per Sofia', 'Rose del mastio, erica e una spiga di grano. Tre nodi da ponte: non si smonta.'],
  bottiglia: ['Bottiglia del Primo Anno', 'Dalla cantina di Arte e degustazione. La apre Fabri, al matrimonio. L’anno sull’etichetta è tornato al suo posto.'],
  badge: ['Badge del Laboratorio Rosso', 'Di plastica, mezzo smagnetizzato. Apre una porta sola, al secondo piano dell’Insubria. Dietro c’è scritto: «rosso2».'],
  scontrino: ['Scontrino Saldato', 'Lungo quattro metri. In fondo c’è scritto «Pagato», e sotto, piccolissimo: «Auguri».'],
  chiavi: ['Chiavi di Casa', 'Due mazzi uguali. Uno dei due si è già perso in uno scatolone.'],
  fiore: ['L’Ultimo Fiore', 'Quello che il Bouquet ha lasciato cadere. Nessuno sa chi l’abbia preso: tutti guardano altrove.'],
  goccia: ['Goccia d’Ambra', 'Dentro c’è un minuto fermo: otto amici su un prato, un attimo prima di mettersi a ridere.'],
  scaglia: ['Scaglia del Drago Antico', 'Caduta da sola. È calda, pesa come un portone, e sul bordo ci cresce il muschio.'],
  calendario: ['Foglio del Lunedì', 'Strappato dal calendario del Lunedì in persona. Dietro c’è scritto, a matita: «Dopo il caffè».'],
  mappa: ['Mappa di Ste e Mirk', 'Scritta in PHP, disegnata in QGIS, su mappe open source. Dalla mappa si viaggia col Bisonte.'],
};

/* ---------- Nemici ---------- */
// m modello, hp vita, d danno, sp velocità, rg portata, w preparazione, cd pausa, shot colpo a distanza, slam schianto, dash scatto
export const FOES = {
  lumacone: { n: 'Lumacone del Lago', m: { mod: 'b_lumacone', kind: 'slug', coat: '#4aa3df', trim: '#2471a3', h: 1.15 }, hp: 46, d: 8, sp: 1.9, rg: 2, w: 0.7, cd: 1.9, xp: 14, r: 0.7, c: '#7ad0ff' },
  corvo: { n: 'Corvo di Biumo', m: { mod: 'b_corvo', kind: 'bird', coat: '#2c3440', trim: '#14181f', eyes: '#ff5a3a', h: 0.62 }, hp: 28, d: 8, sp: 5.4, rg: 2.4, w: 0.45, cd: 1.9, xp: 14, dash: 1, fl: 1 },
  ratto: { n: 'Ratto della Brughiera', m: { mod: 'b_ratto', kind: 'wolf', ratto: 1, coat: '#77756f', trim: '#4a4642', h: 0.78 }, hp: 30, d: 8, sp: 5.6, rg: 1.9, w: 0.4, cd: 1.6, xp: 13, dash: 1 },
  lupo: { n: 'Lupo dell’Olona', m: { mod: 'b_lupo', kind: 'wolf', coat: '#7f8b98', trim: '#34404c', eyes: '#9fe0ff' }, hp: 42, d: 10, sp: 6, rg: 2.2, w: 0.45, cd: 1.7, xp: 17, dash: 1 },
  fungo: { n: 'Fungo Stregato', m: { mod: 'b_fungo', kind: 'fungo', coat: '#a04ab8', trim: '#f0e6d8', h: 1.1 }, hp: 58, d: 10, sp: 2.3, rg: 9, w: 0.8, cd: 2.5, xp: 18, r: 0.6, shot: '#d08aff', c: '#d08aff' },
  bandito: { n: 'Bandito di Strada', m: { mod: 'bandito', coat: '#5a4630', hair: '#1f1613', weapon: 'sciabola', hs: 'cresta', bare: 1, strap: 1, trim: '#8a6a4a', hat: 'bandana', cape: '#4a2020', capeL: 0.5 }, hp: 52, d: 10, sp: 4.2, rg: 2, w: 0.5, cd: 1.6, xp: 17 },
  spettro: { n: 'Spettro del Borgo', m: { mod: 'b_spettro', ghost: 1, coat: '#8fa6b4', trim: '#d8ecf4', hat: 'cappuccio', eyes: '#85e1ff' }, hp: 48, d: 12, sp: 3.6, rg: 2.2, w: 0.6, cd: 1.8, xp: 20, fl: 1, c: '#a8e0f0' },
  gargoyle: { n: 'Gargoyle della Collegiata', m: { mod: 'b_gargoyle', golem: 1, ali: '#6f7678', coat: '#838c8c', glowC: '#f7dc6f', h: 0.98 }, hp: 82, d: 14, sp: 3.1, rg: 2.7, w: 0.8, cd: 2.1, xp: 24, r: 0.75, slam: 2.6, c: '#f7dc6f' },
  serpe: { n: 'Serpe del Fiume', m: { mod: 'b_serpe', kind: 'snake', coat: '#2f9a52', trim: '#e8dc9a', h: 1.1 }, hp: 60, d: 12, sp: 4, rg: 2.7, w: 0.5, cd: 1.7, xp: 21, r: 0.6, dash: 1, c: '#8af0a0' },
  cavaliere: { n: 'Cavaliere Errante', m: { mod: 'cavaliere', coat: '#8a2a26', hair: '#201814', trim: '#cb4335', metal: '#8593a0', plate: 1, pauldron: 1, hat: 'elmo', cape: '#7a2a22', weapon: 'spada', off: 'scudo', sc: '#cb4335', bulk: 1.1, h: 1.04 }, hp: 90, d: 15, sp: 3.7, rg: 2.5, w: 0.6, cd: 1.8, xp: 27 },
  arpia: { n: 'Arpia delle Colline', m: { mod: 'b_arpia', kind: 'bird', coat: '#af7ac5', trim: '#5a2a70', eyes: '#ffe060', h: 0.9 }, hp: 60, d: 13, sp: 5.4, rg: 11, w: 0.6, cd: 2.2, xp: 25, shot: '#d8a0ff', fl: 1 },
  cinghiale: { n: 'Cinghiale Corazzato', m: { mod: 'b_cinghiale', kind: 'wolf', cinghiale: 1, coat: '#5a3418', trim: '#2a1a10', h: 1.12 }, hp: 96, d: 16, sp: 4.6, rg: 2.3, w: 0.65, cd: 2, xp: 27, r: 0.7, dash: 1 },
  tarma: { n: 'Tarma del Cotonificio', m: { mod: 'b_tarma', kind: 'moth', coat: '#c9b48a', trim: '#7a5c3a', eyes: '#ff7a4a', h: 1 }, hp: 64, d: 14, sp: 4.6, rg: 9, w: 0.6, cd: 2.2, xp: 27, shot: '#e8d8a8', fl: 1, c: '#e8d8a8' },
  spoletta: { n: 'Spoletta Impazzita', m: { mod: 'b_spoletta', kind: 'spool', coat: '#b8433a', trim: '#8a5a34', eyes: '#ffe07a', h: 1 }, hp: 76, d: 16, sp: 4.8, rg: 2.4, w: 0.55, cd: 1.8, xp: 28, r: 0.6, dash: 1, c: '#ff9a7a' },
  volpe_latta: { n: 'Volpe di Latta', m: { mod: 'b_volpe', kind: 'wolf', latta: 1, coat: '#c4632a', trim: '#5a626a', eyes: '#8fe0ff', spike: '#9aa4ac', h: 0.92 }, hp: 72, d: 15, sp: 6.2, rg: 2.2, w: 0.42, cd: 1.6, xp: 28, dash: 1, c: '#8fe0ff' },
  automa: { n: 'Automa della Cava', m: { mod: 'b_automa', golem: 1, robot: 1, coat: '#7f8c8d', glowC: '#ff4a3a', h: 1.12 }, hp: 108, d: 17, sp: 2.9, rg: 2.8, w: 0.85, cd: 2.1, xp: 31, r: 0.8, slam: 2.8, c: '#ff6a4a' },
  falco_acciaio: { n: 'Falco d’Acciaio', m: { mod: 'b_falco', kind: 'bird', acciaio: 1, coat: '#aab7b8', trim: '#5a666a', eyes: '#5dcfff', h: 0.85 }, hp: 66, d: 15, sp: 6, rg: 2.8, w: 0.5, cd: 1.9, xp: 29, dash: 1, fl: 1, c: '#8fe0ff' },
  vespa: { n: 'Vespa Gigante', m: { mod: 'b_vespa', kind: 'wasp', coat: '#f1c40f', trim: '#1c1710', h: 1 }, hp: 58, d: 14, sp: 5.2, rg: 2.3, w: 0.42, cd: 1.6, xp: 28, dash: 1, fl: 1, c: '#ffe060' },
  guardiano: { n: 'Guardiano di Pietra', m: { mod: 'b_guardiano', golem: 1, ali: '#6a3c18', coat: '#8a5a34', glowC: '#f4d03f', h: 1.2 }, hp: 116, d: 18, sp: 3, rg: 3, w: 0.8, cd: 2.1, xp: 36, r: 0.85, slam: 2.9, c: '#f4d03f' },
  anima: { n: 'Anima Penitente', m: { mod: 'b_anima', ghost: 1, coat: '#7d5a98', trim: '#d7bde2', hat: 'cappuccio', eyes: '#f4f6ff', weapon: 'bastone', wg: '#d7a0ff' }, hp: 66, d: 16, sp: 3.2, rg: 13, w: 0.75, cd: 2.2, xp: 34, shot: '#d7a0ff', fl: 1 },
  chimera: { n: 'Chimera del Crepuscolo', m: { mod: 'b_viverna', kind: 'wyvern', coat: '#6a3a8a', trim: '#3a1a4a', eyes: '#f5b041', ala: ['#8a4aa8', '#6f3a90'], h: 0.95 }, hp: 92, d: 18, sp: 5, rg: 3, w: 0.6, cd: 1.9, xp: 38, r: 0.8, dash: 1, fl: 1, c: '#f5b041' },
  // capi: pat = sequenza degli attacchi
  /* capi intermedi: aspettano oltre il velo di ogni paese */
  mez_fungo: { n: 'Fungone delle Paludi', ph: 'Il cappello si gonfia', boss: 1, mez: 1, m: { mod: 'b_fungone', kind: 'fungo', coat: '#b03a4a', trim: '#f4ecd8', h: 2.7 }, hp: 210, d: 10.5, sp: 2.4, rg: 4, w: 1, cd: 2, xp: 90, r: 1.4, shot: '#e08aff', c: '#e08aff', pat: ['spiral', 'slam', 'summon', 'rain'], sum: 'fungo' },
  mez_campanaro: { n: 'Campanaro Muto', ph: 'Tira la corda, e non si sente niente', boss: 1, mez: 1, m: { mod: 'b_campanaro', ghost: 1, coat: '#3a4a5e', trim: '#d8b45a', hat: 'cappuccio', eyes: '#ffd86a', weapon: 'martello', wc: '#c9973a', wg: '#ffd86a', cape: '#1c2634', h: 1.95 }, hp: 400, d: 16, sp: 3.4, rg: 3.4, w: 0.8, cd: 1.7, xp: 110, r: 1.05, fl: 1, c: '#ffd86a', pat: ['slam', 'volley', 'clock', 'lines'] },
  mez_arpia: { n: 'Regina delle Arpie', ph: 'Lo stormo risponde', boss: 1, mez: 1, m: { mod: 'b_regina', kind: 'bird', coat: '#7a3ab0', trim: '#ffd05a', eyes: '#fff06a', h: 2.2 }, hp: 430, d: 17, sp: 5.6, rg: 9, w: 0.7, cd: 1.7, xp: 130, r: 1.25, shot: '#e0a8ff', fl: 1, c: '#d08aff', pat: ['volley', 'charge', 'summon', 'spin'], sum: 'arpia' },
  mez_falena: { n: 'Falena Madre', ph: 'La polvere copre la luce', boss: 1, mez: 1, m: { mod: 'b_falena', kind: 'moth', coat: '#e8d8b0', trim: '#a8483a', eyes: '#ff5a3a', h: 2.4 }, hp: 420, d: 15, sp: 4.6, rg: 9, w: 0.8, cd: 1.9, xp: 140, r: 1.25, shot: '#fff0c0', fl: 1, c: '#f0dca0', pat: ['spiral', 'rain', 'summon', 'volley'], sum: 'tarma' },
  mez_pressa: { n: 'Capoturno', ph: 'Straordinario obbligatorio', boss: 1, mez: 1, m: { mod: 'b_pressa', golem: 1, robot: 1, coat: '#c08a2a', glowC: '#ff3a2a', h: 2.15 }, hp: 540, d: 20, sp: 2.9, rg: 4, w: 1, cd: 1.8, xp: 170, r: 1.45, c: '#ff7a3a', pat: ['lines', 'slam', 'summon', 'breath'], sum: 'automa' },
  mez_ombra: { n: 'Ste di Domani', ph: 'Schiocca le dita', boss: 1, mez: 1, m: { mod: 'ombra', scala: 1.45, skin: '#8a86a8', hair: '#e8e6f4', barba: '#d0cee0', beard: 3, ciocche: '#f8f6ff', hs: 'normali', eyes: '#ff3a5a', eyeE: 2, coat: '#120e1e', trim: '#8a3aff', divisa: '#ff3a6a', pants: '#0e0b16', boots: '#08060c', belt: '#08060c', glove: '#120e1e', skirt: 0.3, gonna: 0.5, mani: 1, weapon: 0, bracciali: '#ff3a6a', cape: '#2a0e3a', h: 1.5, bulk: 0.98 }, hp: 560, d: 22, sp: 4.6, rg: 9, w: 0.7, cd: 1.5, xp: 210, r: 0.95, shot: '#b04aff', c: '#c06aff', pat: ['volley', 'blink', 'lines', 'clock', 'spiral'] },
  boss_golem: { n: 'Guardiano del Lazzaretto', ph: 'Il rintocco si fa più fitto', boss: 1, m: { mod: 'b_golem', golem: 1, statua: 1, coat: '#9a958a', glowC: '#7fd3ff', h: 2.35 }, hp: 490, d: 17, sp: 2.5, rg: 4.2, w: 1, cd: 1.8, xp: 170, r: 1.5, c: '#7fd3ff', pat: ['slam', 'lines', 'rain'] },
  boss_cardinale: { n: 'Ombra del Cardinale', ph: 'La processione avanza', boss: 1, m: { mod: 'b_cardinale', ghost: 1, coat: '#a01f22', trim: '#f1c40f', hat: 'cardinale', eyes: '#ffd23a', weapon: 'pastorale', wg: '#ffd23a', cape: '#701418', h: 1.8 }, hp: 640, d: 22, sp: 3.1, rg: 15, w: 0.8, cd: 1.3, xp: 210, r: 1, c: '#ff5a4a', fl: 1, pat: ['volley', 'blink', 'summon', 'spiral', 'rain'], sum: 'spettro' },
  boss_cavaliere: { n: 'Cavaliere Senza Tempo', ph: 'Ottocento anni di furia', boss: 1, m: { mod: 'cavaliere_nero', scala: 1.55, coat: '#2c1b48', hair: '#201814', trim: '#a05ad0', metal: '#39415a', plate: 1, pauldron: 1, hat: 'cimiero', cape: '#5a2a80', weapon: 'spadone', wc: '#b89ae0', wg: '#a05ad0', eyes: '#c08aff', bulk: 1.25, h: 1.7, glowT: 1 }, hp: 760, d: 24, sp: 4.2, rg: 4.3, w: 0.7, cd: 1.25, xp: 260, r: 1, c: '#c08aff', pat: ['charge', 'spin', 'lines', 'summon', 'clock'], sum: 'cavaliere' },
  boss_spirito: { n: 'Lo Spirito di Vino', ph: 'Va giù tutto d’un fiato', boss: 1, m: { mod: 'b_spirito', kind: 'spirito', coat: '#6e1233', trim: '#e8b84a', eyes: '#ffe27a', h: 1.5 }, hp: 640, d: 21, sp: 3, rg: 8, w: 0.8, cd: 1.4, xp: 230, r: 1.3, c: '#f0607a', pat: ['spin', 'rain', 'volley', 'summon', 'spiral'], sum: 'spettro' },
  boss_bisonte: { n: 'Il Bisonte', ph: 'Il motore va su di giri', boss: 1, m: { mod: 'b_bisonte', kind: 'truck', coat: '#e0a020', trim: '#23262c', eyes: '#ff4a2a', h: 1.5 }, hp: 830, d: 24, sp: 4, rg: 5.4, w: 0.8, cd: 1.35, xp: 290, r: 2.4, c: '#ffb03a', pat: ['charge', 'slam', 'volley', 'charge', 'lines', 'spin', 'rain'] },
  boss_drago_acciaio: { n: 'Drago d’Acciaio', ph: 'Turbine al massimo', boss: 1, m: { kind: 'dragon', mod: 'b_drago', coat: '#8a979c', trim: '#3a464e', h: 2.5 }, hp: 900, d: 25, sp: 3.4, rg: 6, w: 0.8, cd: 1.3, xp: 320, r: 2.6, c: '#ff7a3a', pat: ['breath', 'charge', 'rain', 'spin', 'volley', 'slam'] },
  /* le Ore Avanzate, dopo i titoli di coda (js/dopo.js). vernice: ritinge il modello; mosse: come chiamano i loro attacchi */
  ora_buca: { n: 'L’Ora Buca', ph: 'Il vuoto si allarga', boss: 1, m: { mod: 'b_golem', vernice: '#5f7fd8', golem: 1, statua: 1, coat: '#7a86b0', glowC: '#a8d0ff', h: 2.6 }, hp: 760, d: 24, sp: 3.2, rg: 4.4, w: 0.9, cd: 1.4, xp: 340, r: 1.6, c: '#7ab0ff', pat: ['vuoto', 'slam', 'rain', 'vuoto', 'clock'], mosse: { slam: 'Pausa pranzo', rain: 'Cade l’orario', clock: 'Aula vuota' } },
  ora_punta: { n: 'L’Ora di Punta', ph: 'Tutti i semafori diventano rossi', boss: 1, m: { mod: 'b_bisonte', vernice: '#c03a30', kind: 'truck', coat: '#5a1a1a', trim: '#141216', eyes: '#ff2a1a', h: 1.6 }, hp: 860, d: 25, sp: 4.2, rg: 5.4, w: 0.8, cd: 1.3, xp: 380, r: 2.4, c: '#ff5a3a', pat: ['charge', 'volley', 'breath', 'summon', 'charge', 'lines'], sum: 'automa', mosse: { charge: 'Sorpasso a destra', volley: 'Clacson', breath: 'Gas di scarico', summon: 'Tamponamento a catena', lines: 'Tre corsie' } },
  ora_legale: { n: 'L’Ora Legale', ph: 'Alle due sono le tre', boss: 1, m: { mod: 'b_cardinale', vernice: '#48d0ae', ghost: 1, coat: '#1f7a68', trim: '#e8f4e0', hat: 'cardinale', eyes: '#d8fff0', weapon: 'pastorale', wg: '#5fe0c0', cape: '#145044', h: 2 }, hp: 900, d: 25, sp: 4.6, rg: 15, w: 0.8, cd: 1.2, xp: 420, r: 1, c: '#5fe0c0', fl: 1, pat: ['ritardo', 'volley', 'blink', 'spiral', 'ritardo', 'clock'], mosse: { volley: 'Marche da bollo', blink: 'Avanti di un’ora', spiral: 'Fuso orario', clock: 'Le due sono le tre' } },
  lunedi: { n: 'Il Lunedì', ph: 'Altri cinque minuti', recupera: 0.15, boss: 1, m: { mod: 'cavaliere_nero', vernice: '#8fa0c4', scala: 2.3, coat: '#5a6480', hair: '#2a2e3a', trim: '#cfe0ff', metal: '#8a94a8', plate: 1, pauldron: 1, hat: 'cimiero', cape: '#3a4258', weapon: 'spadone', wc: '#dfe8ff', wg: '#9fc0ff', eyes: '#ffffff', orologio: 1, rings: 1, bulk: 1.25, h: 2.4 }, hp: 1500, d: 28, sp: 4.4, rg: 5, w: 0.75, cd: 1, xp: 900, r: 1.4, c: '#9fb4d8', pat: ['posta', 'riunione', 'sveglia', 'charge', 'ritardo', 'spin', 'rain', 'clock'], mosse: { charge: 'Scadenza immediata', ritardo: 'Il treno è in ritardo', spin: 'Giro di telefonate', rain: 'Pioggia, naturalmente', clock: 'Timbrare il cartellino', furia: 'Settimana intera' } },
  drago_antico: { n: 'Il Drago Antico', ph: 'Adesso è sveglio davvero', boss: 1, m: { kind: 'dragon', mod: 'b_drago_antico', coat: '#5d6b45', trim: '#33402c', luce: '#ffb63a', h: 3.1 }, hp: 1750, d: 29, sp: 3.6, rg: 6, w: 0.8, cd: 1.1, xp: 1200, r: 2.9, c: '#ffb63a', pat: ['ruggito', 'breath', 'spin', 'gelo', 'rain', 'charge', 'clock', 'slam'], mosse: { ruggito: 'Ruggito antico', breath: 'Fuoco di prima del fuoco', spin: 'Colpo di coda', rain: 'Pioggia di massi', charge: 'La collina che salta', clock: 'Prima delle ore', slam: 'Zampata', furia: 'Risveglio completo' } },
  /* dopo il Lunedi': le faccende di chi si e' appena sposato */
  conto: { n: 'Il Conto', ph: 'Servizio e coperto non inclusi', boss: 1, m: { kind: 'cassa', coat: '#7a1f34', trim: '#c9973a', eyes: '#7affa0', h: 1.45 }, hp: 1200, d: 30, sp: 4, rg: 5, w: 0.8, cd: 1.2, xp: 620, r: 1.5, c: '#ffd45a', pat: ['mora', 'volley', 'coperto', 'mora', 'charge', 'clock'], mosse: { volley: 'Pioggia di monetine', charge: 'Firmi qui, qui e qui', clock: 'Chiusura di cassa', furia: 'IVA inclusa' } },
  trasloco: { n: 'Il Trasloco', ph: 'Mancava ancora la cantina', boss: 1, m: { kind: 'trasloco', coat: '#c39a62', trim: '#d9c08a', eyes: '#ff8a3a', h: 1.5 }, hp: 1400, d: 32, sp: 3.2, rg: 5, w: 0.9, cd: 1.3, xp: 660, r: 1.6, c: '#e0b070', pat: ['imballa', 'slam', 'rain', 'charge', 'imballa', 'scale', 'spin'], mosse: { slam: 'Piano, che è fragile', rain: 'Cadono gli scatoloni', charge: 'Di qui non passa', spin: 'Giratelo di lato', furia: 'Quinto piano senza ascensore' } },
  bouquet: { n: 'Il Bouquet', ph: 'Fiorisce tutto insieme', boss: 1, m: { kind: 'bouquet', coat: '#d8344e', trim: '#ff8aa0', eyes: '#3affa0', h: 1.5 }, hp: 1300, d: 31, sp: 3.6, rg: 9, w: 0.8, cd: 1.2, xp: 700, r: 1.5, shot: '#ff9ab4', c: '#ff7a9a', pat: ['radici', 'polline', 'volley', 'lines', 'radici', 'breath', 'spiral'], mosse: { volley: 'Spine d’amore', lines: 'Radici nella terra', breath: 'Profumo soffocante', spiral: 'Lancio del bouquet', furia: 'La prossima sei tu' } },
  /* seduto fuori dal Caffè Lucioni (js/heymama.js): vita e colpi li decide la forza della squadra. grida: quello che dice a ogni colpo semplice */
  hey_mama: { n: 'Hey Mama', ph: 'Hey… mama!', boss: 1, tenace: 0.2, m: { mod: 'hey_mama', skin: '#dba484', coat: '#26262d', trim: '#c4c9d2', hair: '#2a1f1a', hs: 'calvo', eyes: '#4a3222', pants: '#25242a', h: 1 }, hp: 700, d: 22, sp: 5, rg: 3, w: 0.6, cd: 1.2, xp: 260, r: 0.6, c: '#ff5a7a', pat: ['urlo', 'testata', 'slam', 'coperto', 'spin', 'clock'], grida: ['Hey', 'Mama', 'Hey mama', 'O mama', 'Hey hey', 'Mama mama'], mosse: { urlo: 'Hey hey hey!', testata: 'Hey, mama!', slam: 'O mama!', coperto: 'Mama mama mama', spin: 'O hey mama', clock: 'Heeey… mama', furia: 'HEY MAMA!' } },
  /* al tavolino di fronte (js/antonello.js): fuma, sputacchia, inciampa. Vuole una Coca-Cola */
  antonello: { n: 'Antonello', ph: 'COCA-COLA!', boss: 1, tenace: 0.2, m: { mod: 'antonello', skin: '#d9a88a', coat: '#2a6ae0', trim: '#e0342c', hair: '#a8a298', eyes: '#5a4632', gobbo: 1, sigaretta: 1, h: 1 }, hp: 700, d: 22, sp: 5, rg: 3, w: 0.6, cd: 1.2, xp: 260, r: 0.6, c: '#c8ccd4', pat: ['fumata', 'sputo', 'inciampo', 'tosse', 'cicca', 'clock'], grida: ['Coca-Cola', 'Coca-Cola!', 'Coca… Cola', 'Coca-Cola, Coca-Cola'], mosse: { fumata: 'Nuvola di fumo', sputo: 'Parla e sputacchia', inciampo: 'Inciampa nei lacci', tosse: 'Tosse da due pacchetti', cicca: 'Cicca accesa', clock: 'L’ultimo tiro', furia: 'COCA-COLAAA!' } },
  // le bestie d'ambra: quello che la Weapon perde per strada
  amb_lupo: { n: 'Lupo d’Ambra', m: { mod: 'b_lupo', vernice: '#ffa52e', kind: 'wolf', coat: '#e8a040', trim: '#8a4a14', eyes: '#fff0a0', h: 1.15 }, hp: 74, d: 15, sp: 6.2, rg: 2.2, w: 0.45, cd: 1.6, xp: 40, dash: 1, c: '#ffb03a' },
  amb_serpe: { n: 'Serpe d’Ambra', m: { mod: 'b_serpe', vernice: '#ffa52e', kind: 'snake', coat: '#e8a040', trim: '#ffe0a0', h: 1.3 }, hp: 82, d: 15, sp: 4.2, rg: 2.7, w: 0.5, cd: 1.7, xp: 42, r: 0.7, dash: 1, c: '#ffb03a' },
  amb_viverna: { n: 'Viverna d’Ambra', m: { mod: 'b_viverna', vernice: '#ffa52e', kind: 'wyvern', coat: '#e8a040', trim: '#8a4a14', eyes: '#fff0a0', ala: ['#ffc060', '#d88a2a'], h: 1.05 }, hp: 90, d: 17, sp: 5, rg: 3, w: 0.6, cd: 1.8, xp: 46, r: 0.85, dash: 1, fl: 1, c: '#ffb03a' },
  scheggia: { n: 'Scheggia d’Ambra', m: { mod: 'b_spettro', vernice: '#ffa52e', ghost: 1, coat: '#e8a040', trim: '#ffe0a0', hat: 'cappuccio', eyes: '#fff0a0' }, hp: 62, d: 14, sp: 3.8, rg: 9, w: 0.6, cd: 1.8, xp: 30, fl: 1, shot: '#ffb03a', c: '#ffb03a' },
  /* l'ultima: tre fasi, un guscio d'ambra e una pelle che cambia punto debole.
     soglie: quando cambia fase; pats: la sequenza di ogni fase; guscio: barriera a ogni cambio; tenace: nessun colpo la porta in fin di vita da solo; quadro: quanta se ne inquadra */
  ambra: { n: 'Ambra Weapon', ph: ['Il guscio d’ambra si richiude', 'La lancetta passa le dodici'], boss: 1, soglie: [0.66, 0.33], guscio: 0.07, tenace: 0.12, quadro: 1.2, m: { kind: 'arma', coat: '#4a3a34', trim: '#2a2426', glowC: '#ff7a10', eyes: '#ffd24a', h: 3.5 }, hp: 2600, d: 33, sp: 4.4, rg: 7, w: 1, cd: 1, xp: 2400, r: 3, c: '#ffa52e', pat: ['muta', 'slam', 'raggio_a', 'volley', 'spin'], pats: [null, ['muta', 'resina', 'summon', 'lines', 'raggio_a', 'spiral'], ['muta', 'tredici', 'slam', 'resina', 'breath', 'spin']], sum: 'scheggia', mosse: { slam: 'Passo del colosso', volley: 'Schegge d’ambra', spin: 'Colpo di coda', lines: 'Faglia', spiral: 'Orbita dorata', breath: 'Soffio del meriggio', summon: 'L’ambra si stacca', furia: 'Peso del tempo' } },
  boss_eterna: { n: 'Eterna, Strega del Tempo', boss: 1, m: { mod: 'eterna', scala: 1.2, coat: '#3a1a5a', trim: '#f1c40f', skirt: 0.84, fem: 1, hair: '#d8d0ea', hs: 'lunghi', skin: '#d8c8dc', eyes: '#ffd86a', hat: 'strega', cape: '#1a0b2a', weapon: 'clessidra', wg: '#ffd86a', orologio: 1, h: 1.35, bulk: 0.95 }, hp: 700, d: 26, sp: 3.6, rg: 14, w: 0.7, cd: 1.1, xp: 200, r: 0.8, c: '#c08aff', fl: 1, float: 1, pat: ['clock', 'volley', 'blink', 'spiral', 'rain', 'summon'], sum: 'anima' },
  boss_eterna2: { n: 'Eterna Scatenata', ph: 'Compressione del Tempo', boss: 1, m: { mod: 'eterna_rossa', scala: 1.85, coat: '#8a1a30', trim: '#ffd86a', skirt: 0.86, fem: 1, hair: '#f4ecff', hs: 'lunghi', skin: '#e0c8d8', eyes: '#85e1ff', hat: 'strega', cape: '#2a0b1c', weapon: 'falce', wc: '#85c1e9', wg: '#85c1e9', orologio: 1, rings: 1, h: 2.1, bulk: 0.95 }, hp: 820, d: 28, sp: 4, rg: 6, w: 0.75, cd: 1, xp: 0, r: 1.1, c: '#ff6a9a', fl: 1, float: 1, pat: ['clock', 'charge', 'spiral', 'slam', 'rain', 'blink', 'spin', 'volley'] },
};
// Gruppi per luogo, dai mostri originali di ciascuna zona.
export const GROUPS = {
  varese: { r: ['ratto', 'ratto'], A: ['lumacone', 'lumacone', 'corvo'], B: ['corvo', 'ratto', 'lumacone', 'corvo'], elite: ['lumacone', 'Re dei Lumaconi'] },
  vedano: { r: ['lupo', 'lupo'], A: ['lupo', 'bandito', 'bandito'], B: ['fungo', 'lupo', 'fungo', 'lupo'], elite: ['lupo', 'Il Capobranco'] },
  castiglione: { r: ['serpe'], A: ['spettro', 'serpe', 'spettro'], B: ['gargoyle', 'spettro', 'spettro', 'serpe'], elite: ['gargoyle', 'Il Doccione Maggiore'] },
  jerago: { r: ['cinghiale'], A: ['cinghiale', 'cinghiale', 'arpia'], B: ['cavaliere', 'arpia', 'cavaliere', 'cinghiale'], elite: ['cinghiale', 'Zanna di Ferro'] },
  gallarate: { r: ['volpe_latta', 'tarma'], A: ['tarma', 'volpe_latta', 'tarma'], B: ['spoletta', 'tarma', 'spoletta', 'volpe_latta'], elite: ['spoletta', 'La Gran Spola'] },
  samarate: { r: ['vespa', 'vespa'], A: ['automa', 'vespa', 'vespa'], B: ['automa', 'falco_acciaio', 'falco_acciaio', 'automa'], elite: ['automa', 'Il Caporeparto'] },
  sacromonte: { r: ['chimera'], A: ['guardiano', 'anima', 'anima'], B: ['chimera', 'guardiano', 'anima', 'chimera'], elite: ['chimera', 'La Prima Chimera'] },
};
