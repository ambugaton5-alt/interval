// Serves dev/project/library/listen/ (or sounds/) for checking those pages locally (not the app). Usage: node serve-listen.mjs [port] [listen|sounds]
import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const dir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', process.argv[3] || 'listen');
const types = { '.html': 'text/html; charset=utf-8', '.ogg': 'audio/ogg', '.wav': 'audio/wav' };
createServer((req, res) => {
  const p = decodeURIComponent(req.url.split('?')[0]).replace(/\/$/, '/index.html');
  const f = path.join(dir, p);
  if (!f.startsWith(dir)) { res.writeHead(404).end(); return; }
  let body; try { body = readFileSync(f); } catch { res.writeHead(404).end('Not found'); return; }
  res.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' }).end(body);
}).listen(Number(process.argv[2] || 41740), '127.0.0.1');
