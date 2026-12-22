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
    document.getElementById('stage')?.addEventListener('pointerdown', e=>{ this._tap = true; this.tapAt = { x:e.clientX, y:e.clientY }; });
  },
  initTouch(){
    const pad = document.getElementById('touch');
    if (!pad) return;
    this.initStick(pad.querySelector('.stick'));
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
      if (btn){ this._touch[btn] = (this._touch[btn] || 0) + 1; this._latch[btn] = true; this.rumble(8, 0); }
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
  // floating analog stick: it recentres under the thumb; menus read it as a four-way pad
  initStick(zone){
    if (!zone) return;
    const base = zone.querySelector('.base'), knob = zone.querySelector('.knob'); let id = null, ox = 0, oy = 0;
    const R = 46;
    const set = (x, y)=>{
      const d = Math.hypot(x, y), k = d > R ? R / d : 1; x *= k; y *= k;
      knob.style.transform = `translate(${x}px, ${y}px)`;
      this._stick = d > R * 0.16 ? { x:x / R, y:y / R } : null;
      const old = this._dirs || '', ax = Math.abs(x), ay = Math.abs(y);
      const dir = Math.max(ax, ay) < R * 0.42 ? '' : ax > ay ? (x > 0 ? 'right' : 'left') : (y > 0 ? 'down' : 'up');
      if (dir !== old){ if (old) this._touch[old] = false; if (dir){ this._touch[dir] = 1; this._latch[dir] = true; } this._dirs = dir; }
    };
    zone.addEventListener('pointerdown', e=>{
      e.preventDefault(); e.stopPropagation(); if (id !== null) return;
      id = e.pointerId; zone.setPointerCapture?.(id); zone.classList.add('on');
      const r = zone.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      // the base slides towards the thumb, but not out of the zone
      ox = Math.max(r.left + 50, Math.min(r.right - 50, e.clientX)); oy = Math.max(r.top + 50, Math.min(r.bottom - 50, e.clientY));
      base.style.transform = `translate(${ox - cx}px, ${oy - cy}px)`; set(e.clientX - ox, e.clientY - oy);
    });
    zone.addEventListener('pointermove', e=>{ if (e.pointerId === id) set(e.clientX - ox, e.clientY - oy); });
    const up = e=>{ if (e.pointerId !== id) return; id = null; set(0, 0); base.style.transform = ''; zone.classList.remove('on'); };
    zone.addEventListener('pointerup', up); zone.addEventListener('pointercancel', up);
    addEventListener('blur', ()=>{ if (id !== null) up({ pointerId:id }); });
  },
  // movement vector, length 0..1; analog from the stick or the gamepad
  axis(){
    const s = this._stick || this._padAxis;
    if (s){ const d = Math.hypot(s.x, s.y); return { x:s.x / Math.max(1, d), y:s.y / Math.max(1, d), len:Math.min(1, d), analog:true }; }
    const x = (this.held.right ? 1 : 0) - (this.held.left ? 1 : 0), y = (this.held.down ? 1 : 0) - (this.held.up ? 1 : 0), d = Math.hypot(x, y) || 1;
    return { x:x / d, y:y / d, len:x || y ? 1 : 0, analog:false };
  },
  pollPad(){
    this._pad = {}; this._padAxis = null;
    const pads = navigator.getGamepads?.() || [];
    for (const p of pads){
      if (!p) continue;
      const b = i=>p.buttons[i]?.pressed;
      const ax = p.axes[0] || 0, ay = p.axes[1] || 0;
      if (Math.hypot(ax, ay) > 0.2) this._padAxis = { x:ax, y:ay };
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
  // haptics: the phone's motor for touch play, the rumble motors for a gamepad
  haptics:true,
  rumble(ms, power=0.5){
    if (!this.haptics) return;
    if (this.lastDevice === 'gamepad'){
      if (power) for (const p of navigator.getGamepads?.() || []) p?.vibrationActuator?.playEffect?.('dual-rumble', { duration:ms * 1.5, strongMagnitude:power, weakMagnitude:Math.min(1, power + 0.2) })?.catch?.(()=>{});
    } else if (this.lastDevice === 'touch'){ try { navigator.vibrate?.(ms); } catch {} }
  },
  hit(k){ return this.held[k] && !this.prev[k]; },
  rep(k){ const t = this.repT[k]; return t === 1 || (t > 18 && (t - 18) % 5 === 0); },
  // annulla le pressioni in corso (dopo un cambio di scena, per non confermare due volte)
  consume(){ for (const k of BUTTONS){ if (this.held[k]) this.repT[k] = 999; this.prev[k] = this.held[k]; } },
  anyHit(){ return BUTTONS.some(k=>this.hit(k)); },
};
