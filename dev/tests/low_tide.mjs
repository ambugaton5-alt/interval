import test from 'node:test';
import assert from 'node:assert/strict';
import {session} from '../tools/sound_audit.mjs';
import {validate} from '../project/library/lib.mjs';
import {tideReply} from '../src/band/v2/low-tide.mjs';
await import('../src/band/band-v2-entry.js');
const v2=globalThis.IntervalBandV2;
const {band:B,tracks}=await session({engine:v2});
const track=tracks.find(t=>t.id==='v2:low-tide');
const song=()=>B.buildTrackV2Song(track);
const arrange=(s,opts={})=>B.mods.arranger.arrange(s,{engine:'v2',ending:false,...opts});
const on=e=>e.k==='on';
const near=(a,b)=>assert.ok(Math.abs(a-b)<.0002,a+' ≠ '+b);

test('Low Tide has two large beats, a borrowed minor fourth, a single sampled piano and a quiet return',async()=>{
  assert.deepEqual(await validate(track),[]);
  const s=song();
  const a=arrange(s);
  assert.equal(a.engine,'v2');
  assert.equal(s.band.keys.voice,'moonlight');
  assert.equal(s.jamResponse.choice.mode,'responsive');
  assert.equal(a.beatsPerBar,2);
  assert.equal(a.bars,32);
  near(a.length,80);
  assert.deepEqual(Array.from(a.marks.slice(0,4),m=>m.name),['Dadd9','A/C♯','Bm7','Gmaj7']);
  const rows=a.events.filter(on);
  assert.ok(rows.length>=100);
  assert.ok(a.events.every(e=>e.inst==='keys' && !e.partner));
  assert.ok(rows.every(e=>e.n<62 && e.n>=31));
  const bassAt=bar=>rows.find(e=>e.t>=bar*a.barSec).n;
  assert.deepEqual([0,1,2,3,25,26].map(bassAt),[38,37,35,31,34,33]);
  function max(b){return Math.max(...rows.filter(e=>e.t>=b*a.barSec && e.t<(b+1)*a.barSec).map(e=>e.v))}
  assert.ok(max(19)>max(0)*1.35 && max(0)>max(31));
  assert.equal(a.brain.v2.partner.intent,'listen');
  for(const e of rows)assert.ok(a.events.some(r=>r.k==='off' && r.n===e.n && r.t0===e.t && r.t>e.t && r.t<=a.length));
  const moved=B.buildTrackV2Song(track,{keepKey:true,tonic:'E',tempo:64});
  const opening=arrange(moved,{only:0});
  near(opening.length,15);
  assert.equal(opening.events.find(on).n,40);
  moved.band.keys.on=false;
  assert.equal(arrange(moved).events.filter(on).length,0);
});

test('Short replies wait, answer a real low-register phrase once and keep its timing through a bar line',()=>{
  const s=song(), sr=48000;
  let frame=0;
  const tr={playing:true,sr,startFrame:0,cycle:0,nowFrame:()=>frame,scheduleFrame:()=>frame+1440};
  const old=globalThis.window;
  globalThis.window={IntervalBand:{transport:tr}};
  try{
    v2.resetPartner();
    v2.onTransportStart(s);
    const a=tr.arr=arrange(s,{realtime:true,ensemble:{jam:s.jamResponse,duet:false}});
    assert.equal(a.engine,'v2');
    assert.ok(a.events.some(on) && !a.events.some(e=>e.partner));
    const attacks=[];
    const play=(from,to,input=[])=>{
      for(let beat=from;beat<to;beat+=.036){
        frame=Math.round(beat*sr*a.secPerBeat);
        while(input.length && input[0].beat<=beat)v2.pushPlayerNote(input.shift());
        const rows=v2.scheduleReplies(tr,[]);
        v2.observeTransport(rows,frame);
        attacks.push(...rows.filter(on));
      }
    };
    const phrase=t=>[40,43,45].flatMap((midi,i)=>{
      const beat=t+[0,.29,.64][i];
      return [{type:'noteOn',midi,vel:.62,beat},{type:'noteOff',midi,vel:.62,beat:beat+.17}];
    });
    play(0,1);
    assert.equal(attacks.length,0);
    play(1,5,phrase(1.38));
    assert.deepEqual(attacks.slice(0,2).map(e=>e.n),[64,67]);
    assert.equal(attacks.length,3);
    const answer=attacks[2];
    assert.ok([9,1,4].includes(answer.n%12));
    near((attacks[1].t-attacks[0].t)/a.secPerBeat,.29);
    near((attacks[2].t-attacks[0].t)/a.secPerBeat,.64);
    play(5,10,phrase(5.38));
    assert.equal(attacks.length,6);
    assert.ok(attacks.every(e=>e.partner && e.inst==='keys' && e.n>=62));
    assert.notEqual(attacks[5].n,answer.n);
    assert.ok([7,11,2,6].includes(attacks[5].n%12));
    play(10,17);
    assert.equal(attacks.length,6);
    assert.equal(a.scheduledReplies.length,6);
  } finally {
    v2.resetPartner();
    globalThis.window=old;
  }
});

test('No phantom answers from noise or a single pitch, and a split chord owns the landing',()=>{
  const chart={totalBeats:2,bars:[{globalBeat:0,tStart:0,spb:1.25,energy:2,mute:{},spans:[
    {globalBeat:0,chordPcs:[7,11,2],guideTones:[11]},
    {globalBeat:1,chordPcs:[9,1,4],guideTones:[1]}]}]};
  const notes=[40,43,45].map((midi,i)=>({midi,vel:.5,startBeat:i*.24,durBeats:.18}));
  const call={notes,endBeat:.66,polyRatio:0,endedCleanly:true};
  const opt={origin:0,earliest:.8};
  assert.equal(tideReply(chart,{...call,polyRatio:.75},opt),null);
  assert.equal(tideReply(chart,{...call,notes:notes.slice(0,1)},opt),null);
  assert.equal(tideReply(chart,{...call,endedCleanly:false},opt),null);
  const a=tideReply(chart,call,opt);
  assert.ok([9,1,4].includes(a.notes[2].midi%12));
  const b=tideReply(chart,call,{...opt,history:[a]});
  assert.notEqual(a.notes[2].midi,b.notes[2].midi);
  assert.ok(b.notes.at(-1).t+b.notes.at(-1).durSec<2.5);
});
