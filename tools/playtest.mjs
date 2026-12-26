// Gioca tutta la storia da solo, dall'Accademia alle nozze, e salva una foto per ogni luogo.
//   node tools/playtest.mjs [indirizzo] [cartella delle foto]
// ABILITA=0.2 (da 0 a 1) rende il giocatore piu' o meno attento in battaglia, SECONDI e' il tempo massimo,
// EROE=fabri (riki, fabri o mirko) chi parte con Ste,
// DOPO=1 continua dopo i titoli di coda, fino all'ultima delle Ore Avanzate,
// PIEDI=1 va da un paese all'altro per strada e a cavallo invece che col carro. Serve Playwright.
import fs from 'node:fs';
import { spawn } from 'node:child_process';
import { chromium } from 'playwright';

const PORT = Number(process.env.PORT || 8137);
const LIMITE = Number(process.env.SECONDI || 180) * 1000;
const url = process.argv[2] || `http://127.0.0.1:${PORT}/`;
const dir = process.argv[3] || 'shots';
fs.mkdirSync(dir, { recursive: true });
const server = process.argv[2] ? null : spawn(process.execPath, [new URL('serve.mjs', import.meta.url).pathname, PORT], { stdio: 'ignore' });
if (server) await new Promise(r => setTimeout(r, 600));

const browser = await chromium.launch({
  executablePath: process.env.CHROME || undefined,
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
});
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
const errori = [];
page.on('pageerror', e => errori.push(e.stack));
page.on('console', m => m.type() === 'error' && errori.push(m.text()));
let finita = false;
try {
  await page.goto(url);
  await page.waitForFunction('window.ETERNA?.world?.g', null, { timeout: 60000 });
  // il gioco avanza a comando e disegna solo le foto: senza scheda video disegnare tutto sarebbe lentissimo
  await page.evaluate(async ([abilita, eroe, piedi, dopo]) => {
    const G = window.ETERNA,
      disegna = G.post.render.bind(G.post);
    let on = false;
    G.manual = 1;
    G.fast = 1;
    G.post.render = (...a) => on && disegna(...a);
    window.foto = () => {
      on = true;
      G.frame(0.001);
      on = false;
    };
    window.prova = await import(new URL('tools/bot.js', location.href).href);
    window.prova.bot.abilita = abilita;
    window.prova.bot.piedi = piedi;
    window.prova.bot.dopo = dopo;
    G.newGame(eroe);
    G.UI.go();
  }, [Number(process.env.ABILITA || 0.8), process.env.EROE || 'riki', !!process.env.PIEDI, !!process.env.DOPO]);
  let zona = '',
    n = 0;
  for (const inizio = Date.now(); !finita && Date.now() - inizio < LIMITE; ) {
    finita = await page.evaluate('prova.gioca(2)');
    const ora = await page.evaluate('ETERNA.zoneId');
    if (ora === zona) continue;
    zona = ora;
    await page.evaluate('foto()');
    await page.screenshot({ path: `${dir}/${String(n++).padStart(2, '0')}_${zona}.jpg`, type: 'jpeg', quality: 85 });
  }
  const r = await page.evaluate('({ squadra: ETERNA.S.party, si: Object.keys(ETERNA.S.flags).filter(k => k.startsWith("si_")), diario: prova.bot.diario, mosse: prova.bot.mosse, lotte: prova.bot.lotte, sconfitte: prova.bot.sconfitte, borsa: prova.borsa(), obiettivo: ETERNA.STORY.objective(), zona: ETERNA.zoneId, modo: ETERNA.mode, posto: ETERNA.P.p, stato: ETERNA.P.st, nemici: ETERNA.foes().filter(e => e.aggro).map(e => [e.n, e.p.x, e.p.z, e.st, e.hp]) })');
  console.log(r.diario.join('\n'));
  // le battaglie normali, luogo per luogo: quante, turni e secondi in media
  const zone = {};
  for (const l of r.lotte.filter(l => !l.capo)) (zone[l.zona] ||= []).push(l);
  for (const [z, L] of Object.entries(zone)) console.log(`  ${z}: ${L.length} battaglie, ${['turni', 'sec'].map(k => `${(L.reduce((s, l) => s + l[k], 0) / L.length).toFixed(1)} ${k}`).join(', ')}, vita minima ${Math.min(...L.flatMap(l => l.vita.split(' ').map(Number)))}%`);
  console.log(Object.entries(r.mosse).sort((a, b) => b[1] - a[1]).map(m => m.join(' ')).join(', '));
  console.log(`Borsa: ${JSON.stringify(r.borsa)}`);
  delete r.lotte;
  console.log(finita ? `Storia completata, sconfitte: ${r.sconfitte}, squadra: ${r.squadra}, testimoni: ${r.si}` : `Storia NON completata, fermo a: ${JSON.stringify(r)}`);
} finally {
  await browser.close();
  server?.kill();
}
if (errori.length) console.log(`Errori nella pagina: ${errori.length}\n${errori.slice(0, 5).join('\n')}`);
process.exit(finita && !errori.length ? 0 : 1);
