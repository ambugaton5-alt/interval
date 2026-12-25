// One spot of a rhythm, taken out to be gone over, and rhythms made up on the spot to be caught by ear.
import { layout } from './score.js'; import { plays } from './hand.js'; const G = globalThis.IntervalGroove;
/** The two beats around one stroke, as a rhythm that goes round by itself. It keeps the numbers of the bar it came from. */
export function around(doc, beat) {
  const m = layout(doc), all = m.beats; if (all <= 2) return null; const from = ((Math.floor(beat + 1e-6) - (beat % 1 < .01 ? 1 : 0)) + all) % all, inside = b => { const d = ((b - from) % all + all) % all; return d < 2 - 1e-6 ? d : null; }, says = m.counts.map(c => [inside(c.beat), c.text]).filter(([d]) => d != null).sort((a, b) => a[0] - b[0]).map(x => x[1]);
  const lanes = doc.lanes.map((L, i) => ({ ...L, len: undefined, hits: m.lanes[i].slots.filter(s => s.hit && inside(s.beat) != null).map(s => { const d = inside(s.beat), q = [2, 3, 4, 6, 8].find(q => Math.abs(d * q - Math.round(d * q)) < 1e-6) ?? 12; const { beat: _, exact, _p, t, lane, voice, x, ...h } = s.hit; return { ...h, at: G.formatAt(G.F(Math.round(d * q), q), 2) }; }).sort((a, b) => G.fnum(G.parseAt(a.at, 2)) - G.fnum(G.parseAt(b.at, 2))) }));
  return { ...doc, bars: 1, meter: { ...G.meterOf('2/4'), scale: doc.meter.scale || 1, sub: doc.meter.sub || 0 }, lanes, rules: [], src: null, says };
}
// Bars that a hand which keeps swinging can really play. Each beat is one of the shapes a strummer uses.
const CELL = { eighths: ['D.', 'DU', '.U', 'DU', 'D.'], sixteenths: ['D...', 'D.D.', 'D.DU', 'DUD.', 'D..U', '..DU', 'DUDU', '.UD.'], swung: ['D.', 'DU', 'DU', '.U', 'D.'] };
export function made(kind = 'eighths', rnd = Math.random, not = '') {
  for (let i = 0; i < 60; i++) { const cells = CELL[kind], l = [0, 1, 2, 3].map(b => { const all = b ? cells : cells.filter(c => c[0] === 'D'); return all[Math.floor(rnd() * all.length)]; }), s = l.join(''), n = [...s].filter(c => c !== '.').length, least = kind === 'sixteenths' ? 6 : 4, most = kind === 'sixteenths' ? 11 : 7; if (s === not || n < least || n > most || new Set(l).size < 2) continue; return { ...G.fromStrum(s, '4/4'), tempo: kind === 'sixteenths' ? 66 : 84, name: s, ...(kind === 'swung' ? { feel: { swing: { unit: 8, amount: 1 }, amount: 1 } } : {}) }; } return { ...G.fromStrum('D.DU.UDU', '4/4'), tempo: 84, name: 'D.DU.UDU' };
}
