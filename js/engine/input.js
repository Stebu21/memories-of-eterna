// Input unificato: tastiera, touch (pulsanti a schermo) e gamepad.
// Pulsanti logici: up down left right a b start select.
//   held[k]    tenuto premuto
//   hit(k)     premuto in questo fotogramma
//   rep(k)     premuto o ripetuto (per i menu: ripete dopo 18 fotogrammi ogni 5)

const KEYMAP = {
  ArrowUp:'up', KeyW:'up', ArrowDown:'down', KeyS:'down', ArrowLeft:'left', KeyA:'left', ArrowRight:'right', KeyD:'right',
  KeyZ:'a', Space:'a', Enter:'a', KeyJ:'a',
  KeyX:'b', Backspace:'b', ShiftLeft:'b', ShiftRight:'b', KeyK:'b',
  Escape:'start', KeyM:'start', KeyC:'start', Tab:'start',
  KeyV:'select', KeyQ:'select',
};
export const BUTTONS = ['up','down','left','right','a','b','start','select'];

export const Input = {
  held:{}, prev:{}, repT:{}, _kb:{}, _touch:{}, _pad:{}, _latch:{},
  lastDevice:'keyboard',
  init(){
    addEventListener('keydown', e=>{
      const k = KEYMAP[e.code];
      if (!k) return;
      e.preventDefault();
      this._kb[k] = true; this._latch[k] = true; this.lastDevice = 'keyboard';
    });
    addEventListener('keyup', e=>{ const k = KEYMAP[e.code]; if (k){ this._kb[k] = false; e.preventDefault(); } });
    addEventListener('blur', ()=>{ this._kb = {}; this._touch = {}; });
    this.initTouch();
    document.getElementById('stage')?.addEventListener('pointerdown', ()=>{ this._tap = true; });
  },
  initTouch(){
    const pad = document.getElementById('touch');
    if (!pad) return;
    const show = ()=>{ document.body.classList.add('touch'); this.lastDevice = 'touch'; };
    addEventListener('touchstart', show, { passive:true, once:true });
    if (matchMedia('(pointer: coarse)').matches) show();
    // un pulsante può essere tenuto da più dita; un dito che scivola passa da un pulsante all'altro (croce)
    const active = new Map();   // pointerId -> button
    const press = (id, btn)=>{
      const old = active.get(id);
      if (old === btn) return;
      if (old) this._touch[old] = Math.max(0, (this._touch[old] || 1) - 1) || false;
      active.set(id, btn);
      if (btn){ this._touch[btn] = (this._touch[btn] || 0) + 1; this._latch[btn] = true; navigator.vibrate?.(8); }
    };
    const btnAt = (x, y)=>{
      const el = document.elementFromPoint(x, y);
      const b = el?.closest?.('[data-btn]');
      return b ? b.dataset.btn : null;
    };
    pad.addEventListener('pointerdown', e=>{ e.preventDefault(); pad.setPointerCapture?.(e.pointerId); press(e.pointerId, btnAt(e.clientX, e.clientY)); show(); });
    pad.addEventListener('pointermove', e=>{ if (active.has(e.pointerId)) press(e.pointerId, btnAt(e.clientX, e.clientY)); });
    const up = e=>{ press(e.pointerId, null); active.delete(e.pointerId); };
    pad.addEventListener('pointerup', up); pad.addEventListener('pointercancel', up);
    pad.addEventListener('contextmenu', e=>e.preventDefault());
    // iOS Safari ignores user-scalable=no: tapping A twice to advance a dialog zoomed the page
    // onto the buttons and left the game unplayable. Cancel the touch events behind double-tap
    // and pinch zoom (pointer events have already fired, so the buttons still work).
    const stop = e=>{ if (e.cancelable) e.preventDefault(); };
    for (const t of ['touchstart', 'touchmove', 'touchend']) pad.addEventListener(t, stop, { passive:false });
    for (const t of ['gesturestart', 'gesturechange', 'gestureend', 'dblclick']) document.addEventListener(t, stop, { passive:false });
    let lastEnd = 0;
    document.addEventListener('touchend', e=>{ const now = performance.now(); if (now - lastEnd < 400) stop(e); lastEnd = now; }, { passive:false });
    document.addEventListener('touchmove', e=>{ if (e.touches.length > 1) stop(e); }, { passive:false });
  },
  pollPad(){
    this._pad = {};
    const pads = navigator.getGamepads?.() || [];
    for (const p of pads){
      if (!p) continue;
      const b = i=>p.buttons[i]?.pressed;
      const ax = p.axes[0] || 0, ay = p.axes[1] || 0;
      const st = {
        up: b(12) || ay < -0.5, down: b(13) || ay > 0.5, left: b(14) || ax < -0.5, right: b(15) || ax > 0.5,
        a: b(0), b: b(1) || b(2), start: b(9) || b(3), select: b(8),
      };
      for (const k of BUTTONS) if (st[k]){ this._pad[k] = true; this.lastDevice = 'gamepad'; }
    }
  },
  update(){
    this.tap = !!this._tap; this._tap = false;
    this.pollPad();
    this.prev = this.held;
    this.held = {};
    for (const k of BUTTONS){
      // un tocco o un tasto premuti e lasciati tra due fotogrammi contano comunque una volta
      this.held[k] = !!(this._kb[k] || this._touch[k] || this._pad[k] || this._latch[k]);
      if (this.held[k]) this.repT[k] = (this.repT[k] || 0) + 1; else this.repT[k] = 0;
    }
    this._latch = {};
  },
  hit(k){ return this.held[k] && !this.prev[k]; },
  rep(k){ const t = this.repT[k]; return t === 1 || (t > 18 && (t - 18) % 5 === 0); },
  // annulla le pressioni in corso (dopo un cambio di scena, per non confermare due volte)
  consume(){ for (const k of BUTTONS){ if (this.held[k]) this.repT[k] = 999; this.prev[k] = this.held[k]; } },
  anyHit(){ return BUTTONS.some(k=>this.hit(k)); },
};
