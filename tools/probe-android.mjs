// Drives the app's WebView through the DevTools protocol (forwarded to localhost:9333 by smoke-android.sh).
// The app only opens that door on an emulator. Checks that the 3D scene is really drawn on every
// quality preset, then starts a new game with real touches. Results go to smoke/probe.json.
import { writeFileSync } from 'fs';
import { execSync } from 'child_process';
const wait = ms=>new Promise(r=>setTimeout(r, ms));
let page;
for (let i = 0; i < 40 && !page; i++){ page = (await fetch('http://127.0.0.1:9333/json').then(r=>r.json()).catch(()=>[])).find(p=>p.type === 'page'); if (!page) await wait(2000); }
if (!page){ console.log('no page to inspect'); process.exit(1); }
const ws = new WebSocket(page.webSocketDebuggerUrl); await new Promise((ok, no)=>{ ws.onopen = ok; ws.onerror = no; });
let id = 0; const open = new Map(), out = { errors:[], presets:{} };
ws.onmessage = m=>{
  const d = JSON.parse(m.data);
  if (d.id){ open.get(d.id)?.(d); open.delete(d.id); }
  else if (d.method === 'Runtime.exceptionThrown') out.errors.push(d.params.exceptionDetails.exception?.description || d.params.exceptionDetails.text);
  else if (d.method === 'Runtime.consoleAPICalled' && d.params.type === 'error') out.errors.push(d.params.args.map(a=>a.value ?? a.description).join(' '));
  else if (d.method === 'Log.entryAdded' && d.params.entry.level !== 'verbose') { const t = d.params.entry.text.slice(0, 300); if (!(out.log ||= []).includes(t)) out.log.push(t); }
};
const send = (method, params={})=>new Promise(r=>{ const n = ++id; open.set(n, r); ws.send(JSON.stringify({ id:n, method, params })); setTimeout(()=>{ if (open.delete(n)) r({ error:'timeout ' + method }); }, 60000); });
const run = async code=>{ const r = await send('Runtime.evaluate', { expression:`(async()=>{${code}})()`, awaitPromise:true, returnByValue:true }); return r.result?.exceptionDetails ? { failed:r.result.exceptionDetails.exception?.description } : r.result?.result?.value ?? r; };
// DevTools screenshots leave the canvases out: take the whole screen instead
const shot = async name=>{ await wait(2500); writeFileSync(`smoke/${name}.png`, execSync('adb exec-out screencap -p', { maxBuffer:1 << 26 })); };
await send('Runtime.enable'); await send('Log.enable'); await send('Page.enable');
for (let i = 0; i < 60; i++){ if (await run('return !!window.__game?.Game.top()') === true) break; await wait(2000); }

out.gl = await run(`const { Gfx } = await import('./js/gfx/gfx.js'), gl = Gfx.renderer.getContext(), d = gl.getExtension('WEBGL_debug_renderer_info');
  return { q:Gfx.q, size:[innerWidth, innerHeight, devicePixelRatio], renderer:gl.getParameter(d ? d.UNMASKED_RENDERER_WEBGL : gl.RENDERER), ua:navigator.userAgent, maxSamples:gl.getParameter(gl.MAX_SAMPLES),
    halfSamples:[...(gl.getInternalformatParameter(gl.RENDERBUFFER, gl.RGBA16F, gl.SAMPLES) || [])], ext:gl.getSupportedExtensions() }`);
// mean brightness of the scene target, right after the 3D pass, plus GL errors
const measure = `const { Gfx } = await import('./js/gfx/gfx.js'); const THREE = await import('three'); const gl = Gfx.renderer.getContext();
  const mean = ()=>{ if (!Gfx.composer) return null; const rt = Gfx.scenePass.rt, s = []; if (rt.texture.type !== THREE.HalfFloatType) return null; const b = new Uint16Array(4); for (let i = 0; i < 64; i++){ Gfx.renderer.readRenderTargetPixels(rt, Math.floor(rt.width * (i % 8 + .5) / 8), Math.floor(rt.height * ((i >> 3) + .5) / 8), 1, 1, b); s.push((THREE.DataUtils.fromHalfFloat(b[0]) + THREE.DataUtils.fromHalfFloat(b[1]) + THREE.DataUtils.fromHalfFloat(b[2])) / 3); } return +(s.reduce((a, v)=>a + v, 0) / 64).toFixed(4); };
  const screen = ()=>{ const c = document.createElement('canvas'); c.width = 32; c.height = 18; const x = c.getContext('2d'); x.drawImage(Gfx.canvas, 0, 0, 32, 18); const d = x.getImageData(0, 0, 32, 18).data; let a = 0; for (let i = 0; i < d.length; i += 4) a += d[i] + d[i + 1] + d[i + 2]; return +(a / 32 / 18 / 765).toFixed(4); };
  const frame = ()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r({ scene:mean(), screen:screen() }))));
  const errs = ()=>{ const e = []; let k; while ((k = gl.getError()) && e.length < 9) e.push(k); return e; }; errs();`;
for (const q of ['ultra', 'alta', 'media', 'bassa']){
  out.presets[q] = await run(`${measure} Gfx.setQuality('${q}', true); await frame(); const a = await frame(); return { ...a, samples:Gfx.composer ? Gfx.scenePass.rt.samples : 0, msaaOk:Gfx.msaaOk, gl:errs(), t:Math.round(performance.now()) };`);
  await shot('q-' + q);
}
if (process.env.DEEP) out.deep = await run(`${measure} const o = {}; Gfx.setQuality('media', true); const rt = Gfx.scenePass.rt;
  const tryIt = async (n, f)=>{ f(); rt.dispose(); errs(); o[n] = { ...(await frame()), gl:errs() }; };
  await tryIt('samples0', ()=>{ rt.samples = 0; }); await tryIt('samples4', ()=>{ rt.samples = 4; });
  await tryIt('samples4-noDepthResolve', ()=>{ rt.resolveDepthBuffer = false; });
  await tryIt('samples4-depth16', ()=>{ rt.resolveDepthBuffer = true; rt.depthTexture.dispose(); rt.depthTexture = new THREE.DepthTexture(rt.width, rt.height, THREE.UnsignedShortType); });
  await tryIt('samples4-depth32f', ()=>{ rt.depthTexture.dispose(); rt.depthTexture = new THREE.DepthTexture(rt.width, rt.height, THREE.FloatType); });
  await tryIt('samples4-rgba8', ()=>{ rt.texture.type = THREE.UnsignedByteType; });
  return o;`);
await run(`const { Gfx } = await import('./js/gfx/gfx.js'); Gfx.setQuality('media', true);`);

// a new game with real touches on the screen
const tap = async (x, y)=>{ await send('Input.dispatchTouchEvent', { type:'touchStart', touchPoints:[{ x, y }] }); await wait(120); await send('Input.dispatchTouchEvent', { type:'touchEnd', touchPoints:[] }); };
const [w, h] = out.gl.size || [800, 360], top = ()=>run('return window.__game.Game.scenes.map(s=>s.constructor.name).join(">")');
out.scenes = [await top()];
await tap(w / 2, h / 3); await wait(3000); out.scenes.push(await top()); await shot('t-menu');
const a = await run(`const r = document.querySelector('[data-btn=a]').getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]`);
for (let i = 0; i < 14; i++){ await tap(a[0], a[1]); await wait(1500); if (i % 4 === 1) out.scenes.push(await top()); }
await shot('t-game'); out.scenes.push(await top()); out.started = await run('return !!window.__game.G.s');
writeFileSync('smoke/probe.json', JSON.stringify(out, null, 1));
const dark = Object.entries(out.presets).filter(([, p])=>!(p.screen > 0.08) || p.scene === 0 || p.gl?.length);
console.log(JSON.stringify({ ...out, gl:{ ...out.gl, ext:undefined } }, null, 1));
if (dark.length) console.log('3D scene not drawn properly on:', dark.map(d=>d[0]).join(', '));
if (!out.started) console.log('touches did not start a new game');
process.exit(dark.length || !out.started || out.errors.length ? 1 : 0);
