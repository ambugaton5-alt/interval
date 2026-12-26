import { isSong, isTrack, songIssue, trackIssue } from './saved-form.js';
export { isSong, isTrack };
// What the page remembers, and how it is written down. Two windows can be open at once, so nothing is written whole: a change is worked out against what this window last read, and only that change goes onto what is on the disk now.
// Pure apart from the storage it is handed. keep() says whether the disk took it, and the page tells the player when it did not.
const plain = v => !!v && typeof v === 'object' && !Array.isArray(v), same = (a, b) => JSON.stringify(a) === JSON.stringify(b), idOf = x => plain(x) ? x.id != null ? (x.k ? x.k + ':' : '') + x.id : null : null;
// Lists of songs and tracks are known by id, lists of names by the name itself. Anything else is one value, and the last one written stands.
const LISTS = new Set(['mine', 'over', 'pins', 'favs']), MAPS = new Set(['drafts', 'drills']);
const keyed = (k, v) => Array.isArray(v) && LISTS.has(k), nameOf = x => idOf(x) ?? JSON.stringify(x);
/** The disk's list with this window's changes to it: what it added first, what it changed in place, and without what it took away. */
export function mergeList(was = [], next = [], disk = [], key = nameOf) {
  const w = new Map(was.map(x => [key(x), x])), n = new Map(next.map(x => [key(x), x])), on = new Set(disk.map(key)), out = disk.filter(x => { const k = key(x); return n.has(k) || !w.has(k); }).map(x => { const k = key(x), mine = n.get(k); return mine !== undefined && !same(mine, w.get(k)) ? mine : x; });
  const fresh = next.filter(x => { const k = key(x); return !on.has(k) && (!w.has(k) || !same(x, w.get(k))); }); return [...fresh, ...out];
}
export function mergeMap(was = {}, next = {}, disk = {}) { const out = { ...disk }; for (const k of new Set([...Object.keys(was), ...Object.keys(next)])) if (!same(was[k], next[k])) { if (next[k] === undefined) delete out[k]; else out[k] = next[k]; } return out; }
// The two ends identify a loop. Speed and review dates can change independently in each window.
export function spotKey(s) {
  const p = s?.passage;
  return JSON.stringify([s?.id, p?.section, p?.a, p?.b, s?.at, s?.size, s?.win?.a, s?.win?.z, s?.tonic]);
}
function mergeSpots(was, next, disk) {
  return mergeList(Array.isArray(was) ? was : [], next, Array.isArray(disk) ? disk : [], spotKey)
    .sort((a, b) => (b?.met || 0) - (a?.met || 0)).slice(0, 24);
}
const merge = (k, was, next, disk) => k === 'spots' && Array.isArray(next) ? mergeSpots(was, next, disk) : keyed(k, next) ? mergeList(was, next, Array.isArray(disk) ? disk : []) : MAPS.has(k) && plain(next) ? mergeMap(was, next, plain(disk) ? disk : {}) : next;

// Only the wrapper identifies a take. The band's form, including the title, survives byte for byte.
const songsIn = v => new Map([...Object.entries(v.drafts || {}), ...(Array.isArray(v.mine) ? v.mine : []).filter(plain).map(x => ['me:' + x.id, x]), ...(v.over || []).filter(plain).map(x => [x.id, x])]);
function keepTake(mine, original, item) {
  if (mine.some(x => x?.takeOf === original && same(x.form, item.form))) return false;
  let take = 2;
  while (mine.some(x => x?.id === original + '~' + take)) take++;
  mine.push({ ...item, ...(/^over:/.test(original) ? { kept: true } : {}), id: original + '~' + take, takeOf: original, take });
  return true;
}

// The stage shares one shelf with its editors. Keep unreadable bytes on disk
// and expose only the readable neighbours to the page in this window.
const warnings = new WeakMap();
export const shelfWarning = store => warnings.get(store);
function inspect(v) {
  const problems = [];
  for (const k of ['mine', 'over', 'pins', 'favs', 'recent']) {
    if (!(k in v)) continue;
    if (!Array.isArray(v[k])) { delete v[k]; problems.push('Unreadable list.'); continue; }
    const seen = new Set();
    v[k] = v[k].filter(x => {
      const why = issue(k === 'recent' ? 'favs' : k, x);
      if (why) { problems.push(why); return false; }
      if (k === 'mine' || k === 'over') {
        if (seen.has(x.id)) { problems.push('Duplicate song ID.'); return false; }
        seen.add(x.id);
      }
      return true;
    });
  }
  for (const k of ['drafts','revisions']) {
    if (!(k in v)) continue;
    if (!plain(v[k])) { delete v[k]; problems.push('Unreadable collection.'); continue; }
    for (const [id, x] of Object.entries(v[k])) {
      const why = !validId(id) || !plain(x) ? 'Missing entry.' : k === 'drafts' && songIssue(x.form);
      if (why) { delete v[k][id]; problems.push(why); }
    }
  }
  return problems;
}

/** box: the browser's storage. store: the object the page reads, always the same one. keep(part) changes some of it. */
export function shelf(box, name, tell = () => {}) {
  // A missing shelf can be created. An unreadable shelf must survive
  // automatic writes, including the one that remembers the open song.
  const stage = name === 'interval-stage', store = {};
  // The page remembers its last position even during playback. Keep these
  // frequent writes separate so they cannot rewrite a chart or race an edit.
  const place = name + ':place', navigation = ['song', 'key', 'recent', 'desk', 'playPlace'];
  const position = v => Object.fromEntries(navigation.filter(k => Object.hasOwn(v, k)).map(k => [k, v[k]]));
  let blocked = false, retryPlace = false;
  function block(message) {
    blocked = true;
    warnings.set(store, message + ' The original is untouched. Save changes to a file.');
  }
  function read() {
    if (blocked) return null;
    try {
      const raw = box.getItem(name);
      const v = raw === null ? {} : JSON.parse(raw);
      if (!plain(v) || Object.hasOwn(v, '__proto__')) throw Error();
      if (stage) {
        const problems = inspect(v);
        if (problems.length) block(problems[0]);
        // A lost cursor should never hide a readable library.
        try {
          const last = JSON.parse(box.getItem(place));
          if (plain(last) && !inspect(last).length) Object.assign(v, position(last));
        } catch { /* Fall back to the last position saved with an edit. */ }
      } else if (('mine' in v && !Array.isArray(v.mine)) || ('over' in v && !Array.isArray(v.over))
          || ('drafts' in v && !plain(v.drafts))) throw Error();
      return v;
    } catch {
      block('The saved library could not be read.');
      return null;
    }
  }
  Object.assign(store, read());
  let seen = structuredClone(store), ok = !blocked;
  // A storage event refreshes the shelf, but the open editor still holds the chart it opened.
  const opened = songsIn(seen), pending = new Map();
  const write = (key, v) => { try { box.setItem(key, JSON.stringify(v)); return true; } catch { return false; } };
  function refresh(v) {
    for (const k of Object.keys(store)) if (!(k in v)) delete store[k];
    Object.assign(store, v); seen = structuredClone(v);
  }
  function keep(part) {
    if (stage && (ok || retryPlace) && Object.keys(part).every(k => navigation.includes(k))) {
      if (ok && !Object.keys(part).length) return true;
      if ('song' in part) opened.set(part.song, songsIn(seen).get(part.song));
      Object.assign(store, part);
      const last = position(store);
      retryPlace = !write(place, last);
      if (!retryPlace) Object.assign(seen, structuredClone(last));
      if (ok === retryPlace) { ok = !retryPlace; tell(ok); }
      return ok;
    }
    const disk = read();
    if (!disk || blocked) {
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
    // Distinguish two writes from the very same snapshot even if they
    // touched completely different rows. One receipt per shelf, no history.
    if (stage) next.shelfRevision = { key: crypto.randomUUID(), from: disk.shelfRevision?.key ?? null };
    retryPlace = false;
    const moving = stage && Object.keys(input).some(k => navigation.includes(k));
    const done = (!moving || write(place, position(next))) && write(name, next);
    if (done) {
      refresh(next);
      for (const [id, edit] of edits) {
        if (!edit) { pending.delete(id); opened.delete(id); continue; }
        const local = structuredClone(edit.local);
        opened.set(id, local);
        if (edit.revision) pending.set(id, { local, revision: edit.revision, shelf: next.shelfRevision });
      }
    } else Object.assign(store, part);      // keep the unsaved edit here and retry it with the next change
    if (done !== ok) { ok = done; tell(ok); } return done;
  }
  // Two processes can both read the old value before either writes. Sibling revisions
  // share a parent. Recover the displaced version on the browser's storage event.
  function heard() {
    if (!ok) return;
    const v = read();
    if (!v || blocked) { ok = false; tell(false); return; }
    const part = {}, rows = songsIn(v);
    refresh(v);
    for (const [id, { local, revision, shelf }] of pending) {
      const other = v.revisions?.[id];
      if (other?.key === revision.key) continue;
      pending.delete(id);
      if (same(rows.get(id)?.form, local.form)) continue;
      const overlap = shelf && v.shelfRevision?.from === shelf.from && v.shelfRevision.key !== shelf.key;
      const list = id.startsWith('over:') ? 'over' : 'mine';
      if (overlap && (other?.key ?? null) === revision.from) {
        // The other writer didn't see this change at all. Replay it by
        // its original id. A later deliberate deletion has a different parent.
        opened.set(id, rows.get(id));
        if (!local.id) (part.drafts ??= { ...v.drafts })[id] = local;
        else part[list] = [local, ...(part[list] || v[list] || []).filter(x => x.id !== local.id)];
      } else if (other?.from === revision.from) {
        const takes = part[list] ?? [...(v[list] || [])];
        if (keepTake(takes, id, local)) part[list] = takes;
      }
    }
    if (Object.keys(part).length) keep(part);
  }
  return { store, keep, heard, safe: () => ok, unreadable: () => blocked };
}

// ---- Bringing a copy back ----  Only what can be read is taken, so that one bad song cannot close the shelf it stands on.
const WORK = ['mine', 'over', 'pins', 'favs', 'drafts', 'drills'];
const validId = id => typeof id === 'string' && id.trim() && !Object.hasOwn(Object.prototype, id);
function issue(k, x) {
  if (k === 'favs') return typeof x === 'string' ? null : 'Missing favorite.';
  if (!plain(x)) return 'Missing entry.';
  if (k === 'pins') return typeof x.k === 'string' && x.id != null && typeof x.name === 'string' ? null : 'Missing pin.';
  if (!validId(x.id)) return 'Missing song ID.';
  if (k === 'over') return /^over:.+/.test(x.id) ? trackIssue(x.form) : 'Missing track ID.';
  return songIssue(x.form);
}
/** Your work is added to what is here. How you like the page set comes from the file. Returns what to keep, and how much could not be read. */
export function bring(store, data) {
  if (!plain(data)) throw new Error('not a copy'); const part = {}, reasons = [];
  let added = 0, skipped = 0;
  const mine = [...(store.mine || [])];
  const recover = (id, old, x) => {
    if (!same(old.form, x.form) && keepTake(mine, id, x)) added++;
    else skipped++;
  };
  for (const k of ['mine', 'over', 'pins', 'favs']) {
    if (!Array.isArray(data[k])) { if (k in data) reasons.push('Unreadable collection.'); continue; }
    const list = k === 'mine' ? mine : [...(store[k] || [])];
    for (const x of data[k]) {
      const problem = issue(k, x);
      if (problem) { reasons.push(problem); continue; }
      const old = list.find(y => nameOf(y) === nameOf(x));
      if (old === undefined) { list.push(x); added++; }
      else if (k === 'mine') recover('me:' + x.id, old, x);
      else if (k === 'over' && !same(old.form, x.form) && keepTake(list, x.id, x)) added++;
      else skipped++;
    }
    if (list.length !== (store[k] || []).length) part[k] = list;
  }
  for (const k of ['drafts', 'drills']) {
    if (!plain(data[k])) { if (k in data) reasons.push('Unreadable collection.'); continue; }
    for (const [id, v] of Object.entries(data[k])) {
      if (!validId(id) || !plain(v)) { reasons.push('Missing entry.'); continue; }
      const problem = k === 'drafts' && songIssue(v.form);
      if (problem) { reasons.push(problem); continue; }
      if (!(id in (store[k] || {}))) { (part[k] ??= { ...store[k] })[id] = v; added++; }
      else if (k === 'drafts' && Object.hasOwn(store[k] || {}, id)) recover(id, store[k][id], v);
      else skipped++;
    }
  }
  if (mine.length !== (store.mine || []).length) part.mine = mine;
  const LIKE = { count: 'boolean', around: 'string', ahead: 'string', way: 'string', far: 'string', style: 'string', newband: 'boolean', rounds: 'object', climb: 'object', metro: 'object', desk: 'object', input: 'object', fact: 'object' }; for (const [k, t] of Object.entries(LIKE)) if (typeof data[k] === t && data[k] !== null && !Array.isArray(data[k])) part[k] = data[k];
  if (!added && !Object.keys(part).length && !WORK.some(k => k in data)) throw new Error('not a copy');
  return { part, bad: reasons.length, reasons, added, skipped };
}
