import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const read = f => readFileSync(new URL('../../'+f,import.meta.url),'utf8');
const w = {Blob,URL,performance,structuredClone,addEventListener(){},setTimeout(){},clearTimeout(){}};
w.window=w;
for (const file of ['music-brain.js','dev/src/page/blocks/09-iv-band.js'])
  vm.runInNewContext(read(file),w);
const B=w.IntervalBand, A=B.mods.arranger;
function study(style='neosoul',bars=['I','vi','IV','iv']) {
  const song=B.loopSong({tonic:{letter:0,acc:0},scale:'major',style,bars,tempo:76,players:B.defaultBand(style)});
  song.seed=837;
  return song;
}
const plan=(song,mode,options={},pass=0,extra={})=>A.arrange(song,{
  only:0,ensemble:{jam:{choice:mode && {mode,...options}},pass},...extra});
const keys=a=>a.events.filter(e=>e.inst==='keys' && e.k==='on');
const inBar=(a,i)=>keys(a).filter(e=>e.t>=a.countIn+i*a.barSec && e.t<a.countIn+(i+1)*a.barSec);
function pairs(a) {
  const live = new Set();
  for (const e of a.events) {
    assert.ok(Number.isFinite(e.t) && e.t>=0);
    if (e.inst!=='keys') continue;
    if (e.k==='on') {
      assert.ok(!live.has(e.n),'double attack '+e.n+' at '+e.t);
      live.add(e.n);
    }
    if (e.k==='off') assert.ok(live.delete(e.n),'orphan release '+e.n);
  }
  assert.equal(live.size,0);
}
test('an untouched session, fallback and Original preserve the exact event list',()=>{
  const s=study(), original=JSON.stringify(s);
  assert.deepEqual(plan(s,null).events,A.arrange(s,{only:0}).events);
  assert.equal(plan(s,'wrong').brain.response,undefined);
  const copy=B.buildSong(s,{responseState:{choice:{mode:'trade'}}});
  assert.equal(copy[A.rehearsal].jam.choice.mode,'trade');
  assert.equal(JSON.stringify(copy),JSON.stringify(B.buildSong(s,{})));
  assert.equal(JSON.stringify(s),original);
  for (const reason of ['keys','meter','figure']) {
    const song=study(), opts={};
    if (reason==='keys') song.band.keys.on=false;
    if (reason==='meter') song.meter='3/4';
    if (reason==='figure') opts.direct={bars:[null,{stop:{hits:[0]}}]};
    const a=plan(song,'trade',{},0,opts);
    assert.equal(a.marks[0].response.reason,reason);
    assert.deepEqual(a.events,A.arrange(song,{only:0,...opts}).events);
  }
});
test('Piano guide follows the actual third in twelve keys and both Clear Morning endings',()=>{
  for (const [i,tonic] of B.mods.theory.TONICS.entries()) {
    for (const bars of [['I','vi','IV','iv'],['I','V','vi','iv'],['I','V','vi','IV']]) {
      const s=study('neosoul',bars); s.key.tonic=tonic;
      const a=plan(s,'steady',{guide:true},0,{countIn:1});
      assert.ok(a.brain.response.guide);
      const backing=plan(s,'steady',{guide:false},0,{countIn:1});
      assert.equal(backing.brain.response.guide,false);
      assert.deepEqual(backing.events,a.events.filter(e=>e.inst!=='keys'||e.n<63));
      for (const [bar,iv] of [[2,9],[3,bars[3]==='IV'?9:8],[0,7]]) {
        const lead=inBar(a,bar).find(e=>e.v>.6);
        assert.equal(lead.n%12,(i+iv)%12);
        assert.ok(a.events.find(e=>e.k==='off' && e.n===lead.n && e.t0===lead.t).t < a.countIn+(bar+1)*a.barSec);
      }
      pairs(a);
    }
  }
});
for (const style of ['neosoul','funk','pop']) {
  test(style+' has distinct, reproducible arrangements without a microphone',()=>{
    const s=study(style), before=JSON.stringify(s);
    const steady=plan(s,'steady'), open=plan(s,'responsive');
    assert.notEqual(steady.hash,open.hash);
    assert.equal(plan(s,'responsive').hash,open.hash);
    if (style!=='pop') {
      assert.ok(open.brain.ensemble.response.bars[1].answers.length);
      assert.ok(open.brain.ensemble.response.bars.slice(2).every(b=>!b.answers.length));
      assert.ok(!open.events.some(e=>e.inst==='gtr'||e.inst==='gtr2'));
    }
    assert.notEqual(plan(s,'responsive',{space:2}).hash,open.hash);
    assert.notEqual(plan(s,'responsive',{variation:0},1).hash,plan(s,'responsive',{variation:2},1).hash);
    assert.equal(JSON.stringify(s),before);
    pairs(steady); pairs(open);
  });
  test(style+' turns leave space on the way into F and on the return to C',()=>{
    const song=study(style);
    for (let pass=0;pass<8;pass++) for(const turn of [2,4]) {
      const a=plan(song,'trade',{turn},pass,{countIn:pass===0?1:0});
      assert.equal(a.barSec,4*60/76);
      for (let i=0;i<4;i++) {
        const keysTurn=turn===2 ? i<2:pass%2===0;
        const m=a.marks[i].response;
        assert.equal(m.turn,keysTurn?'Keys':'Player');
        const highs=inBar(a,i).filter(e=>e.n>=64);
        assert.equal(highs.length>0,keysTurn);
        if (!i) assert.ok(highs.every(e=>e.t>=a.countIn+a.secPerBeat));
        if (m.next==='Player') assert.ok(a.events.filter(e=>e.k==='off' && e.inst==='keys' && e.n>=64 &&
          e.t0<a.countIn+(i+1)*a.barSec).every(e=>e.t<a.countIn+(i+1)*a.barSec));
      }
      pairs(a);
    }
  });
}
test('Trade never cues a keys call into a written mute or rehearsal gap',()=>{
  const song=study();
  const a=plan(song,'trade',{},0,{direct:{bars:[{mute:{keys:true}},{mute:{keys:true}}]}});
  assert.deepEqual(Array.from(a.marks,m=>m.response.turn),['Keys off','Keys off','Player','Player']);
  assert.equal(inBar(a,0).length+inBar(a,1).length,0);
  assert.equal(a.marks[1].response.next,'Player');
  assert.equal(a.marks[3].response.next,null);
  const b=plan(song,'trade',{turn:4},0,{gap:{play:1,rest:1}});
  assert.equal(b.marks[1].response.turn,'Keys off');
  assert.equal(b.marks[1].response.next,'Keys');
  assert.equal(b.marks[3].response.next,'Player');
});

test('split harmony, a written mute, rehearsal gaps and the one-shot tag survive',()=>{
  const song=study('neosoul',['I,vi','ii,V','IV','iv']);
  const a=plan(song,'trade',{turn:4},0,{gap:{play:1,rest:1}});
  assert.equal(a.marks.length,6);
  assert.equal(inBar(a,1).length+inBar(a,3).length,0);
  pairs(a);
  song.sections[0].mute={keys:true};
  assert.equal(keys(plan(song,'trade')).length,0);
  delete song.sections[0].mute;
  const end=plan(song,'trade',{},0,{ending:true});
  assert.ok(keys(end).some(e=>e.t>=4*end.barSec));
  assert.equal(end.marks.at(-1).response.next,null);
  pairs(end);
});
