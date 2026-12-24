// Serves the checked-out app with the draft readings in dev/design/corpus-pass/readings/ (and examples in examples/) put in place of (or beside)
// the live ones, in memory. Writes nothing. Each request rereads the drafts, so an edit shows on reload.
//   node dev/design/corpus-pass/preview.mjs [port=41752]   then open http://127.0.0.1:41752/#/library/<id>
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { parseCorpusMarkdown } from '../../corpus/markdown.mjs';
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.resolve(here, '../../..');
const port = Number(process.argv[2] || 41752), inner = port + 1;
const child = spawn(process.execPath, [path.join(root, 'dev/tools/serve.mjs'), String(inner)], { stdio: 'inherit' });
process.on('exit', () => child.kill());
process.on('uncaughtException', (e) => console.error('kept running after: ' + e.message));
for (const s of ['SIGINT', 'SIGTERM']) process.on(s, () => process.exit());
const CARD = ['id', 'slug', 'kind', 'topic', 'title', 'kicker', 'minutes', 'summary', 'instrument'];
function drafts(sub = 'readings', domain = 'reading') {
  const dir = path.join(here, sub), out = [];
  if (!fs.existsSync(dir)) return out;
  for (const f of fs.readdirSync(dir).filter((f) => f.endsWith('.md')).sort()) {
    try {
      const p = parseCorpusMarkdown(fs.readFileSync(path.join(dir, f), 'utf8'), { filePath: path.join(dir, f), root });
      if (p.domain === domain) out.push(p);
    } catch (e) { console.error('skipped ' + f + ': ' + e.message); }
  }
  return out;
}
function overlay(name) {
  const data = JSON.parse(fs.readFileSync(path.join(root, name), 'utf8'));
  for (const p of drafts()) {
    const r = p.reading;
    if (data.readings) {
      const card = Object.fromEntries(CARD.filter((k) => r[k] !== undefined).map((k) => [k, r[k]]));
      const i = data.readings.findIndex((x) => x.id === r.id);
      if (i >= 0) data.readings[i] = Object.assign({}, data.readings[i], card); else data.readings.push(card);
    }
    if (data.bodies) data.bodies[r.id] = Object.assign({}, data.bodies[r.id] || {}, r);
    if (data.examples) for (const ex of p.inlineExamples || []) data.examples[ex.id] = ex;
  }
  if (data.examples) for (const p of drafts('examples', 'example')) data.examples[p.example.id] = p.example;
  return JSON.stringify(data);
}
http.createServer((req, res) => {
  const p = new URL(req.url, 'http://x').pathname;
  if (p === '/content.json' || p === '/content-text.json') {
    let body;
    try { body = overlay(p.slice(1)); } catch (e) { console.error(e); res.writeHead(500).end(String(e)); return; }
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }).end(body);
    return;
  }
  if (p === '/sw.js') { res.writeHead(404).end(); return; }
  const q = http.request({ host: '127.0.0.1', port: inner, path: req.url, method: req.method, headers: req.headers }, (r) => { res.writeHead(r.statusCode, r.headers); r.pipe(res); });
  q.on('error', () => res.writeHead(502).end()); req.pipe(q);
}).listen(port, '127.0.0.1', () => console.log(`Draft readings: http://127.0.0.1:${port}/`));
