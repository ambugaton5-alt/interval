// Things to play over that are not songs: the 169 progressions of the app's catalogue, and the play cards in the lessons. Each comes out as the few words band.loop() asks for. Pure.
import { parse, ascii, show, mod } from './kit.js'; import { read } from './view-chords.js';
const SCALE = new Set(['major', 'minor', 'dorian', 'mixolydian', 'lydian', 'phrygian', 'locrian', 'harmonicMinor', 'melodicMinor', 'phrygianDominant']), text = t => String(t ?? '').replace(/<[^>]+>/g, '').trim(), sign = t => show(parse(ascii(parse(t))));
const split = t => text(t).split(/[\s|]+/).filter(Boolean);
export const minorish = mode => /^(minor|dorian|phrygian|locrian|harmonicMinor|melodicMinor)$/.test(mode);
// A progression in the key asked for. Its own scale, where the catalogue names one, is the scale the neck shows.
export const progression = (p, tonic) => ({ id: 'pr:' + p.id, title: p.name, tonic: sign(tonic || (minorish(p.mode) ? 'A' : 'C')), scale: p.mode, neck: p.scale || p.mode, bars: split(p.roman), style: p.style, tempo: p.tempo, meter: p.meter || '4/4' });
// A lesson's play card: one or more versions to compare, each a loop.
export function card(b, catalogue, at) {
  const p = b.lib && catalogue?.progressions.find(x => x.id === (catalogue.aliases[b.lib] || b.lib)), mode = b.scale || b.mode || p?.mode || 'major', keys = b.keys ? b.keys.split(',').map(k => k.trim()) : [], base = { tonic: sign(b.key || 'C'), scale: SCALE.has(mode) ? mode : 'major', neck: b.scale || p?.scale || mode, style: b.style || p?.style || 'ballad', tempo: +b.tempo || p?.tempo || 90, meter: b.meter || p?.meter || (/WALTZ/.test(b.groove || '') ? '3/4' : /SIX-EIGHT/.test(b.groove || '') ? '6/8' : '4/4'), strum: b.strum || null, part: b.gtrPart || null, grips: /[:@]/.test(b.grips || '') ? b.grips : null };
  if (/WALTZ/.test(b.groove || '') && !b.style) base.style = 'folk'; if (/SHUFFLE/.test(b.groove || '') && !b.style) base.style = 'shuffle'; if (/TRAIN/.test(b.groove || '') && !b.style) base.style = 'country'; if (/ROCK/.test(b.groove || '') && !b.style) base.style = 'rock';
  const title = text(b.name || b.title || p?.name || 'Play it'), make = (name, bars, more = {}) => ({ ...base, id: `les:${at}:${name}`, title: name && name !== title ? `${title}: ${name}` : title, name, bars, ...more });
  let out = b.track ? [] : Array.isArray(b.vars) ? b.vars.map(v => make(text(v.label), split(v.bars || b.bars || 'I'), { words: text(v.note), ...Object.fromEntries(['style', 'meter', 'strum'].filter(k => v[k]).map(k => [k, v[k]])), ...(v.tempo ? { tempo: +v.tempo } : {}), ...(v.key ? { tonic: sign(v.key) } : {}), ...(v.gtrPart ? { part: v.gtrPart } : {}) })) : b.vars ? b.vars.split(/\s\|\s/).map(v => { const i = v.lastIndexOf(':'), name = text(v.slice(0, i)); return make(name, split(v.slice(i + 1))); }) : [make('', split(b.bars || p?.roman || 'I'))];
  if (keys.length > 1 && out.length === 1) out = keys.map(k => ({ ...out[0], id: `les:${at}:${k}`, name: `In ${show(parse(ascii(parse(k))))}`, tonic: sign(k) }));
  return { title, words: text(b.lead), track: b.track || null, versions: out };
}

// The fingerings a lesson chose for its chords: 'C:x32010/032010, Am@5' is frets then fingers from the thickest string, or the barre chord whose root lies at that fret. A grip written for another tuning is left alone. Gives a map from the chord to { frets, fingers }, null where a string is left out.
const BARRE = { E: { maj: ['133211', '134211'], min: ['133111', '134111'] }, A: { maj: ['x13331', 'x13331'], min: ['x13321', 'x13421'] } };
export function grips(list, open) {
  const out = new Map(), num = (t, up = 0) => [...t].map(c => c === 'x' ? null : +c + up); for (const g of String(list ?? '').split(',')) {
    const m = /^([A-G][#b]?[^:@\s]*)(?::([\dx]+)(?:\/([\dx]+))?|@(\d+))$/.exec(g.trim()), c = m && read(m[1]); if (!c) continue; if (m[2]) { if (m[2].length === open.length && [...m[2]].every((f, s) => f === 'x' || c.tones.some(t => t.pc === mod(open[s] + +f, 12)))) out.set(m[1], { frets: num(m[2]), fingers: m[3] ? num(m[3]).map((v, i) => +m[2][i] ? v : null) : null }); continue; }
    if (open.length !== 6) continue; const at = +m[4], on = s => mod(open[s] + at, 12) === c.pc, shape = on(0) ? BARRE.E : on(1) ? BARRE.A : null, kind = c.tones.some(t => t.role === '♭3') ? 'min' : 'maj'; if (shape && c.tones.length === 3) out.set(m[1], { frets: num(shape[kind][0], at - 1), fingers: num(shape[kind][1]) });
  } return out;
}
