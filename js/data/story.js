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
      lines:['Il castello è di nuovo silenzioso. Vero e Gnagno vi hanno seguito? Lei addormenta i fantasmi del mastio da quando era bambina; lui le coltiva le rose sotto la finestra.'] },
    { name:'Castellano', lines:['Nel Castello di Jerago si è insediato un cavaliere che non appartiene a questo tempo. Vero, la fata del castello, è rimasta dentro!',
      'E il suo Mirko, quello che tutti chiamano Gnagno, è entrato a riprenderla col falcetto. Da allora dalle finestre escono scintille fatate e rovi alti come alberi.'] },
  ],
  jerago_contadina: [
    { name:'Contadina', lines:['Da Jerago, scendendo a sud-ovest, si arriva a Samarate. Occhio alle vespe: sono grosse come mucche.'] },
  ],
  samarate_meccanico: [
    { name:'Meccanico', lines:['Qui una volta si costruivano macchine volanti, sai? Adesso le officine si sono costruite... qualcos’altro.'] },
  ],
  samarate_sofy_npc: [
    { name:'Sofia', lines:['Ste! ...E Riki, ovviamente. E tutti gli altri! Lo sapevo che saresti arrivato.',
      'Da quando il tempo si è fermato, alla vigilia delle nostre nozze, tengo una barriera di luce attorno alla pista. Laggiù dorme un drago di lamiere, col Sigillo della Notte nel petto.',
      'Da sola, con queste ali, non reggo ancora a lungo... ma in squadra, forse. Andiamo alle officine: il mio sposo non si fa aspettare.'] },
  ],
  samarate_pilota: [
    { name:'Vecchio Pilota', lines:['Ho volato su mezzo mondo, ma un drago d’acciaio non l’avevo mai visto. Quasi quasi è bello.'] },
  ],

  // --- Daverio, il paese delle nozze ---
  daverio_cid: [
    { if:{ has:['game_done'] }, name:'Rettore Cid',
      lines:['Il registro è firmato, la stola torna nell’armadio. Il più bel matrimonio che abbia mai celebrato. Non ditelo agli altri.'] },
    { if:{ has:['eterna_vinta'] }, name:'Rettore Cid',
      lines:['Eccovi! La chiesa è pronta, gli invitati sono seduti e Gnagno ha già sistemato i fiori.',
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
                                 'Se un giorno passerete a sposarvi qui, la chiesa è a due passi. Ve li faccio io, i fiori.'] },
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
        ['Ste','Riki, c’è un’altra cosa. Non mi sposo senza i miei amici: Fabri è in giro col liuto per la valle dell’Olona, Gnagno è al castello di Jerago con Vero, Sofia tiene a bada le officine di Samarate.'],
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
    if:{ not:['sigillo_vespro'] }, need:'sigillo_meriggio', lockedMsg:'Un muro di rovi chiude il portone. Dall’altra parte, Gnagno urla: «Senza il Sigillo del Meriggio questi rovi non si spostano!» Prima Castiglione Olona.',
    steps:[
      { d:[
        ['','Il portone del Castello di Jerago è spalancato. Dal mastio scende una polvere luccicante e le mura sono coperte di rovi: qualcuno tiene a bada qualcosa.'],
        ['Vero','Ospiti! Perfetto tempismo: la mia polvere di fata sta finendo.'],
        ['Gnagno','E i miei rovi stanno perdendo la pazienza. STE?! Che ci fa lo sposo nel mio castello alla vigilia delle nozze?'],
        ['Ste','La vigilia dura da tre giorni, Gnagno. Sono venuto a prenderti.'],
        ['Cavaliere Senza Tempo','...ho servito questo castello per ottocento anni. Il Vespro è MIO.'],
        ['Vero','È un cavaliere del Trecento, poverino. Eterna gli ha promesso di riavere la sua epoca.'],
        ['Riki','Un guerriero di ottocento anni. Finalmente un avversario con esperienza.'],
      ]},
      { battle:'boss_cavaliere' },
      { d:[
        ['','Il cavaliere si inginocchia, e per un istante l’armatura è di nuovo lucida, giovane. Poi, polvere. Resta il SIGILLO DEL VESPRO.'],
        ['Vero','Riposa, messere. ...Bene! Veniamo con voi. Il castello sa badare a sé, e c’è un matrimonio da salvare.'],
        ['Gnagno','Aspettate. Uno sposo senza fiori non è uno sposo, è uno che passava di lì.'],
        ['','Gnagno sparisce nel giardino del mastio e torna con un mazzo di rose e fiori della brughiera, legati con un filo di rovo.'],
        ['Gnagno','Il bouquet per Sofia. Rose del mastio, erica e una spiga di grano per la fortuna. Non appassiscono: le ho parlato io.'],
        ['Vero','Le parla davvero. Tutte le mattine.'],
        ['Riki','Fabri, Gnagno... manca solo Sofia, Ste.'],
        ['Gnagno','Manca Sofia per cosa? Perché tutti fanno quella faccia?'],
        ['Ste','A Samarate. Quando saremo tutti insieme.'],
        ['','Vero e Gnagno si sono uniti alla squadra! Hai ottenuto il Sigillo del Vespro (3/4). Ultima meta: Samarate.'],
      ]},
      { item:'bouquet', qty:1 },
      { join:'vero' }, { join:'mirko' }, { flag:'vero_join' }, { flag:'mirko_join' }, { flag:'sigillo_vespro' }, { heal:true },
    ],
    doneSteps:[ { d:[['','Il castello è quieto. Sul mastio, una bandiera nuova saluta il tramonto.']] } ],
  },

  officina: {
    if:{ not:['sigillo_notte'] }, need:'sigillo_vespro', lockedMsg:'Una barriera di luce dorata chiude le officine. Sofia la tiene salda: prima servono il Sigillo del Vespro e gli amici di Jerago.',
    steps:[
      { d:[
        ['','Le officine di Samarate ruggiscono. Sulla pista, dentro un anello di luce dorata, dorme un drago di lamiere.'],
        ['Sofia','La barriera sta cedendo... Ste, Riki, tutti: quando si rompe, colpite insieme.'],
        ['Riki','Arrotolato come un gatto. Un gatto di quaranta tonnellate.'],
        ['Gnagno','Io dico di svegliarlo con un rovo su per la marmitta.'],
        ['Sofia','Il piano prevedeva SILENZIO—'],
        ['Drago d’Acciaio','...SISTEMI DI COMBATTIMENTO... RIATTIVATI...'],
        ['Gnagno','Visto? Si è svegliato da solo. Risparmiato un rovo.'],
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
        ['Gnagno','Siamo tutti insieme. Parla, o ti faccio crescere l’ortica nelle scarpe.'],
        ['Ste','...Va bene.'],
        ['Ste','Domani — quando domani arriverà — sposo Sofia. E per stare lì davanti all’altare mi servono tre persone accanto.'],
        ['Ste','Le tre persone che mi hanno visto cadere, rialzarmi, sbagliare e ricominciare. Quelle che ci sono sempre state.'],
      ]},
      { ask:'testimoni' },
      { d:[
        ['Sofia','Ste... sono bellissimi, i tuoi testimoni. Anche se uno piange, uno ha già scritto la marcia e uno ha le mani sporche di terra.'],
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
        ['Gnagno','E i fiori stanno meglio freschi. Lo dico da botanico.'],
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
        ['Gnagno','Fiori sistemati. Ogni banco ha il suo mazzetto. Non toccate niente.'],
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
      ['Ste','Gnagno. Mirko. Tu sei quello che dice le cose come stanno e poi ti pianta un albero davanti a casa. Vuoi essere il mio testimone?'],
      ['Gnagno','...Mi stai chiedendo di stare in piedi per un’ora, vestito bene, senza terra sotto le unghie?'],
      ['Vero','Gnagno.'],
      ['Gnagno','Sì. Ovvio che sì, Ste. Ci sono stato quando sbagliavi i semi; ci sarò anche quando li pianti giusti. E i fiori della chiesa li porto io.'],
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
  ['Gnagno','(sottovoce) Le rose. Guardate le rose. Ve l’avevo detto che non appassivano.'],
  ['Rettore Cid','Siamo qui riuniti, finalmente in un giorno che arriva, per unire Ste e Sofia.'],
  ['Rettore Cid','Ste, vuoi accogliere Sofia come tua sposa, nel tempo che scorre, in ogni ora che verrà?'],
  ['Ste','Sì. In ogni ora che verrà.'],
  ['Rettore Cid','Sofia, vuoi accogliere Ste come tuo sposo, nel tempo che scorre, in ogni ora che verrà?'],
  ['Sofia','Sì. Anche nei venerdì.'],
  ['Pasq','Le fedi.'],
  ['','Pasq apre il pugno: le due fedi d’oro brillano come il Sigillo del Meriggio. Ste e Sofia se le scambiano.'],
  ['Rettore Cid','I testimoni firmino il registro.'],
  ['','Riki firma per primo, asciugandosi gli occhi. Fabri firma con uno svolazzo. Gnagno firma e lascia un’impronta di terra sull’angolo.'],
  ['Rettore Cid','Per il potere delle Ore e dell’Accademia del Sacro Monte, vi dichiaro marito e moglie. Ste, puoi baciare la sposa.'],
  ['','...'],
  ['Fabri','MUSICA!'],
  ['','In braccio a Elly, Edo agita il suo draghetto blu a tempo di musica.'],
  ['','Il liuto di Fabri attacca la marcia scritta sul tovagliolo. Gnagno fa piovere petali dal soffitto. Vero e Sofia accendono mille lucciole.'],
  ['','Sul sagrato, Eterna guarda gli sposi uscire tra il riso e i petali. Poi si volta, e se ne va lungo il viale di Villa Morotti, verso un domani qualunque.'],
];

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
  if (!flags.sigillo_notte) return 'samarate';
  return 'sacromonte';
}
