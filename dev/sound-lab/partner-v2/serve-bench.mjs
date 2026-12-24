// Dedicated Zero-Dependency HTTP Server for Partner v2 Demos & Live AudioWorklet Jam Bench
// Usage: node dev/sound-lab/partner-v2/serve-bench.mjs [port] (default 41735)
// Distinct origin from Interval.exe (41731) and dev/tools/serve.mjs (41732).
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '../../..');
const outRoot = path.join(root, 'dev/sound-lab/out/partner-v2');
const partnerRoot = path.join(root, 'dev/sound-lab/partner-v2');
const vocabRoot = path.join(root, 'dev/sound-lab/vocab-engine');
const port = Number(process.argv[2] || process.env.PORT || 41735);

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.wav': 'audio/wav',
  '.mid': 'audio/midi',
};

function resolveBenchPath(pathname) {
  let clean = pathname;
  if (clean === '/' || clean === '/index.html') return path.join(outRoot, 'index.html');
  if (clean === '/listen-worklet.js') return path.join(root, 'listen-worklet.js');
  if (clean.startsWith('/audio/')) {
    const file = path.resolve(outRoot, '.' + clean);
    return file.startsWith(path.join(outRoot, 'audio') + path.sep) ? file : null;
  }
  if (clean.startsWith('/midi/')) {
    const file = path.resolve(outRoot, '.' + clean);
    return file.startsWith(path.join(outRoot, 'midi') + path.sep) ? file : null;
  }
  if (clean.startsWith('/partner-v2/')) {
    const sub = clean.slice('/partner-v2/'.length);
    const file = path.resolve(partnerRoot, sub);
    return file.startsWith(partnerRoot + path.sep) && /\.(mjs|js|html)$/.test(file) ? file : null;
  }
  if (clean.startsWith('/vocab-engine/')) {
    const sub = clean.slice('/vocab-engine/'.length);
    const file = path.resolve(vocabRoot, sub);
    return file.startsWith(vocabRoot + path.sep) && /\.(mjs|js)$/.test(file) ? file : null;
  }
  return null;
}

const server = http.createServer((req, res) => {
  let pathname = '/';
  try {
    pathname = decodeURIComponent(new URL(req.url, 'http://127.0.0.1').pathname);
  } catch {
    res.writeHead(400).end('Bad URL');
    return;
  }
  if (pathname === '/favicon.ico') {
    res.writeHead(204).end();
    return;
  }
  const file = resolveBenchPath(pathname);
  if (!file) {
    res.writeHead(404).end('Not found');
    return;
  }
  fs.stat(file, (err, st) => {
    if (err || !st.isFile()) {
      res.writeHead(404).end('Not found');
      return;
    }
    const headers = {
      'Content-Type': MIME[path.extname(file).toLowerCase()] || 'application/octet-stream',
      'Cache-Control': 'no-store',
      'Accept-Ranges': 'bytes',
    };
    const range = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range || '');
    if (range && (range[1] || range[2])) {
      const start = range[1] ? Number(range[1]) : Math.max(0, st.size - Number(range[2]));
      const end = range[1] && range[2] ? Math.min(Number(range[2]), st.size - 1) : st.size - 1;
      if (start > end || start >= st.size) {
        res.writeHead(416, { 'Content-Range': `bytes */${st.size}` }).end();
        return;
      }
      res.writeHead(206, { ...headers, 'Content-Range': `bytes ${start}-${end}/${st.size}`, 'Content-Length': end - start + 1 });
      if (req.method === 'HEAD') { res.end(); return; }
      fs.createReadStream(file, { start, end }).pipe(res);
      return;
    }
    res.writeHead(200, { ...headers, 'Content-Length': st.size });
    if (req.method === 'HEAD') { res.end(); return; }
    fs.createReadStream(file).pipe(res);
  });
});

server.listen(port, '127.0.0.1', () => {
  console.log(`Partner v2 Bench server: http://127.0.0.1:${server.address().port}/`);
});
