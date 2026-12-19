import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { decodeWav, measure } from '../../tools/loudness.mjs';
import { CHARTS, compileChart } from './session-chart.mjs';
import { composeDrumTrack, loadGrooveCorpus } from './players/drummer.mjs';
import { composeBassTrack } from './players/bassist.mjs';
import { composeGuitarTrack, resolveChordGrip, VALID_CHORD_INTERVALS } from './players/guitarist.mjs';
import { composePianoTrack } from './players/pianist.mjs';
import { createBandCues, createGrooveClock } from './band-director.mjs';
import { loadStudioRoomIR } from './mixer.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT_DIR = path.resolve(__dirname, '../out/session-players');

function detectF0(buf, sr, t0, dur) {
  const s0 = Math.floor(t0 * sr);
  const len = Math.floor(dur * sr);
  const seg = buf.subarray(s0, Math.min(buf.length, s0 + len));
  const minLag = Math.floor(sr / 260);
  const maxLag = Math.floor(sr / 32);
  let e0 = 0;
  for (let i = 0; i < seg.length; i++) e0 += seg[i] * seg[i];
  if (e0 < 1e-6) return { f0: 0, midi: null, corr: 0 };
  let bestLag = 0;
  let bestVal = -1;
  for (let lag = minLag; lag <= maxLag; lag++) {
    let sum = 0;
    const lim = seg.length - lag;
    for (let i = 0; i < lim; i++) sum += seg[i] * seg[i + lag];
    const norm = sum / e0;
    if (norm > bestVal) { bestVal = norm; bestLag = lag; }
  }
  const f0 = sr / bestLag;
  const midi = 69 + 12 * Math.log2(f0 / 440);
  return { f0, midi, corr: bestVal };
}

function windowRms(L, R, sr, t0, dur) {
  const s0 = Math.max(0, Math.floor(t0 * sr));
  const s1 = Math.min(L.length, Math.floor((t0 + dur) * sr));
  if (s1 <= s0) return 0;
  let sum = 0;
  for (let i = s0; i < s1; i++) sum += 0.5 * (L[i] * L[i] + R[i] * R[i]);
  return Math.sqrt(sum / (s1 - s0));
}

test('Magenta GMD blues shuffle groove corpus passes real swing & attribution gates', () => {
  const corpus = loadGrooveCorpus();
  assert.ok(corpus.attribution.includes('CC-BY 4.0'));
  assert.ok(corpus.stats.hatsBars >= 12);
  assert.ok(corpus.stats.rideBars >= 12);
  assert.ok(corpus.stats.fills >= 8);
  assert.ok(corpus.stats.hatsMedianSwing >= 0.61 && corpus.stats.hatsMedianSwing <= 0.72);
  assert.ok(corpus.stats.rideMedianSwing >= 0.62 && corpus.stats.rideMedianSwing <= 0.74);
});

test('Generalized chart & players align harmonically on custom Bb jazz-blues progression', () => {
  const customSpec = {
    id: 'test-bb-custom',
    title: 'Bb Custom Shuffle',
    key: { tonic: 'Bb', tonicPc: 10, mode: 'blues' },
    tempo: 92,
    beatsPerBar: 4,
    seed: 9001,
    sections: [
      {
        name: 'Chorus',
        role: 'chorus2',
        energy: 4,
        feel: 'ride',
        bars: ['Bb7', 'Eb7', 'Bb7', 'Fm7', 'Eb7', 'Edim7', 'Bb7', 'G7b9', 'Cm7', 'F7', ['Bb7', 'G7'], ['Cm7', 'F7']],
      },
      { name: 'Ending', role: 'ending', energy: 4, feel: 'ending', bars: ['Bb13'] },
    ],
  };

  const chart = compileChart(customSpec);
  const drums = composeDrumTrack(chart);
  const bass = composeBassTrack(chart, drums);
  const guitar = composeGuitarTrack(chart, drums);
  const piano = composePianoTrack(chart);

  assert.ok(drums.events.length >= 130);
  assert.ok(bass.notes.length >= 44);
  assert.ok(guitar.events.length >= 60);
  assert.ok(piano.events.length >= 40);

  for (const bar of chart.bars) {
    const ch0 = bar.chords[0];
    const bBeat1 = bass.notes.find((n) => n.barIdx === bar.barIdx && n.art !== 'ghost' && Math.abs(n.t - bar.tStart) < 0.08);
    assert.ok(bBeat1, `Missing beat-1 bass on bar ${bar.barIdx + 1} (${ch0.symbol})`);
    if (bar.chords.length === 1 && bar.sectionRole !== 'intro') {
      assert.equal(bBeat1.midi % 12, ch0.bassPc, `Bass root mismatch on ${ch0.symbol}`);
    }
    const gGrip = resolveChordGrip(ch0);
    assert.ok(gGrip.frets.every((f) => f >= 0 && f <= 11));
    assert.ok(Math.max(...gGrip.frets) - Math.min(...gGrip.frets) <= 4);
  }
});

test('Rendered WAV masters and stems pass -16.0 LUFS loudness, -1.0 dBTP peak, and mono gates', () => {
  const mPath = path.join(OUT_DIR, 'metrics.json');
  assert.ok(fs.existsSync(mPath), 'Missing rendered metrics.json');
  const metrics = JSON.parse(fs.readFileSync(mPath, 'utf8'));
  assert.equal(metrics.mode, 'vetted-4piece-band');

  for (const key of ['chicagoShuffleA', 'texasShuffleECustom', 'afterSample']) {
    const t = metrics.tracks[key];
    assert.ok(t, `Missing track metrics: ${key}`);
    assert.ok(Math.abs(t.lufs - (-16.0)) <= 0.35, `${key} LUFS off target: ${t.lufs}`);
    assert.ok(t.truePeakDBTP <= -1.0, `${key} true peak exceeded -1.0 dBTP: ${t.truePeakDBTP}`);
    assert.ok(Math.abs(t.monoChangeLU) <= 1.5, `${key} mono fold loss too large: ${t.monoChangeLU}`);
    assert.ok(Math.abs(t.pocket.meanMs) <= 8.0, `${key} pocket drift: ${t.pocket.meanMs}`);
  }

  for (const wavName of [
    '01-chicago-shuffle-A.wav',
    '01-stem-drums.wav',
    '01-stem-bass.wav',
    '01-stem-guitar.wav',
    '01-stem-keys.wav',
    '02-texas-shuffle-E-custom.wav',
    '03-after-session-players-12bar.wav',
    '03-before-vocab-v2.wav',
  ]) {
    const p = path.join(OUT_DIR, 'audio', wavName);
    assert.ok(fs.existsSync(p) && fs.statSync(p).size > 100000, `Missing/empty WAV: ${wavName}`);
  }
});

test('Rendered 01-stem-bass.wav beat-1 pitches match chart within +/-25 cents (no sample-rate pitch bug)', () => {
  const chart = compileChart(CHARTS['chicago-shuffle-A']);
  const drums = composeDrumTrack(chart);
  const bass = composeBassTrack(chart, drums);
  const dec = decodeWav(fs.readFileSync(path.join(OUT_DIR, 'audio', '01-stem-bass.wav')));
  const ch = dec.channels[0];

  for (let bi = 0; bi < 16; bi++) {
    const bar = chart.bars[bi];
    const b1 = bass.notes.find((n) => n.barIdx === bi && n.art !== 'ghost' && Math.abs(n.t - bar.tStart) < 0.08);
    assert.ok(b1, `Missing composed beat-1 note on bar ${bi + 1}`);
    const ch0 = bar.chords[0];
    const isSecondBarSameChord = ch0.prevSpan && ch0.prevSpan.rootPc === ch0.rootPc && ch0.prevSpan.family === ch0.family && bar.sectionBarIdx % 2 === 1;
    if (!isSecondBarSameChord) {
      assert.equal(b1.midi % 12, ch0.bassPc, `Bar ${bi + 1} (${ch0.symbol}) beat-1 MIDI ${b1.midi} does not match bassPc ${ch0.bassPc}`);
    }
    const probe = detectF0(ch, dec.rate, bar.tStart + 0.09, 0.22);
    assert.ok(probe.midi !== null, `Silent beat-1 on bar ${bi + 1}`);
    const errCents = Math.abs(probe.midi - b1.midi) * 100;
    assert.ok(
      errCents <= 25,
      `Bar ${bi + 1} (${ch0.symbol}) pitch error ${errCents.toFixed(1)}c > 25c (expected MIDI ${b1.midi}, measured ${probe.midi.toFixed(2)})`,
    );
  }
});

test('Bass melodic lines stay smooth (max leap <= 7 semis) and drum balance/punch gates pass', () => {
  for (const id of ['chicago-shuffle-A', 'texas-shuffle-E-custom']) {
    const chart = compileChart(CHARTS[id]);
    const dp = composeDrumTrack(chart);
    const bp = composeBassTrack(chart, dp);
    let maxLeap = 0;
    for (let i = 1; i < bp.notes.length; i++) {
      const d = Math.abs(bp.notes[i].midi - bp.notes[i - 1].midi);
      if (d > maxLeap) maxLeap = d;
    }
    assert.ok(maxLeap <= 7, `${id} bass max leap ${maxLeap} > 7 semitones`);
  }

  const windowPeak = (L, R, sr, t0, dur) => {
    const s0 = Math.max(0, Math.floor(t0 * sr));
    const s1 = Math.min(L.length, Math.floor((t0 + dur) * sr));
    let pk = 0;
    for (let i = s0; i < s1; i++) {
      const a = Math.max(Math.abs(L[i]), Math.abs(R[i]));
      if (a > pk) pk = a;
    }
    return pk;
  };
  const crestDb = (L, R, sr, t0, t1) => {
    const rms = windowRms(L, R, sr, t0, t1 - t0);
    const pk = windowPeak(L, R, sr, t0, t1 - t0);
    return 20 * Math.log10((pk + 1e-12) / (rms + 1e-12));
  };

  // Verify Chorus 1 hats & Chorus 2 ride stay clearly audible yet NEVER overbearing vs snare,
  // measuring actual composed offbeat cymbal events (skipping bars where the drummer naturally leaves space).
  const chart = compileChart(CHARTS['chicago-shuffle-A']);
  const dp = composeDrumTrack(chart);
  const dec = decodeWav(fs.readFileSync(path.join(OUT_DIR, 'audio', '01-stem-drums.wav')));
  const L = dec.channels[0];
  const R = dec.channels[1];
  const offHats = dp.events.filter(
    (e) => e.barIdx >= 4 && e.barIdx < 10 && 'HO'.includes(e.lane) && (e.beatInBar % 1) >= 0.50
      && !dp.events.some((o) => 'KSTMF'.includes(o.lane) && Math.abs(o.t - e.t) < 0.12),
  );
  const c1Snares = dp.events.filter((e) => e.barIdx >= 4 && e.barIdx < 10 && e.lane === 'S' && e.vel >= 0.5);
  assert.ok(offHats.length >= 6 && c1Snares.length >= 8, 'Expected Chorus 1 offbeat hats and backbeat snares');
  const hatAvg = offHats.reduce((s, e) => s + windowRms(L, R, dec.rate, e.t - 0.005, 0.09), 0) / offHats.length;
  const sn1Avg = c1Snares.reduce((s, e) => s + windowRms(L, R, dec.rate, e.t - 0.005, 0.09), 0) / c1Snares.length;
  const hatDbRel = 20 * Math.log10((hatAvg + 1e-9) / (sn1Avg + 1e-9));
  assert.ok(
    hatDbRel >= -17.5 && hatDbRel <= -8.0,
    `Chorus 1 offbeat hi-hat vs snare ratio out of balanced range: ${hatDbRel.toFixed(1)} dB`,
  );

  const offRides = dp.events.filter(
    (e) => e.barIdx >= 17 && e.barIdx < 23 && e.lane === 'R' && (e.beatInBar % 1) >= 0.50
      && !dp.events.some((o) => 'KSTMF'.includes(o.lane) && Math.abs(o.t - e.t) < 0.12),
  );
  const c2Snares = dp.events.filter((e) => e.barIdx >= 17 && e.barIdx < 23 && e.lane === 'S' && e.vel >= 0.5);
  assert.ok(offRides.length >= 6 && c2Snares.length >= 8, 'Expected Chorus 2 offbeat rides and backbeat snares');
  const rideAvg = offRides.reduce((s, e) => s + windowRms(L, R, dec.rate, e.t - 0.005, 0.09), 0) / offRides.length;
  const sn2Avg = c2Snares.reduce((s, e) => s + windowRms(L, R, dec.rate, e.t - 0.005, 0.09), 0) / c2Snares.length;
  const ridePk = Math.max(...offRides.map((e) => windowPeak(L, R, dec.rate, e.t - 0.005, 0.09)));
  const snare2Pk = Math.max(...c2Snares.map((e) => windowPeak(L, R, dec.rate, e.t - 0.005, 0.09)));
  const rideDbRel = 20 * Math.log10((rideAvg + 1e-9) / (sn2Avg + 1e-9));
  const ridePkBelowSnare = 20 * Math.log10((snare2Pk + 1e-9) / (ridePk + 1e-9));
  assert.ok(
    rideDbRel >= -17.5 && rideDbRel <= -8.0,
    `Chorus 2 offbeat ride vs snare ratio out of balanced range: ${rideDbRel.toFixed(1)} dB`,
  );
  assert.ok(
    ridePkBelowSnare >= 3.0,
    `Chorus 2 ride peak should sit >= 3.0 dB below snare peak, got ${ridePkBelowSnare.toFixed(1)} dB`,
  );

  const c1Crest = crestDb(L, R, dec.rate, 9.23, 36.92);
  const c2Crest = crestDb(L, R, dec.rate, 36.92, 64.61);
  assert.ok(c1Crest <= 17.5, `Chorus 1 drum crest factor too spiky/weak: ${c1Crest.toFixed(1)} dB > 17.5 dB`);
  assert.ok(c2Crest <= 17.5, `Chorus 2 drum crest factor too spiky/weak: ${c2Crest.toFixed(1)} dB > 17.5 dB`);
});

test('Asset vetting registry covers all 9 kits and 13 melodic instruments with Tier A pitch gates', () => {
  const regPath = path.join(__dirname, 'asset-registry.json');
  const repPath = path.join(OUT_DIR, 'vetting-report.json');
  assert.ok(fs.existsSync(regPath), 'Missing asset-registry.json');
  assert.ok(fs.existsSync(repPath), 'Missing vetting-report.json');
  const reg = JSON.parse(fs.readFileSync(regPath, 'utf8'));
  assert.equal(reg.kits.length, 9, `Expected 9 vetted kits, got ${reg.kits.length}`);
  assert.equal(reg.instruments.length, 13, `Expected 13 vetted instruments, got ${reg.instruments.length}`);

  for (const k of reg.kits) {
    assert.ok(['A', 'B', 'C'].includes(k.tier), `Invalid tier on kit ${k.id}`);
    const wavPath = path.join(OUT_DIR, k.auditionUrl);
    assert.ok(fs.existsSync(wavPath) && fs.statSync(wavPath).size > 50000, `Missing kit audition WAV: ${k.auditionUrl}`);
  }

  for (const ins of reg.instruments) {
    assert.ok(['A', 'B', 'C'].includes(ins.tier), `Invalid tier on inst ${ins.id}`);
    const wavPath = path.join(OUT_DIR, ins.auditionUrl);
    assert.ok(fs.existsSync(wavPath) && fs.statSync(wavPath).size > 50000, `Missing inst audition WAV: ${ins.auditionUrl}`);
    if (ins.tier === 'A') {
      assert.ok(ins.meanAbsCents != null && ins.meanAbsCents <= 18, `Tier A ${ins.id} meanAbsCents too high: ${ins.meanAbsCents}`);
      assert.ok(ins.maxAbsCents != null && ins.maxAbsCents <= 30, `Tier A ${ins.id} maxAbsCents too high: ${ins.maxAbsCents}`);
    }
  }
});

test('Virtual Guitar clean headroom, multi-bank articulation, and zero Guitar/Keys anchor collisions', () => {
  const mPath = path.join(OUT_DIR, 'metrics.json');
  assert.ok(fs.existsSync(mPath), 'Missing rendered metrics.json');
  const metrics = JSON.parse(fs.readFileSync(mPath, 'utf8'));
  const t1 = metrics.tracks.chicagoShuffleA;
  const t2 = metrics.tracks.texasShuffleECustom;

  assert.equal(t1.guitarKeysCollisions, 0, `Expected 0 Guitar/Keys beat 1 & 3 collisions on A shuffle, got ${t1.guitarKeysCollisions}`);
  assert.equal(t2.guitarKeysCollisions, 0, `Expected 0 Guitar/Keys beat 1 & 3 collisions on E custom, got ${t2.guitarKeysCollisions}`);

  for (const [name, tr] of [['chicagoShuffleA', t1], ['texasShuffleECustom', t2]]) {
    const vg = tr.virtualGuitarStats;
    assert.ok(vg, `Missing virtualGuitarStats on ${name}`);
    assert.ok(['hybrid', 'phys', 'sampled'].includes(vg.engine), `${name} unexpected VGtr engine: ${vg.engine}`);
    assert.ok(vg.diPeakDbfs <= -9.0 && vg.diPeakDbfs >= -20.0, `${name} VGtr DI peak out of clean Fender window: ${vg.diPeakDbfs} dBFS`);
    assert.ok(vg.totalNotes > 100, `${name} VGtr totalNotes unexpectedly low: ${vg.totalNotes}`);
    assert.equal(vg['lead-pm'] || 0, 0, `${name} expected 0 booming 4-string lead-pm BONK chords`);
    assert.equal(vg.handContacts, 0, `${name} expected 0 synthetic hand-contact clangs on clean polyphonic comping`);
    assert.equal(vg.slides, 0, `${name} expected 0 synthetic slide-friction chirps on clean polyphonic comping`);
  }

  // Verify 3-way Virtual Guitar & Keyboard engine comparison previews exist and are non-empty
  for (const abWav of [
    '04-gtr-A-hybrid-stringphys8.wav',
    '04-gtr-B-pure-phys-hiwatt.wav',
    '04-gtr-C-disjoint-rr-sampled.wav',
    '05-keys-A-moonlight-grand.wav',
    '05-keys-B-meta-piano.wav',
    '05-keys-C-rhodes-suitcase.wav',
  ]) {
    const p = path.join(OUT_DIR, 'audio', abWav);
    assert.ok(fs.existsSync(p) && fs.statSync(p).size > 100000, `Missing/empty comparison WAV: ${abWav}`);
  }

  // Objective Guitar Spectral Brightness Gate (fast radix-2 4096-pt Hann FFT across 10..60 s)
  const radix2Fft = (re, im) => {
    const n = re.length;
    for (let i = 1, j = 0; i < n; i++) {
      let bit = n >> 1;
      for (; j & bit; bit >>= 1) j ^= bit;
      j ^= bit;
      if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; }
    }
    for (let len = 2; len <= n; len <<= 1) {
      const ang = (-2 * Math.PI) / len;
      const wRe = Math.cos(ang), wIm = Math.sin(ang);
      for (let i = 0; i < n; i += len) {
        let uRe = 1, uIm = 0;
        const half = len >> 1;
        for (let j = 0; j < half; j++) {
          const a = i + j, b = a + half;
          const vr = re[b] * uRe - im[b] * uIm;
          const vi = re[b] * uIm + im[b] * uRe;
          re[b] = re[a] - vr; im[b] = im[a] - vi;
          re[a] += vr; im[a] += vi;
          const nRe = uRe * wRe - uIm * wIm;
          uIm = uRe * wIm + uIm * wRe;
          uRe = nRe;
        }
      }
    }
  };
  const gWav = decodeWav(fs.readFileSync(path.join(OUT_DIR, 'audio', '01-stem-guitar.wav')));
  const gx = gWav.channels[0];
  const sr = gWav.rate;
  const N = 4096;
  const re = new Float64Array(N);
  const im = new Float64Array(N);
  let pLow = 0, pHigh = 0, framesCount = 0;
  const kLoA = Math.round((100 * N) / sr), kLoB = Math.round((300 * N) / sr);
  const kHiA = Math.round((2000 * N) / sr), kHiB = Math.round((5000 * N) / sr);
  for (let off = 10 * sr; off + N < Math.min(gx.length, 60 * sr); off += sr) {
    for (let i = 0; i < N; i++) {
      re[i] = gx[off + i] * (0.5 - 0.5 * Math.cos((2 * Math.PI * i) / N));
      im[i] = 0;
    }
    radix2Fft(re, im);
    for (let k = kLoA; k <= kLoB; k++) pLow += re[k] * re[k] + im[k] * im[k];
    for (let k = kHiA; k <= kHiB; k++) pHigh += re[k] * re[k] + im[k] * im[k];
    framesCount++;
  }
  const bandTiltDb = 10 * Math.log10((pHigh / Math.max(1, framesCount) + 1e-18) / (pLow / Math.max(1, framesCount) + 1e-18));
  assert.ok(bandTiltDb >= -16.0, `Guitar stem too dark/muffled (2k-5kHz vs 100-300Hz = ${bandTiltDb.toFixed(1)} dB < -16.0 dB)`);
});

test('Studio production cohesion: LUFS stem balance, intimate stereo staging, true-stereo room, and shared swing lock', () => {
  const roomIR = loadStudioRoomIR();
  assert.ok(roomIR, 'Expected Dixon Studio Theatre room IR to load');
  assert.equal(roomIR.channels, 4, `Expected 4-channel true-stereo IR, got ${roomIR.channels}`);
  assert.ok(roomIR.length >= 20000, `Expected full room IR tail >= 20000 frames, got ${roomIR.length}`);

  const stemStats = {};
  for (const [key, wavName] of [
    ['drums', '01-stem-drums.wav'],
    ['bass', '01-stem-bass.wav'],
    ['guitar', '01-stem-guitar.wav'],
    ['keys', '01-stem-keys.wav'],
  ]) {
    const dec = decodeWav(fs.readFileSync(path.join(OUT_DIR, 'audio', wavName)));
    const m = measure(dec.channels, dec.rate);
    let sL = 0, sR = 0;
    for (let i = 0; i < dec.channels[0].length; i++) {
      sL += dec.channels[0][i] * dec.channels[0][i];
      sR += dec.channels[1][i] * dec.channels[1][i];
    }
    stemStats[key] = {
      lufs: m.integratedLUFS,
      lrDb: 10 * Math.log10((sL + 1e-12) / (sR + 1e-12)),
    };
  }

  assert.ok(stemStats.drums.lufs >= -23.5 && stemStats.drums.lufs <= -18.0, `Drums LUFS out of desk band: ${stemStats.drums.lufs.toFixed(2)}`);
  const bassRel = stemStats.bass.lufs - stemStats.drums.lufs;
  const gtrRel = stemStats.guitar.lufs - stemStats.drums.lufs;
  const keysRel = stemStats.keys.lufs - stemStats.drums.lufs;
  assert.ok(bassRel >= -3.0 && bassRel <= 1.5, `Bass relative to drums out of range: ${bassRel.toFixed(2)} dB`);
  assert.ok(gtrRel >= -4.5 && gtrRel <= -0.5, `Guitar relative to drums out of range: ${gtrRel.toFixed(2)} dB`);
  assert.ok(keysRel >= -6.5 && keysRel <= -1.5, `Keys relative to drums out of range: ${keysRel.toFixed(2)} dB`);
  assert.ok(Math.abs(stemStats.guitar.lrDb) <= 2.2, `Guitar stereo balance too wide: ${stemStats.guitar.lrDb.toFixed(2)} dB`);
  assert.ok(Math.abs(stemStats.keys.lrDb) <= 2.2, `Keys stereo balance too wide: ${stemStats.keys.lrDb.toFixed(2)} dB`);

  // Verify v12 mix-bus glue compression & master crest control
  const metrics = JSON.parse(fs.readFileSync(path.join(OUT_DIR, 'metrics.json'), 'utf8'));
  const mm = metrics.tracks.chicagoShuffleA.mixMetrics;
  assert.ok(mm, 'Missing mixMetrics on chicagoShuffleA');
  assert.ok(
    mm.busGlueMaxGrDb >= 0.8 && mm.busGlueMaxGrDb <= 6.0,
    `Bus glue max GR out of musical range: ${mm.busGlueMaxGrDb} dB`,
  );
  assert.ok(
    mm.masterCrestDb <= 14.8,
    `Master crest too spiky/unglued: ${mm.masterCrestDb} dB > 14.8 dB`,
  );

  // Verify shared swing clock lock on chicago-shuffle-A
  const chart = compileChart(CHARTS['chicago-shuffle-A']);
  const drums = composeDrumTrack(chart);
  const clock = createGrooveClock(chart, drums);
  const guitar = composeGuitarTrack(chart, drums, { cues: clock });
  const cues = createBandCues(chart, drums, guitar);
  const piano = composePianoTrack(chart, { cues });

  const deltasMs = [];
  const offCymbals = drums.events.filter((e) => 'HOR'.includes(e.lane) && (e.beatInBar % 1) >= 0.50 && (e.beatInBar % 1) <= 0.85);
  const collectOffbeatDeltas = (onsets) => {
    for (const t of onsets) {
      let best = Infinity;
      for (const c of offCymbals) {
        const d = Math.abs(t - c.t) * 1000;
        if (d < best) best = d;
      }
      if (best < 45) deltasMs.push(best);
    }
  };
  const gAnchors = [];
  for (const e of guitar.events) {
    const bar = chart.bars[e.barIdx];
    const bt = (e.at - bar.tStart) / chart.spb;
    if ((bt % 1) >= 0.50 && (bt % 1) <= 0.85 && !gAnchors.some((x) => Math.abs(x - e.at) < 0.08)) gAnchors.push(e.at);
  }
  const pAnchors = [];
  for (const e of piano.events) {
    const bar = chart.bars[e.barIdx];
    const bt = (e.t - bar.tStart) / chart.spb;
    if ((bt % 1) >= 0.50 && (bt % 1) <= 0.85 && !pAnchors.some((x) => Math.abs(x - e.t) < 0.08)) pAnchors.push(e.t);
  }
  collectOffbeatDeltas(gAnchors);
  collectOffbeatDeltas(pAnchors);
  assert.ok(deltasMs.length >= 10, `Expected >= 10 matched swung offbeat events, got ${deltasMs.length}`);
  deltasMs.sort((a, b) => a - b);
  const medianDelta = deltasMs[deltasMs.length >> 1];
  assert.ok(medianDelta <= 12.0, `Median offbeat swing delta vs drummer too loose: ${medianDelta.toFixed(2)} ms`);
});

test('Harmonic truth: 100% valid chord tones on Guitar & Rhodes, no bare tritones, no b3+3 clash', () => {
  const customBb = {
    id: 'test-bb-harmony',
    title: 'Bb Harmony Gate',
    key: { tonic: 'Bb', tonicPc: 10, mode: 'blues' },
    tempo: 96,
    beatsPerBar: 4,
    seed: 777,
    sections: [
      {
        name: 'Chorus',
        role: 'chorus2',
        energy: 4,
        feel: 'ride',
        bars: ['Bb7', 'Eb7', 'Bb7', 'Fm7', 'Eb7', 'Edim7', 'Bb7', 'G7b9', 'Cm7', 'F7', ['Bb7', 'G7'], ['Cm7', 'F7']],
      },
      { name: 'Ending', role: 'ending', energy: 4, feel: 'ending', bars: ['Bb13'] },
    ],
  };

  for (const spec of [CHARTS['chicago-shuffle-A'], CHARTS['texas-shuffle-E-custom'], customBb]) {
    const chart = compileChart(spec);
    const drums = composeDrumTrack(chart);
    const clock = createGrooveClock(chart, drums);
    const guitar = composeGuitarTrack(chart, drums, { cues: clock });
    const cues = createBandCues(chart, drums, guitar);
    const piano = composePianoTrack(chart, { cues });

    // 1. Every Guitar chord grip must have >= 3 distinct PCs, required 3rd+7th, and 100% valid chord tones
    for (const bar of chart.bars) {
      for (const ch of bar.chords) {
        const { allowed, required } = VALID_CHORD_INTERVALS(ch);
        const allowedSet = new Set(allowed);
        for (const preferAlt of [false, true]) {
          const g = resolveChordGrip(ch, 5.5, preferAlt);
          assert.ok(g, `${spec.id} bar ${bar.barIdx + 1} (${ch.symbol}): no guitar grip found`);
          const ivs = g.midis.map((m) => ((m - ch.rootPc) % 12 + 12) % 12);
          const ivSet = new Set(ivs);
          assert.ok(ivSet.size >= 3, `${spec.id} ${ch.symbol} guitar grip has < 3 distinct PCs: ${JSON.stringify(ivs)}`);
          for (const iv of ivs) {
            assert.ok(allowedSet.has(iv), `${spec.id} ${ch.symbol} guitar illegal interval ${iv} in [${ivs}]`);
          }
          for (const req of required) {
            assert.ok(ivSet.has(req), `${spec.id} ${ch.symbol} guitar missing guide tone ${req} in [${ivs}]`);
          }
        }
      }
    }

    // 2. Every Rhodes chord onset (>= 2 notes within 60 ms) must have >= 3 distinct PCs, 100% valid tones, and no b3+3 clash
    const findChordAt = (bar, t) => {
      if (bar.chords.length === 1) return bar.chords[0];
      const beat = (t - bar.tStart) / chart.spb;
      return beat < 1.85 ? bar.chords[0] : bar.chords[1];
    };
    const byBar = new Map();
    for (const ev of piano.events) {
      if (!byBar.has(ev.barIdx)) byBar.set(ev.barIdx, []);
      byBar.get(ev.barIdx).push(ev);
    }
    for (const [bi, evs] of byBar.entries()) {
      const bar = chart.bars[bi];
      evs.sort((a, b) => a.t - b.t);
      // Verify every single piano note belongs to its active chord's valid interval set
      for (const ev of evs) {
        const ch = findChordAt(bar, ev.t);
        const { allowed } = VALID_CHORD_INTERVALS(ch);
        const iv = ((ev.midi - ch.rootPc) % 12 + 12) % 12;
        assert.ok(allowed.includes(iv), `${spec.id} bar ${bi + 1} (${ch.symbol}): Rhodes illegal interval ${iv} (MIDI ${ev.midi})`);
      }
      // Cluster simultaneous note onsets (60 ms window)
      const clusters = [];
      for (const ev of evs) {
        const last = clusters[clusters.length - 1];
        if (last && ev.t - last[0].t <= 0.085) last.push(ev);
        else clusters.push([ev]);
      }
      for (const cl of clusters) {
        if (cl.length >= 2) {
          const pcs = new Set(cl.map((e) => ((e.midi % 12) + 12) % 12));
          assert.ok(pcs.size >= 3, `${spec.id} bar ${bi + 1}: Rhodes chord has only ${pcs.size} distinct PCs (bare tritone?)`);
        }
      }
      // Check zero b3 + 3 simultaneous overlap (< 120 ms apart)
      for (let i = 0; i < evs.length; i++) {
        for (let j = i + 1; j < evs.length; j++) {
          if (evs[j].t - evs[i].t >= 0.12) break;
          const ch = findChordAt(bar, evs[i].t);
          if (ch.family === 'dom') {
            const ivA = ((evs[i].midi - ch.rootPc) % 12 + 12) % 12;
            const ivB = ((evs[j].midi - ch.rootPc) % 12 + 12) % 12;
            assert.ok(!((ivA === 3 && ivB === 4) || (ivA === 4 && ivB === 3)), `${spec.id} bar ${bi + 1}: Rhodes b3+3 clash`);
          }
        }
      }
      // Keyboard phrasing gate: single-note melodic answers inside a bar must move smoothly (<= 7 semitones)
      const soloLines = clusters.filter((cl) => cl.length === 1);
      for (let k = 1; k < soloLines.length; k++) {
        const dt = soloLines[k][0].t - soloLines[k - 1][0].t;
        if (dt > 0.08 && dt < 0.9 * chart.spb) {
          const leap = Math.abs(soloLines[k][0].midi - soloLines[k - 1][0].midi);
          assert.ok(leap <= 7, `${spec.id} bar ${bi + 1}: keyboard phrase leap ${leap} > 7 semitones`);
        }
      }
    }

    // Keyboard rhythmic variety gate: >= 3 distinct beat-slot buckets used across choruses (no beat-2-only wall)
    const chorusBeats = new Set();
    for (const ev of piano.events) {
      const bar = chart.bars[ev.barIdx];
      if (!bar || (bar.sectionRole !== 'chorus1' && bar.sectionRole !== 'chorus2')) continue;
      const bt = (ev.t - bar.tStart) / chart.spb;
      chorusBeats.add(Math.round(bt * 3) / 3);
    }
    if (chart.bars.some((b) => b.sectionRole === 'chorus1' || b.sectionRole === 'chorus2')) {
      assert.ok(chorusBeats.size >= 3, `${spec.id}: keyboard comping too monotonous (${chorusBeats.size} beat buckets)`);
    }
  }
});
