// Headless Chrome арқылы суретке түсіру: node tools/shoot.mjs тапсырма.json
// тапсырма: [{ url, w, h, dpr, mobile, wait, steps:[{eval}|{shot:'файл.png'}|{sleep:ms}|{wheel:n}|{click:[x,y]}] }]
import { spawn } from 'node:child_process';
import { writeFileSync, readFileSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
const jobs = JSON.parse(readFileSync(process.argv[2], 'utf8'));
const dir = mkdtempSync(join(tmpdir(), 'fps-')), port = 9300 + Math.floor(Math.random() * 500);
const ch = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${dir}`, '--hide-scrollbars', '--no-first-run', '--mute-audio', `--use-angle=${process.env.ANGLE || 'd3d11'}`, '--enable-gpu', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', 'about:blank'], { stdio: 'ignore' });
const sleep = (t) => new Promise((r) => setTimeout(r, t));
const guard = setTimeout(() => { console.log('УАҚЫТ БІТТІ'); ch.kill(); process.exit(2); }, +(process.env.LIMIT || 80000));
let ok = false; for (let i = 0; i < 60 && !ok; i++) { try { await (await fetch(`http://127.0.0.1:${port}/json/version`)).json(); ok = true; } catch { await sleep(150); } }
// Әр тапсырма бөлек терезеде: фондағы қойындыда анимация тоқтап қалады
const root = new WebSocket((await (await fetch(`http://127.0.0.1:${port}/json/version`)).json()).webSocketDebuggerUrl); await new Promise((r) => (root.onopen = r));
let rid = 0; const rw = new Map(); root.onmessage = (e) => { const m = JSON.parse(e.data); rw.get(m.id)?.(m.result); };
const newWin = () => new Promise((r) => { const n = ++rid; rw.set(n, r); root.send(JSON.stringify({ id: n, method: 'Target.createTarget', params: { url: 'about:blank', newWindow: true } })); });
await Promise.all(jobs.map(async (j, ji) => {
  const { targetId } = await newWin(), t = { webSocketDebuggerUrl: `ws://127.0.0.1:${port}/devtools/page/${targetId}` };
  const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r));
  let id = 0; const wait = new Map(), logs = [];
  ws.onmessage = (e) => { const m = JSON.parse(e.data); if (m.id) { wait.get(m.id)?.(m); wait.delete(m.id); } else if (m.method === 'Runtime.exceptionThrown') logs.push('EXC ' + (m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text)); else if (m.method === 'Runtime.consoleAPICalled' && ['error', 'warning', 'log'].includes(m.params.type)) logs.push(m.params.type + ' ' + m.params.args.map((a) => a.value ?? a.description).join(' ').replace(/\s+/g, ' ').slice(0, 330)); else if (m.method === 'Network.responseReceived' && m.params.response.status >= 400) logs.push(m.params.response.status + ' ' + m.params.response.url); };
  const send = (method, params = {}) => new Promise((r) => { const n = ++id; wait.set(n, r); ws.send(JSON.stringify({ id: n, method, params })); });
  const ev = async (x) => { const r = await send('Runtime.evaluate', { expression: x, awaitPromise: true, returnByValue: true }); if (r.result?.exceptionDetails) return 'ERR ' + (r.result.exceptionDetails.exception?.description || r.result.exceptionDetails.text); return r.result?.result?.value; };
  await send('Page.enable'); await send('Runtime.enable'); await send('Network.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: j.w || 1440, height: j.h || 900, deviceScaleFactor: j.dpr || 1, mobile: !!j.mobile });
  if (j.mobile) await send('Emulation.setTouchEmulationEnabled', { enabled: true });
  if (j.reduced) await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
  if (j.cpu) await send('Emulation.setCPUThrottlingRate', { rate: j.cpu });
  if (j.init) await send('Page.addScriptToEvaluateOnNewDocument', { source: j.init });
  if (j.profile) { await send('Profiler.enable'); await send('Profiler.setSamplingInterval', { interval: 500 }); await send('Profiler.start'); }
  await send('Page.navigate', { url: j.url });
  const t0 = Date.now(); while (Date.now() - t0 < (j.wait || 15000)) { if (await ev('window.__ready===true') || logs.some((l) => l.startsWith('EXC'))) break; await sleep(100); }
  console.log(`[${ji}] дайын ${Date.now() - t0} мс`);
  if (j.profile) { // қай функция қанша уақыт алады (ішкі шақыруларымен бірге)
    const { profile: P } = (await send('Profiler.stop')).result, N = new Map(P.nodes.map((n) => [n.id, n])), self = new Map(), tot = new Map();
    P.samples.forEach((id, i) => self.set(id, (self.get(id) || 0) + P.timeDeltas[i] / 1000)); const nm = (n) => n.callFrame.functionName + ' ' + n.callFrame.url.split('/').pop() + ':' + n.callFrame.lineNumber;
    const walk = (n, seen) => { const k = nm(n), own = !seen.has(k); if (own) seen.add(k); let t = self.get(n.id) || 0; for (const c of n.children || []) t += walk(N.get(c), seen); if (own) { seen.delete(k); tot.set(k, (tot.get(k) || 0) + t); } return t; }; walk(P.nodes[0], new Set());
    console.log([...tot].filter(([k]) => !/^\((root|idle|program)|^ :/.test(k)).sort((a, b) => b[1] - a[1]).slice(0, 34).map(([k, v]) => Math.round(v) + ' мс  ' + k).join('\n'));
  }
  for (const s of j.steps || []) {
    if (s.eval) { const v = await ev(s.eval); if (v !== undefined && !s.quiet) console.log(`[${ji}]`, typeof v === 'string' ? v : JSON.stringify(v)); }
    if (s.size) { await send('Emulation.setDeviceMetricsOverride', { width: s.size[0], height: s.size[1], deviceScaleFactor: s.size[2] || j.dpr || 1, mobile: !!j.mobile }); await sleep(350); }
    if (s.go) { await send('Page.navigate', { url: s.go }); await sleep(300); for (let i = 0; i < 80 && !(await ev('window.__ready===true')); i++) await sleep(100); }
    if (s.save) { const v = await ev(s.save.expr); writeFileSync(s.save.file, Buffer.from(String(v).split(',')[1], 'base64')); }
    if (s.saveAll) { const v = JSON.parse(await ev(s.saveAll)); for (const [f, u] of Object.entries(v)) writeFileSync(f, Buffer.from(u.split(',')[1], 'base64')); console.log(`[${ji}] сақталды`, Object.keys(v).length); }
    if (s.until) for (let i = 0; i < 260 && !(await ev(s.until)); i++) await sleep(200);
    if (s.sleep) await sleep(s.sleep);
    if (s.click) { const [x, y] = s.click; for (const type of ['mousePressed', 'mouseReleased']) await send('Input.dispatchMouseEvent', { type, x, y, button: 'left', clickCount: 1 }); }
    if (s.move) await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: s.move[0], y: s.move[1] });
    if (s.wheel) await send('Input.dispatchMouseEvent', { type: 'mouseWheel', x: s.at?.[0] || 400, y: s.at?.[1] || 400, deltaX: 0, deltaY: s.wheel });
    if (s.shot) { const r = await send('Page.captureScreenshot', { format: s.shot.endsWith('jpg') ? 'jpeg' : 'png', quality: 88, captureBeyondViewport: !!s.full, clip: s.clip && { x: s.clip[0], y: s.clip[1], width: s.clip[2], height: s.clip[3], scale: s.clip[4] || 1 } }); writeFileSync(s.shot, Buffer.from(r.result.data, 'base64')); }
  }
  [...new Set(logs)].slice(0, 12).forEach((l) => console.log(`[${ji}] ${l}`));
}));
clearTimeout(guard); ch.kill(); await sleep(400); try { rmSync(dir, { recursive: true, force: true }); } catch {}
process.exit(0);
