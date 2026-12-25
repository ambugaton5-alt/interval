// Run the four downloaded sound programs sealed, and measure them. Their own scripts are never executed: this host loads
// only the WebAssembly and answers the few calls it makes. Start it under Node's lock, so even this file cannot reach the
// network, start a program, or write outside one folder:
//   node --permission --allow-fs-read=G:/interval-sounds --allow-fs-read=C:/dev/Interval-ensemble/dev/ensemble/sounds --allow-fs-write=G:/interval-sounds/vet dev/ensemble/sounds/engines.mjs
import fs from 'node:fs';
import { look, tuned, median, pct, db, colour, fft } from './measure.mjs';

const G = 'G:/interval-sounds/', SR = 48000, OUT = G + 'vet/engines/';
const FILES = { organ: 'engine-organ-wurli/source/public/setbfree/SetBfree.wasm', wurlitzer: 'engine-organ-wurli/source/public/openwurli/OpenWurli.wasm', clavinet: 'engine-clavinet/source/clavier/wasm/clavier.wasm', juno: 'engine-juno/source/docs/website/dist/kr106_dsp.wasm' };

// Everything a program may ask for. Any other request, and it is not started.
function host(name) {
  const mod = new WebAssembly.Module(fs.readFileSync(G + FILES[name])), log = [], held = { mem: null };
  const grow = want => { want >>>= 0; const m = held.mem, need = Math.ceil((want - m.buffer.byteLength) / 65536); try { m.grow(Math.max(need, 16)); return 1; } catch { try { m.grow(need); return 1; } catch { return 0; } } };
  const stop = why => () => { throw Error(name + ' stopped itself: ' + why); };
  const write = (fd, iov, count, sum) => { const v = new DataView(held.mem.buffer); let n = 0, s = ''; for (let i = 0; i < count; i++) { const p = v.getUint32(iov + i * 8, true), l = v.getUint32(iov + i * 8 + 4, true); s += Buffer.from(held.mem.buffer, p, l).toString('latin1'); n += l; } v.setUint32(sum, n, true); log.push(s); return 0; };
  const OK = { organ: { 'a.a': stop('exit'), 'a.b': write, 'a.c': grow, 'a.d': () => 70 }, wurlitzer: { 'a.a': stop('error'), 'a.b': stop('abort'), 'a.c': grow }, clavinet: { 'env.emscripten_notify_memory_growth': () => 0 }, juno: { 'env.__cxa_throw': stop('error'), 'env._abort_js': stop('abort'), 'env.emscripten_resize_heap': grow } }[name];
  const imports = {}; for (const i of WebAssembly.Module.imports(mod)) { const f = OK[i.module + '.' + i.name]; if (!f || i.kind !== 'function') throw Error(`${name} asks for ${i.module}.${i.name}; refused`); (imports[i.module] ||= {})[i.name] = f; }
  const x = new WebAssembly.Instance(mod, imports).exports; held.mem = Object.values(x).find(v => v instanceof WebAssembly.Memory); return { x, mem: held.mem, log };
}
const pair = (mem, l, r, n) => [new Float32Array(mem.buffer, l, n).slice(), new Float32Array(mem.buffer, r, n).slice()];
export const make = {
  organ() { const { x, mem, log } = host('organ'); x.f(); const s = x.i(SR), l = x.g(512), r = x.g(512); return { log, on: (n, v) => x.l(s, n, v), off: n => x.m(s, n), quiet: () => x.n(s), set: (i, v) => x.p(s, i, v), get: i => x.q(s, i), count: x.r(s), bar: (m, d, v) => x.o(s, m, d, v), run: n => { x.k(s, l, r, n); return pair(mem, l, r, n); } }; },
  wurlitzer() { const { x, mem, log } = host('wurlitzer'); x.e(); const ok = x.f(SR); if (ok) throw Error('init ' + ok); const l = x.p(512), r = x.p(512); return { log, on: (n, v) => x.h(n, v), off: n => x.i(n), quiet: () => x.k(), set: (i, v) => x.l(i, v), get: i => x.m(i), voices: () => x.o(), run: n => { x.n(l, r, n); return pair(mem, l, r, n); } }; },
  clavinet() { const { x, mem, log } = host('clavinet'); x._initialize(); const h = x.forte_create(SR), n = x.forte_param_count(), str = p => { const b = new Uint8Array(mem.buffer); let s = ''; while (b[p]) s += String.fromCharCode(b[p++]); return s; }, ids = Array.from({ length: n }, (_, i) => str(x.forte_param_id(i))); const P = () => new Float64Array(mem.buffer, x.forte_params(h), n); x.forte_set_params(h); /* silent until its settings are sent once */ return { log, ids, params: () => Object.fromEntries([...P()].map((v, i) => [ids[i], v])), set: (id, v) => { P()[ids.indexOf(id)] = v; x.forte_set_params(h); }, on: (k, v) => x.forte_note_on(h, k, v / 127), off: k => x.forte_note_off(h, k, -1), quiet: () => x.forte_all_notes_off(h), voices: () => x.forte_voice_count(h), bad: () => { let c = 0; for (let p, k = 0; k < 9999 && (p = x.forte_message(h)); k++) if (new DataView(mem.buffer, p, 8).getUint16(0, true) === 1) c++; return c; }, run: k => { x.forte_process(h, k); return pair(mem, x.forte_left(h), x.forte_right(h), k); } }; },
  juno() { const { x, mem, log } = host('juno'); x.__wasm_call_ctors(); const d = x.kr106_create(SR), l = x.malloc(512), r = x.malloc(512), str = p => { const b = new Uint8Array(mem.buffer); let s = ''; while (p && b[p]) s += String.fromCharCode(b[p++]); return s; }; return { log, presets: x.kr106_get_num_presets(d), name: i => str(x.kr106_get_preset_name(i)), values: i => Array.from({ length: 44 }, (_, k) => x.kr106_get_preset_value(i, k)), load: i => x.kr106_load_preset(d, i), set: (i, v) => x.kr106_set_param(d, i, v), on: (n, v) => x.kr106_note_on(d, n, v), off: n => x.kr106_note_off(d, n), run: n => { x.kr106_process(d, l, r, n); return pair(mem, l, r, n); } }; },
};
// Play a list of [second, on|off, note, strength] and return both sides.
export function play(e, sec, score, step = 128) {
  const N = Math.round(sec * SR), L = new Float32Array(N), R = new Float32Array(N), ev = score.map(s => [Math.round(s[0] * SR), ...s.slice(1)]).sort((a, b) => a[0] - b[0] || (a[1] === 'off' ? -1 : 1)); let k = 0;
  for (let i = 0; i < N;) { while (k < ev.length && ev[k][0] <= i) { ev[k][1] === 'on' ? e.on(ev[k][2], ev[k][3]) : e.off(ev[k][2]); k++; } const n = Math.min(step, N - i, k < ev.length ? ev[k][0] - i : step), [a, b] = e.run(n); L.set(a, i); R.set(b, i); i += n; }
  return { ch: [L, R], n: N, sr: SR, bits: 32, kind: 'WAV float' };
}
export const save = (name, a, gain = 1) => { const n = a.n, b = Buffer.alloc(44 + n * 6); b.write('RIFF', 0); b.writeUInt32LE(36 + n * 6, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(2, 22); b.writeUInt32LE(SR, 24); b.writeUInt32LE(SR * 6, 28); b.writeUInt16LE(6, 32); b.writeUInt16LE(24, 34); b.write('data', 36); b.writeUInt32LE(n * 6, 40); for (let i = 0; i < n; i++) for (let c = 0; c < 2; c++) b.writeIntLE(Math.max(-8388608, Math.min(8388607, Math.round(a.ch[c][i] * gain * 8388608))), 44 + i * 6 + c * 3, 3); fs.mkdirSync(OUT, { recursive: true }); fs.writeFileSync(OUT + name + '.wav', b); };
export { look, tuned, median, pct, db, colour, fft, SR };

// A plain setting for each, so that pitch can be read: one organ drawbar with the speaker stopped; Juno chorus off.
const PLAIN = { organ: e => { for (let m = 0; m < 3; m++) for (let d = 0; d < 9; d++) e.bar(m, d, 0); e.bar(0, 2, 8); e.set(38, 0); e.set(27, 0); e.set(31, 0); e.set(34, 1); }, wurlitzer: () => {}, clavinet: e => e.set('room', 0), juno: e => { e.load(32); } };
const HARD = { organ: 100, wurlitzer: 100, clavinet: 100, juno: 100 };
const rng = s => () => ((s = Math.imul(s ^ s >>> 15, 2246822519) + 0x9E3779B9 | 0) >>> 0) / 2 ** 32;
// Energy that belongs to no harmonic of the note: folded-back tones, hum and noise.
function stray(a, midi, from) { const N = 1 << 16, re = new Float64Array(N), im = new Float64Array(N), f = 440 * 2 ** ((midi - 69) / 12), at = Math.round(from * SR); for (let i = 0; i < N && at + i < a.n; i++) re[i] = a.ch[0][at + i] * (.42 - .5 * Math.cos(2 * Math.PI * i / N) + .08 * Math.cos(4 * Math.PI * i / N)); fft(re, im); const p = i => re[i] ** 2 + im[i] ** 2; let b = 0, bi = 1; for (let i = Math.floor(f * .97 * N / SR); i <= f * 1.03 * N / SR; i++) if (p(i) > b) { b = p(i); bi = i; } const f0 = bi, own = i => { const h = i / f0, k = Math.round(h * 2) / 2; return k > 0 && Math.abs(i - k * f0) < 12 + k * 1.2; }; let mine = 0, other = 0, worst = 0, wf = 0; for (let i = Math.floor(60 * N / SR); i < N / 2; i++) { if (own(i)) mine += p(i); else { other += p(i); if (p(i) > worst) { worst = p(i); wf = i * SR / N; } } } return { all: 10 * Math.log10(other / mine), worst: 10 * Math.log10(worst / b), at: wf }; }

if (process.argv[1]?.endsWith('engines.mjs')) {
  const report = {};
  for (const name of Object.keys(FILES)) {
    const R = report[name] = {}, V = HARD[name], [lo, hi] = { organ: [36, 96], wurlitzer: [33, 96], clavinet: [29, 88], juno: [36, 96] }[name], fresh = plain => { const e = make[name](); if (plain) PLAIN[name](e); else if (name === 'juno') e.load(47); return e; };
    console.log('\n=== ' + name);
    const cents = []; for (let n = lo; n <= hi; n += 3) { const a = play(fresh(1), 1.6, [[.1, 'on', n, V], [1.5, 'off', n]]), m = look(a), t = tuned(m.mono, SR, m.on, n, .3); cents.push([n, t?.sure > .8 ? t.cents : null, m.early, m.onMs - 100, m.peak]); }
    const ok = cents.filter(c => c[1] != null); R.tuning = cents; console.log(`  tuning, notes ${lo}–${hi}: ${ok.length}/${cents.length} readable, middle ${median(ok.map(c => c[1])).toFixed(1)}¢, worst ${ok.sort((a, b) => Math.abs(b[1]) - Math.abs(a[1])).slice(0, 3).map(c => c[0] + ': ' + c[1].toFixed(0) + '¢').join(', ')} · starts ${median(cents.map(c => c[3])).toFixed(1)} ms · level across the range ${Math.min(...cents.map(c => c[2])).toFixed(0)} to ${Math.max(...cents.map(c => c[2])).toFixed(0)} dB`);
    R.touch = [10, 30, 50, 70, 90, 110, 127].map(v => { const a = play(fresh(1), 1.2, [[.1, 'on', 60, v], [1, 'off', 60]]), m = look(a); return [v, m.early, colour(m.mono, SR, m.on)]; }); console.log('  touch at C4:', R.touch.map(t => `${t[0]}: ${t[1].toFixed(0)} dB`).join(' · '), '· colour field', JSON.stringify(R.touch[6][2]).slice(0, 120));
    R.stray = [48, 60, 72, 84, 96].filter(n => n <= hi).map(n => { const a = play(fresh(1), 2.2, [[.1, 'on', n, V]]); return [n, stray(a, n, .5)]; }); console.log('  sound that belongs to no harmonic:', R.stray.map(([n, s]) => `${n}: ${s.all.toFixed(0)} dB, loudest ${s.worst.toFixed(0)} at ${s.at.toFixed(0)} Hz`).join(' · '));
    // A minute of dense, seeded playing, then everything released.
    const r = rng(7), score = []; for (let t = .1; t < 60; t += .09 + r() * .25) for (let k = 0, c = 1 + Math.floor(r() * 4); k < c; k++) { const n = lo + Math.floor(r() * (hi - lo)); score.push([t, 'on', n, 20 + Math.floor(r() * 107)], [t + .04 + r() * 1.5, 'off', n]); }
    const e = fresh(0), t0 = performance.now(), a = play(e, 70, score), took = performance.now() - t0; let nan = 0, top = 0, jump = 0; for (const c of a.ch) for (let i = 1; i < a.n; i++) { if (!Number.isFinite(c[i])) nan++; top = Math.max(top, Math.abs(c[i])); }
    const tail = db(Math.sqrt(a.ch[0].subarray(a.n - 2 * SR).reduce((s, v) => s + v * v, 0) / 2 / SR)), again = play(fresh(0), 10, score), same = again.ch.every((c, k) => c.every((v, i) => i >= 9 * SR || v === a.ch[k][i])), other = play(fresh(0), 10, score, 64); let gap = 0; for (let i = 0; i < 9 * SR; i++) gap = Math.max(gap, Math.abs(other.ch[0][i] - a.ch[0][i]));
    Object.assign(R, { nan, top: db(top), tail, same, gap: db(gap), speed: 70000 / took, voices: e.voices?.(), bad: e.bad?.() }); console.log(`  70 s of dense playing: ${nan} broken values, peak ${db(top).toFixed(1)} dB, last two seconds after release ${tail.toFixed(0)} dB, still sounding ${R.voices ?? '?'}, faults it reported ${R.bad ?? 'none kept'} · same notes give the same sound: ${same} · half-size steps differ by ${db(gap).toFixed(0)} dB · runs ${R.speed.toFixed(0)}× faster than real time`);
    // The slowest single step with eight notes held. The deadline is 2.67 ms.
    { const e = fresh(0), t = []; for (const n of [36, 43, 52, 55, 60, 64, 67, 71]) e.on(n, V); for (let i = 0; i < 6000; i++) { const s = performance.now(); e.run(128); t.push(performance.now() - s); } const w = t.slice(500); R.step = { mid: median(w), p99: pct(w, .99), max: Math.max(...w) }; console.log(`  one step with eight notes: ${R.step.mid.toFixed(3)} ms, 99% under ${R.step.p99.toFixed(3)}, worst ${R.step.max.toFixed(2)} (limit 2.67)`); }
  }
  fs.writeFileSync(G + 'vet/engines.json', JSON.stringify(report));
}
