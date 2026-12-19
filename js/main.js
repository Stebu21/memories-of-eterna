// Avvio: canvas, servizio offline (PWA) e schermata del titolo.
import { Game } from './engine/core.js';
import { Audio } from './engine/audio.js';
import { G } from './engine/state.js';
import { TitleScene } from './scenes/title.js';

Audio.musicOn = localStorage.getItem('giorno-del-si.music') !== '0';
Game.init();
Game.push(new TitleScene());
// tempo di gioco
setInterval(()=>{ if (G.s && !document.hidden) G.s.playSec = (G.s.playSec || 0) + 1; }, 1000);
// installabile e giocabile offline
if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('./sw.js').catch(()=>{});
// per i test automatici
window.__game = { Game, G };
