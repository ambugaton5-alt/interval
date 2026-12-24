// One note keeps still while the chords move. Every key, note and chord against a semitone table,
// every fret against its open string, and what the page says against what the band plays.
import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {session} from '../tools/sound_audit.mjs';

const {band:B} = await session();
const app = {document:{createElement:()=>({}),head:{append(){}}},IntervalIcons:{app:{}},IntervalBand:B};
app.window = app;
for (const src of ['page/blocks/05-iv-instruments.js','page/module/01-core-dom-theory.js','library/practice-session.js'])
  runInNewContext(readFileSync(new URL('../src/'+src,import.meta.url),'utf8'),app);
app.IVHost = {scale:app.fe,parseNote:app.pt,spell:app.F};
const {oneLoops,oneModel,onePlace,jobOf} = app.IVStudy({});
const I = app.IntervalInstruments;

const letters = 'CDEFGAB', white = [0,2,4,5,7,9,11], sign = {'♯':1,'♭':-1};
const pcOf = name => (white[letters.indexOf(name[0])]+[...name.slice(1)].reduce((n,c)=>n+sign[c],0)+12)%12;
const keys = ['C','D♭','D','E♭','E','F','F♯','G','A♭','A','B♭','B'];
const steps = {major:[0,2,4,5,7,9,11],dorian:[0,2,3,5,7,9,10]};
const stack = {'':[0,4,7],m:[0,3,7],'°':[0,3,6],m7:[0,3,7,10],'7':[0,4,7,10],maj7:[0,4,7,11]};
const table = ['1','♭2','2','♭3','3','4',null,'5','♭6','6','♭7','7'], ninths = {2:'9',4:'11',6:'13'};
const every = function*() {
  for (const key of keys) for (const {id,scale} of oneLoops) yield {key,id,scale,model:oneModel(B,key,id)};
};

test('B over the seven chords of G does seven jobs, counted inside the octave over triads',()=>{
  const {chords,notes,spell} = oneModel(B,'G','seven');
  assert.equal(notes[2].name,'B');
  assert.deepEqual(Array.from(chords,c=>[c.name,jobOf(c,11,spell).degree]),
    [['G','3'],['C','7'],['F♯°','4'],['Bm','1'],['Em','5'],['Am','2'],['D','6'],['G','3']]);
  // A diminished chord is named by its fifth, so its third is not what makes it minor.
  const {why} = jobOf(chords[2],9,spell);
  assert.equal(why,'Three frets above F♯, the dark third.');
  assert.match(jobOf(chords[3],2,spell).why,/makes the chord minor/);
  // A chord with a seventh in it keeps counting past it.
  const jazz = oneModel(B,'G','three');
  assert.deepEqual(Array.from(jazz.chords,c=>[c.name,jobOf(c,11,jazz.spell).degree]),[['Am7','9'],['D7','13'],['Gmaj7','3'],['Gmaj7','3']]);
});

test('every scale in every key is spelled with seven letters in a row and one kind of accidental',()=>{
  for (const {key,id,scale,model:{notes}} of every()) {
    const names = Array.from(notes,n=>n.name), at = letters.indexOf(key[0]);
    assert.deepEqual(names.map(n=>n[0]),[...letters.slice(at),...letters.slice(0,at)],key+' '+id);
    assert.equal(names[0],key);
    names.forEach((name,i)=>{
      assert.equal(pcOf(name),(pcOf(key)+steps[scale][i])%12,key+' '+id+' '+name);
      assert.equal(notes[i].pc,pcOf(name));
    });
    assert.equal(new Set(names.flatMap(n=>[...n.slice(1)])).size <= 1,true,names.join(' '));
  }
});

test('every job matches the semitone table, and only a note one fret above a chord tone rubs',()=>{
  const said = new Set();
  for (const {key,id,model:{chords,notes,spell}} of every()) for (const chord of chords) {
    const [,root,quality] = chord.name.match(/^([A-G][♯♭]?)(.*)$/), tones = stack[quality].map(n=>(pcOf(root)+n)%12);
    assert.equal(chord.root,pcOf(root));
    assert.deepEqual(Array.from(chord.tones),tones,chord.name);
    for (const {pc,name} of notes) {
      const where = [key,id,name,'over',chord.name].join(' '), job = jobOf(chord,pc,spell), n = (pc-pcOf(root)+12)%12;
      const inside = tones.includes(pc), below = tones.find(t=>(t+1)%12===pc);
      const near = table[n] ?? (inside ? '♭5' : '♯4');
      assert.equal(job.degree,tones.length>3 && !inside ? near.replace(/[246]/,d=>ninths[d]) : near,where);
      assert.equal(job.inside,inside,where);
      assert.equal(job.verb==='Rubs',!inside && below!=null,where);
      if (job.verb==='Rubs') assert.equal(pcOf(job.why.match(/above ([A-G][♯♭]?)\./)[1]),below,where);
      // Each line that counts frets has to count them right.
      const counted = job.why.match(/(One|Two|Three|Four) frets? (above|under) ([A-G][♯♭]?)/);
      if (counted) assert.equal((pcOf(counted[3])+{One:1,Two:2,Three:3,Four:4}[counted[1]]*(counted[2]==='above' ? 1 : -1)+12)%12,pc,where+' '+job.why);
      assert.doesNotMatch(job.why,/[{}]|undefined|you.ll (feel|hear)/i,where);
      said.add(job.verb);
    }
  }
  assert.equal(said.size,13);
});

test('every fret sounds the note it names, on the thinnest string that has it',()=>{
  const guitar = I.current({tuning:'standard',instrument:'guitar',capo:0}), g = oneModel(B,'G','seven');
  assert.deepEqual(Array.from(onePlace(guitar,g.notes,g.chords).picks,n=>[6-n.s,n.f,n.midi]),
    [[2,8,67],[1,5,69],[1,7,71],[1,8,72],[3,7,62],[2,5,64],[2,7,66]]);
  for (const tuning of ['standard','dropD','bassStandard','ukuleleHighG','ukuleleLowG','banjoOpenG']) for (const capo of [0,2,5]) {
    const inst = I.current({tuning,instrument:I.tuning(tuning).instrument,capo});
    for (const {key,id,model:{notes,chords}} of every()) {
      const {lo,picks,roots} = onePlace(inst,notes,chords), where = [tuning,capo,key,id].join(' ');
      assert.ok(lo>=capo && lo+4<=inst.frets,where);
      [...picks].forEach((n,i)=>{
        assert.ok(n,where+' '+notes[i].name);
        assert.equal(n.midi%12,notes[i].pc,where);
        for (let s=n.s+1;s<inst.strings;s++) for (let f=lo;f<lo+5;f++)
          if (inst.playable(s,f)) assert.notEqual(inst.pitch(s,f)%12,notes[i].pc,where);
      });
      [...roots].forEach((n,i)=>assert.equal(n.midi%12,chords[i].root,where));
      for (const n of [...picks,...roots]) {
        assert.ok(n.f>=lo && n.f<lo+5 && inst.playable(n.s,n.f),where);
        assert.equal(n.midi,inst.midi[n.s]+n.f,where);
      }
    }
  }
});

test('the band starts each bar on the root the page draws and leaves the guitar to the player',()=>{
  for (const {key,id,model:{song,chords}} of every()) {
    const score = B.mods.arranger.arrange(song,{});
    assert.equal(song.band.gtr.on,false);
    assert.equal(song.sections[0].bars,chords.length);
    assert.ok(score.events.every(e=>!['gtr','gtr2','rhythm'].includes(e.inst)),id);
    score.marks.slice(0,chords.length).forEach((mark,i)=>{
      const bass = score.events.find(e=>e.inst==='bass' && e.n!=null && e.t>=mark.t-.05);
      assert.equal(bass.n%12,chords[i].root,[key,id,chords[i].name].join(' '));
    });
  }
});
