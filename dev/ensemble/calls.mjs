// Many calls, many styles. Read the answers before trusting the scores.
import { DEV, drummers } from './try-band.mjs'; import { parse } from '../src/ensemble/chart.mjs'; import { player, run } from './live.mjs';
const KEY = { shuffle: 'A mixolydian', lowriff: 'B phrygian', gallop: 'E minor' };
export const CALLS = {
  shuffle: [['base', 5, [['A4', 0, .8], ['C5', 1, .6], ['A4', 2, .9, .85]]], ['quicker', 5, [['A4', 0, .3], ['C5', .667, .3], ['A4', 1, .9, .85]]], ['no accent', 5, [['A4', 0, .8], ['C5', 1, .6], ['A4', 2, .9, .55]]], ['low', 5, [['A2', 0, .8], ['C3', 1, .6], ['A2', 2, .9, .85]]], ['clipped', 5, [['A4', 0, .25], ['C5', 1, .25], ['A4', 2, .25, .85]]], ['stays on A7', 7, [['A4', 0, .8], ['C5', 1, .6], ['A4', 2, .9, .85]]], ['over E7', 15, [['A4', 0, .8], ['C5', 1, .6], ['A4', 2, .9, .85]]], ['held over', 5, [['A4', 0, .8], ['C5', 1, .6], ['A4', 2, 3.5, .85]]]],
  funk: [['short', 9, [['E4', 0, .2], ['G4', .5, .2], ['A4', .75, .5]]], ['long', 9, [['B4', 0, .4], ['A4', .5, .4], ['G4', 1, .4], ['E4', 1.5, 1.2]]]],
  slowblues: [['bend', 5, [['D5', 0, .6], ['F5', .667, .3], ['D5', 1, 1.6]]], ['turn', 7, [['G4', .333, .3], ['Bb4', .667, .3], ['C5', 1, 1.5]]]],
  swing: [['eighths', 5, [['D5', 0, .5], ['Bb4', .667, .3], ['A4', 1, .6], ['G4', 1.667, .3], ['F4', 2, .8]]]],
  neosoul: [['three', 9, [['C5', .5, .4], ['A4', 1, .4], ['F4', 1.5, 1]]]],
};
export const go = (style, bar, notes, o = {}) => { const [t, bpm, m] = DEV[style], chart = o.chart || parse(t, { bpm, meter: m, key: KEY[style] || null }), per = chart.m.len / 1680, take = player(notes.map(([n, x, d, v = .72]) => [(bar - 1) * per + x, n, d, v]), { bpm }); return { s: run({ song: { chart, style, drummers }, mode: 'short', seed: o.seed || 11, ...o.session }, take, { bars: bar + 3 }), take }; };
if (process.argv[1]?.endsWith('calls.mjs')) for (const st of Object.keys(CALLS)) for (const [name, bar, notes] of CALLS[st]) for (const seed of [11, 12]) {
  const { s } = go(st, bar, notes, { seed }), r = s.log.filter(l => l.k === 'reply'), tl = s.score.tl;
  console.log((st + ' ' + name).padEnd(20), notes.map(n => n[0]).join(' ').padEnd(16), '→', r.map(l => { const p = s.partner.said[0], B = p ? tl.barAt(p.notes[0].t) : null; return `${l.chose} [${l.how || ''}] ${p ? p.notes.map(n => s.name(n.m, n.t) + '@' + (s.bars(n.t).i + 1) + '.' + ((n.t - s.bars(n.t).at) / 1680 + 1).toFixed(2).replace(/\.00$/, '')).join(' ') : '—'} over ${p ? s.at(p.notes.at(-1).t).c.sym : ''}`; }).join(' | '));
}
