// Musiche originali a due voci (onda quadra + triangolo, come i canali del GBA) ed effetti sonori,
// sintetizzati con la Web Audio API. Nessun file audio da scaricare.

const NOTE = { C:0, 'C#':1, Db:1, D:2, 'D#':3, Eb:3, E:4, F:5, 'F#':6, Gb:6, G:7, 'G#':8, Ab:8, A:9, 'A#':10, Bb:10, B:11 };
function freq(n){
  const m = n.match(/^([A-G][#b]?)(\d)$/);
  if (!m) return 0;
  return 440 * Math.pow(2, (NOTE[m[1]] + (Number(m[2]) + 1) * 12 - 69) / 12);
}
// "C5 E5 G5:2 -" : nota[:durata in ottavi], "-" pausa
function parse(str){ return str.trim().split(/\s+/).map(t=>{ const [n, d] = t.split(':'); return [n, Number(d || 1)]; }); }

const TRACKS = {
  title:  { bpm:92, lead:'E5:2 G5 A5 B5:3 A5 G5:2 E5:2 D5 E5 G5:4 - C5:2 E5 G5 A5:3 G5 E5:2 D5:2 C5 D5 E5:6 -:2',
                    bass:'C3:4 G3:4 A2:4 E3:4 F2:4 C3:4 G2:4 C3:4' },
  town:   { bpm:116, lead:'G5 E5 C5 E5 G5:2 A5 G5 F5 D5 B4 D5 F5:2 E5 D5 C5 E5 G5 C6:2 B5 A5 G5:2 F5 E5 D5:2 C5:2 -:2',
                     bass:'C3:2 G3:2 C3:2 G3:2 G2:2 D3:2 G2:2 D3:2 A2:2 E3:2 F2:2 C3:2 G2:2 G2:2 C3:2 C3:2' },
  world:  { bpm:126, lead:'C5:2 G4 C5 E5:2 G5:2 F5 E5 D5 C5 D5:4 E5:2 C5 E5 G5:2 C6:2 B5 A5 G5 F5 G5:4 A5:2 F5 A5 C6:2 A5:2 G5 E5 C5 E5 G5:4 F5 E5 D5 B4 C5:4 -:4',
                     bass:'C3:2 C3:2 E3:2 E3:2 G2:2 G2:2 B2:2 B2:2 C3:2 C3:2 E3:2 E3:2 G2:2 G2:2 G2:2 G2:2 F2:2 F2:2 A2:2 A2:2 C3:2 C3:2 E3:2 E3:2 G2:2 G2:2 G2:2 G2:2 C3:2 C3:2 C3:2 C3:2' },
  dungeon:{ bpm:84, lead:'A4:2 C5 E5 D5:2 C5 B4 A4:4 - G4 A4 B4 C5:2 B4 G4 E4:4 -:2 F4:2 A4 C5 B4:2 A4 G#4 A4:6 -:2',
                    bass:'A2:4 A2:4 E2:4 E2:4 F2:4 F2:4 E2:4 A2:4' },
  battle: { bpm:156, lead:'E5 E5 - E5 G5 E5 D5 C5 D5 D5 - D5 F5 D5 C5 B4 C5 C5 - C5 E5 C5 B4 A4 B4:2 G#4:2 B4:2 E5:2 E5 E5 - E5 G5 E5 D5 C5 D5 D5 - D5 F5 D5 C5 B4 C5 E5 A5 G5 F5 E5 D5 C5 A4:4 -:4',
                     bass:'A2 A3 A2 A3 A2 A3 A2 A3 G2 G3 G2 G3 G2 G3 G2 G3 F2 F3 F2 F3 F2 F3 F2 F3 E2 E3 E2 E3 E2 E3 E2 E3 A2 A3 A2 A3 A2 A3 A2 A3 G2 G3 G2 G3 G2 G3 G2 G3 F2 F3 F2 F3 E2 E3 E2 E3 A2 A3 A2 A3 A2 A3 A2 A3' },
  boss:   { bpm:168, lead:'D5 F5 A5 D6 C6 A5 F5 A5 C#5 E5 A5 C#6 A5 E5 C#5 E5 D5 F5 A5 D6 E6 D6 C6 A5 Bb5 A5 G5 F5 E5:2 C#5:2 D5 F5 A5 D6 C6 A5 F5 A5 C#5 E5 A5 C#6 A5 E5 C#5 E5 F5 G5 A5 Bb5 A5 G5 F5 E5 D5:4 -:4',
                     bass:'D2 D3 D2 D3 D2 D3 D2 D3 A1 A2 A1 A2 A1 A2 A1 A2 Bb1 Bb2 Bb1 Bb2 Bb1 Bb2 Bb1 Bb2 A1 A2 A1 A2 A1 A2 A1 A2 D2 D3 D2 D3 D2 D3 D2 D3 A1 A2 A1 A2 A1 A2 A1 A2 Bb1 Bb2 Bb1 Bb2 A1 A2 A1 A2 D2 D3 D2 D3 D2 D3 D2 D3' },
  wedding:{ bpm:100, lead:'G4:2 C5:3 C5 C5:4 G4:2 D5:3 B4 C5:4 G4:2 C5:3 F5 F5:3 E5 D5:3 C5 B4:2 C5 D5 E5:6 -:2 E5:2 G5:3 E5 C5:4 A4:2 F5:3 D5 B4:4 G4:2 C5:3 E5 G5:3 A5 G5:2 E5:2 D5:2 B4:2 C5:6 -:2',
                     bass:'C3:4 E3:4 G2:4 C3:4 C3:4 F2:4 G2:4 C3:4 C3:4 E3:4 F2:4 D3:4 G2:4 G2:4 C3:8 C3:4 E3:4 F2:4 G2:4 A2:4 F2:4 G2:4 C3:4' },
  ending: { bpm:88, lead:'E5:2 D5 C5 G5:4 F5:2 E5 D5 E5:4 C5:2 D5 E5 A5:3 G5 F5:2 E5 D5 C5:4 D5:4 E5:2 D5 C5 G5:4 A5:2 G5 F5 E5:4 F5:2 E5 D5 C5:3 D5 B4:2 G4:2 C5:8',
                    bass:'C3:4 E3:4 F2:4 C3:4 A2:4 F2:4 G2:4 G2:4 C3:4 E3:4 F2:4 A2:4 F2:4 G2:4 C3:8' },
};
const JINGLES = {
  victory: { bpm:150, lead:'C5 E5 G5 C6:3 G5 C6:4', bass:'C3:2 E3:2 G3:2 C3:4' },
  inn:     { bpm:110, lead:'G5 E5 C5 E5 G5:2 B5:2 C6:4', bass:'C3:4 G2:4 C3:4' },
  item:    { bpm:160, lead:'G5 A5 B5 D6:4', bass:'G3:4 G2:4' },
  over:    { bpm:70, lead:'A4:2 G4:2 F4:2 E4:6', bass:'A2:4 F2:4 E2:6' },
};

// arrangement of each track around its two written voices: lead timbre, pad, arpeggio, drum kit
const ARR = {
  title:  { lead:'glass', pad:0.05,  arp:0.022, drums:null,    wet:0.5 },
  town:   { lead:'flute', pad:0.035, arp:0.024, drums:'soft',  wet:0.3 },
  world:  { lead:'flute', pad:0.04,  arp:0.026, drums:'march', wet:0.32 },
  dungeon:{ lead:'glass', pad:0.05,  arp:0.014, drums:null,    wet:0.65 },
  battle: { lead:'saw',   pad:0.03,  arp:0.018, drums:'rock',  wet:0.16 },
  boss:   { lead:'saw',   pad:0.045, arp:0.02,  drums:'heavy', wet:0.2 },
  wedding:{ lead:'organ', pad:0.055, arp:0.012, drums:null,    wet:0.6 },
  ending: { lead:'flute', pad:0.055, arp:0.03,  drums:'soft',  wet:0.5 },
};
const KITS = {   // one bar of eight eighths: k kick, s snare, h hat, o open hat, r rim, t tom
  soft: ['k', 'h', 'r', 'h', 'k', 'h', 'r', 'h'], march:['k', 'h', 's', 'h', 'k', 'k', 's', 'h'],
  rock: ['kh', 'h', 'sh', 'h', 'kh', 'kh', 'sh', 'o'], heavy:['kh', 'k', 'sh', 'h', 'kh', 'k', 'sh', 'to'],
};
const midi = n=>Math.round(69 + 12 * Math.log2(freq(n) / 440)), hz = m=>440 * Math.pow(2, (m - 69) / 12);

export const Audio = {
  ctx:null, master:null, music:null, sfxGain:null, current:null, timer:null, musicOn:true,
  musicVol:0.7, sfxVol:0.8,
  unlock(){
    if (this.ctx){ if (this.ctx.state !== 'running') this.ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    const x = this.ctx = new AC();
    // everything goes through one limiter; music and magic also feed a synthetic hall
    this.master = x.createDynamicsCompressor(); this.master.threshold.value = -14; this.master.ratio.value = 5; this.master.attack.value = 0.004; this.master.release.value = 0.2;
    this.master.connect(x.destination);
    const len = Math.floor(x.sampleRate * 2.4), ir = x.createBuffer(2, len, x.sampleRate);
    for (let c = 0; c < 2; c++){ const d = ir.getChannelData(c); let lp = 0; for (let i = 0; i < len; i++){ const k = i / len; lp += ((Math.random() * 2 - 1) - lp) * (0.75 - k * 0.6); d[i] = lp * Math.pow(1 - k, 2.6); } }
    this.hall = x.createConvolver(); this.hall.buffer = ir; const hg = x.createGain(); hg.gain.value = 0.9; this.hall.connect(hg); hg.connect(this.master);
    this.sfxGain = x.createGain(); this.sfxGain.gain.value = this.sfxVol; this.sfxGain.connect(this.master);
    this.sfxWet = x.createGain(); this.sfxWet.gain.value = 0.25; this.sfxGain.connect(this.sfxWet); this.sfxWet.connect(this.hall);
    const nb = this.noiseBuf = x.createBuffer(1, x.sampleRate, x.sampleRate), nd = nb.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
    this.bus();
    document.addEventListener('visibilitychange', ()=>{ if (document.hidden) x.suspend(); else x.resume(); });
    if (this.want) this.play(this.want, true);
  },
  // a fresh music bus per track, so the old one can fade out underneath
  bus(wet=0.3){
    const x = this.ctx;
    this.music = x.createGain(); this.music.gain.value = this.musicOn ? this.musicVol : 0; this.music.connect(this.master);
    const w = x.createGain(); w.gain.value = wet; this.music.connect(w); w.connect(this.hall);
    this.music.wet = w;
  },
  setMusic(on){ this.musicOn = on; if (this.music) this.music.gain.setTargetAtTime(on ? this.musicVol : 0, this.ctx.currentTime, 0.05); },
  setMusicVol(v){ this.musicVol = v; this.setMusic(v > 0); },
  setSfxVol(v){ this.sfxVol = v; if (this.sfxGain) this.sfxGain.gain.value = v; },

  // ---------- instruments ----------
  osc(dest, type, f, t, dur, { vol=0.1, a=0.01, r=0.08, detune=0, sus=0.7, cut=0, vib=0, pan=0 }={}){
    const x = this.ctx, o = x.createOscillator(), g = x.createGain();
    o.type = type; o.frequency.value = f; o.detune.value = detune;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + a); g.gain.setTargetAtTime(vol * sus, t + a, 0.12);
    g.gain.setTargetAtTime(0, t + Math.max(a, dur - r * 0.5), r * 0.5);
    let n = o;
    if (cut){ const f2 = x.createBiquadFilter(); f2.type = 'lowpass'; f2.Q.value = 1.5; f2.frequency.setValueAtTime(cut * 2.2, t); f2.frequency.setTargetAtTime(cut, t, 0.14); n.connect(f2); n = f2; }
    if (vib && dur > 0.3){ const l = x.createOscillator(), lg = x.createGain(); l.frequency.value = 5.2; lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(vib, t + 0.35); l.connect(lg); lg.connect(o.detune); l.start(t); l.stop(t + dur + r * 2); }
    n.connect(g);
    if (pan && x.createStereoPanner){ const p = x.createStereoPanner(); p.pan.value = pan; g.connect(p); p.connect(dest); } else g.connect(dest);
    o.start(t); o.stop(t + dur + r * 3);
  },
  noise(dest, t, dur, vol, type='highpass', f0=1000, f1=f0, q=0.7){
    const x = this.ctx, s = x.createBufferSource(), f = x.createBiquadFilter(), g = x.createGain();
    s.buffer = this.noiseBuf; s.loop = true; f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
    s.connect(f); f.connect(g); g.connect(dest); s.start(t, Math.random() * 0.8); s.stop(t + dur + 0.02);
  },
  sweep(dest, type, f0, f1, t, dur, vol){
    const o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0008, t + dur); o.connect(g); g.connect(dest); o.start(t); o.stop(t + dur + 0.02);
  },
  voice(kind, d, m, t, dur, vol){
    const f = hz(m);
    if (kind === 'flute'){ this.osc(d, 'triangle', f, t, dur, { vol:vol * 1.5, a:0.03, vib:14, r:0.12 }); this.osc(d, 'sine', f * 2, t, dur, { vol:vol * 0.35, a:0.04 }); }
    else if (kind === 'glass'){ this.osc(d, 'sine', f, t, dur, { vol:vol * 1.7, a:0.008, sus:0.35, r:0.4 }); this.osc(d, 'sine', f * 3, t, dur * 0.6, { vol:vol * 0.28, a:0.004, sus:0.1, r:0.2 }); this.osc(d, 'triangle', f * 2, t, dur, { vol:vol * 0.3, a:0.01, sus:0.3, detune:4, r:0.3 }); }
    else if (kind === 'saw'){ for (const k of [-9, 9]) this.osc(d, 'sawtooth', f, t, dur, { vol:vol * 0.62, a:0.006, detune:k, cut:Math.min(5200, f * 3.2), vib:10, pan:k / 30 }); this.osc(d, 'square', f / 2, t, dur, { vol:vol * 0.28, a:0.008, cut:900 }); }
    else if (kind === 'organ') [[1, 1], [2, 0.5], [3, 0.25], [0.5, 0.4]].forEach(([h, v])=>this.osc(d, 'sine', f * h, t, dur, { vol:vol * 1.2 * v, a:0.03, sus:1, r:0.15 }));
    else if (kind === 'bass'){ this.osc(d, 'triangle', f, t, dur, { vol, a:0.008, sus:0.6 }); this.osc(d, 'sawtooth', f, t, dur, { vol:vol * 0.3, a:0.008, cut:420 }); }
    else if (kind === 'pluck') this.osc(d, 'triangle', f, t, 0.16, { vol, a:0.004, sus:0.05, r:0.2, pan:Math.sin(m) * 0.5 });
  },
  drum(d, c, t, k=1){
    if (c === 'k'){ this.sweep(d, 'sine', 150, 42, t, 0.18, 0.5 * k); this.noise(d, t, 0.02, 0.12 * k, 'highpass', 2500); }
    if (c === 's'){ this.noise(d, t, 0.15, 0.2 * k, 'highpass', 1300); this.sweep(d, 'triangle', 240, 130, t, 0.09, 0.2 * k); }
    if (c === 'h') this.noise(d, t, 0.035, 0.07 * k, 'highpass', 8000);
    if (c === 'o') this.noise(d, t, 0.2, 0.08 * k, 'highpass', 7000);
    if (c === 'r') this.noise(d, t, 0.03, 0.09 * k, 'bandpass', 2200, 2200, 4);
    if (c === 't') this.sweep(d, 'sine', 170, 70, t, 0.25, 0.4 * k);
  },

  // ---------- sequencer ----------
  // expands a track once into a sorted list of events: written lead and bass, plus chords built
  // on the bass notes from the notes of the piece's own scale
  arrange(name){
    if (this.scores?.[name]) return this.scores[name];
    const tr = TRACKS[name], A = ARR[name] || ARR.town, step = 60 / tr.bpm / 2, ev = [];
    const lead = parse(tr.lead), bass = parse(tr.bass);
    const scale = new Set(); for (const [n] of [...lead, ...bass]) if (n !== '-') scale.add(midi(n) % 12);
    const up = (m, lo, hi)=>{ for (let k = lo; k <= hi; k++) if (scale.has((m + k) % 12)) return m + k; return m + lo; };
    const total = Math.max(...[lead, bass].map(v=>v.reduce((a, [, d])=>a + d, 0)));
    let p = 0;
    for (const [n, d] of lead){ if (n !== '-'){ const m = midi(n); ev.push([p, d, 'lead', m]); if (d >= 2 && A.lead !== 'glass') ev.push([p, d, 'second', m - (scale.has((m - 3 + 12) % 12) ? 3 : 4)]); } p += d; }
    p = 0; const roots = [];
    for (const [n, d] of bass){ if (n !== '-'){ ev.push([p, d, 'bass', midi(n)]); for (let k = 0; k < d; k++) roots[p + k] = midi(n); } p += d; }
    for (let i = 0; i < total; i += 4){
      let r = roots[i]; if (r === undefined) continue; while (r < 48) r += 12; while (r >= 60) r -= 12;
      const ch = [r, up(r, 3, 4), up(r, 7, 7), r + 12]; for (const m of ch.slice(0, 3)) ev.push([i, 4, 'pad', m]);
      for (let k = 0; k < 4; k++) ev.push([i + k, 1, 'arp', ch[[0, 2, 1, 3][k]] + 12]);
    }
    if (A.drums) for (let i = 0; i < total; i++) for (const c of KITS[A.drums][i % 8]) ev.push([i, 1, 'drum', c]);
    ev.sort((a, b)=>a[0] - b[0]);
    return (this.scores ||= {})[name] = { ev, step, total, A };
  },
  play(name, force=false){
    this.want = name;
    if (!this.ctx || (!force && this.current === name)) return;
    this.stop();
    if (!TRACKS[name]) return;
    this.current = name;
    const S = this.arrange(name), A = S.A, d = this.music; d.wet.gain.value = A.wet;
    let i = 0, base = this.ctx.currentTime + 0.1, bar = 0;
    const pump = ()=>{
      if (!this.musicOn){ return; }
      // after a pause (hidden tab, music off) continue from now instead of catching up
      if (base + S.ev[i][0] * S.step < this.ctx.currentTime - 0.5) base = this.ctx.currentTime + 0.05 - S.ev[i][0] * S.step;
      while (base + S.ev[i][0] * S.step < this.ctx.currentTime + 0.45){
        const [at, len, kind, v] = S.ev[i], t = Math.max(this.ctx.currentTime, base + at * S.step), dur = len * S.step * 0.96;
        if (kind === 'lead') this.voice(A.lead, d, v, t, dur, 0.1);
        else if (kind === 'second') this.voice(A.lead, d, v, t, dur, 0.032);
        else if (kind === 'bass') this.voice('bass', d, v, t, dur, 0.2);
        else if (kind === 'pad'){ for (const k of [-7, 7]) this.osc(d, 'sawtooth', hz(v), t, dur, { vol:A.pad * 0.5, a:0.18, r:0.5, detune:k, cut:750, sus:1, pan:k / 12 }); }
        else if (kind === 'arp') this.voice('pluck', d, v, t, dur, A.arp * 1.7);
        else if (kind === 'drum' && bar + at >= 0) this.drum(d, v, t, A.drums === 'soft' ? 0.35 : A.drums === 'march' ? 0.5 : 0.85);
        if (++i >= S.ev.length){ i = 0; base += S.total * S.step; bar++; }
      }
    };
    pump();
    this.timer = setInterval(pump, 130);
  },
  stop(){
    clearInterval(this.timer); this.timer = null; this.current = null;
    if (this.music){ const old = this.music; old.gain.setTargetAtTime(0, this.ctx.currentTime, 0.08); setTimeout(()=>{ old.disconnect(); old.wet.disconnect(); }, 700); this.bus(); }
  },
  jingle(name){
    if (!this.ctx) return;
    const j = JINGLES[name], step = 60 / j.bpm / 2, t0 = this.ctx.currentTime + 0.02;
    for (const [src, kind, vol] of [[j.lead, 'glass', 0.16], [j.lead, 'flute', 0.05], [j.bass, 'bass', 0.26]]){
      let t = t0; for (const [n, d] of parse(src)){ if (n !== '-') this.voice(kind, this.sfxGain, midi(n), t, d * step, vol); t += d * step; }
    }
  },

  // ---------- effects ----------
  sfx(name){
    if (!this.ctx) return;
    const t = this.ctx.currentTime, g = this.sfxGain, W = (type, a, b, d, v, at=0)=>this.sweep(g, type, a, b, t + at, d, v), N = (d, v, type, a, b, at=0, q)=>this.noise(g, t + at, d, v, type, a, b, q);
    switch (name){
      case 'cursor': W('sine', 1200, 1250, 0.04, 0.12); break;
      case 'ok': W('sine', 880, 890, 0.08, 0.14); W('sine', 1320, 1330, 0.14, 0.12, 0.05); break;
      case 'cancel': W('sine', 520, 330, 0.12, 0.14); break;
      case 'swing': N(0.2, 0.25, 'bandpass', 700, 3800, 0.1, 1.2); break;
      case 'hit': N(0.14, 0.5, 'lowpass', 2600, 300); W('sine', 190, 55, 0.16, 0.5); N(0.05, 0.25, 'highpass', 3500, 5000); break;
      case 'crit': N(0.28, 0.6, 'lowpass', 4200, 200); W('sine', 230, 38, 0.32, 0.65); W('sawtooth', 900, 120, 0.2, 0.12); N(0.4, 0.14, 'highpass', 5000, 2500, 0.03); break;
      case 'good': W('sine', 1320, 1330, 0.1, 0.16); W('sine', 1760, 1770, 0.16, 0.12, 0.04); break;
      case 'perfect': [1568, 2093, 2637, 3136].forEach((f, i)=>W('sine', f, f * 1.002, 0.35, 0.12, i * 0.035)); N(0.25, 0.08, 'highpass', 7000, 9000); break;
      case 'break': N(0.5, 0.45, 'highpass', 2200, 6500); for (let i = 0; i < 7; i++){ const f = 1800 + Math.random() * 3600; W('triangle', f, f * 0.96, 0.22, 0.09, i * 0.03); } W('sine', 160, 34, 0.5, 0.7); break;
      case 'limit': W('sawtooth', 90, 900, 0.55, 0.12); N(0.6, 0.2, 'bandpass', 300, 5000, 0, 1); W('sine', 60, 45, 0.9, 0.5, 0.5); break;
      case 'magic': [523, 659, 784, 1046].forEach((f, i)=>W('triangle', f, f * 1.5, 0.35, 0.09, i * 0.06)); N(0.5, 0.06, 'highpass', 4000, 9000); break;
      case 'heal': [659, 784, 988, 1319].forEach((f, i)=>W('sine', f, f, 0.5, 0.13, i * 0.08)); break;
      case 'door': N(0.12, 0.3, 'lowpass', 900, 200); W('sine', 120, 70, 0.14, 0.35, 0.08); break;
      case 'chest': N(0.1, 0.2, 'lowpass', 1500, 400); this.jingle('item'); break;
      case 'encounter': W('sawtooth', 110, 1200, 0.45, 0.13); N(0.5, 0.3, 'bandpass', 400, 6000, 0, 1.2); W('sine', 70, 40, 0.6, 0.6, 0.1); break;
      case 'motor': for (let i = 0; i < 16; i++) W('sawtooth', 62 + (i % 2) * 14 + i * 2.5, 40, 0.09, 0.16, i * 0.07); N(1.1, 0.25, 'lowpass', 260, 520); W('square', 330, 328, 0.16, 0.06, 1.15); W('square', 415, 412, 0.16, 0.05, 1.15); break;
      case 'key': N(0.03, 0.12, 'bandpass', 2600 + Math.random() * 1200, 1800, 0, 2); break;
      case 'bump': W('sine', 110, 70, 0.08, 0.3); break;
      case 'step': N(0.05, 0.05 + Math.random() * 0.02, 'lowpass', 900 + Math.random() * 500, 300); break;
      case 'grass': N(0.09, 0.05, 'bandpass', 3000 + Math.random() * 1500, 5000, 0, 0.8); break;
      case 'buff': W('triangle', 392, 784, 0.22, 0.14); W('triangle', 587, 1175, 0.24, 0.12, 0.09); break;
      case 'level': this.jingle('victory'); break;
      case 'alert': W('square', 700, 1100, 0.1, 0.07); W('square', 1100, 1150, 0.14, 0.07, 0.09); break;
      case 'el_fuoco': N(0.7, 0.45, 'lowpass', 500, 2600); N(0.5, 0.15, 'bandpass', 1500, 500, 0.1); break;
      case 'el_ghiaccio': for (let i = 0; i < 6; i++){ const f = 2200 + i * 420; W('sine', f, f * 0.98, 0.3, 0.07, i * 0.03); } N(0.3, 0.2, 'highpass', 5000, 3000); break;
      case 'el_tuono': N(0.09, 0.7, 'highpass', 1500, 5000); N(0.9, 0.55, 'lowpass', 1100, 70, 0.04); W('sawtooth', 1800, 60, 0.12, 0.2); break;
      case 'el_vento': N(0.7, 0.35, 'bandpass', 500, 2600, 0, 1.6); N(0.5, 0.2, 'bandpass', 2400, 700, 0.15, 2); break;
      case 'el_terra': N(0.6, 0.6, 'lowpass', 420, 60); W('sine', 85, 30, 0.6, 0.7); for (let i = 0; i < 5; i++) N(0.06, 0.2, 'lowpass', 1200, 300, 0.1 + i * 0.07); break;
      case 'el_acqua': N(0.6, 0.35, 'lowpass', 2400, 350); for (let i = 0; i < 6; i++) W('sine', 420 + Math.random() * 500, 900 + Math.random() * 700, 0.09, 0.1, i * 0.06); break;
      case 'el_sacro': [784, 988, 1175, 1568].forEach((f, i)=>{ W('sine', f, f, 0.9, 0.1, i * 0.03); W('sine', f * 2, f * 2, 0.6, 0.03, i * 0.03); }); break;
      case 'el_oscurita': W('sawtooth', 240, 36, 0.8, 0.2); N(0.45, 0.25, 'bandpass', 3000, 200, 0, 2); W('sine', 70, 28, 0.5, 0.7, 0.42); break;
      case 'el_neutro': W('triangle', 300, 1500, 0.25, 0.16); N(0.4, 0.3, 'bandpass', 3000, 500, 0.08); break;
      default: break;
    }
  },
};
