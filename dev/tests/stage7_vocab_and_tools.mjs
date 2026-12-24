import assert from 'node:assert/strict';
import test from 'node:test';
import vm from 'node:vm';
import { readFileSync } from 'node:fs';

const read = (file) => readFileSync(new URL('../../' + file, import.meta.url), 'utf8');

function loadBandStack() {
  const store = new Map();
  const listeners = new Map();
  const w = {
    console, Math, Date, Set, Map, Array, Object, Number, String, Boolean, JSON, Promise,
    Uint8Array, Int16Array, Float32Array, URL, Blob, TextEncoder,
    crypto: globalThis.crypto, structuredClone,
    performance: { now: () => 0 },
    addEventListener: (k, fn) => listeners.set(k, [...(listeners.get(k) || []), fn]),
    removeEventListener: () => {},
    dispatchEvent: (ev) => { for (const fn of listeners.get(ev.type) || []) fn(ev); },
    setTimeout: () => 0, clearTimeout: () => {},
    IntervalStore: {
      get: (k) => (store.has(k) ? store.get(k) : null),
      set: (k, v) => { store.set(k, String(v)); return true; },
      getJSON: (k) => (store.has(k) ? JSON.parse(store.get(k)) : null),
      setJSON: (k, v) => { store.set(k, JSON.stringify(v)); return true; },
      remove: (k) => store.delete(k),
      recoveryKeys: () => [],
    },
    IntervalBrain: undefined,
  };
  w.window = w;
  w.globalThis = w;
  vm.runInNewContext(read('music-brain.js'), w);
  vm.runInNewContext(read('dev/src/page/blocks/09-iv-band.js'), w);
  vm.runInNewContext(read('band-v2.js'), w);
  return { B: w.IntervalBand, V2: w.IntervalBandV2, w };
}

function makeSong(B, { style = 'rock', meter = '4/4', tempo = 120, bars = 4, energy = 3, chords } = {}) {
  const defaultChords = chords || Array.from({ length: bars }, (_, i) => [{ root: [0, 5, 7, 0][i % 4], q: style === 'jazz' || style === 'bossa' ? 'maj7' : (style === 'blues' ? '7' : 'maj') }]);
  return {
    id: 'stage7-' + style + '-' + meter,
    title: 'Stage 7 Test',
    key: { tonic: 'C', mode: style === 'metal' ? 'phrygian' : 'major' },
    style,
    meter,
    tempo,
    seed: 17,
    room: 0.3,
    band: B.defaultBand(style),
    sections: [
      {
        id: 'sec-a',
        name: 'A',
        bars,
        energy,
        chords: defaultChords,
      },
    ],
  };
}

test('Stage 7.1: classifyStyle maps all 8 Vocab v2 + Metal + Partner v2 genre families', () => {
  const { V2 } = loadBandStack();
  assert.equal(V2.classifyStyle('swing'), 'jazz');
  assert.equal(V2.classifyStyle('blues'), 'blues');
  assert.equal(V2.classifyStyle('bossa'), 'bossa');
  assert.equal(V2.classifyStyle('rock'), 'rock');
  assert.equal(V2.classifyStyle('pop'), 'rock');
  assert.equal(V2.classifyStyle('ballad'), 'rock');
  assert.equal(V2.classifyStyle('reggae'), 'reggae');
  assert.equal(V2.classifyStyle('funk'), 'funk');
  assert.equal(V2.classifyStyle('neosoul'), 'neosoul');
  assert.equal(V2.classifyStyle('djent'), 'metal');
});

test('Stage 7.2: Bossa, Reggae, Blues, and Rock produce idiomatic genre fingerprints under Vocab v2', () => {
  const { B } = loadBandStack();
  const arrange = B.mods.arranger.arrange;

  const bossaSong = makeSong(B, { style: 'bossa', tempo: 132 });
  const bossaArr = arrange(bossaSong, { countIn: 0, engine: 'v2' });
  assert.equal(bossaArr.engine, 'v2');
  const bossaX = bossaArr.events.filter((e) => e.inst === 'drums' && e.p === 'X');
  assert.ok(bossaX.length >= 12, 'Bossa should emit clave cross-stick X hits');

  const reggaeSong = makeSong(B, { style: 'reggae', tempo: 84 });
  reggaeSong.band.gtr.on = true;
  const reggaeArr = arrange(reggaeSong, { countIn: 0, engine: 'v2' });
  const bar1Kicks = reggaeArr.events.filter((e) => e.inst === 'drums' && e.p === 'K' && e.t < 4 * (60 / 84) - 0.05);
  assert.ok(bar1Kicks.some((k) => Math.abs(k.t - 2 * (60 / 84)) < 0.08), 'Reggae One-Drop should place kick on beat 3');
  assert.ok(!bar1Kicks.some((k) => k.t < 0.2), 'Reggae One-Drop bar 1 should leave beat 1 kick open');
  const skankHits = reggaeArr.events.filter((e) => e.inst === 'gtr' && e.k === 'pluck' && e.s === 3);
  assert.ok(skankHits.some((g) => Math.abs((g.t / (60 / 84)) % 1 - 0.5) < 0.08), 'Reggae should emit offbeat & skanks');

  const bluesSong = makeSong(B, { style: 'blues', tempo: 100 });
  const bluesArr = arrange(bluesSong, { countIn: 0, engine: 'v2', ensemble: { jam: { choice: { mode: 'responsive', on: true } } } });
  const rideTimes = bluesArr.events.filter((e) => e.inst === 'drums' && (e.p === 'R' || e.p === 'H'));
  assert.ok(rideTimes.length >= 16, 'Blues shuffle should drive swung hats/ride');
  assert.equal(bluesArr.brain.v2.style, 'blues', 'Partner v2 should activate blues idioms instead of jazz');

  const rockSong = makeSong(B, { style: 'rock', tempo: 120 });
  rockSong.band.gtr.on = true;
  const rockArr = arrange(rockSong, { countIn: 0, engine: 'v2' });
  const rockSnares = rockArr.events.filter((e) => e.inst === 'drums' && e.p === 'S');
  assert.ok(rockSnares.length >= 8, 'Rock should emit strong backbeat snares across 4 bars');
  const rockGtr = rockArr.events.filter((e) => e.inst === 'gtr' && e.k === 'pluck');
  assert.ok(rockGtr.length >= 12, 'Rock should emit rhythm guitar chords');
});

test('Stage 7.3: Odd and compound meters (5/4, 7/8, 3/4, 12/8) never leave tail beats silent', () => {
  const { B } = loadBandStack();
  const arrange = B.mods.arranger.arrange;

  for (const style of ['rock', 'funk', 'jazz', 'bossa', 'metal']) {
    const s54 = makeSong(B, { style, meter: '5/4', tempo: 120, bars: 2 });
    const a54 = arrange(s54, { countIn: 0, engine: 'v2' });
    const tailBar1 = a54.events.filter((e) => e.t >= 2.0 - 0.02 && e.t < 2.5);
    assert.ok(tailBar1.some((e) => e.inst === 'drums'), `${style} 5/4 beat 5 drums must not be silent`);
    assert.ok(tailBar1.some((e) => e.inst === 'bass' && e.k === 'on'), `${style} 5/4 beat 5 bass must not be silent`);
  }

  for (const style of ['rock', 'funk', 'metal']) {
    const s78 = makeSong(B, { style, meter: '7/8', tempo: 120, bars: 2 });
    const a78 = arrange(s78, { countIn: 0, engine: 'v2' });
    // In 7/8 at 120 BPM, each 8th = 0.25s, beats 5..7 = 1.0..1.75s in bar 1
    const tail78 = a78.events.filter((e) => e.t >= 1.0 - 0.02 && e.t < 1.75);
    assert.ok(tail78.some((e) => e.inst === 'drums'), `${style} 7/8 tail beats 5..7 drums must not be silent`);
    assert.ok(tail78.some((e) => e.inst === 'bass' && e.k === 'on'), `${style} 7/8 tail beats 5..7 bass must not be silent`);
  }

  const s128 = makeSong(B, { style: 'blues', meter: '12/8', tempo: 90, bars: 2 });
  const a128 = arrange(s128, { countIn: 0, engine: 'v2' });
  assert.ok(a128.events.filter((e) => e.inst === 'drums').length >= 24, '12/8 Blues should subdivide compound triplets');

  const s34 = makeSong(B, { style: 'jazz', meter: '3/4', tempo: 132, bars: 4 });
  const a34 = arrange(s34, { countIn: 0, engine: 'v2' });
  assert.ok(a34.events.every((e) => e.t <= a34.length + 0.05), '3/4 Jazz events stay strictly inside bar length');
});

test('Stage 7.4: Dynamic section energy (1 vs 5) and Band Arc shape velocity and density in Vocab v2', () => {
  const { B, V2 } = loadBandStack();
  const arrange = B.mods.arranger.arrange;

  for (const style of ['rock', 'funk', 'jazz', 'metal']) {
    const low = arrange(makeSong(B, { style, energy: 1, bars: 4 }), { countIn: 0, engine: 'v2' });
    const high = arrange(makeSong(B, { style, energy: 5, bars: 4 }), { countIn: 0, engine: 'v2' });
    const meanVel = (evs) => {
      const vs = evs.filter((e) => Number.isFinite(e.v)).map((e) => e.v);
      return vs.reduce((a, b) => a + b, 0) / Math.max(1, vs.length);
    };
    const activeCount = (evs) => evs.filter((e) => e.k !== 'off' && e.k !== 'damp').length;
    assert.ok(meanVel(high.events) > meanVel(low.events) + 0.05, `${style} energy 5 mean vel should exceed energy 1`);
    assert.ok(activeCount(high.events) > activeCount(low.events), `${style} energy 5 should have higher density than energy 1`);
  }

  // Verify EnergyConductor arc propagates into V2 chart bar energies via 03-arranger barEnergies
  const arcSong = makeSong(B, { style: 'rock', energy: 3, bars: 4 });
  const arcArr = arrange(arcSong, { countIn: 0, engine: 'v2' });
  const chart = V2.buildChartFromMarks(arcSong, arcArr, { barEnergies: [1, 1, 5, 5] });
  assert.deepEqual(Array.from(chart.bars, (b) => b.energy), [1, 1, 5, 5]);
  const directedLow = arrange(arcSong, { countIn: 0, engine: 'v2', direct: { bars: [{ de: -2 }, { de: -2 }, { de: -2 }, { de: -2 }] } });
  const directedHigh = arrange(arcSong, { countIn: 0, engine: 'v2', direct: { bars: [{ de: 2 }, { de: 2 }, { de: 2 }, { de: 2 }] } });
  assert.ok(directedHigh.events.filter((e) => e.k !== 'off' && e.k !== 'damp').length > directedLow.events.filter((e) => e.k !== 'off' && e.k !== 'damp').length);
});

test('Stage 7.5: IntervalListen performance.now() timestamps normalize onto transport beats for Partner v2', () => {
  const { B, V2, w } = loadBandStack();
  const arrange = B.mods.arranger.arrange;
  V2.resetPartner();

  // Mock late IntervalListen attachment via iv:paint-transport event
  let subscribedCb = null;
  const song = makeSong(B, { style: 'blues', tempo: 120, bars: 4 });
  const arr0 = arrange(song, { countIn: 0, engine: 'v2', ensemble: { jam: { choice: { mode: 'trade', turn: 2, on: true } } } });
  assert.equal(arr0.engine, 'v2');

  w.IntervalListen = {
    subscribe: (cb) => {
      subscribedCb = cb;
      return () => {};
    },
  };
  w.dispatchEvent({ type: 'iv:paint-transport' });
  assert.equal(typeof subscribedCb, 'function', 'Partner v2 should auto-attach when Listen initializes after Play');

  // Stream performance.now()/1000 clock events (~1842.0s) across 3 notes + gap
  subscribedCb({ type: 'noteOn', midi: 67, vel: 0.8, t: 1842.0 });
  subscribedCb({ type: 'frame', rms: 0.05, midi: 67, conf: 0.9, chroma: new Array(12).fill(0), silenceSec: 0, t: 1842.2 });
  subscribedCb({ type: 'noteOff', midi: 67, dur: 0.4, t: 1842.4 });
  subscribedCb({ type: 'noteOn', midi: 70, vel: 0.82, t: 1842.5 });
  subscribedCb({ type: 'noteOff', midi: 70, dur: 0.4, t: 1842.9 });
  subscribedCb({ type: 'noteOn', midi: 72, vel: 0.84, t: 1843.0 });
  subscribedCb({ type: 'noteOff', midi: 72, dur: 0.4, t: 1843.4 });
  // Silence gap closes phrase at 120 BPM (>0.375s)
  const closed = subscribedCb({ type: 'frame', rms: 0.001, midi: -1, conf: 0, chroma: new Array(12).fill(0), silenceSec: 0.5, t: 1843.9 });
  void closed;

  const st = V2.status();
  assert.ok(st.mir.lastNoteEndBeat < 16, `Normalized live note beat (${st.mir.lastNoteEndBeat}) must be relative to transport, not 3684`);
  assert.ok(st.mir.phraseCount >= 1, 'Completed phrase should segment from late-attached live Listen stream');
});

test('Stage 7.6: Re-entrant seam lens, Scale Ruler listen spacing, and 4-string bass extended chords', () => {
  // 1. seam lens on High-G ukulele and 5-string banjo
  const sb = { window: {}, globalThis: {}, IL: {} };
  sb.window = sb; sb.globalThis = sb;
  vm.runInNewContext(
    read('dev/src/page/blocks/05-iv-instruments.js')
    + '\n' + read('dev/src/lenses/engine/theory.js')
    + '\n' + read('dev/src/lenses/engine/fingering.js')
    + '\n' + read('dev/src/lenses/engine/lenses.js'),
    sb,
  );
  const { T, F, Lenses } = sb.IL;
  const makeTun = (instId, tid) => {
    const raw = sb.window.IntervalInstruments.current({ instrument: instId, tuning: tid });
    return T.tuningFromApp({
      ...raw,
      id: raw.tuning.id,
      name: raw.tuning.name,
      tuning: raw.midi,
      openSpellings: raw.tuning.notes.map((n) => T.parseNote(n).sp),
    });
  };
  for (const [instId, tid] of [['ukulele', 'ukuleleHighG'], ['banjo', 'banjoOpenG']]) {
    const tun = makeTun(instId, tid);
    const key = T.makeKey(T.parseNote('C').sp, 'major');
    const at = F.atlas({ key, tun, frets: tun.frets });
    const out = Lenses.apply({ key, tun, fg: at.compact[0], lens: { id: 'seam', opts: { shape: 'P4' } } });
    assert.ok(/re-entrant/i.test(out.caption), `${instId} seam caption should explain re-entrant drop: ${out.caption}`);
    assert.ok(!/-\d+\s+semitones/.test(out.caption), `${instId} seam caption must not print negative semitones: ${out.caption}`);
  }

  // 2. Scale ruler embedded listenWord spacing
  const srCode = read('sliderule.js');
  assert.ok(!srCode.includes("listenWord || 'Listen for')}</b><span>"), 'Scale ruler must include a space between listenWord <b> and <span>');
  assert.ok(srCode.includes("listenWord || 'Listen for')}</b> <span>"), 'Scale ruler listen caption should have </b> <span> spacing');

  // 3. 4-string bass extended chords include genuine colour tones (9, 13/6) cleanly
  const cCtx = { window: {}, localStorage: { getItem: () => null } };
  vm.runInNewContext(read('dev/src/page/blocks/05-iv-instruments.js') + '\n' + read('dev/src/fretboard/chords.js'), cCtx);
  const { IntervalChords: book, IntervalInstruments: insts } = cCtx.window;
  const bass = insts.current({ instrument: 'bass', tuning: 'bassStandard' });
  for (const sym of ['Cadd9', 'Cmadd9', 'C9', 'Cmaj9', 'Cm9', 'C6/9']) {
    const v = book.voicings(sym, bass);
    const arpGrips = v.fams.find((f) => f.id === 'arp').rows.flatMap((r) => r.grips);
    assert.ok(arpGrips.some((g) => Array.from(g.tones).includes('9')), `${sym} bass arp should offer a grip containing 9`);
    const dblGrips = v.fams.find((f) => f.id === 'double').rows.flatMap((r) => r.grips);
    assert.ok(dblGrips.some((g) => Array.from(g.tones).includes('9')), `${sym} bass double stops should offer a 9th interval`);
  }
  const v13 = book.voicings('C13', bass);
  const arp13 = v13.fams.find((f) => f.id === 'arp').rows.flatMap((r) => r.grips);
  assert.ok(arp13.some((g) => Array.from(g.tones).some((t) => t === '6' || t === '13')), 'C13 bass arp should offer a 13th/6th colour grip');
});
