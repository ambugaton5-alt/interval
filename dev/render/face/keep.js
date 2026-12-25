// What the page remembers, and how it is written down. Two windows can be open at once, so nothing is written whole: a change is worked out against what this window last read, and only that change goes onto what is on the disk now.
// Pure apart from the storage it is handed. keep() says whether the disk took it, and the page tells the player when it did not.
const plain = v => !!v && typeof v === 'object' && !Array.isArray(v), same = (a, b) => JSON.stringify(a) === JSON.stringify(b), idOf = x => plain(x) ? x.id != null ? (x.k ? x.k + ':' : '') + x.id : null : null;
// Lists of songs and tracks are known by id, lists of names by the name itself. Anything else is one value, and the last one written stands.
const LISTS = new Set(['mine', 'over', 'pins', 'favs']), MAPS = new Set(['drafts', 'drills']);
const keyed = (k, v) => Array.isArray(v) && LISTS.has(k), nameOf = x => idOf(x) ?? JSON.stringify(x);
/** The disk's list with this window's changes to it: what it added first, what it changed in place, and without what it took away. */
export function mergeList(was = [], next = [], disk = []) {
  const w = new Map(was.map(x => [nameOf(x), x])), n = new Map(next.map(x => [nameOf(x), x])), on = new Set(disk.map(nameOf)), out = disk.filter(x => { const k = nameOf(x); return n.has(k) || !w.has(k); }).map(x => { const k = nameOf(x), mine = n.get(k); return mine !== undefined && !same(mine, w.get(k)) ? mine : x; });
  const fresh = next.filter(x => { const k = nameOf(x); return !on.has(k) && (!w.has(k) || !same(x, w.get(k))); }); return [...fresh, ...out];
}
export function mergeMap(was = {}, next = {}, disk = {}) { const out = { ...disk }; for (const k of new Set([...Object.keys(was), ...Object.keys(next)])) if (!same(was[k], next[k])) { if (next[k] === undefined) delete out[k]; else out[k] = next[k]; } return out; }
const merge = (k, was, next, disk) => keyed(k, next) ? mergeList(was, next, Array.isArray(disk) ? disk : []) : MAPS.has(k) && plain(next) ? mergeMap(was, next, plain(disk) ? disk : {}) : next;

/** box: the browser's storage. store: the object the page reads, always the same one. keep(part) changes some of it. */
export function shelf(box, name, tell = () => {}) {
  const read = () => { try { const v = JSON.parse(box.getItem(name)); return plain(v) ? v : {}; } catch { return {}; } }, store = read(); let seen = structuredClone(store), ok = true;
  const write = v => { try { box.setItem(name, JSON.stringify(v)); return true; } catch { return false; } };
  function keep(part) {
    const disk = ok ? read() : { ...read() }, next = { ...disk }; for (const k of Object.keys(ok ? part : { ...part, ...store })) { const mine = k in part ? part[k] : store[k]; if (mine === undefined) delete next[k]; else next[k] = merge(k, seen[k], mine, disk[k]); }
    const done = write(next); if (done) { for (const k of Object.keys(store)) if (!(k in next)) delete store[k]; Object.assign(store, next); seen = structuredClone(next); } else Object.assign(store, part);      // not saved: this window still has it, and tries again with the next change
    if (done !== ok) { ok = done; tell(ok); } return done;
  }
  /** Another window wrote something. Whatever this one could not save yet stays on top. */
  const heard = () => { if (!ok) return; const v = read(); for (const k of Object.keys(store)) if (!(k in v)) delete store[k]; Object.assign(store, v); seen = structuredClone(v); };
  return { store, keep, heard, safe: () => ok };
}

// ---- Bringing a copy back ----  Only what can be read is taken, so that one bad song cannot close the shelf it stands on.
const chord = c => plain(c) && Number.isFinite(c.root) && typeof c.q === 'string';
export const isSong = f => plain(f) && typeof f.title === 'string' && plain(f.key) && typeof f.key.tonic === 'string' && Array.isArray(f.sections) && f.sections.length > 0 && f.sections.every(s => plain(s) && (typeof s.roman === 'string' || Array.isArray(s.chords) && s.chords.length > 0 && s.chords.every(b => Array.isArray(b) ? b.length > 0 && b.every(chord) : chord(b))));
export const isTrack = f => plain(f) && plain(f.page) && typeof f.text === 'string' && typeof f.style === 'string' && Number.isFinite(f.bpm);
const GOOD = { mine: x => plain(x) && x.id != null && isSong(x.form), over: x => plain(x) && /^over:/.test(x.id) && isTrack(x.form), pins: x => plain(x) && typeof x.k === 'string' && x.id != null && typeof x.name === 'string', favs: x => typeof x === 'string' }, WORK = ['mine', 'over', 'pins', 'favs', 'drafts', 'drills'];
/** Your work is added to what is here. How you like the page set comes from the file. Returns what to keep, and how much could not be read. */
export function bring(store, data) {
  if (!plain(data)) throw new Error('not a copy'); const part = {}; let bad = 0, added = 0;
  for (const k of ['mine', 'over', 'pins', 'favs']) { if (!Array.isArray(data[k])) continue; const good = data[k].filter(x => GOOD[k](x) || (bad++, false)), have = new Set((store[k] || []).map(nameOf)), fresh = good.filter(x => !have.has(nameOf(x))); if (fresh.length) { part[k] = [...(store[k] || []), ...fresh]; added += fresh.length; } }
  for (const k of ['drafts', 'drills']) if (plain(data[k])) { const good = Object.entries(data[k]).filter(([id, v]) => plain(v) && (k !== 'drafts' || isSong(v.form)) || (bad++, false)).filter(([id]) => !(id in (store[k] || {}))); if (good.length) { part[k] = { ...store[k], ...Object.fromEntries(good) }; added += good.length; } }
  const LIKE = { count: 'boolean', around: 'string', ahead: 'string', way: 'string', far: 'string', style: 'string', newband: 'boolean', rounds: 'object', climb: 'object', metro: 'object', desk: 'object', input: 'object', fact: 'object' }; for (const [k, t] of Object.entries(LIKE)) if (typeof data[k] === t && data[k] !== null && !Array.isArray(data[k])) part[k] = data[k];
  if (!added && !Object.keys(part).length && !WORK.some(k => k in data)) throw new Error('not a copy'); return { part, bad, added };
}
