// Il Giorno del Sì — la trama.
// Gli stessi luoghi, mostri e personaggi di The Menace of Eterna, ma con un altro motivo per partire:
// Ste deve sposare Sofia nella chiesa di Daverio, vicino a Villa Morotti; Eterna, dal Santuario del Sacro Monte,
// ha fermato il tempo alla vigilia delle nozze,
// e prima del giorno del Sì Ste vuole riunire i suoi amici e chiedere a Riki, Fabri e Gnagno di fargli da testimoni.
//
// NPC: id -> lista di varianti; vince la prima il cui "if" è soddisfatto.
//   if: { has:[flag...], not:[flag...] }
// Eventi: sequenze di passi eseguiti in ordine:
//   { d:[[nome,testo],...] }  dialogo
//   { flag:'x' }              imposta flag
//   { join:'id' }             personaggio si unisce
//   { battle:'monsterId' }    battaglia (sconfitta = game over)
//   { item:'id', qty:n }      oggetto ottenuto
//   { heal:true }             cura completa
//   { scene:'falo' } / { endScene:true }  sfondo disegnato per le scene (il falò di Samarate)
//   { ask:'testimoni' }       la scena interattiva in cui Ste chiede ai tre amici di fargli da testimoni
//   { warp:{map,x,y} }        cambio di mappa dentro un evento
//   { wedding:true }          cerimonia nuziale nella chiesa di Daverio
//   { ending:true }           titoli di coda
//   { away:['id'...], lead:'id' }  chi resta al PC: fuori squadra e non selezionabile; lead guida il gruppo
//   { back:true }             tornano tutti, con la formazione di prima
//   { quiz:{ q, options:[{ label, reply }], ok } }  domanda che si ripete finché la risposta è quella giusta
//   { pc:'prova'|'traccia' }  lo schermo del PC: la prima prova della mappa, poi la strada tracciata dal giocatore

export const NPCS = {
  // --- abitanti generici degli interni ---
  abitante: [
    { if:{ has:['testimoni_ok'] }, name:'Abitante',
      lines:['Dicono che a Daverio, nella chiesa vicino a Villa Morotti, ci sarà un matrimonio appena il tempo ripartirà. Io porto i confetti!'] },
    { if:{ has:['sigillo_alba'] }, name:'Abitante',
      lines:['Ho sentito che qualcuno sta radunando i Sigilli delle Ore. Per un matrimonio, pare. Romantico e pericoloso!'] },
    { name:'Abitante', lines:['Benvenuti! Oggi è di nuovo venerdì. Ieri era venerdì. Domani, scommetto, sarà venerdì.',
                              'Da quando i campanili battono sempre la stessa ora, il calendario della cucina non lo giro più.'] },
  ],
  abitante2: [
    { name:'Abitante', lines:['Una casa col camino acceso è il miglior rifugio quando le ore ballano.',
                              'Mia figlia doveva sposarsi a maggio. Con il tempo fermo, maggio non arriva più. Fate qualcosa, voi giovani!'] },
  ],
  bottegaio: [
    { name:'Bottegaio', lines:['Benvenuti nella mia bottega! Avvicinatevi al bancone per vedere la merce.',
                               'Confetti? Finiti. Con il tempo fermo la gente si sposa sempre domani, e domani non arriva.'] },
  ],
  oste: [
    { name:'Oste', lines:['Benvenuti! Un letto caldo e una zuppa migliore di quella di mia suocera. Avvicinatevi al bancone!'] },
  ],
  sacerdote: [
    { if:{ has:['testimoni_ok'] }, name:'Sacerdote',
      lines:['Avete già i testimoni? Benedetti ragazzi. Avvicinatevi all’altare: la luce vi ristorerà per la strada.'] },
    { name:'Sacerdote', lines:['Questo è un luogo di pace. Avvicinatevi all’altare e la luce vi ristorerà.',
                               'Ho tre matrimoni in agenda e nessun giorno per celebrarli. Che tempi, letteralmente.'] },
  ],
  rettore_cid: [
    { if:{ has:['sigillo_alba','sigillo_meriggio','sigillo_vespro','sigillo_notte'] }, name:'Rettore Cid',
      lines:['Avete i Quattro Sigilli e tutti i vostri amici. La barriera del Sacro Monte cederà.',
             'Io preparo la stola e vi aspetto a Daverio: quando il tempo ripartirà, celebro io. Andate, e che il tempo sia dalla vostra parte.'] },
    { if:{ has:['intro_done'] }, name:'Rettore Cid',
      lines:['I Sigilli delle Ore sono custoditi a Vedano, Castiglione, Jerago e Samarate.',
             'E lungo la strada, Ste, ritroverai i tuoi amici. Non ci si sposa senza testimoni.'] },
    { name:'Rettore Cid', lines:['...'] },
  ],
  accademia_bibliotecaria: [
    { name:'Bibliotecaria', lines:['Silenzio in biblioteca! ...Ah, Ste. Ho sentito: ti sposi! Auguri. I tomi sui Sigilli delle Ore sono spariti la notte in cui è arrivata Eterna.',
                                   'Guarda caso, è sparito anche il «Galateo del Matrimonio». Qualcuno, lassù, non ama le nozze.'] },
  ],
  accademia_allievo: [
    { name:'Allievo', lines:['A Vedano Olona la vecchia Chiesa del Lazzaretto si è svegliata: di notte la campana suona da sola, sempre la stessa ora. Brrr.'] },
  ],
  accademia_allieva: [
    { name:'Allieva', lines:['Ste! È vero che sposi Sofia, la fata di Samarate? Che bello! Io piango ai matrimoni. Anche a quelli degli altri.'] },
  ],
  varese_casa: [
    { name:'Cittadino', lines:['Una volta dal Sacro Monte si vedeva tutta la provincia. Ora c’è solo quella nube viola, e il campanile che batte sempre le sei.'] },
  ],
  varese_casa2: [
    { name:'Cittadina', lines:['Mio cugino abita a Samarate. Dice che una fata tiene a bada un drago d’acciaio alle officine. Una fata coi capelli rossi.'] },
  ],
  varese_giardiniere: [
    { name:'Giardiniere', lines:['Benvenuti ai Giardini Estensi! Persino con una strega in giro, i fiori vanno annaffiati.'] },
  ],
  varese_bimba: [
    { name:'Bimba', lines:['La mamma dice che se faccio i capricci arriva la Strega del Tempo e mi fa restare a venerdì per sempre!'] },
  ],
  varese_mercante: [
    { name:'Mercante', lines:['Frutta di stagione, stoffe di Gallarate, castagne del Campo dei Fiori!',
                              'Un abito da sposo? Ragazzo, con quella faccia da mago ti ci vuole il blu notte.'] },
  ],
  jerago_bambino: [
    { name:'Bambino', lines:['La fontana esprime i desideri! Io ho chiesto un drago. Il papà dice di chiedere che torni domenica, che è più utile.'] },
  ],
  samarate_nonna: [
    { name:'Nonna del parco', lines:['Mio marito costruiva le ali degli aerei, qui alle officine. Ci siamo sposati in primavera, sessant’anni fa.',
                                     'Il segreto? Litigare poco e ridere tanto. E scegliere bene i testimoni: sono quelli che ti riportano a casa.'] },
  ],
  varese_guardia: [
    { if:{ has:['sigillo_alba'], not:['sigillo_meriggio'] }, name:'Guardia',
      lines:['Avete sistemato il Lazzaretto di Vedano? Allora provate a Castiglione Olona: dicono che un bardo col liuto si sia chiuso nella Collegiata. Uno moro, con la barbetta.'] },
    { name:'Guardia', lines:['La strada per Vedano Olona parte a sud-est. State sulla via: nei campi gironzolano brutte bestie.'] },
  ],
  vedano_custode: [
    { if:{ has:['sigillo_alba'] }, name:'Vecchio Sagrestano',
      lines:['La campana del Lazzaretto ha smesso di suonare da sola. Quarant’anni che tengo le chiavi, e non avevo mai sentito un silenzio così bello.',
             'A Castiglione, dicono, un bardo e una curatrice si sono chiusi nella Collegiata. E il fabbro del borgo bussa alla porta con l’ascia.'] },
    { name:'Vecchio Sagrestano', lines:['Voi due siete dell’Accademia? Allora ascoltate.',
      'La Chiesa del Lazzaretto, giù a ovest, oltre il fiume, fu costruita per i malati della peste. Da quando è arrivata la nube viola, di notte la campana suona sempre la stessa ora.',
      'Dentro, la vecchia statua del guardiano si è mossa. Tiene tra le mani un sigillo che brilla come l’alba.',
      'Ho lasciato il chiavistello aperto: il resto è affar vostro. E auguri per le nozze, ragazzo: si vede da come sorridi.'] },
  ],
  vedano_cittadino: [
    { name:'Cittadino', lines:['Di notte dal Lazzaretto si sentono passi di pietra. E la campana... chi la suona, se la chiesa è chiusa?'] },
  ],
  vedano_anziano: [
    { name:'Anziano', lines:['Ai miei tempi l’Olona era piena di pesci. Ora è piena di serpi grosse come tubi.'] },
  ],
  castiglione_palazzo: [
    { name:'Custode del Palazzo', lines:['Questo è il borgo del Cardinale Branda. Persino la sua ombra, dicono, non ha mai lasciato la Collegiata...'] },
  ],
  castiglione_pasq_npc: [
    { name:'Pasq', lines:['Ste. Riki. Mmh. Voi cercate il Sigillo del Meriggio.',
      'È nella Collegiata, ma qualcosa di antico lo tiene stretto. E dentro ci sono Fabri ed Elly: lui voleva il sigillo «in prestito» per una ballata, lei è corsa a riprenderlo.',
      'Le chiavi della Collegiata le ho forgiate io, qui nella mia bottega. Entriamo insieme: la mia ascia bussa a modo suo.',
      '...Ste. Quell’anello che tieni in tasca: l’hai fatto da un orefice di Varese? Si vede. Poi ne parliamo.'] },
  ],
  castiglione_pittore: [
    { name:'Pittore', lines:['Studio gli affreschi di Masolino. Ultimamente le figure dipinte mi seguono con lo sguardo. Il banchetto di Erode, poi, non finisce mai.'] },
  ],
  castiglione_dama: [
    { name:'Dama', lines:['Il borgo è un gioiello del Quattrocento. Peccato per gli spettri. Rovinano i matrimoni in Collegiata.'] },
  ],
  jerago_castellano: [
    { if:{ has:['sigillo_vespro'] }, name:'Castellano',
      lines:['Il castello è di nuovo silenzioso. Vero e Gnagno vi hanno seguito? Lei avrà nostalgia della sua officina di Gallarate. E dove va lei, va suo marito.'] },
    { name:'Castellano', lines:['Nel Castello di Jerago si è insediato un cavaliere che non appartiene a questo tempo. Vero, la fata meccanica di Gallarate, era salita a riparare l’orologio del mastio ed è rimasta dentro!',
      'E suo marito Mirko, il geniere, quello che tutti chiamano Gnagno, è entrato a riprenderla con pala ed elmetto. Da allora dalle finestre escono scintille fatate, e il portone è tutto barricate.'] },
  ],
  jerago_contadina: [
    { name:'Contadina', lines:['Da Jerago, scendendo a sud, c’è Gallarate; e da lì, a ovest, Samarate. O almeno c’era: chi prende quella strada, ormai, torna indietro senza aver girato.'] },
  ],
  samarate_meccanico: [
    { name:'Meccanico', lines:['Qui una volta si costruivano macchine volanti, sai? Adesso le officine si sono costruite... qualcos’altro.'] },
  ],
  samarate_sofy_npc: [
    { name:'Sofia', lines:['Ste! ...E Riki, ovviamente. E tutti gli altri! Lo sapevo che saresti arrivato.',
      'Da quando il tempo si è fermato, alla vigilia delle nostre nozze, tengo una barriera di luce attorno alla pista. Laggiù dorme un drago di lamiere, col Sigillo della Notte nel petto.',
      'La brughiera si era arrotolata: non passava più nessuno. E voi avete fatto una mappa? In PHP? ...Ste, ti sposo due volte.',
      'Da sola, con queste ali, non reggo ancora a lungo... ma in squadra, forse. Andiamo alle officine: il mio sposo non si fa aspettare.'] },
  ],
  samarate_pilota: [
    { name:'Vecchio Pilota', lines:['Ho volato su mezzo mondo, ma un drago d’acciaio non l’avevo mai visto. Quasi quasi è bello.'] },
  ],

  // --- Vedano Olona: i genitori di Ste ---
  ste_piera: [
    { if:{ has:['game_done'] }, name:'Piera', lines:['Ho pianto solo due volte: all’inizio e alla fine. In mezzo, ho pianto piano.', 'Venite a pranzo domenica, tu e Sofia. E dillo anche agli altri: dove si mangia in dieci si mangia in dodici.'] },
    { if:{ has:['eterna_vinta'] }, name:'Piera', lines:['È sabato! È SABATO! Ste, cosa ci fai ancora qui? Corri a Daverio! Noi arriviamo: tuo padre cerca la cravatta.'] },
    { if:{ has:['mappa_inizio'], not:['mappa_ok'] }, name:'Piera', lines:['Ste è al computer con Mirko? Come ai tempi dell’università. Allora vi do qualcosa da portargli: quei due, quando scrivono, non mangiano.'] },
    { if:{ has:['mappa_ok'] }, name:'Piera', lines:['Una mappa della brughiera! E funziona? Tesoro, bravissimo. Adesso però riposati, che domani ti sposi. Quando arriva, domani.'] },
    { name:'Piera', lines:['Ste! Tesoro, entra! È venerdì da tre giorni e io ho il vestito per il matrimonio già stirato. Tre volte.', 'Scaldatevi al camino, tutti quanti. Nel forziere là in fondo c’è qualcosa per il viaggio.'] },
  ],
  ste_sergio: [
    { if:{ has:['game_done'] }, name:'Sergio', lines:['Bella cerimonia. E il prato di Villa Morotti... tenuto come si deve. Sono fiero di te, Ste.'] },
    { if:{ has:['eterna_vinta'] }, name:'Sergio', lines:['Il campanile ha battuto le sette. Dopo tre giorni. Vai, figliolo: ci vediamo in chiesa, in prima fila.'] },
    { if:{ has:['mappa_inizio'], not:['mappa_ok'] }, name:'Sergio', lines:['Un ponte lo si prova camminandoci, e una mappa pure. Dite a Ste di salvare spesso.'] },
    { name:'Sergio', lines:['Ste. Ho sistemato il giardino per le foto, e acceso il camino. La legna dura: il tempo è fermo anche per lei.', 'Va’ a sistemare questa faccenda. E porta i tuoi amici: è per questo che uno se li tiene.'] },
  ],

  smoke_zio: [
    { if:{ has:['eterna_vinta'] }, name:'Zio di Mirko',
      lines:['Per il matrimonio abbiamo finito nastri, buste e coriandoli. Smoke One chiude sabato: siamo tutti a Daverio!'] },
    { if:{ has:['mappa_ok'] }, name:'Zio di Mirko',
      lines:['Mirko! Vero! Una mappa intera fatta al computer? E la nostra carta millimetrata? ...Va bene, ti perdono: è venuta bene.'] },
    { if:{ has:['mappa_inizio'] }, name:'Zio di Mirko',
      lines:['Vero! E Mirko dov’è? Al computer, con Ste? Allora per cena non lo aspettiamo.'] },
    { if:{ has:['sigillo_vespro'] }, name:'Zio di Mirko',
      lines:['Mirko! Vero! Sani e salvi! Tuo zio non era preoccupato. Tua zia ha riordinato il negozio quattro volte.'] },
    { name:'Zio di Mirko',
      lines:['Benvenuti da Smoke One: quaderni, penne, francobolli e tabacchi. Se state cercando nostro nipote Mirko, è su al castello, a riprendere sua moglie.',
             'Venite al bancone, se vi serve qualcosa: abbiamo anche i manuali.'] },
  ],

  // --- Gallarate, il paese di Vero ---
  gallarate_garzone: [
    { if:{ has:['mappa_ok'] }, name:'Garzone',
      lines:['Il Bisonte è tornato, il PC funziona, la strada pure. Un venerdì così bello non lo vedevo da... be’, da stamattina.'] },
    { if:{ has:['mappa_inizio'] }, name:'Garzone',
      lines:['Quei due non si alzano da ore. Ho visto uno scrivere «sei un genio» e l’altro rispondere «geniere».'] },
    { if:{ has:['sigillo_vespro'] }, name:'Garzone',
      lines:['Titolare! Bentornata! Ho tenuto aperto io. C’è il computer delle fatture che si è messo a disegnare strade da solo: ci dà un’occhiata lei?'] },
    { name:'Garzone', lines:['Questa è l’officina della signora Vero, la più brava di Gallarate. Adesso non c’è: è salita al castello di Jerago a riparare un orologio.',
                             'Le macchine? Partono tutte. È che poi tornano indietro da sole.'] },
  ],
  mappa_ste: [
    { if:{ has:['bisonte_ok'] }, name:'Ste', lines:['Ci siamo quasi. Vieni davanti al PC: tracciamo la strada.'] },
    { if:{ has:['punto_brughiera'] }, name:'Ste', lines:['Mancano solo il cotonificio e la corrente. Se salta adesso, piango. E Riki piange con me.'] },
    { name:'Ste', lines:['Il programma legge le strade di OpenStreetMap, trova gli incroci e calcola il percorso. In teoria. In pratica, per ora, conosce benissimo la rotonda qui fuori.',
                         'Ci servono le tre paline: piazza, brughiera e cotonificio. Vero, siamo nelle tue mani.'] },
  ],
  mappa_gnagno: [
    { if:{ has:['bisonte_ok'] }, name:'Gnagno', lines:['Amore, il minimo del Bisonte si sente da qui. Musica. Vieni, che finiamo.'] },
    { if:{ has:['punto_piazza'] }, name:'Gnagno', lines:['Le paline tengono. Dritte come le pianto io. Quasi.'] },
    { name:'Gnagno', lines:['Io detto i rilievi, Ste scrive il codice. Come all’università: solo che allora non avevo una moglie che mi portava il caffè.',
                            'Vero, dicevo così. Per dire. Il caffè me lo faccio da solo.'] },
  ],
  gallarate_sarta: [
    { name:'Commessa', lines:['Le stoffe di Gallarate le conoscono in tutta la provincia. Un vestito da sposo lo facciamo in un giorno. Il guaio è trovarlo, un giorno.'] },
  ],
  gallarate_autista: [
    { if:{ has:['mappa_ok'] }, name:'Autista', lines:['Sono andato a Samarate e sono TORNATO da Samarate. Vi sembrerà poco, ma mi sono commosso.'] },
    { name:'Autista', lines:['Parto per Samarate, guido mezz’ora, arrivo... a Gallarate. Quattro volte. Alla quinta ho parcheggiato.'] },
  ],
  gallarate_sacrestano: [
    { name:'Sagrestano', lines:['La nostra basilica batte le sei come tutte le altre. Ma la signora Vero mi ha promesso che, quando il tempo riparte, mi sistema gli ingranaggi del campanile.'] },
  ],
  gallarate_bimbo: [
    { if:{ has:['bisonte_ok'] }, name:'Bimbo', lines:['Il Bisonte è tornato! Ha fatto BRUMM anche a me! Da grande faccio il carro attrezzi.'] },
    { name:'Bimbo', lines:['Al cotonificio vecchio c’è un camion che gira da solo di notte. La mamma dice che è il vento. Il vento non mette la freccia!'] },
  ],

  // --- Daverio, il paese delle nozze ---
  daverio_cid: [
    { if:{ has:['game_done'] }, name:'Rettore Cid',
      lines:['Il registro è firmato, la stola torna nell’armadio. Il più bel matrimonio che abbia mai celebrato. Non ditelo agli altri.'] },
    { if:{ has:['eterna_vinta'] }, name:'Rettore Cid',
      lines:['Eccovi! La chiesa è pronta, gli invitati sono seduti e Gnagno ha già montato l’arco di fiori. Regge duecento chili, dice.',
             'Ste, entra dalla porta e mettiti all’altare coi tuoi testimoni. La sposa arriverà quando deve: è la regola.'] },
    { if:{ has:['intro_done'] }, name:'Rettore Cid',
      lines:['Sono venuto a vedere la chiesa dove vi sposerò. È tutto pronto, tranne il sabato.',
             'Finché Eterna tiene fermo il tempo dal Sacro Monte, qui restano le sei di venerdì sera.'] },
    { name:'Rettore Cid', lines:['...'] },
  ],
  daverio_martina: [
    { if:{ has:['game_done'] }, name:'Martina',
      lines:['Abbiamo firmato! Io, Vero e Alessia: le testimoni più eleganti di tutta la provincia.'] },
    { if:{ has:['eterna_vinta'] }, name:'Martina',
      lines:['Il sole è tornato! Alessia e io siamo pronte da ore. Ste, entra pure: Sofia arriva tra un attimo.'] },
    { name:'Martina', lines:['Sono Martina, amica di Sofia. Mi ha chiesto di farle da testimone, con Vero e Alessia...',
                             '...ma finché il tempo resta fermo alle sei di venerdì, il sabato non arriva. Fate presto!'] },
  ],
  daverio_alessia: [
    { if:{ has:['game_done'] }, name:'Alessia',
      lines:['Non ho pianto. Era il polline del bouquet. Va bene, ho pianto.'] },
    { if:{ has:['eterna_vinta'] }, name:'Alessia',
      lines:['Le fedi? No, quelle le ha Pasq. Io ho i fazzoletti. Tanti fazzoletti.'] },
    { name:'Alessia', lines:['Io sono Alessia, testimone della sposa. Ho le scarpe nuove da tre venerdì di fila: sbrigatevi a far ripartire il tempo!'] },
  ],
  daverio_giardiniere: [
    { if:{ has:['eterna_vinta'] }, name:'Giardiniere',
      lines:['Oggi il parco di Villa Morotti è più bello che mai: il sole è tornato e le aiuole se ne sono accorte subito.'] },
    { name:'Giardiniere', lines:['Curo il parco di Villa Morotti da una vita. Col tempo fermo i fiori non crescono, ma almeno non appassiscono.',
                                 'Se un giorno passerete a sposarvi qui, la chiesa è a due passi. Ve li faccio io, i fiori. Per tenerli su, però, ci vuole uno del mestiere.'] },
  ],
  daverio_bimba: [
    { if:{ has:['game_done'] }, name:'Bimba',
      lines:['Da grande mi sposo anch’io a Daverio. Con le ali di luce come quelle di Sofia!'] },
    { if:{ has:['eterna_vinta'] }, name:'Bimba',
      lines:['Io lancio il riso! La mamma ha detto solo all’uscita, però.'] },
    { name:'Bimba', lines:['Perché il campanile suona sempre le sei? Io voglio che arrivi domani: c’è la festa!'] },
  ],
};

export const EVENTS = {
  intro: {
    map:'accademia', when:'enter', if:{ not:['intro_done'] },
    steps:[
      { d:[
        ['','Questa avventura è dedicata a Riki, Fabri e Gnagno. Compagni di ogni avventura, da sempre.'],
        ['','Accademia del Sacro Monte — aula magna. Venerdì, ore 18:00. Di nuovo.'],
        ['Riki','Ste. Hai la faccia di chi deve dire una cosa importante e non sa da dove cominciare.'],
        ['Ste','Ho chiesto a Sofia di sposarmi.'],
        ['Riki','...'],
        ['Ste','Ha detto sì.'],
        ['Riki','LO SAPEVO. Lo sapevo da quando l’hai guardata la prima volta ai prati di Samarate. Quando?'],
        ['Ste','Domani a mezzogiorno, nella chiesa di Daverio, vicino a Villa Morotti. Il Rettore celebra.'],
        ['Rettore Cid','Celebrerei volentieri, Ste. Se domani arrivasse.'],
        ['Ste','Rettore?'],
        ['Rettore Cid','Questa notte una strega si è insediata nel Santuario del Sacro Monte. Si fa chiamare Eterna, la Strega del Tempo.'],
        ['Rettore Cid','Ha fermato le ore della provincia: è venerdì sera da tre giorni. I campanili battono sempre le sei. Il vostro sabato non verrà mai.'],
        ['Riki','Ha fermato il tempo... proprio alla vigilia delle tue nozze. Non è una coincidenza.'],
        ['Rettore Cid','Il Santuario è protetto da una barriera che cede solo ai Quattro Sigilli delle Ore: Alba, Meriggio, Vespro e Notte.'],
        ['Rettore Cid','Sono custoditi a Vedano Olona, Castiglione Olona, Jerago e Samarate, da custodi corrotti dal potere di Eterna.'],
        ['Ste','Quattro sigilli, quattro mostri, una strega. E poi un matrimonio.'],
        ['Ste','Riki, c’è un’altra cosa. Non mi sposo senza i miei amici: Fabri è in giro col liuto per la valle dell’Olona, Gnagno è a Jerago con Vero, sua moglie, Sofia tiene a bada le officine di Samarate.'],
        ['Ste','Li ritroviamo tutti. E quando saremo tutti insieme, ho una domanda da fare. A te, a Fabri e a Gnagno.'],
        ['Riki','Una domanda? A me? ...Ste, se è quello che penso, mi metto a piangere adesso.'],
        ['Ste','Non adesso. Quando saremo tutti insieme.'],
        ['Rettore Cid','Allora da oggi siete operativi. Trovate gli amici lungo la strada: da soli non arrivereste al Vespro.'],
        ['','Missione: raggiungete Vedano Olona, a sud-est di Varese. Ste ha in tasca l’Anello di Fidanzamento.'],
      ]},
      { item:'anello', qty:1 },
      { flag:'intro_done' },
    ],
  },

  lazzaretto: {
    if:{ not:['sigillo_alba'] }, need:'intro_done', lockedMsg:'La porta è sbarrata. Prima passate dal Rettore Cid all’Accademia di Varese.',
    steps:[
      { d:[
        ['','La porta della Chiesa del Lazzaretto cigola. Dentro fa freddo; le candele si accendono da sole, una dopo l’altra.'],
        ['Riki','Quella statua in fondo... si è appena girata.'],
        ['???','CHI... DISTURBA... IL RIPOSO... DEI MIEI MALATI...'],
        ['Ste','Il guardiano del lazzaretto. Eterna lo ha svegliato dopo quattro secoli.'],
        ['Riki','Ultima avventura da scapolo, Ste. Facciamola bene.'],
        ['Ste','Solo noi due, come ai vecchi tempi. Io lo rallento, tu lo tagli.'],
      ]},
      { battle:'boss_golem' },
      { d:[
        ['','Il Guardiano si ferma, si inginocchia e torna statua. Tra le sue mani di pietra brilla il SIGILLO DELL’ALBA.'],
        ['Riki','Uno su quattro. E la sposa ti aspetta ancora.'],
        ['Ste','Il prossimo è a Castiglione Olona. E là, se le voci sono vere, c’è Fabri.'],
        ['','Hai ottenuto il Sigillo dell’Alba (1/4)! Prossima meta: Castiglione Olona.'],
      ]},
      { flag:'sigillo_alba' }, { heal:true },
    ],
    doneSteps:[ { d:[['','La chiesa è silenziosa. Il guardiano veglia di nuovo, immobile, come ha fatto per secoli.']] } ],
  },

  collegiata: {
    if:{ not:['sigillo_meriggio'] }, need:'sigillo_alba', lockedMsg:'Il portone della Collegiata non si muove. Una voce dall’interno: «Prima l’Alba, poi il Meriggio!» Andate a Vedano Olona.',
    steps:[
      { d:[
        ['','L’interno della Collegiata è freddo come gennaio. Dietro un banco, Fabri stringe un liuto e un sacco; accanto, Elly apre la borsa delle bende.'],
        ['Fabri','STE! RIKI! E Pasq con l’ascia, ovviamente. Arrivate giusto in tempo per la seconda strofa.'],
        ['Elly','Fabri, giuro che se usciamo vivi di qui ti curo io. E fa male.'],
        ['Fabri','Amore, ne parliamo dopo. Ste, che ci fai qui? Non dovevi sposarti domani?'],
        ['Ste','Domani non arriva. Per questo sono qui.'],
        ['Elly','Ecco, vedi? Lui si sposa, e tu «prendi in prestito» sigilli per una ballata.'],
        ['???','...kekekeke... il MIO borgo... la MIA collegiata... il MIO tempo...'],
        ['','Dall’ombra dell’abside si stacca una figura in porpora, alta tre metri.'],
        ['Pasq','L’Ombra del Cardinale. Superba come in vita. Ottimo: la mia ascia non ha mai tagliato la porpora.'],
      ]},
      { battle:'boss_cardinale' },
      { d:[
        ['','L’ombra si dissolve in un sospiro di incenso. Sull’altare appare il SIGILLO DEL MERIGGIO, che brilla d’oro.'],
        ['Fabri','Ecco, vedete? Senza di me quel sigillo non l’avreste mai trovato.'],
        ['Elly','Senza di te non avremmo rischiato di morire. Veniamo con voi: qualcuno dovrà pur ricucirvi. E tenere d’occhio lui.'],
        ['Fabri','Ste si sposa e io dovrei mancare? Ho già in testa la marcia nuziale. Te la scrivo su questo tovagliolo.'],
        ['','Fabri ti consegna lo Spartito della Marcia Nuziale.'],
        ['Pasq','Ste. Dammi quell’anello d’orefice un momento. ...Mmh. Bello. Ma le fedi le forgio io.'],
        ['Pasq','Un filo d’oro del Sigillo del Meriggio, la mia incudine e una notte di lavoro. Non si rompono, non si perdono, non si scordano.'],
        ['','Pasq batte l’oro sull’incudine della sua bottega. All’alba — un’alba che non arriva — ti consegna le Fedi Nuziali.'],
        ['Riki','Fabri è qui. Uno su due.'],
        ['Fabri','Uno su due di cosa?'],
        ['Ste','Lo saprai quando saremo tutti insieme.'],
        ['','Pasq, Fabri ed Elly si sono uniti alla squadra! Hai ottenuto il Sigillo del Meriggio (2/4). Prossima meta: Jerago.'],
      ]},
      { item:'spartito', qty:1 }, { item:'fedi', qty:1 },
      { join:'pasq' }, { join:'fabri' }, { join:'elly' }, { flag:'pasq_join' }, { flag:'fabri_join' }, { flag:'elly_join' },
      { flag:'sigillo_meriggio' }, { heal:true },
    ],
    doneSteps:[ { d:[['','La Collegiata è tornata tiepida. Gli affreschi, giurereste, sorridono.']] } ],
  },

  castello: {
    if:{ not:['sigillo_vespro'] }, need:'sigillo_meriggio', lockedMsg:'Una barricata di travi e sacchi di sabbia chiude il portone. Dall’altra parte, Gnagno urla: «Senza il Sigillo del Meriggio questa non la smonto!» Prima Castiglione Olona.',
    steps:[
      { d:[
        ['','Il portone del Castello di Jerago è spalancato. Dal mastio scende una polvere luccicante e il cortile è un labirinto di barricate, sacchi di sabbia e passerelle: qualcuno tiene a bada qualcosa.'],
        ['Vero','Ospiti! Perfetto tempismo: la mia polvere di fata sta finendo.'],
        ['Gnagno','E le mie barricate reggono ancora dieci minuti. Undici, se nessuno respira. STE?! Che ci fa lo sposo qui, alla vigilia delle nozze?'],
        ['Ste','La vigilia dura da tre giorni, Gnagno. Sono venuto a prendervi.'],
        ['Vero','Io ero qui per l’orologio del mastio. Un lavoretto, avevo detto a mio marito. Un’oretta.'],
        ['Gnagno','Mia moglie non torna per cena, io prendo pala ed elmetto. Genio militare: dove si passa, si passa.'],
        ['Cavaliere Senza Tempo','...ho servito questo castello per ottocento anni. Il Vespro è MIO.'],
        ['Vero','È un cavaliere del Trecento, poverino. Eterna gli ha promesso di riavere la sua epoca.'],
        ['Riki','Un guerriero di ottocento anni. Finalmente un avversario con esperienza.'],
      ]},
      { battle:'boss_cavaliere' },
      { d:[
        ['','Il cavaliere si inginocchia, e per un istante l’armatura è di nuovo lucida, giovane. Poi, polvere. Resta il SIGILLO DEL VESPRO.'],
        ['Vero','Riposa, messere. ...Bene! Veniamo con voi. L’orologio del mastio è a posto, e c’è un matrimonio da salvare.'],
        ['Gnagno','Aspettate. Uno sposo senza fiori non è uno sposo, è uno che passava di lì.'],
        ['','Gnagno sparisce nel giardino del mastio con la tronchese e torna con un mazzo di rose e fiori della brughiera, legati con filo d’ottone e tre nodi da ponte.'],
        ['Gnagno','Il bouquet per Sofia. Rose del mastio, erica e una spiga di grano per la fortuna. Non si smonta: l’ho collaudato.'],
        ['Vero','Ci ho messo la polvere di fata, così non appassisce. Lui progetta, io faccio funzionare: siamo sposati per questo.'],
        ['Riki','Fabri, Gnagno... manca solo Sofia, Ste.'],
        ['Gnagno','Manca Sofia per cosa? Perché tutti fanno quella faccia?'],
        ['Ste','A Samarate. Quando saremo tutti insieme.'],
        ['Vero','Allora si passa da Gallarate, dalla mia officina: la strada per Samarate parte da lì. Solo che da quando il tempo è fermo non arriva più da nessuna parte.'],
        ['','Vero e Gnagno si sono uniti alla squadra! Hai ottenuto il Sigillo del Vespro (3/4). Prossima meta: l’officina di Vero, a Gallarate.'],
      ]},
      { item:'bouquet', qty:1 },
      { join:'vero' }, { join:'mirko' }, { flag:'vero_join' }, { flag:'mirko_join' }, { flag:'sigillo_vespro' }, { heal:true },
    ],
    doneSteps:[ { d:[['','Il castello è quieto. Sul mastio, una bandiera nuova saluta il tramonto.']] } ],
  },

  // ---- Gallarate: la mappa. Ste e Gnagno restano al PC, Vero guida gli altri ----
  mappa: {
    if:{ not:['mappa_inizio'] }, need:'sigillo_vespro', lockedMsg:'Il computer dell’officina di Vero. È spento, con un biglietto: «Torno subito. Vero». Meglio cercarla prima al castello di Jerago.',
    steps:[
      { d:[
        ['','L’officina meccanica di Vero, a Gallarate. Odore d’olio, un’auto sul ponte, una radio che passa sempre la stessa canzone.'],
        ['Vero','Benvenuti nel mio vero castello. Ali da fata, mani da meccanico: qui riparo tutto quello che ha un motore. E anche qualche incubo.'],
        ['Gnagno','Io costruisco i ponti, lei ci fa passare sopra i camion. Un matrimonio solido.'],
        ['Vero','Il problema è là fuori. La brughiera tra qui e Samarate si è arrotolata: tre clienti partiti per Samarate, tre clienti tornati qui. Senza mai girare il volante.'],
        ['Riki','Eterna. Ha piegato le strade per tenerci lontani da Sofia.'],
        ['Fabri','E una mappa? Una mappa e si passa.'],
        ['Vero','Quelle di carta dicono com’era ieri. Ce ne vuole una che segua le strade mentre si spostano. Avrei solo quel computer là in fondo, ma lo uso per le fatture...'],
        ['','Ste e Gnagno si voltano verso il PC. Poi, piano, si guardano.'],
        ['Ste','Gnagno. L’esame di cartografia.'],
        ['Gnagno','Università. Tre notti, due moka, e il progetto consegnato alle sette e cinquantotto.'],
        ['Ste','Una mappa tracciata al computer, strada per strada. L’abbiamo già fatto. Possiamo rifarlo.'],
        ['Gnagno','Il genio militare traccia strade da sempre. Io faccio i rilievi, tu scrivi il codice. Siediti, Ste.'],
      ]},
      { quiz:{ q:'Su che base si disegna?', ok:0, options:[
        { label:'QGIS e mappe open source', reply:[['Ste','OpenStreetMap: strade vere, disegnate da chi ci abita, libere per tutti. Le apriamo in QGIS e ci lavoriamo sopra.']] },
        { label:'La tovaglia dell’osteria', reply:[['Fabri','Io ce l’ho! C’è anche una macchia di vino a forma di Lago di Varese.'], ['Gnagno','No, Fabri.']] },
        { label:'La memoria di Riki', reply:[['Riki','Io ricordo ogni duello. Le rotonde, no.']] },
      ]}},
      { quiz:{ q:'E il programma, in che linguaggio?', ok:1, options:[
        { label:'Rune dell’Accademia', reply:[['Ste','L’ultima volta che ho compilato delle rune è sparito il «Galateo del Matrimonio».'], ['Gnagno','Quindi eri stato TU.']] },
        { label:'PHP', reply:[['Gnagno','PHP. Come all’università.'], ['Ste','Legge le strade, trova gli incroci, calcola il percorso. Non è elegante, ma la mattina dopo funziona ancora.']] },
        { label:'Una ballata', reply:[['Fabri','In endecasillabi! ...Va bene, sto zitto.']] },
      ]}},
      { flag:'mappa_prova' },
      { pc:'prova' },
      { d:[
        ['','Sullo schermo la riga rossa parte da Gallarate, arriva quasi a Samarate... e si riavvolge come un nastro.'],
        ['Ste','Il programma gira. Mancano i punti fissi: tre capisaldi veri, presi sul posto. Con quelli, la strada sta ferma.'],
        ['Gnagno','Tre paline da geniere: una in piazza, una nella brughiera, una al vecchio cotonificio. Le pianterei io, ma se mi alzo da qui Ste scrive le coordinate al contrario.'],
        ['Ste','È successo una volta sola.'],
        ['Gnagno','Eravamo finiti in Somalia, Ste.'],
        ['Vero','Allora voi due non vi muovete da quella sedia. Alle paline ci pensiamo noi. Gallarate è casa mia: guido io.'],
        ['Ste','Un’altra cosa: la corrente va e viene. Se salta, perdiamo tutto.'],
        ['Vero','Il gruppo elettrogeno sta sul Bisonte, il mio carro attrezzi. L’ho lasciato al cotonificio la sera in cui si è fermato il tempo. Lo riporto a casa.'],
        ['Gnagno','Vero... stai attenta.'],
        ['Vero','Sempre, amore. E tu salva ogni cinque minuti.'],
        ['','Ste e Gnagno restano al PC: finché la mappa non è pronta non sono in squadra. Guida Vero! Piantate le tre paline: in piazza, nella brughiera a ovest e al cotonificio, a est del paese.'],
      ]},
      { flag:'mappa_inizio' }, { away:['ste','mirko'], lead:'vero' }, { heal:true },
    ],
  },

  punto_piazza: {
    if:{ has:['mappa_inizio'], not:['punto_piazza'] },
    steps:[
      { d:[
        ['','La piazza di Gallarate, davanti alla basilica. Vero infila la prima palina tra due lastre di porfido e la batte con la chiave inglese.'],
        ['Fabri','«Un caposaldo davanti alla chiesa». Sembra già il titolo di una ballata.'],
        ['Ste','(alla radio) Ricevuto! La piazza ha smesso di girare. Avanti così: ora la brughiera, fuori dal paese, verso Samarate.'],
      ]},
      { flag:'punto_piazza' },
    ],
  },

  punto_brughiera: {
    if:{ has:['mappa_inizio'], not:['punto_brughiera'] },
    steps:[
      { d:[
        ['','In mezzo all’erica la strada fa una curva, poi un’altra, poi torna su sé stessa. Vero pianta la palina e la strada si raddrizza di colpo, come un filo tirato.'],
        ['Elly','Ha funzionato! Guardate: l’incrocio ha smesso di muoversi.'],
        ['Gnagno','(alla radio) Punto ricevuto. Ste ha scritto trecento righe di PHP e ne funzionano duecentonovantanove.'],
        ['Ste','(alla radio) Era un punto e virgola. È SEMPRE un punto e virgola.'],
        ['Vero','Adesso il cotonificio, a est di Gallarate. Arrivo, Bisonte.'],
      ]},
      { flag:'punto_brughiera' },
    ],
  },

  bisonte: {
    if:{ has:['mappa_inizio'], not:['bisonte_ok'] },
    steps:[
      { d:[
        ['','Il cortile del vecchio cotonificio. In fondo, tra i capannoni di mattoni, due fari si accendono da soli.'],
        ['Vero','Eccoti, Bisonte! ...Perché hai il motore acceso? Le chiavi ce le ho in tasca io.'],
        ['Bisonte','BRRROOOMM... NESSUNO... TORNA... A CASA...'],
        ['Pasq','Il ferro è buono. È quello che ci è entrato dentro che non va.'],
        ['Vero','Eterna, giù le mani dal mio carro attrezzi! Ragazzi, colpite le lamiere, che quelle le raddrizzo io. Il motore no: l’ho appena rifatto.'],
      ]},
      { battle:'boss_bisonte' },
      { d:[
        ['','Il Bisonte sbuffa, si spegne e torna un carro attrezzi. Vero apre il cofano e ci sparisce dentro fino alle ali, con una chiave del tredici tra i denti.'],
        ['Vero','Candele sporche di magia nera. Tre minuti. ...Due. Ecco, senti che minimo? Bentornato, bestione.'],
        ['Elly','L’ha curato. Come faccio io, ma con più olio.'],
        ['','Vero pianta l’ultima palina nel cortile e accende il gruppo elettrogeno. Alla radio, qualcuno esulta.'],
        ['Gnagno','(alla radio) TRE PUNTI SU TRE! Vero, sei la donna della mia vita!'],
        ['Vero','Lo so, amore: abbiamo anche il certificato. Salite tutti: si torna in officina.'],
      ]},
      { flag:'punto_cotonificio' }, { flag:'bisonte_ok' }, { heal:true },
      { warp:{ map:'officina_vero', x:7, y:5, dir:1 } },
    ],
  },

  mappa_finale: {
    if:{ has:['bisonte_ok'], not:['mappa_ok'] },
    steps:[
      { d:[
        ['','In officina è tornata la corrente. Davanti al PC, sei tazze vuote e due facce da terza notte d’esame.'],
        ['Ste','I punti sono perfetti e la mappa sta in piedi. Manca solo l’ultima cosa: tracciare la strada.'],
        ['Gnagno','Da qui a Samarate, toccando le tre paline. Come in aula, solo che stavolta all’esame c’è una strega.'],
      ]},
      { pc:'traccia' },
      { d:[
        ['','La ventola urla, il programma macina, la riga rossa arriva a Samarate. E ci resta.'],
        ['Ste','Funziona. FUNZIONA! Gnagno, al primo colpo!'],
        ['Gnagno','Al settantatreesimo. Ma agli altri diciamo al primo.'],
        ['Riki','Trenta e lode. E adesso alzatevi da quella sedia.'],
        ['Vero','La metto sul tablet del Bisonte. Voi toccate il paese sulla mappa, a guidare ci penso io.'],
        ['Gnagno','Elmetto, piccone, moglie. C’è tutto: si riparte.'],
        ['','Ste e Gnagno tornano in squadra! Hai ottenuto la Mappa di Ste e Gnagno: dal menu, alla voce «Mappa», si viaggia col Bisonte nei paesi già visitati. La strada per Samarate è aperta!'],
      ]},
      { item:'mappa', qty:1 }, { flag:'mappa_ok' }, { back:true }, { heal:true },
    ],
  },

  officina: {
    if:{ not:['sigillo_notte'] }, need:'mappa_ok', lockedMsg:'Una barriera di luce dorata chiude le officine. Sofia la tiene salda: prima servono il Sigillo del Vespro, gli amici di Jerago e la mappa della brughiera.',
    steps:[
      { d:[
        ['','Le officine di Samarate ruggiscono. Sulla pista, dentro un anello di luce dorata, dorme un drago di lamiere.'],
        ['Sofia','La barriera sta cedendo... Ste, Riki, tutti: quando si rompe, colpite insieme.'],
        ['Riki','Arrotolato come un gatto. Un gatto di quaranta tonnellate.'],
        ['Vero','Sentite il minimo: è scarburato. Quel drago non vede un’officina da anni.'],
        ['Gnagno','Io dico di svegliarlo con una carica piccola. Piccolissima.'],
        ['Sofia','Il piano prevedeva SILENZIO—'],
        ['Drago d’Acciaio','...SISTEMI DI COMBATTIMENTO... RIATTIVATI...'],
        ['Gnagno','Visto? Si è svegliato da solo. Esplosivo risparmiato.'],
      ]},
      { battle:'boss_drago_acciaio' },
      { d:[
        ['','Il drago si affloscia con un lungo sibilo di vapore. Dal suo petto rotola il SIGILLO DELLA NOTTE.'],
        ['Sofia','Ste...'],
        ['Ste','Ciao, sposa.'],
        ['Sofia','Te l’avevo detto: ovunque tu vada, ci ritroviamo sempre. Vengo con voi al Sacro Monte. Ho un matrimonio a cui non posso mancare.'],
        ['','Sofia si è unita alla squadra! Hai ottenuto il Sigillo della Notte (4/4).'],
      ]},
      { join:'sofy' }, { flag:'sofy_join' }, { flag:'sigillo_notte' }, { heal:true },
      { scene:'falo' },
      { d:[
        ['','Quella sera — la stessa sera, per la quarta volta — la squadra accende un fuoco nei prati di Samarate.'],
        ['','Ste, Riki, Sofia, Fabri, Elly, Pasq, Gnagno e Vero. Per la prima volta da settimane, tutti insieme.'],
        ['Fabri','Allora, Ste. Siamo tutti qui. Ci hai trascinati per mezza provincia dicendo «quando saremo tutti insieme».'],
        ['Gnagno','Siamo tutti insieme. Parla, o ti mino le scarpe.'],
        ['Ste','...Va bene.'],
        ['Ste','Domani — quando domani arriverà — sposo Sofia. E per stare lì davanti all’altare mi servono tre persone accanto.'],
        ['Ste','Le tre persone che mi hanno visto cadere, rialzarmi, sbagliare e ricominciare. Quelle che ci sono sempre state.'],
      ]},
      { ask:'testimoni' },
      { d:[
        ['Sofia','Ste... sono bellissimi, i tuoi testimoni. Anche se uno piange, uno ha già scritto la marcia e uno sta misurando il falò.'],
        ['Sofia','E le mie testimoni, visto che siamo in tema, saranno Vero, Martina e Alessia. Martina e Alessia ci aspettano già a Daverio. Vero, a te lo chiedo adesso, così non scappi.'],
        ['Vero','Sììì! Io porto la polvere di fata. E i fazzoletti per Riki.'],
        ['Elly','E noi portiamo Edo. Con il draghetto blu, si capisce: senza quello non va da nessuna parte.'],
        ['Pasq','E io porto le fedi. Le ho forgiate io: le porto io. Nessuno le tocca fino all’altare.'],
        ['Fabri','Allora è deciso. Saliamo al Sacro Monte, spieghiamo a una strega che il tempo deve ripartire, e poi si fa festa.'],
        ['Riki','Ste. Grazie.'],
        ['Ste','Grazie a voi. Andiamo a prenderci il nostro sabato.'],
        ['','I tre testimoni hanno detto sì! La barriera del Sacro Monte ora può essere infranta. Tornate a nord-ovest di Varese!'],
      ]},
      { endScene:true },
      { flag:'testimoni_ok' },
    ],
    doneSteps:[ { d:[['','Le officine tacciono. Sul piazzale restano la cenere del falò e tre promesse.']] } ],
  },

  finale: {
    if:{ not:['eterna_vinta'] },
    steps:[
      { d:[
        ['','Il Santuario del Sacro Monte. Le quattordici cappelle brillano come una collana di stelle sotto la nube viola.'],
        ['','Davanti all’altare, già pronti, ci sono i fiori di un matrimonio di cent’anni fa. Secchi, ma intatti.'],
        ['Eterna','Benvenuti, frammenti di presente. E benvenuto, sposo.'],
        ['Eterna','Anch’io dovevo sposarmi qui, una mattina di primavera. Lui non arrivò mai: il tempo se lo portò via la notte prima.'],
        ['Eterna','Così ho imparato a fermarlo. Alla vigilia, quando tutto è ancora possibile e niente è ancora perduto.'],
        ['Eterna','Resta con me nella vigilia, Ste. Nessuno invecchia. Nessuno se ne va. Nessuna promessa si rompe.'],
        ['Ste','Nessuna promessa si mantiene, vuoi dire.'],
        ['Riki','Una promessa vale perché c’è un domani in cui mantenerla.'],
        ['Gnagno','E un ponte serve se qualcuno arriva dall’altra parte. Lo dico da geniere.'],
        ['Fabri','E le canzoni finiscono. È questo che le rende belle.'],
        ['Eterna','...Allora scorrete via.'],
      ]},
      { battle:'boss_eterna' },
      { d:[
        ['','La clessidra di Eterna si incrina. La nube viola si squarcia, e per la prima volta dopo giorni... i campanili battono le sette. Poi le otto.'],
        ['Eterna','...così tanto futuro... e nessuna paura...?'],
        ['Ste','Tanta. Ma la condividiamo con loro. È il trucco.'],
        ['Sofia','Resta, Eterna. Resta a vedere. Anche questo è un matrimonio che aspettavi.'],
        ['','La Strega del Tempo si siede sull’ultimo gradino della scalinata. Per la prima volta dopo cent’anni, sorride.'],
        ['','È sabato. Alle undici e mezza, giù a Daverio, gli invitati cominciano ad arrivare alla chiesa vicino a Villa Morotti.'],
        ['Sofia','Io e le mie testimoni andiamo a prepararci. Ste, non sbirciare.'],
        ['Riki','E noi tre ti portiamo all’altare. In orario, per la prima volta in vita tua.'],
      ]},
      { flag:'eterna_vinta' },
      { heal:true },
      { warp:{ map:'daverio', x:19, y:11, dir:1 } },
      { d:[['','Daverio. Il campanile batte mezzogiorno meno un quarto: il tempo scorre di nuovo. Entrate in chiesa!']] },
    ],
    doneSteps:[ { d:[['','Il Santuario è silenzioso. Sull’ultimo gradino, Eterna ascolta le campane che arrivano da valle.']] } ],
  },

  nozze: {
    need:'eterna_vinta',
    lockedMsg:'La chiesa di Daverio è chiusa. Qui, accanto a Villa Morotti, Ste e Sofia si sposeranno... appena il tempo ripartirà.',
    if:{ not:['game_done'] },
    steps:[
      { d:[
        ['','La chiesa di Daverio, accanto a Villa Morotti. Le campane suonano a festa e le porte sono spalancate.'],
        ['Gnagno','L’arco di fiori è montato e collaudato: duecento chili. Non appoggiatevi lo stesso.'],
        ['Vero','L’auto degli sposi è qua fuori: è il Bisonte, lucidato. Coi nastri bianchi sulla gru.'],
        ['Fabri','Ste, hai le fedi? No, aspetta, le ha Pasq. Hai il cuore? Quello sì, si vede.'],
        ['Riki','Andiamo. Tutti e quattro insieme, come sempre.'],
      ]},
      { flag:'game_done' },
      { wedding:true },
      { ending:true },
    ],
    doneSteps:[ { d:[['','In chiesa restano i petali sul pavimento e il registro firmato da tre testimoni.']] } ],
  },

  villa_morotti: {
    steps:[ { d:[['','Villa Morotti. La grande villa di Daverio guarda il suo parco: siepi, aiuole e una fontana che, col tempo fermo, zampilla sempre la stessa goccia.']] } ],
  },
};

// Le battute della scena dei testimoni: Ste sceglie a chi chiederlo, uno alla volta.
export const TESTIMONI = {
  intro:'A chi lo chiedi per primo?',
  next:'E adesso, a chi?',
  order:['riki','fabri','mirko'],
  ask:{
    riki:[
      ['Ste','Riki. Siamo cresciuti insieme. Dove vado io, vai tu. Domani vieni con me anche all’altare: vuoi essere il mio testimone?'],
      ['Riki','...'],
      ['Riki','Te l’avevo detto che mi mettevo a piangere. È colpa del fumo del falò.'],
      ['Riki','Sì, Ste. Sì. Mille volte sì. La katana la lascio a casa, giuro. Forse.'],
    ],
    fabri:[
      ['Ste','Fabri. Mi hai fatto ridere quando non ce n’era motivo e mi hai fatto ballare quando non sapevo farlo. Vuoi essere il mio testimone?'],
      ['Fabri','Io? Testimone? Davanti a un altare, in una chiesa, senza «prendere in prestito» niente?'],
      ['Elly','Fabri.'],
      ['Fabri','Sì! Sì, certo che sì, Ste. Firmo dove vuoi, con la mia firma migliore. E suono io all’uscita: la marcia ce l’hai già in tasca.'],
      ['Elly','Edo ha alzato il draghetto. Vuol dire sì anche lui.'],
    ],
    mirko:[
      ['Ste','Gnagno. Mirko. Tu sei quello che dice le cose come stanno, e poi ti costruisce il ponte per arrivarci. Hai passato con me le notti d’esame e quella della mappa. Vuoi essere il mio testimone?'],
      ['Gnagno','...Mi stai chiedendo di stare in piedi per un’ora, vestito bene, senza elmetto?'],
      ['Vero','Gnagno.'],
      ['Gnagno','Sì. Ovvio che sì, Ste. C’ero quando scrivevi le coordinate al contrario; ci sarò anche quando azzecchi la strada. E l’arco della chiesa lo monto io.'],
    ],
  },
  done:[
    ['Riki','Allora siamo in tre.'],
    ['Fabri','Il trio dei testimoni. Ci scrivo una ballata.'],
    ['Gnagno','Niente ballate. Un abbraccio, e basta.'],
    ['','Riki, Fabri e Gnagno stringono Ste in un abbraccio che fa scricchiolare le spalle a tutti e quattro.'],
  ],
};

// La cerimonia: battute in ordine, disegnate davanti all’altare della chiesa di Daverio.
export const WEDDING = [
  ['','La chiesa di Daverio, vicino a Villa Morotti. Sabato, mezzogiorno. Il sole entra dalle vetrate e i banchi sono pieni.'],
  ['','Accanto a Ste, all’altare: Riki, Fabri e Gnagno. Accanto alla sposa: Vero, Martina e Alessia. In prima fila Pasq custodisce le fedi, ed Elly tiene in braccio il piccolo Edo.'],
  ['Fabri','(sottovoce) Ste. Respira. È solo il giorno più importante della tua vita.'],
  ['Riki','(sottovoce) Fabri, se non stai zitto ti lego al campanile.'],
  ['','Si aprono le porte. Sofia entra col bouquet di Gnagno, e le sue ali di luce illuminano tutta la navata.'],
  ['Gnagno','(sottovoce) Il bouquet. Guardate il bouquet. Nemmeno un nodo si è mosso.'],
  ['Rettore Cid','Siamo qui riuniti, finalmente in un giorno che arriva, per unire Ste e Sofia.'],
  ['Rettore Cid','Ste, vuoi accogliere Sofia come tua sposa, nel tempo che scorre, in ogni ora che verrà?'],
  ['Ste','Sì. In ogni ora che verrà.'],
  ['Rettore Cid','Sofia, vuoi accogliere Ste come tuo sposo, nel tempo che scorre, in ogni ora che verrà?'],
  ['Sofia','Sì. Anche nei venerdì.'],
  ['Pasq','Le fedi.'],
  ['','Pasq apre il pugno: le due fedi d’oro brillano come il Sigillo del Meriggio. Ste e Sofia se le scambiano.'],
  ['Rettore Cid','I testimoni firmino il registro.'],
  ['','Riki firma per primo, asciugandosi gli occhi. Fabri firma con uno svolazzo. Gnagno firma, e controlla che il tavolo sia in bolla.'],
  ['Rettore Cid','Per il potere delle Ore e dell’Accademia del Sacro Monte, vi dichiaro marito e moglie. Ste, puoi baciare la sposa.'],
  ['','...'],
  ['Fabri','MUSICA!'],
  ['','In braccio a Elly, Edo agita il suo draghetto blu a tempo di musica.'],
  ['','Il liuto di Fabri attacca la marcia scritta sul tovagliolo. Gnagno fa brillare una carica di petali, che piovono dal soffitto. Vero e Sofia accendono mille lucciole.'],
  ['','Sul sagrato, Eterna guarda gli sposi uscire tra il riso e i petali. Poi si volta, e se ne va lungo il viale di Villa Morotti, verso un domani qualunque.'],
];

// Il capitolo della mappa: che cosa manca, in ordine
function mapMission(f){
  if (!f.mappa_inizio) return 'La strada per Samarate si è arrotolata su sé stessa. Andate a Gallarate, a sud di Jerago, nell’officina meccanica di Vero.';
  if (f.bisonte_ok) return 'Le tre paline sono al loro posto. Tornate al PC di Ste e Gnagno, nell’officina di Vero a Gallarate: la mappa è quasi pronta.';
  const m = [!f.punto_piazza && 'in piazza a Gallarate', !f.punto_brughiera && 'nella brughiera, tra Gallarate e Samarate', 'al vecchio cotonificio, a est del paese'].filter(Boolean);
  return `Ste e Gnagno sono al PC: guida Vero. Paline ancora da piantare: ${m.join('; ')}.`;
}

// Testo missione corrente per il menu
export function missionText(flags){
  const sig = ['sigillo_alba','sigillo_meriggio','sigillo_vespro','sigillo_notte'].filter(s=>flags[s]).length;
  if (flags.game_done) return 'Ste e Sofia sono sposi! Il tempo scorre di nuovo: esplorate liberamente la provincia.';
  if (flags.eterna_vinta) return 'Il tempo scorre di nuovo! Entrate nella chiesa di Daverio, vicino a Villa Morotti: gli invitati aspettano.';
  if (flags.testimoni_ok) return 'I testimoni hanno detto sì! Salite al Sacro Monte, a nord-ovest di Varese, e affrontate Eterna.';
  if (!flags.intro_done) return 'Presentatevi dal Rettore Cid all’Accademia, a nord di Varese.';
  const mancanti = [];
  if (!flags.sigillo_alba) mancanti.push('Vedano Olona (Sigillo dell’Alba)');
  if (!flags.sigillo_meriggio) mancanti.push('Castiglione Olona (Sigillo del Meriggio, Fabri)');
  if (!flags.sigillo_vespro) mancanti.push('Jerago (Sigillo del Vespro, Gnagno)');
  else if (!flags.mappa_ok) return mapMission(flags);
  if (!flags.sigillo_notte) mancanti.push('Samarate (Sigillo della Notte, Sofia)');
  return `Sigilli: ${sig}/4. Da recuperare: ${mancanti.join(', ')}.`;
}

// Prossima meta per la freccia: mappa di destinazione (o paese da raggiungere)
export function nextGoal(flags){
  if (flags.game_done) return null;
  if (flags.eterna_vinta) return 'daverio';
  if (!flags.intro_done) return 'accademia';
  if (!flags.sigillo_alba) return 'vedano';
  if (!flags.sigillo_meriggio) return 'castiglione';
  if (!flags.sigillo_vespro) return 'jerago';
  if (!flags.mappa_inizio) return 'officina_vero';
  if (!flags.punto_piazza) return 'gallarate';
  if (!flags.punto_brughiera) return 'world';
  if (!flags.bisonte_ok) return 'cotonificio';
  if (!flags.mappa_ok) return 'officina_vero';
  if (!flags.sigillo_notte) return 'samarate';
  return 'sacromonte';
}
// L’evento da raggiungere in quella mappa, e il nome scritto sullo schermo
const GOAL_EVENT = { vedano:'lazzaretto', castiglione:'collegiata', jerago:'castello', gallarate:'punto_piazza', world:'punto_brughiera', cotonificio:'bisonte', samarate:'officina', sacromonte:'finale', daverio:'nozze' };
const GOAL_NAME = { accademia:'Accademia (Varese)', vedano:'Vedano Olona', castiglione:'Castiglione Olona', jerago:'Jerago', officina_vero:'officina di Vero (Gallarate)', gallarate:'palina in piazza', world:'palina nella brughiera',
  cotonificio:'cotonificio di Gallarate', samarate:'Samarate', sacromonte:'Sacro Monte', daverio:'chiesa di Daverio' };
export function goalEvent(flags){ const g = nextGoal(flags); return g === 'officina_vero' ? (flags.bisonte_ok ? 'mappa_finale' : 'mappa') : GOAL_EVENT[g]; }
export function goalName(flags){ return GOAL_NAME[nextGoal(flags)]; }
