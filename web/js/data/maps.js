// Mappe a tile. Legenda:
// ^ montagna  T albero  ~ acqua  # muro  (bloccanti)
// . erba  , erba alta (incontri)  = strada  : pavé  F fiori  B ponte  D porta (camminabili)
// 1-7 = paesi (portali; 6 = Daverio, 7 = Gallarate)  S = Sacro Monte  A = Accademia
// interni: X scrivania col PC  V auto sul ponte  f camino (bloccanti)
// `if` su un trigger: esiste solo con quei flag; `mark`: palina visibile da quando il flag è attivo; showFlag/hideFlag sugli NPC
// I trigger (porte, NPC, forzieri, eventi) sono definiti per coordinate.

const OSM_TOWNS = {};   // versione compatta: mappe dei paesi disegnate a mano

export const MAPS = {

  world: {
    name:'Provincia di Varese', music:'world', town:false,
    spawn:{ x:24, y:10 },
    tiles:[
      '^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^',
      '^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^',
      '^^^^^^^^^S^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^',
      '^^^^^^^^^=^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^',
      '^^^,,,,,,=,,,,^^^^,,,,,,,,,,,,,^^^^^^^^^^^^^^^^^^^^^^^^^^',
      '^^,,T,,,,=,,T,,,^^,,,,T,,,,,,,,,T,,^^^^^^^^^^^^^^^^^^^^^^',
      '^^,,,,,,,================,,,,,,,,,,,,,^^^^^^^^^^^^^^^^^^^',
      '^,T,,,,,,,,,,,,T,,,,,,,,=,,,,,T,,,,,,,,,,,^^^^^^^^^^^^^^^',
      '^,,,,,,,,T,,,,,,,,,,,,,,=,,,,,,,,,T~,,,,,,,,,,^^^^^^^^^^^',
      '^,,,,,,,,,,,,,,,,,,,,,,,1,,,,,,,,,,~,,,,,,,,,,,^^^^^^^^^^',
      '^,,,~~~~~~,,,,,,,,,,,,,,=,,,,,,,,,,~,,,,,,T,,,,,,^^^^^^^^',
      '^,,~~~~~~~~~~,,,,,,,,,,,=,,,,,,,,,,~,,,,,,,,,,,,,^^^^^^^^',
      '^,,~~~~~~~~~~~,,,,,,T,,,=,,,,,,,,,,~,,,,T,,,,,,,,^^^^^^^^',
      '^,,~~~~~~~~~~~,,6===============,,,~,,,,,,,,,,,,,^^^^^^^^',
      '^,,,~~~~~~~~~,,,,,,,,,,,,,,,,,,=,,,~,,,,,,,,,,,,,,^^^^^^^',
      '^,,,,~~~~~~~,,,,,,,,,,,,,,,,,,,=,,,~,,,,,,,,,,,,,,,^^^^^^',
      '^,,,,,~~~~,,,,,,,,,,,,,,,,,,,,,=,,,~,,T,,T,,,,,,,,^^^^^^^',
      '^,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,2,,,~,,,T,,,T,,,,,^^^^^^^^',
      '^,,,,,,,,T,,,,,,,,,,,,,,,,,,,,,=,,,~,,T,T,,T,,,,,^^^^^^^^',
      '^,,,,,,,,,,,,,,,,,T,,,,,,,,,,,,=,,,~,,,,T,,,,,,,,^^^^^^^^',
      '^,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,=,,,B,,,,,,,,,,,,,^^^^^^^^',
      '^,,,,T,,,,,,,,,,,,,,,,,,,,,,,,,=,,,~,,T,,,T,,,,,,^^^^^^^^',
      '^,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,=,,,~,,,,T,,,,,,,,^^^^^^^^',
      '^,,,,,,,,,,,T,,,,,,,,,,,,,,,,,,=,,,~,,,,,,,,,,,,,^^^^^^^^',
      '^,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,3,,,~,,,,,,,,,,,,,^^^^^^^^',
      '^,,,,,,,,,,,,,,,,,,============,=,,~,,,,,,,,,,,,,^^^^^^^^',
      '^,,,,,T,,,,,,,,,,,,=,,,,,,,,,,,,,,,~,T,,,,,,,,,,,^^^^^^^^',
      '^,,,,,,,,,,,,,,,,,,=,,,,,T,,,,,,,,,~,,,,,T,,,,,,,^^^^^^^^',
      '^,,,,,,,,T,,,,,,,,,=,,,,,,,,,,,,,,,~,,,,,,,,,,,,,^^^^^^^^',
      '^,,,,,,,,,,,,,,,,,,=,,,,,,,,,,,,,,,~,,,,,,,,,,,,,^^^^^^^^',
      '^,,,,,,,,,,,,,,,,,,4,,,,,,,,,,,,,,,~,,,,,,,,,,,,,^^^^^^^^',
      '^,,,T,,,,,,,,,,,,,,=,,,,T,,,,,,,,,,~,,,,,,,,,,,,,^^^^^^^^',
      '^,,,,,,,,,,,,,,,,,,=,,,,,,,,,,,,,,,,,,,,,,,,,,,,,^^^^^^^^',
      '^,,,,,,,,===========,,,,,,,,,,,,,,,,,,,,,,,,,,,,,^^^^^^^^',
      '^,,,,,,,,=,,,,,,,,,=,,T,,,,,,,,,,,,,,,,,,,,,,,,,,^^^^^^^^',
      '^,,,,,,,,5,,,,,,,,,7,,,,,,,T,,,,,,,,,,,,,,,,,,,,,^^^^^^^^',
      '^,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,^^^^^^^^',
      '^,,,T,,,,,,,,,T,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,^^^^^^^^',
      '^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^',
      '^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^',
    ],
    // zone di incontro: il primo rettangolo che contiene (x,y) vince
    zones:[
      { x:0,  y:0,  w:22, h:8,  zone:'sacromonte' },
      { x:22, y:0,  w:36, h:13, zone:'varese' },
      { x:0,  y:8,  w:22, h:14, zone:'varese' },
      { x:22, y:13, w:36, h:8,  zone:'vedano' },
      { x:22, y:21, w:36, h:19, zone:'castiglione' },
      { x:12, y:25, w:10, h:9,  zone:'jerago' },
      { x:12, y:33, w:16, h:7,  zone:'gallarate' },
      { x:0,  y:30, w:12, h:10, zone:'samarate' },
      { x:0,  y:22, w:22, h:18, zone:'jerago' },
    ],
    triggers:[
      { x:24, y:9,  type:'portal', to:{ map:'varese', x:17, y:22 } },
      { x:31, y:17, type:'portal', to:{ map:'vedano', x:13, y:18 } },
      { x:31, y:24, type:'portal', to:{ map:'castiglione', x:16, y:18 } },
      { x:19, y:30, type:'portal', to:{ map:'jerago', x:9, y:16 } },
      { x:19, y:35, type:'portal', to:{ map:'gallarate', x:16, y:1 } },
      { x:14, y:36, type:'event', event:'punto_brughiera', mark:'punto_brughiera', if:{ has:['mappa_inizio'], not:['punto_brughiera'] } },
      { x:9,  y:35, type:'portal', to:{ map:'samarate', x:8, y:16 }, needFlag:'mappa_ok',
        lockedMsg:'La strada va dritta verso Samarate... e all’improvviso siete di nuovo qui. La brughiera si è arrotolata su sé stessa: senza una mappa non si passa.' },
      { x:16, y:13, type:'portal', to:{ map:'daverio', x:19, y:18 } },
      { x:9,  y:2,  type:'portal', to:{ map:'sacromonte', x:11, y:23 }, needSigilli:4,
        lockedMsg:'Una barriera di luce sbarra la salita al Sacro Monte. Servono i Quattro Sigilli delle Ore.' },
      { x:40, y:20, type:'chest', id:'w_pineta', item:'granpozione', qty:2 },
      { x:44, y:8,  type:'chest', id:'w_nordest', item:'etere', qty:2 },
      { x:4,  y:32, type:'chest', id:'w_sudovest', item:'coda_fenice', qty:1 },
      { x:38, y:14, type:'chest', id:'w_vernice1', item:'vernice', qty:1 },
      { x:24, y:32, type:'chest', id:'w_smoke', item:'pacco_smoke', qty:1 },
      { x:27, y:20, type:'chest', id:'w_vernice2', item:'vernice', qty:1 },
    ],
  },

  // Varese: piazza Monte Grappa con la Torre Civica e il mercato, il corso
  // pedonale con i lampioni, la basilica di San Vittore con il campanile
  // del Bernascone, i Giardini Estensi con siepi, fontana, panchine e
  // Palazzo Estense. Ogni edificio è visitabile.
  varese: {
    name:'Varese', music:'town', town:true,
    tiles:[
      'TTTTTTTTTTTTTTTTTATTTTTTTTTTTTTTTTTT',
      'T................:.................T',
      'T..#####..#####..:..#####..#####...T',
      'T..##D##..##D##..:..##D##..##D##...T',
      'T................:.................T',
      'T...::::::::::...:.....#C#W........T',
      'T...:::::W::::...:.....#D#.........T',
      'T...:m::m:::m:...:.................T',
      'T...::::::::::..P:.................T',
      'T.::::::::::::::::::::::::::::::::.T',
      'T.P..............:..............P..T',
      'T................:.................T',
      'T.EEEEEEEEEEE....:...#####.........T',
      'T.EFFFFFFFFFE....:...##D##.........T',
      'T.EFFFQFFFFFE....:.................T',
      'T.EFF...........::....#####........T',
      'T.EFFbFFFbFFE....:....##D##........T',
      'T.EEEEE..EEEE....:.................T',
      'T...#######......:.................T',
      'T...###DD##......:.................T',
      'T................:.................T',
      'T................:.................T',
      'T................:.................T',
      'TTTTTTTTTTTTTTTTT:TTTTTTTTTTTTTTTTTT',
    ],
    triggers:[
      { x:17, y:0,  type:'portal', to:{ map:'accademia', x:9, y:9 } },
      { x:17, y:23, type:'portal', to:{ map:'world', x:24, y:10 } },
      { x:5,  y:3,  type:'portal', to:{ map:'casa_varese1', x:4, y:5 } },
      { x:12, y:3,  type:'portal', to:{ map:'casa_varese2', x:4, y:5 } },
      { x:22, y:3,  type:'portal', to:{ map:'casa_varese4', x:4, y:5 } },
      { x:29, y:3,  type:'portal', to:{ map:'casa_varese5', x:4, y:5 } },
      { x:24, y:6,  type:'portal', to:{ map:'chiesa_varese', x:4, y:7 } },
      { x:23, y:13, type:'portal', to:{ map:'negozio_varese', x:4, y:5 } },
      { x:24, y:16, type:'portal', to:{ map:'locanda_varese', x:5, y:6 } },
      { x:7,  y:19, type:'portal', to:{ map:'casa_varese3', x:4, y:5 } },
      { x:8,  y:19, type:'portal', to:{ map:'casa_varese3', x:4, y:5 } },
      { x:10, y:5,  type:'npc', npc:'varese_casa', sprite:'#b08968' },
      { x:6,  y:6,  type:'npc', npc:'varese_mercante', sprite:'#c9883c' },
      { x:27, y:12, type:'npc', npc:'varese_casa2', sprite:'#8aa1c9' },
      { x:7,  y:15, type:'quest', quest:'varese_lumache', sprite:'#69a35d' },
      { x:13, y:10, type:'quest', quest:'varese_corvi', sprite:'#d98ec0' },
      { x:16, y:21, type:'npc', npc:'varese_guardia', sprite:'#9aa7b8' },
      { x:11, y:16, type:'chest', id:'v_giardini', item:'etere', qty:1 },
    ],
  },

  accademia: {
    name:'Accademia del Sacro Monte', music:'town', town:true, indoor:true,
    tiles:[
      '##################',
      '#ZZ::::::::::::ZZ#',
      '#::OOO::::OOO::::#',
      '#::::::::::::::::#',
      '#::OOO::::OOO::::#',
      '#::::::::::::::::#',
      '#::OOO::::OOO::::#',
      '#::::::::::::::::#',
      '#::::::::::::::::#',
      '#::::::::::::::::#',
      '#:::::::DD:::::::#',
      '##################',
    ],
    triggers:[
      { x:8, y:10, type:'portal', to:{ map:'varese', x:17, y:1 } },
      { x:9, y:10, type:'portal', to:{ map:'varese', x:17, y:1 } },
      { x:9, y:3,  type:'npc', npc:'rettore_cid', sprite:'#c9b458' },
      { x:3, y:8,  type:'npc', npc:'accademia_allievo', sprite:'#7e9cd8' },
      { x:14, y:8, type:'npc', npc:'accademia_allieva', sprite:'#d8a27e' },
      { x:2, y:2,  type:'npc', npc:'accademia_bibliotecaria', sprite:'#8e6cc9' },
    ],
  },

  // Vedano Olona: il fiume Olona a ovest con la Chiesa del Lazzaretto sulla riva,
  // due ponti, la piazza con la chiesa di San Maurizio e — fedele alla
  // realtà — il parco pubblico con la statua del Gundam.
  vedano: {
    name:'Vedano Olona', music:'town', town:true,
    tiles:[
      'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
      'T...~~.......:.....................T',
      'T...~~.#####.:..EEEEEEEEEEE........T',
      'T...~~.##D##.:..E.........E........T',
      'T...~~.......:..E.FF...FF.E...F....T',
      'T...~~..#C#..:..E.b.....b.E....F...T',
      'T...~~..#D#..:.......G....E........T',
      'T...~~.:::::::..E.........E........T',
      'T...BB.:::::::..EEEEEEEEEEE........T',
      'T###~~.......:..........EEEEEEEEEEET',
      'T###~~.......:..#####...E..#####.TET',
      'T#D#~~.......:..##D##...EF.#####..ET',
      'T...~~.......:....:.....EF.##D##.bET',
      'T...BB.#####.:....#####.E....:...FET',
      'T...~~.##D##.:....##D##.EFF..:..FFET',
      'T...~~.......:......:...EEEEE:EEEEET',
      'T...~~.......:::::::::::::::::::::.T',
      'T...~~..P....:....P.........P......T',
      'T...~~.......:.....................T',
      'TTTTTTTTTTTTT:TTTTTTTTTTTTTTTTTTTTTT',
    ],
    triggers:[
      { x:13, y:19, type:'portal', to:{ map:'world', x:31, y:18 } },
      { x:9,  y:3,  type:'portal', to:{ map:'casa_vedano1', x:4, y:5 } },
      { x:9,  y:6,  type:'portal', to:{ map:'chiesa_vedano', x:4, y:7 } },
      { x:18, y:11, type:'portal', to:{ map:'negozio_vedano', x:4, y:5 } },
      { x:9,  y:14, type:'portal', to:{ map:'locanda_vedano', x:5, y:6 } },
      { x:29, y:12, type:'portal', to:{ map:'casa_genitori', x:6, y:6 } },
      { x:27, y:14, type:'chest', id:'ve_giardino', item:'pozione', qty:3 },
      { x:20, y:14, type:'portal', to:{ map:'casa_vedano2', x:4, y:5 } },
      { x:2,  y:11, type:'door_event', event:'lazzaretto' },
      { x:11, y:8,  type:'npc', npc:'vedano_custode', sprite:'#8a7a66' },
      { x:7,  y:4,  type:'npc', npc:'vedano_cittadino', sprite:'#b08968' },
      { x:16, y:12, type:'quest', quest:'vedano_lupi', sprite:'#cccccc' },
      { x:19, y:7,  type:'quest', quest:'vedano_gundam', sprite:'#5b8fd8' },
      { x:23, y:7,  type:'chest', id:'ve_parco', item:'vernice', qty:1 },
    ],
  },

  // Castiglione Olona: il borgo medievale nel fondovalle attraversato
  // dall'Olona, la Collegiata in cima al colle a nord-est, piazza Garibaldi
  // con la Chiesa di Villa al centro e Palazzo Branda a ovest.
  castiglione: {
    name:'Castiglione Olona', music:'town', town:true,
    tiles:[
      'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
      'T..................^^^^^^^^^.T',
      'T..................^^#C#^^^^.T',
      'T..................^^#D#^^^^.T',
      'T..................^^:::^^^^.T',
      'T....................:.......T',
      'T~~~~~B~~~~~~~~~~~~~~B~~~~~~~T',
      'T.....:..............:.......T',
      'T.####:...::::::::...:.......T',
      'T.##D#:...:::C::::...:.......T',
      'T.....:...:::D::::...:.......T',
      'T.....:...::::::U:...:.......T',
      'T.....:..............:.......T',
      'T.....:.###....###...:.####..T',
      'T.....:.#D#....#D#...:.#D##..T',
      'T.....:..............:.......T',
      'T.....::::::::::::::::.......T',
      'T...............:P...........T',
      'T...............:............T',
      'TTTTTTTTTTTTTTTT:TTTTTTTTTTTTT',
    ],
    triggers:[
      { x:16, y:19, type:'portal', to:{ map:'world', x:31, y:25 } },
      { x:22, y:3,  type:'door_event', event:'collegiata' },
      { x:4,  y:9,  type:'portal', to:{ map:'casa_castiglione1', x:4, y:5 } },
      { x:13, y:10, type:'portal', to:{ map:'chiesa_castiglione', x:4, y:7 } },
      { x:9,  y:14, type:'portal', to:{ map:'negozio_castiglione', x:4, y:5 } },
      { x:16, y:14, type:'portal', to:{ map:'locanda_castiglione', x:5, y:6 } },
      { x:24, y:14, type:'portal', to:{ map:'casa_castiglione2', x:4, y:5 } },
      { x:3,  y:10, type:'npc', npc:'castiglione_palazzo', sprite:'#c9b458' },
      { x:12, y:11, type:'npc', npc:'castiglione_pasq_npc', sprite:'#e67e22', hideFlag:'pasq_join' },
      { x:15, y:12, type:'quest', quest:'castiglione_spettri', sprite:'#8e6cc9' },
      { x:18, y:8,  type:'quest', quest:'castiglione_reliquia', sprite:'#d98ec0' },
      { x:24, y:5,  type:'chest', id:'c_reliquia', item:'reliquia', qty:1 },
    ],
  },

  // Jerago con Orago: il castello medievale con le torri in cima al colle,
  // il borgo sotto con la chiesa di San Giorgio sulla piazza.
  jerago: {
    name:'Jerago con Orago', music:'town', town:true,
    tiles:[
      'TTTTTTTTTTTTTTTTTTTTTTTTTT',
      'T....^^^^^^^^^^^.........T',
      'T....^^W###W^^^^.........T',
      'T....^^##DD#^^^^.........T',
      'T....^^^:::^^^^^.........T',
      'T........:.........#####.T',
      'T.####...:...####..#####.T',
      'T.##D#...:...#D##..##D##.T',
      'T........:...........:...T',
      'T...::::::::::.#C#...:...T',
      'T...::::::::::.#D#...:...T',
      'T........:::::::::::::...T',
      'T.#####..:....P..........T',
      'T.##D##..:...............T',
      'T........:...............T',
      'T........:......Q........T',
      'T........:...............T',
      'TTTTTTTTT:TTTTTTTTTTTTTTTT',
    ],
    triggers:[
      { x:9,  y:17, type:'portal', to:{ map:'world', x:19, y:31 } },
      { x:9,  y:3,  type:'door_event', event:'castello' },
      { x:10, y:3,  type:'door_event', event:'castello' },
      { x:4,  y:7,  type:'portal', to:{ map:'casa_jerago', x:4, y:5 } },
      { x:14, y:7,  type:'portal', to:{ map:'negozio_jerago', x:4, y:5 } },
      { x:21, y:7,  type:'portal', to:{ map:'smoke_one', x:6, y:6 } },
      { x:16, y:10, type:'portal', to:{ map:'chiesa_jerago', x:4, y:7 } },
      { x:4,  y:13, type:'portal', to:{ map:'locanda_jerago', x:5, y:6 } },
      { x:8,  y:5,  type:'npc', npc:'jerago_castellano', sprite:'#9aa7b8' },
      { x:12, y:14, type:'quest', quest:'jerago_cinghiali', sprite:'#b08968' },
      { x:15, y:15, type:'npc', npc:'jerago_bambino', sprite:'#d9a05a' },
    ],
  },

  // Gallarate: la piazza con la basilica, l’officina meccanica di Vero a nord-est e la strada
  // che a est porta al vecchio cotonificio.
  gallarate: {
    name:'Gallarate', music:'town', town:true,
    tiles:[
      'TTTTTTTTTTTTTTTT:TTTTTTTTTTTTTTT',
      'T...............:..............T',
      'T.#####..####...:...##########.T',
      'T.#####..#D##...:...##########.T',
      'T.##D##.........:...####D#####.T',
      'T...:.....:.....:.......:......T',
      'T...::::::::::::::::::::::::...T',
      'T......::::::::::::......P.....T',
      'T..###W::::::::::::...EEEE.....T',
      'T..#C#.::::Q:::::::...EFFE..m..T',
      'T..#D#.::::::::::::...EFFE.....T',
      'T...:..::::::::::::...E..E..m..T',
      'T...::::::::::::::::...........T',
      'T.......P..:....P..:...........T',
      'T..#####...:..#####:...........T',
      'T..##D##...:..##D##:.......U...T',
      'T....:.....:....:..:...........T',
      'T....:::::::::::::::::::::::::::',
      'T..........:...................T',
      'T...F.F....:.....F..F......T...T',
      'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
    ],
    triggers:[
      { x:16, y:0,  type:'portal', to:{ map:'world', x:19, y:34 } },
      { x:31, y:17, type:'portal', to:{ map:'cotonificio', x:11, y:13 }, needFlag:'mappa_inizio',
        lockedMsg:'La strada porta al vecchio cotonificio, ma il cancello è chiuso con una catena. C’è un cartello: «Deposito dell’officina di Vero. Chiavi in officina».' },
      { x:24, y:4,  type:'portal', to:{ map:'officina_vero', x:6, y:6 } },
      { x:4,  y:4,  type:'portal', to:{ map:'casa_gallarate1', x:4, y:5 } },
      { x:10, y:3,  type:'portal', to:{ map:'casa_gallarate2', x:4, y:5 } },
      { x:4,  y:10, type:'portal', to:{ map:'chiesa_gallarate', x:4, y:7 } },
      { x:5,  y:15, type:'portal', to:{ map:'negozio_gallarate', x:4, y:5 } },
      { x:16, y:15, type:'portal', to:{ map:'locanda_gallarate', x:5, y:6 } },
      { x:15, y:9,  type:'event', event:'punto_piazza', mark:'punto_piazza', if:{ has:['mappa_inizio'], not:['punto_piazza'] } },
      ...[20, 21, 22].map(x=>({ x, y:5, type:'solid', if:{ has:['bisonte_ok'] } })),   // il Bisonte parcheggiato
      { x:20, y:7,  type:'npc', npc:'gallarate_autista', sprite:'#8aa1c9' },
      { x:8,  y:7,  type:'npc', npc:'gallarate_sacrestano', sprite:'#8a7a9a' },
      { x:27, y:10, type:'npc', npc:'gallarate_sarta', sprite:'#c84a7a' },
      { x:21, y:16, type:'npc', npc:'gallarate_bimbo', sprite:'#d9a05a' },
      { x:9,  y:12, type:'quest', quest:'gallarate_tarme', sprite:'#c9b458' },
      { x:29, y:19, type:'chest', id:'g_parco', item:'granpozione', qty:2 },
    ],
  },

  // Il vecchio cotonificio: due capannoni di mattoni con la ciminiera e il cortile invaso dall’erba.
  // Il Bisonte aspetta tra i capannoni.
  cotonificio: {
    name:'Vecchio Cotonificio', music:'dungeon', town:false, zone:'gallarate',
    tiles:[
      'TTTTTTTTTTTTTTTTTTTTTTTT',
      'T..,,,,,,,::::,,,,,,,..T',
      'T.########.::.########.T',
      'T.########.::.########.T',
      'T.########.::.########.T',
      'T.,,,,,,,,.::.,,,,,,,,.T',
      'T.,,,,E,,,.::.,,,E,,,,.T',
      'T.,,,,E,,,.::.,,,E,,,,.T',
      'T.,,,,E...::::...E,,,,.T',
      'T....:::::::::::::.....T',
      'T.,,,E....:..:....E,,,.T',
      'T.,,,E,,,.:..:.,,,E,,,.T',
      'T.####,,,.::::.,,,####.T',
      'T.####,,,.::::.,,,####.T',
      'TTTTTTTTTTT:TTTTTTTTTTTT',
    ],
    triggers:[
      { x:11, y:14, type:'portal', to:{ map:'gallarate', x:30, y:17 } },
      ...[11, 12, 10, 13].map(x=>({ x, y:5, type:'event', event:'bisonte', if:{ has:['mappa_inizio'], not:['bisonte_ok'] } })),
      { x:11, y:9,  type:'mark', mark:'punto_cotonificio' },
      { x:21, y:1,  type:'chest', id:'g_cotonificio', item:'elisir', qty:1 },
      { x:2,  y:11, type:'chest', id:'g_cotonificio2', item:'coda_fenice', qty:2 },
    ],
  },

  // L’officina meccanica di Vero: l’auto sul ponte, il bancone, e in fondo a destra il PC della mappa.
  officina_vero: {
    name:'Officina di Vero', music:'town', town:true, indoor:true,
    tiles:[
      'MMMMMMMMMMMMMM',
      'MZZZwwVVwwwXXM',
      'MwwwwwVVwwwwwM',
      'MwwwwwVVwwwwwM',
      'MKKwwwwwwwwwwM',
      'MwwwwwwwwwwwZM',
      'MOOwwwRRwwwwZM',
      'MMMMMMwwMMMMMM',
    ],
    triggers:[
      { x:6,  y:7, type:'portal', to:{ map:'gallarate', x:24, y:5 } },
      { x:7,  y:7, type:'portal', to:{ map:'gallarate', x:24, y:5 } },
      { x:11, y:2, type:'npc', npc:'mappa_ste', showFlag:'mappa_inizio', hideFlag:'mappa_ok', face:1 },
      { x:12, y:2, type:'npc', npc:'mappa_gnagno', showFlag:'mappa_inizio', hideFlag:'mappa_ok', face:1 },
      ...[[11, 3], [12, 3], [10, 2], [11, 2], [12, 2]].map(([x, y])=>({ x, y, type:'event', event:'mappa', if:{ not:['mappa_inizio'] } })),
      ...[[11, 3], [12, 3], [10, 2]].map(([x, y])=>({ x, y, type:'event', event:'mappa_finale', if:{ has:['bisonte_ok'], not:['mappa_ok'] } })),
      { x:3,  y:3, type:'npc', npc:'gallarate_garzone', sprite:'#4a6a9a' },
      { x:1,  y:5, type:'chest', id:'g_officina', item:'etere', qty:2 },
    ],
  },

  // Vedano Olona, Via Monetti: la villetta dei genitori di Ste, Piera e Sergio, col giardino e il camino.
  casa_genitori: {
    name:'Casa di Piera e Sergio', music:'town', town:true, indoor:true,
    tiles:[
      'MMMMMMMMMMMM',
      'MZwwwffwwKKM',
      'MwwwwwwwwwKM',
      'MwwwwRRwwwwM',
      'MOOwwRRwwwwM',
      'MOOwwwwwwwZM',
      'MwwwwRRwwwZM',
      'MMMMMwwMMMMM',
    ],
    triggers:[
      { x:5,  y:7, type:'portal', to:{ map:'vedano', x:29, y:13 } },
      { x:6,  y:7, type:'portal', to:{ map:'vedano', x:29, y:13 } },
      { x:5,  y:2, type:'heal', msg:'Il camino scoppietta. Dieci minuti qui davanti e passa tutto: la squadra è di nuovo in forze.' },
      { x:6,  y:2, type:'heal', msg:'Il camino scoppietta. Dieci minuti qui davanti e passa tutto: la squadra è di nuovo in forze.' },
      { x:9,  y:3, type:'npc', npc:'ste_piera', sprite:'#c8605a' },
      { x:3,  y:3, type:'npc', npc:'ste_sergio', sprite:'#4a6a8a' },
      { x:9,  y:6, type:'chest', id:'ve_genitori', item:'granpozione', qty:2 },
    ],
  },

  // Smoke One, a Jerago: la cartoleria-tabaccheria degli zii di Mirko.
  smoke_one: {
    name:'Smoke One', music:'town', town:true, indoor:true,
    tiles:[
      'MMMMMMMMMMMMMM',
      'MZZZZZZZZZZwwM',
      'MwwwwwwwwwwwwM',
      'MKKKKKKKKwwwwM',
      'MwwwwwwwwwwwZM',
      'MZwwwwwwwwwwZM',
      'MZwwwRRwwwOOZM',
      'MMMMMwwMMMMMMM',
    ],
    triggers:[
      { x:5,  y:7, type:'portal', to:{ map:'jerago', x:21, y:8 } },
      { x:6,  y:7, type:'portal', to:{ map:'jerago', x:21, y:8 } },
      { x:3,  y:2, type:'npc', npc:'smoke_zio', sprite:'#5a7a4a' },
      ...[2, 3, 4].map(x=>({ x, y:4, type:'shop', shop:'smoke_one' })),
      { x:9,  y:4, type:'quest', quest:'jerago_pacco', sprite:'#c86a8a' },
    ],
  },

  // Samarate: la piazza con la chiesa della SS. Trinità e, a est, il grande
  // capannone delle officine (l'eredità delle storiche fabbriche aeronautiche).
  samarate: {
    name:'Samarate', music:'town', town:true,
    tiles:[
      'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
      'T............................T',
      'T.#####......###############.T',
      'T.##D##......###############.T',
      'T............#####DD########.T',
      'T............................T',
      'T...::::::::#C#..............T',
      'T...::::::::#D#..P...........T',
      'T.......:....................T',
      'T.#####.:....#####...EEEE....T',
      'T.##D##.:....##D##...EFFE....T',
      'T.......:............EFFE....T',
      'T.......:....#####...E..E....T',
      'T.......:....##D##...........T',
      'T.......:....................T',
      'T.......:......P.............T',
      'T.......:....................T',
      'TTTTTTTT:TTTTTTTTTTTTTTTTTTTTT',
    ],
    triggers:[
      { x:8,  y:17, type:'portal', to:{ map:'world', x:9, y:36 } },
      { x:18, y:4,  type:'door_event', event:'officina' },
      { x:19, y:4,  type:'door_event', event:'officina' },
      { x:4,  y:3,  type:'portal', to:{ map:'casa_samarate1', x:4, y:5 } },
      { x:13, y:7,  type:'portal', to:{ map:'chiesa_samarate', x:4, y:7 } },
      { x:4,  y:10, type:'portal', to:{ map:'negozio_samarate', x:4, y:5 } },
      { x:15, y:10, type:'portal', to:{ map:'locanda_samarate', x:5, y:6 } },
      { x:15, y:13, type:'portal', to:{ map:'casa_samarate2', x:4, y:5 } },
      { x:16, y:5,  type:'quest', quest:'samarate_automi', sprite:'#8aa1c9' },
      { x:6,  y:6,  type:'npc', npc:'samarate_sofy_npc', sprite:'#f1c40f', hideFlag:'sofy_join' },
      { x:12, y:14, type:'npc', npc:'samarate_pilota', sprite:'#c9b458' },
      { x:22, y:10, type:'npc', npc:'samarate_nonna', sprite:'#c9a0c0' },
    ],
  },

  // Daverio: il paese delle nozze. A nord-ovest Villa Morotti col suo parco
  // (siepi, aiuole, fontana, panchine), a nord-est la chiesa col campanile e
  // il sagrato, due case e il viale che scende alla strada per Varese.
  daverio: {
    name:'Daverio', music:'town', town:true,
    tiles:[
      'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
      'T............................T',
      'T.#########.......###W.......T',
      'T.####D####.......#C#........T',
      'T.....:...........#D#........T',
      'T.EEEE:EEEE......:::::.......T',
      'T.EFF.:.FFE......:::::.......T',
      'T.EF.T:T.FE..P...:::::...P...T',
      'T.EF..Q..FE........:.........T',
      'T.EFb...bFE........:.........T',
      'T.EFF...FFE........:.........T',
      'T.EEEE:EEEE........:.........T',
      'T.....:............:..#####..T',
      'T.....::::::::::::::..##D##..T',
      'T..#####...........:.........T',
      'T..##D##...........:.........T',
      'T..................:.........T',
      'T..P...............:...P.....T',
      'T..................:.........T',
      'TTTTTTTTTTTTTTTTTTT:TTTTTTTTTT',
    ],
    triggers:[
      { x:19, y:19, type:'portal', to:{ map:'world', x:17, y:13 } },
      { x:19, y:4,  type:'door_event', event:'nozze' },
      { x:6,  y:3,  type:'door_event', event:'villa_morotti' },
      { x:5,  y:15, type:'portal', to:{ map:'casa_daverio1', x:4, y:5 } },
      { x:24, y:13, type:'portal', to:{ map:'casa_daverio2', x:4, y:5 } },
      { x:21, y:6,  type:'npc', npc:'daverio_cid', sprite:'#c9b458' },
      { x:16, y:9,  type:'npc', npc:'daverio_martina', sprite:'#7a4ab8' },
      { x:23, y:9,  type:'npc', npc:'daverio_alessia', sprite:'#c84a7a' },
      { x:8,  y:12, type:'npc', npc:'daverio_giardiniere', sprite:'#69a35d' },
      { x:12, y:16, type:'npc', npc:'daverio_bimba', sprite:'#f1c40f' },
      { x:3,  y:6,  type:'chest', id:'d_parco', item:'granpozione', qty:2 },
    ],
  },

  sacromonte: {
    name:'Sacro Monte', music:'dungeon', town:false, zone:'sacromonte',
    tiles:[
      '^^^^^^^^^^^^^^^^^^^^',
      '^^^^^^^::::^^^^^^^^^',
      '^^^^^^^::::^^^^^^^^^',
      '^^^^^^^^::^^^^^^^^^^',
      '^^^,,,,,::^^^^^^^^^^',
      '^^^,,^^^^^^^^^^^^^^^',
      '^^^,,^^^^,,,,,,^^^^^',
      '^^^,,,,,,,,^^,,^^^^^',
      '^^^^^^^^^,,^^,,^^^^^',
      '^^^^^^^^^,,^^,,,,,^^',
      '^^^,,,,,,,,^^^^^,,^^',
      '^^^,,^^^^^^^^^^^,,^^',
      '^^^,,^^^,,,,,,,,,,^^',
      '^^^,,^^^,,^^^^^^^^^^',
      '^^^,,,,,,,^^^^^^^^^^',
      '^^^^^^^,,^^^^^^^^^^^',
      '^^^^^^^,,^^^^^^^^^^^',
      '^^^^^,,,,,,^^^^^^^^^',
      '^^^^^,,^^^^^^^^^^^^^',
      '^^^^^,,^^^^^^^^^^^^^',
      '^^^^^,,,,,,,,^^^^^^^',
      '^^^^^^^^^^^,,^^^^^^^',
      '^^^^^^^^^^^,,^^^^^^^',
      '^^^^^^^^^^^::^^^^^^^',
      '^^^^^^^^^^^::^^^^^^^',
      '^^^^^^^^^^^^^^^^^^^^',
    ],
    triggers:[
      { x:11, y:24, type:'portal', to:{ map:'world', x:9, y:3 } },
      { x:12, y:24, type:'portal', to:{ map:'world', x:9, y:3 } },
      { x:8,  y:4,  type:'heal' },
      { x:8,  y:2,  type:'event', event:'finale' },
      { x:9,  y:2,  type:'event', event:'finale' },
      { x:16, y:9,  type:'chest', id:'sm_elisir', item:'elisir', qty:1 },
      { x:17, y:12, type:'chest', id:'sm_gran', item:'granpozione', qty:3 },
      { x:3,  y:13, type:'chest', id:'sm_fenice', item:'coda_fenice', qty:2 },
    ],
  },
};

// ---------- interni generati (case, botteghe, locande, chiese) ----------
// Legenda interni: M parete  w pavimento in legno  R tappeto (camminabili)
// K bancone  l letto  Z scaffale  O tavolo  H altare  (bloccanti)
const INTERNI = {
  casa: {
    tiles:[
      'MMMMMMMMMM',
      'MZZwwwwllM',
      'MwwwwwwllM',
      'MwOOwwwwwM',
      'MwOOwwwwwM',
      'MwwwRRwwwM',
      'MMMMwwMMMM',
    ],
    exit:[[4,6],[5,6]],
    npcs:[{ x:7, y:3, npc:'abitante' }],
  },
  negozio: {
    tiles:[
      'MMMMMMMMMM',
      'MZZZZZZZwM',
      'MwwwwwwwwM',
      'MKKKKKwwwM',
      'MwwwwwwwwM',
      'MwwwRRwwwM',
      'MMMMwwMMMM',
    ],
    exit:[[4,6],[5,6]],
    npcs:[{ x:2, y:2, npc:'bottegaio', sprite:'#c9883c' }],
  },
  locanda: {
    tiles:[
      'MMMMMMMMMMMM',
      'MKKKKwwwllwM',
      'MwwwwwwwllwM',
      'MwwOOwwwwwwM',
      'MwwOOwwwllwM',
      'MwwwwwwwllwM',
      'MwwwwRRwwwwM',
      'MMMMMwwMMMMM',
    ],
    exit:[[5,7],[6,7]],
    npcs:[{ x:6, y:1, npc:'oste', sprite:'#b06a4a' }],
  },
  chiesa: {
    tiles:[
      'MMMMMMMMMM',
      'MwwwHHwwwM',
      'MwwwwwwwwM',
      'MOOwwwwOOM',
      'MOOwwwwOOM',
      'MOOwwwwOOM',
      'MwwwwwwwwM',
      'MwwwRRwwwM',
      'MMMMwwMMMM',
    ],
    exit:[[4,8],[5,8]],
    npcs:[{ x:2, y:2, npc:'sacerdote', sprite:'#e8e2d4' }],
  },
};

function interno(kind, nome, ret, extra=[]){
  const t = INTERNI[kind];
  return {
    name: nome, music:'town', town:true, indoor:true,
    tiles: t.tiles,
    triggers: [
      ...t.exit.map(([x, y])=>({ x, y, type:'portal', to:ret })),
      ...t.npcs.map(n=>({ x:n.x, y:n.y, type:'npc', npc:n.npc, sprite:n.sprite || '#b08968' })),
      ...extra,
    ],
  };
}

function negozioDi(town, nome, ret){
  return interno('negozio', nome, ret, [2,3,4].map(x=>({ x, y:4, type:'shop', shop:town })));
}
function locandaDi(town, nome, ret){
  return interno('locanda', nome, ret, [1,2,3,4].map(x=>({ x, y:2, type:'inn', town })));
}
function chiesaDi(nome, ret){
  return interno('chiesa', nome, ret, [{ x:4, y:2, type:'heal' }, { x:5, y:2, type:'heal' }]);
}

// Daverio
MAPS.casa_daverio1 = interno('casa', 'Casa di Daverio', { map:'daverio', x:5, y:16 });
MAPS.casa_daverio2 = interno('casa', 'Casa di Daverio', { map:'daverio', x:24, y:14 });

// Varese
MAPS.casa_varese1   = interno('casa', 'Casa di Varese', { map:'varese', x:5, y:4 });
MAPS.casa_varese2   = interno('casa', 'Casa di Varese', { map:'varese', x:12, y:4 });
MAPS.casa_varese4   = interno('casa', 'Casa di Biumo', { map:'varese', x:22, y:4 });
MAPS.casa_varese5   = interno('casa', 'Casa di Giubiano', { map:'varese', x:29, y:4 });
MAPS.casa_varese3   = interno('casa', 'Palazzo Estense', { map:'varese', x:7, y:20 });
MAPS.negozio_varese = negozioDi('varese', 'Bottega del Corso', { map:'varese', x:23, y:14 });
MAPS.locanda_varese = locandaDi('varese', 'Locanda del Corso', { map:'varese', x:24, y:17 });
MAPS.chiesa_varese  = chiesaDi('Basilica di San Vittore', { map:'varese', x:24, y:7 });
// Vedano Olona
MAPS.casa_vedano1   = interno('casa', 'Casa di Vedano', { map:'vedano', x:9, y:4 });
MAPS.casa_vedano2   = interno('casa', 'Casa di Vedano', { map:'vedano', x:20, y:15 });
MAPS.negozio_vedano = negozioDi('vedano', 'Bottega di Vedano', { map:'vedano', x:18, y:12 });
MAPS.locanda_vedano = locandaDi('vedano', 'Locanda di Vedano', { map:'vedano', x:9, y:15 });
MAPS.chiesa_vedano  = chiesaDi('Chiesa di San Maurizio', { map:'vedano', x:9, y:7 });
// Castiglione Olona
MAPS.casa_castiglione1   = interno('casa', 'Palazzo Branda', { map:'castiglione', x:4, y:10 });
MAPS.casa_castiglione2   = interno('casa', 'Casa del Borgo', { map:'castiglione', x:24, y:15 });
MAPS.negozio_castiglione = negozioDi('castiglione', 'Bottega del Borgo', { map:'castiglione', x:9, y:15 });
MAPS.locanda_castiglione = locandaDi('castiglione', 'Locanda del Borgo', { map:'castiglione', x:16, y:15 });
MAPS.chiesa_castiglione  = chiesaDi('Chiesa di Villa', { map:'castiglione', x:13, y:11 });
// Jerago con Orago
MAPS.casa_jerago    = interno('casa', 'Casa di Jerago', { map:'jerago', x:4, y:8 });
MAPS.negozio_jerago = negozioDi('jerago', 'Bottega di Jerago', { map:'jerago', x:14, y:8 });
MAPS.locanda_jerago = locandaDi('jerago', 'Locanda di Jerago', { map:'jerago', x:4, y:14 });
MAPS.chiesa_jerago  = chiesaDi('Chiesa di San Giorgio', { map:'jerago', x:16, y:11 });
// Samarate
MAPS.casa_gallarate1   = interno('casa', 'Casa di Gallarate', { map:'gallarate', x:4, y:5 });
MAPS.casa_gallarate2   = interno('casa', 'Casa di Gallarate', { map:'gallarate', x:10, y:4 });
MAPS.negozio_gallarate = negozioDi('gallarate', 'Ferramenta e Stoffe', { map:'gallarate', x:5, y:16 });
MAPS.locanda_gallarate = locandaDi('gallarate', 'Locanda di Gallarate', { map:'gallarate', x:16, y:16 });
MAPS.chiesa_gallarate  = chiesaDi('Basilica di Santa Maria Assunta', { map:'gallarate', x:4, y:11 });

MAPS.casa_samarate1   = interno('casa', 'Casa di Samarate', { map:'samarate', x:4, y:4 });
MAPS.casa_samarate2   = interno('casa', 'Casa di Verghera', { map:'samarate', x:15, y:14 });
MAPS.negozio_samarate = negozioDi('samarate', 'Bottega di Samarate', { map:'samarate', x:4, y:11 });
MAPS.locanda_samarate = locandaDi('samarate', 'Locanda di Samarate', { map:'samarate', x:15, y:11 });
MAPS.chiesa_samarate  = chiesaDi('Chiesa della SS. Trinità', { map:'samarate', x:13, y:8 });

// ---------- paesi reali da OpenStreetMap ----------
// Le mappe generate da tools/osm-town.mjs sostituiscono quelle disegnate a
// mano; porte, personaggi e oggetti vengono agganciati agli edifici veri.
// via più vicina a una casella (nomi di case e fermate)
function streetNear(streets, x, y){
  let best = null, bd = 64;
  for (const st of streets || []) for (const line of st.lines) for (let i = 1; i < line.length; i++){
    const [ax, ay] = line[i - 1], [bx, by] = line[i];
    const vx = bx - ax, vy = by - ay, l2 = vx*vx + vy*vy || 1;
    const u = Math.max(0, Math.min(1, ((x - ax) * vx + (y - ay) * vy) / l2));
    const d = (ax + u*vx - x) ** 2 + (ay + u*vy - y) ** 2;
    if (d < bd){ bd = d; best = st.name; }
  }
  return best;
}
// Fermate dell'autobus: una all'ingresso e una vicino a ogni luogo importante. Da una fermata
// si va subito alle altre dello stesso paese (i paesi veri sono grandi: così non si cammina per chilometri).
const STOP_NAMES = { entry:'Ingresso del paese', chiesa:'Chiesa', lazzaretto:'Chiesa del Lazzaretto', collegiata:'Collegiata',
  castello:'Castello', officina:'Officine', negozio:'Bottega', locanda:'Locanda', gundam:'Parco del Gundam',
  sanRocco:'Piazza San Rocco', piazza:'Piazza del Borgo', campanile:'Campanile', accademia:'Accademia' };
function busStops(P, list, tiles, streets){
  const used = new Set(list.map(t=>t.x + ',' + t.y));
  for (const [k, p] of Object.entries(P)){
    // mai sulla strada: una palina in un vicolo largo una casella lo chiuderebbe
    const spot = [5, 4, 3, 2, 1, 0].map(i=>p.free?.[i]).find(c=>c && !used.has(c[0] + ',' + c[1]) && '.:'.includes(tiles[c[1]][c[0]])
      && ![[1,0],[-1,0],[0,1],[0,-1]].some(([dx, dy])=>'dD'.includes(tiles[c[1] + dy]?.[c[0] + dx])));   // né davanti a una porta
    if (!spot || list.some(t=>t.type === 'stop' && Math.hypot(t.x - spot[0], t.y - spot[1]) < 8)) continue;   // due paline a pochi passi non servono
    used.add(spot[0] + ',' + spot[1]);
    // nome: la casa vera (es. «Casa di Via Monetti 22») o il ruolo del luogo
    const door = p.door && list.find(t=>t.type === 'portal' && t.x === p.door[0] && t.y === p.door[1]);
    let label = STOP_NAMES[k] || (door && MAPS[door.to.map]?.name) || p.name || k;
    if (list.some(t=>t.type === 'stop' && t.name === label)){ const via = streetNear(streets, spot[0], spot[1]); label += via ? ` (${via})` : ` (${k})`; }
    list.push({ x:spot[0], y:spot[1], type:'stop', name:label });
  }
}

function osmTown(id, name, worldAt, place){
  if (!OSM_TOWNS[id]) return;
  const t = OSM_TOWNS[id], P = t.poi, list = [];
  const slot = (k, i=0)=>P[k]?.free?.[i] || P.entry.spawn;
  const H = {
    P,
    ret:k=>({ map:id, x:P[k].front[0], y:P[k].front[1] }),
    door:(k, to)=>{ if (P[k]) list.push({ x:P[k].door[0], y:P[k].door[1], type:'portal', to }); },
    event:(k, event)=>{ if (P[k]) list.push({ x:P[k].door[0], y:P[k].door[1], type:'door_event', event }); },
    at:(k, i, extra)=>{ const [x, y] = slot(k, i); list.push({ x, y, ...extra }); },
  };
  for (const [x, y] of P.entry.portals) list.push({ x, y, type:'portal', to:{ map:'world', ...worldAt } });
  place(H);
  busStops(P, list, t.tiles, t.streets);
  // si entra solo negli edifici della storia (porte vere 'D'); le altre case restano senza porta
  const doorAt = new Set(list.filter(t=>t.type === 'portal' || t.type === 'door_event').map(t=>t.x + ',' + t.y));
  const tiles = t.tiles.map((r, y)=>r.replace(/[dD]/g, (c, x)=>c === 'D' && doorAt.has(x + ',' + y) ? 'D' : '#'));   // porte che non portano da nessuna parte: murate
  MAPS[id] = { name, music:'town', town:true, tiles, streets:t.streets, triggers:list, osm:true,
               spawn:{ x:P.entry.spawn[0], y:P.entry.spawn[1] } };
  // la mappa del mondo porta all'ingresso vero del paese
  const wp = MAPS.world.triggers.find(tr=>tr.type === 'portal' && tr.to.map === id);
  if (wp) wp.to = { map:id, x:P.entry.spawn[0], y:P.entry.spawn[1] };
}

osmTown('vedano', 'Vedano Olona', { x:31, y:18 }, H=>{
  MAPS.casa_vedano1 = interno('casa', 'Casa di Via Monetti 22', H.ret('casa1'));
  MAPS.casa_vedano2 = interno('casa', 'Casa di Via Barlassina 6', H.ret('casa2'));
  MAPS.casa_vedano3 = interno('casa', 'Casa di Via Adua 64', H.ret('casa3'));
  MAPS.negozio_vedano = negozioDi('vedano', 'Alimentari di Piazza San Rocco', H.ret('negozio'));
  MAPS.locanda_vedano = locandaDi('vedano', 'Locanda della Piazza', H.ret('locanda'));
  MAPS.chiesa_vedano  = chiesaDi('Chiesa di San Maurizio', H.ret('chiesa'));
  H.door('casa1', { map:'casa_vedano1', x:4, y:5 });
  H.door('casa2', { map:'casa_vedano2', x:4, y:5 });
  H.door('casa3', { map:'casa_vedano3', x:4, y:5 });
  H.door('negozio', { map:'negozio_vedano', x:4, y:5 });
  H.door('locanda', { map:'locanda_vedano', x:5, y:6 });
  H.door('chiesa', { map:'chiesa_vedano', x:4, y:7 });
  H.event('lazzaretto', 'lazzaretto');
  H.at('sanRocco', 0, { type:'npc', npc:'vedano_custode', sprite:'#8a7a66' });
  H.at('chiesa', 0, { type:'npc', npc:'vedano_cittadino', sprite:'#b08968' });
  H.at('negozio', 0, { type:'quest', quest:'vedano_lupi', sprite:'#cccccc' });
  H.at('gundam', 0, { type:'quest', quest:'vedano_gundam', sprite:'#5b8fd8' });
  H.at('gundam', 1, { type:'chest', id:'ve_parco', item:'vernice', qty:1 });
  H.at('sanRocco', 2, { type:'npc', npc:'vedano_passante1', sprite:'#c97a5a' });
  H.at('casa1', 1, { type:'npc', npc:'vedano_passante2', sprite:'#6a8fb5' });
  H.at('lazzaretto', 0, { type:'npc', npc:'vedano_passante3', sprite:'#9b8a6a' });
  H.at('casa3', 1, { type:'npc', npc:'vedano_passante4', sprite:'#b56a8f' });
  // mezzi di trasporto da trovare in paese
  H.at('sanRocco', 1, { type:'vehicle', vehicle:'bici' });
  H.at('casa1', 0, { type:'vehicle', vehicle:'monopattino' });
  H.at('casa3', 0, { type:'vehicle', vehicle:'vespa' });
});

osmTown('castiglione', 'Castiglione Olona', { x:31, y:25 }, H=>{
  MAPS.casa_castiglione1   = interno('casa', 'Palazzo Branda Castiglioni', H.ret('casa1'));
  MAPS.casa_castiglione2   = interno('casa', 'Palazzo dei Castiglioni di Monteruzzo', H.ret('casa2'));
  MAPS.negozio_castiglione = negozioDi('castiglione', 'Bottega del Borgo', H.ret('negozio'));
  MAPS.locanda_castiglione = locandaDi('castiglione', 'Locanda alla Collegiata', H.ret('locanda'));
  MAPS.chiesa_castiglione  = chiesaDi('Chiesa di Villa', H.ret('chiesa'));
  H.door('casa1', { map:'casa_castiglione1', x:4, y:5 });
  H.door('casa2', { map:'casa_castiglione2', x:4, y:5 });
  H.door('negozio', { map:'negozio_castiglione', x:4, y:5 });
  H.door('locanda', { map:'locanda_castiglione', x:5, y:6 });
  H.door('chiesa', { map:'chiesa_castiglione', x:4, y:7 });
  H.event('collegiata', 'collegiata');
  H.at('casa1', 0, { type:'npc', npc:'castiglione_palazzo', sprite:'#c9b458' });
  H.at('collegiata', 0, { type:'npc', npc:'castiglione_pasq_npc', sprite:'#e67e22', hideFlag:'pasq_join' });
  H.at('piazza', 0, { type:'quest', quest:'castiglione_spettri', sprite:'#8e6cc9' });
  H.at('chiesa', 0, { type:'quest', quest:'castiglione_reliquia', sprite:'#d98ec0' });
  H.at('collegiata', 1, { type:'chest', id:'c_reliquia', item:'reliquia', qty:1 });
  H.at('piazza', 1, { type:'npc', npc:'castiglione_pittore', sprite:'#7a9ab5' });
  H.at('piazza', 2, { type:'npc', npc:'castiglione_dama', sprite:'#c98ab5' });
  H.at('locanda', 0, { type:'vehicle', vehicle:'monopattino' });
  H.at('collegiata', 2, { type:'vehicle', vehicle:'asino' });    // l'asinello del borgo
});

osmTown('jerago', 'Jerago con Orago', { x:19, y:31 }, H=>{
  MAPS.casa_jerago    = interno('casa', 'Casa di Jerago', H.ret('casa1'));
  MAPS.negozio_jerago = negozioDi('jerago', 'Bottega di Jerago', H.ret('negozio'));
  MAPS.locanda_jerago = locandaDi('jerago', 'Locanda di Jerago', H.ret('locanda'));
  MAPS.chiesa_jerago  = chiesaDi('Chiesa di San Giorgio', H.ret('chiesa'));
  H.door('casa1', { map:'casa_jerago', x:4, y:5 });
  H.door('negozio', { map:'negozio_jerago', x:4, y:5 });
  H.door('locanda', { map:'locanda_jerago', x:5, y:6 });
  H.door('chiesa', { map:'chiesa_jerago', x:4, y:7 });
  H.event('castello', 'castello');
  H.at('castello', 0, { type:'npc', npc:'jerago_castellano', sprite:'#9aa7b8' });
  H.at('castello', 1, { type:'vehicle', vehicle:'cavallo' });     // il cavallo della scuderia del castello
  H.at('chiesa', 0, { type:'quest', quest:'jerago_cinghiali', sprite:'#b08968' });
  H.at('locanda', 0, { type:'npc', npc:'jerago_bambino', sprite:'#d9a05a' });
  H.at('negozio', 0, { type:'npc', npc:'jerago_contadina', sprite:'#a07a5a' });
  H.at('chiesa', 1, { type:'vehicle', vehicle:'bici' });
});

osmTown('samarate', 'Samarate', { x:9, y:36 }, H=>{
  MAPS.casa_samarate1   = interno('casa', 'Casa di Samarate', H.ret('casa1'));
  MAPS.casa_samarate2   = interno('casa', 'Casa di Verghera', H.ret('casa2'));
  MAPS.negozio_samarate = negozioDi('samarate', 'Bottega di Samarate', H.ret('negozio'));
  MAPS.locanda_samarate = locandaDi('samarate', 'Locanda di Samarate', H.ret('locanda'));
  MAPS.chiesa_samarate  = chiesaDi('Chiesa della SS. Trinità', H.ret('chiesa'));
  H.door('casa1', { map:'casa_samarate1', x:4, y:5 });
  H.door('casa2', { map:'casa_samarate2', x:4, y:5 });
  H.door('negozio', { map:'negozio_samarate', x:4, y:5 });
  H.door('locanda', { map:'locanda_samarate', x:5, y:6 });
  H.door('chiesa', { map:'chiesa_samarate', x:4, y:7 });
  H.event('officina', 'officina');
  H.at('officina', 0, { type:'quest', quest:'samarate_automi', sprite:'#8aa1c9' });
  H.at('officina', 1, { type:'npc', npc:'samarate_sofy_npc', sprite:'#f1c40f', hideFlag:'sofy_join' });
  H.at('chiesa', 0, { type:'npc', npc:'samarate_pilota', sprite:'#c9b458' });
  H.at('casa2', 0, { type:'npc', npc:'samarate_nonna', sprite:'#c9a0c0' });
  H.at('negozio', 0, { type:'npc', npc:'samarate_meccanico', sprite:'#7a7a8a' });
  H.at('locanda', 0, { type:'vehicle', vehicle:'vespa' });
});

osmTown('varese', 'Varese', { x:24, y:10 }, H=>{
  MAPS.casa_varese1   = interno('casa', 'Casa di Varese', H.ret('casa1'));
  MAPS.casa_varese2   = interno('casa', 'Casa di Varese', H.ret('casa2'));
  MAPS.casa_varese4   = interno('casa', 'Casa di Biumo', H.ret('casa4'));
  MAPS.casa_varese5   = interno('casa', 'Casa di Giubiano', H.ret('casa5'));
  MAPS.casa_varese3   = interno('casa', 'Palazzo Estense', H.ret('casa3'));
  MAPS.negozio_varese = negozioDi('varese', 'Bottega del Corso', H.ret('negozio'));
  MAPS.locanda_varese = locandaDi('varese', 'Locanda del Corso', H.ret('locanda'));
  MAPS.chiesa_varese  = chiesaDi('Basilica di San Vittore', H.ret('chiesa'));
  for (const k of ['casa1','casa2','casa3','casa4','casa5']) H.door(k, { map:'casa_' + k.replace('casa', 'varese'), x:4, y:5 });
  H.door('negozio', { map:'negozio_varese', x:4, y:5 });
  H.door('locanda', { map:'locanda_varese', x:5, y:6 });
  H.door('chiesa', { map:'chiesa_varese', x:4, y:7 });
  // l'Accademia del Sacro Monte si raggiunge dal lato nord della città
  H.at('accademia', 0, { type:'portal', to:{ map:'accademia', x:9, y:9 } });
  H.at('chiesa', 0, { type:'npc', npc:'varese_casa', sprite:'#b08968' });
  H.at('negozio', 0, { type:'npc', npc:'varese_mercante', sprite:'#c9883c' });
  H.at('casa4', 0, { type:'npc', npc:'varese_casa2', sprite:'#8aa1c9' });
  H.at('casa3', 0, { type:'quest', quest:'varese_lumache', sprite:'#69a35d' });
  H.at('chiesa', 1, { type:'quest', quest:'varese_corvi', sprite:'#d98ec0' });
  H.at('locanda', 0, { type:'npc', npc:'varese_guardia', sprite:'#9aa7b8' });
  H.at('casa3', 1, { type:'chest', id:'v_giardini', item:'etere', qty:1 });
  H.at('negozio', 1, { type:'vehicle', vehicle:'bici' });
});
// l'uscita dell'Accademia riporta accanto al suo ingresso a Varese
if (MAPS.varese.osm){
  const acc = MAPS.varese.triggers.find(t=>t.to?.map === 'accademia');
  for (const t of MAPS.accademia.triggers) if (t.type === 'portal' && t.to.map === 'varese') t.to = { map:'varese', x:acc.x, y:acc.y + 1 };
}

// le seconde case usano l'altro abitante (anche quelle ridefinite dai paesi OSM)
for (const id of ['casa_varese2','casa_varese5','casa_vedano2','casa_castiglione2','casa_gallarate2','casa_samarate2','casa_daverio2']){
  const t = MAPS[id].triggers.find(t=>t.type === 'npc');
  if (t) t.npc = 'abitante2';
}

export const SIGILLI = ['sigillo_alba','sigillo_meriggio','sigillo_vespro','sigillo_notte'];
