// Quello che si vede quando parte un'arte, una mossa estrema o una combo. I danni e le cure li decide turni.js.
import { THREE, TAU, dist2, clamp } from './core.js';
import { ARMI, build } from './models.js';
import { LOOKS } from './personaggi.js';
import * as snd from './audio.js';
import { UI } from './ui.js';
import { balza, fusa } from './gatti.js';
import { freccia } from './creature.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const dir = a => V(Math.sin(a), 0, Math.cos(a));
const amici = G => G.B.ar.filter(e => e.st !== 'die');

const cure = (G, c = '#c8ffb0') => {
  for (const e of amici(G)) G.fx.emit(e.p.x, e.p.y + 1, e.p.z, c, { n: 22, sp: 2, g: -3, life: 1 });
  snd.sfx('heal');
};
const centro = l => ({ x: l.reduce((s, e) => s + e.p.x, 0) / l.length, z: l.reduce((s, e) => s + e.p.z, 0) / l.length });
const verso = (a, b) => V(b.p.x - a.p.x, 0.1, b.p.z - a.p.z).normalize();

/* Ogni effetto riceve:
   P chi lancia, Q l'altro (nelle combo), F direzione verso i nemici, t bersaglio, m punto in mezzo ai nemici,
   l nemici in piedi, giro bersaglio di ogni colpo, C posa e scintille di un colore, c colore dell'eroe */
export const A = {
  // Ste: il blu riavvolge, il rosso accelera, l'istante ferma, il viola cancella
  ora_blu({ G, m, C }) {
    C('#8ac0ff');
    sfera(G, m.x, m.z, '#3f8aff', 1.7, 0.75, 1.5);
    G.zone({ x: m.x, z: m.z, r: 4.8, delay: 0.28, live: 1.2, c: '#5aa8ff', vc: '#5aa8ff', sfx: 'risucchio', burst: 1, vortice: 1 });
  },
  ora_rossa({ G, t, F, C }) {
    C('#ff9aa8');
    const x = t.p.x - F.x * (t.r + 0.3),
      z = t.p.z - F.z * (t.r + 0.3);
    sfera(G, x, z, '#ff3a55', 0.36, 0.5, 1.2);
    G.zone({ x, z, r: 2.6, delay: 0.3, c: '#ff5a72', sfx: 'boom', burst: 1 });
    G.zone({ x, z, r: 4.4, hole: 2.6, delay: 0.42, c: '#ffa0ac', burst: 1 });
    G.later(0.3, () => (G.shake = 0.35));
  },
  istante({ G, P, m, C }) {
    C('#e8ecff');
    UI.num(P, 'Fermi tutti', '#e8ecff');
    G.zone({ x: m.x, z: m.z, r: 6, delay: 0.12, c: '#cfd8ff', holy: 1, sfx: 'fermo', burst: 1 });
    bolla(G, P, 1.6);
  },
  crepuscolo({ G, P, F, C }) {
    C('#d0a8ff');
    P.dur = 0.75;
    const n = V(F.z, 0, -F.x),
      x0 = P.p.x + F.x * 1.6,
      z0 = P.p.z + F.z * 1.6;
    // i due colori si avvicinano davanti alle mani, si toccano, e parte il viola
    for (const [s, c] of [[1, '#3f8aff'], [-1, '#ff3a55']])
      sfera(G, x0 + n.x * s * 1.5, z0 + n.z * s * 1.5, c, 0.5, 0.32, 1.35, (o, u) => o.position.set(x0 + n.x * s * 1.5 * (1 - u * u), o.position.y, z0 + n.z * s * 1.5 * (1 - u * u)));
    snd.sfx('risucchio');
    G.later(0.46, () => {
      sfera(G, x0, z0, '#9a4aff', 0.62, 1.15, 1.5, (o, u) => {
        const x = x0 + F.x * 17 * u,
          z = z0 + F.z * 17 * u;
        o.position.set(x, G.world.height(x, z) + 1.5, z);
        G.fx.emit(x, o.position.y, z, '#c08aff', { n: 5, sp: 3, up: 0, g: 0, life: 0.6, size: 0.3 });
      });
      snd.sfx('raggio');
      G.shake = 0.6;
    });
    linea(G, P, F, 2.3, 0.62, '#a86aff');
  },
  // Riki
  iaijutsu({ G, P }) {
    G.slash(P, 3.2, 0.1, '#ffe0d8');
    G.later(0.16, () => G.slash(P, 3.4, -0.2, '#ff8a7a', 1));
    snd.sfx('lama');
  },
  vento({ G, P }) {
    G.act(P, 'atk', 0.42, 1);
    G.slash(P, 3, 0, '#d8fff0', 1);
    for (const q of [-0.22, 0, 0.22]) G.shot(P, dir(P.yaw + q), { c: '#c8ffe8', sp: 21, s: 1.5, r: 1, life: 0.95, pierce: 1, y: 1 });
    snd.sfx('lama');
  },
  danza: () => snd.sfx('cast'),
  sisma({ G, P, F }) {
    G.act(P, 'atk', 0.8, 2);
    for (let k = 1; k < 6; k++) G.zone({ x: P.p.x + F.x * k * 1.9, z: P.p.z + F.z * k * 1.9, r: 1.3 + k * 0.5, delay: 0.3 + k * 0.07, c: '#ffb050', sfx: k % 2 ? 'boom' : 0, burst: 1 });
  },
  // Pasq
  scintille({ G, P }) {
    G.act(P, 'atk', 0.6, 2);
    G.later(0.24, () => {
      for (let k = -3; k < 4; k++) G.shot(P, dir(P.yaw + k * 0.13), { c: '#ffae4a', s: 0.6, sp: 24, life: 0.45, y: 0.7 });
      G.shake = 0.2;
      snd.sfx('incudine');
    });
  },
  scudo({ G, C }) {
    C('#ffc890');
    piastre(G, '#ffc890');
  },
  maglio({ G, t }) {
    fulmine(G, t.p, '#ffd9a0');
    G.zone({ x: t.p.x, z: t.p.z, r: 3.6, delay: 0.01, c: '#ffc070', sfx: 'boom', burst: 1 });
    G.shake = 0.45;
  },
  colata({ G, P, F, m, C }) {
    C('#ff8a3a');
    linea(G, P, F, 1.6, 0.3, '#ff7a2a', { live: 1.6, fuoco: 1 });
    G.zone({ x: m.x, z: m.z, r: 4.6, delay: 0.55, live: 1.8, c: '#ff7a2a', fuoco: 1, burst: 1 });
  },
  // Fabri: arco, e due gatti
  raffica({ G, P, giro }) {
    giro.forEach((e, k) =>
      G.later(k * 0.12, () => {
        G.act(P, 'atk', 0.3);
        P.k = 0.36;
        G.shot(P, verso(P, e), { c: '#c8ff9a', sp: 25, s: 0.9, hom: 7, tgt: e, life: 0.7 });
        snd.sfx('arco');
      }),
    );
  },
  agguato({ G, P, t, C }) {
    C('#e4f0d0');
    snd.sfx('fischio');
    for (const i of [0, 1]) {
      balza(G, i, t, c => G.fx.emit(c.p.x, c.p.y + 0.7, c.p.z, i ? '#ffb43a' : '#8ae08a', { n: 26, sp: 5, up: 2, life: 0.6 }), i * 0.16);
      G.zone({ x: t.p.x, z: t.p.z, f: t, r: 2.2 + i * 0.5, delay: 0.42 + i * 0.16, c: i ? '#ffc85a' : '#a8f08a', sfx: i ? 0 : 'crit', burst: 1 });
    }
    G.later(0.5, () => UI.num(P, 'Preda!', '#d8ff9a'));
  },
  pioggia({ G, P, m }) {
    G.act(P, 'atk', 0.6);
    snd.sfx('arco');
    piovono(G, m.x, m.z, 5, 4, 0.3);
    G.zone({ x: m.x, z: m.z, r: 5.2, delay: 0.55, live: 1.2, c: '#b8f08a', sfx: 'hit', burst: 1 });
  },
  fusa({ G, C }) {
    C('#ffd0dc');
    cure(G, '#ffb0c8');
    fusa(G);
  },
  // Elly
  cura({ G, t, C }) {
    C('#ffe9a0');
    G.later(0.3, () => {
      G.zone({ x: t.p.x, z: t.p.z, r: 1.5, delay: 0.1, live: 0.8, c: '#ffdf8a', holy: 1 });
      G.fx.emit(t.p.x, t.p.y + 1, t.p.z, '#c8ffb0', { n: 34, sp: 2, g: -3, life: 1.1 });
      snd.sfx('heal');
    });
  },
  raggio({ G, P, F, C, c }) {
    C(c);
    linea(G, P, F, 1.2, 0.22, c, { sfx: 'raggio' });
  },
  cerchio({ G, C }) {
    C('#ffe9a0');
    const q = centro(amici(G));
    G.zone({ x: q.x, z: q.z, r: 4.6, delay: 0.1, live: 1.8, c: '#ffdf8a', holy: 1, sfx: 'heal' });
    cure(G);
  },
  giudizio({ G, l, C }) {
    C('#fff0b0');
    l.forEach((e, i) => G.zone({ x: e.p.x, z: e.p.z, r: 2.6, delay: 0.65 + i * 0.08, c: '#fff0a0', sfx: 'boom', burst: 1, star: 1 }));
  },
  // Mirk
  granata({ G, P, m, C }) {
    C('#ffd08a');
    lancio(G, P.p, m.x, m.z, '#ffb04a', 0.42);
    G.zone({ x: m.x, z: m.z, r: 4.6, delay: 0.42, c: '#fff0b0', sfx: 'boom', burst: 1 });
  },
  mine({ G, P, m, C }) {
    C('#ffb060');
    for (let i = 0; i < 5; i++) {
      const a = i * 1.26,
        x = m.x + Math.sin(a) * 2.6,
        z = m.z + Math.cos(a) * 2.6;
      lancio(G, P.p, x, z, '#ff7a2a', 0.36 + i * 0.03);
      G.later(0.38 + i * 0.03, () => {
        (G.B.mine ||= []).push(posaMina(G, x, z));
        snd.sfx('ferro');
      });
    }
  },
  carica({ G, P, F, t, C }) {
    C('#ffc890');
    linea(G, P, F, 1.3, 0.5, '#ff9a3a');
    G.zone({ x: t.p.x, z: t.p.z, r: 2.4, delay: 0.52, c: '#ffd890', burst: 1 });
  },
  ponte({ G, P, m, F, C }) {
    C('#ffa04a');
    bailey(G, m.x, m.z, P.yaw);
    G.zone({ x: m.x, z: m.z, r: 5.2, delay: 0.62, c: '#ff9a3a', sfx: 'boom', burst: 1 });
    G.later(0.62, () => (G.shake = 0.7));
  },
  // Vero
  sonno({ G, m, C }) {
    C('#e0a0ff');
    G.zone({ x: m.x, z: m.z, r: 5.4, delay: 0.25, live: 0.8, c: '#d8a0ff', holy: 1, sfx: 'fata', burst: 1 });
  },
  rugiada({ G, C }) {
    C('#a0e8ff');
    cure(G, '#a0e8ff');
    snd.sfx('fata');
  },
  petali({ G, m, C }) {
    C('#d8b0ff');
    G.zone({ x: m.x, z: m.z, r: 5.2, delay: 0.3, live: 1.7, c: '#c89aff', sfx: 'ferro', burst: 1, vortice: 1 });
  },
  onda({ G, P, F, C }) {
    C('#7ac8ff');
    for (let k = 1; k < 7; k++) G.zone({ x: P.p.x + F.x * k * 2, z: P.p.z + F.z * k * 2, r: 1.4, w: 5.5, ry: P.yaw, shape: 1, delay: 0.2 + k * 0.12, c: '#6ac0ff', sfx: k % 2 ? 'onda' : 0, burst: 1 });
  },
  // Sofia
  rospo({ G, P, F, t, C }) {
    C('#b4f070');
    // un colpo di bastone per aria, una scintilla verde, e puff
    G.shot(P, verso(P, t), { c: '#b4f070', s: 1.3, sp: Math.max(12, dist2(P.p, t.p) / 0.32), hom: 9, tgt: t, y: 1.5, life: 0.6 });
    G.later(0.46, () => {
      for (let i = 0; i < 4; i++) G.fx.emit(t.p.x, t.p.y + 0.4 + i * 0.5, t.p.z, i % 2 ? '#d8ffb0' : '#7ad84a', { n: 26, sp: 3.4, up: 1, g: -0.4, life: 0.9, size: 0.42, spread: 0.5 });
      G.zone({ x: t.p.x, z: t.p.z, r: 2.4, delay: 0.02, c: '#b4f070', burst: 1, holy: 1 });
      snd.sfx('gracida');
    });
  },
  calderone({ G, C }) {
    C('#5affc8');
    const q = centro(amici(G));
    provvisorio(G, q.x, q.z, 1.9, calderone, (o, t, y) => {
      const u = clamp(t * 5) * clamp((1.9 - t) * 5);
      o.scale.setScalar(Math.max(0.01, u * (1 + Math.sin(t * 16) * 0.025)));
      o.position.y = y;
      o.rotation.y = t * 0.8;
      G.fx.emit(q.x, y + 1.15, q.z, t % 0.2 < 0.1 ? '#5affc8' : '#c8ffb0', { n: 2, sp: 0.8, up: 2.6, g: 0.4, life: 1, size: 0.24, spread: 0.6 });
    });
    snd.sfx('bolle');
    G.later(0.66, () => {
      cure(G, '#7affc0');
      for (const e of amici(G)) colonna(G, e.p, '#5affc8');
    });
  },
  // Spugna carica a testa bassa, travolge, e poi torna trotterellando da Sofia
  spugna({ G, P, t, C }) {
    C('#f1f0f2');
    snd.sfx('fischio');
    snd.sfx('bau');
    for (let i = 1; i < 5; i++) G.later(i * 0.09, () => G.cani?.[0] && G.fx.emit(G.cani[0].p.x, G.cani[0].p.y + 0.1, G.cani[0].p.z, '#d8ccb4', { n: 9, sp: 1.4, up: 1, g: 2, life: 0.6, size: 0.3 }));
    balza(G, 's', t, c => {
      G.fx.emit(c.p.x, c.p.y + 0.6, c.p.z, '#ffffff', { n: 34, sp: 6, up: 2.4, life: 0.6 });
      G.zone({ x: t.p.x, z: t.p.z, f: t, r: 2.4, delay: 0.01, c: '#5affc8', sfx: 'boom', burst: 1 });
      G.shake = 0.35;
      snd.sfx('grunf');
      UI.num(c, 'Spugna!', '#d8fff0');
    }, 0.06);
  },
  fatuo({ G, P, l, m, C }) {
    C('#5affc8');
    snd.sfx('fata');
    // le fiammelle girano attorno a Sofia, poi scendono sotto i piedi di tutti
    for (let i = 0; i < 5; i++) {
      const e = l[i % l.length];
      sfera(G, P.p.x, P.p.z, i % 2 ? '#b4f070' : '#5affc8', 0.78, 0.2, 1.4, (o, u) => {
        const a = i * 1.257 + u * 7,
          w = Math.max(0, u * 1.7 - 0.7),
          x = (P.p.x + Math.sin(a) * 1.3) * (1 - w) + e.p.x * w,
          z = (P.p.z + Math.cos(a) * 1.3) * (1 - w) + e.p.z * w;
        o.position.set(x, G.world.height(x, z) + 1.6 - w + Math.sin(a * 2) * 0.2, z);
        G.fx.emit(x, o.position.y, z, '#5affc8', { n: 1, sp: 0.4, up: 0.6, g: 0, life: 0.6, size: 0.2 });
      });
    }
    for (const e of l) G.zone({ x: e.p.x, z: e.p.z, r: 2, delay: 0.7, live: 1.3, c: '#4af0a8', fuoco: 1, burst: 1 });
    G.later(0.7, () => {
      G.shake = 0.35;
      snd.sfx('risucchio');
    });
  },
  lunarossa({ G, m, C }) {
    C('#ff6a5a');
    snd.sfx('bell');
    provvisorio(G, m.x, m.z, 1.5, luna, (o, t, y) => {
      const u = clamp((t - 0.35) / 0.8),
        w = u * u;
      o.position.set(m.x, y + 11 - w * 9.6, m.z);
      o.scale.setScalar(Math.max(0.01, clamp(t * 3.5) * (t > 1.15 ? clamp((1.42 - t) * 4) : 1) * 2.3));
      o.rotation.set(0.3, t * 0.7, 0.2);
      if (u > 0) G.fx.emit(m.x + (Math.random() - 0.5) * 3, o.position.y + 1.4, m.z + (Math.random() - 0.5) * 3, '#ff8a6a', { n: 4, sp: 1, up: 2, g: 0, life: 0.7, size: 0.32 });
    });
    G.later(0.4, () => snd.sfx('risucchio'));
    G.zone({ x: m.x, z: m.z, r: 5.6, delay: 1.12, live: 0.5, c: '#ff5a4a', burst: 1, sfx: 'boom' });
    G.later(1.13, () => {
      anelli(G, m, '#ff9a7a');
      G.shake = 0.95;
      if (!G.fast) G.stop = 0.08;
    });
  },

  /* ---------- Arti estreme ---------- */
  // Ste ferma l'orologio su di sé, e lo fa ripartire per gli altri
  ultima_speranza({ G, P, C }) {
    C('#e8ecff');
    snd.sfx('fermo');
    bolla(G, P, 1.9);
    sfera(G, P.p.x, P.p.z, '#c8b0ff', 1, 0.5, 2.6);
    G.later(0.85, () => {
      snd.sfx('seal');
      G.shake = 0.5;
      for (const e of G.B.ar) {
        G.zone({ x: e.p.x, z: e.p.z, r: 1.6, delay: 0.1, live: 1, c: '#c8b0ff', holy: 1, burst: 1 });
        colonna(G, e.p, '#e0d0ff');
      }
    });
  },
  fine_tempo({ G, P, m, l, C }) {
    C('#a98aff');
    anelli(G, m, '#a98aff');
    snd.sfx('bell');
    G.later(0.42, () => {
      for (const e of l) fulmine(G, e.p, '#c8b0ff');
      G.shake = 0.9;
      snd.sfx('boom');
    });
  },
  tsurugi({ G, m }) {
    anelli(G, m, '#ff6a5a');
    snd.sfx('lama');
  },
  // tutto si ferma, un filo rosso, e poi il mondo si apre in due
  squarcia_mondi({ G, P, t, F }) {
    G.act(P, 'block', 1.2);
    P.k = 0;
    snd.sfx('fermo');
    G.zone({ x: t.p.x, z: t.p.z, r: 5, delay: 1.25, c: '#ff3a4a', holy: 1 });
    const alto = 1 + (t.D?.m.h || 1) * 0.5,
      ry = Math.atan2(F.x, F.z);
    G.later(0.85, () => {
      P.st = 'idle';
      G.act(P, 'atk', 0.7, 2);
      snd.sfx('lama');
    });
    provvisorio(
      G, t.p.x + F.x * (t.r + 0.4), t.p.z + F.z * (t.r + 0.4), 2.5,
      k => {
        // una fenditura: nera dentro, orlata di rosso
        for (let i = -7; i < 8; i++) {
          const u = 1 - (Math.abs(i) / 7.6) ** 1.6;
          k.box(0.62 * u, 1.02, 0.04, 0, i, 0, { c: '#050208', mid: 1 }).box(0.86 * u, 1.04, 0.02, 0, i, 0.05, { c: '#ff2a3f', e: 3, mid: 1 });
        }
      },
      (o, s, y) => {
        o.position.y = y + 1.2 * alto;
        const a = clamp((s - 0.95) * 9),
          b = clamp((2.45 - s) * 2.2);
        o.scale.set(s < 0.95 ? 0.02 : 0.02 + a * b * 1.5 * alto, Math.max(0.01, clamp(s * 1.4) * alto * (0.6 + a * 0.4) * (b > 0 ? 1 : 0)), 1);
        o.rotation.z = 0.16;
      },
      ry + Math.PI,
    );
    G.later(1.28, () => {
      G.shake = 1.2;
      if (!G.fast) G.stop = 0.22;
      snd.sfx('boom');
      snd.sfx('tuono');
      G.slash(P, 6.5, 1.5, '#ff3a4a');
      G.fx.emit(t.p.x, t.p.y + 1.4, t.p.z, '#ff3a4a', { n: 120, sp: 12, up: 4, life: 1.1, size: 0.2 });
    });
  },
  forgia({ G, m, C }) {
    C('#ff9a4a');
    anelli(G, m, '#ff9a4a');
    piastre(G, '#ffc890');
    G.zone({ x: m.x, z: m.z, r: 5, delay: 0.45, live: 1.6, c: '#ff7a2a', fuoco: 1, burst: 1, sfx: 'boom' });
    G.later(0.45, () => (G.shake = 0.8));
  },
  incudine({ G, t }) {
    for (const i of [0, 1, 2]) G.later(i * 0.05, () => fulmine(G, t.p, '#ffd9a0'));
    G.zone({ x: t.p.x, z: t.p.z, r: 5, delay: 0.01, c: '#ff9a3a', sfx: 'boom', burst: 1 });
    G.zone({ x: t.p.x, z: t.p.z, r: 8, hole: 5, delay: 0.14, c: '#ffd890', burst: 1 });
    snd.sfx('incudine');
    G.shake = 1;
  },
  caccia({ G, P, l, m }) {
    G.act(P, 'atk', 0.6);
    anelli(G, m, '#a8f08a');
    snd.sfx('fischio');
    for (const i of [0, 1]) balza(G, i, l[i % l.length], null, i * 0.1);
    piovono(G, m.x, m.z, 5, 3, 0.2);
    G.later(0.7, () => {
      G.shake = 0.7;
      snd.sfx('boom');
    });
  },
  nove_vite({ G, P, C }) {
    C('#c8f08a');
    snd.sfx('miao');
    fusa(G);
    colonna(G, P.p, '#c8f08a');
  },
  mani({ G, C }) {
    C('#d8ffe0');
    const q = centro(G.B.ar);
    anelli(G, q, '#d8ffe0');
    G.later(0.5, () => {
      for (const e of G.B.ar) colonna(G, e.p, '#c8ffb0');
      snd.sfx('heal');
    });
  },
  giuramento({ G, l, C }) {
    C('#ff9a9a');
    // le ferite lasciano la squadra e vanno a cercare chi le ha fatte
    amici(G).forEach((e, i) => {
      for (let k = 0; k < 3; k++) G.later(0.15 + i * 0.05 + k * 0.1, () => G.shot(e, V(0, 1, 0), { c: '#ff6a7a', s: 0.8, hom: 8, tgt: l[(i + k) % l.length], sp: 15, life: 1.1 }));
    });
    G.later(0.95, () => {
      G.shake = 0.8;
      snd.sfx('boom');
    });
  },
  demolizione({ G, l, m, C }) {
    C('#ff9a3a');
    anelli(G, m, '#ff9a3a');
    for (const e of l) for (let i = 0; i < 3; i++) mina(G, e.p.x + Math.sin(i * 2.1) * 1.5, e.p.z + Math.cos(i * 2.1) * 1.5, 0.55 + i * 0.22);
    G.later(0.6, () => (G.shake = 0.9));
  },
  zona_rossa({ G, P, C }) {
    C('#5ae0ff');
    snd.sfx('ferro');
    G.later(0.5, () => {
      piastre(G, '#5ae0ff');
      G.zone({ x: P.p.x, z: P.p.z, r: 3.2, delay: 0.1, live: 1, c: '#ff4a3a', burst: 1 });
    });
  },
  regno({ G, m, C }) {
    C('#e08aff');
    anelli(G, m, '#e08aff');
    cure(G, '#e0b0ff');
    snd.sfx('fata');
    G.later(0.55, () => {
      G.shake = 0.6;
      snd.sfx('boom');
    });
  },
  motore_fuso({ G, C }) {
    C('#e08aff');
    snd.sfx('motore');
    snd.sfx('rombo');
    G.later(0.4, () => {
      for (const e of amici(G)) colonna(G, e.p, '#8affea');
      snd.sfx('clacson');
    });
  },
  // un fischio, e tredici scope arrivano in picchiata
  sabba({ G, P, giro, C }) {
    C('#5affc8');
    snd.sfx('fischio');
    G.later(0.25, () => snd.sfx('bell'));
    giro.forEach((e, k) =>
      G.later(k * 0.1 + 0.12, () => {
        const a = k * 2.4,
          x = e.p.x + Math.sin(a) * 0.6,
          z = e.p.z + Math.cos(a) * 0.6;
        provvisorio(G, x, z, 1.25, q => q.at(0, 0, 0, 0, () => ARMI.scopa(q, 0, k % 2 ? '#c88aff' : '#5affc8')), (o, t, y) => {
          const u = clamp(t / 0.5),
            h = (1 - u) ** 1.3;
          o.scale.setScalar(Math.max(0.01, 1.35 * clamp((1.25 - t) * 5)));
          o.position.set(x + Math.sin(a) * h * 5, y + 0.95 + h * 11, z + Math.cos(a) * h * 5);
          o.rotation.set(u < 1 ? 0.5 * Math.cos(a) : 0.14 * Math.cos(a), t * 9 * (1 - u), u < 1 ? -0.5 * Math.sin(a) : -0.14 * Math.sin(a));
          if (u < 1) G.fx.emit(o.position.x, o.position.y + 0.6, o.position.z, k % 2 ? '#c88aff' : '#5affc8', { n: 2, sp: 0.5, up: 0, g: 0, life: 0.45, size: 0.22 });
        });
        G.zone({ x, z, r: 1.7, delay: 0.5, c: k % 2 ? '#c88aff' : '#5affc8', burst: 1, star: 1, sfx: k % 3 ? 'lama' : 'boom' });
      }),
    );
    G.later(1.8, () => (G.shake = 0.6));
  },
  promessa({ G, P, C }) {
    C('#7affc0');
    snd.sfx('fata');
    G.later(0.5, () => {
      for (const e of amici(G)) {
        colonna(G, e.p, '#7affc0');
        G.zone({ x: e.p.x, z: e.p.z, r: 1.4, delay: 0.1, live: 1, c: '#7affc0', holy: 1 });
      }
      snd.sfx('seal');
    });
  },

  /* ---------- Le arti delle armi finali ---------- */
  // un quadrante alto come una casa: le due lancette si rincorrono, si toccano, e il mondo trema
  mezzanotte({ G, P, F, m, C }) {
    C('#d8c8ff');
    snd.sfx('fermo');
    bolla(G, P, 2, 0.8);
    const x = m.x + F.x * 2.6,
      z = m.z + F.z * 2.6,
      ry = Math.atan2(-F.x, -F.z),
      sta = (t, d) => Math.max(0.01, clamp(t * 3.2) * clamp((d - t) * 4));
    provvisorio(G, x, z, 3, k => {
      k.tor(2.5, 0.07, 0, 0, 0, { c: '#e8c46a', e: 1.1, s: 60 }).tor(2.2, 0.025, 0, 0, 0, { c: '#b07aff', e: 2, s: 60 }).tor(1.15, 0.02, 0, 0, 0, { c: '#b07aff', e: 1.6, s: 44 });
      for (let i = 0; i < 12; i++) k.at(0, 0, 0, 0, () => k.box(i % 3 ? 0.07 : 0.15, i % 3 ? 0.26 : 0.46, 0.05, 0, i % 3 ? 1.88 : 1.7, 0, { c: '#fff6d8', e: 1.9 }), 0, (i * TAU) / 12);
      k.sph(0.16, 0, 0, 0.05, { c: '#fff6d8', e: 2, s: 14 });
    }, (o, t, y) => {
      o.position.y = y + 2.9;
      o.scale.setScalar(sta(t, 3));
    }, ry);
    for (const [l, w, da] of [[2.05, 0.1, -9.6], [1.35, 0.16, -3.3]])
      provvisorio(G, x - F.x * 0.12, z - F.z * 0.12, 3, k => k.cyl(0, w, l, 0, 0, 0, { c: '#fff', e: 2.2, s: 4, fz: 0.3 }).cyl(0, w, l * 0.2, 0, 0, 0, { c: '#fff', e: 2.2, s: 4, fz: 0.3, rx: Math.PI }), (o, t, y) => {
        o.position.y = y + 2.9;
        o.scale.setScalar(sta(t, 3));
        o.rotation.z = -da * (1 - clamp(t / 1.95)) ** 1.6;
      }, ry);
    for (let i = 0; i < 6; i++) G.later(0.3 + i * 0.27, () => snd.sfx('tasto'));
    G.later(1.95, () => snd.sfx('bell'));
    G.later(2.12, () => {
      snd.sfx('boom');
      snd.sfx('tuono');
      G.shake = 1.3;
      if (!G.fast) G.stop = 0.2;
      anelli(G, m, '#c8a8ff');
      sfera(G, m.x, m.z, '#8a4aff', 0.9, 2.6, 1.4);
      for (let i = 0; i < 12; i++) G.zone({ x: m.x + Math.sin((i * TAU) / 12) * 3.6, z: m.z + Math.cos((i * TAU) / 12) * 3.6, r: 3.6, w: 0.3, ry: (i * TAU) / 12, shape: 1, delay: 0.02, live: 0.6, c: i % 3 ? '#b07aff' : '#ffe07a' });
      G.fx.emit(m.x, G.world.height(m.x, m.z) + 1.5, m.z, '#e8d8ff', { n: 200, sp: 13, up: 5, life: 1.4, size: 0.24, g: 1 });
    });
  },
  // una gabbia di tagli che resta appesa nell'aria, e si chiude tutta insieme
  mille_tagli({ G, P, t, C }) {
    C('#9adcff');
    snd.sfx('accendi');
    snd.sfx('risucchio');
    G.zone({ x: t.p.x, z: t.p.z, r: 4.2, delay: 0.85, c: '#4ab8ff', star: 1 });
    G.act(P, 'dash', 0.4);
    for (let i = 0; i < 7; i++) {
      const da = 0.95 + i * 0.22,
        L = Array.from({ length: 4 }, () => [Math.random() * TAU, Math.random() * 1.4 - 0.7, 0.4 + Math.random() * 2.2]);
      G.later(da, () =>
        provvisorio(G, t.p.x, t.p.z, 3.15 - da, k => L.forEach(([a, r, y], j) => k.at(0, y, 0, a, () => k.box(6, 0.035, 0.035, 0, 0, r, { c: j % 2 ? '#4ab8ff' : '#ffffff', e: 2.4, rz: r * 0.7, mid: 1 }))), (o, s) => {
          const u = clamp((3.15 - da - s) * 5);
          o.scale.set(clamp(s * 9), Math.max(0.01, u), Math.max(0.01, u));
        }),
      );
    }
    G.later(2.9, () => {
      snd.sfx('raggio');
      snd.sfx('boom');
      G.shake = 1.2;
      if (!G.fast) G.stop = 0.2;
      G.slash({ p: t.p, yaw: P.yaw, rig: P.rig }, 7, 0.5, '#4ab8ff');
      G.slash({ p: t.p, yaw: P.yaw, rig: P.rig }, 6.6, -0.5, '#fff', 1);
      G.fx.emit(t.p.x, t.p.y + 1.3, t.p.z, '#4ab8ff', { n: 180, sp: 13, up: 4, life: 1.1, size: 0.2 });
    });
  },
  // il sole si raccoglie sopra Pasq, sale, e cala dove cala l'ascia
  calata_sole({ G, P, F, t, C }) {
    C('#ffb04a');
    snd.sfx('risucchio');
    const x0 = P.p.x - F.x * 0.4,
      z0 = P.p.z - F.z * 0.4;
    sfera(G, x0, z0, '#ff9a2a', 2.15, 1.75, 0, (o, u) => {
      const v = clamp((u - 0.76) / 0.2),
        x = x0 + (t.p.x - x0) * v,
        z = z0 + (t.p.z - z0) * v,
        a = clamp(u / 0.7);
      o.position.set(x, G.world.height(x, z) + 3 + a * 1.7 - v * v * 3.6, z);
      o.scale.setScalar(0.15 + a * 1.65);
      G.fx.emit(x + (Math.random() - 0.5) * 3, o.position.y, z + (Math.random() - 0.5) * 3, v ? '#fff0b0' : '#ff8a2a', { n: 4, sp: 2, up: 1, g: -0.6, life: 0.7, size: 0.32 });
    });
    G.later(0.2, () => snd.sfx('rombo'));
    G.later(1.6, () => G.act(P, 'atk', 0.7, 2));
    G.later(2.08, () => {
      snd.sfx('incudine');
      snd.sfx('boom');
      G.shake = 1.5;
      if (!G.fast) G.stop = 0.24;
      G.zone({ x: t.p.x, z: t.p.z, r: 6, delay: 0.01, live: 2, c: '#ff8a2a', fuoco: 1, burst: 1 });
      G.zone({ x: t.p.x, z: t.p.z, r: 9, hole: 6, delay: 0.14, c: '#ffe0a0', burst: 1 });
      G.fx.emit(t.p.x, t.p.y + 1, t.p.z, '#ffc04a', { n: 240, sp: 14, up: 7, life: 1.6, size: 0.3 });
      for (const i of [0, 1, 2]) G.later(i * 0.07, () => fulmine(G, t.p, '#ffe0a0'));
    });
    G.later(2.4, () => piastre(G, '#ffb04a'));
  },
  // Fabri fischia: Gin, Whiskey e tutti i loro conoscenti
  cento_gatti({ G, P, F, l, m, C }) {
    C('#c8ffd8');
    snd.sfx('fischio');
    G.later(0.25, () => snd.sfx('miao'));
    luna3d(G, m.x + F.x * 3, m.z + F.z * 3, 3.6, '#e8f4d8', 1.15);
    branco(G, P, F, l);
    for (let i = 0; i < 6; i++) {
      G.later(0.9 + i * 0.35, () => {
        G.act(P, 'atk', 0.34);
        P.k = 0.36;
        for (let k = -1; k < 2; k++) G.shot(P, dir(P.yaw + k * 0.16), { c: '#8affb4', sp: 26, s: 1.1, life: 0.6, y: 1.2 });
        if (i % 2 < 1) snd.sfx('miao');
        G.shake = 0.3;
      });
      balza(G, i % 2, l[i % l.length], null, 0.75 + i * 0.32);
    }
    piovono(G, m.x, m.z, 5, 5, 0.75, 0.38);
    G.later(2.7, () => {
      G.shake = 0.9;
      snd.sfx('boom');
      for (const e of l) G.fx.emit(e.p.x, e.p.y + 1, e.p.z, '#a8ffc8', { n: 60, sp: 8, up: 3, life: 0.9, size: 0.2 });
    });
  },
  // il sole sorge dietro ai nemici, e la luce passa oltre
  alba_tutti({ G, F, m, C }) {
    C('#ffe9a0');
    snd.sfx('fata');
    const x = m.x + F.x * 5,
      z = m.z + F.z * 5;
    provvisorio(G, x, z, 3.2, k => {
      k.sph(1.7, 0, 0, 0, { c: '#ffd86a', e: 1.9, s: 30 });
      for (let i = 0; i < 20; i++) k.at(0, 0, 0, 0, () => k.cyl(0, i % 2 ? 0.1 : 0.17, i % 2 ? 1.1 : 2, 0, 1.95, 0, { c: i % 2 ? '#fff0b0' : '#ffc84a', e: 2, s: 5 }), 0, (i * TAU) / 20);
    }, (o, t, y) => {
      const u = clamp(t / 1.5);
      o.position.y = y - 2 + 4.8 * (1 - (1 - u) ** 2);
      o.rotation.z = t * 0.5;
      o.scale.setScalar(Math.max(0.01, clamp((3.2 - t) * 3)));
    }, Math.atan2(-F.x, -F.z));
    const q = centro(G.B.ar);
    G.zone({ x: q.x, z: q.z, r: 5.4, delay: 0.5, live: 2, c: '#ffe07a', holy: 1 });
    G.later(1.5, () => {
      for (const e of G.B.ar) {
        colonna(G, e.p, '#ffe9a0');
        colonna(G, e.p, '#c8ffb0');
      }
      snd.sfx('heal');
      snd.sfx('seal');
      anelli(G, m, '#ffe07a');
      G.shake = 0.7;
      snd.sfx('boom');
      G.fx.emit(m.x, G.world.height(m.x, m.z) + 1.4, m.z, '#fff0b0', { n: 160, sp: 10, up: 4, life: 1.5, size: 0.26, g: 0 });
    });
  },
  // coordinate, mirino, colonna di luce dal cielo
  punto_esatto({ G, P, m, C }) {
    C('#5ae0ff');
    const riga = (g, r, w, d, live) => G.zone({ x: m.x, z: m.z, r, w, ry: P.yaw + g, shape: 1, delay: d, live, c: '#5ae0ff' });
    ['N 45°', 'E 8°', 'Quota zero', 'Fuoco'].forEach((s, i) => G.later(0.1 + i * 0.42, () => (UI.num(P, s, i > 2 ? '#ff6a4a' : '#a8f0ff'), snd.sfx('tasto'))));
    for (const g of [0, Math.PI / 2]) riga(g, 8, 0.07, 1.85, 0.4);
    for (const r of [5.6, 3.8, 2]) G.zone({ x: m.x, z: m.z, r, hole: r - 0.22, delay: 1.85, c: '#5ae0ff' });
    provvisorio(G, m.x, m.z, 1.95, k => {
      k.tor(3, 0.05, 0, 0, 0, { c: '#5ae0ff', e: 2.2, rx: 1.57, s: 50 });
      for (let i = 0; i < 4; i++) k.at(0, 0, 0, (i * TAU) / 4, () => k.cyl(0, 0.2, 0.7, 0, 0, 2.6, { c: '#ff6a4a', e: 2, rx: -1.57, s: 4, fz: 0.3 }));
    }, (o, t, y) => {
      const u = clamp(t / 1.85);
      o.position.y = y + 6 - u * 5.6;
      o.rotation.y = u * u * 7;
      o.scale.setScalar(Math.max(0.01, clamp(t * 5) * (1.5 - u * 1.15)));
    });
    G.later(1.35, () => snd.sfx('risucchio'));
    G.later(1.88, () => {
      raggio(G, m.x, m.z, 1.5, '#5ae0ff', 1.15);
      snd.sfx('raggio');
      snd.sfx('boom');
      snd.sfx('tuono');
      G.shake = 1.5;
      if (!G.fast) G.stop = 0.18;
      G.zone({ x: m.x, z: m.z, r: 6, delay: 0.02, live: 1.2, c: '#5ae0ff', burst: 1 });
      G.zone({ x: m.x, z: m.z, r: 9, hole: 6, delay: 0.16, c: '#d8f8ff', burst: 1 });
    });
  },
  // Vero smonta tutto e lo rimette insieme meglio di prima
  rimonta({ G, C }) {
    C('#e6a0ff');
    snd.sfx('ferro');
    const q = centro(G.B.ar);
    for (const [r, y, v, c, n] of [[2.7, 0.5, 2.4, '#e6b65a', 14], [2, 1.7, -3.2, '#eef0f6', 11], [1.2, 2.7, 4.4, '#e6a0ff', 8]])
      provvisorio(G, q.x, q.z, 2.4, k => {
        k.tor(r, 0.09, 0, 0, 0, { c, e: 0.7, rx: 1.57, s: 44, p: 4 });
        for (let i = 0; i < n * 2; i++) k.at(0, 0, 0, (i * TAU) / (n * 2), () => k.box(0.17, 0.13, 0.24, 0, -0.065, r + 0.12, { c, e: 0.7, p: 4 }));
      }, (o, t, y0) => {
        o.position.y = y0 + y + (1 - clamp(t * 1.6)) ** 2 * 6;
        o.rotation.y = t * v;
        o.scale.setScalar(Math.max(0.01, clamp((2.4 - t) * 5)));
      });
    for (const i of [0, 1, 2]) G.later(0.35 + i * 0.3, () => snd.sfx('incudine'));
    G.later(1.2, () => snd.sfx('motore'));
    G.later(1.5, () => {
      for (const e of G.B.ar) {
        colonna(G, e.p, '#e6a0ff');
        colonna(G, e.p, '#8affea');
        G.zone({ x: e.p.x, z: e.p.z, r: 1.5, delay: 0.05, live: 1, c: '#e6a0ff', holy: 1, burst: 1 });
      }
      snd.sfx('fata');
      snd.sfx('limite');
      G.shake = 0.5;
    });
  },
  // la luna passa davanti al sole: per un momento si vede solo l'anello
  eclissi({ G, F, l, m, C }) {
    C('#bfe4ff');
    snd.sfx('risucchio');
    const x = m.x + F.x * 3,
      z = m.z + F.z * 3,
      ry = Math.atan2(-F.x, -F.z),
      n = { x: F.z, z: -F.x };
    provvisorio(G, x, z, 3.3, k => {
      k.sph(1.7, 0, 0, 0, { c: '#ffd07a', e: 2.2, s: 30, kz: 0.3 });
      for (let i = 0; i < 26; i++) k.at(0, 0, 0, 0, () => k.cyl(0, 0.11, 0.5 + (i % 3) * 0.45, 0, 1.66, 0, { c: i % 2 ? '#5affc8' : '#e8f6ff', e: 2.2, s: 4, fz: 0.4 }), 0, (i * TAU) / 26);
    }, (o, t, y) => {
      o.position.y = y + 3.5;
      o.rotation.z = -t * 0.4;
      o.scale.setScalar(Math.max(0.01, clamp(t * 3) * clamp((3.3 - t) * 4) * (1 + 0.12 * clamp((t - 2.1) * 3))));
    }, ry);
    provvisorio(G, x, z, 3.3, k => k.sph(1.6, 0, 0, 0, { c: '#0a0716', s: 34 }).tor(1.62, 0.03, 0, 0, 0, { c: '#8affe0', e: 2.4, s: 50 }), (o, t, y) => {
      const d = (1 - clamp(t / 1.9)) * 5;
      o.position.set(x + n.x * d - F.x * 0.75, y + 3.5 + d * 0.25, z + n.z * d - F.z * 0.75);
      o.scale.setScalar(Math.max(0.01, clamp(t * 3) * clamp((3.3 - t) * 4)));
    }, ry);
    G.later(1.9, () => snd.sfx('bell'));
    G.later(2.15, () => {
      snd.sfx('boom');
      snd.sfx('tuono');
      G.shake = 1.3;
      if (!G.fast) G.stop = 0.2;
      for (const e of l) raggio(G, e.p.x, e.p.z, 0.55, '#5affc8', 0.9);
      anelli(G, m, '#3a1a6a');
      G.zone({ x: m.x, z: m.z, r: 6, delay: 0.02, live: 1.3, c: '#5affc8', vc: '#2a0e5a', vortice: 1, burst: 1 });
      // quello che il buio toglie ai nemici torna alla squadra
      l.forEach((e, i) => {
        if (e.st !== 'die') amici(G).forEach((a, k) => G.later(0.1 + k * 0.06 + i * 0.04, () => G.shot(e, V(0, 1, 0), { c: '#8affe0', s: 0.9, hom: 9, tgt: a, sp: 14, life: 1 })));
      });
      cure(G, '#8affe0');
    });
  },

  /* ---------- Combo ---------- */
  taglio_istante({ G, P, m, C }) {
    C('#c8b0ff');
    snd.sfx('fermo');
    G.zone({ x: m.x, z: m.z, r: 6, delay: 0.3, live: 1.4, c: '#cfd8ff', holy: 1 });
    bolla(G, { p: V(m.x, G.world.height(m.x, m.z), m.z) }, 1.8, 2.2);
  },
  frecce_domani({ G, Q, m, C }) {
    C('#8ac0ff');
    G.act(Q, 'atk', 0.6);
    snd.sfx('arco');
    // salgono, si fermano in aria, e ricadono tutte insieme
    for (let k = -4; k < 5; k++) G.later(0.25, () => G.shot(Q, V(Math.sin(Q.yaw + k * 0.1), 1.6, Math.cos(Q.yaw + k * 0.1)).normalize(), { c: '#a8d0ff', sp: 24, life: 0.5 }));
    sfera(G, m.x, m.z, '#5aa8ff', 1, 0.8, 7);
    piovono(G, m.x, m.z, 5, 4, 0.7, 0.3);
    G.zone({ x: m.x, z: m.z, r: 5.4, delay: 0.85, live: 1, c: '#8ac0ff', burst: 1, sfx: 'risucchio' });
  },
  tre_notti({ G, P, Q, m, C }) {
    C('#5ae0ff');
    G.act(Q, 'cast', 0.8);
    snd.sfx('tasto');
    // il reticolo della mappa si disegna a terra, poi arriva quello che ci va sopra
    for (const i of [-1, 0, 1]) for (const g of [0, Math.PI / 2]) G.zone({ x: m.x + Math.cos(P.yaw + g) * i * 2.6, z: m.z - Math.sin(P.yaw + g) * i * 2.6, r: 5, w: 0.12, ry: P.yaw + g, shape: 1, delay: 0.9, live: 0.8, c: '#5ae0ff' });
    for (let k = 0; k < 9; k++) G.zone({ x: m.x + ((k % 3) - 1) * 2.6, z: m.z + (((k / 3) | 0) - 1) * 2.6, r: 1.9, delay: 0.95 + k * 0.07, c: k % 2 ? '#a98aff' : '#ffb04a', star: 1, burst: 1, sfx: k % 3 ? 0 : 'boom' });
  },
  tramontana({ G, P, Q, C }) {
    G.act(P, 'atk', 0.6, 1);
    G.act(Q, 'atk', 0.7);
    snd.sfx('lama');
    G.slash(P, 3.6, 0, '#d8fff0', 1);
    for (let k = -3; k < 4; k++) {
      G.shot(P, dir(P.yaw + k * 0.1), { c: '#c8ffe8', sp: 17, s: 1.3, life: 1, pierce: 1, y: 1 });
      G.later(0.45, () => G.shot(Q, dir(Q.yaw + k * 0.09), { c: '#c8ff9a', sp: 24, s: 0.9, life: 0.8, pierce: 1, y: 1.3 }));
    }
    G.later(0.45, () => snd.sfx('arco'));
  },
  tolleranza_zero({ G, P, Q, t }) {
    G.act(Q, 'cast', 0.9);
    snd.sfx('raggio');
    // il laser e' una riga sottile, il taglio ci passa esattamente sopra
    const a = Math.atan2(t.p.x - Q.p.x, t.p.z - Q.p.z),
      d = dist2(t.p, Q.p) / 2;
    G.zone({ x: Q.p.x + Math.sin(a) * d, z: Q.p.z + Math.cos(a) * d, r: d, w: 0.07, ry: a, shape: 1, delay: 0.95, live: 0.3, c: '#5ae0ff' });
    G.later(1.1, () => {
      G.slash(P, 4.6, 0, '#e8ffff');
      G.slash(P, 4, 1.2, '#5ae0ff', 1);
      snd.sfx('lama');
      G.shake = 0.8;
    });
  },
  testata({ G, Q, P, giro }) {
    G.act(Q, 'cast', 0.6);
    snd.sfx('ferro');
    giro.forEach((e, k) =>
      G.later(0.3 + k * 0.15, () => {
        G.act(P, 'atk', 0.3);
        P.k = 0.36;
        G.shot(P, verso(P, e), { c: '#5ae0ff', sp: 27, s: 1.1, hom: 7, tgt: e, life: 0.6 });
        snd.sfx('arco');
        G.zone({ x: e.p.x, z: e.p.z, r: 2, delay: 0.38, c: '#ffb04a', burst: 1, sfx: 'boom' });
      }),
    );
  },
  promessi({ G, P, Q, m, C }) {
    C('#d0a8ff');
    G.act(Q, 'cast', 1);
    const q = V((P.p.x + Q.p.x) / 2, 0, (P.p.z + Q.p.z) / 2);
    snd.sfx('fata');
    // viola e verde girano uno attorno all'altro fino in mezzo ai nemici
    for (const [s, c] of [[0, '#9a4aff'], [Math.PI, '#36e2b4']])
      sfera(G, q.x, q.z, c, 1.15, 0.6, 1.6, (o, u) => {
        const a = u * 14 + s,
          x = q.x + (m.x - q.x) * u + Math.cos(a) * (1 - u) * 1.3,
          z = q.z + (m.z - q.z) * u;
        o.position.set(x, G.world.height(x, z) + 1.6 + Math.sin(a) * (1 - u) * 1.3, z);
        G.fx.emit(x, o.position.y, z, c, { n: 2, sp: 0.6, up: 0, g: 0, life: 0.6, size: 0.2 });
      });
    G.later(1.12, () => {
      anelli(G, m, '#ffc8f0');
      cure(G, '#7affc0');
      snd.sfx('boom');
      G.shake = 0.8;
    });
  },
  per_edo({ G, P, Q, C }) {
    C('#c8f08a');
    G.act(Q, 'cast', 0.9);
    const q = centro(G.B.ar);
    // il drago all'uncinetto di Edo fa un giro sopra la testa di tutti
    provvisorio(G, q.x, q.z, 2, draghetto, (o, t, y) => {
      const a = t * 4.2;
      o.position.set(q.x + Math.sin(a) * 2.4, y + 2.5 + Math.sin(t * 6) * 0.2, q.z + Math.cos(a) * 2.4);
      o.rotation.y = a + Math.PI / 2;
      o.scale.setScalar(clamp(t * 5) * clamp((2 - t) * 4) + 0.01);
      G.fx.emit(o.position.x, o.position.y, o.position.z, '#8ac8ff', { n: 1, sp: 0.4, up: 0, g: 0.5, life: 0.8, size: 0.14 });
    });
    G.later(0.8, () => cure(G, '#ffb0c8'));
  },
  passa_bisonte({ G, P, Q, m, C }) {
    C('#ffb03a');
    G.act(Q, 'cast', 0.9);
    snd.sfx('fischio');
    camion(G, m, P.yaw + Math.PI / 2);
    G.later(1.3, () => {
      G.shake = 1;
      snd.sfx('boom');
      G.zone({ x: m.x, z: m.z, r: 5, delay: 0.01, c: '#ffb03a', burst: 1 });
    });
  },
  acciaio({ G, P, Q, t }) {
    G.act(Q, 'atk', 0.6, 2);
    snd.sfx('incudine');
    G.later(0.3, () => {
      snd.sfx('incudine');
      G.fx.emit(P.p.x, P.p.y + 1.2, P.p.z, '#ffae4a', { n: 50, sp: 6, up: 3, life: 0.7 });
    });
    G.later(1.1, () => {
      G.slash(P, 4.2, 0.4, '#ff8a3a');
      G.zone({ x: t.p.x, z: t.p.z, r: 2.6, delay: 0.05, live: 1.2, c: '#ff7a2a', fuoco: 1, burst: 1, sfx: 'lama' });
      G.shake = 0.7;
    });
  },
  meteora({ G, Q, m, C }) {
    C('#a98aff');
    G.act(Q, 'atk', 0.7, 2);
    snd.sfx('risucchio');
    sfera(G, m.x, m.z, '#ff7a2a', 1.2, 1.5, 0, (o, u) => {
      const h = (1 - u) ** 1.4;
      o.position.set(m.x + h * 6, G.world.height(m.x, m.z) + 0.8 + h * 20, m.z);
      G.fx.emit(o.position.x, o.position.y, o.position.z, '#ffb04a', { n: 6, sp: 1.5, up: 1, g: 0, life: 0.6, size: 0.4 });
    });
    G.later(1.18, () => {
      G.zone({ x: m.x, z: m.z, r: 5.4, delay: 0.01, live: 1.2, c: '#ff7a2a', fuoco: 1, burst: 1, sfx: 'boom' });
      G.shake = 1;
    });
  },
  cantiere({ G, Q, C }) {
    C('#ffc890');
    G.act(Q, 'cast', 0.9);
    for (const i of [0, 1, 2]) G.later(0.2 + i * 0.22, () => snd.sfx('incudine'));
    G.later(0.7, () => piastre(G, '#ffb04a'));
  },
  pronto_soccorso({ G, Q, C }) {
    C('#d8ffe0');
    G.act(Q, 'cast', 0.9);
    snd.sfx('ferro');
    const q = centro(G.B.ar);
    G.zone({ x: q.x, z: q.z, r: 4.8, delay: 0.2, live: 1.2, c: '#a8ffc0', holy: 1, sfx: 'fata' });
    G.later(0.8, () => {
      for (const e of G.B.ar) colonna(G, e.p, '#a8ffc0');
      snd.sfx('heal');
    });
  },
  girotondo({ G, P, Q, m, C }) {
    C('#e08aff');
    G.act(Q, 'cast', 1);
    snd.sfx('fata');
    for (const [s, c] of [[0, '#e08aff'], [Math.PI, '#5affc8']])
      sfera(G, m.x, m.z, c, 1.3, 0.4, 1.4, (o, u) => {
        const a = u * 13 + s;
        o.position.set(m.x + Math.sin(a) * 3.6, G.world.height(m.x, m.z) + 1 + u * 2, m.z + Math.cos(a) * 3.6);
        G.fx.emit(o.position.x, o.position.y, o.position.z, c, { n: 4, sp: 0.6, up: -0.5, g: 0.6, life: 0.9, size: 0.2 });
      });
    G.later(0.95, () => {
      anelli(G, m, '#e8b0ff');
      snd.sfx('boom');
    });
  },
  compagni({ G, m, l, C }) {
    C('#ffd76a');
    const [s, r, f, k] = ['ste', 'riki', 'fabri', 'mirko'].map(h => G.B.ar.find(e => e.h === h));
    // uno per uno: le mine, le frecce coi gatti, le ore. La lama per ultima, e poi tutti insieme
    G.act(k, 'cast', 0.7);
    for (let i = 0; i < 6; i++) mina(G, m.x + Math.sin(i * 1.05) * 3, m.z + Math.cos(i * 1.05) * 3, 0.9 + i * 0.05);
    G.later(0.6, () => {
      G.act(f, 'atk', 0.6);
      snd.sfx('arco');
      piovono(G, m.x, m.z, 5, 3, 0.35, 0.25);
      for (const i of [0, 1]) balza(G, i, l[i % l.length], null, 0.4 + i * 0.12);
    });
    G.later(1.5, () => {
      G.act(s, 'cast', 0.8);
      sfera(G, m.x, m.z, '#9a4aff', 1.6, 1.3, 1.8);
      snd.sfx('risucchio');
      G.zone({ x: m.x, z: m.z, r: 5.4, delay: 0.7, live: 0.9, c: '#a86aff', vc: '#a86aff', vortice: 1, burst: 1 });
    });
    G.later(2.6, () => {
      G.act(r, 'atk', 0.7, 2);
      for (const e of [s, r, f, k]) colonna(G, e.p, '#ffd76a');
      snd.sfx('limite');
    });
    G.later(3.05, () => {
      G.slash({ p: V(m.x, G.world.height(m.x, m.z), m.z), yaw: r.yaw, rig: r.rig }, 7, 0.3, '#ffd76a');
      G.slash({ p: V(m.x, G.world.height(m.x, m.z), m.z), yaw: r.yaw, rig: r.rig }, 6.4, -0.4, '#fff4d8', 1);
      anelli(G, m, '#ffd76a');
      snd.sfx('boom');
      G.shake = 1.2;
    });
  },
};

/* ---------- Effetti ---------- */
// una colonna di luce piena, dal cielo a terra
function raggio(G, x, z, r, c, dura) {
  provvisorio(G, x, z, dura, k => k.cyl(r * 0.45, r * 0.5, 34, 0, 0, 0, { c: '#ffffff', e: 2.6, s: 16, ao: 0 }).tor(r * 1.5, 0.07, 0, 0.5, 0, { c, e: 2.4, rx: 1.57, s: 32 }).tor(r * 1.25, 0.06, 0, 2, 0, { c, e: 2.4, rx: 1.57, s: 32 }).tor(r * 1.05, 0.05, 0, 3.8, 0, { c, e: 2.4, rx: 1.57, s: 32 }), (o, t) => {
    const u = clamp(t * 12) * clamp((dura - t) * 4);
    o.scale.set(Math.max(0.01, u * (1 + Math.sin(t * 40) * 0.07)), 1, Math.max(0.01, u * (1 + Math.cos(t * 40) * 0.07)));
    o.rotation.y = t * 6;
    G.fx.emit(x + (Math.random() - 0.5) * r * 2.4, o.position.y + Math.random() * 7, z + (Math.random() - 0.5) * r * 2.4, c, { n: 5, sp: 2, up: 3, g: -1, life: 0.6, size: 0.3 });
  });
}
// una luna piena appesa dietro ai nemici
function luna3d(G, x, z, h, c, r) {
  provvisorio(G, x, z, 3.2, k => k.sph(1, 0, 0, 0, { c, e: 1.5, s: 28 }).tor(1.16, 0.02, 0, 0, 0, { c: '#a8ffc8', e: 2, s: 44 }), (o, t, y) => {
    o.position.y = y + h - (1 - clamp(t * 1.4)) ** 2 * 3;
    o.scale.setScalar(Math.max(0.01, r * clamp(t * 3) * clamp((3.2 - t) * 4)));
  }, G.yaw || 0);
}
// i gatti della valle: partono da dietro Fabri e attraversano il campo, ognuno verso un nemico
const MANTI = [['#3a3a40', '#5a5a62', '#ffd24a', 'gatto_nero'], ['#c8803a', '#f0d8b0', '#8ae08a', 'gatto_rosso'], ['#e8e2d6', '#c8b89a', '#6ac8ff', 'gin'], ['#84878c', '#a2a5aa', '#ffb43a', 'whiskey'], ['#5a3f2e', '#8a6a4a', '#c8f08a', 'gatto_rosso']];
function branco(G, P, F, l) {
  const n = 10,
    S = { x: F.z, z: -F.x },
    L = Array.from({ length: n }, (_, i) => {
      const [coat, petto, occhi, mod] = MANTI[i % 5],
        r = build({ kind: 'gatto', mod: 'b_' + mod, coat, trim: coat, petto, occhi, collare: '#2f9e5a', tigre: i % 2, h: 0.95 + (i % 3) * 0.14, fase: i });
      r.group.visible = false;
      G.scene.add(r.group);
      const e = l[i % l.length],
        s = ((i % 5) - 2) * 1.25 + (i > 4 ? 0.6 : 0);
      return { r, da: 0.55 + i * 0.16, x0: P.p.x - F.x * 4 + S.x * s, z0: P.p.z - F.z * 4 + S.z * s, x1: e.p.x + S.x * s * 0.35, z1: e.p.z + S.z * s * 0.35 };
    });
  let t = 0;
  const f = dt => {
    t += dt;
    for (const c of L) {
      const u = (t - c.da) / 1.05,
        g = c.r.group;
      g.visible = u > 0 && u < 1.35;
      if (!g.visible) continue;
      // corre, salta addosso al nemico, e tira dritto
      const x = c.x0 + (c.x1 - c.x0) * u,
        z = c.z0 + (c.z1 - c.z0) * u,
        s = clamp((u - 0.62) / 0.5);
      g.position.set(x, G.world.height(x, z) + Math.sin(s * Math.PI) * 1.5, z);
      g.rotation.y = Math.atan2(c.x1 - c.x0, c.z1 - c.z0);
      c.r.anim({ dt, st: s > 0 && s < 1 ? 'salto' : 'idle', k: s, sp: s > 0 && s < 1 ? 0 : 9 });
    }
    if (t < 3.7) return;
    for (const c of L) {
      G.scene.remove(c.r.group);
      c.r.dispose();
    }
    G.world.anims = G.world.anims.filter(q => q !== f);
  };
  G.world.anims.push(f);
}
// il calderone di Sofia: pancia di ferro, brodo verde e due bolle
function calderone(k) {
  const fe = { c: '#2a2e36', p: 4 };
  k.sph(0.62, 0, 0.66, 0, { ...fe, ky: 0.82, s: 22 }).cyl(0.6, 0.55, 0.16, 0, 0.98, 0, { ...fe, s: 24 }).tor(0.6, 0.06, 0, 1.13, 0, { c: '#e09a60', rx: 1.57, s: 28 }).cyl(0.55, 0.55, 0.04, 0, 1.09, 0, { c: '#5affc8', e: 1.5, s: 24 });
  for (let i = 0; i < 5; i++) k.sph(0.07 + (i % 3) * 0.03, Math.sin(i * 1.9) * 0.32, 1.14, Math.cos(i * 1.9) * 0.32, { c: '#b4ffd8', e: 1.6, s: 10 });
  for (let i = 0; i < 3; i++) k.at(0, 0, 0, (i * TAU) / 3, () => k.cyl(0.05, 0.035, 0.3, 0, 0, 0.42, { ...fe, s: 8, rx: 0.2 }));
}
// una luna piena, rossa, coi suoi crateri
function luna(k) {
  k.sph(1, 0, 0, 0, { c: '#ff4a38', e: 0.85, s: 30 });
  for (let i = 0; i < 14; i++) {
    const a = i * 2.4,
      y = 1 - (2 * i + 1) / 14,
      r = Math.sqrt(1 - y * y);
    k.sph(0.13 + (i % 4) * 0.05, Math.sin(a) * r * 0.93, y * 0.93, Math.cos(a) * r * 0.93, { c: '#c02a26', e: 0.5, s: 12 });
  }
  k.tor(1.3, 0.025, 0, 0, 0, { c: '#ffb09a', e: 1.8, rx: 1.3, s: 44 });
}
const linea = (G, P, F, w, delay, c, o) => G.zone({ x: P.p.x + F.x * 7, z: P.p.z + F.z * 7, r: 6.6, w, ry: Math.atan2(F.x, F.z), shape: 1, delay, c, sfx: 'boom', burst: 1, ...o });
const anelli = (G, q, c) => {
  for (let i = 1; i < 4; i++) G.zone({ x: q.x, z: q.z, r: i * 2.6, delay: 0.1 + i * 0.1, c, burst: 1, holy: i === 3 });
};
// una colonna di luce che sale da terra
export function colonna(G, p, c) {
  for (let i = 0; i < 9; i++) G.fx.emit(p.x, p.y + i * 0.32, p.z, c, { n: 5, sp: 0.5, up: 3.4, g: -1, life: 1, size: 0.2, spread: 0.4 });
}
// piastre attorno a ognuno: la barriera si vede
function piastre(G, c) {
  snd.sfx('incudine');
  for (const e of amici(G))
    provvisorio(G, e.p.x, e.p.z, 1.2, k => {
      for (let i = 0; i < 6; i++) k.at(0, 0, 0, (i * TAU) / 6, () => k.box(0.62, 0.9, 0.05, 0, 0.6, 0.95, { c, e: 0.9, p: 4 }));
    }, (m, t) => {
      m.position.copy(e.p);
      m.rotation.y = t * 1.6;
      m.scale.set(1 + (1 - clamp(t * 5)) * 1.4, clamp(t * 5) * clamp((1.2 - t) * 5) + 0.01, 1 + (1 - clamp(t * 5)) * 1.4);
    });
}
// il drago blu fatto all'uncinetto
function draghetto(k) {
  const b = { c: '#5aa8e0', p: 2 },
    p = { c: '#bfe4ff', p: 2 };
  k.sph(0.3, 0, 0, 0, { ...b, kz: 1.3 }).sph(0.2, 0, 0.16, 0.42, b).sph(0.11, 0, 0.1, 0.6, p).sph(0.2, 0, -0.08, 0.05, { ...p, kz: 1.3 });
  for (const s of [-1, 1]) {
    k.sph(0.035, s * 0.09, 0.26, 0.56, { c: '#101418' }).cyl(0.01, 0.05, 0.13, s * 0.09, 0.32, 0.36, p);
    k.box(0.5, 0.03, 0.32, s * 0.45, 0.1, -0.02, { ...p, rz: s * 0.45 });
  }
  k.cyl(0.02, 0.13, 0.5, 0, 0.02, -0.55, { ...b, rx: -1.5 });
}
// il Bisonte attraversa il campo a tutto gas, da un lato all'altro
function camion(G, m, ry) {
  const r = build({ ...LOOKS.bisonte }),
    F = dir(ry);
  G.scene.add(r.group);
  r.group.visible = false;
  let t = 0;
  const f = dt => {
    t += dt;
    const u = (t - 0.7) / 1.25,
      d = -20 + u * 40;
    if (u > 0 && u < 1) {
      if (!r.group.visible) {
        snd.sfx('clacson');
        snd.sfx('rombo');
      }
      r.group.visible = true;
      const x = m.x + F.x * d,
        z = m.z + F.z * d;
      r.group.position.set(x, G.world.height(x, z), z);
      r.group.rotation.y = ry;
      r.anim({ dt, st: 'idle', k: 0, sp: 16 });
      G.fx.emit(x - F.x * 2, r.group.position.y + 0.3, z - F.z * 2, '#b8a482', { n: 4, sp: 2, up: 1.5, life: 0.7, size: 0.3 });
    } else if (u >= 1) {
      G.scene.remove(r.group);
      r.dispose();
      G.world.anims = G.world.anims.filter(q => q !== f);
    }
  };
  G.world.anims.push(f);
}
export function fulmine(G, p, c) {
  const y = G.world.height(p.x, p.z);
  let x = p.x + (Math.random() - 0.5) * 3,
    z = p.z + (Math.random() - 0.5) * 3;
  for (let h = 15; h >= 0; h -= 0.6) {
    const u = h / 15;
    x += (p.x - x) * (1 - u) * 0.4 + (Math.random() - 0.5) * 1.1 * u;
    z += (p.z - z) * (1 - u) * 0.4 + (Math.random() - 0.5) * 1.1 * u;
    G.fx.emit(x, y + h, z, c, { n: 3, sp: 0.25, up: 0, g: 0, life: 0.32, size: 0.5, spread: 0.05 });
  }
  G.fx.emit(p.x, y + 0.5, p.z, c, { n: 22, sp: 7, up: 3, life: 0.5 });
  G.shake = Math.max(G.shake, 0.16);
  snd.sfx('tuono');
}
// oggetto di scena che dura poco: passo(m, t) lo muove, a fine corsa sparisce
function provvisorio(G, x, z, dura, fai, passo, ry = 0) {
  const m = G.world.obj(x, z, fai, ry),
    y = m.position.y;
  let t = 0;
  const f = dt => {
    t += dt;
    passo?.(m, t, y);
    if (t < dura || !m.visible) return;
    m.visible = false;
    G.world.g.remove(m);
    m.geometry.dispose();
    G.world.anims = G.world.anims.filter(q => q !== f);
  };
  passo?.(m, 0, y);
  G.world.anims.push(f);
  return m;
}
// una sfera di luce: cresce, resta, si spegne. moto(m, u) la sposta, u da 0 a 1
function sfera(G, x, z, c, dura, r, y, moto) {
  const m = provvisorio(
    G, x, z, dura,
    k => k.sph(1, 0, 0, 0, { c, e: 2.2, s: 18 }).tor(1.35, 0.035, 0, 0, 0, { c: '#ffffff', e: 1.6, rx: 1.2, s: 28 }).tor(1.55, 0.03, 0, 0, 0, { c, e: 2.4, rx: -0.9, ry: 0.6, s: 28 }),
    (o, t, y0) => {
      const u = clamp(t / dura);
      if (!moto) o.position.y = y0 + y;
      o.scale.setScalar(Math.max(0.01, r * Math.min(1, u * 7, (1 - u) * 7 + 0.05) * (1 + Math.sin(t * 22) * 0.05)));
      o.rotation.set(t * 3, t * 7, 0);
      moto?.(o, u);
    },
  );
  m.position.y = G.world.height(x, z) + y;
  return m;
}
// l'istante fermo: anelli d'orologio sospesi attorno a chi lo lancia
function bolla(G, P, dura, r = 1) {
  provvisorio(
    G, P.p.x, P.p.z, dura,
    k => {
      k.tor(1.75, 0.022, 0, 0, 0, { c: '#cfd8ff', e: 2, s: 48 }).tor(1.75, 0.022, 0, 0, 0, { c: '#9ab4ff', e: 2, rx: 1.57, s: 48 }).tor(1.6, 0.018, 0, 0, 0, { c: '#c08aff', e: 2, ry: 1.57, s: 48 });
      for (let i = 0; i < 12; i++) k.at(0, 0, 0, (i * TAU) / 12, () => k.box(0.03, i % 3 ? 0.12 : 0.26, 0.03, 0, i % 3 ? -0.06 : -0.13, 1.75, { c: '#ffffff', e: 2 }));
    },
    (m, t) => {
      const u = clamp(t / dura);
      m.position.set(P.p.x, P.p.y + 1.1, P.p.z);
      m.scale.setScalar(Math.max(0.01, r * Math.min(1, u * 14, (1 - u) * 9)));
      m.rotation.y = t * 0.5;
    },
  );
}
// frecce che cadono dal cielo, a ondate
function piovono(G, x, z, R, n, da = 0, ogni = 0.4) {
  for (let w = 0; w < n; w++)
    G.later(da + w * ogni, () => {
      const L = Array.from({ length: 9 }, () => [Math.random() * TAU, Math.sqrt(Math.random()) * R, Math.random() * 3]);
      provvisorio(
        G, x, z, 0.75,
        k => L.forEach(([a, r, h]) => k.at(Math.sin(a) * r, h, Math.cos(a) * r, 0, () => freccia(k), 1.42)),
        (m, t, y) => (m.position.y = y + Math.max(-2.6, 11 - t * 38)),
      );
      G.later(0.3, () => snd.sfx('arco'));
    });
}
// una mina: si accende, lampeggia e salta
const ordigno = k => k.cyl(0.34, 0.42, 0.12, 0, 0, 0, { c: '#e9eef2', p: 4, s: 14 }).cyl(0.13, 0.16, 0.08, 0, 0.11, 0, { c: '#ff7a2a', e: 2.4, s: 10 }).tor(0.36, 0.025, 0, 0.1, 0, { c: '#5ae0ff', e: 1.6, rx: 1.57, s: 16 });
function mina(G, x, z, attesa) {
  if (G.world.sdf(x, z) > 0) return;
  provvisorio(G, x, z, attesa, ordigno, (m, t, y) => (m.position.y = y - 0.2 * (1 - clamp(t * 9))));
  G.zone({ x, z, r: 2.3, delay: attesa, c: '#ffae4a', sfx: 'boom', burst: 1 });
}
// una mina che resta a terra finche' qualcuno non la fa saltare
const posaMina = (G, x, z) => G.world.obj(x, z, ordigno);
export function togliMina(G, m) {
  G.world.g?.remove(m);
  m.geometry.dispose();
}
// lancio a parabola di una granata
function lancio(G, da, x, z, c, dura) {
  const x0 = da.x,
    z0 = da.z,
    fine = G.world.height(x, z) - G.world.height(x0, z0);
  provvisorio(G, x0, z0, dura, k => k.sph(0.13, 0, 0, 0, { c: '#e9eef2', ky: 1.25, p: 4, s: 10 }).tor(0.13, 0.018, 0, 0, 0, { c: '#5ae0ff', e: 2, rx: 1.57, s: 14 }).cyl(0.05, 0.06, 0.1, 0, 0.14, 0, { c: '#20262e', s: 8 }).sph(0.05, 0, 0.27, 0, { c, e: 3, s: 7 }), (m, t, y) => {
    const u = clamp(t / dura);
    m.position.set(x0 + (x - x0) * u, y + 1.3 * (1 - u) + fine * u + Math.sin(u * Math.PI) * 2.6, z0 + (z - z0) * u);
    m.rotation.x = t * 14;
  });
}
// un ponte Bailey: pannelli a croce e assi, cade dal cielo e resta un attimo a terra
function bailey(G, x, z, ry) {
  provvisorio(G, x, z, 2.3, k => {
    for (const s of [-1, 1]) {
      k.box(9, 0.16, 0.14, 0, 0.1, s * 1.25, { c: '#5f6a4a', p: 4 }).box(9, 0.16, 0.14, 0, 1.3, s * 1.25, { c: '#5f6a4a', p: 4 });
      for (let i = 0; i < 6; i++) {
        k.box(0.13, 1.2, 0.13, -4.4 + i * 1.76, 0.14, s * 1.25, { c: '#4c5639', p: 4 });
        if (i < 5) for (const q of [-1, 1]) k.box(2.05, 0.08, 0.08, -3.52 + i * 1.76, 0.8, s * 1.25, { c: '#77825c', rz: q * 0.6, mid: 1, p: 4 });
      }
    }
    for (let i = 0; i < 15; i++) k.box(0.52, 0.09, 2.7, -4.2 + i * 0.6, 0.22, 0, { c: i % 2 ? '#8a6a44' : '#7a5a38', p: 2 });
  }, (m, t, y) => {
    m.position.y = t < 0.6 ? y + 14 * (1 - (t / 0.6) ** 2) : y + Math.max(0, Math.sin((t - 0.6) * 16)) * 0.22 * Math.max(0, 1 - (t - 0.6) * 3) - clamp((t - 1.8) * 2.4) * 1.6;
    m.rotation.z = t < 0.6 ? 0.12 * (1 - t / 0.6) : 0;
  }, ry);
}

