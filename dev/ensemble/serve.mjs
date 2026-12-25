// Serves the unmodified app with the new band beside it, on this computer only.
//   node dev/ensemble/serve.mjs            then open the address it prints
//   node dev/ensemble/serve.mjs --open     opens the backing tracks by itself, also if it is already running
// Nothing in the app is changed. Add ?ensemble to Interval's address to let the
// new band play in Jam; leave it off and you have the app exactly as it was.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { spawn } from 'node:child_process'; import { attach } from './live/attach.mjs';
const root = path.resolve(import.meta.dirname, '../..'), args = process.argv.slice(2), show = args.includes('--open'), port = Number(args.find(a => /^\d+$/.test(a)) || 41745), OPEN = /^\/dev\/(ensemble|src\/ensemble)\//, SHUT = /^\/(dev|tools|\.claude|\.github|\.git|\.codex-attachments)(\/|$)|^\/(AGENTS\.md|CLAUDE\.md|README\.md|\.mcp\.json|\.gitignore|\.assetsignore)$|\.(zip|exe)$/i;
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'application/javascript; charset=utf-8', '.mjs': 'application/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.ico': 'image/x-icon', '.woff2': 'font/woff2', '.wav': 'audio/wav', '.mp3': 'audio/mpeg', '.mid': 'audio/midi', '.wasm': 'application/wasm', '.txt': 'text/plain; charset=utf-8', '.md': 'text/plain; charset=utf-8', '.webmanifest': 'application/manifest+json' };
if (port === 41731) { console.error('41731 is where Interval keeps your real songs. Pick another number.'); process.exit(1); }
export const server = http.createServer((q, r) => {
  let u, p; try { u = new URL(q.url, 'http://x'); p = decodeURIComponent(u.pathname); } catch { r.writeHead(400).end(); return; } if (p.endsWith('/')) p += 'index.html'; const file = path.join(root, p); if (own(p, q, r)) return; if (!file.startsWith(root + path.sep) || SHUT.test(p) && !OPEN.test(p)) { r.writeHead(404).end('Not found'); return; }
  fs.stat(file, (e, st) => {
    if (e || !st.isFile()) { r.writeHead(404).end('Not found'); return; } const head = { 'Content-Type': MIME[path.extname(file).toLowerCase()] || 'application/octet-stream', 'Cache-Control': /\.(mp3|wasm)$/.test(file) ? 'max-age=3600' : 'no-store', 'Accept-Ranges': 'bytes' };
    if (p === '/index.html' && u.searchParams.has('ensemble')) { const h = fs.readFileSync(file, 'utf8').replace('</body>', '<script type="module" src="/dev/ensemble/jam.mjs"></script></body>'); r.writeHead(200, { ...head, 'Content-Length': Buffer.byteLength(h) }); r.end(q.method === 'HEAD' ? undefined : h); return; }
    const m = /^bytes=(\d*)-(\d*)$/.exec(q.headers.range || ''); if (m && (m[1] || m[2])) { const a = m[1] ? +m[1] : Math.max(0, st.size - +m[2]), z = m[1] && m[2] ? Math.min(+m[2], st.size - 1) : st.size - 1; if (a > z || a >= st.size) { r.writeHead(416, { 'Content-Range': `bytes */${st.size}` }).end(); return; } r.writeHead(206, { ...head, 'Content-Range': `bytes ${a}-${z}/${st.size}`, 'Content-Length': z - a + 1 }); fs.createReadStream(file, { start: a, end: z }).pipe(r); return; }
    r.writeHead(200, { ...head, 'Content-Length': st.size }); q.method === 'HEAD' ? r.end() : fs.createReadStream(file).pipe(r);
  });
});
const own = attach(server);
/** Opens the backing tracks in the browser you normally use. */
const open = () => { const u = `http://127.0.0.1:${server.address()?.port || port}/dev/ensemble/practice/`, [c, ...a] = process.platform === 'win32' ? ['cmd', '/c', 'start', '', u] : [process.platform === 'darwin' ? 'open' : 'xdg-open', u]; spawn(c, a, { detached: true, stdio: 'ignore' }).on('error', () => console.log('Open this yourself: ' + u)).unref(); };
server.on('error', async e => { if (show && e.code === 'EADDRINUSE') { const mine = await fetch(`http://127.0.0.1:${port}/dev/ensemble/live/able`).then(r => r.ok && r.json()).catch(() => null); if (mine && 'able' in mine) { console.log('It is already running.'); open(); return; } } console.error(e.code === 'EADDRINUSE' ? `Something is already using ${port}. Try: node dev/ensemble/serve.mjs ${port + 1}` : e.message); process.exit(1); });
if (show) server.on('listening', open);
server.listen(port, '127.0.0.1', () => { const a = `http://127.0.0.1:${server.address().port}`; console.log(`Backing tracks:    ${a}/dev/ensemble/practice/\nNew band:          ${a}/dev/ensemble/player/\nInterval with it:  ${a}/?ensemble\nInterval as it was: ${a}/`); });
