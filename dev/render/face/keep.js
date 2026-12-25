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

// Only the wrapper identifies a take. The band's form, including the title, survives byte for byte.
const songsIn = v => new Map([...Object.entries(v.drafts || {}), ...(Array.isArray(v.mine) ? v.mine : []).filter(plain).map(x => ['me:' + x.id, x]), ...(v.over || []).filter(plain).map(x => [x.id, x])]);
function keepTake(mine, original, item) {
  if (mine.some(x => x?.takeOf === original && same(x.form, item.form))) return false;
  let take = 2;
  while (mine.some(x => x?.id === original + '~' + take)) take++;
  mine.push({ ...item, ...(/^over:/.test(original) ? { kept: true } : {}), id: original + '~' + take, takeOf: original, take });
  return true;
}

/** box: the browser's storage. store: the object the page reads, always the same one. keep(part) changes some of it. */
export function shelf(box, name, tell = () => {}) {
  // A missing shelf can be created. An unreadable shelf must survive
  // automatic writes, including the one that remembers the open song.
  let blocked = false;
  function read() {
    if (blocked) return null;
    try {
      const raw = box.getItem(name);
      if (raw === null) return {};
      const v = JSON.parse(raw);
      if (plain(v) && (!('mine' in v) || Array.isArray(v.mine))
          && (!('drafts' in v) || plain(v.drafts)) && (!('over' in v) || Array.isArray(v.over))) return v;
    } catch {}
    blocked = true;
    return null;
  }
  const store = read() ?? {};
  let seen = structuredClone(store), ok = !blocked;
  // A storage event refreshes the shelf, but the open editor still holds the chart it opened.
  const opened = songsIn(seen), pending = new Map();
  const write = v => { try { box.setItem(name, JSON.stringify(v)); return true; } catch { return false; } };
  function refresh(v) {
    for (const k of Object.keys(store)) if (!(k in v)) delete store[k];
    Object.assign(store, v); seen = structuredClone(v);
  }
  function keep(part) {
    const disk = read();
    if (!disk) {
      Object.assign(store, part);
      if (ok) { ok = false; tell(false); }
      return false;
    }
    const next = { ...disk }, input = ok ? part : { ...store, ...part };
    for (const [k, mine] of Object.entries(input)) {
      if (k === 'revisions') continue;
      if (mine === undefined) delete next[k];
      else next[k] = merge(k, seen[k], mine, disk[k]);
    }
    if ('song' in part) opened.set(part.song, songsIn(seen).get(part.song));
    const edits = new Map();
    if ('mine' in input || 'drafts' in input || 'over' in input) {
      const before = songsIn(seen), latest = songsIn(disk), after = songsIn(next);
      for (const id of new Set([...latest.keys(), ...after.keys()])) {
        const old = latest.get(id), local = after.get(id);
        // The merge retains the disk object for untouched rows. A local edit can
        // also arrive at the same chart independently. Advance its base once.
        if (local === old) continue;
        if (same(local?.form, old?.form)) { if (local) edits.set(id, { local }); continue; }
        const was = (opened.has(id) ? opened : before).get(id)?.form;
        if (old?.form && !same(was, old.form)) keepTake(next[/^over:/.test(id) ? 'over' : 'mine'] ??= [], id, old);
        if (next.revisions === disk.revisions) next.revisions = { ...disk.revisions };
        if (local) {
          const revision = { key: crypto.randomUUID(), from: disk.revisions?.[id]?.key ?? null };
          next.revisions[id] = revision;
          edits.set(id, { local, revision });
        } else {
          delete next.revisions[id];
          edits.set(id, null);
        }
      }
    }
    const done = write(next);
    if (done) {
      refresh(next);
      for (const [id, edit] of edits) {
        if (!edit) { pending.delete(id); opened.delete(id); continue; }
        const local = structuredClone(edit.local);
        opened.set(id, local);
        if (edit.revision) pending.set(id, { local, revision: edit.revision });
      }
    } else Object.assign(store, part);      // keep the unsaved edit here and retry it with the next change
    if (done !== ok) { ok = done; tell(ok); } return done;
  }
  // Two processes can both read the old value before either writes. Sibling revisions
  // share a parent. Recover the displaced version on the browser's storage event.
  function heard() {
    if (!ok) return;
    const v = read();
    if (!v) { ok = false; tell(false); return; }
    const mine = [...(v.mine || [])], over = [...(v.over || [])], rows = songsIn(v);
    refresh(v);
    for (const [id, { local, revision }] of pending) {
      const other = v.revisions?.[id];
      if (other?.key === revision.key) continue;
      pending.delete(id);
      if (other?.from === revision.from && !same(rows.get(id)?.form, local.form)) keepTake(/^over:/.test(id) ? over : mine, id, local);
    }
    const part = {};
    if (mine.length !== (v.mine || []).length) part.mine = mine;
    if (over.length !== (v.over || []).length) part.over = over;
    if (part.mine || part.over) keep(part);
  }
  return { store, keep, heard, safe: () => ok, unreadable: () => blocked };
}

// ---- Bringing a copy back ----  Only what can be read is taken, so that one bad song cannot close the shelf it stands on.
const chord = c => plain(c) && Number.isInteger(c.root) && (c.bass == null || Number.isInteger(c.bass)) && typeof c.q === 'string' && !!c.q;
// This shelf takes expanded band forms. A null slot holds the previous
// chord. A Roman catalogue row must go through buildTrackV2Song first.
const bar = b => b === null || (Array.isArray(b) && b.length <= 4 && b.every(c => c === null || chord(c)));
const section = s => plain(s) && Number.isInteger(s.bars) && s.bars >= 1
  && Array.isArray(s.chords) && s.chords.length > 0 && s.chords.length <= s.bars && s.bars <= Math.max(32, s.chords.length) && s.chords.every(bar);
export const isSong = f => plain(f) && typeof f.title === 'string' && plain(f.key)
  && (f.meter == null || typeof f.meter === 'string') && typeof f.key.tonic === 'string' && !!f.key.tonic.trim() && Array.isArray(f.sections) && f.sections.length > 0 && f.sections.every(section);
export const isTrack = f => plain(f) && plain(f.page) && typeof f.page.scale === 'string' && !!f.page.scale
  && typeof f.key === 'string' && !!f.key && typeof f.text === 'string' && !!f.text.trim() && typeof f.style === 'string' && Number.isFinite(f.bpm);
const GOOD = { mine: x => plain(x) && x.id != null && isSong(x.form), over: x => plain(x) && /^over:/.test(x.id) && isTrack(x.form), pins: x => plain(x) && typeof x.k === 'string' && x.id != null && typeof x.name === 'string', favs: x => typeof x === 'string' }, WORK = ['mine', 'over', 'pins', 'favs', 'drafts', 'drills'];
/** Your work is added to what is here. How you like the page set comes from the file. Returns what to keep, and how much could not be read. */
export function bring(store, data) {
  if (!plain(data)) throw new Error('not a copy'); const part = {}; let bad = 0, added = 0, skipped = 0;
  const mine = [...(store.mine || [])];
  const recover = (id, old, x) => {
    if (!same(old.form, x.form) && keepTake(mine, id, x)) added++;
    else skipped++;
  };
  for (const k of ['mine', 'over', 'pins', 'favs']) {
    if (!Array.isArray(data[k])) { if (k in data) bad++; continue; }
    const list = k === 'mine' ? mine : [...(store[k] || [])];
    for (const x of data[k]) {
      if (!GOOD[k](x)) { bad++; continue; }
      const old = list.find(y => nameOf(y) === nameOf(x));
      if (old === undefined) { list.push(x); added++; }
      else if (k === 'mine') recover('me:' + x.id, old, x);
      else if (k === 'over' && !same(old.form, x.form) && keepTake(list, x.id, x)) added++;
      else skipped++;
    }
    if (list.length !== (store[k] || []).length) part[k] = list;
  }
  for (const k of ['drafts', 'drills']) {
    if (!plain(data[k])) { if (k in data) bad++; continue; }
    for (const [id, v] of Object.entries(data[k])) {
      if (!plain(v) || k === 'drafts' && !isSong(v.form)) { bad++; continue; }
      if (!(id in (store[k] || {}))) { (part[k] ??= { ...store[k] })[id] = v; added++; }
      else if (k === 'drafts' && Object.hasOwn(store[k] || {}, id)) recover(id, store[k][id], v);
      else skipped++;
    }
  }
  if (mine.length !== (store.mine || []).length) part.mine = mine;
  const LIKE = { count: 'boolean', around: 'string', ahead: 'string', way: 'string', far: 'string', style: 'string', newband: 'boolean', rounds: 'object', climb: 'object', metro: 'object', desk: 'object', input: 'object', fact: 'object' }; for (const [k, t] of Object.entries(LIKE)) if (typeof data[k] === t && data[k] !== null && !Array.isArray(data[k])) part[k] = data[k];
  if (!added && !Object.keys(part).length && !WORK.some(k => k in data)) throw new Error('not a copy'); return { part, bad, added, skipped };
}
