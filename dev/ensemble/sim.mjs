// The whole live path in simulated time: strings → the app's detector → the band
// → the stage. Nobody touched an instrument, and no clock on the wall was involved.
import path from 'node:path'; import { createRequire } from 'node:module';
import { T } from '../src/ensemble/theory.mjs'; import { Core } from '../src/ensemble/core.mjs'; import { Transport } from '../src/ensemble/transport.mjs'; import { Hearing } from '../src/ensemble/hearing.mjs'; import { Both } from '../src/ensemble/both.mjs'; import { Careful } from '../src/ensemble/careful/careful.mjs'; import fs from 'node:fs';
import { Stage } from '../src/ensemble/dsp/stage.mjs'; import { bank, amp, room, banksFor, wav, match, ROOT } from './host.mjs'; import { midi } from './live.mjs'; import { drummers } from './try-band.mjs'; import { report } from './ears.mjs'; import { BLOCK } from '../src/ensemble/dsp/fx.mjs'; import { SR } from '../src/ensemble/dsp/bank.mjs';
const { ListenDSP } = createRequire(import.meta.url)(path.join(ROOT, 'listen-worklet.js'));

/** A dry electric guitar signal for the detector, from recorded strings. notes: [second, midi or null, seconds, velocity]. */
export function strings(notes, seconds, { gain = .5, noise = 1e-4, bank: B = 'lead' } = {}) {
  const st = new Stage({ banks: { [B]: bank(B), chug: bank('chug') }, sheet: { ch: { you: { kind: 'gtr', bank: B, gain: 0, pan: 0, rig: { drive: 1 } } } } }), n = Math.ceil(seconds * SR / BLOCK) * BLOCK, out = new Float32Array(n), l = new Float32Array(BLOCK), r = new Float32Array(BLOCK), di = new Float32Array(BLOCK);
  const O = [40, 45, 50, 55, 59, 64], spot = m => { let s = 5; while (s > 0 && m - O[s] < 0) s--; if (m - O[s] < 5 && s > 0 && m - O[s - 1] < 15) s--; return s; };
  st.guitarAmp = (s, name, x) => { di.set(x); }; st.post(notes.flatMap(([t, m, d, v = .7], i) => (Array.isArray(m) ? m : [m]).map((q, j) => ({ f: Math.round(t * SR) + j * 260, ch: 'you', k: 'on', id: i * 10 + j, tag: 'you', m: q ?? 45, s: spot(q ?? 45), v, d: Math.round((q == null ? .04 : d) * SR), art: q == null ? 'dead' : undefined }))));
  let s = 1; for (let i = 0; i < n; i += BLOCK) { di.fill(0); st.process(l, r); for (let k = 0; k < BLOCK; k++) { s = (s * 16807) % 2147483647; out[i + k] = di[k] * gain + (s / 2147483647 - .5) * noise; } } return out;
}
export const beats = (list, bpm, zero = 0) => list.map(([b, n, len, v]) => [zero + b * 60 / bpm, n == null ? null : Array.isArray(n) ? n.map(midi) : midi(n), len * 60 / bpm, v]);

const CARE = path.join(ROOT, 'dev/src/ensemble/careful/'); export const carefulEar = () => Careful.make({ wasm: fs.readFileSync(CARE + 'careful.wasm'), numbers: fs.readFileSync(CARE + 'careful.bin') });

/** Run a document live. `cue(t, tr)` may change things as it goes. */
export async function live(doc, { seconds = 20, mode = 'short', input = null, cues = [], bar = null, range = null, delay = 2, file = null, sound = true, monitor = true, setup = null, latency = 0, ears = 'both', voice = null, stems = null } = {}) {
  const log = [], down = [], careful = input && ears === 'both' ? await carefulEar() : null, hearing = careful ? new Both() : new Hearing(), plan = []; let core; const tr = new Transport({ drummers, post: m => down.push({ at: core.frame + delay * BLOCK, m }), tell: m => log.push({ at: core?.frame ?? 0, ...m }) }); tr.load(doc); tr.mode = mode; tr.range = range; setup?.(tr);
  const up = []; core = new Core({ send: m => up.push({ at: core.frame + delay * BLOCK, m }), makeEar: () => new ListenDSP(SR, {}) });
  const sheet = tr.song.sheet(), S = monitor && input ? { ...sheet, ch: { ...sheet.ch, you: { ...sheet.ch.lead, pan: -.1 } } } : sheet, banks = {}, amps = {}; for (const k of banksFor(S)) { banks[k] = bank(k); banks[k].rr.clear(); } if (sound) for (const [n, c] of Object.entries(S.ch)) if (c.kind === 'gtr') amps[n] = await amp(c.rig.model); core.load({ banks, amps, ir: sound ? room() : null, sheet: S });
  if (monitor && input) { const orig = core.stage.guitarAmp.bind(core.stage); core.stage.guitarAmp = (s, name, x) => { if (name === 'you') x.set((voice || input).subarray(core.frame, core.frame + BLOCK)); orig(s, name, x); }; core.stage.ch.you.live = 1e12; }
  if (input) core.message({ k: 'listen', on: true, careful: !!careful }); const n = Math.ceil(seconds * SR / BLOCK) * BLOCK, L = new Float32Array(n), R = new Float32Array(n), a = new Float32Array(BLOCK), b = new Float32Array(BLOCK), facts = [], Q = cues.slice().sort((x, y) => x[0] - y[0]); tr.latency = latency; let cpu = 0, worst = 0;
  tr.play(0, { bar }); for (let i = 0; i < n; i += BLOCK) {
    while (up.length && up[0].at <= core.frame) { const { m } = up.shift(); if (m.k === 'heard') { const F = hearing.take(m.e, m.zero); facts.push(...F); tr.hear(F); } else if (m.k === 'sound') { const N = careful.push(m.x), F = hearing.careful(N, careful.sounding(), careful.now, m.zero); facts.push(...F); tr.hear(F); } else log.push({ at: core.frame, ...m }); }
    while (Q.length && Q[0][0] * SR <= core.frame) Q.shift()[1](tr, core); if (i % (BLOCK * 2) === 0) { const t = performance.now(); tr.advance(core.frame); const d = performance.now() - t; if (d > worst) worst = d; } while (down.length && down[0].at <= core.frame) core.message(down.shift().m);
    if (sound) { core.block(input ? input.subarray(i, i + BLOCK) : null, a, b); L.set(a, i); R.set(b, i); } else { if (core.ear && input) { for (const e of core.ear.pushBlock(input.subarray(i, i + BLOCK))) up.push({ at: core.frame + delay * BLOCK, m: { k: 'heard', e, zero: 0 } }); } if (careful && input) { core.pass ||= new Float32Array(1024); core.pass.set(input.subarray(i, i + BLOCK), core.passed); if ((core.passed += BLOCK) === 1024) { up.push({ at: core.frame + delay * BLOCK, m: { k: 'sound', x: core.pass.slice(), zero: 0 } }); core.passed = 0; } } core.frame += BLOCK; core.stage.frame = core.frame; }
  }
  for (const f of Object.values(amps)) await f.free(); const m = sound ? match(L, R) : null; if (file && sound) wav(path.resolve(file), m.L, m.R); return { tr, log, facts, late: core.stage.late, worst, ears: sound ? report(m.L, m.R) : null, L: m?.L, R: m?.R };
}
