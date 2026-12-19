// Battaglia a turni: mostri a sinistra, squadra a destra, comandi e stato in basso.
// Formula del danno, debolezze, critici, combo Ste + Riki, mosse Limite e stati come nell'originale.
import { Game, VW, VH, say, choose, text, box, bar, font, cursor, waitFrames, Toast } from '../engine/core.js';
import { Input } from '../engine/input.js';
import { Audio } from '../engine/audio.js';
import { heroSheet, monsterCanvas } from '../engine/sprites.js';
import { G, statsOf, knownAbilities, gainExp, clone, loadSave } from '../engine/state.js';
import { CHARACTERS } from '../data/characters.js';
import { ABILITIES, COMBOS, STATUS_NAMES } from '../data/abilities.js';
import { MONSTERS } from '../data/monsters.js';
import { ITEMS } from '../data/items.js';
import { registerKill } from '../data/quests.js';

const rand = (a, b)=>a + Math.random() * (b - a);
// i boss hanno il doppio della vita dell'originale: senza la barra ATB i turni passano più in fretta
const BOSS_HP = 2;
const ELEM_COL = { fuoco:'#ff7030', ghiaccio:'#90e0ff', tuono:'#f8f060', vento:'#a0f0b0', terra:'#c09060', acqua:'#4090f0', sacro:'#fff4b0', oscurita:'#9050c0', neutro:'#ffffff' };
const ELEM_NAME = { fuoco:'Fuoco', ghiaccio:'Ghiaccio', tuono:'Tuono', vento:'Vento', terra:'Terra', acqua:'Acqua', sacro:'Sacro', oscurita:'Oscurità', neutro:'Neutro' };

// sfondi: cielo, orizzonte e terreno per zona o per luogo del boss
const BG = {
  varese:{ sky:['#78b8f8', '#c8e8ff'], far:'#5a9850', ground:['#88c858', '#6aa840'], plat:'#5a9838' },
  vedano:{ sky:['#88c0e8', '#d8f0e8'], far:'#3c7840', ground:['#78b050', '#5a9040'], plat:'#487830' },
  castiglione:{ sky:['#c8a8d0', '#f8e0c8'], far:'#907868', ground:['#c8b090', '#a89070'], plat:'#988060' },
  jerago:{ sky:['#f8a868', '#f8e0a0'], far:'#806050', ground:['#a8a058', '#888040'], plat:'#706830' },
  samarate:{ sky:['#a0a8b8', '#e0e0e0'], far:'#686878', ground:['#a8a8a0', '#888880'], plat:'#707070' },
  sacromonte:{ sky:['#302058', '#a060a0'], far:'#402848', ground:['#706080', '#504060'], plat:'#403050', stars:true },
  vedano_in:{ sky:['#383040', '#585060'], far:'#282028', ground:['#686060', '#504848'], plat:'#403838', indoor:true },
};
const BG_OF_MAP = { vedano:'vedano_in', castiglione:'castiglione', jerago:'jerago', samarate:'samarate', sacromonte:'sacromonte' };

function mult(u, k){ return u.buffs[k] ? u.buffs[k].mult : 1; }
function elemMult(u, el){
  if (u.ally || !el || el === 'neutro') return 1;
  if (u.def.weak?.includes(el)) return 1.6;
  if (u.def.resist?.includes(el)) return 0.5;
  return 1;
}
function damage(user, t, move){
  const v = rand(0.9, 1.1), em = elemMult(t, move.element);
  let dmg, crit = false;
  if (move.type === 'phys'){
    crit = Math.random() < (move.crit || 0.06) + (user.st.crit || 0);
    dmg = (user.st.atk * mult(user, 'atk') * 2.2 + (move.power || 0) * 1.8) * v * em * (crit ? 1.8 : 1) - t.st.def * mult(t, 'def') * 1.4;
  } else {
    dmg = (user.st.mag * mult(user, 'atk') * 2.2 + (move.power || 0) * 1.8) * v * em - t.st.spr * 1.2;
  }
  dmg *= user.ally ? 1.45 : 0.55;           // a favore della squadra, come nell'originale
  if (t.defend) dmg *= 0.5;
  return { dmg:Math.max(1, Math.round(dmg)), crit, em };
}

class BattleScene {
  constructor(ids, opt){
    this.opt = opt;
    this.t = 0; this.fx = []; this.pops = []; this.msg = null; this.flash = 0; this.shake = 0;
    const s = G.s;
    this.bg = BG[BG_OF_MAP[opt.bg] && opt.boss ? BG_OF_MAP[opt.bg] : opt.bg] || BG[opt.bg] || BG.varese;
    if (opt.boss && opt.bg === 'vedano') this.bg = BG.vedano_in;
    this.allies = s.party.map((id, i)=>{
      const cs = s.chars[id];
      return { ally:true, id, name:CHARACTERS[id].name, cs, st:statsOf(cs), hp:cs.hp, mp:cs.mp, buffs:{}, status:null, slot:i, limitUsed:false, anim:null };
    });
    this.enemies = ids.map((id, i)=>{
      const d = MONSTERS[id];
      const hp = Math.round(d.hp * (d.boss ? BOSS_HP : 1));
      return { ally:false, id, def:d, name:d.name, hp, maxhp:hp, st:{ atk:d.atk, def:d.def, mag:d.mag, spr:d.spr, spd:d.spd, crit:0 }, buffs:{}, status:null, slot:i, img:monsterCanvas(d), anim:null, phase:1 };
    });
    // nomi doppi: Lupo A, Lupo B
    const count = {};
    for (const e of this.enemies) count[e.name] = (count[e.name] || 0) + 1;
    const seen = {};
    for (const e of this.enemies) if (count[e.name] > 1){ seen[e.name] = (seen[e.name] || 0) + 1; e.name += ' ' + 'ABC'[seen[e.name] - 1]; }
    this.layout();
  }
  layout(){
    const n = this.enemies.length;
    this.enemies.forEach((e, i)=>{
      const w = e.img.width;
      e.x = n === 1 ? 70 - w / 2 + 10 : 28 + i * (n === 2 ? 68 : 52) - (w - 72) / 2;
      e.y = 116 - e.img.height + (n === 3 && i === 1 ? -6 : 0) + (e.def.boss ? 4 : 0);
    });
    this.allies.forEach((a, i)=>{ const n = this.allies.length; a.x = 212 + i * (n > 3 ? 24 : 28); a.y = (n > 3 ? 26 : 34) + i * (n > 3 ? 16 : 20); });
  }
  update(){ this.t++; if (this.targeting) this.updateTargeting(); }
  bgUpdate(){ this.t++; }

  // ---------- disegno ----------
  draw(b){
    const bg = this.bg, sh = this.shake > 0 ? (this.shake--, (Math.random() - 0.5) * 4) : 0;
    const gs = b.createLinearGradient(0, 0, 0, 80);
    gs.addColorStop(0, bg.sky[0]); gs.addColorStop(1, bg.sky[1]);
    b.fillStyle = gs; b.fillRect(0, 0, VW, 124);
    if (bg.stars){ for (let i = 0; i < 40; i++){ b.fillStyle = (i + Math.floor(this.t / 20)) % 7 ? '#fff' : '#f8d048'; b.fillRect((i * 73) % VW, (i * 37) % 60, 1, 1); } }
    if (bg.indoor){
      b.fillStyle = '#201820'; for (let i = 0; i < 6; i++) b.fillRect(i * 60 + 10, 0, 16, 76);
      b.fillStyle = '#f8e070'; for (let i = 0; i < 5; i++){ b.fillRect(i * 64 + 40, 30 + Math.sin(this.t / 10 + i) * 1, 2, 4); }
    } else {
      b.fillStyle = bg.far;
      b.beginPath(); b.moveTo(0, 76);
      for (let x = 0; x <= VW; x += 20) b.lineTo(x, 60 + Math.sin(x * 0.05) * 8 + Math.cos(x * 0.13) * 4);
      b.lineTo(VW, 76); b.fill();
    }
    const gg = b.createLinearGradient(0, 76, 0, 124);
    gg.addColorStop(0, bg.ground[0]); gg.addColorStop(1, bg.ground[1]);
    b.fillStyle = gg; b.fillRect(0, 76, VW, 48);
    // pedane ovali come nei giochi portatili
    b.fillStyle = bg.plat;
    b.beginPath(); b.ellipse(80, 110, 72, 12, 0, 0, Math.PI * 2); b.fill();
    b.beginPath(); b.ellipse(250, 104, 64, 11, 0, 0, Math.PI * 2); b.fill();
    b.save(); b.translate(sh, 0);
    for (const e of this.enemies){
      if (e.hp <= 0 && !e.dying) continue;
      let alpha = 1, ox = 0;
      if (e.dying){ e.dying--; alpha = e.dying / 30; if (e.dying <= 0) e.gone = true; }
      if (e.anim === 'hit' && Math.floor(this.t / 3) % 2) alpha *= 0.3;
      if (e.anim === 'act') ox = 8;
      b.globalAlpha = alpha;
      b.fillStyle = 'rgba(0,0,0,0.25)'; b.beginPath(); b.ellipse(e.x + e.img.width / 2, e.y + e.img.height - 4, e.img.width * 0.35, 4, 0, 0, Math.PI * 2); b.fill();
      b.drawImage(e.img, Math.round(e.x + ox), Math.round(e.y + (e.def.boss ? Math.sin(this.t / 20) * 2 : 0)));
      if (e.status === 'sonno'){ b.fillStyle = '#fff'; b.font = '8px sans-serif'; b.fillText('z', e.x + e.img.width - 8, e.y + 6 - (this.t / 6) % 8); }
      b.globalAlpha = 1;
    }
    for (const a of this.allies){
      const shS = heroSheet(a.id, 2);
      let img = shS[2][0], ox = 0;
      if (a.anim === 'act') { ox = -16; img = shS[2][Math.floor(this.t / 6) % 2 + 1]; }
      if (a.anim === 'cast') img = shS[0][0];
      b.fillStyle = 'rgba(0,0,0,0.25)'; b.beginPath(); b.ellipse(a.x + 16, a.y + 47, 11, 3, 0, 0, Math.PI * 2); b.fill();
      if (a.hp <= 0){
        b.save(); b.translate(a.x + 16, a.y + 40); b.rotate(-Math.PI / 2); b.globalAlpha = 0.7; b.drawImage(shS[2][0], -12, -24); b.restore(); b.globalAlpha = 1;
        continue;
      }
      if (a.anim === 'hit' && Math.floor(this.t / 3) % 2) b.globalAlpha = 0.4;
      b.drawImage(img, Math.round(a.x + ox), Math.round(a.y));
      b.globalAlpha = 1;
      if (a.status === 'sonno'){ b.fillStyle = '#fff'; b.font = '8px sans-serif'; b.fillText('z', a.x + 4, a.y + 4 - (this.t / 6) % 8); }
      if (a.status === 'veleno'){ b.fillStyle = '#a050d0'; b.fillRect(a.x + 26, a.y + 6 + (this.t / 4) % 6, 2, 2); }
      if (a.defend){ b.strokeStyle = 'rgba(160,220,255,0.7)'; b.beginPath(); b.arc(a.x + 16, a.y + 26, 18, 0, Math.PI * 2); b.stroke(); }
    }
    b.restore();
    // effetti: lampi, scintille degli elementi
    for (const f of this.fx){
      f.t++;
      const k = f.t / f.dur;
      if (f.kind === 'burst'){
        for (let i = 0; i < 10; i++){
          const a = i / 10 * Math.PI * 2 + f.t * 0.05, r = k * 22;
          b.fillStyle = f.color; b.globalAlpha = 1 - k; b.fillRect(f.x + Math.cos(a) * r, f.y + Math.sin(a) * r, 3, 3);
        }
        b.globalAlpha = 1;
      } else if (f.kind === 'slash'){
        b.strokeStyle = f.color; b.globalAlpha = 1 - k; b.lineWidth = 2;
        b.beginPath(); b.moveTo(f.x - 18 + k * 8, f.y - 18); b.lineTo(f.x + 18 - k * 8, f.y + 18); b.stroke();
        b.globalAlpha = 1; b.lineWidth = 1;
      } else if (f.kind === 'heal'){
        for (let i = 0; i < 6; i++){ b.fillStyle = f.color; b.globalAlpha = 1 - k; b.fillRect(f.x - 12 + i * 5, f.y + 10 - k * 30 - (i % 2) * 6, 2, 4); }
        b.globalAlpha = 1;
      }
    }
    this.fx = this.fx.filter(f=>f.t < f.dur);
    if (this.flash > 0){ b.fillStyle = `rgba(255,255,255,${this.flash / 10})`; b.fillRect(0, 0, VW, 124); this.flash--; }
  }
  ui(c){
    // numeri che saltano
    for (const p of this.pops){
      p.t++;
      const dy = p.t < 10 ? -p.t * 1.2 : -12;
      c.globalAlpha = p.t > 40 ? Math.max(0, 1 - (p.t - 40) / 12) : 1;
      text(c, p.str, p.x, p.y + dy, { size:p.big ? 11 : 9, weight:800, align:'center', color:p.color });
      c.globalAlpha = 1;
    }
    this.pops = this.pops.filter(p=>p.t < 52);
    // barre dei mostri
    for (const e of this.enemies){
      if (e.hp <= 0) continue;
      const w = Math.min(70, e.img.width), x = e.x + (e.img.width - w) / 2, y = Math.max(22, e.y - 4);
      text(c, e.name, x + w / 2, y - 9, { size:6, align:'center' });
      bar(c, x, y, w, 2.5, e.hp / e.maxhp, e.hp / e.maxhp < 0.3 ? '#f84848' : '#f8b838');
    }
    // pannello della squadra
    box(c, 108, 124, VW - 112, 54);
    this.allies.forEach((a, i)=>{
      const y = 129 + i * 12, active = this.active === a;
      if (active){ c.fillStyle = 'rgba(248,208,72,0.18)'; c.fillRect(112, y - 1, VW - 120, 11); }
      text(c, a.name, 116, y, { size:7.5, color: a.hp <= 0 ? '#f87070' : active ? '#f8d048' : '#fff', weight:700 });
      if (a.status) text(c, a.status === 'sonno' ? 'Zz' : 'Vel', 151, y, { size:6, color: a.status === 'sonno' ? '#90c8ff' : '#d090f8' });
      if (!a.limitUsed && a.hp > 0 && a.hp < a.st.hp * 0.3) text(c, 'LIMITE', 151, y, { size:6, color:'#f8a020', weight:800 });
      bar(c, 176, y + 3, 54, 3, a.hp / a.st.hp, a.hp / a.st.hp < 0.3 ? '#f84848' : a.hp / a.st.hp < 0.5 ? '#f8c838' : '#58d868');
      text(c, `${a.hp}`, 252, y, { size:7, align:'right' });
      bar(c, 258, y + 3, 30, 3, a.mp / Math.max(1, a.st.mp), '#58a8f8');
      text(c, `${a.mp}`, 310, y, { size:7, align:'right', color:'#a8d0ff' });
    });
    if (!this.menuOpen){ box(c, 4, 124, 100, 54); text(c, this.opt.boss ? 'Boss!' : 'Battaglia', 12, 131, { size:7, color:'#f8d048' }); text(c, `Turno ${this.round || 1}`, 12, 142, { size:7, color:'#c8d0f0' }); }
    if (this.msg){
      c.font = font(8, 700);
      const w = Math.min(VW - 20, c.measureText(this.msg).width + 20);
      box(c, (VW - w) / 2, 4, w, 16, { top:'#202848', bottom:'#101828' });
      text(c, this.msg, VW / 2, 8, { align:'center', weight:700 });
    }
    if (this.targeting){
      const t = this.targeting.list[this.targeting.sel];
      if (t){
        const tx = t.ally ? t.x - 8 : t.x + t.img.width / 2 - 3, ty = t.ally ? t.y + 20 : t.y - 8;
        c.save(); c.translate(tx, ty); if (!t.ally) c.rotate(Math.PI / 2); cursor(c, 0, -3.5); c.restore();
        text(c, t.name, VW / 2, 24, { align:'center', size:7, color:'#f8d048' });
      }
    }
  }

  // ---------- strumenti ----------
  pop(u, str, color='#fff', big=false){
    const x = u.ally ? u.x + 16 : u.x + u.img.width / 2, y = u.ally ? u.y + 4 : u.y + u.img.height * 0.3;
    this.pops.push({ x, y, str:String(str), color, big, t:0 });
  }
  async show(msg, frames=40){ this.msg = msg; await waitFrames(frames); }
  async anim(u, kind, frames){ u.anim = kind; await waitFrames(frames); u.anim = null; }
  center(u){ return u.ally ? [u.x + 16, u.y + 24] : [u.x + u.img.width / 2, u.y + u.img.height / 2]; }
  alive(list){ return list.filter(u=>u.hp > 0); }
  async pickTarget(list, startIdx=0){
    list = list.filter(Boolean);
    if (!list.length) return null;
    Input.consume();
    return new Promise(res=>{ this.targeting = { list, sel:Math.min(startIdx, list.length - 1), res }; });
  }
  // la scelta del bersaglio si legge nel ciclo di gioco, un fotogramma alla volta
  updateTargeting(){
    const tg = this.targeting, list = tg.list;
    if (Input.rep('down') || Input.rep('right')){ tg.sel = (tg.sel + 1) % list.length; Audio.sfx('cursor'); }
    if (Input.rep('up') || Input.rep('left')){ tg.sel = (tg.sel + list.length - 1) % list.length; Audio.sfx('cursor'); }
    if (Input.hit('a')){ Audio.sfx('ok'); this.targeting = null; Input.consume(); tg.res(list[tg.sel]); }
    else if (Input.hit('b')){ Audio.sfx('cancel'); this.targeting = null; Input.consume(); tg.res(null); }
  }

  // ---------- turno della squadra ----------
  combosFor(a){
    if (a.id !== 'ste' && a.id !== 'riki') return [];
    const ste = this.allies.find(u=>u.id === 'ste'), riki = this.allies.find(u=>u.id === 'riki');
    if (!ste || !riki || ste.hp <= 0 || riki.hp <= 0 || ste.status === 'sonno' || riki.status === 'sonno') return [];
    const lv = Math.min(ste.cs.level, riki.cs.level);
    return Object.entries(COMBOS).filter(([, c])=>c.lv <= lv).map(([id, c])=>({ id, c, ok: ste.mp >= c.mp.ste && riki.mp >= c.mp.riki }));
  }
  async command(a){
    for (;;){
      this.menuOpen = true;
      const combos = this.combosFor(a);
      const opts = [{ label:'Attacca' }, { label:'Abilità' }];
      if (combos.length) opts.push({ label:'Combo', color:'#f8b0d0' });
      opts.push({ label:'Oggetti' }, { label:'Difendi' });
      if (!this.opt.boss) opts.push({ label:'Fuga' });
      const r = await choose(null, opts, { x:4, y:124, w:100, rows:4, cancel:true });
      this.menuOpen = false;
      if (r < 0) return 'back';
      const cmd = opts[r].label;
      if (cmd === 'Attacca'){
        const t = await this.pickTarget(this.alive(this.enemies));
        if (t) return { kind:'ab', who:a, ab:'attacco', target:t };
      }
      if (cmd === 'Abilità'){
        const list = knownAbilities(a.cs).map(id=>({ id, ab:ABILITIES[id] }));
        const lim = CHARACTERS[a.id].limit;
        if (!a.limitUsed && a.hp < a.st.hp * 0.3) list.unshift({ id:lim, ab:ABILITIES[lim] });
        const o = list.map(({ ab })=>({ label:ab.name, right: ab.limit ? '!!' : `${ab.mp} MP`, disabled: a.mp < ab.mp, color: ab.limit ? '#f8a020' : null, desc: ab.desc + (ab.element && ab.element !== 'neutro' ? ` [${ELEM_NAME[ab.element]}]` : '') }));
        this.menuOpen = true;
        const k = await choose(`Abilità di ${a.name}`, o, { x:4, y:8, rows:6, w:200 });
        this.menuOpen = false;
        if (k < 0) continue;
        const { id, ab } = list[k];
        const t = await this.targetFor(ab);
        if (t !== null) return { kind:'ab', who:a, ab:id, target:t };
      }
      if (cmd === 'Combo'){
        const o = combos.map(({ c, ok })=>({ label:c.name, right:`${c.mp.ste}+${c.mp.riki} MP`, disabled:!ok, desc:c.desc }));
        this.menuOpen = true;
        const k = await choose('Combo Ste + Riki', o, { x:4, y:8, w:210 });
        this.menuOpen = false;
        if (k < 0) continue;
        const { id, c } = combos[k];
        const t = c.target === 'enemies' ? 'all' : await this.pickTarget(this.alive(this.enemies));
        if (t) return { kind:'combo', who:a, combo:id, target:t };
      }
      if (cmd === 'Oggetti'){
        const inv = Object.entries(G.s.items).filter(([id, n])=>n > 0 && ['heal','mp','full','revive','cure'].includes(ITEMS[id]?.type));
        if (!inv.length){ await this.show('Non hai oggetti utilizzabili.', 40); this.msg = null; continue; }
        this.menuOpen = true;
        const k = await choose('Oggetti', inv.map(([id, n])=>({ label:ITEMS[id].name, right:'x' + n, desc:ITEMS[id].desc })), { x:4, y:8, w:200, rows:6 });
        this.menuOpen = false;
        if (k < 0) continue;
        const item = inv[k][0];
        const t = await this.pickTarget(this.allies, this.allies.indexOf(a));
        if (t) return { kind:'item', who:a, item, target:t };
      }
      if (cmd === 'Difendi') return { kind:'defend', who:a };
      if (cmd === 'Fuga') return { kind:'flee', who:a };
    }
  }
  async targetFor(ab){
    if (ab.target === 'enemies' || ab.target === 'allies') return 'all';
    if (ab.target === 'self') return 'self';
    if (ab.target === 'ally'){
      const list = ab.type === 'revive' ? this.allies.filter(u=>u.hp <= 0) : this.alive(this.allies);
      if (!list.length){ await this.show('Nessun bersaglio.', 30); this.msg = null; return null; }
      return await this.pickTarget(list);
    }
    return await this.pickTarget(this.alive(this.enemies));
  }

  // ---------- azioni ----------
  async doAbility(u, abId, target){
    const ab = abId === 'attacco' ? { ...ABILITIES.attacco, name:'Attacca' } : ABILITIES[abId];
    if (u.ally && ab.mp) u.mp -= ab.mp;
    if (ab.limit) u.limitUsed = true;
    if (abId !== 'attacco') await this.show(`${u.name}: ${ab.name}`, 20);
    const foes = u.ally ? this.enemies : this.allies, friends = u.ally ? this.allies : this.enemies;
    if (ab.type === 'phys' || ab.type === 'mag' || ab.type === 'steal' || ab.type === 'status'){
      let targets = ab.target === 'enemies' || ab.target === 'enemy' && target === 'all' ? this.alive(foes) : [target];
      targets = targets.map(t=>t && t.hp > 0 ? t : this.alive(foes)[0]).filter(Boolean);
      targets = [...new Set(targets)];
      if (ab.type === 'mag' || ab.type === 'status'){ Audio.sfx('magic'); await this.anim(u, u.ally ? 'cast' : 'act', 16); this.flash = ab.limit ? 10 : 4; }
      else await this.anim(u, 'act', 12);
      for (const t of targets){
        const [x, y] = this.center(t);
        if (ab.type === 'status'){
          this.fx.push({ kind:'burst', x, y, color:ELEM_COL[ab.element] || '#fff', t:0, dur:24 });
          if (Math.random() < ab.status.chance && !t.def?.boss || (t.def?.boss && Math.random() < ab.status.chance * 0.3)){ t.status = ab.status.id; t.sleepT = 3; this.pop(t, STATUS_NAMES[ab.status.id], '#c8a0ff'); }
          else this.pop(t, 'Mancato', '#c8c8c8');
          continue;
        }
        if (ab.type === 'steal'){
          const gold = Math.round((t.def?.gold || 10) * rand(0.6, 1.2));
          G.s.gold += gold; this.pop(t, `+${gold} m`, '#f8d048');
          if (Math.random() < 0.35){ const it = Math.random() < 0.5 ? 'pozione' : 'etere'; G.s.items[it] = (G.s.items[it] || 0) + 1; Toast.show(`${u.name} ruba: ${ITEMS[it].name}`); }
          Audio.sfx('ok'); continue;
        }
        let total = 0, anyCrit = false, em = 1;
        for (let h = 0; h < (ab.hits || 1); h++){ const r = damage(u, t, ab); total += r.dmg; anyCrit ||= r.crit; em = r.em; }
        this.fx.push({ kind: ab.type === 'phys' ? 'slash' : 'burst', x, y, color:ELEM_COL[ab.element] || '#fff', t:0, dur:20 });
        await this.hurt(t, total, anyCrit, em);
        if (ab.status && t.hp > 0 && Math.random() < ab.status.chance){ t.status = ab.status.id; t.sleepT = 3; this.pop(t, STATUS_NAMES[ab.status.id], '#c8a0ff'); }
      }
    } else if (ab.type === 'heal' || ab.type === 'healall'){
      Audio.sfx('heal'); await this.anim(u, 'cast', 14);
      const list = ab.type === 'healall' ? (ab.revive ? friends : this.alive(friends)) : [target];
      for (const t of list){
        if (!t) continue;
        if (t.hp <= 0){ if (!ab.revive) continue; t.status = null; }
        const amt = Math.round(ab.power + u.st.mag * 1.5);
        this.heal(t, amt);
      }
      await waitFrames(20);
    } else if (ab.type === 'revive'){
      Audio.sfx('heal'); await this.anim(u, 'cast', 14);
      if (target && target.hp <= 0){ target.hp = Math.round(target.st.hp * ab.power); target.status = null; this.pop(target, 'Rianimato!', '#78f8a8'); const [x, y] = this.center(target); this.fx.push({ kind:'heal', x, y, color:'#fff8a0', t:0, dur:30 }); }
      await waitFrames(20);
    } else if (ab.type === 'buff'){
      Audio.sfx('buff'); await this.anim(u, 'cast', 14);
      for (const t of this.alive(friends)){ t.buffs[ab.buff.stat] = { mult:ab.buff.mult, turns:ab.buff.turns }; this.pop(t, ab.buff.stat === 'atk' ? 'ATK su' : 'DEF su', '#78d8f8'); }
      await waitFrames(20);
    }
    this.msg = null;
  }
  async hurt(t, dmg, crit, em=1){
    t.hp = Math.max(0, t.hp - dmg);
    Audio.sfx(crit ? 'crit' : 'hit');
    this.pop(t, dmg, t.ally ? '#ff9090' : crit ? '#f8d048' : '#ffffff', crit);
    if (em > 1) this.pop(t, 'Debole!', '#78f8f8');
    if (em < 1) this.pop(t, 'Resiste', '#c0c0c0');
    if (t.ally) this.shake = 8;
    if (t.status === 'sonno' && t.hp > 0){ t.status = null; }
    await this.anim(t, 'hit', 16);
    if (t.hp <= 0){
      if (!t.ally){ t.dying = 30; Audio.sfx('hit'); }
      t.status = null; t.buffs = {};
    }
  }
  heal(t, amt){
    const max = t.st.hp ?? t.maxhp;
    t.hp = Math.min(max, t.hp + amt);
    this.pop(t, '+' + amt, '#78f8a8');
    const [x, y] = this.center(t);
    this.fx.push({ kind:'heal', x, y, color:'#a0ffc0', t:0, dur:30 });
  }
  async doCombo(u, id, target){
    const c = COMBOS[id];
    const ste = this.allies.find(a=>a.id === 'ste'), riki = this.allies.find(a=>a.id === 'riki');
    if (!ste || !riki || ste.hp <= 0 || riki.hp <= 0 || ste.mp < c.mp.ste || riki.mp < c.mp.riki){ await this.show('La combo non riesce!', 30); this.msg = null; return; }
    ste.mp -= c.mp.ste; riki.mp -= c.mp.riki;
    await this.show(`Combo! ${c.name}`, 24);
    Audio.sfx('magic'); ste.anim = 'cast'; await waitFrames(12); riki.anim = 'act'; await waitFrames(12); ste.anim = riki.anim = null;
    this.flash = 8;
    const targets = target === 'all' ? this.alive(this.enemies) : [target.hp > 0 ? target : this.alive(this.enemies)[0]].filter(Boolean);
    for (const t of targets){
      let total = 0, anyCrit = false, em = 1;
      for (let h = 0; h < (c.hits || 1); h++){
        // metà magia di Ste, metà lama di Riki
        const m = damage(ste, t, { type:'mag', power:c.power * 0.6, element:c.element });
        const p = damage(riki, t, { type:'phys', power:c.power * 0.6, element:c.element, crit:c.crit });
        total += m.dmg + p.dmg; anyCrit ||= p.crit; em = m.em;
      }
      const [x, y] = this.center(t);
      this.fx.push({ kind:'slash', x, y, color:ELEM_COL[c.element], t:0, dur:22 }, { kind:'burst', x, y, color:ELEM_COL[c.element], t:0, dur:26 });
      await this.hurt(t, total, anyCrit, em);
    }
    this.msg = null;
  }
  async doItem(u, id, t){
    const it = ITEMS[id];
    G.s.items[id]--;
    await this.show(`${u.name} usa ${it.name}`, 16);
    if (it.type === 'revive'){ if (t.hp <= 0){ t.hp = Math.round(t.st.hp * it.power); this.pop(t, 'Rianimato!', '#78f8a8'); Audio.sfx('heal'); } else this.pop(t, 'Nessun effetto', '#ccc'); }
    else if (t.hp <= 0) this.pop(t, 'Nessun effetto', '#ccc');
    else if (it.type === 'heal'){ Audio.sfx('heal'); this.heal(t, it.power); }
    else if (it.type === 'mp'){ Audio.sfx('heal'); t.mp = Math.min(t.st.mp, t.mp + it.power); this.pop(t, '+' + it.power + ' MP', '#78c8f8'); }
    else if (it.type === 'full'){ Audio.sfx('heal'); t.hp = t.st.hp; t.mp = t.st.mp; this.pop(t, 'Pieno!', '#78f8a8'); }
    else if (it.type === 'cure'){ if (t.status === it.status){ t.status = null; this.pop(t, 'Guarito', '#78f8a8'); } else this.pop(t, 'Nessun effetto', '#ccc'); }
    await waitFrames(28); this.msg = null;
  }
  async enemyTurn(e){
    let moves = e.def.moves;
    if (e.phase === 2) moves = e.def.phase2.moves;
    const tot = moves.reduce((a, m)=>a + (m.w || 1), 0);
    let r = Math.random() * tot, mv = moves[0];
    for (const m of moves){ r -= m.w || 1; if (r <= 0){ mv = m; break; } }
    const al = this.alive(this.allies);
    if (!al.length) return;
    // preferisce chi è già ferito, un po'
    const target = Math.random() < 0.3 ? al.reduce((a, b)=>a.hp / a.st.hp < b.hp / b.st.hp ? a : b) : al[Math.floor(Math.random() * al.length)];
    await this.show(`${e.name}: ${mv.name}`, 22);
    await this.anim(e, 'act', 10);
    const targets = mv.target === 'enemies' ? al : [target];
    if (mv.type === 'status'){
      for (const t of targets){ if (Math.random() < mv.status.chance){ t.status = mv.status.id; t.sleepT = 2; this.pop(t, STATUS_NAMES[mv.status.id], '#c8a0ff'); } else this.pop(t, 'Mancato', '#ccc'); }
      await waitFrames(24);
    } else {
      if (mv.type === 'mag'){ Audio.sfx('magic'); this.flash = 3; }
      for (const t of targets){
        const { dmg, crit } = damage(e, t, mv);
        const [x, y] = this.center(t);
        this.fx.push({ kind: mv.type === 'phys' ? 'slash' : 'burst', x, y, color:ELEM_COL[mv.element] || '#fff', t:0, dur:20 });
        await this.hurt(t, dmg, crit);
        if (mv.status && t.hp > 0 && Math.random() < mv.status.chance){ t.status = mv.status.id; t.sleepT = 2; this.pop(t, STATUS_NAMES[mv.status.id], '#c8a0ff'); }
      }
    }
    this.msg = null;
  }

  // ---------- ciclo della battaglia ----------
  async run(){
    await waitFrames(10);
    const intro = this.enemies.length === 1 ? `Appare ${this.enemies[0].name}!` : `Appaiono ${this.enemies.length} nemici!`;
    await this.show(intro, 50); this.msg = null;
    this.round = 0;
    for (;;){
      this.round++;
      // comandi
      const acts = [];
      const ready = this.allies.filter(a=>a.hp > 0 && a.status !== 'sonno');
      let i = 0, fled = false;
      while (i < ready.length){
        const a = ready[i];
        if (acts.some(x=>x.kind === 'combo') && (a.id === 'ste' || a.id === 'riki')){ i++; continue; }   // la combo usa il turno di tutti e due
        this.active = a;
        const cmd = await this.command(a);
        if (cmd === 'back'){ if (acts.length){ const last = acts.pop(); i = ready.indexOf(last.who); } continue; }
        if (cmd.kind === 'flee'){
          this.active = null;
          const ok = Math.random() < 0.65;
          await this.show(ok ? 'La squadra se la dà a gambe!' : 'Non riuscite a fuggire!', 40); this.msg = null;
          if (ok) return 'flee';
          acts.length = 0; fled = true; break;
        }
        acts.push(cmd); i++;
      }
      this.active = null;
      for (const a of this.allies) if (!acts.some(x=>x.who === a && x.kind === 'defend')) a.defend = false; else a.defend = true;
      // ordine per velocità
      const order = [
        ...acts.map(x=>({ ...x, spd:x.who.st.spd * rand(0.85, 1.15) + (x.kind === 'defend' ? 99 : 0) })),
        ...this.alive(this.enemies).map(e=>({ kind:'enemy', who:e, spd:e.st.spd * rand(0.85, 1.15) })),
      ].sort((a, b)=>b.spd - a.spd);
      for (const x of order){
        const u = x.who;
        if (u.hp <= 0) continue;
        if (u.status === 'sonno'){ if (--u.sleepT <= 0){ u.status = null; this.pop(u, 'Sveglio!', '#fff'); } else { this.pop(u, 'Dorme...', '#90c8ff'); await waitFrames(20); continue; } }
        if (x.kind === 'enemy') await this.enemyTurn(u);
        else if (x.kind === 'ab') await this.doAbility(u, x.ab, x.target === 'self' ? u : x.target);
        else if (x.kind === 'combo') await this.doCombo(u, x.combo, x.target);
        else if (x.kind === 'item') await this.doItem(u, x.item, x.target);
        else if (x.kind === 'defend'){ this.pop(u, 'Difesa', '#a0d8ff'); await waitFrames(14); }
        // Eterna scatenata sotto metà vita
        for (const e of this.enemies){
          if (e.def.phase2 && e.phase === 1 && e.hp > 0 && e.hp < e.maxhp / 2){
            e.phase = 2; e.name = e.def.phase2.name; e.img = monsterCanvas(e.def, e.def.phase2.pal); this.flash = 10; this.shake = 20;
            await this.show('La clessidra si capovolge: Eterna si scatena!', 60); this.msg = null;
          }
        }
        if (!this.alive(this.enemies).length) return 'win';
        if (!this.alive(this.allies).length) return 'lose';
      }
      // fine turno: veleno e potenziamenti
      for (const u of [...this.allies, ...this.enemies]){
        if (u.hp <= 0) continue;
        if (u.status === 'veleno'){ const d = Math.max(1, Math.round((u.st.hp ?? u.maxhp) / 14)); u.hp = Math.max(1, u.hp - d); this.pop(u, d, '#d090f8'); }
        for (const k of Object.keys(u.buffs)) if (--u.buffs[k].turns <= 0) delete u.buffs[k];
      }
      await waitFrames(10);
    }
  }
  sync(){
    for (const a of this.allies){ a.cs.hp = Math.max(0, a.hp); a.cs.mp = Math.max(0, a.mp); }
  }
  async rewards(){
    const s = G.s;
    const exp = this.enemies.reduce((a, e)=>a + (e.def.exp || 0), 0), gold = this.enemies.reduce((a, e)=>a + (e.def.gold || 0), 0);
    s.gold += gold;
    Audio.jingle('victory');
    const lines = [`Vittoria! +${exp} EXP, +${gold} monete.`];
    for (const e of this.enemies) for (const q of registerKill(s, e.id)) Toast.show(`${q.name}: ${q.count}/${q.need}`);
    // in battaglia esperienza piena, a chi aspetta in riserva metà
    for (const id of [...s.party, ...s.reserve]){
      const cs = s.chars[id];
      if (cs.hp <= 0 && s.party.includes(id)){ cs.hp = 1; }
      const r = gainExp(cs, s.party.includes(id) ? exp : Math.floor(exp / 2));
      if (r.levels) lines.push(`${CHARACTERS[id].name} sale al livello ${cs.level}!`);
      for (const ab of r.learned) lines.push(`${CHARACTERS[id].name} impara ${ABILITIES[ab].name}!`);
    }
    await say(lines.map(l=>['', l]));
  }
}

async function gameOver(){
  Audio.stop(); Audio.jingle('over');
  return choose('La squadra è stata sconfitta...', [
    { label:'Riprova la battaglia', desc:'Ricomincia lo scontro con la squadra com’era prima di cominciare.' },
    { label:'Torna al titolo', desc:'Torna al menu iniziale: puoi riprendere dall’ultimo salvataggio.' },
  ], { cancel:false, x:80, y:60, w:160 });
}

// avvia una battaglia; con la sconfitta si può riprovare dallo stato di prima
export async function battle(ids, opt={}){
  const snap = clone(G.s);
  for (;;){
    Audio.sfx('encounter');
    await Game.fadeOut();
    const prevMusic = Audio.current;
    const sc = new BattleScene(ids, opt);
    Game.push(sc);
    Audio.play(opt.boss ? 'boss' : 'battle');
    await Game.fadeIn();
    let r;
    try { r = await sc.run(); } catch (e){ console.error(e); r = 'flee'; }
    sc.sync();
    if (r === 'win') await sc.rewards();
    if (r === 'lose'){
      const c = await gameOver();
      await Game.fadeOut(); Game.pop(sc);
      if (c === 0){ G.s = clone(snap); await Game.fadeIn(); continue; }
      const { TitleScene } = await import('./title.js');
      Game.replace(new TitleScene()); await Game.fadeIn();
      throw new Error('abort');
    }
    await Game.fadeOut(); Game.pop(sc);
    if (prevMusic) Audio.play(prevMusic, true);
    await Game.fadeIn();
    return r;
  }
}
