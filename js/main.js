// Avvio: canvas, servizio offline (PWA) e schermata del titolo.
import { Game } from './engine/core.js';
import { Audio } from './engine/audio.js';
import { G } from './engine/state.js';
import { TitleScene } from './scenes/title.js';
import { store } from './engine/store.js';

Audio.musicOn = store.get('giorno-del-si.music') !== '0';
Game.init();
Game.push(new TitleScene());
// tempo di gioco
setInterval(()=>{ if (G.s && !document.hidden) G.s.playSec = (G.s.playSec || 0) + 1; }, 1000);
// installabile e giocabile offline
// (the Android app ships every file inside the APK, so it needs no service worker)
try { if ('serviceWorker' in navigator && location.protocol !== 'file:' && !window.Capacitor?.isNativePlatform?.()) navigator.serviceWorker.register('./sw.js').catch(()=>{}); } catch {}
// per i test automatici
window.__game = { Game, G };
