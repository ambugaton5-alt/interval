// Check what reaches the player, including the prepared desktop boundary.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {session,auditLibrary} from '../tools/sound_audit.mjs';
import {matches} from '../src/band/desktop-shuffle.mjs';
import {generateOpenVoicings} from '../src/band/v2/voicing-solver.mjs';
import {FactorOracle} from '../src/band/v2/factor-oracle.mjs';
await import('../src/band/band-v2-entry.js');
const v2 = globalThis.IntervalBandV2;
const {band,tracks} = await session({ engine: v2 });
const originals = tracks.filter(t => t.sessionProgression);
const render = (s,opts={}) => band.mods.arranger.arrange(s,{engine:'classic',ending:false,...opts});
const fresh = s => { v2.resetPartner(); v2.onTransportStart(s); };
function song(t) {
  const s=band.buildTrackV2Song(t);
  s.seed=1968;
  return s;
}
const choice = (mode,turn=2) => ({ending:false,ensemble:{jam:{choice:{mode,turn,space:1,variation:2}},pass:0}});

test('Every study has a playable grid, a delivered listening cue and a distinct performance',()=>{
  const report=auditLibrary(band);
  assert.deepEqual(report.issues,[]);
  const {note,why}=JSON.parse(readFileSync(new URL('../../bandtext.json',import.meta.url),'utf8'));
  const {progressions}=JSON.parse(readFileSync(new URL('../src/band/progressions.json',import.meta.url),'utf8'));
  for(const g of band.RHYTHMS) assert.equal(note[g.id],g.note,g.id);
  for(const p of progressions) assert.equal(why[p.id],p.why,p.id);
});

test('The chart preserves all 28 qualities, slash bass and explicit extensions at every root',()=>{
  const qualities=Object.entries(band.mods.theory.QUALITIES);
  assert.equal(qualities.length,28);
  for(let root=0;root<12;root++) for(const [q,{iv}] of qualities){
    const chart=v2.buildChartFromMarks({key:{tonic:root},sections:[{}]},
      {marks:[{t:0,si:0,bar:0,chord:{root:0,bass:7,q}}]});
    const span=chart.bars[0].spans[0];
    assert.equal(span.bassPc,(root+7)%12);
    assert.deepEqual(new Set(span.chordPcs),new Set(iv.map(n=>(root+n)%12)),q+' at '+root);
    assert.ok(span.optionalPcs.every(n=>!span.chordPcs.includes(n)));
    for(const voicing of generateOpenVoicings(span,'jazz')){
      const pcs=new Set(voicing.midis.map(n=>n%12));
      assert.ok(span.extensionPcs.every(n=>pcs.has(n)),q+' '+root+' '+voicing.tag);
      if(q==='5') assert.deepEqual(pcs,new Set(span.chordPcs));
    }
  }
});

test('Every enabled part responds independently across the installed catalogue',()=>{
  const counts={gtr:0,keys:0,synth:0};
  for(const track of tracks){
    const s=song(track);
    const arrange=s=>{
      fresh(s);
      const a=render(s,{engine:'v2'});
      assert.equal(a.engine,'v2',track.id+' fell back to classic');
      return a.events;
    };
    const first=arrange(s);
    for(const role of Object.keys(counts)){
      if(!s.band[role].on) continue;
      const t=structuredClone(s);
      const part={keys:'comp',synth:'arp',gtr:'strum'}[role];
      const change=p=>p===part?(role==='gtr'?'arp':'pad'):part;
      t.band[role].part=change(t.band[role].part);
      for(const sec of t.sections) if(sec.parts?.[role])sec.parts[role]=change(sec.parts[role]);
      const own=events=>events.filter(e=>(e.inst===role||role==='gtr'&&e.inst==='gtr2')&&['on','pluck','chunk'].includes(e.k))
        .map(e=>[e.t,e.n,e.s,e.mute]);
      assert.notDeepEqual(own(first),own(arrange(t)),track.id+' '+role);
      counts[role]++;
    }
  }
  assert.ok(counts.gtr>=82 && counts.keys>=75 && counts.synth>=22,JSON.stringify(counts));
});

test('A section rest suppresses only that role and the following written bar sounds',()=>{
  const s=song(originals[0]);
  s.sections[0].parts={gtr:'none',keys:'none'};
  s.sections[1].parts={gtr:'arp',keys:'pad'};
  fresh(s);
  const classic=render(s), a=v2.arrange(s,{ending:false},classic);
  const boundary=classic.marks.find(m=>m.si===1).t;
  assert.ok(a.events.some(e=>e.inst==='bass'&&e.t<boundary));
  for(const role of ['keys','gtr']){
    const written=arr=>Array.from(arr.events).filter(e=>e.inst===role&&['on','pluck'].includes(e.k));
    assert.ok(written(a).length);
    assert.deepEqual(written(a),written(classic));
  }
});

test('A prepared trio replaces backing alone. Partner attacks, bends and releases survive with truthful turn labels',()=>{
  assert.equal(originals.length,2);
  const filter=band.mods.transport.Transport.prototype.scheduleSession;
  for(const track of originals) for(const mode of ['steady','responsive','trade']){
    const s=song(track),opts=choice(mode);
    s.band.keys.on=false;
    assert.ok(matches(s,opts));
    fresh(s);
    const a=v2.arrange(s,opts,render(s));
    const kept=filter.call({session:{schedule(){}}},1000,a.events);
    assert.deepEqual(kept,a.events.filter(e=>e.partner||e.inst==='click'));
    const attacks=kept.filter(e=>e.k==='pluck');
    assert.equal(attacks.length>0,mode!=='steady');
    for(const e of attacks) assert.ok(kept.some(d=>d.k==='damp'&&d.t0===e.t&&e.s===d.s));
    if(mode==='trade')assert.deepEqual(Array.from(a.marks.slice(0,4)).map(m=>m.response.turn),['Guitar','Guitar','Player','Player']);
  }
});

test('Stationary previews, scheduling ahead and cancellation never invent played phrases',()=>{
  const s=song(originals[0]),opts=choice('trade');
  s.band.keys.on=false;
  const arr=render(s),previous=globalThis.window;
  const tr={playing:true,arr,sr:48000,cycle:0,startFrame:0,nowFrame:()=>Math.round(2.4*arr.barSec/4*48000)};
  globalThis.window={IntervalBand:{transport:tr}};
  try {
    fresh(s);
    v2.arrange(s,opts,arr);
    for(const [beat,midi] of [[0,57],[0.45,60],[0.9,62]]){
      v2.pushPlayerNote({type:'noteOn',beat,midi,vel:0.75});
      v2.pushPlayerNote({type:'noteOff',beat:beat+0.25,midi,vel:0.75});
    }
    const plans=Array.from({length:4},()=>v2.arrange(s,opts,arr));
    assert.equal(new Set(plans.map(a=>a.hash)).size,1);
    const count=()=>v2.status().oracle.phraseCount;
    assert.equal(count(),1);
    const attacks=plans[0].events.filter(e=>e.partner&&e.k==='pluck').map(e=>({...e,f:Math.round(e.t*tr.sr)}));
    assert.ok(attacks.length>=2);
    v2.observeTransport(attacks,tr.nowFrame());
    assert.equal(count(),1);
    v2.observeTransport([],attacks[0].f,true);
    assert.equal(count(),2);
    assert.equal(v2.status().oracle.stateCount,5);
    v2.observeTransport([],Infinity);
    assert.equal(count(),2);
  } finally { v2.resetPartner();globalThis.window=previous; }
});

test('Disconnect clears live notes and releases the occupied register without a final noteOff',()=>{
  const s=song(originals[0]),previous=globalThis.window;
  let send;
  globalThis.window={IntervalListen:{subscribe(fn){send=fn;return ()=>{};}}};
  try{
    fresh(s);
    v2.attachListen();
    send({type:'noteOn',beat:0,midi:64,vel:.75});
    assert.equal(v2.status().mir.playerActive,true);
    send({type:'state',status:'off',active:false});
    assert.equal(v2.status().mir.playerActive,false);
    assert.equal(v2.status().liveAdapt.notesHeard,0);
  } finally { v2.resetPartner();globalThis.window=previous; }
});

test('Long rehearsals compact the oracle and retain valid continuation links',()=>{
  const o=new FactorOracle(),s=song(originals[0]),chart=v2.buildChartFromMarks(s,render(s));
  const notes=[60,62,63,67].map((midi,i)=>({midi,startBeat:i,durBeats:.5}));
  for(let i=0;i<400;i++)o.ingestPhrase({id:i+1,notes},chart,'user',i);
  assert.ok(o.states.length<=1025);
  assert.ok(o.suffix.every((v,i)=>v<i));
  assert.ok(o.queryContinuation({notes},chart,{targetNotes:4,maxBeats:4}).length);
});

test('Arrangement IDs resolve exact sections, independently of progression aliases or display order',()=>{
  band.hydrateTracksV2({tracks});
  for(const [id,refs,tempo] of [['v2:blues-shuffle',['easy','lift'],114],['v2:long-v-blues',['opening','ride'],96]]){
    for(const [index,ref] of refs.entries()){
      const target=band.lessonTrack(id,ref);
      assert.equal(target.index,index);
      assert.equal(target.song.trackV2Id,id);
      assert.equal(target.song.tempo,tempo);
      assert.ok(matches(target.song,{}));
      assert.equal(target.song.sections[index].name,target.section.name);
      assert.equal(band.lessonTrack(id,ref,{tempo:300}),null);
    }
    assert.equal(band.lessonTrack(id,'missing'),null);
  }
  assert.equal(band.lessonTrack('quickchange','easy'),null);
  assert.equal(band.lessonTrack('longv','opening'),null);
});
