import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';

const read = f => readFileSync(new URL('../../'+f,import.meta.url),'utf8');
const w={Blob,URL,performance,structuredClone,addEventListener(){},setTimeout(){},clearTimeout(){}};
w.window=w;
const dir='dev/src/page/band/';
vm.runInNewContext(read('music-brain.js'),w);
vm.runInNewContext(read(dir+'ORDER.txt').trim().split(/\s+/).map(f=>read(dir+f)).join('\n'),w);
const B=w.IntervalBand,A=B.mods.arranger;
function swing(tempo=142,bars=['ii7','V7','Imaj7','VI7'],style='jazz') {
  const song=B.loopSong({tonic:{letter:0,acc:0},scale:'major',style,bars,tempo,players:B.defaultBand(style)});
  song.seed=214;
  return song;
}
const plan=(song,choice,pass=0,extra={})=>A.arrange(song,{
  only:0,ensemble:{jam:{choice},pass},...extra});
const notes=a=>a.events.filter(e=>e.inst==='keys'&&e.k==='on');
function clean(a) {
  const held=new Set();
  for(const e of a.events) {
    assert.ok(Number.isFinite(e.t) && e.t>=0);
    if(e.inst!=='keys') continue;
    if(e.k==='on') {
      assert.ok(!held.has(e.n),'unreleased '+e.n+' at '+e.t);
      held.add(e.n);
      assert.ok(e.v>0 && e.v<=1);
    } else if(e.k==='off') assert.ok(held.delete(e.n),'orphan '+e.n);
  }
  assert.equal(held.size,0);
}
test('Jazz Swing keeps a swung offbeat and develops a phrase across passes',()=>{
  const s=swing(),saved=JSON.stringify(s);
  const c={mode:'responsive',variation:2};
  const a=plan(s,c),v=plan(s,c,1);
  assert.equal(a.brain.response.reason,null);
  assert.equal(a.hash,plan(s,c).hash);
  const at=notes(a).map(e=>e.t/a.secPerBeat);
  assert.ok(at.some(t=>t>1.55 && t<1.78),at.join(' '));
  assert.ok(!at.some(t=>t>1.44 && t<1.54));
  assert.notDeepEqual(notes(a),notes(v));
  assert.ok(notes(plan(s,{...c,space:2})).length<notes(a).length);
  assert.equal(JSON.stringify(s),saved);
  clean(a); clean(v);
});
test('jazz two-chord bars, gaps, mutes and releases at rehearsal and performance tempos',()=>{
  for(const tempo of [68,154,232]) for(const mode of ['steady','responsive','trade']) {
    const s=swing(tempo,['ii7,V7','Imaj7,VI7','ii7','V7']);
    for(const voice of ['moonlight','meta','piano','ep']) {
      s.band.keys.voice=voice;
      const a=plan(s,{mode},0,{gap:{play:1,rest:1},countIn:1});
      assert.equal(a.marks.length,6);
      assert.equal(a.brain.response.reason,null);
      assert.ok(notes(a).length);
      assert.ok(notes(a).every(e=>Math.floor((e.t-a.countIn)/a.barSec)%2===0));
      if(mode==='trade') {
        assert.equal(a.marks[4].response.turn,'Player');
        assert.ok(!notes(a).some(e=>e.t>=a.countIn+a.barSec*2 && e.n>=64));
      }
      clean(a);
    }
    s.sections[0].mute={keys:true};
    assert.equal(plan(s,{mode}).brain.response.reason,'keys');
  }
});
test('upright walks to the actual next root and lands on inversions within split bars',()=>{
  const s=swing(144,['ii7','V7','Imaj7','VI7','ii7,V7','I/3,VI7']);
  const walk=a=>a.events.filter(e=>e.inst==='bass' && e.k==='on').map(e=>e.n);
  const c={mode:'responsive',variation:2}, pitches=walk(plan(s,c));
  assert.equal(pitches.length,24);
  for (const [i,root] of [[0,2],[4,7],[8,0],[12,9],[16,2],[18,7],[20,4],[22,9]]) {
    assert.equal(pitches[i]%12,root,pitches.join(' '));
    assert.ok(Math.abs(pitches[i]-pitches.at(i-1))<=2,pitches.join(' '));
  }
  assert.ok(pitches.every((n,i)=>!i || Math.abs(n-pitches[i-1])<=5),pitches.join(' '));
  assert.deepEqual(pitches,walk(plan(s,c)));
  assert.notDeepEqual(pitches,walk(plan(s,c,1)));
});
test('Jazz Waltz and other triplet feels keep the written score',()=>{
  for(const style of ['jazzwaltz','shuffle']) {
    const s=swing(121,['ii7','V7','Imaj7'],style);
    s.meter=B.STYLES[style].meters[0];
    const a=plan(s,{mode:'trade'});
    assert.equal(a.brain.response.reason,'meter',style);
    assert.deepEqual(a.events,A.arrange(s,{only:0}).events);
  }
});
