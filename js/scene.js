// Titolo, apertura, nozze e titoli di coda.
import { THREE, TAU, smooth, esc, sleep, clamp, altezzaUI } from './core.js';
import { G } from './game.js';
import { UI, D } from './ui.js';
import { HEROES, FOES, VERSIONE } from './data.js';
import { LOOKS, FESTA, SPOSO, SPOSA } from './personaggi.js';
import { WEDDING } from './trama.js';
import { portafedi } from './ritrovi.js';
import * as snd from './audio.js';

const portafediInGroppa = k => {
  k.box(0.3, 0.05, 0.24, 0, 0, 0, { c: '#f6efe2', p: 0 }).box(0.32, 0.018, 0.26, 0, 0.016, 0, { c: '#e6c15a' });
  for (const z of [-0.07, 0.07]) k.tor(0.135, 0.011, 0, -0.02, z, { c: '#e6c15a', s: 22 });
  k.at(0, 0.05, 0, 0, () => portafedi(k, 0.62));
};

const V = (a, b, c) => new THREE.Vector3(a, b, c),
  R = document.getElementById('ui');
const attore = (look, x, z, ry, o = {}) => {
  const e = G.actor({ npc: 1, team: 0, fisso: 1, r: 0.4, rig: G.build(look), x, z, ry, ...o });
  e.ry0 = ry;
  if (o.st) e.st0 = e.st = o.st;
  return e;
};
function scena(id, day) {
  G.clearEnts();
  if (G.world.id !== id || !G.world.g || !!G.world.Z.day !== !!day) G.world.load(id, day);
  G.tinta(G.world.Z);
  G.marker.visible = false;
}

/* ---------- Titolo ---------- */
export function titolo() {
  document.getElementById('boot')?.remove();
  document.querySelectorAll('.end,.cine').forEach(e => e.remove());
  G.mode = 'title';
  G.regia = null;
  this.titolo = 1;
  this.hudE.classList.add('off');
  this.scr?.remove();
  scena('lago');
  G.zoneId = null;
  // Ste e i tre amici sul pontile, di spalle, guardano il Sacro Monte
  const y = 0.6;
  for (const [h, x, z, a] of [['fabri', -5.2, -14.6, 0.1], ['ste', -4.1, -15.3, 0], ['riki', -3, -15.2, 0], ['mirko', -1.9, -14.5, -0.12]]) {
    const e = attore(HEROES[h].look, x, z, Math.PI + a, { h });
    e.p.y = y;
  }
  G.focus = V(-3, 0, -12);
  let t = 0;
  G.cine = dt => {
    t += dt;
    const a = Math.sin(t * 0.05) * 0.5;
    G.cam.position.set(-1.2 + a * 2.6, 2.3 + Math.sin(t * 0.08) * 0.2, -5.6 + Math.cos(t * 0.05) * 0.5);
    G.cam.lookAt(innerWidth > 760 ? -8 + a : -3.4 + a, 6.4, -34);
  };
  const s = G.saved();
  this.scr = document.createElement('div');
  this.scr.className = 'title';
  this.scr.innerHTML = `<h1>Memories<br>of Eterna</h1><h2>I Sigilli delle Ore</h2><nav class="menu">${s ? `<button data-a="cont">Continua: Ste e ${HEROES[s.pro].n}, livello ${+s.lvl}</button>` : ''}<button data-a="new">Nuova avventura</button><button data-a="code">Carica da codice</button><button data-a="opt">Opzioni</button></nav><small>Per Riki, Fabri e Mirk. Compagni di tante avventure.</small><small class="ver">Versione ${VERSIONE}</small><small class="ori">In orizzontale si gioca meglio: gira il telefono.</small>`;
  R.append(this.scr);
  snd.music('titolo');
  snd.posto('titolo');
  this.on(this.scr, 'a', async a => {
    snd.start();
    if (a === 'opt') return this.panel('opzioni');
    if (a === 'code') {
      const b = this.shell('codice', 'Carica da codice', '<p>Incolla qui il codice di salvataggio.</p><textarea id="cin"></textarea><p class="er" style="color:#8e2f1e"></p><button class="btn">Carica</button>', false);
      b.querySelector('.btn').onclick = () => {
        try {
          G.S = G.fromCode(b.querySelector('#cin').value);
          this.closeAll();
          this.go();
        } catch {
          b.querySelector('.er').textContent = 'Questo codice non è valido. Controlla di averlo copiato per intero.';
        }
      };
      return;
    }
    if (a === 'cont') {
      G.S = s;
      return this.go();
    }
    if (s && !this.sicuro) {
      this.sicuro = 1;
      this.scr.querySelector('[data-a=new]').textContent = 'Ricominciare da capo? Premi ancora';
      return;
    }
    this.sicuro = 0;
    this.scr.style.display = 'none';
    const pro = await scegli();
    if (!pro) return this.title();
    await apertura(pro);
    G.newGame(pro);
    this.go();
  });
}
/* ---------- Chi parte con Ste ---------- */
const PARTENZE = {
  riki: ['Varese', 'Tre tramonti uguali, e Ste che ha qualcosa da dirgli.'],
  fabri: ['Castiglione Olona', 'Elly è chiusa nella Collegiata. Ed è un po’ colpa sua.'],
  mirko: ['Jerago', 'Vero è salita al castello per «un’oretta». Tre giorni fa.'],
};
function scegli() {
  return new Promise(r => {
    const e = document.createElement('div');
    e.className = 'eroi';
    e.innerHTML = `<h2>Chi parte con Ste?</h2><p>Ste c’è sempre. Tu guidi l’amico che scegli, e la storia comincia nel suo paese. Gli altri li ritrovate per strada.</p><div>${Object.entries(PARTENZE)
      .map(([h, [l, t]]) => `<button data-h="${h}" style="--c:${HEROES[h].c}"><img src="img/${h}.jpg" alt=""><span><b>${HEROES[h].n}</b><em>${HEROES[h].t}, ${l}</em><small>${t}</small></span></button>`)
      .join('')}</div><button data-h="" class="ind">Indietro</button>`;
    e.onclick = v => {
      const b = v.target.closest('[data-h]');
      if (!b) return;
      snd.sfx('quest');
      e.remove();
      r(b.dataset.h);
    };
    R.append(e);
    e.querySelector('button').focus({ preventScroll: true });
  });
}
export async function parti() {
  this.titolo = 0;
  this.scr?.remove();
  this.scr = null;
  G.focus = G.cine = null;
  const S = G.S;
  await G.enter(S.flags.intro_done || S.flags.prologo ? S.zone : 'accademia', { at: S.check?.z === S.zone ? S.check.p : null });
}

/* ---------- Apertura ---------- */
export async function apertura(pro = 'riki') {
  snd.music('sacromonte');
  snd.posto('sacromonte');
  UI.scr?.remove();
  G.mode = 'cine';
  const W = G.world,
    fin = G.post.fin.uniforms,
    e = document.createElement('div');
  e.className = 'cine';
  e.innerHTML = '<p></p><button>Salta</button>';
  R.append(e);
  const p = e.querySelector('p');
  let stop = 0,
    sveglia;
  const alt = () => {
    stop = 1;
    sveglia?.();
  };
  e.querySelector('button').onclick = alt;
  UI.skip = alt;
  const wait = s =>
    new Promise(r => {
      sveglia = r;
      setTimeout(r, G.fast ? 1 : s * 1000);
    });
  const capo = (id, x, z, ry = 0) => attore({ ...FOES[id].m }, x, z, ry);
  const A = z => W.S.arena && [W.S.arena[0], W.S.arena[1] + z];
  // [luogo, camera da, a, sguardo da, a, testo, attori]
  const sh = [
    ['varese', V(-16, 3, 26), V(-4, 9, 20), V(4, 9, -30), V(4, 12, -40), 'Varese, venerdì. Il campanile batte le sei.'],
    ['varese', V(-1, 2, 10), V(-2, 2.4, 4), V(2, 9, -40), V(20, 34, -60), 'Domani, di nuovo venerdì. Di nuovo le sei.'],
    [
      'sacromonte', V(20, 4, 18), V(-6, 12, 10), V(0, 20, -80), V(0, 30, -150), 'Una strega ha preso il Santuario del Sacro Monte, e ha fermato il tempo.',
    ],
    ['sacromonte', () => V(A(12)[0] + 5, 13, A(12)[1]), () => V(A(5)[0] - 3, 14, A(5)[1]), () => V(A(-9)[0], 14, A(-9)[1]), () => V(A(-9)[0], 16.5, A(-9)[1]), 'Si fa chiamare Eterna.', () => capo('boss_eterna', ...A(-9)), 1],
    ['vedano', () => V(A(14)[0] + 6, 3, A(14)[1]), () => V(A(9)[0] - 4, 2, A(9)[1]), () => V(A(-6)[0], 3, A(-6)[1]), () => V(A(-6)[0], 4.4, A(-6)[1]), 'Quattro Sigilli custodiscono le Ore. L’Alba.', () => capo('boss_golem', ...A(-6)), 1],
    ['castiglione', () => V(A(14)[0] - 6, 3, A(14)[1]), () => V(A(9)[0] + 4, 2, A(9)[1]), () => V(A(-5)[0], 2.6, A(-5)[1]), () => V(A(-5)[0], 3.4, A(-5)[1]), 'Il Meriggio.', () => capo('boss_cardinale', ...A(-5)), 1],
    ['jerago', () => V(A(15)[0] + 5, 3, A(15)[1]), () => V(A(8)[0] + 2, 1.8, A(8)[1]), () => V(A(-4)[0], 2.4, A(-4)[1]), () => V(A(-4)[0], 3, A(-4)[1]), 'Il Vespro.', () => capo('boss_cavaliere', ...A(-4)), 1],
    ['samarate', () => V(A(20)[0] - 9, 4, A(20)[1]), () => V(A(14)[0] + 5, 2.4, A(14)[1]), () => V(A(-6)[0], 3, A(-6)[1]), () => V(A(-6)[0], 5, A(-6)[1]), 'La Notte.', () => capo('boss_drago_acciaio', ...A(-6)), 1],
    ['lago', V(-2, 1.9, -9.4), V(-1.4, 2.6, -7), V(-3.4, 2, -17), V(-6, 7, -40), 'Per farle ripartire servono gli amici giusti.', () => {
      attore(HEROES.ste.look, -3.9, -15.4, Math.PI).p.y = 0.6;
      attore(HEROES[pro].look, -2.7, -15, Math.PI).p.y = 0.6;
    }],
  ];
  const X = v => (typeof v === 'function' ? v() : v);
  for (const [z, a0, b0, c0, d0, t, set, suolo] of sh) {
    if (stop) break;
    fin.fade.value = 0;
    p.style.opacity = 0;
    await wait(0.15);
    scena(z);
    fin.fade.value = 0;
    set?.();
    const [a, b, c, d] = [a0, b0, c0, d0].map(X);
    // le quote delle arene sono relative al terreno
    if (suolo)
      for (const q of [a, b, c, d]) {
        const g = W.height(W.S.arena[0], W.S.arena[1]);
        q.y = z === 'sacromonte' ? q.y - 11 + g : q.y + g;
      }
    let k = 0;
    const T = t.length < 20 ? 4.6 : 6.6,
      L = V(0, 0, 0);
    G.focus = V(c.x, W.height(c.x, c.z), c.z).lerp(a, 0.5);
    G.cine = dt => {
      k = Math.min(1, k + dt / T);
      const u = k * k * (3 - 2 * k);
      G.cam.position.lerpVectors(a, b, u);
      G.cam.position.y = Math.max(G.cam.position.y, W.height(G.cam.position.x, G.cam.position.z) + 1);
      G.cam.lookAt(L.lerpVectors(c, d, u));
      fin.fade.value = Math.min(smooth(0, 0.12, k), 1 - smooth(0.9, 1, k));
    };
    p.textContent = t;
    await wait(0.6);
    if (stop) break;
    p.style.opacity = 1;
    await wait(T - 1.4);
    p.style.opacity = 0;
    await wait(0.8);
  }
  if (!stop) {
    G.cine = null;
    fin.fade.value = 0;
    p.className = 'tit';
    p.style.opacity = 1;
    p.innerHTML = 'Memories of Eterna<small>I Sigilli delle Ore</small>';
    snd.sfx('bell');
    await wait(3.6);
  }
  UI.skip = null;
  e.remove();
  G.clearEnts();
  G.cine = null;
  fin.fade.value = 1;
}

/* ---------- Le nozze nella chiesa di Daverio ---------- */
export async function matrimonio() {
  let sposa,
    cid,
    petali = 0;
  const T = {};
  await G.enter('chiesa', {
    musica: 'nozze',
    look: SPOSO,
    scena: () => {
      const P = G.P;
      const s = G.S.who;
      P.h = 'ste';
      P.n = 'Ste';
      P.p.set(0.95, 0, -13.5);
      P.yaw = 0.15;
      T.ste = P;
      cid = T.cid = attore({ ...LOOKS.cid, weapon: 0, coat: '#f4ecd8', trim: '#d9a83c', cape: '#d9a83c' }, 0, -16, 0, { n: 'Rettore Cid', st: 'hold' });
      [['riki', 2.7, -13.6], ['fabri', 3.9, -13.1], ['mirko', 5.1, -12.6]].forEach(([h, x, z]) => (T[h] = attore(FESTA[h], x, z, -0.5, { n: HEROES[h].n, h })));
      T.vero = attore(FESTA.vero, -2.7, -13.6, 0.5, { n: 'Vero', h: 'vero' });
      T.martina = attore(LOOKS.martina, -3.9, -13.1, 0.55, { n: 'Martina' });
      T.alessia = attore(LOOKS.alessia, -5.1, -12.6, 0.6, { n: 'Alessia' });
      // prima fila
      // i genitori degli sposi, in prima fila
      attore({ ...LOOKS.cinzia, weapon: 0 }, -2.7, -9.1, Math.PI - 0.1, { n: 'Cinzia' });
      attore({ ...LOOKS.mario, weapon: 0 }, -3.9, -9.0, Math.PI - 0.1, { n: 'Mario' });
      attore({ ...LOOKS.piera, weapon: 0 }, -3.1, -10.3, Math.PI - 0.1, { n: 'Piera' });
      attore({ ...LOOKS.sergio, weapon: 0 }, -4.4, -10.2, Math.PI - 0.1, { n: 'Sergio' });
      attore({ ...LOOKS.giuseppe, weapon: 0 }, -5.7, -10.15, Math.PI - 0.1, { n: 'Giuseppe' });
      T.pasq = attore(FESTA.pasq, 3.1, -10.3, Math.PI + 0.1, { n: 'Pasq', h: 'pasq' });
      T.laura = attore(FESTA.laura, 4.3, -10.25, Math.PI + 0.1, { n: 'Laura' });
      T.elly = attore(FESTA.elly, 5.5, -10.2, Math.PI + 0.1, { n: 'Elly', h: 'elly' });
      sposa = T.sofy = attore(SPOSA, 0, 19.4, Math.PI, { n: 'Sofia', h: 'sofy', st: 'hold', nascosto: 1 });
      // invitati nei banchi
      const L = Object.keys(LOOKS).filter(k => !HEROES[k] && !['edo', 'cid', 'eterna', 'martina', 'alessia', 'sacerdote', 'guardia', 'bottegaio', 'piera', 'sergio', 'cinzia', 'mario', 'bisonte', 'laura', 'giuseppe'].includes(k));
      let n = 0;
      T.invitati = [];
      for (let i = 0; i < 5; i++)
        for (const q of [-1, 1])
          for (let j = 0; j < 2; j++) {
            const x = q * (3.6 + j * 2.1 + ((i * 7) % 3) * 0.2),
              z = 12.4 - i * 3.6 - 7.2 * 0;
            T.invitati.push(attore({ ...LOOKS[L[n++ % L.length]], weapon: 0, apron: 0 }, x, z - 0.55, Math.PI));
          }
      G.S.who = s;
    },
  });
  // regia: ogni inquadratura e' [da, sguardo], in lenta deriva
  let Q = [V(0, 5.6, 11), V(0, 2.6, -14)],
    k = 0;
  const camP = V(0, 0, 0),
    camL = V(0, 0, 0),
    taglia = (a, b, drift = V(0, 0, -0.6)) => {
      Q = [a, b, drift];
      k = 0;
    },
    su = (e, a = 0.5, r = 2.3, h = 1.62) => {
      const y = G.world.height(e.p.x, e.p.z) + h * (e.rig.o.h || 1);
      taglia(V(e.p.x + Math.sin(e.yaw + a) * r, y + 0.08, e.p.z + Math.cos(e.yaw + a) * r), V(e.p.x, y - 0.12, e.p.z), V(Math.sin(e.yaw + a) * -0.18, 0, Math.cos(e.yaw + a) * -0.18));
    };
  G.regia = (dt, c) => {
    k = Math.min(1, k + dt / 7);
    if (T.segui) {
      const s = T.sofy.p;
      camP.set(s.x + 2.1, 1.9, s.z - 4.2);
      camL.set(s.x, 1.35, s.z);
      c.position.lerp(camP, T.salto ? 1 : 1 - Math.exp(-3 * dt));
      T.salto = 0;
      c.lookAt(camL);
    } else if (T.gin && (T.passi += dt) < 3.7) {
      // accanto a Gin, all'altezza del portafedi
      const g = T.gin.p;
      c.position.set(g.x - 1.15, 0.86, g.z - 0.75);
      c.lookAt(g.x, 0.42, g.z);
    } else {
      c.position.copy(Q[0]).addScaledVector(Q[2] || V(0, 0, -0.6), k);
      c.lookAt(Q[1]);
    }
    if (petali)
      for (let i = 0; i < 2; i++)
        if (Math.random() < dt * 40) G.fx.emit((Math.random() - 0.5) * 13, 8.4, -15 + Math.random() * 24, ['#ffd6e0', '#ffffff', '#f0a0b8', '#ffe9a0'][(Math.random() * 4) | 0], { n: 1, sp: 0.5, up: -0.7, g: 0.12, life: 7, size: 0.15 });
  };
  G.regia(0, G.cam);
  UI.apri();
  const nome = { Ste: 'ste', Riki: 'riki', Fabri: 'fabri', Mirk: 'mirko', Pasq: 'pasq', Sofia: 'sofy', 'Rettore Cid': 'cid' };
  const aspettaArrivo = async e => {
    for (let i = 0; i < 400 && e.goal; i++) await sleep(G.fast ? 1 : 60);
  };
  for (const [i, [w, t, c]] of WEDDING.entries()) {
    if (!G.vale(c)) continue;
    if (t.startsWith('Accanto a Ste')) taglia(V(-0.4, 2.3, -5.2), V(0.4, 1.35, -14), V(0, 0, -1.2));
    else if (t.startsWith('Si aprono le porte')) {
      sposa.nascosto = 0;
      sposa.goal = { x: -0.95, z: -13.5, v: G.fast ? 60 : 2.1, ry: -0.15 };
      T.segui = T.salto = 1;
      snd.sfx('seal');
      for (const e of [T.ste, ...T.invitati]) {
        e.ry0 = e.yaw = e === T.ste ? 0.02 : e.yaw;
      }
    } else if (t.startsWith('Ste, vuoi')) {
      T.ste.yaw = -Math.PI / 2 - 0.2;
      sposa.yaw = sposa.ry0 = Math.PI / 2 + 0.2;
      taglia(V(0.2, 1.75, -10.4), V(0, 1.4, -14.6), V(0, 0, -0.5));
    } else if (t.startsWith('Fabri fischia')) {
      snd.sfx('fischio');
      // i gatti arrivano dalla navata e si siedono davanti agli sposi
      for (const c of G.gatti) {
        c.p.set(c.lato * 0.35, 0, -6.5);
        c.meta = { x: c.lato * 0.32, z: -12.1, v: 1.9, guarda: { x: 0, z: -14.5 } };
      }
      // Gin porta il cuscino, e sul cuscino c'è il portafedi di Pasq
      if (G.gatti[0]) {
        const m = G.world.obj(0, 0, portafediInGroppa);
        m.position.set(0, 0.145, -0.04);
        G.gatti[0].rig.b[1].add(m);
        T.gin = G.gatti[0];
        T.passi = 0;
      }
      G.fx.emit(0, 1.35, -13.5, '#ffd76a', { n: 60, sp: 1, up: 1, g: -0.4, life: 2.4 });
      taglia(V(0.15, 2.1, -9.2), V(0, 0.95, -13.4), V(-0.15, -0.2, -0.7));
    } else if (t.startsWith('Riki firma')) {
      [['riki', -4.1, -17.9], ['fabri', -5.4, -17.2], ['mirko', -6.2, -16.3]].forEach(([h, x, z]) => {
        T[h].p.set(x, G.world.height(x, z), z);
        T[h].yaw = T[h].ry0 = h === 'riki' ? Math.PI + 0.5 : 2.4;
      });
      taglia(V(-1.6, 2.1, -17.4), V(-5, 1.3, -18.3), V(-0.5, 0, 0));
    } else if (w === '' && t === '...') {
      T.ste.p.set(0.27, 0, -13.5);
      sposa.p.set(-0.27, 0, -13.5);
      T.ste.st0 = sposa.st0 = 'abbraccio';
      T.ste.yaw = -Math.PI / 2;
      sposa.yaw = sposa.ry0 = Math.PI / 2;
      taglia(V(0.7, 1.7, -10.6), V(0, 1.38, -13.5), V(-0.2, 0, -0.9));
      snd.sfx('bell');
      G.fx.emit(0, 2.2, -13.5, '#ffe9a0', { n: 90, sp: 2, up: 1.6, g: -0.3, life: 2.6 });
    } else if (t === 'PETALI!') {
      snd.music('festa');
      snd.sfx('applauso');
      petali = 1;
      for (const h of ['riki', 'mirko']) {
        const x = h === 'riki' ? 2.7 : 5.1;
        T[h].p.set(x, 0, h === 'riki' ? -13.6 : -12.6);
        T[h].st0 = 'cheer';
        T[h].yaw = T[h].ry0 = -0.4;
      }
      T.fabri.p.set(3.9, 0, -12.2);
      T.fabri.yaw = T.fabri.ry0 = -0.3;
      G.drop(T.fabri);
      T.fabri.rig = G.build({ ...FESTA.fabri, off: 'arco' });
      G.scene.add(T.fabri.rig.group);
      T.fabri.st0 = 'cheer';
      for (const c of G.gatti) c.meta = null;
      T.vero.st0 = T.alessia.st0 = T.martina.st0 = 'cheer';
      T.invitati.forEach((e, i) => (e.st0 = i % 3 ? 'cheer' : 'dance'));
      T.ste.st0 = 0;
      T.ste.p.x = 0.5;
      sposa.p.x = -0.5;
      sposa.st0 = 'hold';
      T.ste.yaw = 0.1;
      sposa.yaw = sposa.ry0 = -0.1;
      su(T.mirko, -0.4, 2.6);
    } else if (t.startsWith('Nello zainetto')) su(T.elly, 2.2, 2.1, 1.45);
    else if (t.startsWith('L’organo')) {
      taglia(V(0, 3, -3.4), V(0, 2, -14), V(0, 0.8, 2.4));
      snd.sfx('arco');
      G.shot(T.fabri, V(-0.35, 1.5, 0.5).normalize(), { c: '#ffd76a', dmg: 0, sp: 13, s: 1.4, life: 0.6, y: 1.9 });
    }
    else if (t.startsWith('Sul sagrato')) {
      T.segui = 0;
      await UI.nero(1);
      UI.endTalk();
      await sagrato(t);
      return;
    } else if (w && !(w === 'Mirk' && T.segui)) su(T[nome[w]], nome[w] === 'ste' ? 0.5 : -0.5);
    if (w === 'Rettore Cid' && t.startsWith('Siamo qui')) {
      await aspettaArrivo(sposa);
      T.segui = 0;
      sposa.yaw = sposa.ry0 = Math.PI - 0.2;
      T.ste.yaw = Math.PI + 0.2;
      su(cid, 0.45, 2.6);
    }
    await D.say(w, t);
    G.onScena?.(i);
  }
}
// gli sposi escono sul sagrato, Eterna guarda e se ne va
async function sagrato(t) {
  G.S.flags.eterna_vinta = 1;
  let et;
  await G.enter('daverio', {
    look: SPOSO,
    musica: 'festa',
    at: [0.55, -13, 0],
    scena: () => {
      const P = G.P;
      P.st0 = 'cheer';
      attore(SPOSA, -0.55, -13, 0, { st: 'hold' });
      const L = [[FESTA.riki, 3], [LOOKS.martina, -3], [FESTA.vero, -3.6], [FESTA.mirko, 3.5], [FESTA.fabri, 4], [LOOKS.alessia, -4.2], [FESTA.elly, 4.2], [FESTA.pasq, -4.4], [LOOKS.bimba2, 2.6], [LOOKS.giardiniere, -2.8], [FESTA.laura, -5.2]];
      L.forEach(([l, x], i) => attore(l, x, -14 + (l === FESTA.laura ? 7.4 : i * 0.95), x > 0 ? -1.4 : 1.4, { st: i === 6 ? 0 : 'cheer', id: i === 4 ? 'fabri' : undefined }));
      attore(LOOKS.piera, -2.6, -4.4, 2.6, { st: 'cheer' });
      attore(LOOKS.sergio, 2.5, -4.2, -2.6);
      attore(LOOKS.cinzia, 3.7, -5, -2.4, { st: 'cheer' });
      attore(LOOKS.mario, 4.7, -5.7, -2.2);
      // l'auto degli sposi: il Bisonte, coi nastri bianchi sulla gru
      attore({ ...LOOKS.bisonte, mod: 'b_bisonte_nozze', nozze: 1 }, 9.5, -3.5, -0.7);
      et = attore(LOOKS.eterna, -13.5, 3, 2.4);
      G.wide = null;
    },
  });
  let k = 0;
  G.regia = (dt, c) => {
    k = Math.min(1, k + dt / 8);
    c.position.set(-16.6 + k * 0.9, 1.9 + k * 0.4, 6.6);
    c.lookAt(-7 + k * 2, 2.6, -9);
    if (Math.random() < dt * 60) G.fx.emit((Math.random() - 0.5) * 9, 5.5, -13 + Math.random() * 9, ['#ffd6e0', '#ffffff', '#ffffff', '#ffe9a0'][(Math.random() * 4) | 0], { n: 2, sp: 1, up: 0.4, g: 1.6, life: 2.6, size: 0.12 });
  };
  G.regia(0, G.cam);
  UI.apri();
  const [a, b] = t.split(' Poi ');
  await D.say('', a);
  et.goal = { x: -30, z: 3.6, v: 1.6 };
  k = 0;
  G.regia = (dt, c) => {
    k = Math.min(1, k + dt / 9);
    c.position.set(-10.5 - k * 1.2, 2.2 + k * 0.6, 3.4);
    c.lookAt(et.p.x, 1.8, et.p.z);
  };
  await D.say('', 'Poi ' + b);
  await UI.nero(1);
  UI.endTalk();
}

/* ---------- Titoli di coda nel parco di Villa Morotti ---------- */
const CODA = [
  ['Memories of Eterna', 1], ['I Sigilli delle Ore'], ['Il Giorno del Sì'], [''],
  ['Gli sposi'], ['Ste e Sofia', 1], ['Testimoni dello sposo'], ['Riki, Fabri, Mirk', 1], ['Testimoni della sposa'], ['Vero, Martina, Alessia', 1],
  ['Il più piccolo degli invitati'], ['Edo, figlio di Fabri ed Elly, con il suo draghetto blu', 1], ['Le fedi, battute a mano da'], ['Pasq', 1], ['Il portafedi, intagliato da'], ['Pasq, con Laura a tenere ferma la lanterna', 1], ['Celebrante'], ['Rettore Cid', 1],
  ['La chiesa'], ['Daverio, accanto a Villa Morotti', 1], ['La festa'], ['Nel parco di Villa Morotti, sotto le lucine', 1], ['Le fedi, portate all’altare da'], ['Gin e Whiskey, gatti di Fabri', 1],
  ['L’arco di fiori, collaudato fino a duecento chili'], ['Mirk', 1], ['L’auto degli sposi'], ['Il Bisonte, guidato da Vero', 1], ['In prima fila'], ['Piera e Sergio, i genitori dello sposo', 1], ['Ospite inattesa'], ['Eterna, che ha ricominciato a contare le ore', 1],
  ['Con la partecipazione di'], ['Vedano Olona, Castiglione Olona, Jerago, Gallarate, Samarate, Varese, Daverio', 1], ['Forniture di cancelleria'], ['Smoke One, gli zii di Mirko', 1], ['La mappa, in PHP e QGIS'], ['Ste e Mirk. Strade © OpenStreetMap contributors', 1], ['Tratto da «The Menace of Eterna ~ Chronicles of Varese»'], [''],
  ['Questa avventura è dedicata a'], ['Riki, Fabri e Mirk', 1], ['Compagni di tante avventure, e ora i miei testimoni.'], ['Grazie per aver detto sì. Ste'], [''],
  ['E vissero felici, in un tempo che scorre.', 1], [''], ['Fine', 1],
];
export async function titoliDiCoda() {
  const X = -74,
    Z = 25;
  await G.enter('daverio', {
    look: SPOSO,
    musica: 'festa',
    cielo: 'festa',
    at: [X + 0.55, Z, -Math.PI / 2],
    scena: () => {
      const P = G.P;
      P.st0 = 'dance';
      attore(SPOSA, X - 0.55, Z, Math.PI / 2, { st: 'dance' });
      const L = [FESTA.riki, FESTA.vero, FESTA.mirko, FESTA.elly, FESTA.fabri, FESTA.pasq, LOOKS.martina, LOOKS.alessia, LOOKS.bimba2, FESTA.laura, { ...LOOKS.cid, weapon: 0 }, LOOKS.anziano, LOOKS.dama];
      L.forEach((l, i) => {
        const a = (i / L.length) * TAU + 0.25,
          r = 4 + (i % 2) * 0.9;
        attore(l, X + Math.sin(a) * r, Z + Math.cos(a) * r, a + Math.PI, { st: i === 3 || i === 10 ? 0 : i % 3 ? 'dance' : 'cheer', id: i === 4 ? 'fabri' : undefined });
      });
    },
  });
  let t = 0;
  G.regia = (dt, c) => {
    t += dt;
    const a = Math.sin(t * 0.07) * 0.85,
      h = G.world.height(X, Z);
    c.position.set(X + Math.sin(a) * 7.8, h + 2.5 + Math.sin(t * 0.11) * 0.5, Z + Math.cos(a) * 7.8);
    c.lookAt(X, h + 2.7, Z - 3);
    if (Math.random() < dt * 30) G.fx.emit(X + (Math.random() - 0.5) * 18, h + 7, Z + (Math.random() - 0.5) * 14, ['#ffd6e0', '#ffffff', '#ffe9a0'][(Math.random() * 3) | 0], { n: 1, sp: 0.6, up: -0.4, g: 0.2, life: 6, size: 0.13 });
  };
  G.regia(0, G.cam);
  UI.apri();
  UI.dl.remove();
  UI.dl = document.createElement('div');
  const e = UI.dl;
  e.className = 'coda';
  e.innerHTML = `<div>${CODA.map(([s, b]) => `<p class="${b ? 'b' : ''}">${esc(s)}</p>`).join('')}</div><button hidden>Torna a Daverio</button>`;
  R.append(e);
  const c = e.firstElementChild,
    bt = e.querySelector('button');
  await new Promise(r => {
    let y = altezzaUI() * 0.96,
      last = performance.now(),
      veloce = 0;
    e.onpointerdown = () => (veloce = 1);
    e.onpointerup = () => (veloce = 0);
    bt.onclick = r;
    UI.skip = r;
    const giu = v => ['Space', 'Enter', 'KeyE'].includes(v.code) && (veloce = v.type === 'keydown' ? 1 : 0);
    addEventListener('keydown', giu);
    addEventListener('keyup', giu);
    const fine = () => -(c.scrollHeight - altezzaUI() * 0.62);
    const f = now => {
      if (!e.isConnected) {
        removeEventListener('keydown', giu);
        removeEventListener('keyup', giu);
        return;
      }
      y = Math.max(fine(), y - clamp((now - last) / 1000, 0, 0.1) * (veloce ? 260 : 46));
      last = now;
      c.style.transform = `translateY(${y}px)`;
      if (y <= fine() && bt.hidden) {
        bt.hidden = false;
        bt.focus();
      }
      requestAnimationFrame(f);
    };
    requestAnimationFrame(f);
    if (G.fast) setTimeout(r, 30);
  });
  UI.skip = null;
  await UI.nero(1);
  UI.endTalk();
}
