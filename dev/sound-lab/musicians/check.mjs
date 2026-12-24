import {setup} from './session.mjs';
import {choice} from './charts.mjs';
import assert from 'node:assert/strict';
const root=process.argv[2]||'.';
const warm=process.argv.includes('--warm');
const baseline=setup(root),trial=setup(root,warm?'warm':'exchange');
const previous=warm?setup(root,'exchange'):null;
const rhythm=p=>JSON.stringify(p.events.filter(e=>e.inst==='drums'||e.inst==='bass'));
const attacks=p=>JSON.stringify(p.events.filter(e=>e.inst==='keys'&&e.k==='on').map(e=>[e.t,e.n]));
let total=0;
const events=a=>JSON.stringify(a.events);
function inspect(p,s){
  const keys=new Set(),bass=new Set();
  const list=p.events,beat=p.secPerBeat,style=s.style;
  const kicks=list.filter(e=>e.p==='K'),low=list.filter(e=>e.inst==='bass'&&e.k==='on');
  const close=(a,b)=>Math.abs(a.t-b.t);
  let last=-1;
  const tuning=[40,45,50,55,59,64];
  for(const e of list){
    assert.ok(Number.isFinite(e.t)&&e.t>=last&&e.t<=p.length+.01,'clock '+e.t);
    last=e.t;
    if(e.v!=null)assert.ok(e.v>0&&e.v<=1,'velocity '+e.v);
    if(e.inst==='gtr'){
      assert.equal(style,'jazz');
      if(e.k==='pluck'){
        const fret=e.n-tuning[e.s];
        assert.ok(fret>=0&&fret<=20);
        assert.ok(!list.some(r=>r.k==='on'&&r.inst==='keys'&&close(e,r)<beat*.17),'chordal collision');
        assert.ok(list.some(r=>r.k==='damp'&&r.t>e.t&&r.s===-1&&r.t-e.t<beat*1.6),'missing release');
      }
    }
    if(e.inst!=='keys'&&e.inst!=='bass')continue;
    const set=e.inst==='keys'?keys:bass;
    if(e.k==='on'){
      if(style==='funk'&&e.inst==='keys')assert.ok(kicks.some(k=>close(k,e)<.018),'funk key without kick');
      if(e.inst==='keys'){
        const m=p.marks.findLast(m=>m.t<=e.t+.05*beat);
        assert.ok(trial.B.mods.theory.chordPcs(m.chord,s.key).includes(e.n%12),'wrong harmony '+e.n);
      }
      assert.ok(!set.has(e.n),'double '+e.inst+e.n);
      set.add(e.n);
    }
    if(e.k==='off')assert.ok(set.delete(e.n),'unpaired release '+e.inst);
  }
  assert.equal(keys.size+bass.size,0);
  if(style!=='jazz'){
    for(const k of kicks)assert.ok(low.some(b=>close(k,b)<.015),'isolated kick');
    for(const m of p.marks){
      const first=low.find(b=>b.t>=m.t-.001);
      assert.ok(first&&first.t-m.t<.035);
      const T=trial.B.mods.theory;
      assert.equal(first.n%12,T.mod12(T.tonicPc(s.key)+(m.chord.bass??m.chord.root)));
    }
    for(let i=0;i<p.bars;i++){
      const count=list.filter(e=>e.inst==='drums'&&['H','O'].includes(e.p)&&Math.floor(e.t/p.barSec)===i).length;
      assert.ok(count>=8,'hat vanished');
    }
  }
  total++;
}
for(const style of ['funk','neosoul','jazz']){
  const song=trial.song(style);
  const p=i=>trial.plan(song,i);
  const now=Array.from({length:8},(_,i)=>p(i));
  const old=now.map((_,i)=>baseline.plan(song,i));
  const counts=arr=>['keys','bass','drums','gtr'].map(inst=>{
    const parts=arr.map(p=>p.events.filter(e=>e.inst===inst));
    const unique=fn=>new Set(parts.map(a=>JSON.stringify(a.map(fn)))).size;
    return parts.every(a=>a.length===0)?'-':unique(e=>e)+'/'+unique(e=>[e.k,e.p,e.n,e.s,Math.round(12*e.t/arr[0].secPerBeat)]);
  });
  console.log(style,'exact/grid',counts(old),counts(now));
  assert.ok(new Set(now.map(a=>a.hash)).size>=6);
  assert.equal(events(p(6)),events(now[6]));
  if(!warm&&style!=='jazz')for(const i of [0,1])assert.equal(events(now[i]),events(old[i]));
  if(warm)for(const [i,p] of now.entries()){
    const ref=previous.plan(song,i);
    assert.equal(attacks(p),attacks(ref),'changed piano attacks');
    if(style!=='jazz')assert.equal(rhythm(p),rhythm(ref));
    const notes=p.events.filter(e=>e.inst==='keys'&&e.k==='on');
    assert.ok(notes.every(e=>e.v>=.35&&e.v<=.67));
    assert.ok(Math.max(...notes.map(e=>e.v))-Math.min(...notes.map(e=>e.v))>.1,'flattened dynamics');
  }
  for(const opts of [{mode:'steady'},{mode:'trade'},{variation:0},{space:2},{guide:true}]){
    assert.equal(events(trial.plan(song,4,opts)),events(baseline.plan(song,4,opts)));
  }
  for(const extra of [{direct:{bars:[{fill:{kind:'soft'}}]}},{loop:false,ending:true}]){
    assert.equal(events(trial.plan(song,4,{},extra)),events(baseline.plan(song,4,{},extra)));
  }
  for(const kind of ['mute','parts','beat','practice','voice']){
    const s=structuredClone(song),sec=s.sections[0];
    if(kind==='mute')sec.mute={keys:true};
    if(kind==='parts')sec.parts={keys:'none'};
    if(kind==='beat')sec.beat='custom';
    if(kind==='practice')s.practice={gaps:true};
    if(kind==='voice')s.band.keys.voice='p_warm';
    assert.equal(events(trial.plan(s,4)),events(baseline.plan(s,4)),kind);
  }
  if(style!=='jazz'){
    const bar=style==='funk'?8:6;
    const turn=(p)=>JSON.stringify(p.events.filter(e=>e.t>=bar*p.barSec&&e.t<(bar+3)*p.barSec));
    for(const [i,p] of now.entries())if(!warm)assert.equal(turn(p),turn(old[i]),'borrowed turn altered');
  }
  const prior=JSON.stringify(song);
  for(const tonic of trial.B.mods.theory.TONICS){
    for(const tempo of style==='jazz'?[110,160,220]:[65,song.tempo,146]){
      const s=structuredClone(song);s.key.tonic=tonic;s.tempo=tempo;
      for(let i=0;i<8;i++){
        try{inspect(trial.plan(s,i),s)}
        catch(e){console.log(style,tonic,tempo,i);throw e}
      }
    }
  }
  assert.equal(JSON.stringify(song),prior);
}
console.log(total,'plans checked');
