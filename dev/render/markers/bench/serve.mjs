// node dev/render/face/serve.mjs [port]   serves this folder, plus the app's fonts, recordings and theory engines (read only), to this PC only
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.resolve(here, '../../../..'), port = +process.argv[2] || 41761;
const T = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.wgsl': 'text/plain; charset=utf-8', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg', '.wav': 'audio/wav', '.png': 'image/png', '.webp': 'image/webp', '.mp4': 'video/mp4', '.webm': 'video/webm' };
// The app's own sources, unchanged. Load them in this order, after window.IL = {}.
const APP = { 'instruments.js': 'dev/src/page/blocks/05-iv-instruments.js', 'marks.js': 'dev/src/page/blocks/56-iv-marks.js', 'theory.js': 'dev/src/lenses/engine/theory.js', 'fingering.js': 'dev/src/lenses/engine/fingering.js', 'lenses.js': 'dev/src/lenses/engine/lenses.js', 'chords.js': 'dev/src/fretboard/chords.js', 'calliper.js': 'dev/src/fretboard/fb-calliper.js', 'ribbon.js': 'dev/src/fretboard/fb-ribbon.js' };
http.createServer((q, r) => {
  const p = decodeURIComponent(new URL(q.url, 'http://x').pathname), own = APP[p.startsWith('/app/') ? p.slice(5) : ''], app = own || /^\/(fonts|inst|rooms)\/[\w.-]+$/.test(p), base = app ? root : here, f = path.join(base, own || (p === '/' ? 'index.html' : p));
  if (!f.startsWith(base + path.sep)) return r.writeHead(404).end();
  fs.readFile(f, (e, b) => e ? r.writeHead(404).end() : r.writeHead(200, { 'Content-Type': T[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-store' }).end(b));
}).listen(port, '127.0.0.1', () => console.log('Marker bench: http://127.0.0.1:' + port + '/'));
