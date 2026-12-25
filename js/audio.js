// Musica generativa ed effetti sintetizzati: nessun file esterno.
let A,
  M,
  SF,
  MU,
  rev,
  on = true,
  cur = null,
  timer,
  step = 0,
  combat = 0;
const Z = {
  varese: [57, [0, 2, 3, 5, 7, 9, 10], 84, 'pluck'],
  accademia: [60, [0, 2, 4, 6, 7, 9, 11], 66, 'bell'],
  vedano: [52, [0, 2, 3, 5, 7, 8, 10], 76, 'flute'],
  castiglione: [50, [0, 2, 3, 5, 7, 9, 10], 88, 'pluck'],
  jerago: [55, [0, 2, 3, 5, 7, 8, 10], 80, 'flute'],
  gallarate: [53, [0, 2, 4, 5, 7, 9, 10], 92, 'pluck'],
  officina: [58, [0, 2, 3, 5, 7, 9, 10], 96, 'liuto'],
  casa_ste: [60, [0, 2, 4, 5, 7, 9, 11], 64, 'liuto'],
  casa_sofy: [62, [0, 2, 3, 5, 7, 9, 10], 66, 'liuto'],
  casa_pasq: [55, [0, 2, 4, 7, 9], 70, 'liuto'],
  caffe: [57, [0, 2, 4, 5, 7, 9, 10], 88, 'liuto'],
  samarate: [50, [0, 1, 3, 5, 7, 8, 10], 84, 'low'],
  sacromonte: [48, [0, 2, 3, 5, 7, 8, 11], 60, 'clock'],
  finale: [45, [0, 1, 3, 6, 7, 8, 11], 72, 'low'],
  daverio: [60, [0, 2, 4, 5, 7, 9, 11], 80, 'pluck'],
  provincia: [55, [0, 2, 4, 7, 9, 11, 12], 96, 'flute'],
  titolo: [57, [0, 2, 3, 5, 7, 8, 10], 58, 'bell'],
  falo: [55, [0, 2, 4, 5, 7, 9, 10], 62, 'liuto'],
  nozze: [62, [0, 2, 4, 5, 7, 9, 11], 76, 'nozze'],
  festa: [60, [0, 2, 4, 5, 7, 9, 11], 104, 'liuto'],
};
const CH = [
  [0, 2, 4],
  [5, 7, 9],
  [3, 5, 7],
  [4, 6, 8],
  [0, 2, 4],
  [2, 4, 6],
  [3, 5, 7],
  [4, 6, 8],
];
export function start() {
  if (A) {
    A.resume?.();
    return;
  }
  try {
    A = new (window.AudioContext || window.webkitAudioContext)();
  } catch {
    return;
  }
  M = A.createDynamicsCompressor();
  M.connect(A.destination);
  SF = A.createGain();
  MU = A.createGain();
  SF.connect(M);
  MU.connect(M);
  setVol(vol.m, vol.s);
  rev = A.createConvolver();
  const n = A.sampleRate * 2.4,
    b = A.createBuffer(2, n, A.sampleRate);
  for (let c = 0; c < 2; c++) {
    const d = b.getChannelData(c);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 3;
  }
  rev.buffer = b;
  const g = A.createGain();
  g.gain.value = 0.5;
  rev.connect(g);
  g.connect(MU);
  if (cur) loop();
}
export const vol = { m: 0.5, s: 0.7 };
export function setVol(m, s) {
  vol.m = m;
  vol.s = s;
  if (MU) {
    MU.gain.value = m * 0.8;
    SF.gain.value = s;
  }
}
const f = n => 440 * 2 ** ((n - 69) / 12);
function tone(t, n, d, v, type = 'triangle', wet = 1, at = 0.01, cut = 2400) {
  const o = A.createOscillator(),
    g = A.createGain(),
    l = A.createBiquadFilter();
  l.type = 'lowpass';
  l.frequency.value = cut;
  o.type = type;
  o.frequency.value = f(n);
  o.connect(l);
  l.connect(g);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(v, t + at);
  g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  g.connect(MU);
  if (wet) g.connect(rev);
  o.start(t);
  o.stop(t + d + 0.05);
}
let nb;
function nz(t, d, v, fr, q = 1, type = 'bandpass', out = SF, to) {
  if (!nb) {
    nb = A.createBuffer(1, A.sampleRate, A.sampleRate);
    const x = nb.getChannelData(0);
    for (let i = 0; i < x.length; i++) x[i] = Math.random() * 2 - 1;
  }
  const s = A.createBufferSource();
  s.buffer = nb;
  s.loop = true;
  const l = A.createBiquadFilter();
  l.type = type;
  l.frequency.setValueAtTime(fr, t);
  if (to) l.frequency.exponentialRampToValueAtTime(to, t + d);
  l.Q.value = q;
  const g = A.createGain();
  g.gain.setValueAtTime(v, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  s.connect(l);
  l.connect(g);
  g.connect(out);
  s.start(t, Math.random());
  s.stop(t + d);
}
export function music(z) {
  if (cur === z) return;
  cur = z;
  step = 0;
  if (A) loop();
}
export function setCombat(v) {
  combat = v;
}
function loop() {
  clearTimeout(timer);
  let next = A.currentTime + 0.1;
  const tick = () => {
    if (!cur) return;
    const [root, sc, bpm, ins] = Z[cur],
      q = 60 / (bpm * (combat ? 1.35 : 1)) / 2;
    const deg = d => root + sc[((d % 7) + 7) % 7] + 12 * Math.floor(d / 7);
    while (next < A.currentTime + 0.4) {
      const s = step % 16,
        bar = (step / 16) | 0,
        c = CH[(bar >> 0) % 8];
      const t = next;
      if (s === 0) {
        for (const d of c) {
          tone(t, deg(d) - 12, q * 17, 0.045, 'sawtooth', 1, 1.1, 520);
          tone(t, deg(d), q * 17, 0.03, 'triangle', 1, 1.4, 900);
        }
        tone(t, deg(c[0]) - 24, q * 14, 0.13, 'sine', 0, 0.05);
      }
      const mel = [0, , 2, , 4, 3, , 1, 2, , , 0, , 1, , ,][(s + ((bar * 5) & 7)) % 16];
      if (mel !== undefined && (bar % 4 !== 3 || s < 8) && Math.random() < 0.82) {
        const n = deg(c[mel % 3] + (mel > 2 ? 7 : 0) + (bar % 8 > 3 ? 2 : 0)) + 12;
        if (ins === 'bell') {
          tone(t, n, 2.4, 0.05, 'sine');
          tone(t, n + 19, 1.2, 0.014, 'sine');
        } else if (ins === 'flute') tone(t, n, q * 3, 0.05, 'sine', 1, 0.09);
        else if (ins === 'liuto') {
          tone(t, n - 12, 0.7, 0.07, 'triangle', 1, 0.003, 2000);
          tone(t, n, 0.35, 0.02, 'sawtooth', 1, 0.003, 1800);
        } else if (ins === 'nozze') {
          tone(t, n, 1.6, 0.05, 'sine');
          tone(t, n + 7, 1.6, 0.02, 'triangle', 1, 0.02, 1500);
        } else if (ins === 'low') tone(t, n - 12, 1.3, 0.055, 'triangle', 1, 0.02, 1100);
        else tone(t, n, 0.9, 0.06, 'triangle', 1, 0.004, 2600);
      }
      if ((ins === 'liuto' || ins === 'nozze') && s % 2 === 0) tone(t, deg(c[[0, 1, 2, 1][(s / 2) % 4]]) - (ins === 'liuto' ? 12 : 0), 0.8, 0.035, 'triangle', 1, 0.004, 1700);
      if (ins === 'clock' && s % 2 === 0) nz(t, 0.03, 0.06, s % 4 ? 3800 : 2600, 9, 'bandpass', MU);
      if (ins === 'low' && s % 8 === 0) nz(t, 0.35, 0.12, 130, 2, 'lowpass', MU);
      if (combat) {
        if (s % 4 === 0) {
          nz(t, 0.22, 0.5, 150, 1, 'lowpass', MU, 50);
          tone(t, deg(c[0]) - 24, 0.25, 0.16, 'sawtooth', 0, 0.005, 420);
        }
        if (s % 4 === 2) nz(t, 0.09, 0.1, 2600, 1, 'bandpass', MU);
        if (s % 2) tone(t, deg(c[0]) - 12, 0.14, 0.05, 'square', 0, 0.005, 700);
        if (combat > 1 && s % 8 === 6) for (const d of c) tone(t, deg(d), 0.4, 0.045, 'sawtooth', 1, 0.01, 1500);
      }
      next += q;
      step++;
    }
    timer = setTimeout(tick, 120);
  };
  tick();
}
const sw = (a, b, d, v, type = 'sine') => {
  const t = A.currentTime,
    o = A.createOscillator(),
    g = A.createGain();
  o.type = type;
  o.frequency.setValueAtTime(a, t);
  o.frequency.exponentialRampToValueAtTime(b, t + d);
  g.gain.setValueAtTime(v, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  o.connect(g);
  g.connect(SF);
  o.start();
  o.stop(t + d);
};
const arp = (n, v, g = 0.09, type = 'triangle') => n.forEach((x, i) => setTimeout(() => sw(f(x), f(x), 0.5, v, type), i * g * 1000));
const FX = {
  swing: t => nz(t, 0.16, 0.3, 900, 1.2, 'bandpass', SF, 2600),
  hit: t => {
    nz(t, 0.12, 0.6, 1500, 0.8, 'bandpass', SF, 300);
    sw(180, 60, 0.14, 0.4, 'triangle');
  },
  crit: t => {
    nz(t, 0.2, 0.7, 2600, 0.7, 'bandpass', SF, 300);
    sw(320, 60, 0.22, 0.45, 'square');
  },
  hurt: t => {
    sw(200, 80, 0.2, 0.35, 'sawtooth');
    nz(t, 0.12, 0.3, 500);
  },
  block: t => {
    sw(1900, 1500, 0.25, 0.16, 'square');
    nz(t, 0.08, 0.5, 4000);
  },
  roll: t => nz(t, 0.25, 0.25, 400, 1, 'bandpass', SF, 900),
  cast: t => {
    sw(300, 900, 0.3, 0.16);
    nz(t, 0.3, 0.12, 1500, 3, 'bandpass', SF, 5000);
  },
  boom: t => {
    nz(t, 0.7, 0.9, 300, 0.7, 'lowpass', SF, 50);
    sw(110, 30, 0.6, 0.6);
  },
  ice: t => {
    nz(t, 0.4, 0.3, 5000, 3);
    arp([84, 91, 96], 0.07, 0.04, 'sine');
  },
  heal: () => arp([72, 76, 79, 84], 0.1, 0.07, 'sine'),
  pick: () => arp([79, 84], 0.12, 0.06),
  coin: () => arp([88, 93], 0.08, 0.05, 'square'),
  lvl: () => arp([60, 64, 67, 72, 76, 79], 0.15, 0.09),
  quest: () => arp([67, 71, 74], 0.13, 0.12),
  bad: () => arp([55, 51], 0.16, 0.16, 'sawtooth'),
  ui: () => sw(700, 760, 0.05, 0.06),
  dice: t => {
    for (let i = 0; i < 6; i++) nz(t + i * 0.07 + Math.random() * 0.02, 0.03, 0.4, 1800 + Math.random() * 1500, 6);
  },
  die: t => {
    sw(160, 40, 0.5, 0.3, 'sawtooth');
    nz(t, 0.5, 0.3, 900, 1, 'bandpass', SF, 100);
  },
  seal: t => {
    sw(60, 240, 1.4, 0.3);
    arp([57, 64, 69, 76, 81], 0.12, 0.16, 'sine');
  },
  tuono: t => {
    nz(t, 0.35, 0.8, 3500, 0.6, 'bandpass', SF, 200);
    sw(90, 40, 0.4, 0.4, 'sawtooth');
  },
  lama: t => {
    nz(t, 0.22, 0.4, 5200, 2, 'bandpass', SF, 1800);
    sw(2400, 1500, 0.3, 0.08, 'triangle');
  },
  incudine: t => {
    for (const k of [1, 2.76, 5.4]) sw(620 * k, 610 * k, 0.6, 0.16 / k, 'triangle');
    nz(t, 0.06, 0.4, 3000);
  },
  ferro: t => {
    for (const k of [1, 2.76]) sw(980 * k, 960 * k, 0.16, 0.06 / k, 'triangle');
    nz(t, 0.1, 0.22, 3600, 3);
  },
  tasto: t => nz(t, 0.025, 0.16, 2600 + Math.random() * 900, 5),
  motore: t => {
    sw(46, 88, 0.9, 0.4, 'sawtooth');
    sw(92, 60, 1.3, 0.18, 'square');
    nz(t, 1.2, 0.3, 180, 1, 'lowpass', SF, 90);
  },
  arco: t => {
    nz(t, 0.14, 0.32, 1400, 1.6, 'bandpass', SF, 4200);
    sw(260, 120, 0.12, 0.16, 'triangle');
  },
  miao: () => {
    const b = 0.9 + Math.random() * 0.25;
    sw(520 * b, 820 * b, 0.14, 0.07, 'triangle');
    setTimeout(() => sw(820 * b, 430 * b, 0.32, 0.07, 'triangle'), 120);
  },
  fusa: t => {
    for (let i = 0; i < 26; i++) nz(t + i * 0.055, 0.045, i % 13 < 11 ? 0.32 : 0.1, 95, 2, 'lowpass', SF, 60);
    arp([67, 71, 74, 79], 0.07, 0.12, 'sine');
  },
  zoccoli: t => {
    for (const [d, f] of [[0, 620], [0.09, 480], [0.19, 560]]) nz(t + d, 0.045, 0.16, f, 5, 'bandpass', SF, f * 0.7);
  },
  nitrito: () => {
    for (let i = 0; i < 7; i++) setTimeout(() => sw(1150 - i * 95 + (i % 2) * 130, 900 - i * 90, 0.09, 0.05, 'sawtooth'), i * 75);
  },
  campanello: () => {
    for (const d of [0, 130]) setTimeout(() => (sw(2350, 2340, 0.35, 0.06), sw(3510, 3500, 0.2, 0.03)), d);
  },
  motore: () => {
    for (let i = 0; i < 9; i++) setTimeout(() => sw(70 + i * 9, 52 + i * 7, 0.07, 0.09, 'square'), i * 58);
  },
  ronzio: () => sw(118, 96, 0.3, 0.03, 'sawtooth'),
  rombo: t => {
    nz(t, 0.3, 0.12, 120, 1.4, 'lowpass', SF, 70);
    sw(62, 48, 0.3, 0.05, 'square');
  },
  clacson: () => {
    sw(233, 233, 0.42, 0.09, 'square');
    sw(294, 294, 0.42, 0.07, 'square');
  },
  ruggito: t => {
    sw(150, 62, 1.1, 0.2, 'sawtooth');
    sw(96, 44, 1.3, 0.16, 'square');
    nz(t, 1.2, 0.35, 420, 1.2, 'lowpass', SF, 160);
  },
  ali: t => nz(t, 0.34, 0.16, 260, 0.9, 'lowpass', SF, 90),
  remo: t => nz(t, 0.5, 0.1, 900, 0.8, 'bandpass', SF, 300),
  fischio: () => {
    sw(1500, 2300, 0.13, 0.07);
    setTimeout(() => sw(2300, 1900, 0.2, 0.07), 140);
  },
  risucchio: t => {
    sw(420, 70, 0.7, 0.3);
    nz(t, 0.7, 0.3, 2600, 1.5, 'bandpass', SF, 220);
  },
  fermo: () => {
    sw(1200, 60, 0.5, 0.2, 'triangle');
    arp([84, 79, 72], 0.08, 0.11, 'sine');
  },
  gracida: () => {
    for (const [i, f] of [150, 118].entries()) setTimeout(() => sw(f, f * 0.72, 0.17, 0.13, 'sawtooth'), i * 190);
  },
  bolle: () => {
    for (let i = 0; i < 7; i++) setTimeout(() => sw(260 + ((i * 97) % 240), 620 + ((i * 53) % 260), 0.08, 0.06, 'sine'), i * 85);
  },
  fata: () => arp([81, 86, 90, 93, 98], 0.06, 0.05, 'sine'),
  raggio: t => {
    sw(500, 1600, 0.4, 0.16, 'triangle');
    nz(t, 0.4, 0.3, 2500, 2, 'bandpass', SF, 6000);
  },
  onda: t => nz(t, 0.7, 0.5, 500, 0.8, 'lowpass', SF, 1600),
  cambio: () => arp([72, 79], 0.09, 0.05, 'sine'),
  limite: t => {
    sw(120, 900, 0.7, 0.25, 'sawtooth');
    nz(t, 0.8, 0.35, 400, 1, 'bandpass', SF, 5000);
    arp([60, 67, 72, 79], 0.12, 0.08);
  },
  // piccola fanfara di casa: sale, si ferma, e saluta
  vittoria: () =>
    [[67, 0, 0.2], [71, 0.13, 0.2], [74, 0.26, 0.45], [72, 0.6, 0.2], [76, 0.73, 0.2], [79, 0.86, 1.1]].forEach(([n, t, d]) =>
      setTimeout(() => {
        for (const [q, v] of [[0, 0.17], [-5, 0.08], [-12, 0.12]]) sw(f(n + q), f(n + q), d, v, q ? 'triangle' : 'sawtooth');
      }, t * 1000),
    ),
  bell: () => {
    for (const k of [1, 2.4, 3.1]) sw(150 * k, 148 * k, 2.4, 0.16 / k);
  },
};
export const sfx = n => {
  if (A && FX[n])
    try {
      FX[n](A.currentTime);
    } catch {}
};
