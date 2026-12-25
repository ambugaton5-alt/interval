// Research only. From the checkout root, node dev/project/research/tone-and-band/open-touch.mjs
// Needs dev/ensemble/decode.mjs output (or IV_DECODED) and the approved amps in IV_SOUNDS.
// Nothing downloaded or written. No plugins. Compare dev/ensemble/sounds/vet-amps.mjs.
import { amp, bank } from '../../../ensemble/host.mjs';
import { guitarRig } from '../../../ensemble/studio.mjs';
import { median } from '../../../ensemble/sounds/measure.mjs';
import { SR } from '../../../src/ensemble/dsp/bank.mjs';
import { BLOCK } from '../../../src/ensemble/dsp/fx.mjs';

if (SR !== 48000 || BLOCK !== 128 || process.env.IV_SMALL) throw Error('Use 48 kHz, 128 frames, IV_SMALL unset.');
const guitar = bank('electric'), roots = [40, 45, 50, 55, 59, 64];
const notes = roots.map(root => {
  const zone = guitar.zones.find(z => !z.kind && z.root === root);
  if (!zone) throw Error('Missing electric-hd DI at ' + root);
  const x = new Float32Array(57600); // one second of signal, then 200 ms of silence
  x.set(guitar.L.subarray(zone.off, zone.off + Math.min(SR, zone.len)));
  const peak = x.reduce((p, v) => Math.max(p, Math.abs(v)), 0);
  if (!peak) throw Error('Silent DI at ' + root);
  return x.map(v => v / peak);
});

// Measure the first 200 ms of each note. Keep the same amp state across all twelve.
const power = x => x.reduce((s, v) => s + v * v, 0) / x.length;
const ratio = (p, ref) => {
  const db = 10 * Math.log10(p / ref);
  if (!Number.isFinite(db)) throw Error('Invalid level');
  return db;
};
const show = (label, clips) => {
  const spans = roots.map((_, i) => ratio(power(clips[i]), power(clips[i + 6])));
  console.log(label, ...[median(spans), ...spans].map(v => v.toFixed(2)));
};
async function measure(alt, trimDb) {
  // Unity output trim, full capture, normal cabinet mapping. No preset pre/post EQ.
  const run = await guitarRig({ alt }, amp, guitar, 1), clips = [];
  try {
    for (const peak of [-8, -26]) for (const note of notes) {
      const input = note.map(v => v * 10 ** ((peak + trimDb) / 20));
      const y = new Float32Array(input.length);
      for (let i = 0; i < y.length; i += BLOCK)
        run(input.subarray(i, i + BLOCK), y.subarray(i, i + BLOCK));
      clips.push(y.slice(0, 9600));
    }
  } finally { await run.free(); }
  show([alt, trimDb].join(' '), clips);
  // For parallel tests, ONE scale per branch for all 12 clips, set by six hard attacks.
  const rms = Math.sqrt(clips.slice(0, 6).reduce((s, x) => s + power(x), 0) / 6);
  return clips.map(x => x.map(v => v / rms));
}

console.log('Rig, input trim, median dB kept, then MIDI', ...roots);
const twin = await measure('twin', 0);
for (const name of ['texas', 'texas2']) {
  const a = await measure(name, 0);
  for (const sign of [1, -1]) {
    const mix = a.map((x, i) => x.map((v, k) => (v + sign * twin[i][k]) / 2));
    show(name + (sign === 1 ? '+' : '-') + 'twin 0', mix);
    const loss = roots.map((_, i) => ratio(power(mix[i]), (power(a[i]) + power(twin[i])) / 2));
    console.log('  Hard-note level vs mean branch power (dB)', ...loss.map(v => v.toFixed(2)));
  }
}
for (const name of ['stack', 'slo']) await measure(name, 0);
for (const name of ['jazz', 'jvm2', 'jvm4', 'p5150'])
  for (const trim of [0, -6]) await measure(name, trim);
