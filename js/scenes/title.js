// Schermata del titolo: Sacro Monte al tramonto, Ste e Sofia, menu Nuova partita / Continua.
import { Game, VW, VH, choose, say, text, font, TITLE_FONT } from '../engine/core.js';
import { Input } from '../engine/input.js';
import { Audio } from '../engine/audio.js';
import { TitleView } from '../gfx/title3d.js';
import { Gfx } from '../gfx/gfx.js';
import { G, newGame, loadSave, hasSave } from '../engine/state.js';
import { store } from '../engine/store.js';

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
    opts.push({ label:'Grafica', right:{ alta:'Alta', media:'Media', bassa:'Bassa' }[Gfx.q] });
    const r = await choose(null, opts, { x:VW / 2 - 60, y:118, w:120, cancel:true });
    const pick = opts[r]?.label;
    if (pick === 'Musica'){ Audio.setMusic(!Audio.musicOn); store.set('giorno-del-si.music', Audio.musicOn ? '1' : '0'); this.openMenu(); return; }
    if (pick === 'Grafica'){ const o = ['alta', 'media', 'bassa']; Gfx.setQuality(o[(o.indexOf(Gfx.q) + 1) % 3]); this.exit(); this.openMenu(); return; }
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
  get view(){ return this._view ||= new TitleView(); }
  exit(){ this._view?.dispose(); this._view = null; }
  ui(c){
    const k = Math.min(1, this.t / 90);
    c.save(); c.globalAlpha = k;
    text(c, 'MEMORIES  OF  ETERNA', VW / 2, 13, { size:7, align:'center', color:'#ffe6f0', family:TITLE_FONT, weight:600 });
    c.shadowColor = 'rgba(255,120,150,0.85)'; c.shadowBlur = 18;
    text(c, 'Il Giorno del Sì', VW / 2, 23, { size:25, weight:700, align:'center', color:'#fff6e4', family:TITLE_FONT });
    c.shadowBlur = 0;
    const gr = c.createLinearGradient(VW / 2 - 70, 0, VW / 2 + 70, 0);
    gr.addColorStop(0, 'rgba(255,230,200,0)'); gr.addColorStop(0.5, 'rgba(255,230,200,0.9)'); gr.addColorStop(1, 'rgba(255,230,200,0)');
    c.fillStyle = gr; c.fillRect(VW / 2 - 70, 55, 140, 0.6);
    text(c, 'Cronache di Varese · Le nozze di Daverio', VW / 2, 58, { size:7, align:'center', color:'#ffe8d4', weight:600 });
    c.restore();
    if (!this.menu && k >= 1){
      c.globalAlpha = 0.55 + 0.45 * Math.sin(this.t / 18);
      text(c, 'Premi un tasto o tocca lo schermo', VW / 2, 160, { size:8, align:'center', weight:700 });
      c.globalAlpha = 1;
    }
    text(c, 'v2.0', VW - 4, VH - 9, { size:6, align:'right', color:'rgba(255,255,255,0.6)' });
  }
}
