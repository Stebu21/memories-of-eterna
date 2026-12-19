// Cuore del gioco: canvas, ciclo a 60 fotogrammi, pila di scene e strumenti dell'interfaccia
// (finestre, testo con a capo, dialoghi, menu a scelta) usabili con await negli script della trama.
import { Input } from './input.js';
import { Audio } from './audio.js';
import { heroSheet } from './sprites.js';
import { CHARACTERS } from '../data/characters.js';

export const VW = 320, VH = 180;
export const FONT = '"Trebuchet MS", "Segoe UI", "Helvetica Neue", Arial, sans-serif';

export const Game = {
  canvas:null, ctx:null, buf:null, bctx:null,
  scale:1, ox:0, oy:0, dpr:1,
  scenes:[], frame:0, fade:0, fadeTarget:0,
  init(){
    this.canvas = document.getElementById('screen');
    this.ctx = this.canvas.getContext('2d');
    this.buf = document.createElement('canvas'); this.buf.width = VW; this.buf.height = VH;
    this.bctx = this.buf.getContext('2d'); this.bctx.imageSmoothingEnabled = false;
    addEventListener('resize', ()=>this.resize());
    Input.init();
    this.resize();
    // anche quando cambia lo spazio del gioco (comandi touch che compaiono, rotazione)
    if (window.ResizeObserver) new ResizeObserver(()=>this.resize()).observe(document.getElementById('stage'));
    const unlock = ()=>Audio.unlock();
    addEventListener('pointerdown', unlock); addEventListener('keydown', unlock);
    let last = performance.now(), acc = 0;
    const loop = now=>{
      acc += Math.min(100, now - last); last = now;
      // passo fisso a 60 Hz: stesso ritmo su schermi a 60, 90, 120 o 144 Hz
      let n = 0;
      while (acc >= 1000 / 60 && n < 4){ this.tick(); acc -= 1000 / 60; n++; }
      if (n === 4) acc = 0;
      this.render();
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  },
  resize(){
    const dpr = this.dpr = Math.min(window.devicePixelRatio || 1, 3);
    const host = document.getElementById('stage');
    const r = host.getBoundingClientRect();
    this.canvas.width = Math.round(r.width * dpr); this.canvas.height = Math.round(r.height * dpr);
    this.canvas.style.width = r.width + 'px'; this.canvas.style.height = r.height + 'px';
    const s = Math.min(this.canvas.width / VW, this.canvas.height / VH);
    // scala intera quando c'è spazio: pixel tutti uguali
    this.scale = s >= 3 ? Math.floor(s) : s;
    this.ox = Math.round((this.canvas.width - VW * this.scale) / 2);
    this.oy = Math.round((this.canvas.height - VH * this.scale) / 2);
  },
  push(scene){ this.scenes.push(scene); scene.enter?.(); Input.consume(); return scene; },
  pop(scene){ const i = this.scenes.lastIndexOf(scene); if (i >= 0) this.scenes.splice(i, 1); Input.consume(); },
  replace(scene){ this.scenes = []; return this.push(scene); },
  top(){ return this.scenes[this.scenes.length - 1]; },
  tick(){
    Input.update();
    this.frame++;
    const top = this.top();
    top?.update?.();
    for (const s of this.scenes) if (s !== top) s.bgUpdate?.();
    if (this.fade !== this.fadeTarget) this.fade += Math.sign(this.fadeTarget - this.fade) * Math.min(0.08, Math.abs(this.fadeTarget - this.fade));
  },
  render(){
    const c = this.ctx, b = this.bctx;
    b.fillStyle = '#000'; b.fillRect(0, 0, VW, VH);
    for (const s of this.scenes) s.draw?.(b);
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.fillStyle = '#0b0b14'; c.fillRect(0, 0, this.canvas.width, this.canvas.height);
    c.imageSmoothingEnabled = false;
    c.drawImage(this.buf, this.ox, this.oy, VW * this.scale, VH * this.scale);
    // interfaccia vettoriale sopra il pixel art: testo nitido a qualunque risoluzione
    c.setTransform(this.scale, 0, 0, this.scale, this.ox, this.oy);
    c.imageSmoothingEnabled = false;
    for (const s of this.scenes) s.ui?.(c);
    if (this.fade > 0){ c.fillStyle = `rgba(0,0,0,${this.fade})`; c.fillRect(0, 0, VW, VH); }
  },
  async fadeOut(){ this.fadeTarget = 1; await waitUntil(()=>this.fade >= 1); },
  async fadeIn(){ this.fadeTarget = 0; await waitUntil(()=>this.fade <= 0); },
};

export function waitUntil(cond){
  return new Promise(res=>{ const t = setInterval(()=>{ if (cond()){ clearInterval(t); res(); } }, 16); });
}
export function waitFrames(n){ const end = Game.frame + n; return waitUntil(()=>Game.frame >= end); }

// ---------------- disegno dell'interfaccia ----------------
export function font(size=8, weight=600){ return `${weight} ${size}px ${FONT}`; }
export function box(c, x, y, w, h, opt={}){
  // finestra in stile GBA: bordo bianco arrotondato, ombra, fondo blu notte sfumato
  const r = 4;
  c.save();
  const path = (ax, ay, aw, ah, ar)=>{ c.beginPath(); c.moveTo(ax + ar, ay); c.arcTo(ax + aw, ay, ax + aw, ay + ah, ar); c.arcTo(ax + aw, ay + ah, ax, ay + ah, ar); c.arcTo(ax, ay + ah, ax, ay, ar); c.arcTo(ax, ay, ax + aw, ay, ar); c.closePath(); };
  c.fillStyle = 'rgba(0,0,0,0.35)'; path(x + 1.5, y + 2, w, h, r); c.fill();
  c.fillStyle = '#f8f8f8'; path(x, y, w, h, r); c.fill();
  const g = c.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, opt.top || '#3a4a8c'); g.addColorStop(1, opt.bottom || '#1c2450');
  c.fillStyle = g; path(x + 1.5, y + 1.5, w - 3, h - 3, r - 1); c.fill();
  c.strokeStyle = 'rgba(255,255,255,0.18)'; c.lineWidth = 0.5; path(x + 2.5, y + 2.5, w - 5, h - 5, r - 1.5); c.stroke();
  c.restore();
}
export function text(c, str, x, y, opt={}){
  c.font = font(opt.size || 8, opt.weight || 600);
  c.textAlign = opt.align || 'left'; c.textBaseline = 'top';
  if (opt.shadow !== false){ c.fillStyle = 'rgba(0,0,0,0.55)'; c.fillText(str, x + 0.6, y + 0.6); }
  c.fillStyle = opt.color || '#f8f8f8'; c.fillText(str, x, y);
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
export function bar(c, x, y, w, h, frac, color, back='#202838'){
  c.fillStyle = '#101018'; c.fillRect(x - 0.5, y - 0.5, w + 1, h + 1);
  c.fillStyle = back; c.fillRect(x, y, w, h);
  c.fillStyle = color; c.fillRect(x, y, Math.max(0, Math.min(1, frac)) * w, h);
  c.fillStyle = 'rgba(255,255,255,0.35)'; c.fillRect(x, y, Math.max(0, Math.min(1, frac)) * w, h * 0.35);
}
export function cursor(c, x, y){
  const bob = Math.floor(Game.frame / 12) % 2;
  c.fillStyle = '#f8d048';
  c.beginPath(); c.moveTo(x + bob, y); c.lineTo(x + 5 + bob, y + 3.5); c.lineTo(x + bob, y + 7); c.closePath(); c.fill();
  c.strokeStyle = '#402800'; c.lineWidth = 0.6; c.stroke();
}

// ---------------- dialoghi ----------------
const NAME_TO_ID = Object.fromEntries(Object.entries(CHARACTERS).map(([id, d])=>[d.name, id]));
NAME_TO_ID.Mirko = 'mirko'; NAME_TO_ID.Sofy = 'sofy';

class DialogScene {
  constructor(lines, resolve){ this.lines = lines; this.i = 0; this.shown = 0; this.resolve = resolve; this.layout = null; }
  update(){
    const full = this.layout ? this.layout.total : 0;
    if (this.shown < full) this.shown += Input.held.b || Input.held.a ? 4 : 1.2;
    if (Input.hit('a') || Input.hit('b')){
      if (this.shown < full){ this.shown = full; return; }
      Audio.sfx('cursor');
      this.i++; this.shown = 0; this.layout = null;
      if (this.i >= this.lines.length){ Game.pop(this); this.resolve(); }
    }
  }
  ui(c){
    const [name, str] = this.lines[this.i] || ['', ''];
    const id = NAME_TO_ID[name];
    const hasFace = !!id;
    const x = 4, y = 122, w = VW - 8, h = 54;
    const tx = x + (hasFace ? 44 : 10), tw = w - (hasFace ? 52 : 20);
    if (!this.layout){ const ls = wrap(c, str, tw); this.layout = { ls, total:ls.join('').length }; }
    box(c, x, y, w, h);
    if (hasFace){
      // ritratto: il busto del personaggio ingrandito
      const sh = heroSheet(id, 1)[0][0];
      c.save(); c.beginPath(); c.rect(x + 6, y + 7, 32, 40); c.clip();
      c.fillStyle = CHARACTERS[id].color + '55'; c.fillRect(x + 6, y + 7, 32, 40);
      c.imageSmoothingEnabled = false; c.drawImage(sh, 0, 0, 16, 16, x + 6, y + 7, 32, 32);
      c.drawImage(sh, 0, 16, 16, 8, x + 6, y + 39, 32, 16);
      c.restore();
      c.strokeStyle = '#f8f8f8'; c.lineWidth = 1; c.strokeRect(x + 6, y + 7, 32, 40);
    }
    if (name){
      c.font = font(8, 700);
      const nw = c.measureText(name).width + 12;
      box(c, x + 6, y - 11, nw, 14, { top:'#c84860', bottom:'#802838' });
      text(c, name, x + 12, y - 8, { color:'#fff', weight:700 });
    }
    let left = Math.floor(this.shown);
    this.layout.ls.forEach((l, k)=>{
      const part = l.slice(0, Math.max(0, left)); left -= l.length;
      text(c, part, tx, y + 8 + k * 11, { color: name ? '#f8f8f8' : '#e8e0c8' });
    });
    if (this.shown >= this.layout.total && Math.floor(Game.frame / 16) % 2){
      c.fillStyle = '#f8d048'; c.beginPath(); c.moveTo(x + w - 14, y + h - 10); c.lineTo(x + w - 8, y + h - 10); c.lineTo(x + w - 11, y + h - 6); c.fill();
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
    if (Input.hit('a')){
      const o = this.options[this.sel];
      if (o.disabled){ Audio.sfx('cancel'); return; }
      Audio.sfx('ok'); Game.pop(this); this.resolve(this.sel);
    }
    if (Input.hit('b') && this.opt.cancel !== false){ Audio.sfx('cancel'); Game.pop(this); this.resolve(-1); }
  }
  ui(c){
    const rows = Math.min(this.options.length, this.opt.rows || 7);
    c.font = font(8);
    const w = this.opt.w || Math.max(90, ...this.options.map(o=>c.measureText(o.label).width + 30 + (o.right ? c.measureText(o.right).width + 10 : 0)), this.title ? c.measureText(this.title).width + 20 : 0);
    const h = rows * 12 + 10 + (this.title ? 13 : 0);
    const x = this.opt.x ?? (VW - w - 6), y = this.opt.y ?? Math.max(4, 118 - h);
    if (this.sel < this.scroll) this.scroll = this.sel;
    if (this.sel >= this.scroll + rows) this.scroll = this.sel - rows + 1;
    box(c, x, y, w, h);
    let yy = y + 6;
    if (this.title){ text(c, this.title, x + 8, yy, { color:'#f8d048', weight:700 }); yy += 13; }
    for (let k = 0; k < rows; k++){
      const i = k + this.scroll, o = this.options[i];
      if (!o) break;
      text(c, o.label, x + 16, yy + k * 12, { color: o.disabled ? '#8890a8' : o.color || '#f8f8f8' });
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
      box(c, (VW - w) / 2, 4 + k * 15, w, 13, { top:'#2a6a48', bottom:'#14402a' });
      text(c, t.msg, VW / 2, 6.5 + k * 15, { size:7, align:'center' });
      c.globalAlpha = 1;
    });
  },
};
