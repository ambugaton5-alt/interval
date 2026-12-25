// Render a score: mix, stems, loudness and spectrum.
import path from 'node:path'; import { perform } from '../src/ensemble/feel.mjs'; import { sheetFor } from '../src/ensemble/mix.mjs'; import { render, wav, match, loud } from './host.mjs'; import { report } from './ears.mjs';
export async function produce(score, { file = null, stems = false, tail = 3, only = null, mute = [], sheet = null, exact = false, seconds = null, target = -16, from = 0, to = Infinity } = {}) {
  const sh = sheet || sheetFor(score.styleObj), used = Object.keys(score.tracks).filter(k => score.tracks[k].length && sh.ch[k]), S = { ...sh, ch: Object.fromEntries(used.map(k => [k, sh.ch[k]])) };
  const ev = perform(score, { only, mute, exact, from, to }), len = seconds ?? (Math.min(score.len, to) / 1680 * 60 / score.bpm + tail), r = await render(S, ev, len, { stems }), m = match(r.L, r.R, target);
  if (file) wav(file, m.L, m.R);
  const parts = {}; if (stems) for (const [k, [l, rr]] of Object.entries(r.stems)) { parts[k] = loud(l, rr).lufs; if (file) wav(file.replace(/\.wav$/, '') + ' stems/' + k + '.wav', l, rr); }
  return { ...r, m, parts, ears: report(m.L, m.R), events: ev.length };
}
