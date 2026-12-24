// Playtest automatico dall'inizio ai titoli di coda, con i tasti veri.
// Segue la freccia della meta del gioco, combatte premendo A, risponde ai dialoghi e alle scelte.
// Per arrivare in fondo in pochi minuti alza il livello della squadra prima dei boss (opzione --boost, predefinita).
// Uso: node tools/playtest.mjs [url] [cartella-immagini]
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');   // Playwright installato nel progetto o globalmente
import fs from 'node:fs';

const url = process.argv[2] || 'http://127.0.0.1:8080/';
const out = process.argv[3] || 'shots';
fs.mkdirSync(out, { recursive:true });
// software WebGL so the 3D renderer also runs on machines without a GPU
const browser = await chromium.launch({ args:['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport:{ width:800, height:450 } });
const errors = [];
page.on('pageerror', e=>errors.push(e.message + '\n' + e.stack));
page.on('console', m=>{ if (m.type() === 'error') errors.push(m.text()); });
await page.goto(url + (url.includes('?') ? '&' : '?') + 'q=' + (process.env.Q || 'bassa'));
await page.evaluate(()=>localStorage.clear());
await page.reload();
await page.waitForTimeout(600);

const press = async (key, ms=40)=>{ await page.keyboard.down(key); await page.waitForTimeout(ms); await page.keyboard.up(key); await page.waitForTimeout(30); };
const shot = async name=>{ await page.screenshot({ path:`${out}/${name}.png` }); console.log('📸', name); };
const state = ()=>page.evaluate(()=>{
  const { Game, G } = window.__game;
  const top = Game.top(), w = Game.scenes.find(s=>s.constructor.name === 'WorldScene');
  return { top: top?.constructor.name, n: Game.scenes.length, map: G.s?.map, x: G.s?.x, y: G.s?.y, flags: G.s?.flags, busy: w?.busy, 
           names: Game.scenes.map(s=>s.constructor.name), fade: Game.fade };
});

// livelli alti per la prova della trama (non per il bilanciamento)
const boost = ()=>page.evaluate(()=>{
  const { G } = window.__game;
  for (const cs of Object.values(G.s.chars)){ cs.level = Math.max(cs.level, 42); cs.hp = 9999; cs.mp = 9999; }
  G.s.items.pozione = 20;
});
const clamp = ()=>page.evaluate(async ()=>{
  const { G } = window.__game; const { statsOf } = await import('./js/engine/state.js');
  for (const cs of Object.values(G.s.chars)){ const st = statsOf(cs); cs.hp = Math.min(cs.hp, st.hp) || st.hp; cs.mp = Math.min(cs.mp, st.mp) || st.mp; }
});

// cammina verso la meta con i tasti veri (eventi della tastiera), per al massimo `ms` millisecondi:
// il percorso si ricalcola di continuo, perché il movimento è libero e i nemici spingono fuori strada
const steer = ms=>page.evaluate(async ms=>{
  const { Game } = window.__game, T = 16, key = (x, y)=>x + ',' + y;
  const w = Game.scenes.find(s=>s.constructor.name === 'WorldScene'), map0 = w.map.id;
  const down = {}, set = (code, on)=>{ if (!!down[code] === on) return; down[code] = on; dispatchEvent(new KeyboardEvent(on ? 'keydown' : 'keyup', { code, bubbles:true, cancelable:true })); };
  const stop = ()=>{ for (const c of ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ShiftLeft']) set(c, false); };
  const D = [[0, 1], [0, -1], [-1, 0], [1, 0]];
  const path = ()=>{
    const g = w.goalTarget(); if (!g) return { none:true };
    const prev = new Map([[key(w.p.x, w.p.y), null]]), q = [[w.p.x, w.p.y]], npc = !!w.npcAt(g.x, g.y); let f = null;
    while (q.length){
      const [x, y] = q.shift();
      if ((x === g.x && y === g.y) || (npc && Math.abs(x - g.x) + Math.abs(y - g.y) === 1)){ f = [x, y]; break; }
      for (const [dx, dy] of D){
        const nx = x + dx, ny = y + dy; if (prev.has(key(nx, ny))) continue;
        if (!(nx === g.x && ny === g.y) && (!w.passable(nx, ny) || w.trigAt(nx, ny, ['portal', 'door_event', 'event', 'shop', 'inn']))) continue;   // niente porte sbagliate
        prev.set(key(nx, ny), [x, y]); q.push([nx, ny]);
      }
    }
    if (!f) return { stuck:true, g:{ x:g.x, y:g.y } };
    const L = []; for (let c = f; c; c = prev.get(key(...c))) L.unshift(c);
    return { L, npc, g };
  };
  const t0 = performance.now(); let r = 'walk';
  while (performance.now() - t0 < ms){
    if (Game.top() !== w || w.busy || Game.fade > 0 || w.map.id !== map0){ r = 'event'; break; }
    const p = path(); if (p.none || p.stuck){ r = p; break; }
    let [tx, ty] = p.L[1] || p.L[0]; const arrived = p.L.length === 1;
    if (arrived && p.npc){ [tx, ty] = [p.g.x, p.g.y]; if (w.focus?.o === p.g){ r = 'talk'; break; } }
    // prima ci si allinea alla corsia, poi si avanza
    const dx = tx * T - w.p.px, dy = ty * T - w.p.py, e = 2.2;
    set('ArrowRight', dx > e); set('ArrowLeft', dx < -e); set('ArrowDown', dy > e); set('ArrowUp', dy < -e); set('ShiftLeft', p.L.length > 5);
    await new Promise(r=>setTimeout(r, 25));
  }
  stop(); return r;
}, ms);

const shots = new Set();
let lastMap = null, guard = 0, battles = 0;
const t0 = Date.now();
for (;;){
  if (++guard > 6000) throw new Error('troppi passi');
  if (Date.now() - t0 > 40 * 60 * 1000) throw new Error('tempo scaduto');
  if (errors.length) break;
  const s = await state();
  if (process.env.TRACE && Date.now() - (globalThis.lastTrace || 0) > 15000){ globalThis.lastTrace = Date.now(); console.log('·', Math.round((Date.now() - t0) / 1000) + 's', s.map, s.x, s.y, s.names.join('>'), s.busy ? 'busy' : '',); }
  if (s.flags?.game_done && s.top === 'WorldScene' && !s.busy){ await shot('99-dopo-i-titoli'); break; }
  if (s.top === 'TitleScene'){ await press('KeyZ'); await page.waitForTimeout(300); continue; }
  if (s.top === 'BattleScene' || (s.names.includes('BattleScene') && s.top !== 'WorldScene')){
    const bid = await page.evaluate(()=>{ const b = window.__game.Game.scenes.find(x=>x.constructor.name === 'BattleScene'); if (b && !b.__id) b.__id = Math.random(); return b?.__id; });
    if (bid && !shots.has('battle' + bid)){ shots.add('battle' + bid); battles++; }
    const menu = await page.evaluate(()=>window.__game.Game.scenes.find(x=>x.constructor.name === 'BattleScene')?.menuOpen);
    if (menu && battles <= 3 && !shots.has('bshot' + battles)){ shots.add('bshot' + battles); await page.waitForTimeout(200); await shot(`20-battaglia-${battles}`); }
    // the first battles are fought by hand, the others with the game's own auto mode
    const auto = await page.evaluate(()=>{ const b = window.__game.Game.top(); return b.constructor.name !== 'BattleScene' || b.auto || b.over || b.targeting; });
    if (battles > 3 && !auto) await press('Escape'); else await press('KeyZ');
    continue;
  }
  if (s.top === 'Campfire' && !shots.has('falo')){ shots.add('falo'); }
  if (s.names.includes('Campfire') && s.top === 'ChoiceScene' && !shots.has('scelta')){ shots.add('scelta'); await shot('40-a-chi-lo-chiedi'); }
  if (s.names.includes('Wedding') && !shots.has('wedding')){ shots.add('wedding'); await page.waitForTimeout(500); await shot('50-matrimonio-inizio'); }
  if (s.names.includes('Wedding')){
    const i = await page.evaluate(()=>{ const sc = window.__game.Game.scenes.find(x=>x.constructor.name === 'Wedding'); return sc.stage; });
    if (i === 2 && !shots.has('vows')){ shots.add('vows'); await shot('51-matrimonio-promesse'); }
    if (i === 3 && !shots.has('party')){ shots.add('party'); await page.waitForTimeout(1500); await shot('52-matrimonio-festa'); }
  }
  if (s.names.includes('Credits')){ if (!shots.has('credits')){ shots.add('credits'); await page.waitForTimeout(2500); await shot('60-titoli'); } await page.keyboard.down('KeyZ'); await page.waitForTimeout(400); await page.keyboard.up('KeyZ'); await press('KeyZ'); continue; }
  // the PC in Vero's workshop: the first run draws itself, then the road is traced key by key
  if (s.top === 'MapScene' && s.fade <= 0){
    const m = await page.evaluate(()=>{ const t = window.__game.Game.top(); return { mode:t.mode, over:t.over, n:t.path.length, k:t.mode === 'traccia' ? t.nextKey() : 'a' }; });
    const tag = 'pc-' + m.mode + (m.over ? '-fine' : m.n > 5 && m.mode === 'traccia' ? '-corso' : '');
    if (!shots.has(tag)){ shots.add(tag); await page.waitForTimeout(m.over ? 1500 : 300); await shot('30-' + tag); }
    if (m.k) await press({ up:'ArrowUp', down:'ArrowDown', left:'ArrowLeft', right:'ArrowRight', b:'KeyX', a:'KeyZ' }[m.k]); else await page.waitForTimeout(60);
    continue;
  }
  if (s.flags?.mappa_inizio && !s.flags.mappa_ok){
    const who = await page.evaluate(()=>window.__game.G.s.party.concat(window.__game.G.s.reserve).join());
    if (/ste|mirko/.test(who) || !who.startsWith('vero')){ errors.push('capitolo della mappa: squadra sbagliata ' + who); break; }
  }
  if (s.top !== 'WorldScene' || s.busy || s.fade > 0){
    if (s.top === 'DialogScene' && s.names.includes('Campfire')){
      const txt = await page.evaluate(()=>{ const d = window.__game.Game.top(); return (d.lines[d.i] || [])[0] + ': ' + (d.lines[d.i] || [])[1]; });
      if (/sono bellissimi/.test(txt) && !shots.has('sposa')){ shots.add('sposa'); await page.waitForTimeout(1200); await shot('42-testimoni-detto-si'); }
      if (/Mille volte sì/.test(txt) && !shots.has('riki')){ shots.add('riki'); await page.waitForTimeout(1500); await shot('41-riki-dice-si'); }
    }
    await press('KeyZ'); continue;
  }
  if (s.map !== lastMap){
    lastMap = s.map;
    if (!shots.has('map-' + s.map) && ['accademia', 'varese', 'world', 'vedano', 'castiglione', 'jerago', 'gallarate', 'officina_vero', 'cotonificio', 'samarate', 'sacromonte'].includes(s.map)){ shots.add('map-' + s.map); await page.waitForTimeout(300); await shot('10-mappa-' + s.map); }
  }
  // prima di ogni boss: squadra forte
  await boost(); await clamp();
  const r = await steer(1500);
  if (r.none){ console.log('nessuna meta', s); break; }
  if (r.stuck){ console.log('bloccato verso', r.g, 'da', s.map, s.x, s.y); break; }
  if (r === 'talk') await press('KeyZ');   // davanti a un NPC
}
console.log(errors.length ? 'ERRORI:\n' + errors.join('\n') : 'OK: nessun errore nel browser');
const fin = await state();
console.log('fine:', fin.map, JSON.stringify(fin.flags), 'battaglie', battles, 'secondi', Math.round((Date.now() - t0) / 1000));
await browser.close();
process.exit(errors.length || !fin.flags?.game_done ? 1 : 0);
