// Schermata del titolo: Sacro Monte al tramonto, Ste e Sofia, menu Nuova partita / Continua.
import { Game, VW, VH, choose, say, text, font } from '../engine/core.js';
import { Input } from '../engine/input.js';
import { Audio } from '../engine/audio.js';
import { heroSheet } from '../engine/sprites.js';
import { G, newGame, loadSave, hasSave } from '../engine/state.js';

export class TitleScene {
  constructor(){ this.t = 0; this.petals = []; this.menu = false; }
  enter(){ Audio.play('title', true); }
  update(){
    this.t++;
    if (!this.menu && (Input.anyHit() || Input.tap)){ this.menu = true; Audio.unlock(); Audio.play('title'); this.openMenu(); }
  }
  async openMenu(){
    const save = loadSave();
    const opts = [{ label:'Nuova partita' }];
    if (save) opts.unshift({ label:'Continua', desc:`Salvataggio: ${save.map} — ${new Date(save.savedAt || Date.now()).toLocaleString('it-IT')}` });
    opts.push({ label:'Musica', right: Audio.musicOn ? 'Sì' : 'No' });
    const r = await choose(null, opts, { x:VW / 2 - 55, y:134, w:110, cancel:true });
    const pick = opts[r]?.label;
    if (pick === 'Musica'){ Audio.setMusic(!Audio.musicOn); localStorage.setItem('giorno-del-si.music', Audio.musicOn ? '1' : '0'); this.openMenu(); return; }
    if (!pick){ this.menu = false; return; }
    if (pick === 'Nuova partita' && save){
      const c = await choose('Sovrascrivere il salvataggio quando salverai?', ['Sì, nuova partita', 'No'], { x:VW / 2 - 90, y:100, w:180 });
      if (c !== 0){ this.openMenu(); return; }
    }
    G.s = pick === 'Continua' ? save : newGame();
    await Game.fadeOut();
    const { WorldScene } = await import('./world.js');
    Game.replace(new WorldScene());
    await Game.fadeIn();
  }
  draw(b){
    const t = this.t;
    const g = b.createLinearGradient(0, 0, 0, VH);
    g.addColorStop(0, '#1c1848'); g.addColorStop(0.45, '#b85878'); g.addColorStop(0.7, '#f8b070'); g.addColorStop(1, '#f8d8a0');
    b.fillStyle = g; b.fillRect(0, 0, VW, VH);
    for (let i = 0; i < 30; i++){ b.fillStyle = '#ffffff'; b.globalAlpha = 0.4 + 0.6 * ((i + Math.floor(t / 15)) % 4) / 4; b.fillRect((i * 89) % VW, (i * 41) % 50, 1, 1); }
    b.globalAlpha = 1;
    // il Sacro Monte col santuario in cima
    b.fillStyle = '#5a3858';
    b.beginPath(); b.moveTo(0, 130); b.lineTo(60, 92); b.lineTo(110, 70); b.lineTo(160, 46); b.lineTo(210, 72); b.lineTo(260, 90); b.lineTo(VW, 120); b.lineTo(VW, VH); b.lineTo(0, VH); b.fill();
    b.fillStyle = '#f0e0d0'; b.fillRect(150, 34, 20, 14); b.fillStyle = '#a04848'; b.beginPath(); b.moveTo(147, 35); b.lineTo(160, 26); b.lineTo(173, 35); b.fill();
    b.fillStyle = '#f0e0d0'; b.fillRect(172, 26, 6, 22); b.fillStyle = '#a04848'; b.fillRect(171, 23, 8, 4);
    b.fillStyle = '#f8e070'; b.fillRect(158, 40, 4, 6);
    // le cappelle lungo la salita
    b.fillStyle = '#f0e0d0'; for (let i = 0; i < 7; i++){ b.fillRect(60 + i * 13, 96 - i * 7, 4, 3); }
    // il lago
    b.fillStyle = '#7890c8'; b.fillRect(0, 140, VW, 40); b.fillStyle = '#a8c0f0'; for (let i = 0; i < 12; i++) b.fillRect((i * 37 + t / 3) % VW, 146 + (i % 4) * 8, 10, 1);
    b.fillStyle = '#3a2840'; b.fillRect(0, 136, VW, 6);
    // Ste e Sofia sul pontile
    const ste = heroSheet('ste', 2), sofy = heroSheet('sofy', 2);
    b.drawImage(ste[3][0], 116, 96); b.drawImage(sofy[2][0], 172, 98);
    // cuore che pulsa tra i due
    const s = 1 + Math.sin(t / 10) * 0.15;
    b.save(); b.translate(160, 104); b.scale(s, s); b.fillStyle = '#f85878';
    b.beginPath(); b.moveTo(0, 5); b.bezierCurveTo(-9, -2, -5, -9, 0, -4); b.bezierCurveTo(5, -9, 9, -2, 0, 5); b.fill(); b.restore();
    if (t % 5 === 0) this.petals.push({ x:Math.random() * VW, y:-3, v:0.3 + Math.random() * 0.4, c:['#f8a0c0', '#ffffff', '#f8e0a0'][Math.floor(Math.random() * 3)] });
    for (const p of this.petals){ p.y += p.v; p.x += Math.sin((p.y + t) / 16) * 0.3; b.fillStyle = p.c; b.fillRect(p.x, p.y, 2, 2); }
    this.petals = this.petals.filter(p=>p.y < VH);
  }
  ui(c){
    text(c, 'The Menace of Eterna', VW / 2, 12, { size:8, align:'center', color:'#f8e0f0' });
    c.save();
    c.shadowColor = '#802040'; c.shadowBlur = 0;
    text(c, 'IL GIORNO DEL SÌ', VW / 2, 22, { size:22, weight:900, align:'center', color:'#fff4d8' });
    c.restore();
    text(c, 'Cronache di Varese — Le nozze del Sacro Monte', VW / 2, 50, { size:7, align:'center', color:'#f8e0c8' });
    if (!this.menu && Math.floor(this.t / 30) % 2) text(c, 'Premi un tasto o tocca lo schermo', VW / 2, 160, { size:8, align:'center' });
    text(c, 'v1.0', VW - 4, VH - 9, { size:6, align:'right', color:'#c8b0c0' });
  }
}
