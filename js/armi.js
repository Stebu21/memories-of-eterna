// Le armi personali: ognuno ha la sua, si forgia nelle botteghe degli armaioli con l'oro e con quello che lasciano i mostri.
// La Tempra (js/data.js) resta comune a tutta la squadra; l'arma personale si somma.

/* ---------- Materiali ---------- */
// [nome, plurale, colore, chi li lascia]
export const MATERIALI = {
  zanna: ['Zanna', 'zanne', '#efe2c4', 'ratti, lupi e cinghiali'],
  piuma: ['Piuma d’ombra', 'piume d’ombra', '#8a78c8', 'corvi, arpie e falchi'],
  resina: ['Resina lucente', 'resine lucenti', '#7ad0a0', 'lumaconi, funghi e vespe'],
  ferro: ['Ferro buono', 'ferri buoni', '#a8b4c0', 'banditi e cavalieri'],
  velo: ['Velo di spettro', 'veli di spettro', '#a8e0f0', 'spettri e anime'],
  squama: ['Squama', 'squame', '#5fbf7a', 'serpi e chimere'],
  pietra: ['Pietra viva', 'pietre vive', '#d8c06a', 'gargoyle e guardiani'],
  ingranaggio: ['Ingranaggio', 'ingranaggi', '#e09a5a', 'volpi di latta e automi'],
  filo: ['Filo d’incubo', 'fili d’incubo', '#e07a8a', 'tarme e spolette'],
};
const LASCIA = {
  ratto: 'zanna', lupo: 'zanna', cinghiale: 'zanna', corvo: 'piuma', arpia: 'piuma', falco_acciaio: 'piuma', lumacone: 'resina', fungo: 'resina', vespa: 'resina',
  bandito: 'ferro', cavaliere: 'ferro', spettro: 'velo', anima: 'velo', serpe: 'squama', chimera: 'squama', gargoyle: 'pietra', guardiano: 'pietra',
  amb_lupo: 'zanna', amb_serpe: 'squama', amb_viverna: 'pietra', scheggia: 'pietra', volpe_latta: 'ingranaggio', automa: 'ingranaggio', tarma: 'filo', spoletta: 'filo',
};
const RARI = ['ferro', 'pietra', 'piuma'];
// quello che resta di un mostro: [materiale, quanti]
export const resto = e => {
  const k = LASCIA[e.id];
  // ferro, pietre e piume ne servono tanti e li lasciano in pochi: valgono doppio
  return k ? [k, e.elite ? 5 : RARI.includes(k) || Math.random() < 0.45 ? 2 : 1] : null;
};
// i Cuori d'Ora non si contano, si ricavano: uno per ogni capo battuto. Cosi' valgono anche per le partite gia' cominciate
const CAPI_BATTUTI = ['sigillo_alba', 'sigillo_meriggio', 'arte_ok', 'sigillo_vespro', 'bisonte_ok', 'sigillo_notte', 'eterna_vinta', 'ora_buca_ok', 'ora_punta_ok', 'ora_legale_ok', 'lunedi_ok', 'drago_antico_ok', 'conto_ok', 'trasloco_ok', 'bouquet_ok', 'ambra_ok', 'hey_mama_ok', 'antonello_ok'];
export const cuori = S => CAPI_BATTUTI.filter(k => S.flags[k]).length + Object.keys(S.mez || {}).length - Object.values(S.armi || {}).filter(g => g > 4).length;

/* ---------- Le armi ---------- */
export const ULTIMO = 5;
const ORO = [0, 60, 120, 180, 250, 350],
  DANNO = [0, 8, 17, 28, 40, 60],
  // acciaio e luce di ogni grado
  TINTE = [null, ['#cfe4d4', '#8fe8a8'], ['#a9cbee', '#7ab8ff'], ['#ecca72', '#ffd05a'], ['#d3a4f4', '#d08aff']];
// il pregio di ognuno, a ogni grado: [voce, quanto, come si legge]
const VOCI = { abil: n => `+${n}% arti`, crit: n => `+${n}% critico`, hp: n => `+${n} vita`, pm: n => `+${n} PM`, arm: n => `+${n} armatura` };
// g: nomi dei gradi da 0 a 4; mat: che cosa serve al grado 2, 3 e 4; fin: l'arma finale; arte: la sua arte, una volta per battaglia
export const ARMERIA = {
  ste: {
    g: ['Guanti dell’Accademia', 'Guanti da Duello', 'Bracciali a Molla', 'Bracciali dei Secondi', 'Bracciali dei Minuti'], mat: ['piuma', 'velo', 'ingranaggio'], v: ['abil', 4],
    fin: ['Le Due Lancette', 'La lunga e la corta, forgiate con quello che resta delle ore. Girano attorno ai polsi di Ste, e il mondo va al loro passo.'],
    arte: ['mezzanotte', 'Mezzanotte Esatta', 'Le due lancette si toccano. Danni smisurati a tutti i nemici, che restano fuori dal tempo.'],
  },
  riki: {
    g: ['Katana Shura', 'Katana di Biumo', 'Katana dell’Olona', 'Katana del Castello', 'Katana dei Telai'], mat: ['zanna', 'ferro', 'filo'], v: ['crit', 2],
    fin: ['Raggio Shura', 'Pasq ha forgiato l’elsa, Mirk ci ha messo un cristallo, e la lama è fatta solo di luce. Riki con la spada luminosa si allena da anni: stavolta non è uno sport.'],
    arte: ['mille_tagli', 'Mille Tagli in un Respiro', 'Riki inspira e accende la lama. Quando espira, il nemico è già stato tagliato: venti colpi di luce, quasi tutti critici.'],
  },
  pasq: {
    g: ['Ascia del Fabbro', 'Ascia Rinforzata', 'Ascia del Templare', 'Ascia a Doppia Tempra', 'Ascia d’Officina'], mat: ['ferro', 'pietra', 'ingranaggio'], v: ['hp', 14],
    fin: ['Prima Fiamma', 'Nella lama arde ancora il fuoco con cui Pasq ha acceso la sua prima forgia.'],
    arte: ['calata_sole', 'Calata del Sole', 'Un colpo solo, ma è il sole che scende. Spezza la corazza di un nemico, e il calore protegge la squadra.'],
  },
  fabri: {
    g: ['Arco Nero', 'Arco di Tasso', 'Arco della Valle', 'Arco del Falco', 'Arco a Carrucole'], mat: ['piuma', 'squama', 'filo'], v: ['crit', 2],
    fin: ['Nona Vita', 'Gin e Whiskey ci si sono fatti le unghie. Da allora non sbaglia più.'],
    arte: ['cento_gatti', 'La Notte dei Cento Gatti', 'Fabri fischia, e rispondono tutti i gatti della valle: frecce e unghie addosso a ogni nemico.'],
  },
  elly: {
    g: ['Verga di Betulla', 'Verga di Salice', 'Verga della Corsia', 'Verga di Rugiada', 'Verga di Seta'], mat: ['resina', 'velo', 'filo'], v: ['pm', 6],
    fin: ['Primo Mattino', 'Una goccia di sole chiusa tra foglie d’oro. Scalda le mani, e tutto il resto.'],
    arte: ['alba_tutti', 'Alba su Tutti', 'Rialza chi è a terra, guarisce tutti del tutto e per due turni nessuno può cadere. La luce, intanto, investe i nemici.'],
  },
  mirko: {
    g: ['Asta da Rilievo', 'Asta Graduata', 'Asta a Infrarossi', 'Asta Laser', 'Asta a Impulsi'], mat: ['ferro', 'squama', 'ingranaggio'], v: ['arm', 3],
    fin: ['Stazione Totale', 'Laser, giroscopio e un satellite che risponde solo a Mirk. Misura un capello a dieci chilometri. Poi lo centra.'],
    arte: ['punto_esatto', 'Punto Esatto', 'Mirk legge le coordinate ad alta voce. Dal cielo scende una colonna di luce: sempre critica, e scioglie le corazze di tutti.'],
  },
  vero: {
    g: ['Chiave Inglese', 'Chiave del Tredici', 'Chiave a Cricchetto', 'Chiave Dinamometrica', 'Chiave Cromata'], mat: ['resina', 'piuma', 'ingranaggio'], v: ['pm', 6],
    fin: ['Chiave di Volta', 'Apre, stringe, allenta e accorda. Anche le cose che non hanno bulloni.'],
    arte: ['rimonta', 'Rimonta Generale', 'Vero smonta la battaglia e la rimonta come dice lei: tutti agiscono subito, veloci e furiosi, coi PM e l’Intesa al massimo.'],
  },
  sofy: {
    g: ['Bastone Antico', 'Bastone di Nocciolo', 'Bastone di Sambuco', 'Bastone delle Lanterne', 'Bastone di Quercia'], mat: ['resina', 'squama', 'filo'], v: ['abil', 4],
    fin: ['Radice di Luna', 'È cresciuta in una notte sola, mentre la luna guardava da un’altra parte.'],
    arte: ['eclissi', 'Eclissi di Samarate', 'Il sole, la luna e Sofia si mettono in fila. Il buio investe tutti i nemici, e quello che gli toglie torna alla squadra.'],
  },
};
// fin dove arriva l'armaiolo di ogni paese; alla forgia di Pasq, con lui in squadra, si fa tutto: anche le armi finali
export const ARMAIOLI = { varese: 1, vedano: 2, castiglione: 3, jerago: 3, gallarate: 4, samarate: 4, sacromonte: 4 };
export const FORGIA = 'castiglione';
const DOVE = ['', 'Varese', 'Vedano Olona', 'Castiglione Olona e a Jerago', 'Gallarate, a Samarate e, con Pasq, alla sua forgia'];

export const grado = (S, h) => S.armi?.[h] || 0;
export const nomeArma = (h, g) => (g >= ULTIMO ? ARMERIA[h].fin[0] : ARMERIA[h].g[g]);
const pregi = (h, g) => ARMERIA[h].v[1] * (g >= ULTIMO ? 7 : g);
export const effetto = (h, g) => (g ? `+${DANNO[g]}% danno, ${VOCI[ARMERIA[h].v[0]](pregi(h, g))}` : 'L’arma di sempre');
// l'arte dell'arma finale, per chi ce l'ha: [id, nome, descrizione]
export const finale = (S, h) => (grado(S, h) >= ULTIMO ? ARMERIA[h].arte : null);
// quello che l'arma aggiunge alle caratteristiche di chi la porta
export function dote(S, h) {
  const g = grado(S, h),
    d = { danno: 1 + DANNO[g] / 100, abil: 0, crit: 0, hp: 0, pm: 0, arm: 0 };
  d[ARMERIA[h].v[0]] = pregi(h, g);
  return d;
}
// come si vede addosso
const FINALI3D = {
  ste: { bracciali: '#d8c8ff', lancette: 1 }, riki: { fin: 'luce', wg: '#4ab8ff' }, pasq: { fin: 'fiamma', wg: '#ff8a2a' }, fabri: { fin: 'nona', wg: '#8affb4' },
  elly: { fin: 'mattino', wg: '#ffd86a' }, mirko: { fin: 'totale', wg: '#5ae0ff' }, vero: { fin: 'volta', wg: '#e6a0ff' }, sofy: { fin: 'radice', wg: '#bfe4ff' },
};
export function aspetto(h, g) {
  if (!g) return {};
  if (g >= ULTIMO) return FINALI3D[h];
  const [wc, wg] = TINTE[g];
  return h === 'ste' ? { bracciali: wg } : { wc, wg };
}

/* ---------- Dall'armaiolo ---------- */
// che cosa serve per il grado g di h
export function ricetta(h, g) {
  const [a, b, c] = ARMERIA[h].mat,
    m = g === 2 ? { [a]: 3 } : g === 3 ? { [b]: 4, [a]: 2 } : g === 4 ? { [c]: 4, [b]: 3 } : g === ULTIMO ? { [c]: 5, [b]: 4, [a]: 4 } : {};
  return { oro: ORO[g], mat: m, cuori: g === ULTIMO ? 1 : 0 };
}
// il prossimo grado di h: che cosa manca, e quanto costa farsi dare dall'armaiolo i materiali che mancano
export function prossimo(S, h, zona) {
  const g = grado(S, h) + 1;
  if (g > ULTIMO) return null;
  const R = ricetta(h, g),
    pasq = zona === FORGIA && S.party.includes('pasq'),
    qui = pasq || (g === ULTIMO ? zona === FORGIA : g <= (ARMAIOLI[zona] || 0)),
    manca = Object.entries(R.mat).reduce((s, [k, n]) => s + Math.max(0, n - (S.mat?.[k] || 0)), 0),
    senza = R.cuori > cuori(S),
    no = g === ULTIMO && zona === FORGIA && !pasq ? 'Per questa ci vuole Pasq in persona' : !qui ? (g === ULTIMO ? 'Solo alla forgia di Pasq, a Castiglione' : `Si forgia a ${DOVE[g]}`) : senza ? 'Serve un Cuore d’Ora: lo lasciano i capi' : '';
  return { g, ...R, manca, extra: manca * 15 * g, no };
}
// paga e forgia; con extra i materiali che mancano li mette l'armaiolo
export function forgia(S, h, zona, extra) {
  const p = prossimo(S, h, zona),
    oro = p && p.oro + (extra ? p.extra : 0);
  if (!p || p.no || S.oro < oro || (p.manca && !extra)) return 0;
  S.oro -= oro;
  S.mat ||= {};
  for (const [k, n] of Object.entries(p.mat)) S.mat[k] = Math.max(0, (S.mat[k] || 0) - n);
  (S.armi ||= {})[h] = p.g;
  return p.g;
}
