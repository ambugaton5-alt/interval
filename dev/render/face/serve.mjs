// node dev/render/face/serve.mjs [port]   serves this folder, plus the app's fonts, recordings and theory engines (read only), to this PC only
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.resolve(here, '../../..'), port = +process.argv[2] || 41760;
const T = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.wgsl': 'text/plain; charset=utf-8', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg', '.wav': 'audio/wav', '.png': 'image/png', '.webp': 'image/webp', '.mp4': 'video/mp4', '.webm': 'video/webm' };
// The app's own sources, unchanged. Load them in this order, after window.IL = {}.
const APP = { 'instruments.js': 'dev/src/page/blocks/05-iv-instruments.js', 'marks.js': 'dev/src/page/blocks/56-iv-marks.js', 'theory.js': 'dev/src/lenses/engine/theory.js', 'fingering.js': 'dev/src/lenses/engine/fingering.js', 'lenses.js': 'dev/src/lenses/engine/lenses.js', 'chords.js': 'dev/src/fretboard/chords.js', 'calliper.js': 'dev/src/fretboard/fb-calliper.js', 'ribbon.js': 'dev/src/fretboard/fb-ribbon.js', 'caged.js': 'dev/src/library/caged.js', 'tracks.json': 'tracks-v2.json', 'content.json': 'content.json', 'content-text.json': 'content-text.json' };
// Where a path of the site lives on disk, or null.
export function find(pathname) {
  const p = decodeURIComponent(pathname), own = APP[p.startsWith('/app/') ? p.slice(5) : ''], app = own || /^\/(fonts|inst|rooms)\/[\w.-]+$/.test(p), base = app ? root : here, f = path.join(base, own || (p === '/' ? 'index.html' : p)); return f.startsWith(base + path.sep) ? { file: f, type: T[path.extname(f)] || 'application/octet-stream' } : null;
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) http.createServer((q, r) => {
  const at = find(new URL(q.url, 'http://x').pathname); if (!at) return r.writeHead(404).end();
  fs.readFile(at.file, (e, b) => { if (e) return r.writeHead(404).end(); r.writeHead(200, { 'Content-Type': at.type, 'Cache-Control': 'no-store', 'Content-Length': b.length }); send(r, b); });
}).listen(port, '127.0.0.1', () => console.log('Face: http://127.0.0.1:' + port + '/'));
// In small pieces, each waiting for the one before: when Windows is short of memory it can pin, one large write fails and takes the whole file with it.
function send(r, b, i = 0) { if (r.destroyed) return; if (i >= b.length) return void r.end(); r.write(b.subarray(i, i + 32768), e => { if (!e) send(r, b, i + 32768); }); }
