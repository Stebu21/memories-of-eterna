// Il Giorno del Sì — la trama.
// Gli stessi luoghi, mostri e personaggi di The Menace of Eterna, ma con un altro motivo per partire:
// Ste deve sposare Sofia nella chiesa di Daverio, vicino a Villa Morotti; Eterna, dal Santuario del Sacro Monte,
// ha fermato il tempo alla vigilia delle nozze,
// e prima del giorno del Sì Ste vuole riunire i suoi amici e chiedere a Riki, Fabri e Mirk di fargli da testimoni.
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
// Battute: [nome, testo, condizione]. La condizione, se c'è, dice con quale compagno di partenza si sentono:
//   'fabri,mirko' solo con loro, '!fabri' con tutti gli altri, '+mirko' se è in squadra, '-mirko' se non c'è.
//   Le flag da_riki, da_fabri... dicono la stessa cosa agli "if" degli abitanti; prologo vale fino all'incontro col Rettore.
//   { pc:'prova'|'traccia' }  lo schermo del PC: la prima prova della mappa, poi la strada tracciata dal giocatore

// I capi intermedi: aspettano davanti al varco che si apre con la prova di ogni paese
export const MEZZI_CAPI = {
  vedano: {
    capo:'mez_fungo',
    prima:[ ['','Davanti al varco il terreno si gonfia. Quello che sembrava un cespuglio si alza, e apre un cappello rosso grande come una capanna.'],
      ['Ste','Ecco perché in questo bosco non passava più nessuno.'],
      ['Riki','Lo taglio a fette o a cubetti?','+riki'],
      ['Mirk','Altezza quattro metri e dieci. Cappello compreso.','+mirko'],
      ['Fabri','Gin, giù. Quello non si annusa.','+fabri'] ],
    dopo:[ ['','Il Fungone si sgonfia con un lungo sospiro. In mezzo alle spore resta una scheggia calda, che batte piano: un Cuore d’Ora.'],
      ['Ste','Un pezzetto di tempo vero. Un fabbro bravo saprebbe che cosa farne.'] ],
  },
  castiglione: {
    capo:'mez_campanaro',
    prima:[ ['','L’ultima campana tace. Dalla sua corda scende qualcuno che non tocca terra, con un martello più grande di lui.'],
      ['Ste','Il campanaro. Abbiamo suonato al posto suo, e non l’ha presa bene.'],
      ['Fabri','I gatti hanno le orecchie basse. Tutti e due.','+fabri'] ],
    dopo:[ ['','Il Campanaro posa il martello, si toglie il cappuccio e, per la prima volta, si sente un rintocco. Al suo posto resta un Cuore d’Ora.'],
      ['Ste','Buon riposo. Da qui in poi le ore le suoniamo noi.'] ],
  },
  jerago: {
    capo:'mez_arpia',
    prima:[ ['','Un’ombra passa sui merli del castello, gira due volte e si posa davanti al portone. Ha una corona di piume d’oro.'],
      ['Ste','La regina in persona. Di solito manda le altre.'],
      ['Elly','Se graffia, si disinfetta subito. Niente storie.','+elly'] ],
    dopo:[ ['','La Regina perde la corona, e lo stormo si disperde verso le colline. Tra le piume batte un Cuore d’Ora.'],
      ['Pasq','Questo mettetelo da parte. Alla mia forgia ci facciamo un’arma come si deve.','+pasq'] ],
  },
  gallarate: {
    capo:'mez_falena',
    prima:[ ['','Dai finestroni rotti del cotonificio esce una nuvola di polvere chiara. Dentro la nuvola ci sono due ali.'],
      ['Vero','È venuta per la luce. O per i maglioni.','+vero'],
      ['Riki','Bocca chiusa: quella polvere addormenta.','+riki'] ],
    dopo:[ ['','La Falena Madre si posa sul cancello, chiude le ali e torna polvere. Resta un Cuore d’Ora, avvolto in un filo di seta.'],
      ['Vero','Bello. Questo non si vende: questo si monta.','+vero'] ],
  },
  samarate: {
    capo:'mez_pressa',
    prima:[ ['','Una sirena suona la fine del turno. Nessuno se ne va. Dalle officine esce un automa con la corazza gialla e un cartellino da timbrare.'],
      ['Capoturno','RITARDO: TRE GIORNI. TRATTENUTA: TUTTO.'],
      ['Mirk','Tecnicamente è in ritardo tutta la provincia.','+mirko'],
      ['Sofia','Lasciate fare a me. Qui sono di casa.','+sofy'] ],
    dopo:[ ['','Il Capoturno si ferma con un fischio. Sul cartellino compare un’ora, la prima dopo tre giorni. Nel petto gli batteva un Cuore d’Ora.'],
      ['Vero','Smontato pulito. Neanche una vite avanzata.','+vero'] ],
  },
  sacromonte: {
    capo:'mez_ombra',
    prima:[ ['','Davanti alla porta del Santuario c’è qualcuno con le mani in tasca. Ha la divisa di Ste, la barba di Ste, e gli occhi di nessuno.'],
      ['Ste di Domani','Io sono quello che è rimasto ad aspettare il sabato. Non è mai arrivato.'],
      ['Ste','E io sono quello che va a prenderselo. Spostati.'],
      ['Riki','Due Ste. Meno male che uno solo racconta barzellette.','+riki'],
      ['Sofia','Quello non sei tu. Tu, quando mi guardi, sorridi.','+sofy'] ],
    dopo:[ ['','Ste di Domani si guarda le mani mentre diventano fumo. Sembra sollevato. Dove aveva il cuore resta un Cuore d’Ora.'],
      ['Ste di Domani','Allora ci arrivi. Dille che...'],
      ['Ste','Glielo dico io. Sabato.'] ],
  },
};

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
  armaiolo: [
    { if:{ has:['strega'] }, name:'Armaiolo', lines:['Il fuoco si è spento con le lanterne, Sofia. Riaccendi loro, e riaccendo anche lui.'] },
    { if:{ has:['v_armaiolo'] }, name:'Armaiolo', lines:['Il fuoco è acceso. Fatemi vedere che cosa avete raccolto per strada.'] },
    { name:'Armaiolo', lines:['Un’arma buona è come un amico: più cose ci passi insieme, meglio ti sta in mano. Vi rifaccio le vostre, una per una.',
                             'Portatemi quello che lasciano i mostri: zanne, piume, veli, ingranaggi. Se manca qualcosa lo metto io, ma lo faccio pagare.'] },
  ],
  armaiolo_pasq: [
    { if:{ has:['pasq_join','v_armaiolo_pasq'] }, name:'Apprendista di Pasq', lines:['Maestro, il mantice è pronto! Per le armi finali ci vuole lui: io guardo e prendo appunti.'] },
    { if:{ has:['pasq_join'] }, name:'Apprendista di Pasq', lines:['Maestro! Il fuoco non l’ho mai fatto spegnere, neanche un minuto. Beh, di minuti ce n’è stato uno solo.',
                             'Portate un Cuore d’Ora, di quelli che lasciano i capi: con quello, e con la mano di Pasq, nascono le armi finali.'] },
    { name:'Apprendista di Pasq', lines:['Questa è la forgia di Pasq. Lui è davanti al portone della Collegiata, io intanto tengo acceso il fuoco.',
                             'Qualcosa so fare anch’io: portatemi quello che lasciano i mostri, e vi sistemo le armi.'] },
  ],
  bottegaio: [
    { if:{ has:['strega'] }, name:'Bottegaio', lines:['Bottega chiusa: c’è un automa che fissa la vetrina. Riaccendi le lanterne, Sofia, e riapro.'] },
    { name:'Bottegaio', lines:['Benvenuti nella mia bottega! Avvicinatevi al bancone per vedere la merce.',
                               'Confetti? Finiti. Con il tempo fermo la gente si sposa sempre domani, e domani non arriva.'] },
  ],
  oste: [
    { if:{ has:['strega'] }, name:'Oste', lines:['Sofia! Chiudo le imposte: quando le lanterne tornano verdi, riapro.'] },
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
    { name:'Allieva', lines:['Ste! È vero che sposi Sofia, la strega di Samarate? Una strega buona, eh. Che bello! Io piango ai matrimoni. Anche a quelli degli altri.'] },
  ],
  varese_casa: [
    { name:'Cittadino', lines:['Una volta dal Sacro Monte si vedeva tutta la provincia. Ora c’è solo quella nube viola, e il campanile che batte sempre le sei.'] },
  ],
  varese_casa2: [
    { name:'Cittadina', lines:['Mio cugino abita a Samarate. Dice che alle officine si è svegliato un drago d’acciaio, e che lo tiene a bada una strega. Una strega buona, coi capelli rossi e le lanterne verdi.'] },
  ],
  varese_giardiniere: [
    { name:'Giardiniere', lines:['Benvenuti ai Giardini Estensi! Persino con una strega in giro, i fiori vanno annaffiati.'] },
  ],
  varese_bimba: [
    { name:'Bimba', lines:['La mamma dice che se faccio i capricci arriva la Strega del Tempo e mi fa restare a venerdì per sempre!'] },
  ],
  varese_mercante: [
    { name:'Mercante', lines:['Frutta di stagione, stoffe di Gallarate, castagne del Campo dei Fiori!',
                              'Un abito da sposo? Ragazzo, con quei capelli ti ci vuole il blu notte.'] },
  ],
  jerago_bambino: [
    { name:'Bambino', lines:['La fontana esprime i desideri! Io ho chiesto un drago. Il papà dice di chiedere che torni domenica, che è più utile.'] },
  ],
  samarate_nonna: [
    { if:{ has:['strega'] }, name:'Nonna del parco', lines:['Sofia, meno male. Le lanterne si sono spente tutte e tre insieme, e dalle officine sono uscite certe vespe di latta...', 'Piazza, chiesa, officine: falle tornare verdi. Al buio il drago dorme male, e noi pure.'] },
    { name:'Nonna del parco', lines:['Mio marito costruiva le ali degli aerei, qui alle officine. Ci siamo sposati in primavera, sessant’anni fa.',
                                     'Il segreto? Litigare poco e ridere tanto. E scegliere bene i testimoni: sono quelli che ti riportano a casa.'] },
  ],
  varese_guardia: [
    { if:{ has:['prologo'] }, name:'Guardia', lines:['L’Accademia è a nord, oltre la piazza: il portone grande. Il Rettore vi aspetta, e non ama aspettare. Anche se, di questi tempi, non si nota.'] },
    { if:{ has:['sigillo_alba','da_fabri'], not:['sigillo_meriggio'] }, name:'Guardia',
      lines:['Il Lazzaretto tace, finalmente. A Castiglione, invece, dalla Collegiata si vede una candela accesa, sempre la stessa. Qualcuno là dentro tiene duro.'] },
    { if:{ has:['sigillo_alba'], not:['sigillo_meriggio'] }, name:'Guardia',
      lines:['Avete sistemato il Lazzaretto di Vedano? Allora provate a Castiglione Olona: dicono che un ranger si sia chiuso nella Collegiata. Uno moro, barba corta, giaccone scuro e due gatti grigi alle calcagna.'] },
    { name:'Guardia', lines:['La strada per Vedano Olona parte a sud-est. State sulla via: nei campi gironzolano brutte bestie.'] },
  ],
  vedano_custode: [
    { if:{ has:['intro_done'], not:['da_riki','sigillo_alba'] }, name:'Vecchio Sagrestano', lines:['Vi manda l’Accademia? Allora ascoltate.',
      'La Chiesa del Lazzaretto, giù a ovest, oltre il fiume, fu costruita per i malati della peste. Da quando è arrivata la nube viola, di notte la campana suona sempre la stessa ora.',
      'Dentro, la vecchia statua del guardiano si è mossa. Tiene tra le mani un sigillo che brilla come l’alba.',
      'Un samurai coi capelli lunghi è entrato prima di voi, da solo. «Torno subito», ha detto. Si gira ancora intorno, lui e la statua.'] },
    { if:{ has:['sigillo_alba','da_fabri'] }, name:'Vecchio Sagrestano',
      lines:['La campana del Lazzaretto ha smesso di suonare da sola. Quarant’anni che tengo le chiavi, e non avevo mai sentito un silenzio così bello.',
             'E tu, ranger: vai a Castiglione. La curatrice chiusa nella Collegiata, dicono, tiene a bada un’ombra con una candela sola.'] },
    { if:{ has:['sigillo_alba'] }, name:'Vecchio Sagrestano',
      lines:['La campana del Lazzaretto ha smesso di suonare da sola. Quarant’anni che tengo le chiavi, e non avevo mai sentito un silenzio così bello.',
             'A Castiglione, dicono, un ranger e una curatrice si sono chiusi nella Collegiata. E il fabbro del borgo bussa alla porta con l’ascia.'] },
    { name:'Vecchio Sagrestano', lines:['Vi manda l’Accademia? Allora ascoltate.',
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
    { if:{ has:['prologo'] }, name:'Pasq', lines:['Andate dal Rettore, a Varese. Il carro è in piazza. Io resto qui: se il portone si muove, lo saprà la mia ascia.'] },
    { if:{ has:['da_fabri'] }, name:'Pasq', lines:['Siete tornati. Bene. E c’è anche Riki. Meglio.',
      'La candela di Elly è ancora accesa. Il portone adesso ascolta: avete l’Alba.',
      'Ci sono le quattro campane del borgo da rimettere in riga, poi entriamo insieme. La mia ascia bussa a modo suo.',
      '...Ste. Quell’anello che tieni in tasca: l’hai fatto da un orefice di Varese? Si vede. Poi ne parliamo.'] },
    { name:'Pasq', lines:['Ste. Riki. Mmh. Voi cercate il Sigillo del Meriggio.',
      'È nella Collegiata, ma qualcosa di antico lo tiene stretto. E dentro ci sono Fabri ed Elly: lui ha seguito i suoi gatti fin sotto l’altare e ha preso il sigillo «in prestito», lei è corsa a riprenderlo.',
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
    { if:{ has:['prologo'] }, name:'Castellano', lines:['Vero ha acceso una luce alla finestra del mastio. Sta bene. Il cavaliere, invece, passeggia avanti e indietro da tre giorni.'] },
    { if:{ has:['sigillo_vespro'] }, name:'Castellano',
      lines:['Il castello è di nuovo silenzioso. Vero e Mirk vi hanno seguito? Lei avrà nostalgia della sua officina di Gallarate. E dove va lei, va suo marito.'] },
    { if:{ has:['da_mirko'] }, name:'Castellano', lines:['Mirko! Le tue barricate hanno tenuto: di lassù non è sceso nessuno. Nemmeno il cavaliere, che appartiene a un altro tempo e non sa scavalcare.',
      'Vero risponde ancora dalla finestra del mastio. Adesso che avete il Meriggio, il portone si può aprire: prima però smontate quello che hai montato.'] },
    { name:'Castellano', lines:['Nel Castello di Jerago si è insediato un cavaliere che non appartiene a questo tempo. Vero, la fata meccanica di Gallarate, era salita a riparare l’orologio del mastio ed è rimasta dentro!',
      'E suo marito Mirko, il geniere, quello che tutti chiamano Mirk, è entrato a riprenderla con un visore, un computer al polso e un ponte smontabile. Da allora dalle finestre escono scintille fatate, e il portone è tutto barricate.'] },
  ],
  jerago_contadina: [
    { name:'Contadina', lines:['Da Jerago, scendendo a sud, c’è Gallarate; e da lì, a ovest, Samarate. O almeno c’era: chi prende quella strada, ormai, torna indietro senza aver girato.'] },
  ],
  samarate_meccanico: [
    { if:{ has:['strega'] }, name:'Meccanico', lines:['Automi in strada, Sofia. Io ne ho smontato uno. Gli altri due si sono offesi.'] },
    { name:'Meccanico', lines:['Qui una volta si costruivano macchine volanti, sai? Adesso le officine si sono costruite... qualcos’altro.'] },
  ],
  samarate_pilota: [
    { if:{ has:['strega'] }, name:'Vecchio Pilota', lines:['La strada per Gallarate si è arrotolata. Per uscire da qui, ormai, si vola. Io ho il brevetto scaduto, ma tu...'] },
    { name:'Vecchio Pilota', lines:['Ho volato su mezzo mondo, ma un drago d’acciaio non l’avevo mai visto. Quasi quasi è bello.'] },
  ],

  // --- Vedano Olona: i genitori di Ste ---
  ste_piera: [
    { if:{ has:['game_done'] }, name:'Piera', lines:['Ho pianto solo due volte: all’inizio e alla fine. In mezzo, ho pianto piano.', 'Venite a pranzo domenica, tu e Sofia. E dillo anche agli altri: dove si mangia in dieci si mangia in dodici.'] },
    { if:{ has:['eterna_vinta'] }, name:'Piera', lines:['È sabato! È SABATO! Ste, cosa ci fai ancora qui? Corri a Daverio! Noi arriviamo: tuo padre cerca la cravatta.'] },
    { if:{ has:['mappa_inizio'], not:['mappa_ok'] }, name:'Piera', lines:['Ste è al computer con Mirko? Come ai tempi dell’università. Allora vi do qualcosa da portargli: quei due, quando scrivono, non mangiano.'] },
    { if:{ has:['mappa_ok'] }, name:'Piera', lines:['Una mappa della brughiera! E funziona? Tesoro, bravissimo. Adesso però riposati, che domani ti sposi. Quando arriva, domani.'] },
    { name:'Piera', lines:['Ste! Tesoro, entra! È venerdì da tre giorni e io ho il vestito per il matrimonio già stirato. Tre volte.', 'Scaldatevi al camino, tutti quanti. Nel forziere accanto al camino c’è qualcosa per il viaggio.'] },
  ],
  ste_sergio: [
    { if:{ has:['game_done'] }, name:'Sergio', lines:['Bella cerimonia. E il prato di Villa Morotti... tenuto come si deve. Sono fiero di te, Ste.'] },
    { if:{ has:['eterna_vinta'] }, name:'Sergio', lines:['Il campanile ha battuto le sette. Dopo tre giorni. Vai, figliolo: ci vediamo in chiesa, in prima fila.'] },
    { if:{ has:['mappa_inizio'], not:['mappa_ok'] }, name:'Sergio', lines:['Un ponte lo si prova camminandoci, e una mappa pure. Dite a Ste di salvare spesso.'] },
    { name:'Sergio', lines:['Ste. Ho sistemato il giardino per le foto, e acceso il camino. La legna dura: il tempo è fermo anche per lei.', 'Va’ a sistemare questa faccenda. E porta i tuoi amici: è per questo che uno se li tiene.'] },
  ],

  // --- Samarate: i genitori di Sofia ---
  sofy_cinzia: [
    { if:{ has:['strega'] }, name:'Cinzia', lines:['Vai, tesoro. Il vestito lo sorveglio io. E mettiti il cappello, che di sera rinfresca.'] },
    { if:{ has:['game_done'] }, name:'Cinzia', lines:['Che cerimonia! Ho pianto dalla prima candela all’ultima. E si erano accese tutte da sole: quella è mia figlia.', 'Qui la porta è sempre aperta. Anche per i gatti: con Spugna ormai dividono il divano.'] },
    { if:{ has:['eterna_vinta'] }, name:'Cinzia', lines:['È SABATO! Il vestito, le scarpe, il velo... Mario, le chiavi! Ste, tu non hai visto niente. Ci vediamo in chiesa!'] },
    { if:{ has:['sigillo_notte'] }, name:'Cinzia', lines:['Dalle officine non viene più un rumore. Adesso manca solo la strega, quella cattiva. Quella buona ce l’abbiamo già in famiglia.'] },
    { name:'Cinzia', lines:['Sofia! Ste! Entrate, entrate tutti! È venerdì da tre giorni e il vestito è pronto da tre giorni.', 'Ste, là in fondo non si guarda. C’è un lenzuolo apposta. Riposatevi davanti al camino, piuttosto: nel forziere c’è qualcosa per il viaggio.'] },
  ],
  sofy_mario: [
    { if:{ has:['strega'] }, name:'Mario', lines:['Tre lanterne: la piazza, la chiesa, le officine. Io tengo d’occhio il cancello.'] },
    { if:{ has:['game_done'] }, name:'Mario', lines:['Benvenuto in famiglia, Ste. Ufficialmente, dico. Per il resto lo eri già.'] },
    { if:{ has:['eterna_vinta'] }, name:'Mario', lines:['L’ho accompagnata a scuola, l’ho accompagnata al suo primo volo... e adesso la accompagno all’altare. Andate, che se arrivo tardi io è un guaio.'] },
    { if:{ has:['sigillo_notte'] }, name:'Mario', lines:['Il drago è spento? Allora posso togliere le lanterne dal cancello. ...No, dài. Fanno compagnia.'] },
    { name:'Mario', lines:['Ste! Ragazzi! Le lanterne sono rimaste verdi: ho fatto il giro ogni ora. Che poi è sempre la stessa ora.', 'Cinzia è dentro. Pulitevi i piedi: non lo dico io, lo dice lei.'] },
  ],

  // --- Castiglione: il Caffè Lucioni ---
  caffe_gianna: [
    { if:{ has:['game_done'] }, name:'Gianna', lines:['Gli sposi! Oggi offre la casa. Domani pure, che domani finalmente esiste.'] },
    { if:{ has:['eterna_vinta'] }, name:'Gianna', lines:['È sabato! Ho servito lo stesso cappuccino per tre giorni, e adesso il cliente l’ha finito. Un caffè al volo e via, in chiesa!'] },
    { name:'Gianna', lines:['Benvenuti al Caffè Lucioni! Sedetevi, che vi preparo un caffè come si deve.', 'Il segreto è uno solo: chi beve il caffè insieme, poi combatte meglio insieme.'] },
  ],
  castiglione_laura: [
    { if:{ has:['game_done'] }, name:'Laura', lines:['Il portafedi l’avete messo in bella vista? Bene. Pasq fa finta di niente, ma me l’ha chiesto due volte.'] },
    { if:{ has:['eterna_vinta'] }, name:'Laura', lines:['È sabato! Pasq ha lucidato il portafedi quattro volte. Portatelo in chiesa, prima della quinta.'] },
    { if:{ has:['pasq_join'] }, name:'Laura', lines:['L’ha intagliato di là, nel laboratorio in cortile. Io tenevo la lanterna, lui tratteneva il fiato.', 'Le biciclette vanno? Il verde l’ho scelto io. Anche il rosso. Anche tutto il resto.', 'Scaldatevi pure al camino. E riportatemi Pasq intero.'] },
    { if:{ has:['prologo'] }, name:'Laura', lines:['Pasq è davanti al portone della Collegiata da venerdì. Da tutti i venerdì.', 'Quando una porta non si apre, la prende sul personale. Andate dal Rettore, a Varese: lui saprà che cosa fare.'] },
    { name:'Laura', lines:['Ciao! Io sono Laura, la ragazza di Pasq. Abitiamo qui, a due passi dal caffè di Carluccio. La casetta in cortile è il suo laboratorio.', 'Lui è davanti alla Collegiata: quando una porta non si apre, la prende sul personale. Se entrate insieme, ditegli che la lanterna è accesa.'] },
  ],
  caffe_carluccio: [
    { if:{ has:['game_done'] }, name:'Carluccio', lines:['Le brioche sono di oggi. Oggi! Capite che soddisfazione?'] },
    { if:{ has:['eterna_vinta'] }, name:'Carluccio', lines:['Ho girato la pagina del calendario. Mi tremava la mano, giuro.'] },
    { name:'Carluccio', lines:['Le brioche sono di venerdì. Freschissime: è sempre venerdì.', 'Qui vicino, dietro quel cancello con la siepe, stanno Pasq e Laura. Lui batte il ferro e lei tiene il ritmo: per me è meglio del juke-box, che ha un disco solo.'] },
  ],
  caffe_elena: [
    { if:{ has:['game_done'] }, name:'Elena', lines:['Quel cliente fermo da tre giorni al tavolo in fondo ha pagato il conto. Tre volte. L’ho mandato a casa.'] },
    { name:'Elena', lines:['La mamma fa il caffè, il papà racconta le storie. Io faccio tutto il resto.', 'Tengo anche due cose utili per chi viaggia. Date un’occhiata.'] },
  ],

  // --- Castiglione, il borgo antico: Arte e degustazione ---
  borgo_rosso: [
    { if:{ has:['game_done'] }, name:'Vignaiola', lines:['Gli sposi e tutta la compagnia! Rosso della valle, annata nuova. Nuova davvero, stavolta.'] },
    { if:{ has:['arte_ok'] }, name:'Vignaiola', lines:['Ecco dove vi avevo visti! Tavolo in fondo, ogni anno, sempre gli ultimi ad alzarvi.', 'Rosso della valle. E sull’etichetta c’è di nuovo l’anno: guardate che bello.'] },
    { name:'Vignaiola', lines:['Rosso della valle! Di che annata? ...Che strano. Ce l’ho sulla punta della lingua.', 'Sull’etichetta c’era un numero. Adesso è bianca, e non me ne ricordo nemmeno uno.'] },
  ],
  borgo_bianco: [
    { if:{ has:['arte_ok'] }, name:'Vignaiolo', lines:['Il bianco si beve fresco e si ricorda a lungo. Da oggi, di nuovo.'] },
    { name:'Vignaiolo', lines:['Il ghiaccio è lo stesso di venerdì. Non si scioglie. Per noi dei bianchi, il tempo fermo ha i suoi vantaggi.'] },
  ],
  borgo_formaggi: [
    { if:{ has:['arte_ok'] }, name:'Casaro', lines:['Questo ha dodici mesi. Lo dice il cartellino, e adesso il cartellino dice la verità.'] },
    { name:'Casaro', lines:['Stagionato... quanto? Il cartellino è vuoto. Mio nonno mi toglierebbe il coltello di mano.', 'Quei due gatti grigi li conosco. Li conosco? Il formaggio lo sposto più in là, per sicurezza.'] },
  ],
  borgo_salumi: [
    { if:{ has:['arte_ok'] }, name:'Norcino', lines:['Taglio fine, come piace a voi. Me lo sono ricordato da solo, guardate un po’.'] },
    { name:'Norcino', lines:['Salame affettato al coltello! C’è un signore con la spada che ogni anno si offre di farlo lui. O me lo sono sognato?'] },
  ],
  borgo_ceramiche: [
    { if:{ has:['arte_ok'] }, name:'Ceramista', lines:['Sotto ogni piatto scrivo la data. Sono tornate tutte. Ho pianto su una zuppiera.'] },
    { name:'Ceramista', lines:['Sotto ogni piatto scrivo la data. Oggi li ho girati tutti: niente. Come se li avessi fatti nessuna sera.'] },
  ],
  borgo_miele: [
    { if:{ has:['arte_ok'] }, name:'Apicoltore', lines:['Acacia, castagno e tiglio. Le api sono tornate a litigare: buon segno.'] },
    { name:'Apicoltore', lines:['Acacia, castagno e tiglio. Un assaggio non si nega a nessuno.', 'Le api stanno ferme a mezz’aria da venerdì. Educatissime. Non mi piace.'] },
  ],
  borgo_polenta: [
    { if:{ has:['arte_ok'] }, name:'Polentaia', lines:['La polenta è venuta su! Tre giorni di mestolo, ma è venuta su.'] },
    { name:'Polentaia', lines:['Giro la polenta da venerdì. Tutti i venerdì. Ho un braccio così e l’altro così.', 'E il paiolo dei tavoli si svuota da solo. Qualcuno assaggia senza chiedere.'] },
  ],
  borgo_castagne: [
    { name:'Caldarrostaio', lines:['Calde, calde! Attenti alle dita. Lo dico ogni anno, e ogni anno c’è chi non ascolta.'] },
  ],
  borgo_pittrice: [
    { if:{ has:['arte_ok'] }, name:'Pittrice', lines:['La tavolata è tornata intera, con la data e tutto il resto.', 'L’avevo dipinta il primo anno, da lontano. Eravate gli unici che si divertivano anche quando pioveva.'] },
    { if:{ has:['arte_via'] }, name:'Pittrice', lines:['Il quadro grande mi si scolora sotto gli occhi. Non è la luce e non è la vernice: è come se se lo stessero bevendo.'] },
    { name:'Pittrice', lines:['Arte da una parte, degustazione dall’altra. In mezzo ci si perde: è il bello della festa.'] },
  ],
  borgo_maestro: [
    { if:{ has:['game_done'] }, name:'Maestro di cantina', lines:['L’avete aperta, poi, quella bottiglia? Non ditemelo. Lo vedo dalla faccia.', 'Ci vediamo qui l’anno prossimo.'] },
    { if:{ has:['arte_ok'] }, name:'Maestro di cantina', lines:['La cantina è silenziosa, le annate sono al loro posto. La botte grande l’ho girata col tappo verso il muro.', 'Ci vediamo qui l’anno prossimo. Che bella frase.'] },
    { if:{ has:['arte_via'] }, name:'Maestro di cantina', lines:['Dalla cantina sento cantare. Io lì dentro ho solo botti. Le botti, di solito, non cantano.'] },
    { name:'Maestro di cantina', lines:['Benvenuti ad Arte e degustazione! Il borgo antico apre i cortili: quadri a sinistra, cucina a destra, vino dappertutto.', 'La festa doveva durare una sera. Siamo al terzo giorno della stessa.'] },
  ],
  borgo_nonna: [
    { if:{ has:['arte_ok'] }, name:'Signora col calice', lines:['Adesso ricordo: ho conosciuto mio marito qui, davanti ai formaggi. Lui guardava i formaggi.'] },
    { name:'Signora col calice', lines:['Ho conosciuto mio marito a questa festa. Era... davanti a un banco. Quale banco? Che sciocca, non mi viene.'] },
  ],
  borgo_bimbo: [
    { if:{ has:['arte_ok'] }, name:'Bimbo', lines:['Il gatto con l’orecchio storto mi ha rubato una crosta. Il migliore della festa.'] },
    { name:'Bimbo', lines:['Ho visto una goccia viola che andava in salita! Nessuno mi crede.'] },
  ],

  // --- Varese: l'Università dell'Insubria ---
  ateneo_portinaio: [
    { if:{ has:['game_done'] }, name:'Portinaio', lines:['Congratulazioni allo sposo! In bacheca c’è ancora la vostra foto della laurea. No, scherzo: quella l’ha presa il Laboratorio Rosso.'] },
    { if:{ has:['eterna_vinta'] }, name:'Portinaio', lines:['È sabato: per la prima volta in tre giorni posso chiudere a chiave. Fate con calma, però: al secondo piano studiano ancora.'] },
    { name:'Portinaio', lines:['Università dell’Insubria, buonasera. L’orario di chiusura è alle sei e un quarto. Capite il mio problema.', 'Il Laboratorio Rosso è al secondo piano. Ci sono due ragazzi che studiano da venerdì. Se salite, portate i saluti.'] },
  ],
  varese_studentessa: [
    { if:{ has:['game_done'] }, name:'Studentessa', lines:['Ho dato l’esame. Trenta. Dopo tre venerdì di ripasso, vorrei vedere.'] },
    { if:{ has:['eterna_vinta'] }, name:'Studentessa', lines:['È arrivato domani! L’esame è OGGI! Dove ho messo gli appunti?'] },
    { name:'Studentessa', lines:['Ho l’esame domani. Domani non arriva. Non sono mai stata così preparata in vita mia.'] },
  ],

  smoke_zio: [
    { if:{ has:['eterna_vinta'] }, name:'Zio di Mirko',
      lines:['Per il matrimonio abbiamo finito nastri, buste e coriandoli. Smoke One chiude sabato: siamo tutti a Daverio!'] },
    { if:{ has:['mappa_ok'] }, name:'Zio di Mirko',
      lines:['Mirko! Vero! Una mappa intera fatta al computer? E la nostra carta millimetrata? ...Va bene, ti perdono: è venuta bene.'] },
    { if:{ has:['mappa_inizio'] }, name:'Zio di Mirko',
      lines:['Vero! E Mirko dov’è? Al computer, con Ste? Allora non lo aspettiamo in piedi.'] },
    { if:{ has:['sigillo_vespro'] }, name:'Zio di Mirko',
      lines:['Mirko! Vero! Sani e salvi! Tuo zio non era preoccupato. Tua zia ha riordinato il negozio quattro volte.'] },
    { if:{ has:['prologo'] }, name:'Zio di Mirko', lines:['Andate, andate. Al negozio ci pensiamo noi. E state attenti, per strada.'] },
    { if:{ has:['da_mirko'] }, name:'Zio di Mirko', lines:['Mirko! Ste! Bentornati. La luce del mastio è ancora accesa: Vero ti aspetta. Venite al bancone, se vi serve qualcosa per salire.'] },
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
      lines:['Vero! Bentornata! Ho tenuto aperto io. C’è il computer delle fatture che si è messo a disegnare strade da solo: ci dai un’occhiata tu?'] },
    { name:'Garzone', lines:['Benvenuti alle Officine Scavello. Qui lavora Vero, la più brava di Gallarate. Adesso non c’è: è salita al castello di Jerago a riparare un orologio.',
                             'Le macchine? Partono tutte. È che poi tornano indietro da sole.'] },
  ],
  officina_giuseppe: [
    { if:{ has:['game_done'] }, name:'Giuseppe', lines:['Caro Esteban, è stata una cerimonia splendida, sobria e piena d’affetto. Vi ringrazio di cuore per avermi voluto con voi.',
                                                        'Vi auguro una vita lunga, serena e ben regolata. Con un poco di cura, le cose belle non si guastano.'] },
    { if:{ has:['eterna_vinta'] }, name:'Giuseppe', lines:['Buongiorno, Esteban, e finalmente buon sabato. Permettetemi di farvi i miei più sinceri auguri.',
                                                           'Ripongo gli attrezzi, mi sistemo il papillon e vi raggiungo a Daverio. Non vorrei mai far attendere una sposa.'] },
    { if:{ has:['mappa_ok'] }, name:'Giuseppe', lines:['Dunque la strada per Samarate è di nuovo al suo posto. Un lavoro ammirevole, Esteban, lasciatemelo dire.',
                                                       'Andate con calma, e abbiate cura gli uni degli altri. Questa porta, per voi, resta aperta.'] },
    { if:{ has:['bisonte_ok'] }, name:'Giuseppe', lines:['Lo sentite, Esteban, il Bisonte? Che voce rotonda. Un motore, quando lo si ascolta con pazienza, dice sempre di che cosa ha bisogno.',
                                                         'Mia figlia questa pazienza ce l’ha da quando era bambina. Ne sono molto orgoglioso.'] },
    { if:{ has:['mappa_inizio'] }, name:'Giuseppe', lines:['Mio genero ed Esteban sono assorti nel loro lavoro. Parlo piano, per non disturbarli.',
                                                           'Se posso esservi utile in qualche modo, non esitate a chiedere. È un piacere, davvero.'] },
    { if:{ has:['sigillo_vespro'] }, name:'Giuseppe', lines:['Vero, tesoro. Che gioia riaverti qui. Non ero preoccupato: so quanto vali. Ma ora sono più contento.',
                                                             'E voi siate i benvenuti. Esteban, vi sono grato di averla accompagnata fino a casa.'] },
    { name:'Giuseppe', lines:['Buonasera, Esteban, e benvenuti a tutti. Giuseppe Scavello, il padre di Veronica. È un vero piacere conoscervi.',
                             'Perdonate la chiave inglese: domani ci sono delle nozze e mi ero già vestito, ma un motore in attesa merita la stessa cortesia di un ospite.',
                             'Mia figlia è salita al castello di Jerago per un orologio. Se la incontrate, abbiate la gentilezza di dirle che suo padre la pensa.'] },
  ],
  mappa_ste: [
    { if:{ has:['bisonte_ok'] }, name:'Ste', lines:['Ci siamo quasi. Vieni davanti al PC: tracciamo la strada.'] },
    { if:{ has:['punto_brughiera'] }, name:'Ste', lines:['Mancano solo il cotonificio e la corrente. Se salta adesso, piango. E Riki piange con me.'] },
    { name:'Ste', lines:['Il programma legge le strade di OpenStreetMap, trova gli incroci e calcola il percorso. In teoria. In pratica, per ora, conosce benissimo la rotonda qui fuori.',
                         'Ci servono le tre paline: piazza, brughiera e cotonificio. Vero, siamo nelle tue mani.'] },
  ],
  mappa_gnagno: [
    { if:{ has:['bisonte_ok'] }, name:'Mirk', lines:['Amore, il minimo del Bisonte si sente da qui. Musica. Vieni, che finiamo.'] },
    { if:{ has:['punto_piazza'] }, name:'Mirk', lines:['Le paline tengono. Dritte come le pianto io. Quasi.'] },
    { name:'Mirk', lines:['Io detto i rilievi, Ste scrive il codice. Come all’università: solo che allora non avevo una moglie che mi portava il caffè.',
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
      lines:['Eccovi! La chiesa è pronta, gli invitati sono seduti e Mirk ha già montato l’arco di fiori. Regge duecento chili, dice.',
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
      lines:['Da grande mi sposo anch’io a Daverio. E ci arrivo in scopa, come Sofia!'] },
    { if:{ has:['eterna_vinta'] }, name:'Bimba',
      lines:['Io lancio il riso! La mamma ha detto solo all’uscita, però.'] },
    { name:'Bimba', lines:['Perché il campanile suona sempre le sei? Io voglio che arrivi domani: c’è la festa!'] },
  ],
};

const DEDICA = ['','Questa avventura è dedicata a Riki, Fabri e Mirk. Compagni di tante avventure.'];

export const EVENTS = {
  intro: {
    map:'accademia', when:'enter', if:{ not:['intro_done'] },
    steps:[
      { d:[
        // l'amico che parte con Ste ha già il suo guaio; la notizia arriva comunque qui
        ['','Accademia del Sacro Monte, aula magna. Fabri entra senza bussare, Ste chiude il portone. Il Rettore Cid alza gli occhi dai libri.','fabri'],
        ['Fabri','Rettore! Elly ed Edo sono chiusi nella Collegiata con un’ombra che urla, il tempo si è fermato e Whiskey non ha ancora mangiato. In ordine di importanza!','fabri'],
        ['Ste','Un attimo solo, prima. Fabri, siediti. Ho chiesto a Sofia di sposarmi.','fabri'],
        ['Fabri','...','fabri'],
        ['Ste','Ha detto sì.','fabri'],
        ['Fabri','LO SAPEVO! Anzi no, non lo sapevo, ma Gin se lo sentiva nei baffi! Quando?','fabri'],
        ['','Accademia del Sacro Monte, aula magna. Dal portone spunta una luce azzurra, poi un visore acceso, poi Mirk, poi Ste. Il Rettore Cid alza gli occhi dai libri.','mirko'],
        ['Mirk','Permesso. Genio militare. Mia moglie è chiusa nel castello di Jerago con un cavaliere di ottocento anni. Avete un manuale?','mirko'],
        ['Ste','Un attimo solo, prima. Mirk, siediti. Ho chiesto a Sofia di sposarmi.','mirko'],
        ['Mirk','E ha detto sì, spero. Se no perché mi fai sedere.','mirko'],
        ['Ste','Ha detto sì.','mirko'],
        ['Mirk','Te lo dico da uomo sposato: ottima idea. ...Vieni qui, dai. Quando?','mirko'],
        ['','Accademia del Sacro Monte — aula magna. Venerdì, ore 18:00. Di nuovo.','riki'],
        ['Riki','Ste. Hai la faccia di chi deve dire una cosa importante e non sa da dove cominciare.','riki'],
        ['Ste','Ho chiesto a Sofia di sposarmi.','riki'],
        ['Riki','...','riki'],
        ['Ste','Ha detto sì.','riki'],
        ['Riki','LO SAPEVO. Lo sapevo da quando l’hai guardata la prima volta. Quando?','riki'],
        ['Ste','Domani a mezzogiorno, nella chiesa di Daverio, vicino a Villa Morotti. Il Rettore celebra.'],
        ['Rettore Cid','Celebrerei volentieri, Ste. Se domani arrivasse.'],
        ['Ste','Rettore?'],
        ['Rettore Cid','Questa notte una strega si è insediata nel Santuario del Sacro Monte. Si fa chiamare Eterna, la Strega del Tempo.'],
        ['Rettore Cid','Ha fermato le ore della provincia: è venerdì sera da tre giorni. I campanili battono sempre le sei. Il vostro sabato non verrà mai.'],
        ['Riki','Ha fermato il tempo... proprio alla vigilia delle tue nozze. Non è una coincidenza.','riki'],
        ['Fabri','Ha fermato il tempo proprio alla vigilia delle tue nozze? Che cattiveria. E che mira.','fabri'],
        ['Mirk','Ha fermato il tempo alla vigilia delle tue nozze. Non è un guasto, è un sabotaggio.','mirko'],
        ['Rettore Cid','Il Santuario è protetto da una barriera che cede solo ai Quattro Sigilli delle Ore: Alba, Meriggio, Vespro e Notte.'],
        ['Rettore Cid','Sono custoditi a Vedano Olona, Castiglione Olona, Jerago e Samarate, da custodi corrotti dal potere di Eterna.'],
        ['Fabri','Castiglione! L’ombra, il Meriggio, e un portone che dice «prima l’Alba». Allora si comincia da Vedano!','fabri'],
        ['Mirk','Jerago, il Vespro: ce l’ha in mano il cavaliere. E il portone del castello vuole prima il Meriggio.','mirko'],
        ['Rettore Cid','E il Meriggio vuole l’Alba. Si va in ordine, come le ore: Vedano, Castiglione, Jerago.','mirko'],
        ['Mirk','Segnato. Vero ha polvere di fata e chiave inglese: tiene. Io intanto accorcio la strada.','mirko'],
        ['Ste','Quattro sigilli, quattro mostri, una strega. E poi un matrimonio.'],
        ['Ste','Riki, c’è un’altra cosa. Non mi sposo senza i miei amici: Fabri è in giro coi suoi gatti per la valle dell’Olona, Mirk è a Jerago con Vero, sua moglie, Sofia tiene a bada le officine di Samarate.','riki'],
        ['Ste','Li ritroviamo tutti. E quando saremo tutti insieme, ho una domanda da fare. A te, a Fabri e a Mirk.','riki'],
        ['Riki','Una domanda? A me? ...Ste, se è quello che penso, mi metto a piangere adesso.','riki'],
        ['Rettore Cid','Riki è già a Vedano. Ha sentito la campana del Lazzaretto ed è partito da solo, senza aspettare nessuno.','!riki'],
        ['Ste','Riki. Ovviamente.','!riki'],
        ['Ste','C’è un’altra cosa. Non mi sposo senza i miei amici: Riki, Elly e Pasq a Castiglione, Mirk e Vero a Jerago. E Sofia, che tiene a bada le officine di Samarate.','fabri'],
        ['Ste','C’è un’altra cosa. Non mi sposo senza i miei amici: Riki, Vero, Pasq, Fabri ed Elly nella valle dell’Olona. E Sofia, che tiene a bada le officine di Samarate.','mirko'],
        ['Ste','Li ritroviamo tutti. E quando saremo tutti insieme, ho una domanda da fare. A Riki, a Mirk e a te, Fabri.','fabri'],
        ['Fabri','Una domanda? Da ranger o da amico?','fabri'],
        ['Ste','Da amico. La più importante.','fabri'],
        ['Ste','Li ritroviamo tutti. E quando saremo tutti insieme, ho una domanda da fare. A Riki, a Fabri e a te, Mirk.','mirko'],
        ['Mirk','Falla adesso, che risparmiamo tempo.','mirko'],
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
        ['Riki','STE! Fate piano. Sono tre giorni che giro intorno a quella statua, e lei gira con me.','!riki'],
        ['Ste','Da solo, Riki?','!riki'],
        ['Riki','Suonava una campana. Qualcuno doveva pur cominciare.','!riki'],
        ['Fabri','Tre giorni, e nemmeno un’impronta per terra. Quella statua si muove senza camminare. Non mi piace.','fabri'],
        ['Mirk','Tre giorni, e nemmeno una barricata. Ci penso io.','mirko'],
        ['Riki','Quella statua in fondo... si è appena girata.','riki'],
        ['Riki','Ecco. Si è girata di nuovo.','!riki'],
        ['???','CHI... DISTURBA... IL RIPOSO... DEI MIEI MALATI...'],
        ['Ste','Il guardiano del lazzaretto. Eterna lo ha svegliato dopo quattro secoli.'],
        ['Ste','Riki, una cosa veloce. Sposo Sofia. Domani.','!riki'],
        ['Riki','...Me lo dici ADESSO?','!riki'],
        ['Ste','Non c’era mai il momento giusto.','!riki'],
        ['Riki','Lo sapevo. Lo sapevo dalla prima volta che l’hai guardata. ...Allora ultima avventura da scapolo, Ste. Facciamola bene.','!riki'],
        ['Riki','Ultima avventura da scapolo, Ste. Facciamola bene.','riki'],
        ['Ste','Solo noi due, come ai vecchi tempi. Io lo rallento, tu lo tagli.','riki'],
        ['Ste','Io lo rallento, Riki lo taglia.','fabri,mirko'],
        ['Fabri','E io?','fabri'],
        ['Ste','Tu agli occhi. E i gatti alle caviglie.','fabri'],
        ['Fabri','Gin, Whiskey: caviglie di pietra. Attenti ai denti.','fabri'],
        ['Mirk','Pietra vecchia, giunti consumati. Io lo faccio inciampare.','mirko'],
      ]},
      { battle:'boss_golem' },
      { d:[
        ['','Il Guardiano si ferma, si inginocchia e torna statua. Tra le sue mani di pietra brilla il SIGILLO DELL’ALBA.'],
        ['Riki','Uno su quattro. E la sposa ti aspetta ancora.'],
        ['Ste','Il prossimo è a Castiglione Olona. E là, se le voci sono vere, c’è Fabri.','!fabri'],
        ['Fabri','Adesso il portone di Castiglione non ha più scuse. Elly, arriviamo!','fabri'],
        ['Riki','Vengo con voi. Dove vai tu, vado io: è la regola.','!riki'],
        ['Ste','Meno male. E quando saremo tutti insieme ho una domanda da farti. A te, a Fabri e a Mirk.','!riki'],
        ['Riki','Una domanda? A me? ...Ste, se è quello che penso, mi metto a piangere adesso.','!riki'],
        ['','Riki si è unito alla squadra!','!riki'],
        ['','Hai ottenuto il Sigillo dell’Alba (1/4)! Prossima meta: Castiglione Olona.'],
      ]},
      { join:'riki' },
      { flag:'sigillo_alba' }, { heal:true },
      { mezzo:'cavallo', d:[
        ['','Dal chiostro arriva uno scalpitio. Quattro cavalli, sellati e senza nessuno in groppa, si sono rifugiati qui la sera in cui si è fermato il tempo.'],
        ['Riki','Sulle selle c’è scritto «Cascina dei Cavalli». Sono di Agnese, sulla strada per Varese.'],
        ['Ste','Allora glieli riportiamo. Con calma: prima facciamo il giro della provincia.'],
        ['','Avete i cavalli!'],
      ]},
    ],
    doneSteps:[ { d:[['','La chiesa è silenziosa. Il guardiano veglia di nuovo, immobile, come ha fatto per secoli.']] } ],
  },

  // la pista delle annate: Fabri, i gatti e lo Spirito di Vino (js/borgo.js)
  arte_apre: { steps:[
    { d:[
      ['','Giù dalla gradinata, sotto la piazza, il borgo antico è in festa: lucine da una finestra all’altra, bancarelle di vino e di formaggi, i quadri nei cortili e tutta la valle in giro col calice. Arte e degustazione.'],
      ['Ste','Ci veniamo ogni anno. Da quanti anni?'],
      ['Fabri','Da tantissimi. A un certo punto ho perso il conto, e non era nemmeno tardi.'],
      ['Riki','Le bancarelle sono sempre quelle. Noi anche.','+riki'],
      ['Vignaiola','Benvenuti! Prima volta da queste parti?'],
      ['Fabri','...Prima volta? Mi versa da bere da una vita!'],
      ['','Sulle bottiglie le etichette sono bianche. Manca l’annata, su tutte.'],
      ['Mirk','Anche sui manifesti. C’è il giorno e c’è il mese. L’anno, no.','+mirko'],
      ['Fabri','Fermi. Guardate i gatti.'],
      ['','Gin e Whiskey hanno il naso a terra. Tra le pietre brilla una fila di gocce viola.'],
      ['Fabri','Qualcuno si è portato via le annate. Tutte le sere passate qui, una per una. E se le beve.'],
      ['Ste','Una pista tra mille persone, tre cortili e dieci odori diversi.'],
      ['Fabri','È il mio lavoro, Ste. Stavolta fate strada a me e ai due colleghi. E non pestate le gocce.'],
    ]},
    { flag:'arte_via' },
  ] },
  arte_1: { steps:[
    { d:[
      ['','Una goccia di vino sta ferma a un dito da terra. Non cade.'],
      ['Fabri','Non sa di uva. Sa di pioggia. È l’anno che è venuto giù il diluvio e siamo rimasti sotto il tendone a cantare.'],
      ['Ste','È vero! Come ho fatto a dimenticarlo?'],
      ['Fabri','Non l’hai dimenticato. Te l’hanno preso. Finché la goccia era qui, non ce l’avevi tu.'],
      ['Elly','Fammi vedere gli occhi. ...Stai bene. Hai solo un buco nella testa, a forma di festa.','+elly'],
      ['Riki','Io ricordo soltanto che cantavate male.','+riki'],
      ['Fabri','Le gocce salgono verso il cortile dei quadri. Gin, Whiskey: piano, e niente salame.'],
    ]},
    { flag:'arte_1' },
  ] },
  arte_2: { steps:[
    { d:[
      ['','Un quadro grande: una tavolata sotto le lucine, quattro amici di spalle, un gatto. In basso, dove c’era la data, la tela è bianca.'],
      ['Ste','Quelli siamo noi.'],
      ['Fabri','Il primo anno. Guarda le schiene: Ste, Riki, io, Mirk. E Gin che non voleva stare in posa.'],
      ['Riki','Si vede che la mia è la schiena migliore.','+riki'],
      ['','Mentre Fabri parla, una delle figure perde un po’ di colore.'],
      ['Fabri','Prima si beve le sere. Poi si beve chi c’era seduto. No. Questa no.'],
      ['Pasq','Per terra. Tappi.','+pasq'],
      ['Fabri','Tappi di sughero, tutti nella stessa direzione. Portano alla corte del gusto, dall’altra parte della piazza.'],
    ]},
    { flag:'arte_2' },
  ] },
  arte_3: { steps:[
    { d:[
      ['','Tra i tavoli c’è un mucchio di tappi. Su ognuno era stampato un anno. Adesso sono tutti lisci.'],
      ['Fabri','Whiskey soffia. Whiskey non soffia mai, si limita a giudicare.'],
      ['','I calici sul tavolo si svuotano da soli, uno alla volta. Con molta educazione.'],
      ['Ste','Ombre.'],
      ['Fabri','Ombre che bevono gratis. Quelle le cacciano da tutte le feste.'],
    ]},
    { flag:'arte_3' },
  ] },
  arte_botte: { steps:[ { d:[['','La botte grande della cantina. Da dentro qualcuno conta sottovoce, ridacchia e perde il segno. Poi tace, come se vi avesse sentiti.']] } ] },
  arte_quadro: { steps:[ { d:[
    ['','Una tavolata sotto le lucine, quattro amici di spalle e un gatto. Il cartellino dice «La tavolata». Al posto della data c’è solo la tela.'],
    ['Ste','Ci assomigliano.','+ste'],
  ] } ] },
  arte_quadro_dopo: { steps:[ { d:[
    ['','«La tavolata»: quattro amici di spalle, un gatto e, in basso, la scritta dorata «il primo anno».'],
    ['Fabri','Ogni volta che lo guardo, Gin è un po’ più offeso.','+fabri'],
    ['Ste','L’anno prossimo ci mettiamo girati dall’altra parte.','+ste'],
  ] } ] },
  arte: {
    steps:[
      { d:[
        ['','In fondo alla cantina la botte grande trema, ride e canta. Tutto insieme.'],
        ['???','...hic! Questa sa di primo bacio dietro il campanile. Questa sa di pioggia. E QUESTA... oh, questa sa di quattro amici e due gatti!'],
        ['Fabri','Quella rimettila giù.'],
        ['???','E perché? Il tempo è fermo! Un’annata nuova non arriverà mai più. Tanto vale finire quelle vecchie!','~eterna_vinta'],
        ['???','E perché? Il tempo è ripartito, e la gente col tempo si dimentica! Tanto vale che le finisca io!','#eterna_vinta'],
        ['Ste','Chi sei?'],
        ['???','Lo Spirito di Vino! L’unico! Il millesimato! ...hic!'],
        ['Pasq','Un gioco di parole. Stiamo per combattere contro un gioco di parole.','+pasq'],
        ['Riki','Posso affettarlo?','+riki'],
        ['Fabri','Lui sì. La botte no: là dentro ci sono tutte le nostre sere.'],
      ]},
      { battle:'boss_spirito' },
      { d:[
        ['','Lo Spirito di Vino fa un ultimo singhiozzo, chiede scusa e sparisce. Dalla botte si alza una luce viola e oro: le annate volano via, una per una, e tornano sulle etichette.'],
        ['','In piazza la musica si ferma. Poi si sente gridare: «Ma io quelli li conosco! Vengono qui tutti gli anni!»'],
        ['Pasq','Andiamo a farci salutare. Voi due con calma.','+pasq'],
        ['','Fabri resta seduto sul bordo del torchio, coi gatti tra i piedi. Ste si siede di fianco.'],
        ['Fabri','Hai presente che cosa diciamo ogni anno, prima di andare via?'],
        ['Ste','«Ci vediamo qui l’anno prossimo.»'],
        ['Fabri','L’ho detto così tante volte che non lo sentivo più. Oggi sì. Se il tempo resta fermo, l’anno prossimo non arriva. E a me non manca il vino, Ste. Mi manca quella frase.','~eterna_vinta'],
        ['Fabri','L’ho detto così tante volte che non lo sentivo più. Oggi sì. Il tempo è ripartito, Ste: l’anno prossimo arriva davvero.','#eterna_vinta'],
        ['Ste','Allora andiamo a riprendercelo. E l’anno prossimo Edo avrà una sedia tutta sua.','~eterna_vinta'],
        ['Ste','E l’anno prossimo Edo avrà una sedia tutta sua.','#eterna_vinta'],
        ['Fabri','Edo col suo drago, Gin e Whiskey, e tutti voi. Ci vorrà un tavolo più grande.'],
        ['','Il Maestro di cantina esce dal portone con una bottiglia piena di polvere.'],
        ['Maestro di cantina','Questa è del primo anno che siete venuti. L’avevo messa da parte per un’occasione.'],
        ['Fabri','L’occasione ce l’abbiamo. Questa la apro io, al matrimonio.','~game_done'],
        ['Fabri','L’occasione c’è già stata, ma noi siamo bravissimi a trovarne altre.','#game_done'],
        ['','Avete la Bottiglia del Primo Anno! Prossima meta: Jerago.','~sigillo_vespro'],
        ['','Avete la Bottiglia del Primo Anno!','#sigillo_vespro'],
      ]},
      { item:'bottiglia', qty:1 }, { flag:'arte_ok' }, { heal:true },
    ],
  },

  collegiata: {
    if:{ not:['sigillo_meriggio'] }, need:'sigillo_alba', lockedMsg:'Il portone della Collegiata non si muove. Una voce dall’interno: «Prima l’Alba, poi il Meriggio!» Andate a Vedano Olona.',
    steps:[
      { d:[
        ['','L’interno della Collegiata è freddo come gennaio. Dietro un banco, Fabri tiene una freccia sulla corda e un sacco tra i piedi, coi gatti Gin e Whiskey seduti sopra; accanto, Elly apre la borsa delle bende. Dallo zainetto sulle sue spalle il piccolo Edo punta il draghetto blu contro il buio.','!fabri'],
        ['','L’interno della Collegiata è freddo come gennaio. Dietro una barriera di banchi Elly tiene alta una candela, col piccolo Edo nello zainetto sulle spalle. Davanti alla luce, qualcosa di rosso si tira indietro.','fabri'],
        ['Fabri','STE! RIKI! E Pasq con l’ascia, ovviamente. Mi restano tre frecce e due gatti offesi. Arrivate giusto in tempo.','!fabri'],
        ['Fabri','E Mirk! Tutto acceso! Adesso sì che è una serata.','mirko'],
        ['Fabri','ELLY! EDO! State bene?','fabri'],
        ['Elly','Fabri, giuro che se usciamo vivi di qui ti curo io. E fa male.'],
        ['Fabri','Amore, ne parliamo dopo. Ste, che ci fai qui? Non dovevi sposarti domani?','!fabri'],
        ['Ste','Domani non arriva. Per questo sono qui.','!fabri'],
        ['Fabri','Amore, ne parliamo dopo. Ho portato Ste, Riki e Pasq con l’ascia. E una notizia: Ste sposa Sofia! Domani!','fabri'],
        ['Ste','Domani non arriva. Per questo siamo qui.','fabri'],
        ['Elly','Ecco, vedi? Lui si sposa, e tu «prendi in prestito» sigilli perché piacevano ai gatti.'],
        ['???','...kekekeke... il MIO borgo... la MIA collegiata... il MIO tempo...'],
        ['','Dall’ombra dell’abside si stacca una figura in porpora, alta tre metri.'],
        ['Pasq','L’Ombra del Cardinale. Superba come in vita. Ottimo: la mia ascia non ha mai tagliato la porpora.'],
      ]},
      { battle:'boss_cardinale' },
      { d:[
        ['','L’ombra si dissolve in un sospiro di incenso. Sull’altare appare il SIGILLO DEL MERIGGIO, che brilla d’oro.'],
        ['Fabri','Ecco, vedete? Senza di me quel sigillo non l’avreste mai trovato.'],
        ['Elly','Senza di te non avremmo rischiato di morire. Veniamo con voi: qualcuno dovrà pur ricucirvi. E tenere d’occhio lui.','!fabri'],
        ['Elly','Senza di te non ci sarei rimasta chiusa dentro. ...Però sei tornato. Vengo con voi: qualcuno dovrà pur ricucirvi.','fabri'],
        ['Fabri','Ste si sposa e io dovrei mancare? Ho già deciso chi porta le fedi all’altare: Gin e Whiskey. Questo è il cuscino. È anche la loro cuccia, ma l’ho spazzolata.','!fabri'],
        ['Fabri','Ste, ho deciso chi porta le fedi all’altare: Gin e Whiskey. Questo è il cuscino. È anche la loro cuccia, ma l’ho spazzolata.','fabri'],
        ['Pasq','I gatti.'],
        ['Fabri','I gatti. Sono puntualissimi, quando c’è il tonno.'],
        ['','Fabri ti consegna il Cuscino delle Fedi. Whiskey lo guarda andare via con rancore.'],
        ['Pasq','Ste. Dammi quell’anello d’orefice un momento. ...Mmh. Bello. Ma le fedi le forgio io.'],
        ['Pasq','Un filo d’oro del Sigillo del Meriggio, la mia incudine e una notte di lavoro. Non si rompono, non si perdono, non si scordano.'],
        ['Pasq','E su un cuscino rotolano. Vi intaglio anche il portafedi. Noce stagionato: lo tenevo da parte per un’occasione.'],
        ['','Pasq batte l’oro sull’incudine della sua bottega. Poi posa il martello, prende gli scalpelli e si siede al banco di casa, accanto al Caffè Lucioni. Laura gli tiene ferma la lanterna.'],
        ['Laura','Due nicchie per le fedi, una clessidra in mezzo e due gatti ai lati. I gatti li ho chiesti io.'],
        ['Pasq','Whiskey non stava fermo. L’orecchio è venuto storto.'],
        ['Laura','È identico.'],
        ['','All’alba — un’alba che non arriva — Pasq ti consegna le Fedi Nuziali e il Portafedi, che sa ancora di noce e di cera.'],
        ['Riki','Fabri è qui. Uno su due.','riki'],
        ['Fabri','Uno su due di cosa?','riki'],
        ['Riki','Fabri è qui. Manca Vero, e poi la domanda.','mirko'],
        ['Fabri','Che domanda?','mirko'],
        ['Mirk','Non lo dice. Ci ho già provato.','mirko'],
        ['Riki','Elly è qui. Adesso tocca a Mirk e Vero.','fabri'],
        ['Fabri','E poi la domanda. Dai, Ste: un indizio.','fabri'],
        ['Ste','Lo saprai quando saremo tutti insieme.'],
        ['','Pasq ed Elly si sono uniti alla squadra!','fabri'],
        ['','Pasq, Fabri ed Elly si sono uniti alla squadra!','!fabri'],
        ['','Hai ottenuto il Sigillo del Meriggio (2/4). Prossima meta: Jerago.'],
      ]},
      { item:'cuscino', qty:1 }, { item:'fedi', qty:1 }, { item:'portafedi', qty:1 },
      { join:'pasq' }, { join:'fabri' }, { join:'elly' }, { flag:'pasq_join' }, { flag:'fabri_join' }, { flag:'elly_join' },
      { flag:'sigillo_meriggio' }, { heal:true },
      { mezzo:'bici', d:[
        ['','Fuori dalla Collegiata vi aspetta Laura, con le mani sporche di vernice.'],
        ['Laura','Prima che ripartiate: in cantina c’erano quattro biciclette. Le ho riverniciate io, una per una.'],
        ['Pasq','Le ho saldate io. Reggono.'],
        ['Fabri','Hanno il cestino davanti! Gin, Whiskey: a bordo!'],
        ['','Avete le biciclette di Pasq e Laura!'],
      ]},
    ],
    doneSteps:[ { d:[['','La Collegiata è tornata tiepida. Gli affreschi, giurereste, sorridono.']] } ],
  },

  castello: {
    if:{ not:['sigillo_vespro'] }, need:'sigillo_meriggio', lockedMsg:'Una barricata di travi e sacchi di sabbia chiude il portone. Dall’altra parte, Mirk urla: «Senza il Sigillo del Meriggio questa non la smonto!» Prima Castiglione Olona.',
    steps:[
      { d:[
        ['','Il portone del Castello di Jerago è spalancato. Dal mastio scende una polvere luccicante e il cortile è un labirinto di barricate, sacchi di sabbia e passerelle: qualcuno tiene a bada qualcosa.','!mirko'],
        ['','Il portone del Castello di Jerago è spalancato. In mezzo al cortile, un cerchio di polvere luccicante tiene a distanza un’armatura nera. Dentro il cerchio c’è una chiave inglese che non smette di girare.','mirko'],
        ['Vero','Ospiti! Perfetto tempismo: la mia polvere di fata sta finendo.','!mirko'],
        ['Vero','AMORE! E hai portato tutti! Perfetto tempismo: la mia polvere di fata sta finendo.','mirko'],
        ['Mirk','«Un’oretta», avevi detto.','mirko'],
        ['Vero','L’orologio era messo peggio del previsto. E anche il guardiano.','mirko'],
        ['Mirk','E le mie barricate reggono ancora dieci minuti. Undici, se nessuno respira. STE?! Che ci fa lo sposo qui, alla vigilia delle nozze?','!mirko'],
        ['Ste','La vigilia dura da tre giorni, Mirk. Sono venuto a prendervi.','!mirko'],
        ['Vero','Io ero qui per l’orologio del mastio. Un lavoretto, avevo detto a mio marito. Un’oretta.','!mirko'],
        ['Mirk','Mia moglie non torna a casa, io accendo il visore e misuro il castello. Genio militare: dove si passa, si passa.','!mirko'],
        ['Cavaliere Senza Tempo','...ho servito questo castello per ottocento anni. Il Vespro è MIO.'],
        ['Vero','È un cavaliere del Trecento, poverino. Eterna gli ha promesso di riavere la sua epoca.'],
        ['Riki','Un guerriero di ottocento anni. Finalmente un avversario con esperienza.'],
      ]},
      { battle:'boss_cavaliere' },
      { d:[
        ['','Il cavaliere si inginocchia, e per un istante l’armatura è di nuovo lucida, giovane. Poi, polvere. Resta il SIGILLO DEL VESPRO.'],
        ['Vero','Riposa, messere. ...Bene! Veniamo con voi. L’orologio del mastio è a posto, e c’è un matrimonio da salvare.','!mirko'],
        ['Vero','Riposa, messere. ...Bene! Vengo con voi. L’orologio del mastio è a posto, e c’è un matrimonio da salvare.','mirko'],
        ['Mirk','Aspettate. Uno sposo senza fiori non è uno sposo, è uno che passava di lì.'],
        ['','Mirk sparisce nel giardino del mastio con la tronchese e torna con un mazzo di rose e fiori della brughiera, legati con filo d’ottone e tre nodi da ponte.'],
        ['Mirk','Il bouquet per la sposa. Sofia, fai finta di non averlo visto. Rose del mastio, erica e una spiga di grano per la fortuna. Non si smonta: l’ho collaudato.'],
        ['Vero','Ci ho messo la polvere di fata, così non appassisce. Lui progetta, io faccio funzionare: siamo sposati per questo.'],
        ['Riki','Fabri, Mirk, Sofia... ci siamo tutti, Ste.'],
        ['Mirk','Tutti per cosa? Perché fate quella faccia?','!mirko'],
        ['Mirk','E poi la fai, questa domanda?','mirko'],
        ['Ste','A Samarate. Con un fuoco acceso, e senza cavalieri che ascoltano.'],
        ['Vero','Allora si passa da Gallarate, dalle Officine Scavello, dove lavoro io: la strada per Samarate parte da lì. Solo che da quando il tempo è fermo non arriva più da nessuna parte.'],
        ['','Vero e Mirk si sono uniti alla squadra!','!mirko'],
        ['','Vero si è unita alla squadra!','mirko'],
        ['','Hai ottenuto il Sigillo del Vespro (3/4). Prossima meta: le Officine Scavello di Gallarate, dove lavora Vero.'],
      ]},
      { item:'bouquet', qty:1 },
      { join:'vero' }, { join:'mirko' }, { flag:'vero_join' }, { flag:'mirko_join' }, { flag:'sigillo_vespro' }, { heal:true },
    ],
    doneSteps:[ { d:[['','Il castello è quieto. Sul mastio, una bandiera nuova saluta il tramonto.']] } ],
  },

  // ---- Gallarate: la mappa. Ste e Mirk restano al PC, Vero guida gli altri ----
  mappa: {
    if:{ not:['mappa_inizio'] }, need:'sigillo_vespro', lockedMsg:'Il computer delle Officine Scavello. È spento, con un biglietto: «Torno subito. Vero». Meglio cercarla prima al castello di Jerago.',
    steps:[
      { d:[
        ['','Officine Scavello, Gallarate: è qui che lavora Vero. Odore d’olio, un’auto sul ponte, una radio che passa sempre la stessa canzone.'],
        ['Vero','Benvenuti nel mio vero castello. Ali da fata, mani da meccanico: qui riparo tutto quello che ha un motore. E anche qualche incubo.'],
        ['Mirk','Io costruisco i ponti, lei ci fa passare sopra i camion. Un matrimonio solido.'],
        ['Vero','Il problema è là fuori. La brughiera tra qui e Samarate si è arrotolata: tre clienti partiti per Samarate, tre clienti tornati qui. Senza mai girare il volante.'],
        ['Riki','Eterna. Ha piegato le strade per tenerci lontani dall’ultimo Sigillo.'],
        ['Sofia','E con le scope non si passa: sopra la brughiera anche il vento gira in tondo. Ci ho provato due volte.','+sofy'],
        ['Fabri','E una mappa? Una mappa e si passa.'],
        ['Vero','Quelle di carta dicono com’era ieri. Ce ne vuole una che segua le strade mentre si spostano. Avrei solo quel computer là in fondo, ma lo uso per le fatture...'],
        ['','Ste e Mirk si voltano verso il PC. Poi, piano, si guardano.'],
        ['Ste','Mirk. L’esame di cartografia.'],
        ['Mirk','Università. Tre notti, due moka, e il progetto consegnato alle sette e cinquantotto.'],
        ['Ste','Una mappa tracciata al computer, strada per strada. L’abbiamo già fatto. Possiamo rifarlo.'],
        ['Mirk','Il genio militare traccia strade da sempre. Io faccio i rilievi, tu scrivi il codice. Siediti, Ste.'],
      ]},
      { quiz:{ q:'Su che base si disegna?', ok:0, options:[
        { label:'QGIS e mappe open source', reply:[['Ste','OpenStreetMap: strade vere, disegnate da chi ci abita, libere per tutti. Le apriamo in QGIS e ci lavoriamo sopra.']] },
        { label:'La tovaglia dell’osteria', reply:[['Fabri','Io ce l’ho! C’è anche una macchia di vino a forma di Lago di Varese.'], ['Mirk','No, Fabri.']] },
        { label:'La memoria di Riki', reply:[['Riki','Io ricordo ogni duello. Le rotonde, no.']] },
      ]}},
      { quiz:{ q:'E il programma, in che linguaggio?', ok:1, options:[
        { label:'Rune dell’Accademia', reply:[['Ste','L’ultima volta che ho compilato delle rune è sparito il «Galateo del Matrimonio».'], ['Mirk','Quindi eri stato TU.']] },
        { label:'PHP', reply:[['Mirk','PHP. Come all’università.'], ['Ste','Legge le strade, trova gli incroci, calcola il percorso. Non è elegante, ma la mattina dopo funziona ancora.']] },
        { label:'Miagolii', reply:[['Fabri','Whiskey ha appena camminato sulla tastiera. Ha scritto una funzione.'], ['Mirk','...Compila.']] },
      ]}},
      { flag:'mappa_prova' },
      { pc:'prova' },
      { d:[
        ['','Sullo schermo la riga rossa parte da Gallarate, arriva quasi a Samarate... e si riavvolge come un nastro.'],
        ['Ste','Il programma gira. Mancano i punti fissi: tre capisaldi veri, presi sul posto. Con quelli, la strada sta ferma.'],
        ['Mirk','Tre paline da geniere: una in piazza, una nella brughiera, una al vecchio cotonificio. Le pianterei io, ma se mi alzo da qui Ste scrive le coordinate al contrario.'],
        ['Ste','È successo una volta sola.'],
        ['Mirk','Eravamo finiti in Somalia, Ste.'],
        ['Vero','Allora voi due non vi muovete da quella sedia. Alle paline ci pensiamo noi. Gallarate è casa mia: guido io.','mirko'],
        ['Vero','Allora voi due non vi muovete da quella sedia. Alle paline ci pensiamo noi. Gallarate è casa mia: vi faccio strada io.','riki,fabri'],
        ['Ste','Un’altra cosa: la corrente va e viene. Se salta, perdiamo tutto.'],
        ['Vero','Il gruppo elettrogeno sta sul Bisonte, il mio carro attrezzi. L’ho lasciato al cotonificio la sera in cui si è fermato il tempo. Lo riporto a casa.'],
        ['Mirk','Vero... stai attenta.'],
        ['Vero','Sempre, amore. E tu salva ogni cinque minuti.'],
        ['','Ste e Mirk restano al PC: finché la mappa non è pronta non sono in squadra. Piantate le tre paline: in piazza, nella brughiera fuori dal paese e al vecchio cotonificio, in fondo alla strada.'],
        ['','Adesso guida Vero!','mirko'],
      ]},
      { flag:'mappa_inizio' }, { away:['ste','mirko'], lead:'vero' }, { heal:true },
    ],
  },

  punto_piazza: {
    if:{ has:['mappa_inizio'], not:['punto_piazza'] },
    steps:[
      { d:[
        ['','La piazza di Gallarate, davanti alla basilica. Vero infila la prima palina tra due lastre di porfido e la batte con la chiave inglese.'],
        ['Fabri','«Un caposaldo davanti alla chiesa». Whiskey l’ha già marcato: più caposaldo di così.'],
        ['Ste','(alla radio) Ricevuto! La piazza ha smesso di girare. Avanti così: ora la brughiera, fuori dal paese.'],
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
        ['Mirk','(alla radio) Punto ricevuto. Ste ha scritto trecento righe di PHP e ne funzionano duecentonovantanove.'],
        ['Ste','(alla radio) Era un punto e virgola. È SEMPRE un punto e virgola.'],
        ['Vero','Adesso il cotonificio, in fondo alla strada. Arrivo, Bisonte.'],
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
        ['Mirk','(alla radio) TRE PUNTI SU TRE! Vero, sei la donna della mia vita!'],
        ['Vero','Lo so, amore: abbiamo anche il certificato. Salite tutti: si torna in officina.'],
      ]},
      { flag:'punto_cotonificio' }, { flag:'bisonte_ok' }, { heal:true },
      { mezzo:'moto', d:[
        ['','Prima di partire, Vero abbassa il pianale del Bisonte. Sopra, legati con le cinghie, ci sono quattro motorini.'],
        ['Vero','Sono dell’officina: pieno fatto e marmitta a posto. Prendeteli voi. Il Bisonte riposa finché la mappa non è pronta.'],
        ['','Avete i motorini delle Officine Scavello!'],
      ]},
      { warp:{ map:'officina_vero', x:7, y:5, dir:1 } },
    ],
  },

  mappa_finale: {
    if:{ has:['bisonte_ok'], not:['mappa_ok'] },
    steps:[
      { d:[
        ['','In officina è tornata la corrente. Davanti al PC, sei tazze vuote e due facce da terza notte d’esame.'],
        ['Ste','I punti sono perfetti e la mappa sta in piedi. Manca solo l’ultima cosa: tracciare la strada.'],
        ['Mirk','Da qui a Samarate, toccando le tre paline. Come in aula, solo che stavolta all’esame c’è una strega.'],
      ]},
      { pc:'traccia' },
      { d:[
        ['','La ventola urla, il programma macina, la riga rossa arriva a Samarate. E ci resta.'],
        ['Ste','Funziona. FUNZIONA! Mirk, al primo colpo!'],
        ['Mirk','Al settantatreesimo. Ma agli altri diciamo al primo.'],
        ['Riki','Trenta e lode. E adesso alzatevi da quella sedia.'],
        ['Sofia','Avete fatto una mappa? In PHP? ...Ste, ti sposo due volte.','+sofy'],
        ['Vero','La metto sul tablet del Bisonte. Voi toccate il paese sulla mappa, a guidare ci penso io.'],
        ['Mirk','Visore carico, asta laser, moglie. C’è tutto: si riparte.'],
        ['','Ste e Mirk tornano in squadra! Hai ottenuto la Mappa di Ste e Mirk: aprendo la mappa, da qualunque posto, si viaggia col Bisonte. La strada per Samarate è aperta!'],
      ]},
      { item:'mappa', qty:1 }, { flag:'mappa_ok' }, { back:true }, { heal:true },
      { mezzo:'bisonte', d:[
        ['Vero','E queste sono le chiavi. Se volete guidare voi, il Bisonte ci sta. Riportatelo intero.'],
        ['','Avete le chiavi del Bisonte!'],
      ]},
    ],
  },

  officina: {
    if:{ not:['sigillo_notte'] }, need:'mappa_ok', lockedMsg:'Un velo di fiamme verdi chiude le officine: l’ha acceso Sofia, per non far uscire il drago. Prima servono il Sigillo del Vespro, gli amici di Jerago e la mappa della brughiera.',
    steps:[
      { d:[
        ['','Le officine di Samarate ruggiscono. Sulla pista, dentro un cerchio di fiamme verdi, dorme un drago di lamiere.'],
        ['Sofia','L’ho addormentato io, tre venerdì fa. Adesso spengo il cerchio, piano. Ci avviciniamo in SILENZIO e prendiamo il Sigillo.'],
        ['Riki','Arrotolato come un gatto. Un gatto di quaranta tonnellate.'],
        ['Vero','Sentite il minimo: è scarburato. Quel drago non vede un’officina da anni.'],
        ['Mirk','Io dico di svegliarlo con una carica piccola. Piccolissima.'],
        ['Sofia','Ho detto SILENZIO—'],
        ['Drago d’Acciaio','...SISTEMI DI COMBATTIMENTO... RIATTIVATI...'],
        ['Mirk','Visto? Si è svegliato da solo. Esplosivo risparmiato.'],
      ]},
      { battle:'boss_drago_acciaio' },
      { d:[
        ['','Il drago si affloscia con un lungo sibilo di vapore. Dal suo petto rotola il SIGILLO DELLA NOTTE.'],
        ['Sofia','Buonanotte, bestione. Stavolta per davvero.'],
        ['Ste','Quattro Sigilli su quattro.'],
        ['Sofia','Quattro. Adesso ci manca solo il sabato.'],
        ['','Hai ottenuto il Sigillo della Notte (4/4).'],
      ]},
      { join:'sofy' }, { flag:'sofy_join' }, { flag:'sigillo_notte' }, { heal:true },
      { mezzo:'drago', d:[
        ['','Dove c’era il Sigillo adesso c’è un buco pieno di fili. Il drago respira ancora, a scatti.'],
        ['Vero','Fermi tutti. Non è cattivo: è scarburato. Datemi una chiave del dodici e cinque minuti. E via quella porcheria viola dal serbatoio.'],
        ['Sofia','La porcheria viola è l’incantesimo di Eterna. Quella la levo io.'],
        ['','Il drago riapre un occhio. Non è più arancione: è verde, come le lanterne. Poi abbassa un’ala fino a terra, e aspetta.'],
        ['Mirk','Portata massima?'],
        ['Vero','Tutta la squadra.'],
        ['Riki','Quaranta tonnellate, e fa le fusa. Lo dicevo io, che era un gatto.'],
        ['','Avete il Drago d’Acciaio! Vola basso, e porta tutti.'],
      ]},
      { scene:'falo' },
      { d:[
        ['','Quella sera — la stessa sera, per la quarta volta — la squadra accende un fuoco nei prati di Samarate.'],
        ['','Ste, Riki, Sofia, Fabri, Elly, Pasq, Mirk e Vero. Tutti insieme, e per una volta senza nemici in vista.'],
        ['Fabri','Allora, Ste. Siamo tutti qui. Ci hai trascinati per mezza provincia dicendo «a Samarate, con un fuoco».'],
        ['Mirk','Il fuoco c’è. Parla, o ti mino le scarpe.'],
        ['Ste','...Va bene.'],
        ['Ste','Domani — quando domani arriverà — sposo Sofia. E per stare lì davanti all’altare mi servono tre persone accanto.'],
        ['Ste','Le tre persone che mi hanno visto cadere, rialzarmi, sbagliare e ricominciare. Quelle che ci sono sempre state.'],
      ]},
      { ask:'testimoni' },
      { d:[
        ['Sofia','Ste... sono bellissimi, i tuoi testimoni. Anche se uno piange, uno ha un gatto in testa e uno sta misurando il falò col laser.'],
        ['Sofia','E le mie testimoni, visto che siamo in tema, saranno Vero, Martina e Alessia. Martina e Alessia ci aspettano già a Daverio. Vero, a te lo chiedo adesso, così non scappi.'],
        ['Vero','Sììì! Io porto la polvere di fata. E i fazzoletti per Riki.'],
        ['Elly','Edo viene all’altare nel suo zainetto, come sempre. Con il draghetto blu, si capisce: senza quello non va da nessuna parte.'],
        ['Pasq','Le fedi le ho forgiate io. Il portafedi l’ho intagliato io. Li porto io: nessuno li tocca fino all’altare.'],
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
        ['Mirk','E un ponte serve se qualcuno arriva dall’altra parte. Lo dico da geniere.'],
        ['Fabri','E anche i gatti lo sanno: se la porta resta chiusa per sempre, non è una casa. È una scatola.'],
        ['Eterna','...Allora scorrete via.'],
      ]},
      { battle:'boss_eterna' },
      { d:[
        ['','La clessidra di Eterna si incrina. La nube viola si squarcia, e per la prima volta dopo giorni... i campanili battono le sette. Poi le otto.'],
        ['Eterna','...così tanto futuro... e nessuna paura...?'],
        ['Ste','Tanta. Ma la condividiamo con loro. È il trucco.'],
        ['Sofia','Da strega a strega, Eterna: il tempo si può anche fermare. Tenerselo, no.'],
        ['Sofia','Resta a vedere. Anche questo è un matrimonio che aspettavi.'],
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
        ['Mirk','L’arco di fiori è montato e collaudato: duecento chili. Non appoggiatevi lo stesso.'],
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

// I prologhi: Ste c'è sempre, il compagno di partenza lo sceglie chi gioca. Si comincia nel suo paese.
export const PROLOGHI = {
  riki:{
    nome:'Tre tramonti uguali',
    d:[
      DEDICA,
      ['','Varese, venerdì, ore 18:00. Riki guarda il campanile. Il campanile non guarda nessuno: è fermo da tre giorni.'],
      ['Riki','Il primo tramonto era bello. Al terzo comincio a prenderla sul personale.'],
      ['Ste','Riki, senti. Devo dirti una cosa.'],
      ['Guardia','Ste! Riki! Menomale che c’è una spada in giro. Il Rettore vi vuole in aula magna, subito. Ma sulla strada dell’Accademia sono calate delle bestiacce dal Sacro Monte.'],
      ['Riki','Prima le bestiacce, poi la cosa.'],
      ['Ste','...Va bene. Prima le bestiacce.'],
    ],
    obiettivo:'Liberate la strada dell’Accademia',
    fine:[
      ['Riki','Strada pulita. Allora, questa cosa?'],
      ['Ste','Te la dico dentro.'],
    ],
  },
  fabri:{
    nome:'Il ranger fuori dal portone',
    d:[
      DEDICA,
      ['','Castiglione Olona, venerdì, ore 18:00. Per la terza volta. Davanti alla bottega di Pasq, Fabri cammina in tondo. Dietro di lui, in tondo, due gatti grigi: Gin e Whiskey.'],
      ['Ste','Fabri! Ti cercavo. Devo dirti una cosa bella. ...Brutto momento?'],
      ['Fabri','Riassumo, Ste. Il Sigillo del Meriggio brilla, Gin e Whiskey lo inseguono come un raggio di sole, io inseguo loro. Entro in Collegiata e lo guardo.'],
      ['Pasq','Lo prendi.'],
      ['Fabri','Lo guardo DA VICINO. Elly entra a riprendermi per un orecchio, un’ombra rossa urla che è tutto suo, e io volo fuori dal portone con un gatto per braccio. Lei resta dentro, con Edo nello zainetto.'],
      ['Pasq','Ho provato con le chiavi. Ho provato con l’ascia. Il portone dice: prima l’Alba, poi il Meriggio.'],
      ['Elly','(da lontano, oltre il portone) FABRI! Stiamo bene! Edo è nello zainetto, col suo draghetto. Ho le candele, le bende e una gran voglia di parlarti! Trova aiuto!'],
      ['Ste','Sigilli, ore, un’ombra. Il Rettore Cid ne saprà qualcosa: andiamo a Varese, all’Accademia.'],
      ['Pasq','Andate. Il portone lo guardo io. Ma la gente è chiusa in casa dalla paura, e in piazza girano gli spettri.'],
      ['Fabri','Allora prima il borgo. Gli spettri lasciano tracce fredde, e Gin le sente. Venite.'],
    ],
    obiettivo:'Seguite le tracce e scacciate gli spettri',
    fine:[
      ['','Una finestra si apre. Poi un’altra. Qualcuno, da un balcone, cala un piattino di latte legato a uno spago.'],
      ['Fabri','Whiskey, si ringrazia. Elly, tieni accesa quella candela, torno presto! ...E la cosa bella, Ste?'],
      ['Ste','Te la dico all’Accademia. Ci vuole una sedia.'],
    ],
  },
  mirko:{
    nome:'Un’oretta',
    d:[
      DEDICA,
      ['','Jerago, venerdì, ore 18:00. Per la terza volta. Davanti a Smoke One, Mirk punta l’asta laser sul castello e scuote la testa.'],
      ['Ste','Mirk! Ti cercavo. Devo dirti una cosa bella. ...Perché hai quella faccia?'],
      ['Mirk','Vero è salita a riparare l’orologio del mastio. «Un’oretta», ha detto. L’oretta dura da tre giorni.'],
      ['Zia di Mirko','E lui va avanti e indietro da qui al castello. Ste, meno male che sei arrivato.'],
      ['Mirk','Sono salito due volte. Portone chiuso. Dentro c’è un cavaliere di ottocento anni che apre solo a chi porta il Sigillo del Meriggio.'],
      ['Vero','(alla radio) Ti sento, amore. Sto bene: ho la polvere di fata, la chiave inglese e un orologio da finire. Tu cerca aiuto. E NON far saltare il portone.'],
      ['Mirk','Non stavo per farlo.'],
      ['Zio di Mirko','Stava per farlo.'],
      ['Ste','Sigilli, ore, un cavaliere. Il Rettore Cid ne saprà qualcosa: andiamo a Varese, all’Accademia.'],
      ['Mirk','Prima due barricate qui, così il paese dorme tranquillo. Poi si va.'],
    ],
    obiettivo:'Montate le due barricate del paese',
    fine:[
      ['Mirk','Queste tengono il paese. Le altre quattro sono già su, sulla strada del castello: a molla, novanta secondi e si richiudono. Di lì non scende nessuno.'],
      ['Vero','(alla radio) Tre nodi per trave?'],
      ['Mirk','Tre nodi per trave. Resisti, amore. Vado e torno. Un’oretta. ...E la cosa bella, Ste?'],
      ['Ste','Te la dico all’Accademia. Ci vuole una sedia.'],
    ],
  },
};

// Le battute della scena dei testimoni: Ste sceglie a chi chiederlo, uno alla volta.
export const TESTIMONI = {
  intro:'A chi lo chiedi per primo?',
  order:['riki','fabri','mirko'],
  ask:{
    riki:[
      ['Ste','Riki. Siamo cresciuti insieme. Dove vado io, vai tu. Domani vieni con me anche all’altare: vuoi essere il mio testimone?'],
      ['Riki','...'],
      ['Riki','Te l’avevo detto che mi mettevo a piangere. È colpa del fumo del falò.'],
      ['Riki','Sì, Ste. Sì. Mille volte sì. La katana la lascio a casa, giuro. Forse.'],
    ],
    fabri:[
      ['Ste','Fabri. Mi hai fatto ridere quando non ce n’era motivo, e ogni volta che mi sono perso mi hai ritrovato tu. Vuoi essere il mio testimone?'],
      ['Fabri','Io? Testimone? Davanti a un altare, in una chiesa, senza «prendere in prestito» niente?'],
      ['Elly','Fabri.'],
      ['Fabri','Sì! Sì, certo che sì, Ste. Firmo dove vuoi, con la mia firma migliore. E le fedi le portano Gin e Whiskey: il cuscino ce l’hai già in tasca.'],
      ['Elly','Edo ha alzato il draghetto. Vuol dire sì anche lui.'],
    ],
    mirko:[
      ['Ste','Mirk. Tu sei quello che dice le cose come stanno, e poi ti costruisce il ponte per arrivarci. Hai passato con me le notti d’esame e quella della mappa. Vuoi essere il mio testimone?'],
      ['Mirk','...Mi stai chiedendo di stare in piedi per un’ora, vestito bene, senza visore?'],
      ['Vero','Mirk.'],
      ['Mirk','Sì. Ovvio che sì, Ste. C’ero quando scrivevi le coordinate al contrario; ci sarò anche quando azzecchi la strada. E l’arco della chiesa lo monto io.'],
    ],
  },
  // all'amico scelto all'inizio Ste lo chiede per ultimo, e a rispondere è chi gioca
  tocca:'Poi Ste si volta verso chi è partito con lui, il primo giorno. Adesso guarda te.',
  io:{
    riki:[
      ['Sì, Ste. Mille volte sì.', [['Riki','Sì, Ste. Sì. Mille volte sì. La katana la lascio a casa, giuro. Forse.'], ['Ste','Portala. Non sarebbe la stessa cosa.']]],
      ['Non sto piangendo. È il fumo.', [['Riki','Te l’avevo detto che mi mettevo a piangere. È colpa del fumo del falò.'], ['Ste','Il fumo va dall’altra parte, Riki.'], ['Riki','...Sì. La risposta è sì. Smettila di guardarmi.']]],
      ['Dove vai tu, vado io.', [['Riki','Dove vai tu, vado io. Da sempre. Anche all’altare.'], ['Ste','È un sì?'], ['Riki','È il sì più facile della mia vita.']]],
    ],
    fabri:[
      ['Sì! E le fedi le portano i gatti.', [['Fabri','Sì! Sì, certo che sì, Ste. Firmo dove vuoi, con la mia firma migliore. E le fedi le portano Gin e Whiskey: il cuscino ce l’hai già in tasca.'], ['Elly','Edo ha alzato il draghetto. Vuol dire sì anche lui.']]],
      ['Io? In chiesa? Senza «prendere in prestito» niente?', [['Fabri','Io? Testimone? Davanti a un altare, in una chiesa, senza «prendere in prestito» niente?'], ['Elly','Fabri.'], ['Fabri','È un sì! È un sì grande come la Collegiata!']]],
      ['...Ho finito le parole.', [['Fabri','...'], ['Riki','Fabri senza parole. Segnatevi la data.'], ['Pasq','Venerdì.'], ['Fabri','Sì, Ste. Sì e basta. Anche i gatti dicono di sì, e non lo dicono mai a nessuno.']]],
    ],
    mirko:[
      ['Sì. Ovvio che sì.', [['Mirk','Sì. Ovvio che sì, Ste. C’ero quando scrivevi le coordinate al contrario; ci sarò anche quando azzecchi la strada.'], ['Vero','È il suo modo di commuoversi. Guardategli il visore: si è appannato.']]],
      ['Vestito bene? Senza visore?', [['Mirk','...Mi stai chiedendo di stare in piedi per un’ora, vestito bene, senza visore?'], ['Vero','Mirk.'], ['Mirk','Sì. Ovvio che sì. Il visore lo tengo in macchina.']]],
      ['L’arco di fiori lo monto io.', [['Mirk','L’arco della chiesa lo monto io. Collaudato. Duecento chili.'], ['Ste','È un sì?'], ['Mirk','Non monto archi a caso, Ste. È un sì.']]],
    ],
  },
  done:[
    ['Riki','Allora siamo in tre.'],
    ['Fabri','Il trio dei testimoni. Più due gatti.'],
    ['Mirk','Niente discorsi. Un abbraccio, e basta.'],
    ['','Riki, Fabri e Mirk stringono Ste in un abbraccio che fa scricchiolare le spalle a tutti e quattro.'],
  ],
};

// La cerimonia: battute in ordine, disegnate davanti all’altare della chiesa di Daverio.
export const WEDDING = [
  ['','La chiesa di Daverio, vicino a Villa Morotti. Sabato, mezzogiorno. Il sole entra dalle vetrate e i banchi sono pieni.'],
  ['','Accanto a Ste, all’altare: Riki, Fabri e Mirk. Accanto alla sposa: Vero, Martina e Alessia. In prima fila Pasq, con Laura accanto, custodisce le fedi, ed Elly ha sulle spalle il piccolo Edo, nel suo zainetto.'],
  ['Fabri','(sottovoce) Ste. Respira. È solo il giorno più importante della tua vita.'],
  ['Riki','(sottovoce) Fabri, se non stai zitto ti lego al campanile.'],
  ['Riki','(sottovoce) Siamo partiti sotto un campanile fermo. Adesso ascoltalo, Ste.','riki'],
  ['Fabri','(sottovoce) Siamo partiti da un portone chiuso. Guarda adesso quante porte aperte.','fabri'],
  ['Mirk','(sottovoce) Abbiamo cominciato con due barricate. Preferisco gli archi.','mirko'],
  ['','Si aprono le porte. Sofia entra col bouquet di Mirk, e le candele della navata si accendono da sole, una dopo l’altra, al suo passo.'],
  ['Mirk','(sottovoce) Il bouquet. Guardate il bouquet. Nemmeno un nodo si è mosso.'],
  ['Rettore Cid','Siamo qui riuniti, finalmente in un giorno che arriva, per unire Ste e Sofia.'],
  ['Rettore Cid','Ste, vuoi accogliere Sofia come tua sposa, nel tempo che scorre, in ogni ora che verrà?'],
  ['Ste','Sì. In ogni ora che verrà.'],
  ['Rettore Cid','Sofia, vuoi accogliere Ste come tuo sposo, nel tempo che scorre, in ogni ora che verrà?'],
  ['Sofia','Sì. Anche nei venerdì.'],
  ['Pasq','Le fedi. ...Fabri. I gatti.'],
  ['','Fabri fischia piano. Dalla navata arrivano Gin e Whiskey, coda dritta e passo da cerimonia. Sul cuscino, legato in groppa a Gin, c’è il portafedi intagliato da Pasq: una clessidra e due gatti di noce. Le due fedi d’oro brillano come il Sigillo del Meriggio, e Ste e Sofia se le scambiano.'],
  ['Rettore Cid','I testimoni firmino il registro.'],
  ['','Riki firma per primo, asciugandosi gli occhi. Fabri firma con uno svolazzo. Mirk firma, e controlla che il tavolo sia in bolla.'],
  ['Rettore Cid','Per il potere delle Ore e dell’Accademia del Sacro Monte, vi dichiaro marito e moglie. Ste, puoi baciare la sposa.'],
  ['','...'],
  ['Mirk','PETALI!'],
  ['','Nello zainetto di Elly, Edo agita il suo draghetto blu, e prova ad acchiappare la coda di Whiskey.'],
  ['','L’organo parte, Mirk preme un tasto sul computer da polso e dal soffitto piovono petali. Fabri scocca una freccia di nastri tra le volte. Vero e Sofia fanno danzare le fiammelle delle candele sopra i banchi, e Gin le insegue tutte.'],
  ['','Sul sagrato, Eterna guarda gli sposi uscire tra il riso e i petali. Poi si volta, e se ne va lungo il viale di Villa Morotti, verso un domani qualunque.'],
];

// Il capitolo della mappa: che cosa manca, in ordine
function mapMission(f){
  if (!f.mappa_inizio) return 'La strada per Samarate si è arrotolata su sé stessa. Andate a Gallarate, alle Officine Scavello, dove lavora Vero.';
  if (f.bisonte_ok) return 'Le tre paline sono al loro posto. Tornate al PC di Ste e Mirk, alle Officine Scavello: la mappa è quasi pronta.';
  const m = [!f.punto_piazza && 'in piazza a Gallarate', !f.punto_brughiera && 'nella brughiera, fuori dal paese', 'al vecchio cotonificio, in fondo alla strada'].filter(Boolean);
  return `Ste e Mirk sono al PC: ${f.da_riki || f.da_fabri ? 'Vero vi fa strada' : 'guida Vero'}. Paline ancora da piantare: ${m.join('; ')}.`;
}

// Testo missione corrente per il menu
export function missionText(flags){
  const sig = ['sigillo_alba','sigillo_meriggio','sigillo_vespro','sigillo_notte'].filter(s=>flags[s]).length;
  if (prossimaOra(flags) === 'sacromonte') return 'Le tre crepe sono chiuse, ma al Santuario del Sacro Monte se n’è aperta una quarta. Non è un’ora: è un giorno intero.';
  if (prossimaOra(flags) === 'castiglione') return 'Il rumore delle crepe ha svegliato qualcuno che dormiva sotto la Collegiata di Castiglione Olona da prima che esistessero le ore: il Drago Antico.';
  if (flags.faccende_via && prossimaOra(flags)) return 'Il viaggio di nozze può cominciare, ma restano tre faccende: il Conto nei prati a est di Varese, il Trasloco sotto casa, in piazza a Varese, e il Bouquet nel parco di Villa Morotti, a Daverio.';
  if (flags.bouquet_ok && flags.conto_ok && flags.trasloco_ok && !flags.ambra_ok) return 'Dal Lago di Varese è emersa l’Ambra Weapon, cresciuta attorno a tutti i minuti che non sono mai passati. È la battaglia più dura di tutte: riposatevi, forgiate le armi finali e poi scendete alla riva, vicino al traghettatore.';
  if (prossimaOra(flags)) return 'Qualche ora è rimasta fuori dal calendario e ha aperto tre crepe: al Lazzaretto di Vedano, al cotonificio di Gallarate e al castello di Jerago. Chiudetele, nell’ordine che volete.';
  if (flags.ambra_ok) return 'Il lago è di nuovo acqua, e ogni minuto è tornato al suo posto. Ste e Sofia possono partire. Le crepe si possono riaprire, e la Weapon aspetta la rivincita.';
  if (flags.drago_antico_ok) return 'Il Drago Antico dorme di nuovo, il Lunedì è battuto e la provincia è vostra. Tutte le sfide si possono ripetere, se cercate la rivincita.';
  if (flags.lunedi_ok) return 'È martedì, e avete battuto anche il Lunedì. Le crepe si possono riaprire, se cercate la rivincita.';
  if (flags.game_done) return 'Ste e Sofia sono sposi! Il tempo scorre di nuovo: esplorate liberamente la provincia.';
  if (flags.eterna_vinta) return 'Il tempo scorre di nuovo! Entrate nella chiesa di Daverio, vicino a Villa Morotti: gli invitati aspettano.';
  if (flags.testimoni_ok) return 'I testimoni hanno detto sì! Salite al Sacro Monte, a nord-ovest di Varese, e affrontate Eterna.';
  if (flags.prologo) return flags.da_fabri ? 'Elly è chiusa nella Collegiata di Castiglione. Chiedete aiuto al Rettore Cid, all’Accademia di Varese.' : flags.da_mirko ? 'Vero è chiusa nel castello di Jerago. Chiedete aiuto al Rettore Cid, all’Accademia di Varese.' : 'Il Rettore Cid vi aspetta all’Accademia, a nord di Varese.';
  if (!flags.intro_done) return 'Presentatevi dal Rettore Cid all’Accademia, a nord di Varese.';
  if (flags.strega) return 'Intanto, a Samarate: le lanterne che tengono addormentato il drago si sono spente. Guida Sofia, riaccendile tutte e tre e raggiungi Ste.';
  const mancanti = [];
  if (!flags.sigillo_alba) mancanti.push(`Vedano Olona (Sigillo dell’Alba${flags.da_riki ? '' : ', Riki'})`);
  if (!flags.sigillo_meriggio) mancanti.push(`Castiglione Olona (Sigillo del Meriggio, ${flags.da_fabri ? 'Elly' : 'Fabri'})`);
  if (!flags.sigillo_vespro) mancanti.push(`Jerago (Sigillo del Vespro, ${flags.da_mirko ? 'Vero' : 'Mirk'})`);
  else if (!flags.mappa_ok) return mapMission(flags);
  if (!flags.sigillo_notte) mancanti.push('Samarate (Sigillo della Notte)');
  const arte = flags.sigillo_meriggio && !flags.arte_ok ? ' A Castiglione, nel borgo antico, giù sotto la piazza, c’è Arte e degustazione: qualcuno ha rubato le annate, e Fabri ha trovato una pista.' : '';
  return `Sigilli: ${sig}/4. Da recuperare: ${mancanti.join(', ')}.${arte}`;
}

// Prossima meta per la freccia: mappa di destinazione (o paese da raggiungere)
export function nextGoal(flags){
  if (flags.game_done) return luogoOra(prossimaOra(flags));
  if (flags.eterna_vinta) return 'daverio';
  if (!flags.intro_done) return 'accademia';
  if (flags.strega) return 'samarate';
  if (!flags.sigillo_alba) return 'vedano';
  if (!flags.sigillo_meriggio) return 'castiglione';
  // la festa del borgo viene prima di Jerago, ma chi è già andato avanti può tornarci quando vuole
  if (!flags.sigillo_vespro) return flags.arte_ok || flags.arte_dopo ? 'jerago' : 'borgo';
  if (!flags.mappa_inizio) return 'officina_vero';
  if (!flags.punto_piazza) return 'gallarate';
  if (!flags.punto_brughiera) return 'world';
  if (!flags.bisonte_ok) return 'cotonificio';
  if (!flags.mappa_ok) return 'officina_vero';
  if (!flags.sigillo_notte) return 'samarate';
  return 'sacromonte';
}
// L’evento da raggiungere in quella mappa, e il nome scritto sullo schermo
const GOAL_EVENT = { vedano:'lazzaretto', castiglione:'collegiata', borgo:'arte', jerago:'castello', gallarate:'punto_piazza', world:'punto_brughiera', cotonificio:'bisonte', samarate:'officina', sacromonte:'finale', daverio:'nozze' };
const GOAL_NAME = { accademia:'Accademia (Varese)', vedano:'Vedano Olona', castiglione:'Castiglione Olona', borgo:'borgo antico di Castiglione', jerago:'Jerago', officina_vero:'Officine Scavello (Gallarate)', gallarate:'palina in piazza', world:'palina nella brughiera',
  cotonificio:'cotonificio di Gallarate', samarate:'Samarate', sacromonte:'Sacro Monte', daverio:'chiesa di Daverio' };
export function goalEvent(flags){ const g = nextGoal(flags); return g === 'officina_vero' ? (flags.bisonte_ok ? 'mappa_finale' : 'mappa') : GOAL_EVENT[g]; }
export function goalName(flags){ return GOAL_NAME[nextGoal(flags)]; }

/* ---------- Intanto, a Samarate: il capitolo di Sofia da sola (js/strega.js) ---------- */
export const STREGA = {
  casa:[
    ['','Intanto, a Samarate. Le sei di venerdì sera, per la terza volta.'],
    ['Cinzia','La torta è in forno da tre giorni ed è ancora cruda. Questo non è un guasto.'],
    ['Mario','Ho cambiato la lampadina, il fusibile e il forno. Non è un guasto.'],
    ['Sofia','È una strega. Ha fermato il tempo la sera prima del mio matrimonio.'],
    ['Cinzia','E una strega che ferma il tempo, chi la ferma?'],
    ['Sofia','Un’altra strega.'],
    ['','Fuori dalla finestra, una dopo l’altra, le lanterne verdi di Samarate si spengono.'],
    ['Mario','Le tue lanterne. Erano quelle a tenere addormentato il drago alle officine, no?'],
    ['Sofia','Finché bruciano verdi, dorme. Al buio si rigira nel sonno, e i suoi automi escono in strada.'],
    ['Cinzia','Prendi la scopa, quella buona. E il bastone antico: con questo buio, fa luce.'],
    ['','Spugna, il bulldog francese di Sofia, è già seduto davanti alla porta. Fa tutt’uno con lo zerbino.'],
    ['Sofia','Vieni anche tu, Spugna? D’accordo. Se vedi un automa, testa bassa e via.'],
    ['Mario','Quel cane non si sposta neanche per la pappa. Se è già alla porta, la faccenda è seria.'],
    ['Sofia','Torno subito. E il vestito resta sotto il lenzuolo: se passa Ste, non l’avete mai visto.'],
  ],
  partenza:[
    ['Nonna del parco','Le lanterne! Tutte e tre! ...Una volta erano gialle.'],
    ['Sofia','Verdi durano di più. E fanno dormire i draghi.'],
    ['Vecchio Pilota','Alle lanterne ci badiamo noi, a turno. Tu vai da quello sposo.'],
    ['Sofia','La strada si è arrotolata: da qui, per terra, non esce più nessuno. Per terra.'],
    ['Vecchio Pilota','Hai il piano di volo?'],
    ['Sofia','Sempre dritto. Finché non trovo uno stregone con l’anello in tasca. Spugna, sali: tu fai la prua.'],
  ],
  cielo:[
    ['','Nel cielo passa una scia verde. Fa un giro largo, poi punta dritta verso di voi.'],
    ['Riki','In guardia. Arriva dall’alto.','+riki'],
    ['Ste','Giù le armi. Quella la conosco.'],
  ],
  arrivo:[
    ['Ste','Ciao, sposa.'],
    ['Sofia','Ciao, sposo. Te l’avevo detto: ovunque tu vada, ci ritroviamo sempre.'],
    ['Riki','E noi che andiamo per terra da tre venerdì? Non possiamo venire in volo?','+riki'],
    ['Sofia','Ho portato una scopa a testa, dalla rastrelliera di casa. Volano basso: niente tetti, niente campanili.'],
    ['Mirk','Decollo verticale, zero carburante, nessun certificato. Voglio i disegni.','+mirko'],
    ['Fabri','Whiskey è già salito sulla mia. Gin vuole stare davanti.','+fabri'],
    ['Sofia','E lui è Spugna, il mio bulldog. Russa, brontola, e non ha paura di niente: neanche del drago. Credo non l’abbia notato.','+sofy'],
    ['Fabri','Gin lo guarda. Whiskey lo guarda. Lui si è addormentato. Benissimo: comandano i gatti.','+fabri'],
    ['Ste','E il drago delle officine?'],
    ['Sofia','Dorme. Ho riacceso le lanterne, e i miei le tengono d’occhio. Ma il Sigillo della Notte ce l’ha lui, nel petto: laggiù ci andiamo alla fine, tutti insieme.'],
    ['Sofia','Eterna ha fermato il mio sabato. Glielo dico da strega a strega: ha sbagliato strega.'],
    ['','Sofia, la strega di Samarate, si è unita alla squadra!'],
  ],
  samarate:[
    ['Sofia','Eccola, Samarate. Le lanterne sono ancora verdi: il drago dorme.','+sofy'],
    ['Sofia','Il velo verde sulla strada delle officine è mio, serve a non farlo uscire. A dargli forza sono tre turbine: spegnetele, e lo sciolgo.','+sofy'],
    ['Sofia','Casa mia è quella col ciliegio. Dopo vi presento i miei. Ste, tu li conosci già: raddrizzati il colletto.','+sofy'],
  ],
};

/* ---------- Dopo i titoli di coda: le Ore Avanzate (js/dopo.js) ---------- */
// flag: crepa chiusa; su: livelli sopra la squadra; dr: quanto lontano sta il capo; vuole: che cosa deve essere gia' successo (e allora ci va tutta la compagnia)
export const ORE = {
  scena:[
    ['','La storia è finita, i titoli sono passati. Il campanile, però, continua: undici rintocchi, dodici. Poi un altro.'],
    ['Riki','Tredici.','+riki'],
    ['Mirk','Li ho contati anch’io. C’è un’ora in più, e non è di nessuno.','+mirko'],
    ['Rettore Cid','Ste, mi sentite? Vi parlo dall’orologio che avete ricamato sulla schiena. Funziona nei due sensi: non l’ho mai detto per educazione.'],
    ['Rettore Cid','Eterna ha tenuto fermo il venerdì per tre giorni. Il tempo è ripartito, ma qualche ora è rimasta fuori dal calendario. E le ore avanzate vanno a male.'],
    ['Rettore Cid','Hanno aperto tre crepe: al Lazzaretto di Vedano, al cotonificio di Gallarate e al castello di Jerago.'],
    ['Sofia','Siamo sposati da così poco che ho ancora il riso nei capelli.','+sofy'],
    ['Ste','Tre crepe, e poi viaggio di nozze. Quanto saranno arrabbiate, queste ore?'],
    ['Rettore Cid','Più di Eterna. Lei il tempo lo voleva fermare. Loro lo vogliono indietro.'],
  ],
  vedano: {
    n:'L’Ora Buca', capo:'ora_buca', flag:'ora_buca_ok', c:'#7ab0ff', su:0.5, dr:6.5, premio:'armatura',
    soglia:'Un orologio spaccato galleggia dove stava il guardiano. Dentro non c’è niente. Un niente molto grosso, che vi guarda.',
    prima:[
      ['','La crepa si allarga, e ne esce una statua con un vuoto al posto del cuore. Ci si vede attraverso.'],
      ['L’Ora Buca','NON C’È LEZIONE. NON C’È NIENTE. RESTATE.'],
      ['Ste','L’Ora Buca. All’università ne avevo quattro a settimana.'],
      ['Mirk','Ci siamo nate metà delle nostre idee, lì dentro.','+mirko'],
      ['Riki','E l’altra metà era andare al bar.','+riki'],
    ],
    dopo:[
      ['','La statua si siede, si guarda il buco nel petto e ci trova dentro un pomeriggio libero. Sembra contenta. La crepa si chiude.'],
      ['Ste','Un’ora senza niente da fare. Quasi mi dispiace.'],
    ],
    ancora:'L’Ora Buca torna a non fare niente. Le riesce benissimo.',
  },
  gallarate: {
    n:'L’Ora di Punta', capo:'ora_punta', flag:'ora_punta_ok', c:'#ff5a3a', su:1, dr:9.5, premio:'arma',
    soglia:'Dalla crepa escono clacson, freni e una voce alla radio che annuncia code fino a Gallarate. Voi siete a Gallarate.',
    prima:[
      ['','Due fari rossi si accendono nel buio. Un carro attrezzi nero di fumo esce dalla crepa, in seconda fila.'],
      ['L’Ora di Punta','SPOSTATEVI. SONO IN RITARDO. SONO SEMPRE IN RITARDO.'],
      ['Vero','Quello non è il Bisonte. Il Bisonte mette la freccia.','+vero'],
      ['Mirk','Velocità media quattro chilometri all’ora. Rabbia media: non misurabile.','+mirko'],
      ['Ste','Allora fermiamola noi, per una volta.'],
    ],
    dopo:[
      ['','Il motore tossisce e si spegne. Dalla radio, una voce incredula: «Traffico scorrevole su tutta la rete.»'],
      ['Vero','Non lo sentirete mai più. Godetevelo.','+vero'],
      ['Ste','Crepa chiusa. E neanche una multa.'],
    ],
    ancora:'La strada è di nuovo libera. Durerà fino alle sette e mezza.',
  },
  jerago: {
    n:'L’Ora Legale', capo:'ora_legale', flag:'ora_legale_ok', c:'#5fe0c0', su:1.5, dr:6.5, premio:'amuleto',
    soglia:'Le lancette della crepa saltano avanti di un’ora, da sole. Vi sentite già più stanchi.',
    prima:[
      ['','Una figura in toga scende dalla crepa, con un pastorale in una mano e un modulo nell’altra. L’orologio del mastio salta dalle due alle tre.'],
      ['L’Ora Legale','A norma di legge, un’ora della vostra vita passa a me. In autunno ve la rendo. Forse.'],
      ['Ste','È lei. Quella che sparisce ogni primavera.'],
      ['Elly','Ha idea di che cosa fa a un bambino piccolo? Edo per una settimana cena a mezzanotte.','+elly'],
      ['Fabri','I gatti non l’hanno mai riconosciuta. Mangiano quando dicono loro.','+fabri'],
    ],
    dopo:[
      ['','L’Ora Legale posa il pastorale, timbra il modulo e ve lo consegna. C’è scritto: «Restituita un’ora. Interessi compresi.»'],
      ['Ste','Un’ora intera. So già con chi passarla.'],
      ['Sofia','A dormire, Ste.','+sofy'],
    ],
    ancora:'L’Ora Legale rende l’ora, controvoglia. Vi lascia la ricevuta.',
  },
  sacromonte: {
    n:'Il Lunedì', capo:'lunedi', flag:'lunedi_ok', c:'#9fb4d8', su:2.5, dr:7.5, vuole:['ora_buca_ok', 'ora_punta_ok', 'ora_legale_ok'],
    annuncio:[
      ['Rettore Cid','Ottimo lavoro. Tre su tre. Adesso, della quarta.'],
      ['Ste','Lo sapevo. C’è sempre una quarta.'],
      ['Rettore Cid','Si è aperta al Santuario. E non è un’ora: è un giorno intero.'],
      ['Riki','Quale giorno?','+riki'],
      ['Rettore Cid','Pensateci. Eterna poteva fermare qualunque momento, e ha scelto il venerdì sera. Da che cosa scappava, secondo voi?'],
    ],
    soglia:'La crepa è grande come il portone del Santuario. Dentro è grigio, piove piano, e da qualche parte suona una sveglia. Questo è il nemico più forte di tutti.',
    prima:[
      ['','Suona una sveglia. Nessuno riesce a spegnerla. Dalla crepa esce un cavaliere grigio, alto come il portale, col calendario al posto dell’anima.'],
      ['Il Lunedì','Buongiorno. Avete due minuti?'],
      ['','Nessuno, nella storia della provincia, ha mai risposto di sì.'],
      ['Ste','Ecco perché aveva fermato il venerdì. Non voleva l’eternità. Voleva un fine settimana più lungo.'],
      ['Riki','Adesso un po’ la capisco.','+riki'],
      ['Mirk','Dopo la domenica viene lui. Sempre. L’ho verificato su tutti i calendari.','+mirko'],
      ['Pasq','Io il lunedì tengo chiuso.','+pasq'],
      ['Sofia','Il viaggio di nozze comincia martedì. Togliamolo di mezzo.','+sofy'],
      ['Il Lunedì','Vedo che siete tutti presenti. Cominciamo.'],
    ],
    dopo:[
      ['','Il Lunedì abbassa la spada e si guarda intorno. Smette di piovere. La sveglia, finalmente, tace.'],
      ['Il Lunedì','Nessuno mi aveva mai aspettato in otto, prima d’ora. Di solito si girano dall’altra parte.'],
      ['Ste','Torna fra una settimana. Ma dopo il caffè.'],
      ['Il Lunedì','Dopo il caffè. Me lo segno.'],
      ['','Strappa un foglio dal calendario che ha nel petto e ve lo lascia. Poi rientra nella crepa, in punta di piedi. Sotto, il campanile batte l’ora giusta.'],
      ['Riki','Quindi abbiamo battuto il lunedì.','+riki'],
      ['Ste','Siamo in ferie, Riki. È diverso. Ma sì.'],
    ],
    ancora:'Il Lunedì se ne va. Tornerà fra sette giorni, come sempre.',
  },
  risveglio:[
    ['','Il martedì è tranquillo per undici minuti. Poi il terreno trema, una volta sola, molto lentamente.'],
    ['Fabri','I gatti guardano tutti e due verso Castiglione. E hanno il pelo dritto.','+fabri'],
    ['Rettore Cid','Ste, sono ancora io. Quattro crepe chiuse una dopo l’altra: avete fatto un baccano tremendo.'],
    ['Rettore Cid','Sotto la Collegiata dormiva qualcuno. Da prima dei campanili, da prima dell’Olona. Da prima che qualcuno inventasse le ore.'],
    ['Ste','Un drago.'],
    ['Rettore Cid','Il drago. Gli altri li hanno chiamati così per somiglianza.'],
    ['Sofia','E il viaggio di nozze?','+sofy'],
    ['Rettore Cid','È sulla strada. Più o meno.'],
  ],
  castiglione: {
    n:'Il Drago Antico', capo:'drago_antico', flag:'drago_antico_ok', c:'#ffb63a', su:3, dr:10, vuole:['lunedi_ok', 'drago_via'], dorme:1,
    soglia:'In mezzo alla Collegiata c’è una collina che ieri non c’era. Ha l’erba, qualche masso e un alberello. Poi la collina respira.',
    prima:[
      ['','La collina si alza in piedi. Dall’alberello cade una foglia sola.'],
      ['Il Drago Antico','Chi. Ha fatto. Tutto. Questo. Rumore.'],
      ['Riki','È stato Ste.','+riki'],
      ['Ste','Grazie, Riki.'],
      ['Il Drago Antico','Quando mi sono addormentato, qui c’era il ghiaccio. Era una valle così silenziosa.'],
      ['Mirk','Il ghiacciaio se n’è andato migliaia di anni fa. Ha dormito un po’.','+mirko'],
      ['Elly','Edo, al suo posto, si sarebbe svegliato quattordici volte.','+elly'],
      ['Pasq','Ha una meridiana sul petto. Bella fattura. Va un po’ indietro.','+pasq'],
      ['Il Drago Antico','Altri cinque minuti. E poi vi mangio.'],
      ['Ste','Quanto durano, per lui, cinque minuti?'],
      ['Sofia','Sono finiti. In guardia!','+sofy'],
    ],
    dopo:[
      ['','Il Drago Antico si siede. Trema mezza valle, e le campane di Castiglione suonano da sole. Poi ride, e ride anche l’alberello.'],
      ['Il Drago Antico','Bene. Adesso ho di nuovo sonno. Erano millenni che nessuno mi stancava così.'],
      ['Ste','La svegliamo noi, se vuole. Diciamo fra mille anni?'],
      ['Il Drago Antico','Facciamo duemila. E tenete questa: alla mia età le scaglie cadono da sole.'],
      ['Vero','Ci facciamo il tetto dell’officina, con una scaglia così.','+vero'],
      ['','Il Drago gira tre volte su sé stesso, come un gatto molto grande, e torna a essere una collina.'],
      ['Riki','Adesso usciamo in punta di piedi.','+riki'],
    ],
    ancora:'Il Drago Antico sbadiglia e si accuccia. Dice che vi aspetta ancora, ma senza fretta.',
  },
  // dopo il Drago: le faccende di chi si è appena sposato
  faccende:[
    ['Sofia','Il Lunedì è battuto, il drago dorme, le valigie sono pronte. Possiamo partire?','+sofy'],
    ['Ste','Direi di sì. Il viaggio di nozze comincia ad…'],
    ['Rettore Cid','Un momento. Tre faccende, prima. Il conto del ricevimento, nei prati di Varese, dove c’erano i tavoli. Gli scatoloni di casa vostra, in piazza a Varese. E il bouquet, a Daverio.'],
    ['Sofia','Il bouquet? L’ho lanciato io. Chi l’ha preso?','+sofy'],
    ['Rettore Cid','Nessuno. È questo il problema.'],
  ],
  varese: {
    n:'Il Conto', capo:'conto', flag:'conto_ok', c:'#ffd45a', su:2, dr:7, premio:'arma', posto:[82,-6,-1.35], dove:'nei prati oltre la porta di Varese', poi:1, vuole:['faccende_via'], ricordo:'scontrino',
    soglia:'Dalla crepa esce uno scontrino. Continua a uscire. In mezzo ai prati qualcuno batte sui tasti, molto in fretta.',
    prima:[
      ['','Un registratore di cassa grande come un altare rotola fuori dalla crepa. Il totale, sul visore, cambia mentre lo guardate. Solo verso l’alto.'],
      ['Il Conto','Ottantadue coperti. Quattro torte. Un drago nel parcheggio, tariffa oraria.'],
      ['Ste','Il drago era con noi. E la torta era una.'],
      ['Il Conto','Il coperto è a persona. Il tempo fermo si paga a parte.'],
      ['Pasq','Ho le mani grosse e non so usare la calcolatrice. Però so usare l’ascia.','+pasq'],
      ['Mirk','Ho rifatto la somma tre volte. C’è scritto «varie ed eventuali» per metà del totale.','+mirko'],
      ['Il Conto','Interessi di mora. Più ci pensate, più crescono.'],
    ],
    dopo:[
      ['','Il cassetto si apre con un «ding» educato. Dentro ci sono tutte le monete, e un biglietto: «Offre la casa. Auguri.»'],
      ['Elly','Bastava chiedere con gentilezza.','+elly'],
      ['Riki','Io ho chiesto. Con due katane.','+riki'],
      ['Ste','Tengo lo scontrino. Non si sa mai.'],
    ],
    ancora:'Il Conto ristampa lo scontrino: zero. Con qualche brontolio nel cassetto.',
  },
  // luogo: dove succede, quando il paese ha già un'altra crepa
  casa: {
    luogo:'varese', posto:[-9,-17,0.6], n:'Il Trasloco', capo:'trasloco', flag:'trasloco_ok', c:'#e0b070', su:2.2, dr:7.5, premio:'armatura', dove:'sotto casa, nella piazza di Varese', poi:1, vuole:['faccende_via'], ricordo:'chiavi',
    soglia:'La crepa è chiusa col nastro da pacchi. Sopra, a pennarello: «CUCINA (forse)». Qualcosa, dentro, si muove.',
    prima:[
      ['','Gli scatoloni si impilano da soli, uno sull’altro. Due tappeti arrotolati fanno da braccia. Un abat-jour si accende, e vi guarda.'],
      ['Il Trasloco','Dove lo metto?'],
      ['Sofia','Quello è il MIO abat-jour.','+sofy'],
      ['Ste','Avevamo detto: poche cose. L’essenziale.'],
      ['Il Trasloco','Centoquarantasei scatole. Quinto piano. L’ascensore è rotto da venerdì.'],
      ['Vero','L’ascensore lo sistemo io. Dopo. Prima sistemiamo lui.','+vero'],
      ['Fabri','Gin è già dentro una scatola. Whiskey pure. State attenti a dove colpite.','+fabri'],
    ],
    dopo:[
      ['','Gli scatoloni si aprono tutti insieme. Ognuno è già nella stanza giusta. Non era mai successo, in nessun trasloco.'],
      ['Sofia','C’è tutto. Anche i libri che cercavo dal liceo.','+sofy'],
      ['Mirk','Manca una vite. Ne manca sempre una.','+mirko'],
      ['Ste','Due mazzi di chiavi. Questo è tuo, questo è mio. Benvenuta a casa.'],
    ],
    ancora:'Il Trasloco si ripiega con cura. Sul nastro c’è scritto: «Da tenere, può servire».',
  },
  // chiuse le tre faccende, il lago si accende
  annuncio:[
    ['','La terra trema appena. A ovest, oltre i tetti di Daverio, il cielo sopra il lago si è fatto del colore del miele.'],
    ['Rettore Cid','Temevo questo momento. Tre faccende chiuse, e lei si è svegliata.'],
    ['Ste','Lei chi?'],
    ['Rettore Cid','Per tre giorni il tempo è rimasto fermo. Ma i minuti, da qualche parte, dovevano pur cadere. Sono scivolati nel lago, uno sull’altro, e sono diventati ambra.'],
    ['Mirk','Tre giorni fanno quattromilatrecentoventi minuti.','+mirko'],
    ['Rettore Cid','E attorno a tutta quell’ambra è cresciuto qualcosa che la difende. I vecchi libri la chiamano così: l’Ambra Weapon. È la cosa più forte che ci sia rimasta in provincia.'],
    ['Sofia','E naturalmente sta fra noi e l’aeroporto.','+sofy'],
    ['Rettore Cid','Non c’è fretta. Passate dall’armaiolo, riposatevi. Lei aspetta. È l’unica cosa che sa fare.'],
  ],
  daverio: {
    n:'Il Bouquet', capo:'bouquet', flag:'bouquet_ok', c:'#ff7a9a', su:2.4, dr:7, premio:'amuleto', dove:'nel parco di Villa Morotti', poi:1, vuole:['faccende_via'], ricordo:'fiore', posto:[-74,27,3.14159],
    soglia:'Il profumo è fortissimo: rose, gelsomino e un filo di rancore. La crepa è piena di petali.',
    prima:[
      ['','Al lancio, sabato, si erano spostati tutti di un passo. Il bouquet era caduto sull’erba, da solo. E lì aveva messo radici.'],
      ['Il Bouquet','Ho volato nove metri. Con la rotazione. E voi vi siete SPOSTATI.'],
      ['Riki','Io avevo il sole negli occhi.','+riki'],
      ['Fabri','Io avevo i gatti.','+fabri'],
      ['Vero','Io ero proprio lì sotto. Ho fatto finta di allacciarmi una scarpa.','+vero'],
      ['Il Bouquet','La prossima sei tu. O tu. Oppure TUTTI.'],
      ['Sofia','Mi dispiace. Era il lancio più bello della mia vita.','+sofy'],
    ],
    dopo:[
      ['','Il Bouquet si richiude, petalo dopo petalo, finché torna un mazzo di fiori come gli altri. Ne scivola fuori uno solo.'],
      ['Elly','È bellissimo. Qualcuno dovrebbe raccoglierlo.','+elly'],
      ['','Silenzio. Tutti guardano le scarpe.'],
      ['Ste','Lo raccolgo io. Io ho già dato.'],
    ],
    ancora:'Il Bouquet si ricompone da solo. Questa volta, al lancio, qualcuno allunga una mano. Quasi.',
  },
};
// il paese in cui sta una crepa
export const luogoOra = k => ORE[k]?.luogo || k;
// la crepa da chiudere adesso, quella consigliata, oppure niente
export const prossimaOra = f => (f.ore_via ? ['vedano', 'gallarate', 'jerago', 'sacromonte', ...(f.drago_via ? ['castiglione'] : []), ...(f.faccende_via ? ['varese', 'casa', 'daverio'] : [])].find(k => !f[ORE[k].flag]) || null : null);
// L'ultima battaglia: la Ambra Weapon, nel Lago di Varese
export const AMBRA = {
  riva:[
    ['','L’acqua vicino alla riva non bagna. È liscia, tiepida e dorata, e regge il peso di una persona. Di otto, anche.'],
    ['','In mezzo al lago, immobile, qualcosa vi guarda. Il quadrante che ha sulla schiena segna un’ora che non esiste.'],
    ['Traghettatore','Io lì non ci remo. Se volete andare, si va a piedi.'],
  ],
  ritorno:[
    ['','Sul lago resta una lastra d’ambra, sottile come una moneta. Se si ascolta bene, sotto, qualcosa ticchetta ancora.'],
  ],
  prima:[
    ['','L’ambra scricchiola a ogni passo. Sotto i vostri piedi, chiusi come insetti, ci sono i minuti di venerdì: una tazzina a mezz’aria, una rondine, un pallone che non è mai caduto.'],
    ['Pasq','Questa tazzina è mia. Me la ricordo.','+pasq'],
    ['Riki','C’è un silenzio che non mi piace.','+riki'],
    ['Vero','Non è silenzio. È un meccanismo grande che trattiene il fiato.','+vero'],
    ['Ste','State vicini. Tutti e otto.'],
  ],
  sorge:[
    ['','Il lago si apre. Bronzo, cristallo, artigli. Nel petto, dentro una goccia grande come una porta, un orologio con tredici ore.'],
    ['Elly','È lei. L’Ambra Weapon.','+elly'],
    ['','Non parla. Le lancette sulla sua schiena si mettono a girare, e il sole si ferma a guardare.'],
    ['Sofia','Ste. Ce ne sono di viaggi di nozze più tranquilli.','+sofy'],
    ['Ste','Sì. Ma vuoi mettere le fotografie.'],
  ],
  dopo:[
    ['','La tredicesima lancetta si ferma. Una crepa sottile attraversa la goccia, e da lì esce luce, soltanto luce: quattromilatrecentoventi minuti, tutti insieme.'],
    ['','La tazzina arriva sul tavolo. La rondine arriva al nido. Il pallone, finalmente, rimbalza.'],
    ['Eterna','Era il mio. Tutto quel tempo. L’avevo messo via, e poi mi ero vergognata di venirlo a riprendere.'],
    ['Ste','Pensavamo fossi partita.'],
    ['Eterna','Ero partita. Poi ho visto il lago accendersi, e ho corso. È la prima volta che arrivo tardi a qualcosa. È bellissimo.'],
    ['Sofia','Adesso che cosa ne facciamo, di tre giorni in più?','+sofy'],
    ['Eterna','Li ho già restituiti. Un po’ per uno, a tutta la provincia. Troveranno la mattina più lunga, e daranno la colpa all’ora legale.'],
    ['','Raccoglie da terra una goccia piccola come un’unghia, e la mette in mano a Ste.'],
    ['Eterna','Questa però è vostra. È un minuto solo. L’ho scelto io.'],
    ['Riki','Che minuto è?','+riki'],
    ['Eterna','Guardatelo quando sarete vecchi.'],
    ['Fabri','L’ho già guardato. Siamo noi. Whiskey dorme, Gin no.','+fabri'],
    ['Ste','Andiamo a casa. Poi in viaggio. Poi di nuovo a casa.'],
    ['','E il lago, dopo tanto oro, torna ad avere il colore dell’acqua.'],
  ],
  ancora:'L’ambra si richiude piano sopra di lei. Sotto la lastra, il ticchettio riprende: aspetta la prossima volta.',
};
