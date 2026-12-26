// Set each player's fader from measured stems, so a balance is a decision and not a guess.
// Targets are LU relative to the drums while that player is playing. Runs styles side by side.
import fs from 'node:fs'; import { spawn } from 'node:child_process'; import { fileURLToPath } from 'node:url';
import { anySong } from './try-band.mjs'; import { produce } from './produce.mjs'; import { loud } from './host.mjs'; import { sheetFor } from '../src/ensemble/mix.mjs'; import { FAMILY } from '../src/ensemble/styles.mjs';
const BAL = {
  shuffle: { bass: -.8, gtr: -2.8, gtr2: -.8, keys: -6 }, funk: { bass: -.3, gtr: -4, gtr2: -4.5, keys: -7.5 }, slowblues: { bass: -1, gtr: -5, keys: -9.5, lead: -.3 },
  rock: { bass: -1.2, gtr: -3.8, gtrR: -3.8, gtr2: -4.2, keys: -10 }, grunge: { bass: -.8, gtr: -3.6, gtrR: -3.6, gtr2: -4.5 }, soul68: { bass: -.5, gtr: -5.5, gtr2: -2, keys: -5, keys2: -7.5 },
  neosoul: { bass: .3, gtr: -7, gtr2: -3.6, keys: -3.6 }, swing: { bass: .6, gtr: -9.5, keys: -3.2, lead: -.8 }, gallop: { bass: -2.2, gtr: -3.2, gtrR: -3.2, gtr2: -1.8, gtr3: -2.6 }, lowriff: { bass: -1.4, gtr: -2.2, gtrR: -2.2, gtr2: -2.8, keys: -11 },
  jazzmetal: { bass: -.8, gtr: -3.4, gtrR: -3.4, gtr2: -5, keys: -9.5, lead: -1.6 }, melodicprog: { bass: -1.3, gtr: -3.4, gtrR: -3.4, gtr2: -4, keys: -9.5, keys2: -11.5, lead: -1.6 }, funkmetal: { bass: -.4, gtr: -3, gtrR: -3, gtr2: -4.8, lead: -1.6 }, heavyblues: { bass: -.8, gtr: -2.8, gtrR: -2.8, keys: -9.5, lead: -.6 },
};
/** Defaults by job. The player who has the tune sits just under the drums; pads sit well back. */
function targets(st) {
  if (BAL[st.id]) return BAL[st.id]; const heavy = !!st.heavy, o = { bass: heavy ? -1.8 : -.6 }, pad = w => st[w]?.type === 'pad';
  for (const w of ['gtr', 'gtr2', 'keys', 'keys2', 'lead', 'gtr3']) o[w] = st.hook.by === w || w === 'lead' ? -1.6 : pad(w) ? -9.5 : w === 'gtr' ? (heavy ? -3 : -4.4) : w === 'keys' ? -5 : -6; if (st.gtr?.double) o.gtrR = o.gtr; if (heavy) o.gtr3 = -2.6; return o;
}
const file = new URL('../src/ensemble/trim.mjs', import.meta.url), me = fileURLToPath(import.meta.url), one = process.argv[2] === '--one' ? process.argv[3] : null;
if (one) {
  let t = JSON.parse(process.argv[4] || '{}'); const st = FAMILY[one], T = targets(st), acc = {}, all = [], sh = sheetFor(st); // sheetFor already holds the current trim
  for (const seed of [7, 21]) { const r = await produce(anySong(one, { seed, seconds: 45, controls: { energy: .8, space: .4 } }), { stems: true, sheet: sh }); all.push(loud(r.L, r.R).lufs); for (const [k, v] of Object.entries(r.parts)) if (v > -70) (acc[k] ||= []).push(v); }
  const m = Object.fromEntries(Object.entries(acc).map(([k, v]) => [k, v.reduce((a, b) => a + b, 0) / v.length])), base = -21.5, set = (k, x) => t[k] = +Math.max(-24, Math.min(24, (t[k] || 0) + x)).toFixed(2);
  if (m.drums != null) set('drums', base - m.drums); for (const k in T) if (m[k] != null) set(k, base + T[k] - m[k]); if (st.gtr?.double) t.gtrR = t.gtr; t.master = +Math.max(-6, Math.min(7, (t.master || 0) - 15.7 - all.reduce((a, b) => a + b, 0) / all.length)).toFixed(2);
  console.log('@' + JSON.stringify({ id: one, t, off: Object.fromEntries(Object.entries(m).filter(([k]) => T[k] != null).map(([k, v]) => [k, +(v - (m.drums ?? base) - T[k]).toFixed(1)])) }));
} else {
  const old = (await import(file.href)).TRIM, want = process.argv[2] && process.argv[2] !== 'all' ? process.argv[2].split(',') : Object.keys(FAMILY), passes = +(process.argv[3] || 2), jobs = +(process.argv[4] || 5);
  const write = () => fs.writeFileSync(file, '// Written by dev/ensemble/calibrate.mjs from measured stems. Decibels.\nexport const TRIM = {\n' + Object.entries(old).map(([k, v]) => `  ${JSON.stringify(k)}: ${JSON.stringify(v)},`).join('\n') + '\n};\n');
  for (let p = 0; p < passes; p++) { const q = want.slice(); let worst = 0; await Promise.all(Array.from({ length: jobs }, async () => { while (q.length) { const s = q.shift(); await new Promise(done => { let o = ''; const c = spawn(process.execPath, [me, '--one', s, JSON.stringify(old[s] || {})], { windowsHide: true }); c.stdout.on('data', d => o += d); c.stderr.on('data', d => o += d); c.on('close', () => { const l = o.split('\n').find(x => x.startsWith('@')); if (!l) console.log(s, 'FAILED', o.slice(-300)); else { const r = JSON.parse(l.slice(1)); old[s] = r.t; const w = Math.max(...Object.values(r.off).map(Math.abs), 0); worst = Math.max(worst, w); console.log('pass', p + 1, s.padEnd(10), 'off by', JSON.stringify(r.off)); } done(); }); }); } })); write(); console.log('pass', p + 1, 'worst', worst); }
}
