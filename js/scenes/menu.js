// Menu di pausa: squadra e formazione, oggetti, equipaggiamento, abilità, missioni, salvataggio, audio.
import { Game, VW, VH, say, choose, text, box, bar, font, Toast } from '../engine/core.js';
import { Input } from '../engine/input.js';
import { Audio } from '../engine/audio.js';
import { heroPortrait } from '../gfx/portraits.js';
import { Gfx, QUALITY_ORDER, QUALITY_NAME } from '../gfx/gfx.js';
import { G, statsOf, knownAbilities, expToNext, saveGame } from '../engine/state.js';
import { CHARACTERS, PARTY_MAX } from '../data/characters.js';
import { ABILITIES } from '../data/abilities.js';
import { ITEMS } from '../data/items.js';
import { EQUIP, SLOTS_EQ, SLOT_NAMES, canEquip } from '../data/equipment.js';
import { QUESTS, questProgressText } from '../data/quests.js';
import { missionText } from '../data/story.js';
import { provinceMap } from './mappa.js';
import { Opt, applyOptions, stepVolume, percent } from '../engine/options.js';

function fmtTime(sec){ const h = Math.floor(sec / 3600), m = Math.floor(sec / 60) % 60; return `${h}:${String(m).padStart(2, '0')}`; }

export class MenuScene {
  constructor(world){ this.world = world; }
  enter(){ this.start(); }
  async start(){
    for (;;){
      const hasMap = !!G.s.items.mappa;
      const r = await choose('Menu', [
        { label:'Squadra', desc:'Statistiche e formazione: chi combatte e chi aspetta in riserva.' },
        { label:'Oggetti', desc:'Usa pozioni e altri oggetti; guarda gli oggetti chiave della trama.' },
        { label:'Equipaggia', desc:'Armi, abiti e accessori comprati nelle botteghe.' },
        { label:'Abilità', desc:'Le abilità imparate da ciascuno (si usano in battaglia; le cure anche qui).' },
        { label:'Missioni', desc:'La missione principale e le missioni dei paesi.' },
        { label:'Salva', desc:'Salva la partita su questo dispositivo.' },
        { label:'Opzioni', desc:'Musica, qualità grafica, comandi.' },
        ...(hasMap ? [{ label:'Mappa', desc:'La mappa di Ste e Gnagno: scegli un paese già visitato e Vero vi porta col Bisonte.', color:'#f8e0a0' }] : []),
        { label:'Chiudi' },
      ], { x:VW - 104, y:6, w:98, rows:hasMap ? 9 : 8 });
      if (r < 0 || r === (hasMap ? 8 : 7)) break;
      if (r === 7){ const to = await provinceMap(this.world); if (to){ Game.pop(this); this.world.travel(to); return; } }
      if (r === 0) await this.party();
      if (r === 1) await this.items();
      if (r === 2) await this.equip();
      if (r === 3) await this.abilities();
      if (r === 4) await this.missions();
      if (r === 5){ const ok = saveGame(); Audio.sfx(ok ? 'ok' : 'cancel'); await say(ok ? 'Partita salvata.' : 'Impossibile salvare su questo dispositivo.'); }
      if (r === 6) await this.options();
    }
    Game.pop(this);
  }
  update(){}
  ui(c){
    // riquadro della squadra a sinistra, sempre visibile mentre il menu è aperto
    const s = G.s;
    box(c, 6, 6, 206, 168);
    s.party.forEach((id, i)=>{
      const cs = s.chars[id], st = statsOf(cs), y = 12 + i * 36;
      c.save(); c.beginPath(); c.roundRect(11, y - 1, 26, 26, 6); c.clip(); c.drawImage(heroPortrait(id), 11, y - 1, 26, 26); c.restore();
      c.strokeStyle = 'rgba(255,255,255,0.35)'; c.lineWidth = 0.6; c.beginPath(); c.roundRect(11, y - 1, 26, 26, 6); c.stroke();
      text(c, CHARACTERS[id].name, 42, y, { weight:700 });
      text(c, `Lv ${cs.level}  ${CHARACTERS[id].className}`, 42, y + 10, { size:7, color:'#c8d0f0' });
      text(c, 'HP', 120, y, { size:7, color:'#f8d048' }); bar(c, 134, y + 3, 50, 3, cs.hp / st.hp, '#58d868'); text(c, `${cs.hp}/${st.hp}`, 206, y + 8, { size:6.5, align:'right' });
      text(c, 'MP', 120, y + 16, { size:7, color:'#78b8f8' }); bar(c, 134, y + 19, 50, 3, cs.mp / st.mp, '#58a8f8'); text(c, `${cs.mp}/${st.mp}`, 206, y + 24, { size:6.5, align:'right' });
    });
    const wait = [s.reserve.length && `In riserva: ${s.reserve.map(id=>CHARACTERS[id].name).join(', ')}`, s.away?.length && `Al PC: ${s.away.map(id=>CHARACTERS[id].name).join(', ')}`].filter(Boolean).join('   ');
    if (wait) text(c, wait, 12, 156, { size:6.5, color:'#c8d0f0' });
    text(c, `Monete ${s.gold}   Tempo ${fmtTime(s.playSec)}`, 12, 165, { size:6.5, color:'#f8e0a0' });
  }

  async pickChar(title, ids){
    const s = G.s; ids = ids || [...s.party, ...s.reserve];
    const r = await choose(title, ids.map(id=>({ label:CHARACTERS[id].name, right:`Lv ${s.chars[id].level}` })), { x:VW - 104, y:6, w:98, rows:8 });
    return r < 0 ? null : ids[r];
  }
  async party(){
    const s = G.s;
    for (;;){
      const r = await choose('Squadra', ['Statistiche', 'Formazione'], { x:VW - 104, y:6, w:98 });
      if (r < 0) return;
      if (r === 0){
        const id = await this.pickChar('Di chi?');
        if (!id) continue;
        const cs = s.chars[id], st = statsOf(cs), d = CHARACTERS[id];
        await say([['', `${d.name} — ${d.className}, livello ${cs.level}. EXP ${cs.exp}/${expToNext(cs.level)}.`],
                   ['', `HP ${st.hp}  MP ${st.mp}  ATK ${st.atk}  DEF ${st.def}  MAG ${st.mag}  SPR ${st.spr}  VEL ${st.spd}`],
                   ['', d.desc]]);
      } else {
        if (!s.reserve.length){ await say('Non c’è nessuno in riserva: la squadra è al completo.'); continue; }
        // the one who leads the group stays: Ste, or Vero while he is at the PC
        const out = await this.pickChar('Chi esce?', s.party.slice(1));
        if (!out) continue;
        const inn = await this.pickChar('Chi entra?', s.reserve);
        if (!inn) continue;
        s.party[s.party.indexOf(out)] = inn; s.reserve[s.reserve.indexOf(inn)] = out;
        this.world.refreshParty(); Audio.sfx('ok');
      }
    }
  }
  async items(){
    const s = G.s;
    for (;;){
      const list = Object.entries(s.items).filter(([id, n])=>n > 0 && ITEMS[id]);
      list.sort((a, b)=>(ITEMS[a[0]].type === 'key') - (ITEMS[b[0]].type === 'key'));
      const r = await choose('Oggetti', list.map(([id, n])=>({ label:ITEMS[id].name, right: ITEMS[id].type === 'key' ? '★' : 'x' + n, desc:ITEMS[id].desc, color: ITEMS[id].type === 'key' ? '#f8e0a0' : null })), { x:VW - 170, y:6, w:164, rows:8 });
      if (r < 0) return;
      const [id] = list[r], it = ITEMS[id];
      if (!['heal', 'mp', 'full', 'revive', 'cure'].includes(it.type)){ await say(it.desc); continue; }
      const who = await this.pickChar(`Usa ${it.name} su...`, s.party.concat(s.reserve));
      if (!who) continue;
      const cs = s.chars[who], st = statsOf(cs);
      let ok = true;
      if (it.type === 'revive'){ if (cs.hp > 0) ok = false; else cs.hp = Math.round(st.hp * it.power); }
      else if (cs.hp <= 0) ok = false;
      else if (it.type === 'heal'){ if (cs.hp >= st.hp) ok = false; cs.hp = Math.min(st.hp, cs.hp + it.power); }
      else if (it.type === 'mp'){ if (cs.mp >= st.mp) ok = false; cs.mp = Math.min(st.mp, cs.mp + it.power); }
      else if (it.type === 'full'){ cs.hp = st.hp; cs.mp = st.mp; }
      else ok = false;
      if (ok){ s.items[id]--; Audio.sfx('heal'); Toast.show(`${CHARACTERS[who].name}: ${it.name}`); } else { Audio.sfx('cancel'); Toast.show('Non avrebbe effetto.'); }
    }
  }
  async equip(){
    const s = G.s;
    for (;;){
      const id = await this.pickChar('Equipaggia chi?');
      if (!id) return;
      for (;;){
        const cs = s.chars[id];
        const r = await choose(`${CHARACTERS[id].name}`, SLOTS_EQ.map(sl=>({ label:SLOT_NAMES[sl], right:EQUIP[cs.eq[sl]]?.name || '—' })), { x:VW - 190, y:6, w:184 });
        if (r < 0) break;
        const slot = SLOTS_EQ[r];
        const own = Object.entries(s.gear).filter(([g, n])=>n > 0 && EQUIP[g].slot === slot && canEquip(g, id));
        const opts = [{ label:'(togli)', desc:'Rimetti nello zaino.' }, ...own.map(([g, n])=>({ label:EQUIP[g].name, right:'x' + n, desc:`${EQUIP[g].desc} ${Object.entries(EQUIP[g].stats).map(([k, v])=>`${k.toUpperCase()}+${v}`).join(' ')}` }))];
        const k = await choose(SLOT_NAMES[slot], opts, { x:VW - 190, y:6, w:184, rows:7 });
        if (k < 0) continue;
        const prev = cs.eq[slot];
        const before = statsOf(cs);
        if (prev) s.gear[prev] = (s.gear[prev] || 0) + 1;
        if (k === 0) delete cs.eq[slot];
        else { const g = own[k - 1][0]; cs.eq[slot] = g; s.gear[g]--; }
        // HP e MP attuali non superano i nuovi massimi e non si guadagnano cambiando abito
        const after = statsOf(cs);
        cs.hp = Math.min(after.hp, cs.hp); cs.mp = Math.min(after.mp, cs.mp);
        if (after.hp > before.hp && cs.hp === before.hp) cs.hp = Math.min(after.hp, cs.hp);
        Audio.sfx('ok');
      }
    }
  }
  async abilities(){
    const s = G.s;
    for (;;){
      const id = await this.pickChar('Abilità di...');
      if (!id) return;
      const cs = s.chars[id];
      const list = knownAbilities(cs);
      const r = await choose(CHARACTERS[id].name, list.map(a=>({ label:ABILITIES[a].name, right:`${ABILITIES[a].mp} MP`, desc:ABILITIES[a].desc, color:['heal', 'healall', 'revive'].includes(ABILITIES[a].type) ? '#a0f0b0' : null })), { x:VW - 190, y:6, w:184, rows:8 });
      if (r < 0) continue;
      const ab = ABILITIES[list[r]];
      if (!['heal', 'healall', 'revive'].includes(ab.type)) continue;
      if (cs.mp < ab.mp || cs.hp <= 0){ Audio.sfx('cancel'); Toast.show('Non abbastanza MP.'); continue; }
      const st = statsOf(cs);
      const targets = ab.type === 'healall' ? s.party : [await this.pickChar(`${ab.name} su...`, s.party.concat(s.reserve))];
      if (!targets[0]) continue;
      cs.mp -= ab.mp;
      for (const t of targets){
        const tc = s.chars[t], ts = statsOf(tc);
        if (ab.type === 'revive'){ if (tc.hp <= 0) tc.hp = Math.round(ts.hp * ab.power); }
        else if (tc.hp > 0) tc.hp = Math.min(ts.hp, tc.hp + Math.round(ab.power + st.mag * 1.5));
      }
      Audio.sfx('heal');
    }
  }
  async missions(){
    const s = G.s;
    const lines = [['', missionText(s.flags)]];
    for (const [id, st] of Object.entries(s.quests || {})){
      const q = QUESTS[id]; if (!q) continue;
      lines.push(['', `${q.name} (${q.town}): ${questProgressText(s, id)}. ${st.done ? '' : q.desc}`]);
    }
    if (lines.length === 1) lines.push(['', 'Missioni dei paesi: parla con chi ha un «!» sopra la testa.']);
    await say(lines);
  }
  options(){ return optionsMenu(); }
}
// shared with the title screen
export async function optionsMenu(o={}){
  const yes = b=>b ? 'Sì' : 'No'; let at = 0;
  for (;;){
    const r = await choose('Opzioni', [
      { label:'Musica', right:percent(Opt.music) },
      { label:'Effetti', right:percent(Opt.sfx) },
      { label:'Grafica', right:QUALITY_NAME[Gfx.q], desc:'Ultra: occlusione ambientale, raggi di luce, sfocatura e ombre 4K. Alta: ombre, raggi e bloom. Media: per telefoni. Bassa: per dispositivi lenti.' },
      { label:'Aiuto tempismo', right:yes(Opt.assist), desc:'In battaglia colpi e parate riescono da soli (Bene!), senza premere A a tempo.' },
      { label:'Vibrazione', right:yes(Opt.haptics), desc:'Telefono e gamepad vibrano sui colpi.' },
      { label:'Minimappa', right:yes(Opt.minimap) },
      { label:'Comandi', desc:'Tastiera, touch e gamepad: tutti i tasti.' },
    ], { x:VW - 156, y:6, w:150, rows:7, start:at, ...o });
    if (r < 0) return;
    at = r;
    if (r === 0) Opt.music = stepVolume(Opt.music);
    if (r === 1) Opt.sfx = stepVolume(Opt.sfx);
    if (r === 2){ const q = QUALITY_ORDER; Gfx.setQuality(q[(q.indexOf(Gfx.q) + 1) % q.length]); }
    if (r === 3) Opt.assist = !Opt.assist;
    if (r === 4) Opt.haptics = !Opt.haptics;
    if (r === 5) Opt.minimap = !Opt.minimap;
    applyOptions();
    if (r === 4) Input.rumble(60, 0.6);
    if (r === 6) await say([['', 'Tastiera: frecce o WASD per camminare in ogni direzione, tieni premuto X o Shift per correre.'], ['', 'Z, Invio o Spazio (A): parla, apri, conferma. X o Backspace (B): annulla. Esc, M o Tab: menu.'],
      ['', 'In battaglia: A quando l’anello si chiude per colpire più forte o parare; B tenuto premuto per l’avanti veloce; Menu per la modalità automatica.'],
      ['', 'Su telefono e tablet: levetta a sinistra (tutta inclinata si corre), A e B a destra, MENU in alto. Funziona anche un gamepad.']]);
  }
}
