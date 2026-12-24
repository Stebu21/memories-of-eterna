// Title screen: the Sacro Monte at dusk under Eterna's frozen clock, the four friends on the shore, New game / Continue menu.
import { Game, VW, VH, choose, say, text, font, TITLE_FONT } from '../engine/core.js';
import { Input } from '../engine/input.js';
import { Audio } from '../engine/audio.js';
import { TitleView } from '../gfx/title3d.js';
import { Gfx } from '../gfx/gfx.js';
import { G, newGame, loadSave, readSave, SAVE_KEY } from '../engine/state.js';
import { MAPS } from '../data/maps.js';
import { optionsMenu } from './menu.js';

export class TitleScene {
  constructor(){ this.t = 0; this.petals = []; this.menu = false; }
  enter(){ Audio.play('title', true); }
  update(){
    this.t++;
    if (!this.menu && (Input.anyHit() || Input.tap)){ this.menu = true; Audio.unlock(); Audio.play('title'); this.openMenu(); }
  }
  async openMenu(){
    const save = loadSave(), man = readSave(SAVE_KEY);
    const when = v=>`${MAPS[v.map]?.name || v.map}, livello ${Math.max(...v.party.map(id=>v.chars[id].level))} — ${new Date(v.savedAt || Date.now()).toLocaleString('it-IT', { dateStyle:'short', timeStyle:'short' })}`;
    const opts = [{ label:'Nuova partita', id:'new' }];
    if (man && save && man.savedAt !== save.savedAt) opts.unshift({ label:'Carica', id:'load', desc:'Il tuo salvataggio: ' + when(man) });
    if (save) opts.unshift({ label:'Continua', id:'go', desc:when(save) });
    opts.push({ label:'Opzioni', id:'opt' });
    const r = await choose(null, opts, { x:VW / 2 - 60, y:112, w:120, cancel:true });
    const pick = opts[r]?.id;
    if (pick === 'opt'){ const q = Gfx.q; await optionsMenu({ x:VW / 2 - 80, y:18, w:160 }); if (q !== Gfx.q) this.exit(); this.openMenu(); return; }
    if (!pick){ this.menu = false; return; }
    if (pick === 'new' && save){
      const c = await choose('Il salvataggio automatico ripartirà da capo. Il tuo salvataggio manuale resta.', ['Sì, nuova partita', 'No'], { x:VW / 2 - 100, y:92, w:200 });
      if (c !== 0){ this.openMenu(); return; }
    }
    G.s = pick === 'go' ? save : pick === 'load' ? man : newGame();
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
    text(c, 'MEMORIES  OF  ETERNA', VW / 2, 13, { size:7, align:'center', color:'#e8dcff', family:TITLE_FONT, weight:600 });
    c.shadowColor = 'rgba(150,90,255,0.9)'; c.shadowBlur = 18;
    text(c, 'I Sigilli delle Ore', VW / 2, 23, { size:24, weight:700, align:'center', color:'#fff2d8', family:TITLE_FONT });
    c.shadowBlur = 0;
    const gr = c.createLinearGradient(VW / 2 - 70, 0, VW / 2 + 70, 0);
    gr.addColorStop(0, 'rgba(220,200,255,0)'); gr.addColorStop(0.5, 'rgba(220,200,255,0.9)'); gr.addColorStop(1, 'rgba(220,200,255,0)');
    c.fillStyle = gr; c.fillRect(VW / 2 - 70, 55, 140, 0.6);
    text(c, 'Cronache di Varese', VW / 2, 58, { size:7, align:'center', color:'#e8e0ff', weight:600 });
    c.restore();
    if (!this.menu && k >= 1){
      c.globalAlpha = 0.55 + 0.45 * Math.sin(this.t / 18);
      text(c, 'Premi un tasto o tocca lo schermo', VW / 2, 160, { size:8, align:'center', weight:700 });
      c.globalAlpha = 1;
    }
    text(c, 'Per Riki, Fabri e Gnagno: compagni di ogni avventura', VW / 2, VH - 9, { size:6, align:'center', color:'rgba(255,240,215,0.85)', weight:600 });
    text(c, 'v3.1', VW - 4, VH - 9, { size:6, align:'right', color:'rgba(255,255,255,0.6)' });
  }
}
