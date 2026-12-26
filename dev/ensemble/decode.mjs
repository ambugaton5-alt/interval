// Decode any sample bank missing from the shared cache with Chrome's own MP3
// decoder, the same one the live engine uses. Output stays in ignored out/.
//   node dev/ensemble/decode.mjs     safe to run at any time: it only makes what is missing. It needs Chrome and nothing else.
import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os'; import http from 'node:http'; import { spawn } from 'node:child_process';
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
    jobs.push({ k, i, base, url: '/' + (file.includes('/') ? file : dir + '/' + file), stereo: (meta.channels || 1) === 2, mark: meta.mark || 0, sr: meta.sr || 44100 });
  }
}
if (!jobs.length) { console.log('Every recording is ready. Nothing to do.'); process.exit(0); }
console.log(`${jobs.length} recordings to prepare: ${[...new Set(jobs.map(j => j.k))].join(', ')}`);
const local = process.env.LOCALAPPDATA, CHROME = process.env.CHROME || [...[process.env.ProgramFiles, process.env['ProgramFiles(x86)'], local].filter(Boolean).map(d => path.join(d, 'Google', 'Chrome', 'Application', 'chrome.exe')), '/usr/bin/google-chrome', '/usr/bin/chromium'].find(f => fs.existsSync(f));
if (!CHROME) { console.error('Chrome isn’t where it usually is. Set CHROME to the full path of chrome.exe and run this again.'); process.exit(1); }
// The page asks for the list, decodes one recording at a time and sends the samples back.
async function work(SR) {
  const say = (p, body) => fetch(p, { method: 'POST', body }); let at = 0;
  try {
    const c = new OfflineAudioContext(1, 1, SR);
    for (const j of await (await fetch('/jobs')).json()) { const r = await fetch(j.url); if (!r.ok) throw Error(j.url + ' ' + r.status); const b = await c.decodeAudioData(await r.arrayBuffer()), n = j.stereo && b.numberOfChannels > 1 ? 2 : 1; for (let k = 0; k < n; k++) await say(`/done?at=${at}&k=${k}&n=${n}`, b.getChannelData(k)); at++; }
    await say('/end', '');
  } catch (e) { await say('/fail', `recording ${at + 1}: ${e.message}`); }
}
let finish, fail, heard = Date.now(); const over = new Promise((ok, no) => { finish = ok; fail = no; });
const srv = http.createServer((q, r) => {
  const u = new URL(q.url, 'http://x'); heard = Date.now();
  if (q.method === 'POST') { const L = []; q.on('data', d => L.push(d)); return q.on('end', () => {
    const b = Buffer.concat(L); r.end(); if (u.pathname === '/end') return finish(); if (u.pathname === '/fail') return fail(Error(b.toString())); if (u.pathname !== '/done') return;
    try { const j = jobs[+u.searchParams.get('at')], k = +u.searchParams.get('k'), n = +u.searchParams.get('n'), f = align(new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)), j.mark, j.sr), to = path.join(OUT, `${j.base}-${j.i}${n > 1 ? (k ? '-R' : '-L') : ''}.f32`); fs.writeFileSync(to + '.part', Buffer.from(f.buffer, f.byteOffset, f.byteLength)); fs.renameSync(to + '.part', to); if (k === n - 1) console.log(`${+u.searchParams.get('at') + 1} of ${jobs.length}: ${j.base} ${j.i}`); } catch (e) { fail(e); } }); }
  if (u.pathname === '/') return r.writeHead(200, { 'Content-Type': 'text/html' }).end(`<!doctype html><script>(${work})(${SR})</script>`); if (u.pathname === '/jobs') return r.end(JSON.stringify(jobs));
  const f = path.join(ROOT, decodeURIComponent(u.pathname)); if (path.relative(ROOT, f).startsWith('..')) return r.writeHead(404).end(); fs.readFile(f, (e, b) => { if (e) { r.writeHead(404); r.end(); } else r.end(b); });
}).listen(0, '127.0.0.1');
await new Promise(r => srv.once('listening', r));
const home = fs.mkdtempSync(path.join(os.tmpdir(), 'interval-decode-')), br = spawn(CHROME, ['--headless=new', '--no-first-run', '--no-default-browser-check', `--user-data-dir=${home}`, ...(process.getuid?.() === 0 ? ['--no-sandbox'] : []), `http://127.0.0.1:${srv.address().port}/`], { stdio: 'ignore' });
br.once('error', e => fail(e)); const watch = setInterval(() => { if (Date.now() - heard > 90000) fail(Error('Chrome has said nothing for a minute and a half.')); }, 5000); let bad = null;
try { await over; console.log('Every recording is ready.'); } catch (e) { bad = e; console.error(`This stopped: ${/ENOENT/.test(e.message) && /spawn/.test(e.message) ? 'Chrome isn’t where I looked. Install Google Chrome, or set CHROME to where it is.' : e.message}\nWhat was finished is kept. Run it again to go on from there.`); }
clearInterval(watch); br.kill(); srv.close(); srv.closeAllConnections?.(); await new Promise(r => setTimeout(r, 800)); try { fs.rmSync(home, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 }); } catch { /* Windows may still hold it. It is in the temporary folder. */ }
process.exit(bad ? 1 : 0);
