'use strict';
// node tools/exr.cjs <in.exr> <out.png>   reads a PIZ OpenEXR picture, half or full float, without any package. exports read(file) -> { w, h, rgb: Float32Array }
const fs = require('fs'), zlib = require('zlib');
const u32 = new Uint32Array(1), f32 = new Float32Array(u32.buffer), HDEC = 14, HMASK = (1 << HDEC) - 1, HENC = 65537;
function half(h) { const s = h >> 15 ? -1 : 1, e = h >> 10 & 31, m = h & 1023; return e === 0 ? s * m * 2 ** -24 : e === 31 ? (m ? 0 : s * 65504) : s * (1 + m / 1024) * 2 ** (e - 15); }
function huffman(b, from, len, nOut) {
  const im = b.readUInt32LE(from), iM = b.readUInt32LE(from + 4), nBits = b.readUInt32LE(from + 12); let p = from + 20, c = 0, lc = 0; const lens = new Uint8Array(HENC);
  const bits = n => { while (lc < n) { c = (c * 256) + b[p++]; lc += 8; } lc -= n; const v = Math.floor(c / 2 ** lc); c -= v * 2 ** lc; return v; };
  for (let i = im; i <= iM; i++) { const l = lens[i] = bits(6); if (l === 63) { let z = bits(8) + 6; lens[i] = 0; while (--z > 0) lens[++i] = 0; } else if (l >= 59) { let z = l - 59 + 2; lens[i] = 0; while (--z > 0) lens[++i] = 0; } }
  const n = new Array(59).fill(0), code = new Array(HENC); for (const l of lens) n[l]++; let k = 0; for (let i = 58; i > 0; i--) { const nc = Math.floor((k + n[i]) / 2); n[i] = k; k = nc; }
  const quick = new Int32Array(1 << HDEC).fill(-1), long = new Map(); for (let i = im; i <= iM; i++) { const l = lens[i]; if (!l) continue; const v = n[l]++; if (l <= HDEC) { const s = v * 2 ** (HDEC - l); quick.fill(i, s, s + 2 ** (HDEC - l)); } else long.set(l + ':' + v, i); }
  const out = new Uint16Array(nOut); let o = 0, bit = 0; const start = p, at = q => q >= nBits ? 0 : b[start + (q >> 3)] >> (7 - (q & 7)) & 1, peek = (q, m) => { let v = 0; for (let i = 0; i < m; i++) v = v * 2 + at(q + i); return v; };
  while (bit < nBits && o < nOut) {
    let q = bit >> 3, w = ((b[start + q] || 0) << 16 | (b[start + q + 1] || 0) << 8 | (b[start + q + 2] || 0)) >> (24 - HDEC - (bit & 7)) & HMASK, s = quick[w]; if (s >= 0) bit += lens[s]; else { let l = HDEC + 1; for (; l < 59; l++) { s = long.get(l + ':' + peek(bit, l)); if (s !== undefined) break; } if (s === undefined) throw new Error('bad code'); bit += l; }
    if (s === iM) { let r = peek(bit, 8); bit += 8; const v = out[o - 1]; while (r--) out[o++] = v; } else out[o++] = s;
  } if (o !== nOut) throw new Error(`short ${o} of ${nOut}`); return out;
}
function wavelet(a, o, nx, ox, ny, oy, mx) {
  const w14 = mx < 16384, n = Math.min(nx, ny); let p = 1; while (p <= n) p <<= 1; p >>= 1; let p2 = p; p >>= 1; let A, B; const s16 = v => v << 16 >> 16;
  const dec = (l, h) => { if (w14) { const ls = s16(l), hs = s16(h), ai = ls + (hs & 1) + (hs >> 1); A = ai & 65535; B = ai - hs & 65535; } else { const bb = l - (h >> 1) & 65535; B = bb; A = h + bb - 32768 & 65535; } };
  while (p >= 1) {
    const ey = o + oy * (ny - p2), oy1 = oy * p, oy2 = oy * p2, ox1 = ox * p, ox2 = ox * p2; let py = o;
    for (; py <= ey; py += oy2) { const ex = py + ox * (nx - p2); let px = py; for (; px <= ex; px += ox2) { const p01 = px + ox1, p10 = px + oy1, p11 = p10 + ox1; dec(a[px], a[p10]); const i00 = A, i10 = B; dec(a[p01], a[p11]); const i01 = A, i11 = B; dec(i00, i01); a[px] = A; a[p01] = B; dec(i10, i11); a[p10] = A; a[p11] = B; } if (nx & p) { const p10 = px + oy1; dec(a[px], a[p10]); a[px] = A; a[p10] = B; } }
    if (ny & p) { const ex = py + ox * (nx - p2); for (let px = py; px <= ex; px += ox2) { const p01 = px + ox1; dec(a[px], a[p01]); a[px] = A; a[p01] = B; } } p2 = p; p >>= 1;
  }
}
exports.read = file => {
  const b = fs.readFileSync(file); let o = 8; const str = () => { const e = b.indexOf(0, o), r = b.toString('latin1', o, e); o = e + 1; return r; }, H = {};
  for (;;) { const n = str(); if (!n) break; str(); const l = b.readUInt32LE(o); o += 4; H[n] = b.subarray(o, o + l); o += l; } if (H.compression[0] !== 4) throw new Error('only PIZ');
  const w = H.dataWindow.readInt32LE(8) + 1, h = H.dataWindow.readInt32LE(12) + 1, ch = []; let S = 1; { let q = 0; const c = H.channels; while (c[q]) { const e = c.indexOf(0, q); ch.push(c.toString('latin1', q, e)); S = c.readInt32LE(e + 1); q = e + 17; } }
  const rgb = new Float32Array(w * h * 3), N = Math.ceil(h / 32);
  for (let k = 0; k < N; k++) {
    let p = Number(b.readBigUInt64LE(o + k * 8)); const y0 = b.readInt32LE(p), size = b.readInt32LE(p + 4); p += 8; const rows = Math.min(32, h - y0), n = w * rows * ch.length * S; let v;
    if (size === n * 2) { v = new Uint16Array(n); for (let y = 0, i = 0; y < rows; y++) for (let c = 0; c < ch.length; c++) for (let x = 0; x < w * S; x++, i++) v[(c * rows + y) * w * S + x] = b.readUInt16LE(p + i * 2); }
    else {
      const lo = b.readUInt16LE(p), hi = b.readUInt16LE(p + 2); p += 4; const map = new Uint8Array(8192); if (lo <= hi) { b.copy(map, lo, p, p + hi - lo + 1); p += hi - lo + 1; } const lut = new Uint16Array(65536); let m = 0; for (let i = 0; i < 65536; i++) if (i === 0 || map[i >> 3] & 1 << (i & 7)) lut[m++] = i;
      const len = b.readInt32LE(p); v = huffman(b, p + 4, len, n); for (let c = 0; c < ch.length; c++) for (let j = 0; j < S; j++) wavelet(v, c * w * rows * S + j, w, S, rows, w * S, m - 1); for (let i = 0; i < n; i++) v[i] = lut[v[i]];
    }
    ch.forEach((c, ci) => { const t = 'RGB'.indexOf(c); if (t >= 0) for (let i = 0; i < w * rows; i++) rgb[(y0 * w + i) * 3 + t] = S === 1 ? half(v[ci * w * rows + i]) : (u32[0] = v[(ci * w * rows + i) * 2] | v[(ci * w * rows + i) * 2 + 1] << 16, f32[0]); });
  } return { w, h, rgb };
};
function crc(b) { let c = ~0; for (const x of b) { c ^= x; for (let k = 0; k < 8; k++) c = c >>> 1 ^ (c & 1 ? 0xedb88320 : 0); } return ~c >>> 0; }
exports.png = (file, w, h, p) => { const raw = Buffer.alloc((w * 3 + 1) * h); for (let y = 0; y < h; y++) Buffer.from(p.buffer, p.byteOffset + y * w * 3, w * 3).copy(raw, y * (w * 3 + 1) + 1); const ch = (t, d) => { const q = Buffer.concat([Buffer.from(t), d]), o = Buffer.alloc(q.length + 8); o.writeUInt32BE(d.length); q.copy(o, 4); o.writeUInt32BE(crc(q), q.length + 4); return o; }, I = Buffer.alloc(13); I.writeUInt32BE(w); I.writeUInt32BE(h, 4); I[8] = 8; I[9] = 2; fs.writeFileSync(file, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), ch('IHDR', I), ch('IDAT', zlib.deflateSync(raw)), ch('IEND', Buffer.alloc(0))])); };
if (require.main === module) { const [i, o, g = '1'] = process.argv.slice(2), { w, h, rgb } = exports.read(i), p = new Uint8Array(w * h * 3); let mx = 0, s = [0, 0, 0], W = 0; for (let y = 0; y < h; y++) { const c = Math.sin((y + .5) / h * Math.PI); for (let x = 0; x < w; x++) { W += c; for (let k = 0; k < 3; k++) { const v = rgb[(y * w + x) * 3 + k]; s[k] += v * c; mx = Math.max(mx, v); p[(y * w + x) * 3 + k] = 255 * Math.min(1, (v * g) / (1 + v * g * .3)) ** (1 / 2.2); } } } console.log({ w, h, max: mx, mean: s.map(v => +(v / W).toFixed(3)) }); exports.png(o, w, h, p); }
