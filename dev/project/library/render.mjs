// S-M · Write the band. Render Jam tracks through the app's own WAV export (IntervalBand.renderSong), Studio tier, one pass as written.
// Headless Chrome over the DevTools protocol, a disposable profile, a fresh page per track, the dev server on a free port.
//   node dev/project/library/render.mjs four-chords-g [more ids]      from dev/src/band/tracks-v2.json
//   node dev/project/library/render.mjs --file draft.json [--tag new]  a draft file ({...} or [{...}])
//   --solo gtr|keys|synth|bass|drums                                  render one part alone (sound checks)
//   --baseline <git-rev>                                              the version of the library at that commit (old vs new)
// Output: dev/project/library/out/<id>[-tag].wav and .json (local only; out/ is ignored by Git).
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync, rmSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { readLibrary, arrangeTrack } from './lib.mjs';
import { measureWav } from '../../tools/loudness.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '../../..');
const outDir = path.join(here, 'out');
mkdirSync(outDir, { recursive: true });
const CHROME = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const sha = (b) => createHash('sha256').update(b).digest('hex');

class CDP {
  constructor(url) { this.ws = new WebSocket(url); this.id = 0; this.wait = new Map(); this.events = [];
    this.ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id && this.wait.has(d.id)) { const [ok, no] = this.wait.get(d.id); this.wait.delete(d.id); d.error ? no(Error(d.error.message)) : ok(d.result); } else if (d.method) this.events.push(d); }; }
  open() { return new Promise((ok, no) => { this.ws.onopen = ok; this.ws.onerror = no; }); }
  send(method, params = {}) { const id = ++this.id; this.ws.send(JSON.stringify({ id, method, params })); return new Promise((ok, no) => this.wait.set(id, [ok, no])); }
  async eval(expr, timeout = 600000) {
    const r = await this.send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true, timeout });
    if (r.exceptionDetails) throw Error((r.exceptionDetails.exception && r.exceptionDetails.exception.description) || r.exceptionDetails.text);
    return r.result.value;
  }
  close() { try { this.ws.close(); } catch {} }
}

// Runs in the page. Mirrors dev/tools/master_controls.cjs prepare(): prefs and players from the entry, then the export.
async function inPage(song, prefs) {
  const B = window.IntervalBand;
  for (let i = 0; i < 200 && !(B && B.ensureRigs); i++) await new Promise((r) => setTimeout(r, 100));
  await B.ensureRigs();
  await window.IntervalRhythm?.feelReady;
  B.setPrefs({ style: prefs.style, room: prefs.room, bleed: prefs.bleed, arc: prefs.arc, moments: 'off' });
  for (const [k, p] of Object.entries(song.band)) {
    const patch = { on: !!p.on, vol: p.vol };
    if (k === 'drums') patch.kit = p.kit; else { patch.voice = p.voice; if (p.part) patch.part = p.part; }
    B.setPlayer(k, patch);
  }
  B.setRig(prefs.rig || null);
  const built = B.buildSong(song, {});
  await B.ensureSounds(built.band, 60000, built.rigId, { offline: true });
  const raw = await B.renderSong(song, {});
  window.__wav = new Uint8Array(await raw.blob.arrayBuffer());
  const q = window.IntervalQuality && window.IntervalQuality.is('audio', 'studio');
  return { bytes: window.__wav.length, amped: raw.amped, room: raw.room, studio: !!q, seed: raw.song.seed, tempo: raw.song.tempo,
    key: raw.song.key, style: raw.song.style, rig: raw.song.rigId || null, band: raw.song.band,
    // which recordings were really there: anything not 'ready' played the engine's stand-in model instead
    loaded: { inst: { ...(B.instState || {}) }, hd: { ...(B.instHd || {}) }, kits: { ...(B.kitState || {}) }, chug: B.chug ? B.chug() : null } };
}

async function pull(page, n) {
  const parts = [];
  const step = 3 << 20;
  for (let i = 0; i < n; i += step) {
    const b64 = await page.eval(`(() => { const a = window.__wav.subarray(${i}, ${Math.min(n, i + step)}); let s = ''; for (let j = 0; j < a.length; j += 0x8000) s += String.fromCharCode.apply(null, a.subarray(j, j + 0x8000)); return btoa(s); })()`);
    parts.push(Buffer.from(b64, 'base64'));
  }
  return Buffer.concat(parts);
}

const args = process.argv.slice(2);
const opt = (k) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : null; };
const tag = opt('--tag');
let pool;
if (opt('--file')) { pool = [(await import('./lib.mjs')).fromDraft(opt('--file'))]; }
else if (opt('--baseline')) pool = JSON.parse(execFileSync('git', ['show', opt('--baseline') + ':dev/src/band/tracks-v2.json'], { cwd: root, maxBuffer: 64 << 20 }).toString()).tracks;
else pool = readLibrary().tracks;
const skip = new Set(['--file', '--tag', '--baseline', '--solo'].flatMap((k) => (opt(k) ? [k, opt(k)] : [])));
const ids = args.filter((a) => !a.startsWith('--') && !skip.has(a)).map((a) => (a.startsWith('v2:') ? a : 'v2:' + a));
const todo = (ids.length ? ids.map((id) => pool.find((t) => t.id === id)).filter(Boolean) : pool);
if (!todo.length) { console.log('No tracks to render.'); process.exit(0); }

const server = spawn(process.execPath, [path.join(root, 'dev/tools/serve.mjs'), '0'], { cwd: root, windowsHide: true });
const [msg] = await once(server.stdout, 'data');
const base = msg.toString().match(/http:\/\/(127\.0\.0\.1|localhost):\d+\//)[0];
const profile = mkdtempSync(path.join(tmpdir(), 'iv-library-'));
const chrome = spawn(CHROME, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`, '--mute-audio',
  '--autoplay-policy=no-user-gesture-required', '--no-first-run', '--no-default-browser-check', 'about:blank'], { windowsHide: true });
let port = null;
for (let i = 0; i < 100 && !port; i++) { await sleep(100); try { port = readFileSync(path.join(profile, 'DevToolsActivePort'), 'utf8').split('\n')[0]; } catch {} }
if (!port) throw Error('Chrome did not start');
let failed = 0;
try {
  const browser = await (await fetch(`http://127.0.0.1:${port}/json/version`)).json();
  for (const t of todo) {
    const name = t.id.replace('v2:', '') + (tag ? '-' + tag : '');
    const t0 = Date.now();
    let page;
    try {
      const { song } = await arrangeTrack(t);
      if (opt('--solo')) for (const k of Object.keys(song.band)) if (k !== opt('--solo')) song.band[k].on = false; // one part alone, for sound checks
      const mc = t.mixChain || {};
      const prefs = { style: t.style, rig: t.rigId || null, arc: 'flat', room: typeof mc.room === 'number' ? mc.room : 0.3, bleed: typeof mc.bleed === 'number' ? mc.bleed : 0 };
      const target = await (await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: 'PUT' })).json();
      page = new CDP(target.webSocketDebuggerUrl);
      await page.open();
      await page.send('Page.enable');
      await page.send('Page.addScriptToEvaluateOnNewDocument', { source:
        "try{localStorage.setItem('interval.quality.audio','studio');localStorage.setItem('interval.tour.v1','done')}catch(e){}" });
      await page.send('Page.navigate', { url: base + 'index.html' });
      for (let i = 0; i < 300; i++) { await sleep(100); if (await page.eval('!!(window.IntervalBand && window.IntervalBand.renderSong)').catch(() => false)) break; }
      const meta = await page.eval(`(${inPage.toString()})(${JSON.stringify(song)}, ${JSON.stringify(prefs)})`);
      const wav = await pull(page, meta.bytes);
      const m = measureWav(wav);
      writeFileSync(path.join(outDir, name + '.wav'), wav);
      const record = { id: t.id, tag, title: t.title, chrome: browser.Browser, server: base,
        wavSha256: sha(wav), seconds: m.frames / m.rate, rate: m.rate, integratedLUFS: m.integratedLUFS, truePeakDBTP: m.truePeakDBTP,
        monoDeltaLU: m.monoDeltaLU, renderMs: Date.now() - t0, ...meta };
      writeFileSync(path.join(outDir, name + '.json'), JSON.stringify(record, null, 2));
      const fallback = meta.studio ? '' : ' · NOT STUDIO';
      console.log(`ok   ${name} · ${record.seconds.toFixed(1)} s · ${m.integratedLUFS?.toFixed(1)} LUFS · ${m.truePeakDBTP?.toFixed(1)} dBTP · amp ${meta.amped} · room ${meta.room}${fallback}`);
    } catch (err) {
      failed++;
      console.log(`FAIL ${name}: ${err.message}`);
    } finally { page && page.close(); }
  }
} finally {
  chrome.kill(); server.kill();
  await sleep(500);
  try { rmSync(profile, { recursive: true, force: true }); } catch {}
}
process.exitCode = failed ? 1 : 0;
