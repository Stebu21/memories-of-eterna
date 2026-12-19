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

export const Audio = {
  ctx:null, master:null, music:null, sfxGain:null, current:null, timer:null, enabled:true, musicOn:true,
  vol:0.8,
  unlock(){
    if (this.ctx){ if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.master = this.ctx.createGain(); this.master.gain.value = this.vol; this.master.connect(this.ctx.destination);
    this.music = this.ctx.createGain(); this.music.gain.value = this.musicOn ? 0.5 : 0; this.music.connect(this.master);
    this.sfxGain = this.ctx.createGain(); this.sfxGain.gain.value = 0.6; this.sfxGain.connect(this.master);
    if (this.want) this.play(this.want, true);
  },
  setMusic(on){ this.musicOn = on; if (this.music) this.music.gain.value = on ? 0.5 : 0; },
  tone(dest, type, f, t, dur, vol){
    if (!f) return;
    const o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = type; o.frequency.value = f;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.01);
    g.gain.setValueAtTime(vol, t + Math.max(0.02, dur * 0.7));
    g.gain.linearRampToValueAtTime(0, t + dur * 0.98);
    o.connect(g); g.connect(dest); o.start(t); o.stop(t + dur);
  },
  play(name, force=false){
    this.want = name;
    if (!this.ctx || (!force && this.current === name)) return;
    this.stop();
    const tr = TRACKS[name];
    if (!tr) return;
    this.current = name;
    const step = 60 / tr.bpm / 2;   // un ottavo
    const voices = [[parse(tr.lead), 'square', 0.09], [parse(tr.bass), 'triangle', 0.22]];
    const lens = voices.map(([v])=>v.reduce((a, [, d])=>a + d, 0));
    const loop = Math.max(...lens) * step;
    let start = this.ctx.currentTime + 0.08;
    const schedule = ()=>{
      // programma il giro successivo con un po' d'anticipo
      while (start < this.ctx.currentTime + 1.5){
        for (const [v, type, vol] of voices){
          let t = start;
          for (const [n, d] of v){ if (n !== '-') this.tone(this.music, type, freq(n), t, d * step, vol); t += d * step; }
        }
        start += loop;
      }
    };
    schedule();
    this.timer = setInterval(schedule, 400);
  },
  stop(){ clearInterval(this.timer); this.timer = null; this.current = null; if (this.music){ const old = this.music; old.gain.setTargetAtTime(0, this.ctx.currentTime, 0.05); setTimeout(()=>old.disconnect(), 400); this.music = this.ctx.createGain(); this.music.gain.value = this.musicOn ? 0.5 : 0; this.music.connect(this.master); } },
  jingle(name){
    if (!this.ctx) return;
    const j = JINGLES[name]; const step = 60 / j.bpm / 2;
    let t0 = this.ctx.currentTime + 0.02;
    for (const [src, type, vol] of [[j.lead, 'square', 0.1], [j.bass, 'triangle', 0.25]]){
      let t = t0; for (const [n, d] of parse(src)){ if (n !== '-') this.tone(this.sfxGain, type, freq(n), t, d * step, vol); t += d * step; }
    }
  },
  sfx(name){
    if (!this.ctx) return;
    const t = this.ctx.currentTime, g = this.sfxGain;
    const sweep = (type, f0, f1, dur, vol=0.2)=>{
      const o = this.ctx.createOscillator(), a = this.ctx.createGain();
      o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur);
      a.gain.setValueAtTime(vol, t); a.gain.exponentialRampToValueAtTime(0.001, t + dur);
      o.connect(a); a.connect(g); o.start(t); o.stop(t + dur);
    };
    const noise = (dur, vol=0.3, hp=800)=>{
      const b = this.ctx.createBuffer(1, Math.floor(this.ctx.sampleRate * dur), this.ctx.sampleRate);
      const d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
      const s = this.ctx.createBufferSource(), f = this.ctx.createBiquadFilter(), a = this.ctx.createGain();
      f.type = 'highpass'; f.frequency.value = hp; a.gain.value = vol;
      s.buffer = b; s.connect(f); f.connect(a); a.connect(g); s.start(t);
    };
    switch (name){
      case 'cursor': sweep('square', 880, 900, 0.04, 0.08); break;
      case 'ok': sweep('square', 660, 1320, 0.08, 0.1); break;
      case 'cancel': sweep('square', 440, 220, 0.08, 0.1); break;
      case 'hit': noise(0.12, 0.35, 600); sweep('square', 220, 80, 0.1, 0.12); break;
      case 'crit': noise(0.2, 0.45, 300); sweep('sawtooth', 400, 60, 0.2, 0.15); break;
      case 'magic': sweep('triangle', 300, 1400, 0.35, 0.2); sweep('square', 600, 2400, 0.3, 0.05); break;
      case 'heal': sweep('triangle', 500, 1000, 0.25, 0.2); setTimeout(()=>this.ctx && sweep('triangle', 750, 1500, 0.25, 0.15), 90); break;
      case 'door': noise(0.15, 0.2, 200); break;
      case 'chest': this.jingle('item'); break;
      case 'encounter': sweep('square', 200, 1600, 0.4, 0.12); noise(0.3, 0.1, 2000); break;
      case 'bump': sweep('square', 120, 90, 0.06, 0.08); break;
      case 'buff': sweep('square', 400, 800, 0.15, 0.1); setTimeout(()=>this.ctx && sweep('square', 600, 1200, 0.15, 0.1), 100); break;
      case 'level': this.jingle('victory'); break;
      default: break;
    }
  },
};
