// Decode any sample bank missing from the shared cache with Chrome's own MP3
// decoder, the same one the live engine uses. Output stays in ignored out/.
import fs from 'node:fs'; import path from 'node:path'; import http from 'node:http'; import { createRequire } from 'node:module';
import { BANKS, align, SR } from '../src/ensemble/dsp/bank.mjs';
const ROOT = path.resolve(import.meta.dirname, '../..'), OUT = path.join(import.meta.dirname, 'out/decoded');
const SHARED = process.env.IV_DECODED || 'C:/dev/Interval/dev/sound-lab/out/session-players/decoded';
const require = createRequire(path.join(process.env.NODE_PATH || '%USERPROFILE%/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules', 'x.js'));
const { chromium } = require('playwright');
fs.mkdirSync(OUT, { recursive: true });
const jobs = [];
for (const [k, s] of Object.entries(BANKS).flatMap(([k, s]) => s.made ? [] : s.small ? [[k, s], [k + ' small', s.small]] : [[k, s]])) {
  const meta = JSON.parse(fs.readFileSync(path.join(ROOT, s.file + '.json'))), base = path.basename(s.file), dir = path.dirname(s.file);
  const n = Math.max(1, (meta.parts || []).length);
  for (let i = 0; i < n; i++) {
    if ([SHARED, OUT].some(d => fs.existsSync(path.join(d, `${base}-${i}.f32`)) || fs.existsSync(path.join(d, `${base}-${i}-L.f32`)))) continue;
    const p = meta.parts?.[i], file = p ? (typeof p === 'string' ? p : p.file || `${base}-${i}.mp3`) : `${base}.mp3`;
    jobs.push({ k, i, base, url: '/' + (file.includes('/') ? file : dir + '/' + file), stereo: (meta.channels || 1) === 2, mark: meta.mark || 0, sr: meta.sr || 44100 });
  }
}
console.log('missing', jobs.length, [...new Set(jobs.map(j => j.k))].join(' '));
if (!jobs.length) process.exit(0);
const srv = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (q.url === '/') return r.end('<!doctype html>'); fs.readFile(f, (e, b) => { if (e) { r.writeHead(404); r.end(); } else r.end(b); }); }).listen(0);
await new Promise(r => srv.once('listening', r));
const CHROME = process.env.CHROME || ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe'].find(f => fs.existsSync(f)), br = await chromium.launch({ ...(CHROME ? { executablePath: CHROME } : {}), headless: true });
const pg = await br.newPage(); await pg.goto(`http://127.0.0.1:${srv.address().port}/`);
for (const j of jobs) {
  const d = await pg.evaluate(async ({ url, stereo, SR }) => {
    const c = new OfflineAudioContext(1, 1, SR), r = await fetch(url); if (!r.ok) throw Error(url + ' ' + r.status);
    const b = await c.decodeAudioData(await r.arrayBuffer()), out = [];
    const n = stereo && b.numberOfChannels > 1 ? 2 : 1;
    for (let k = 0; k < n; k++) { const f = b.getChannelData(k), u = new Uint8Array(f.buffer, f.byteOffset, f.byteLength); let s = ''; for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000)); out.push(btoa(s)); }
    return out;
  }, { ...j, SR });
  d.forEach((s, c) => { const b = Buffer.from(s, 'base64'), f = align(new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)), j.mark, j.sr); fs.writeFileSync(path.join(OUT, `${j.base}-${j.i}${d.length > 1 ? (c ? '-R' : '-L') : ''}.f32`), Buffer.from(f.buffer, f.byteOffset, f.byteLength)); });
  console.log(j.base, j.i, d.length, 'ch');
}
await br.close(); srv.close();
