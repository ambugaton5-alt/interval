// Check just the music inside each saved row. Never repair, expand or rename it.
// The shelf can keep a bad row untouched while opening its neighbours.
import { CHORD_DEFS, PC_FLATS, PC_SHARPS } from '../../src/band/v2/ir.mjs';
import { parse } from '../../src/ensemble/chart.mjs';
import { FAMILY } from '../../src/ensemble/styles.mjs';
import { MODES, parseKey } from '../../src/ensemble/theory.mjs';

const record = x => !!x && typeof x === 'object' && !Array.isArray(x)
  && !Object.hasOwn(x, '__proto__') && !Object.hasOwn(x, 'constructor') && !Object.hasOwn(x, 'prototype');
const text = x => typeof x === 'string' && !!x.trim();
const name = x => text(x) && !Object.hasOwn(Object.prototype, x) && x !== 'prototype';
const count = x => Number.isSafeInteger(x) && x > 0;
const flag = x => typeof x === 'boolean' || x === 0 || x === 1;
const mapOf = (x, test) => record(x) && Object.values(x).every(test);
const listOf = (x, test) => Array.isArray(x) && x.every(test);
const style = x => name(x) && Object.hasOwn(FAMILY, x);
const pitch = x => Number.isInteger(x) && x >= 0 && x < 12;
const tonic = new Set([...PC_FLATS, ...PC_SHARPS]);
const key = k => record(k) && tonic.has(k.tonic) && (k.mode == null || name(k.mode) && Object.hasOwn(MODES, k.mode));
// The first band's metres in 02-styles-grooves.js. Unknown ones silently
// play in the style's first metre instead of the one drawn on the page.
const metres = new Set('2/4 3/4 4/4 5/4 6/4 7/4 5/8 6/8 7/8 8/8 9/8 10/8 11/8 12/8 13/8 15/8'.split(' '));
const player = p => record(p) && (p.on == null || flag(p.on)) && (p.vol == null || Number.isFinite(p.vol))
  && [p.voice, p.kit, p.part].every(x => x == null || name(x));
const beat = p => record(p) && count(p.bars) && count(p.steps)
  && mapOf(p.lanes, l => record(l) && typeof l.s === 'string' && (l.len == null || count(l.len)))
  && (p.ext == null || mapOf(p.ext, record));

// A scale track stores these settings outright. Ordinary charts can carry
// just the changed settings in next or spare (track.js, hand).
function settings(d, full) {
  if (!record(d)) return 'The new band settings are missing.';
  if ((full || d.style != null) && !style(d.style)) return 'The new band style is unknown.';
  for (const [k, test] of Object.entries({ quiet: flag, sound: name, locks: name, controls: Number.isFinite })) {
    if ((full || k in d) && !mapOf(d[k], test)) return 'Check the band settings for ' + k + '.';
  }
  if (d.cast != null && !mapOf(d.cast, flag) || d.fader != null && !mapOf(d.fader, Number.isFinite)) return 'Check the band mix.';
  return null;
}

function sectionIssue(s, n) {
  const where = 'Section ' + n;
  if (!record(s)) return where + ' is missing.';
  if (s.name != null && typeof s.name !== 'string') return where + ' has an unreadable name.';
  if (s.key != null && !key(s.key)) return where + ' has an unreadable key.';
  if (s.meter != null && !metres.has(s.meter)) return where + ' has an unknown metre.';
  if (s.tempo != null && !(Number.isFinite(s.tempo) && s.tempo > 0)) return where + ' has an invalid tempo.';
  if (s.mute != null && !mapOf(s.mute, flag)) return where + ' has unreadable mute settings.';
  if (s.parts != null && !mapOf(s.parts, name)) return where + ' has unreadable player parts.';
  if (s.beat != null && !name(s.beat)) return where + ' has an unreadable beat name.';
  if (s.riff != null && !listOf(s.riff.steps, record)) return where + ' has an unreadable riff.';
  if (s.neural != null && !listOf(s.neural.notes, record)) return where + ' has unreadable notes.';
  // Legacy sections can leave trailing holds unwritten up to 32 bars.
  // The Stage editor writes every bar and has no 32-bar limit.
  if (!Array.isArray(s.chords) || !s.chords.length) return where + ' has no written chords.';
  if (!count(s.bars) || s.chords.length > s.bars || s.bars > Math.max(32, s.chords.length)) return where + ' has an invalid bar count.';
  for (const [i, bar] of s.chords.entries()) {
    if (bar === null) continue;
    const at = where + ', bar ' + (i + 1);
    if (!Array.isArray(bar)) return at + ' needs a list of chords.';
    if (bar.length > 4) return at + ' has more than four chords.';
    for (const c of bar) {
      // An empty bar and a null chord both hold the previous chord (songs.js).
      if (c === null) continue;
      if (!record(c) || !pitch(c.root)) return at + ' has an invalid chord root.';
      if (c.bass != null && !pitch(c.bass)) return at + ' has an invalid bass note.';
      if (!name(c.q) || !Object.hasOwn(CHORD_DEFS, c.q === '69' ? '6/9' : c.q)) return at + ' has an unknown chord quality.';
    }
  }
  return null;
}

export function songIssue(f) {
  if (!record(f)) return 'The song is unreadable.';
  if (f.page != null) return 'A scale track is in the song list.';
  if (f.v != null && f.v !== 1 && f.v !== 2) return 'Unknown song version.';
  if (!text(f.title)) return 'The song has no title.';
  if (!key(f.key)) return 'Check the song key.';
  if (f.meter != null && !metres.has(f.meter)) return 'Unknown song metre.';
  if (f.tempo != null && !(Number.isFinite(f.tempo) && f.tempo > 0)) return 'Invalid song tempo.';
  if (f.style != null && !name(f.style)) return 'Invalid song style.';
  if (!mapOf(f.band, player)) return 'Check the band settings.';
  if (f.patterns != null && !mapOf(f.patterns, beat)) return 'Check the custom beats.';
  for (const d of [f.next, f.spare]) if (d != null) {
    const issue = settings(d, false);
    if (issue) return issue;
  }
  if (!Array.isArray(f.sections) || !f.sections.length) return 'The song has no sections.';
  for (const [i, s] of f.sections.entries()) {
    const issue = sectionIssue(s, i + 1);
    if (issue) return issue;
  }
  return null;
}

// over.make writes explicit bars. Guard the two expansion points in the
// ensemble parser before asking it to read chords and counted beats.
function chartIssue(words, f) {
  if (!text(words)) return 'Empty track chart.';
  if (/x\d+\s*(?:\||\[|$)/.test(words)) return 'Unexpanded track repeat.';
  if (/\(\d{3,}\//.test(words)) return 'Invalid track metre.';
  try {
    const chart = parse(words, f);
    if (chart.bars.some(b => b.chords.some(x => x.c.nc || !/^[A-G]/.test(x.sym)))) return 'Missing chord in the track chart.';
  } catch { return 'Check the chords and beats in the track chart.'; }
  return null;
}

export function trackIssue(f) {
  if (!record(f)) return 'The track is unreadable.';
  const p = f.page;
  if (!record(p) || !name(p.scale) || !(Object.hasOwn(MODES, p.scale)
    || ['minorPentatonic', 'majorPentatonic', 'mixolydianFlat6'].includes(p.scale))
    || p.road != null && !listOf(p.road, x => text(x) || Number.isInteger(x))) return 'Check the track scale.';
  const issue = settings(f, true);
  if (issue) return issue;
  if (!text(f.key)) return 'Missing track key.';
  try { parseKey(f.key); } catch { return 'Unknown track key.'; }
  if (!(Number.isFinite(f.bpm) && f.bpm >= 30 && f.bpm <= 300)) return 'Invalid track tempo.';
  if (f.meter != null && !metres.has(f.meter) || f.group != null && !listOf(f.group, count)) return 'Invalid track metre.';
  if (f.edits != null && !listOf(f.edits, e => record(e) && Number.isInteger(e.bar) && !chartIssue(e.text, f))) return 'Unreadable track edit.';
  return chartIssue(f.text, f);
}

export const isSong = f => songIssue(f) === null;
export const isTrack = f => trackIssue(f) === null;
