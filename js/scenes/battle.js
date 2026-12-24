// Battaglia a turni: mostri a sinistra, squadra a destra, comandi e stato in basso.
// Formula del danno, critici, combo Ste + Riki, mosse Limite e stati come nell'originale; in più:
// linea dei turni per velocità, colpi e parate a tempo (tasto A quando l'anello si chiude), guardia
// dei nemici da rompere con le debolezze, contrattacchi, modalità automatica e avanti veloce.
import { Game, VW, VH, say, choose, text, box, bar, font, cursor, waitFrames, waitUntil, Toast } from '../engine/core.js';
import { Input } from '../engine/input.js';
import { Audio } from '../engine/audio.js';
import { BattleView } from '../gfx/battle3d.js';
import { Gfx } from '../gfx/gfx.js';
import { Opt } from '../engine/options.js';
import { heroPortrait } from '../gfx/portraits.js';
import { G, statsOf, knownAbilities, gainExp, clone, loadSave } from '../engine/state.js';
import { CHARACTERS } from '../data/characters.js';
import { ABILITIES, COMBOS, STATUS_NAMES } from '../data/abilities.js';
import { MONSTERS } from '../data/monsters.js';
import { ITEMS } from '../data/items.js';
import { registerKill } from '../data/quests.js';

const rand = (a, b)=>a + Math.random() * (b - a);
// i boss hanno il doppio della vita dell'originale: senza la barra ATB i turni passano più in fretta
const BOSS_HP = 3.4, BOSS_DMG = 1.7, BOSS_PACE = 0.5;   // vita, colpi e frequenza dei turni: misurati con battaglie simulate
// finestre del tempismo, in fotogrammi attorno all'impatto
const PERFECT = 4, GOOD = 10;
const TIMING = { perfect:{ mult:1.5, label:'Perfetto!', color:'#ffe070' }, good:{ mult:1.22, label:'Bene!', color:'#9ff0ff' } };
const ELEM_COL = { fuoco:'#ff7030', ghiaccio:'#90e0ff', tuono:'#f8f060', vento:'#a0f0b0', terra:'#c09060', acqua:'#4090f0', sacro:'#fff4b0', oscurita:'#9050c0', neutro:'#ffffff' };
const ELEM_NAME = { fuoco:'Fuoco', ghiaccio:'Ghiaccio', tuono:'Tuono', vento:'Vento', terra:'Terra', acqua:'Acqua', sacro:'Sacro', oscurita:'Oscurità', neutro:'Neutro' };

// sfondi: cielo, orizzonte e terreno per zona o per luogo del boss
const BG = {
  varese:{ sky:['#78b8f8', '#c8e8ff'], far:'#5a9850', ground:['#88c858', '#6aa840'], plat:'#5a9838' },
  vedano:{ sky:['#88c0e8', '#d8f0e8'], far:'#3c7840', ground:['#78b050', '#5a9040'], plat:'#487830' },
  castiglione:{ sky:['#c8a8d0', '#f8e0c8'], far:'#907868', ground:['#c8b090', '#a89070'], plat:'#988060' },
  jerago:{ sky:['#f8a868', '#f8e0a0'], far:'#806050', ground:['#a8a058', '#888040'], plat:'#706830' },
  gallarate:{ sky:['#c89a98', '#f0dcc0'], far:'#78685a', ground:['#a8a878', '#888858'], plat:'#706848' },
  samarate:{ sky:['#a0a8b8', '#e0e0e0'], far:'#686878', ground:['#a8a8a0', '#888880'], plat:'#707070' },
  sacromonte:{ sky:['#302058', '#a060a0'], far:'#402848', ground:['#706080', '#504060'], plat:'#403050', stars:true },
  vedano_in:{ sky:['#383040', '#585060'], far:'#282028', ground:['#686060', '#504848'], plat:'#403838', indoor:true },
};
const BG_OF_MAP = { vedano:'vedano_in', castiglione:'castiglione', jerago:'jerago', cotonificio:'gallarate', samarate:'samarate', sacromonte:'sacromonte' };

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
  if (user.def?.boss) dmg *= BOSS_DMG;
  if (t.defend) dmg *= 0.5;
  if (t.broken) dmg *= 1.5;
  return { dmg:Math.max(1, Math.round(dmg)), crit, em };
}

export class BattleScene {
  constructor(ids, opt){
    this.opt = opt;
    this.t = 0; this.fx = []; this.pops = []; this.msg = null; this.flash = 0; this.shake = 0;
    const s = G.s;
    this.bgKey = opt.boss && BG_OF_MAP[opt.bg] ? BG_OF_MAP[opt.bg] : BG[opt.bg] ? opt.bg : 'varese';
    this.allies = s.party.map((id, i)=>{
      const cs = s.chars[id];
      return { ally:true, id, name:CHARACTERS[id].name, cs, st:statsOf(cs), hp:cs.hp, mp:cs.mp, buffs:{}, status:null, slot:i, limitUsed:false, anim:null };
    });
    this.enemies = ids.map((id, i)=>{
      const d = MONSTERS[id];
      const hp = Math.round(d.hp * (d.boss ? BOSS_HP : 1));
      return { ally:false, id, def:d, name:d.name, hp, maxhp:hp, st:{ atk:d.atk, def:d.def, mag:d.mag, spr:d.spr, spd:d.spd, crit:0 }, buffs:{}, status:null, slot:i, img:{ width:60, height:60 }, anim:null, phase:1, guard:d.boss ? 8 : 3, maxguard:d.boss ? 8 : 3, broken:false };
    });
    // nomi doppi: Lupo A, Lupo B
    const count = {};
    for (const e of this.enemies) count[e.name] = (count[e.name] || 0) + 1;
    const seen = {};
    for (const e of this.enemies) if (count[e.name] > 1){ seen[e.name] = (seen[e.name] || 0) + 1; e.name += ' ' + 'ABC'[seen[e.name] - 1]; }
    this.layout();
    this.auto = false; this.ring = null; this.turn = 0;
    // chi parte in vantaggio (attacco alle spalle sulla mappa) apre la battaglia
    for (const u of [...this.allies, ...this.enemies]) u.av = this.delay(u) * rand(0.75, 1.05) * (opt.advantage === u.ally ? 0.25 : 1);
  }
  // ---------- linea dei turni: chi è più veloce torna prima ----------
  delay(u){ return 100 / Math.sqrt(Math.max(1, u.st.spd)) * (u.def?.boss ? BOSS_PACE : 1); }
  order(n=8){
    const L = this.alive([...this.allies, ...this.enemies]).map(u=>({ u, av:u.av })), out = [];
    while (out.length < n && L.length){ L.sort((a, b)=>a.av - b.av); out.push(L[0].u); L[0].av += this.delay(L[0].u); }
    return out;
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
  update(){
    this.t++;
    if (this.targeting) this.updateTargeting();
    else {
      if (Input.hit('start')) this.toggleAuto();
      this.updateRing();
    }
    // B tenuto premuto durante le azioni: avanti veloce; un colpo perfetto rallenta il tempo per un istante
    if (this.slowmo > 0) this.slowmo--;
    Gfx.timeScale = this.slowmo > 0 ? 0.35 : Input.held.b && !this.targeting && !this.ring ? 2.5 : this.auto ? 1.5 : 1;
  }
  bgUpdate(){ this.t++; Gfx.timeScale = 1; }
  enter(){ document.body.classList.add('battle'); }
  toggleAuto(){ this.auto = !this.auto; Audio.sfx(this.auto ? 'ok' : 'cancel'); }
  // ---------- tempismo ----------
  // un anello si stringe sul bersaglio: A al momento giusto rafforza il colpo o para quello nemico
  startRing(units, hit, guard){ this.ring = { units, t:0, hit, guard, q:null, done:false, after:0 }; }
  updateRing(){
    const r = this.ring; if (!r) return;
    if (r.done){ if (++r.after > 18) this.ring = null; return; }
    r.t++;
    const d = Math.abs(r.t - r.hit);
    if (this.auto || Opt.assist){ if (r.t === r.hit){ r.q = 'good'; r.done = true; } }
    else if (Input.hit('a') || Input.tap){ r.q = d <= PERFECT ? 'perfect' : d <= GOOD ? 'good' : null; r.done = true; if (r.q){ Audio.sfx(r.q === 'perfect' ? 'perfect' : 'good'); Input.rumble(r.q === 'perfect' ? 60 : 25, r.q === 'perfect' ? 0.8 : 0.4); } }
    if (!r.done && r.t > r.hit + 5) r.done = true;
  }
  async ringResult(){
    const r = this.ring; if (!r) return null;
    await waitUntil(()=>r.done || r.t >= r.hit + 5);
    if (r.q === 'perfect') this.slowmo = 7;
    return r.q;
  }

  // ---------- 3D ----------
  // the stage is rendered by BattleView, which also writes every fighter's UI position back
  get view(){ return this._view ||= new BattleView(this, this.bgKey); }
  exit(){ this._view?.dispose(); Gfx.timeScale = 1; document.body.classList.remove('battle'); }
  ui(c){
    this.drawOrder(c); this.drawRing(c);
    for (const f of this.fx) f.t++;
    this.fx = this.fx.filter(f=>f.t < f.dur);
    if (this.flash > 0){ c.fillStyle = `rgba(255,255,255,${this.flash / 14})`; c.fillRect(-400, -400, VW + 800, VH + 800); this.flash--; }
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
      const w = Math.min(64, e.img.width), x = e.x + (e.img.width - w) / 2, y = Math.max(22, e.y - 4);
      text(c, e.name, x + w / 2, y - 9, { size:6, align:'center' });
      // la barra perde subito il colpo e poi «insegue» in rosso
      e.lag = Math.max(e.hp, (e.lag ?? e.hp) - e.maxhp * 0.008);
      if (e.lag > e.hp){ bar(c, x, y, w, 2.5, e.lag / e.maxhp, '#c03040'); c.save(); c.beginPath(); c.rect(x - 1, y - 1, w * e.hp / e.maxhp + 1, 5); c.clip(); }
      bar(c, x, y, w, 2.5, e.hp / e.maxhp, e.hp / e.maxhp < 0.3 ? '#f84848' : '#f8b838', e.lag > e.hp ? 'rgba(0,0,0,0)' : undefined);
      if (e.lag > e.hp) c.restore();
      this.drawGuard(c, e, x + w / 2, y + 7);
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
    if (!this.menuOpen){ box(c, 4, 124, 100, 54); text(c, this.opt.boss ? 'Boss!' : 'Battaglia', 12, 131, { size:7, color:'#f8d048' }); text(c, `Turno ${Math.max(1, this.turn)}`, 12, 142, { size:7, color:'#c8d0f0' }); text(c, this.auto ? 'AUTO attivo' : 'B: veloce', 12, 154, { size:6.5, color:this.auto ? '#8af0c0' : '#98a4d0' }); text(c, 'Menu: auto sì/no', 12, 164, { size:6, color:'#8890b8' }); }
    if (this.msg){
      c.font = font(8, 700);
      const w = Math.min(VW - 20, c.measureText(this.msg).width + 20);
      box(c, (VW - w) / 2, 4, w, 16, { top:'#202848', bottom:'#101828' });
      text(c, this.msg, VW / 2, 8, { align:'center', weight:700 });
    }
    if (this.cut){
      const k = this.cut; k.t++;
      const a = Math.min(1, k.t / 8, (64 - k.t) / 8), y = 40, h = 62;
      c.save(); c.globalAlpha = Math.max(0, a);
      c.fillStyle = 'rgba(4,4,16,0.55)'; c.fillRect(-400, -400, VW + 800, VH + 800);
      const col = CHARACTERS[k.u.id].color, g = c.createLinearGradient(0, 0, VW, 0); g.addColorStop(0, col); g.addColorStop(1, '#140c30');
      c.beginPath(); c.moveTo(-200, y + 8); c.lineTo(VW + 200, y - 10); c.lineTo(VW + 200, y + h - 8); c.lineTo(-200, y + h + 10); c.closePath(); c.fillStyle = g; c.fill(); c.clip();
      c.strokeStyle = 'rgba(255,255,255,0.35)'; c.lineWidth = 0.8;
      for (let i = 0; i < 26; i++){ const yy = y - 6 + (i * 37 % 74), xx = VW - ((k.t * (9 + i % 5) + i * 53) % (VW + 160)); c.beginPath(); c.moveTo(xx, yy); c.lineTo(xx + 50 + i % 4 * 20, yy - 2); c.stroke(); }
      const px = 24 + Math.min(1, k.t / 10) * 16 + k.t * 0.15; c.drawImage(heroPortrait(k.u.id), px, y - 10, 82, 82);
      c.restore(); c.globalAlpha = Math.max(0, a);
      text(c, 'LIMITE', 134 - k.t * 0.1, y + 13, { size:8, weight:900, color:'#ffe070' });
      text(c, k.name, 134 - k.t * 0.1, y + 25, { size:14, weight:900 });
      c.globalAlpha = 1;
    }
    if (this.targeting){
      const t = this.targeting.list[this.targeting.sel];
      if (t){
        const tx = t.ally ? t.x - 8 : t.x + t.img.width / 2 - 3, ty = t.ally ? t.y + 20 : t.y - 8;
        c.save(); c.translate(tx, ty); if (!t.ally) c.rotate(Math.PI / 2); cursor(c, 0, -3.5); c.restore();
        if (t.ally) text(c, t.name, VW / 2, 24, { align:'center', size:7, color:'#f8d048' });
      }
    }
  }

  // guardia (rombi) e debolezze: si scoprono provando gli elementi
  drawGuard(c, e, cx, y){
    if (e.broken){ text(c, 'ROTTURA', cx, y - 2.5, { size:6, weight:900, align:'center', color:Math.floor(this.t / 6) % 2 ? '#ffd040' : '#ff8040' }); return; }
    const weak = e.def.weak || [], known = G.s.known?.[e.id] || [], n = e.maxguard, W = n * 4.6 + (weak.length ? weak.length * 6 + 3 : 0);
    let x = cx - W / 2 + 2;
    for (let i = 0; i < n; i++, x += 4.6){
      c.beginPath(); c.moveTo(x, y - 2.1); c.lineTo(x + 2.1, y); c.lineTo(x, y + 2.1); c.lineTo(x - 2.1, y); c.closePath();
      c.fillStyle = i < e.guard ? '#9fd8ff' : 'rgba(10,14,34,0.65)'; c.fill(); c.strokeStyle = 'rgba(10,14,40,0.8)'; c.lineWidth = 0.5; c.stroke();
    }
    x += 2.5;
    for (const el of weak){
      const k = known.includes(el);
      c.beginPath(); c.arc(x, y, 2.5, 0, Math.PI * 2); c.fillStyle = k ? ELEM_COL[el] : 'rgba(20,24,50,0.8)'; c.fill(); c.strokeStyle = k ? '#fff' : 'rgba(255,255,255,0.4)'; c.lineWidth = 0.5; c.stroke();
      if (!k) text(c, '?', x, y - 2.3, { size:4.5, align:'center', color:'#c8d0f0', shadow:false });
      x += 6;
    }
  }
  drawOrder(c){
    if (this.over) return;
    const L = this.order(8), sz = 15, x = VW - 21;
    L.forEach((u, i)=>{
      const s = i ? sz : sz + 3, y = 6 + (i ? 4 : 0) + i * 14.2, xx = x + (i ? 0 : -3);
      if (y > 112) return;
      c.globalAlpha = i ? 0.92 - i * 0.06 : 1;
      c.save(); c.beginPath(); c.roundRect(xx, y, s, s - 2, 4); c.clip();
      c.fillStyle = u.ally ? '#26407a' : '#7a2638'; c.fillRect(xx, y, s, s);
      if (u.ally) c.drawImage(heroPortrait(u.id), xx, y, s, s);
      else { c.fillStyle = u.def.pal?.a || '#c06060'; c.beginPath(); c.arc(xx + s / 2, y + s / 2 - 0.5, s * 0.32, 0, 7); c.fill(); text(c, u.name.match(/ ([ABC])$/)?.[1] || u.name[0], xx + s / 2, y + s / 2 - 4.6, { size:7, weight:900, align:'center' }); }
      c.restore();
      c.strokeStyle = i ? (u.ally ? 'rgba(150,200,255,0.8)' : 'rgba(255,140,150,0.85)') : '#ffd860'; c.lineWidth = i ? 0.6 : 1.1;
      c.beginPath(); c.roundRect(xx, y, s, s - 2, 4); c.stroke();
    });
    c.globalAlpha = 1;
  }
  drawRing(c){
    const r = this.ring; if (!r) return;
    const k = Math.min(1, r.t / r.hit), R0 = 9;
    for (const u of r.units){
      if (u.hp <= 0 && !r.done) continue;
      const [x, y] = this.center(u);
      if (r.done){
        if (!r.q) continue;
        const a = 1 - r.after / 18, T = TIMING[r.q];
        c.globalAlpha = a; c.strokeStyle = T.color; c.lineWidth = 2.4 * a + 0.3;
        c.beginPath(); c.arc(x, y, R0 + r.after * 1.5, 0, Math.PI * 2); c.stroke(); c.globalAlpha = 1;
        continue;
      }
      const col = r.guard ? '#80d0ff' : '#ffe070';
      c.globalAlpha = Math.min(1, r.t / 6);
      c.fillStyle = 'rgba(8,10,28,0.35)'; c.beginPath(); c.arc(x, y, R0, 0, Math.PI * 2); c.fill();
      c.strokeStyle = '#ffffff'; c.lineWidth = 1.3; c.beginPath(); c.arc(x, y, R0, 0, Math.PI * 2); c.stroke();
      const near = Math.abs(r.t - r.hit) <= PERFECT;
      c.strokeStyle = near ? '#ffffff' : col; c.lineWidth = near ? 2.4 : 1.6; c.beginPath(); c.arc(x, y, R0 + (1 - k) * 24, 0, Math.PI * 2); c.stroke();
      text(c, 'A', x, y - 4.6, { size:8.5, weight:900, align:'center', color:near ? '#fff' : col });
      c.globalAlpha = 1;
    }
  }

  // ---------- strumenti ----------
  pop(u, str, color='#fff', big=false, dy=0){
    const x = u.ally ? u.x + 16 : u.x + u.img.width / 2, y = u.ally ? u.y + 4 : u.y + u.img.height * 0.3;
    // i numeri dello stesso istante si impilano invece di coprirsi
    const over = this.pops.filter(p=>p.t < 14 && p.u === u).length;
    this.pops.push({ u, x:u.ally ? x : Math.min(VW - 60, x + u.img.width * 0.3), y:Math.max(38, y + (u.ally ? dy : 0)) - over * 9, str:String(str), color, big, t:0 });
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
    // a tap picks the nearest target; tapping it again confirms
    const tap = Game.tapUI(); let ok = false;
    if (tap && list.length && list[0].hp !== undefined){
      let bd = 34, bi = -1; list.forEach((u, i)=>{ const [x, y] = this.center(u), d = Math.hypot(x - tap.x, y - tap.y); if (d < bd){ bd = d; bi = i; } });
      if (bi >= 0){ ok = bi === tg.sel; if (!ok) Audio.sfx('cursor'); tg.sel = bi; }
    } else if (tap) ok = true;
    if (Input.hit('a') || ok){ Audio.sfx('ok'); this.targeting = null; Input.consume(); tg.res(list[tg.sel]); }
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
      const r = await choose(null, opts, { x:4, y:124, w:100, rows:4, cancel:true, menuKey:true });
      this.menuOpen = false;
      if (r === -2){ this.toggleAuto(); return this.autoCommand(a); }
      if (r < 0) continue;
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
      u.tgt = targets[0];
      const harm = ab.type === 'phys' || ab.type === 'mag';
      let q = null;
      if (ab.limit) await this.cutIn(u, ab);
      if (ab.type === 'mag' || ab.type === 'status'){
        if (harm) this.startRing(targets, 42, false);
        Audio.sfx('magic'); u.anim = 'cast'; await waitFrames(30);
        if (harm) this.view.projectile(u, targets, ab.element);
        await waitFrames(harm ? 10 : 2);
        q = harm ? await this.ringResult() : null; u.anim = null; this.flash = ab.limit ? 10 : 3;
      } else if (harm){
        this.startRing(targets, 42, false); await waitFrames(16);
        Audio.sfx('swing'); u.anim = 'act'; await waitFrames(24); q = await this.ringResult(); u.anim = null;
      } else await this.anim(u, 'act', 24);
      if (q) this.pop(targets[0], TIMING[q].label, TIMING[q].color, q === 'perfect', -14);
      const T = q ? TIMING[q].mult : 1;
      for (const t of targets){
        const [x, y] = this.center(t);
        if (ab.type === 'status'){
          this.fx.push({ kind:'burst', x, y, u:t, color:ELEM_COL[ab.element] || '#fff', t:0, dur:24 });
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
        this.fx.push({ kind: ab.type === 'phys' ? 'slash' : 'burst', x, y, u:t, el:ab.element, big:ab.power >= 55 || ab.limit, color:ELEM_COL[ab.element] || '#fff', t:0, dur:20 });
        await this.hurt(t, Math.round(total * T), anyCrit, em);
        await this.pressure(t, ab.element, em, q);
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
      if (target && target.hp <= 0){ target.hp = Math.round(target.st.hp * ab.power); target.status = null; this.pop(target, 'Rianimato!', '#78f8a8'); const [x, y] = this.center(target); this.fx.push({ kind:'heal', x, y, u:target, color:'#fff8a0', t:0, dur:30 }); }
      await waitFrames(20);
    } else if (ab.type === 'buff'){
      Audio.sfx('buff'); await this.anim(u, 'cast', 14);
      for (const t of this.alive(friends)){ t.buffs[ab.buff.stat] = { mult:ab.buff.mult, turns:ab.buff.turns }; this.pop(t, ab.buff.stat === 'atk' ? 'ATK su' : 'DEF su', '#78d8f8'); }
      await waitFrames(20);
    }
    this.msg = null;
  }
  // la guardia cala con le debolezze e con i colpi perfetti; a zero il nemico salta il turno
  async pressure(t, el, em, q){
    if (t.ally || t.hp <= 0 || t.broken) return;
    if (em > 1){ const k = (G.s.known ||= {})[t.id] ||= []; if (!k.includes(el)) k.push(el); }
    const n = (em > 1 ? 2 : 0) + (q === 'perfect' ? 1 : 0);
    if (!n) return;
    t.guard = Math.max(0, t.guard - n);
    if (t.guard > 0) return;
    t.broken = true; t.av += this.delay(t) * (t.def.boss ? 0.7 : 1);
    Audio.sfx('break'); this.flash = 6; this.shake = 14; this.view.breakFx(t); Input.rumble(160, 1);
    this.pop(t, 'ROTTURA!', '#ffb040', true, -8); this.slowmo = 10;
    await waitFrames(16);
  }
  // le mosse Limite si annunciano con il ritratto a tutto schermo
  async cutIn(u, ab){ this.cut = { u, name:ab.name.replace('LIMITE: ', ''), t:0 }; Audio.sfx('limit'); await waitFrames(58); this.cut = null; }
  async hurt(t, dmg, crit, em=1, guarded=false){
    t.hp = Math.max(0, t.hp - dmg);
    Audio.sfx(crit ? 'crit' : 'hit');
    this.pop(t, dmg, t.ally ? '#ff9090' : crit ? '#f8d048' : '#ffffff', crit);
    if (em > 1) this.pop(t, 'Debole!', '#78f8f8');
    if (em < 1) this.pop(t, 'Resiste', '#c0c0c0');
    if (t.ally && !guarded){ this.shake = 8; Input.rumble(70, 0.6); }
    t.crit = crit;
    if (t.status === 'sonno' && t.hp > 0){ t.status = null; }
    await this.anim(t, 'hit', 16);
    if (t.hp <= 0){
      if (!t.ally){ t.dying = 0; Audio.sfx('hit'); }
      t.status = null; t.buffs = {};
    }
  }
  heal(t, amt){
    const max = t.st.hp ?? t.maxhp;
    t.hp = Math.min(max, t.hp + amt);
    this.pop(t, '+' + amt, '#78f8a8');
    const [x, y] = this.center(t);
    this.fx.push({ kind:'heal', x, y, u:t, color:'#a0ffc0', t:0, dur:30 });
  }
  async doCombo(u, id, target){
    const c = COMBOS[id];
    const ste = this.allies.find(a=>a.id === 'ste'), riki = this.allies.find(a=>a.id === 'riki');
    if (!ste || !riki || ste.hp <= 0 || riki.hp <= 0 || ste.mp < c.mp.ste || riki.mp < c.mp.riki){ await this.show('La combo non riesce!', 30); this.msg = null; return; }
    ste.mp -= c.mp.ste; riki.mp -= c.mp.riki;
    // la combo spende anche il turno del compagno
    const mate = u === ste ? riki : ste; mate.av += this.delay(mate) * 0.8;
    await this.show(`Combo! ${c.name}`, 24);
    this.startRing(target === 'all' ? this.alive(this.enemies) : [target], 40, false); Audio.sfx('magic'); riki.tgt = target === 'all' ? this.alive(this.enemies)[0] : target; ste.anim = 'cast'; await waitFrames(16); riki.anim = 'act'; await waitFrames(24); const q = await this.ringResult(); ste.anim = riki.anim = null;
    this.flash = 8; const T = q ? TIMING[q].mult : 1;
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
      this.fx.push({ kind:'slash', x, y, u:t, color:ELEM_COL[c.element], t:0, dur:22 }, { kind:'burst', x, y, u:t, el:c.element, big:true, color:ELEM_COL[c.element], t:0, dur:26 });
      if (q) this.pop(t, TIMING[q].label, TIMING[q].color, false, -14);
      await this.hurt(t, Math.round(total * T), anyCrit, em); await this.pressure(t, c.element, em, q);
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
    e.tgt = mv.type === 'phys' && mv.target !== 'enemies' ? target : null;
    const targets = mv.target === 'enemies' ? al : [target];
    let q = null;
    if (mv.type === 'status') await this.anim(e, 'act', e.tgt ? 22 : 14);
    else {
      // i ritmi cambiano: alcuni colpi arrivano in ritardo, per non parare a memoria
      const lead = 16 + Math.floor(Math.random() * 3) * 9;
      this.startRing(targets, lead + 24, true); await waitFrames(lead);
      Audio.sfx('swing'); e.anim = 'act'; await waitFrames(e.tgt ? 22 : 14);
      if (!e.tgt){ this.view.projectile(e, targets, mv.element); await waitFrames(8); }
      q = await this.ringResult(); e.anim = null;
    }
    if (mv.type === 'status'){
      for (const t of targets){ if (Math.random() < mv.status.chance){ t.status = mv.status.id; t.sleepT = 2; this.pop(t, STATUS_NAMES[mv.status.id], '#c8a0ff'); } else this.pop(t, 'Mancato', '#ccc'); }
      await waitFrames(24);
    } else {
      if (mv.type === 'mag'){ Audio.sfx('magic'); this.flash = 3; }
      for (const t of targets){
        const { dmg, crit } = damage(e, t, mv);
        const [x, y] = this.center(t);
        this.fx.push({ kind: mv.type === 'phys' ? 'slash' : 'burst', x, y, u:t, el:mv.element, color:ELEM_COL[mv.element] || '#fff', t:0, dur:20 });
        const k = q === 'perfect' ? 0.15 : q === 'good' ? 0.55 : 1;
        if (q) this.pop(t, q === 'perfect' ? 'Parata perfetta!' : 'Parata!', q === 'perfect' ? '#ffe070' : '#80d0ff', false, -12);
        if (q) this.view.guardFx(t, q === 'perfect');
        await this.hurt(t, Math.max(1, Math.round(dmg * k)), crit && !q, 1, !!q);
        if (mv.status && !q && t.hp > 0 && Math.random() < mv.status.chance){ t.status = mv.status.id; t.sleepT = 2; this.pop(t, STATUS_NAMES[mv.status.id], '#c8a0ff'); }
      }
      // parata perfetta su un colpo ravvicinato: si risponde subito
      if (q === 'perfect' && e.tgt && target.hp > 0 && e.hp > 0){
        await waitFrames(6); this.pop(target, 'Contrattacco!', '#ffe070');
        target.tgt = e; await this.anim(target, 'act', 24);
        const [x, y] = this.center(e), r = damage(target, e, { type:'phys', power:6, element:'neutro' });
        this.fx.push({ kind:'slash', x, y, u:e, color:'#fff0b0', t:0, dur:20 });
        await this.hurt(e, r.dmg, r.crit, r.em); await this.pressure(e, 'neutro', 1, 'good');
      }
    }
    this.msg = null;
  }

  // ---------- ciclo della battaglia ----------
  async run(){
    await waitFrames(10);
    const intro = this.enemies.length === 1 ? `Appare ${this.enemies[0].name}!` : `Appaiono ${this.enemies.length} nemici!`;
    await this.show(intro, 50); this.msg = null;
    if (this.opt.advantage === true){ await this.show('Attacco a sorpresa! La squadra apre le danze.', 44); for (const e of this.enemies) e.guard = Math.max(1, e.guard - 1); }
    else if (this.opt.advantage === false) await this.show('Vi hanno colti alle spalle!', 44);
    this.msg = null;
    this.tutorial();
    for (;;){
      // il prossimo sulla linea dei turni
      const all = this.alive([...this.allies, ...this.enemies]);
      const u = all.reduce((a, b)=>b.av < a.av ? b : a), dt = u.av;
      for (const x of all) x.av -= dt;
      u.av = this.delay(u); this.turn++;
      if (u.defend) u.defend = false;
      if (u.broken){ u.broken = false; u.guard = u.maxguard; }
      if (u.status === 'sonno'){ if (--u.sleepT <= 0){ u.status = null; this.pop(u, 'Sveglio!', '#fff'); } else { this.pop(u, 'Dorme...', '#90c8ff'); await waitFrames(24); continue; } }
      if (!u.ally) await this.enemyTurn(u);
      else {
        this.active = u;
        const x = this.auto ? this.autoCommand(u) : await this.command(u);
        this.active = null;
        if (x.kind === 'flee'){
          const ok = Math.random() < 0.7;
          await this.show(ok ? 'La squadra se la dà a gambe!' : 'Non riuscite a fuggire!', 40); this.msg = null;
          if (ok) return 'flee';
        }
        else if (x.kind === 'ab') await this.doAbility(u, x.ab, x.target === 'self' ? u : x.target);
        else if (x.kind === 'combo') await this.doCombo(u, x.combo, x.target);
        else if (x.kind === 'item') await this.doItem(u, x.item, x.target);
        else if (x.kind === 'defend'){
          // chi si difende torna prima e riprende fiato
          u.defend = true; u.av *= 0.7;
          const mp = Math.max(2, Math.round(u.st.mp * 0.08)); u.mp = Math.min(u.st.mp, u.mp + mp);
          this.pop(u, `Difesa  +${mp} MP`, '#a0d8ff'); Audio.sfx('buff'); await waitFrames(18);
        }
      }
      // Eterna scatenata sotto metà vita
      for (const e of this.enemies){
        if (e.def.phase2 && e.phase === 1 && e.hp > 0 && e.hp < e.maxhp / 2){
          e.phase = 2; e.name = e.def.phase2.name; e.guard = e.maxguard; e.broken = false; this.flash = 10; this.shake = 20; Input.rumble(300, 1);
          await this.show('La clessidra si capovolge: Eterna si scatena!', 60); this.msg = null;
        }
      }
      // veleno e potenziamenti scorrono con il turno di ciascuno
      if (u.hp > 0){
        if (u.status === 'veleno'){ const d = Math.max(1, Math.round((u.st.hp ?? u.maxhp) / 14)); u.hp = Math.max(1, u.hp - d); this.pop(u, d, '#d090f8'); }
        for (const k of Object.keys(u.buffs)) if (--u.buffs[k].turns < 0) delete u.buffs[k];
      }
      if (!this.alive(this.enemies).length) return 'win';
      if (!this.alive(this.allies).length) return 'lose';
      await waitFrames(6);
    }
  }
  // la prima volta due righe spiegano il tempismo, senza fermare il gioco
  tutorial(){
    if (G.s.flags.tut_battle) return;
    G.s.flags.tut_battle = true;
    Toast.show('Premi A quando l’anello si chiude: colpi più forti e parate!', 420);
    Toast.show('Le debolezze rompono la guardia (rombi azzurri).', 420);
  }
  // scelte della modalità automatica: curare chi sta male, sfruttare le debolezze, risparmiare MP
  autoCommand(a){
    const foes = this.alive(this.enemies), mates = this.alive(this.allies);
    const list = knownAbilities(a.cs).map(id=>({ id, ab:ABILITIES[id] })).filter(({ ab })=>ab.mp <= a.mp);
    const lim = CHARACTERS[a.id].limit;
    const hurt = mates.filter(u=>u.hp < u.st.hp * 0.4).sort((x, y)=>x.hp / x.st.hp - y.hp / y.st.hp);
    if (!a.limitUsed && a.hp < a.st.hp * 0.3) return { kind:'ab', who:a, ab:lim, target:ABILITIES[lim].target === 'enemy' ? foes[0] : 'all' };
    if (hurt.length){
      const h = list.filter(({ ab })=>ab.type === (hurt.length > 1 ? 'healall' : 'heal')).pop() || list.filter(({ ab })=>ab.type === 'heal' || ab.type === 'healall').pop();
      if (h) return { kind:'ab', who:a, ab:h.id, target:h.ab.target === 'ally' ? hurt[0] : 'all' };
      if (G.s.items.pozione > 0 && hurt[0].hp < hurt[0].st.hp * 0.3) return { kind:'item', who:a, item:'pozione', target:hurt[0] };
    }
    const score = (ab, t)=>((ab.type === 'phys' ? a.st.atk : a.st.mag) * 2.2 + (ab.power || 0) * 1.8 * (ab.hits || 1)) * elemMult(t, ab.element) * (ab.target === 'enemies' ? foes.length * 0.8 : 1) - (ab.mp / Math.max(1, a.mp)) * (this.opt.boss ? 25 : 70);
    let best = { v:-1e9 };
    for (const { id, ab } of [{ id:'attacco', ab:ABILITIES.attacco }, ...list.filter(({ ab })=>ab.type === 'phys' || ab.type === 'mag')])
      for (const t of foes){ const v = score(ab, t) + (1 - t.hp / t.maxhp) * 15; if (v > best.v) best = { v, id, ab, t }; }
    return { kind:'ab', who:a, ab:best.id, target:best.ab.target === 'enemies' ? 'all' : best.t };
  }
  sync(){
    for (const a of this.allies){ a.cs.hp = Math.max(0, a.hp); a.cs.mp = Math.max(0, a.mp); }
  }
  async rewards(){
    this.over = true;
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
      sc.over = true;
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
