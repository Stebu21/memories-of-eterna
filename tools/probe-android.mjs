// Drives the app's WebView through the DevTools protocol (forwarded to localhost:9333 by smoke-android.sh).
// The app only opens that door on an emulator. Checks that the 3D scene is really drawn on every
// quality level, starts a new game and fights a turn with real touches. Results go to smoke/probe.json.
import { writeFileSync } from 'node:fs';
import { execSync } from 'node:child_process';
const wait = ms => new Promise(r => setTimeout(r, ms));
let page;
for (let i = 0; i < 40 && !page; i++) {
  page = (await fetch('http://127.0.0.1:9333/json').then(r => r.json()).catch(() => [])).find(p => p.type === 'page');
  if (!page) await wait(2000);
}
if (!page) {
  console.log('no page to inspect');
  process.exit(1);
}
const ws = new WebSocket(page.webSocketDebuggerUrl);
await new Promise((ok, no) => ((ws.onopen = ok), (ws.onerror = no)));
let id = 0;
const open = new Map(),
  out = { errors: [], quality: {}, modes: [] };
ws.onmessage = m => {
  const d = JSON.parse(m.data);
  if (d.id) {
    open.get(d.id)?.(d);
    open.delete(d.id);
  } else if (d.method === 'Runtime.exceptionThrown') out.errors.push(d.params.exceptionDetails.exception?.description || d.params.exceptionDetails.text);
  else if (d.method === 'Runtime.consoleAPICalled' && d.params.type === 'error') out.errors.push(d.params.args.map(a => a.value ?? a.description).join(' '));
};
const send = (method, params = {}) =>
  new Promise(r => {
    const n = ++id;
    open.set(n, r);
    ws.send(JSON.stringify({ id: n, method, params }));
    setTimeout(() => open.delete(n) && r({ error: 'timeout ' + method }), 90000);
  });
const run = async code => {
  const r = await send('Runtime.evaluate', { expression: `(async()=>{const G=window.ETERNA;${code}})()`, awaitPromise: true, returnByValue: true });
  return r.result?.exceptionDetails ? { failed: r.result.exceptionDetails.exception?.description } : (r.result?.result?.value ?? r);
};
// DevTools screenshots leave the canvas out: take the whole screen instead
const shot = async name => {
  await wait(2000);
  writeFileSync(`smoke/${name}.png`, execSync('adb exec-out screencap -p', { maxBuffer: 1 << 26 }));
};
const until = async (code, n = 60) => {
  for (let i = 0; i < n; i++) {
    if ((await run(`return !!(${code})`)) === true) return true;
    await wait(1500);
  }
  return false;
};
const tap = async sel => {
  const p = await run(`const e=[...document.querySelectorAll(${JSON.stringify(sel)})].find(e=>e.getBoundingClientRect().width>0&&!e.disabled);if(!e)return null;e.scrollIntoView({block:'nearest'});const r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]`);
  if (!Array.isArray(p)) return false;
  await send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: p[0], y: p[1] }] });
  await wait(90);
  await send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  return true;
};
await send('Runtime.enable');
out.title = await until("G?.world?.g && G.mode === 'title' && document.querySelector('[data-a=new]')");
out.info = await run(`const { VERSIONE } = await import('./js/data.js'); const gl = document.getElementById('c').getContext('webgl2'), d = gl?.getExtension('WEBGL_debug_renderer_info');
  return { version: VERSIONE, size: [innerWidth, innerHeight, devicePixelRatio], renderer: d && gl.getParameter(d.UNMASKED_RENDERER_WEBGL), ua: navigator.userAgent, worker: !!navigator.serviceWorker?.controller }`);
// mean brightness of what is on the canvas, plus GL errors
for (const q of [2, 1, 0]) {
  out.quality[q] = await run(`G.set.q = ${q}; G.applySet(); const c = document.getElementById('c'), gl = c.getContext('webgl2');
    while (gl.getError()); for (let i = 0; i < 4; i++) await new Promise(r => requestAnimationFrame(r));
    const s = document.createElement('canvas'); s.width = 32; s.height = 18; const x = s.getContext('2d'); G.post.render(G.scene, G.cam); x.drawImage(c, 0, 0, 32, 18);
    const d = x.getImageData(0, 0, 32, 18).data; let a = 0; for (let i = 0; i < d.length; i += 4) a += d[i] + d[i + 1] + d[i + 2];
    return { light: +(a / 32 / 18 / 765).toFixed(4), gl: gl.getError() }`);
  await shot('q-' + q);
}
// a new game with real touches
const mode = async () => out.modes.push(await run('return G.mode'));
await tap('[data-a=new]');
await wait(2500);
await shot('t-choice');
await run("[...document.querySelectorAll('button')].filter(b => b.getBoundingClientRect().width > 0).forEach(b => b.dataset.t = b.textContent.trim().slice(0, 40))");
out.choice = await run("return [...document.querySelectorAll('button[data-t]')].map(b => b.dataset.t)");
await mode();
// then straight into a battle, to see the commands answer to a finger
await run(`window.T = await import('./js/turni.js'); G.newGame('riki'); document.querySelectorAll('.eroi').forEach(e => e.remove()); document.querySelector('[data-a=new]')?.closest('nav').parentElement.remove(); G.mode = 'play'; G.regia = null; Object.assign(G.S.flags, { da_riki: 1, intro_done: 1, t_lotta: 1, t_turni: 1 }); delete G.S.flags.prologo;
  await G.enter('vedano', {}); return 1`);
await until("G.mode === 'play'");
await run(`const f = G.foes().filter(e => !e.boss)[0], P = G.P; P.p.set(f.p.x + 2.5, 0, f.p.z + 2.5); for (const c of G.compagni()) c.p.copy(P.p); G.yaw = Math.atan2(2.5, 2.5); G.attack(); return 1`);
out.battle = await until("document.querySelector('.cmd.griglia:not(.via) .vv button')");
await shot('t-battle');
await mode();
out.turn0 = await run('return G.B?.T');
await tap('.cmd.griglia .vv button:nth-child(1)');
await wait(1500);
await shot('t-target');
await tap('.cmd.elenco:not(.via) .vv button');
out.turn = await until(`G.mode !== 'turni' || G.B.T > ${Number(out.turn0) || 0}`, 30);
await shot('t-after');
writeFileSync('smoke/probe.json', JSON.stringify(out, null, 1));
console.log(JSON.stringify(out, null, 1));
const dark = Object.entries(out.quality).filter(([, p]) => !(p.light > 0.05) || p.gl);
if (dark.length) console.log('3D scene not drawn properly on:', dark.map(d => d[0]).join(', '));
process.exit(dark.length || !out.title || !out.battle || !out.turn || out.errors.length ? 1 : 0);
