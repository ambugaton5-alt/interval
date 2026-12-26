// Decode any sample bank missing from the shared cache with Chrome's own MP3
// decoder, the same one the live engine uses. Output stays in ignored out/.
import fs from 'node:fs'; import path from 'node:path'; import http from 'node:http'; import { randomUUID } from 'node:crypto';
import { BANKS, align, SR } from '../src/ensemble/dsp/bank.mjs';
const ROOT = path.resolve(import.meta.dirname, '../..'), OUT = path.join(import.meta.dirname, 'out/decoded');
const SHARED = process.env.IV_DECODED || 'C:/dev/Interval/dev/sound-lab/out/session-players/decoded';
fs.mkdirSync(OUT, { recursive: true });
const jobs = [];
for (const [k, s] of Object.entries(BANKS).flatMap(([k, s]) => s.made ? [] : s.small ? [[k, s], [k + ' small', s.small]] : [[k, s]])) {
  const meta = JSON.parse(fs.readFileSync(path.join(ROOT, s.file + '.json'))), base = path.basename(s.file), dir = path.dirname(s.file);
  const n = Math.max(1, (meta.parts || []).length);
  for (let i = 0; i < n; i++) {
    if ([SHARED, OUT].some(d => fs.existsSync(path.join(d, `${base}-${i}.f32`)) || fs.existsSync(path.join(d, `${base}-${i}-L.f32`)))) continue;
    const p = meta.parts?.[i], file = p ? (typeof p === 'string' ? p : p.file || `${base}-${i}.mp3`) : `${base}.mp3`;
    jobs.push({ k, i, base, file: path.join(ROOT, file.includes('/') ? file : dir + '/' + file), stereo: (meta.channels || 1) === 2, mark: meta.mark || 0, sr: meta.sr || 44100 });
  }
}
console.log('missing', jobs.length, [...new Set(jobs.map(j => j.k))].join(' '));
if (!jobs.length) process.exit(0);

// Use the existing disposable browser. No Playwright installation or NODE_PATH.
const locations = [process.env.ProgramFiles, process.env['ProgramFiles(x86)'], process.env.LOCALAPPDATA]
  .filter(Boolean).map(d => path.join(d, 'Google', 'Chrome', 'Application', 'chrome.exe'));
const exe = process.env.CHROME || locations.find(f => fs.existsSync(f));
if (!exe || !fs.statSync(exe, { throwIfNoEntry: false })?.isFile()) {
  console.error('Install Google Chrome or set CHROME to its full path, then run this command again.');
  process.exit(1);
}
if (!globalThis.WebSocket) { console.error('Install Node.js 22 or newer and try again.'); process.exit(1); }
process.env.CHROME = exe;
const { chrome } = await import('./incumbent/harness.mjs');

// Transfer PCM directly as bytes. Serve only the current part, on this PC.
const route = '/' + randomUUID();
let current, channels;
const srv = http.createServer((q, r) => {
  if (q.headers.host !== '127.0.0.1:' + srv.address().port) return r.writeHead(403).end();
  if (q.method === 'GET' && q.url === '/') return r.end('<!doctype html>');
  if (q.url !== route || !current) return r.writeHead(404).end();
  if (q.method === 'GET') return fs.readFile(current.file, (err, b) => {
    if (err) return r.writeHead(404).end();
    r.writeHead(200, { 'Content-Type': 'audio/mpeg', 'Cache-Control': 'no-store' }).end(b);
  });
  if (q.method !== 'POST' || q.headers.origin !== 'http://' + q.headers.host) return r.writeHead(403).end();
  const chunks = [];
  q.on('data', b => chunks.push(b));
  q.on('end', () => { channels.push(Buffer.concat(chunks)); r.end(); });
});

async function decode(url, stereo, rate) {
  const r = await fetch(url);
  if (!r.ok) throw Error('Could not read the MP3.');
  const c = new OfflineAudioContext(1, 1, rate), b = await c.decodeAudioData(await r.arrayBuffer());
  const n = stereo && b.numberOfChannels > 1 ? 2 : 1;
  for (let i = 0; i < n; i++) {
    const sent = await fetch(url, { method: 'POST', body: b.getChannelData(i) });
    if (!sent.ok) throw Error('Could not send the decoded sound.');
  }
  return n;
}

const br = await chrome();
try {
  await new Promise((ok, no) => srv.once('error', no).listen(0, '127.0.0.1', ok));
  const base = 'http://127.0.0.1:' + srv.address().port, pg = await br.page(base + '/');
  await pg.send('Network.disable'); // keep PCM out of Chrome's request log
  for (const j of jobs) {
    current = j;
    channels = [];
    const n = await pg.call(decode, base + route, j.stereo, SR);
    if (channels.length !== n) throw Error('Incomplete sound for ' + j.file);
    // host.mjs treats the left channel as a cache hit. Write it last.
    for (let i = n - 1; i >= 0; i--) {
      const b = channels[i], f = align(new Float32Array(b.buffer, b.byteOffset, b.length / 4), j.mark, j.sr);
      fs.writeFileSync(path.join(OUT, `${j.base}-${j.i}${n > 1 ? (i ? '-R' : '-L') : ''}.f32`), f);
    }
    console.log(j.base, j.i, n, 'ch');
  }
} finally {
  srv.close();
  await br.close();
}
