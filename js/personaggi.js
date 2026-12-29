// Volti della provincia: aspetto, nome e qualifica di chi parla.
import { HEROES } from './data.js';
const H = k => HEROES[k].look;
const EDO = { hair: '#5a3a22', coat: '#7fc0e8', trim: '#ffffff', pants: '#3f5a8a', drago: 1, h: 0.5, bimbo: 1, skin: '#edbf9f', skirt: 0 };
export const SPOSO = { ...H('ste'), umore: 1, coat: '#3f4352', trim: '#e4e6ec', cape: 0, weapon: 0, medal: 0, skirt: 0, frac: 1, beard: 3, pants: '#3f4352', fiore: '#7d9aa8', hat: 0, divisa: 0, glove: 0 };
export const SPOSA = { ...H('sofy'), umore: 1, coat: '#fbf7ee', trim: '#f0e2c0', skirt: 0.93, gonna: 1.5, velo: 1, weapon: 0, bouquet: 1, belt: '#f0e2c0', hat: 'luna', strega: 0, sposa: 1, bareSh: 1, pants: '#f6f1e6', boots: '#efe6d4' };
const elegante = (l, o) => ({ ...l, weapon: 0, off: 0, cape: 0, strap: 0, borsa: 0, apron: 0, pauldron: 0, quiver: 0, ...o });
const LAURA = { skin: '#efc8aa', coat: '#c0485a', trim: '#f4e8da', pants: '#4f74a6', hair: '#54392a', ciocche: '#67483a', eyes: '#7a3f1c', iride: ['#2e160a', '#c08850'], ciglia: '#46291b', wg: '#e6c15a', eyeE: 0, fem: 1, bella: 1, hs: 'lisci', hat: 'tondi', h: 0.87, bulk: 0.86 };
export const FESTA = {
  laura: elegante(LAURA, { coat: '#6f96d2', trim: '#fff0dc', skirt: 0.88 }),
  riki: elegante(H('riki'), { bare: 0, coat: '#2a2c36', trim: '#c8443a', frac: 1, skirt: 0, pants: '#2a2c36', fiore: '#e0584a' }),
  fabri: elegante(H('fabri'), { caccia: 0, coat: '#2c4434', trim: '#e6c15a', frac: 1, skirt: 0, pants: '#26342c', fiore: '#f0d060', hat: 0, glove: 0, gloved: 0 }),
  mirko: elegante(H('mirko'), { coat: '#2c3440', trim: '#ff8a2a', frac: 1, skirt: 0, pants: '#262c36', fiore: '#ffb060', hat: 0, tech: 0, glove: 0, gloved: 0 }),
  pasq: elegante(H('pasq'), { coat: '#5a4030', trim: '#d9a83c', croce: 0, frac: 1, skirt: 0, sleeve: 0, pants: '#3c2f28', fiore: '#ffc070' }),
  elly: elegante(H('elly'), { coat: '#2f9a80', corpetto: '#2f9a80', rimedi: 0, skirt: 0.86, bimboInBraccio: 1 }),
  vero: elegante(H('vero'), { coat: '#1a171f', trim: '#d6d2e6', skirt: 0.86, cintura: 0 }),
};
export const LOOKS = {
  ...Object.fromEntries(Object.keys(HEROES).map(k => [k, H(k)])),
  edo: EDO,
  cid: { skin: '#e0b898', hair: '#e8e4dc', beard: 1, beardL: 1, hs: 'corti', coat: '#5a4a1e', trim: '#e8c860', cape: '#3a2f58', skirt: 0.82, weapon: 'bastone', wg: '#ffe9a0', h: 1.02 },
  eterna: { coat: '#3a1a5a', trim: '#f1c40f', skirt: 0.84, fem: 1, hair: '#d8d0ea', hs: 'lunghi', skin: '#d8c8dc', eyes: '#ffd86a', hat: 'strega', cape: '#1a0b2a', weapon: 'clessidra', wg: '#ffd86a', orologio: 1, h: 1.12, bulk: 0.95 },
  martina: { skin: '#e8b898', hair: '#1c1310', fem: 1, hs: 'lunghi', coat: '#7a4ab8', trim: '#e8d8ff', skirt: 0.86, h: 1.05, bulk: 0.84 },
  alessia: { skin: '#edc2a4', hair: '#17100e', fem: 1, hs: 'raccolti', coat: '#c84a7a', trim: '#ffd8e4', skirt: 0.84, h: 0.92, bulk: 1.12 },
  bottegaio: { coat: '#c9883c', trim: '#5a3a20', hair: '#5a3a22', beard: 3, apron: '#efe2c4', bulk: 1.2, skirt: 0 },
  calzolaio: { mod: 'sarto', skin: '#d8a684', coat: '#6a7a5e', trim: '#e8dcc0', hair: '#5e4a3c', eyes: '#4a3a2a', eyeE: 0, hs: 'stempiato', beard: 3, hat: 'occhialini', apron: '#7a4426', bare: 1, skirt: 0, h: 0.94, bulk: 1.12 },
  armaiolo: { skin: '#cf9a78', coat: '#4a3a34', trim: '#c87a3a', hair: '#2a1c14', eyes: '#4a3020', eyeE: 0, beard: 3, hat: 'bandana', apron: '#6a4630', bare: 1, skirt: 0, pants: '#2f2a2a', bulk: 1.24, h: 1.03, weapon: 'mazza', wc: '#8a929a' },
  oste: { coat: '#b06a4a', trim: '#efe2c4', hair: '#8a4a22', fem: 1, hs: 'raccolti', apron: '#f4ecd8', skirt: 0.78, bulk: 1.15 },
  sacerdote: { coat: '#1f1c22', trim: '#e8e2d4', hair: '#b8b2a8', skirt: 0.86, hs: 'stempiato' },
  bibliotecaria: { coat: '#5e4a8a', trim: '#d8c8f0', hair: '#8a8a92', fem: 1, hs: 'raccolti', skirt: 0.8, hat: 'occhialini' },
  allievo: { coat: '#34507a', trim: '#d9b45a', hair: '#6a4a2a', cape: '#1d1e58', skirt: 0.6, h: 0.94 },
  allieva: { coat: '#34507a', trim: '#d9b45a', hair: '#c07a3a', fem: 1, hs: 'treccia', cape: '#1d1e58', skirt: 0.76, h: 0.92, bulk: 0.9 },
  guardia: { coat: '#6a2a2a', trim: '#d9b45a', metal: '#9aa7b8', plate: 1, hat: 'elmo', weapon: 'alabarda', h: 1.03 },
  sagrestano: { coat: '#5a4c40', trim: '#8a7a66', hair: '#e0dcd4', hs: 'stempiato', beard: 1, skirt: 0.8, h: 0.93, lanterna: 1 },
  giardiniere: { coat: '#5d8a4a', trim: '#d8c88a', hair: '#a8a49a', beard: 3, hat: 'paglia', apron: '#7a6a44', skirt: 0 },
  bimba: { coat: '#d98ec0', trim: '#fff0fa', hair: '#7a4a24', fem: 1, hs: 'treccia', skirt: 0.7, h: 0.64, bimbo: 1 },
  bimba2: { coat: '#f1c84a', trim: '#fff8e0', hair: '#3a2418', fem: 1, hs: 'treccia', skirt: 0.7, h: 0.64, bimbo: 1 },
  bambino: { coat: '#d9a05a', trim: '#5a3a24', hair: '#5a3a22', h: 0.66, bimbo: 1, skirt: 0 },
  custode: { coat: '#4a78b8', trim: '#f0f0f0', hair: '#4a3a2a', hat: 'berretto', skirt: 0, beard: 3 },
  anziano: { coat: '#7a7468', trim: '#b8b0a0', hair: '#ece8e0', beard: 1, beardL: 0.8, h: 0.92, hat: 'berretto', skirt: 0 },
  pittore: { coat: '#6a5aa0', trim: '#e8c860', hair: '#2a2420', beard: 3, hat: 'basco', apron: '#efe6d2', skirt: 0 },
  dama: { coat: '#a83a5a', trim: '#f0d890', hair: '#4a2a1a', fem: 1, hs: 'raccolti', skirt: 0.88, gonna: 1.15, cape: '#5a1a34' },
  castellano: { coat: '#3f4a5e', trim: '#d9b45a', hair: '#9a9a9a', beard: 1, cape: '#5a2a2a', skirt: 0.7, metal: '#9aa7b8', pauldron: 1 },
  contadina: { coat: '#a07a4a', trim: '#efe2c4', hair: '#8a4a22', fem: 1, hs: 'treccia', hat: 'paglia', apron: '#c85a3a', skirt: 0.78 },
  meccanico: { coat: '#3f5a78', trim: '#e0a03a', hair: '#2a2420', beard: 3, hat: 'occhiali', bare: 1, skirt: 0, bulk: 1.1, weapon: 'chiave' },
  pilota: { coat: '#6a4a2c', trim: '#e8d8b0', hair: '#d8d4cc', beard: 1, beardL: 0.3, hat: 'occhiali', skirt: 0.36 },
  nonna: { coat: '#a88ab0', trim: '#f4ecf4', hair: '#ece8ea', fem: 1, hs: 'raccolti', skirt: 0.84, h: 0.88, hat: 'occhialini' },
  passante1: { coat: '#7a5a8a', trim: '#e0d0b0', hair: '#4a2e1e', fem: 1, hs: 'raccolti', skirt: 0.8 },
  passante2: { coat: '#4a6a5a', trim: '#d0c090', hair: '#2a2018', beard: 3, skirt: 0.4 },
  passante3: { coat: '#8a5a3a', trim: '#e8d8b0', hair: '#a87a4a', hat: 'berretto', skirt: 0 },
  piera: { skin: '#e6b698', coat: '#8f8e8a', trim: '#e6e2d8', hair: '#a3a19c', eyes: '#5a3a22', eyeE: 0, fem: 1, hs: 'raccolti', skirt: 0, pants: '#4a4b51', h: 0.94, bulk: 0.98, umore: 1 },
  sergio: { skin: '#dca888', coat: '#4a6070', trim: '#ece8dc', hair: '#ece8dd', eyes: '#4a3a2a', eyeE: 0, hs: 'corti', skirt: 0, pants: '#3a2f32', h: 1.02, bulk: 1.12 },
  gianna: { skin: '#e8bc9c', coat: '#a83a3a', trim: '#f8ecd4', hair: '#d8d2ca', eyes: '#5a4030', eyeE: 0, fem: 1, hs: 'raccolti', apron: '#f8f0e0', skirt: 0.78, h: 0.9, bulk: 1.06 },
  carluccio: { skin: '#dcaa88', coat: '#f0e8d8', trim: '#8a2a2a', hair: '#e8e4dc', eyes: '#4a3a2a', eyeE: 0, hs: 'stempiato', beard: 1, beardL: 0.12, apron: '#8a2a2a', skirt: 0, pants: '#3a3438', h: 0.97, bulk: 1.12 },
  elena: { skin: '#efc4a4', coat: '#c85a48', trim: '#fbf0dc', hair: '#5a3420', eyes: '#5a3a22', eyeE: 0, fem: 1, hs: 'raccolti', apron: '#4a2a24', skirt: 0.76, h: 0.97, bulk: 0.92 },
  cinzia: { skin: '#f2caae', coat: '#3f8a80', trim: '#f6ead4', hair: '#d9b064', eyes: '#3f8a4c', eyeE: 0, fem: 1, hs: 'mossi', skirt: 0.78, h: 0.9, bulk: 1.06, umore: 1 },
  mario: { skin: '#dcaa88', coat: '#7a4038', trim: '#dfe7f0', hair: '#a3a09b', eyes: '#4a4a3a', eyeE: 0, hs: 'corti', skirt: 0, pants: '#4a4238', h: 0.9, bulk: 1.08, umore: 1 },
  laura: LAURA,
  maestro: { skin: '#d8a27e', coat: '#5a2030', trim: '#e6c15a', hair: '#8a8078', hs: 'stempiato', beard: 1, beardL: 0.35, apron: '#3a2a24', skirt: 0, pants: '#2c2628', h: 1.02, bulk: 1.22, calice: 1 },
  simo: { skin: '#e2b08c', coat: '#2f5a4a', trim: '#e8e2d4', hair: '#1a1412', eyes: '#3f8a4e', iride: ['#163a22', '#8ad088'], eyeE: 0, viso: 'fiero', beard: 3, hs: 'sfumati', skirt: 0, pants: '#2c3446', h: 0.97, bulk: 1 },
  sara: { skin: '#f4cfb4', coat: '#7fa8d4', trim: '#f8f4ec', hair: '#e2b860', ciocche: '#f6dc94', eyes: '#3a78c0', iride: ['#1c4a8a', '#7ec0f0'], ciglia: '#5a4030', wg: '#e6c15a', eyeE: 0, fem: 1, bella: 1, hs: 'mossi', skirt: 0.6, pants: '#3a4a6a', h: 0.9, bulk: 0.88 },
  portinaio: { skin: '#d8a684', coat: '#2f4a42', trim: '#d8c88a', hair: '#a8a29a', hs: 'stempiato', beard: 3, hat: 'occhialini', skirt: 0, h: 0.99, bulk: 1.1 },
  studentessa: { skin: '#e8b898', coat: '#1f6a4a', trim: '#f4ecd8', hair: '#3a2418', fem: 1, hs: 'treccia', hat: 'occhialini', skirt: 0.5, pants: '#2f3a5a', h: 0.96, bulk: 0.9 },
  zio: { coat: '#2f4f7a', trim: '#e8d8b0', hair: '#7a746c', hs: 'stempiato', beard: 1, beardL: 0.2, hat: 'occhialini', apron: '#c8a878', skirt: 0, bulk: 1.18 },
  zia: { coat: '#a8483a', trim: '#f0e0c0', hair: '#4a2c1c', fem: 1, hs: 'raccolti', apron: '#efe2c4', skirt: 0.76, h: 0.92, bulk: 1.08 },
  garzone: { coat: '#4a5f8a', trim: '#e07a2a', hair: '#8a4a22', hat: 'berretto', skirt: 0, bare: 1, h: 0.96, weapon: 'chiave' },
  // il papà di Vero: smoking, papillon e chiave inglese sempre in mano
  giuseppe: { skin: '#dcaa88', coat: '#16171c', trim: '#0c0d11', hair: '#8e8a86', eyes: '#4a3a2a', eyeE: 0, hs: 'corti', beard: 0, skirt: 0, pants: '#15161b', h: 0.96, bulk: 1.1, weapon: 'chiave', wc: '#d4dbe2', inMano: 1 },
  // sempre allo stesso tavolino, fuori dal Caffè Lucioni
  hey_mama: { skin: '#dba484', coat: '#26262d', trim: '#c4c9d2', hair: '#2a1f1a', eyes: '#4a3222', iride: ['#2a1a10', '#9a6a40'], eyeE: 0, viso: 'fiero', hs: 'calvo', beard: 0, skirt: 0, pants: '#25242a', h: 0.92, bulk: 1.04 },
  // sulla sessantina, magro e curvo, vestito come un ragazzino; gobbo: quanto piega la schiena (js/persona.js)
  antonello: { skin: '#d9a88a', coat: '#2a6ae0', trim: '#e0342c', hair: '#a8a298', eyes: '#5a4632', eyeE: 0, hs: 'corti', hat: 'baseball', beard: 0, skirt: 0, pants: '#2c3a6a', h: 0.86, bulk: 0.8, gobbo: 1, sigaretta: 1 },
  sarto: { coat: '#3a3a52', trim: '#e8d8a8', hair: '#2a2420', hs: 'stempiato', beard: 3, hat: 'occhialini', apron: '#d8d0e4', skirt: 0 },
  commessa: { coat: '#8a5a9a', trim: '#f4e4f8', hair: '#6a3a1e', fem: 1, hs: 'chignon', skirt: 0.78, h: 0.96 },
  autista: { coat: '#5a4a34', trim: '#d0a860', hair: '#3a2a1e', beard: 1, beardL: 0.3, hat: 'berretto', skirt: 0, bulk: 1.15 },
  bisonte: { kind: 'truck', mod: 'b_bisonte_amico', coat: '#e0a020', trim: '#23262c', eyes: '#fff0c0', h: 1.15 },
};
// Nome nei dialoghi -> [aspetto, qualifica, ritratto]
const pg = (l, t, img) => ({ l, t, img });
export const VOCI = {
  Ste: pg('ste', 'stregone, promesso sposo', 'ste'), Riki: pg('riki', 'samurai', 'riki'), Fabri: pg('fabri', 'ranger', 'fabri'), Pasq: pg('pasq', 'fabbro templare', 'pasq'),
  Elly: pg('elly', 'curatrice', 'elly'), Mirk: pg('mirko', 'geniere', 'mirko'), Vero: pg('vero', 'fata meccanica', 'vero'), Sofia: pg('sofy', 'strega di Samarate', 'sofy'),
  'Rettore Cid': pg('cid', 'Accademia del Sacro Monte', 'cid'), Eterna: pg('eterna', 'Strega del Tempo', 'eterna'), Martina: pg('martina', 'testimone della sposa', 'martina'), Alessia: pg('alessia', 'testimone della sposa', 'alessia'),
  Piera: pg('piera', 'mamma di Ste', 'piera'), Sergio: pg('sergio', 'papà di Ste', 'sergio'), 'Zia di Mirko': pg('zia', 'cartoleria Smoke One', 'zia'), 'Zio di Mirko': pg('zio', 'cartoleria Smoke One', 'zio'),
  Cinzia: pg('cinzia', 'mamma di Sofia', 'cinzia'), Mario: pg('mario', 'papà di Sofia', 'mario'),
  Gianna: pg('gianna', 'Caffè Lucioni', 'gianna'), Carluccio: pg('carluccio', 'Caffè Lucioni', 'carluccio'), Elena: pg('elena', 'Caffè Lucioni', 'elena'),
  Giuseppe: pg('giuseppe', 'papà di Vero, Officine Scavello', 'giuseppe'),
  Antonello: pg('antonello', 'Caffè Lucioni, il tavolino delle sigarette', 'antonello'),
  'Hey Mama': pg('hey_mama', 'Caffè Lucioni, sempre lo stesso tavolino', 'hey_mama'),
  Calzolaio: pg('calzolaio', 'accanto alla farmacia'),
  Laura: pg('laura', 'ragazza di Pasq', 'laura'),
  Simo: pg('simo', 'Laboratorio Rosso', 'simo'), Sara: pg('sara', 'Laboratorio Rosso', 'sara'), 'Maestro di cantina': pg('maestro', 'Arte e degustazione'),
  Studentessa: pg('studentessa', 'Università dell’Insubria'), Garzone: pg('garzone', 'Officine Scavello'), Sarto: pg('sarto', 'sartoria di Gallarate'), Bisonte: pg('', ''),
  'Apprendista di Pasq': pg('armaiolo', 'forgia di Pasq'), Capoturno: pg('', ''), 'Ste di Domani': pg('', 'quello che è rimasto ad aspettare'),
  'L’Ora Buca': pg('', 'non c’è niente da fare'), 'L’Ora di Punta': pg('', 'in ritardo'), 'L’Ora Legale': pg('', 'a norma di legge'), 'Il Lunedì': pg('', 'puntuale'), 'Il Drago Antico': pg('', 'più vecchio delle ore'),
  'Il Conto': pg('', 'servizio non incluso'), 'Il Trasloco': pg('', 'quinto piano'), 'Il Bouquet': pg('', 'offeso'), Traghettatore: pg('anziano', 'Lago di Varese'),
  '???': pg('', ''), 'Cavaliere Senza Tempo': pg('', ''), 'Drago d’Acciaio': pg('', ''),
};

// ognuno ha il suo modello in modelli/ (js/persona.js); chi ha un corpo suo (il camion) resta com'e'
for (const k in LOOKS) if (!LOOKS[k].kind) LOOKS[k] = { ...LOOKS[k], mod: LOOKS[k].mod || k };
for (const k in FESTA) FESTA[k] = { ...FESTA[k], mod: 'festa_' + k };
SPOSO.mod = 'sposo';
SPOSA.mod = 'sposa';
