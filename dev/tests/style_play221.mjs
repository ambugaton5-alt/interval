// Shared pulse and handoffs in Jam on the actual score clock.
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import test from 'node:test';
import assert from 'node:assert/strict';
const read=name=>readFileSync(new URL('../../'+name,import.meta.url),'utf8');
const w={Blob,URL,performance,structuredClone,addEventListener(){},setTimeout(){},clearTimeout(){}};
w.window=w;
const dir='dev/src/page/band/';
vm.runInNewContext(read('music-brain.js'),w);
vm.runInNewContext(read(dir+'ORDER.txt').trim().split(/\s+/).map(n=>read(dir+n)).join('\n'),w);
const B=w.IntervalBand,A=B.mods.arranger;
const styles=['reggae','bossa','motown'];
for(const style of styles) B.STYLES[style].drumsB=JSON.parse(read('turns.json'))[style];
function song(style,voice='ep',energy=3,bars=['Imaj7','vi7','ii7','V7']){
  const s=B.loopSong({style,tonic:{letter:0,acc:0},scale:'major',bars,
    tempo:B.STYLES[style].tempo,players:B.defaultBand(style)});
  s.seed=17;
  Object.assign(s.sections[0],{fill:false,energy});
  Object.assign(s.band.keys,{voice,on:true,vol:.75,part:style==='motown'?'pulse':'comp'});
  Object.assign(s.band.gtr,{on:true,part:'strum',double:false});
  return s;
}
const play=(s,pass=0,options={},choice={})=>A.arrange(s,{loop:true,...options,
  ensemble:{pass,jam:{choice:{mode:'responsive',variation:2,...choice}}}});
const step=(a,e)=>Math.round(e.t*4/a.secPerBeat);
const attacks=(a,k,p)=>Array.from(a.events).filter(e=>e.inst===k && (!p||e.p===p) &&
  ['on','hit','pluck'].includes(e.k));
const steps=(a,k,p)=>[...new Set(attacks(a,k,p).map(e=>step(a,e)))];

// cases
test('Reggae trades alternate upstrokes, including an answer without a downbeat kick',()=>{
  const s=song('reggae','ep',4), a=play(s), reply=play(s,2);
  for (const p of [a,reply]) {
    assert.deepEqual(steps(p,'drums','K'),[8,24,40,56]);
    assert.deepEqual(steps(p,'drums','X'),steps(p,'drums','K'));
  }
  assert.deepEqual(steps(a,'gtr').slice(0,4),[2,10,18,26]);
  assert.deepEqual(steps(a,'keys').slice(0,4),[6,14,22,30]);
  assert.deepEqual(steps(reply,'gtr').slice(0,4),[2,10,22,30]);
  assert.deepEqual(steps(reply,'keys').slice(0,4),[6,14,18,26]);
  const off=a.events.filter(e=>e.inst==='keys'&&e.k==='off'&&e.t0!=null);
  assert.ok(off.length && off.every(e=>e.t-e.t0<.4*a.secPerBeat));
});
test('Bossa nylon and cross-stick span two bars while bass holds the half notes',()=>{
  for(const voice of ['moonlight','ep']){
    const s=song('bossa',voice), a=play(s);
    assert.deepEqual(steps(a,'drums','X'),[0,6,12,20,26,32,38,44,52,58]);
    assert.deepEqual(steps(a,'gtr'),steps(a,'drums','X'));
    assert.deepEqual(steps(a,'bass').slice(0,8),[0,8,16,24,32,40,48,56]);
    assert.ok(!steps(a,'keys').some(i=>i%32===6 || i%32===20));
    assert.equal(steps(play(s,2),'keys')[0],2);
  }
});
test('Motown gives the guitarist the backbeat and the upright piano the spaces',()=>{
  const s=song('motown','meta');
  s.band.gtr.part='funk';
  const a=play(s);
  assert.deepEqual(steps(a,'drums','S'),Array.from({length:16},(_,i)=>i*4));
  assert.deepEqual(steps(a,'gtr'),[4,12,20,28,36,44,52,60]);
  assert.ok(steps(a,'keys').every(i=>i%8!==4));
  assert.ok(steps(a,'drums','K').every(i=>steps(a,'bass').includes(i)));
  const line=attacks(a,'bass').map(e=>e.n);
  assert.ok(line.every((n,i)=>!i||Math.abs(n-line[i-1])<=12));
});
test('All three resolve split changes and slash bass, recall the opening and protect gaps',()=>{
  for(const style of styles) for(const voice of ['moonlight','meta','ep']){
    const s=song(style,voice,3,['IVmaj7','iv','I/3','ii7,V7']);
    const saved=JSON.stringify(s);
    const takes=[0,1,2,3].map(i=>play(s,i));
    const theme=steps(takes[0],'keys');
    assert.ok(steps(takes[1],'keys').length<theme.length);
    assert.notDeepEqual(steps(takes[2],'keys'),theme);
    assert.deepEqual(steps(takes[3],'keys'),theme);
    for(const a of takes) {
      const low=attacks(a,'bass'), first=i=>low.find(e=>step(a,e)>=i).n%12;
      assert.equal(first(32),4);
      assert.equal(first(56),7);
      for(const k of attacks(a,'drums','K').filter(e=>step(a,e)%8===0))
        assert.ok(low.some(e=>Math.abs(k.t-e.t)<.03),'align with kick');
      for(const e of attacks(a,'keys'))
        assert.ok(a.events.some(q=>q.inst==='keys'&&q.k==='off'&&q.n===e.n&&q.t0===e.t&&q.t>e.t));
    }
    assert.deepEqual(play(s,2).events,takes[2].events);
    assert.deepEqual(play(s,8).events,takes[0].events);
    const gap=play(s,2,{gap:{play:1,rest:1}});
    for(const k of ['keys','gtr','bass','drums']) for(const e of attacks(gap,k))
      assert.equal(Math.floor((e.t+.03)/gap.barSec)%2,0,k+' sounded in gap');
    assert.equal(JSON.stringify(s),saved);
  }
});
test('Steady, Open, low variation and custom beats retain their existing drum parts',()=>{
  for(const style of styles) {
    const s=song(style), kit=choice=>attacks(play(s,0,{},choice),'drums').map(e=>e.p);
    const plain=kit({mode:'steady'});
    assert.deepEqual(kit({variation:0}),plain);
    assert.deepEqual(kit({space:2}),plain);
    s.sections[0].beat='written';
    s.patterns={written:{bars:1,steps:16,lanes:{K:{s:'...x............'}}}};
    const beat=play(s,2);
    assert.deepEqual(steps(beat,'drums','K'),[3,19,35,51]);
    assert.deepEqual(kit({}),['K','K','K','K']);
  }
});
