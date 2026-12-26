// Writing a song: every change to its bars and sections, and reading one typed as chord names or numerals. Pure: each takes the band's own form of a song and returns a new one, with every bar written out.
import * as songs from './songs.js'; import { parse, show, mod } from './kit.js';
const pcOf = s => mod([0, 2, 4, 5, 7, 9, 11][s.letter] + s.acc, 12), id = () => 's' + Math.random().toString(36).slice(2, 9);
export const plain = form => { const f = structuredClone(form), all = songs.bars(f); f.sections.forEach((x, i) => { x.chords = all[i].map(b => b.map(c => ({ ...c }))); x.bars = x.chords.length; }); return f; };
const on = act => (form, s, ...a) => { const f = plain(form); act(f, f.sections[s], s, ...a); for (const x of f.sections) x.bars = x.chords.length; return f; };
// The bar: another after it, gone, split in two, or made one again.
export const addBar = on((f, x, s, b) => x.chords.splice(b + 1, 0, x.chords[b].slice(-1).map(c => ({ ...c })))), removeBar = on((f, x, s, b) => { if (x.chords.length > 1) x.chords.splice(b, 1); }), split = on((f, x, s, b) => { const c = x.chords[b]; if (c.length < 4) x.chords[b] = c.length === 3 ? [...c, { ...c[2] }] : c.flatMap(y => [y, { ...y }]); }), join = on((f, x, s, b) => { x.chords[b] = [x.chords[b][0]]; });
export const setChord = on((f, x, s, b, i, c) => { x.chords[b][i] = c; });
// The section: another like it, gone, earlier or later, a new name, or a fresh one.
export const copySection = on((f, x, s) => f.sections.splice(s + 1, 0, { ...structuredClone(x), id: id(), name: next(f, x.name) })), removeSection = on((f, x, s) => { if (f.sections.length > 1) f.sections.splice(s, 1); }), moveSection = on((f, x, s, d) => { const to = s + d; if (to < 0 || to >= f.sections.length) return; f.sections.splice(s, 1); f.sections.splice(to, 0, x); }), nameSection = on((f, x, s, name) => { x.name = String(name).trim().slice(0, 32) || x.name; }), newSection = on((f, x, s) => f.sections.splice(s + 1, 0, { ...structuredClone(x), id: id(), name: next(f, 'Part'), chords: Array.from({ length: 4 }, () => [{ root: 0, q: x.chords[0][0].q }]) }));
const next = (f, name) => { const base = name.replace(/\s+\d+$/, ''), used = new Set(f.sections.map(x => x.name)); for (let i = 2; ; i++) if (!used.has(`${base} ${i}`)) return `${base} ${i}`; };
// Another style brings its own players. Who sits out and how loud each one is were the player's choices, so they stay.
export const restyle = (form, style, players, before = {}) => { const f = plain(form), was = f.band || {}; f.style = style; f.band = { ...was, ...Object.fromEntries(Object.entries(players).map(([k, v]) => { const w = was[k], d = before[k]; return [k, v && typeof v === 'object' && w && d ? { ...v, ...(w.vol !== d.vol ? { vol: w.vol } : {}), ...(w.on !== d.on ? { on: w.on } : {}) } : v]; })) }; return f; };
// The source is private to one audition. Cloning or saving drops it. A changed
// chart must use its own music, even if an object spread kept the symbol.
const source = Symbol.for('interval.score.source');
const signature = f => JSON.stringify([f.key, f.meter, f.sections]);
function remember(f, context) {
  if (context) f[source] = { ...context, signature: signature(f) };
  return f;
}
// Resolve holds before cutting. The chart counts from zero again, but the players
// need the original position in their parts and the next section's energy for a fill.
export function passage(form, [s, a], [t, b]) {
  const f = plain(form);
  const context = form[source] && form[source].signature === signature(form) ? form[source]
    : f.sections.some(x => x.origin) ? null : { sections: f.sections, key: f.key, meter: f.meter, tempo: f.tempo };
  f.sections = f.sections.slice(s, t + 1).map((x, i, l) => {
    const from = i ? 0 : a, chords = x.chords.slice(from, i === l.length - 1 ? b + 1 : undefined);
    const next = f.sections[s + i + 1];
    const origin = x.origin ?? { si: s + i, bi: 0, bars: x.bars, nextEnergy: next ? next.energy || 3 : null };
    return { ...x, id: id(), chords, bars: chords.length, origin: { ...origin, bi: origin.bi + from } };
  }).filter(x => x.bars);
  if (f.sections.length === 1) {
    const [x] = f.sections;
    if (x.key) f.key = { ...f.key, ...x.key };
    f.meter = x.meter ?? f.meter;
    f.tempo = x.tempo ?? f.tempo;
  }
  return remember(f, context);
}
// A dragged range arrives at the player with the speed of the parent
// song. Convert it to the selected section's speed just once, on entry.
// Like the selection itself, this reference never goes into saved JSON.
const parentTempo = Symbol.for('interval.parentTempo');
export function atSectionSpeed(form) {
  if (!form?.[parentTempo]) return form;
  const { [parentTempo]: base, ...cut } = form;
  const sec = cut.sections[0], ratio = cut.tempo / base, tempo = sec.tempo * ratio;
  const context = cut[source] && cut[source].signature === signature(cut) ? cut[source] : null;
  delete cut[source];
  return remember({ ...cut, tempo, sections: [{ ...sec, tempo }] }, context &&
    { ...context, ratio: (context.ratio ?? 1) * ratio });
}
export function some(form, s, a, b) {
  [a, b] = [Math.min(a, b), Math.max(a, b)];
  const f = passage(form, [s, a], [s, b]);
  if (f.sections[0].tempo && form.tempo) f[parentTempo] = f.tempo = form.tempo;
  f.sections[0].name = a === b ? `Bar ${a + 1}` : `Bars ${a + 1} to ${b + 1}`;
  return remember(f, f[source]);
}

// 'Verse: G D/F# Em7 C | G D C C' or 'I V6 vi7 IV'. A word is a bar, a comma puts two chords in one, - holds the last. Says which words it could not read.
// How each kind is written so that it reads back as itself. songs.chord drops an extension the neck has no picture for, and a copy of a song must not.
const SUF = { maj: '', min: 'm', dim: 'dim', dim7: 'dim7', aug: 'aug', aug7: '+7', m7b5: 'm7b5', maj7s11: 'maj7#11', mmaj7: 'm(maj7)', madd9: 'm(add9)', 69: '6/9' }, suffix = q => SUF[q] ?? q;
/** One chord of a song in letters, exactly: { root, q, bass } counted up from the home note. */
export const spelt = (c, home) => { const n = songs.chord(songs.numeral({ root: c.root, q: 'maj', bass: c.bass, up: c.up }), home); return n.symbol + suffix(c.q) + (n.bass ? '/' + n.bass : ''); };
const FLAT = { '♭': 'b', '♯': '#' }, KIND = { ...songs.kinds, M7: 'maj7', maj: 'maj', min: 'min', min7: 'm7', '-': 'min', '-7': 'm7', '°': 'dim', '°7': 'dim7', '+': 'aug', 'ø': 'm7b5', 'ø7': 'm7b5', 'm(maj7)': 'mmaj7', mmaj7: 'mmaj7', '7#9': '7#9', '7b9': '7b9', 13: '13', m11: 'm11', add9: 'add9', aug7: 'aug7', '7#5': 'aug7', ...Object.fromEntries(Object.entries(SUF).map(([q, t]) => [t, q])), 69: '69' };
export function word(w, home, known = null) {
  const t = w.replace(/[♭♯]/g, c => FLAT[c]), m = /^([A-G][#b]?)((?:6\/9|[^/])*)(?:\/([A-G][#b]?))?$/.exec(t), h = pcOf(parse(home)); if (m) { const q = KIND[m[2]]; if (q == null || known && !known.has(q)) return null; const root = mod(pcOf(parse(m[1])) - h, 12), bass = m[3] ? mod(pcOf(parse(m[3])) - h, 12) : null; return { root, q, ...(bass != null && bass !== root ? { bass } : {}) }; }
  const c = songs.chord(t, home); if (!c || !/^[b#]?[ivIV]+/.test(t)) return null; const s = /^([A-G][#b]?)(.*)$/.exec(c.symbol), tail = /^[b#]?[ivIV]+(.*?)(?:\/[b#]?\d)?$/.exec(t.replace(/6\/9/, '69'))?.[1], q = /#11$/.test(tail) ? tail === 'maj7#11' ? 'maj7s11' : null : tail === '69' ? '69' : KIND[s[2]]; if (q == null) return null; const bass = c.bass ? mod(pcOf(parse(c.bass)) - h, 12) : null, root = mod(pcOf(parse(s[1])) - h, 12); return { root, q, ...(bass != null && bass !== root ? { bass } : {}) };
}
// A section name can contain its own colon. Quote it when handing a song back to the writer.
export const heading = name => /[":]/.test(name) ? '"' + name.replace(/"/g, '""') + '"' : name;
export function typed(text, home, known) {
  const bad = [], sections = []; let last;
  for (const line of String(text).split(/\n+/)) {
    const m = /^\s*(?:"((?:[^"]|"")+)"|([^:\s][^:]{0,48}?))\s*:\s*(.*)$/.exec(line);
    const name = m ? (m[1] ? m[1].replace(/""/g, '"') : m[2]).trim() : null, body = (m ? m[3] : line).trim();
    const chords = [];
    for (const w of body.split(/[\s|]+/).filter(Boolean)) {
      if (/^,|,,|,$/.test(w)) { bad.push(`${w} needs a chord beside each comma`); continue; }
      const bar = [];
      for (const [i, c] of w.split(',').entries()) {
        if (i >= 4) { bad.push(`${c}, a fifth chord in one bar`); continue; }
        if (/^[-%]$/.test(c)) {
          if (last) bar.push({ ...last });
          else bad.push(`${c} needs a chord before it`);
          continue;
        }
        const x = word(c, home, known);
        if (x) bar.push(last = x);
        else bad.push(c);
      }
      if (bar.length) chords.push(bar);
    }
    if (chords.length) sections.push({ id: id(), name: name || `Part ${sections.length + 1}`, bars: chords.length, chords, energy: 3 });
  }
  if (sections.length === 1 && !/:/.test(text)) sections[0].name = 'Loop';
  return { sections, bad };
}

// Compare written bars in playing order, including held chords and each section’s own key.
// The two cuts can go straight to visitSong. A missing bar has no Play button.
export function firstDifference(a, b) {
  function chart(f) {
    return songs.bars(f).flatMap((bars, i) => {
      const s = f.sections[i], key = s.key?.tonic ? s.key : f.key, tempo = s.tempo ?? f.tempo, meter = s.meter ?? f.meter;
      return bars.map((bar, bi) => {
        const chords = bar.map(c => spelt(c, key.tonic)).join(' ');
        const sound = JSON.stringify([chords, tempo, meter, f.style, f.band, f.next, s.energy, s.parts, s.mute]);
        return { at: [i, bi], chords, sound };
      });
    });
  }
  const left = chart(a), right = chart(b);
  for (let i = 0; i < Math.max(left.length, right.length); i++) {
    if (left[i]?.sound === right[i]?.sound) continue;
    const takes = [left[i], right[i]].map((row, j) => {
      if (!row) return null;
      const { at, chords } = row, title = `Bar ${i + 1} · ${chords}`;
      const form = passage(j ? b : a, at, at);
      form.title = title;
      return { id: 'take:' + j, title, key: form.key, tempo: form.tempo, form, chords };
    });
    return { bar: i + 1, takes };
  }
  return null;
}
