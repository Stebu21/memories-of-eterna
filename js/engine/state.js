// Stato della partita, statistiche, esperienza e salvataggi (localStorage, versionati).
import { CHARACTERS, MAX_LEVEL, PARTY_MAX } from '../data/characters.js';
import { ABILITIES } from '../data/abilities.js';
import { EQUIP, SLOTS_EQ } from '../data/equipment.js';

export const SAVE_KEY = 'giorno-del-si.save';
export const SAVE_VERSION = 1;
export const G = { s:null };

// esperienza per il livello successivo (come nell'originale)
export function expToNext(level){ return Math.floor(20 * level * level); }

export function statsOf(cs){
  const def = CHARACTERS[cs.id], lv = cs.level - 1;
  const st = { crit:0 };
  for (const k of ['hp','mp','atk','def','mag','spr','spd']) st[k] = Math.floor(def.base[k] + def.growth[k] * lv);
  for (const slot of SLOTS_EQ){
    const e = EQUIP[cs.eq?.[slot]];
    if (e) for (const [k, v] of Object.entries(e.stats)) st[k] = (st[k] || 0) + v;
  }
  return st;
}

export function knownAbilities(cs){
  const lv = CHARACTERS[cs.id].learnset.filter(l=>l.lv <= cs.level).map(l=>l.ab);
  return [...lv, ...(cs.tomes || []).filter(a=>!lv.includes(a) && ABILITIES[a])];
}

export function gainExp(cs, amount){
  const res = { levels:0, learned:[] };
  if (cs.level >= MAX_LEVEL) return res;
  cs.exp += amount;
  while (cs.level < MAX_LEVEL && cs.exp >= expToNext(cs.level)){
    cs.exp -= expToNext(cs.level); cs.level++; res.levels++;
    for (const l of CHARACTERS[cs.id].learnset) if (l.lv === cs.level) res.learned.push(l.ab);
  }
  if (res.levels){ const st = statsOf(cs); cs.hp = st.hp; cs.mp = st.mp; }
  return res;
}

function newChar(id, level=1){
  const cs = { id, level, exp:0, hp:0, mp:0, eq:{}, tomes:[] };
  const st = statsOf(cs); cs.hp = st.hp; cs.mp = st.mp;
  return cs;
}

export function newGame(){
  const s = {
    version: SAVE_VERSION,
    party: ['ste', 'riki'], reserve: [],
    chars: { ste:newChar('ste', 3), riki:newChar('riki', 3) },
    map: 'accademia', x: 9, y: 8, dir: 0,
    flags: {}, chests: {}, quests: {}, visited: {},
    gold: 350,
    items: { pozione:8, etere:3, antidoto:2, coda_fenice:1, scarpe:1 },
    gear: {},
    steps: 0, playSec: 0,
  };
  s.chars.ste.eq = { arma:'bastone_betulla', abito:'tunica_allievo' };
  s.chars.riki.eq = { arma:'katana_acciaio', abito:'gi_rinforzato' };
  for (const cs of Object.values(s.chars)){ const st = statsOf(cs); cs.hp = st.hp; cs.mp = st.mp; }
  return s;
}

// un amico si unisce al livello medio della squadra, con la sua arma di partenza
const START_EQ = { fabri:{ arma:'revolver', abito:'gi_rinforzato' }, pasq:{ arma:'bende_monaco', abito:'corazza_cuoio' },
  elly:{ arma:'arco_frassino', abito:'tunica_allievo' }, vero:{ arma:'flauto_osso', abito:'tunica_allievo' },
  mirko:{ arma:'ascia_cavatore', abito:'corazza_cuoio' }, sofy:{ arma:'aspersorio', abito:'tunica_allievo' } };
export function addCharacter(id){
  const s = G.s;
  if (s.chars[id]) return;
  const lv = Object.values(s.chars).map(c=>c.level);
  const avg = Math.max(1, Math.round(lv.reduce((a, b)=>a + b, 0) / lv.length));
  s.chars[id] = newChar(id, avg);
  s.chars[id].eq = { ...(START_EQ[id] || {}) };
  const st = statsOf(s.chars[id]); s.chars[id].hp = st.hp; s.chars[id].mp = st.mp;
  if (s.party.length < PARTY_MAX) s.party.push(id); else s.reserve.push(id);
}

// the map chapter: some friends stay at the PC. They leave party and reserve, so nobody can pick them.
export function setAway(ids, lead){
  const s = G.s;
  s.away = ids; s.before = [...s.party];
  const rest = [...s.party, ...s.reserve].filter(id=>!ids.includes(id) && id !== lead);
  const order = [lead, ...rest];
  s.party = order.slice(0, PARTY_MAX); s.reserve = order.slice(PARTY_MAX);
}
// everybody is back, in the formation they left; those who stayed behind catch up with the others
export function comeBack(){
  const s = G.s, away = s.away || [];
  if (!away.length) return;
  const here = [...s.party, ...s.reserve], avg = Math.round(here.reduce((a, id)=>a + s.chars[id].level, 0) / here.length);
  for (const id of away) if (s.chars[id].level < avg){ s.chars[id].level = avg; s.chars[id].exp = 0; }
  s.party = s.before || ['ste', ...here].slice(0, PARTY_MAX);
  s.reserve = [...here, ...away].filter(id=>!s.party.includes(id));
  delete s.away; delete s.before;
}
export const isAway = id=>!!G.s.away?.includes(id);

// towns reached so far, for the journeys on the map
export function visited(s, id){ return !!s.visited?.[id]; }

export function fullHeal(){
  for (const cs of Object.values(G.s.chars)){ const st = statsOf(cs); cs.hp = st.hp; cs.mp = st.mp; }
}

export function sigilliCount(s){ return ['sigillo_alba','sigillo_meriggio','sigillo_vespro','sigillo_notte'].filter(f=>s.flags[f]).length; }

export function hasFlags(s, cond){
  if (!cond) return true;
  if (cond.has && !cond.has.every(f=>s.flags[f])) return false;
  if (cond.not && cond.not.some(f=>s.flags[f])) return false;
  return true;
}

// ---------- salvataggi: uno manuale e uno automatico (cambio di mappa, dopo le battaglie e gli eventi) ----------
export const AUTO_KEY = 'giorno-del-si.auto';
export function saveGame(auto=false){
  try { localStorage.setItem(auto ? AUTO_KEY : SAVE_KEY, JSON.stringify({ ...G.s, version:SAVE_VERSION, savedAt:Date.now() })); return true; }
  catch { return false; }
}
export function loadSave(){
  const m = readSave(SAVE_KEY), a = readSave(AUTO_KEY);
  return !a || (m && (m.savedAt || 0) >= (a.savedAt || 0)) ? m : a;   // the most recent one
}
// saves from before version 3.1: Gnagno's renamed abilities, and the map chapter for those already past it
const OLD_TOMES = { spore_velenose:'fumogeno_acido', radici:'campo_minato' };
const TOWN_FLAGS = { varese:'intro_done', vedano:'sigillo_alba', castiglione:'sigillo_meriggio', jerago:'sigillo_vespro', samarate:'sigillo_notte', sacromonte:'eterna_vinta', daverio:'eterna_vinta' };
function migrate(s){
  for (const cs of Object.values(s.chars)) if (cs.tomes) cs.tomes = cs.tomes.map(a=>OLD_TOMES[a] || a);
  if (s.flags.sigillo_notte && !s.flags.mappa_ok){
    for (const f of ['mappa_prova', 'mappa_inizio', 'punto_piazza', 'punto_brughiera', 'punto_cotonificio', 'bisonte_ok', 'mappa_ok']) s.flags[f] = true;
    s.items.mappa = 1;
  }
  if (!s.visited){ s.visited = {}; for (const [m, f] of Object.entries(TOWN_FLAGS)) if (s.flags[f]) s.visited[m] = true; }
  return s;
}
export function readSave(key){
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    const s = JSON.parse(raw);
    if (s.version !== SAVE_VERSION || !s.chars || !s.party) return null;
    return migrate(s);
  } catch { return null; }
}
export function hasSave(){ return !!loadSave(); }
export const clone = o=>JSON.parse(JSON.stringify(o));
