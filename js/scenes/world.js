// Esplorazione: movimento libero in ogni direzione su una mappa a caselle, la squadra che segue chi guida
// (Ste, o Vero nel capitolo della mappa) sulla sua scia, NPC, porte, forzieri, negozi, locande, nemici visibili nell'erba alta, minimappa,
// salvataggio automatico e la freccia che indica la prossima meta.
import { Game, VW, VH, say, choose, Toast, text, box, font, waitFrames, TITLE_FONT } from '../engine/core.js';
import { Input } from '../engine/input.js';
import { Audio } from '../engine/audio.js';
import { T, BLOCKED } from '../engine/tiles.js';
import { WorldView } from '../gfx/world3d.js';
import { Gfx } from '../gfx/gfx.js';
import { G, hasFlags, addCharacter, setAway, comeBack, fullHeal, sigilliCount, saveGame } from '../engine/state.js';
import { MAPS } from '../data/maps.js';
import { NPCS, EVENTS, nextGoal, goalEvent, goalName } from '../data/story.js';
import { ITEMS, INN_PRICES } from '../data/items.js';
import { EQUIP } from '../data/equipment.js';
import { QUESTS, questState, questAccept, questReadyToComplete } from '../data/quests.js';
import { battle } from './battle.js';
import { Foes } from './foes.js';
import { Opt } from '../engine/options.js';
import { MenuScene } from './menu.js';
import { ShopScene } from './shop.js';
import { mapScene } from './mappa.js';
import { testimoniScene, weddingScene, endingScene, Campfire } from './cutscenes.js';

for (const [id, m] of Object.entries(MAPS)) m.id = id;
const ANG = [Math.PI / 2, -Math.PI / 2, Math.PI, 0];   // giù, su, sinistra, destra
const dirOf = a=>{ const x = Math.cos(a), y = Math.sin(a); return Math.abs(y) >= Math.abs(x) ? (y > 0 ? 0 : 1) : x < 0 ? 2 : 3; };
const R = 0.27 * T, GAP = 12.5;   // ingombro di Ste e distanza tra i compagni in fila
// a trigger or an NPC may exist only while its flags say so
const active = t=>(!t.if || hasFlags(G.s, t.if)) && !(t.hideFlag && G.s.flags[t.hideFlag]) && !(t.showFlag && !G.s.flags[t.showFlag]);
const TOWN_OF_MAP = id=>id.replace(/^(casa|negozio|locanda|chiesa)_/, '').replace(/\d+$/, '');

export class WorldScene {
  constructor(){
    this.busy = false; this.banner = null; this.grace = 0; this.lastTrig = null; this.t = 0;
    this.load(G.s.map, G.s.x, G.s.y, G.s.dir || 0);
    // a new quality preset changes lights and shadows: rebuild the 3D view
    Gfx.onQuality = ()=>this.rebuildView();
  }
  rebuildView(){ this.view?.dispose(); this.view = new WorldView(this.map, this); }
  exit(){ this.view?.dispose(); }
  get map(){ return MAPS[G.s.map]; }
  load(id, x, y, dir){
    const s = G.s;
    s.map = id; s.x = x; s.y = y; s.dir = dir;
    (s.visited ||= {})[id] = true;
    this.p = { x, y, px:x * T, py:y * T, dir, a:ANG[dir] ?? ANG[0], moving:false, run:false, v:0 };
    // la squadra in fila dietro a Ste, tutta sullo stesso punto all'arrivo
    this.trail = []; this.followers = s.party.slice(1).map(id=>this.follower(id));
    this.npcs = (this.map.triggers || []).filter(t=>t.type === 'npc' || t.type === 'quest').map(t=>({ ...t, dir:t.face || 0 }));
    this.goal = this.goalTarget();
    this.foes = new Foes(this); this.focus = null; this.mini = null;
    this.rebuildView();
    this.banner = { name:this.map.name, t:150 };
    this.grace = 4; this.lastTrig = x + ',' + y;
    Audio.play(this.map.music === 'dungeon' ? 'dungeon' : this.map.music === 'world' ? 'world' : 'town');
    // eventi all'ingresso (l'introduzione all'Accademia)
    for (const [eid, ev] of Object.entries(EVENTS)){
      if (ev.map === id && ev.when === 'enter' && hasFlags(s, ev.if)) setTimeout(()=>this.runEvent(eid), 50);
    }
  }
  refreshParty(){
    const s = G.s;
    const old = new Map(this.followers.map(f=>[f.id, f]));
    this.followers = s.party.slice(1).map(id=>old.get(id) || this.follower(id));
  }
  follower(id){ return { id, px:this.p.px, py:this.p.py, a:this.p.a }; }
  tile(x, y){ const r = this.map.tiles[y]; return r ? r[x] : undefined; }
  trigAt(x, y, types){ return (this.map.triggers || []).find(t=>t.x === x && t.y === y && (!types || types.includes(t.type)) && active(t)); }
  shown(n){ return active(n); }
  npcAt(x, y){ return this.npcs.find(n=>n.x === x && n.y === y && active(n)); }
  chestAt(x, y){ return (this.map.triggers || []).find(t=>t.type === 'chest' && t.x === x && t.y === y); }
  passable(x, y){
    const ch = this.tile(x, y);
    if (ch === undefined || BLOCKED.has(ch)) return false;
    if (this.npcAt(x, y) || this.chestAt(x, y) || this.trigAt(x, y, ['solid'])) return false;
    return true;
  }

  update(){
    this.t++;
    if (this.banner && this.banner.t > 0) this.banner.t--;
    if (this.t % 10 === 0) this.goal = this.goalTarget();
    this.updateNpcs();
    if (this.busy) return;
    if (Input.hit('start')){ Audio.sfx('ok'); this.p.moving = false; Game.push(new MenuScene(this)); return; }
    this.focus = this.nearby();
    const tap = this.focus && Game.tapUI(), at = tap && this.view.toUI(this.focus.o.x, 1, this.focus.o.y, Game);
    if (this.focus && (Input.hit('a') || (tap && Math.hypot(tap.x - at.x, tap.y - at.y) < 34))){ this.p.moving = false; this.interact(); return; }
    this.move();
    if (this.busy) return;
    const foe = this.grace > 0 ? (this.grace--, null) : this.foes.update();
    if (foe) this.encounter(foe);
  }
  // ---------- movimento libero ----------
  solid(px, py){
    for (const [x, y] of [[px - R, py - R], [px + R, py - R], [px - R, py + R], [px + R, py + R]]) if (!this.passable(Math.round(x / T), Math.round(y / T))) return true;
    return false;
  }
  move(){
    const p = this.p, ax = Input.axis();
    if (this.release){ if (ax.len < 0.2) this.release = false; else { p.moving = false; p.v = 0; return; } }   // appena respinti da una porta
    const go = ax.len > 0.15;
    p.run = go && !!G.s.items.scarpe && (ax.analog ? ax.len > 0.9 || Input.held.b : Input.held.b);
    const top = go ? (p.run ? 2.05 : ax.analog ? 0.45 + 0.75 * Math.min(1, ax.len / 0.9) : 1.2) : 0;
    p.v += (top - p.v) * (go ? 0.25 : 0.4);
    if (go){ const a = Math.atan2(ax.y, ax.x); let d = a - p.a; d = Math.atan2(Math.sin(d), Math.cos(d)); p.a += d * 0.35; p.dir = dirOf(a); p.vx = ax.x / ax.len; p.vy = ax.y / ax.len; }
    p.moving = go || p.v > 0.12;
    if (!p.moving){ p.v = 0; return; }
    const ox = p.px, oy = p.py, dx = p.vx * p.v, dy = p.vy * p.v;
    const okX = !dx || !this.solid(p.px + dx, p.py); if (okX) p.px += dx;
    const okY = !dy || !this.solid(p.px, p.py + dy); if (okY) p.py += dy;
    // contro uno spigolo si scivola verso il varco invece di fermarsi
    const cx = Math.round(p.px / T), cy = Math.round(p.py / T), k = Math.min(1, p.v);
    if (!okX && Math.abs(dx) > Math.abs(dy) && this.passable(cx + Math.sign(dx), cy)){ const n = p.py + Math.sign(cy * T - p.py) * Math.min(k, Math.abs(cy * T - p.py)); if (!this.solid(p.px, n)) p.py = n; }
    if (!okY && Math.abs(dy) > Math.abs(dx) && this.passable(cx, cy + Math.sign(dy))){ const n = p.px + Math.sign(cx * T - p.px) * Math.min(k, Math.abs(cx * T - p.px)); if (!this.solid(n, p.py)) p.px = n; }
    const step = Math.hypot(p.px - ox, p.py - oy);
    if (step < 0.05){ if (go && this.t % 24 === 0 && !this.focus) Audio.sfx('bump'); p.moving = false; return; }
    // passi: suono e polvere nella vista 3D
    p.dist = (p.dist || 0) + step;
    if (p.dist > (p.run ? 15 : 11)){ p.dist = 0; p.foot = (p.foot || 0) + 1; Audio.sfx(this.tile(p.x, p.y) === ',' || this.tile(p.x, p.y) === '.' ? 'grass' : 'step'); }
    // i compagni ripercorrono la scia di Ste
    this.trail.unshift({ x:p.px, y:p.py, d:step }); if (this.trail.length > 160) this.trail.length = 160;
    let acc = 0, i = 0;
    this.followers.forEach((f, n)=>{
      const want = (n + 1) * GAP;
      while (i < this.trail.length - 1 && acc + this.trail[i].d < want) acc += this.trail[i++].d;
      const q = this.trail[i], fx = q.x - f.px, fy = q.y - f.py;
      if (Math.hypot(fx, fy) > 0.15){ f.a = Math.atan2(fy, fx); f.px += fx * 0.5; f.py += fy * 0.5; }
    });
    const nx = Math.round(p.px / T), ny = Math.round(p.py / T);
    if (nx !== p.x || ny !== p.y){
      p.fx = p.x; p.fy = p.y; p.x = nx; p.y = ny;
      G.s.x = nx; G.s.y = ny; G.s.dir = p.dir; G.s.steps++;
      this.arrive();
    }
  }
  updateNpcs(){
    if (this.t % 90 !== 0) return;
    for (const n of this.npcs) if (!n.face && Math.random() < 0.3) n.dir = Math.floor(Math.random() * 4);
  }

  // ---------- caselle con effetti ----------
  async arrive(){
    const p = this.p, key = p.x + ',' + p.y;
    const trig = this.trigAt(p.x, p.y, ['portal', 'door_event', 'event', 'shop', 'inn', 'heal']);
    if (trig && key !== this.lastTrig){
      this.lastTrig = key;
      if (trig.type === 'portal') return this.portal(trig);
      if (trig.type === 'door_event' || trig.type === 'event') return this.doorEvent(trig);
      if (trig.type === 'shop') return this.lock(async ()=>{ await new Promise(r=>Game.push(new ShopScene(trig.shop, r))); });
      if (trig.type === 'inn') return this.inn(trig);
      if (trig.type === 'heal') return this.lock(async ()=>{ fullHeal(); Audio.sfx('heal'); await say(trig.msg || 'Una luce calda vi avvolge. La squadra è di nuovo in forze.'); });
    }
    if (!trig) this.lastTrig = null;
  }
  zoneAt(x, y){
    const m = this.map;
    if (m.zone) return m.zone;
    const r = (m.zones || []).find(z=>x >= z.x && x < z.x + z.w && y >= z.y && y < z.y + z.h);
    return r?.zone;
  }
  async lock(fn){
    this.busy = true; this.p.moving = false; this.p.v = 0;
    try { await fn(); if (Game.scenes.includes(this)) saveGame(true); }
    catch (e){ if (e?.message !== 'abort') console.error(e); }
    finally { this.busy = false; Input.consume(); }
  }
  bounce(){
    // torna sulla casella da cui si è arrivati (per non rientrare subito nella porta)
    const p = this.p;
    if (p.fx === undefined) return;
    this.lastTrig = p.fx + ',' + p.fy;
    p.x = p.fx; p.y = p.fy; p.px = p.x * T; p.py = p.y * T; p.a += Math.PI; p.dir = dirOf(p.a); p.v = 0; this.release = true;
    this.trail = []; for (const f of this.followers){ f.px = p.px; f.py = p.py; }
    G.s.x = p.x; G.s.y = p.y;
  }
  portal(t){
    return this.lock(async ()=>{
      const s = G.s;
      if (t.needSigilli && (sigilliCount(s) < t.needSigilli || !s.flags.testimoni_ok)){
        await say(t.lockedMsg + (sigilliCount(s) >= t.needSigilli ? '' : ` (${sigilliCount(s)}/4)`));
        this.bounce(); return;
      }
      if (t.needFlag && !s.flags[t.needFlag]){ await say(t.lockedMsg); this.bounce(); return; }
      Audio.sfx('door');
      await Game.fadeOut();
      this.load(t.to.map, t.to.x, t.to.y, this.p.dir);
      await Game.fadeIn();
    });
  }
  // a journey on the map of Ste and Gnagno, aboard Vero's tow truck
  travel(to){
    return this.lock(async ()=>{
      Audio.sfx('motor');
      await Game.fadeOut(); await waitFrames(50);
      this.load(to.map, to.x, to.y, 1);
      await Game.fadeIn();
    });
  }
  doorEvent(t){
    return this.lock(async ()=>{
      const ev = EVENTS[t.event];
      if (!ev) return;
      if (ev.need && !G.s.flags[ev.need]){ await say(ev.lockedMsg); this.bounce(); return; }
      if (!hasFlags(G.s, ev.if)){ if (ev.doneSteps) await this.steps(ev.doneSteps); if (t.type === 'door_event') this.bounce(); return; }
      await this.steps(ev.steps);
      if (t.type === 'door_event') this.bounce();
    });
  }
  runEvent(id){ return this.lock(()=>this.steps(EVENTS[id].steps)); }
  async steps(list){
    const s = G.s;
    for (const st of list){
      if (st.d) await say(st.d);
      if (st.flag) s.flags[st.flag] = true;
      if (st.join){ addCharacter(st.join); this.refreshParty(); }
      if (st.item){ s.items[st.item] = (s.items[st.item] || 0) + (st.qty || 1); Audio.sfx('chest'); Toast.show(`Ottenuto: ${ITEMS[st.item].name}`); }
      if (st.heal) fullHeal();
      if (st.away){ setAway(st.away, st.lead); this.refreshParty(); }
      if (st.back){ comeBack(); this.refreshParty(); }
      if (st.quiz) await this.quizStep(st.quiz);
      if (st.pc) await mapScene(st.pc);
      if (st.battle){
        const r = await battle([st.battle], { boss:true, bg:G.s.map });
        if (r !== 'win') throw new Error('abort');
      }
      if (st.scene === 'falo'){ await Game.fadeOut(); Game.push(new Campfire()); Audio.play('title', true); await Game.fadeIn(); }
      if (st.endScene){ await Game.fadeOut(); const sc = Game.scenes.find(x=>x instanceof Campfire); if (sc) Game.pop(sc); Audio.play('town', true); await Game.fadeIn(); }
      if (st.ask === 'testimoni') await testimoniScene();
      if (st.warp){ await Game.fadeOut(); this.load(st.warp.map, st.warp.x, st.warp.y, st.warp.dir || 1); await Game.fadeIn(); }
      if (st.wedding) await weddingScene();
      if (st.ending){
        await endingScene();
        // dopo i titoli si riparte dal sagrato della chiesa di Daverio, a tempo libero
        this.load('daverio', 19, 6, 0);
        saveGame();
        Toast.show('Partita salvata. Il tempo scorre: buona esplorazione!');
      }
    }
  }
  // a question that comes back until the right answer: every other one gets its own reply
  async quizStep(q){
    let left = q.options.map((o, i)=>({ ...o, i }));
    for (;;){
      const r = await choose(q.q, left.map(o=>o.label), { cancel:false, x:VW / 2 - 90, y:40, w:180 });
      const o = left[r];
      await say(o.reply);
      if (o.i === q.ok) return;
      left = left.filter(x=>x !== o);
    }
  }
  async encounter(foe){
    Input.rumble(120, 0.8);
    await this.lock(async ()=>{
      const r = await battle(foe.ids, { bg:foe.zone, advantage:foe.adv });
      if (r === 'win') this.foes.remove(foe);
      this.foes.calm();
    });
    this.grace = 50;
  }
  inn(t){
    return this.lock(async ()=>{
      const price = INN_PRICES[t.town] || 20;
      const r = await choose(`Locanda: una notte costa ${price} monete.`, [{ label:'Riposare', right:`${price} m` }, 'No, grazie'], { y:60 });
      if (r !== 0) return;
      if (G.s.gold < price){ await say([['Oste', 'Mi dispiace, ragazzi: senza monete niente zuppa e niente letto.']]); return; }
      G.s.gold -= price;
      await Game.fadeOut(); Audio.jingle('inn'); fullHeal(); await waitFrames(90); await Game.fadeIn();
      await say([['Oste', 'Buongiorno! ...O buonasera. Con il tempo fermo non si capisce più. Siete in forze, questo è certo.']]);
      const sv = await choose('Vuoi salvare la partita?', ['Salva', 'Non ora'], { y:70 });
      if (sv === 0){ saveGame(); Toast.show('Partita salvata.'); }
    });
  }

  // ---------- tasto A ----------
  // chi o cosa si può usare da qui: il più vicino davanti a Ste (o quasi accanto)
  nearby(){
    const p = this.p, px = p.px / T, py = p.py / T; let best = null, bv = 1e9;
    const see = (o, kind)=>{
      const dx = o.x - px, dy = o.y - py, d = Math.hypot(dx, dy);
      let max = 1.45;
      if (d > max && d < 2.35){ const mx = Math.round(px + dx / 2), my = Math.round(py + dy / 2); if (this.tile(mx, my) === 'K') max = 2.35; }   // attraverso il bancone
      if (d > max) return;
      const f = Math.cos(Math.atan2(dy, dx) - p.a);
      if (f < (d < 1.15 ? -0.2 : 0.35)) return;
      const v = d - f * 0.6; if (v < bv){ bv = v; best = { o, kind }; }
    };
    for (const n of this.npcs) if (active(n)) see(n, 'npc');
    for (const t of this.map.triggers || []) if (t.type === 'chest' && !G.s.chests[t.id]) see(t, 'chest');
    return best;
  }
  interact(){
    const { o, kind } = this.focus, p = this.p, a = Math.atan2(o.y - p.py / T, o.x - p.px / T);
    p.a = a; p.dir = dirOf(a);
    if (kind === 'chest') return this.lock(()=>this.openChest(o));
    o.dir = dirOf(a + Math.PI);
    return this.lock(()=>o.type === 'quest' ? this.quest(o.quest) : this.talk(o.npc));
  }
  async talk(id){
    const v = (NPCS[id] || []).find(v=>hasFlags(G.s, v.if));
    if (!v) return;
    await say(v.lines.map(l=>[v.name, l]));
  }
  async quest(id){
    const s = G.s, q = QUESTS[id], st = questState(s, id);
    if (!st){
      await say(q.offer);
      const r = await choose(q.name, ['Accetta la missione', 'Non ora'], { y:70 });
      if (r === 0){ questAccept(s, id); await say(q.accepted); Toast.show(`Nuova missione: ${q.name}`); }
      return;
    }
    if (st.done) return say(q.after);
    if (!questReadyToComplete(s, id)) return say(q.progress);
    await say(q.complete);
    if (q.kind === 'item') s.items[q.item] = Math.max(0, (s.items[q.item] || 0) - q.need);
    st.done = true;
    s.gold += q.reward.gold || 0;
    if (q.reward.item){ const bag = EQUIP[q.reward.item] ? s.gear : s.items; bag[q.reward.item] = (bag[q.reward.item] || 0) + (q.reward.qty || 1); }
    Audio.jingle('victory');
    await say(`Missione completata! +${q.reward.gold || 0} monete${q.reward.item ? `, ${(ITEMS[q.reward.item] || EQUIP[q.reward.item]).name} x${q.reward.qty || 1}` : ''}.`);
  }
  async openChest(ch){
    const s = G.s;
    if (s.chests[ch.id]) return say('Il forziere è vuoto.');
    s.chests[ch.id] = true;
    s.items[ch.item] = (s.items[ch.item] || 0) + (ch.qty || 1);
    Audio.sfx('chest');
    await say(`Hai trovato: ${ITEMS[ch.item].name}${ch.qty > 1 ? ' x' + ch.qty : ''}!`);
  }

  // ---------- meta: percorso tra le mappe fino al prossimo evento ----------
  goalTarget(){
    const s = G.s, goal = nextGoal(s.flags);
    if (!goal) return null;
    const here = s.map;
    const targetMap = goal;
    if (here === targetMap){
      if (goal === 'accademia') return this.npcs.find(n=>n.npc === 'rettore_cid');
      return (this.map.triggers || []).find(t=>(t.type === 'door_event' || t.type === 'event') && t.event === goalEvent(s.flags) && active(t));
    }
    // ricerca in ampiezza sulle porte
    const prev = new Map([[here, null]]), q = [here];
    while (q.length){
      const m = q.shift();
      if (m === targetMap) break;
      for (const t of MAPS[m].triggers || []){
        if (t.type !== 'portal' || prev.has(t.to.map)) continue;
        prev.set(t.to.map, { from:m, t }); q.push(t.to.map);
      }
    }
    if (!prev.has(targetMap)) return null;
    let m = targetMap, step = prev.get(m);
    while (step && step.from !== here){ m = step.from; step = prev.get(m); }
    return step?.t || null;
  }

  // ---------- interfaccia (the 3D view draws the world) ----------
  ui(c){
    const s = G.s;
    // freccia verso la meta quando è fuori schermo
    if (this.goal && !this.busy && this.view){
      const gp = this.view.toUI(this.goal.x, 1.2, this.goal.y, Game);
      const gx = gp.x, gy = gp.y;
      if (gx < 0 || gx > VW || gy < 0 || gy > VH || gp.behind){
        const pp = this.view.toUI(this.p.px / T, 0.8, this.p.py / T, Game);
        const a = Math.atan2(gy - pp.y, gx - pp.x);
        const ex = Math.max(14, Math.min(VW - 14, VW / 2 + Math.cos(a) * 150)), ey = Math.max(26, Math.min(VH - 14, VH / 2 + Math.sin(a) * 75));
        c.save(); c.translate(ex, ey); c.rotate(a);
        c.shadowColor = 'rgba(255,80,130,0.9)'; c.shadowBlur = 6;
        c.fillStyle = 'rgba(255,90,130,0.92)'; c.strokeStyle = 'rgba(255,255,255,0.9)'; c.lineWidth = 0.8;
        c.beginPath(); c.moveTo(8, 0); c.lineTo(-5, -6); c.lineTo(-2, 0); c.lineTo(-5, 6); c.closePath(); c.fill(); c.stroke();
        c.restore();
      }
    }
    // cartello col nome del luogo
    if (this.banner && this.banner.t > 0 && !this.busy){
      // cinematic location card: serif title between two fading rules
      const k = Math.min(1, this.banner.t / 30, (150 - this.banner.t) / 20 + 0.001);
      c.globalAlpha = Math.max(0, k);
      text(c, this.banner.name.toUpperCase(), VW / 2, 22, { size:12, weight:800, align:'center', family:TITLE_FONT, color:'#fff4dc' });
      c.font = font(12, 800, TITLE_FONT);
      const w = c.measureText(this.banner.name.toUpperCase()).width / 2 + 10;
      for (const sx of [-1, 1]){
        const g = c.createLinearGradient(VW / 2 + sx * w, 0, VW / 2 + sx * (w + 50), 0);
        g.addColorStop(0, 'rgba(255,230,180,0.85)'); g.addColorStop(1, 'rgba(255,230,180,0)');
        c.fillStyle = g; c.fillRect(Math.min(VW / 2 + sx * w, VW / 2 + sx * (w + 50)), 29, 50, 0.7);
      }
      c.globalAlpha = 1;
    }
    // meta corrente, in piccolo
    const g = nextGoal(s.flags);
    if (g && !this.busy && (!this.banner || this.banner.t <= 0)){
      const label = `Meta: ${goalName(s.flags)}`;
      c.font = font(7, 800);
      const w = c.measureText(label).width + 16;
      box(c, 5, 5, w, 12, { r:6, alpha:0.6 });
      c.fillStyle = '#ff6a90'; c.beginPath(); c.arc(11, 11, 2, 0, Math.PI * 2); c.fill();
      text(c, label, 15, 7.3, { size:7, weight:800, color:'#ffe8c0' });
    }
    if (!this.busy){
      this.drawMini(c);
      if (this.focus){
        const f = this.focus, q = this.view.toUI(f.o.x, f.kind === 'npc' ? 1.75 : 1.05, f.o.y, Game), lab = f.kind === 'npc' ? 'Parla' : 'Apri';
        c.font = font(7, 800); const w = c.measureText(lab).width + 20, y = q.y - 13 + Math.sin(this.t / 12) * 0.8;
        box(c, q.x - w / 2, y, w, 12, { r:6, alpha:0.8 });
        c.fillStyle = '#d84a62'; c.beginPath(); c.arc(q.x - w / 2 + 7, y + 6, 4.2, 0, Math.PI * 2); c.fill();
        text(c, 'A', q.x - w / 2 + 7, y + 2.6, { size:6, weight:900, align:'center' }); text(c, lab, q.x - w / 2 + 14, y + 2.3, { size:7, weight:800 });
      }
      for (const f of this.foes.list) if (f.state === 'alert' || f.state === 'chase'){
        const q = this.view.toUI(f.x, 1.7, f.y, Game); text(c, f.scared ? '…' : '!', q.x, q.y - 12, { size:f.state === 'alert' ? 14 : 9, weight:900, align:'center', color:f.scared ? '#c8d8ff' : '#ff5a4a' });
      }
    }
    Toast.draw(c);
  }
  // ---------- minimappa: disegnata una volta per mappa, poi si sposta sotto Ste ----------
  drawMini(c){
    const m = this.map; if (!Opt.minimap || m.indoor || m.tiles[0].length < 16) return;
    const Z = 2.2, H = m.tiles.length, W = m.tiles[0].length;
    if (!this.mini){
      const K = 4, cv = this.mini = document.createElement('canvas'); cv.width = W * K; cv.height = H * K; const g = cv.getContext('2d');
      const col = ch=>ch === ',' ? '#5f9a4a' : ch === '.' ? '#8abf62' : '~=S'.includes(ch) ? (ch === '~' ? '#4a90d0' : '#d8c08a') : ch === '^' ? '#5c5a7c' : 'Tb'.includes(ch) ? '#3f7a3c' : '#W'.includes(ch) ? '#b5564a' : ch === 'D' ? '#6a3a20' : BLOCKED.has(ch) ? '#8a7a88' : '#d8c8a4';
      m.tiles.forEach((r, y)=>[...r].forEach((ch, x)=>{ g.fillStyle = col(ch); g.fillRect(x * K, y * K, K, K); }));
    }
    const w = 58, h = 42, x = VW - w - 5, y = 5, px = this.p.px / T + 0.5, py = this.p.py / T + 0.5;
    const cam = (v, half, size)=>size * Z <= half * 2 ? size / 2 : Math.max(half / Z, Math.min(size - half / Z, v));
    const cx = cam(px, w / 2, W), cy = cam(py, h / 2, H), at = (tx, ty)=>[x + w / 2 + (tx + 0.5 - cx) * Z, y + h / 2 + (ty + 0.5 - cy) * Z];
    c.save(); c.globalAlpha = 0.88; c.beginPath(); c.roundRect(x, y, w, h, 6); c.save(); c.clip();
    c.fillStyle = '#1c2040'; c.fillRect(x, y, w, h); c.imageSmoothingEnabled = false;
    c.drawImage(this.mini, x + w / 2 - cx * Z, y + h / 2 - cy * Z, W * Z, H * Z);
    const dot = (tx, ty, r, color)=>{ const [a, b] = at(tx, ty); c.fillStyle = color; c.beginPath(); c.arc(a, b, r, 0, Math.PI * 2); c.fill(); };
    for (const t of m.triggers || []) if (['shop', 'inn'].includes(t.type) || (m.id === 'world' && t.type === 'portal')) dot(t.x, t.y, 1.6, '#fff4c8');
    for (const n of this.npcs) if (active(n)) dot(n.x, n.y, 1.1, n.type === 'quest' ? '#ffd84a' : '#ffffff');
    for (const f of this.foes.list) dot(f.x, f.y, 1.4, '#ff4a3a');
    if (this.goal){
      const [a, b] = at(this.goal.x, this.goal.y), k = 1 + Math.sin(this.t / 10) * 0.25;
      c.fillStyle = '#ff4a80'; c.strokeStyle = '#fff'; c.lineWidth = 0.6; c.beginPath(); c.arc(Math.max(x + 4, Math.min(x + w - 4, a)), Math.max(y + 4, Math.min(y + h - 4, b)), 2.2 * k, 0, Math.PI * 2); c.fill(); c.stroke();
    }
    const [a, b] = at(px - 0.5, py - 0.5); c.translate(a, b); c.rotate(this.p.a); c.fillStyle = '#ffffff'; c.strokeStyle = '#2a2050'; c.lineWidth = 0.7;
    c.beginPath(); c.moveTo(3.6, 0); c.lineTo(-2.4, -2.5); c.lineTo(-1.2, 0); c.lineTo(-2.4, 2.5); c.closePath(); c.fill(); c.stroke();
    c.restore(); c.beginPath(); c.roundRect(x, y, w, h, 6); c.strokeStyle = 'rgba(255,240,210,0.75)'; c.lineWidth = 0.9; c.stroke(); c.restore();
  }
}
