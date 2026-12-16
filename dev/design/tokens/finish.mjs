// node dev/design/tokens/finish.mjs [--only rings|plates|letters] [--ss 3]
// Stage 3 of the token exploration. Serves the checkout read-only on a loopback port for one headless Chrome run
// (software WebGL), renders finish.html and saves finish-<sheet>.png and finish-results.json beside this file.
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { existsSync, mkdtempSync, rmSync, writeFileSync, readFileSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, normalize, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
const here = fileURLToPath(new URL('./', import.meta.url)), root = fileURLToPath(new URL('../../../', import.meta.url));
const arg = (n) => { const i = process.argv.indexOf('--' + n); return i > 0 ? process.argv[i + 1] : null; };
const chrome = [process.env.CHROME_PATH, ...['ProgramFiles', 'ProgramFiles(x86)', 'LOCALAPPDATA'].map(k => join(process.env[k] || '', 'Google/Chrome/Application/chrome.exe')), '/usr/bin/google-chrome', '/usr/bin/chromium'].find(f => f && existsSync(f));
if (!chrome) throw new Error('Chrome not found; set CHROME_PATH');
const types = { '.html': 'text/html; charset=utf-8', '.json': 'application/json', '.png': 'image/png', '.woff2': 'font/woff2', '.js': 'text/javascript' };
let finished;
const got = new Promise(r => finished = r);
const server = createServer((req, res) => {
  if (req.method === 'POST' && req.url === '/__done') { const parts = []; req.on('data', d => parts.push(d)); req.on('end', () => { res.writeHead(204).end(); finished(JSON.parse(Buffer.concat(parts).toString('utf8'))); }); return; }
  const p = normalize(join(root, decodeURIComponent(new URL(req.url, 'http://x').pathname)));
  if (req.method !== 'GET' || !p.startsWith(normalize(root)) || !existsSync(p) || !statSync(p).isFile()) { res.writeHead(404).end(); return; }
  res.writeHead(200, { 'content-type': types[extname(p)] || 'application/octet-stream', 'cache-control': 'no-store' }).end(readFileSync(p));
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const q = new URLSearchParams(); if (arg('only')) q.set('only', arg('only')); if (arg('ss')) q.set('ss', arg('ss'));
const url = `http://127.0.0.1:${server.address().port}/dev/design/tokens/finish.html?${q}`;
const profile = mkdtempSync(join(tmpdir(), 'tokens-'));
const t0 = Date.now();
const chromeProc = spawn(chrome, ['--headless=new', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--mute-audio', '--no-first-run', `--user-data-dir=${profile}`, url], { stdio: 'ignore' });
const timer = setTimeout(() => finished(null), 20 * 60 * 1000);
const data = await got; clearTimeout(timer);
chromeProc.kill(); server.close(); await new Promise(r => setTimeout(r, 800)); try { rmSync(profile, { recursive: true, force: true }); } catch {}
if (!data) throw new Error('finish.html did not finish in 20 minutes');
const results = data.results;
if (results.errors.length) { console.error(results.errors.join('\n')); process.exit(1); }
let n = 0;
for (const [id, png] of Object.entries(data.sheets)) { writeFileSync(join(here, `finish-${id}.png`), Buffer.from(png.split(',')[1], 'base64')); n++; }
if (!arg('only')) writeFileSync(join(here, 'finish-results.json'), JSON.stringify(results, null, 1) + '\n');
else writeFileSync(join(tmpdir(), 'finish-results-partial.json'), JSON.stringify(results, null, 1));
// Chris's review A: the same stills, one to a row at the phone's own size, in a single file that opens on its own
if (results.review) {
  const L = (i, night) => String.fromCharCode(65 + i + (night ? 6 : 0));
  const block = (theme, night) => results.review.order[theme].map((id, i) => `<figure><figcaption>${L(i, night)}</figcaption><img alt="Still ${L(i, night)}" src="${data.sheets[`plate-${id}-${theme}`]}"></figure>`).join('\n');
  const html = `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Interval · marker review A</title>
<style>body{margin:0;font:16px/1.45 system-ui,sans-serif;background:#FBFAF7;color:#2B2825}main{max-width:420px;margin:0 auto;padding:14px}h1{font-size:20px;margin:6px 0}h2{font-size:17px;margin:26px 0 6px}p{margin:8px 0}figure{margin:14px 0}figcaption{font-weight:700;font-size:18px}img{display:block;width:100%;max-width:384px;height:auto}section.night{background:#141312;color:#E8E2D4;margin:26px -14px 0;padding:4px 14px 20px}ol{padding-left:20px}</style>
<main><h1>Marker review A</h1>
<p>Twelve stills of the same Jam neck: six by day, six by night. Each is a different way of making the markers. One of them is the app as it is today. They are shuffled and unnamed on purpose.</p>
<p>Hold the phone as you would to play. Pinch to look closer if you like.</p>
<ol><li>By day, which markers look like objects you could pick up off the page? Up to two letters from A to F, or none.</li><li>By night, the same: up to two from G to L, or none.</li><li>Is there one where the ring round a note is hard to tell from the marker’s own edge?</li></ol>
<h2>Day</h2>
${block('light', false)}
<section class="night"><h2>Night</h2>
${block('dark', true)}
</section></main>
`;
  writeFileSync(join(here, 'review-a.html'), html);
  writeFileSync(join(here, 'review-a-key.json'), JSON.stringify({ note: 'Which still is which. Not for Chris until he has answered.', seed: results.review.seed, day: Object.fromEntries(results.review.order.light.map((id, i) => [L(i, false), id])), night: Object.fromEntries(results.review.order.dark.map((id, i) => [L(i, true), id])) }, null, 1) + '\n');
}
console.log(n, 'sheets in', ((Date.now() - t0) / 1000).toFixed(0), 's');
