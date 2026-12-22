// Game core: the 3D canvas with the UI canvas on top, a fixed 60 Hz loop, the scene stack and
// the UI toolkit (glass panels, wrapped text, dialogues with 3D portraits, choice menus),
// usable with await from the story scripts. The UI lives in a 320x180 virtual space scaled
// to the screen; the 3D view fills the whole window behind it.
import { Input } from './input.js';
import { Audio } from './audio.js';
import { Gfx } from '../gfx/gfx.js';
import { heroPortrait, lookPortrait } from '../gfx/portraits.js';
import { CHARACTERS } from '../data/characters.js';

export const VW = 320, VH = 180;
export const FONT = 'Nunito, "Segoe UI", "Helvetica Neue", Arial, sans-serif';
export const TITLE_FONT = 'Cinzel, Georgia, "Times New Roman", serif';

export const Game = {
  canvas:null, ctx:null,
  scale:1, ox:0, oy:0, dpr:1,
  scenes:[], frame:0, fade:0, fadeTarget:0,
  init(){
    this.canvas = document.getElementById('screen');
    this.ctx = this.canvas.getContext('2d');
    Gfx.init(document.getElementById('gl'));
    addEventListener('resize', ()=>this.resize());
    Input.init();
    this.resize();
    // anche quando cambia lo spazio del gioco (comandi touch che compaiono, rotazione)
    if (window.ResizeObserver) new ResizeObserver(()=>this.resize()).observe(document.getElementById('stage'));
    const unlock = ()=>Audio.unlock();
    addEventListener('pointerdown', unlock); addEventListener('keydown', unlock);
    let last = performance.now(), acc = 0;
    const loop = now=>{
      // timeScale: fast-forward in battle, slow motion on perfect hits
      acc += Math.min(100, now - last) * Gfx.timeScale; last = now;
      // passo fisso a 60 Hz: stesso ritmo su schermi a 60, 90, 120 o 144 Hz
      let n = 0;
      while (acc >= 1000 / 60 && n < 7){ this.tick(); acc -= 1000 / 60; n++; }
      if (n === 7) acc = 0;
      this.render();
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  },
  resize(){
    const dpr = this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    const host = document.getElementById('stage');
    const r = host.getBoundingClientRect();
    this.canvas.width = Math.round(r.width * dpr); this.canvas.height = Math.round(r.height * dpr);
    this.canvas.style.width = r.width + 'px'; this.canvas.style.height = r.height + 'px';
    // on a phone held sideways the 3D view fills the screen and only the interface stays clear of the buttons
    const probe = getComputedStyle(document.documentElement), safe = k=>parseFloat(probe.getPropertyValue(k)) || 0;
    const side = document.body.classList.contains('touch') && r.width > r.height ? 126 + Math.max(safe('--sal'), safe('--sar')) : 0;
    this.scale = Math.min((this.canvas.width - side * 2 * dpr) / VW, this.canvas.height / VH);
    this.ox = Math.round((this.canvas.width - VW * this.scale) / 2);
    this.oy = Math.round((this.canvas.height - VH * this.scale) / 2);
    Gfx.resize(Math.round(r.width), Math.round(r.height));
  },
  push(scene){ this.scenes.push(scene); scene.enter?.(); Input.consume(); return scene; },
  pop(scene){ const i = this.scenes.lastIndexOf(scene); if (i >= 0){ this.scenes.splice(i, 1); scene.exit?.(); } Input.consume(); },
  // where the last tap landed, in interface units
  tapUI(){ const t = Input.tapAt; if (!Input.tap || !t) return null; const r = this.canvas.getBoundingClientRect(); return { x:((t.x - r.left) * this.dpr - this.ox) / this.scale, y:((t.y - r.top) * this.dpr - this.oy) / this.scale }; },
  replace(scene){ for (const s of this.scenes) s.exit?.(); this.scenes = []; return this.push(scene); },
  top(){ return this.scenes[this.scenes.length - 1]; },
  tick(){
    Input.update();
    this.frame++;
    const top = this.top();
    top?.update?.();
    for (const s of this.scenes) if (s !== top) s.bgUpdate?.();
    if (this.fade !== this.fadeTarget) this.fade += Math.sign(this.fadeTarget - this.fade) * Math.min(0.08, Math.abs(this.fadeTarget - this.fade));
  },
  // the topmost scene that owns a 3D view is drawn by the GPU; every scene then draws its UI
  view(){ for (let i = this.scenes.length - 1; i >= 0; i--){ const v = this.scenes[i].view; if (v) return v; } return null; },
  render(){
    Gfx.render(this.view());
    const c = this.ctx;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, this.canvas.width, this.canvas.height);
    c.setTransform(this.scale, 0, 0, this.scale, this.ox, this.oy);
    c.imageSmoothingEnabled = true;
    for (const s of this.scenes) s.ui?.(c);
    if (this.fade > 0){ c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = `rgba(4,4,10,${this.fade})`; c.fillRect(0, 0, this.canvas.width, this.canvas.height); }
  },
  async fadeOut(){ this.fadeTarget = 1; await waitUntil(()=>this.fade >= 1); },
  async fadeIn(){ this.fadeTarget = 0; await waitUntil(()=>this.fade <= 0); },
};

export function waitUntil(cond){
  return new Promise(res=>{ const t = setInterval(()=>{ if (cond()){ clearInterval(t); res(); } }, 16); });
}
export function waitFrames(n){ const end = Game.frame + n; return waitUntil(()=>Game.frame >= end); }

// ---------------- disegno dell'interfaccia ----------------
export function font(size=8, weight=600, family=FONT){ return `${weight} ${size}px ${family}`; }
function rrect(c, x, y, w, h, r){ c.beginPath(); c.roundRect(x, y, w, h, r); }
const hexA = (hex, a)=>{ const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; };
export function box(c, x, y, w, h, opt={}){
  // frosted-glass panel: translucent gradient, hairline border, soft shadow and a top sheen
  const r = opt.r ?? 6;
  c.save();
  c.shadowColor = 'rgba(0,0,0,0.45)'; c.shadowBlur = 8; c.shadowOffsetY = 2;
  const g = c.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, hexA(opt.top || '#2a3270', opt.alpha ?? 0.82)); g.addColorStop(1, hexA(opt.bottom || '#121634', (opt.alpha ?? 0.82) + 0.06));
  c.fillStyle = g; rrect(c, x, y, w, h, r); c.fill();
  c.shadowColor = 'transparent';
  const sh = c.createLinearGradient(0, y, 0, y + Math.min(h, 14));
  sh.addColorStop(0, 'rgba(255,255,255,0.14)'); sh.addColorStop(1, 'rgba(255,255,255,0)');
  c.fillStyle = sh; rrect(c, x + 0.5, y + 0.5, w - 1, Math.min(h, 14), r); c.fill();
  c.strokeStyle = opt.border || 'rgba(255,236,200,0.38)'; c.lineWidth = 0.6; rrect(c, x + 0.3, y + 0.3, w - 0.6, h - 0.6, r); c.stroke();
  c.strokeStyle = 'rgba(255,255,255,0.07)'; c.lineWidth = 0.5; rrect(c, x + 1.6, y + 1.6, w - 3.2, h - 3.2, Math.max(1, r - 1.3)); c.stroke();
  c.restore();
}
export function text(c, str, x, y, opt={}){
  c.font = font(opt.size || 8, opt.weight || 700, opt.family);
  c.textAlign = opt.align || 'left'; c.textBaseline = 'top';
  if (opt.shadow !== false){ c.fillStyle = 'rgba(0,0,0,0.5)'; c.fillText(str, x + 0.45, y + 0.55); }
  c.fillStyle = opt.color || '#f6f4ff'; c.fillText(str, x, y);
}
export function wrap(c, str, width, size=8){
  c.font = font(size);
  const out = [];
  for (const para of String(str).split('\n')){
    let line = '';
    for (const w of para.split(' ')){
      const t = line ? line + ' ' + w : w;
      if (c.measureText(t).width > width && line){ out.push(line); line = w; } else line = t;
    }
    out.push(line);
  }
  return out;
}
export function bar(c, x, y, w, h, frac, color, back='rgba(10,12,30,0.7)'){
  const f = Math.max(0, Math.min(1, frac)), r = h / 2;
  c.fillStyle = back; rrect(c, x - 0.4, y - 0.4, w + 0.8, h + 0.8, r + 0.4); c.fill();
  if (f > 0){
    const g = c.createLinearGradient(x, 0, x + w, 0);
    g.addColorStop(0, color); g.addColorStop(1, hexA(color.length === 7 ? color : '#ffffff', 0.85));
    c.fillStyle = g; rrect(c, x, y, Math.max(h, f * w), h, r); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.35)'; rrect(c, x + 0.5, y + 0.3, Math.max(h, f * w) - 1, h * 0.35, r); c.fill();
  }
}
export function cursor(c, x, y){
  const bob = Math.sin(Game.frame / 7) * 0.9;
  c.save();
  c.shadowColor = 'rgba(255,200,80,0.9)'; c.shadowBlur = 4;
  c.fillStyle = '#ffd860';
  c.beginPath(); c.moveTo(x + bob, y + 0.5); c.lineTo(x + 5 + bob, y + 3.5); c.lineTo(x + bob, y + 6.5); c.lineTo(x + 1.6 + bob, y + 3.5); c.closePath(); c.fill();
  c.restore();
}
// highlighted row behind the selected option
export function selRow(c, x, y, w, h){
  const g = c.createLinearGradient(x, 0, x + w, 0);
  g.addColorStop(0, 'rgba(255,214,100,0.28)'); g.addColorStop(1, 'rgba(255,214,100,0)');
  c.fillStyle = g; rrect(c, x, y, w, h, 3); c.fill();
}

// ---------------- dialoghi ----------------
const NAME_TO_ID = Object.fromEntries(Object.entries(CHARACTERS).map(([id, d])=>[d.name, id]));
NAME_TO_ID.Mirko = 'mirko'; NAME_TO_ID.Sofy = 'sofy';
function faceOf(name){
  const id = NAME_TO_ID[name];
  if (id) return heroPortrait(id);
  return lookPortrait(name);
}

class DialogScene {
  constructor(lines, resolve){ this.lines = lines; this.i = 0; this.shown = 0; this.resolve = resolve; this.layout = null; }
  update(){
    const full = this.layout ? this.layout.total : 0;
    if (this.shown < full) this.shown += Input.held.b || Input.held.a ? 4 : 1.2;
    if (Input.hit('a') || Input.hit('b') || Input.tap){
      if (this.shown < full){ this.shown = full; return; }
      Audio.sfx('cursor');
      this.i++; this.shown = 0; this.layout = null;
      if (this.i >= this.lines.length){ Game.pop(this); this.resolve(); }
    }
  }
  ui(c){
    const [name, str] = this.lines[this.i] || ['', ''];
    const face = name ? faceOf(name) : null;
    const x = 8, y = 124, w = VW - 16, h = 50;
    const tx = x + (face ? 50 : 12), tw = w - (face ? 60 : 24);
    if (!this.layout){ const ls = wrap(c, str, tw, 8.2); this.layout = { ls, total:ls.join('').length }; }
    box(c, x, y, w, h, { r:8 });
    if (face){
      // the speaker's 3D portrait in a rounded frame
      c.save(); c.beginPath(); c.roundRect(x + 6, y + 6, 38, 38, 6); c.clip();
      c.drawImage(face, x + 6, y + 6, 38, 38);
      c.restore();
      c.strokeStyle = 'rgba(255,236,200,0.6)'; c.lineWidth = 0.7; c.beginPath(); c.roundRect(x + 6, y + 6, 38, 38, 6); c.stroke();
    }
    if (name){
      c.font = font(7.5, 800);
      const nw = c.measureText(name).width + 14;
      box(c, x + 8, y - 9, nw, 13, { top:'#d0507a', bottom:'#8a2a50', r:6.5, border:'rgba(255,220,230,0.6)', alpha:0.95 });
      text(c, name, x + 15, y - 6.2, { size:7.5, color:'#fff', weight:800 });
    }
    let left = Math.floor(this.shown);
    this.layout.ls.forEach((l, k)=>{
      const part = l.slice(0, Math.max(0, left)); left -= l.length;
      text(c, part, tx, y + 8 + k * 10.5, { size:8.2, weight:700, color: name ? '#f6f4ff' : '#f0e6cc' });
    });
    if (this.shown >= this.layout.total){
      const b = Math.sin(Game.frame / 8) * 1.2;
      c.fillStyle = '#ffd860'; c.beginPath(); c.moveTo(x + w - 14, y + h - 10 + b); c.lineTo(x + w - 8, y + h - 10 + b); c.lineTo(x + w - 11, y + h - 6 + b); c.fill();
    }
  }
}
export function say(lines){
  if (typeof lines === 'string') lines = [['', lines]];
  return new Promise(res=>Game.push(new DialogScene(lines, res)));
}

class ChoiceScene {
  constructor(title, options, opt, resolve){ this.title = title; this.options = options; this.opt = opt; this.sel = opt.start || 0; this.resolve = resolve; this.scroll = 0; }
  update(){
    const n = this.options.length;
    if (Input.rep('down')){ this.sel = (this.sel + 1) % n; Audio.sfx('cursor'); }
    if (Input.rep('up')){ this.sel = (this.sel + n - 1) % n; Audio.sfx('cursor'); }
    // tapping a row picks it; tapping outside a cancellable menu closes it
    const tap = Game.tapUI(), q = this.rect; let picked = false;
    if (tap && q){
      const k = Math.floor((tap.y - q.y0) / 12);
      if (tap.x >= q.x && tap.x <= q.x + q.w && k >= 0 && k < q.rows && this.options[k + this.scroll]){ this.sel = k + this.scroll; picked = true; }
      else if (tap.x >= q.x && tap.x <= q.x + q.w && tap.y > q.y0 - 26 && tap.y < q.y0 + q.rows * 12 + 16){ if (tap.y > q.y0 && this.scroll + q.rows < n){ this.scroll++; this.sel = Math.max(this.sel, this.scroll); } else if (this.scroll > 0 && tap.y < q.y0){ this.scroll--; this.sel = Math.min(this.sel, this.scroll + q.rows - 1); } }
    }
    if (Input.hit('a') || picked){
      const o = this.options[this.sel];
      if (o.disabled){ Audio.sfx('cancel'); return; }
      Audio.sfx('ok'); Game.pop(this); this.resolve(this.sel);
    }
    if (this.opt.menuKey && Input.hit('start')){ Game.pop(this); this.resolve(-2); return; }
    if (Input.hit('b') && this.opt.cancel !== false){ Audio.sfx('cancel'); Game.pop(this); this.resolve(-1); }
  }
  ui(c){
    const rows = Math.min(this.options.length, this.opt.rows || 7);
    c.font = font(8);
    const w = this.opt.w || Math.max(90, ...this.options.map(o=>c.measureText(o.label).width + 30 + (o.right ? c.measureText(o.right).width + 10 : 0)), this.title ? c.measureText(this.title).width + 20 : 0);
    const h = rows * 12 + 10 + (this.title ? 13 : 0);
    const x = this.opt.x ?? (VW - w - 6);
    // never under the description bar at the bottom
    const lines = Math.max(0, ...this.options.map(o=>o.desc ? wrap(c, o.desc, VW - 28).length : 0));
    const y = Math.max(4, Math.min(this.opt.y ?? Math.max(4, 118 - h), lines ? VH - 18 - lines * 10 - h : VH));
    if (this.sel < this.scroll) this.scroll = this.sel;
    if (this.sel >= this.scroll + rows) this.scroll = this.sel - rows + 1;
    box(c, x, y, w, h);
    let yy = y + 6;
    if (this.title){ text(c, this.title, x + 8, yy, { color:'#ffd860', weight:800 }); yy += 13; }
    this.rect = { x, w, y0:yy - 2, rows };
    for (let k = 0; k < rows; k++){
      const i = k + this.scroll, o = this.options[i];
      if (!o) break;
      if (i === this.sel) selRow(c, x + 3, yy + k * 12 - 1.5, w - 6, 11.5);
      text(c, o.label, x + 16, yy + k * 12, { color: o.disabled ? '#8890a8' : o.color || '#f6f4ff' });
      if (o.right) text(c, o.right, x + w - 8, yy + k * 12, { align:'right', color:'#c8d0f0' });
      if (i === this.sel) cursor(c, x + 6, yy + k * 12 + 1);
    }
    if (this.scroll > 0) text(c, '▲', x + w - 12, y + 3, { size:6 });
    if (this.scroll + rows < this.options.length) text(c, '▼', x + w - 12, y + h - 9, { size:6 });
    const o = this.options[this.sel];
    if (o?.desc){
      const ls = wrap(c, o.desc, VW - 28);
      box(c, 4, VH - 14 - ls.length * 10, VW - 8, 10 + ls.length * 10);
      ls.forEach((l, k)=>text(c, l, 12, VH - 9 - ls.length * 10 + k * 10, { color:'#e8e0c8' }));
    }
  }
}
// options: stringhe o { label, right, desc, disabled, color }
export function choose(title, options, opt={}){
  options = options.map(o=>typeof o === 'string' ? { label:o } : o);
  return new Promise(res=>Game.push(new ChoiceScene(title, options, opt, res)));
}

// messaggio breve in alto, che sparisce da solo
export const Toast = {
  list:[],
  show(msg, frames=150){ this.list.push({ msg, t:frames }); },
  draw(c){
    this.list = this.list.filter(t=>--t.t > 0);
    this.list.slice(-3).forEach((t, k)=>{
      c.font = font(7);
      const w = c.measureText(t.msg).width + 14;
      c.globalAlpha = Math.min(1, t.t / 20);
      box(c, (VW - w) / 2, 4 + k * 15, w, 13, { top:'#2a7a58', bottom:'#14402e', r:6.5 });
      text(c, t.msg, VW / 2, 6.5 + k * 15, { size:7, align:'center' });
      c.globalAlpha = 1;
    });
  },
};
