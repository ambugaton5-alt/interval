import assert from 'node:assert/strict';
import test from 'node:test';
import vm from 'node:vm';
import { readFileSync } from 'node:fs';

const read = file => readFileSync(new URL('../../' + file, import.meta.url), 'utf8');
const dir = 'dev/src/page/band/';
const source = read(dir + 'ORDER.txt').trim().split(/\r?\n/).map(file => read(dir + file)).join('\n')
  .replace('mods: { theory:', 'mods: { transport: __mods.transport, exporters: __mods.exporters, theory:');

function session(disk = new Map()) {
  const g = { URL, Blob, performance, structuredClone, TextEncoder, navigator: { userAgent: '' },
    addEventListener() {}, setTimeout() {}, clearTimeout() {}, setInterval() {}, clearInterval() {},
    IntervalStore: { get: k => disk.get(k), setJSON(k, v) { disk.set(k, JSON.stringify(v)); return true; } } };
  g.window = g;
  vm.createContext(g);
  vm.runInContext(read('music-brain.js'), g);
  vm.runInContext(source, g);
  return g.IntervalBand;
}

function chart(B) {
  const song = B.mods.songs.blankSong();
  Object.assign(song, { key: { tonic: 'C', mode: 'major' }, style: 'pop', tempo: 107,
    seed: 21, meter: '4/4', click: false,
    sections: [
      { id: 'a', name: 'Head', bars: 2, energy: 3,
        chords: [[{ root: 2, q: 'm9' }], [{ root: 7, q: '13' }]] },
      { id: 'b', name: 'Turn', bars: 2, energy: 4,
        chords: [[{ root: 0, q: 'maj9' }, { root: 9, q: '7b9' }], [{ root: 2, q: 'm9', bass: 5 }]] }
    ] });
  song.band.keys.part = 'block';
  song.band.gtr.part = 'strum';
  return song;
}

test('A rehearsal changes the arranged pitches without marking the source, preferences or saved copy', () => {
  const disk = new Map(), B = session(disk), { arrange } = B.mods.arranger;
  const src = chart(B), before = JSON.stringify([src, B.prefs]);
  const plain = B.buildSong(src, {}), rehearsal = B.buildSong(src, { ensemble: true });
  const ordinary = arrange(plain), heard = arrange(rehearsal);
  assert.ok(heard.brain.ensemble && !ordinary.brain.ensemble);
  assert.notDeepEqual(ordinary.events, heard.events);
  assert.deepEqual(ordinary.marks, heard.marks);
  assert.equal(JSON.stringify([src, B.prefs]), before);
  assert.equal(JSON.stringify(plain), JSON.stringify(rehearsal));
  assert.equal(B.saveSong('trial', rehearsal), true);
  const reopened = session(disk);
  const saved = reopened.songs.trial;
  assert.equal(JSON.stringify(saved), JSON.stringify(plain));
  const again = spec => reopened.mods.arranger.arrange(reopened.buildSong(saved, spec));
  assert.deepEqual(structuredClone(again({}).events), structuredClone(ordinary.events));
  assert.deepEqual(structuredClone(again({ ensemble: true }).events), structuredClone(heard.events));
});

// Use the real Transport.play/build/tick. Advance a synthetic context
// and capture the worklet port, without creating a device or a timer.
async function play(B, song, rate, opts) {
  const t = new B.mods.transport.Transport();
  const sent = [];
  t.ctx = { sampleRate: rate, currentTime: 0, state: 'running' };
  t.ready = Promise.resolve();
  t.node = { port: { postMessage(m) { if (m.type === 'events') sent.push(...structuredClone(m.list)); } } };
  await t.play(song, opts);
  assert.equal(!!t.arr.brain.ensemble, !!song[B.mods.arranger.rehearsal]);
  return { t, sent, advance(until) {
    for (let n = 0; !until(); n++) {
      assert.ok(n < 1000, 'Transport stalled');
      t.ctx.currentTime += .09;
      t.tick();
    }
  } };
}

const frames = (events, start, rate) => structuredClone(events).map(e => ({ ...e, f: start + Math.round(e.t * rate) }));

for (const rate of [44100, 48000]) {
  test('Finite transport posts the entire plan after one count-in, including the slash ending at ' + rate, async () => {
    const B = session(), song = B.buildSong(chart(B), { ensemble: true });
    const score = B.mods.arranger.arrange(song, { ending: true });
    const { t, sent, advance } = await play(B, song, rate, { countIn: 1 });
    assert.deepEqual(t.arr.events, score.events);
    advance(() => !t.playing);
    const clicks = sent.filter(e => e.inst === 'click');
    assert.equal(clicks.length, 4);
    for (const [i, e] of clicks.entries())
      assert.equal(e.f, t.startFrame + Math.round((i - 4) * score.secPerBeat * rate));
    assert.deepEqual(sent.filter(e => e.inst !== 'click'), frames(score.events, t.startFrame, rate));
    const end = sent.findLast(e => e.inst === 'bass' && e.k === 'on');
    assert.equal(end.n % 12, 5);
    assert.equal(end.f, t.startFrame + Math.round(score.bars * score.barSec * rate));
  });

  test('Section loop posts the seam once and carries rehearsal through the practice tempo change at ' + rate, async () => {
    const B = session(), song = B.buildSong(chart(B), { ensemble: true });
    song.practice = { speed: true, speedEvery: 1, speedStep: 7 };
    const { t, sent, advance } = await play(B, song, rate, { from: 1, loop: true, countIn: 1 });
    const first = B.mods.arranger.arrange(song, { only: 1, countIn: 1 });
    const start = t.startFrame;
    assert.deepEqual(t.arr.events, first.events);
    advance(() => t.cycle === 1);
    assert.equal(t.startFrame, start + Math.round(first.length * rate));
    assert.ok(t.arr.brain.ensemble);
    assert.equal(t.arr.countIn, 0);
    const second = B.mods.arranger.arrange({ ...song, tempo: 114 }, { only: 1, barOffset: 2 });
    assert.deepEqual(t.arr.events, second.events);
    assert.equal(t.arr.secPerBeat, 60 / 114);
    const next = t.startFrame;
    advance(() => t.cycle === 2);
    const expected = [...frames(first.events, start, rate), ...frames(second.events, next, rate)];
    assert.deepEqual(sent.slice(0, expected.length), expected);
    assert.equal(sent.filter(e => e.inst === 'click').length, 4);
    assert.equal(t.startFrame, next + Math.round(second.length * rate));
    assert.deepEqual(sent.slice(expected.length), frames(t.arr.events.filter(e => e.t <= t.sentUntil), t.startFrame, rate));
  });
}

test('Seeking to the second chord in a split bar uses the same plan and skips earlier attacks', async () => {
  const B = session(), song = B.buildSong(chart(B), { ensemble: true });
  const score = B.mods.arranger.arrange(song, { ending: true });
  const { t, sent, advance } = await play(B, song, 48000, { from: 1, jump: { bar: 0, half: 1 } });
  const target = score.marks.find(m => m.si === 1 && m.bi === 0 && m.seg === 1);
  assert.equal(t.offsetSec, target.t);
  advance(() => !t.playing);
  // Six anticipatory string attacks belong to the target chord.
  // Recover them on the requested beat instead of cropping the grip.
  const early = score.events.filter(e => e.t < target.t && e.t > target.t - .03 && e.k === 'pluck');
  assert.equal(early.length, 6);
  const onBeat = sent.filter(e => e.t === target.t && e.k === 'pluck');
  const signature = e => [e.inst, e.s, e.n, e.v].join('/');
  assert.deepEqual(onBeat.map(signature).sort(), Array.from(early, signature).sort());
  assert.ok(onBeat.every(e => e.f === t.startFrame + Math.round(target.t * 48000)));
  const other = sent.filter(e => e.t !== target.t || e.k !== 'pluck');
  assert.deepEqual(other, frames(score.events.filter(e => e.t >= target.t), t.startFrame, 48000));
});

for (const loop of [false, true]) {
  test('A count-in before ' + (loop ? 'a section loop jump' : 'a later section or split-bar jump') + ' leaves the music silent', async () => {
    // The ordinary embedded section count-in already has a full frame
    // comparison above, including the strummer's anticipatory attack.
    const split = { bar: 0, half: 1 };
    for (const ensemble of [false, true]) for (const jump of (loop ? [split] : [undefined, split])) {
      const B = session(), song = B.buildSong(chart(B), { ensemble });
      const { t, sent, advance } = await play(B, song, 48000, { from: 1, countIn: 1, jump, loop });
      const { arr, startFrame } = t;
      const target = arr.marks.find(m => m.si === 1 && m.bi === 0 && m.seg === (jump ? 1 : 0));
      const downbeat = startFrame + Math.round(target.t * t.sr);
      advance(() => t.ctx.currentTime >= .45);
      assert.equal(t.position().inCountIn, true);
      assert.equal(t.position().mark, null);
      assert.ok(t.position().countInElapsed > 0 && t.position().countInElapsed < arr.secPerBeat);
      advance(() => t.ctx.currentTime * t.sr >= downbeat + 64);
      assert.equal(t.position().inCountIn, false);
      assert.equal(t.position().mark, target);
      const lead = sent.filter(e => e.f < downbeat);
      assert.deepEqual(lead.map(e => e.inst), ['click', 'click', 'click', 'click']);
      for (const [i, e] of lead.entries())
        assert.ok(Math.abs((downbeat - e.f) - (4 - i) * arr.secPerBeat * t.sr) < 1);
      const keys = sent.filter(e => e.inst === 'keys' && e.k === 'on' && e.f >= downbeat && e.f < downbeat + .05 * t.sr);
      assert.ok(keys.length > 0);
      assert.deepEqual(keys, frames(arr.events.filter(e => e.inst === 'keys' && e.k === 'on' &&
        e.t >= target.t && e.t < target.t + .05), startFrame, t.sr));
    }
  });
}

// Read the exported format-1 SMF chunks, independent of the writer.
// The app emits explicit status bytes and no running status or SysEx.
async function decode(blob) {
  assert.equal(blob.type, 'audio/midi');
  const bytes = Buffer.from(await blob.arrayBuffer());
  assert.equal(bytes.toString('ascii', 0, 4), 'MThd');
  assert.equal(bytes.readUInt16BE(8), 1);
  const tracks = bytes.readUInt16BE(10), ppq = bytes.readUInt16BE(12);
  let p = 8 + bytes.readUInt32BE(4);
  const notes = [], sections = [];
  function vlq() {
    let v = 0;
    for (let i = 0; i < 4; i++) {
      const b = bytes.readUInt8(p++);
      v = 128 * v + (b & 127);
      if (b < 128) return v;
    }
    assert.fail('Invalid MIDI variable-length integer');
  }
  for (let i = 0; i < tracks; i++) {
    assert.equal(bytes.toString('ascii', p, p + 4), 'MTrk');
    const end = p + 8 + bytes.readUInt32BE(p + 4);
    p += 8;
    let tick = 0;
    while (p < end) {
      tick += vlq();
      const status = bytes[p++];
      if (status === 0xff) {
        const kind = bytes[p++], len = vlq();
        if (kind === 6) sections.push([tick, bytes.toString('utf8', p, p + len)]);
        p += len;
        if (kind === 47) assert.equal(p, end);
      } else {
        const command = status >> 4, ch = status & 15;
        assert.ok([8, 9, 11, 12].includes(command));
        const n = bytes[p++], v = command === 12 ? 0 : bytes[p++];
        assert.ok(n < 128 && v < 128);
        if (command === 8 || command === 9)
          notes.push({ tick, ch, n, on: command === 9 && v > 0 });
      }
    }
    assert.equal(p, end);
  }
  assert.equal(p, bytes.length);
  return { ppq, notes, sections };
}

test('Gallop MIDI separates rhythm, upper and lower on their own channels without doubled strums',async()=>{
  const B=session(), entry=JSON.parse(read('dev/src/band/tracks-v2.json')).tracks.find(t=>t.id==='v2:nwobhm-gallop');
  for(const roleId of ['lead','twin-upper','twin-lower','twin-rhythm']){
    const s=B.buildTrackV2Song(entry,{roleId});
    const a=B.mods.arranger.arrange(s,{only:2,ending:false});
    const {notes}=await decode(B.mods.exporters.midiBlob(s,a));
    for(const [inst,ch] of [['gtr',1],['gtr2',4],['rhythm',5]]){
      const target=Array.from(a.events).filter(e=>e.inst===inst && e.k==='pluck').map(e=>e.n);
      const part=notes.filter(n=>n.ch===ch);
      assert.deepEqual(part.filter(n=>n.on).map(n=>n.n),target);
      assert.deepEqual(part.filter(n=>!n.on).map(n=>n.n).sort(),target.sort());
    }
  }
});

for (const memory of [false, true]) test('Decoded MIDI follows both halves of the change and the last release ' +
  (memory ? 'with piano memory' : 'in the original rehearsal'), async () => {
  const B = session(), src = chart(B);
  const { arrange } = B.mods.arranger, { midiBlob } = B.mods.exporters;
  if (memory) B.setPlayer('keys', { on: true, voice: 'piano', part: 'block' });
  const normal = B.buildSong(src, {}), song = B.buildSong(src, { ensemble: memory ? { memory } : true });
  const { ppq, notes, sections } = await decode(midiBlob(song));
  assert.notDeepEqual(notes, (await decode(midiBlob(normal))).notes);
  const score = arrange(song, { ending: true });
  if (memory) assert.ok(score.brain.ensemble.memory.some(r => r.performance));
  assert.equal(ppq, 480);
  assert.deepEqual(sections, [[0, 'Head'], [8 * ppq, 'Turn']]);
  for (const [ch, role] of ['bass', 'gtr', 'keys'].entries()) {
    // Guitar releases depend on string damping and GM mute length.
    // Compare guitar attacks and both note edges on keys and bass.
    const got = notes.filter(n => n.ch === ch && (ch !== 1 || n.on));
    const written = structuredClone(score.events.filter(e => e.inst === role &&
      (role === 'gtr' ? e.k === 'pluck' : ['on', 'off'].includes(e.k))));
    assert.ok(got.length > 0);
    assert.equal(got.length, written.length);
    for (const [i, e] of written.entries()) {
      assert.equal(got[i].n, e.n, role + ' pitch at ' + i);
      assert.equal(got[i].on, e.k !== 'off');
      assert.ok(Math.abs(got[i].tick - e.t * ppq / score.secPerBeat) <= .500001);
    }
  }
});
