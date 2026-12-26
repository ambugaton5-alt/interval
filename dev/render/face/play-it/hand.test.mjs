import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const {kit,model}=await createRequire(import.meta.url)('../tools/engines.cjs').load('model');
const {position, view}=await import('./hand.js');
const s=model.clean({inst:'guitar',tonic:'D',scale:'dorian'}), rig=model.instrument(s);
const changes=['major','minor','dorian','phrygian','lydian','mixolydian','locrian','majorPentatonic','minorPentatonic','harmonicMinor','melodicMinor','phrygianDominant','lydianDominant','mixolydianFlat6'];
const colours=[11,8,9,1,6,10,6,9,7,11,9,1,6,8];
function check(hand,st) {
  const k=kit.makeKey(st.tonic,st.scale), it=model.instrument(st);
  assert.equal(hand.length,3);
  assert.equal(new Set(hand.map(n=>n.s+','+n.f)).size,3);
  assert.deepEqual(hand.map(n=>kit.mod(n.midi-k.tpc,12)),[0,k.degrees.find(d=>/3$/.test(d.label)).pc===kit.mod(k.tpc+4,12)?4:3,colours[changes.indexOf(st.scale)]]);
  assert.ok(Math.max(...hand.map(n=>n.f))-Math.min(...hand.map(n=>n.f))<=3);
  for(const n of hand){
    assert.equal(n.midi,it.midi[n.s]+n.f);
    assert.ok(n.f>st.capo && n.f<=it.frets);
    assert.equal(n.name,kit.nameOf(k,kit.mod(n.midi,12)));
  }
  const [shown,wait,mine]=[0,1,2].map(turn=>view(hand,turn));
  assert.deepEqual(shown.map(n=>n.name),hand.map(n=>n.name));
  assert.equal(wait.filter(n=>!n.solid && n.waits).length,2);
  assert.equal(wait.filter(n=>n.solid).length,1);
  assert.equal(mine.length,0);
}
const d=position(s);
assert.deepEqual(d.map(n=>[rig.midi.length-n.s,n.f,n.name]),[[3,7,'D'],[2,6,'F'],[1,7,'B']]);
for(const change of [{midi:70},{f:1},{s:1},{name:'B♭'}]){
  assert.throws(()=>check([d[0],d[1],{...d[2],...change}],s));
}
let count=0;
for(const tonic of 'C Cs D Eb E F Fs G Ab A Bb B'.split(' ')) for(const scale of changes) for(const tuning of ['standard','dropD']) for(const capo of [0,2]){
  const st=model.clean({...s,tonic,scale,tuning,capo}); check(position(st),st); count++;
}
console.log(count,'hands, four planted faults caught');
