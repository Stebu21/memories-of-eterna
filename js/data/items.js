// Oggetti consumabili e negozi.

export const ITEMS = {
  pozione:      { name:'Pozione', desc:'Ripristina 60 HP.', price:30, type:'heal', power:60 },
  granpozione:  { name:'Granpozione', desc:'Ripristina 250 HP.', price:120, type:'heal', power:250 },
  elisir:       { name:'Elisir', desc:'Ripristina tutti gli HP e MP.', price:600, type:'full' },
  etere:        { name:'Etere', desc:'Ripristina 40 MP.', price:90, type:'mp', power:40 },
  coda_fenice:  { name:'Coda di Fenice', desc:'Rianima un alleato KO con metà HP.', price:200, type:'revive', power:0.5 },
  antidoto:     { name:'Antidoto', desc:'Cura il veleno.', price:25, type:'cure', status:'veleno' },
  campana:      { name:'Campanella d’Argento', desc:'Risveglia dal sonno.', price:25, type:'cure', status:'sonno' },
  // oggetti delle missioni secondarie
  pacco_smoke:  { name:'Pacco di Smoke One', desc:'Carta millimetrata, matite, squadre e compasso. Sul biglietto: «Per il nostro Mirko».', price:0, type:'quest' },
  vernice:      { name:'Vernice Speciale', desc:'Barattolo di vernice per il Colosso del parco di Vedano.', price:0, type:'quest' },
  reliquia:     { name:'Reliquia del Cardinale', desc:'Piccola teca dorata sparita dalla Collegiata.', price:0, type:'quest' },
  // oggetti chiave
  scarpe:       { name:'Scarpe da Corsa', desc:'Tieni premuto B (Alt o Shift sulla tastiera) mentre cammini per correre.', price:300, type:'key' },
  bici:         { name:'Bicicletta', desc:'Premi V (o il tasto 🚲) per salire o scendere. Non negli interni.', price:800, type:'key', vehicle:true },
  monopattino:  { name:'Monopattino Elettrico', desc:'Scatta subito e curva stretto. Premi V per salire o scendere.', price:600, type:'key', vehicle:true },
  cavallo:      { name:'Cavallo', desc:'Veloce e agile, al galoppo quasi come la Vespa. Premi V per salire o scendere.', price:3000, type:'key', vehicle:true },
  asino:        { name:'Asinello', desc:'Lento ma testardo e simpatico. Premi V per salire o scendere.', price:900, type:'key', vehicle:true },
  vespa:        { name:'Vespa', desc:'La più veloce: prende velocità piano e va di inerzia. Premi V per salire o scendere.', price:2500, type:'key', vehicle:true },
};

// Negozi per paese, divisi per reparto come in Final Fantasy. Più si va a sud
// nella storia (Vedano -> Castiglione -> Jerago -> Gallarate -> Samarate) più la merce è forte.
export const SHOPS = {
  varese: {
    oggetti:['pozione','etere','antidoto','campana'],
    armi:['bastone_betulla','katana_acciaio','revolver','bende_monaco','aspersorio','arco_frassino','ascia_cavatore','flauto_osso'],
    abiti:['tunica_allievo','gi_rinforzato','corazza_cuoio','anello_forza','amuleto_saggio'],
    magie:['tomo_fiamma','rotolo_iaijutsu'],
  },
  vedano: {
    oggetti:['pozione','etere','antidoto','campana'],
    armi:['bastone_betulla','katana_acciaio','revolver','arco_frassino'],
    abiti:['tunica_allievo','gi_rinforzato','stivali_vento'],
    magie:['tomo_fiamma','tomo_gelo','rotolo_iaijutsu','manuale_spine'],
  },
  castiglione: {
    oggetti:['pozione','granpozione','etere','coda_fenice','antidoto','campana'],
    armi:['bastone_cristallo','katana_biumo','pistole_gemelle','artigli_tigre','bastone_aurora','arco_quercia'],
    abiti:['mantello_arcano','haori_samurai','corazza_ferro','ciondolo_vita','stivali_vento'],
    magie:['tomo_gelo','tomo_folgore','rotolo_vento','tomo_benedizione','manuale_calcio'],
  },
  jerago: {
    oggetti:['pozione','granpozione','etere','coda_fenice','antidoto','campana'],
    armi:['bastone_cristallo','katana_biumo','ascia_titano','arpa_lago','pistole_gemelle'],
    abiti:['mantello_arcano','haori_samurai','corazza_ferro','ciondolo_vita','anello_forza','amuleto_saggio'],
    magie:['tomo_folgore','rotolo_vento','spartito_ninna','manuale_urlo','tomo_curara'],
  },
  // la cartoleria-tabaccheria degli zii di Mirko: caramelle, quaderni e manuali
  smoke_one: {
    oggetti:['pozione','granpozione','etere','campana'],
    armi:['ascia_cavatore','bastone_cristallo'],
    abiti:['anello_forza','amuleto_saggio','ciondolo_vita'],
    magie:['manuale_spine','manuale_urlo','tomo_folgore','spartito_ninna'],
  },
  gallarate: {
    oggetti:['granpozione','etere','coda_fenice','antidoto','campana'],
    armi:['chiave_fatata','dima_genio','katana_biumo','pistole_gemelle','artigli_tigre','arco_quercia'],
    abiti:['completo_gallarate','mantello_arcano','haori_samurai','corazza_ferro','elmetto_genio','stivali_vento'],
    magie:['manuale_spine','manuale_urlo','spartito_ninna','manuale_raffica','tomo_curara'],
  },
  samarate: {
    oggetti:['granpozione','elisir','etere','coda_fenice','antidoto','campana','bici','monopattino','vespa'],
    armi:['scettro_ore','masamune','ascia_titano','arpa_lago','bastone_aurora','arco_quercia'],
    abiti:['veste_astrale','armatura_shura','corazza_ferro','medaglia_eroe','ciondolo_vita'],
    magie:['tomo_incendio','rotolo_lune','tomo_curara','manuale_raffica'],
  },
};

export const INN_PRICES = { varese:15, vedano:20, castiglione:30, jerago:40, gallarate:45, samarate:50 };

// ---- oggetti chiave della nuova trama (Il Giorno del Sì) ----
ITEMS.anello  = { name:'Anello di Fidanzamento', desc:'Lo porta Ste in tasca da settimane. Sofia ha già detto sì: adesso serve un giorno per sposarsi.', price:0, type:'key' };
ITEMS.fedi    = { name:'Fedi Nuziali', desc:'Due fedi d’oro forgiate da Pasq con l’oro del Sigillo del Meriggio.', price:0, type:'key' };
ITEMS.bouquet = { name:'Bouquet di Jerago', desc:'Rose del mastio e fiori della brughiera, legati da Gnagno con tre nodi da ponte. La polvere di Vero li tiene freschi.', price:0, type:'key' };
ITEMS.spartito= { name:'Spartito della Marcia Nuziale', desc:'Fabri l’ha scritto su un tovagliolo dell’osteria. Dice che è un capolavoro.', price:0, type:'key' };
ITEMS.mappa   = { name:'Mappa di Ste e Gnagno', desc:'Scritta in PHP, disegnata in QGIS, su mappe open source. Si apre dal menu: con il Bisonte di Vero si viaggia tra i paesi già visitati.', price:0, type:'key' };
