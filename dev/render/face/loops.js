// Things to play over that are not songs: the 169 progressions of the app's catalogue, and the play cards in the lessons. Each comes out as the few words band.loop() asks for. Pure.
import { parse, ascii, show } from './kit.js';
const SCALE = new Set(['major', 'minor', 'dorian', 'mixolydian', 'lydian', 'phrygian', 'locrian', 'harmonicMinor', 'melodicMinor', 'phrygianDominant']), text = t => String(t ?? '').replace(/<[^>]+>/g, '').trim(), sign = t => show(parse(ascii(parse(t))));
const split = t => text(t).split(/[\s|]+/).filter(Boolean);
export const minorish = mode => /^(minor|dorian|phrygian|locrian|harmonicMinor|melodicMinor)$/.test(mode);
// A progression in the key asked for. Its own scale, where the catalogue names one, is the scale the neck shows.
export const progression = (p, tonic) => ({ id: 'pr:' + p.id, title: p.name, tonic: sign(tonic || (minorish(p.mode) ? 'A' : 'C')), scale: p.mode, neck: p.scale || p.mode, bars: split(p.roman), style: p.style, tempo: p.tempo, meter: p.meter || '4/4' });
// A lesson's play card: one or more versions to compare, each a loop.
export function card(b, catalogue, at) {
  const p = b.lib && catalogue?.progressions.find(x => x.id === (catalogue.aliases[b.lib] || b.lib)), mode = b.scale || b.mode || p?.mode || 'major', keys = b.keys ? b.keys.split(',').map(k => k.trim()) : [], base = { tonic: sign(b.key || 'C'), scale: SCALE.has(mode) ? mode : 'major', neck: b.scale || p?.scale || mode, style: b.style || p?.style || 'ballad', tempo: +b.tempo || p?.tempo || 90, meter: b.meter || p?.meter || (/WALTZ/.test(b.groove || '') ? '3/4' : /SIX-EIGHT/.test(b.groove || '') ? '6/8' : '4/4'), strum: b.strum || null, part: b.gtrPart || null };
  if (/WALTZ/.test(b.groove || '') && !b.style) base.style = 'folk'; if (/SHUFFLE/.test(b.groove || '') && !b.style) base.style = 'shuffle'; if (/TRAIN/.test(b.groove || '') && !b.style) base.style = 'country'; if (/ROCK/.test(b.groove || '') && !b.style) base.style = 'rock';
  const title = text(b.name || b.title || p?.name || 'Play it'), make = (name, bars, more = {}) => ({ ...base, id: `les:${at}:${name}`, title: name && name !== title ? `${title}: ${name}` : title, name, bars, ...more });
  let out = b.track ? [] : Array.isArray(b.vars) ? b.vars.map(v => make(text(v.label), split(v.bars || b.bars || 'I'), { words: text(v.note), ...Object.fromEntries(['style', 'meter', 'strum'].filter(k => v[k]).map(k => [k, v[k]])), ...(v.tempo ? { tempo: +v.tempo } : {}), ...(v.key ? { tonic: sign(v.key) } : {}), ...(v.gtrPart ? { part: v.gtrPart } : {}) })) : b.vars ? b.vars.split(/\s\|\s/).map(v => { const i = v.lastIndexOf(':'), name = text(v.slice(0, i)); return make(name, split(v.slice(i + 1))); }) : [make('', split(b.bars || p?.roman || 'I'))];
  if (keys.length > 1 && out.length === 1) out = keys.map(k => ({ ...out[0], id: `les:${at}:${k}`, name: `In ${show(parse(ascii(parse(k))))}`, tonic: sign(k) }));
  return { title, words: text(b.lead), track: b.track || null, versions: out };
}
