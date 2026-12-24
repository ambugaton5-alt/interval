// Serves the unmodified app with the new band beside it, on this computer only.
//   node dev/ensemble/serve.mjs            then open the address it prints
// Nothing in the app is changed. Add ?ensemble to Interval's address to let the
// new band play in Jam; leave it off and you have the app exactly as it was.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { spawn } from 'node:child_process';
const root = path.resolve(import.meta.dirname, '../..'), port = Number(process.argv[2] || 41745), OPEN = /^\/dev\/(ensemble|src\/ensemble)\//, SHUT = /^\/(dev|tools|\.claude|\.github|\.git|\.codex-attachments)(\/|$)|^\/(AGENTS\.md|CLAUDE\.md|README\.md|\.mcp\.json|\.gitignore|\.assetsignore)$|\.(zip|exe)$/i;
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'application/javascript; charset=utf-8', '.mjs': 'application/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.ico': 'image/x-icon', '.woff2': 'font/woff2', '.wav': 'audio/wav', '.mp3': 'audio/mpeg', '.mid': 'audio/midi', '.wasm': 'application/wasm', '.txt': 'text/plain; charset=utf-8', '.md': 'text/plain; charset=utf-8', '.webmanifest': 'application/manifest+json' };
if (port === 41731) { console.error('41731 is where Interval keeps your real songs. Pick another number.'); process.exit(1); }
export const server = http.createServer((q, r) => {
  let u, p; try { u = new URL(q.url, 'http://x'); p = decodeURIComponent(u.pathname); } catch { r.writeHead(400).end(); return; } if (p.endsWith('/')) p += 'index.html'; const file = path.join(root, p); if (p !== '/dev/ensemble/render') if (!file.startsWith(root + path.sep) || SHUT.test(p) && !OPEN.test(p)) { r.writeHead(404).end('Not found'); return; }
  if (p === '/dev/ensemble/render' && q.method === 'POST') return render(q, r, u);
  fs.stat(file, (e, st) => {
    if (e || !st.isFile()) { r.writeHead(404).end('Not found'); return; } const head = { 'Content-Type': MIME[path.extname(file).toLowerCase()] || 'application/octet-stream', 'Cache-Control': /\.(mp3|wasm)$/.test(file) ? 'max-age=3600' : 'no-store', 'Accept-Ranges': 'bytes' };
    if (p === '/index.html' && u.searchParams.has('ensemble')) { const h = fs.readFileSync(file, 'utf8').replace('</body>', '<script type="module" src="/dev/ensemble/jam.mjs"></script></body>'); r.writeHead(200, { ...head, 'Content-Length': Buffer.byteLength(h) }); r.end(q.method === 'HEAD' ? undefined : h); return; }
    const m = /^bytes=(\d*)-(\d*)$/.exec(q.headers.range || ''); if (m && (m[1] || m[2])) { const a = m[1] ? +m[1] : Math.max(0, st.size - +m[2]), z = m[1] && m[2] ? Math.min(+m[2], st.size - 1) : st.size - 1; if (a > z || a >= st.size) { r.writeHead(416, { 'Content-Range': `bytes */${st.size}` }).end(); return; } r.writeHead(206, { ...head, 'Content-Range': `bytes ${a}-${z}/${st.size}`, 'Content-Length': z - a + 1 }); fs.createReadStream(file, { start: a, end: z }).pipe(r); return; }
    r.writeHead(200, { ...head, 'Content-Length': st.size }); q.method === 'HEAD' ? r.end() : fs.createReadStream(file).pipe(r);
  });
});
/** Finished WAVs use the full amp models, so they are made here instead of in the page. Only this page may ask. */
function render(q, r, u) {
  const from = q.headers.origin || '', what = u.searchParams.get('what') === 'loop' ? 'loop' : 'track'; if (!/^http:\/\/(127\.0\.0\.1|localhost):\d+$/.test(from) || new URL(from).host !== q.headers.host) { r.writeHead(403).end('Only this page can ask for a render.'); return; }
  let body = ''; q.on('data', d => { body += d; if (body.length > 4e6) q.destroy(); }); q.on('end', () => {
    const dir = path.join(import.meta.dirname, 'out/exports', String(Date.now())); fs.mkdirSync(dir, { recursive: true }); const src = path.join(dir, 'song.json'); fs.writeFileSync(src, body); let err = '';
    const c = spawn(process.execPath, [path.join(import.meta.dirname, 'export.mjs'), src, dir, what], { stdio: ['ignore', 'ignore', 'pipe'] }); c.stderr.on('data', d => err += d); c.on('close', k => { const w = fs.readdirSync(dir).find(f => f.endsWith('.wav')); if (k || !w) { r.writeHead(500).end('The render didn’t finish. ' + (err.match(/Error: (.*)/)?.[1] || '')); return; } const b = fs.readFileSync(path.join(dir, w)); r.writeHead(200, { 'Content-Type': 'audio/wav', 'Content-Length': b.length }); r.end(b); }); });
}
server.on('error', e => { console.error(e.code === 'EADDRINUSE' ? `Something is already using ${port}. Try: node dev/ensemble/serve.mjs ${port + 1}` : e.message); process.exit(1); });
server.listen(port, '127.0.0.1', () => { const a = `http://127.0.0.1:${server.address().port}`; console.log(`New band:          ${a}/dev/ensemble/player/\nInterval with it:  ${a}/?ensemble\nInterval as it was: ${a}/`); });
