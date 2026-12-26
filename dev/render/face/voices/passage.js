// Keep the same beat coordinates as One Note, including split bars and
// changes of metre. Each turn of the page repeats one chord so the change
// across the join can be heard and followed in both directions.
import { timeline } from '../line/play.js';

export const MOST = 8;
export function songPages(form, tempo, { section, events, focus, win }) {
  const byPlace = new Map(events.map(e => [e.bar + ':' + e.i, e]));
  const cols = [];
  let first = 0;
  for (const mark of timeline(form, tempo)) {
    if (mark.section !== section) continue;
    const e = byPlace.get(mark.bar + ':' + mark.i);
    const a = Math.max(mark.a, win?.a ?? 0), z = Math.min(mark.z, win?.z ?? Infinity);
    if (!e || z <= a) continue;
    const last = cols.at(-1);
    if (last?.symbol === e.symbol && last.bass === e.bass) {
      last.z = z;
      last.beats = z - last.a;
    } else cols.push({ symbol: e.symbol, bass: e.bass, roman: e.roman, a, z, beats: z - a });
    if (focus && focus.bar === mark.bar && focus.i === mark.i) first = cols.length - 1;
  }
  // At the last chord show how to get there. Never widen a selection
  // that the player deliberately limited to a single chord.
  if (first > 0 && first === cols.length - 1) first--;
  const pages = [];
  function add(i, end) {
    const pack = cols.slice(i, end);
    pages.push({ cols: pack, win: { a: pack[0].a, z: pack.at(-1).z }, first: i + 1 });
  }
  const stride = MOST - 1;
  for (let end = first; end > 0; end -= stride) add(Math.max(0, end - stride), end + 1);
  pages.reverse();
  const current = pages.length;
  for (let i = first; i < cols.length; i += stride) {
    add(i, i + MOST);
    if (i + MOST >= cols.length) break;
  }
  return { pages, current, count: cols.length };
}
