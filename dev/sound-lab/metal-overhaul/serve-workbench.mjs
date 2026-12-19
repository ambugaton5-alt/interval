/* Interval · Metal Overhaul Workbench Localhost HTTP Server (127.0.0.1:41739) */
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '../../..');
const RIG_DIR = path.join(REPO_ROOT, 'rig');
const OUT_DIR = path.resolve(__dirname, '../out/metal-overhaul');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.wav': 'audio/wav',
  '.wasm': 'application/wasm',
};

function sendFile(req, res, filePath) {
  let st;
  try { st = fs.statSync(filePath); } catch { res.writeHead(404); res.end('Not found'); return; }
  if (!st.isFile()) { res.writeHead(404); res.end('Not found'); return; }
  const ext = path.extname(filePath).toLowerCase();
  const head = {
    'Content-Type': MIME[ext] || 'application/octet-stream',
    'Accept-Ranges': 'bytes',
    'Cache-Control': 'no-store',
  };
  const m = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range || '');
  if (m && (m[1] || m[2])) {
    const start = m[1] ? Number(m[1]) : Math.max(0, st.size - Number(m[2]));
    const end = m[1] && m[2] ? Math.min(Number(m[2]), st.size - 1) : st.size - 1;
    if (start > end || start >= st.size) {
      res.writeHead(416, { 'Content-Range': `bytes */${st.size}` });
      res.end();
      return;
    }
    res.writeHead(206, { ...head, 'Content-Range': `bytes ${start}-${end}/${st.size}`, 'Content-Length': end - start + 1 });
    if (req.method === 'HEAD') { res.end(); return; }
    fs.createReadStream(filePath, { start, end }).pipe(res);
    return;
  }
  res.writeHead(200, { ...head, 'Content-Length': st.size });
  if (req.method === 'HEAD') { res.end(); return; }
  fs.createReadStream(filePath).pipe(res);
}

export function startWorkbenchServer(port = 41739, host = '127.0.0.1') {
  const server = http.createServer((req, res) => {
    const u = new URL(req.url, 'http://127.0.0.1');
    if (u.pathname === '/favicon.ico') {
      res.writeHead(204);
      res.end();
      return;
    }
    if (u.pathname === '/health') {
      res.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
      res.end(JSON.stringify({ ok: true, outDir: OUT_DIR, host }));
      return;
    }
    if (u.pathname === '/metal-dsp.js') {
      sendFile(req, res, path.join(__dirname, 'metal-dsp.js'));
      return;
    }
    if (u.pathname.startsWith('/rig/')) {
      const rigRel = u.pathname.slice(5).replace(/^\/+/, '');
      const rigTarget = path.resolve(RIG_DIR, rigRel);
      if (!rigTarget.startsWith(RIG_DIR + path.sep)) {
        res.writeHead(404); res.end('Not found'); return;
      }
      sendFile(req, res, rigTarget);
      return;
    }
    const rel = u.pathname === '/' ? 'index.html' : u.pathname.replace(/^\/+/, '');
    const target = path.resolve(OUT_DIR, rel);
    if (target !== OUT_DIR && !target.startsWith(OUT_DIR + path.sep)) {
      res.writeHead(404); res.end('Not found'); return;
    }
    sendFile(req, res, target);
  });

  return new Promise((resolve) => {
    server.listen(port, host, () => {
      const actualHost = host === '0.0.0.0' ? '127.0.0.1' : host;
      resolve({ server, port: server.address().port, host, url: `http://${actualHost}:${server.address().port}/` });
    });
  });
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const lan = args.includes('--lan');
  const portArg = args.find((a) => /^\d+$/.test(a));
  const port = Number(portArg || 41739);
  const info = await startWorkbenchServer(port, lan ? '0.0.0.0' : '127.0.0.1');
  console.log(`Interval Metal Overhaul Workbench serving at ${info.url}${lan ? ' (LAN 0.0.0.0 enabled)' : ''}`);
}
