// Shared plumbing for the incumbent capture tools: a local server, a disposable headless Chrome and one CDP connection per page.
// Nothing here writes to a real profile, and only processes started here are stopped here.
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { mkdtempSync, readFileSync, rmSync, existsSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const here = path.dirname(fileURLToPath(import.meta.url));
export const root = path.resolve(here, '../../..');
export const CHROME = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.wasm': 'application/wasm', '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.woff2': 'font/woff2', '.jpg': 'image/jpeg' };

/** A read-only static server for the worktree. `/dev` is served (Interval.exe serves it too, to its own window).
 *  `overlay` maps a URL prefix to another folder, read only: used for the prepared pack that lives in C:/dev/Interval. */
export async function serve({ dev = false, overlay = {} } = {}) {
  const log = [];
  const server = createServer((req, res) => {
    const url = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    const send = (code, body = '') => { log.push({ url, code }); res.writeHead(code, { 'Cache-Control': 'no-cache' }); res.end(body); };
    if (req.method !== 'GET' && req.method !== 'HEAD') return send(405);
    if (!dev && /^\/(dev|tools)(\/|$)/.test(url)) return send(404);
    let base = root, rel = url;
    let file = path.join(base, rel === '/' ? 'index.html' : rel);
    if (!existsSync(file)) for (const [prefix, folder] of Object.entries(overlay)) if (url.startsWith(prefix)) { base = folder; file = path.join(folder, url.slice(prefix.length)); }
    if (!path.resolve(file).startsWith(path.resolve(base)) || !existsSync(file) || !statSync(file).isFile()) return send(404);
    const body = readFileSync(file);
    log.push({ url, code: 200, bytes: body.length });
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream', 'Content-Length': body.length, 'Cache-Control': 'no-cache' });
    res.end(req.method === 'HEAD' ? undefined : body);
  });
  await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
  return { base: `http://127.0.0.1:${server.address().port}/`, log, close: () => new Promise((ok) => { server.closeAllConnections?.(); server.close(ok); }) };
}

export class CDP {
  constructor(url) {
    this.ws = new WebSocket(url); this.id = 0; this.wait = new Map(); this.on = new Map();
    this.ws.onmessage = (m) => {
      const d = JSON.parse(m.data);
      if (d.id && this.wait.has(d.id)) { const [ok, no] = this.wait.get(d.id); this.wait.delete(d.id); d.error ? no(Error(d.error.message)) : ok(d.result); }
      else if (d.method) for (const f of this.on.get(d.method) || []) f(d.params);
    };
    this.ws.onclose = () => { for (const [, no] of this.wait.values()) no(Error('Chrome closed the connection')); this.wait.clear(); };
  }
  open() { return new Promise((ok, no) => { this.ws.onopen = ok; this.ws.onerror = no; }); }
  listen(method, fn) { this.on.set(method, [...(this.on.get(method) || []), fn]); }
  send(method, params = {}) { const id = ++this.id; this.ws.send(JSON.stringify({ id, method, params })); return new Promise((ok, no) => this.wait.set(id, [ok, no])); }
  async eval(expression, { userGesture = false } = {}) {
    const r = await this.send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true, userGesture });
    if (r.exceptionDetails) throw Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
    return r.result.value;
  }
  call(fn, ...args) { return this.eval(`(${fn})(${args.map((a) => JSON.stringify(a) ?? 'undefined').join(',')})`); }
  close() { try { this.ws.close(); } catch {} }
}

export async function chrome({ width = 1280, height = 860, args = [] } = {}) {
  const profile = mkdtempSync(path.join(tmpdir(), 'iv-incumbent-'));
  const child = spawn(CHROME, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`, '--mute-audio',
    '--autoplay-policy=no-user-gesture-required', '--no-first-run', '--no-default-browser-check', '--disable-background-timer-throttling',
    '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows', `--window-size=${width},${height}`, ...args, 'about:blank'], { windowsHide: true });
  let port;
  for (let i = 0; i < 150 && !port; i++) { await sleep(100); try { port = readFileSync(path.join(profile, 'DevToolsActivePort'), 'utf8').split('\n')[0]; } catch {} }
  if (!port) { child.kill(); throw Error('Chrome did not start'); }
  const version = (await (await fetch(`http://127.0.0.1:${port}/json/version`)).json()).Browser;
  return {
    version, pid: child.pid,
    /** A page with its own request log and console log. `before` runs ahead of the app's own scripts. */
    async page(url, before = '') {
      const target = await (await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: 'PUT' })).json();
      const page = new CDP(target.webSocketDebuggerUrl);
      await page.open();
      page.requests = []; page.console = [];
      page.listen('Network.requestWillBeSent', (p) => page.requests.push({ id: p.requestId, url: p.request.url }));
      page.listen('Network.responseReceived', (p) => { const r = page.requests.find((x) => x.id === p.requestId); if (r) r.status = p.response.status; });
      page.listen('Network.loadingFailed', (p) => { const r = page.requests.find((x) => x.id === p.requestId); if (r) r.failed = p.errorText; });
      page.listen('Runtime.consoleAPICalled', (p) => { if (/warn|error/.test(p.type)) page.console.push(p.type + ': ' + p.args.map((a) => a.value ?? a.description ?? '').join(' ')); });
      page.listen('Runtime.exceptionThrown', (p) => page.console.push('exception: ' + (p.exceptionDetails.exception?.description || p.exceptionDetails.text)));
      for (const d of ['Page', 'Runtime', 'Network']) await page.send(d + '.enable');
      if (before) await page.send('Page.addScriptToEvaluateOnNewDocument', { source: before });
      await page.send('Page.navigate', { url });
      page.target = target.id;
      page.shut = async () => { page.close(); try { await fetch(`http://127.0.0.1:${port}/json/close/${target.id}`); } catch {} };
      return page;
    },
    async close() {
      child.kill();
      for (let i = 0; i < 20; i++) { await sleep(250); try { rmSync(profile, { recursive: true, force: true }); return; } catch {} }
    }
  };
}

/** Bytes left on window[name] by the page, pulled in slices. */
export async function pull(page, name) {
  const n = await page.eval(`window[${JSON.stringify(name)}]?.length || 0`), parts = [], step = 3 << 20;
  for (let i = 0; i < n; i += step) {
    const b64 = await page.eval(`(() => { const a = window[${JSON.stringify(name)}].subarray(${i}, ${Math.min(n, i + step)}); let s = ''; for (let j = 0; j < a.length; j += 0x8000) s += String.fromCharCode.apply(null, a.subarray(j, j + 0x8000)); return btoa(s); })()`);
    parts.push(Buffer.from(b64, 'base64'));
  }
  return Buffer.concat(parts);
}
