// Disposable storage, real band/transport, a synthetic audio clock and an
// intercepted export worker. Nothing reaches the user's library or output.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

const read = path => readFileSync(new URL('../../' + path, import.meta.url), 'utf8');
const band = 'dev/src/page/band/';
const source = read(band + 'ORDER.txt').trim().split(/\r?\n/).map(f => read(band + f)).join('\n');
const brain = read('music-brain.js');
const partner = read('partner.js');
const jamChart = new Function(partner.slice(partner.indexOf('function meterOf(B, m)'),
  partner.indexOf('function tuneOf(B, key)')) + ';return jamChart;')();

function boot(disk = new Map(), locks) {
  const g = { URL, Blob, crypto, navigator: { locks }, structuredClone, performance, TextEncoder,
    addEventListener() {}, setTimeout() { return 1; }, clearTimeout() {}, setInterval() {}, clearInterval() {},
    IntervalStore: {
      get: key => key === 'interval.quality.samples' ? 'model' : disk.get(key),
      setJSON(key, value) { disk.set(key, JSON.stringify(value)); return true; },
      remove(key) { disk.delete(key); }
    } };
  g.window = g;
  vm.runInNewContext(brain, g);
  vm.runInNewContext(source, g);
  const B = g.IntervalBand, t = B.transport, events = [];
  B.mods.styles.ensureTurns = () => {};
  B.mods.styles.turnsReady = () => true;
  t.ready = Promise.resolve();
  t.ctx = { sampleRate: 48000, state: 'running', currentTime: 0 };
  t.node = { port: { postMessage(m) { if (m.type === 'events') events.push(...structuredClone(m.list)); } } };
  const chart = (roman = 'I iv V I') => ({
    ...B.mods.songs.blankSong(), seed: 1, tempo: 95, key: { tonic: 'C', mode: 'major' },
    sections: [B.mods.songs.section('Verse', roman, 4, 3)]
  });
  return { g, B, t, chart, events };
}

const beat = hits => ({ name: 'Night', meter: '4/4', bars: 1, steps: 16, lanes: { K: { s: hits } } });
const settle = (a, b) => Promise.all([a.settled(), b.settled()]);
for (const useLocks of [true, false]) {
  const mode = useLocks ? 'Web Locks' : 'synchronous fallback';
  const locks = useLocks ? navigator.locks : undefined;
  test('explicit reselection reads the newer song but never drops a local draft with ' + mode, async () => {
    const disk = new Map(), { B, chart } = boot(disk, locks);
    const id = await B.commitPreview({ ...chart(), title: 'First' });
    const other = boot(disk, locks).B;
    assert.equal(other.saveSong(id, { ...other.songs[id], title: 'Second' }), true);
    await other.settled();
    assert.equal(B.songs[id].title, 'First');
    assert.equal(B.useSong(id), true);
    assert.equal(B.songs[id].title, 'Second');
    await B.settled();
    assert.equal(B.saveSong(id, { ...B.songs[id], title: 'Third' }), true);
    await B.settled();
    assert.equal(other.saveSong(id, { ...other.songs[id], title: 'Draft' }), false);
    assert.equal(other.useSong(id), true);
    assert.equal(other.songs[id].title, 'Draft');
    assert.equal(other.unsavedSong.conflict, true);
    assert.equal(boot(disk).B.songs[id].title, 'Third');
  });
  test('a version and its replacement beat survive or fail together with ' + mode, async () => {
    const disk = new Map(), { B, chart, g } = boot(disk, locks);
    const original = await B.commitPreview(chart());
    const song = { ...chart(), beatId: 'recovered' }, pattern = beat('x...x...x...x...');
    const write = g.IntervalStore.setJSON;
    let writes = 0;
    g.IntervalStore.setJSON = () => false;
    assert.equal(await B.commitPreview(song, undefined, pattern), null);
    assert.equal(B.songId, original);
    assert.equal(B.prefs.beats.recovered, undefined);
    assert.equal(Object.keys(boot(disk).B.songs).length, 1);
    g.IntervalStore.setJSON = (...args) => { writes++; return write(...args); };
    const id = await B.commitPreview(song, undefined, pattern);
    assert.ok(id);
    assert.equal(writes, 1);
    assert.equal(await B.commitPreview(song, undefined, beat('....')), null);
    const restarted = boot(disk).B;
    assert.equal(restarted.songId, id);
    assert.equal(restarted.prefs.beatId, 'recovered');
    assert.deepEqual(structuredClone(restarted.prefs.beats.recovered), pattern);
    const played = restarted.buildSong(restarted.songs[id], {});
    assert.equal(played.sections[0].beat, 'recovered');
    assert.equal(played.patterns.recovered.lanes.K.s, pattern.lanes.K.s);
  });
  test('independent beats and mixer fields survive restart with ' + mode, async () => {
    if (useLocks) assert.ok(locks);
    const disk = new Map(), a = boot(disk, locks).B, b = boot(disk, locks).B;
    a.saveBeat('verse', beat('x...'));
    b.saveBeat('chorus', beat('x.x.'));
    assert.deepEqual(await settle(a, b), [true, true]);
    a.setPlayer('bass', { vol: .27 });
    b.setPlayer('gtr', { vol: .39 });
    assert.deepEqual(await settle(a, b), [true, true]);
    const c = boot(disk, locks).B, d = boot(disk, locks).B;
    c.setPlayer('gtr', { vol: .45 });
    d.setPlayer('gtr', { on: false });
    assert.deepEqual(await settle(c, d), [true, true]);
    const { players, beats } = boot(disk).B.prefs;
    assert.deepEqual(structuredClone(beats), { verse: beat('x...'), chorus: beat('x.x.') });
    assert.deepEqual([players.bass.vol, players.gtr.vol, players.gtr.on], [.27, .45, false]);
  });
  test('same beat, delete versus edit and mixer conflict with ' + mode, async () => {
    const disk = new Map(), seed = boot(disk, locks).B;
    seed.saveBeat('a', beat('x...'));
    await seed.settled();
    const a = boot(disk, locks).B, b = boot(disk, locks).B;
    a.saveBeat('a', beat('x.x.'));
    b.saveBeat('a', beat('.x.x'), true);
    assert.deepEqual(await settle(a, b), [true, false]);
    assert.match(b.writeConflict, /Night copy/);
    const saved = Object.values(boot(disk).B.prefs.beats);
    assert.deepEqual(saved.map(x => x.lanes.K.s).sort(), ['.x.x', 'x.x.']);
    const c = boot(disk, locks).B, d = boot(disk, locks).B;
    c.saveBeat('a', beat('xx.x'));
    d.deleteBeat('a');
    assert.deepEqual(await settle(c, d), [true, false]);
    assert.match(d.writeConflict, /newer beat/);
    assert.equal(boot(disk).B.prefs.beats.a.lanes.K.s, 'xx.x');
    c.setPlayer('gtr', { vol: .43 });
    d.setPlayer('gtr', { vol: .24 });
    assert.deepEqual(await settle(c, d), [true, false]);
    assert.match(d.writeConflict, /guitar mix/);
    assert.equal(boot(disk).B.prefs.players.gtr.vol, .43);
    d.clearWriteConflict();
    assert.equal(d.writeConflict, null);
  });
}

for (const mode of ['song', 'loop']) test(mode + ' follows the actual split marks in five metres', async () => {
  const { B, chart, t } = boot();
  for (const meter of ['3/4', '5/4', '7/8', '4/4', '6/8']) {
    const song = { ...chart('IV,iv I V I'), tempo: 60, meter };
    const [n, d] = meter.split('/').map(Number);
    if (mode === 'song') await B.playSong({ song, loop: true, countIn: true });
    else await B.playLoop({ bars: ['IV,iv', 'I', 'V', 'I'], tonic: B.ivTonic('C'), tempo: 60, meter: { n, d }, countIn: true });
    const { marks, barSec } = t.arr;
    const seek = sec => { t.ctx.currentTime = t.startFrame / t.sr + sec; };
    seek(barSec / 2);
    assert.ok(B.position().counting);
    assert.equal(B.soundingMarks(), marks);
    for (const [offset, expected] of [[-1, 0], [0, 1], [1, 1]]) {
      seek(marks[1].t + offset / t.sr);
      const pos = B.position();
      assert.equal(pos.mark, marks[expected], meter);
      assert.equal(pos.half, expected, meter);
      assert.equal(pos.change, expected, meter);
    }
    B.stop();
    assert.equal(B.soundingMarks(), null);
  }
});

test('the stopped chart, Partner and arrangement agree on form, slash bass and substitutions', () => {
  const { B, chart } = boot();
  const song = chart('I IV/3,iv V I');
  song.sections.push(B.mods.songs.section('Bridge', 'vi IV V I', 4, 3));
  const before = JSON.stringify(song);
  B.jamFrom(() => ({ song, tonic: B.ivTonic('C'), scale: 'major' }));
  for (const spice of [0, 1, 2]) {
    B.setSpice(spice);
    const plan = B.mods.arranger.arrange(song);
    const tokens = jamChart(B).tokens.flatMap(bar => bar.split(','));
    assert.deepEqual([...tokens], [...plan.marks].map(m => B.romanOf(m.chord)));
    assert.ok(tokens[1].endsWith('/3'));
    if (spice === 2) assert.equal(plan.marks[3].name, 'D♭7');
    if (spice) assert.equal(plan.marks[5].name, 'Am7');
    for (const si of [0, 1]) {
      const marks = B.mods.arranger.arrange(song, { only: si }).marks;
      assert.deepEqual([...B.soundingTokens(song, si, si)], [...marks].map(m => B.romanOf(m.chord)));
    }
  }
  assert.equal(JSON.stringify(song), before);
});

test('paired MIDI stays with the WAV worker plan during a mid-render harmony change', async () => {
  const { g, B, chart } = boot(), song = chart();
  let file, input;
  g.IntervalStore.saveBlob = async (blob, name) => {
    if (name.endsWith('.mid')) file = Buffer.from(await blob.arrayBuffer());
    return 'requested';
  };
  g.Worker = class {
    postMessage(data) {
      input = data;
      this.onmessage({ data: { progress: .5 } });
      this.onmessage({ data: { done: true, L: [0], R: [0] } });
    }
    terminate() {}
  };
  const initial = B.mods.arranger.arrange(B.buildSong(song, {}), { ending: true });
  await B.exportMidi(song, {});
  const expected = file;
  await B.exportWav(song, {}, progress => { if (progress === .5) B.setSpice(2); });
  assert.deepEqual(structuredClone(input.events), structuredClone(initial.events).map(e => ({ ...e, f: Math.round(e.t * 48000) + 256 })));
  assert.deepEqual(file, expected);
  await B.exportMidi(song, {});
  assert.notDeepEqual(file, expected);
});

test('high C bass frets keep the requested note, release and feedback pitches', async () => {
  const { g, B, events } = boot(), heard = [];
  g.IntervalInstruments = { current: () => ({ voice: 'bass' }) };
  g.IntervalFeel = { noteScheduled: e => heard.push(e.midi) };
  B.primeVoice();
  await new Promise(resolve => setImmediate(resolve));
  for (const midi of [67, 68, 69]) assert.equal(B.note(midi), true);
  for (const action of ['on', 'off']) assert.deepEqual(events.filter(e => e.k === action).map(e => e.n), [67,68,69]);
  assert.deepEqual(heard, [67,68,69]);
});

test('a passing diminished chord is spelled from the chord it climbs from', () => {
  const { B } = boot();
  const names = (roman, tonic, mode = 'major') => B.changeNames(roman.split(' '), B.ivTonic(tonic), mode).join(' ');
  assert.equal(names('Imaj7 #i°7 ii9 #ii°7 iii7 #iv°7 V7 #v°7 vi7', 'E♭'), 'E♭maj7 E°7 Fm9 F♯°7 Gm7 A°7 B♭7 B°7 Cm7');
  assert.equal(names('I #i°7 ii7 #ii°7 iii7', 'C'), 'C C♯°7 Dm7 D♯°7 Em7');
  // the token keeps the spelling, so the chart, the reading and the neck name one chord
  // turned into another chord in Write, it goes back to the flat the degree is known by
  const major = { ...B.chordOf('#ii°7'), q: 'maj' };
  assert.equal(B.romanOf(major), 'bIII');
  assert.equal(B.romanOf({ ...major, q: 'dim7' }), '#ii°7');
  // a chord written with a flat keeps it, whatever comes next
  assert.equal(names('iii7 biii°7 ii7', 'C'), 'Em7 E♭°7 Dm7');
  for (const token of ['#i°7', '#ii°7', '#iv°7', '#v°7', '#i°', 'ii°7', 'vii°7', 'bII', 'bIIImaj7', 'bVI7', 'bV5', '#IV'])
    assert.equal(B.romanOf(B.chordOf(token)), token);
});
