'use strict';
const assert = require('node:assert/strict');

// Independent of the renderer, numeral reader and arranger. The exercises use
// degrees 1, 2, 4, 5 and 6, so even the extreme keys need only single signs.
const open = {
  guitar: [40,45,50,55,59,64], guitar7: [35,40,45,50,55,59,64],
  guitar8: [30,35,40,45,50,55,59,64], bass: [28,33,38,43],
  ukulele: [67,60,64,69], banjo: [62,50,55,59,62] // short G4 starts at fret five
};
function pitch(name) {
  const [,letter,sign] = /^([A-G])([♯♭#b𝄪𝄫]?)$/u.exec(name) || [];
  assert(letter, 'note ' + name);
  return ('C D EF G A B'.indexOf(letter) + ({'':0, '#':1, '♯':1, '𝄪':2, b:-1, '♭':-1, '𝄫':-2})[sign] + 12) % 12;
}
function note(home, distance) {
  const scale = [0,2,4,5,7,9,11], letters = 'CDEFGAB';
  const l = letters[(letters.indexOf(home[0]) + scale.indexOf(distance)) % 7];
  const d = (pitch(home) + distance - pitch(l) + 12) % 12;
  assert([0,1,11].includes(d));
  return l + (d === 1 ? '♯' : d ? '♭' : '');
}
function chart(f) {
  if (f.page) return f.text.split('|').map(s => s.trim()).filter(Boolean)
    .map((name, i) => [0, i, 0, name.replace('#', '♯').replace('b','♭')]);
  const names = {maj:'',min:'m','7':'7',m7:'m7',maj7:'maj7','5':'5',sus4:'sus4',add9:'add9'};
  const out = [];
  let last;
  for (const [i,s] of f.sections.entries()) {
    const key = s.key?.tonic || f.key.tonic;
    for (let j = 0; j < s.bars; ++j) {
      const cell = s.chords[j];
      for (const [k, c] of (cell?.length ? cell : [null]).entries()) {
        last = c || last;
        const {root, q, bass} = last;
        assert(Object.hasOwn(names,q));
        const low = bass == null || bass === root ? '' : '/' + note(key,bass);
        out.push([i,j,k,note(key,root) + names[q] + low]);
      }
    }
  }
  return out;
}
function opened(test, seen) {
  assert.equal(seen.id, test.id, 'opened id');
  assert.equal(seen.draft, test.draft, 'draft selection');
  assert.equal(seen.form, JSON.stringify(test.form), 'opened form');
  assert.equal(seen.tempo, test.form.bpm ?? test.form.tempo, 'tempo');
  assert.deepEqual(seen.events, chart(test.form), 'chords and positions on page');
  assert.equal(seen.inst, test.inst);
  assert(seen.notes.length, 'empty neck');
  for (const {s,f,name,midi} of seen.notes) {
    assert(Number.isInteger(f) && f >= (test.inst === 'banjo' && !s ? 5 : 0));
    assert.equal(open[test.inst][s] + f, midi, 'fret');
    assert.equal(pitch(name), midi % 12, 'note');
  }
}
function played(test, seen) {
  const f = test.form, want = chart(f);
  // Scale tracks arrange full passes of at least eight bars (form.mjs).
  // The buffer is 180 seconds rounded to the nearest whole pass.
  if (f.page) {
    assert.equal(f.meter,'4/4');
    assert.equal(want.length,4);
    const passes = Math.max(2, Math.round(f.seconds*f.bpm/(60*4*8)));
    const all = Array.from({length:passes*8}, (_,i) => [0,i,0,want[i%4][3]]);
    assert.deepEqual(seen.marks, all, 'all passes on transport');
  } else if (f.next) {
    // The two bars fitted into eight, through six blocks (over.fromApp).
    assert.equal(want.length,2);
    const all = Array.from({length:6*8},(_,i) => [0,i,0,want[i%2][3]]);
    assert.deepEqual(seen.marks,all,'all blocks of a song handed to the new band');
  } else assert.deepEqual(seen.marks, want, 'chords and positions on transport');
  assert(seen.peak > .001 && Number.isFinite(seen.peak), 'silent first bar');
  assert.deepEqual(seen.start, want[0], 'first chord');
  assert(seen.crossed, 'did not reach bar two');
  if (f.page || f.next) return;
  let time = 0, bar = 0;
  for (const sec of f.sections) {
    const beats = {'4/4':4,'3/4':3,'6/8':2}[sec.meter || f.meter];
    for (let j = 0; j < sec.bars; j++) {
      assert(Math.abs(seen.starts[bar++] - time) < 1e-6, 'section tempo or metre at bar ' + bar);
      time += beats * 60 / (sec.tempo || f.tempo);
    }
  }
  assert.equal(seen.starts.length, bar, 'bar count');
  assert(Math.abs(seen.duration - time) < 1e-6, 'end of final bar');
  if (test.beat) assert.deepEqual(seen.pattern,test.beat,'external beat');
  for (const [id,p] of Object.entries(f.band)) assert.equal(seen.on[id], p.on, 'player ' + id);
  if (f.sections[0].beat) assert.deepEqual(seen.pattern, f.patterns[f.sections[0].beat], 'section beat');
}
// Original strings from a second document, outside band.js's Storage guard.
// Also catch changes to spacing or unknown fields outside the chart wrappers.
// Require *raw substrings*, including wrappers, list order and revisions.
function intact(before, after) {
  assert(after.stage === before.stage, 'entire Stage shelf changed');
  assert.deepEqual(after.old, before.old, 'legacy storage changed');
  const saved = JSON.parse(before.stage), current = JSON.parse(after.stage);
  for (const k of ['mine','drafts','over','revisions']) {
    assert.deepEqual(current[k], saved[k], 'saved ' + k);
    if (k in saved) {
      const token = JSON.stringify(k) + ':' + JSON.stringify(saved[k]);
      assert(before.stage.includes(token) && after.stage.includes(token), 'stored bytes of ' + k);
    }
  }
}
function faults() {
  const f = {tempo:120, key:{tonic:'D'},meter:'4/4',band:{bass:{on:false}},
    sections:[{bars:2, chords:[[{root:7,q:'7',bass:2}], [null]]}]};
  const test = {id:'x',draft:false,form:f,inst:'guitar'};
  const events = [[0,0,0,'A7/E'],[0,1,0,'A7/E']];
  const page = {id:'x',draft:false,form:JSON.stringify(f),tempo:120,inst:'guitar',events,
    notes:[{s:0,f:3,midi:43,name:'G'}]};
  const play = {marks:events,peak:.2,start:events[0],crossed:true,starts:[0,2],duration:4,on:{bass:false}};
  const disk = {stage:'{"mine":[{"id":"x"}]}',old:{iv:'{"title":"x"}'}};
  assert.equal(pitch('B𝄫'),9);
  assert.equal(pitch('E𝄪'),6);
  const trials = [
    [opened,page, x => x.notes[0].name = 'B𝄫'],
    [opened,page, x => x.events[1][3] = 'A7'], [opened,page, x => x.notes[0].f++],
    [opened,page, x => x.notes[0].name = 'A'], [opened,page, x => x.draft = true],
    [played,play, x => x.duration -= .5], [played,play, x => x.peak = 0], [played,play, x => x.marks.pop()],
    [played,play, x => x.starts[1] = 1], [played,play, x => x.on.bass = true],
    [played,play, x => x.crossed = false], [intact,disk,x => x.old.iv += ' '],
    [intact,disk,x => x.stage += ' '],
    [intact,disk,x => x.stage = x.stage.replace('[','[ ')]
  ];
  for (const [check, original, plant] of trials) {
    const changed = structuredClone(original);
    plant(changed);
    assert.throws(() => check(check === intact ? disk : test, changed), assert.AssertionError);
  }
  opened(test,page); played(test,play); intact(disk,disk);
  console.log('Planted faults caught:', trials.length);
}
module.exports = {opened,played,intact,faults,chart};
