// Lo schermo del PC nell'officina di Vero: Ste e Gnagno tracciano la mappa come all'università.
//   pc('prova')    il programma cerca la strada da solo, e la strada si riavvolge
//   pc('traccia')  chi gioca traccia il percorso fino a Samarate, incrocio per incrocio
// Le strade sono vere (OpenStreetMap): tools/mappa/mappa.php le trasforma in js/mappa-dati.js.
import { G } from './game.js';
import { MAPPA } from './mappa-dati.js';
import * as snd from './audio.js';

const NODO = Object.fromEntries(MAPPA.nodes.map(n => [n.id, n]));
const DIR = { su: [0, -1], giu: [0, 1], sinistra: [-1, 0], destra: [1, 0] };
const TASTI = { ArrowUp: 'su', KeyW: 'su', ArrowDown: 'giu', KeyS: 'giu', ArrowLeft: 'sinistra', KeyA: 'sinistra', ArrowRight: 'destra', KeyD: 'destra' };
const ASPETTO = {
  motorway: ['#e07a8a', 3.2],
  trunk: ['#eea070', 2.8],
  primary: ['#f2c266', 2.4],
  secondary: ['#f0e08a', 2],
  tertiary: ['#ffffff', 1.6],
  unclassified: ['#ffffff', 1.1],
  residential: ['#ffffff', 0.9],
  living_street: ['#ffffff', 0.8],
  pedestrian: ['#e4dcec', 0.9],
  rail: ['#8a8a94', 0.6],
};
const TAPPE = MAPPA.nodes.filter(n => n.kind === 'punto').map(n => n.id),
  FINE = MAPPA.nodes.find(n => n.kind === 'goal').id,
  INIZIO = MAPPA.nodes.find(n => n.kind === 'start').id;

// i vicini di ogni incrocio, ciascuno col suo tasto freccia: vince l'assegnazione che si discosta meno dal vero
const VICINI = {};
const rovescia = p => {
  const o = [];
  for (let i = p.length - 2; i >= 0; i -= 2) o.push(p[i], p[i + 1]);
  return o;
};
for (const e of MAPPA.edges) {
  const a = MAPPA.nodes[e.a].id,
    b = MAPPA.nodes[e.b].id;
  (VICINI[a] ||= []).push({ a: b, m: e.m, p: e.p });
  (VICINI[b] ||= []).push({ a, m: e.m, p: rovescia(e.p) });
}
for (const [id, L] of Object.entries(VICINI)) {
  const n = NODO[id],
    adatto = (l, k) => {
      const t = NODO[l.a];
      return ((t.x - n.x) * DIR[k][0] + (t.y - n.y) * DIR[k][1]) / Math.hypot(t.x - n.x, t.y - n.y);
    };
  let best = -99,
    scelti;
  const prova = (i, usati, somma) => {
    if (i === L.length) {
      if (somma > best) [best, scelti] = [somma, [...usati]];
      return;
    }
    for (const k in DIR) if (!usati.includes(k)) prova(i + 1, [...usati, k], somma + adatto(L[i], k));
  };
  prova(0, [], 0);
  L.forEach((l, i) => (l.k = scelti[i]));
}
// il resto di una buona strada: tocca le tre paline e non passa due volte dallo stesso incrocio
export function risolvi(via) {
  const qui = via[via.length - 1];
  if (qui === FINE) return TAPPE.every(id => via.includes(id)) ? [] : null;
  for (const l of VICINI[qui])
    if (!via.includes(l.a)) {
      const r = risolvi([...via, l.a]);
      if (r) return [l, ...r];
    }
  return null;
}
// i tratti percorsi, con l'ultimo disegnato solo fino a k
function linea(tratti, k) {
  const P = [];
  tratti.forEach(({ p }, i) => {
    let tot = 0;
    const s = [];
    for (let j = 2; j < p.length; j += 2) tot += s[j / 2] = Math.hypot(p[j] - p[j - 2], p[j + 1] - p[j - 1]);
    let resta = tot * (i === tratti.length - 1 ? k : 1);
    if (!P.length) P.push([p[0], p[1]]);
    for (let j = 2; j < p.length && resta > 0; j += 2) {
      const q = Math.min(1, resta / (s[j / 2] || 1));
      P.push([p[j - 2] + (p[j] - p[j - 2]) * q, p[j - 1] + (p[j + 1] - p[j - 1]) * q]);
      resta -= s[j / 2];
    }
  });
  return P;
}

export function pc(modo) {
  const traccia = modo === 'traccia';
  // le prove automatiche passano oltre
  if (G.fast && !G.pcLento) return Promise.resolve();
  const R = document.getElementById('ui'),
    t = document.createElement('template');
  t.innerHTML = `<div class="pc" role="dialog" aria-label="Il PC di Ste e Gnagno"><section>
    <header><b>mappa_brughiera.qgz, QGIS</b><i></i><i></i><i></i></header>
    <nav><span>Progetto</span><span>Modifica</span><span>Vista</span><span>Vettore</span><span>Plugin</span><span>Aiuto</span></nav>
    <aside><div class="liv"><h3>Livelli</h3>${[
      ['Percorso', '#e02848', 1],
      ['Paline', '#f08020', traccia],
      ['Ferrovia', '#8a8a94', 1],
      ['Strade OpenStreetMap', '#f2c266', 1],
    ]
      .map(([n, c, on]) => `<p><u class="${on ? 'on' : ''}"></u><s style="background:${c}"></s>${n}</p>`)
      .join('')}</div><pre aria-hidden="true"></pre>${traccia ? '<button class="ann" disabled>↩ Annulla</button>' : ''}</aside>
    <div class="carta"><canvas aria-label="La mappa tra Gallarate e Samarate"></canvas><small>${MAPPA.credit}</small></div>
    <footer role="status"><p></p><button class="btn s" hidden>Continua</button></footer></section></div>`;
  const E = t.content.firstElementChild,
    q = s => E.querySelector(s),
    cv = q('canvas'),
    c = cv.getContext('2d'),
    term = q('pre'),
    stato = q('footer p'),
    avanti = q('footer button'),
    annulla = q('.ann');
  R.append(E);
  let sfondo = null,
    K = 1,
    W = 0,
    H = 0,
    dpr = 1,
    k = 1,
    ora = 0,
    ozio = 0,
    fine = 0,
    msg = '',
    vivo = 1;
  const via = [INIZIO],
    tratti = [],
    righe = [];
  const stampa = (L, passo = 0.24) => L.forEach((s, i) => righe.push({ s, t: ora + i * passo }));
  if (!traccia)
    // una strada credibile, che però non arriva mai
    for (const id of ['mornera', 'cotonificio', 'raccordo', 'svincolo', 'verghera', 'bivio']) {
      tratti.push(VICINI[via[via.length - 1]].find(l => l.a === id));
      via.push(id);
    }
  stampa(['$ php mappa.php', ...(traccia ? ['3162 strade: ok', '3 capisaldi: ok', 'pronto a tracciare'] : ['leggo strade.geojson', '3162 strade', '16 incroci', 'cerco il percorso…'])], traccia ? 0.24 : 0.5);

  function misura() {
    const b = cv.parentElement.getBoundingClientRect();
    if (b.width < 2 || b.height < 2) return false;
    if (Math.abs(b.width - W) < 1 && Math.abs(b.height - H) < 1 && sfondo) return true;
    W = b.width;
    H = b.height;
    dpr = Math.min(2.5, devicePixelRatio || 1);
    cv.width = W * dpr;
    cv.height = H * dpr;
    K = Math.min(W / MAPPA.w, H / MAPPA.h);
    ox = (W - MAPPA.w * K) / 2;
    oy = (H - MAPPA.h * K) / 2;
    strade();
    return true;
  }
  let ox = 0,
    oy = 0;
  // lo sfondo si disegna una volta sola
  function strade() {
    sfondo = document.createElement('canvas');
    sfondo.width = cv.width;
    sfondo.height = cv.height;
    const g = sfondo.getContext('2d'),
      sp = (K * MAPPA.w) / 212;
    g.scale(dpr, dpr);
    g.fillStyle = '#efece4';
    g.fillRect(0, 0, W, H);
    // la brughiera tra i due paesi
    const v = g.createRadialGradient(ox + 680 * K, oy + 924 * K, 20 * K, ox + 680 * K, oy + 924 * K, 380 * K);
    v.addColorStop(0, 'rgba(150,190,120,.75)');
    v.addColorStop(1, 'rgba(150,190,120,0)');
    g.fillStyle = v;
    g.fillRect(0, 0, W, H);
    g.lineCap = g.lineJoin = 'round';
    const L = p => {
        g.beginPath();
        for (let i = 0; i < p.length; i += 2) g[i ? 'lineTo' : 'moveTo'](ox + p[i] * K, oy + p[i + 1] * K);
        g.stroke();
      },
      tipi = Object.keys(ASPETTO).filter(x => MAPPA.roads[x]).reverse();
    for (const x of tipi) {
      if (x === 'rail') continue;
      g.strokeStyle = 'rgba(120,110,100,.55)';
      g.lineWidth = (ASPETTO[x][1] * 0.42 + 0.3) * sp;
      MAPPA.roads[x].forEach(L);
    }
    for (const x of tipi) {
      g.strokeStyle = ASPETTO[x][0];
      g.lineWidth = ASPETTO[x][1] * 0.42 * sp;
      if (x === 'rail') g.setLineDash([1.4 * sp, 1.1 * sp]);
      MAPPA.roads[x].forEach(L);
      g.setLineDash([]);
    }
  }
  const qui = () => NODO[via[via.length - 1]],
    X = n => ox + n.x * K,
    Y = n => oy + n.y * K;
  function vai(l) {
    if (fine || k < 1) return;
    if (via[via.length - 2] === l.a) return indietro();
    if (via.includes(l.a)) {
      snd.sfx('bad');
      msg = 'Di lì siete già passati: così la strada si arrotola di nuovo.';
      return;
    }
    via.push(l.a);
    tratti.push(l);
    k = ozio = 0;
    msg = '';
    snd.sfx('tasto');
  }
  function indietro() {
    if (via.length < 2 || fine || k < 1) return;
    via.pop();
    tratti.pop();
    ozio = 0;
    msg = '';
    snd.sfx('ui');
  }
  function arrivo() {
    const n = qui();
    if (n.kind === 'punto') {
      snd.sfx('quest');
      stampa(['+ ' + n.label.toLowerCase()]);
    }
    if (n.id === FINE) {
      const m = TAPPE.filter(id => !via.includes(id)).map(id => NODO[id].label);
      if (m.length) {
        snd.sfx('bad');
        msg = `Samarate! Ma il percorso non tocca: ${m.join(', ')}. Tornate indietro e riprovate.`;
        return;
      }
      fine = ora;
      msg = '';
      snd.sfx('seal');
      stampa(['compilo la mappa…', `${(tratti.reduce((a, l) => a + l.m, 0) / 1000).toFixed(1).replace('.', ',')} km tracciati`, 'errori: 0', 'MAPPA PRONTA'], 0.4);
    } else if (VICINI[n.id].length < 2) msg = 'Strada chiusa: di qui non si passa. Tornate indietro.';
  }
  const tratto = (P, col, w) => {
    c.strokeStyle = col;
    c.lineWidth = w;
    c.beginPath();
    P.forEach((p, i) => c[i ? 'lineTo' : 'moveTo'](ox + p[0] * K, oy + p[1] * K));
    c.stroke();
  };
  function disegna() {
    const u = Math.max(0.85, Math.min(1.7, W / 640));
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.drawImage(sfondo, 0, 0);
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.lineCap = c.lineJoin = 'round';
    if (!traccia) {
      const n = (fine ? 1 : ora < 2.4 ? 0 : k) * tratti.length,
        i = Math.min(tratti.length - 1, Math.floor(n));
      if (n > 0) {
        const P = linea(tratti.slice(0, i + 1), Math.min(1, n - i));
        if (fine) {
          // quasi arrivata, la strada si avvolge come un nastro
          const g = NODO.bivio,
            m = 60 * Math.min(1, (ora - fine) / 1.5);
          for (let a = 0; a <= m; a++) {
            const an = a * 0.42 - 0.4,
              r = 10 + a * 3.1;
            P.push([g.x + Math.cos(an) * r - 10, g.y - Math.sin(an) * r * 0.8]);
          }
        }
        tratto(P, 'rgba(255,255,255,.92)', 9 * u);
        tratto(P, '#e02848', 5 * u);
      }
    } else {
      if (tratti.length) {
        const P = linea(tratti, k);
        tratto(P, 'rgba(255,255,255,.95)', 9.5 * u);
        tratto(P, fine && ((ora - fine) * 3) % 1 < 0.5 ? '#ff7a20' : '#e02848', 5.5 * u);
      }
      if (k === 1 && !fine) {
        const s = ozio > 20 ? risolvi(via)?.[0]?.a : null;
        for (const l of VICINI[qui().id]) {
          if (via.includes(l.a)) continue;
          const on = s === l.a ? 0.5 + Math.sin(ora * 10) * 0.5 : 0;
          tratto(linea([l], 1), `rgba(40,110,230,${0.5 + on * 0.5})`, (4 + on * 4) * u);
        }
      }
    }
    for (const n of MAPPA.nodes) {
      if (!traccia && (!n.kind || n.kind === 'punto')) continue;
      const on = traccia && via.includes(n.id);
      c.beginPath();
      c.arc(X(n), Y(n), (n.kind ? 9 : 5.5) * u, 0, 7);
      c.fillStyle = n.kind === 'punto' ? (on ? '#30b060' : '#f08020') : n.kind === 'goal' || on ? (n.kind === 'start' ? '#3a70d0' : '#e02848') : n.kind === 'start' ? '#3a70d0' : '#fff';
      c.fill();
      c.strokeStyle = n.kind ? '#fff' : '#50586c';
      c.lineWidth = (n.kind ? 2.6 : 1.8) * u;
      c.stroke();
    }
    c.font = `800 ${13.5 * u}px Alegreya, Georgia, serif`;
    c.textBaseline = 'middle';
    c.textAlign = 'left';
    for (const n of MAPPA.nodes) {
      if (!n.label || (!traccia && n.kind === 'punto')) continue;
      const w = c.measureText(n.label).width + 12 * u,
        h = 21 * u,
        su = n.id === 'cotonificio',
        x = Math.max(3, Math.min(W - w - 3, X(n) + (n.id === 'brughiera' ? -w - 15 * u : (traccia && !fine && n === qui() ? 38 : 15) * u))),
        y = Math.max(3, Y(n) - (su ? 32 : 11) * u);
      c.fillStyle = 'rgba(255,255,255,.9)';
      c.beginPath();
      c.roundRect(x, y, w, h, 4 * u);
      c.fill();
      c.fillStyle = '#26304a';
      c.fillText(n.label, x + 6 * u, y + h / 2 + 1);
    }
    if (traccia && k === 1 && !fine) {
      const n = qui();
      for (const l of VICINI[n.id]) {
        if (via.includes(l.a)) continue;
        const [dx, dy] = DIR[l.k],
          b = (25 + Math.sin(ora * 7) * 3) * u;
        c.save();
        c.translate(X(n) + dx * b, Y(n) + dy * b);
        c.rotate(Math.atan2(dy, dx));
        c.scale(u, u);
        c.fillStyle = '#2868e0';
        c.strokeStyle = '#fff';
        c.lineWidth = 2;
        c.beginPath();
        c.moveTo(10, 0);
        c.lineTo(-6, -9);
        c.lineTo(-6, 9);
        c.closePath();
        c.stroke();
        c.fill();
        c.restore();
      }
      c.strokeStyle = '#e02848';
      c.lineWidth = 2.6 * u;
      c.beginPath();
      c.arc(X(n), Y(n), (14 + Math.sin(ora * 6) * 2) * u, 0, 7);
      c.stroke();
    }
  }
  function testo() {
    const max = Math.max(3, Math.floor((term.clientHeight - 16) / 19)),
      V = righe.filter(l => ora >= l.t).slice(-max),
      h = V.map((l, i) => {
        const cl = /^ERRORE|^la strada|^su sé/.test(l.s) ? 'ko' : /PRONTA|^\+/.test(l.s) ? 'ok' : l.s[0] === '$' ? 'cm' : '';
        return `<span class="${cl}">${l.s.slice(0, Math.ceil((ora - l.t) * 50))}${i === V.length - 1 && ora % 0.7 < 0.35 ? '▌' : ''}</span>`;
      }).join('\n');
    if (term.innerHTML !== h) term.innerHTML = h;
    const n = TAPPE.filter(id => via.includes(id)).length,
      s = !traccia ? (fine && ora > fine + 1.6 ? 'Si è arrotolata anche sullo schermo…' : 'Prima prova: il programma cerca la strada per Samarate.') : fine ? (ora > fine + 1.5 ? 'Mappa pronta! La strada resta ferma.' : 'La strada resta ferma…') : msg || `Frecce o tocco: traccia la strada fino a Samarate. Paline: ${n} su ${TAPPE.length}`;
    if (stato.textContent !== s) stato.textContent = s;
    stato.classList.toggle('ko', !!msg);
    const pronto = !!fine && ora > fine + (traccia ? 1.5 : 1.8);
    if (avanti.hidden === pronto) avanti.hidden = !pronto;
    if (annulla) annulla.disabled = via.length < 2 || !!fine;
  }
  return new Promise(fatto => {
    const esci = () => {
      if (!vivo || !fine) return;
      vivo = 0;
      snd.sfx('ui');
      removeEventListener('keydown', tasto, true);
      E.remove();
      fatto();
    };
    const tasto = e => {
      // finché il PC è acceso i tasti sono suoi
      e.stopImmediatePropagation();
      const d = TASTI[e.code];
      if (d || ['Space', 'Enter', 'KeyE', 'Backspace', 'Tab'].includes(e.code)) e.preventDefault();
      if (e.repeat) return;
      if (['Space', 'Enter', 'KeyE'].includes(e.code)) return avanti.hidden ? null : esci();
      if (!traccia) return;
      if (e.code === 'Backspace') return indietro();
      const l = d && VICINI[qui().id].find(l => l.k === d);
      if (l) vai(l);
    };
    addEventListener('keydown', tasto, true);
    avanti.onclick = esci;
    if (annulla) annulla.onclick = indietro;
    cv.onclick = e => {
      if (!traccia || fine || k < 1) return;
      const b = cv.getBoundingClientRect(),
        x = e.clientX - b.left,
        y = e.clientY - b.top;
      let best = null,
        bd = 1e9;
      // l'incrocio sotto il dito, o quello raggiungibile più vicino
      for (const l of VICINI[qui().id]) {
        const n = NODO[l.a],
          d = Math.hypot(X(n) - x, Y(n) - y);
        if (d < bd) [best, bd] = [l, d];
      }
      if (best && bd < Math.max(48, W * 0.13)) vai(best);
    };
    let prima = performance.now(),
      clic = 0;
    const giro = t => {
      if (!vivo) return;
      const dt = Math.min(0.1, (t - prima) / 1000);
      prima = t;
      ora += Math.max(0, dt);
      const pronta = misura();
      clic -= dt;
      if (clic < 0 && righe.some(l => ora > l.t && ora < l.t + l.s.length / 50)) {
        clic = 0.07;
        snd.sfx('tasto');
      }
      if (!traccia) {
        if (!fine && ora > 2.4) {
          k = k === 1 ? 0.001 : k + dt * 0.31;
          if (k >= 1) {
            k = 1;
            fine = ora;
            snd.sfx('bad');
            stampa(['ERRORE riga 73:', 'la strada torna', 'su sé stessa']);
          }
        }
      } else if (k < 1) {
        k = Math.min(1, k + dt * 2.7);
        if (k === 1) arrivo();
      } else ozio += dt;
      if (pronta) disegna();
      testo();
      requestAnimationFrame(giro);
    };
    requestAnimationFrame(giro);
  });
}
