// Reads the recordings once and shares them with every player, without a copy for each.
// What it takes to prepare a set of recordings is done once and kept on disk beside the other made files, so the next song starts at once.
import { parentPort } from 'node:worker_threads'; import fs from 'node:fs'; import path from 'node:path';
process.env.IV_STUDIO ??= '1'; process.env.IV_AMPS ??= 'full';
const { bank, ROOT } = await import('../host.mjs'), { BANKS } = await import('../../src/ensemble/dsp/bank.mjs'), { HOME } = await import('../studio.mjs'), DIR = (process.env.IV_MADE || 'G:/interval-band') + '/cache', V = 1;
const stamp = f => { try { const s = fs.statSync(f); return s.size + ':' + Math.round(s.mtimeMs); } catch { return '-'; } }, source = key => key.startsWith('gtr:') ? stamp(HOME + '/guitars.json') : BANKS[key]?.file ? stamp(path.join(ROOT, BANKS[key].file + '.json')) : stamp(HOME);
const load = (f, type, bytes) => { const b = new SharedArrayBuffer(bytes), u = new Uint8Array(b), h = fs.openSync(f, 'r'); try { let p = 0; while (p < bytes) { const n = fs.readSync(h, u, p, Math.min(1 << 26, bytes - p), p); if (!n) throw Error('cut short'); p += n; } } finally { fs.closeSync(h); } return new (type === 'i16' ? Int16Array : Float32Array)(b); };
const shared = a => { if (!a) return null; const s = new a.constructor(new SharedArrayBuffer(a.byteLength)); s.set(a); return s; }, bytes = a => Buffer.from(a.buffer, a.byteOffset, a.byteLength);
function get(key) {
  const f = path.join(DIR, 'live-' + key.replace(/[^a-z0-9]+/gi, '-')), id = V + ' ' + source(key); if (!BANKS[key]?.made) try { const j = JSON.parse(fs.readFileSync(f + '.json', 'utf8')); if (j.id === id) return { ...j.bank, L: load(f + '.L', j.type, j.L), R: j.R ? load(f + '.R', j.type, j.R) : null }; } catch { /* made below */ }
  const b = bank(key); if (!b) throw Error(`There is no recording called ${key} here.`); const { by, rr, L, R, ...rest } = b, out = { ...rest, top: key.startsWith('gtr:') ? b.zones.reduce((m, z) => Math.max(m, z.fret ?? 0), 15) : 22, L: shared(L), R: shared(R) };
  if (!BANKS[key]?.made) try { fs.mkdirSync(DIR, { recursive: true }); fs.writeFileSync(f + '.L', bytes(L)); if (R) fs.writeFileSync(f + '.R', bytes(R)); const { L: l, R: r, ...plain } = out; void l; void r; fs.writeFileSync(f + '.json', JSON.stringify({ id, type: L instanceof Int16Array ? 'i16' : 'f32', L: L.byteLength, R: R?.byteLength || 0, bank: plain })); } catch { /* nowhere to keep it: it is made again next time */ } return out;
}
parentPort.on('message', ({ id, key }) => { try { parentPort.postMessage({ id, bank: get(key) }); } catch (e) { parentPort.postMessage({ id, error: e.message }); } });
