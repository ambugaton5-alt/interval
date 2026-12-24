import test from 'node:test';
import assert from 'node:assert/strict';
import {arrange} from './arrange.mjs';
import {Exchange} from '../ensemble/players.mjs';
import {lineup} from '../personality/band.mjs';

const limbs={K:'foot',P:'pedal',S:'left',F:'right',H:'right',T:'right',B:'right',R:'right',C1:'right',O:'right'};
const gap=(a,b,bpm)=>Math.abs(a.b-b.b)*60000/bpm;
const match=(events,slot,part)=>events.find(e=>e.slot===slot&&(e.lane||e.part)===part);

for(const id of ['low','high']){
  const {piece:{bpm,events,bars},trace}=arrange(id);
  const on=(s,k)=>match(events,s,k);
  test(id+' | the band can lean across one without losing the backbeat',()=>{
    const anticipated=[];
    for(let bar=0;bar<bars-1;bar++){
      const start=16*bar;
      for(const t of [4,12]){
        const snare=on(start+t,'S');
        assert.ok(snare.vel>.65&&gap(snare,{b:(start+t)/4},bpm)<16);
      }
      for(const t of [6,8]){
        const kick=on(start+t,'K'),bass=on(start+t,'bass');
        assert.ok(bass.vel>.5&&gap(kick,bass,bpm)<8);
      }
      const one=on(start,'K');
      const bass=on(start,'bass');
      if(!bass){
        const lead=on(start-2,'bass');
        assert.ok(lead.b+lead.d>one.b);
        anticipated.push(bar+1);
      }else assert.ok(gap(one,bass,bpm)<8);
      if(id==='high')for(const t of [4,12])assert.ok(on(start+t,'K'));
    }
    assert.deepEqual(anticipated,[3,7,11,17,21]);
  });

  test(id+' | piano and the returning guitar carry the same rhythmic hook',()=>{
    for(const bar of [3,7,11,17,21,24]){
      const part=bar===11?'piano':'guitar';
      const hook=[0,3,6].map(t=>on((bar-1)*16+t,part).midi);
      assert.deepEqual(hook.map(n=>n%12),[9,5,2]);
    }
    assert.ok(trace.every(t=>t.slot>t.from));
    assert.equal(trace.filter(t=>t.choice==='mute under the piano').length,5);
  });

  test(id+' | the pickup and the solo have consequences beyond the written bar',()=>{
    const solo=160;
    const withoutKeys=arrange(id,{omit:e=>e.part==='piano'&&e.slot>=solo&&e.slot<solo+16});
    assert.ok(on(solo+7,'guitar').palm);
    assert.equal(match(withoutKeys.piece.events,solo+7,'guitar'),undefined);
    const withoutLead=arrange(id,{omit:e=>e.part==='bass'&&e.slot===solo-5});
    assert.ok(on(solo-2,'piano'));
    assert.equal(match(withoutLead.piece.events,solo-2,'piano'),undefined);
    const withoutPush=arrange(id,{omit:e=>e.part==='bass'&&e.slot===solo-2});
    assert.ok(on(solo+14,'K'));
    assert.equal(match(withoutPush.piece.events,solo+14,'K'),undefined);
    for(const changed of [withoutPush,withoutKeys,withoutLead]){
      for(const t of [0,4,6,8,12]){
        const part=t%8===4?'S':'K';
        assert.deepEqual(match(changed.piece.events,solo+t,part),on(solo+t,part));
      }
    }
  });

  test(id+' | real-time durations, recorded contacts and drum recovery',()=>{
    const ends=new Map();
    for(const e of events){
      assert.ok(e.b>=0&&e.d>0&&e.b+e.d<=4*bars&&e.vel>0&&e.vel<=1);
      const limb=limbs[e.lane];
      if(e.lane)assert.ok(limb);
      const role=limb??(e.part==='piano'?'key'+e.midi:e.part);
      const end=ends.get(role);
      if(end!=null)assert.ok(e.b+1e-7>=end,role+' not free at '+e.slot);
      if(e.art==='join')assert.ok(Math.abs(e.b-end)<1e-7);
      if(e.part==='bass'&&!e.art)assert.ok(e.d*60/bpm>=.096);
      if(e.lane==='O')assert.ok(events.some(n=>n.b>e.b&&n.b-e.b<.6&&['H','P'].includes(n.lane)));
      ends.set(role,e.b+(limb?.105*bpm/60:e.d));
    }
  });

  test(id+' | the live reply holds its pulse while the piano takes over',()=>{
    for(const tempo of [55,102,112,135,150,190]){
      const history=[69,65,62].map((midi,i)=>({part:'guitar',midi,b:-6+i,d:i===2?3.5:.9,vel:.62}));
      const group=new Exchange({players:lineup(id),key:2,third:3,bpm:tempo,history});
      const live=Array.from({length:64},(_,s)=>group.play(s,s/4-.10).map(e=>({...e,slot:s}))).flat();
      assert.ok(live.some(e=>e.motif&&e.slot>=32));
      for(const start of [0,16,32,48]){
        for(const t of [0,6,8]){
          const foot=match(live,start+t,'K'),pluck=match(live,start+t,'bass');
          assert.ok(gap(foot,pluck,tempo)<12);
        }
        for(const t of start===48?[4]:[4,12]){
          assert.ok(match(live,start+t,'S').vel>.3);
        }
      }
    }
  });
}
