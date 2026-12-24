import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createContext, runInContext} from 'node:vm';

const ctx = createContext({window:{}, localStorage:{getItem:()=>null}});
for (const file of ['page/blocks/05-iv-instruments.js','fretboard/chords.js']) {
  runInContext(readFileSync(new URL('../src/'+file,import.meta.url),'utf8'),ctx,{filename:file});
}
const {IntervalChords:book, IntervalInstruments:instruments} = ctx.window;
const bass = tuning => instruments.current({instrument:'bass', tuning});
const standard = bass('bassStandard');

test('the standard bass spread names the notes in the register played',()=>{
  for (const [symbol,offsets,title] of [
    ['C',[0,7,12,16],'Root, 5th, octave, 10th'],
    ['Csus2',[0,7,12,14],'Root, 5th, octave, 9th'],
    ['Csus4',[0,7,12,17],'Root, 5th, octave, 11th'],
    ['C7sus4',[0,7,10,17],'Root, 5th, ♭7th, 11th'],
    ['C5',[0,7,12,19],'Root, 5th, octave, 12th'],
    ['C6',[0,7,9,16],'Root, 5th, 6th, 10th'],
    ['Cm6',[0,7,9,15],'Root, 5th, 6th, ♭10th'],
    ['Cdim7',[0,6,9,15],'Root, ♭5th, 𝄫7th, ♭10th'],
    ['C11',[0,7,10,17],'Root, 5th, ♭7th, 11th · omits 9'],
    ['C7#9',[0,7,10,16],'Root, 5th, ♭7th, 10th · omits ♯9'],
  ]) {
    const grip = book.voicings(symbol,standard).primary;
    assert.deepEqual(Array.from(grip.midis),offsets.map(n=>36+n),symbol);
    assert.equal(grip.group,title,symbol);
  }
});

test('C11 reaches F and keeps the root and flat seventh',()=>{
  const grip = book.voicings('C11',standard).primary;
  assert.deepEqual(Array.from(grip.frets),[8,10,8,10]);
  assert.deepEqual(Array.from(grip.tones),['R','5','♭7','11']);
});

test('bass contacts agree with playback, intervals and written inversions across tunings',()=>{
  const names = {0:'Root',6:'♭5th',7:'5th',8:'♯5th',9:'6th',10:'♭7th',11:'7th',
    12:'octave',14:'9th',15:'♭10th',16:'10th',17:'11th',19:'12th'};
  for (const tuning of instruments.instrument('bass').tunings) {
    const instrument = bass(tuning);
    assert.equal(instrument.tuning.id,tuning);
    for (const root of 'C Db D Eb E F F# G Ab A Bb B'.split(' ')) {
      for (const quality of book.QUALS) {
        const symbol = root+quality.ascii;
        const {chord,fams} = book.voicings(symbol,instrument);
        assert.ok(fams.length,symbol);
        for (const fam of fams.filter(f=>['arp','double'].includes(f.id))) {
          for (const row of fam.rows) for (const g of row.grips) {
            const notes = Array.from(g.frets,(f,s)=>f===null?null:instrument.midi[s]+f);
            assert.deepEqual(Array.from(g.midis),notes,symbol);
            const sounded = notes.filter(n=>n!==null);
            assert.equal(sounded[0]%12,chord.root.pc);
            const offsets = sounded.map(n=>n-sounded[0]);
            const labels = offsets.map(n=>n===9 && quality.id==='dim7'?'𝄫7th':names[n]);
            const omitted = Array.from(chord.tones).filter(t=>!sounded.some(n=>n%12===t.pc)).map(t=>t.deg);
            const suffix = fam.id==='arp' && omitted.length?' · omits '+omitted.join(', '):'';
            assert.equal(row.title,labels.join(fam.id==='arp'?', ':' and ')+suffix,symbol+' '+tuning);
          }
        }
      }
    }
    for (const symbol of ['C/E','C7/G','C11/Bb','Dm/F','G/A']) {
      const {chord,fams} = book.voicings(symbol,instrument);
      assert.ok(fams.length,symbol);
      for (const fam of fams) for (const row of fam.rows) for (const g of row.grips) {
        assert.equal(g.midis.find(n=>n!==null)%12,chord.bass.pc,symbol);
      }
    }
  }
});
