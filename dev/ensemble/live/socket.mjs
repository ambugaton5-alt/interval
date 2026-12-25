// The one wire between the page and the band on this PC: a small WebSocket server, so nothing has to be installed.
// Only a page this program served itself may connect.
import crypto from 'node:crypto';
const frame = (data, text) => { const b = Buffer.isBuffer(data) ? data : text ? Buffer.from(data) : Buffer.from(data.buffer, data.byteOffset, data.byteLength), n = b.length, h = n < 126 ? Buffer.from([0, n]) : n < 65536 ? Buffer.from([0, 126, n >> 8, n & 255]) : Buffer.alloc(10); if (n >= 65536) { h[1] = 127; h.writeBigUInt64BE(BigInt(n), 2); } h[0] = 0x80 | (text === 'pong' ? 10 : text === 'close' ? 8 : text ? 1 : 2); return [h, b]; };
/** Calls `open(send, close)` for each page, which gives back { message, closed }. */
export function wire(server, path, open) {
  server.on('upgrade', (q, s) => {
    let from = null; try { from = new URL(q.headers.origin || ''); } catch { /* refused below */ }
    if (new URL(q.url, 'http://x').pathname !== path || !from || from.host !== q.headers.host || !['127.0.0.1', 'localhost'].includes(from.hostname)) { s.end('HTTP/1.1 403 Forbidden\r\n\r\n'); return; }
    const key = crypto.createHash('sha1').update(q.headers['sec-websocket-key'] + '258EAFA5-E914-47DA-95CA-C5AB0DC85B11').digest('base64'); s.setNoDelay(true); s.write(`HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: ${key}\r\n\r\n`);
    let live = true, held = Buffer.alloc(0), part = []; const put = (d, t) => { if (!live) return false; const [h, b] = frame(d, t); s.cork(); s.write(h); const ok = s.write(b); s.uncork(); return ok; }, end = () => { if (!live) return; live = false; me.closed?.(); s.destroy(); };
    const me = open(m => typeof m === 'string' ? put(m, true) : m.buffer || Buffer.isBuffer(m) ? put(m) : put(JSON.stringify(m), true), end);
    s.on('data', d => {
      held = held.length ? Buffer.concat([held, d]) : d;
      for (;;) {
        if (held.length < 2) return; const op = held[0] & 15, last = held[0] & 128, masked = held[1] & 128; let n = held[1] & 127, p = 2; if (n === 126) { if (held.length < 4) return; n = held.readUInt16BE(2); p = 4; } else if (n === 127) { if (held.length < 10) return; n = Number(held.readBigUInt64BE(2)); p = 10; } if (!masked || n > 8e6) return end(); if (held.length < p + 4 + n) return;
        const k = held.subarray(p, p + 4), b = Buffer.from(held.subarray(p + 4, p + 4 + n)); for (let i = 0; i < n; i++) b[i] ^= k[i & 3]; held = held.subarray(p + 4 + n);
        if (op === 8) { put(b, 'close'); return end(); } if (op === 9) { put(b, 'pong'); continue; } if (op === 10) continue; part.push(b); if (!last) continue; const all = Buffer.concat(part).toString(); part = []; let m = null; try { m = JSON.parse(all); } catch { continue; } me.message(m);
      }
    });
    s.on('close', end); s.on('error', end);
  });
}
