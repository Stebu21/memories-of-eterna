// Interfaccia: HUD, dialoghi, pannelli, botteghe.
import { THREE, clamp, esc, sleep, altezza, altezzaUI } from './core.js';
import { G, VISTE } from './game.js';
import { ATTR, HEROES, ORDER, PASSIVE, RAR, OGG, statLine, money, genItem, POSTO, confronto, pregio } from './data.js';
import { ARMERIA, MATERIALI, ULTIMO, cuori, effetto, finale, forgia, grado, nomeArma, prossimo } from './armi.js';
import { STORY, paeseDi } from './storia.js';
import { MEZZI, alterna, disponibili, monta, sella, smontate } from './cavalcature.js';
import { segni } from './campagna.js';
import { suMappa } from './provincia.js';
import * as snd from './audio.js';
import { L } from './lotta.js';
import { CONCENTRA, DURATA, MODI } from './arti.js';
const R = document.getElementById('ui'),
  $ = (h, p = R) => {
    const t = document.createElement('template');
    t.innerHTML = h.trim();
    const e = t.content.firstElementChild;
    p.append(e);
    return e;
  },
  q = (s, e = R) => e.querySelector(s),
  V = new THREE.Vector3();
const IC = {
  // icone delle abilità, tracciate a mano in SVG
  ora_blu: '<circle cx="21" cy="21" r="5"/><path d="M21 3c10 0 18 8 18 18M21 39C11 39 3 31 3 21M21 10c6 0 11 5 11 11M21 32c-6 0-11-5-11-11M35 25l4-4-6-3M7 17l-4 4 6 3"/>',
  ora_rossa: '<circle cx="21" cy="21" r="6"/><path d="M21 11V3M21 39v-8M11 21H3M39 21h-8M14 14L8 8M28 28l6 6M28 14l6-6M14 28l-6 6M18 6l3-3 3 3M36 18l3 3-3 3M24 36l-3 3-3-3M6 24l-3-3 3-3"/>',
  istante: '<circle cx="21" cy="21" r="17"/><path d="M14 13h14M14 29h14M15 13c0 5 6 5 6 8s-6 3-6 8M27 13c0 5-6 5-6 8s6 3 6 8"/>',
  crepuscolo: '<circle cx="12" cy="14" r="7"/><circle cx="12" cy="28" r="7"/><path d="M19 21h20M24 14l9 1M24 28l9-1M33 15l6 6-6 6"/>',
  iaijutsu: '<path d="M5 37C18 30 30 18 37 4c0 14-9 27-32 33z"/><path d="M9 26l-5-5M16 20l-6-7"/>',
  vento: '<path d="M4 15h22a5 5 0 1 0-5-6M4 22h30a5 5 0 1 1-5 6M4 29h15a5 5 0 1 1-4 7"/>',
  danza: '<path d="M6 36L30 6M36 36L12 6M4 28l10 10M38 28L28 38"/>',
  sisma: '<path d="M21 4v14M14 12l7 8 7-8M4 34l7-9 6 6 5-9 6 9 5-5 5 8"/>',
  scintille: '<path d="M8 34h26M12 34v-7h18v7M21 20V5M12 21L5 12M30 21l7-9M15 14l-3-6M27 14l3-6"/>',
  scudo: '<path d="M21 4l14 5v11c0 9-6 15-14 18C13 35 7 29 7 20V9z"/><path d="M21 12v17M14 20h14"/>',
  maglio: '<path d="M6 38L24 16M16 6c4 6 4 10 0 16 8 0 16-4 20-12-6 0-12 0-20-4z"/>',
  colata: '<path d="M8 6h26l-4 12H12zM21 18v8M8 36c4-6 7 2 13-4s8 2 13-1M8 40h26"/>',
  raffica: '<path d="M4 12h24M4 21h32M4 30h24M23 7l5 5-5 5M31 16l5 5-5 5M23 25l5 5-5 5M7 9l-3 3 3 3M7 18l-3 3 3 3M7 27l-3 3 3 3"/>',
  agguato: '<path d="M8 17L7 5l8 5h12l8-5-1 12c2 4 1 9-1 12-3 5-7 8-12 8S12 34 9 29c-2-3-3-8-1-12z"/><path d="M14 20l4 2M28 20l-4 2M19 27h4l-2 2zM4 25l6 1M4 31l6-2M38 25l-6 1M38 31l-6-2"/>',
  pioggia: '<path d="M12 3v22M21 9v24M30 3v22M8 21l4 5 4-5M17 29l4 5 4-5M26 21l4 5 4-5M9 6l3-3 3 3M18 12l3-3 3 3M27 6l3-3 3 3M5 39h32"/>',
  fusa: '<path d="M21 22c-5-4-8-7-6-10 1-3 5-3 6 0 1-3 5-3 6 0 2 3-1 6-6 10z"/><path d="M5 29c3-3 5 3 8 0s5 3 8 0 5 3 8 0 5 3 8 0M9 36c3-3 5 3 8 0s5 3 8 0 5 3 8 0"/>',
  cura: '<path d="M17 6h8v11h11v8H25v11h-8V25H6v-8h11z"/>',
  raggio: '<circle cx="21" cy="11" r="6"/><path d="M15 17L9 38M27 17l6 21M21 18v20"/>',
  cerchio: '<ellipse cx="21" cy="28" rx="17" ry="8"/><path d="M21 4v18M14 10l7-6 7 6"/>',
  giudizio: '<path d="M21 3v28M13 11h16M8 38h26M12 33h18"/>',
  granata: '<circle cx="19" cy="25" r="12"/><path d="M15 14v-4h9v4M24 10c4-5 8-3 8 1M35 8l3-3M36 13h4M31 5l0-3M13 22c1-3 3-5 6-5"/>',
  mine: '<path d="M6 32c0-7 6-11 15-11s15 4 15 11zM4 32h34M4 37h34"/><circle cx="21" cy="17" r="3.4"/><path d="M21 13V8M12 12L9 8M30 12l3-4"/>',
  carica: '<path d="M8 18h7v20H8zM17 18h8v20h-8zM27 18h7v20h-7zM6 27h30M21 18c0-8 8-3 9-11"/><path d="M33 3l1 3 3 1-3 1-1 3-1-3-3-1 3-1z"/>',
  ponte: '<path d="M3 28h36M5 28V13M37 28V13M5 14c8 12 24 12 32 0M13 28v-7M21 28v-5M29 28v-7M8 28v9M34 28v9"/>',
  sonno: '<path d="M5 24c5-8 27-8 32 0"/><path d="M9 27l-3 5M16 29l-2 6M26 29l2 6M33 27l3 5M26 5h8l-8 8h8M14 8h6l-6 6h6"/>',
  rugiada: '<path d="M21 4c8 11 12 16 12 22a12 12 0 0 1-24 0c0-6 4-11 12-22z"/><path d="M15 27a6 6 0 0 0 6 6"/>',
  petali: '<path d="M21 13l7 4v8l-7 4-7-4v-8z"/><circle cx="21" cy="21" r="3"/><path d="M21 8c-3-5 3-7 6-3M34 21c5-3 7 3 3 6M21 34c3 5-3 7-6 3M8 21c-5 3-7-3-3-6"/>',
  onda: '<path d="M3 31c10 0 8-22 21-22 9 0 12 9 7 13-4 3-8-1-6-4M3 37c6 0 6-3 12-3s6 3 12 3 6-3 12-3"/>',
  rospo: '<path d="M6 25c0-5 5-8 9-8h12c4 0 9 3 9 8s-6 9-15 9S6 30 6 25z"/><circle cx="12" cy="13" r="5"/><circle cx="30" cy="13" r="5"/><path d="M12 12v2M30 12v2M11 25c5 4 15 4 20 0M10 33l-6 4M32 33l6 4"/>',
  calderone: '<path d="M7 19c-2 8 2 18 14 18s16-10 14-18M4 17h34v3H4zM12 36l-2 4M30 36l2 4"/><circle cx="15" cy="11" r="2.6"/><circle cx="24" cy="7" r="3.4"/><circle cx="29" cy="13" r="1.8"/>',
  spugna: '<path d="M9 15C4 14 3 20 5 25l5-3M33 15c5-1 6 5 4 10l-5-3"/><path d="M10 14c2-5 20-5 22 0 2 5 2 11 0 15-2 5-6 8-11 8s-9-3-11-8c-2-4-2-10 0-15z"/><path d="M19 10l1 11h2l1-11M17 25h8l-4 4zM21 29v3M21 32c-3 3-7 2-8-1M21 32c3 3 7 2 8-1"/><circle cx="15" cy="20" r="1.8"/><circle cx="27" cy="20" r="1.8"/>',
  fatuo: '<path d="M21 39c-8 0-12-6-10-13 1-5 6-7 5-14 6 3 6 8 5 12 3-1 4-4 4-7 5 4 8 9 6 14-1 5-5 8-10 8z"/><path d="M21 39c-3-3-3-7 0-10 3 3 3 7 0 10M7 13l1-4 1 4M34 12l1-5 1 5"/>',
  lunarossa: '<circle cx="21" cy="17" r="12"/><circle cx="17" cy="14" r="2.4"/><circle cx="25" cy="20" r="3"/><circle cx="24" cy="11" r="1.4"/><path d="M21 33v7M11 32l-3 6M31 32l3 6"/>',
  colpo: '<path d="M37 4L16 25M37 4l-2 8-16 16M37 4l-8 2-16 16M8 23l11 11M13 28L4 37M4 33l5 5"/>',
  schiva: '<path d="M7 27A15 15 0 1 1 17 35M7 27l-4-8M7 27l8-4"/><path d="M4 36h9"/>',
  combo: '<circle cx="15" cy="21" r="10"/><circle cx="27" cy="21" r="10"/><path d="M21 14v14"/>',
  concentra: '<circle cx="21" cy="21" r="3.5"/><path d="M3 21c8-12 28-12 36 0-8 12-28 12-36 0zM21 3v5M8 6l3 5M34 6l-3 5"/>',
  cambio: '<path d="M6 15h26M25 8l8 7-8 7M36 29H10M17 22l-8 7 8 7"/>',
  fuga: '<path d="M4 38V6h16v8M20 28v10H4M14 21h24M31 14l7 7-7 7"/>',
  mira: '<circle cx="21" cy="21" r="12"/><path d="M21 3v10M21 29v10M3 21h10M29 21h10"/>',
  menu: '<path d="M7 12h28M7 21h28M7 30h28"/>',
  pot: '<path d="M16 5h10M18 5v9L9 29a7 7 0 0 0 6 9h12a7 7 0 0 0 6-9l-9-15V5M12 27h18"/>',
  arma: '<path d="M33 4l5 5-20 20-5-5zM9 20l13 13M14 28L5 37"/><path d="M33 4l-3 9 8-4"/>',
  armatura: '<path d="M12 6l5 4h8l5-4 7 6-4 8-3-1v18H12V19l-3 1-4-8z"/><path d="M21 14v18M15 24h12"/>',
  amuleto: '<path d="M8 4c2 10 7 15 13 17 6-2 11-7 13-17"/><circle cx="21" cy="29" r="8"/><path d="M21 25l3 4-3 4-3-4z"/>',
  testa: '<path d="M6 25C6 12 13 7 21 7s15 5 15 18M6 25c10-4 20-4 30 0M30 23c6 0 9 3 9 6-6-2-13-2-19 0"/><circle cx="21" cy="6" r="1.6"/>',
  vita: '<path d="M2 15h38M8 15h26l-2 15a4 4 0 0 1-4 4H14a4 4 0 0 1-4-4zM12 21h18M27 21v5"/>',
  piedi: '<path d="M13 5h12v15c2 5 13 4 13 12v3H7c0-8 6-10 6-17zM7 35v3h9v-3M38 35v3H22M25 12h-6M25 17h-6"/>',
  sacca: '<path d="M14 12a7 7 0 0 1 14 0M9 14h24l3 24H6zM15 22h12"/>',
  finale: '<path d="M21 2l4 9 10-3-5 9 8 5-9 3 2 10-10-5-10 5 2-10-9-3 8-5-5-9 10 3z"/><circle cx="21" cy="20" r="5"/><path d="M12 40h18"/>',
  lim: '<path d="M9 4h24M9 38h24M11 4c0 9 10 11 10 17S11 29 11 38M31 4c0 9-10 11-10 17s10 8 10 17"/>',
};
for (const [k, d] of Object.entries({
  cavallo: '<path d="M12 38c0-8 2-12 1-18l-6 3-3-4 9-11 3-5 3 4c9 2 14 9 14 18v13M19 38v-7h9v7"/><circle cx="15" cy="14" r="1.2"/>',
  bici: '<circle cx="10" cy="28" r="7"/><circle cx="32" cy="28" r="7"/><path d="M10 28l6-13h12l4 13M16 15l5 13h-11M21 28l7-13M26 10h5M13 13h6"/>',
  moto: '<circle cx="10" cy="31" r="5"/><circle cx="32" cy="31" r="5"/><path d="M15 31h9l4-17h-5M28 14l4 12M5 24c2-5 7-7 14-6l3 6M8 18h11"/>',
  bisonte: '<path d="M4 30V14h14l6 8h12v8zM10 14v8h11M26 22l8-13M34 9v6"/><circle cx="12" cy="32" r="4"/><circle cx="30" cy="32" r="4"/>',
  scopa: '<path d="M37 5L17 25M19 21l4 4M20 22c-7 0-12 5-15 15 10-3 15-8 15-15zM8 34l7-7M12 36l5-6"/>',
  drago: '<path d="M4 35C6 18 16 7 37 5c-4 4-6 8-6 13-5-1-8 1-9 6-5-2-8 0-9 5-4-1-7 1-9 6z"/><path d="M37 5L13 29M31 18l-5-3M22 24l-3-5"/>',
  barca: '<path d="M4 24h34l-6 10H10zM14 24L6 8M28 24l8-16M4 39c4-2 6 1 10 0s6-1 10 0 6 1 14-1"/>',
}))
  IC[k] = d;
IC.sella = IC.cavallo;
export const svg = k =>
  `<svg viewBox="0 0 42 42" fill="none" stroke="#f0c878" stroke-width="2.8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${IC[k] || IC.lim}</svg>`;

// Risponde appena il dito tocca, anche se l'altra mano sta gia' muovendo l'eroe:
// con due dita sullo schermo il telefono non manda i "click".
export const tocca = (e, giu, su) => {
    e.addEventListener(
      'touchstart',
      v => {
        v.preventDefault();
        e.classList.add('giu');
        giu();
      },
      { passive: false },
    );
    for (const k of ['touchend', 'touchcancel'])
      e.addEventListener(k, () => {
        e.classList.remove('giu');
        su?.();
      });
    if (!su) e.onclick = giu;
    return e;
  };
const TASTI = `<b>W A S D</b><span>muoversi, Maiusc per correre</span><b>Mouse</b><span>telecamera, rotella per lo zoom</span><b>Clic sinistro, F</b><span>colpire: chi colpisce per primo comincia la battaglia col turno</span><b>Spazio</b><span>capriola: al momento giusto si passa oltre un nemico</span><b>R</b><span>pozione per tutta la squadra</span><b>E</b><span>parlare, usare</span><b>G</b><span>scegliere chi guida</span><b>T</b><span>passare a un altro eroe</span><b>V</b><span>montare in sella e smontare; in sella, Spazio per saltare</span><b>C I K J M</b><span>squadra, zaino, arti, diario, mappa</span><b>In battaglia</b><span>frecce e Invio, o i numeri; Esc torna indietro, X per il combattimento automatico</span>`,
  DITA = [
    ['', 'Pollice a sinistra: ti muovi; fino al bordo, corri'],
    ['', 'Dito a destra: giri la telecamera'],
    ['', 'Due dita: allarga per avvicinare, stringi per allontanare'],
    ['colpo', 'colpire: chi colpisce per primo comincia la battaglia col turno'],
    ['schiva', 'capriola: al momento giusto si passa oltre un nemico'],
    ['sella', 'montare in sella e smontare; in sella, la capriola fa saltare'],
    ['pot', 'pozione per tutta la squadra'],
  ]
    .map(([k, t]) => (k ? `<b>${svg(k)}</b><span>${t}</span>` : `<p>${t}</p>`))
    .join('') + '<p>Tocca il ritratto grande in alto a sinistra per scegliere chi guida, quello di un compagno per passare subito a lui, la mappa tonda per aprire quella grande.</p><p>In battaglia si scelgono i comandi in basso; per colpire un nemico basta toccarlo.</p>',
  alTocco = () => document.body.classList.contains('touch');

// alle nozze anche i ritratti sono vestiti a festa
const NOZZE = { ste: 'sposo', sofy: 'sposa', riki: 'festa_riki', fabri: 'festa_fabri', mirko: 'festa_mirko', pasq: 'festa_pasq', elly: 'festa_elly', vero: 'festa_vero' };
export const UI = {
  open: null,
  dirty: 1,
  pause: false,
  hurt: 0,
  speaking: false,
  init() {
    if (matchMedia('(hover: none) and (pointer: coarse)').matches) document.body.classList.add('touch');
    this.hudE = $(
      '<div class="hud off"><div class="vit"><button class="io" aria-label="Cambia chi guida" title="Cambia chi guida (G)"><img alt=""><b>Cambia</b></button><div class="n"></div><div class="bar h"><i class="l"></i><i class="m"></i><em></em></div><div class="bar v"><i></i></div><div class="bar x"><i></i></div><div class="sig"></div><div class="cmp"></div></div><div class="map"><canvas width="264" height="264"></canvas><h3></h3><p></p></div><div class="abs"></div><div class="fls"></div><div class="wp" hidden></div><div class="boss" hidden><span></span><div class="bar"><i class="l"></i><i class="m"></i></div></div><button class="prompt" hidden></button><div class="toasts"></div></div>',
    );
    const h = this.hudE;
    this.e = {
      n: q('.n', h),
      hp: q('.h .m', h),
      hl: q('.h .l', h),
      ht: q('.h em', h),
      v: q('.v i', h),
      x: q('.x i', h),
      c: q('.cmp', h),
      sig: q('.sig', h),
      ab: q('.abs', h),
      pr: q('.prompt', h),
      wp: q('.wp', h),
      boss: q('.boss', h),
      fl: q('.fls', h),
      mt: q('.map h3', h),
      mp: q('.map p', h),
      mc: q('.map canvas', h).getContext('2d'),
      to: q('.toasts', h),
    };
    tocca(this.e.pr, () => G.use());
    this.e.io = tocca(q('.io', h), () => this.capo());
    this.e.im = q('img', this.e.io);
    tocca(this.e.n, () => alTocco() && this.panel('talenti'));
    this.e.mn = tocca($(`<button class="mn" aria-label="Menu">${svg('menu')}</button>`, h), () => this.panel('menu'));
    q('.map canvas', h).style.pointerEvents = 'auto';
    tocca(q('.map canvas', h), () => this.panel('mappa'));
    this.nums = [];
    this.bars = [];
    for (let i = 0; i < 10; i++) {
      const b = $('<div class="eb" hidden><span></span><div class="bar"><i></i></div></div>', this.e.fl);
      this.bars.push({ b, s: q('span', b), i: q('i', b) });
    }
    const tb = $('<div class="tb"></div>', h);
    // il pollice destro ha tutto a portata: il colpo nell'angolo, il resto ad arco (posizioni nel CSS)
    for (const [k, t, giu] of [
      ['colpo', 'Colpo', () => G.attack()],
      ['schiva', 'Schiva', () => G.dodge()],
      ['sella', 'Sella', () => alterna(G)],
    ])
      tocca($(`<button class="b-${k}" aria-label="${t}">${svg(k)}</button>`, tb), giu);
    this.ld = $('<div class="load"><img alt=""><div><h2></h2><p></p></div></div>');
  },
  async loading(Z, on) {
    if (on) {
      const im = q('img', this.ld);
      im.onerror = () => (im.style.visibility = 'hidden');
      im.style.visibility = 'visible';
      im.src = `img/${Z.img || G.S.zone}.jpg`;
      q('h2', this.ld).textContent = Z.name;
      q('p', this.ld).textContent = Z.sub;
      this.ld.classList.add('on');
      this.hudE.classList.add('off');
      await sleep(G.fast ? 1 : 450);
    } else {
      await sleep(G.fast ? 1 : 900);
      this.ld.classList.remove('on');
      this.hudE.classList.remove('off');
      this.dirty = 1;
    }
  },
  zone(Z) {
    this.banner(Z.name, Z.sub);
  },
  // Chi guida: un tocco sul ritratto grande, o G, e si sceglie fra tutta la squadra
  puoCapo: () => !G.festa && G.S.party.length > 1,
  capo() {
    if (G.mode !== 'play' || this.open || !this.puoCapo()) return;
    if (G.fight > 0) return this.toast('Non mentre combatti');
    snd.sfx('ui');
    this.panel('capo');
  },
  banner(t, s = '') {
    this.bn?.remove();
    this.bn = $(`<div class="ban"><h2>${esc(t)}</h2><p>${esc(s)}</p></div>`);
    const b = this.bn;
    setTimeout(() => b.remove(), 4400);
  },
  toast(t, c) {
    const d = $('<div></div>', this.e.to);
    d.textContent = t;
    if (c) d.style.color = c;
    setTimeout(() => d.remove(), 3400);
    while (this.e.to.children.length > 5) this.e.to.firstChild.remove();
  },
  num(e, t, c, big, nota) {
    if (this.nums.length > 26) this.nums.shift().d.remove();
    const d = document.createElement('div');
    d.className = 'fl';
    d.textContent = t;
    if (nota) d.append(Object.assign(document.createElement('small'), { textContent: nota }));
    d.style.color = c;
    if (big) d.style.fontSize = '31px';
    else if (G.B && !/\d/.test(t)) d.style.fontSize = '16px';
    d.style.opacity = 0;
    this.e.fl.append(d);
    // a turni le scritte partono dal corpo e salgono poco; se ce n'e' gia' una sullo stesso bersaglio si mettono in fila
    const B = G.B && !!e.stati,
      sopra = B ? this.nums.filter(n => n.e === e && n.t < 0.7).length : 0;
    this.nums.push({
      d,
      t: 0,
      e,
      fila: (sopra % 4) * 25,
      su: B ? 26 : 70,
      p: new THREE.Vector3(e.p.x + (B ? 0 : (Math.random() - 0.5) * 0.7), e.p.y + (B ? 1.15 : 1.9) * Math.min(1.7, e.rig.o.h || 1), e.p.z),
      x: B ? 0 : (Math.random() - 0.5) * 40,
    });
  },
  proj(p) {
    V.copy(p).project(G.cam);
    return { x: (V.x * 0.5 + 0.5) * innerWidth, y: (-V.y * 0.5 + 0.5) * altezza(), v: V.z < 1 };
  },
  hud(dt) {
    const P = G.P,
      S = G.S,
      E = this.e;
    if (!P) return;
    if (G.mode === 'turni') L.tick();
    const st = G.stats(),
      sc = (e, v) => {
        e.style.transform = `scaleX(${clamp(v)})`;
      };
    sc(E.hp, P.hp / P.max);
    sc(E.hl, P.hp / P.max);
    E.ht.textContent = `${Math.max(0, Math.ceil(P.hp))} / ${P.max}`;
    sc(E.v, P.pm / st.pm);
    sc(E.x, S.xp / G.xpNeed());
    if (this.dirty) {
      this.dirty = 0;
      E.n.innerHTML = `${esc(P.n)} <span>Liv. ${S.lvl}</span>${S.pts || S.sp ? '<kbd>K</kbd>' : ''}${G.migliori().length ? '<kbd title="Nello zaino c’è di meglio">I Zaino</kbd>' : ''}`;
      E.im.src = `img/${(G.festa && NOZZE[P.h]) || P.h}.jpg`;
      E.io.classList.toggle('solo', !this.puoCapo());
      E.io.classList.toggle('nuovo', !S.flags.t_guida);
      const meg = G.migliori().length;
      E.mn.classList.toggle('punti', S.pts + S.sp > 0 || meg > 0);
      E.sig.innerHTML = `${STORY.sigilliHTML()}${S.tavola > 0 ? `<i class="tav" title="La squadra è in concentrazione">${svg('concentra')}${Math.ceil(S.tavola / 60)} min</i>` : ''}`;
      E.ab.innerHTML = `<button class="ab po" title="Pozione (R)">${svg('pot')}<b><kbd>R</kbd> ×${S.pot}</b></button>`;
      tocca(q('.po', E.ab), () => G.potion());
      E.c.innerHTML = '';
      this.cmp = G.compagni().map((e, i) => {
        const b = $(`<button class="cp"><img src="img/${e.h}.jpg" alt="" onerror="this.remove()"><span>${esc(e.n)}${i === 0 && !e.ally ? ' <kbd>T</kbd>' : ''}</span><div class="bar"><i></i></div></button>`, E.c);
        tocca(b, () => G.cambia(e.h));
        return [e, q('i', b), b];
      });
    }
    const cs = !!P.cav || (sella(G) && !(G.fight > 0));
    if (cs !== this.cs) document.body.classList.toggle('puosella', (this.cs = cs));
    if (!!P.cav !== this.insella) document.body.classList.toggle('insella', (this.insella = !!P.cav));
    for (const [e, i, b] of this.cmp) {
      sc(i, e.st === 'die' ? 0 : e.hp / e.max);
      b.classList.toggle('ko', e.st === 'die');
    }
    const c = G.cur;
    E.pr.hidden = !c || G.mode !== 'play';
    if (c && E.prT !== c.label) {
      E.pr.innerHTML = `<kbd>E</kbd>${esc(c.label)}`;
      E.prT = c.label;
    }
    for (const n of this.nums) {
      n.t += dt;
      const s = this.proj(n.p);
      n.d.style.transform = `translate(${n.su < 70 ? clamp(s.x, 46, innerWidth - 46) : s.x + n.x * n.t}px,${s.y + n.fila - n.su * n.t}px) translate(-50%,-50%) scale(${n.t < 0.1 ? 0.6 + n.t * 6 : 1.2 - n.t * 0.25})`;
      n.d.style.opacity = s.v ? clamp(2.4 - n.t * 2.4) : 0;
    }
    this.nums = this.nums.filter(n => {
      if (n.t > 1) {
        n.d.remove();
        return false;
      }
      return true;
    });
    const l = G.foes()
      .filter(e => !e.boss && !e.nascosto && (e.hp < e.max || e.elite))
      .map(e => [e.p.distanceTo(P.p), e])
      .filter(a => a[0] < 20)
      .sort((a, b) => a[0] - b[0]);
    this.bars.forEach((b, i) => {
      const e = l[i]?.[1];
      if (!e || G.mode !== 'play') {
        b.b.hidden = true;
        return;
      }
      const s = this.proj(V.set(e.p.x, e.p.y + 2.05 * (e.D.m.kind && e.D.m.kind !== 'wolf' ? 0.85 : 1) * (e.D.m.h || 1) * (e.elite ? 1.35 : 1) + 0.15, e.p.z));
      b.b.hidden = !s.v;
      b.b.style.transform = `translate(${s.x - 37}px,${s.y - 20}px)`;
      sc(b.i, e.hp / e.max);
      const t = e.elite ? e.n : '';
      if (b.t !== t) b.s.textContent = b.t = t;
    });
    if (G.hasT) {
      const s = this.proj(G.target),
        d = Math.round(Math.hypot(G.target.x - P.p.x, G.target.z - P.p.z));
      let x = s.x,
        y = s.y - 16;
      if (!s.v) {
        x = innerWidth - x;
        y = altezzaUI() * 0.8;
      }
      x = clamp(x, 60, innerWidth - 60);
      y = clamp(y, 90, altezzaUI() - 130);
      E.wp.hidden = d < 6;
      E.wp.style.transform = `translate(${x}px,${y}px)`;
      if (E.wd !== d) E.wp.textContent = (E.wd = d) + ' passi';
    } else E.wp.hidden = true;
    this.mt = (this.mt || 0) - dt;
    if (this.mt < 0) {
      this.mt = 0.1;
      this.mini();
      const o = STORY.objective(),
        t = (o?.t || '') + '|' + (o?.d || '');
      if (t !== this.ot) {
        this.ot = t;
        E.mt.textContent = o?.t || '';
        E.mp.textContent = o?.d || '';
      }
    }
  },
  mini() {
    const x = this.e.mc,
      P = G.P,
      W = G.world,
      k = W.carta ? 1.25 : 2.6;
    x.clearRect(0, 0, 264, 264);
    x.save();
    x.beginPath();
    x.arc(132, 132, 128, 0, 7);
    x.clip();
    x.translate(132, 132);
    x.rotate(G.yaw);
    x.scale(k, k);
    x.translate(-P.p.x, -P.p.z);
    if (W.carta) {
      x.fillStyle = '#26303c';
      x.fillRect(P.p.x - 200, P.p.z - 200, 400, 400);
      x.drawImage(W.carta.c, W.carta.x, W.carta.z, W.carta.w, W.carta.h);
    } else
    for (const [c, w] of [
      ['#0b0607', 1.6],
      ['#b79f76', 0],
    ]) {
      x.fillStyle = x.strokeStyle = c;
      x.lineCap = 'round';
      for (const s of W.shapes) {
        x.beginPath();
        if (s.length < 5) {
          x.arc(s[0], s[1], s[2] + w, 0, 7);
          x.fill();
        } else {
          x.lineWidth = (s[4] + w) * 2;
          x.moveTo(s[0], s[1]);
          x.lineTo(s[2], s[3]);
          x.stroke();
        }
      }
    }
    const dot = (a, b, c, r) => {
      x.fillStyle = c;
      x.beginPath();
      x.arc(a, b, r, 0, 7);
      x.fill();
    };
    const g = 2.6 / k;
    for (const i of G.inter) if (!i.segue && (!i.show || i.show())) dot(i.e ? i.e.p.x : i.x, i.e ? i.e.p.z : i.z, i.e ? '#2f6a9a' : '#6a4a2a', 1.5 * g);
    if (W.carta) for (const [a, b] of segni()) dot(a, b, '#3a1c14', 7), dot(a, b, '#fff4d0', 5);
    for (const e of G.foes()) if (!e.nascosto && e.p.distanceTo(P.p) < 55 * g) dot(e.p.x, e.p.z, '#b02a1e', (e.boss ? 3.4 : 1.7) * g);
    if (G.hasT) {
      let dx = G.target.x - P.p.x,
        dz = G.target.z - P.p.z;
      const d = Math.hypot(dx, dz),
        m = Math.min(1, (46 * g) / d);
      dot(P.p.x + dx * m, P.p.z + dz * m, '#8e2f1e', 3.6 * g);
      dot(P.p.x + dx * m, P.p.z + dz * m, '#ffd76a', 2.4 * g);
    }
    x.restore();
    x.save();
    x.translate(132, 132);
    x.rotate(G.yaw - P.yaw + Math.PI);
    x.fillStyle = '#fff';
    x.strokeStyle = '#1a1012';
    x.lineWidth = 3;
    x.beginPath();
    x.moveTo(0, -13);
    x.lineTo(9, 10);
    x.lineTo(0, 5);
    x.lineTo(-9, 10);
    x.closePath();
    x.stroke();
    x.fill();
    x.restore();
  },

  /* ---------- Dialoghi ---------- */
  key(k, e) {
    if (this.adv && ['KeyE', 'Space', 'Enter'].includes(k)) {
      if (document.activeElement?.closest?.('.op') && k !== 'KeyE') return;
      e.preventDefault();
      this.adv();
      return;
    }
    if (this.opts && /^Digit[1-9]$/.test(k)) {
      this.opts[+k[5] - 1]?.click();
      return;
    }
    if (G.mode === 'turni' && !this.open) return L.key(k, e);
    if (this.titolo && this.open && k === 'Escape') return this.closeAll();
    if (this.dl || !G.S || G.mode === 'title' || G.mode === 'cine' || G.mode === 'load' || G.mode === 'dead') {
      if (k === 'Escape') this.skip?.();
      return;
    }
    const m = { KeyC: 'squadra', KeyI: 'zaino', KeyK: 'talenti', KeyJ: 'diario', KeyM: 'mappa', Escape: 'menu' }[k];
    if (!m || (G.mode === 'turni' && m !== 'menu')) return;
    if (this.open) {
      const o = this.open;
      q('.x', this.pn).click();
      if (o === m || k === 'Escape') return;
    }
    this.panel(m);
  },
  // e: chi parla; f riceve { say, ask }. Le scene della trama tengono aperto il dialogo per tutta la loro durata.
  async talk(e, f) {
    if (G.mode === 'talk') return;
    this.apri(e);
    if (e) {
      const P = G.P;
      P.yaw = Math.atan2(e.p.x - P.p.x, e.p.z - P.p.z);
      if (P.st !== 'die') P.st = 'idle';
      if (!e.st0 && !e.fisso) e.yaw = P.yaw + Math.PI;
    }
    try {
      await f(D);
    } finally {
      this.endTalk();
      if (G.mode === 'talk') G.mode = 'play';
      G.save(true);
    }
  },
  apri(e = null) {
    G.mode = 'talk';
    G.talkE = e;
    document.exitPointerLock?.();
    this.hudE.classList.add('off');
    this.bn?.remove();
    this.dl?.remove();
    this.dl = $('<div class="dlg"></div>');
  },
  endTalk() {
    this.dl?.remove();
    this.dl = null;
    this.adv = this.opts = null;
    this.speaking = false;
    G.talkE = null;
    G.wide = null;
    G.camT = null;
    this.hudE.classList.remove('off');
    this.dirty = 1;
  },
  line(who, text) {
    const c = { ...STORY.cast(who) };
    if (NOZZE[c.img] && /^(sposo|sposa|festa_)/.test(G.P?.rig?.o?.mod || '')) c.img = NOZZE[c.img];
    this.dl.classList.toggle('nar', !who);
    this.dl.innerHTML = `${c.img ? `<img src="img/${c.img}.jpg" alt="" onerror="this.remove()">` : ''}<div class="bx">${who ? `<h3>${esc(c.n)}${c.t ? `<small>${esc(c.t)}</small>` : ''}</h3>` : ''}<p></p><div class="go">Continua</div></div>`;
    const p = q('p', this.dl),
      sp = STORY.actor(who);
    if (sp) G.talkE = sp;
    else if (G.wide) G.talkE = null;
    return new Promise(r => {
      let i = 0;
      this.speaking = true;
      const end = () => {
          clearInterval(iv);
          p.textContent = text;
          i = text.length;
          this.speaking = false;
        },
        iv = setInterval(() => {
          i += 2;
          if (i >= text.length) return end();
          p.textContent = text.slice(0, i);
        }, 22);
      this.adv = () => {
        if (i < text.length) end();
        else {
          this.adv = null;
          snd.sfx('ui');
          r();
        }
      };
      this.dl.onclick = () => this.adv?.();
      G.onLine?.(who, text);
      if (G.fast) {
        end();
        setTimeout(() => this.adv?.(), 0);
      }
    });
  },
  // nero: stacco tra una scena e l'altra
  async nero(on) {
    this.bk ||= $('<div class="fade"></div>');
    R.append(this.bk);
    this.bk.style.opacity = on ? 1 : 0;
    await sleep(G.fast ? 1 : 520);
  },
  cutin(h, t, s) {
    const e = $(`<div class="cut" style="--c:${HEROES[h].c}"><img src="img/${h}.jpg" alt="" onerror="this.remove()"><div><h2>${esc(t)}</h2><p>${esc(s)}</p></div></div>`);
    setTimeout(() => e.remove(), 1500 / (G.B ? G.set.vel || 1 : 1));
  },
  choose(o) {
    let b = q('.bx', this.dl);
    if (!b) {
      this.dl.innerHTML = '<div class="bx"></div>';
      b = q('.bx', this.dl);
    }
    q('.go', b)?.remove();
    const w = $('<div class="op"></div>', b);
    return new Promise(r => {
      this.opts = o.map((t, i) => {
        const e = $(`<button>${i + 1}. ${esc(Array.isArray(t) ? t[0] : t)}${Array.isArray(t) ? ` <em>${esc(t[1])}</em>` : ''}</button>`, w);
        e.onclick = v => {
          v.stopPropagation();
          this.opts = null;
          w.remove();
          snd.sfx('ui');
          r(i);
        };
        return e;
      });
      if (G.fast) {
        const n = G.pickOpt?.(o) ?? 0;
        setTimeout(() => this.opts?.[n]?.click(), 0);
      }
    });
  },
  /* ---------- Pannelli ---------- */
  // si e' saliti di livello: i punti si spendono subito, senza andarli a cercare nel menu
  cresci() {
    const S = G.S,
      da = S.cresce;
    S.cresce = 0;
    if (!this.spendibili()) return false;
    this.liv = { da: Math.min(da, S.lvl) };
    snd.sfx('lvl');
    this.panel('talenti');
    return true;
  },
  // punti che si possono davvero usare: le arti e le tecniche hanno un massimo
  spendibili() {
    const S = G.S,
      posto = Object.entries(PASSIVE).some(([k, p]) => (S.sk[k] || 0) < p[2]) || S.party.some(h => HEROES[h].ab.some(a => G.rank(h, a) && G.rank(h, a) < 4));
    return S.pts + (posto ? S.sp : 0);
  },
  closeAll() {
    if (this.liv) {
      this.liv = null;
      for (const c of G.compagni()) {
        const m = G.stats(c.h).hp;
        if (c.st !== 'die') c.hp += Math.max(0, m - c.max);
        c.max = m;
      }
      G.save(true);
    }
    this.pn?.remove();
    this.pn = null;
    this.open = null;
    this.pause = false;
    this.dirty = 1;
  },
  shell(id, title, body, tabs = true) {
    // chi preme +1 due volte di fila deve ritrovare il pulsante dov'era
    const su = this.open === id ? q('.bd', this.pn).scrollTop : 0,
      fu = this.open === id && this.pn.contains(document.activeElement) ? document.activeElement : null;
    this.pn?.remove();
    this.open = id;
    if (G.mode === 'turni') tabs = false;
    this.pause = G.mode === 'play' || G.mode === 'turni' || (G.mode === 'talk' && !G.regia);
    document.exitPointerLock?.();
    const T = [
      ['squadra', 'Squadra'],
      ['zaino', 'Zaino'],
      ['talenti', 'Arti'],
      ['diario', 'Diario'],
      ['mappa', 'Mappa'],
      ['mezzi', 'Mezzi'],
      ['menu', 'Menu'],
    ];
    this.pn = $(
      `<div class="scr"><section class="pan"><header><h2>${title}</h2>${tabs ? `<nav>${T.map(t => `<button class="tab ${t[0] === id ? 'on' : ''}${(t[0] === 'zaino' && G.S && G.migliori().length) || (t[0] === 'talenti' && G.S && this.spendibili() > 0) ? ' nb' : ''}" data-t="${t[0]}">${t[1]}</button>`).join('')}</nav>` : ''}<button class="x" aria-label="Chiudi">✕</button></header><div class="bd">${body}</div></section></div>`,
    );
    this.pn.querySelectorAll('[data-t]').forEach(
      b =>
        (b.onclick = () => {
          snd.sfx('ui');
          this.panel(b.dataset.t);
        }),
    );
    q('.x', this.pn).onclick = () => {
      this.closeAll();
      this.onClose?.();
      this.onClose = null;
    };
    const bd = q('.bd', this.pn);
    bd.scrollTop = su;
    for (const k of ['at', 'sk', 'ab', 'h']) if (fu?.dataset[k]) q(`[data-${k}="${fu.dataset[k]}"]`, bd)?.focus({ preventScroll: true });
    return bd;
  },
  on(b, a, f) {
    b.querySelectorAll(`[data-${a}]`).forEach(
      e =>
        (e.onclick = () => {
          snd.sfx('ui');
          f(e.dataset[a], e);
        }),
    );
  },
  // il disegno del pezzo nel colore della sua rarita'
  pezzo(i) {
    return `<div class="ic pz" style="--c:${RAR[i.rar][1]}">${svg(i.slot)}</div>`;
  },
  // le voci di un pezzo, con la differenza da quello indossato
  cambi(i, e = G.S.eq[i.slot]) {
    return `<span class="vs">${confronto(i, e)
      .map(([n, v, d, u]) => `<span>${parseFloat(v) ? v + ' ' : ''}${n}${d ? ` <b class="${d > 0 ? 'piu' : 'meno'}">${d > 0 ? '▲' : '▼'}${Math.abs(d)}${u}</b>` : ''}</span>`)
      .join('')}</span>`;
  },
  // appena c'e' calma: tutto quello che si e' appena trovato, e i pezzi si indossano da qui
  raccolto() {
    const S = G.S,
      L = (G.trovati || []).filter(e => e.S === S && (!e.i || S.inv.includes(e.i)));
    G.trovati = [];
    if (!L.length) return false;
    this.tr = L;
    snd.sfx('quest');
    this.panel('trovato');
    return true;
  },
  riga(i, act) {
    return `<article class="tro" style="--c:${RAR[i.rar][1]}">${this.pezzo(i)}<div><b>${esc(i.name)}</b>${this.cambi(i)}</div>${act}</article>`;
  },
  panel(id) {
    const S = G.S;
    if (!S && id !== 'opzioni') return;
    const st = S && G.stats();
    switch (id) {
      case 'squadra': {
        const io = this.sq && S.party.includes(this.sq) ? this.sq : S.who,
          H = HEROES[io],
          t = G.stats(io),
          camp = h => (h === S.who ? 'Guida' : S.team.includes(h) ? 'In campo' : 'In attesa'),
          // Ste e Mirk al PC: si vedono, ma non si possono scegliere
          via = S.via?.h || [];
        const b = this.shell(
          id,
          'Squadra',
          `<div class="two"><div><p class="muted">Tu guidi un eroe, altri tre lo seguono: in battaglia siete in quattro. Chi resta in attesa può entrare con il comando Cambio. ${alTocco() ? 'Tocca il ritratto grande in alto a sinistra' : 'Premi G'} per scegliere chi guida.</p>${ORDER.filter(h => S.party.includes(h))
            .map(h => `<button class="er ${h === io ? 'on' : ''}" data-h="${h}"><img src="img/${h}.jpg" alt="" onerror="this.style.visibility='hidden'"><b>${HEROES[h].n}</b><small>${HEROES[h].t}</small><em>${camp(h)}</em></button>`)
            .join('')}${via.map(h => `<button class="er" disabled><img src="img/${h}.jpg" alt="" onerror="this.style.visibility='hidden'"><b>${HEROES[h].n}</b><small>Sta tracciando la mappa alle Officine Scavello</small><em>Al PC</em></button>`).join('')}</div><div><h3>${H.n}, ${H.t.toLowerCase()}</h3><p>${H.d}</p><div class="kv" style="margin-top:8px"><b>${t.hp}</b><span>punti vita</span><b>${Math.round(t.dmg * t.base)}</b><span>danno base</span><b>${t.crit.toFixed(0)}%</b><span>colpo critico</span></div><h3>${nomeArma(io, grado(S, io))}</h3><p>${effetto(io, grado(S, io))}. ${prossimo(S, io, '') ? 'L’armaiolo di un paese può farne una migliore.' : ARMERIA[io].fin[1]}</p>${finale(S, io) ? `<div class="it">${this.ic('finale')}<div><b>${finale(S, io)[1]}</b><small>${finale(S, io)[2]} Una volta per battaglia, senza PM.</small></div></div>` : ''}<h3>Arti</h3>${H.ab
            .map(a => `<div class="it">${this.ic(a[0])}<div><b>${a[1]}${G.rank(io, a) ? '' : `, dal livello ${a[4]}`}</b><small>${a[3]}</small></div></div>`)
            .join('')}<h3>Tutto per tutto: ${MODI[io].n}</h3><p class="muted">Con un terzo della vita o meno, fino alla fine. Oppure dopo un turno di ${CONCENTRA[0]}, per ${DURATA} turni.</p>${MODI[io].arti.map(a => `<div class="it">${this.ic('lim')}<div><b>${a[1]}</b><small>${a[2]}</small></div></div>`).join('')}<p style="margin-top:12px"><button class="btn s" data-g="${io}" ${io === S.who ? 'disabled' : ''}>Guida ${H.n}</button> <button class="btn s" data-f="${io}" ${io === S.who ? 'disabled' : ''}>${S.team.includes(io) ? 'Lascia riposare' : 'Porta in campo'}</button></p></div></div>`,
        );
        this.on(b, 'h', h => {
          this.sq = h;
          this.panel(id);
        });
        this.on(b, 'g', h => {
          G.guida(h);
          this.panel(id);
        });
        this.on(b, 'f', h => {
          G.schiera(h);
          this.panel(id);
        });
        break;
      }
      case 'capo': {
        const via = S.via?.h || [],
          dove = h => (h === S.who ? 'Guida' : S.team.includes(h) ? 'In campo' : 'In attesa');
        const b = this.shell(
          id,
          'Chi guida?',
          `<p class="muted">${S.party.some(h => dove(h) === 'In attesa') ? 'Chi è in attesa entra al posto di chi guida adesso.' : 'Gli altri lo seguono.'}</p><div class="capi">${ORDER.filter(h => S.party.includes(h) || via.includes(h))
            .map(h => `<button class="er ${h === S.who ? 'on' : ''}" data-h="${h}" ${via.includes(h) ? 'disabled' : ''}><img src="img/${h}.jpg" alt=""><b>${HEROES[h].n}</b><small>${HEROES[h].t}</small><em>${via.includes(h) ? 'Al PC' : dove(h)}</em></button>`)
            .join('')}</div>`,
          false,
        );
        this.pn.firstChild.classList.add('stretto');
        this.on(b, 'h', h => {
          S.flags.t_guida = 1;
          this.closeAll();
          if (!G.guida(h)) return;
          snd.sfx('cambio');
          G.fx.emit(G.P.p.x, G.P.p.y + 1, G.P.p.z, HEROES[h].c, { n: 26, sp: 3, up: 2, life: 0.7, g: 0 });
          this.toast(`Ora guida ${HEROES[h].n}`);
        });
        q('.er.on', b)?.focus({ preventScroll: true });
        break;
      }
      case 'trovato': {
        const io = S.party.length < 2,
          P = this.tr.filter(e => e.i),
          su = e => S.eq[e.i.slot] === e.i,
          meglio = e => !su(e) && pregio(e.i) > pregio(S.eq[e.i.slot]),
          resta = P.some(meglio);
        const b = this.shell(
          id,
          io ? 'Hai trovato' : 'Avete trovato',
          `${P.map((e, n) => {
            const i = e.i,
              v = S.eq[i.slot];
            return `<article class="tro ${su(e) ? 'fatto' : ''}" style="--c:${RAR[i.rar][1]}">${this.pezzo(i)}<div><small>${POSTO[i.slot]}, ${RAR[i.rar][0].toLowerCase()}</small><b>${esc(i.name)}</b>${su(e) ? `<span class="vs"><span>${esc(statLine(i))}</span></span>` : this.cambi(i)}<small>${su(e) ? 'Indossato: vale per tutta la squadra.' : v ? `Adesso indossate: ${esc(v.name)}` : 'Per ora qui non indossate niente.'}</small></div>${su(e) ? '<em>✓ Indossato</em>' : `<button class="btn ${meglio(e) ? 'on' : ''}" data-in="${n}">${meglio(e) ? 'Indossa' : 'Indossa lo stesso'}</button>`}</article>`;
          }).join('')}${this.tr
            .filter(e => !e.i)
            .map(e => `<article class="tro" style="--c:${e.c}"><div class="ic pz" style="--c:${e.c}">${svg(e.ic || 'sacca')}</div><div><small>${e.t}</small><b>${esc(e.n)}</b><small>${esc(e.d)}</small></div></article>`)
            .join('')}`,
          false,
        );
        this.pn.firstChild.classList.add('stretto');
        const f = $(`<footer class="fc"><span>${P.length ? (resta ? 'Quello che non indossate resta nello zaino' : 'Il resto è nello zaino') : this.tr.every(e => e.ic) ? 'La cambiate quando volete dal menu, in Mezzi e cavalcature' : 'Tutto nello zaino'}</span><button class="btn ${resta ? '' : 'on'}">${resta ? 'Più tardi' : 'Avanti'}</button></footer>`, q('.pan', this.pn));
        q('button', f).onclick = () => {
          snd.sfx('ui');
          q('.x', this.pn).click();
        };
        (q('.btn.on', b) || q('button', f)).focus({ preventScroll: true });
        this.on(b, 'in', n => {
          G.equip(P[+n].i);
          this.panel(id);
        });
        break;
      }
      case 'zaino': {
        const M = G.migliori(),
          sc = Object.entries(OGG).filter(([k]) => S.items[k] > 0),
          // un posto per volta: prima quello che si indossa, sotto le alternative, dalla migliore
          posto = k => {
            const e = S.eq[k],
              L = S.inv.filter(i => i.slot === k).sort((x, y) => pregio(y) - pregio(x));
            // cappello e marsupio: il posto compare quando c'e' che cosa metterci
            if (!e && !L.length && !['arma', 'armatura', 'amuleto'].includes(k)) return '';
            return `<section class="po"><h3>${POSTO[k]}</h3>${e ? `<article class="tro ora" style="--c:${RAR[e.rar][1]}">${this.pezzo(e)}<div><b>${esc(e.name)}</b><small><strong>✓ Indossato</strong> ${RAR[e.rar][0]}, ${esc(statLine(e))}</small></div><button class="btn s" data-tg="${k}" aria-label="Togli ${esc(e.name)}">Togli</button></article>` : `<p class="muted">Non indossate niente.</p>`}${L.map(i => {
              const su = pregio(i) > pregio(e);
              return `<article class="tro" style="--c:${RAR[i.rar][1]}">${this.pezzo(i)}<div><b>${esc(i.name)}${i.nuovo ? ' <kbd>Nuovo</kbd>' : ''}</b>${this.cambi(i)}</div><button class="btn s ${su ? 'on' : ''}" data-eq="${S.inv.indexOf(i)}">Indossa</button></article>`;
            }).join('')}</section>`;
          };
        const b = this.shell(
          id,
          'Zaino',
          `<div class="meg ${M.length ? 'si' : ''}"><p>${M.length ? `<b>Nello zaino c’è di meglio</b>${M.map(i => esc(i.name)).join(', ')}` : '<b>State indossando il meglio</b>Tempra, armatura e amuleto valgono per tutta la squadra.'}</p>${M.length ? '<button class="btn on" data-meg="1">Indossa il meglio</button>' : ''}</div><div class="two"><div>${Object.keys(POSTO).map(posto).join('')}${S.inv.length ? '' : '<p class="muted" style="margin-top:10px">Nello zaino non c’è altro da indossare. I forzieri, le missioni e i nemici lasciano equipaggiamento.</p>'}</div><div>${sc.length ? '<h3>Scorte</h3>' : ''}${sc.map(([k, o]) => `<div class="it"><i style="background:${o.c}"></i><div><b>${o.n}${S.items[k] > 1 ? ` ×${S.items[k]}` : ''}</b><small>${o.d}</small></div>${o.uso ? `<button class="btn s" data-og="${k}">Usa</button>` : ''}</div>`).join('')}<h3>Materiali${cuori(S) > 0 ? `, ${cuori(S)} ${cuori(S) > 1 ? 'Cuori' : 'Cuore'} d’Ora` : ''}</h3>${this.resti()}<p class="muted">Gli armaioli dei paesi ci forgiano le armi di ognuno.</p><h3>Squadra, livello ${S.lvl}</h3><p class="muted">Qui sotto i valori di ${esc(G.P.n)}.</p><div class="kv"><b>${money(S.oro)}</b><span>nella borsa</span><b>${S.pot}</b><span>pozioni</span><b>${st.hp}</b><span>punti vita</span><b>${Math.round(st.dmg * st.base)}</b><span>danno base</span><b>${st.arm}</b><span>armatura</span><b>${st.crit.toFixed(0)}%</b><span>colpo critico</span></div></div></div>`,
        );
        // visto una volta, non e' piu' nuovo
        for (const i of S.inv) delete i.nuovo;
        this.on(b, 'meg', () => {
          for (const i of M) G.equip(i);
          this.panel(id);
        });
        this.on(b, 'og', k => {
          G.oggetto(k);
          this.panel(id);
        });
        this.on(b, 'tg', k => {
          G.togli(k);
          this.panel(id);
        });
        this.on(b, 'eq', n => {
          G.equip(S.inv[+n]);
          this.panel(id);
        });
        break;
      }
      case 'talenti': {
        const io = this.sq && S.party.includes(this.sq) ? this.sq : S.who,
          A = HEROES[io].ab,
          liv = this.liv,
          nuove = liv ? S.party.flatMap(h => HEROES[h].ab.filter(x => x[4] > liv.da && x[4] <= S.lvl).map(x => `<b>${x[1]}</b> (${HEROES[h].n})`)) : [],
          b = this.shell(
            id,
            liv ? `Livello ${S.lvl}!` : 'Arti',
            `${liv ? `<p class="su">Scegliete come crescere. I punti valgono per tutta la squadra.${nuove.length ? `<br>Arti nuove: ${nuove.join(', ')}.` : ''}</p>` : ''}<div class="two"><div><h3>Attributi${S.pts ? `, ${S.pts} punt${S.pts > 1 ? 'i' : 'o'} da spendere` : ''}</h3>${Object.entries(ATTR)
              .map(([k, a]) => `<div class="it"><div><b>${a[0]} ${S.attr[k]}</b><small>${a[1]}</small></div><button class="btn s" data-at="${k}" ${S.pts ? '' : 'disabled'} aria-label="Aumenta ${a[0]}">+1</button></div>`)
              .join('')}<h3>Tecniche della squadra</h3>${Object.entries(PASSIVE)
              .map(([k, p]) => `<div class="it"><div><b>${p[0]} ${S.sk[k] || 0}/${p[2]}</b><small>${p[1]}</small></div><button class="btn s" data-sk="${k}" ${S.sp && (S.sk[k] || 0) < p[2] ? '' : 'disabled'}>Impara</button></div>`)
              .join('')}</div><div><h3>Arti${S.sp ? `, ${S.sp} punt${S.sp > 1 ? 'i' : 'o'} da spendere` : ''}</h3><p>${ORDER.filter(h => S.party.includes(h))
              .map(h => `<button class="tab ${h === io ? 'on' : ''}" data-h="${h}">${HEROES[h].n}</button>`)
              .join('')}</p>${A.map(a => {
              const r = G.rank(io, a);
              return `<div class="it">${this.ic(a[0])}<div><b>${a[1]}${r ? `, grado ${r}` : ''}</b><small>${a[3]} Costa ${a[2]} PM.${r ? '' : ` Si impara al livello ${a[4]}.`}</small></div><button class="btn s" data-ab="${a[0]}" ${S.sp && r && r < 4 ? '' : 'disabled'}>Migliora</button></div>`;
            }).join('')}</div></div>`,
            !liv,
          );
        if (liv) {
          const n = this.spendibili(),
            f = $(`<footer class="fc"><span>${n ? `Attributi <b>${S.pts}</b> Arti e tecniche <b>${n - S.pts}</b>` : 'Punti spesi tutti'}</span><button class="btn ${n ? '' : 'on'}">${n ? 'Più tardi' : 'Avanti'}</button></footer>`, q('.pan', this.pn));
          q('button', f).onclick = () => {
            snd.sfx('ui');
            q('.x', this.pn).click();
          };
        }
        this.on(b, 'h', h => {
          this.sq = h;
          this.panel(id);
        });
        this.on(b, 'at', k => {
          S.attr[k]++;
          S.pts--;
          this.panel(id);
        });
        this.on(b, 'sk', k => {
          S.sk[k] = (S.sk[k] || 0) + 1;
          S.sp--;
          this.panel(id);
        });
        this.on(b, 'ab', k => {
          const n = io + '.' + k;
          S.sk[n] = (S.sk[n] || 1) + 1;
          S.sp--;
          this.panel(id);
        });
        break;
      }
      case 'diario': {
        this.shell(id, 'Diario', STORY.journal());
        break;
      }
      case 'mappa':
        this.travel(false);
        break;
      case 'mezzi': {
        const L = disponibili(G),
          b = this.shell(
            id,
            'Mezzi e cavalcature',
            `<p class="muted">${alTocco() ? 'Il pulsante con la sella fa montare e smontare' : 'V per montare e smontare'} sull’ultimo mezzo scelto. Si combatte a piedi, ma chi viene travolto comincia la battaglia già ammaccato.</p>${Object.entries(MEZZI)
              .map(([k, m]) => {
                const ho = L.includes(k),
                  su = G.P?.cav?.k === k;
                return `<div class="mz ${ho || m.acqua ? '' : 'no'}">${svg(m.acqua ? 'barca' : k)}<div><b>${m.n}</b><small>${ho || m.acqua ? (alTocco() ? m.d.replace('Spazio per', 'Capriola per') : m.d) : m.come + '.'}</small><i><u style="width:${Math.round((m.v * Math.max(m.su, m.fuori)) / 0.2)}%"></u></i></div>${m.acqua ? '' : `<button class="btn s" data-mz="${k}" ${ho && (su || sella(G) || (G.P?.cav && G.P.cav.k !== 'barca')) ? '' : 'disabled'}>${su ? 'Scendi' : 'In sella'}</button>`}</div>`;
              })
              .join('')}`,
          );
        this.on(b, 'mz', k => {
          this.closeAll();
          if (G.P.cav?.k === k) smontate(G);
          else monta(G, k);
        });
        break;
      }
      case 'menu': {
        const b = this.shell(
          id,
          'Menu',
          `<div class="two"><div class="menu2" style="display:grid;gap:8px"><button class="btn" data-m="riprendi">Riprendi</button><button class="btn" data-m="salva">Salva la partita</button><button class="btn" data-m="opzioni">Opzioni</button><button class="btn" data-m="codice">Codice di salvataggio</button><button class="btn" data-m="titolo">Torna al titolo</button><div class="ex"></div></div><div><h3>Comandi</h3><div class="kv${alTocco() ? ' toc' : ''}">${alTocco() ? DITA : TASTI}</div></div></div>`,
        );
        this.on(b, 'm', m => {
          if (m === 'riprendi') this.closeAll();
          if (m === 'salva') {
            G.save();
          }
          if (m === 'opzioni') this.panel('opzioni');
          if (m === 'titolo') {
            G.save(true);
            this.closeAll();
            this.title();
          }
          if (m === 'codice') {
            q('.ex', b).innerHTML =
              '<p class="muted">Copia questo codice per riprendere la partita su un altro dispositivo.</p><textarea id="code" readonly></textarea><button class="btn s">Copia</button>';
            q('#code', b).value = G.code();
            q('.ex button', b).onclick = e => {
              q('#code', b).select();
              navigator.clipboard?.writeText(q('#code', b).value).then(
                () => {
                  e.target.textContent = 'Copiato';
                },
                () => {},
              );
            };
          }
        });
        break;
      }
      case 'opzioni': {
        const s = G.set,
          // quella piu' vicina allo zoom di adesso
          vista = () => VISTE.reduce((m, d, i) => (Math.abs(d - s.dist) < Math.abs(VISTE[m] - s.dist) ? i : m), 0),
          b = this.shell(
            id,
            'Opzioni',
            `<div class="opt"><label>Musica<input id="om" type="range" min="0" max="1" step=".05" value="${s.m}"></label><label>Effetti<input id="os" type="range" min="0" max="1" step=".05" value="${s.s}"></label><label>Sensibilità telecamera<input id="oc" type="range" min=".3" max="2.5" step=".1" value="${s.sens}"></label><label>Inverti asse verticale<span><button class="btn s" id="oi">${s.inv ? 'Sì' : 'No'}</button></span></label><label>Qualità grafica<span>${['Bassa', 'Media', 'Alta'].map((t, i) => `<button class="btn s ${s.q === i ? 'on' : ''}" aria-pressed="${s.q === i}" data-q="${i}">${t}</button> `).join('')}</span></label><label>Inquadratura<span>${['Vicina', 'Media', 'Lontana'].map((t, i) => `<button class="btn s ${vista() === i ? 'on' : ''}" aria-pressed="${vista() === i}" data-v="${i}">${t}</button> `).join('')}</span></label></div>`,
            false,
          );
        for (const [i, k] of [
          ['om', 'm'],
          ['os', 's'],
          ['oc', 'sens'],
        ])
          q('#' + i, b).oninput = e => {
            s[k] = +e.target.value;
            G.applySet0();
          };
        q('#oi', b).onclick = e => {
          s.inv = !s.inv;
          e.target.textContent = s.inv ? 'Sì' : 'No';
          G.applySet0();
        };
        this.on(b, 'v', v => {
          G.zoom(VISTE[+v]);
          b.querySelectorAll('[data-v]').forEach(e => {
            e.classList.toggle('on', e.dataset.v === v);
            e.setAttribute('aria-pressed', e.dataset.v === v);
          });
        });
        this.on(b, 'q', v => {
          s.q = +v;
          G.applySet();
          b.querySelectorAll('[data-q]').forEach(e => {
            e.classList.toggle('on', +e.dataset.q === s.q);
            e.setAttribute('aria-pressed', +e.dataset.q === s.q);
          });
        });
        break;
      }
    }
  },
  travel(go) {
    if (G.festa) return this.toast('La festa è qui! La strada può aspettare.');
    const S = G.S,
      F = S.flags,
      carro = go;
    // con la mappa di Ste e Mirk il Bisonte arriva dovunque
    go ||= !!F.mappa_ok && G.mode === 'play' && !(G.fight > 0) && !G.bossE;
    const b = this.shell(
      carro ? 'viaggio' : 'mappa',
      go ? 'Dove si va?' : 'La provincia',
      `<div class="world">${STORY.mappaSVG()}${Object.entries(STORY.luoghi)
        .map(([k, p]) => {
          const m = STORY.puoi(k),
            qui = k === paeseDi(G.zoneId);
          return `<button data-z="${k}" class="${STORY.meta() === k ? 'ok' : ''}" style="left:${p[0]}%;top:${p[1]}%" ${go && !m && !qui ? '' : 'disabled'}>${p[2]}<small>${qui ? 'Siete qui' : m || p[3](F)}</small></button>`;
        })
        .join('')}${G.zoneId === 'provincia' && G.P ? `<i class="qui" style="left:${suMappa(G.P.p.x, G.P.p.z)[0]}%;top:${suMappa(G.P.p.x, G.P.p.z)[1]}%"></i>` : ''}</div><p class="muted" style="margin-top:8px">${carro && !F.mappa_ok ? 'Il carro parte subito.' : go ? 'Toccate un paese: Vero vi porta col Bisonte.' : F.mappa_ok ? 'Finché combattete il Bisonte non parte.' : G.zoneId === 'provincia' ? 'Il punto rosso siete voi. Le strade portano alle porte dei paesi.' : 'Per viaggiare raggiungete il carro in piazza, o uscite a piedi dalla porta del paese.'}</p>`,
      !carro,
    );
    // su un telefono in verticale la mappa e' piu' larga dello schermo: si apre sul paese che conta
    (go && q('.world .ok', b) || q(`[data-z=${paeseDi(G.zoneId)}]`, b))?.scrollIntoView({ inline: 'center', block: 'nearest' });
    this.on(b, 'z', z => {
      this.closeAll();
      G.enter(z);
    });
  },
  shop(n) {
    const S = G.S;
    const k = 'shop' + G.zoneId;
    if (!G[k] || G[k].l !== S.lvl)
      G[k] = { l: S.lvl, it: ['arma', 'armatura', 'amuleto', 'arma', 'armatura'].map((s, i) => genItem(s, S.lvl + (i > 2 ? 1 : 0), i > 2 ? 2 : 1, G.zoneId)) };
    const it = G[k].it,
      buy = i => Math.round(i.val * 2.1),
      pp = Math.round(22 + S.lvl * 5),
      // scorte da battaglia, una alla volta
      altre = { etere: Math.round(60 + S.lvl * 12), coda_fenice: Math.round(110 + S.lvl * 22) };
    const b = this.shell(
      'bottega',
      esc(n),
      `<p>Avete <b>${money(S.oro)}</b>. Le frecce dicono che cosa cambia rispetto a quello che indossate.</p><div class="two"><div><h3>In vendita</h3><div class="it"><i style="background:#7aff9a"></i><div><b>Pozione</b><small>In battaglia, metà della vita a un compagno. In cammino, un terzo a tutti. Ne hai ${S.pot}.</small></div><button class="btn s" data-po="1" ${S.oro >= pp && S.pot < 12 ? '' : 'disabled'}>${money(pp)}</button></div>${Object.entries(altre).map(([k, c]) => `<div class="it"><i style="background:${OGG[k].c}"></i><div><b>${OGG[k].n}</b><small>${OGG[k].d} Ne hai ${S.items[k] || 0}.</small></div><button class="btn s" data-al="${k}" ${S.oro >= c && (S.items[k] || 0) < 9 ? '' : 'disabled'}>${money(c)}</button></div>`).join('')}${it.map((i, x) => this.riga(i, `<button class="btn s" data-b="${x}" ${S.oro >= buy(i) ? '' : 'disabled'}>${money(buy(i))}</button>`)).join('')}</div><div><h3>Vendi dal tuo zaino</h3>${S.inv.length ? `<button class="btn s" data-all="1">Vendi tutto il comune e il pregiato</button>` : '<p class="muted">Niente da vendere.</p>'}${S.inv.map((i, x) => this.riga(i, `<button class="btn s" data-s="${x}">${money(i.val)}</button>`)).join('')}</div></div>`,
      false,
    );
    this.on(b, 'po', () => {
      S.oro -= pp;
      S.pot++;
      snd.sfx('coin');
      this.shop(n);
    });
    this.on(b, 'al', k => {
      S.oro -= altre[k];
      S.items[k] = (S.items[k] || 0) + 1;
      snd.sfx('coin');
      this.shop(n);
    });
    this.on(b, 'b', x => {
      const i = it[x];
      S.oro -= buy(i);
      it.splice(x, 1);
      G.riponi(i);
      G.trovato({ i });
      snd.sfx('coin');
      this.shop(n);
    });
    this.on(b, 's', x => {
      S.oro += S.inv.splice(x, 1)[0].val;
      snd.sfx('coin');
      this.shop(n);
    });
    this.on(b, 'all', () => {
      for (const i of S.inv.filter(i => i.rar < 2)) S.oro += i.val;
      S.inv = S.inv.filter(i => i.rar > 1);
      snd.sfx('coin');
      this.shop(n);
    });
    return new Promise(r => {
      this.onClose = r;
      if (G.fast)
        setTimeout(() => {
          this.closeAll();
          r();
        }, 1);
    });
  },
  /* ---------- Armaiolo ---------- */
  // quello che l'arma d di un eroe da' in piu', e che cosa serve per la prossima
  forgia(n) {
    const S = G.S,
      L = ORDER.filter(h => S.party.includes(h)),
      z = G.zoneId,
      pronta = h => {
        const p = prossimo(S, h, z);
        return p && !p.no && !p.manca && S.oro >= p.oro;
      },
      io = L.includes(this.fo) ? this.fo : L.find(pronta) || S.who,
      A = ARMERIA[io],
      g = grado(S, io),
      p = prossimo(S, io, z),
      fatta = this.fatta === io;
    this.fatta = null;
    this.fo = io;
    const tinta = v => (v >= ULTIMO ? HEROES[io].c : ['#a89a88', '#8fe8a8', '#7ab8ff', '#ffd05a', '#d08aff'][v]),
      carta = (v, extra, cl = '') => `<article class="tro ${cl}" style="--c:${tinta(v)}"><div class="ic pz" style="--c:${tinta(v)}">${svg(v >= ULTIMO ? 'finale' : HEROES[io].ab[0][0])}</div><div><b>${nomeArma(io, v)}</b><small>${effetto(io, v)}</small></div>${extra}</article>`,
      serve = p ? Object.entries(p.mat).map(([k, q]) => { const ho = S.mat[k] || 0; return `<li class="${ho >= q ? 'si' : ''}"><i style="background:${MATERIALI[k][2]}"></i>${MATERIALI[k][q > 1 ? 1 : 0]} <b>${ho}/${q}</b><small>da ${MATERIALI[k][3]}</small></li>`; }).join('') + (p.cuori ? `<li class="${cuori(S) ? 'si' : ''}"><i style="background:#ffd23a"></i>Cuore d’Ora <b>${cuori(S)}/1</b><small>dai capi</small></li>` : '') : '',
      tot = p ? p.oro + p.extra : 0;
    const b = this.shell(
      'forgia',
      esc(n),
      `<p>Avete <b>${money(S.oro)}</b>${cuori(S) > 0 ? ` e <b>${cuori(S)}</b> ${cuori(S) > 1 ? 'Cuori' : 'Cuore'} d’Ora` : ''}. Ogni eroe ha la sua arma: si somma alla Tempra, che è di tutta la squadra.</p><p class="chi">${L.map(h => `<button class="er2 ${h === io ? 'on' : ''}" data-h="${h}" aria-label="${HEROES[h].n}"><img src="img/${h}.jpg" alt=""><b>${HEROES[h].n}</b>${pronta(h) ? '<em>!</em>' : ''}</button>`).join('')}</p>
      <div class="two"><div>${fatta ? `<p class="su">Fatto! Nelle mani di ${HEROES[io].n}: <b>${nomeArma(io, g)}</b>.</p>` : ''}<h3>${fatta ? 'Appena forgiata' : 'Adesso'}</h3>${carta(g, '', 'ora')}${p ? `<h3>${p.g >= ULTIMO ? 'Arma finale' : 'Prossima'}</h3>${carta(p.g, '')}${p.g >= ULTIMO ? `<p class="muted">${A.fin[1]}</p>` : ''}<ul class="serve">${serve}<li class="${S.oro >= p.oro ? 'si' : ''}"><i style="background:#e6c15a"></i>Lavoro <b>${money(p.oro)}</b></li></ul>${p.no ? `<p class="su">${p.no}.</p>` : p.manca ? `<button class="btn" data-fo="1" ${S.oro >= tot ? '' : 'disabled'}>Il resto ce lo mette lui: ${money(tot)}</button>` : `<button class="btn on" data-fo="0" ${S.oro >= p.oro ? '' : 'disabled'}>Forgia</button>`}` : ''}</div>
      <div><h3>Tutte le armi di ${HEROES[io].n}</h3>${[1, 2, 3, 4].map(v => carta(v, v <= g ? '<em>✓</em>' : '', v <= g ? 'fatto' : '')).join('')}${carta(ULTIMO, g >= ULTIMO ? '<em>✓</em>' : '', g >= ULTIMO ? 'fatto' : '')}<p><b>${A.arte[1]}</b>. ${A.arte[2]} Una volta per battaglia, senza PM.</p><h3>Materiali</h3>${this.resti()}</div></div>`,
      false,
    );
    this.on(b, 'h', h => {
      this.fo = h;
      this.forgia(n);
    });
    this.on(b, 'fo', x => {
      if (!forgia(S, io, z, +x)) return;
      G.forgiata(io);
      snd.sfx('incudine');
      setTimeout(() => snd.sfx(grado(S, io) >= ULTIMO ? 'limite' : 'incudine'), 220);
      this.fatta = io;
      if (grado(S, io) >= ULTIMO) this.cutin(io, nomeArma(io, ULTIMO), A.arte[1]);
      this.dirty = 1;
      G.save(true);
      this.forgia(n);
      q('.bd', this.pn).scrollTop = 0;
    });
    return new Promise(r => {
      this.onClose = r;
      if (G.fast)
        setTimeout(() => {
          this.closeAll();
          r();
        }, 1);
    });
  },
  // i materiali che si hanno
  resti() {
    const l = Object.entries(MATERIALI).filter(([k]) => G.S.mat?.[k] > 0);
    return l.length ? `<p class="resti">${l.map(([k, m]) => `<span><i style="background:${m[2]}"></i>${G.S.mat[k]} ${m[G.S.mat[k] > 1 ? 1 : 0]}</span>`).join('')}</p>` : '<p class="muted">Ancora nessuno: li lasciano i mostri, a ogni vittoria.</p>';
  },
  death() {
    setTimeout(
      () => {
        const d = $(
          '<div class="end"><h2>La squadra è a terra</h2><p>Ma il tempo è fermo, e questo venerdì ricomincia sempre. Ripartite dall\'ultima edicola, con tutto ciò che avete trovato.</p><button class="btn">Rialzatevi</button></div>',
        );
        q('button', d).onclick = () => {
          d.remove();
          G.retry();
        };
        q('button', d).focus();
        this.dd = d;
      },
      G.fast ? 1 : 1300,
    );
  },

  ic(k) {
    return `<div class="ic">${svg(k)}</div>`;
  },
  sound: snd,
};
export const D = {
  say: (w, t) => UI.line(w, t),
  ask: o => UI.choose(o),
};
