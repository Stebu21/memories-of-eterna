// Il combattimento a turni in numeri e parole: arti, stati, debolezze, modalità "tutto per tutto", combo, mosse dei nemici.
// b bersaglio: uno, tutti, caso (a caso fra i nemici), amico, amici, se
// m forza di ogni colpo, t istanti in cui i colpi arrivano, cura parte dei PV, st stati [nome, turni, probabilità], costo peso sul turno (100 = normale)

export const STATI = {
  lento: ['Lento', '#8ab4ff', 'agisce più di rado'],
  svelto: ['Svelto', '#8affea', 'agisce più spesso'],
  fermo: ['Fermo', '#e8ecff', 'salta il turno'],
  sonno: ['Sonno', '#d8a0ff', 'dorme finché non viene colpito'],
  brucia: ['Brucia', '#ff8a3a', 'perde PV a ogni turno'],
  veleno: ['Veleno', '#9fe07a', 'perde PV a ogni turno'],
  rotto: ['Corazza rotta', '#ffb04a', 'subisce più danni'],
  preda: ['Preda', '#c8f08a', 'i colpi critici fioccano'],
  cieco: ['Accecato', '#fff0a0', 'manca metà dei colpi'],
  debole: ['Debole', '#b89a9a', 'colpisce più piano'],
  forza: ['Forza', '#ff9a6a', 'colpisce più forte'],
  rigen: ['Rigenera', '#9aff9a', 'recupera PV a ogni turno'],
  mira: ['Nel mirino', '#ffc890', 'attira i colpi dei nemici'],
  rospo: ['Rospo', '#b4f070', 'colpisce pianissimo e subisce più danni'],
  nove: ['Nove Vite', '#c8f08a', 'non può cadere, e i gatti rispondono'],
  promessa: ['Promessa', '#ffe07a', 'non può cadere'],
  zona: ['Zona Rossa', '#5ae0ff', 'prende i colpi di tutti'],
  speranza: ['Ultima Speranza', '#c8b0ff', 'più forte, veloce e resistente finché Ste è in piedi'],
};
// di che cosa e' fatto il colpo di ciascuno, e di che cosa hanno paura loro
export const TIPI = { ore: 'Ore', lama: 'Lama', freccia: 'Frecce', scoppio: 'Scoppi', fuoco: 'Fuoco', luce: 'Luce', sogno: 'Sogni', incanto: 'Incanti' };
export const DEBOLE = {
  lumacone: ['fuoco', 'scoppio'], corvo: ['freccia', 'ore'], ratto: ['lama', 'scoppio'], lupo: ['freccia', 'ore'], fungo: ['fuoco', 'lama', 'incanto'], bandito: ['lama', 'scoppio', 'incanto'],
  spettro: ['ore', 'luce', 'incanto'], gargoyle: ['scoppio', 'fuoco'], serpe: ['lama', 'freccia'], cavaliere: ['scoppio', 'ore', 'incanto'], arpia: ['freccia', 'sogno'], cinghiale: ['freccia', 'lama'],
  tarma: ['fuoco', 'luce'], spoletta: ['lama', 'fuoco'], volpe_latta: ['scoppio', 'ore', 'incanto'], automa: ['scoppio', 'sogno'], falco_acciaio: ['freccia', 'scoppio'], vespa: ['fuoco', 'freccia', 'incanto'],
  guardiano: ['scoppio', 'lama'], anima: ['luce', 'ore'], chimera: ['luce', 'sogno', 'incanto'],
  mez_fungo: ['fuoco', 'lama', 'incanto'], mez_campanaro: ['luce', 'ore', 'freccia'], mez_arpia: ['freccia', 'sogno', 'scoppio'], mez_falena: ['fuoco', 'luce', 'lama'], mez_pressa: ['scoppio', 'incanto', 'lama'], mez_ombra: ['luce', 'sogno', 'incanto'],
  ora_buca: ['scoppio', 'sogno'], ora_punta: ['ore', 'incanto', 'freccia'], ora_legale: ['luce', 'scoppio'], lunedi: ['fuoco', 'sogno', 'luce'], drago_antico: ['freccia', 'incanto'],
  conto: ['lama', 'incanto', 'scoppio'], trasloco: ['fuoco', 'lama'], bouquet: ['fuoco', 'freccia', 'ore'], scheggia: ['scoppio', 'luce', 'lama'], amb_lupo: ['freccia', 'scoppio'], amb_serpe: ['lama', 'fuoco'], amb_viverna: ['luce', 'freccia'],
  // la Ambra Weapon cambia pelle: questi valgono solo finche' non l'ha fatto la prima volta
  ambra: ['scoppio', 'luce'],
  hey_mama: ['freccia', 'luce', 'scoppio'],
  antonello: ['ore', 'incanto', 'lama'],
  boss_golem: ['scoppio', 'ore'], boss_cardinale: ['luce', 'freccia'], boss_cavaliere: ['lama', 'sogno'], boss_spirito: ['freccia', 'fuoco'], boss_bisonte: ['sogno', 'scoppio'], boss_drago_acciaio: ['freccia', 'fuoco', 'incanto'], boss_eterna: ['luce', 'lama'], boss_eterna2: ['sogno', 'scoppio', 'incanto'],
};

export const ARTI = {
  ora_blu: { b: 'tutti', m: 0.5, t: [0.5, 1.3], st: [['lento', 2, 1]] },
  ora_rossa: { b: 'uno', m: 2.3, t: [0.34], spinta: 45 },
  istante: { b: 'tutti', m: 0.4, t: [0.4], st: [['fermo', 1, 0.85]], scudo: 0.16 },
  crepuscolo: { b: 'tutti', m: 2.5, t: [0.85], fine: 0.8 },
  iaijutsu: { b: 'uno', m: 1.9, t: [0.26], crit: 35, costo: 65 },
  vento: { b: 'tutti', m: 1.1, t: [0.45] },
  danza: { b: 'caso', m: 0.8, t: [0.2, 0.42, 0.64, 0.86, 1.08], crit: 12 },
  sisma: { b: 'tutti', m: 1.5, t: [0.6], st: [['fermo', 1, 0.45]] },
  scintille: { b: 'tutti', m: 0.8, t: [0.5], st: [['brucia', 3, 1]] },
  scudo: { b: 'amici', scudo: 0.28, t: [0.4], mio: [['mira', 2]] },
  maglio: { b: 'uno', m: 2.6, t: [0.42], st: [['fermo', 1, 0.5]], costo: 120, cade: 1 },
  colata: { b: 'tutti', m: 1.6, t: [0.6], st: [['brucia', 4, 1]], fine: 0.7 },
  raffica: { b: 'caso', m: 0.58, t: [0.4, 0.52, 0.64, 0.76, 0.88] },
  agguato: { b: 'uno', m: 0.7, t: [0.44, 0.6], st: [['preda', 3, 1]] },
  pioggia: { b: 'tutti', m: 0.5, t: [0.7, 1.1, 1.5], st: [['lento', 2, 0.5]] },
  fusa: { b: 'amici', cura: 0.26, t: [0.5], amici: [['rigen', 3]] },
  cura: { b: 'amico', cura: 0.6, t: [0.45], pulisce: 1, costo: 80 },
  raggio: { b: 'uno', m: 1.8, t: [0.35], st: [['cieco', 2, 0.6]] },
  cerchio: { b: 'amici', cura: 0.32, t: [0.5], amici: [['rigen', 3]] },
  giudizio: { b: 'tutti', m: 2.3, t: [0.95], fine: 0.6 },
  granata: { b: 'tutti', m: 0.85, t: [0.46], st: [['fermo', 1, 0.3]] },
  mine: { b: 'tutti', m: 0, t: [0.5], mine: 5 },
  carica: { b: 'uno', m: 1.9, t: [0.55], st: [['rotto', 3, 1]] },
  ponte: { b: 'tutti', m: 2.2, t: [0.68], st: [['fermo', 1, 0.35]], fine: 1.1 },
  sonno: { b: 'tutti', m: 0, t: [0.4], st: [['sonno', 2, 0.8]] },
  rugiada: { b: 'amici', cura: 0.24, pm: 14, t: [0.45] },
  petali: { b: 'tutti', m: 0.38, t: [0.5, 0.95, 1.4, 1.85], st: [['lento', 2, 0.4]] },
  onda: { b: 'tutti', m: 2.2, t: [0.75], fine: 0.7 },
  rospo: { b: 'uno', m: 1, t: [0.5], st: [['rospo', 2, 1]], fine: 0.6 },
  calderone: { b: 'amici', cura: 0.24, t: [0.7], amici: [['forza', 3]] },
  spugna: { b: 'uno', m: 1.35, t: [0.56], st: [['fermo', 1, 0.55], ['rotto', 2, 1]], crit: 10, fine: 0.6 },
  fatuo: { b: 'tutti', m: 1.1, t: [0.75], st: [['brucia', 3, 0.8]] },
  lunarossa: { b: 'tutti', m: 2.35, t: [1.15], fine: 0.7 },

  /* ---------- Arti estreme: solo in modalità "tutto per tutto", una volta per battaglia ---------- */
  ultima_speranza: { b: 'amici', cura: 1, rialza: 1, t: [1], amici: [['speranza', 99]], prezzo: 'uno', pulisce: 1, fine: 0.9 },
  fine_tempo: { b: 'tutti', m: 4, t: [0.5], st: [['fermo', 1, 1]], spinta: 60, fine: 0.8 },
  tsurugi: { b: 'caso', m: 0.66, t: [0.2, 0.33, 0.46, 0.59, 0.72, 0.85, 0.98, 1.11, 1.24, 1.37, 1.5, 1.7], crit: 20, fine: 0.7 },
  // chi ci arriva con la concentrazione deve prima tenere il Bankai per due turni; chi e' allo stremo no
  squarcia_mondi: { b: 'uno', aUno: 1, t: [1.3], prezzo: 'pm', attesa: 2, spinta: 20, fine: 1 },
  forgia: { b: 'tutti', m: 3.4, t: [0.5], scudo: 0.4, st: [['brucia', 3, 1]], fine: 0.7 },
  incudine: { b: 'uno', m: 2.4, perPM: 5.4, t: [0.5], prezzo: 'pm', cade: 1, fine: 0.6 },
  caccia: { b: 'tutti', m: 3.2, t: [0.75], amici: [['forza', 3]], fine: 0.7 },
  nove_vite: { b: 'se', t: [0.6], mio: [['nove', 3]], costo: 60 },
  mani: { b: 'amici', cura: 1, rialza: 1, pulisce: 1, t: [0.7], fine: 0.7 },
  giuramento: { b: 'tutti', ferite: 1, t: [0.95], fine: 0.7 },
  demolizione: { b: 'tutti', m: 1.8, t: [0.6, 1.05], st: [['rotto', 3, 1]], fine: 0.7 },
  zona_rossa: { b: 'se', t: [0.7], prezzo: 'pm', mio: [['zona', 3]], costo: 60 },
  regno: { b: 'tutti', m: 2.6, t: [0.6], st: [['sonno', 2, 1]], curaA: 0.35, fine: 0.7 },
  motore_fuso: { b: 'amici', t: [0.6], amici: [['svelto', 3]], pm: 20, subito: 1, dopo: 'fermo' },
  sabba: { b: 'caso', m: 0.5, t: Array.from({ length: 13 }, (_, i) => 0.62 + i * 0.1), fine: 0.7 },
  promessa: { b: 'amici', t: [0.7], prezzo: 'pv', amici: [['promessa', 3]], fine: 0.5 },

  /* ---------- Le arti delle armi finali (js/armi.js): una volta per battaglia, senza PM, a chi ha l'arma ---------- */
  mezzanotte: { b: 'tutti', m: 7.4, t: [2.15], st: [['fermo', 2, 1]], spinta: 90, crit: 20, fine: 1.1 },
  mille_tagli: { b: 'uno', segue: 1, m: 0.62, t: Array.from({ length: 20 }, (_, i) => 0.95 + i * 0.085 + (i === 19 ? 0.35 : 0)), crit: 55, fine: 1 },
  calata_sole: { b: 'uno', m: 12, t: [2.1], st: [['rotto', 4, 1], ['brucia', 4, 1]], scudo: 0.6, crit: 25, fine: 1.1 },
  cento_gatti: { b: 'tutti', m: 1.35, t: [0.9, 1.25, 1.6, 1.95, 2.3, 2.75], st: [['preda', 3, 1]], crit: 15, fine: 0.9 },
  alba_tutti: { b: 'tutti', m: 4.6, t: [1.5], rialza: 1, curaA: 1, pulisce: 1, amici: [['promessa', 2], ['rigen', 3]], mio: [['promessa', 2]], st: [['cieco', 2, 0.7]], fine: 1.1 },
  punto_esatto: { b: 'tutti', m: 3.6, t: [1.9, 2.4], crit: 100, st: [['rotto', 4, 1]], fine: 1 },
  rimonta: { b: 'amici', cura: 0.35, t: [1.5], colma: 1, subito: 1, pulisce: 1, amici: [['svelto', 3], ['forza', 3]], mio: [['svelto', 3]], costo: 50, fine: 0.8 },
  eclissi: { b: 'tutti', m: 7, t: [2.2], curaA: 0.6, st: [['debole', 3, 1], ['brucia', 3, 1]], fine: 1.1 },
};

// "Tutto per tutto": +25% ai danni fatti, +15% a quelli subiti, e due arti estreme.
// Ci si arriva con un terzo della vita o meno, e allora dura fino alla fine;
// oppure spendendo un turno in Concentrazione Massima, e allora dura DURATA turni.
export const SOGLIA = 1 / 3;
export const DURATA = 4;
export const CONCENTRA = ['Concentrazione Massima', 'Un turno fermi, a occhi chiusi. Dal prossimo si può entrare in'];
export const MODI = {
  ste: {
    n: 'Ora Zero', d: 'Il tempo sta per finire. Bene: di quello che resta, decide lui.',
    arti: [
      ['ultima_speranza', 'Ultima Speranza', 'I PV e i PM di Ste scendono a 1. I compagni a terra si rialzano, tutti tornano in piena forza e, finché Ste resta in piedi, sono più forti, più veloci e più resistenti.'],
      ['fine_tempo', 'Fine del Tempo', 'Ste alza una mano. Le ore si fermano a guardare: danni enormi a tutti, e nessuno si muove.'],
    ],
  },
  riki: {
    n: 'Bankai', d: 'La spada dice il suo vero nome. Riki lo sapeva già.',
    arti: [
      ['squarcia_mondi', 'Squarcia Mondi', 'Un taglio solo, e tutti i PM. Quello che c’è dietro il nemico si apre in due: al nemico resta 1 PV.'],
      ['tsurugi', 'Tsurugi dell’Eclissi', 'Dodici tagli prima che il fodero tocchi terra.'],
    ],
  },
  pasq: {
    n: 'Fornace Viva', d: 'Il ferro si piega quando è rosso. Lui, neanche allora.',
    arti: [
      ['incudine', 'Tutto sull’Incudine', 'Dà fondo a tutti i PM in un colpo solo: più ne ha, più forte batte.'],
      ['forgia', 'Forgia Ardente', 'Accende la forgia nel cuore della battaglia: brucia i nemici e corazza la squadra.'],
    ],
  },
  fabri: {
    n: 'Istinto del Branco', d: 'Con le spalle al muro si caccia meglio. Chiedere a Gin e Whiskey.',
    arti: [
      ['nove_vite', 'Nove Vite', 'I gatti gliene prestano qualcuna: per tre turni Fabri non può cadere, e a ogni colpo che riceve Gin e Whiskey rispondono.'],
      ['caccia', 'Caccia Grossa', 'Gin a sinistra, Whiskey a destra, frecce dappertutto. Poi la squadra colpisce più forte.'],
    ],
  },
  elly: {
    n: 'Codice Rosso', d: 'In corsia lo sanno: quando Elly smette di sorridere, si corre.',
    arti: [
      ['mani', 'Mani della Guaritrice', 'Rialza chi è a terra e riporta tutti in piena forza.'],
      ['giuramento', 'Giuramento Infranto', 'Tutte le ferite della squadra tornano a chi le ha fatte. Con gli interessi.'],
    ],
  },
  mirko: {
    n: 'Protocollo Rosso', d: 'Il piano B era il piano A. Questo è il piano rosso.',
    arti: [
      ['zona_rossa', 'Zona Rossa', 'Tutti i PM in una barriera: per tre turni prende lui i colpi di tutti. Quando si spegne, restituisce il doppio di quello che ha assorbito.'],
      ['demolizione', 'Grande Demolizione', 'Conta all’indietro da tre. Al due sono già tutti a terra, con la corazza a pezzi.'],
    ],
  },
  vero: {
    n: 'Fuori Giri', d: 'La lancetta è sul rosso. Lei preme ancora.',
    arti: [
      ['motore_fuso', 'Motore Fuso', 'Tutti i compagni agiscono subito, più svelti e con PM freschi. Poi Vero resta ferma un turno.'],
      ['regno', 'Regno delle Fate', 'Il nemico non trova più l’uscita: danni, sonno profondo, e un po’ di ristoro per la squadra.'],
    ],
  },
  sofy: {
    n: 'Ora delle Streghe', d: 'Tredici rintocchi, invece di dodici. Il tredicesimo è suo.',
    arti: [
      ['promessa', 'Promessa', 'I PV di Sofia scendono a 1. Per tre turni nessun compagno può cadere: una promessa è una promessa.'],
      ['sabba', 'Gran Sabba', 'Fischia una volta sola, e dal cielo scendono tredici scope in picchiata.'],
    ],
  },
};

/* ---------- Combo: due amici, una mossa. Consumano l'Intesa e il turno di tutti e due ---------- */
export const COMBO = [
  { h: ['ste', 'riki'], id: 'taglio_istante', n: 'Il Taglio Prima del Taglio', d: 'Ste ferma l’istante, Riki ci cammina dentro: otto tagli già dati.', b: 'caso', m: 0.95, t: [0.9, 1, 1.1, 1.2, 1.3, 1.4, 1.5, 1.6], crit: 20 },
  { h: ['ste', 'fabri'], id: 'frecce_domani', n: 'Frecce di Domani', d: 'Fabri scocca oggi, Ste le fa arrivare tutte adesso.', b: 'tutti', m: 1.1, t: [0.9, 1.25, 1.6], st: [['lento', 3, 1]] },
  { h: ['ste', 'mirko'], id: 'tre_notti', n: 'Tre Notti in Laboratorio', d: 'Coordinate di Mirk, ore di Ste: come all’università, ma esplode.', b: 'tutti', m: 1.65, t: [1, 1.5], st: [['rotto', 3, 1]] },
  { h: ['riki', 'fabri'], id: 'tramontana', n: 'Tramontana', d: 'La lama alza il vento, il vento porta le frecce.', b: 'tutti', m: 1.5, t: [0.7, 1.2], st: [['preda', 3, 1]] },
  { h: ['riki', 'mirko'], id: 'tolleranza_zero', n: 'Tolleranza Zero', d: 'Il laser di Mirk segna il punto. Riki non sbaglia di un decimo.', b: 'uno', m: 5, t: [1.15], crit: 60, st: [['rotto', 3, 1]] },
  { h: ['fabri', 'mirko'], id: 'testata', n: 'Frecce con Testata', d: 'Mirk ha modificato le frecce. Fabri preferisce non sapere come.', b: 'caso', m: 1.05, t: [0.7, 0.85, 1, 1.15, 1.3, 1.45], st: [['fermo', 1, 0.3]] },
  { h: ['ste', 'sofy'], id: 'promessi', n: 'Promessi Sposi', d: 'Il viola di lui, il verde di lei, e una promessa sola: chi è contro brucia, chi è con loro guarisce.', b: 'tutti', m: 2.8, t: [1.15], curaA: 0.4 },
  { h: ['fabri', 'elly'], id: 'per_edo', n: 'Per Edo', d: 'Dallo zainetto di Elly un bambino alza il suo drago all’uncinetto. Non si perde.', b: 'amici', cura: 0.6, t: [0.9], pulisce: 1, amici: [['forza', 4], ['rigen', 3]] },
  { h: ['mirko', 'vero'], id: 'passa_bisonte', n: 'Passa il Bisonte', d: 'Marito e moglie, una chiave inglese, un carro attrezzi. Strada libera.', b: 'tutti', m: 3, t: [1.35], st: [['fermo', 1, 0.5]], si: f => f.bisonte_ok, manca: 'Il Bisonte non è ancora dei vostri' },
  { h: ['riki', 'pasq'], id: 'acciaio', n: 'Acciaio Temprato', d: 'Pasq arroventa la katana, Riki la raffredda sul nemico.', b: 'uno', m: 4.4, t: [1.15], st: [['brucia', 4, 1]] },
  { h: ['ste', 'pasq'], id: 'meteora', n: 'Meteora di Castiglione', d: 'Un’ascia lanciata in cielo ieri, che cade adesso.', b: 'tutti', m: 2.8, t: [1.2], st: [['brucia', 3, 1]] },
  { h: ['pasq', 'mirko'], id: 'cantiere', n: 'Cantiere Aperto', d: 'Uno batte, l’altro progetta: la squadra è al riparo.', b: 'amici', scudo: 0.55, t: [0.9], amici: [['forza', 3]] },
  { h: ['elly', 'vero'], id: 'pronto_soccorso', n: 'Pronto Soccorso', d: 'Bende, polvere di fata e olio motore. Rialza chiunque.', b: 'amici', cura: 0.55, rialza: 0.55, pulisce: 1, t: [0.9] },
  { h: ['vero', 'sofy'], id: 'girotondo', n: 'La Fata e la Strega', d: 'Una mette la polvere, l’altra la formula. I nemici non sanno da chi scappare, e intanto si addormentano.', b: 'tutti', m: 1.9, t: [1], st: [['sonno', 2, 0.9], ['cieco', 3, 1]] },
  { h: ['ste', 'riki', 'fabri', 'mirko'], id: 'compagni', n: 'Compagni di Tante Avventure', d: 'Tutti e quattro. Come sempre.', b: 'tutti', m: 1.9, t: [1.1, 1.7, 2.3, 3.1], intesa: 100, spinta: 50, st: [['rotto', 3, 1]], curaA: 0.25, fine: 0.9 },
];
export const INTESA = 50;

/* ---------- Nemici ---------- */
// una mossa a testa oltre al colpo normale
export const MOSSE = {
  lumacone: ['Bava', { b: 'uno', m: 0.7, st: [['lento', 2, 1]] }],
  corvo: ['Picchiata', { b: 'uno', m: 1.4 }],
  ratto: ['Morso sporco', { b: 'uno', m: 0.9, st: [['veleno', 3, 0.7]] }],
  lupo: ['Azzannata', { b: 'uno', m: 1.35 }],
  fungo: ['Spore', { b: 'tutti', m: 0.45, st: [['veleno', 3, 0.5]] }],
  bandito: ['Colpo basso', { b: 'uno', m: 1, st: [['debole', 2, 1]] }],
  spettro: ['Tocco gelido', { b: 'uno', m: 1, st: [['lento', 2, 1]] }],
  gargoyle: ['Schianto', { b: 'tutti', m: 0.65 }],
  serpe: ['Morso velenoso', { b: 'uno', m: 1, st: [['veleno', 3, 1]] }],
  cavaliere: ['Fendente', { b: 'uno', m: 1.5 }],
  arpia: ['Strido', { b: 'tutti', m: 0.45, st: [['debole', 2, 0.5]] }],
  cinghiale: ['Carica', { b: 'uno', m: 1.55 }],
  tarma: ['Polvere d’ali', { b: 'uno', m: 0.5, st: [['sonno', 1, 0.75]] }],
  spoletta: ['Filo teso', { b: 'uno', m: 0.9, st: [['lento', 2, 1]] }],
  volpe_latta: ['Scarica', { b: 'uno', m: 1.1, st: [['fermo', 1, 0.35]] }],
  automa: ['Pressa', { b: 'tutti', m: 0.7 }],
  falco_acciaio: ['Picchiata', { b: 'uno', m: 1.5 }],
  vespa: ['Pungiglione', { b: 'uno', m: 1, st: [['veleno', 3, 1]] }],
  guardiano: ['Frana', { b: 'tutti', m: 0.7 }],
  anima: ['Lamento', { b: 'tutti', m: 0.5, st: [['debole', 2, 0.6]] }],
  scheggia: ['Riflesso', { b: 'uno', m: 0.9, st: [['cieco', 2, 0.5]] }],
  amb_lupo: ['Morso d’ambra', { b: 'uno', m: 1.3, st: [['lento', 2, 0.7]] }],
  amb_serpe: ['Spire lucenti', { b: 'uno', m: 1, st: [['fermo', 1, 0.4]] }],
  amb_viverna: ['Vento dorato', { b: 'tutti', m: 0.65, st: [['lento', 2, 0.5]] }],
  chimera: ['Soffio del crepuscolo', { b: 'tutti', m: 0.7, st: [['brucia', 2, 0.6]] }],
};
// le mosse dei capi; carica = un turno per prepararla, e la squadra fa in tempo a difendersi
export const CAPI = {
  slam: ['Schianto', { b: 'tutti', m: 0.8 }],
  lines: ['Crepe nella terra', { b: 'tutti', m: 0.7 }],
  rain: ['Pioggia di schegge', { b: 'caso', m: 0.5, n: 5 }],
  volley: ['Raffica', { b: 'caso', m: 0.55, n: 4 }],
  spiral: ['Spirale', { b: 'tutti', m: 0.65, st: [['lento', 2, 0.4]] }],
  charge: ['Carica', { b: 'uno', m: 1.7 }],
  spin: ['Mulinello', { b: 'tutti', m: 0.75 }],
  clock: ['Dodici Rintocchi', { b: 'tutti', m: 1.7, st: [['lento', 2, 0.6]], carica: 1 }],
  breath: ['Soffio di fornace', { b: 'tutti', m: 1.55, st: [['brucia', 3, 0.7]], carica: 1 }],
  blink: ['Passo nel vuoto', { passo: 1 }],
  summon: ['Richiamo', { chiama: 1 }],
  furia: ['Colpo devastante', { b: 'tutti', m: 1.6, carica: 1 }],
  // le Ore Avanzate; fx: di quale altra mossa ha l'aspetto, ritardo: quanto fa slittare i turni della squadra
  vuoto: ['Buco nell’orario', { b: 'tutti', m: 0.6, st: [['cieco', 2, 0.4]], fx: 'slam' }],
  ritardo: ['Un’ora in meno', { b: 'tutti', m: 0.55, ritardo: 45, fx: 'clock' }],
  posta: ['Posta non letta', { b: 'caso', m: 0.42, n: 7, fx: 'volley' }],
  riunione: ['Riunione delle nove', { b: 'tutti', m: 0.4, st: [['sonno', 1, 0.45]], fx: 'spiral' }],
  ruggito: ['Ruggito', { b: 'tutti', m: 0.5, st: [['debole', 2, 0.6]], fx: 'slam', suono: 'ruggito' }],
  gelo: ['Respiro del ghiacciaio', { b: 'tutti', m: 0.75, st: [['lento', 2, 0.55]], fx: 'spiral' }],
  sveglia: ['La Sveglia', { b: 'tutti', m: 1.9, st: [['lento', 2, 0.6]], carica: 1, fx: 'clock' }],
  // le faccende di casa; cresce: ogni volta fa piu' male, imballa: barriera su di se', beve: si cura di una parte della sua vita
  mora: ['Interessi di mora', { b: 'tutti', m: 0.42, cresce: 0.16, fx: 'lines' }],
  coperto: ['Coperto e servizio', { b: 'caso', m: 0.5, n: 5, st: [['debole', 2, 0.5]] }],
  imballa: ['Pluriball', { imballa: 0.05 }],
  scale: ['Giù per le scale', { b: 'tutti', m: 1.6, st: [['rotto', 2, 0.6]], carica: 1, fx: 'furia' }],
  radici: ['Sete', { b: 'tutti', m: 0.45, beve: 0.035, fx: 'lines' }],
  polline: ['Polline', { b: 'tutti', m: 0.35, st: [['sonno', 1, 0.35], ['cieco', 2, 0.35]], fx: 'spiral' }],
  // Hey Mama: una testata e un urlo
  testata: ['Testata', { b: 'uno', m: 1.6, st: [['rotto', 2, 0.6]] }],
  urlo: ['Urlo', { b: 'tutti', m: 0.5, st: [['debole', 2, 0.5]], fx: 'spiral' }],
  // Antonello: fumo, sputacchi e lacci slacciati
  fumata: ['Nuvola di fumo', { b: 'tutti', m: 0.35, st: [['cieco', 2, 0.45]], fx: 'spiral' }],
  sputo: ['Sputacchi', { b: 'caso', m: 0.36, n: 6, st: [['lento', 2, 0.25]], fx: 'volley' }],
  inciampo: ['Inciampo', { b: 'uno', m: 1.5, st: [['rotto', 2, 0.5]], fx: 'charge' }],
  tosse: ['Tosse', { b: 'tutti', m: 0.5, st: [['debole', 2, 0.5]], fx: 'slam' }],
  cicca: ['Cicca accesa', { b: 'uno', m: 0.9, st: [['brucia', 3, 0.8]] }],
  // la Ambra Weapon; muta: cambia punto debole, carica: quanti turni di conto alla rovescia
  muta: ['Pelle d’ambra', { muta: 2 }],
  resina: ['Resina', { b: 'tutti', m: 0.5, ritardo: 35, st: [['lento', 2, 0.5]], fx: 'slam' }],
  raggio_a: ['Meridiana', { b: 'tutti', m: 1.45, st: [['brucia', 2, 0.6]], carica: 1, fx: 'meridiana' }],
  tredici: ['Tredicesima Ora', { b: 'tutti', m: 2.7, carica: 2, fx: 'tredici' }],
};
