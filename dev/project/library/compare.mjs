// Sound regression check: the same template song rendered by an older build of Interval and by this folder, default settings.
//   node dev/project/library/compare.mjs <old build folder> [template ids…]
// The song comes from the OLD build's own template (newSong('template:<id>')), so both builds play identical notes on paper.
// Writes out/cmp-<id>-old.wav (old build) and out/cmp-<id>.wav (this folder), plus .json with what each build loaded.
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { mkdtempSync, readFileSync, writeFileSync, rmSync, existsSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { measureWav } from '../../tools/loudness.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const nowRoot = path.resolve(here, '../../..');
const [oldRoot, ...ids0] = process.argv.slice(2);
const ids = ids0.length ? ids0 : ['ballad', 'pop', 'folk', 'synthwave', 'altrock', 'funk'];
const CHROME = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.mp3': 'audio/mpeg', '.wasm': 'application/wasm', '.woff': 'font/woff', '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json' };
function serve(root) {
  const s = createServer((req, res) => {
    let p = decodeURIComponent(req.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html';
    const f = path.join(root, p);
    if (!f.startsWith(root) || !existsSync(f) || statSync(f).isDirectory()) { res.writeHead(404).end(); return; }
    res.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream', 'cache-control': 'no-store' }).end(readFileSync(f));
  });
  return new Promise((ok) => s.listen(0, '127.0.0.1', () => ok({ s, base: `http://127.0.0.1:${s.address().port}/` })));
}
class CDP {
  constructor(url) { this.ws = new WebSocket(url); this.id = 0; this.wait = new Map(); this.ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id && this.wait.has(d.id)) { const [ok, no] = this.wait.get(d.id); this.wait.delete(d.id); d.error ? no(Error(d.error.message)) : ok(d.result); } }; }
  open() { return new Promise((ok, no) => { this.ws.onopen = ok; this.ws.onerror = no; }); }
  send(method, params = {}) { const id = ++this.id; this.ws.send(JSON.stringify({ id, method, params })); return new Promise((ok, no) => this.wait.set(id, [ok, no])); }
  async eval(expr) { const r = await this.send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true, timeout: 900000 }); if (r.exceptionDetails) throw Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value; }
  close() { try { this.ws.close(); } catch {} }
}
// In the page, for either build. `song` null: make it from this build's template.
async function inPage(id, song) {
  const B = window.IntervalBand;
  if (!song) { const sid = B.newSong('template:' + id); song = JSON.parse(JSON.stringify(B.songs[sid])); } // the build's own template, as a user would start it
  const built = B.buildSong ? B.buildSong(song, {}) : song;
  if (B.ensureRigs) await B.ensureRigs();
  if (B.ensureSounds) await B.ensureSounds(built.band, 60000, built.rigId || null, { offline: true });
  const raw = await B.renderSong(song, {});
  window.__wav = new Uint8Array(await raw.blob.arrayBuffer());
  const st = (o) => (o && typeof o === 'object' ? { ...o } : null);
  return { song, bytes: window.__wav.length, amped: raw.amped ?? null, room: raw.room ?? null, band: raw.song.band, style: raw.song.style, tempo: raw.song.tempo,
    quality: window.IntervalQuality ? ['standard', 'studio'].find((q) => window.IntervalQuality.is('audio', q)) || null : null,
    loaded: { inst: st(B.instState), hd: st(B.instHd), kits: st(B.kitState) } };
}
async function pull(page, n) {
  const parts = [];
  for (let i = 0; i < n; i += 3 << 20) parts.push(Buffer.from(await page.eval(`(() => { const a = window.__wav.subarray(${i}, ${Math.min(n, i + (3 << 20))}); let s = ''; for (let j = 0; j < a.length; j += 0x8000) s += String.fromCharCode.apply(null, a.subarray(j, j + 0x8000)); return btoa(s); })()`), 'base64'));
  return Buffer.concat(parts);
}

const oldSrv = await serve(path.resolve(oldRoot)), nowSrv = await serve(nowRoot);
const prof = mkdtempSync(path.join(tmpdir(), 'iv-cmp-'));
const chrome = spawn(CHROME, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${prof}`, '--mute-audio', '--autoplay-policy=no-user-gesture-required', '--no-first-run', '--no-default-browser-check', 'about:blank'], { windowsHide: true });
let port = null;
for (let i = 0; i < 100 && !port; i++) { await sleep(100); try { port = readFileSync(path.join(prof, 'DevToolsActivePort'), 'utf8').split('\n')[0]; } catch {} }
async function render(base, id, song) {
  const target = await (await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: 'PUT' })).json();
  const page = new CDP(target.webSocketDebuggerUrl); await page.open();
  try {
    await page.send('Page.addScriptToEvaluateOnNewDocument', { source: "try{localStorage.setItem('interval.tour.v1','done')}catch(e){}" });
    await page.send('Page.navigate', { url: base + 'index.html' });
    for (let i = 0; i < 400; i++) { await sleep(100); if (await page.eval('!!(window.IntervalBand && window.IntervalBand.renderSong && window.IntervalBand.TEMPLATES)').catch(() => false)) break; }
    const meta = await page.eval(`(${inPage})(${JSON.stringify(id)}, ${JSON.stringify(song)})`);
    return { meta, wav: await pull(page, meta.bytes) };
  } finally { page.close(); }
}
try {
  for (const id of ids) {
    try {
      const o = await render(oldSrv.base, id, null);
      const n = await render(nowSrv.base, id, o.meta.song);
      for (const [tag, r] of [['-old', o], ['', n]]) {
        const m = measureWav(r.wav);
        writeFileSync(path.join(here, 'out', `cmp-${id}${tag}.wav`), r.wav);
        const { song, ...meta } = r.meta;
        writeFileSync(path.join(here, 'out', `cmp-${id}${tag}.json`), JSON.stringify({ id, build: tag ? 'old' : 'now', seconds: m.frames / m.rate, lufs: m.integratedLUFS, truePeak: m.truePeakDBTP, ...meta }, null, 2));
        console.log(`ok   ${id}${tag || '-now'} · ${(m.frames / m.rate).toFixed(1)} s · ${m.integratedLUFS.toFixed(1)} LUFS · ${m.truePeakDBTP.toFixed(1)} dBTP · quality ${meta.quality} · amp ${meta.amped} · room ${meta.room}`);
      }
    } catch (e) { console.log(`FAIL ${id}: ${e.message.split('\n')[0]}`); }
  }
} finally { chrome.kill(); oldSrv.s.close(); nowSrv.s.close(); await sleep(500); try { rmSync(prof, { recursive: true, force: true }); } catch {} }
