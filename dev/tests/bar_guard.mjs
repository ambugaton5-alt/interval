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
  draft.sections[1].chords[2].push({ root: 0, q: 'maj' }, { root: 5, q: 'maj' }, { root: 7, q: '7' });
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

test('a fifth change cannot be truncated on any arrangement or playback path', async () => {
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
  assert.throws(() => B.updateLoop({ bars: ['I','V/7,vi,IV,ii,V'] }), /bar 2/);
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
  const bars = ['I', 'V/7,vi,IV,ii,V'];
  assert.throws(() => B.newSong('loop', { bars }), /bar 2/);
  assert.throws(() => B.loopSong({ bars, tonic: B.ivTonic('C') }), /bar 2/);
  assert.throws(() => B.buildTrackV2Song({ sections: [{roman: bars.join(' ')}] }), /bar 2/);
  assert.equal(B.songId, 'original');
  assert.equal(B.songs.original.sections[1].chords[2].length, 2);
  assert.equal(draft.sections[1].chords[2].length, 5);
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

test('3- and 4-chord bars arrange, mark, and restore cleanly without truncation', () => {
  const { B, S, s } = boot();
  const quad = structuredClone(s);
  quad.tempo = 120;
  quad.meter = '4/4';
  quad.sections = [B.mods.songs.section('A', 'I ii7,V7,iii7,VI7', 2, 3)];
  assert.equal(B.barIssue(quad), null);
  const arr = B.mods.arranger.arrange(B.buildSong(quad, {}));
  assert.equal(arr.marks.length, 5); // bar 1 (1 chord) + bar 2 (4 chords)
  const bar2Marks = arr.marks.filter((m) => m.bar === 1);
  assert.deepEqual([...bar2Marks.map((m) => +m.t.toFixed(2))], [2.0, 2.5, 3.0, 3.5]);
  const backup = { app: 'interval', format: 1, keys: { [bandKey]: JSON.stringify({ songs: { a: quad }, songId: 'a' }) } };
  assert.equal(S.read(JSON.stringify(backup)).ok, true);
});

test('per-section tempo, meter, and key overrides arrange with accurate timings and transposed marks', () => {
  const { B, s } = boot();
  const song = structuredClone(s);
  song.tempo = 120;
  song.meter = '4/4';
  song.key = { tonic: 'C', mode: 'major' };
  const s1 = B.mods.songs.section('Verse', 'I V', 2, 3);
  const s2 = { ...B.mods.songs.section('Chorus', 'I IV', 2, 4), tempo: 90, meter: '3/4', key: { tonic: 'E♭', mode: 'major' } };
  song.sections = [s1, s2];
  const built = B.buildSong(song, {});
  const arr = B.mods.arranger.arrange(built);
  // Section 1: 2 bars of 4/4 at 120 bpm = 4.0s; Section 2: 2 bars of 3/4 at 90 bpm = 2 * 2.0s = 4.0s -> 8.0s total
  assert.equal(+arr.length.toFixed(3), 8.0);
  const sec2Marks = arr.marks.filter((m) => m.si === 1);
  assert.equal(sec2Marks.length, 2);
  assert.deepEqual([...sec2Marks.map((m) => +m.t.toFixed(2))], [4.0, 6.0]);
  assert.match(sec2Marks[0].name, /^E♭/);
  assert.match(sec2Marks[1].name, /^A♭/);
});

test('melodic instrument PCM LRU cache stays capped at INST_KEEP and drops inactive voices', async () => {
  const { B } = boot();
  const dropped = [];
  B.mods.styles.ensureTurns = () => Promise.resolve();
  B.transport.postInst = async () => true;
  B.transport.post = (m) => { if (m?.type === 'dropInst') dropped.push(m.id); };

  const configs = [
    { keys: { on: true, voice: 'piano' }, gtr: { on: true, voice: 'acoustic' }, bass: { on: true, voice: 'finger' }, drums: { on: false } },
    { keys: { on: true, voice: 'ep' }, gtr: { on: true, voice: 'nylon' }, bass: { on: false }, drums: { on: false } },
    { keys: { on: true, voice: 'strings' }, gtr: { on: true, voice: 'clean' }, bass: { on: false }, drums: { on: false } },
    { keys: { on: false }, gtr: { on: true, voice: 'heavy' }, bass: { on: true, voice: 'pick' }, drums: { on: false } },
  ];
  for (const cfg of configs) {
    await B.ensureSounds(cfg, 1000);
    assert.ok(B.loadedInsts().length <= B.INST_KEEP, `Loaded insts ${B.loadedInsts().length} exceeded cap ${B.INST_KEEP}`);
  }
  assert.ok(dropped.length >= 2, 'Expected LRU eviction to emit dropInst for older unused instruments');
  for (const activeId of ['chug', 'lowgtr', 'strokes', 'lowpick', 'bass']) {
    assert.ok(B.loadedInsts().includes(activeId), `Expected active band instrument ${activeId} to stay loaded`);
  }
});

test('TakeRecorder WAV encoder writes valid 16-bit stereo 48 kHz RIFF/WAVE bytes with hard clamping', () => {
  const { B } = boot();
  const l = new Float32Array([0, 0.5, -0.5, 1.8, -1.8]);
  const r = new Float32Array([0, -0.5, 0.5, 1.0, -1.0]);
  const bytes = B.recorder._encodeWav([l], [r], 48000);
  assert.equal(bytes.byteLength, 44 + 5 * 4);
  const ascii = (off, len) => String.fromCharCode(...bytes.subarray(off, off + len));
  assert.equal(ascii(0, 4), 'RIFF');
  assert.equal(ascii(8, 8), 'WAVEfmt ');
  assert.equal(ascii(36, 4), 'data');
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  assert.equal(view.getUint16(22, true), 2);
  assert.equal(view.getUint32(24, true), 48000);
  assert.equal(view.getUint16(34, true), 16);
  assert.equal(view.getInt16(44 + 3 * 4, true), 32767); // +1.8 clamped to +1.0
  assert.equal(view.getInt16(44 + 4 * 4, true), -32768); // -1.8 clamped to -1.0
});

test('multi-chord bar segment start times are strictly monotonic across meters', () => {
  const { B, s } = boot();
  const chords2 = 'I,V';
  const chords3 = 'I,IV,V';
  const chords4 = 'I,V,vi,IV';
  for (const meter of ['4/4', '3/4', '5/4', '6/8', '7/8']) {
    for (const bar of [chords2, chords3, chords4]) {
      const expected = bar.split(',').length;
      const song = structuredClone(s);
      song.tempo = 100;
      song.meter = meter;
      song.sections = [B.mods.songs.section('A', bar, 1, 3)];
      const { marks } = B.mods.arranger.arrange(B.buildSong(song, {}));
      assert.equal(marks.length, expected, `${meter} with ${expected} chords produced ${marks.length} marks`);
      for (let i = 1; i < marks.length; i++) {
        assert.ok(marks[i].t > marks[i - 1].t, `${meter} [${bar}] mark ${i} (${marks[i].t}) not after mark ${i - 1} (${marks[i - 1].t})`);
      }
    }
  }
});
