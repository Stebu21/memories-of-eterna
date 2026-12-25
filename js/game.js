// Motore di gioco: scena, telecamera, giocatore, nemici, combattimento, compagni.
import { THREE, TAU, clamp, lerp, damp, dampAng, angDiff, smooth, dist2, sleep } from './core.js';
import { U, Post, Particles, ringMat, slashMat, glow } from './gfx.js';
import { World, ZONES, PROPS } from './world.js';
import { build, Kit } from './models.js';
import { HEROES, FOES, genItem, money, RAR } from './data.js';
import { usa, limite, supporto } from './abilita.js';
import { gattiSu, togli } from './gatti.js';
import { freccia } from './creature.js';
import * as snd from './audio.js';
import { UI } from './ui.js';
import { STORY } from './storia.js';
import { fineFesta } from './festa.js';
import { MEZZI, alt, alterna, guida, posa, scendi, scorta, smonta, sprona } from './cavalcature.js';
import { livello, posizione } from './campagna.js';

const V = new THREE.Vector3(),
  V2 = new THREE.Vector3(),
  up = new THREE.Vector3(0, 1, 0),
  KEY = 'eterna3d.salvataggio';
// salvataggi delle versioni precedenti: abilità di Mirk rinominate e capitolo della mappa
function migra(s) {
  if (!s?.flags) return s;
  // le partite nate prima della scelta sono cominciate con Ste e Riki
  if (!['riki', 'fabri', 'mirko'].includes(s.pro)) {
    s.pro = 'riki';
    s.flags.da_riki = 1;
  }
  const f = s.flags;
  // abilità che hanno cambiato nome: i gradi già comprati restano
  for (const [h, L] of [
    ['mirko', [['liana', 'granata'], ['spore', 'mine'], ['radici', 'carica'], ['rovo', 'ponte']]],
    ['fabri', [['ballata', 'raffica'], ['ninna', 'agguato'], ['accordo', 'pioggia'], ['ristoro', 'fusa']]],
    ['ste', [['gelo', 'ora_blu'], ['folgore', 'ora_rossa'], ['incendio', 'istante'], ['meteora', 'crepuscolo']]],
  ])
    for (const [a, b] of L)
      if (s.sk?.[`${h}.${a}`]) {
        s.sk[`${h}.${b}`] = s.sk[`${h}.${a}`];
        delete s.sk[`${h}.${a}`];
      }
  if (f.r_spartito) {
    f.r_cuscino = 1;
    delete f.r_spartito;
  }
  if (f.sigillo_vespro && !f.mappa_ok && !f.mappa_inizio) {
    // chi aveva già liberato Samarate c'è arrivato: la mappa, per lui, è cosa fatta
    if (f.sigillo_notte) {
      for (const k of ['mappa_prova', 'mappa_inizio', 'punto_piazza', 'punto_brughiera', 'punto_cotonificio', 'bisonte_ok', 'mappa_ok', 'r_mappa']) f[k] = 1;
      s.q.gallarate = 1;
    } else if (s.zone === 'samarate') {
      s.zone = 'jerago';
      s.check = null;
    }
  }
  return s;
}

export const G = (window.ETERNA = {
  S: null,
  ents: [],
  shots: [],
  zonesFx: [],
  inter: [],
  time: 0,
  mode: 'title',
  yaw: 0,
  pitch: 0.24,
  dist: 6.4,
  shake: 0,
  stop: 0,
  keys: {},
  mob: { x: 0, y: 0 },
  set: { q: 2, m: 0.5, s: 0.7, sens: 1, inv: false },
  init(canvas) {
    const r = (this.r = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' }));
    r.shadowMap.enabled = true;
    r.info.autoReset = true;
    this.scene = new THREE.Scene();
    this.cam = new THREE.PerspectiveCamera(58, 1, 0.1, 1000);
    this.post = new Post(r);
    this.world = new World(this.scene);
    this.fx = new Particles();
    this.world.fx = this.fx;
    this.scene.add(this.fx.mesh);
    this.rings = [];
    for (let i = 0; i < 26; i++) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), ringMat());
      m.visible = false;
      m.renderOrder = 2;
      this.scene.add(m);
      this.rings.push(m);
    }
    this.slashes = [];
    const sg = new THREE.RingGeometry(0.62, 1, 26, 1, 0, 2.6);
    {
      const p = sg.attributes.position,
        u = sg.attributes.uv;
      for (let i = 0; i < p.count; i++) {
        const x = p.getX(i),
          y = p.getY(i);
        u.setXY(i, Math.atan2(y, x) / 2.6, (Math.hypot(x, y) - 0.62) / 0.38);
      }
    }
    for (let i = 0; i < 8; i++) {
      const m = new THREE.Mesh(sg, slashMat());
      m.visible = false;
      m.userData.t = 9;
      this.scene.add(m);
      this.slashes.push(m);
    }
    this.marker = glow('#ffd58a', 1.1, 0.9);
    this.scene.add(this.marker);
    this.lockS = glow('#ff5a4a', 0.5, 1);
    this.scene.add(this.lockS);
    this.target = new THREE.Vector3();
    try {
      Object.assign(this.set, JSON.parse(localStorage.getItem('eterna3d.opzioni') || '{}'));
    } catch {}
    this.applySet();
    addEventListener('resize', () => this.resize());
    this.resize();
    this.input(canvas);
    let last = performance.now(),
      acc = 0,
      fr = 0;
    this.loop = now => {
      requestAnimationFrame(this.loop);
      if (this.manual) return;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      this.frame(dt);
      acc += dt;
      fr++;
      if (acc > 3) {
        const fps = fr / acc;
        acc = fr = 0;
        if (this.mode === 'play' && document.hasFocus()) {
          if (fps < 34 && this.scale > 0.55) {
            this.scale -= 0.15;
            this.resize();
          } else if (fps > 57 && this.scale < 1) {
            this.scale = Math.min(1, this.scale + 0.05);
            this.resize();
          }
        }
      }
    };
    requestAnimationFrame(this.loop);
  },
  scale: 1,
  applySet() {
    snd.setVol(this.set.m, this.set.s);
    const q = this.set.q;
    if (this.post) {
      this.post.samples = q > 1 ? 4 : 0;
      this.world.q = q;
      this.world.sunL.shadow.mapSize.setScalar(q > 1 ? 2048 : 1024);
      this.world.sunL.shadow.map?.dispose();
      this.world.sunL.shadow.map = null;
      this.world.sunL.castShadow = q > 0;
      this.resize();
    }
    try {
      localStorage.setItem('eterna3d.opzioni', JSON.stringify(this.set));
    } catch {}
  },
  resize() {
    const w = innerWidth,
      h = innerHeight,
      d = Math.min(devicePixelRatio || 1, [0.8, 1, 1.5][this.set.q]) * this.scale;
    this.r.setPixelRatio(1);
    this.r.setSize(Math.max(2, (w * d) | 0), Math.max(2, (h * d) | 0), false);
    this.cam.aspect = w / h;
    this.cam.fov = w < h ? 72 : 58;
    this.cam.updateProjectionMatrix();
    this.post.size(Math.max(2, (w * d) | 0), Math.max(2, (h * d) | 0));
  },

  /* ---------- Comandi ---------- */
  input(cv) {
    const K = this.keys;
    addEventListener('keydown', e => {
      if (e.target.matches?.('input,textarea')) return;
      const k = e.code;
      if (['Tab', 'Space', 'ArrowUp', 'ArrowDown'].includes(k)) e.preventDefault();
      if (e.repeat) return;
      K[k] = 1;
      UI.key(k, e);
      if (this.mode !== 'play' || UI.open) return;
      this.press(k);
    });
    addEventListener('keyup', e => {
      K[e.code] = 0;
      if (e.code === 'KeyQ') this.blockK = 0;
    });
    addEventListener('blur', () => {
      for (const k in K) K[k] = 0;
      this.blockK = this.blockM = 0;
    });
    cv.addEventListener('mousedown', e => {
      snd.start();
      if (this.mode !== 'play' || UI.open) return;
      if (document.pointerLockElement !== cv && !this.noLock) {
        try {
          const p = cv.requestPointerLock();
          p?.catch?.(() => {
            this.noLock = 1;
          });
        } catch {
          this.noLock = 1;
        }
      }
      if (e.button === 0) this.attack();
      if (e.button === 2) {
        this.drag = 1;
        if (document.pointerLockElement === cv) {
          this.blockM = 1;
          this.blockT = this.time;
        }
      }
    });
    addEventListener('mouseup', e => {
      if (e.button === 2) {
        this.drag = 0;
        this.blockM = 0;
      }
    });
    cv.addEventListener('contextmenu', e => e.preventDefault());
    addEventListener('mousemove', e => {
      if (this.mode !== 'play' || UI.open) return;
      if (document.pointerLockElement === cv || this.drag) this.look(e.movementX, e.movementY);
    });
    cv.addEventListener(
      'wheel',
      e => {
        this.dist = clamp(this.dist + Math.sign(e.deltaY) * 0.6, 3.4, 10);
      },
      { passive: true },
    );
    document.addEventListener('pointerlockerror', () => {
      this.noLock = 1;
    });
    let id = null,
      sx,
      sy,
      look = null;
    const J = document.getElementById('joy');
    cv.addEventListener(
      'touchstart',
      e => {
        snd.start();
        document.body.classList.add('touch');
        // nei dialoghi basta toccare un punto qualunque
        if (UI.dl) UI.adv?.();
        else for (const t of e.changedTouches)
          if (t.clientX < innerWidth * 0.42 && id === null) {
            id = t.identifier;
            sx = t.clientX;
            sy = t.clientY;
            J.style.cssText = `left:${sx}px;top:${sy}px;opacity:1`;
          } else look = { i: t.identifier, x: t.clientX, y: t.clientY };
        e.preventDefault();
      },
      { passive: false },
    );
    cv.addEventListener(
      'touchmove',
      e => {
        for (const t of e.changedTouches)
          if (t.identifier === id) {
            const dx = t.clientX - sx,
              dy = t.clientY - sy,
              l = Math.hypot(dx, dy) || 1,
              m = Math.min(l, 55);
            this.mob = { x: ((dx / l) * m) / 55, y: ((dy / l) * m) / 55 };
            J.firstElementChild.style.transform = `translate(${(dx / l) * m}px,${(dy / l) * m}px)`;
          } else if (look?.i === t.identifier) {
            this.look((t.clientX - look.x) * 2, (t.clientY - look.y) * 2);
            look.x = t.clientX;
            look.y = t.clientY;
          }
        e.preventDefault();
      },
      { passive: false },
    );
    const end = e => {
      for (const t of e.changedTouches) {
        if (t.identifier === id) {
          id = null;
          this.mob = { x: 0, y: 0 };
          J.style.cssText = J.firstElementChild.style.cssText = '';
        }
        if (look?.i === t.identifier) look = null;
      }
    };
    cv.addEventListener('touchend', end);
    cv.addEventListener('touchcancel', end);
  },
  look(dx, dy) {
    const s = 0.0024 * this.set.sens;
    this.yaw -= dx * s;
    this.pitch = clamp(this.pitch + dy * s * (this.set.inv ? -1 : 1), -0.3, 1.15);
    this.lookT = this.time;
  },
  press(k) {
    const m = {
      Space: () => this.dodge(),
      KeyE: () => this.use(),
      KeyR: () => this.potion(),
      KeyF: () => this.attack(),
      Tab: () => this.lockOn(),
      KeyT: () => this.cambia(),
      KeyG: () => this.limit(),
      KeyV: () => alterna(this),
      Digit1: () => this.ability(0),
      Digit2: () => this.ability(1),
      Digit3: () => this.ability(2),
      Digit4: () => this.ability(3),
      KeyQ: () => {
        this.blockK = 1;
        this.blockT = this.time;
      },
    };
    m[k]?.();
  },

  /* ---------- Squadra ---------- */
  // La squadra ha livello, attributi ed equipaggiamento in comune; ogni eroe ha i suoi moltiplicatori.
  look3d(h) {
    const o = { ...HEROES[h].look },
      w = this.S?.eq?.arma;
    if (w?.rar > 1) o.wg = RAR[w.rar][1];
    return o;
  },
  // l'amico scelto all'inizio, che parte con Ste; gli altri si ritrovano per strada
  get pro() {
    return this.S?.pro || 'riki';
  },
  // condizione di una battuta: vedi l'inizio di trama.js
  vale(c) {
    return !c || c.split(' ').every(k => (k[0] === '+' ? this.S.party.includes(k.slice(1)) : k[0] === '-' ? !this.S.party.includes(k.slice(1)) : k[0] === '!' ? !k.slice(1).split(',').includes(this.pro) : k.split(',').includes(this.pro)));
  },
  newGame(pro = 'riki') {
    this.S = {
      v: 1,
      pro,
      lvl: 1,
      xp: 0,
      pts: 0,
      sp: 0,
      attr: { pot: 3, tem: 3, arc: 3, des: 3 },
      sk: {},
      oro: 60,
      inv: [],
      eq: {},
      pot: 4,
      items: {},
      who: pro,
      team: ['ste'],
      party: ['ste', pro],
      hpf: {},
      lim: 0,
      zone: { riki: 'varese', fabri: 'castiglione', mirko: 'jerago' }[pro],
      flags: { ['da_' + pro]: 1, prologo: 1 },
      quests: {},
      got: {},
      q: {},
      seen: {},
      side: {},
      t: 0,
    };
    this.S.eq.arma = { ...genItem('arma', 1, 0, 'varese'), name: 'Tempra dell’Accademia' };
    this.S.eq.armatura = { ...genItem('armatura', 1, 0, 'varese'), name: 'Veste da viaggio' };
  },
  rank(h, a) {
    return this.S.lvl >= a[5] ? this.S.sk[h + '.' + a[0]] || 1 : 0;
  },
  stats(h = this.P?.h || this.S.who) {
    const S = this.S,
      e = Object.values(S.eq).filter(Boolean),
      sum = k => e.reduce((a, i) => a + (i[k] || 0), 0),
      H = HEROES[h],
      P = k => S.sk[k] || 0,
      A = S.attr;
    return {
      hp: Math.round((100 + A.tem * 12 + S.lvl * 13 + sum('hp')) * (1 + 0.1 * P('scorza')) * H.hp),
      vig: 84 + A.arc * 4 + sum('vig'),
      dmg: (S.eq.arma?.dmg || 8) * (1 + A.pot * 0.05) * H.dm,
      base: 1 + 0.08 * P('vigore'),
      abil: 1 + A.arc * 0.04 + sum('abil') / 100 + (S.items.compasso_zii ? 0.04 : 0),
      arm: sum('arm') + A.tem,
      crit: 5 + A.des * 1.6 + sum('crit') + (S.items.campana ? 3 : 0),
      spd: 5.5 * H.spd * (1 + A.des * 0.008 + 0.04 * P('lesto')),
      reg: 7 * (1 + 0.15 * P('flusso')),
      cdr: 1 - Math.min(0.35, A.arc * 0.012),
    };
  },
  compagni() {
    return this.ents.filter(e => e.comp);
  },
  // T: passa la guida a un compagno. L'entita' del giocatore resta la stessa, cambiano corpo e posto.
  cambia(h) {
    const P = this.P;
    if (!P || this.mode !== 'play' || this.festa || ['roll', 'dash', 'hit'].includes(P.st) || P.dance) return;
    const l = this.compagni().filter(e => !e.ally && e.st !== 'die');
    const c = h ? l.find(e => e.h === h) : l[0];
    if (!c) return P.st === 'die' ? null : UI.toast(this.compagni().length ? 'I compagni sono a terra' : 'Nessun compagno in campo');
    this.scambia(c);
    snd.sfx('cambio');
    this.fx.emit(P.p.x, P.p.y + 1, P.p.z, HEROES[P.h].c, { n: 26, sp: 3, up: 2, life: 0.7, g: 0 });
    P.inv = Math.max(P.inv || 0, this.time + 0.5);
  },
  scambia(c) {
    const P = this.P,
      S = this.S;
    (this.cds ||= {})[P.h] = [P.cd, this.time];
    if (P.cav) scendi(this);
    for (const k of ['h', 'rig', 'sciolto', 'p', 'yaw', 'hp', 'max', 'n', 'shield', 'st', 'k', 'dur', 'v', 'sp']) [P[k], c[k]] = [c[k], P[k]];
    if (P.st !== 'die') P.st = 'idle';
    if (c.st !== 'die') c.st = 'idle';
    c.C = HEROES[c.h];
    const o = this.cds[P.h];
    P.cd = o ? o[0].map(v => Math.max(0, v - (this.time - o[1]))) : [0, 0, 0, 0];
    S.who = P.h;
    // chi lascia la guida va in fondo alla fila, cosi' T li alterna tutti
    this.ents = this.ents.filter(e => e !== c).concat(c);
    S.team = this.compagni().filter(e => !e.ally).map(e => e.h);
    P.combo = 0;
    P.queue = 0;
    this.lock = null;
    UI.dirty = 1;
  },
  // Dal pannello Squadra: chi scende in campo
  schiera(h) {
    const S = this.S;
    if (this.fight > 0) return UI.toast('Non mentre combatti');
    if (h === S.who) return;
    if (S.team.includes(h)) S.team = S.team.filter(x => x !== h);
    else {
      S.team.push(h);
      if (S.team.length > 2) S.team.shift();
    }
    this.spawnComps();
  },
  guida(h) {
    const S = this.S;
    if (this.fight > 0) return UI.toast('Non mentre combatti');
    if (h === S.who) return;
    const old = S.who;
    S.team = S.team.filter(x => x !== h);
    if (S.team.length < 2) S.team.push(old);
    S.who = h;
    const P = this.P;
    P.h = h;
    P.n = HEROES[h].n;
    P.cd = [0, 0, 0, 0];
    this.reskin();
    P.max = this.stats().hp;
    P.hp = P.max;
    this.spawnComps();
  },
  recluta(h) {
    const S = this.S;
    if (S.party.includes(h)) return;
    S.party.push(h);
    if (S.team.length < 2) S.team.push(h);
    UI.dirty = 1;
  },
  // scorte usabili dallo Zaino
  oggetto(k) {
    const S = this.S,
      P = this.P;
    if (!(S.items[k] > 0) || P.st === 'die') return;
    S.items[k]--;
    if (k !== 'etere')
      for (const e of [P, ...this.compagni()]) {
        if (e.st === 'die') e.st = 'idle';
        e.hp = e.max;
      }
    if (k !== 'granpozione') {
      P.vig = this.stats().vig;
      P.cd = [0, 0, 0, 0];
    }
    if (k === 'elisir') this.carica(100);
    snd.sfx('heal');
    UI.dirty = 1;
  },
  limit() {
    const S = this.S,
      P = this.P;
    if (!P || P.st === 'die' || P.cav || this.mode !== 'play') return;
    if (S.lim < 100) return UI.toast('La mossa limite si carica combattendo');
    if (!this.foes().some(e => dist2(e.p, P.p) < 24)) return UI.toast('Nessun nemico vicino');
    S.lim = 0;
    limite(this, P);
    UI.dirty = 1;
  },
  carica(n) {
    const S = this.S,
      a = S.lim;
    S.lim = clamp(a + n, 0, 100);
    if (a < 100 && S.lim >= 100) {
      snd.sfx('limite');
      UI.toast('Mossa limite pronta (G)', '#ffd76a');
    }
  },
  xpNeed() {
    return Math.round(70 + this.S.lvl * 62 + this.S.lvl ** 2 * 9);
  },
  gainXp(n) {
    const S = this.S;
    S.xp += Math.round(n);
    while (S.xp >= this.xpNeed()) {
      S.xp -= this.xpNeed();
      S.lvl++;
      S.pts += 2;
      S.sp += 2;
      const P = this.P,
        ab = HEROES[P.h].ab.find(a => a[5] === S.lvl);
      for (const c of this.compagni()) {
        c.max = this.stats(c.h).hp;
        if (c.st !== 'die') c.hp = c.max;
      }
      P.max = this.stats().hp;
      P.hp = P.max;
      P.vig = this.stats().vig;
      snd.sfx('lvl');
      this.fx.emit(P.p.x, P.p.y + 1, P.p.z, '#ffd76a', { n: 70, sp: 5, up: 4, life: 1.2, g: 3 });
      UI.banner(`Livello ${S.lvl}`, ab ? `Nuove abilità per tutta la squadra. ${HEROES[P.h].n}: ${ab[1]}.` : document.body.classList.contains('touch') ? 'Tocca il tuo nome per spendere i punti.' : 'Premi K per spendere i punti.');
    }
    UI.dirty = 1;
  },
  gainMoney(n) {
    n = Math.round(n);
    this.S.oro += n;
    snd.sfx('coin');
    UI.toast(`+${money(n)}`);
  },
  gainItem(i) {
    this.S.inv.push(i);
    snd.sfx('pick');
    UI.toast(`${i.name}`, RAR[i.rar][1]);
    if (this.S.inv.length > 40) {
      this.S.inv.sort((a, b) => a.val - b.val);
      this.S.oro += this.S.inv.shift().val;
    }
  },
  equip(i) {
    const S = this.S,
      o = S.eq[i.slot];
    S.inv = S.inv.filter(x => x !== i);
    if (o) S.inv.push(o);
    S.eq[i.slot] = i;
    if (i.slot === 'arma') this.reskin();
    this.P.max = this.stats().hp;
    this.P.hp = Math.min(this.P.hp, this.P.max);
    snd.sfx('pick');
  },
  reskin() {
    const P = this.P;
    if (P.cav) scendi(this);
    P.sciolto?.dispose();
    P.sciolto = null;
    this.scene.remove(P.rig.group);
    P.rig.dispose();
    P.rig = build(this.look3d(P.h));
    this.scene.add(P.rig.group);
  },
  sigilli() {
    const F = this.S.flags;
    return ['alba', 'meriggio', 'vespro', 'notte'].filter(k => F['sigillo_' + k]).length;
  },
  zlvl() {
    if (this.S.flags.prologo) return 1;
    if (this.zoneId === 'provincia') return livello(this.P?.p.x || 0, this.P?.p.z || 0);
    const base = { varese: 0, vedano: 0, castiglione: 1, jerago: 2, gallarate: 2.5, samarate: 3, sacromonte: 4 }[this.zoneId] ?? 0;
    return 1 + Math.max(base, this.zoneId === 'varese' ? this.sigilli() * 0.6 : 0) * 1.6;
  },
  // alla festa guida Ste da solo: nel salvataggio resta la squadra di prima
  daSalvare() {
    return this.festa ? { ...this.S, ...this.festa.s } : this.S;
  },
  save(q) {
    const S = this.S;
    if (!S || this.noSave) return;
    if (this.zoneId && !this.scena) S.zone = this.zoneId;
    if (this.zoneId === 'provincia' && this.P && !this.scena) S.prov = posizione();
    try {
      localStorage.setItem(KEY, JSON.stringify(this.daSalvare()));
      if (!q) UI.toast('Partita salvata');
    } catch {
      if (!q) UI.toast('Il browser non permette di salvare: usa il codice nel menu');
    }
  },
  saved() {
    try {
      return migra(JSON.parse(localStorage.getItem(KEY)));
    } catch {
      return null;
    }
  },
  code() {
    return btoa(unescape(encodeURIComponent(JSON.stringify(this.daSalvare()))));
  },
  fromCode(c) {
    const s = JSON.parse(decodeURIComponent(escape(atob(c.trim()))));
    if (s.v !== 1 || !HEROES[s.who] || !s.flags || !ZONES[s.zone]) throw 0;
    return migra(s);
  },

  /* ---------- Caricamento zona ---------- */
  // o: at posto d'arrivo, scena luogo di una scena (senza nemici e missioni), look aspetto di chi guida, soli niente compagni
  async enter(id, o = {}) {
    this.mode = 'load';
    document.exitPointerLock?.();
    if (this.festa && !o.scena) fineFesta();
    const S = this.S,
      day = !!S.flags.eterna_vinta,
      Z = { ...ZONES[id] };
    if (day && !o.scena) Z.sub = 'Il tempo scorre di nuovo';
    await UI.loading(Z, true);
    if (UI.bk) UI.bk.style.opacity = 0;
    this.clearEnts();
    this.world.load(id, day, o.cielo);
    this.zoneId = id;
    this.scena = !!o.scena;
    if (!o.scena) S.zone = id;
    this.tinta(this.world.Z);
    this.regia = this.wide = null;
    this.peace = false;
    this.cds = {};
    const P = (this.P = this.actor({ player: 1, team: 0, h: S.who, rig: build(o.look || this.look3d(S.who)), x: 0, z: 0, r: 0.42, n: HEROES[S.who].n }));
    const st = this.stats();
    P.max = st.hp;
    P.hp = st.hp;
    P.vig = st.vig;
    P.cd = [0, 0, 0, 0];
    this.tb = {};
    const s = o.at || (id === 'provincia' && S.prov) || this.world.S.spawn;
    P.p.set(s[0], 0, s[1]);
    if (!o.scena) this.world.solve(P.p, 0.5);
    P.yaw = s[2] ?? (Math.abs(s[0]) < 0.5 ? (s[1] > 0 ? Math.PI : 0) : Math.atan2(-s[0], -s[1]));
    this.yaw = P.yaw + Math.PI;
    this.pitch = 0.2;
    P.p.y = this.world.height(P.p.x, P.p.z);
    this.lock = null;
    this.bossE = null;
    this.gateV = null;
    this.fight = 0;
    this.shake = 0;
    if (!o.scena) {
      this.spawnComps();
      STORY.zone(id);
    } else o.scena();
    snd.music(o.musica || id);
    snd.setCombat(0);
    this.cm = 0;
    this.camSnap = 1;
    this.talkE = null;
    this.frame(0.016);
    if (!o.scena) this.save(true);
    await UI.loading(Z, false);
    this.mode = 'play';
    if (!o.scena) {
      UI.zone(Z);
      STORY.enter(id);
    }
  },
  tinta(Z) {
    const F = this.post.fin.uniforms;
    F.sh.value.set(Z.sh);
    F.hi.value.set(Z.hi);
    F.fade.value = 1;
    F.hurt.value = 0;
  },
  clearEnts() {
    togli(this);
    this.nanna = 0;
    for (const e of this.ents) this.drop(e);
    this.ents = [];
    for (const s of this.shots) this.scene.remove(s.m);
    this.shots = [];
    this.zonesFx = [];
    for (const i of this.inter) i.gl && this.scene.remove(i.gl);
    this.inter = [];
    this.rings.forEach(r => (r.visible = false));
    this.P = null;
    this.world.barca = 0;
    this.timers = [];
    this.boss = null;
  },
  drop(e) {
    smonta(this, e);
    e.sciolto?.dispose();
    this.scene.remove(e.rig.group);
    e.rig.dispose();
  },
  actor(o) {
    const e = {
      p: new THREE.Vector3(o.x, 0, o.z),
      v: new THREE.Vector3(),
      yaw: o.ry || 0,
      st: 'idle',
      k: 0,
      sp: 0,
      hp: 1,
      max: 1,
      cdT: 0,
      slow: 0,
      dot: 0,
      stun: 0,
      fl: 0,
      ...o,
    };
    e.p.y = this.world.height(o.x, o.z);
    e.home = e.p.clone();
    this.scene.add(e.rig.group);
    e.rig.group.position.copy(e.p);
    this.ents.push(e);
    return e;
  },
  foe(id, x, z, o = {}) {
    const D = FOES[id],
      l = (o.lvl || this.zlvl()) + (o.elite ? 1.5 : 0),
      el = o.elite ? 2.3 : 1;
    const e = this.actor({
      team: 1,
      id,
      D,
      n: o.n || D.n,
      rig: build({ ...D.m, h: (D.m.h || 1) * (o.elite ? 1.35 : 1) }),
      x,
      z,
      r: (D.r || 0.5) * (o.elite ? 1.3 : 1),
      ry: Math.random() * 6,
      lvl: l,
      elite: o.elite,
      boss: D.boss,
      aggro: o.aggro,
      tag: o.tag,
    });
    e.max = e.hp = Math.round(D.hp * el * (1 + 0.3 * (l - 1)) * (1 + 0.085 * (l - 1)) * (D.boss ? 4.8 : 1.4));
    e.dmg = D.d * (1 + 0.24 * (l - 1)) * (o.elite ? 1.35 : D.boss ? 1.5 : 1.3);
    e.pi = 0;
    e.cdT = 0.6 + Math.random();
    if (o.aggro) {
      this.fx.emit(x, e.p.y + 1, z, '#9a5aff', { n: 30, sp: 4, life: 0.8, g: -1 });
    }
    return e;
  },
  group(list, c, R, o) {
    list.forEach((id, i) => {
      const a = (i * TAU) / list.length + 1;
      const p = V.set(c[0] + Math.sin(a) * R, 0, c[1] + Math.cos(a) * R);
      this.world.solve(p, 1);
      this.foe(id, p.x, p.z, o);
    });
  },
  npc(id, x, z, ry, look, name, talk, o = {}) {
    const e = this.actor({ team: 0, npc: 1, id, n: name, rig: build(look), x, z, ry, r: 0.45, ...o });
    e.ry0 = ry;
    if (o.st) e.st0 = e.st = o.st;
    if (talk) this.inter.push({ e, x, z, r: 2.6, label: 'Parla con ' + name, fn: talk, mark: o.mark, show: o.show });
    if (!o.libero) this.world.prop(x, z, 0.5);
    return e;
  },
  thing(kind, x, z, o) {
    const m = o.m || this.world.obj(x, z, PROPS[kind], o.ry || 0, { r: o.cr ?? 0.8 });
    const i = { x, z, m, r: o.r || 2.4, ...o };
    if (o.glow) {
      i.gl = glow(o.glow, o.gs || 1.6, 0.8);
      i.gl.position.set(x, this.world.height(x, z) + (o.gy ?? 1.2), z);
      this.scene.add(i.gl);
    }
    this.inter.push(i);
    return i;
  },
  unthing(i, keep) {
    this.inter = this.inter.filter(x => x !== i);
    if (i.gl && !keep) this.scene.remove(i.gl);
  },
  spawnComps() {
    if (this.P?.cav) scendi(this);
    for (const e of this.compagni()) this.drop(e);
    this.ents = this.ents.filter(e => !e.comp);
    this.S.team.forEach((h, i) => this.compagno(h, i ? -1.5 : 1.5, 1.3));
    UI.dirty = 1;
  },
  // un amico in campo; ally = presente solo per questa scena o battaglia
  compagno(h, dx, dz, o = {}) {
    const P = this.P,
      H = HEROES[h],
      a = this.yaw;
    const e = this.actor({
      team: 0,
      comp: 1,
      h,
      id: h,
      C: H,
      n: H.n,
      rig: build(o.look || this.look3d(h)),
      x: o.x ?? P.p.x + Math.cos(a) * dx + Math.sin(a) * dz,
      z: o.z ?? P.p.z - Math.sin(a) * dx + Math.cos(a) * dz,
      r: 0.4,
      ry: P.yaw,
      ...o,
    });
    this.world.solve(e.p, 0.4);
    e.max = e.hp = this.stats(h).hp;
    e.supT = 4 + Math.random() * 6;
    return e;
  },

  /* ---------- Colpi ---------- */
  foes() {
    return this.ents.filter(e => e.team === 1 && e.st !== 'die');
  },
  near(p, R, dir, cos = -1) {
    let b = null,
      bd = R;
    for (const e of this.ents) {
      if (e.team !== 1 || e.st === 'die') continue;
      const dx = e.p.x - p.x,
        dz = e.p.z - p.z,
        d = Math.hypot(dx, dz) - e.r;
      if (d < bd && (!dir || (dx * dir.x + dz * dir.z) / (d + e.r || 1) > cos)) {
        b = e;
        bd = d;
      }
    }
    return b;
  },
  aim(R) {
    const P = this.P;
    if (this.lock && this.lock.st !== 'die' && dist2(P.p, this.lock.p) < R + 6) return this.lock;
    const f = V2.set(-Math.sin(this.yaw), 0, -Math.cos(this.yaw));
    return this.near(P.p, R, f, 0.35) || this.near(P.p, Math.min(R, 4));
  },
  lockOn() {
    this.lock = this.lock ? null : this.aim(24);
    if (this.lock) snd.sfx('ui');
  },
  attack() {
    const P = this.P;
    // in sella si combatte solo smontando; dal Bisonte e dalla barca no
    if (P?.cav && (MEZZI[P.cav.k].dentro || MEZZI[P.cav.k].acqua || this.mode !== 'play' || !scendi(this))) return;
    if (!P || !['idle', 'atk'].includes(P.st) || P.npcT) return;
    if (P.st === 'atk') {
      if (P.k > 0.42) P.queue = 1;
      return;
    }
    const C = HEROES[P.h];
    P.combo = this.time - (P.last || 0) < 0.9 ? ((P.combo || 0) + 1) % 3 : 0;
    this.act(P, 'atk', C.ranged ? 0.42 : [0.42, 0.4, 0.58][P.combo] * (C.slow || 1), P.combo);
    const t = this.aim(C.ranged ? 20 : 5);
    if (t) P.yaw = Math.atan2(t.p.x - P.p.x, t.p.z - P.p.z);
    else P.yaw = this.yaw + Math.PI;
    P.tgt = t;
    P.hitD = 0;
    snd.sfx('swing');
  },
  act(e, st, dur, v = 0) {
    e.st = st;
    e.k = 0;
    e.dur = dur;
    e.vr = v;
    e.did = 0;
  },
  dodge() {
    const P = this.P;
    if (!P || P.st === 'die' || P.st === 'roll' || this.time < (P.rollT || 0)) return;
    if (P.cav) return sprona(this);
    const m = this.moveDir();
    if (m.lengthSq() > 0.01) P.yaw = Math.atan2(m.x, m.z);
    this.act(P, 'roll', 0.46);
    P.rollT = this.time + 0.8 - 0.1 * (this.S.sk.lesto || 0);
    P.inv = this.time + 0.42;
    snd.sfx('roll');
    this.fx.emit(P.p.x, P.p.y + 0.1, P.p.z, '#8a7a68', { n: 10, sp: 2, up: 1, life: 0.4 });
  },
  potion() {
    const S = this.S,
      P = this.P;
    if (P.st === 'die') return;
    if (S.pot < 1) return UI.toast('Nessuna pozione');
    if (P.hp >= P.max) return;
    S.pot--;
    P.hp = Math.min(P.max, P.hp + P.max * 0.45);
    for (const c of this.compagni()) if (c.st !== 'die') c.hp = Math.min(c.max, c.hp + c.max * 0.25);
    snd.sfx('heal');
    this.fx.emit(P.p.x, P.p.y + 1, P.p.z, '#7aff9a', { n: 26, sp: 2, up: 2, g: -2, life: 0.9 });
    UI.dirty = 1;
  },
  hurt(e, dmg, o = {}) {
    if (e.st === 'die' || e.npc) return 0;
    const P = this.P;
    if (e === P) {
      if (this.time < (P.inv || 0) || this.mode !== 'play') return 0;
      const st = this.stats();
      dmg *= 100 / (100 + st.arm * 2.2);
      // dopo ogni sconfitta di fila contro un capo i colpi pesano un po' meno, fino a meta'
      if (this.bossE) dmg *= 1 - 0.12 * Math.min(4, this.cadute?.[this.zoneId] || 0);
      if (this.blocking() && o.from) {
        const a = Math.atan2(o.from.x - P.p.x, o.from.z - P.p.z);
        if (Math.abs(angDiff(P.yaw, a)) < 1.5) {
          if (this.time - this.blockT < 0.24 && o.src && !o.src.boss) {
            snd.sfx('block');
            o.src.stun = 1.8;
            o.src.st = 'stun';
            UI.num(e, 'Parata!', '#ffe08a');
            this.stop = 0.09;
            this.fx.emit(P.p.x, P.p.y + 1.2, P.p.z, '#fff0b0', { n: 24, sp: 7 });
            P.vig = Math.min(st.vig, P.vig + 15);
            return 0;
          }
          dmg *= 0.28;
          P.vig -= 6;
          snd.sfx('block');
        }
      }
      if (P.shield > 0) {
        const a = Math.min(P.shield, dmg);
        P.shield -= a;
        dmg -= a;
        if (dmg < 1) {
          UI.num(e, 'Assorbito', '#9fd0ff');
          return 0;
        }
      }
      if (P.cav && MEZZI[P.cav.k].dentro) dmg *= 0.4;
      dmg = Math.round(dmg * (0.9 + Math.random() * 0.2));
      P.hp -= dmg;
      this.carica((dmg / P.max) * 60);
      UI.hurt = 1;
      this.shake = Math.max(this.shake, 0.25);
      snd.sfx('hurt');
      if (P.cav) {
        // un colpo forte disarciona, il Bisonte invece protegge
        if (!MEZZI[P.cav.k].dentro && !MEZZI[P.cav.k].acqua) {
          scendi(this);
          UI.toast('Giù di sella!', '#ff9a8a');
        }
      } else if (dmg > P.max * 0.14 && P.st !== 'roll' && !this.blocking()) this.act(P, 'hit', 0.28);
      UI.num(e, dmg, '#ff7a6a');
      if (P.hp <= 0) this.caduta();
      return dmg;
    }
    if (e.comp) {
      if (this.mode !== 'play') return 0;
      dmg *= (100 / (100 + this.stats(e.h).arm * 2.2)) * 0.62;
      if (e.shield > 0) {
        const a = Math.min(e.shield, dmg);
        e.shield -= a;
        dmg -= a;
        if (dmg < 1) return 0;
      }
    }
    let crit = 0;
    if (o.pl && e.team === 1) {
      crit = Math.random() * 100 < this.stats().crit + (o.crit || 0);
      if (crit) dmg *= 1.75;
      this.carica(e.boss ? 1.1 : 1.7);
    }
    if (e.team === 1) {
      if (this.tb.forza > 0) dmg *= 1.3;
      if (this.tb.veleno > 0 && !o.dot) {
        e.dot = 4;
        e.dotD = this.stats().dmg * 0.2;
      }
      if (o.velo) {
        e.dot = o.velo;
        e.dotD = this.stats().dmg * 0.34;
      }
    }
    dmg = Math.max(1, Math.round(dmg * (0.92 + Math.random() * 0.16)));
    e.hp -= dmg;
    e.fl = 1;
    e.aggro = 1;
    if (o.dot) {
      UI.num(e, dmg, '#9fe07a');
    } else {
      UI.num(e, dmg, crit ? '#ffd23a' : e.team ? '#fff4e0' : '#ff9a8a', crit);
      snd.sfx(crit ? 'crit' : 'hit');
      this.fx.emit(e.p.x, e.p.y + Math.min(2.4, 1.1 * (e.D?.m.h || 1)), e.p.z, e.D?.c || (e.team ? '#c04a5a' : '#ffb08a'), { n: crit ? 22 : 11, sp: crit ? 6 : 4 });
      if (o.pl) {
        this.stop = Math.max(this.stop, crit ? 0.075 : 0.04);
        this.shake = Math.max(this.shake, crit ? 0.16 : 0.07);
      }
    }
    if (e.team === 1 && !e.boss && o.from && !o.dot) {
      const a = Math.atan2(e.p.x - o.from.x, e.p.z - o.from.z),
        f = (o.kb ?? 3.4) / (e.r * 2);
      e.v.x += Math.sin(a) * f;
      e.v.z += Math.cos(a) * f;
      if (e.st !== 'atk' && !e.elite && Math.random() < (o.pl ? 0.75 : 0.25)) this.act(e, 'hit', 0.3);
    }
    if (o.stun && !e.boss) {
      e.stun = o.stun;
      e.st = 'stun';
    }
    if (o.slow) e.slow = o.slow;
    if (e.hp <= 0) this.kill(e);
    return dmg;
  },
  kill(e) {
    this.act(e, 'die', e.boss ? 3.4 : 1.5);
    e.hp = 0;
    snd.sfx(e.boss ? 'boom' : 'die');
    if (this.lock === e) this.lock = null;
    if (e.team === 0) {
      UI.toast(e.n + ' è a terra', '#ff9a8a');
      return;
    }
    const S = this.S,
      P = this.P;
    this.gainXp(e.D.xp * (1 + 0.13 * (e.lvl - 1)) * (e.elite ? 3 : 1));
    if (P.hp > 0) P.vig += 6;
    if (e.boss) {
      this.stop = 0.4;
      this.shake = 0.8;
      this.bossE = null;
      for (const x of this.foes()) if (x !== e) this.kill(x);
      // un capo non lascia mai la squadra con l'equipaggiamento di tre paesi prima
      for (const k of ['arma', 'armatura']) if (!(S.eq[k]?.lvl > S.lvl - 2)) this.gainItem(genItem(k, S.lvl, 1, this.zoneId));
      this.fx.emit(e.p.x, e.p.y + 2, e.p.z, e.D.c, { n: 160, sp: 11, up: 5, life: 1.8, size: 0.22 });
    } else {
      const q = Math.random();
      if (q < 0.55) this.loot(e, 'oro', Math.round((4 + Math.random() * 7) * (1 + e.lvl * 0.4)) * (e.elite ? 8 : 1));
      if (q > 0.92) this.loot(e, 'pot', 1);
      if (e.elite || Math.random() < 0.13) this.loot(e, 'item', this.rollItem(e.elite ? 1 : 0));
    }
    STORY.kill(e);
  },
  rollItem(min = 0) {
    const q = Math.random(),
      r = Math.max(min, q > 0.985 ? 3 : q > 0.86 ? 2 : q > 0.5 ? 1 : 0);
    return genItem(['arma', 'armatura', 'amuleto'][(Math.random() * 3) | 0], Math.max(1, Math.round(Math.max(this.S.lvl, this.zlvl()))), r, this.zoneId);
  },
  loot(e, k, v) {
    const c = k === 'item' ? RAR[v.rar][1] : k === 'oro' ? '#ffd76a' : '#7aff9a',
      g = glow(c, 0.55, 1),
      a = Math.random() * 6;
    g.position.set(e.p.x + Math.sin(a), e.p.y + 0.5, e.p.z + Math.cos(a));
    this.scene.add(g);
    this.shots.push({ m: g, loot: k, v, life: 60, p: g.position, t: 0 });
  },
  shot(e, dir, o) {
    const m = glow(o.c, o.s || 0.8, 1),
      c = new THREE.Mesh(shotG, new THREE.MeshBasicMaterial({ color: new THREE.Color(o.c).multiplyScalar(2.2) }));
    c.scale.setScalar(((o.s || 0.8) * 0.2) / (o.s || 0.8));
    const g = new THREE.Group(),
      fr = o.fr ?? HEROES[e.h]?.freccia;
    if (fr) {
      // le frecce di Fabri sono frecce vere, con appena un filo di luce
      if (!frecciaM) freccia((frecciaM = new Kit())), (frecciaM = frecciaM.mesh(false));
      g.add(m, frecciaM.clone());
      m.scale.multiplyScalar(0.45);
    } else {
      g.add(m, c);
      c.scale.setScalar((0.14 * (o.s || 0.8)) / 0.8);
    }
    g.position.copy(o.at || V.set(e.p.x + dir.x * 0.7, e.p.y + (o.y || 1.25), e.p.z + dir.z * 0.7));
    this.scene.add(g);
    this.shots.push({
      m: g,
      p: g.position,
      v: dir.clone().multiplyScalar(o.sp || 15),
      life: o.life || 1.8,
      dmg: o.dmg,
      fr,
      team: e.team,
      src: e,
      c: o.c,
      hom: o.hom,
      tgt: o.tgt,
      r: o.r || 0.45,
      pl: e === this.P,
      o: o.o,
      pierce: o.pierce,
      hits: [],
      boom: o.boom,
    });
  },
  // area d'effetto annunciata a terra; shape 0 cerchio, 1 linea
  zone(o) {
    this.zonesFx.push({ t: 0, delay: 0.8, r: 3, dmg: 0, team: 1, c: '#ff5a3a', shape: 0, live: 0, ...o });
  },
  slash(e, R, tilt, c, flip) {
    const m = this.slashes.find(s => s.userData.t >= 1) || this.slashes[0];
    m.visible = true;
    m.userData.t = 0;
    m.material.uniforms.c.value.set(c);
    m.position.set(e.p.x, e.p.y + 1.05 * (e.rig.o.h || 1), e.p.z);
    m.rotation.set(0, 0, 0);
    m.rotation.order = 'YXZ';
    m.rotation.y = e.yaw;
    m.rotateX(-Math.PI / 2 + tilt);
    m.rotateZ(flip ? Math.PI / 2 - 1.3 + Math.PI : -Math.PI / 2 - 1.3);
    if (flip) m.scale.set(R, -R, 1);
    else m.scale.set(R, R, 1);
    if (flip) m.rotateZ(Math.PI);
  },
  arc(e, R, half, dmg, o) {
    let n = 0;
    for (const t of [...this.ents]) {
      if (t.team === e.team || t.st === 'die' || t.npc) continue;
      const dx = t.p.x - e.p.x,
        dz = t.p.z - e.p.z,
        d = Math.hypot(dx, dz) - t.r;
      if (d < R && (d < 0.3 || Math.abs(angDiff(e.yaw, Math.atan2(dx, dz))) < half)) {
        this.hurt(t, dmg, { from: e.p, src: e, ...o });
        n++;
      }
    }
    return n;
  },
  blast(p, R, team, dmg, o) {
    for (const t of [...this.ents]) if (t.team !== team && t.st !== 'die' && !t.npc && dist2(p, t.p) < R + t.r * 0.7) this.hurt(t, dmg, { from: p, ...o });
  },

  ability(i) {
    if (this.P?.cav && !scendi(this)) return;
    usa(this, i);
  },
  blocking() {
    const P = this.P;
    return (this.blockM || this.blockK) && !P.cav && P.st === 'idle' && this.mode === 'play' && !UI.open;
  },
  moveDir() {
    const K = this.keys;
    let x = (K.KeyD || K.ArrowRight ? 1 : 0) - (K.KeyA || K.ArrowLeft ? 1 : 0) + this.mob.x,
      y = (K.KeyS || K.ArrowDown ? 1 : 0) - (K.KeyW || K.ArrowUp ? 1 : 0) + this.mob.y;
    const l = Math.hypot(x, y);
    if (l > 1) {
      x /= l;
      y /= l;
    }
    const s = Math.sin(this.yaw),
      c = Math.cos(this.yaw);
    return V.set(x * c + y * s, 0, -x * s + y * c);
  },
  use() {
    const i = this.cur;
    if (!i || UI.open || this.mode !== 'play') return;
    snd.sfx('ui');
    // si parla e si raccoglie con i piedi per terra
    if (this.P.cav && !i.inSella && !scendi(this)) return;
    const r = i.fn(i);
    r?.catch?.(e => {
      console.error(e);
      UI.endTalk();
      this.mode = 'play';
    });
  },
  // chi guida cade: se un compagno e' in piedi prende il suo posto
  caduta() {
    const P = this.P,
      c = this.compagni().find(e => !e.ally && e.st !== 'die');
    if (P.cav) scendi(this);
    P.hp = 0;
    P.dance = null;
    if (c) {
      this.act(P, 'die', 1.4);
      const n = P.n;
      this.scambia(c);
      P.inv = this.time + 1.6;
      snd.sfx('die');
      UI.toast(`${n} è a terra. Ora guidi ${P.n}`, '#ff9a8a');
      return;
    }
    if (this.S.items.coda_fenice > 0) {
      this.S.items.coda_fenice--;
      P.hp = P.max;
      P.inv = this.time + 2;
      for (const e of this.compagni()) {
        e.st = 'idle';
        e.hp = e.max;
      }
      snd.sfx('seal');
      this.fx.emit(P.p.x, P.p.y + 1, P.p.z, '#ff9a3a', { n: 120, sp: 7, up: 5, life: 1.6 });
      UI.banner('Coda di Fenice', 'La squadra si rialza');
      return;
    }
    this.defeat();
  },
  defeat() {
    const P = this.P;
    P.hp = 0;
    this.act(P, 'die', 1.4);
    this.mode = 'dead';
    if (this.bossE) (this.cadute ||= {})[this.zoneId] = (this.cadute[this.zoneId] || 0) + 1;
    STORY.win = null;
    snd.sfx('die');
    document.exitPointerLock?.();
    UI.death();
  },
  async retry() {
    UI.closeAll();
    this.S.pot = Math.max(3, this.S.pot);
    await this.enter(this.zoneId, { at: this.S.check?.z === this.zoneId ? this.S.check.p : null });
  },

  /* ---------- Aggiornamento ---------- */
  player(P, dt) {
    const st = this.stats(),
      C = HEROES[P.h];
    P.max = st.hp;
    P.vig = clamp(P.vig + st.reg * dt, 0, st.vig);
    for (let i = 0; i < 4; i++) P.cd[i] = Math.max(0, P.cd[i] - dt);
    for (const b in this.tb) this.tb[b] = Math.max(0, this.tb[b] - dt);
    if (P.shT && this.time > P.shT) P.shield = P.shT = 0;
    const fighting = this.fight > 0;
    if (!fighting && P.st !== 'die') P.hp = Math.min(P.max, P.hp + P.max * 0.022 * dt);
    let m = this.mode === 'play' && !UI.open ? this.moveDir().clone() : V.set(0, 0, 0).clone(),
      want = 0;
    const bl = this.blocking();
    const run = this.keys.ShiftLeft || this.keys.ShiftRight || (!fighting && this.mob.x ** 2 + this.mob.y ** 2 > 0.9);
    if (P.dance) {
      const D = P.dance;
      D.t -= dt;
      if (D.t <= 0) {
        D.t = 0.13;
        const l = this.foes().filter(e => dist2(e.p, P.p) < 11);
        if (!l.length || D.n-- <= 0) P.dance = null;
        else {
          const e = l[D.n % l.length],
            a = Math.random() * TAU;
          this.fx.emit(P.p.x, P.p.y + 1, P.p.z, '#9a6aff', { n: 12, sp: 2, g: 0 });
          P.p.set(e.p.x + Math.sin(a) * (e.r + 0.9), 0, e.p.z + Math.cos(a) * (e.r + 0.9));
          this.world.solve(P.p, 0.4);
          P.yaw = a + Math.PI;
          this.act(P, 'atk', 0.3, D.n % 2);
          this.slash(P, 2.6, (Math.random() - 0.5) * 1.4, D.c || '#ffc0b0', D.n % 2);
          this.hurt(e, D.d, { pl: 1, crit: 20, from: P.p });
        }
      }
    }
    if (P.st !== 'idle') P.k += dt / P.dur;
    if (P.st === 'atk' && !P.did && P.k > 0.44) {
      P.did = 1;
      if (!P.dance) {
        const d = st.dmg * st.base * [1, 1.05, 1.5][P.vr];
        if (C.ranged) {
          const t = P.tgt?.hp > 0 ? P.tgt : null,
            a = P.yaw;
          const dir = t
            ? V.set(t.p.x - P.p.x, t.p.y + 1 * (t.D.m.h || 1) - P.p.y - 1.3, t.p.z - P.p.z)
                .normalize()
                .clone()
            : V.set(Math.sin(a), 0, Math.cos(a)).clone();
          this.shot(P, dir, { c: C.tinte?.[P.vr] || C.ranged, dmg: d * 0.92, hom: 3.5, tgt: t, sp: 21, s: P.vr === 2 ? 1.2 : 0.8 });
          P.vig = Math.min(st.vig, P.vig + 2);
        } else {
          const R = C.reach + (P.vr === 2 ? 0.5 : 0);
          this.slash(P, R + 0.5, [0.5, 0, 1.1][P.vr], C.slash || '#ffe0c0', P.vr === 1);
          const n = this.arc(P, R, 1.15, d, { pl: 1, kb: P.vr === 2 ? 6 : 3 });
          if (n) P.vig = Math.min(st.vig, P.vig + 4 + n);
        }
      }
    }
    if (P.st === 'atk') {
      const f = P.k < 0.5 ? 3.4 : 0.4;
      if (!C.ranged && !(P.tgt && dist2(P.p, P.tgt.p) < P.tgt.r + 1.3)) {
        P.p.x += Math.sin(P.yaw) * f * dt;
        P.p.z += Math.cos(P.yaw) * f * dt;
      }
      if (P.queue && P.k > 0.78) {
        P.queue = 0;
        P.last = this.time;
        P.st = 'idle';
        this.attack();
      }
    }
    if (P.st !== 'idle' && P.st !== 'die' && P.k >= 1) {
      if (P.st === 'atk') P.last = this.time;
      P.st = 'idle';
      P.k = 0;
      P.dash = 0;
      P.dashHit = null;
    }
    if (P.cav) guida(this, P, m, run, dt);
    else if (P.st === 'roll' || P.st === 'dash') {
      const f = P.st === 'roll' ? 9.8 : P.dash;
      P.p.x += Math.sin(P.yaw) * f * dt;
      P.p.z += Math.cos(P.yaw) * f * dt;
      P.sp = 6;
      if (P.dashHit)
        for (const e of this.foes())
          if (!P.dashHit.h.includes(e) && dist2(e.p, P.p) < e.r + 1.2) {
            P.dashHit.h.push(e);
            this.hurt(e, P.dashHit.dmg, { ...P.dashHit.o, from: P.p });
          }
    } else if (P.st === 'idle' || P.st === 'cast') {
      const l = m.length();
      if (l > 0.08) {
        want = st.spd * l * (run && !bl ? 1.42 : 1) * (bl ? 0.42 : 1) * (P.st === 'cast' ? 0.4 : 1) ;
        if (!bl) P.yaw = dampAng(P.yaw, Math.atan2(m.x, m.z), 13, dt);
      }
      if (bl) {
        const t = this.lock || this.near(P.p, 9);
        P.yaw = dampAng(P.yaw, t ? Math.atan2(t.p.x - P.p.x, t.p.z - P.p.z) : this.yaw + Math.PI, 14, dt);
      }
      P.sp = damp(P.sp, want, 12, dt);
      if (l > 0.08) {
        m.multiplyScalar((P.sp * dt) / l);
        P.p.add(m);
      }
    } else P.sp = damp(P.sp, 0, 12, dt);
    const h = clamp(st.vig, 0, 1);
    P.stA = bl ? 'block' : P.st;
    if (P.sp > 4 && P.st === 'idle' && Math.random() < dt * 6)
      this.fx.emit(P.p.x, P.p.y + 0.05, P.p.z, '#6a5a4a', { n: 2, sp: 0.6, up: 0.6, life: 0.4, size: 0.09, g: 1 });
  },
  foeAI(e, dt) {
    const D = e.D,
      P = this.P;
    if (e.st !== 'idle') e.k += dt / (e.dur || 1);
    if (e.st === 'die') {
      e.rig.dissolve(clamp((e.k - 0.45) * 1.9));
      if (e.k >= 1) e.gone = 1;
      return;
    }
    if (e.dot > 0) {
      e.dot -= dt;
      e.dT = (e.dT || 0) - dt;
      if (e.dT < 0) {
        e.dT = 0.6;
        this.hurt(e, e.dotD, { pl: 1, dot: 1 });
        if (e.st === 'die') return;
      }
    }
    e.slow = Math.max(0, e.slow - dt);
    if (e.st === 'stun') {
      e.stun -= dt;
      if (e.stun <= 0) e.st = 'idle';
      return;
    }
    if (e.st === 'hit') {
      if (e.k >= 1) e.st = 'idle';
      return;
    }
    if (this.mode !== 'play' || this.peace) {
      e.sp = damp(e.sp, 0, 8, dt);
      if (e.st === 'wind') e.st = 'idle';
      return;
    }
    let t = P,
      td = dist2(e.p, P.p) - (P.hp > 0 ? 0 : -99);
    for (const a of this.ents)
      if (a.comp && a.st !== 'die') {
        const d = dist2(e.p, a.p) + 1.5;
        if (d < td) {
          t = a;
          td = d;
        }
      }
    td = dist2(e.p, t.p) - e.r;
    const ang = Math.atan2(t.p.x - e.p.x, t.p.z - e.p.z),
      sl = e.slow > 0 ? 0.5 : 1;
    if (!e.aggro) {
      if (td < 12.5 && P.cav?.k !== 'barca') {
        e.aggro = 1;
        for (const o of this.foes()) if (dist2(o.p, e.p) < 9) o.aggro = 1;
      } else {
        e.wT = (e.wT || 0) - dt;
        if (e.wT < 0) {
          e.wT = 2 + Math.random() * 4;
          e.wa = Math.random() < 0.5 ? null : Math.random() * TAU;
        }
        if (e.wa != null && dist2(e.p, e.home) < 5) {
          e.yaw = dampAng(e.yaw, e.wa, 4, dt);
          e.sp = damp(e.sp, 1.1, 4, dt);
          this.step(e, e.yaw, e.sp * dt);
        } else {
          e.sp = damp(e.sp, 0, 6, dt);
          if (dist2(e.p, e.home) >= 5) {
            e.wa = Math.atan2(e.home.x - e.p.x, e.home.z - e.p.z);
            this.step(e, e.wa, dt);
          }
        }
        return;
      }
    }
    // sull'acqua non ci arrivano, e un cavallo lanciato non lo riprendono
    if (!e.boss && ((dist2(e.p, e.home) > 46 && td > 18) || (P.cav && (P.cav.k === 'barca' || td > 24)))) {
      e.aggro = 0;
      e.hp = e.max;
      e.home.copy(e.p);
      return;
    }
    e.cdT -= dt * sl;
    if (e.st === 'wind') {
      if (e.track) e.yaw = dampAng(e.yaw, ang, 5, dt);
      e.sp = 0;
      if (e.k >= 1) {
        const f = e.fire;
        e.fire = null;
        e.st = 'idle';
        f?.();
      }
      return;
    }
    if (e.st === 'dash') {
      this.step(e, e.yaw, (e.dsp || 13) * dt);
      e.sp = 6;
      for (const a of this.ents)
        if (a.team === 0 && !a.npc && !e.dh.includes(a) && dist2(a.p, e.p) < e.r + 0.75) {
          e.dh.push(a);
          this.hurt(a, e.dmg * 1.15, { from: e.p, src: e });
        }
      if (e.k >= 1) {
        e.st = 'idle';
        e.cdT = D.cd * (e.boss ? 0.8 : 1);
      }
      return;
    }
    if (e.st === 'atk' || e.st === 'spin' || e.st === 'cast') {
      e.sp = damp(e.sp, 0, 10, dt);
      if (e.st === 'spin') this.step(e, ang, 3.4 * dt);
      if (e.k >= 1) e.st = 'idle';
      return;
    }
    if (e.boss) {
      this.bossAI(e, t, td, ang, dt, sl);
      return;
    }
    const busy = this.foes().filter(o => o !== e && (o.st === 'wind' || o.st === 'atk')).length;
    if (e.cdT <= 0 && td < (D.dash ? 7.5 : D.rg) && busy < 3) {
      const ranged = !!D.shot,
        far = D.dash && td > D.rg;
      this.wind(e, D.w * (e.elite ? 1.1 : 1), 1, () => {
        if (far) {
          this.act(e, 'dash', 0.42);
          e.dsp = clamp(td + 3, 8, 17) / 0.5;
          e.dh = [];
          snd.sfx('swing');
          return;
        }
        if (ranged) {
          this.act(e, 'cast', 0.5);
          const d = V.set(t.p.x - e.p.x, 0, t.p.z - e.p.z)
            .normalize()
            .clone();
          for (const q of e.elite ? [-0.22, 0, 0.22] : [0])
            this.shot(e, d.clone().applyAxisAngle(up, q), { c: D.shot, dmg: e.dmg, sp: D.fast ? 22 : 11.5, s: D.fast ? 0.5 : 0.9, life: 2.4 });
          snd.sfx(D.fast ? 'boom' : 'cast');
          return;
        }
        this.act(e, 'atk', 0.5, (Math.random() * 3) | 0);
        if (!D.slam) {
          this.slash(e, D.rg + 0.4, 0.3, '#ff8a7a', e.vr === 1);
          snd.sfx('swing');
          this.arc(e, D.rg + 0.35, 1, e.dmg);
        }
      });
      if (D.slam && !far)
        this.zone({
          x: e.p.x + Math.sin(ang) * D.slam * 0.75,
          z: e.p.z + Math.cos(ang) * D.slam * 0.75,
          r: D.slam,
          delay: D.w + 0.12,
          dmg: e.dmg,
          src: e,
          c: '#ff5a3a',
          sfx: 'boom',
          burst: 1,
        });
      e.cdT = D.cd * (0.8 + Math.random() * 0.5);
      return;
    }
    const keep = D.shot ? D.rg * 0.62 : D.rg * 0.72;
    let mv = 0,
      a = ang;
    if (td > keep) mv = D.sp;
    else if (D.shot && td < 4.5) {
      mv = D.sp * 0.85;
      a = ang + Math.PI;
    } else {
      e.str ??= Math.random() < 0.5 ? -1 : 1;
      a = ang + e.str * 1.5;
      mv = D.sp * 0.3;
    }
    let sx = 0,
      sz = 0;
    for (const o of this.ents)
      if (o !== e && o.team === 1 && o.st !== 'die') {
        const dx = e.p.x - o.p.x,
          dz = e.p.z - o.p.z,
          d = Math.hypot(dx, dz),
          m = e.r + o.r + 0.7;
        if (d < m && d > 0.01) {
          sx += (dx / d) * (m - d);
          sz += (dz / d) * (m - d);
        }
      }
    e.p.x += sx * 3 * dt;
    e.p.z += sz * 3 * dt;
    e.sp = damp(e.sp, mv * sl, 7, dt);
    this.step(e, a, e.sp * dt);
    e.yaw = dampAng(e.yaw, ang, 8, dt);
  },
  step(e, a, d) {
    e.p.x += Math.sin(a) * d;
    e.p.z += Math.cos(a) * d;
  },
  wind(e, t, track, f) {
    this.act(e, 'wind', t);
    e.track = track;
    e.fire = f;
  },
  bossAI(e, t, td, ang, dt, sl) {
    const D = e.D,
      c = D.c,
      ph = e.hp < e.max * 0.5 ? 1 : 0,
      dm = e.dmg,
      sp = ph ? 0.8 : 1;
    if (ph && !e.ph) {
      e.ph = 1;
      UI.banner(D.n, D.ph || 'La sua furia cresce');
      snd.setCombat(2);
      this.shake = 0.6;
      snd.sfx('boom');
      this.zone({ x: e.p.x, z: e.p.z, r: e.r + 5.5, delay: 1, dmg: dm, src: e, burst: 1, sfx: 'boom' });
      this.wind(e, 1.1, 0, null);
      return;
    }
    e.yaw = dampAng(e.yaw, ang, 6, dt);
    if (e.cdT > 0) {
      const k = D.shot || D.rg > 10 ? 8 : D.rg * 0.6;
      if (D.sp && td > k) {
        e.sp = damp(e.sp, D.sp * (ph ? 1.2 : 1) * sl, 6, dt);
        this.step(e, ang, e.sp * dt);
      } else e.sp = damp(e.sp, 0, 8, dt);
      return;
    }
    const A = this.world.arena,
      q = () => ({ x: t.p.x, z: t.p.z });
    e.cdT = D.cd * sp * (0.8 + Math.random() * 0.4);
    if (td < D.rg && D.rg < 9 && e.pi % 2 === 0) {
      e.pi++;
      this.wind(e, D.w * sp, 1, () => {
        this.act(e, 'atk', 0.6, (Math.random() * 3) | 0);
        this.arc(e, D.rg + 0.6, 1.1, dm);
        this.slash(e, D.rg + 1, 0.25, c, e.vr === 1);
        snd.sfx('swing');
      });
      this.zone({ x: e.p.x + Math.sin(ang) * D.rg * 0.62, z: e.p.z + Math.cos(ang) * D.rg * 0.62, r: D.rg * 0.62, delay: D.w * sp, dmg: 0, c: '#ff5a3a' });
      return;
    }
    const p = D.pat[(e.pj = (e.pj ?? -1) + 1) % D.pat.length];
    e.pi++;
    ({
      slam: () => {
        this.wind(e, 1 * sp, 1, () => {
          this.act(e, 'atk', 0.6, 2);
        });
        this.zone({ x: e.p.x, z: e.p.z, r: 6.5, delay: 1.1 * sp, dmg: dm * 1.3, src: e, burst: 1, sfx: 'boom' });
        if (ph) this.zone({ x: e.p.x, z: e.p.z, r: 11, hole: 6.5, delay: 1.9 * sp, dmg: dm, src: e, burst: 1, sfx: 'boom' });
      },
      lines: () => {
        this.wind(e, 1 * sp, 0, () => this.act(e, 'atk', 0.6, 2));
        for (let k = ph ? -2 : -1; k <= (ph ? 2 : 1); k++) {
          const a = ang + k * 0.42;
          this.zone({ x: e.p.x + Math.sin(a) * 9, z: e.p.z + Math.cos(a) * 9, r: 9, w: 1.25, ry: a, shape: 1, delay: 1 * sp, dmg: dm, src: e, burst: 1, sfx: 'boom' });
        }
      },
      rain: () => {
        this.act(e, 'cast', 0.9);
        for (let k = 0; k < (ph ? 11 : 7); k++) {
          const a = Math.random() * TAU,
            R = k ? 1.5 + Math.random() * 8 : 0;
          this.zone({ x: t.p.x + Math.sin(a) * R, z: t.p.z + Math.cos(a) * R, r: 2.3, delay: 0.9 + k * 0.13, dmg: dm * 0.8, src: e, burst: 1, star: 1, sfx: 'boom', c });
        }
      },
      tent: () => {
        this.wind(e, 0.9, 1, () => {
          this.act(e, 'atk', 0.7);
        });
        const o = q();
        this.zone({ ...o, r: 2.7, delay: 0.95 * sp, dmg: dm * 1.1, src: e, burst: 1, sfx: 'boom', c });
        this.zone({
          x: (e.p.x + o.x) / 2,
          z: (e.p.z + o.z) / 2,
          r: Math.max(2, dist2(e.p, t.p) / 2),
          w: 1.1,
          ry: ang,
          shape: 1,
          delay: 0.95 * sp,
          dmg: dm,
          src: e,
          burst: 1,
        });
        if (ph)
          for (let k = 0; k < 3; k++) {
            const a = Math.random() * TAU;
            this.zone({ x: o.x + Math.sin(a) * 4, z: o.z + Math.cos(a) * 4, r: 2.4, delay: 1.4 + k * 0.3, dmg: dm, src: e, burst: 1, c });
          }
      },
      volley: () => {
        this.wind(e, 0.7 * sp, 1, () => {
          this.act(e, 'cast', 0.6);
          const n = ph ? 7 : 5,
            a0 = Math.atan2(t.p.x - e.p.x, t.p.z - e.p.z);
          for (let k = 0; k < n; k++) {
            const a = a0 + (k - (n - 1) / 2) * 0.2;
            this.shot(e, V.set(Math.sin(a), 0, Math.cos(a)).clone(), { c, dmg: dm * 0.8, sp: 13, s: 1.2, y: 1.1, r: 0.6, life: 2.6 });
          }
          snd.sfx('cast');
        });
      },
      spiral: () => {
        this.act(e, 'cast', 1.8);
        const n = ph ? 30 : 20;
        for (let k = 0; k < n; k++)
          this.later(k * 0.06, () => {
            if (e.st === 'die') return;
            const a = k * 0.62 + ang;
            this.shot(e, V.set(Math.sin(a), 0, Math.cos(a)).clone(), { c, dmg: dm * 0.6, sp: 8.5, s: 1, y: 1.1, life: 3 });
            if (k % 5 === 0) snd.sfx('cast');
          });
      },
      charge: () => {
        this.wind(e, 0.85 * sp, 1, () => {
          this.act(e, 'dash', 0.62);
          e.dsp = 26;
          e.dh = [];
          snd.sfx('boom');
        });
        this.zone({ x: e.p.x + Math.sin(ang) * 8, z: e.p.z + Math.cos(ang) * 8, r: 8, w: e.r + 0.8, ry: ang, shape: 1, delay: 0.85 * sp, dmg: 0, c: '#ff5a3a' });
        if (ph) e.cdT = 0.35;
      },
      spin: () => {
        this.wind(e, 0.8 * sp, 1, () => {
          this.act(e, 'spin', 1.6);
          for (let k = 0; k < 4; k++) this.zone({ f: e, x: e.p.x, z: e.p.z, r: D.rg + 0.4, delay: 0.1 + k * 0.38, dmg: dm * 0.7, src: e, sfx: 'swing', hide: 1 });
        });
        this.zone({ f: e, x: e.p.x, z: e.p.z, r: D.rg + 0.4, delay: 0.8 * sp, dmg: 0, c: '#ff5a3a' });
      },
      clock: () => {
        this.act(e, 'cast', 2);
        snd.sfx('bell');
        const n = 12,
          s = Math.random() * TAU,
          w = ph ? 0.13 : 0.18;
        for (let k = 0; k < n; k++) {
          const a = s + (k * TAU) / 12;
          this.zone({
            x: A[0] + Math.sin(a) * A[2] * 0.55,
            z: A[1] + Math.cos(a) * A[2] * 0.55,
            r: A[2] * 0.5,
            w: 1.5,
            ry: a,
            shape: 1,
            delay: 1 + k * w,
            dmg: dm,
            src: e,
            burst: 1,
            c,
          });
        }
      },
      // soffio: un ventaglio di fiamme che avanza e resta a terra
      breath: () => {
        this.wind(e, 1.1 * sp, 0, () => this.act(e, 'atk', 1));
        snd.sfx('boom');
        for (let q = -1; q <= 1; q++)
          for (let k = 1; k < (ph ? 7 : 5); k++) {
            const a = ang + q * (ph ? 0.42 : 0.3),
              R = e.r + k * 3;
            this.zone({ x: e.p.x + Math.sin(a) * R, z: e.p.z + Math.cos(a) * R, r: 1.5 + k * 0.22, delay: 1.1 * sp + k * 0.09, dmg: dm * 0.55, live: 1.5, tick: 0.7, src: e, burst: 1, sfx: q || k > 1 ? 0 : 'boom', c: '#ff7a2a' });
          }
      },
      blink: () => {
        this.fx.emit(e.p.x, e.p.y + 1.5, e.p.z, c, { n: 60, sp: 5, g: 0 });
        const a = Math.random() * TAU;
        e.p.set(A[0] + Math.sin(a) * A[2] * 0.6, 0, A[1] + Math.cos(a) * A[2] * 0.6);
        this.fx.emit(e.p.x, this.world.height(e.p.x, e.p.z) + 1.5, e.p.z, c, { n: 60, sp: 5, g: 0 });
        snd.sfx('ice');
        e.cdT = 0.3;
      },
      summon: () => {
        if (this.foes().filter(f => dist2(f.p, e.p) < 40).length > 2 || (e.sm = (e.sm || 0) + 1) > (e.ph ? 4 : 2)) {
          e.cdT = 0.3;
          return;
        }
        this.act(e, 'cast', 1);
        const n = ph ? 3 : 2;
        for (let k = 0; k < n; k++) {
          const a = Math.random() * TAU,
            p = V.set(e.p.x + Math.sin(a) * 6, 0, e.p.z + Math.cos(a) * 6);
          this.world.solve(p, 1);
          const m = this.foe(D.sum, p.x, p.z, { aggro: 1, lvl: Math.max(1, e.lvl - 1.5) });
          m.hp = m.max = m.max * 0.6;
        }
        snd.sfx('bad');
      },
    })[p]();
  },
  timers: [],
  later(t, f) {
    this.timers.push([this.time + t, f]);
  },
  ally(e, dt) {
    if (e.st !== 'idle') e.k += dt / (e.dur || 1);
    const P = this.P;
    if (e.st === 'die') {
      if (this.fight <= 0 && e.k > 1.2) {
        e.st = 'idle';
        e.hp = e.max * 0.5;
      } else e.k = Math.min(e.k, 1.3);
      return;
    }
    if (this.mode !== 'play') {
      e.sp = 0;
      e.st = e.st0 || 'idle';
      const T = this.fuoco;
      if (T && e !== T) e.yaw = dampAng(e.yaw, Math.atan2(T.p.x - e.p.x, T.p.z - e.p.z), 4, dt);
      return;
    }
    if (e.st === 'hit' && e.k >= 1) e.st = 'idle';
    if (this.fight <= 0) e.hp = Math.min(e.max, e.hp + e.max * 0.04 * dt);
    e.cdT -= dt;
    const C = e.C,
      RG = C.ranged ? 13 : 2.5,
      t = this.mode === 'play' && !this.peace ? this.near(e.p, 15) : null,
      go = t && t.aggro && dist2(e.p, P.p) < 19,
      dst = go ? t : P,
      d = dist2(e.p, dst.p) - (go ? t.r : 0),
      a = Math.atan2(dst.p.x - e.p.x, dst.p.z - e.p.z);
    if (e.st === 'atk' || e.st === 'cast') {
      e.sp = damp(e.sp, 0, 10, dt);
      if (!e.did && e.k > 0.45 && e.tg) {
        e.did = 1;
        const dm = this.stats(e.h).dmg * 0.42;
        if (C.ranged)
          this.shot(
            e,
            V.set(e.tg.p.x - e.p.x, 0.2, e.tg.p.z - e.p.z)
              .normalize()
              .clone(),
            { c: C.tinte?.[e.vr] || C.ranged, dmg: dm, sp: 24, s: 0.55, hom: 4, tgt: e.tg },
          );
        else {
          this.arc(e, RG + 0.3, 1, dm);
          this.slash(e, RG + 0.4, 0.4, C.slash);
        }
        snd.sfx('swing');
      }
      if (e.k >= 1) e.st = 'idle';
      return;
    }
    e.supT -= dt;
    if (e.supT < 0 && this.fight > 0 && supporto(this, e, t)) {
      e.supT = 11 + Math.random() * 5;
      return;
    }
    if (go && d < RG && e.cdT <= 0) {
      e.yaw = a;
      e.tg = t;
      this.act(e, C.ranged && !C.freccia && !C.tinte ? 'cast' : 'atk', 0.6, (Math.random() * 3) | 0);
      e.cdT = 1.1 + Math.random() * 0.5;
      return;
    }
    const keep = go ? (C.ranged ? RG * 0.7 : RG * 0.8) : 2.4 + (e.ally ? 1.4 : 0);
    let w = 0;
    if (d > keep) w = go ? 5 : clamp((d - keep) * 2.2, 0, 8.5);
    if (d > 32 && !go) {
      e.p.copy(P.p).addScaledVector(V.set(Math.sin(this.yaw), 0, Math.cos(this.yaw)), 2.5);
      this.world.solve(e.p, 0.4);
    }
    e.sp = damp(e.sp, w, 8, dt);
    if (e.sp > 0.15) this.step(e, a, e.sp * dt);
    if (w > 0.2 || go) e.yaw = dampAng(e.yaw, a, 9, dt);
  },
  npcUp(e, dt) {
    const P = this.P,
      d = dist2(e.p, P.p);
    let a = e.ry0;
    if (e.st0) {
      if (e.st !== 'idle') e.k = (e.k + dt) % 1;
      if (!e.goal) return;
    }
    if (!e.fisso && (d < 5 || this.talkE === e)) a = Math.atan2(P.p.x - e.p.x, P.p.z - e.p.z);
    e.yaw = dampAng(e.yaw, a, 4, dt);
    if (e.goal) {
      const g = Math.atan2(e.goal.x - e.p.x, e.goal.z - e.p.z);
      if (dist2(e.goal, e.p) > 0.3) {
        e.yaw = dampAng(e.yaw, g, 8, dt);
        e.sp = e.goal.v || 3;
        this.step(e, g, Math.min(e.sp * dt, dist2(e.goal, e.p)));
      } else {
        e.ry0 = e.goal.ry ?? e.yaw;
        e.goal = null;
        e.sp = 0;
      }
    }
  },
  frame(dt0) {
    U.time.value = (U.time.value + dt0) % 3600;
    let dt = dt0;
    if (this.stop > 0) {
      this.stop -= dt0;
      dt *= 0.06;
    }
    this.time += dt;
    const W = this.world;
    if (this.mode === 'title' || this.mode === 'cine') {
      this.cine?.(dt0);
      if (W.g) {
        W.update(dt, U.time.value, this.focus || V.set(0, 0, 0), this.cam);
        for (const e of this.ents) this.pose(e, dt);
        gattiSu(this, dt);
        this.fx.update(dt);
        this.post.render(this.scene, this.cam);
      }
      return;
    }
    const P = this.P;
    if (!P || !W.g || (this.mode === 'load' && !this.camSnap)) {
      if (P && W.g) this.post.render(this.scene, this.cam);
      return;
    }
    if (UI.pause) {
      this.post.render(this.scene, this.cam);
      UI.hud(dt0);
      return;
    }
    this.S.t += dt;
    for (let i = this.timers.length; i--; )
      if (this.timers[i][0] <= this.time) {
        const f = this.timers.splice(i, 1)[0][1];
        f();
      }
    for (const e of [...this.ents]) {
      if (e.player) this.player(e, dt);
      else if (e.team === 1) this.foeAI(e, dt);
      else if (e.comp) e.cav ? scorta(this, e, dt) : this.ally(e, dt);
      else this.npcUp(e, dt);
      if (!e.npc) {
        e.p.x += e.v.x * dt;
        e.p.z += e.v.z * dt;
        e.v.multiplyScalar(Math.exp(-7 * dt));
        W.barca = e.cav?.k === 'barca' ? 1 : 0; // solo chi è in barca sta sull'acqua
        if (e.st !== 'die' && !e.cav?.pass) W.solve(e.p, e.cav ? e.r : Math.min(e.r, 1), e.D?.fl);
        if (e.D?.sp === 0) {
          e.p.x = e.home.x;
          e.p.z = e.home.z;
        }
        if (this.gateV && !this.gateV.open) this.gate(e);
      }
      const h = e.cav?.k === 'barca' ? -1.62 : W.height(e.p.x, e.p.z);
      e.p.y = damp(e.p.y, h, 18, dt);
      this.pose(e, dt);
    }
    for (const e of this.foes())
      if (e.boss || e.st !== 'dash') {
        const d = dist2(e.p, P.p),
          m = e.r + P.r;
        if (d < m && d > 0.001 && P.st !== 'roll' && !(P.cav && P.sp > 7)) {
          P.p.x += ((P.p.x - e.p.x) / d) * (m - d);
          P.p.z += ((P.p.z - e.p.z) / d) * (m - d);
        }
      }
    W.barca = P.cav?.k === 'barca' ? 1 : 0;
    W.solve(P.p, P.r);
    for (const e of this.ents) if (e.gone) this.drop(e);
    this.ents = this.ents.filter(e => !e.gone);
    this.fight = this.foes().some(e => e.aggro && dist2(e.p, P.p) < 26) ? 3 : (this.fight || 0) - dt;
    const cm = this.fight > 0 ? (this.bossE ? (this.bossE.ph ? 2 : 1) : 1) : 0;
    if (cm !== this.cm) {
      this.cm = cm;
      snd.setCombat(cm);
    }
    this.shotsUp(dt);
    this.zonesUp(dt);
    for (const s of this.slashes)
      if (s.userData.t < 1) {
        s.userData.t += dt * 4.4;
        s.material.uniforms.k.value = s.userData.t;
      } else s.visible = false;
    gattiSu(this, dt);
    this.fx.update(dt);
    STORY.tick(dt);
    this.interact(dt);
    const A = W.arena;
    W.arenaIn = A && Math.hypot(P.p.x - A[0], P.p.z - A[1]) < A[2] + 0.5 ? 1 : 0;
    this.camera(dt0);
    W.update(dt, U.time.value, P.p, this.cam);
    const F = this.post.fin.uniforms;
    F.hurt.value = damp(F.hurt.value, (UI.hurt ? 1.6 : 0) + (P.hp < P.max * 0.28 && this.mode === 'play' ? 0.75 : 0), UI.hurt ? 60 : 4, dt0);
    UI.hurt = 0;
    this.post.render(this.scene, this.cam);
    UI.hud(dt0);
  },
  gate(e) {
    const g = this.gateV,
      dx = e.p.x - g.x,
      dz = e.p.z - g.z,
      n = dx * Math.sin(g.a) + dz * Math.cos(g.a),
      s = g.inside ? -1 : 1;
    if (Math.abs(dx * Math.cos(g.a) - dz * Math.sin(g.a)) < 8 && Math.abs(n) < 3) {
      const side = e === this.P || e.comp ? s : e.boss || g.inside ? -1 : 1;
      const lim = (e.r + 0.3) * side;
      if (side > 0 ? n < lim : n > lim) {
        e.p.x += Math.sin(g.a) * (lim - n);
        e.p.z += Math.cos(g.a) * (lim - n);
      }
    }
  },
  pose(e, dt) {
    if (e.cav) return posa(this, e, dt, !(e.player && this.camIn));
    const r = e.rig;
    r.group.position.copy(e.p);
    if (e.dy) r.group.position.y += e.dy;
    r.group.rotation.y = e.yaw;
    e.fl = Math.max(0, (e.fl || 0) - dt * 7);
    r.flash(e.fl * 0.75);
    const vis = !(e.player && this.camIn);
    r.group.visible = vis && !e.nascosto;
    r.anim({ dt, st: e.player ? (e.st0 && this.mode === 'talk' ? e.st0 : e.stA || e.st) : e.st, k: clamp(e.k), v: e.vr, sp: e.sp, talk: this.talkE === e && UI.speaking });
  },
  shotsUp(dt) {
    const P = this.P;
    for (const s of this.shots) {
      s.life -= dt;
      if (s.loot) {
        s.t += dt;
        const d = P.p.distanceTo(s.p);
        s.p.y += Math.sin(s.t * 3) * 0.004;
        if (s.t > 0.4 && d < 5) s.p.lerp(V.set(P.p.x, P.p.y + 1, P.p.z), clamp(dt * 7));
        if (d < 1.6 && s.t > 0.4) {
          s.life = 0;
          if (s.loot === 'oro') this.gainMoney(s.v);
          else if (s.loot === 'pot') {
            this.S.pot = Math.min(12, this.S.pot + 1);
            UI.toast('+1 pozione');
            snd.sfx('pick');
            UI.dirty = 1;
          } else this.gainItem(s.v);
        }
        continue;
      }
      if (s.hom && s.tgt && s.tgt.st !== 'die') {
        const l = s.v.length();
        V.set(s.tgt.p.x - s.p.x, s.tgt.p.y + Math.min(2.2, 1 * (s.tgt.D?.m.h || 1)) - s.p.y, s.tgt.p.z - s.p.z)
          .normalize()
          .multiplyScalar(l);
        s.v.lerp(V, clamp(s.hom * dt)).setLength(l);
      }
      s.p.addScaledVector(s.v, dt);
      if (s.fr) s.m.lookAt(s.p.x + s.v.x, s.p.y + s.v.y, s.p.z + s.v.z);
      if (Math.random() < dt * 40) this.fx.emit(s.p.x, s.p.y, s.p.z, s.c, { n: 1, sp: 0.4, up: 0, g: 0, life: 0.35, size: 0.16, spread: 0.05 });
      if (this.world.sdf(s.p.x, s.p.z) > 1.5 || s.p.y < this.world.height(s.p.x, s.p.z)) s.life = 0;
      for (const e of this.ents) {
        if (e.team === s.team || e.npc || e.st === 'die' || s.hits.includes(e)) continue;
        if (dist2(e.p, s.p) < e.r + s.r && s.p.y - e.p.y < 3.4 * (e.D?.m.h || 1)) {
          s.hits.push(e);
          this.hurt(e, s.dmg, { from: { x: e.p.x - s.v.x, z: e.p.z - s.v.z }, src: null, pl: s.pl, ...s.o });
          if (!s.pierce) {
            s.life = 0;
            break;
          }
        }
      }
      if (s.life <= 0) this.fx.emit(s.p.x, s.p.y, s.p.z, s.c, { n: 14, sp: 4, life: 0.4 });
    }
    this.shots = this.shots.filter(s => {
      if (s.life <= 0) {
        this.scene.remove(s.m);
        return false;
      }
      return true;
    });
  },
  zonesUp(dt) {
    let ri = 0;
    const P = this.P;
    for (const z of this.zonesFx) {
      z.t += dt;
      if (z.f) {
        z.x = z.f.p.x;
        z.z = z.f.p.z;
        if (z.f.st === 'die') {
          z.done = 1;
          continue;
        }
      }
      if (z.src?.st === 'die') {
        z.done = 1;
        continue;
      }
      const y = this.world.height(z.x, z.z),
        inZ = p => {
          if (z.shape) {
            const dx = p.p.x - z.x,
              dz = p.p.z - z.z,
              u = dx * Math.sin(z.ry) + dz * Math.cos(z.ry),
              v = dx * Math.cos(z.ry) - dz * Math.sin(z.ry);
            return Math.abs(u) < z.r + p.r * 0.5 && Math.abs(v) < z.w + p.r * 0.5;
          }
          const d = dist2(p.p, z);
          return d < z.r + p.r * 0.6 && !(z.hole && d < z.hole - 0.2);
        };
      const hit = () => {
        if (z.dmg) for (const e of [...this.ents]) if (e.team !== z.team && !e.npc && e.st !== 'die' && inZ(e)) this.hurt(e, z.dmg, { from: z, src: z.src, ...z.pl });
      };
      if (!z.fired && z.t >= z.delay) {
        z.fired = 1;
        hit();
        if (z.sfx) snd.sfx(z.sfx);
        if (z.burst) {
          const n = z.shape ? 8 : 1;
          for (let i = 0; i < n; i++) {
            const u = n > 1 ? ((i / (n - 1)) * 2 - 1) * z.r : 0;
            this.fx.emit(z.x + Math.sin(z.ry || 0) * u, y + 0.3, z.z + Math.cos(z.ry || 0) * u, z.c, {
              n: n > 1 ? 7 : 34,
              sp: 5 + (n > 1 ? 0 : z.r),
              up: 4,
              life: 0.8,
              size: 0.17,
              spread: z.shape ? 0.8 : z.r * 0.4,
            });
          }
          if (z.team || z.star) this.shake = Math.max(this.shake, 0.2);
        }
        z.ln = z.t + (z.tick || 9);
        if (!z.live) z.done = 1;
      }
      if (z.fired && z.live) {
        if (z.t > z.ln) {
          z.ln += z.tick;
          hit();
          if (z.heal) for (const a of [P, ...this.compagni()]) if (a.st !== 'die' && dist2(a.p, z) < z.r) a.hp = Math.min(a.max, a.hp + z.heal * a.max);
          const u = z.shape ? (Math.random() * 2 - 1) * z.r : 0;
          this.fx.emit(z.x + Math.sin(z.ry || 0) * u, y + 0.2, z.z + Math.cos(z.ry || 0) * u, z.c, { n: 14, sp: 1, up: 3, g: -1, life: 1, spread: z.shape ? z.w : z.r * 0.6 });
        }
        if (z.t > z.delay + z.live) z.done = 1;
      }
      if (z.fired && z.fuoco && Math.random() < dt * 50) {
        const u = z.shape ? (Math.random() * 2 - 1) * z.r : 0,
          a = Math.random() * TAU,
          q = Math.sqrt(Math.random()) * (z.shape ? z.w : z.r);
        this.fx.emit(z.x + Math.sin(z.ry || 0) * u + Math.sin(a) * q, y + 0.2, z.z + Math.cos(z.ry || 0) * u + Math.cos(a) * q, Math.random() < 0.5 ? '#ff7a2a' : '#ffb04a', { n: 2, sp: 0.5, up: 3, g: -2, life: 0.7, size: 0.34 });
      }
      if (z.fired && z.vortice) {
        for (const e of this.foes())
          if (!e.boss && dist2(e.p, z) < z.r + 3) {
            e.p.x += (z.x - e.p.x) * dt * 1.6;
            e.p.z += (z.z - e.p.z) * dt * 1.6;
          }
        const a = this.time * 9;
        for (const q of [0, 2.1, 4.2]) this.fx.emit(z.x + Math.sin(a + q) * z.r * 0.7, y + 0.6 + Math.random() * 2, z.z + Math.cos(a + q) * z.r * 0.7, Math.random() < 0.5 ? z.vc || '#ff9ad0' : '#fff0fa', { n: 1, sp: 0.6, up: 1, g: 0, life: 0.6, size: 0.24 });
      }
      if (z.star && !z.fired && z.t > z.delay - 0.4) {
        const u = (z.delay - z.t) / 0.4;
        this.fx.emit(z.x + u * 5, y + u * 17, z.z - u * 4, z.c, { n: 3, sp: 0.5, up: 0, g: 0, life: 0.4, size: 0.5, spread: 0.15 });
      }
      if (!z.hide && ri < this.rings.length) {
        const m = this.rings[ri++],
          u = m.material.uniforms;
        m.visible = true;
        m.position.set(z.x, y + 0.14, z.z);
        m.rotation.y = z.ry || 0;
        m.scale.set(z.shape ? z.w : z.r, 1, z.r);
        u.c.value.set(z.c);
        u.k.value = clamp(z.t / z.delay);
        u.mode.value = z.holy ? 2 : z.shape ? 1 : 0;
        u.o.value = z.team ? 0.8 : 0.5;
      }
    }
    this.zonesFx = this.zonesFx.filter(z => !z.done);
    for (; ri < this.rings.length; ri++) this.rings[ri].visible = false;
  },
  interact(dt) {
    const P = this.P;
    let b = null,
      bd = 9;
    if (this.mode === 'play')
      for (const i of this.inter) {
        const x = i.e ? i.e.p.x : i.x,
          z = i.e ? i.e.p.z : i.z;
        if (i.show && !i.show()) {
          if (i.gl) i.gl.visible = false;
          continue;
        }
        if (i.gl) i.gl.visible = true;
        const d = Math.hypot(x - P.p.x, z - P.p.z);
        if (i.auto && d < (i.r || 1.5)) {
          i.fn(i);
          return;
        }
        if (!i.auto && d < i.r && d < bd) {
          b = i;
          bd = d;
        }
      }
    this.cur = this.fight > 0 && b?.e && !b.fightOk ? null : b;
    const o = STORY.objective();
    if (o?.p && this.mode === 'play') {
      this.target.set(o.p[0], this.world.height(o.p[0], o.p[1]) + (o.y || 2.7) + Math.sin(this.time * 3) * 0.12, o.p[1]);
      this.marker.visible = true;
      this.marker.position.copy(this.target);
      this.hasT = 1;
    } else {
      this.marker.visible = false;
      this.hasT = 0;
    }
    const l = this.lock;
    if (l && (l.st === 'die' || dist2(l.p, P.p) > 30)) this.lock = null;
    this.lockS.visible = !!this.lock;
    if (this.lock) this.lockS.position.set(l.p.x, l.p.y + 2.15 * (l.D.m.h || 1) + 0.3, l.p.z);
  },
  camera(dt) {
    const P = this.P,
      c = this.cam;
    this.camIn = false;
    // in velocita' il campo si apre
    const fov = (innerWidth < innerHeight ? 72 : 58) + (P.cav ? clamp((P.sp - 6) / 10) * 9 : 0);
    if (Math.abs(c.fov - fov) > 0.05) {
      c.fov = damp(c.fov, fov, 3, dt);
      c.updateProjectionMatrix();
    }
    if (this.regia) {
      this.regia(dt, c);
      this.camP = c.position.clone();
      this.camT = null;
      return;
    }
    if (this.mode === 'talk' && (this.talkE || this.wide)) {
      const e = this.talkE;
      this.camP ||= c.position.clone();
      if (e) {
        // chi parla, di tre quarti
        const s = e.rig.o.h || 1,
          drago = e.rig.o.kind === 'dragon',
          camion = e.rig.o.kind === 'truck',
          h = drago ? 3.6 : camion ? 1.7 * s : s * (e.rig.o.golem ? 1.75 : 1.6) * (e.st0 === 'sit' ? 0.72 : 1),
          a = e.yaw + (e.lato || 0.46),
          Rg = drago ? 11 : camion ? 7 * s : 2.25 * Math.max(1, s * 1.05);
        V.set(e.p.x + Math.sin(a) * Rg, e.p.y + h + 0.1, e.p.z + Math.cos(a) * Rg);
        V.y = Math.max(V.y, this.world.height(V.x, V.z) + 0.5);
        V2.set(e.p.x, e.p.y + h - 0.14, e.p.z);
      } else {
        const w = this.wide,
          a = w.a + Math.sin(this.time * 0.09) * 0.35;
        V.set(w.x + Math.sin(a) * w.r, 0, w.z + Math.cos(a) * w.r);
        V.y = Math.max(this.world.height(w.x, w.z) + w.h, this.world.height(V.x, V.z) + 0.8);
        V2.set(w.x, this.world.height(w.x, w.z) + (w.y || 1.3), w.z);
      }
      // stacco netto quando cambia chi parla, poi un lento avvicinarsi
      if (this.taglio !== (e || this.wide)) {
        this.taglio = e || this.wide;
        this.camP.copy(V).addScaledVector(V2, -1).multiplyScalar(1.16).add(V2);
        this.camT = V2.clone();
      }
      this.camP.lerp(V, 1 - Math.exp(-0.9 * dt));
      this.camT ||= V2.clone();
      this.camT.lerp(V2, 1 - Math.exp(-6 * dt));
      c.position.copy(this.camP);
      c.lookAt(this.camT);
      return;
    }
    this.taglio = null;
    if (this.lock && this.mode === 'play') {
      const a = Math.atan2(P.p.x - this.lock.p.x, P.p.z - this.lock.p.z);
      this.yaw = dampAng(this.yaw, a, 5, dt);
      this.pitch = damp(this.pitch, 0.3, 2, dt);
    } else if ((this.noLock || document.body.classList.contains('touch')) && P.sp > 2 && this.time - (this.lookT || 0) > 1.2)
      this.yaw = dampAng(this.yaw, P.yaw + Math.PI, 1.1, dt);
    const cp = Math.cos(this.pitch),
      D = this.dist + (this.bossE ? 2.4 : 0) + (P.cav ? MEZZI[P.cav.k].dist + P.sp * 0.07 : 0),
      hx = P.p.x,
      hy = P.p.y + (P.cav ? alt(P) + P.cav.alz * 0.6 : 1.62 * Math.min(1.05, HEROES[P.h].look.h || 1)),
      hz = P.p.z;
    let L = D;
    for (let t = 1; t <= 10; t++) {
      const q = (D * t) / 10,
        x = hx + Math.sin(this.yaw) * cp * q,
        z = hz + Math.cos(this.yaw) * cp * q,
        y = hy + Math.sin(this.pitch) * q;
      if (this.world.camBlock(x, z, y)) {
        L = Math.max(1.1, (D * (t - 1)) / 10);
        break;
      }
    }
    this.cl = this.camSnap ? L : damp(this.cl || L, L, L < this.cl ? 16 : 4, dt);
    V.set(hx + Math.sin(this.yaw) * cp * this.cl, hy + Math.sin(this.pitch) * this.cl, hz + Math.cos(this.yaw) * cp * this.cl);
    V.y = Math.max(V.y, this.world.height(V.x, V.z) + 0.4);
    V2.set(hx, hy, hz).addScaledVector(up, 0.15);
    if (this.camSnap || !this.camT) {
      this.camT = V2.clone();
      this.camP = V.clone();
      this.camSnap = 0;
    }
    this.camT.lerp(V2, 1 - Math.exp(-16 * dt));
    this.camP.lerp(V, 1 - Math.exp(-14 * dt));
    c.position.copy(this.camP);
    if (this.shake > 0.002) {
      this.shake *= Math.exp(-6 * dt);
      c.position.x += (Math.random() - 0.5) * this.shake;
      c.position.y += (Math.random() - 0.5) * this.shake;
    }
    c.lookAt(this.camT);
    if (this.cl < 1.3) this.camIn = true;
  },
});
const shotG = new THREE.SphereGeometry(1, 8, 6);
let frecciaM;
