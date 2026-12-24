// Serves the checked-out app with the draft lessons added in memory. Writes nothing.
// node dev/design/tool-lessons-dec16/preview.mjs [port]   then open #/library/LX-FIFTHS or #/library/HLS-KEYS
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { parseReadingMarkdown } from '../../corpus/markdown.mjs';
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.resolve(here, '../../..');
const port = Number(process.argv[2] || 41752), inner = port + 1;
const child = spawn(process.execPath, [path.join(root, 'dev/tools/serve.mjs'), String(inner)], { stdio: 'inherit' });
process.on('exit', () => child.kill());
for (const s of ['SIGINT', 'SIGTERM']) process.on(s, () => process.exit());
function overlay(name) {
  const data = JSON.parse(fs.readFileSync(path.join(root, name), 'utf8'));
  for (const f of fs.readdirSync(path.join(here, 'lessons'))) {
    const { reading } = parseReadingMarkdown(fs.readFileSync(path.join(here, 'lessons', f), 'utf8'), { root });
    const pick = (o, ks) => Object.fromEntries(ks.filter((k) => o[k] !== undefined).map((k) => [k, o[k]]));
    if (data.readings) data.readings.push(pick(reading, ['id', 'slug', 'kind', 'topic', 'title', 'kicker', 'minutes', 'summary', 'instrument']));
    if (data.bodies) data.bodies[reading.id] = reading;
  }
  return JSON.stringify(data);
}
http.createServer((req, res) => {
  const p = new URL(req.url, 'http://x').pathname;
  if (p === '/content.json' || p === '/content-text.json') {
    try { res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }).end(overlay(p.slice(1))); }
    catch (e) { console.error(e); res.writeHead(500).end(String(e)); }
    return;
  }
  if (p === '/sw.js') { res.writeHead(404).end(); return; }
  const q = http.request({ host: '127.0.0.1', port: inner, path: req.url, method: req.method, headers: req.headers }, (r) => { res.writeHead(r.statusCode, r.headers); r.pipe(res); });
  q.on('error', () => res.writeHead(502).end()); req.pipe(q);
}).listen(port, '127.0.0.1', () => console.log(`Draft lessons: http://127.0.0.1:${port}/`));
