import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

const read = path => readFileSync(new URL('../src/page/' + path, import.meta.url), 'utf8');
const source = read('band/ORDER.txt').trim().split(/\r?\n/).map(f => read('band/' + f)).join('\n');
const store = read('blocks/00-iv-store.js');
const bandKey = 'interval.band.v1';
const bad = { code: 'unsupported-bar', message: /Section 2, bar 3/ };

function boot(data = new Map(), locks) {
  const localStorage = {
    get length() { return data.size; },
    key: i => [...data.keys()][i], getItem: k => data.get(k) ?? null,
    setItem: (k, v) => data.set(k, v), removeItem: k => data.delete(k),
  };
  const w = { localStorage, navigator:{locks}, location: { host: 'localhost' }, structuredClone, performance, crypto, URL, Blob,
    addEventListener() {}, setTimeout() {}, clearTimeout() {} };
  w.window = w;
  vm.runInNewContext(store, w);
  vm.runInNewContext(source, w);
  const B = w.IntervalBand;
  const s = B.mods.songs.blankSong();
  const sec = roman => B.mods.songs.section('Verse', roman, 3, 3);
  s.sections = [sec('I IV V'), sec('I V ii7,V7/7')];
  const draft = structuredClone(s);
  draft.sections[1].chords[2].push({ root: 0, q: 'maj' });
  return { B, S: w.IntervalStore, s, draft, data };
}

test('a second tab cannot retarget edits or overwrite a newer version', () => {
  const a = boot();
  a.B.saveSong('a', {...a.s,title:'A'});
  a.B.saveSong('b', {...a.s,title:'B'});
  a.B.useSong('a');
  const b = boot(a.data).B;
  b.useSong('b');
  a.B.setPlayer('gtr',{on:false});
  assert.equal(a.B.songId,'a');
  b.saveSong('a',{...a.s,title:'newer'});
  assert.equal(a.B.saveSong('a',{...a.s,title:'mine'}),false);
  assert.equal(a.B.songs.a.title,'mine');
  assert.equal(a.B.unsavedSong.conflict,true);
  assert.equal(boot(a.data).B.songs.a.title,'newer');
  assert.equal(boot(a.data).B.songs.b.title,'B');
  const copy = a.B.rescueSong('a');
  const reopened = boot(a.data).B;
  assert.equal(reopened.songs.a.title, 'newer');
  assert.equal(reopened.songs[copy].title, 'mine copy');
  assert.equal(a.B.unsavedSong,null);
});

test('refused song writes survive mixer changes and retry without polluting a backup', () => {
  const {B,S,s,data} = boot();
  B.saveSong('a',{...s,title:'before'});
  B.useSong('a');
  data.set = function(k,v){ if(k===bandKey) throw Error('refused'); return Map.prototype.set.call(this,k,v) };
  assert.equal(B.saveSong('a',{...s,title:'draft'}),false);
  B.setPlayer('gtr',{on:false});
  assert.equal(B.songs.a.title,'draft');
  assert.equal(JSON.parse(S.exportAll().keys[bandKey]).songs.a.title,'before');
  assert.equal(B.deleteSong('a'),false);
  assert.equal(B.songs.a.title,'draft');
  delete data.set;
  assert.equal(B.saveSong('a',B.songs.a),true);
  assert.equal(B.unsavedSong,null);
  assert.equal(boot(data).B.songs.a.title,'draft');
});

test('concurrent commits serialize and the losing edit survives restart outside backups',async()=>{
  const data=new Map(),locks=navigator.locks;
  assert.ok(locks);
  const {B:a,s}=boot(data,locks);
  a.saveSong('a',s,true);
  await a.settled();
  const {B:b,S}=boot(data,locks);
  a.saveSong('a',{...s,title:'first'});
  b.saveSong('a',{...s,title:'second'});
  assert.deepEqual(await Promise.all([a.settled(),b.settled()]),[true,false]);
  assert.equal(b.unsavedSong.conflict,true);
  assert.equal(b.unsavedSong.recoverable,true);
  assert.equal(S.exportText().includes('second'),false);
  const recovered=boot(data,locks).B;
  assert.equal(recovered.songs.a.title,'first');
  assert.equal(recovered.unsavedSong.song.title,'second');
  const copy=await recovered.commitDraft(recovered.unsavedSong);
  assert.equal(boot(data).B.songs[copy].title,'second copy');
  assert.equal(S.recoveryKeys().length,0);
});

test('a new loop inherits Space and retains its own edits after the default changes', () => {
  const { B, data } = boot();
  B.setPrefs({room:0});
  const id = B.newSong('loop',{bars:['I','V','vi','IV'],one:true});
  assert.equal(B.songs[id].room,0);
  B.setPrefs({room:0.14});
  assert.equal(B.buildSong(B.songs[id],{}).room,0.14);
  B.saveSong(id,{...B.songs[id],room:0.21});
  B.setPrefs({room:0.42},{restoring:true});
  const fresh = boot(data).B;
  assert.equal(fresh.prefs.room,0.42);
  assert.equal(fresh.buildSong(fresh.songs[id],{}).room,0.21);
});

test('replacing an untouched preset cannot prune a newer edit from another tab', () => {
  const { B, data, s } = boot();
  B.saveSong('a',{...s,preset:'start'});
  B.useSong('a');
  const other = boot(data).B;
  other.saveSong('a',{...other.songs.a,edited:true,title:'Kept'});
  B.newSong('loop',{bars:['I','V'],one:true});
  assert.equal(B.deleteSong('a',{unusedPreset:true}),false);
  assert.equal(boot(data).B.songs.a.title,'Kept');
});

test('all starting templates and Library progressions fit the editor', t => {
  const { B } = boot();
  const templates = B.mods.songs.TEMPLATES;
  const { progressions } = JSON.parse(read('../band/progressions.json'));
  for (const preset of templates) assert.equal(B.barIssue(preset.make()), null, preset.id);
  for (const p of progressions) assert.equal(B.barIssue({ sections: [p] }), null, p.id);
  t.diagnostic(`${templates.length} templates and ${progressions.length} progressions`);
});

test('a third change cannot be truncated on any arrangement or playback path', async () => {
  const { B, s, draft } = boot();
  const { songBars, arrange } = B.mods.arranger;
  const original = structuredClone(draft);
  const valid = B.buildSong(s, {});
  const final = songBars(valid).bars.at(-1);
  assert.equal(final.segs.length, 2);
  assert.equal(final.segs[1].bass, 11);
  assert.equal(arrange(valid).marks.length, 7);
  for (const run of [() => songBars(draft), () => arrange(draft, { only: 0 }),
    () => B.buildSong(draft, {}), () => B.transport.update(draft)]) assert.throws(run, bad);
  for (const run of [() => B.playSong({ song: draft }), () => B.previewTrack({ song: draft }),
    () => B.renderSong(draft, {}), () => B.exportWav(draft, {}), () => B.exportMidi(draft, {}),
    () => B.transport.play(draft)]) await assert.rejects(run, bad);
  assert.equal(B.current(), null);
  assert.equal(B.isLoading(), false);
  assert.deepEqual(draft, original);
});

test('a rejected live edit cannot poison the next tempo change', async () => {
  const { B, s, draft } = boot();
  // Exercise the real edit and chart paths without an audio device or network.
  for (const k of Object.keys(B.prefs.players)) B.setPlayer(k, { on: false });
  B.mods.styles.ensureTurns = () => {};
  B.mods.styles.turnsReady = () => true;
  B.transport.unlock = () => {};
  B.transport.ensure = async () => {};
  B.transport.play = async () => {};
  await B.playSong({ song: s });
  assert.throws(() => B.updateLoop({ song: draft }), bad);
  B.updateLoop({ tempo: 101 });
  assert.equal(B.current().song.tempo, 101);
  assert.equal(B.current().song.sections[1].chords[2].length, 2);
  await B.playLoop({ bars: ['I','V/7,vi'], tonic: B.ivTonic('C') });
  assert.throws(() => B.updateLoop({ bars: ['I','V/7,vi,IV'] }), /bar 2/);
  B.updateLoop({ tempo: 103 });
  assert.equal(B.current().song.tempo, 103);
  assert.deepEqual(B.current().bars, ['I','V/7,vi']);
});

test('rejected edits leave the active song, stored data and new draft intact', () => {
  const { B, s, draft, data } = boot();
  B.saveSong('original', s);
  B.useSong('original');
  const saved = data.get(bandKey);
  assert.throws(() => B.saveSong('original', draft), bad);
  assert.throws(() => B.keepNewSong(draft), bad);
  assert.throws(() => B.setPrefs({ songs: { original: draft } }), bad);
  const bars = ['I', 'V/7,vi,IV'];
  assert.throws(() => B.newSong('loop', { bars }), /bar 2/);
  assert.throws(() => B.loopSong({ bars, tonic: B.ivTonic('C') }), /bar 2/);
  assert.throws(() => B.buildTrackV2Song({ sections: [{roman: bars.join(' ')}] }), /bar 2/);
  assert.equal(B.songId, 'original');
  assert.equal(B.songs.original.sections[1].chords[2].length, 2);
  assert.equal(draft.sections[1].chords[2].length, 3);
  assert.equal(data.get(bandKey), saved);
});

test('restore refuses a destructive import and an older local original remains exportable', () => {
  const { S, s, draft, data } = boot();
  const backup = song => ({ app: 'interval', format: 1, keys: { [bandKey]: JSON.stringify({ songs: { a: song }, songId: 'a' }) } });
  const incoming = backup(draft);
  const read = S.read(JSON.stringify(incoming));
  assert.equal(read.ok, false);
  assert.match(S.why(read.error), /Section 2, bar 3/);
  assert.equal(S.stage(incoming), false);
  assert.equal(data.size, 0);
  // Pending writes from an older build are rechecked before any existing key is moved.
  data.set(bandKey, backup(s).keys[bandKey]);
  data.set('interval.restore.pending', JSON.stringify(incoming));
  assert.equal(boot(data).S.result().ok, false);
  assert.equal(data.get(bandKey), backup(s).keys[bandKey]);
  data.set(bandKey, incoming.keys[bandKey]);
  const { B, S: loaded } = boot(data);
  assert.throws(() => B.saveSong('a', s), bad);
  assert.equal(loaded.exportAll().keys[bandKey], incoming.keys[bandKey]);
  assert.equal(loaded.stage(backup(s)), true);
  const restored = boot(data);
  assert.equal(restored.B.songs.a.sections[1].chords[2].length, 2);
  assert.equal(restored.S.undo(), true);
  assert.equal(boot(data).S.exportAll().keys[bandKey], incoming.keys[bandKey]);
});
