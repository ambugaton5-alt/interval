// node --test dev/render/face/saved-form.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { isSong, isTrack, songIssue, trackIssue } from './saved-form.js';
import engines from './tools/engines.cjs';

const make = () => ({
  title: 'Probe', key: { tonic: 'D♭', mode: 'major' }, meter: '4/4', tempo: 108, style: 'pop',
  band: { drums: { on: true, kit: 'studio' }, keys: { on: false, voice: 'pad' } },
  sections: [{ name: 'A', bars: 2, chords: [[{ root: 7, q: '7', bass: 11 }], [null]] }]
});
const track = () => ({
  v: 1, page: { scale: 'dorian' }, key: 'F# dorian', style: 'rock', text: '| F#m . B . | % |',
  meter: '4/4', bpm: 124, quiet: {}, sound: {}, locks: {}, controls: {}
});

function check(f, wanted, issue = songIssue, good = isSong) {
  const before = structuredClone(f);
  if (wanted) assert.match(issue(f), wanted);
  else assert.equal(issue(f), null);
  assert.equal(good(f), !wanted);
  assert.deepEqual(f, before);
}
const checkTrack = (f, wanted) => check(f, wanted, trackIssue, isTrack);

test('Unversioned and v1/v2 charts keep holds, section overrides, old sounds and extensions intact', () => {
  const f = make();
  check(f);
  f.v = 1;
  f.sections.push({ key: { tonic: 'F♯', mode: 'minor' }, tempo: 81, meter: '7/8',
    mute: { bass: true }, parts: { gtr: 'strum' }, bars: 4,
    chords: [null, [], [{ root: 0, q: 'min' }, null, { root: 1, q: 'maj7' }, null]] });
  check(f);
  f.v = 2;
  f.patterns = { beat: { steps: 16, bars: 1, lanes: { K: { s: 'X...x...X...x...', len: 12 } }, ext: {} } };
  f.sections[0].beat = 'beat';
  f.spare = { style: 'pop', sound: { keys: 'organ' } };
  f.extension = { unknown: [true, '♭', 42] };
  check(f);
});

test('All 28 qualities, a written 33rd bar, and either band', async () => {
  const { write } = await engines.load('write');
  const sections = write.typed('C '.repeat(32) + 'G7', 'C').sections;
  assert.equal(sections[0].bars, 33);
  const f = { ...make(), sections, next: { style: 'pop' } };
  const qualities = 'maj min 7 m7 maj7 9 m9 maj9 6 m6 69 13 add9 madd9 sus2 sus4 7sus4 5 dim dim7 aug aug7 m7b5 mmaj7 7b9 7#9 maj7s11 m11'.split(' ');
  for (const [i, q] of qualities.entries()) sections[0].chords[i][0] = { root: i % 12, q };
  check(f);
});

test('Refuse damaged charts before the band can substitute a default', () => {
  for (const [changes, wanted] of [
    [null, /song/i], [{ title: ' ' }, /title/i], [{ key: { tonic: 'H' } }, /key/i],
    [{ page: {} }, /track/i], [{ meter: {} }, /metre/i], [{ tempo: 0 }, /tempo/i],
    [{ sections: [] }, /section/i], [{ sections: [null] }, /section 1/i],
    [{ band: [] }, /band/i], [{ band: { gtr: { on: [] } } }, /band/i],
    [{ patterns: { x: { lanes: { K: null } } } }, /beat/i],
    [{ next: { controls: [] } }, /band/i], [{ spare: { style: 'no such style' } }, /style/i],
    [JSON.parse('{"band":{"__proto__":{"on":true}}}'), /band/i]
  ]) check(changes && { ...make(), ...changes }, wanted);
});

test('Refusals locate the section, bar and damaged field', () => {
  for (const [field, value, wanted] of [
    ['bars', 2.5, /bar/i], ['bars', 1e9, /bar/i], ['bars', undefined, /bar/i],
    ['key', { tonic: {} }, /key/i], ['name', {}, /name/i], ['meter', '2/0', /metre/i],
    ['mute', [], /mute/i], ['parts', { keys: {} }, /part/i], ['riff', { steps: 'x' }, /riff/i],
    ['chords', undefined, /chords/i], ['chords', [], /chords/i]
  ]) {
    const f = make();
    f.sections.push({ ...f.sections[0], [field]: value });
    check(f, /section 2/i);
    assert.match(songIssue(f), wanted);
  }
  for (const [cell, wanted] of [
    [{ root: 0, q: 'maj' }, /chord/i], [Array(5).fill(null), /four/i],
    [[{ root: 'G', q: '7' }], /root/i], [[{ root: 4, bass: {}, q: '7' }], /bass/i],
    [[{ root: 0, q: 'constructor' }], /quality/i], [[{ root: 0 }], /quality/i]
  ]) {
    const f = make();
    f.sections[0].chords[1] = cell;
    check(f, /section 1, bar 2/i);
    assert.match(songIssue(f), wanted);
  }
});

test('Scale tracks use the real maker, chart reader and editor', async () => {
  const { over } = await engines.load('over');
  checkTrack(track());
  for (const scale of Object.keys(over.MODE)) {
    const f = over.make({ tonic: 'Fs', scale, style: over.FIRST[scale], tempo: 126 });
    checkTrack(f);
    checkTrack(over.swap(f, 0, 0, 'F#5'));
  }
});

test('Reject malformed scale tracks, including damaged prior edits', () => {
  for (const [changes, wanted] of [
    [null, /track/i], [{ page: {} }, /scale/i], [{ page: { scale: 'unknown' } }, /scale/i],
    [{ page: { scale: 'major', road: {} } }, /scale/i], [{ style: 'constructor' }, /style/i],
    [{ style: 'no such style' }, /style/i], [{ key: 'N minor' }, /key/i],
    [{ text: '   ' }, /chart/i], [{ text: '| C | X |' }, /chart/i],
    [{ text: '| C x999999999 |' }, /repeat/i], [{ text: '| (999999999/4) C |' }, /metre/i],
    [{ meter: '0/4' }, /metre/i], [{ bpm: 301 }, /tempo/i],
    [{ controls: [] }, /band/i], [{ quiet: null }, /band/i], [{ sound: 2 }, /band/i],
    [{ edits: [null] }, /edit/i], [{ edits: [{ text: '| ??? |', bar: 0 }] }, /edit/i]
  ]) checkTrack(changes && { ...track(), ...changes }, wanted);
});

// Match the synchronous storage API the page hands to keep.js. Force
// another writer between getItem and setItem, not just before an edit.
function disk(seed) {
  const key = 'interval-stage', data = new Map([[key, JSON.stringify(seed, null, 2)]]);
  const box = {
    getItem: k => data.get(k) ?? null,
    setItem(k, text) {
      if (k === box.full) throw Error('quota');
      if (k === key && box.race) {
        const other = box.race;
        box.race = null;
        other();
      }
      data.set(k, text);
    }
  };
  return { key, box, data };
}

test('A damaged neighbour stays recoverable and cannot be overwritten by an edit', async () => {
  const { shelf, shelfWarning } = await import('./keep.js');
  const valid = { id: 'one', form: make() }, bad = { id: 'two', form: make() };
  bad.form.sections[0].chords[1] = [{ root: -1, q: '7' }];
  const { box, key } = disk({ mine: [bad, valid] });
  const raw = box.getItem(key), a = shelf(box, key);
  assert(a.unreadable());
  assert.match(shelfWarning(a.store), /section 1, bar 2.*root/i);
  assert.deepEqual(a.store.mine, [valid]);
  assert.equal(a.keep({ mine: [] }), false);
  assert.equal(box.getItem(key), raw);
});

test('Navigating, failed navigation and retry cannot rewrite a chart', async () => {
  const { shelf } = await import('./keep.js');
  const { box, key } = disk({ mine: [{ id: 'one', form: make() }] });
  const original = box.getItem(key), a = shelf(box, key);
  box.full = key + ':place';
  assert.equal(a.keep({ song: 'me:one' }), false);
  box.full = null;
  assert(a.keep({ desk: { volume: .2 } }));
  assert.equal(shelf(box, key).store.song, 'me:one');
  assert.equal(box.getItem(key), original);
});

test('A simultaneous save of another chart cannot erase a new song, a draft or a track', async () => {
  const { shelf } = await import('./keep.js');
  const { box, key } = disk({});
  const a = shelf(box, key), b = shelf(box, key);
  const one = { id: 'one', form: make() }, two = { id: 'two', form: { ...make(), tempo: 81 } };
  const three = { id: 'over:three', kept: true, form: track() };
  const drafts = { 'my:old': { form: { ...make(), tempo: 99 } } };
  box.race = () => assert(b.keep({ mine: [two], drafts, over: [three] }));
  assert(a.keep({ mine: [one] }));
  b.heard();
  a.heard();
  const fresh = shelf(box, key);
  assert.deepEqual(fresh.store.mine.sort((l,r) => l.id.localeCompare(r.id)), [one, two]);
  assert.deepEqual(fresh.store.drafts, drafts);
  assert.deepEqual(fresh.store.over, [three]);
  assert(fresh.keep({ mine: [one], drafts: {}, over: [] }));
  b.heard();
  a.heard();
  const left = shelf(box, key).store;
  assert.deepEqual([left.mine,left.drafts,left.over], [[one],{},[]], 'intentional deletes stay deleted');
});
