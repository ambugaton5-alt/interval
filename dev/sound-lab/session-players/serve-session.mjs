/**
 * Interval · Direction A Session Players Listening Room Server
 * Serves `dev/sound-lab/out/session-players/` with POST /api/feedback saving directly to `feedback.json`.
 */
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT_DIR = path.resolve(__dirname, '../out/session-players');
const FEEDBACK_PATH = path.join(OUT_DIR, 'feedback.json');
const PORT = Number(process.argv[2] || process.env.PORT || 41745);

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.wav': 'audio/wav',
  '.css': 'text/css; charset=utf-8',
};

const server = http.createServer((req, res) => {
  const url = new URL(req.url, `http://${req.headers.host || '127.0.0.1'}`);

  if (url.pathname === '/api/feedback' && req.method === 'POST') {
    const chunks = [];
    req.on('data', (c) => chunks.push(c));
    req.on('end', () => {
      try {
        const body = JSON.parse(Buffer.concat(chunks).toString('utf8'));
        const entry = { submittedAt: new Date().toISOString(), ...body };
        const existing = fs.existsSync(FEEDBACK_PATH)
          ? JSON.parse(fs.readFileSync(FEEDBACK_PATH, 'utf8'))
          : [];
        const list = Array.isArray(existing) ? existing : [existing];
        list.push(entry);
        fs.writeFileSync(FEEDBACK_PATH, JSON.stringify(list, null, 2));
        res.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
        res.end(JSON.stringify({ ok: true, count: list.length, path: FEEDBACK_PATH }));
      } catch (err) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ ok: false, error: String(err.message || err) }));
      }
    });
    return;
  }

  let rel = decodeURIComponent(url.pathname);
  if (rel === '/') rel = '/index.html';
  const filePath = path.resolve(OUT_DIR, '.' + rel);
  if (!filePath.startsWith(OUT_DIR) || !fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    res.writeHead(404);
    res.end('Not found');
    return;
  }
  const ext = path.extname(filePath).toLowerCase();
  const stat = fs.statSync(filePath);
  const range = req.headers.range;
  if (range && ext === '.wav') {
    const [sStr, eStr] = range.replace(/bytes=/, '').split('-');
    const start = Number(sStr) || 0;
    const end = eStr ? Number(eStr) : stat.size - 1;
    res.writeHead(206, {
      'Content-Range': `bytes ${start}-${end}/${stat.size}`,
      'Accept-Ranges': 'bytes',
      'Content-Length': end - start + 1,
      'Content-Type': 'audio/wav',
      'Cache-Control': 'no-store',
    });
    fs.createReadStream(filePath, { start, end }).pipe(res);
    return;
  }
  res.writeHead(200, {
    'Content-Type': MIME[ext] || 'application/octet-stream',
    'Content-Length': stat.size,
    'Accept-Ranges': 'bytes',
    'Cache-Control': 'no-store',
  });
  fs.createReadStream(filePath).pipe(res);
});

server.listen(PORT, '0.0.0.0', () => {
  const ifaces = os.networkInterfaces();
  const ips = [];
  for (const list of Object.values(ifaces)) {
    for (const i of list || []) if (i.family === 'IPv4' && !i.internal) ips.push(i.address);
  }
  console.log(`Session Players Listening Room ready:`);
  console.log(`  Local : http://127.0.0.1:${PORT}/`);
  for (const ip of ips) console.log(`  LAN   : http://${ip}:${PORT}/`);
  console.log(`  Feedback writes to: ${FEEDBACK_PATH}`);
});
