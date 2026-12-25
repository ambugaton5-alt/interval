// Did a take keep the chords, and where does each bar of the chart land in it?
// The chart is known and the transcription is a guess, so this lines the guess up against the chart and never the other way round.
import { QUARTER, pcOf, read } from './dialect.mjs';

const WRITTEN = { '': 'maj', m: 'min', dim: 'dim', aug: 'aug', '7': 'maj', maj7: 'maj', m7: 'min', dim7: 'dim', m7b5: 'dim', sus4: 'sus4', sus2: 'sus2', '6': 'maj', m6: 'min', '7sus4': 'sus4', 'm(maj7)': 'min' };
const HEARD = { maj: 'maj', min: 'min', dim: 'dim', aug: 'aug', maj7: 'maj', min7: 'min', '7': 'maj', hdim7: 'dim', dim7: 'dim', minmaj7: 'min', sus2: 'sus2', sus4: 'sus4', 'sus4(b7)': 'sus4', maj6: 'maj', min6: 'min' };
const STEP = QUARTER / 2;      // compare eighth note by eighth note
const SLIP = 0.6;              // what it costs to stretch or skip an eighth, so a steady tempo wins unless the chords insist
const COUNT = 0.4;            // what it costs when a heard downbeat is not a barline, or the reverse. Under a held chord this is all there is to go on

/**
 * How much chord time a take has to get right.
 * The transcriber makes mistakes of its own (its authors report about 84% on pop and rock, 64% on jazz), so a fixed mark would punish good takes.
 * Today's band plays every chord as written. Whatever it scores is the best anyone can score on that tune, and a take has to come within a tenth of it.
 * Below 60% the song could be a different one: that is where 460 of 470 deliberate mismatches fell.
 */
export const passMark = band => +(band == null ? .75 : Math.max(.6, band * .9)).toFixed(3);

export function heard(events) {
  const chords = [], downs = [];
  let voice = 0;
  for (const e of [...events].sort((a, b) => a.time_seconds - b.time_seconds)) {
    if (e.chord) {
      const [root, quality = 'maj'] = e.chord.split('/')[0].split(':');
      chords.push(e.chord === 'N' ? { at: e.time_seconds } : { at: e.time_seconds, root: pcOf(root), triad: HEARD[quality] });
    }
    if (e.eighth_position === 0) downs.push(e.time_seconds);
    for (const n of e.notes ?? []) if (n.track === 0) voice += Math.max(0, n.end_time_seconds - e.time_seconds);
  }
  return { chords, downs, voice };
}

const likeness = (want, got) => (!got || got.root == null ? 0 : want.root !== got.root ? 0 : want.either ? (/^(maj|min)$/.test(got.triad) ? 1 : .5) : want.triad === got.triad ? 1 : .5);

/** @param abc the score that was sent. @param power one flag per chord: true where the third was guessed. */
export function follow({ abc, power = [], events, seconds }) {
  const chart = read(abc);
  const got = heard(events);
  const frame = STEP / QUARTER * 60 / chart.bpm;
  const rows = chart.length / STEP, cols = Math.max(1, Math.ceil(seconds / frame));
  const want = Array(rows);
  chart.chords.forEach((c, k) => {
    const end = chart.chords[k + 1]?.at ?? chart.length;
    for (let i = Math.round(c.at / STEP); i < Math.round(end / STEP); i++) want[i] = { root: c.root, triad: WRITTEN[c.q], either: power[k] };
  });
  const audio = Array(cols);
  for (let j = 0, k = -1; j < cols; j++) {
    while (k + 1 < got.chords.length && got.chords[k + 1].at <= (j + .5) * frame) k++;
    audio[j] = got.chords[k];
  }

  const barline = new Set(chart.bars.map(b => b.at / STEP));
  const downbeat = new Set(got.downs.map(t => Math.round(t / frame)));

  // Cheapest path through chart and audio. A pause before bar one is nearly free, and so is a ringing tail.
  const cost = new Float64Array(rows * cols), from = new Uint8Array(rows * cols);
  for (let i = 0; i < rows; i++) for (let j = 0; j < cols; j++) {
    const here = 1 - likeness(want[i], audio[j]) + (barline.has(i) === downbeat.has(j) ? 0 : COUNT);
    let best = i === 0 ? j * .05 : Infinity, way = 0;
    if (i && j && cost[(i - 1) * cols + j - 1] < best) [best, way] = [cost[(i - 1) * cols + j - 1], 1];
    if (i && cost[(i - 1) * cols + j] + SLIP < best) [best, way] = [cost[(i - 1) * cols + j] + SLIP, 2];
    if (j && cost[i * cols + j - 1] + SLIP < best) [best, way] = [cost[i * cols + j - 1] + SLIP, 3];
    cost[i * cols + j] = best + here;
    from[i * cols + j] = way;
  }
  let i = rows - 1, j = 0;
  for (let k = 1; k < cols; k++) if (cost[i * cols + k] < cost[i * cols + j]) j = k;
  const where = Array(rows);
  for (;;) {
    where[i] = j;
    const way = from[i * cols + j];
    if (!way) break;
    if (way !== 3) i--;
    if (way !== 2) j--;
  }

  const right = want.map((w, k) => (likeness(w, audio[where[k]]) === 1 ? 1 : 0));
  const beat = 60 / chart.bpm;
  const bars = chart.bars.map((b, k) => {
    const first = b.at / STEP, last = (b.at + b.length) / STEP;
    const near = where[first] * frame;
    const down = got.downs.reduce((a, d) => (Math.abs(d - near) < Math.abs(a - near) ? d : a), Infinity);
    const snapped = Math.abs(down - near) < beat * .75;
    const share = right.slice(first, last).reduce((a, n) => a + n, 0) / (last - first);
    return { bar: k + 1, section: b.section, at: +(snapped ? down : near).toFixed(3), snapped, share };
  });
  for (let k = 1; k < bars.length; k++) if (bars[k].at <= bars[k - 1].at) bars[k].at = +(bars[k - 1].at + .01).toFixed(3);

  const agreement = right.reduce((a, n) => a + n, 0) / rows;
  const span = (where[rows - 1] - where[0] + 1) / rows;
  const voice = got.voice / seconds;
  return {
    agreement: +agreement.toFixed(3), lost: bars.filter(b => b.share < .5).map(b => b.bar),
    pace: +(span - 1).toFixed(3), voice: +voice.toFixed(3), onTheBar: +(bars.filter(b => b.snapped).length / bars.length).toFixed(3),
    bars: bars.map(({ bar, section, at }) => ({ bar, section, at })),
  };
}

const runs = list => list.reduce((out, n) => { const r = out.at(-1); r && n === r[1] + 1 ? (r[1] = n) : out.push([n, n]); return out; }, []).map(([a, b]) => (a === b ? a : `${a}–${b}`)).join(', ');

export function inWords(r) {
  const pct = n => Math.round(n * 100) + '%';
  return [
    `${pct(r.agreement)} of chord time right`,
    r.lost.length ? `lost in ${r.lost.length === 1 ? 'bar' : 'bars'} ${runs(r.lost)}` : 'no bar lost',
    Math.abs(r.pace) < .01 ? 'on tempo' : `${pct(Math.abs(r.pace))} ${r.pace > 0 ? 'slow' : 'fast'}`,
    r.voice > .05 ? 'may have a voice in it' : 'no voice heard',
  ].join(' · ');
}
