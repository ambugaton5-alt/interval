// Node host for the Ensemble stage. Offline, local files only.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { pack, index, BANKS, SR } from '../src/ensemble/dsp/bank.mjs';
import { BLOCK } from '../src/ensemble/dsp/fx.mjs';
import { machine } from '../src/ensemble/dsp/machine.mjs';
import { Stage } from '../src/ensemble/dsp/stage.mjs';
import { measure } from '../tools/loudness.mjs';
import { extra, bassRig, guitarRig, neighbours, here as studio } from './studio.mjs';

import { desk2 } from '../src/ensemble/mix.mjs'; if (process.env.IV_STUDIO === '1' && studio) desk2.studio = true;
export const ROOT = path.resolve(import.meta.dirname, '../..');
const CACHE = process.env.IV_DECODED || 'C:/dev/Interval/dev/sound-lab/out/session-players/decoded';
const LOCAL = path.join(import.meta.dirname, 'out/decoded');
const memo = new Map();

const f32 = f => { const b = fs.readFileSync(f); return new Float32Array(b.buffer, b.byteOffset, b.byteLength >> 2); };

export function bank(key) {
  if (key.endsWith('+') || key.startsWith('gtr:')) return extra(key);
  if (memo.has(key)) return memo.get(key);
  if (BANKS[key]?.made) { const b = index(machine(BANKS[key].made)); memo.set(key, b); return b; }
  const spec = process.env.IV_SMALL && BANKS[key].small || BANKS[key], meta = JSON.parse(fs.readFileSync(path.join(ROOT, spec.file + '.json'), 'utf8')), base = path.basename(spec.file);
  const parts = [];
  for (let i = 0; i < Math.max(1, (meta.parts || []).length); i++) {
    const at = [CACHE, LOCAL].find(d => fs.existsSync(path.join(d, `${base}-${i}.f32`)) || fs.existsSync(path.join(d, `${base}-${i}-L.f32`))) || CACHE;
    const m = path.join(at, `${base}-${i}.f32`), l = path.join(at, `${base}-${i}-L.f32`);
    if (fs.existsSync(l)) parts.push({ L: f32(l), R: f32(l.replace('-L.', '-R.')) });
    else if (fs.existsSync(m)) parts.push({ L: f32(m) });
    else throw Error('No decoded audio for ' + key + ' part ' + i + '. Run node dev/ensemble/decode.mjs');
  }
  const b = index(pack(meta, parts, { ...spec, name: key })); if (desk2.studio && (key === 'lead' || key === 'chug')) neighbours(b);
  memo.set(key, b);
  return b;
}

const LIGHT = process.env.IV_AMPS !== 'full'; // full-size captures for finished renders
let Nam = null, wasm = null;
export async function amp(model) {
  const dir = path.join(ROOT, 'rig');
  if (!Nam) {
    wasm = fs.readFileSync(path.join(dir, 'nam-engine.wasm'));
    globalThis.sampleRate = SR;
    globalThis.AudioWorkletProcessor = class { constructor() { this.port = { postMessage: v => { this.reply = v; } }; } };
    globalThis.registerProcessor = (n, c) => { Nam = c; };
    await import(pathToFileURL(path.join(dir, 'nam-worklet.js')).href);
  }
  const u = new Nam();
  const ask = async m => { u.reply = null; await u.handleRequest(m); if (!u.reply?.ok) throw Error(u.reply?.error || m.type); };
  await ask({ type: 'init', wasmBytes: wasm });
  await ask({ type: 'load-model', json: fs.readFileSync(/\.nam$/.test(model) ? model : path.join(dir, model + '.json'), 'utf8'), ...(LIGHT && !/\.nam$/.test(model) ? { slimSize: 0.49 } : {}) });
  const run = (x, y) => { u.process([[x]], [[y]]); };
  const z = new Float32Array(BLOCK), o = new Float32Array(BLOCK);
  for (let i = 0; i < 160; i++) run(z, o);
  run.free = () => ask({ type: 'destroy' }).catch(() => {});
  return run;
}

export function room(name = 'room') {
  const b = fs.readFileSync(path.join(ROOT, 'rooms', name + '.wav'));
  let p = 12; while (b.toString('ascii', p, p + 4) !== 'data') p += 8 + b.readUInt32LE(p + 4);
  const n = b.readUInt32LE(p + 4) / 8, ch = [0, 1, 2, 3].map(() => new Float32Array(n));
  for (let i = 0; i < n; i++) for (let c = 0; c < 4; c++) ch[c][i] = b.readInt16LE(p + 8 + i * 8 + c * 2) / 32768;
  return ch;
}

export function banksFor(sheet) {
  const need = new Set(['kit:perc', 'kit:mhand']);
  for (const c of Object.values(sheet.ch)) {
    if (c.bank) need.add(c.bank);
    if (c.bank === 'lead' || c.bank?.startsWith('gtr:')) { need.add('chug'); need.add('lead'); }
    if (c.takes && c.bank === 'lead') need.add('takes'); if (c.bank === 'pickbass') need.add('lowpick');
    if (c.kind === 'bass' && c.rig && studio && c.bank === 'finger') need.add('finger+');
  }
  return [...need].filter(k => BANKS[k] || k.endsWith('+') || k.startsWith('gtr:'));
}

export async function build(sheet) {
  const banks = {}; for (const k of banksFor(sheet)) { banks[k] = bank(k); banks[k].rr.clear(); }
  const amps = {};
  for (const [n, c] of Object.entries(sheet.ch)) if (c.kind === 'gtr' || c.kind === 'keys' && c.rig && studio) amps[n] = c.rig.alt && studio ? await guitarRig(c.rig, amp, bank(c.bank)) : await amp(c.rig.model); else if (c.kind === 'bass' && c.rig && studio) amps[n] = await bassRig(c.rig, amp, bank(c.bank));
  const st = new Stage({ banks, amps, ir: room(sheet.space || 'room'), sheet });
  st.free = async () => { for (const a of Object.values(amps)) await a.free(); };
  return st;
}

export async function render(sheet, events, seconds, { stems = false, only = null, pre = false } = {}) {
  const t0 = performance.now(), st = await build(sheet), t1 = performance.now();
  const n = Math.ceil(seconds * SR / BLOCK) * BLOCK, L = new Float32Array(n), R = new Float32Array(n);
  const ev = only ? events.filter(e => only.includes(e.ch)) : events;
  st.post(ev.map(e => ({ ...e })));
  const out = {}; let tap = null, at = 0;
  if (stems) { tap = {}; for (const c of Object.keys(sheet.ch)) { out[c] = [new Float32Array(n), new Float32Array(n)]; tap[c] = (l, r) => { out[c][0].set(l, at); out[c][1].set(r, at); }; } }
  const dry = pre ? [new Float32Array(n), new Float32Array(n)] : null; if (pre) (tap ||= {}).pre = (l, r) => { dry[0].set(l, at); dry[1].set(r, at); }; // with the room, without the master
  const slow = []; const a = new Float32Array(BLOCK), b = new Float32Array(BLOCK);
  for (at = 0; at < n; at += BLOCK) {
    const s = performance.now(); st.process(a, b, tap); slow.push(performance.now() - s);
    L.set(a, at); R.set(b, at);
  }
  const t2 = performance.now(); await st.free();
  slow.sort((x, y) => x - y);
  return { L, R, pre: dry, stems: out, late: st.late, load: t1 - t0, cpu: (t2 - t1) / 1000 / seconds, block: { p50: slow[slow.length >> 1], p99: slow[Math.floor(slow.length * .99)], max: slow.at(-1) } };
}

export function wav(file, L, R, sr = SR) {
  const n = L.length, b = Buffer.alloc(44 + n * 4);
  b.write('RIFF', 0); b.writeUInt32LE(36 + n * 4, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(2, 22);
  b.writeUInt32LE(sr, 24); b.writeUInt32LE(sr * 4, 28); b.writeUInt16LE(4, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(n * 4, 40);
  let s = 1;
  for (let i = 0; i < n; i++) for (const [c, x] of [[0, L[i]], [1, R[i]]]) {
    s = (s * 16807) % 2147483647; const d = (s / 2147483647 - .5);
    b.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(x * 32767 + d))), 44 + i * 4 + c * 2);
  }
  fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, b);
}

export function loud(L, R) { const m = measure([L, R], SR); return { lufs: +(m.integratedLUFS ?? -99).toFixed(2), peak: +(m.truePeakDBTP ?? -99).toFixed(2), mono: +(m.monoDeltaLU ?? 0).toFixed(2) }; }

// Same gain on both sides, matched for comparison. Peaks are checked, never clipped.
export function match(L, R, target = -16, ceil = -1.05) {
  const m = loud(L, R); let g = 10 ** ((target - m.lufs) / 20);
  const lim = 10 ** ((ceil - m.peak) / 20), held = g > lim; if (held) g = lim;
  const a = L.map(x => x * g), b = R.map(x => x * g);
  return { L: a, R: b, ...loud(a, b), held };
}

/** The last step of a finished track: up to the target loudness, holding back only the few highest peaks, a moment ahead so nothing is clipped. Tells how much was held back. */
export function finish(L, R, target = -16, ceil = -1.1) {
  const n = L.length; let top = 10 ** (ceil / 20); const W = 240, pk = new Float32Array(n); for (const x of [L, R]) for (let i = 1; i < n - 2; i++) pk[i] = Math.max(pk[i], Math.abs(x[i]), Math.abs(.5625 * (x[i] + x[i + 1]) - .0625 * (x[i - 1] + x[i + 2])));
  let db = target - loud(L, R).lufs, out = null;
  for (let turn = 0; turn < 7; turn++) { const g = 10 ** (db / 20), low = new Float32Array(n), q = new Int32Array(n); let a = 0, z = 0; const need = i => Math.min(1, top / (pk[i] * g + 1e-9)); for (let i = 0; i < n + W; i++) { if (i < n) { const v = need(i); while (z > a && need(q[z - 1]) >= v) z--; q[z++] = i; } while (a < z && q[a] < i - 2 * W) a++; if (i >= W) low[i - W] = a < z ? need(q[a]) : 1; }
    const back = 1 - Math.exp(-1 / (.08 * SR)); for (let i = 1; i < n; i++) low[i] = Math.min(low[i], low[i - 1] + (1 - low[i - 1]) * back); const c = new Float64Array(n + 1); for (let i = 0; i < n; i++) c[i + 1] = c[i] + low[i]; const l = new Float32Array(n), r = new Float32Array(n); let most = 1, busy = 0; for (let i = 0; i < n; i++) { const u = Math.max(0, i - W), v = Math.min(n, i + W + 1), h = (c[v] - c[u]) / (v - u); if (h < most) most = h; if (h < .7943) busy++; l[i] = L[i] * g * h; r[i] = R[i] * g * h; }
    const m = loud(l, r); out = { L: l, R: r, ...m, held: false, back: +(20 * Math.log10(most)).toFixed(1), busy: +(100 * busy / n).toFixed(1) }; const high = m.peak - ceil; if (Math.abs(m.lufs - target) < .1 && high < .08) break; if (high >= .08) top *= 10 ** (-high / 20); db += target - m.lufs; }
  return out;
}

// Band energy relative to the total, for spotting mud, honk and fizz.
export function spectrum(L, R, edges = [20, 60, 120, 250, 500, 1000, 2000, 4000, 8000, 16000]) {
  const n = 8192, out = new Float64Array(edges.length - 1), re = new Float64Array(n), im = new Float64Array(n);
  for (let p = 0; p + n < L.length; p += n * 2) {
    for (let i = 0; i < n; i++) { re[i] = .5 * (L[p + i] + R[p + i]) * (.5 - .5 * Math.cos(2 * Math.PI * i / n)); im[i] = 0; }
    for (let i = 1, j = 0; i < n; i++) { let k = n >> 1; for (; j & k; k >>= 1) j ^= k; j ^= k; if (i < j) [re[i], re[j]] = [re[j], re[i]]; }
    for (let len = 2; len <= n; len <<= 1) { const an = -2 * Math.PI / len, wr = Math.cos(an), wi = Math.sin(an); for (let i = 0; i < n; i += len) { let cr = 1, ci = 0; for (let k = 0; k < len / 2; k++) { const q = i + k + len / 2, xr = re[q] * cr - im[q] * ci, xi = re[q] * ci + im[q] * cr; re[q] = re[i + k] - xr; im[q] = im[i + k] - xi; re[i + k] += xr; im[i + k] += xi; [cr, ci] = [cr * wr - ci * wi, cr * wi + ci * wr]; } } }
    for (let i = 1; i < n / 2; i++) { const f = i * SR / n; for (let b = 0; b < out.length; b++) if (f >= edges[b] && f < edges[b + 1]) out[b] += re[i] ** 2 + im[i] ** 2; }
  }
  const t = out.reduce((a, b) => a + b, 1e-12);
  return Object.fromEntries([...out].map((v, i) => [edges[i] + '-' + edges[i + 1], +(10 * Math.log10(v / t + 1e-9)).toFixed(1)]));
}
