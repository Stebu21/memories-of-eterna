// Motore di gioco: scena, telecamera, giocatore, nemici in giro, compagni. Le battaglie sono in turni.js.
import { THREE, TAU, clamp, damp, dampAng, angDiff, dist2, lerp, altezza, altezzaUI } from './core.js';
import { U, Post, Particles, ringMat, slashMat, glow } from './gfx.js';
import { World, ZONES, PROPS } from './world.js';
import { build, Kit, PERSONE } from './models.js';
import { ASCIA, GIACCA, CAPPELLINO, MARSUPIO, HEROES, FOES, genItem, money, RAR, POSTO, pregio } from './data.js';
import { aspetto, dote, grado } from './armi.js';
import { abbandona, camera as camBattaglia, intesa, passo, scontro } from './turni.js';
import { gattiSu, togli } from './gatti.js';
import { freccia } from './creature.js';
import * as snd from './audio.js';
import { UI } from './ui.js';
import { STORY } from './storia.js';
import { comincia, livelloStrega, tocca } from './strega.js';
import { fineFesta } from './festa.js';
import { MEZZI, alt, alterna, guida, inVolo, monta, posa, scendi, scorta, smonta, sprona } from './cavalcature.js';
import { livello, posizione } from './campagna.js';

const V = new THREE.Vector3(),
  V2 = new THREE.Vector3(),
  up = new THREE.Vector3(0, 1, 0),
  KEY = 'eterna3d.salvataggio',
  AMICI = ['ste', 'riki', 'fabri', 'mirko'];
// salvataggi delle versioni precedenti: abilità di Mirk rinominate e capitolo della mappa
function migra(s) {
  if (!s?.flags) return s;
  // le partite nate prima della scelta sono cominciate con Ste e Riki
  if (s.team?.length < 3 && s.party && !s.t45) {
    // ora in campo si va in quattro: chi manca lo aggiungono gli amici
    s.team = [...s.team, ...['ste', 'riki', 'fabri', 'mirko', ...s.party].filter(h => s.party.includes(h) && h !== s.who && !s.team.includes(h))].filter((h, i, l) => l.indexOf(h) === i).slice(0, 3);
    s.lim = Math.min(100, s.lim || 0);
  }
  s.t45 = 1;
  // armi personali, materiali e capi intermedi: arrivati con la versione 4.10
  s.armi ||= {};
  s.mat ||= {};
  s.mez ||= {};
  // punti rimasti da spendere: si ricordano appena si riprende
  if (s.pts > 0 || s.sp > 0) s.cresce ||= s.lvl;
  if (!['riki', 'fabri', 'mirko'].includes(s.pro)) {
    s.pro = 'riki';
    s.flags.da_riki = 1;
  }
  const f = s.flags;
  // abilità che hanno cambiato nome: i gradi già comprati restano
  for (const [h, L] of [
    ['mirko', [['liana', 'granata'], ['spore', 'mine'], ['radici', 'carica'], ['rovo', 'ponte']]],
    ['fabri', [['ballata', 'raffica'], ['ninna', 'agguato'], ['accordo', 'pioggia'], ['ristoro', 'fusa']]],
    ['sofy', [['abbaglio', 'rospo'], ['petaliluce', 'calderone'], ['raggio', 'fatuo'], ['stelle', 'lunarossa']]],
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
  // chi ha già le fedi ha anche il portafedi; chi ha già le bici del postino non gliele chiede due volte
  if (f.r_fedi) f.r_portafedi = 1;
  if (f.cav_bici && !f.v_bici) f.posta_ok = 1;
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
  pitch: 0.4,
  alza: d => alza(d),
  shake: 0,
  stop: 0,
  keys: {},
  mob: { x: 0, y: 0 },
  set: { q: 2, m: 0.5, s: 0.7, sens: 1, inv: false, dist: 10.8 },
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
    this.target = new THREE.Vector3();
    try {
      Object.assign(this.set, JSON.parse(localStorage.getItem('eterna3d.opzioni') || '{}'));
    } catch {}
    this.applySet();
    document.documentElement.classList.toggle('icona', !!navigator.standalone);
    addEventListener('resize', () => this.resize());
    this.resize();
    // dall'icona su iPhone la misura giusta arriva in ritardo, a volte senza avvisare
    if (navigator.standalone) {
      const misura = () => this.misure !== [innerWidth, altezza(), altezzaUI()].join() && this.resize();
      visualViewport?.addEventListener('resize', misura);
      addEventListener('pageshow', misura);
      addEventListener('scroll', () => scrollTo(0, 0));
      setInterval(misura, 1000);
    }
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
          } else if (fps < 27 && PERSONE.bassa < 2) {
            // non bastano meno punti: modelli piu' leggeri, finche' non si cambia la qualita' a mano
            PERSONE.bassa++;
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
    PERSONE.bassa = 2 - q;
    PERSONE.cam = this.cam;
    PERSONE.suona = (n, r) => (r.o.muto || this.fast ? 0 : snd.sfx(n));
    if (this.post) {
      this.post.qualita(q);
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
      h = altezza(),
      d = Math.min(devicePixelRatio || 1, [0.8, 1, 1.5][this.set.q]) * this.scale;
    const R = document.documentElement,
      u = altezzaUI();
    this.misure = [w, h, u].join();
    R.style.setProperty('--h', h + 'px');
    R.style.setProperty('--u', u + 'px');
    // se manca un pezzo in fondo, il margine per la barra di iPhone e' gia' quasi tutto li'
    R.classList.toggle('corto', h > u);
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
    addEventListener('keyup', e => (K[e.code] = 0));
    addEventListener('blur', () => {
      for (const k in K) K[k] = 0;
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
      if (e.button === 2) this.drag = 1;
    });
    addEventListener('mouseup', e => {
      if (e.button === 2) this.drag = 0;
    });
    cv.addEventListener('contextmenu', e => e.preventDefault());
    addEventListener('mousemove', e => {
      if (this.mode !== 'play' || UI.open) return;
      if (document.pointerLockElement === cv || this.drag) this.look(e.movementX, e.movementY);
    });
    cv.addEventListener(
      'wheel',
      e => {
        if (this.mode === 'play' && !UI.open) this.zoom(this.set.dist + Math.sign(e.deltaY) * 0.7);
      },
      { passive: true },
    );
    document.addEventListener('pointerlockerror', () => {
      this.noLock = 1;
    });
    let id = null,
      sx,
      sy,
      t0 = 0,
      look = null,
      due = null;
    // due dita: avvicinare e allontanare
    const apre = e => Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY) || 1;
    const J = document.getElementById('joy');
    cv.addEventListener(
      'touchstart',
      e => {
        snd.start();
        document.body.classList.add('touch');
        // nei dialoghi basta toccare un punto qualunque
        if (UI.dl) UI.adv?.();
        else if (e.targetTouches.length === 2 && e.touches.length === 2 && (id === null || (Math.hypot(this.mob.x, this.mob.y) < 0.15 && e.timeStamp - t0 < 350))) {
          due = { l: apre(e), d: this.set.dist };
          id = look = null;
          this.mob = { x: 0, y: 0 };
          J.style.cssText = J.firstElementChild.style.cssText = '';
        } else for (const t of e.changedTouches)
          if (t.clientX < innerWidth * 0.42 && id === null) {
            id = t.identifier;
            t0 = e.timeStamp;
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
        if (due && e.touches.length > 1) {
          if (this.mode === 'play' && !UI.open) this.zoom((due.d * due.l) / apre(e));
        } else for (const t of e.changedTouches)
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
      if (e.touches.length < 2) due = null;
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
  // l'inclinazione segue la distanza, ma tiene quello che ha scelto chi gioca
  zoom(d) {
    const s = this.set,
      p = alza(s.dist);
    s.dist = clamp(d, ...DIST);
    this.pitch = clamp(this.pitch + alza(s.dist) - p, -0.3, 1.15);
    clearTimeout(this.zoomT);
    this.zoomT = setTimeout(() => this.applySet0(), 400);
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
      KeyT: () => this.cambia(),
      KeyG: () => UI.capo(),
      KeyV: () => alterna(this),
    };
    m[k]?.();
  },

  /* ---------- Squadra ---------- */
  // La squadra ha livello, attributi ed equipaggiamento in comune; ogni eroe ha i suoi moltiplicatori.
  look3d(h) {
    const o = { ...HEROES[h].look },
      w = this.S?.eq?.arma;
    if (w?.rar > 1) o.wg = RAR[w.rar][1];
    // la giacca di pelle di Hey Mama si vede: chi la porta ha un modello suo
    if (this.S?.eq?.armatura?.id === GIACCA) o.mod = 'giacca_' + o.mod;
    if (this.S?.eq?.testa?.id === CAPPELLINO) o.cappellino = 1;
    if (this.S?.eq?.vita?.id === MARSUPIO) o.marsupio = 1;
    Object.assign(o, aspetto(h, this.S ? grado(this.S, h) : 0));
    if (h === 'pasq' && w?.id === ASCIA) Object.assign(o, { fin: 'intarsio', wg: '#8fd08a' });
    return o;
  },
  // l'amico scelto all'inizio, che parte con Ste; gli altri si ritrovano per strada
  get pro() {
    return this.S?.pro || 'riki';
  },
  // condizione di una battuta: vedi l'inizio di trama.js
  vale(c) {
    return !c || c.split(' ').every(k => (k[0] === '#' ? !!this.S.flags[k.slice(1)] : k[0] === '~' ? !this.S.flags[k.slice(1)] : k[0] === '+' ? this.S.party.includes(k.slice(1)) : k[0] === '-' ? !this.S.party.includes(k.slice(1)) : k[0] === '!' ? !k.slice(1).split(',').includes(this.pro) : k.split(',').includes(this.pro)));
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
      // armi personali, materiali per forgiarle, capi intermedi battuti
      armi: {},
      mat: {},
      mez: {},
      t: 0,
    };
    this.S.eq.arma = { ...genItem('arma', 1, 0, 'varese'), name: 'Tempra dell’Accademia' };
    this.S.eq.armatura = { ...genItem('armatura', 1, 0, 'varese'), name: 'Veste da viaggio' };
  },
  rank(h, a) {
    return this.S.lvl >= a[4] ? this.S.sk[h + '.' + a[0]] || 1 : 0;
  },
  stats(h = this.P?.h || this.S.who) {
    const S = this.S,
      e = Object.values(S.eq).filter(Boolean),
      sum = k => e.reduce((a, i) => a + (i[k] || 0), 0),
      H = HEROES[h],
      P = k => S.sk[k] || 0,
      A = S.attr,
      // l'arma personale, forgiata dall'armaiolo
      W = dote(S, h);
    return {
      hp: Math.round((100 + A.tem * 12 + S.lvl * 13 + sum('hp')) * (1 + 0.1 * P('scorza')) * H.hp + W.hp),
      pm: Math.round((84 + A.arc * 4 + sum('vig')) * H.pm + W.pm),
      dmg: (S.eq.arma?.dmg || 8) * (1 + A.pot * 0.05) * H.dm * W.danno,
      base: 1 + 0.08 * P('vigore'),
      abil: 1 + A.arc * 0.04 + (sum('abil') + W.abil) / 100 + (S.items.compasso_zii ? 0.04 : 0),
      arm: sum('arm') + A.tem + W.arm,
      crit: 5 + A.des * 1.6 + sum('crit') + W.crit + (S.items.campana ? 3 : 0),
      spd: 5.5 * H.spd * (1 + A.des * 0.008 + 0.04 * P('lesto')),
    };
  },
  compagni() {
    return this.ents.filter(e => e.comp);
  },
  // T: passa la guida a un compagno. L'entita' del giocatore resta la stessa, cambiano corpo e posto.
  cambia(h) {
    const P = this.P;
    if (!P || this.mode !== 'play' || this.festa || P.st === 'roll') return;
    const l = this.compagni().filter(e => !e.ally && e.st !== 'die');
    const c = h ? l.find(e => e.h === h) : l[0];
    if (!c) return P.st === 'die' ? null : UI.toast(this.compagni().length ? 'I compagni sono a terra' : 'Nessun compagno in campo');
    this.scambia(c);
    snd.sfx('cambio');
    this.fx.emit(P.p.x, P.p.y + 1, P.p.z, HEROES[P.h].c, { n: 26, sp: 3, up: 2, life: 0.7, g: 0 });
  },
  scambia(c) {
    const P = this.P,
      S = this.S;
    // in sella nessuno scende: ognuno tiene il suo mezzo; se il mezzo e' uno solo, ci si scambia il posto a bordo
    if (P.cav && !c.cav && !scendi(this)) return;
    const bordo = !!c.cav?.pass;
    for (const k of ['h', 'rig', 'sciolto', 'armato', 'hp', 'max', 'pm', 'n', 'st', 'k', 'dur', 'v', ...(bordo ? [] : ['p', 'yaw', 'sp', 'cav'])]) [P[k], c[k]] = [c[k], P[k]];
    if (P.cav && !bordo) [P.cav.i, c.cav.i] = [c.cav.i, P.cav.i];
    if (P.st !== 'die') P.st = 'idle';
    if (c.st !== 'die') c.st = 'idle';
    c.C = HEROES[c.h];
    S.who = P.h;
    // chi lascia la guida va in fondo alla fila, cosi' T li alterna tutti
    this.ents = this.ents.filter(e => e !== c).concat(c);
    S.team = this.compagni().filter(e => !e.ally).map(e => e.h);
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
      if (S.team.length > 3) S.team.shift();
    }
    this.spawnComps();
  },
  guida(h) {
    const S = this.S;
    if (this.fight > 0) return UI.toast('Non mentre combatti');
    if (h === S.who || this.festa || !S.party.includes(h)) return;
    // chi e' gia' in campo prende la guida dov'e'; chi e' in attesa entra al posto di chi guidava
    const c = this.compagni().find(e => e.h === h && !e.ally && e.st !== 'die');
    if (c && this.P.st !== 'die') return this.scambia(c), true;
    const k = this.P.cav?.k,
      su = inVolo(this.P) && [this.P.p.clone(), this.P.cav.y];
    if (k && !scendi(this)) return;
    const old = S.who;
    S.team = S.team.filter(x => x !== h);
    if (S.team.length < 3) S.team.push(old);
    S.who = h;
    const P = this.P;
    P.h = h;
    P.n = HEROES[h].n;
    this.reskin();
    P.max = P.hp = this.stats().hp;
    P.pm = this.stats().pm;
    this.spawnComps();
    if (k && !MEZZI[k].acqua) monta(this, k, { zitto: 1 });
    // chi cambia guida in volo resta in volo, dov'era
    if (su && P.cav) {
      P.p.copy(su[0]);
      P.cav.y = su[1];
      P.cav.quota = su[1] - P.p.y;
    }
    return true;
  },
  recluta(h) {
    const S = this.S;
    if (S.party.includes(h)) return;
    S.party.push(h);
    // in campo si va in quattro; un vecchio amico che arriva trova sempre posto
    if (S.team.length > 2 && AMICI.includes(h)) S.team = S.team.filter(x => x !== S.team.find(q => !AMICI.includes(q)));
    if (S.team.length < 3) S.team.push(h);
    UI.dirty = 1;
  },
  // scorte usabili dallo Zaino
  oggetto(k) {
    const S = this.S,
      P = this.P;
    if (k === 'coda_fenice') return UI.toast('Si usa in battaglia, su chi è a terra');
    if (!(S.items[k] > 0) || P.st === 'die') return;
    S.items[k]--;
    for (const e of [P, ...this.compagni()]) {
      if (k !== 'etere') e.hp = e.max;
      if (k !== 'granpozione') e.pm = this.stats(e.h).pm;
    }
    if (k === 'elisir') intesa(100);
    snd.sfx('heal');
    UI.dirty = 1;
  },
  xpNeed() {
    return Math.round(70 + this.S.lvl * 62 + this.S.lvl ** 2 * 9);
  },
  // zitto: il livello nuovo lo racconta il riepilogo della vittoria
  gainXp(n, zitto) {
    const S = this.S;
    S.xp += Math.round(n);
    // il livello da cui si parte: finche' c'e', appena torna la calma si apre la schermata per crescere
    if (S.xp >= this.xpNeed()) S.cresce ||= S.lvl;
    while (S.xp >= this.xpNeed()) {
      S.xp -= this.xpNeed();
      S.lvl++;
      S.pts += 2;
      S.sp += 2;
      const P = this.P;
      for (const c of [P, ...this.compagni()]) {
        c.max = this.stats(c.h).hp;
        c.pm = this.stats(c.h).pm;
        if (c.st !== 'die') c.hp = c.max;
      }
      snd.sfx('lvl');
      this.fx.emit(P.p.x, P.p.y + 1, P.p.z, '#ffd76a', { n: 70, sp: 5, up: 4, life: 1.2, g: 3 });
      if (!zitto) UI.banner(`Livello ${S.lvl}`, 'Punti da spendere');
    }
    UI.dirty = 1;
  },
  gainMoney(n) {
    n = Math.round(n);
    this.S.oro += n;
    snd.sfx('coin');
    UI.toast(`+${money(n)}`);
  },
  // quello che si trova finisce in una scheda che si apre appena c'e' calma: niente passa inosservato
  trovato(e) {
    if (!this.fast) (this.trovati ||= []).push({ ...e, S: this.S });
    UI.dirty = 1;
  },
  gainItem(i) {
    this.riponi(i);
    snd.sfx('pick');
    this.trovato({ i });
  },
  riponi(i) {
    const S = this.S;
    i.nuovo = 1;
    S.inv.push(i);
    if (S.inv.length <= 40) return;
    // zaino pieno: si vende il pezzo piu' modesto, mai quello appena trovato
    const v = S.inv.filter(x => x !== i).sort((a, b) => a.val - b.val)[0];
    S.inv = S.inv.filter(x => x !== v);
    S.oro += v.val;
    UI.toast(`Zaino pieno: venduto ${v.name}`);
  },
  // il pezzo migliore dello zaino per ogni posto, se batte quello indossato
  migliori() {
    const S = this.S;
    return Object.keys(POSTO)
      .map(k => S.inv.filter(i => i.slot === k).sort((a, b) => pregio(b) - pregio(a))[0])
      .filter(i => i && pregio(i) > pregio(S.eq[i.slot]));
  },
  equip(i) {
    const S = this.S,
      o = S.eq[i.slot];
    S.inv = S.inv.filter(x => x !== i);
    if (o) S.inv.push(o);
    delete i.nuovo;
    S.eq[i.slot] = i;
    this.indossato(i, o);
  },
  // un pezzo si puo' anche togliere e basta: torna nello zaino, il posto resta vuoto
  togli(k) {
    const S = this.S,
      o = S.eq[k];
    if (!o) return;
    if (S.inv.length >= 40) return UI.toast('Zaino pieno: vendete qualcosa prima di toglierlo');
    S.inv.push(o);
    delete S.eq[k];
    this.indossato(o);
  },
  // dopo ogni cambio: aspetto e valori di tutta la squadra
  indossato(i, o) {
    if (i.slot === 'arma') this.reskin();
    if ([i.id, o?.id].some(k => k === ASCIA || k === GIACCA || k === CAPPELLINO || k === MARSUPIO)) this.rivesti();
    this.valori();
    snd.sfx('pick');
  },
  // i massimi di tutta la squadra, quando cambia quello che si ha addosso
  valori() {
    this.P.max = this.stats().hp;
    this.P.hp = Math.min(this.P.hp, this.P.max);
    for (const c of this.compagni()) {
      c.max = this.stats(c.h).hp;
      c.hp = Math.min(c.hp, c.max);
    }
    UI.dirty = 1;
  },
  // un'arma appena forgiata: si vede addosso, e i valori cambiano subito
  forgiata(h) {
    const e = [this.P, ...this.compagni()].find(e => e.h === h);
    if (!e) return;
    const m = this.stats(h).hp;
    e.hp += Math.max(0, m - e.max);
    e.max = m;
    if (e === this.P) return this.reskin();
    e.sciolto?.dispose();
    e.sciolto = null;
    this.scene.remove(e.rig.group);
    e.rig.dispose();
    e.rig = build(this.look3d(h));
    this.scene.add(e.rig.group);
    UI.dirty = 1;
  },
  // tutta la squadra si cambia: prima si aspettano i modelli, cosi' nessuno sparisce
  async rivesti() {
    const S = this.S;
    await PERSONE.pronti?.(S.party.map(h => this.look3d(h).mod));
    if (S !== this.S || this.B || this.festa) return;
    for (const e of [this.P, ...this.compagni()]) {
      const l = this.look3d(e.h);
      if (['mod', 'fin', 'cappellino', 'marsupio'].some(k => e?.rig?.o[k] !== l[k])) this.forgiata(e.h);
    }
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
    if (this.S.flags.strega) return livelloStrega();
    if (this.zoneId === 'provincia') return livello(this.P?.p.x || 0, this.P?.p.z || 0);
    const base = { varese: 0, vedano: 0, castiglione: 1, borgo: 1.6, jerago: 2, gallarate: 2.5, samarate: 3, sacromonte: 4 }[this.zoneId] ?? 0;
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
    // se l'ultimo salvataggio non si legge, vale la copia fatta prima di un aggiornamento
    for (const k of [KEY, KEY + '.copia'])
      try {
        const s = JSON.parse(localStorage.getItem(k));
        if (s?.flags && ZONES[s.zone]) return migra(s);
      } catch {}
    return null;
  },
  // la partita e' davvero scritta sul dispositivo? In tal caso se ne tiene anche una copia
  salvato() {
    try {
      const t = localStorage.getItem(KEY);
      if (t !== JSON.stringify(this.daSalvare())) return false;
      localStorage.setItem(KEY + '.copia', t);
      return true;
    } catch {
      return false;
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
    if (tocca(id, o)) return comincia(id, o);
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
    this.world.piano = o.piano || null;
    this.zoneId = id;
    this.scena = !!o.scena;
    if (!o.scena) S.zone = id;
    this.tinta(this.world.Z);
    this.regia = this.wide = null;
    this.peace = false;
    this.B = null;
    this.quiete = 0;
    const P = (this.P = this.actor({ player: 1, team: 0, h: S.who, rig: build(o.look || this.look3d(S.who)), x: 0, z: 0, r: 0.42, n: HEROES[S.who].n }));
    const st = this.stats();
    P.max = st.hp;
    P.hp = st.hp;
    P.pm = st.pm;
    const s = o.at || (id === 'provincia' && S.prov) || this.world.S.spawn;
    P.p.set(s[0], 0, s[1]);
    if (!o.scena) this.world.solve(P.p, 0.5);
    P.yaw = s[2] ?? (Math.abs(s[0]) < 0.5 ? (s[1] > 0 ? Math.PI : 0) : Math.atan2(-s[0], -s[1]));
    this.yaw = P.yaw + Math.PI;
    this.pitch = alza(this.set.dist);
    P.p.y = this.world.height(P.p.x, P.p.z);
    this.bossE = null;
    this.gateV = null;
    this.fight = 0;
    this.shake = 0;
    if (!o.scena) {
      this.spawnComps();
      // chi abita in paese sta a terra, anche se la squadra arriva su un balcone
      this.world.piano = null;
      STORY.zone(id);
      this.world.piano = o.piano || null;
    } else o.scena();
    snd.music(o.musica || id);
    snd.setCombat(0);
    snd.posto(['falo', 'festa'].includes(o.musica) ? o.musica : id, day);
    this.camSnap = 1;
    this.talkE = null;
    this.frame(0.016);
    if (!o.scena) this.save(true);
    // prima di aprire il sipario devono esserci tutti: chi e' in zona e chi puo' entrare in squadra
    PERSONE.sgombera?.([...S.party.flatMap(h => [HEROES[h].look.mod, this.look3d(h).mod]), ...(S.party.includes('elly') ? ['edo'] : [])]);
    PERSONE.pronti?.(S.party.map(h => this.look3d(h).mod));
    await PERSONE.attesa?.();
    await UI.loading(Z, false);
    this.mode = 'play';
    if (!o.scena) {
      UI.zone(Z);
      STORY.enter(id);
    }
  },
  // il rumore dei passi di chi guida, secondo il terreno
  passi(P, B, dt) {
    const [x, z] = this.orma || [P.p.x, P.p.z],
      d = Math.hypot(P.p.x - x, P.p.z - z),
      v = d / Math.max(dt, 0.001);
    this.orma = [P.p.x, P.p.z];
    if (B || P.cav || this.mode !== 'play' || P.st === 'roll' || v < 0.8 || v > 14) return (this.falcata = 0.4);
    if ((this.falcata -= d) > 0) return;
    this.falcata = v > 5 ? 1.75 : 1.05;
    snd.passo(this.world.terra(P.p.x, P.p.z), v > 5 ? 1 : 0.65);
  },
  tinta(Z) {
    const F = this.post.fin.uniforms;
    F.sh.value.set(Z.sh);
    F.hi.value.set(Z.hi);
    F.fade.value = 1;
    F.hurt.value = 0;
    F.aria.value.set(...this.world.aria, -1.6);
  },
  clearEnts() {
    if (this.B) abbandona(this);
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
    e.rigV?.dispose();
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
    e.max = e.hp = Math.round(D.hp * el * (1 + 0.3 * (l - 1)) * (1 + 0.085 * (l - 1)) * (D.boss ? 3.4 : 2.7));
    e.dmg = D.d * (1 + 0.24 * (l - 1)) * (o.elite ? 3.6 : D.boss ? 3.5 : 3.4);
    if (o.mite) {
      // chi combatte da sola incontra nemici piu' fiacchi
      e.max = e.hp = Math.round(e.max * 0.55);
      e.dmg *= 0.45;
    }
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
    if (this.B) return;
    if (this.P?.cav) scendi(this);
    for (const e of this.compagni()) this.drop(e);
    this.ents = this.ents.filter(e => !e.comp);
    this.S.team.forEach((h, i) => this.compagno(h, [1.5, -1.5, 0][i], [1.3, 1.3, 2.5][i]));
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
    e.pm = this.stats(h).pm;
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
  // colpire per primi: la battaglia comincia col turno alla squadra
  attack() {
    const P = this.P;
    if (!P || this.mode !== 'play' || P.st !== 'idle') return;
    // dal Bisonte e dalla barca non si colpisce; dagli altri mezzi si scende
    if (inVolo(P)) return;
    if (P.cav && (MEZZI[P.cav.k].dentro || MEZZI[P.cav.k].acqua || !scendi(this))) return;
    const C = HEROES[P.h],
      t = !this.peace && this.near(P.p, C.ranged ? 8.5 : 4),
      v = (this.nc = ((this.nc || 0) + 1) % 3);
    P.yaw = t ? Math.atan2(t.p.x - P.p.x, t.p.z - P.p.z) : this.yaw + Math.PI;
    this.act(P, 'atk', C.ranged ? 0.42 : 0.44, v);
    snd.sfx(C.freccia ? 'arco' : 'swing');
    this.later(0.18, () => {
      if (this.P !== P || this.mode !== 'play') return;
      if (C.ranged) this.shot(P, V.set(Math.sin(P.yaw), 0.02, Math.cos(P.yaw)).clone(), { c: C.tinte?.[v] || C.ranged, sp: 24, tgt: t || null, hom: 5, life: 0.5 });
      else this.slash(P, C.reach + 0.5, [0.5, 0, 1.1][v], C.slash || '#ffe0c0', v === 1);
      if (t && t.st !== 'die') scontro(this, [t], { sorpresa: 1 });
    });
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
    snd.sfx('roll');
    this.fx.emit(P.p.x, P.p.y + 0.1, P.p.z, '#8a7a68', { n: 10, sp: 2, up: 1, life: 0.4 });
  },
  potion() {
    const S = this.S,
      l = [this.P, ...this.compagni()].filter(e => e.st !== 'die');
    if (S.pot < 1) return UI.toast('Nessuna pozione');
    if (l.every(e => e.hp >= e.max)) return UI.toast('Siete tutti in forze');
    S.pot--;
    for (const e of l) {
      e.hp = Math.min(e.max, e.hp + e.max * 0.35);
      this.fx.emit(e.p.x, e.p.y + 1, e.p.z, '#7aff9a', { n: 20, sp: 2, up: 2, g: -2, life: 0.9 });
    }
    snd.sfx('heal');
    UI.dirty = 1;
  },
  rollItem(min = 0) {
    const q = Math.random(),
      r = Math.max(min, q > 0.985 ? 3 : q > 0.86 ? 2 : q > 0.5 ? 1 : 0);
    return genItem(['arma', 'armatura', 'amuleto'][(Math.random() * 3) | 0], Math.max(1, Math.round(Math.max(this.S.lvl, this.zlvl()))), r, this.zoneId);
  },
  // scie e bagliori: i danni li fanno i turni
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
      fr,
      c: o.c,
      hom: o.hom,
      tgt: o.tgt,
      pierce: o.pierce,
    });
  },
  // un segno a terra che dopo delay secondi scoppia; shape 0 cerchio, 1 linea
  zone(o) {
    this.zonesFx.push({ t: 0, delay: 0.8, r: 3, c: '#ff5a3a', shape: 0, live: 0, ...o });
  },
  slash(e, R, tilt, c, flip) {
    // la spada di luce lascia scie del suo colore
    if (e.rig.o.fin === 'luce' && c !== '#fff') c = e.rig.o.wg;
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
  defeat() {
    const P = this.P;
    P.hp = 0;
    this.act(P, 'die', 1.4);
    this.mode = 'dead';
    if (this.bossE) (this.cadute ||= {})[this.zoneId] = (this.cadute[this.zoneId] || 0) + 1;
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
    const st = this.stats();
    P.max = st.hp;
    // camminando si riprende fiato
    for (const e of [P, ...this.compagni()])
      if (this.fight <= 0 && e.st !== 'die') {
        e.hp = Math.min(e.max, e.hp + e.max * 0.022 * dt);
        e.pm = Math.min(this.stats(e.h).pm, (e.pm ?? 0) + 3 * dt);
      }
    const m = this.mode === 'play' && !UI.open ? this.moveDir().clone() : new THREE.Vector3(),
      run = this.keys.ShiftLeft || this.keys.ShiftRight || this.mob.x ** 2 + this.mob.y ** 2 > 0.9;
    if (P.st !== 'idle' && P.st !== 'die' && (P.k += dt / P.dur) >= 1) {
      P.st = 'idle';
      P.k = 0;
    }
    if (P.cav) guida(this, P, m, run, dt);
    else if (P.st === 'roll') {
      P.p.x += Math.sin(P.yaw) * 9.8 * dt;
      P.p.z += Math.cos(P.yaw) * 9.8 * dt;
      P.sp = 6;
    } else if (P.st === 'idle') {
      const l = m.length();
      if (l > 0.08) P.yaw = dampAng(P.yaw, Math.atan2(m.x, m.z), 13, dt);
      P.sp = damp(P.sp, l > 0.08 ? st.spd * l * (run ? 1.42 : 1) : 0, 12, dt);
      if (l > 0.08) P.p.add(m.multiplyScalar((P.sp * dt) / l));
    } else P.sp = damp(P.sp, 0, 12, dt);
    if (P.sp > 4 && P.st === 'idle' && Math.random() < dt * 6)
      this.fx.emit(P.p.x, P.p.y + 0.05, P.p.z, '#6a5a4a', { n: 2, sp: 0.6, up: 0.6, life: 0.4, size: 0.09, g: 1 });
  },
  // fuori dalla battaglia i nemici girano, si accorgono di chi passa e gli corrono addosso: quando toccano, si combatte
  foeAI(e, dt) {
    const D = e.D,
      P = this.P;
    if (this.mode !== 'play' || this.peace || e.nascosto || e.boss) {
      e.sp = damp(e.sp, 0, 8, dt);
      return;
    }
    const dx = P.p.x - e.p.x,
      dz = P.p.z - e.p.z,
      td = Math.hypot(dx, dz) - e.r,
      ang = Math.atan2(dx, dz),
      calma = this.time < (this.quiete || 0) || this.time < (e.pausa || 0) || P.cav?.k === 'barca' || inVolo(P);
    if (calma) e.aggro = 0;
    else if (!e.aggro && td < 12.5) {
      e.aggro = 1;
      UI.num(e, '!', '#ffd23a', 1);
      for (const o of this.foes()) if (!o.aggro && dist2(o.p, e.p) < 9 && !(this.time < (o.pausa || 0))) o.aggro = 1;
    }
    if (!e.aggro) {
      e.wT = (e.wT || 0) - dt;
      if (e.wT < 0) {
        e.wT = 2 + Math.random() * 4;
        e.wa = Math.random() < 0.5 ? null : Math.random() * TAU;
      }
      const fuori = dist2(e.p, e.home) >= 5;
      if (fuori) e.wa = Math.atan2(e.home.x - e.p.x, e.home.z - e.p.z);
      e.sp = damp(e.sp, e.wa != null || fuori ? 1.1 : 0, 4, dt);
      if (e.sp > 0.1 && e.wa != null) {
        e.yaw = dampAng(e.yaw, e.wa, 4, dt);
        this.step(e, e.yaw, e.sp * dt);
      }
      return;
    }
    // un cavallo lanciato non lo riprendono
    if ((dist2(e.p, e.home) > 46 && td > 18) || (P.cav && td > 24)) {
      e.aggro = 0;
      e.home.copy(e.p);
      return;
    }
    let sx = 0,
      sz = 0;
    for (const o of this.foes())
      if (o !== e) {
        const x = e.p.x - o.p.x,
          z = e.p.z - o.p.z,
          d = Math.hypot(x, z),
          m = e.r + o.r + 0.7;
        if (d < m && d > 0.01) {
          sx += (x / d) * (m - d);
          sz += (z / d) * (m - d);
        }
      }
    e.p.x += sx * 3 * dt;
    e.p.z += sz * 3 * dt;
    e.yaw = dampAng(e.yaw, ang, 8, dt);
    e.sp = damp(e.sp, D.sp, 5, dt);
    this.step(e, ang, e.sp * dt);
    // una capriola al momento giusto passa oltre
    if (td < 0.95 + P.r && P.st !== 'roll' && !(P.cav && P.sp > 7)) scontro(this, [e], { agguato: P.sp > 2 && Math.abs(angDiff(P.yaw, ang + Math.PI)) > 2.1 });
  },
  step(e, a, d) {
    e.p.x += Math.sin(a) * d;
    e.p.z += Math.cos(a) * d;
  },
  timers: [],
  later(t, f) {
    this.timers.push([this.time + t, f]);
  },
  // i compagni seguono chi guida, senza pestarsi i piedi
  ally(e, dt) {
    const P = this.P;
    if (this.mode === 'dead') {
      e.k = Math.min(1, e.k + dt);
      return;
    }
    if (e.st === 'die') {
      e.st = 'idle';
      e.hp = e.max * 0.25;
    }
    if (this.mode !== 'play') {
      e.sp = 0;
      e.st = e.st0 || 'idle';
      const T = this.fuoco;
      if (T && e !== T) e.yaw = dampAng(e.yaw, Math.atan2(T.p.x - e.p.x, T.p.z - e.p.z), 4, dt);
      return;
    }
    if (e.st !== 'idle' && (e.k += dt / (e.dur || 1)) >= 1) e.st = 'idle';
    // per le scale si passa dal primo gradino
    const q0 = this.world.L.tappa?.(e.p, P.p) || P.p,
      a = Math.atan2(q0.x - e.p.x, q0.z - e.p.z),
      d = q0 === P.p ? dist2(e.p, P.p) : dist2(e.p, q0) + 4,
      l = this.compagni(),
      keep = 2.2 + Math.min(3, l.indexOf(e)) * 0.5;
    if (d > 32) {
      e.p.copy(P.p).addScaledVector(V.set(Math.sin(this.yaw), 0, Math.cos(this.yaw)), 2.5);
      this.world.solve(e.p, 0.4);
    }
    const w = d > keep ? clamp((d - keep) * 2.2, 0, 9.5) : 0;
    e.sp = damp(e.sp, w, 8, dt);
    if (e.sp > 0.15) this.step(e, a, e.sp * dt);
    if (w > 0.2) e.yaw = dampAng(e.yaw, a, 9, dt);
    for (const o of l)
      if (o !== e) {
        const x = e.p.x - o.p.x,
          z = e.p.z - o.p.z,
          q = Math.hypot(x, z);
        if (q < 1.15 && q > 0.01) {
          e.p.x += (x / q) * (1.15 - q) * 3 * dt;
          e.p.z += (z / q) * (1.15 - q) * 3 * dt;
        }
      }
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
    // la battaglia puo' andare piu' svelta
    if (this.mode === 'turni') dt *= this.set.vel || 1;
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
      this.time -= dt; // in pausa il tempo del gioco sta fermo
      this.post.render(this.scene, this.cam);
      UI.hud(dt0);
      return;
    }
    this.S.t += dt;
    // l'effetto della tavola di Piera e Sergio scende col tempo vero: ne' la pausa ne' la battaglia svelta lo cambiano
    if (this.S.tavola > 0) {
      const m = Math.ceil(this.S.tavola / 60);
      this.S.tavola = Math.max(0, this.S.tavola - dt0);
      if (Math.ceil(this.S.tavola / 60) !== m) UI.dirty = 1;
      if (!this.S.tavola) UI.toast('È passata mezz’ora: la concentrazione della squadra è finita', '#ffcf8a');
    }
    // quelli scaduti, nell'ordine in cui dovevano scattare; uno di loro puo' anche cambiare luogo
    const scaduti = this.timers.filter(t => t[0] <= this.time).sort((a, b) => a[0] - b[0]);
    if (scaduti.length) {
      this.timers = this.timers.filter(t => t[0] > this.time);
      for (const [, f] of scaduti) {
        f();
        if (this.P !== P) return;
      }
    }
    const B = this.mode === 'turni' ? this.B : null;
    for (const e of [...this.ents]) {
      if (B && e.casa) {
        // in battaglia ognuno sta al suo posto e si muove solo quando gli tocca
        passo(this, e, dt);
        const h = W.height(e.p.x, e.p.z);
        e.p.y = damp(e.p.y, h, 18, dt);
        this.pose(e, dt);
        continue;
      }
      if (e.player) this.player(e, dt);
      else if (e.team === 1) this.foeAI(e, dt);
      else if (e.comp) e.cav ? scorta(this, e, dt) : this.ally(e, dt);
      else this.npcUp(e, dt);
      if (!e.npc) {
        e.p.x += e.v.x * dt;
        e.p.z += e.v.z * dt;
        e.v.multiplyScalar(Math.exp(-7 * dt));
        W.barca = e.cav?.k === 'barca' ? 1 : 0; // solo chi è in barca sta sull'acqua
        if (e.st !== 'die' && !e.cav?.pass) inVolo(e) ? W.solve(e.p, 0.5, 1, 1) : W.solve(e.p, e.cav ? e.r : Math.min(e.r, 1), e.D?.fl);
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
    const alto = (W.volo = !B && inVolo(P) ? 1 : 0);
    if (!B && !alto)
      for (const e of this.foes()) {
        if (e.nascosto) continue;
        const d = dist2(e.p, P.p),
          m = e.r + P.r;
        if (d < m && d > 0.001 && P.st !== 'roll' && !this.peace && !(P.cav && P.sp > 7)) {
          P.p.x += ((P.p.x - e.p.x) / d) * (m - d);
          P.p.z += ((P.p.z - e.p.z) / d) * (m - d);
        }
      }
    W.barca = P.cav?.k === 'barca' ? 1 : 0;
    if (!B) alto ? W.solve(P.p, 0.5, 1, 1) : W.solve(P.p, P.r);
    this.passi(P, B, dt);
    for (const e of this.ents) if (e.gone) this.drop(e);
    this.ents = this.ents.filter(e => !e.gone);
    // qualcuno ci corre dietro, o si sta combattendo
    this.fight = B || (this.mode === 'play' && this.foes().some(e => e.aggro && !e.nascosto && dist2(e.p, P.p) < 26)) ? 1 : 0;
    this.shotsUp(dt);
    this.zonesUp(dt);
    for (const s of this.slashes)
      if (s.userData.t < 1) {
        s.userData.t += dt * 4.4;
        s.material.uniforms.k.value = s.userData.t;
      } else s.visible = false;
    gattiSu(this, dt);
    this.fx.update(dt);
    if (!B) STORY.tick(dt);
    this.interact(dt);
    const A = W.arena;
    W.arenaIn = A && Math.hypot(P.p.x - A[0], P.p.z - A[1]) < A[2] + 0.5 ? 1 : 0;
    this.camera(dt0);
    // nei dialoghi si vede la stanza di chi parla
    W.update(dt, U.time.value, ((this.mode === 'talk' && this.talkE) || P).p, this.cam);
    const F = this.post.fin.uniforms;
    F.hurt.value = damp(F.hurt.value, (UI.hurt ? 1.6 : 0) + (B?.a0?.team === 0 && B.a0.hp < B.a0.max * 0.28 ? 0.6 : 0), UI.hurt ? 60 : 4, dt0);
    UI.hurt = 0;
    this.post.render(this.scene, this.cam);
    UI.hud(dt0);
  },
  gate(e) {
    const g = this.gateV,
      dx = e.p.x - g.x,
      dz = e.p.z - g.z,
      n = dx * Math.sin(g.a) + dz * Math.cos(g.a),
      s = g.inside ? -1 : 1,
      A = this.world.arena;
    // un varco chiuso non si scavalca nemmeno in volo
    if (A && inVolo(e)) {
      const x = e.p.x - A[0],
        z = e.p.z - A[1],
        d = Math.hypot(x, z) || 1,
        m = Math.max(0, A[2] + 9.5 - d);
      e.p.x += (x / d) * m;
      e.p.z += (z / d) * m;
      return;
    }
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
    r.group.visible = vis && !e.nascosto && !e.davanti;
    r.anim({ dt, st: e.player && e.st0 && this.mode === 'talk' ? e.st0 : e.st, k: clamp(e.k), v: e.vr, sp: e.sp, talk: this.talkE === e && UI.speaking, guardia: this.mode === 'turni' });
  },
  shotsUp(dt) {
    for (const s of this.shots) {
      s.life -= dt;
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
      if (s.tgt && !s.pierce && s.tgt.st !== 'die' && dist2(s.tgt.p, s.p) < s.tgt.r + 0.4) s.life = 0;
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
      const y = this.world.height(z.x, z.z);
      if (!z.fired && z.t >= z.delay) {
        z.fired = 1;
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
          if (z.star || z.sfx === 'boom') this.shake = Math.max(this.shake, 0.16);
        }
        z.ln = z.t;
        if (!z.live) z.done = 1;
      }
      if (z.fired && z.live) {
        if (z.t > z.ln) {
          z.ln += 0.3;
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
        u.o.value = 0.65;
      }
    }
    this.zonesFx = this.zonesFx.filter(z => !z.done);
    for (; ri < this.rings.length; ri++) this.rings[ri].visible = false;
  },
  interact(dt) {
    const P = this.P,
      alto = inVolo(P);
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
        if (i.gl) {
          i.gl.visible = true;
          // un alone tra la camera e chi guida gli schiarirebbe i capelli
          i.gl.material.opacity = 0.8 * clamp((i.gl.position.distanceTo(this.cam.position) - P.p.distanceTo(this.cam.position)) / 1.5 + 1);
        }
        const d = Math.hypot(x - P.p.x, z - P.p.z);
        if (i.auto && d < (i.r || 1.5)) {
          i.fn(i);
          return;
        }
        if (!i.auto && d < i.r && d < bd && (i.inSella || !alto)) {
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
  },
  // le case tra la telecamera e il protagonista sfumano, e poi tornano
  sfuma(via, dt) {
    const S = (this.case2 ||= [{ k: 0 }, { k: 0 }]);
    for (const s of S) if (s.k <= 0 || !this.world.muri?.includes(s.c)) (s.c = null), (s.k = 0);
    for (const c of via)
      if (!S.some(s => s.c === c)) {
        const s = S.find(s => !s.c) || S.find(s => !via.includes(s.c));
        s.c = c;
        s.k = 0.01;
        s.y = Math.max(this.world.height(c.x, c.z), this.P.p.y) + 0.35;
      }
    S.forEach((s, i) => {
      const si = via.includes(s.c);
      if (s.c) s.k = this.camSnap && si ? 1 : clamp(s.k + (si ? dt * 5 : -dt * 4));
      const c = s.c;
      U.casaB.value[i].w = s.k;
      if (!c) return;
      U.casaA.value[i].set(c.x, c.z, c.s, c.c);
      U.casaB.value[i].set(c.w + 0.15, c.d + (c.m ?? 1), s.y, s.k); // anche balconi e tende
    });
  },
  // un varco in quello che copre il protagonista
  apri(c) {
    c.updateMatrixWorld();
    const { w, h } = this.post,
      d = V.copy(this.camT).setY(this.camT.y - 0.75).applyMatrix4(c.matrixWorldInverse).z;
    V.applyMatrix4(c.projectionMatrix);
    U.vedi.value.set((V.x * 0.5 + 0.5) * w, (V.y * 0.5 + 0.5) * h, ((1.45 * c.projectionMatrix.elements[5]) / -d) * h * 0.5, -d - 1.1);
    U.vediY.value = this.P.p.y + 1.25;
  },
  // al chiuso: da che parte inquadrare chi parla, e da quanto lontano, senza finire dentro una parete o addosso a qualcuno
  angolo(e, st, R) {
    const x = e.p.x - (st[3] || 0),
      z = e.p.z - (st[4] || 0),
      // quanto spazio c'e' prima della parete
      largo = a => {
        const [u, v] = [Math.sin(a), Math.cos(a)];
        return Math.max(0.7, Math.min(R * 1.16, (st[0] - 0.45 - x * Math.sign(u)) / Math.max(1e-3, Math.abs(u)), (st[1] - 0.45 - z * Math.sign(v)) / Math.max(1e-3, Math.abs(v))));
      };
    if (this.taglio !== e) {
      const q = e.lato || 0.46,
        gente = this.ents.filter(o => o !== e && o.p && Math.hypot(o.p.x - e.p.x, o.p.z - e.p.z) < R * 1.16 + 1),
        voto = d => {
          const a = e.yaw + d,
            L = largo(a),
            davanti = gente.some(o => {
              const [i, j] = [o.p.x - e.p.x, o.p.z - e.p.z],
                t = clamp(i * Math.sin(a) + j * Math.cos(a), 0.3, L + 0.3);
              return Math.hypot(i - Math.sin(a) * t, j - Math.cos(a) * t) < 0.5;
            });
          return L - (davanti ? 1 : 0) - Math.abs(d) * 0.3;
        };
      this.giro = [q, -q, 0.1, 0.85, -0.85, 1.25, -1.25, 1.7, -1.7].reduce((m, d) => (voto(d) > voto(m) + 0.02 ? d : m));
    }
    const a = e.yaw + this.giro;
    return [a, Math.min(R, largo(a) / 1.16)];
  },
  camera(dt) {
    const P = this.P,
      c = this.cam;
    this.camIn = false;
    U.vedi.value.z = U.casaB.value[0].w = U.casaB.value[1].w = 0;
    const parla = this.mode === 'talk' && this.talkE,
      st = this.world.stanzaDi((parla || P).p);
    if (st) U.stanza.value.set(st[0], st[1], st[2], st[5] || 0.55);
    else U.stanza.value.w = 0;
    U.stanzaC.value.set(st?.[3] || 0, st?.[4] || 0);
    // in velocita' il campo si apre
    const fov = (innerWidth < altezza() ? 72 : 58) + (P.cav ? clamp((P.sp - 6) / 10) * 9 : 0);
    if (Math.abs(c.fov - fov) > 0.05) {
      c.fov = damp(c.fov, fov, 3, dt);
      c.updateProjectionMatrix();
    }
    if (this.mode === 'turni' && this.B) return camBattaglia(this, dt, c);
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
          Rl = drago ? 11 : camion ? 7 * s : 2.25 * Math.max(1, s * 1.05),
          [a, Rg] = st && !e.posa ? this.angolo(e, st, Rl) : [e.yaw + (e.lato || 0.46), Rl];
        V.set(e.p.x + Math.sin(a) * Rg, e.p.y + h + 0.1, e.p.z + Math.cos(a) * Rg);
        // chi sta dietro un bancone ha un'inquadratura sua, sopra a quello che c'è appoggiato
        if (e.posa) V.set(e.p.x + e.posa[0], e.p.y + e.posa[1], e.p.z + e.posa[2]);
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
    if ((this.noLock || document.body.classList.contains('touch')) && P.sp > 2 && this.time - (this.lookT || 0) > 1.2)
      this.yaw = dampAng(this.yaw, P.yaw + Math.PI, 1.1, dt);
    const cp = Math.cos(this.pitch),
      D = this.set.dist + (P.cav ? MEZZI[P.cav.k].dist + P.sp * 0.07 : 0),
      hx = P.p.x,
      hy = P.p.y + (P.cav ? alt(P) + P.cav.alz * 0.6 : 1.62 * Math.min(1.05, HEROES[P.h].look.h || 1)),
      hz = P.p.z;
    const N = Math.ceil(D / 0.6);
    let L = D;
    if (st) {
      // al chiuso si puo' uscire di qualche passo: la parete di qua sparisce
      L = Math.min(D, 8.4);
      for (const [a, v, m] of [[hx - (st[3] || 0), Math.sin(this.yaw) * cp, st[0]], [hz - (st[4] || 0), Math.cos(this.yaw) * cp, st[1]]]) if (Math.abs(v) > 0.01) L = Math.min(L, (m + 3.4 - a * Math.sign(v)) / Math.abs(v));
      L = Math.max(1.1, L);
    }
    const via = [];
    for (let t = 1; t <= N && !st; t++) {
      const q = (D * t) / N,
        x = hx + Math.sin(this.yaw) * cp * q,
        z = hz + Math.cos(this.yaw) * cp * q,
        y = hy + Math.sin(this.pitch) * q;
      const c = via.length < 2 && this.world.muri?.find(c => !via.includes(c) && this.world.dentro(c, x, z, y));
      if (c) via.push(c);
      if (this.world.camBlock(x, z, y, via)) {
        L = Math.max(1.1, (D * (t - 1)) / N);
        break;
      }
    }
    this.sfuma(via, dt);
    this.cl = this.camSnap ? L : damp(this.cl || L, L, L < this.cl ? 16 : 4, dt);
    V.set(hx + Math.sin(this.yaw) * cp * this.cl, hy + Math.sin(this.pitch) * this.cl, hz + Math.cos(this.yaw) * cp * this.cl);
    V.y = Math.max(V.y, this.world.height(V.x, V.z, 1) + 0.4);
    if (st) V.y = Math.min(V.y, st[2] - 0.65);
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
    this.apri(c);
  },
});
// quanto sta lontana la telecamera: vicina, media, lontana. Piu' e' lontana, piu' guarda dall'alto
export const VISTE = [6.4, 8.6, 10.8];
const DIST = [3.4, 15];
const alza = d => lerp(0.18, 0.4, clamp((d - 6.4) / 4.4)) + clamp((d - 10.8) / 4.2) * 0.1;
const shotG = new THREE.SphereGeometry(1, 8, 6);
let frecciaM;
