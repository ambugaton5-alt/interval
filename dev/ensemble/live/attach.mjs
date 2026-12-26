// Gives any local server of the page what only this PC has: the sample library, down a wire, and finished recordings through the full amps.
// The library is loaded when a page first asks for it, and only if it is here.
import fs from 'node:fs'; import path from 'node:path'; import { spawn } from 'node:child_process'; import { wire } from './socket.mjs'; import { BOOK, SOLOS } from '../written/home.mjs';
let kept = null; const studio = () => kept ||= import('./studio.mjs').then(m => m.here ? m : null).catch(e => { console.error('The studio sounds are not available: ' + e.message); return null; });
/** Give it a server. It gives back a function that answers for its own four addresses, and says whether it did. */
export function attach(server) {
  wire(server, '/dev/ensemble/live', (send, close) => { let band = null; const early = []; studio().then(S => { if (!S) return close(); band = new S.Studio({ send }); for (const m of early) band.message(m); }); return { message: m => band ? band.message(m) : early.push(m), closed: () => band?.close() }; });
  return (p, q, r) => { if (p === '/dev/ensemble/live/able') { studio().then(S => r.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }).end(JSON.stringify({ able: !!S }))); return true; } if (p === '/dev/ensemble/live/people' || p === '/dev/ensemble/live/solos') { fs.readFile(p.endsWith('people') ? BOOK : SOLOS, (e, b) => e ? r.writeHead(204, { 'Cache-Control': 'no-store' }).end() : r.writeHead(200, { 'Content-Type': 'application/octet-stream', 'Content-Length': b.length, 'Cache-Control': 'no-store' }).end(b)); return true; } if (p === '/dev/ensemble/render' && q.method === 'POST') { render(q, r, new URL(q.url, 'http://x')); return true; } return false; };
}
/** Finished WAVs use the full amp models, so they are made here instead of in the page. Only this page may ask. */
function render(q, r, u) {
  const from = q.headers.origin || '', what = u.searchParams.get('what') === 'loop' ? 'loop' : 'track'; if (!/^http:\/\/(127\.0\.0\.1|localhost):\d+$/.test(from) || new URL(from).host !== q.headers.host) { r.writeHead(403).end('Only this page can ask for a render.'); return; }
  let body = ''; q.on('data', d => { body += d; if (body.length > 4e6) q.destroy(); }); q.on('end', () => {
    const dir = path.join(import.meta.dirname, '../out/exports', String(Date.now())); fs.mkdirSync(dir, { recursive: true }); const src = path.join(dir, 'song.json'); fs.writeFileSync(src, body); let err = '';
    const c = spawn(process.execPath, [path.join(import.meta.dirname, '../export.mjs'), src, dir, what], { stdio: ['ignore', 'ignore', 'pipe'], env: { ...process.env, IV_STUDIO: u.searchParams.get('sounds') === 'app' ? '0' : process.env.IV_STUDIO ?? '1' } }); c.stderr.on('data', d => err += d); c.on('close', k => { const w = fs.readdirSync(dir).find(f => f.endsWith('.wav')); if (k || !w) { r.writeHead(500).end('The render didn’t finish. ' + (err.match(/Error: (.*)/)?.[1] || '')); return; } const b = fs.readFileSync(path.join(dir, w)); r.writeHead(200, { 'Content-Type': 'audio/wav', 'Content-Length': b.length }); r.end(b); }); });
}
