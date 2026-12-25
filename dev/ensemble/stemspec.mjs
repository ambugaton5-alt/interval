// Which player owns each part of the spectrum, against take D. Measurements only.
import { anySong } from './try-band.mjs'; import { produce } from './produce.mjs'; import { spectrum, loud } from './host.mjs'; import { read, report } from './ears.mjs';
const pad = (x, n = 6) => String(x).padStart(n), row = (n, a) => console.log(n.padEnd(10), a.map(x => pad((+x).toFixed(1))).join(''));
const abs = (L, R) => { const l = loud(L, R).lufs, s = Object.values(spectrum(L, R)); return s.map(x => x + l); };
console.log('band Hz   ', ['20', '60', '120', '250', '500', '1k', '2k', '4k', '8k'].map(x => pad(x)).join('')); const D = read('dev/ensemble/reference/D.wav'), dr = report(D.L, D.R); row('take D', dr.spec);
for (const s of (process.argv[2] || 'shuffle').split(',')) { const r = await produce(anySong(s, { seed: 7, seconds: 50 }), { stems: true }); console.log('\n' + s, 'LUFS', r.ears.lufs, 'peak', r.ears.peak, 'crest', r.ears.crest, 'mono', r.ears.mono, 'corr', r.ears.corr); row('mix', r.ears.spec); row('vs D', r.ears.spec.map((x, i) => x - dr.spec[i])); for (const [k, [a, b]] of Object.entries(r.stems)) if (loud(a, b).lufs > -70) row(' ' + k, abs(a, b)); }
