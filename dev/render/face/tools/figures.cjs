'use strict';
// node tools/figures.cjs      every figure in every lesson, on the one neck: the places raised are the places the lesson wrote, on the right instrument, named as the lesson names them. Lists any that cannot be shown, and why.
const { load } = require('./engines.cjs'), T = require('../../../../content-text.json'), BAD = /undefined|null|NaN|<|&[a-z]+;/; let n = 0, bad = 0, rows = 0, grips = 0, clicks = 0; const caught = new Set(), said = new Map(), ok = (y, what, more) => { n++; if (y) return; bad++; caught.add(more[0]); const c = said.get(what) || 0; said.set(what, c + 1); if (c < 4) console.log('  WRONG ' + what + ': ' + JSON.stringify(more).slice(0, 300)); };

// An independent reading of the card. Nothing here takes a list of expected
// notes from the adapter. Compare addresses as well as pitches (unisons).
const library = require('../../../../content.json').readings;
const base = { hand: 'right', top: 'thin', spacing: 'compressed' };
const cell = p => p.s + ':' + p.f, set = a => [...new Set(a)].sort().join(), cells = a => set(a.map(cell));
const pitch = (sc, p) => sc.strings[p.s].midi + p.f, pcs = (sc, a) => set(a.map(p => pitch(sc, p) % 12));
const up = sc => sc.notes.filter(n => n.solid && !n.dim);
const play = (sc, id) => (id ? sc.plays.find(p => p.id === id) : sc.plays[0])?.steps || [];
const shows = (sc, want) => cells(up(sc)) === cells(want);
const sounds = (sc, want) => play(sc).map(cell).join() === want.map(cell).join();
const contact = (sc, string, fret) => { const s = sc.strings.length - string; return { s, f: fret || sc.strings[s].start || 0 }; };
const triad = (sc, ch) => {
  const notes = up(sc).filter(n => ['root', 'home', 'tone'].includes(n.role));
  return pcs(sc, notes) === set(ch.tones.map(t => t.pc)) && pcs(sc, play(sc, 'chord')) === pcs(sc, notes)
    && notes.every(n => (n.role === 'root') === (n.midi % 12 === ch.pc))
    && play(sc, 'chord').every(p => notes.some(n => cell(n) === cell(p)));
};
function checkLens(x, at, f, api, r) {
  const { kit: K, model, figures, 'view-neck': neck } = api, s = x.setup || {}, o = x.opts || {};
  const key = K.makeKey(s.tonic || 'A', s.scale || 'major'), tun = r?.instrument === 'ukulele' ? K.tuningFor('ukulele', 'ukuleleHighG') : K.tuningFor('guitar', 'standard');
  const scenes = f.state ? [model.scene(model.clean({ box: 1, ref: { s: 0, f: 12 }, ...f.state }))] : f.views.map((_, i) => figures.scene(base, f, i));
  const [sc] = scenes, notes = up(sc), steps = play(sc), keyPC = k => set(k.degrees.map(d => d.pc));
  if (f.state) { const clean = model.scene(model.clean(f.state)); ok(cells(up(clean)) === cells(notes) && play(clean).length === steps.length, 'the same lesson from a clean start', [at]); }
  ok(sc.strings.length === tun.n && notes.length && steps.length, 'picture and music on the lesson instrument', [at]);
  if ((o.labels || x.labels) === 'degrees') ok(notes.every(n => n.label === K.degreeOf(key, n.midi)), 'degrees as written', [at, notes.map(n => n.label)]);
  switch (x.lens) {
    case 'atlas': {
      const boxes = neck.boxes(model.clean({ ...s, sys: o.sys })), box = boxes.find(z => z.letter === o.fam);
      if (o.view === 'map') {
        ok(sc.ink.filter(p => p.t === 'wash').length >= 5 && pcs(sc, steps) === keyPC(key), 'each position on the map', [at]); break;
      }
      const ch = K.chordOf(key, o.chord ?? 0, false);
      const wanted = box.notes.filter(p => o.layer === 'root' ? p.pc === key.tpc : o.layer === 'penta' ? K.core(key).pcs.has(p.pc) : o.layer === 'chord' ? ch.tones.some(t => p.pc === t.pc) : true);
      const front = sc.notes.filter(n => !n.dim && n.role !== 'rest');
      ok(cells(front) === cells(wanted) && cells(steps) === cells(wanted), 'the requested family and layer in picture and playback', [at, cells(wanted), cells(front), cells(steps)]);
      if (o.view === 'seams') ok(new Set(sc.ink.filter(p => p.t === 'line' && p.tone.startsWith('box:')).map(p => p.tone)).size >= 2, 'bands for the neighbouring positions', [at, sc.ink.map(p => p.t)]);
      if (o.chord != null) {
        ok(triad(sc, ch), 'the selected chord marked and played', [at, ch.name, pcs(sc, play(sc, 'chord'))]);
        ok(front.every(n => n.role === (n.midi % 12 === key.tpc ? 'home' : n.midi % 12 === ch.pc ? 'root' : ch.tones.some(t => n.midi % 12 === t.pc) ? 'tone' : K.core(key).pcs.has(n.midi % 12) ? 'scale' : 'colour')), 'every role on the selected scale', [at]);
      }
      break;
    }
    case 'roots':
      ok(shows(sc, K.places(tun).filter(p => p.midi % 12 === key.tpc)) && pcs(sc, steps) === String(key.tpc), 'every root', [at]); break;
    case 'string':
      ok([...notes, ...steps].every(p => p.s === o.string) && pcs(sc, steps) === keyPC(key) && cells(notes) === cells(steps), 'the numbered string', [at, o.string, cells(notes)]); break;
    case 'same': {
      const m = x.anchor ? tun.open[x.anchor[0]] + x.anchor[1] : notes.find(n => n.ring === 'held')?.midi;
      const all = K.places(tun).filter(p => p.midi === m);
      ok(all.length > 1 && cells(notes.filter(n => ['same', 'held'].includes(n.ring))) === cells(all) && cells(play(sc, 'match')) === cells(all), 'all places for the exact pitch', [at, m]); break;
    }
    case 'interval':
      ok(steps.length === 2 && pitch(sc, steps[1]) - pitch(sc, steps[0]) === (o.iv === 'M3' ? 4 : 3)
        && steps.every(p => notes.some(n => cell(n) === cell(p))) && (x.anchor ? cell(steps[0]) === x.anchor.join(':') : pitch(sc, steps[0]) % 12 === key.tpc), 'the named interval from its anchor', [at, cells(steps)]); break;
    case 'seam': {
      const octave = o.shape === 'P8';
      ok(steps.length > 2 && shows(sc, steps) && (!x.anchor || cell(steps[0]) === x.anchor.join(':'))
        && steps.slice(1).every((p, i) => p.s - steps[i].s === (octave ? 2 : 1) && pitch(sc, p) - pitch(sc, steps[i]) === (octave ? 12 : 5)), 'the chain across the strings', [at, cells(steps)]); break;
    }
    case 'voice': {
      const lines = [1, 4, 0].map(d => { const c = K.chordOf(key, d, true); return set([c.tones[1].pc, c.tones[3].pc]); });
      ok(shows(sc, steps) && steps.length === 6 && steps.every(p => p.f >= s.fg.from && p.f <= s.fg.from + 3) && lines.every((pair, i) => pair === pcs(sc, steps.slice(2 * i, 2 * i + 2))), 'thirds and sevenths of ii V I in position', [at, lines]); break;
    }
    case 'grow': {
      const chord = K.chordOf(key, 0, false);
      ok([...notes, ...steps].every(n => n.f >= s.fg.from && n.f <= s.fg.from + 3) && pcs(sc, notes) === set(chord.tones.map(t => t.pc)) && cells(notes) === cells(steps), 'the first stage within the hand', [at]); break;
    }
    case 'caged': {
      const forms = K.F.cagedForms({ key, tun }, key.tpc, 'maj').slice(0, 5);
      ok(shows(sc, forms.flatMap(g => g.positions)) && cells(steps) === cells(notes) && steps.length === forms.flatMap(g => g.positions).length, 'all five shapes as written', [at]); break;
    }
    case 'home': {
      const other = o.kind === 'relative' ? K.makeKey('A', 'minor') : K.makeKey(s.tonic, s.scale === 'minor' ? 'dorian' : 'minor');
      for (const [i, k] of [key, other].entries()) {
        const scene = scenes[i], front = scene && up(scene);
        ok(scene && pcs(scene, front) === keyPC(k) && front.every(n => (n.role === 'home') === (n.midi % 12 === k.tpc)) && pcs(scene, play(scene)) === keyPC(k) && play(scene).every(p => front.some(n => cell(n) === cell(p))) && front.every(n => n.f >= Math.max(0, s.fg.from - 1) && n.f <= s.fg.from + 4), 'home and comparison under one hand', [at, K.keyWords(k)]);
      }
      if (o.kind === 'relative') ok(scenes[1] && cells(notes) === cells(up(scenes[1])), 'relative homes keep every fret', [at]);
      break;
    }
    default: ok(false, 'a specific check for this lens', [at]);
  }
}
function checkGrips(x, at, api) {
  const { figures, 'view-chords': book, kit: K } = api, list = x.chords.split(','), f = figures.grips(x.chords, x.title);
  rows++; grips += list.length;
  ok(f?.views.length === list.length, 'a button per requested grip', [at, x.chords, f?.views.length]);
  if (!f) return;
  ok(new Set(f.views.map(v => v.label)).size === new Set(list).size, 'an identifiable label for each address', [at, list]);
  const key = K.makeKey('C', 'major'), tun = K.tuningFor('guitar', 'standard');
  list.forEach((token, i) => {
    if (!f.views[i]) return;
    const [sym, where] = token.split(/[:@]/), ch = book.read(sym), sc = figures.scene(base, f, i), notes = up(sc), steps = play(sc);
    ok(notes.length && notes.every(n => ch.by.get(n.midi % 12)?.name === n.name) && steps.length === notes.length && cells(steps) === cells(notes), 'named chord shown and sounded', [at, token, notes.map(n => n.name)]);
    if (token.includes(':')) {
      const str = where.split('/')[0], frets = str.includes('.') ? str.split('.') : [...str];
      ok(frets.length === sc.strings.length && shows(sc, frets.flatMap((a, s) => a === 'x' ? [] : [{ s, f: Number(a) }])), 'the exact fingering', [at, token]);
    } else {
      ok(pcs(sc, notes) === set(ch.tones.map(t => t.pc)), 'all tones in a named grip', [at, token]);
      if (where) ok(Math.min(...notes.filter(n => n.f).map(n => n.f)) === +where, 'the specified fret', [at, token, cells(notes)]);
    }
    if (x.chords === 'C@1,C@3,C@5,C@8,C@10') ok(shows(sc, K.F.cagedForms({ key, tun }, 0, 'maj')[i].positions), 'CAGED in order', [at, token]);
  });
}
function checkSource(x, at, i, sc, api) {
  const { kit: K } = api, steps = play(sc);
  if (x.t === 'figure') {
    const e = T.examples[x.example], v = e.variants[i], beat = v.timeUnit === 'beats' ? 60 / (v.bpm || e.bpm || 90) : 1;
    const opens = (v.setup || e.setup)?.tuning;
    if (opens) {
      const tuning = [...opens].reverse();
      const mayDrop = v.score.some(q => !q.contact && q.midi === 38) && !v.score.some(q => q.contact?.string === 6);
      if (mayDrop && tuning[0] === 40) tuning[0] = 38;
      ok(tuning.join() === sc.strings.map(z => z.midi + (z.start || 0)).join(), 'the example instrument and open pitches', [at, i, tuning]);
    }
    const written = (v.contacts || v.score.map(q => q.contact).filter(Boolean)).map(p => contact(sc, p.string, p.fret));
    ok(shows(sc, written), 'all original contacts', [at, i]);
    if (v.score.some(p => !p.contact)) for (const t of new Set(steps.map(p => p.t))) {
      const together = steps.filter(p => p.t === t);
      ok(new Set(together.map(p => p.s)).size === together.length, 'independent backing strings', [at, i, t]);
    }
    ok(steps.length === v.score.length && v.score.every((q, j) => {
      const p = steps[j];
      return pitch(sc, p) === q.midi && (!q.contact || cell(p) === cell(contact(sc, q.contact.string, q.contact.fret))) && Math.abs(p.t - q.at * beat) < .0001;
    }), 'the entire source score, including accompaniment', [at, i, v.score.length, steps.length]);
    ok(v.score.every((q, j) => Math.abs(steps[j].d - Math.max(.12, q.length * beat)) < .001), 'every note held as long as it is written', [at, i]); const lv = v.score.map((q, j) => [q.trim, steps[j].v]).filter(q => q[0] != null); ok(lv.every(a => lv.every(b => a[0] <= b[0] || a[1] >= b[1])), 'a louder note is struck harder', [at, i]);
    { const taps = sc.plays.find(z => z.id === 'ex')?.taps ?? []; ok(taps.length === (v.clicks || []).length && (v.clicks || []).every((c, j) => Math.abs(taps[j].t - c.at * beat) < .001 && taps[j].v > .5 === !!c.accent), 'the written clicks, with their accents', [at, i, taps.length, (v.clicks || []).length]); clicks += taps.length; }
  } else if (x.t === 'lab') {
    const a = (x.versions?.length ? x.versions : [x]).flatMap(z => z.states || [])[i], beat = 60 / (x.bpm || 90);
    const to = ([s, f]) => contact(sc, s, f), written = (a.contacts || a.chord?.contacts || []).map(to);
    if (!written.length && a.scale) {
      const key = K.makeKey(a.tonic || x.tonic || 'C', a.scale), neck = a.neck || x.neck, strings = a.strings || x.strings;
      sc.strings.forEach((z, s) => {
        if (!strings || strings.includes(sc.strings.length - s)) for (let f = Math.max(0, neck.from); f <= neck.to; f++) if (key.has((z.midi + f) % 12)) written.push({ s, f });
      });
    }
    if (a.held) written.push(to(a.held));
    ok(shows(sc, written), 'the original lab positions', [at, i]);
    if (a.seq) {
      const q = a.seq.flatMap(p => p.drum ? [] : Array.isArray(p) ? [[p[0], p[1], p[2]]] : p.contacts ? p.contacts.map(([s, f], j) => [s, f, p.at + j * .03]) : [[p.s ?? p.string, p.f ?? p.fret, p.at]]);
      ok(sounds(sc, q.map(to)) && steps.every((p, j) => Math.abs(p.t - q[j][2] * beat) < .001), 'the original lab sequence', [at, i, steps.length, q.length]);
    } else {
      const pos = new Set(written.map(cell));
      ok(cells(steps.filter(p => pos.has(cell(p)))) === cells(written), 'every lab note heard', [at, i]);
      if (a.bass) {
        const midi = 12 * (Number(a.bass.at(-1)) + 1) + K.pcOf(K.parse(a.bass.slice(0, -1)));
        ok(steps.some(p => pitch(sc, p) === midi), 'the separate bass note', [at, i, a.bass]);
      }
      if (a.held) {
        const held = to(a.held);
        ok(steps.filter(p => cell(p) === cell(held)).length === 2 && up(sc).some(p => cell(p) === cell(held) && p.ring === 'held' && p.degree === a.role), 'the repeated note and its role', [at, i, a.role]);
      }
      if (a.spell?.includes('♯5')) ok(up(sc).some(p => p.name === 'E♯' && p.degree === '♯5'), 'the raised fifth of A', [at, i]);
    }
  }
}
// A picture can pass the pitch and contact checks yet silence a whole part.
// Check the string identities handed to sound.play and follow each bar on
// the same clock as hands.play, including its first turn before sound.ready.
function checkVoices({ figures }) {
  const assert = require('node:assert/strict');
  const lab = (id, name) => figures.figure(T.bodies[id].blocks.find(b => b.id === name), T.examples);
  const all = (f, i = 0) => figures.scene(base, f, i).plays.find(p => p.id === 'all');
  const midi = p => [40, 45, 50, 55, 59, 64][p.s] + p.f;
  const close = (a, b) => Math.abs(a - b) < .0001;
  let planted = 0, interrupted = 0, intact = 0;
  function plant(p, change, check) {
    const copy = structuredClone(p);
    change(copy);
    assert.throws(() => check(copy), assert.AssertionError);
    planted++;
  }
  function checkBars(p, count, seconds) {
    assert.ok(p, 'missing joined play');
    assert.equal(p.follow.length, count);
    p.follow.forEach((g, i) => {
      assert.equal(g.set.leg, i);
      assert.ok(close(g.t, i * seconds));
    });
  }
  const bass = lab('E09', 'vl-short-way'), bassLine = [48,45,41,43,48,48,45,41,43,48];
  function bassCheck(p) {
    checkBars(p, 10, 240 / 76);
    assert.equal(p.steps.length, 40);
    p.follow.forEach(({ t }, i) => {
      const voices = p.steps.filter(q => close(q.t, t));
      assert.ok(voices.some(q => midi(q) === bassLine[i] && close(q.d, 2.6)));
    });
  }
  bassCheck(all(bass));
  plant(all(bass), p => p.steps.splice(0, 1), bassCheck);
  const held = lab('LX-ONENOTE', 'one-note-many-jobs');
  function highCheck(p) {
    checkBars(p, 7, 3);
    const top = p.steps.filter(q => q.s === 5);
    assert.equal(top.length, 14);
    top.forEach((q, i) => assert.ok(q.f === 0 && close(q.t, 1.5 * i) && close(q.d, 1.5)));
  }
  highCheck(all(held));
  plant(all(held), p => p.steps.find(q => q.s === 5).d *= .65, highCheck);
  const walk = lab('LX-BSTRING', 'bstring-m3');
  function walkCheck(p) {
    const beat = 60 / 92;
    checkBars(p, 5, 5 * beat);
    assert.equal(p.follow[0].set.tuning, 'standard');
    assert.equal(p.steps.length, 20);
    p.follow.forEach(({ t }, i) => {
      const pair = p.steps.slice(4 * i, 4 * i + 4);
      assert.deepEqual(pair.map(q => +q.s), [i, i+1, i, i+1]);
      const lower = [45,50,55,60,64][i];
      assert.deepEqual(pair.map(midi), [lower,lower+4,lower,lower+4]);
      pair.forEach((q, j) => assert.ok(close(q.t, t + [1,2,3,3][j] * beat)));
    });
  }
  const n16 = lab('N16', 'n16-thirds');
  const bars = [[45,52,60],[50,57,65],[40,47,56],[45,52,57]];
  function barCheck(steps, i, start) {
    assert.deepEqual(steps.map(midi).sort(), bars[i]);
    assert.equal(new Set(steps.map(p=>p.s)).size, 3);
    for (const q of steps) {
      assert.ok(close(q.t, start));
      if (midi(q) !== bars[i][2]) assert.ok(close(q.d, 240 / 84));
    }
  }
  function chordCheck(p) {
    checkBars(p, 4, 240 / 84);
    assert.equal(p.steps.length, 12);
    p.follow.forEach(({ t }, i) => barCheck(p.steps.filter(q => close(q.t, t)), i, t));
  }
  const overlap = steps => {
    // sound.js damps only an earlier note belonging to the very same player and string.
    const ends = new Map();
    let cuts = 0;
    for (const q of steps.slice().sort((a,b) => a.t-b.t)) {
      if (ends.get(q.s) > q.t + .0001) cuts++;
      ends.set(q.s, q.t + q.d);
    }
    return cuts;
  };
  for (const id of ['b05s-sailor', 'b05w-three']) {
    const e = T.examples[id], f = figures.figure({ t:'figure', example:id }, T.examples);
    const i = f.views.findIndex(v => v.id === 'both');
    const both = play(figures.scene(base, f, i));
    const tune = e.variants.find(v => v.id === 'tune').score;
    const check = notes => {
      assert.equal(overlap(notes), 0, id + ' one part stops the other');
      const top = notes.filter(q => typeof q.s === 'number');
      assert.equal(top.length, tune.length);
      tune.forEach((x,j) => {
        const p = top[j];
        assert.ok(close(p.t, x.at) && close(p.d, x.length) && midi(p) === x.midi && p.s === 6 - x.contact.string);
      });
    };
    interrupted += overlap(both.map(q=>({...q,s:+q.s})));
    intact += both.length;
    check(both);
    plant(both, l => l.forEach(q=>{q.s=+q.s}), check);
    plant(both, l => l.find(q=>typeof q.s==='number').d /= 2, check);
    assert.match(f.views[i].words, /two players/i);
  }
  for (let i=0; i<6; i++) walkCheck(all(walk,i));
  assert.equal(walk.views[5].w.rig.tuning, 'allFourths');
  assert.deepEqual(play(figures.scene(base,walk,5)).map(p=>pitch(figures.scene(base,walk,5),p)), [60,64,60,64]);
  plant(all(walk), p=>p.follow.pop(), walkCheck);
  plant(all(walk), p=>p.follow[0].set.tuning='allFourths', walkCheck);
  n16.views.forEach((v,i)=>{
    assert.ok(!v.held && !v.bed.length, 'the old backing would keep playing');
    barCheck(play(figures.scene(base,n16,i)),i,0);
    chordCheck(all(n16,i));
  });
  plant(all(n16), p=>p.steps.splice(3,1), chordCheck);
  plant(all(n16), p=>p.steps.find(q=>midi(q)===47).f++, chordCheck);
  console.log('bass 10 | open E 14 | walk 20 | changing beds 8 | duet notes', intact, '| cuts',interrupted,'to 0 | faults',planted);
}

function faults(api) {
  const { figures, model, kit: K } = api, x = T.bodies.FS04.blocks.find(b => b.opts?.chord === 3), f = figures.figure(x), sc = model.scene(model.clean(f.state));
  const ch = K.chordOf(K.makeKey('A', 'minor'), 3, false);
  ok(!triad(model.scene(model.clean({ ...f.state, deg: 0 })), ch), 'reject a return to i', ['FS04']);
  ok(!triad({ ...sc, plays: [] }, ch), 'reject a missing chord', ['FS04']);
  const wrongChord = model.scene(model.clean({ ...f.state, deg: 0 })).plays;
  ok(!triad({ ...sc, plays: wrongChord }, ch), 'reject correct Dm marks with an Am chord', ['FS04']);
  const g = figures.grips('C@1,C@3,C@5,C@8,C@10');
  if (!g) return;
  const a = figures.scene(base, g, 0), b = figures.scene(base, g, 1);
  ok(!shows(a, up(b)), 'reject the wrong grip for the same chord', ['N05']);
  ok(!sounds({ ...a, plays: b.plays }, play(a)), 'reject the correct picture with the wrong strum', ['N05']);
  ok(!sounds({ ...a, plays: [{ steps: play(a).slice(1) }] }, play(a)), 'reject a silent string', ['N05']);
}


// PORT=41761 PLAYWRIGHT=/path/to/playwright node tools/figures.cjs live
// Exercise the reader too. Sample the final mix, and check which fresh
// recorded voices actually sounded, independently of the planned steps.
async function live(api) {
  const { chromium } = require(process.env.PLAYWRIGHT || '/opt/npm-tools/node_modules/playwright');
  const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  try {
    const page = await browser.newPage({ viewport: { width: 1720, height: 900 } });
    page.on('pageerror', e => ok(false, 'browser error', ['live', e.message]));
    await page.goto('http://127.0.0.1:' + (process.env.PORT || 41760) + '/stage.html?flat&day');
    // A fresh profile opens Library after the catalogue and glossary load.
    await page.waitForFunction(() => window.stage?.library && stage.catalogue && stage.glossary && stage.ui.panel?.id === 'library');
    const K = api.kit, key = K.makeKey('C', 'major'), tun = K.tuningFor('guitar', 'standard');
    const shapes = K.F.cagedForms({ key, tun }, 0, 'maj');
    // N05 opens beside Five boxes. After leaving that picture, FS04 opens in the standalone reader.
    for (const [id, index, reader, views] of [['N05', 5, '#idea', [0, 1, 2, 3, 4]], ['FS04', 12, '#panel', ['v']]]) {
      await page.evaluate(id => {
        if (stage.ex) stage.endPiece();
        if (stage.lent) stage.giveBack();
        stage.open({ id: 'reading', r: stage.library.readings.find(r => r.id === id) });
      }, id);
      const prefix = id + '.' + index + ':';
      const buttons = page.locator(reader + ' article button[data-g^="' + prefix + '"]');
      await buttons.first().waitFor();
      const keys = await buttons.evaluateAll(list => list.map(b => b.dataset.g));
      ok(keys.length === views.length && views.every((v, i) => keys[i] === prefix + v), 'all figure buttons in order', [id, keys]);
      const labels = await buttons.locator('span').allTextContents();
      if (id === 'N05') ok(labels.length === 5 && new Set(labels).size === 5, 'five different buttons', [id, labels]);
      for (let i = 0; i < views.length; i++) {
        await buttons.nth(i).waitFor();
        const result = await buttons.nth(i).evaluate(async (button, id) => {
          const sound = await import('/dev/render/face/sound.js');
          await sound.open(false);
          const ctx = sound.context(), analyser = ctx.createAnalyser(), data = new Float32Array(analyser.fftSize);
          const stream = sound.tap(), source = ctx.createMediaStreamSource(stream);
          source.connect(analyser);
          const start = ctx.currentTime, voices = new Map();
          button.click();
          if (id === 'FS04') stage.player.play('chord');
          let peak = 0, first = null;
          const deadline = performance.now() + 10000;
          while (performance.now() < deadline) {
            await new Promise(r => setTimeout(r, 20));
            for (const p of sound.strings()) if (p.at >= start && p.a > .001) {
              voices.set(p.s, { s: p.s, f: p.f, midi: p.id.midi });
              first ??= ctx.currentTime;
            }
            analyser.getFloatTimeDomainData(data);
            for (const x of data) peak = Math.max(peak, Math.abs(x));
            if (first != null && ctx.currentTime - first > .7) break;
          }
          source.disconnect();
          stream.getTracks().forEach(t => t.stop());
          const notes = stage.scene.notes.filter(n => n.solid && !n.dim);
          stage.player.stop();
          return { notes, voices: [...voices.values()], peak };
        }, id);
        const { notes, voices, peak } = result;
        const same = voices.every(v => notes.some(n => cell(n) === cell(v) && v.midi === n.midi));
        console.log(id, i, 'peak', peak.toFixed(4), 'voices', cells(voices));
        ok(peak > .001 && same && (id === 'N05'
          ? cells(voices) === cells(shapes[i].positions) && cells(notes) === cells(voices)
          : set(voices.map(p => p.midi % 12)) === set([2, 5, 9]) && set(notes.filter(n => n.role === 'root').map(n => n.name)) === 'D'),
        'recorded guitar voices match the requested grip', [id, i, peak, cells(voices)]);
      }
    }
    // Start the walk *from* the all-fourths comparison. The real player
    // must turn the neck back before looking up any recording. Count the
    // actual starts as well as checking the written positions above.
    const capture = await page.evaluate(async () => {
      const { figure } = await import('/dev/render/face/figures.js');
      const sound = await import('/dev/render/face/sound.js');
      const T = await (await fetch('/content-text.json')).json();
      const proto = AudioBufferSourceNode.prototype, start = proto.start;
      let times = [];
      proto.start = function (at, ...args) { times.push(at); return start.call(this,at,...args); };
      const wait = ms => new Promise(done=>setTimeout(done,ms));
      const result = [];
      try {
        for (const [id,index,i] of [['LX-BSTRING',4,5],['N16',7,2]]) {
          if (stage.ex) stage.endPiece();
          const f = figure(T.bodies[id].blocks[index], T.examples);
          stage.showFigure(f, i, stage.library.readings.find(r=>r.id===id), id+'.'+index);
          stage.player.stop();
          const before = stage.state.tuning;
          times = [];
          stage.change({leg:0},'back');
          await stage.player.play('all');
          const legs = [], limit = performance.now()+30000;
          while (stage.player.playing() && performance.now()<limit) {
            if (legs.at(-1)!==stage.state.leg) legs.push(stage.state.leg);
            await wait(40);
          }
          result.push({id,before,tuning:stage.state.tuning,legs,attacks:times.length,drone:stage.state.drone});
        }
      } finally { proto.start = start; stage.endPiece(); }
      return result;
    });
    for (const r of capture) {
      const walk = r.id==='LX-BSTRING';
      console.log(r.id,r.before,'to',r.tuning,'legs',r.legs.join(),'starts',r.attacks);
      ok(r.before===(walk?'allFourths':'standard') && r.tuning==='standard' && !r.drone &&
        r.legs.join()===(walk?'0,1,2,3,4':'0,1,2,3') && r.attacks===(walk?20:12),
        'actual walk and backing', [r.id,r]);
    }
  } finally { await browser.close(); }
}

(async () => {
  const api = await load('figures', 'model', 'menu', 'view-neck', 'view-chords'), { figures, model, menu } = api, why = {}, kinds = {}; let views = 0, steps = 0, drums = 0;
  for (const [id, b] of Object.entries(T.bodies)) for (const [idx, x] of b.blocks.entries()) { const r = library.find(y => y.id === id), at = id + '.' + idx; if (x.tool === 'chords' && /[@:]/.test(x.chords)) { checkGrips(x, at, api); continue; } if (!['figure', 'lab', 'lens'].includes(x.t) || x.t === 'lab' && x.kind !== 'neck') continue; const k = x.t; kinds[k] = kinds[k] || [0, 0]; kinds[k][1]++; const f = figures.figure(x, T.examples, r); ok(!f.why, 'a figure for every source', [at, f.why]); if (f.why) { (why[f.why] ??= []).push(at); continue; } kinds[k][0]++;
    ok(f.title && !BAD.test(f.title + f.words), 'a title in plain words', [at, f.title, f.words]);
    if (x.t === 'lens') checkLens(x, at, f, api, r);
    else {
      const count = x.t === 'figure' ? T.examples[x.example].variants.length : (x.versions?.length ? x.versions : [x]).flatMap(z => z.states || []).length;
      ok(f.views.length === count, 'no omitted states or variants', [at, count, f.views.length]);
    }
    if (f.state) { const st = model.clean({ ...f.state }), sc = model.scene(st); ok(sc.notes.some(z => z.solid && !z.dim), 'a lens raises something', [at, sc.title]); ok(st.tonic === f.state.tonic, 'a lens keeps its key', [at, st.tonic, f.state.tonic]); if (process.argv.includes('lens')) console.log(at.padEnd(20), x.lens, JSON.stringify(x.opts), '->', menu.chosen(st).as, '|', sc.title); continue; }
    // The drums a lesson wrote under its notes, and the whole bars it leaves for an answer when its parts are joined.
    if (x.t === 'lab') { const states = (x.versions?.length ? x.versions : [x]).flatMap(z => z.states || []), beat = 60 / (x.bpm || 90), st0 = { hand: 'right', top: 'thin', spacing: 'compressed' }; states.forEach((s, i) => { const want = (s.seq || []).filter(q => q.drum).length; if (!want) return; drums += want; const p = figures.scene(st0, f, i).plays.find(q => q.id === 'ex'); ok(p?.taps?.length === want, 'every drum is kept', [at, s.label, want, p?.taps?.length]); });
      const all = f.through && figures.scene(st0, f, 0).plays.find(q => q.id === 'all'); if (all) all.follow.forEach((g, i) => { const s = states[i], last = Math.max(0, ...(s?.seq || []).map(q => (Array.isArray(q) ? q[2] : q.at || 0) + 1)) * beat, next = all.follow[i + 1]?.t; if (next != null && (s?.seq || []).some(q => q.drum)) ok(Math.abs(next - g.t - last) < .01, 'joined parts keep their bars', [at, s.label, next - g.t, last]); }); }
    // A sharp or flat the lesson names is spelt the same way on the neck. E7 in C major has a G♯, not an A♭.
    f.views.forEach((v, i) => { const said = [...`${v.label} ${v.words}`.matchAll(/(?<![A-Za-z♯♭])([A-G][♯♭])(?![♯♭])/g)].map(m => m[1]); if (new Set(said).size) for (const z of figures.scene({ hand: 'right', top: 'thin', spacing: 'compressed' }, f, i, 'notes').notes) { const both = said.filter(s => ({ C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[s[0]] + (s[1] === '♯' ? 1 : -1) + 12) % 12 === z.midi % 12); if (both.length && z.name.length > 1 && !(v.w.tonic === 'D' && /D tuning/.test(v.words))) ok(both.includes(z.name), 'a note is spelt as the lesson spells it', [at, v.label, z.name, both]); } });
    f.views.forEach((v, i) => { views++; const sc = figures.scene({ hand: 'right', top: 'thin', spacing: 'compressed' }, f, i), N = sc.strings.length, raised = new Set(sc.notes.filter(z => z.solid).map(z => z.s + ':' + z.f)), want = new Set([...v.w.on, ...v.w.held || []].map(([s, q]) => (N - s) + ':' + (q || sc.strings[N - s].start || 0))); ok([...want].every(z => raised.has(z)) && raised.size === want.size, 'the raised places are the written places', [at, v.label, [...raised], [...want]]);
      ok(sc.notes.every(z => z.midi === sc.strings[z.s].midi + z.f && z.name && !BAD.test(z.name + z.label)), 'every note is named', [at, v.label, sc.notes.map(z => z.name)]); ok(!BAD.test(sc.title + sc.caption), 'words', [at, sc.title, sc.caption]); ok(sc.plays.length && sc.plays[0].steps.every(s => s.s >= 0 && s.s < N && s.f >= 0 && s.f <= sc.frets.count && s.d > 0 && s.t >= 0), 'it can be played', [at, v.label]); steps += sc.plays[0]?.steps.length || 0; checkSource(x, at, i, sc, api);
      if (x.t === 'figure') { const e = T.examples[x.example].variants.find(z => z.id === v.id), by = new Map((e.tones || []).map(t => [t.pc % 12, t.name])); for (const z of sc.notes) if (by.has(z.midi % 12)) ok(z.name === by.get(z.midi % 12).replace(/b/g, '♭').replace(/#/g, '♯').replace('♭♭', '𝄫').replace('♯♯', '𝄪'), 'the lesson’s own name for a note', [at, z.name, by.get(z.midi % 12)]); for (const s of (e.score || []).filter(q => q.contact)) ok(sc.strings[N - s.contact.string].midi + (s.contact.fret || sc.strings[N - s.contact.string].start || 0) === s.midi, 'the pitch the lesson wrote', [at, v.label, s]); } }); }
  faults(api); checkVoices(api); if (process.argv.includes('live')) await live(api); if (caught.size) console.log('Affected cards', [...caught].join(' '));
  console.log('clicks', clicks, '| grip rows', rows, '| grips', grips);
  console.log(Object.entries(kinds).map(([k, [a, b]]) => `${k} ${a} of ${b}`).join(', '), '| views', views, '| notes played', steps, '| drums', drums); for (const [w, l] of Object.entries(why)) console.log('  not shown, ' + w + ': ' + l.join(', ')); console.log('checks', n, 'failed', bad); process.exit(bad ? 1 : 0);
})();
