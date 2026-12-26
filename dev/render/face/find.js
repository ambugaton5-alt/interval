// Finding things by typing: what a search forgives and what it understands. Pure. stage.js holds the things themselves.
import { parse, ascii, SCALES } from './kit.js';
// How many letters apart two words are: one changed, missing, extra, or swapped with its neighbour.
export function apart(a, b, most = 2) {
  if (Math.abs(a.length - b.length) > most) return most + 1; let two = [], one = Array.from({ length: b.length + 1 }, (_, i) => i); for (let i = 1; i <= a.length; i++) { const row = [i]; let least = i; for (let j = 1; j <= b.length; j++) { const same = a[i - 1] === b[j - 1]; row[j] = Math.min(one[j] + 1, row[j - 1] + 1, one[j - 1] + (same ? 0 : 1)); if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) row[j] = Math.min(row[j], two[j - 2] + 1); least = Math.min(least, row[j]); } if (least > most) return most + 1; two = one; one = row; } return one[b.length];
}
export const plain = t => t.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f’']/g, '').replace(/♯/g, '#').replace(/♭/g, 'b');
export const words = t => plain(t).split(/[^a-z0-9#°+]+/).filter(w => w.length > 1);
// The word that was meant, where a word of the search is in nothing. Short words are left alone, because every short word is one letter from another.
export function meant(q, vocabulary) {
  let changed = false; const out = plain(q).split(/\s+/).map(w => { if (w.length < 4 || /\d/.test(w)) return w; let best = null; for (const [v, n] of vocabulary) { if (v.startsWith(w)) return w; const cut = v.length > w.length + 1 ? v.slice(0, w.length) : v, d = Math.min(apart(w, v, w.length > 6 ? 2 : 1), v.length > w.length + 2 && w.length > 4 ? apart(w, cut, 1) + .5 : 9); if (d <= (w.length > 6 ? 2 : 1) + (w.length > 4 ? .5 : 0) && (!best || d < best.d || d === best.d && n > best.n)) best = { v, d, n }; } if (!best) return w; changed = true; return best.v; }); return changed ? out.join(' ') : null;
}
export const vocabulary = names => { const m = new Map(); for (const n of names) for (const w of words(n)) if (w.length > 3) m.set(w, (m.get(w) || 0) + 1); return m; };
// 'ii-V-I', 'ii V I' and '2 5 1' are the same thing to ask for.
const NUM = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII']; export const numerals = t => { const p = t.trim().replace(/[–—−]/g, '-').split(/[\s,\-|]+/).filter(Boolean); if (p.length < 2) return null; if (p.every(x => /^[1-7]$/.test(x))) return p.map(x => NUM[x]).join(' '); return p.every(x => /^[b#♭♯]?(i{1,3}|iv|vi{0,2}|I{1,3}|IV|VI{0,2})(maj7|m7b5|7|9|6|°|ø7?|\+|sus4)?$/.test(x)) ? p.join(' ') : null; };
export const like = (ask, roman) => { const bare = s => s.replace(/♭/g, 'b').replace(/♯/g, '#').replace(/(maj7|m7b5|7|9|6|°7?|ø7?|\+|sus4)(?=\s|,|$)/g, '').replace(/,/g, ' '), case_ = bare(roman).includes(bare(ask)) ? .5 : 0, a = bare(ask).toUpperCase(), r = bare(roman).toUpperCase(); return case_ + (a === r ? 2 : r.startsWith(a + ' ') || (' ' + r + ' ').includes(' ' + a + ' ') ? 1 : -case_); };
// 'chords in G', 'key of E minor', 'D dorian': a key to turn the neck to.
export function aKey(t) { const m = /^(?:(?:the )?(chords?|notes?|key|scale)\s+(?:in|of|for)\s+(?:the key of\s+)?)?([a-g])\s*(#|b|♯|♭|sharp|flat)?(?:\s+(.*))?$/i.exec(t.trim()); if (!m || !m[1] && !m[4]) return null; const word = (m[4] || 'major').toLowerCase().trim(), s = SCALES.find(x => x.name.toLowerCase() === word || x.id.toLowerCase() === word.replace(/\s/g, '')) ?? SCALES.find(x => x.name.toLowerCase().startsWith(word) || word === 'min' && x.id === 'minor'), sign = { '#': '#', '♯': '#', sharp: '#', b: 'b', '♭': 'b', flat: 'b' }[(m[3] || '').toLowerCase()] ?? ''; return s ? { tonic: ascii(parse(m[2].toUpperCase() + sign)), scale: s.id, chords: /^chord/i.test(m[1] || '') } : null; }
// Things people type that are not the name of anything here.
export const ALIAS = { 'speed up': 'metronome', 'speed trainer': 'metronome', 'click': 'metronome', 'tempo': 'metronome', 'bpm': 'metronome', 'tune': 'tuner', 'tuning': 'tuner', 'caged': 'light', 'follow the light': 'light', 'modes': 'modes', 'mode rule': 'modes', 'scale ruler': 'modes', 'slide rule': 'modes', 'mode slide rule': 'modes', 'fifths compass': 'circle', 'wheel': 'circle', 'fifths': 'circle', 'key signature': 'circle' };

// ---- Questions ----  From the old app's search, which had learned these the hard way: the small words to pass over, the everyday words for the same thing, and the pages that answer a question outright.
const set = s => new Set(s.split(' ')), STOP = set('a an the and or but so if as is are am be been was do does did done dont doesnt cant isnt can could should would will what whats how hows why where wheres when which who i im me my we us you your its it this that these those there here than then just really of to in on at for with without from by into onto about over tell show give explain help mean means meaning get got getting make please'), SOFT = set('faster fast better best good easy easier easily simple proper properly correctly right play playing learn learning start beginner beginners long much often enough sound sounds sounding difference between vs versus like guitar ukulele uke banjo');
const SAME = [['tab', 'tabs', 'tablature'], ['metronome', 'click', 'tempo', 'bpm', 'pulse'], ['pick', 'plectrum', 'picking'], ['strum', 'strumming', 'strums'], ['barre', 'bar chord', 'barre chord'], ['seventh', '7th', 'sevenths', 'maj7', 'm7'], ['twelve', '12'], ['sus', 'sus2', 'sus4', 'suspended'], ['sore', 'hurt', 'hurts', 'pain', 'fingertips', 'calluses'], ['solo', 'solos', 'soloing', 'improvise', 'improvisation', 'improvising'], ['interval', 'intervals', 'distance'], ['rhythm', 'beat', 'timing'], ['sad', 'minor'], ['happy', 'major'], ['neck', 'fretboard'], ['song', 'songs'], ['loop', 'backing', 'jam']], KIN = new Map(); for (const g of SAME) for (const x of g) KIN.set(x, g.filter(y => y !== x));
export const alike = w => KIN.get(w) ?? [];
const ANSWERS = [
  [/^am to c$/, 'B05C'],
  [/^v7? (pulls? home|resolves?( home)?)$/, 'E08'],
  [/^(change|changing|switch|switching) chords?\b|^chord chang/, 'B04 FS05 u04'], [/\b(sad|happy)\b|^(difference between )?major (vs |versus )?minor( chords?)?$|^minor chords?$/, 'B08 u08 E03'], [/^read (tabs?|tablature|chord (box|diagram|chart)|diagram)/, 'B02R'], [/^(f( major)?( barre?)?|barr?e?) chords?$/, 'B13'], [/^(solo|soloing|improvis\w*)$/, 'B14 E29 u12 ub05 bs07'], [/^((first|open|beginner|basic|easy|guitar|ukulele|uke|banjo) )+chords?$|^chords? beginners?$/, 'B03 B05A u03 ub02 bj03'], [/^(7|7th|sevenths?) chords?$/, 'B13S u05S'], [/^strum(ming|s)?( patterns?)?$/, 'B05 B05F u05'], [/^(learn )?(notes )?(fretboard|neck)$|^(fretboard|neck) notes$/, 'B11R E05'], [/^(practice )?routines?$/, 'FS01']];
// need: the words that say what it is about. asked: the question without its small words.
export function question(t) {
  // Read both chords before 'am' and 'to' disappear as small words. The picture
  // asks about one direction. The first example in B05C plays the other.
  const text = plain(t).trim();
  const pair = /^(c|am)(?:\s+to\s+|\s*(?:→|->)\s*)(am|c)[?!.,]?$/.exec(text);
  if (pair && pair[1] !== pair[2]) return pair[1] === 'c'
    ? { asked: 'c to am', need: ['two stay and one moves'] }
    : { asked: 'am to c', need: ['am to c'] };
  const all = text.replace(/[?!.,]/g, ' ').split(/\s+/).filter(Boolean), said = all.filter(w => !STOP.has(w)), use = said.length ? said : all, need = use.filter(w => !SOFT.has(w)); return { asked: use.join(' '), need: need.length ? need : use }; }
export function answers(asked, inst) { const a = ANSWERS.find(x => x[0].test(asked)); if (!a) return []; const mine = id => /^ub/.test(id) ? 'ukulele' : /^u/.test(id) ? 'ukulele' : /^bs/.test(id) ? 'bass' : /^bj/.test(id) ? 'banjo' : /^E/.test(id) ? inst : 'guitar', own = inst.replace(/\d/, ''); return a[1].split(' ').filter(id => mine(id) === own || mine(id) === inst).slice(0, 2); }

// A term can be mentioned by several pictures. The one that demonstrates it
// directly comes before its applications. For rhythm, prefer its own bar.
const home = {
  'voice-leading': 'moves', 'common-tone': 'moves', 'dominant-seventh': 'moves',
  'diminished-seventh': 'moves', 'line-cliche': 'moves', tonicisation: 'secondary',
  cadence: 'cadences', resolution: 'cadences', 'parallel-key': 'minors',
  'relative-key': 'minors', 'strumming-pattern': 'r:old-faithful',
  pentatonic: 'boxes', 'scale-shape': 'boxes', caged: 'boxes', position: 'doors', 'hand-position': 'doors', 'target-note': 'target'
};
export function preferredPicture(term, options) {
  return options.find(x => x.id === (home[term] || 'r:' + term)) || options[0];
}

// Compare the whole phrase before discarding small words. 'V of V' and
// 'V–I' must survive intact. Keep the distinction between M3 and m3.
const phrase = t => /^M[2367]$/.test(t.trim()) ? t.trim() :
  plain(t).replace(/[-–—‑−\s]+/g, ' ').trim().replace(/[?!.]+$/, '').trim();
const query = t => phrase(t).replace(/^(?:what is|whats|what are|explain|show me) (?:an? |the )?/, '')
  .replace(/^(v7?|iv) to i$/, '$1 i');
const index = new WeakMap();
function namesOf(id, glossary) {
  if (!glossary?.t[id]) return new Set([phrase(id)]);
  if (!index.has(glossary)) {
    const byId = new Map();
    for (const [key, x] of Object.entries(glossary.t)) byId.set(key, new Set([phrase(x.n), phrase(key)]));
    for (const [name, key] of glossary.a) byId.get(key)?.add(phrase(name));
    byId.get('dominant-seventh')?.add('v7');
    index.set(glossary, byId);
  }
  return index.get(glossary).get(id);
}
export const textOf = (x, glossary) =>
  [x.name, x.ask, x.words, ...x.terms.flatMap(id => [id, ...namesOf(id, glossary)])].join(' ');

export function pictures(t, hit, entries, glossary, onShelf) {
  const q = query(t), typed = phrase(t), out = [];
  for (const x of entries) {
    const tool = x.id === 'circle' ? 'circle' : x.id === 'ruler' ? 'modes' : null;
    const term = x.terms.find(id => namesOf(id, glossary).has(q));
    const [line, ask] = [onShelf?.(x)].flat();      // the line on the card, which has to be typed whole, and the old question, which can be found by a part
    let score;
    if (q === phrase(x.name)) score = 107;
    else if (term) {
      const about = entries.filter(p => p.terms.includes(term));
      score = preferredPicture(term, about) === x ? 106 : 94;
      // The first chord lessons and a named chord take precedence over
      // their new pictures. The canonical term IDs still lead to those pictures.
      if (x.id === 'chord' && /^(barre|open) chords?$/.test(plain(t).trim())) score = 94;
      if (x.id === 'distance') {
        // The plural names the whole subject. Keep the Word link for it.
        if (q === 'intervals') {
          out.push({ x, score: 89, tool });
          continue;
        }
        // B7 is a chord, ♭7 is a degree. The plural also names the chord family.
        if (t.trim() === 'B7' || q === 'sevenths') score = 94;
      }
    } else if ([line, ask].some(a => a && typed === phrase(a))) score = 105;
    else {
      const base = x.subject === 'Rhythm' ? 57 : 60;
      score = hit([x.name, x.ask, x.words].join(' '), base);
      if (!score && q.length >= 3 && x.terms.some(id => [...namesOf(id, glossary)].some(n => n.startsWith(q))))
        score = 70;
      // Keep matches on the original question, including chords in C.
      if (!score && ask && ask !== x.ask) score = hit(plain(ask), base);
    }
    if (score) out.push({ x, score, tool, term });
  }
  return out;
}

export function word(t, hit, id, glossary) {
  const names = namesOf(id, glossary);
  if (names.has(query(t))) return 91;
  return hit(glossary.t[id].n, 45);
}
export const title = (t, name) => query(t) === phrase(name) ? 90 : 0;
