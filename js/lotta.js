// Quello che si tocca in battaglia: giro dei turni, comandi, bersagli, squadra, riepilogo della vittoria.
import { THREE, clamp, esc, altezza } from './core.js';
import { G } from './game.js';
import { HEROES, OGG, RAR, money, statLine, pregio } from './data.js';
import { ARTI, CONCENTRA, DURATA, INTESA, MODI, SOGLIA, STATI, TIPI } from './arti.js';
import { affronta, allo, coda, comboDi, consiglia, debole, nienteEstrema, nienteFinale, riserva, vivi } from './turni.js';
import { MATERIALI, finale, nomeArma } from './armi.js';
import { UI, svg, tocca } from './ui.js';
import * as snd from './audio.js';

const V = new THREE.Vector3(),
  $ = (h, p) => {
    const t = document.createElement('template');
    t.innerHTML = h;
    const e = t.content.firstElementChild;
    p?.append(e);
    return e;
  },
  q = (s, e) => e.querySelector(s),
  foto = h => `<img src="img/${h}.jpg" alt="">`,
  nome = e => e.n + (e.sigla ? ' ' + e.sigla : ''),
  scala = (e, v) => (e.style.transform = `scaleX(${clamp(v)})`),
  dito = () => document.body.classList.contains('touch'),
  scorte = () => [...(G.S.pot > 0 ? ['pozione'] : []), ...['granpozione', 'etere', 'elisir', 'coda_fenice'].filter(k => G.S.items[k] > 0)];
let E = null;

export const L = {
  apri(B) {
    this.chiudi();
    document.body.classList.add('battaglia');
    B.auto = !!G.set.auto;
    const r = $(
      '<div class="lot"><div class="lampo"></div><div class="giro"><ol></ol></div><div class="opz"><button class="au" aria-pressed="false">Auto</button><button class="ve"></button><button class="me" aria-label="Menu"></button></div><div class="capo" hidden><b></b><div class="bar"><i></i></div><p></p></div><div class="ne"></div><div class="mossa"></div><div class="basso"><div class="cmd via" role="menu"></div><div class="lato"><div class="intesa"><span>Intesa</span><div class="bar"><i></i></div><b></b></div><div class="sq"></div></div></div></div>',
      document.getElementById('ui'),
    );
    E = { r, B, giro: q('ol', r), cmd: q('.cmd', r), sq: q('.sq', r), ne: q('.ne', r), capo: q('.capo', r), mossa: q('.mossa', r), au: q('.au', r), ve: q('.ve', r), int: q('.intesa', r), nem: new Map(), pila: [], dopo: 100 };
    q('.me', r).innerHTML = svg('menu');
    tocca(q('.me', r), () => UI.panel('menu'));
    tocca(E.au, () => {
      G.set.auto = B.auto = !B.auto;
      G.applySet0();
      this.opzioni();
      snd.sfx('ui');
      if (B.auto && E.scegli) this.fatto(consiglia(B, E.a));
    });
    tocca(E.ve, () => {
      G.set.vel = { 1: 1.5, 1.5: 2, 2: 1 }[G.set.vel || 1];
      G.applySet0();
      this.opzioni();
      snd.sfx('ui');
    });
    this.opzioni();
    this.aggiorna(B);
  },
  opzioni() {
    E.au.setAttribute('aria-pressed', !!E.B.auto);
    document.documentElement.style.setProperty('--vel', G.set.vel || 1);
    E.ve.textContent = `×${String(G.set.vel || 1).replace('.', ',')}`;
    E.ve.setAttribute('aria-label', `Velocità della battaglia: ${G.set.vel || 1}`);
  },
  chiudi() {
    document.body.classList.remove('battaglia');
    document.documentElement.style.removeProperty('--vel');
    E?.r.remove();
    E = null;
  },
  // rifà le file: chi c'e', in che ordine tocca
  aggiorna(B) {
    if (!E) return;
    E.sq.innerHTML = '';
    E.pg = B.ar.map(e => {
      const b = $(`<button class="pg" style="--c:${HEROES[e.h].c}">${foto(e.h)}<b>${esc(e.n)}</b><div class="bar pv"><i class="s"></i><i></i></div><small class="nv"></small><div class="bar pm"><i></i></div><small class="nm"></small><span></span></button>`, E.sq);
      tocca(b, () => this.punta(e, 1));
      return { e, b, i: q('.pv i:last-child', b), s: q('.s', b), m: q('.pm i', b), nv: q('.nv', b), nm: q('.nm', b), st: q('span', b) };
    });
    for (const e of B.ne)
      if (!E.nem.has(e) && e.st !== 'die' && !e.boss) {
        const b = $(`<button class="fo${e.elite ? ' el' : ''}"><span></span><div class="bar"><i></i></div><em></em></button>`, E.ne);
        q('span', b).textContent = e.elite ? e.n : nome(e);
        tocca(b, () => this.punta(e, 1));
        E.nem.set(e, { b, i: q('i', b), st: q('em', b) });
      }
    this.turni();
    this.dati(B);
  },
  turni(dopo = 100) {
    if (!E) return;
    const l = coda(E.B, 8, dopo);
    E.giro.innerHTML = l
      .map((e, i) =>
        e.team
          ? `<li class="n${i ? '' : ' ora'}${e.boss ? ' b' : ''}" title="${esc(nome(e))}" style="--c:${e.D.c || '#c86a5a'}"><b>${esc(e.boss ? e.n.replace(/^(Il |La |Ombra del |L’Ora (di )?)/, '').slice(0, 2) : e.n.slice(0, 2))}</b><i>${e.sigla}</i></li>`
          : `<li class="${i ? '' : 'ora'}${e.modo ? ' m' : ''}" title="${esc(e.n)}" style="--c:${HEROES[e.h].c}">${foto(e.h)}</li>`,
      )
      .join('');
  },
  stati(e, corti) {
    const l = Object.entries(e.stati).map(([k, s]) => [STATI[k][0], STATI[k][1], s.n > 50 ? '' : s.n]);
    if (e.scudo > 0) l.unshift(['Barriera', '#9fd0ff', '']);
    if (e.guardia) l.unshift(['Difesa', '#9fd0ff', '']);
    if (e.conc && !e.modo) l.unshift(['Concentrazione', '#ffe07a', '']);
    if (e.carica) l.unshift(['Prepara un colpo', '#ff5a3a', '']);
    if (e.modo) l.unshift([MODI[e.h].n, '#ffd76a', e.disperato ? '' : DURATA - e.modoT]);
    return l.map(([n, c, t]) => `<u style="--c:${c}" title="${n}">${corti ? `<s>${n}</s><q>${n.slice(0, 2)}</q>` : n}${t ? ` ${t}` : ''}</u>`).join('');
  },
  dati(B) {
    if (!E) return;
    for (const { e, b, i, s, m, nv, nm, st } of E.pg) {
      const pm = G.stats(e.h).pm;
      scala(i, e.hp / e.max);
      scala(s, e.scudo / e.max);
      scala(m, e.pm / pm);
      nv.textContent = `${Math.max(0, Math.ceil(e.hp))}/${e.max}`;
      nm.textContent = `${Math.floor(e.pm)} PM`;
      const h = this.stati(e, 1);
      if (st.h !== h) st.innerHTML = st.h = h;
      b.className = `pg${e === B.a0 ? ' ora' : ''}${e.st === 'die' ? ' ko' : ''}${e.modo ? ' modo' : ''}${e.st !== 'die' && allo(e) ? ' stremo' : ''}${e.hp <= e.max * SOGLIA ? ' basso' : ''}${E.mirato === e ? ' on' : ''}`;
    }
    for (const [e, { b, i, st }] of E.nem) {
      if (e.st === 'die') {
        b.remove();
        E.nem.delete(e);
        continue;
      }
      scala(i, e.hp / e.max);
      const h = this.stati(e, 1);
      if (st.h !== h) st.innerHTML = st.h = h;
      b.classList.toggle('on', E.mirato === e);
    }
    const c = B.boss;
    E.capo.hidden = !c;
    if (c) {
      q('b', E.capo).textContent = c.n;
      scala(q('i', E.capo), c.hp / c.max);
      const h = this.stati(c);
      if (E.ch !== h) q('p', E.capo).innerHTML = E.ch = h;
      E.capo.classList.toggle('on', E.mirato === c);
    }
    const v = Math.floor(G.S.lim);
    scala(q('i', E.int), v / 100);
    q('b', E.int).textContent = v;
    E.int.classList.toggle('pronta', v >= INTESA);
  },
  // le targhette seguono i nemici
  tick() {
    if (!E) return;
    const su = [];
    const v = E.B.vista,
      due = v.k === 'azione' && E.cmd.classList.contains('via'),
      op = altezza() > innerWidth ? q('.opz', E.r).getBoundingClientRect() : null;
    // mentre si agisce bastano le barre: i nomi servono per scegliere
    const solo = E.cmd.classList.contains('via') && !E.pila?.length && !E.mirato,
      alt = solo ? 20 : 44,
      // il nome intero deve stare sotto i cerchi dei turni
      tetto = (E.sotto || 54) + (solo ? 14 : 44);
    E.ne.classList.toggle('solo', solo);
    for (const [e, { b }] of E.nem) {
      // durante un colpo contano solo i due che si affrontano
      b.style.opacity = due && e !== v.a && e !== v.t ? 0 : '';
      if (due && e !== v.a && e !== v.t) continue;
      const s = UI.proj(V.set(e.p.x, e.p.y + 2.05 * (e.D.m.kind && e.D.m.kind !== 'wolf' ? 0.85 : 1) * (e.D.m.h || 1) * (e.elite ? 1.35 : 1) + 0.2, e.p.z));
      b.style.visibility = s.v ? '' : 'hidden';
      let x = clamp(s.x, 52, innerWidth - 52),
        y = clamp(s.y, tetto, altezza() * 0.7);
      for (const p of su) if (Math.abs(p[0] - x) < 98 && Math.abs(p[1] - y) < alt) {
          // sopra all'altra, o di fianco se in alto non c'e' posto
          if (p[1] - alt >= tetto) y = p[1] - alt;
          else x = p[0] + (x < p[0] ? -99 : 99);
        }
      if (op && y - 40 < op.bottom) x = Math.min(x, op.left - 52);
      su.push([x, y]);
      b.style.transform = `translate(${x}px,${y}px) translate(-50%,-100%)`;
    }
  },

  // riquadri dello schermo (da 0 a 1) che i comandi lasciano liberi, col posto per i nomi sopra i nemici
  libero() {
    const w = innerWidth,
      h = altezza(),
      t = performance.now();
    if (!E) return [{ x0: 0.04, x1: 0.96, y0: 0.15, y1: 0.95 }];
    const via = E.cmd.classList.contains('via');
    const via2 = via * 8 + E.r.classList.contains('fine') + !!q('.vinta', E.r) * 2 + E.capo.hidden * 4;
    if (E.lib && E.libT > t && E.libV === via2 && E.libW === w + h * 9999) return E.lib;
    E.libT = t + 400;
    E.libV = via2;
    E.libW = w + h * 9999;
    E.sotto = (q('.giro li.ora', E.r)?.getBoundingClientRect().bottom || 50) + 4;
    const fine = E.r.classList.contains('fine'),
      box = e => (e && !fine ? e.getBoundingClientRect() : null),
      gi = box(q('.giro li.ora', E.r)),
      ca = E.capo.hidden ? null : box(E.capo),
      la = box(q('.lato', E.r)),
      cm = via ? null : box(E.cmd),
      op = box(q('.opz', E.r)),
      alto = h > w,
      su = Math.max(gi?.bottom || 0, ca?.bottom || 0) + (fine ? h * 0.08 : ca ? 14 : h < 480 ? 40 : 50),
      // in orizzontale lo spazio e' poco: le gambe possono finire dietro ai comandi, le teste e i nemici no
      giu = Math.min(la?.top ?? h, cm?.top ?? h) + (cm && !alto ? h * 0.15 : -8),
      R = (x0, x1, y1) => ({ x0: x0 / w, x1: x1 / w, y0: Math.min(su, h * 0.4) / h, y1: Math.min(y1, h * 0.97) / h }),
      // in verticale i tre pulsanti stanno in colonna a destra
      dx = alto && op ? op.left - 4 : w - 14;
    if (fine) return (E.lib = [{ x0: 0.05, x1: 0.95, y0: 0.06, y1: q('.vinta', E.r) ? Math.max(0.35, q('.vinta', E.r).getBoundingClientRect().top / h - 0.02) : 0.9 }]);
    E.lib = [R(14, alto ? Math.max(dx, w * 0.86) : dx, giu)];
    if (!alto && la) {
      const a = cm ? cm.right + 10 : 14,
        b = la.left - 14;
      if (b - a > w * 0.2) E.lib.push(R(a, b, h));
    }
    return E.lib;
  },

  /* ---------- Comandi ---------- */
  comanda(B, a) {
    E.a = a;
    E.pila = [];
    E.cmd.classList.remove('via');
    this.menu();
    this.dati(B);
    snd.sfx('ui');
    return new Promise(r => (E.scegli = r));
  },
  fatto(s) {
    const f = E.scegli;
    if (!f) return;
    E.scegli = null;
    E.dopo = 100;
    this.esegue();
    snd.sfx('ui');
    f(s);
  },
  esegue() {
    if (!E) return;
    E.cmd.classList.add('via');
    E.pila = [];
    E.voci = null;
    E.mirato = null;
    E.r.classList.remove('mira');
    this.dati(E.B);
  },
  menu() {
    const { B, a } = E,
      H = HEROES[a.h],
      M = MODI[a.h],
      cb = comboDi(B, a),
      l = [];
    if (allo(a)) l.push({ k: 'modo', n: M.n, i: 'lim', oro: 1, d: M.d, f: () => this.fatto({ k: 'modo' }) });
    const fin = finale(G.S, a.h);
    if (fin && !nienteFinale(a)) l.push({ k: 'finale', n: fin[1], i: 'finale', oro: 1, f: () => this.lista('finale') });
    if (a.modo) l.push({ k: 'estreme', n: 'Arti estreme', i: 'lim', oro: 1, f: () => this.lista('estreme') });
    l.push({ k: 'attacco', n: 'Attacco', i: 'colpo', f: () => this.mira('uno', t => ({ k: 'attacco', t }), 'Attacco') });
    l.push({ k: 'arti', n: H.arti, i: H.ab[0][0], f: () => this.lista('arti') });
    l.push({ k: 'combo', n: 'Combo', i: 'combo', luce: cb.some(c => !c[1]), no: !cb.length, f: () => this.lista('combo') });
    l.push({ k: 'oggetti', n: 'Oggetti', i: 'pot', no: !scorte().length, f: () => this.lista('oggetti') });
    l.push({ k: 'difesa', n: 'Difesa', i: 'scudo', peso: 70, f: () => this.fatto({ k: 'difesa' }) });
    if (!a.modo && !allo(a)) l.push({ k: 'concentra', n: 'Concentra', i: 'concentra', f: () => this.lista('concentra') });
    l.push({ k: 'cambio', n: 'Cambio', i: 'cambio', no: !riserva(B).length, peso: 35, f: () => this.lista('cambio') });
    if (!B.capo) l.push({ k: 'fuga', n: 'Fuga', i: 'fuga', f: () => this.fatto({ k: 'fuga' }) });
    this.voci(l, `Tocca a ${a.n}`, 'griglia');
  },
  lista(k) {
    const { B, a } = E,
      S = G.S,
      l = [];
    let t = '';
    if (k === 'arti') {
      t = HEROES[a.h].arti;
      HEROES[a.h].ab.forEach((_, i) => {
        const { x, R, rk } = affronta(B, a, i);
        l.push({
          n: x[1], i: x[0], c: `${x[2]} PM`, d: rk ? x[3] : `Si impara al livello ${x[4]}.`, no: !rk || a.pm < x[2], peso: R.costo,
          f: () => (R.b === 'uno' || R.b === 'amico' ? this.mira(R.b, t => ({ k: 'arte', i, t }), x[1]) : this.fatto({ k: 'arte', i })),
        });
      });
    } else if (k === 'estreme') {
      t = MODI[a.h].n;
      MODI[a.h].arti.forEach(([id, n, d], i) => {
        const no = nienteEstrema(a, id),
          R = ARTI[id];
        l.push({ n, i: 'lim', oro: 1, c: no, d, no, peso: R.costo, f: () => (R.b === 'uno' ? this.mira('uno', t => ({ k: 'estrema', i, t }), n) : this.fatto({ k: 'estrema', i })) });
      });
    } else if (k === 'finale') {
      const [id, n, d] = finale(S, a.h),
        R = ARTI[id];
      t = nomeArma(a.h, 5);
      l.push({ n, i: 'finale', oro: 1, d: `${d} Una volta per battaglia, senza PM.`, peso: R.costo, f: () => (R.b === 'uno' ? this.mira('uno', t => ({ k: 'finale', t }), n) : this.fatto({ k: 'finale' })) });
    } else if (k === 'combo') {
      t = 'Combo';
      for (const [c, no] of comboDi(B, a))
        l.push({ n: c.n, foto: c.h.filter(h => h !== a.h), c: no || `${c.intesa || INTESA} Intesa`, d: c.d, no, f: () => (c.b === 'uno' ? this.mira('uno', t => ({ k: 'combo', c, t }), c.n) : this.fatto({ k: 'combo', c })) });
    } else if (k === 'oggetti') {
      t = 'Oggetti';
      for (const o of scorte())
        l.push(
          o === 'pozione'
            ? { n: 'Pozione', i: 'pot', c: `×${S.pot}`, d: 'Metà della vita a un compagno.', peso: 80, f: () => this.mira('amico', t => ({ k: 'oggetto', o, t }), 'Pozione') }
            : { n: OGG[o].n, i: o === 'coda_fenice' ? 'giudizio' : 'rugiada', c: `×${S.items[o]}`, d: OGG[o].d, peso: 80, f: () => (o === 'coda_fenice' ? this.mira('terra', t => ({ k: 'oggetto', o, t }), OGG[o].n) : this.fatto({ k: 'oggetto', o })) },
        );
    } else if (k === 'concentra') {
      t = CONCENTRA[0];
      const M = MODI[a.h];
      l.push({ n: 'Concentrati', i: 'concentra', oro: 1, d: `${CONCENTRA[1]} ${M.n}, per ${DURATA} turni: ${M.arti.map(x => x[1]).join(' e ')}.`, f: () => this.fatto({ k: 'concentra' }) });
    } else if (k === 'cambio') {
      t = 'Chi entra?';
      for (const h of riserva(B)) l.push({ n: HEROES[h].n, foto: [h], c: HEROES[h].t, d: `${HEROES[h].arti}. Colpisce con: ${TIPI[HEROES[h].el].toLowerCase()}.`, peso: 35, f: () => this.fatto({ k: 'cambio', h }) });
    }
    E.pila.push(() => this.lista(k));
    this.voci(l, t, 'elenco');
  },
  // b: uno (nemico), amico, terra (un compagno a terra)
  mira(b, f, t) {
    const { B, a } = E,
      l = b === 'uno' ? vivi(B.ne) : b === 'terra' ? B.ar.filter(e => e.st === 'die') : vivi(B.ar);
    if (!l.length) return UI.toast(b === 'terra' ? 'Nessuno è a terra' : 'Nessun bersaglio');
    if (l.length === 1) return this.fatto(f(l[0]));
    // si parte da chi ha piu' bisogno, o dal nemico piu' malconcio
    const el = HEROES[a.h].el,
      noto = e => (G.S.deb?.[e.id] || []).map(k => TIPI[k].toLowerCase());
    l.sort((x, y) => x.hp / x.max - y.hp / y.max);
    E.pila.push(() => this.mira(b, f, t));
    E.r.classList.add('mira');
    this.voci(
      l.map(e => ({
        n: nome(e), mira: e, foto: e.team ? 0 : [e.h], i: e.team ? 'mira' : 0, c: `${Math.ceil(e.hp)}/${e.max}`,
        d: e.team ? (noto(e).length ? `Punto debole: ${noto(e).join(', ')}` : '') : '',
        luce: e.team && G.S.deb?.[e.id]?.includes(el) && debole(e, el),
        f: () => this.fatto(f(e)),
      })),
      `${t}: su chi?`,
      'elenco corto',
    );
  },
  voci(l, t, cl) {
    E.voci = l;
    E.cmd.className = 'cmd ' + cl;
    E.cmd.innerHTML = `<header>${E.pila.length ? '<button class="ind" aria-label="Indietro">‹</button>' : ''}<h3>${esc(t)}</h3></header><div class="vv"></div>`;
    if (E.pila.length) tocca(q('.ind', E.cmd), () => this.indietro());
    const w = q('.vv', E.cmd);
    l.forEach((v, i) => {
      v.b = $(
        `<button class="${v.oro ? 'oro ' : ''}${v.luce ? 'luce ' : ''}${v.no ? 'no' : ''}" role="menuitem"${v.no ? ' aria-disabled="true"' : ''}>${v.foto ? `<span class="ft">${v.foto.map(foto).join('')}</span>` : svg(v.i)}<b>${esc(v.n)}</b>${v.c ? `<em>${esc(v.c)}</em>` : ''}${v.d ? `<small>${esc(v.d)}</small>` : ''}</button>`,
        w,
      );
      // il dito puo' anche far scorrere l'elenco: qui vale il "click", non il primo tocco
      v.b.onclick = () => this.prendi(i);
      // solo se il mouse si muove davvero: il menu nasce spesso sotto un mouse fermo
      v.b.onmousemove = m => !dito() && E.i !== i && (m.movementX || m.movementY) && this.su(i);
    });
    this.su(Math.max(0, l.findIndex(v => !v.no && v.k !== 'modo')));
  },
  su(i) {
    const l = E.voci;
    if (!l?.length) return;
    E.i = (i + l.length) % l.length;
    const v = l[E.i];
    l.forEach((x, k) => x.b.classList.toggle('on', k === E.i));
    if (!dito()) v.b.scrollIntoView({ block: 'nearest' });
    E.mirato = v.mira || null;
    if (v.mira) E.B.vista = v.mira.team ? { k: 'eroe', a: E.a } : { k: 'squadra' };
    else if (E.B.vista.k === 'squadra') E.B.vista = { k: 'eroe', a: E.a };
    // la striscia in alto mostra gia' come cambia il giro
    if (E.dopo !== (v.peso || 100)) this.turni((E.dopo = v.peso || 100));
    this.dati(E.B);
  },
  prendi(i) {
    const v = E?.voci?.[i];
    if (!v || !E.scegli) return;
    this.su(i);
    if (v.no) {
      snd.sfx('block');
      return;
    }
    snd.sfx('ui');
    v.f();
  },
  indietro() {
    if (!E?.pila?.length || !E.scegli) return;
    snd.sfx('ui');
    E.r.classList.remove('mira');
    E.pila.pop();
    const f = E.pila.pop();
    if (f) f();
    else this.menu();
  },
  // toccare un personaggio nella scena o nella squadra vale come sceglierlo dall'elenco
  punta(e) {
    const i = E?.voci?.findIndex(v => v.mira === e) ?? -1;
    if (i >= 0) this.prendi(i);
    else if (e.team && E?.scegli && !E.pila.length) this.fatto({ k: 'attacco', t: e });
  },
  key(k, ev) {
    if (E?.avanti && ['Enter', 'Space', 'KeyE', 'Escape'].includes(k)) {
      ev.preventDefault();
      return E.avanti();
    }
    if (k === 'KeyX') return E && q('.au', E.r).click();
    if (!E?.voci || !E.scegli) return k === 'Escape' && UI.panel('menu');
    const gr = E.cmd.classList.contains('griglia') ? getComputedStyle(q('.vv', E.cmd)).gridTemplateColumns.split(' ').length : 1,
      m = { ArrowUp: -gr, KeyW: -gr, ArrowDown: gr, KeyS: gr, ArrowLeft: -1, KeyA: -1, ArrowRight: 1, KeyD: 1 }[k];
    if (m) {
      ev.preventDefault();
      snd.sfx('tasto');
      return this.su(E.i + m);
    }
    if (['Enter', 'Space', 'KeyE'].includes(k)) {
      ev.preventDefault();
      return this.prendi(E.i);
    }
    if (/^Digit[1-9]$/.test(k)) return this.prendi(+k[5] - 1);
    if (['Escape', 'Backspace'].includes(k)) return E.pila.length ? this.indietro() : k === 'Escape' && UI.panel('menu');
  },

  /* ---------- Scritte ---------- */
  mossa(n, chi, c) {
    if (!E) return;
    E.mossa.innerHTML = `<p style="--c:${c}"><small>${esc(chi)}</small>${esc(n)}</p>`;
  },
  scritta(t, s) {
    if (!E) return;
    const d = $(`<div class="scritta"><h2>${esc(t)}</h2><p>${esc(s || '')}</p></div>`, E.r);
    setTimeout(() => d.remove(), 1900 / (G.set.vel || 1));
  },
  nota: t => UI.toast(t, '#ff9a8a'),
  duo(c) {
    const e = $(`<div class="cut duo" style="--c:${HEROES[c.h[0]].c}"><div class="ff">${c.h.map(foto).join('')}</div><div><h2>${esc(c.n)}</h2><p>${esc(c.d)}</p></div></div>`, document.getElementById('ui'));
    setTimeout(() => e.remove(), 1500 / (G.set.vel || 1));
  },
  // la prima volta si spiega come funziona
  async guida(B) {
    if (G.S.flags.t_turni || G.decidi || G.fast) return;
    G.S.flags.t_turni = 1;
    const d = $(
      `<div class="aiuto"><h3>Si combatte a turni</h3><ul><li><b>In alto</b> c’è il giro: chi tocca adesso e chi dopo.</li><li><b>Arti</b>: ognuno ha le sue, e costano PM. Attacco e Difesa ne ridanno un po’.</li><li><b>Combo</b>: combattendo sale l’Intesa. A ${INTESA}, due amici colpiscono insieme.</li><li><b>Tutto per tutto</b>: chi ha poca vita può scatenare la sua modalità. Oppure spende un turno in Concentrazione, e ci entra al turno dopo.</li><li><b>Se un nemico si prepara</b>, difendetevi.</li></ul><button class="btn">Avanti</button></div>`,
      E.r,
    );
    await new Promise(r => {
      E.avanti = () => {
        if (E) E.avanti = null;
        d.remove();
        r();
      };
      q('button', d).onclick = E.avanti;
    });
  },
  vittoria(B, { xp, da, a }) {
    const S = G.S,
      nuove = S.party.flatMap(h => HEROES[h].ab.filter(x => x[4] > da && x[4] <= a).map(x => `${HEROES[h].n} impara <b>${x[1]}</b>`));
    this.esegue();
    E.r.classList.add('fine');
    const d = $(
      `<div class="vinta"><h2>Vittoria</h2><div class="kv"><b>${xp}</b><span>esperienza</span>${B.oro ? `<b>${money(B.oro)}</b><span>nella borsa</span>` : ''}${B.pozioni ? `<b>+${B.pozioni}</b><span>pozion${B.pozioni > 1 ? 'i' : 'e'}</span>` : ''}</div><div class="bar xp"><i></i></div>${a > da ? `<p class="liv">Livello ${a}! <small>Fra un attimo scegliete come crescere</small></p>` : ''}${nuove.map(t => `<p>${t}</p>`).join('')}${B.cuore ? '<p class="bo"><i style="background:#ffd23a"></i><b>Cuore d’Ora</b> <small>Pasq ci forgia un’arma finale</small></p>' : ''}${Object.keys(B.resti).length ? `<p class="re">${Object.entries(B.resti).map(([k, n]) => `<span><i style="background:${MATERIALI[k][2]}"></i>${n} ${MATERIALI[k][n > 1 ? 1 : 0]}</span>`).join('')}</p>` : ''}${B.bottino.map(i => `<p class="bo"><i style="background:${RAR[i.rar][1]}"></i><b>${esc(i.name)}</b> <small>${esc(statLine(i))}</small>${pregio(i) > pregio(S.eq[i.slot]) ? ' <em>▲ meglio del vostro</em>' : ''}</p>`).join('')}<button class="btn">Avanti</button></div>`,
      E.r,
    );
    const x = q('.xp i', d);
    scala(x, 0);
    requestAnimationFrame(() => requestAnimationFrame(() => scala(x, S.xp / G.xpNeed())));
    return new Promise(r => {
      let ok = 0;
      E.avanti = () => {
        if (ok++) return;
        if (E) E.avanti = null;
        snd.sfx('ui');
        r();
      };
      q('button', d).onclick = E.avanti;
      if (G.fast) E.avanti();
      else if (B.auto) setTimeout(() => E?.avanti && E.avanti(), 2600);
      else q('button', d).focus({ preventScroll: true });
    });
  },
};
