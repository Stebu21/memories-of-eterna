// Esplorazione: mappa a caselle, la squadra che segue Ste in fila, NPC, porte, forzieri,
// negozi, locande, incontri nell'erba alta e la freccia che indica la prossima meta.
import { Game, VW, VH, say, choose, Toast, text, box, font, waitFrames } from '../engine/core.js';
import { Input } from '../engine/input.js';
import { Audio } from '../engine/audio.js';
import { T, BLOCKED, buildMapLayers } from '../engine/tiles.js';
import { heroSheet, sheet, npcLook } from '../engine/sprites.js';
import { G, hasFlags, addCharacter, fullHeal, sigilliCount, saveGame } from '../engine/state.js';
import { MAPS } from '../data/maps.js';
import { NPCS, EVENTS, nextGoal } from '../data/story.js';
import { ITEMS, INN_PRICES } from '../data/items.js';
import { QUESTS, questState, questAccept, questReadyToComplete } from '../data/quests.js';
import { MONSTERS, ZONES } from '../data/monsters.js';
import { battle } from './battle.js';
import { MenuScene } from './menu.js';
import { ShopScene } from './shop.js';
import { testimoniScene, weddingScene, endingScene, Campfire } from './cutscenes.js';

for (const [id, m] of Object.entries(MAPS)) m.id = id;
const DIRS = [[0, 1], [0, -1], [-1, 0], [1, 0]];   // giù, su, sinistra, destra
const layerCache = new Map();
function layers(id){
  if (!layerCache.has(id)) layerCache.set(id, buildMapLayers(MAPS[id]));
  return layerCache.get(id);
}
const EVENT_OF = { vedano:'lazzaretto', castiglione:'collegiata', jerago:'castello', samarate:'officina', sacromonte:'finale', daverio:'nozze' };
const TOWN_OF_MAP = id=>id.replace(/^(casa|negozio|locanda|chiesa)_/, '').replace(/\d+$/, '');

export class WorldScene {
  constructor(){
    this.busy = false; this.banner = null; this.grace = 0; this.lastTrig = null; this.t = 0;
    this.load(G.s.map, G.s.x, G.s.y, G.s.dir || 0);
  }
  get map(){ return MAPS[G.s.map]; }
  load(id, x, y, dir){
    const s = G.s;
    s.map = id; s.x = x; s.y = y; s.dir = dir;
    this.L = layers(id);
    this.p = { x, y, px:x * T, py:y * T, dir, moving:false, anim:0 };
    // la squadra in fila dietro a Ste, tutta sulla stessa casella all'arrivo
    this.followers = s.party.slice(1).map(id=>({ id, x, y, px:x * T, py:y * T, dir, fx:x, fy:y }));
    this.npcs = (this.map.triggers || []).filter(t=>t.type === 'npc' || t.type === 'quest').map(t=>({ ...t, dir:0, look:npcLook(t.npc || t.quest, t.sprite) }));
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
    this.followers = s.party.slice(1).map(id=>old.get(id) || { id, x:this.p.x, y:this.p.y, px:this.p.px, py:this.p.py, dir:this.p.dir, fx:this.p.x, fy:this.p.y });
  }
  tile(x, y){ const r = this.map.tiles[y]; return r ? r[x] : undefined; }
  trigAt(x, y, types){ return (this.map.triggers || []).find(t=>t.x === x && t.y === y && (!types || types.includes(t.type))); }
  npcAt(x, y){ return this.npcs.find(n=>n.x === x && n.y === y && !(n.hideFlag && G.s.flags[n.hideFlag])); }
  chestAt(x, y){ return (this.map.triggers || []).find(t=>t.type === 'chest' && t.x === x && t.y === y); }
  passable(x, y){
    const ch = this.tile(x, y);
    if (ch === undefined || BLOCKED.has(ch)) return false;
    if (this.npcAt(x, y) || this.chestAt(x, y)) return false;
    return true;
  }

  update(){
    this.t++;
    if (this.banner && this.banner.t > 0) this.banner.t--;
    this.updateNpcs();
    if (this.busy) return;
    const p = this.p;
    if (p.moving){ this.stepMove(); return; }
    if (Input.hit('start')){ Audio.sfx('ok'); Game.push(new MenuScene(this)); return; }
    if (Input.hit('a')){ this.interact(); return; }
    for (const [k, d] of [['down', 0], ['up', 1], ['left', 2], ['right', 3]]){
      if (!Input.held[k]) continue;
      if (p.dir !== d && !Input.prev[k] && !p.turnT){ p.dir = d; p.turnT = 5; return; }   // un tocco rapido gira soltanto
      p.dir = d;
      const [dx, dy] = DIRS[d];
      if (this.passable(p.x + dx, p.y + dy)) this.startMove(p.x + dx, p.y + dy);
      else if (this.t % 18 === 0) Audio.sfx('bump');
      break;
    }
    if (p.turnT) p.turnT--;
  }
  startMove(nx, ny){
    const p = this.p;
    // ognuno prende il posto di chi lo precede
    let px = p.x, py = p.y;
    for (const f of this.followers){
      const ox = f.x, oy = f.y;
      if (ox !== px || oy !== py){ f.dir = px > ox ? 3 : px < ox ? 2 : py > oy ? 0 : 1; }
      f.fx = ox; f.fy = oy; f.x = px; f.y = py;
      px = ox; py = oy;
    }
    p.fx = p.x; p.fy = p.y; p.x = nx; p.y = ny; p.moving = true;
    p.speed = Input.held.b && G.s.items.scarpe ? 2 : 1;
  }
  stepMove(){
    const p = this.p, sp = p.speed;
    const tx = p.x * T, ty = p.y * T;
    p.px += Math.sign(tx - p.px) * sp; p.py += Math.sign(ty - p.py) * sp;
    p.anim += sp;
    for (const f of this.followers){ f.px += Math.sign(f.x * T - f.px) * sp; f.py += Math.sign(f.y * T - f.py) * sp; }
    if (p.px === tx && p.py === ty){
      p.moving = false;
      for (const f of this.followers){ f.px = f.x * T; f.py = f.y * T; }
      G.s.x = p.x; G.s.y = p.y; G.s.dir = p.dir; G.s.steps++;
      this.arrive();
    }
  }
  updateNpcs(){
    if (this.t % 90 !== 0) return;
    for (const n of this.npcs) if (Math.random() < 0.3) n.dir = Math.floor(Math.random() * 4);
  }

  // ---------- caselle con effetti ----------
  async arrive(){
    const s = G.s, p = this.p, key = p.x + ',' + p.y;
    if (this.grace > 0) this.grace--;
    const trig = this.trigAt(p.x, p.y, ['portal', 'door_event', 'event', 'shop', 'inn', 'heal']);
    if (trig && key !== this.lastTrig){
      this.lastTrig = key;
      if (trig.type === 'portal') return this.portal(trig);
      if (trig.type === 'door_event' || trig.type === 'event') return this.doorEvent(trig);
      if (trig.type === 'shop') return this.lock(async ()=>{ await new Promise(r=>Game.push(new ShopScene(trig.shop, r))); });
      if (trig.type === 'inn') return this.inn(trig);
      if (trig.type === 'heal') return this.lock(async ()=>{ fullHeal(); Audio.sfx('heal'); await say('Una luce calda vi avvolge. La squadra è di nuovo in forze.'); });
    }
    if (!trig) this.lastTrig = null;
    // incontri casuali nell'erba alta
    if (this.tile(p.x, p.y) === ',' && this.grace === 0){
      const zone = this.zoneAt(p.x, p.y);
      const z = ZONES[zone];
      if (z && Math.random() < z.rate) return this.encounter(zone);
    }
  }
  zoneAt(x, y){
    const m = this.map;
    if (m.zone) return m.zone;
    const r = (m.zones || []).find(z=>x >= z.x && x < z.x + z.w && y >= z.y && y < z.y + z.h);
    return r?.zone;
  }
  async lock(fn){
    this.busy = true;
    try { await fn(); }
    catch (e){ if (e?.message !== 'abort') console.error(e); }
    finally { this.busy = false; Input.consume(); }
  }
  bounce(){
    // torna sulla casella da cui si è arrivati (per non rientrare subito nella porta)
    const p = this.p;
    if (p.fx === undefined) return;
    this.lastTrig = p.fx + ',' + p.fy;
    p.x = p.fx; p.y = p.fy; p.px = p.x * T; p.py = p.y * T; p.dir = (p.dir === 0 ? 1 : p.dir === 1 ? 0 : p.dir === 2 ? 3 : 2);
    for (const f of this.followers){ f.x = p.x; f.y = p.y; f.px = p.px; f.py = p.py; }
    G.s.x = p.x; G.s.y = p.y;
  }
  portal(t){
    return this.lock(async ()=>{
      const s = G.s;
      if (t.needSigilli && (sigilliCount(s) < t.needSigilli || !s.flags.testimoni_ok)){
        await say(t.lockedMsg + (sigilliCount(s) >= t.needSigilli ? '' : ` (${sigilliCount(s)}/4)`));
        this.bounce(); return;
      }
      Audio.sfx('door');
      await Game.fadeOut();
      this.load(t.to.map, t.to.x, t.to.y, this.p.dir);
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
  async encounter(zone){
    const z = ZONES[zone];
    const n = z.min + Math.floor(Math.random() * (z.max - z.min + 1));
    const ids = Array.from({ length:n }, ()=>z.monsters[Math.floor(Math.random() * z.monsters.length)]);
    await this.lock(async ()=>{ await battle(ids, { bg:zone }); });
    this.grace = 3;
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
  interact(){
    const p = this.p, [dx, dy] = DIRS[p.dir], fx = p.x + dx, fy = p.y + dy;
    const npc = this.npcAt(fx, fy);
    if (npc){ npc.dir = [1, 0, 3, 2][p.dir]; return this.lock(()=>npc.type === 'quest' ? this.quest(npc.quest) : this.talk(npc.npc)); }
    const ch = this.chestAt(fx, fy);
    if (ch) return this.lock(()=>this.openChest(ch));
    // banconi: parlare attraverso il bancone
    const behind = this.npcAt(fx + dx, fy + dy);
    if (behind && 'K'.includes(this.tile(fx, fy))) return this.lock(()=>this.talk(behind.npc));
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
    if (q.reward.item) s.items[q.reward.item] = (s.items[q.reward.item] || 0) + (q.reward.qty || 1);
    Audio.jingle('victory');
    await say(`Missione completata! +${q.reward.gold || 0} monete${q.reward.item ? `, ${ITEMS[q.reward.item].name} x${q.reward.qty || 1}` : ''}.`);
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
      return (this.map.triggers || []).find(t=>(t.type === 'door_event' || t.type === 'event') && t.event === EVENT_OF[goal]);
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

  // ---------- disegno ----------
  camera(){
    const m = this.map, W = m.tiles[0].length * T, H = m.tiles.length * T;
    const cx = this.p.px + 8 - VW / 2, cy = this.p.py + 8 - VH / 2;
    return [W <= VW ? (W - VW) / 2 : Math.max(0, Math.min(W - VW, cx)), H <= VH ? (H - VH) / 2 : Math.max(0, Math.min(H - VH, cy))].map(Math.round);
  }
  draw(b){
    const [cx, cy] = this.camera();
    b.fillStyle = this.map.indoor ? '#000' : '#203018'; b.fillRect(0, 0, VW, VH);
    const f = Math.floor(this.t / 40) % 2;
    b.drawImage(this.L.frames[f], -cx, -cy);
    const s = G.s;
    // forzieri
    for (const t of this.map.triggers || []){
      if (t.type !== 'chest') continue;
      const x = t.x * T - cx, y = t.y * T - cy, open = s.chests[t.id];
      b.fillStyle = '#402010'; b.fillRect(x + 2, y + 4, 12, 11);
      b.fillStyle = open ? '#805030' : '#c07838'; b.fillRect(x + 3, y + 5, 10, 9);
      b.fillStyle = '#f8d048'; b.fillRect(x + 2, y + 8, 12, 1); b.fillRect(x + 7, y + 8, 2, 3);
      if (open){ b.fillStyle = '#201008'; b.fillRect(x + 3, y + 5, 10, 3); }
    }
    // personaggi ordinati per profondità
    const sprites = [];
    for (const n of this.npcs){
      if (n.hideFlag && s.flags[n.hideFlag]) continue;
      sprites.push({ y:n.y * T, img:sheet('npc_' + (n.npc || n.quest), n.look)[n.dir][0], x:n.x * T, quest:n.type === 'quest' ? n.quest : null });
    }
    const walkFrame = o=>o.moving || (o.px % T || o.py % T) ? (Math.floor((this.p.anim) / 8) % 2 ? 1 : 2) : 0;
    const pf = this.p.moving ? walkFrame(this.p) : 0;
    this.followers.forEach(f=>sprites.push({ y:f.py, x:f.px, img:heroSheet(f.id)[f.dir][this.p.moving ? pf : 0] }));
    sprites.push({ y:this.p.py + 0.5, x:this.p.px, img:heroSheet('ste')[this.p.dir][pf] });
    sprites.sort((a, b)=>a.y - b.y);
    for (const sp of sprites){
      b.fillStyle = 'rgba(0,0,0,0.25)'; b.fillRect(sp.x - cx + 3, sp.y - cy + 13, 10, 3);
      b.drawImage(sp.img, Math.round(sp.x - cx), Math.round(sp.y - cy - 8));
      if (sp.quest){
        const st = questState(s, sp.quest);
        const mark = !st ? '!' : (!st.done && questReadyToComplete(s, sp.quest)) ? '?' : null;
        if (mark){ b.fillStyle = mark === '!' ? '#f8d048' : '#78e0f8'; b.fillRect(sp.x - cx + 6, sp.y - cy - 16 - (Math.floor(this.t / 15) % 2), 4, 6); b.fillRect(sp.x - cx + 6, sp.y - cy - 9, 4, 2); }
      }
    }
    // erba alta davanti ai piedi
    const tx = this.p.x, ty = this.p.y;
    if (!this.p.moving && this.tile(tx, ty) === ','){ b.fillStyle = '#409830'; for (let i = 0; i < 4; i++) b.fillRect(this.p.px - cx + 2 + i * 3, this.p.py - cy + 11, 2, 4); }
    this.goal = this.goalTarget();
    if (this.goal && !this.busy){
      const gx = this.goal.x * T - cx + 8, gy = this.goal.y * T - cy;
      if (gx > 0 && gx < VW && gy > 0 && gy < VH){
        const bob = Math.floor(this.t / 10) % 2 * 2;
        b.fillStyle = '#f84868';
        b.beginPath(); b.moveTo(gx - 4, gy - 12 + bob); b.lineTo(gx + 4, gy - 12 + bob); b.lineTo(gx, gy - 6 + bob); b.fill();
      }
    }
  }
  ui(c){
    const s = G.s;
    // freccia verso la meta quando è fuori schermo
    if (this.goal && !this.busy){
      const [cx, cy] = this.camera();
      const gx = this.goal.x * T - cx + 8, gy = this.goal.y * T - cy + 8;
      if (gx < 0 || gx > VW || gy < 0 || gy > VH){
        const px = this.p.px - cx + 8, py = this.p.py - cy;
        const a = Math.atan2(gy - py, gx - px);
        const ex = Math.max(14, Math.min(VW - 14, VW / 2 + Math.cos(a) * 150)), ey = Math.max(26, Math.min(VH - 14, VH / 2 + Math.sin(a) * 75));
        c.save(); c.translate(ex, ey); c.rotate(a);
        c.fillStyle = 'rgba(248,72,104,0.9)'; c.strokeStyle = '#fff'; c.lineWidth = 1;
        c.beginPath(); c.moveTo(8, 0); c.lineTo(-5, -6); c.lineTo(-2, 0); c.lineTo(-5, 6); c.closePath(); c.fill(); c.stroke();
        c.restore();
      }
    }
    // cartello col nome del luogo
    if (this.banner && this.banner.t > 0){
      c.globalAlpha = Math.min(1, this.banner.t / 30);
      c.font = font(9, 700);
      const w = c.measureText(this.banner.name).width + 20;
      box(c, 6, 6, w, 18, { top:'#f0e0b8', bottom:'#c8a870' });
      text(c, this.banner.name, 16, 10.5, { size:9, weight:700, color:'#402818', shadow:false });
      c.globalAlpha = 1;
    }
    // meta corrente, in piccolo
    const g = nextGoal(s.flags);
    if (g && !this.busy && (!this.banner || this.banner.t <= 0)){
      const names = { accademia:'Accademia (Varese)', vedano:'Vedano Olona', castiglione:'Castiglione Olona', jerago:'Jerago', samarate:'Samarate', sacromonte:'Sacro Monte', daverio:'chiesa di Daverio' };
      const label = `Meta: ${names[g]}`;
      c.font = font(7);
      const w = c.measureText(label).width + 12;
      c.fillStyle = 'rgba(16,20,48,0.7)'; c.fillRect(4, 4, w, 11);
      text(c, label, 10, 5.5, { size:7, color:'#f8e0a0' });
    }
    Toast.draw(c);
  }
}
