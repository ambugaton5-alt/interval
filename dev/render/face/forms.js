// A song in either band's words, read the same way. A track made from a scale carries its page with it; everything else is the app's own form (songs.js).
import * as songs from './songs.js'; import * as over from './over.js'; import { read as chord } from './view-chords.js'; export * from './songs.js';
export const fromBand = (form, about = {}) => form.page ? over.toPage(form, { id: about.id, read: chord }) : songs.fromBand(form, about), bars = form => form.page ? over.bars(form) : songs.bars(form);
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
/** One chord changed, in a new form. e is where: { section, bar, i }. c is { root, q }, counted up from home. Null when it is that chord already. */
export function put(form, e, c) {
  const all = bars(form); if (same(all[e.section][e.bar][e.i], c)) return null; if (form.page) return over.swap(form, e.bar, e.i, songs.chord(songs.numeral(c), over.home(form).tonic).symbol);
  const next = structuredClone(form); next.sections.forEach((x, i) => { x.chords = all[i].map(b => b.map(v => ({ ...v }))); }); next.sections[e.section].chords[e.bar][e.i] = c; return next;
}
