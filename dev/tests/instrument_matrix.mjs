// Multi-instrument x tuning CI matrix (P4): verifies portable Musical Scene contract,
// reverse chord decoder (identifyChords) across re-entrant & non-standard tunings,
// banjo short 5th-string fret-5 physical guard, and cold-load lazy script hygiene.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import vm from 'node:vm';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');

function loadChords() {
  const w = {
    console,
    window: null,
    document: { createElement: () => ({ style: {}, setAttribute() {}, appendChild() {}, classList: { add() {}, toggle() {} } }), head: { appendChild() {} } },
  };
  w.window = w;
  vm.runInNewContext(read('dev/src/fretboard/chords.js'), w);
  return w.IntervalChords;
}

function loadScene() {
  const code = read('dev/src/page/module/01-core-dom-theory.js');
  const start = code.indexOf('/* Portable Musical Scene v1:');
  assert.ok(start > 0, 'IntervalScene block missing in 01-core-dom-theory.js');
  const w = { console, window: null, URLSearchParams };
  w.window = w;
  w.globalThis = w;
  vm.runInNewContext(code.slice(start), w);
  return w.IntervalScene;
}

const MATRIX = [
  { id: 'guitar-std', family: 'guitar', strings: 6, midi: [40, 45, 50, 55, 59, 64], starts: [0, 0, 0, 0, 0, 0], frets: 22, capo: 0 },
  { id: 'guitar-dropd', family: 'guitar', strings: 6, midi: [38, 45, 50, 55, 59, 64], starts: [0, 0, 0, 0, 0, 0], frets: 22, capo: 0 },
  { id: 'bass-std', family: 'bass', strings: 4, midi: [28, 33, 38, 43], starts: [0, 0, 0, 0], frets: 20, capo: 0 },
  { id: 'uke-high-g', family: 'ukulele', strings: 4, midi: [67, 60, 64, 69], starts: [0, 0, 0, 0], frets: 15, capo: 0, reentrant: true },
  { id: 'uke-low-g', family: 'ukulele', strings: 4, midi: [55, 60, 64, 69], starts: [0, 0, 0, 0], frets: 15, capo: 0 },
  { id: 'banjo-open-g', family: 'banjo', strings: 5, midi: [67, 50, 55, 59, 62], starts: [5, 0, 0, 0, 0], frets: 22, capo: 0, reentrant: true },
];

test('IntervalScene round-trips musical setup and strips transient UI state', () => {
  const S = loadScene();
  const dirty = {
    key: 'C',
    scale: 'dorian',
    chord: 'G/B',
    bars: ['C', 'Am', 'F', 'G'],
    tempo: 84,
    meter: '4/4',
    region: { from: 2, to: 6 },
    targets: ['C', 'B'],
    name: 'One note moves',
    hint: { view: 'parallel', lens: 'follow', badKey: 'drop-me' },
    playhead: 12.4,
    mic: true,
    sheet: 'track',
  };
  const href = S.href('jam', dirty);
  assert.ok(href.startsWith('#/jam?'), href);
  assert.ok(!href.includes('playhead'), 'playhead leaked into portable scene');
  assert.ok(!href.includes('mic'), 'mic leaked into portable scene');
  assert.ok(!href.includes('badKey'), 'unknown hint leaked into portable scene');
  const parsed = JSON.parse(JSON.stringify(S.fromParams(href)));
  assert.equal(parsed.tonic, 'C');
  assert.equal(parsed.scale, 'dorian');
  assert.equal(parsed.chord, 'G/B');
  assert.deepEqual(parsed.bars, ['C', 'Am', 'F', 'G']);
  assert.equal(parsed.tempo, 84);
  assert.equal(parsed.meter, '4/4');
  assert.deepEqual(parsed.region, { from: 2, to: 6 });
  assert.deepEqual(parsed.targets, ['C', 'B']);
  assert.deepEqual(parsed.hint, { view: 'parallel', lens: 'follow' });
  assert.equal(parsed.playhead, undefined);
});

test('identifyChords surfaces ranked synonyms and tracks true lowest sounding pitch across tunings', () => {
  const C = loadChords();
  // C6 vs Am7 with C in the bass
  const cBass = C.identifyChords([48, 52, 55, 57]);
  assert.equal(cBass[0].symbol, 'C6');
  assert.ok(cBass.some((h) => h.symbol === 'Am7/C'), 'expected Am7/C alternative alongside C6');
  // Am7 vs C6 with A in the bass
  const aBass = C.identifyChords([45, 48, 52, 55]);
  assert.equal(aBass[0].symbol, 'Am7');
  assert.ok(aBass.some((h) => h.symbol === 'C6/A'), 'expected C6/A alternative alongside Am7');
  // G/B inversion
  const gb = C.identifyChords([47, 50, 55, 59]);
  assert.equal(gb[0].symbol, 'G/B');
  assert.equal(gb[0].bassName, 'B');
  // High-G re-entrant ukulele open strings: G4(67), C4(60), E4(64), A4(69) -> lowest is C4 (C6), NOT G4!
  const uke = C.identifyChords([67, 60, 64, 69]);
  assert.equal(uke[0].bassMidi, 60);
  assert.equal(uke[0].symbol, 'C6');
  assert.ok(uke.some((h) => h.symbol === 'Am7/C'));
  // Low-G ukulele: G3(55), C4(60), E4(64), A4(69) -> lowest is G3!
  const lowG = C.identifyChords([55, 60, 64, 69]);
  assert.equal(lowG[0].bassMidi, 55);
  assert.equal(lowG[0].bassName, 'G');
});

test('banjo short 5th string is never fretted below fret 5 across chords', () => {
  const C = loadChords();
  const banjo = MATRIX.find((i) => i.id === 'banjo-open-g');
  for (const sym of ['G', 'C', 'D', 'Am', 'G/B', 'Em']) {
    const p = C.parse(sym);
    const v = C.voicings(p, banjo);
    const allGrips = v.fams.flatMap((f) => f.rows.flatMap((r) => r.grips));
    assert.ok(allGrips.length > 0, `expected banjo voicings for ${sym}`);
    for (const g of allGrips) {
      const f5 = g.frets[0];
      assert.ok(f5 === null || f5 === 0 || f5 >= 5, `illegal fret ${f5} on banjo short 5th string for ${sym}`);
    }
  }
});

test('all 6 matrix instruments produce valid non-empty voicings for core chords', () => {
  const C = loadChords();
  for (const inst of MATRIX) {
    for (const sym of ['C', 'G', 'Am', 'F']) {
      const p = C.parse(sym);
      const v = C.voicings(p, inst);
      assert.ok(v.count > 0, `${inst.id} produced 0 voicings for ${sym}`);
    }
  }
});

test('index.html keeps sliderule.js and readtools.js lazy-loaded out of cold load', () => {
  const html = read('index.html');
  assert.ok(!/<script[^>]+src=["'][^"']*sliderule\.js/i.test(html), 'sliderule.js must stay lazy-loaded');
  assert.ok(!/<script[^>]+src=["'][^"']*readtools\.js/i.test(html), 'readtools.js must stay lazy-loaded');
  const bytes = Buffer.byteLength(html, 'utf8');
  assert.ok(bytes < 1_650_000, `index.html exceeded budget: ${bytes} bytes`);
});

function loadJamGearAndWin5() {
  const code = read('dev/src/page/module/05-udf-studio.js');
  const gearStart = code.indexOf('window.IntervalJamGear = (() => {');
  const gearEnd = code.indexOf('function tl(t)', gearStart);
  assert.ok(gearStart > 0 && gearEnd > gearStart, 'IntervalJamGear block missing in 05-udf-studio.js');
  const osStart = code.indexOf('function os(t, e, n) {');
  const osEnd = code.indexOf('function Fi(t, e = 5)', osStart);
  assert.ok(osStart > 0 && osEnd > osStart, 'os() block missing in 05-udf-studio.js');
  const w = {
    console,
    window: null,
    tl: (notes) => ({ fingers: new Map(notes.map((n) => [n.id, 1])), base: 1, span: 4, stretches: 0 }),
    ss: (t) => t,
  };
  w.window = w;
  vm.runInNewContext(code.slice(gearStart, gearEnd) + '\n' + code.slice(osStart, osEnd), w);
  return w.IntervalJamGear;
}

test('IntervalJamGear classifies I/vi, IV/ii, V/iii, borrowed chords & modal parent keys honestly', () => {
  const G = loadJamGearAndWin5();
  const gtr = MATRIX.find((i) => i.id === 'guitar-std');
  const uke = MATRIX.find((i) => i.id === 'uke-high-g');
  const bnj = MATRIX.find((i) => i.id === 'banjo-open-g');
  // C major
  assert.equal(G.classify(0, 0, 'major', gtr).lane, 'home');
  assert.equal(G.classify(9, 0, 'major', gtr).lane, 'home');
  assert.equal(G.classify(5, 0, 'major', gtr).lane, 'up');
  assert.equal(G.classify(2, 0, 'major', gtr).lane, 'up');
  assert.equal(G.classify(7, 0, 'major', gtr).lane, 'down');
  assert.equal(G.classify(4, 0, 'major', gtr).lane, 'down');
  const bb = G.classify(10, 0, 'major', gtr);
  assert.equal(bb.lane, 'borrowed');
  assert.equal(bb.fretDelta, -2);
  // A minor (parent C major)
  assert.equal(G.classify(9, 9, 'minor', gtr).lane, 'home');
  assert.equal(G.classify(0, 9, 'minor', gtr).lane, 'home');
  assert.equal(G.classify(2, 9, 'minor', gtr).lane, 'up');
  assert.equal(G.classify(7, 9, 'minor', gtr).lane, 'down');
  // A Dorian (parent G major = 7): G = home, Am = up (ii), D = down (V)
  assert.equal(G.classify(7, 9, 'dorian', gtr).lane, 'home');
  assert.equal(G.classify(9, 9, 'dorian', gtr).lane, 'up');
  assert.equal(G.classify(2, 9, 'dorian', gtr).lane, 'down');
  // Non-4ths / re-entrant instruments never claim string-shift shortcuts
  assert.ok(!/str\b/i.test(G.classify(5, 0, 'major', uke).short), 'ukulele must not claim +1 str');
  assert.ok(!/str\b/i.test(G.classify(7, 0, 'major', bnj).short), 'banjo must not claim -1 str');
});

test('portable 5-fret window (win5) works across all 6 matrix instruments and obeys banjo fret-5 guard', () => {
  const G = loadJamGearAndWin5();
  const cMajorPcs = new Set([0, 2, 4, 5, 7, 9, 11]);
  const key = { has: (midi) => cMajorPcs.has(((midi % 12) + 12) % 12) };
  for (const inst of MATRIX) {
    const adapter = {
      strings: inst.strings,
      frets: inst.frets,
      minFret: 0,
      starts: inst.starts,
      midiAt: (s, f) => inst.midi[s] + f,
    };
    const wins = G.win5(key, adapter);
    assert.ok(wins.length >= 3, `${inst.id} expected >= 3 win5 windows`);
    for (const win of wins) {
      assert.ok(win.notes.length > 0, `${inst.id} ${win.id} should not be empty`);
      if (inst.id === 'banjo-open-g') {
        for (const n of win.notes) {
          if (n.s === 0) assert.ok(n.f === 0 || n.f >= 5, `illegal banjo short 5th string fret ${n.f} in ${win.id}`);
        }
      }
    }
  }
});

test('dynamic warpOffsets detects zero warp on all-fourths bass and B-string warp on guitar', () => {
  const fg = read('dev/src/lenses/engine/fingering.js');
  const start = fg.indexOf('function warpOffsets(tun)');
  const end = fg.indexOf('function rectStack(', start);
  assert.ok(start > 0 && end > start, 'warpOffsets missing in fingering.js');
  const w = {};
  vm.runInNewContext(fg.slice(start, end) + '\nglobalThis.warpOffsets = warpOffsets;', w);
  const bass4 = { n: 4, open: [28, 33, 38, 43] };
  const bass5 = { n: 5, open: [23, 28, 33, 38, 43] };
  const gtrStd = { n: 6, open: [40, 45, 50, 55, 59, 64] };
  const gtrDropD = { n: 6, open: [38, 45, 50, 55, 59, 64] };
  assert.deepEqual(JSON.parse(JSON.stringify(w.warpOffsets(bass4))), [0, 0, 0, 0]);
  assert.deepEqual(JSON.parse(JSON.stringify(w.warpOffsets(bass5))), [0, 0, 0, 0, 0]);
  const gOff = JSON.parse(JSON.stringify(w.warpOffsets(gtrStd)));
  assert.equal(gOff[3], 0);
  assert.equal(gOff[4], 1);
  assert.equal(gOff[5], 1);
  const dOff = JSON.parse(JSON.stringify(w.warpOffsets(gtrDropD)));
  assert.equal(dOff[4], 1);
});

test('GUIDED_PATH IDs all exist in content.json and are not retired in IV_LIB_MOVED', () => {
  const lib2 = read('dev/src/library/lib2.js');
  const m = /GUIDED_PATH\s*=\s*(\[[\s\S]*?\n\s*\])/.exec(lib2);
  assert.ok(m, 'GUIDED_PATH not found in lib2.js');
  const pathList = vm.runInNewContext(m[1]);
  assert.equal(pathList.length, 6, 'GUIDED_PATH must have 6 stages');
  const content = JSON.parse(read('content.json'));
  const validIds = new Set(content.readings.map((r) => r.id));
  const boot = read('dev/src/page/module/07-library-stand-practice.js');
  const mm = /IV_LIB_MOVED\s*=\s*(\{[\s\S]*?\})/.exec(boot);
  const moved = mm ? new Set(Object.keys(vm.runInNewContext('(' + mm[1] + ')'))) : new Set();
  for (const st of pathList) {
    for (const id of st.items) {
      assert.ok(validIds.has(id), `GUIDED_PATH ${st.id} references missing reading ${id}`);
      assert.ok(!moved.has(id), `GUIDED_PATH ${st.id} references moved/retired reading ${id}`);
    }
  }
});

test('cold-load byte budgets stay under Jam (2143 KB) and Fretboard (2450 KB) caps', () => {
  const sz = (f) => (fs.existsSync(path.join(ROOT, f)) ? fs.statSync(path.join(ROOT, f)).size : 0);
  const jamBytes = ['index.html', 'folio.css', 'jam.css', 'band-v2.js', 'tracks-v2.json', 'content.json'].reduce((a, f) => a + sz(f), 0);
  const fbBytes = ['index.html', 'folio.css', 'fb.js', 'lenses.js', 'content.json'].reduce((a, f) => a + sz(f), 0);
  assert.ok(jamBytes <= 2143 * 1024, `Jam cold load exceeded cap: ${jamBytes} > ${2143 * 1024}`);
  assert.ok(fbBytes <= 2450 * 1024, `Fretboard cold load exceeded cap: ${fbBytes} > ${2450 * 1024}`);
});

test('publish allowlist and release.json manifest match built artifacts cleanly', () => {
  const pub = spawnSync(process.execPath, ['dev/tools/publish_manifest.mjs', '--check'], { cwd: ROOT, encoding: 'utf8' });
  assert.equal(pub.status, 0, `publish_manifest failed:\n${pub.stdout}\n${pub.stderr}`);
  const rel = spawnSync(process.execPath, ['tools/release.mjs', 'check'], { cwd: ROOT, encoding: 'utf8' });
  assert.equal(rel.status, 0, `release.mjs check failed:\n${rel.stdout}\n${rel.stderr}`);
});
