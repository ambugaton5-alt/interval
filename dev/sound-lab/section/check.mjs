import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import vm from 'node:vm';
import {performance} from 'node:perf_hooks';
import {changes} from '../crosswalk/chart.mjs';
import session from './session.cjs';

const root=process.argv[2]||'.';
const read=name=>readFileSync(resolve(root,name),'utf8');
const w={Blob,URL,performance,structuredClone,addEventListener(){},setTimeout(){},clearTimeout(){}};
w.window=w;
const source=read('music-brain.js');
assert.ok(source.includes(JSON.stringify(session.profiles(root))),'Timing data drifted from the credited source');
vm.runInNewContext(source,w);
vm.runInNewContext(read('dev/src/page/blocks/09-iv-band.js'),w);
const B=w.IntervalBand,{theory:T,arranger:A}=B.mods;

function make(style,names,tonic,tempo){
  const key={tonic:'C',mode:'major'};
  const chords=names.map(s=>s.split(' ').map(n=>T.parseChord(n,key)));
  const s=B.loopSong({tonic:{letter:0,acc:0},scale:'major',style,bars:['I'],tempo,players:B.defaultBand(style)});
  Object.assign(s,{sections:[{id:'a',name:'Verse',energy:3,fill:false,chords,bars:chords.length}],
    style,tempo,key:{tonic,mode:'major'},seed:19,spice:0,feel:'natural'});
  Object.assign(s.band.bass,{voice:'finger',on:true});
  Object.assign(s.band.keys,{part:'comp',voice:'piano',on:true});
  return s;
}
function plan(song,pass,params={},extra={}){
  return A.arrange(song,{only:0,loop:true,ensemble:{jam:{choice:{mode:'responsive',...params}},pass},...extra});
}
function verify(s,p,space){
  assert.equal(p.brain.ensemble.response.player,'section');
  const bass=p.events.filter(e=>e.inst==='bass'&&e.k==='on');
  const keys=p.events.filter(e=>e.inst==='keys'&&e.k==='on');
  // Busy -1 and Open deliberately let the bassist sit on a downbeat.
  if(space!==2&&!(s.band.bass.busy<0)){
    const kicks=p.events.filter(e=>e.inst==='drums'&&e.p==='K'&&e.k==='hit');
    assert.ok(kicks.length>=p.marks.length);
    for(const k of kicks)assert.ok(bass.some(e=>Math.abs(e.t-k.t)<.015),
      'isolated kick at '+k.t+' in '+s.style);
  }
  const held=new Map();
  for(const e of p.events){
    assert.ok(Number.isFinite(e.t)&&e.t>=0);
    assert.ok(e.v==null||e.v>0&&e.v<=1);
    assert.ok(!e.inst.startsWith('gtr'));
    if(!['bass','keys'].includes(e.inst)||!['on','off'].includes(e.k))continue;
    const id=e.inst==='bass'?'bass':e.n;
    if(e.k==='on'){
      assert.ok(!held.has(id),'repeat '+id+' '+e.t);
      held.set(id,e);
      if(e.inst==='keys'){
        const m=p.marks.findLast(m=>m.t<=e.t+1e-7);
        assert.ok(T.chordPcs(m.chord,s.key).includes(e.n%12),JSON.stringify([e,m]));
      }
    }else if(e.n>=0){
      const old=held.get(id);
      assert.ok(old?.t<e.t && old?.n===e.n,'bad release '+e.n);
      if(e.inst==='keys')assert.ok(e.t-old.t>=.05,'key release before engine guard');
      held.delete(id);
    }
  }
  assert.equal(held.size,0);
  const anchors=p.events.filter(e=>e.inst==='drums'&&e.k==='hit'&&e.p==='K');
  if(s.style==='funk'){
    for(const e of keys)assert.ok(anchors.some(a=>Math.abs(a.t-e.t)<.018),
      'independent funk timing at '+e.t);
  }
  for(const m of p.marks){
    for(const e of keys.filter(e=>e.t<m.t)){
      const off=p.events.find(r=>r.inst==='keys'&&r.k==='off'&&r.n===e.n&&r.t0===e.t);
      if(off?.t>m.t)assert.ok(T.chordPcs(m.chord,s.key).includes(e.n%12),'tie outside harmony');
    }
  }
  for(const m of p.marks){
    const e=bass.find(e=>e.t>=m.t-1e-7);
    const piano=keys.find(e=>e.t>=m.t-1e-7);
    assert.ok(piano&&piano.t-m.t<.035,'late keys on '+m.t+' in '+s.style);
    assert.ok(e&&e.t-m.t<.05);
    const root=T.TONICS.indexOf(s.key.tonic);
    assert.equal(e.n%12,T.mod12(root+(m.chord.bass??m.chord.root)));
  }
}

let checked=0;
const charts=[changes,session.takes.window.changes,
  ['Cmaj7','Am7','Fmaj7','Fm6','C/E','Dm7 G7','Cmaj7','Cmaj7'],
  ['Am7','Bm7b5 E7','Am7','D7','Dm7','G7','Cmaj7','E7']];
for(const [k,tonic] of T.TONICS.entries())for(const style of ['funk','neosoul']){
  for(const chart of charts){
    const s=make(style,chart,tonic,[60,82,101,136,185,240][k%6]);
    s.swing=k%2?.85:0;
    const original=JSON.stringify(s);
    for(let pass=0;pass<4;pass++){
      const p=plan(s,pass,{space:pass%3},{countIn:pass===0?1:0});
      verify(s,p,pass%3);
      checked++;
    }
    assert.equal(plan(s,1).hash,plan(s,1).hash);
    assert.equal(JSON.stringify(s),original);
  }
}
const chart=make('neosoul',charts[2],'C',82);
const whole=plan(chart,0);
const held=whole.brain.ensemble.response.bars[2].holds[0];
assert.ok(held&&held.n%12===0);
const seek=plan(chart,0,{}, {entry:{si:0,bi:3,seg:0}});
const inFourth=p=>p.events.some(e=>e.inst==='keys'&&e.k==='on'&&e.n===held.n&&
  e.t>=3*p.barSec&&e.t<4*p.barSec);
assert.ok(!inFourth(whole)&&inFourth(seek));
const gaps=plan(chart,0,{},{gap:{play:1,rest:1}});
assert.ok(gaps.events.filter(e=>e.k==='on'||e.k==='hit').every(e=>Math.floor(e.t/gaps.barSec)%2===0));
assert.ok(plan(chart,1,{mode:'steady'}).brain.ensemble.response.bars.every(b=>!b.answers.length));
const compare=make('funk',changes,'C',101);
const rhythm=p=>p.events.filter(e=>['bass','drums'].includes(e.inst));
assert.deepEqual(rhythm(plan(compare,0)),rhythm(plan(compare,1)));
for(const song of [chart,compare]){
  // Automatic arc cues are part of the trio's phrasing. A directed fill
  // at the very same position belongs to the authored arrangement.
  const conductor=new w.IntervalBrain.EnergyConductor({arc:song.style==='funk'?'verse-chorus':'swell'});
  const direct=conductor.directBars(song.sections[0].bars);
  assert.ok(direct.bars.some(d=>d.fill));
  for(const mode of ['steady','responsive']){
    const live=plan(song,0,{mode},{conductor});
    verify(song,live,1);
    assert.ok(live.events.some(e=>e.inst==='drums'&&e.p==='M'&&direct.bars[Math.floor(e.t/live.barSec)]?.fill));
    const written=plan(song,0,{mode},{conductor,direct});
    assert.equal(written.brain.ensemble.response?.player,undefined);
  }
  const p=plan(song,0,{},{ending:true,loop:false});
  const tag=p.events.filter(e=>e.t>=song.sections[0].bars*p.barSec-1e-7);
  const grip=p.brain.ensemble.response.grips.at(-1);
  const final=tag.filter(e=>e.inst==='keys'&&e.k==='on');
  assert.deepEqual(final.map(e=>e.n),grip);
  assert.ok(new Set(final.map(e=>e.v)).size>1);
  assert.ok(final.at(-1).t>final[0].t&&final.at(-1).t-final[0].t<(song.style==='funk'?.012:.04));
  for(const e of final)assert.ok(tag.some(r=>r.k==='off'&&r.inst==='keys'&&r.t0===e.t&&r.n===e.n&&r.t>e.t));
  assert.deepEqual([...tag.filter(e=>e.inst==='drums').map(e=>e.p)].sort(),['H','K']);
  assert.ok(!tag.some(e=>e.inst.startsWith('gtr')));
  const gap=plan(song,0,{},{ending:true,loop:false,gap:{play:1,rest:1}});
  assert.ok(!gap.events.some(e=>e.t>=song.sections[0].bars*p.barSec-1e-7&&['hit','on'].includes(e.k)));
}
// The same song on different keyboard actions keeps the rhythm players.
const ep=make('neosoul',session.takes.window.changes,'C',86);
const grand=plan(ep,0);
const half=grand.brain.ensemble.response.bars[1].holds.find(h=>h.t<1.5*grand.barSec&&h.off>1.5*grand.barSec);
assert.ok(half,'missing held voice over a split chord');
const second=plan(ep,0,{}, {entry:{si:0,bi:1,seg:1}});
const replay=p=>p.events.some(e=>e.inst==='keys'&&e.k==='on'&&e.n===half.n&&
  e.t>=1.5*p.barSec&&e.t<2*p.barSec);
assert.ok(!replay(grand)&&replay(second),'split entry must replay a held finger');
ep.band.keys.voice='ep';
const rhodes=plan(ep,0);
assert.deepEqual(rhythm(grand),rhythm(rhodes));
assert.notEqual(grand.hash,rhodes.hash);
assert.equal(plan(ep,0).hash,rhodes.hash);
for(const [bar,pc] of [[6,9],[7,8],[8,7]]){
  const grip=rhodes.events.filter(e=>e.inst==='keys'&&e.k==='on'&&
    e.t>=bar*rhodes.barSec&&e.t<bar*rhodes.barSec+.1);
  assert.equal(grip.reduce((a,b)=>a.v>b.v?a:b).n%12,pc,'lost descending voice');
}
for(const s of [ep,compare]){
  const a=plan(s,0),b=plan(s,1);
  assert.deepEqual(rhythm(a),rhythm(b));
  assert.notEqual(a.hash,b.hash);
}
console.log('Verified',checked,'arrangements plus transposition, ties, seek, gaps, repeat, rhythm, hands and endings');
