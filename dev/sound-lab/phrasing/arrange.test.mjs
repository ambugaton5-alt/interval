import test from 'node:test';
import assert from 'node:assert/strict';
import {arrange,clock} from './arrange.mjs';
import {Exchange} from '../ensemble/players.mjs';
import {lineup} from '../personality/band.mjs';

const limbs={K:'foot',P:'pedal',S:'left',F:'left',H:'right',T:'right',B:'right',R:'right',C1:'right',O:'right'};
function rehearsal(id,{dropKick=false,descent=true}={}){
  const history=(descent?[69,65,62]:[69,67,62]).map((midi,i)=>
    ({part:'guitar',midi,b:-6+i,d:i===2?3.5:.9,vel:.62}));
  const group=new Exchange({key:2,third:3,bpm:116,players:lineup(id),history});
  const events=[];
  for(let s=0;s<64;s++){
    const muted=dropKick&&s>=18&&s<=22?['drums']:[];
    events.push(...group.play(s,s/4-.10,muted));
  }
  return {events,trace:group.trace};
}

for(const id of ['low','high']){
  const {piece,trace}=arrange(id);
  const {events,bpm,bars,meter}=piece;
  const at=clock(id);
  test(id+' | continuous pulse with room to broaden the ending',()=>{
    assert.equal(at(0),0);
    assert.ok(Math.abs(at(96)-bars*meter)<1e-7);
    for(let i=1;i<=96*32;i++)assert.ok(at(i/32)>at((i-1)/32));
    assert.ok(at(96)-at(92)>at(60)-at(56));
    assert.ok(at(4)>at(20)-at(16));
  });

  test(id+' | playable hands, releases and actual contact points after placement',()=>{
    const ends=new Map();
    for(const e of events){
      assert.ok(e.vel>0&&e.vel<=1&&e.b>=0&&e.d>0&&e.b+e.d<=bars*meter);
      const limb=limbs[e.lane];
      if(e.part==='drums')assert.ok(limb);
      const part=e.part==='piano'?'key'+e.midi:limb||e.part;
      const end=ends.get(part);
      if(end!=null)assert.ok(end<=e.b+1e-7,part+' at '+e.written);
      if(e.art==='join')assert.ok(Math.abs(end-e.b)<1e-7);
      if(e.part==='bass'&&e.art==='ghost')assert.ok([28,30,31,33,35].includes(e.midi));
      if(!limb)assert.ok(e.d*60/bpm>=.095);
      ends.set(part,e.b+(limb?.105*bpm/60:e.d));
    }
  });

  test(id+' | varied accompaniment, connected piano part and two shared hits',()=>{
    const barsOf=select=>Array.from({length:bars},(_,i)=>events
      .filter(e=>select(e)&&Math.floor(e.slot/16)===i).map(e=>e.slot%16).join(','));
    const repeats=patterns=>Math.max(...patterns.map(p=>patterns.filter(other=>other===p).length));
    assert.ok(repeats(barsOf(e=>e.lane==='K'))<=2);
    assert.ok(repeats(barsOf(e=>e.part==='bass'))<=3);
    assert.ok(barsOf(e=>e.part==='piano').every(Boolean));
    for(const beat of [60,61.5]){
      const hit=events.filter(e=>e.slot===beat*4);
      const first=['drums','bass','piano','guitar'].map(p=>hit.find(e=>e.part===p).b);
      assert.ok((Math.max(...first)-Math.min(...first))*60/bpm<.022);
    }
    const pickup=events.find(e=>e.slot>61.5*4);
    assert.equal(pickup.written,62.75);
    assert.equal(pickup.part,'guitar');
  });

  test(id+' | withdrawing the piano changes the next bass line and kick',()=>{
    const quiet=arrange(id,{omit:e=>e.part==='piano'&&e.b>=24&&e.b<28});
    for(const choice of ['hold under the piano','leave out the extra kick']){
      const response=t=>t.b===28&&t.choice===choice;
      assert.ok(trace.some(response));
      assert.ok(!quiet.trace.some(response));
    }
    for(const select of [e=>e.lane==='K',e=>e.part==='bass']){
      const count=notes=>notes.filter(e=>select(e)&&e.written>=28&&e.written<32).length;
      assert.ok(count(events)<count(quiet.piece.events));
    }
  });

  test(id+' | kick borrows the actual bass displacement exactly one bar later',()=>{
    const quote=t=>t.choice==='answer the displaced bass note';
    const {b,from}=trace.find(quote);
    assert.equal(b,from+4);
    assert.ok(events.some(e=>e.lane==='K'&&e.written===b));
    const rest=arrange(id,{omit:e=>e.part==='bass'&&e.b>=48&&e.b<49.25});
    assert.ok(!rest.trace.some(quote));
    assert.ok(!rest.piece.events.some(e=>e.lane==='K'&&e.written===b));
  });

  test(id+' | live solo and accompaniment need both the guitar descent and the borrowed kick',()=>{
    const live=rehearsal(id);
    const run=live.events.filter(e=>e.motif);
    assert.ok(run[0].b<8&&run.at(-1).b>8);
    for(const choice of ['develop the kick across the chord change','anchor the piano run','give the piano the offbeats']){
      const response=live.trace.find(t=>t.choice===choice);
      assert.ok(response.from.length&&response.from.every(e=>e.b<response.heardAt));
      for(const changed of [rehearsal(id,{dropKick:true}),rehearsal(id,{descent:false})]){
        assert.ok(!changed.trace.some(t=>t.choice===choice));
        assert.ok(!changed.events.some(e=>e.motif));
      }
    }
  });
}
