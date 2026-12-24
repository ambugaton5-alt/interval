import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const app={document:{createElement:()=>({}),head:{append(){}}},IntervalIcons:{app:{}}};
app.window=app;
for(const src of ['page/blocks/05-iv-instruments.js','page/module/01-core-dom-theory.js','library/practice-session.js']){
  runInNewContext(readFileSync(new URL('../src/'+src,import.meta.url),'utf8'),app);
}
app.IVHost={scale:app.fe,parseNote:app.pt,spell:app.F};
const {parallelPair,parallelScore,rulerScore}=app.IVStudy({});
const I=app.IntervalInstruments;
const setup=(tuning,capo=0)=>I.current({tuning,instrument:I.tuning(tuning).instrument,capo});
const guitar=setup('standard');
const pitches=events=>Array.from(events,e=>e.midi);
const names=['Lydian','Ionian','Mixolydian','Dorian','Aeolian','Phrygian','Locrian'];

test('E on the open B string and D on the same instrument',()=>{
  const plan=parallelPair(guitar,'E',3);
  assert.deepEqual(pitches(parallelScore(plan,'both')),[40,52,59,61,59,52,40,52,59,60,59,52]);
  assert.deepEqual(pitches(parallelScore(plan,'isolate')),[40,61,40,60]);
  assert.deepEqual(pitches(parallelScore(plan,'gap')),[40,52,59,undefined,59,52,40,52,59,undefined,59,52]);
  assert.deepEqual(Array.from(plan.sides,s=>[s.phrase[2].name,s.phrase[2].string,s.phrase[2].f]),[['C♯',2,2],['C',2,1]]);
  assert.deepEqual(Array.from(parallelPair(guitar,'D',0).sides,s=>s.phrase[2].name),['G♯','G']);
  assert.deepEqual(Array.from(parallelPair(guitar,'D',1).sides,s=>s.phrase[2].name),['C♯','C']);
});

test('E on the fourth string, both scales and the two sixths against the same tonic',()=>{
  const pair=parallelPair(guitar,'E',3);
  assert.deepEqual(pitches(rulerScore(pair,0)),[40,52,54,55,57,59,61,62,64]);
  assert.deepEqual(pitches(rulerScore(pair,1)),[40,52,54,55,57,59,60,62,64]);
  assert.deepEqual(pitches(rulerScore(pair,0,5)),[40,61]);
  assert.deepEqual(pitches(rulerScore(pair,1,5)),[40,60]);
  assert.deepEqual(Array.from(rulerScore(pair,0).slice(1),n=>n.pos.f),[2,4,5,7,9,11,12,14]);
  assert.equal(pair.ruler.contact.string,4);
});

test('All six brightness steps across twelve keys keep the pedal, rhythm and six other degrees',()=>{
  for(const tonic of app.IntervalPitch.TONICS) for(let first=0;first<6;first++){
    const model=parallelPair(guitar,tonic,first);
    const {sides:[a,b],d}=model;
    assert.equal(d+1,[4,7,3,6,2,5][first]);
    assert.deepEqual([a.name,b.name],names.slice(first,first+2));
    for(let i=0;i<7;i++) assert.equal((a.notes[i].pc+12-b.notes[i].pc)%12,Number(i===d));
    const score=parallelScore(model,'both');
    assert.equal(score.length,12);
    for(let i=0;i<6;i++){
      const n=score[i],m=score[i+6];
      assert.ok(Math.abs(m.at-n.at-4)<1e-8);
      assert.deepEqual([m.str,m.len,m.vel],[n.str,n.len,n.vel]);
      assert.equal(n.midi-m.midi,Number(i===3));
      assert.ok(a.notes.some(x=>x.pc===n.midi%12));
      assert.ok(b.notes.some(x=>x.pc===m.midi%12));
      if(n.pedal) assert.equal(n.midi%12,a.notes[0].pc);
    }
    assert.deepEqual(pitches(parallelScore(model,'a')),pitches(score.slice(0,6)));
    assert.deepEqual(pitches(parallelScore(model,'b')),pitches(score.slice(6)));
    if(first===5) assert.equal(b.notes[4].degree,'♭5');
  }
});

test('Real contacts for every tuning with or without capo, including high G and short fifth',t=>{
  let comparisons=0, octaves=0;
  for(const {id} of I.TUNINGS) for(const capo of [0,3]) for(const tonic of app.IntervalPitch.TONICS){
    const inst=setup(id,capo);
    const fixed=parallelPair(inst,tonic,0).ruler;
    for(let first=0;first<6;first++){
      const model=parallelPair(inst,tonic,first);
      const [a,b]=model.sides;
      assert.deepEqual(model.ruler,fixed);
      const {contact,root}=model.ruler;
      if(contact) octaves++;
      else for(let s=0;s<inst.strings;s++) for(let f=0;f<=inst.frets-12;f++){
        if(inst.playable(s,f) && inst.pitch(s,f)>=28 && inst.pitch(s,f)<=84)
          assert.notEqual(inst.pitch(s,f)%12,a.notes[0].pc);
      }
      for(const i of [0,1]){
        const scale=rulerScore(model,i).filter(e=>!e.pedal);
        assert.equal(scale.length,8);
        assert.equal(scale[7].midi,root+12);
        for(const [j,n] of scale.entries()){
          assert.equal(n.midi%12,model.sides[i].notes[j%7].pc);
          if(j)assert.ok([1,2].includes(n.midi-scale[j-1].midi));
          assert.equal(n.degree,j);
          if(!contact){assert.ok(!n.pos);continue;}
          assert.equal(n.pos.s,contact.s);
          assert.equal(n.pos.f,contact.f+n.midi-root);
          assert.ok(inst.playable(n.pos.s,n.pos.f));
          assert.equal(n.midi,inst.pitch(n.pos.s,n.pos.f));
        }
      }
      assert.ok(a.phrase,[id,capo,tonic,first].join('/'));
      assert.equal(a.phrase[2].f,b.phrase[2].f+1);
      for(const side of model.sides) for(const cell of side.phrase){
        assert.ok(inst.playable(cell.s,cell.f));
        assert.equal(cell.midi,inst.pitch(cell.s,cell.f));
        assert.equal(cell.string,inst.strings-cell.s);
        assert.notEqual(cell.s,model.bedString);
      }
      comparisons++;
    }
  }
  const blocked=parallelPair(setup('standard',24),'E',3);
  assert.equal(parallelScore(blocked,'both').length,0);
  assert.equal(blocked.ruler.contact,undefined);
  t.diagnostic(comparisons+' comparisons, '+octaves+' full octaves, '+(comparisons-octaves)+' interval fallbacks');
});
