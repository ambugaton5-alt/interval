// Read WAV and FLAC without any outside program. A FLAC file states the MD5 of the
// recording it was made from, so `exact` says whether this decoder got it bit for bit.
import crypto from 'node:crypto';

export function read(buf) {
  const u = buf instanceof Uint8Array ? buf : new Uint8Array(buf);
  const id = String.fromCharCode(u[0], u[1], u[2], u[3]);
  if (id === 'RIFF') return wav(u);
  if (id === 'fLaC') return flac(u);
  if (id.startsWith('ID3')) { const n = 10 + ((u[6] & 127) << 21 | (u[7] & 127) << 14 | (u[8] & 127) << 7 | u[9] & 127); return flac(u.subarray(n)); }
  throw Error('not WAV or FLAC: ' + JSON.stringify(id));
}

function wav(u) {
  const v = new DataView(u.buffer, u.byteOffset, u.byteLength), loops = [];
  let p = 12, f = null, data = null;
  while (p + 8 <= u.length) {
    const id = String.fromCharCode(u[p], u[p + 1], u[p + 2], u[p + 3]), n = v.getUint32(p + 4, true), at = p + 8;
    if (id === 'fmt ') { f = { tag: v.getUint16(at, true), ch: v.getUint16(at + 2, true), sr: v.getUint32(at + 4, true), bits: v.getUint16(at + 14, true) }; if (f.tag === 0xfffe) f.tag = v.getUint16(at + 24, true); }
    else if (id === 'data') data = [at, Math.min(n, u.length - at), n > u.length - at];
    else if (id === 'smpl' && n >= 36) { const c = v.getUint32(at + 28, true); for (let i = 0; i < c && 36 + i * 24 + 16 <= n; i++) loops.push([v.getUint32(at + 44 + i * 24, true), v.getUint32(at + 48 + i * 24, true)]); }
    p = at + n + (n & 1);
  }
  if (!f || !data) throw Error('WAV has no format or no data');
  const by = f.bits >> 3, n = Math.floor(data[1] / by / f.ch), out = Array.from({ length: f.ch }, () => new Float32Array(n)), peak = f.tag === 3 ? 1 : 2 ** (f.bits - 1);
  for (let i = 0, q = data[0]; i < n; i++) for (let c = 0; c < f.ch; c++, q += by) {
    let s;
    if (f.tag === 3) s = by === 8 ? v.getFloat64(q, true) : v.getFloat32(q, true);
    else if (by === 2) s = v.getInt16(q, true); else if (by === 3) s = (u[q] << 8 | u[q + 1] << 16 | u[q + 2] << 24) >> 8; else if (by === 4) s = v.getInt32(q, true); else if (by === 1) s = u[q] - 128;
    else throw Error('WAV sample size ' + f.bits);
    out[c][i] = s / peak;
  }
  return { kind: f.tag === 3 ? 'WAV float' : 'WAV', sr: f.sr, bits: f.bits, ch: out, n, loops, exact: data[2] ? false : null, cut: data[2] };
}

const SIZES = [0, 192, 576, 1152, 2304, 4608, 0, 0, 256, 512, 1024, 2048, 4096, 8192, 16384, 32768], FIXED = [[], [1], [2, -1], [3, -3, 1], [4, -6, 4, -1]];
function flac(d) {
  let p = 4 * 8, sr = 0, chs = 0, bits = 0, total = 0, md5 = ''; const loops = [];
  const get = n => { // up to 32 bits
    if (n === 0) return 0;
    if (n > 24) { const hi = get(n - 16); return hi * 65536 + get(16); }
    const b = p >>> 3, x = (d[b] << 24 | d[b + 1] << 16 | d[b + 2] << 8 | d[b + 3]) << (p & 7);
    p += n; return x >>> 32 - n;
  };
  const signed = n => { const x = get(n), h = 2 ** (n - 1); return x >= h ? x - 2 * h : x; };
  for (let last = 0; !last;) {
    last = get(1); const type = get(7), len = get(24), at = p;
    if (type === 0) { p += 80; sr = get(20); chs = get(3) + 1; bits = get(5) + 1; total = get(4) * 2 ** 32 + get(32); for (let i = 0; i < 16; i++) md5 += get(8).toString(16).padStart(2, '0'); }
    if (type === 2) { const o = at >> 3, v = new DataView(d.buffer, d.byteOffset + o, len), tag = String.fromCharCode(...d.subarray(o, o + 8)); if (tag === 'riffsmpl' && len >= 48) for (let i = 0, c = v.getUint32(12 + 28, true); i < c && 48 + i * 24 + 16 <= len; i++) loops.push([v.getUint32(48 + i * 24 + 8, true), v.getUint32(48 + i * 24 + 12, true)]); } // loop points kept from the WAV it was made from
    p = at + len * 8;
  }
  const pcm = Array.from({ length: chs }, () => new Int32Array(total)), end = d.length * 8;
  let at = 0;
  const rice = (o, from, block, order) => {
    const method = get(2), parts = get(4), w = method ? 5 : 4, esc = method ? 31 : 15, per = block >> parts;
    if (method > 1) throw Error('FLAC residual method ' + method);
    let i = order;
    for (let q = 0; q < 1 << parts; q++) {
      const k = get(w), stop = (q + 1) * per;
      if (k === esc) { const r = get(5); for (; i < stop; i++) o[from + i] = r ? signed(r) : 0; continue; }
      for (; i < stop; i++) {
        let z = 0;
        for (;;) {
          const b = p >>> 3, x = (d[b] << 24 | d[b + 1] << 16 | d[b + 2] << 8 | d[b + 3]) << (p & 7), c = Math.min(Math.clz32(x), 25 - 0);
          if (c < 24) { z += c; p += c + 1; break; }
          z += 24; p += 24;
          if (p > end) throw Error('FLAC ran past its end');
        }
        const u = z * 2 ** k + (k ? get(k) : 0);
        o[from + i] = u % 2 ? -(u + 1) / 2 : u / 2;
      }
    }
  };
  while (at < total && p + 32 < end) {
    if (get(14) !== 0x3ffe) throw Error('FLAC lost its place at sample ' + at);
    get(2); const bs = get(4), rate = get(4), layout = get(4), size = get(3); get(1);
    let lead = get(8); for (let m = 0x40; lead & 0x80 && lead & m; m >>= 1) get(8);
    const block = bs === 6 ? get(8) + 1 : bs === 7 ? get(16) + 1 : SIZES[bs];
    if (rate === 12) get(8); else if (rate === 13 || rate === 14) get(16);
    get(8);
    const bps = [bits, 8, 12, 0, 16, 20, 24, 32][size], n = layout < 8 ? layout + 1 : 2;
    for (let c = 0; c < n; c++) {
      const o = pcm[c]; let b = bps + (layout === 8 && c === 1 || layout === 9 && c === 0 || layout === 10 && c === 1 ? 1 : 0);
      get(1); const type = get(6); let waste = 0;
      if (get(1)) { waste = 1; while (!get(1)) waste++; b -= waste; }
      if (type === 0) { const x = signed(b); o.fill(x, at, at + block); }
      else if (type === 1) for (let i = 0; i < block; i++) o[at + i] = signed(b);
      else if (type >= 8 && type <= 12) {
        const k = type - 8, w = FIXED[k]; for (let i = 0; i < k; i++) o[at + i] = signed(b); rice(o, at, block, k);
        for (let i = k; i < block; i++) { let s = 0; for (let j = 0; j < k; j++) s += w[j] * o[at + i - 1 - j]; o[at + i] += s; }
      } else if (type >= 32) {
        const k = type - 31; for (let i = 0; i < k; i++) o[at + i] = signed(b);
        const prec = get(4) + 1, shift = 2 ** signed(5), w = Float64Array.from({ length: k }, () => signed(prec)); rice(o, at, block, k);
        for (let i = k; i < block; i++) { let s = 0; for (let j = 0; j < k; j++) s += w[j] * o[at + i - 1 - j]; o[at + i] += Math.floor(s / shift); }
      } else throw Error('FLAC subframe type ' + type);
      if (waste) for (let i = 0; i < block; i++) o[at + i] *= 2 ** waste;
    }
    if (layout >= 8) { const a = pcm[0], b = pcm[1]; for (let i = at; i < at + block; i++) { if (layout === 8) b[i] = a[i] - b[i]; else if (layout === 9) a[i] = a[i] + b[i]; else { const s = b[i], m = a[i] * 2 + (s & 1); a[i] = (m + s) / 2; b[i] = (m - s) / 2; } } }
    p = (p + 7 >>> 3) * 8 + 16; at += block;
  }
  const by = bits + 7 >> 3, raw = Buffer.allocUnsafe(total * chs * by);
  for (let i = 0, q = 0; i < total; i++) for (let c = 0; c < chs; c++) { const s = pcm[c][i]; for (let k = 0; k < by; k++) raw[q++] = s >> 8 * k & 255; }
  const sum = crypto.createHash('md5').update(raw).digest('hex'), k = 2 ** (bits - 1);
  return { kind: 'FLAC', sr, bits, n: total, ch: pcm.map(x => { const f = new Float32Array(total); for (let i = 0; i < total; i++) f[i] = x[i] / k; return f; }), loops, exact: /^0+$/.test(md5) ? null : sum === md5 };
}
