import test from 'node:test';
import assert from 'node:assert/strict';
import {Hands} from './hands.mjs';
import {arrange} from './players.mjs';
import {groups} from '../personality/band.mjs';
import {feature} from './studio.mjs';

test('recovery limits reach and force, and a grip takes a hand',()=>{
  const hands=new Hands();
  const strike=(lane,at,vel=.84)=>hands.play({lane,at,vel});
  assert.equal(strike('S',0).limb,'LH');
  assert.equal(strike('R',0).limb,'RH');
  assert.equal(strike('K',0).limb,'RF');
  assert.equal(strike('P',0).limb,'LF');
  assert.equal(strike('K',.06),null);
  assert.equal(strike('O',.09),null);
  assert.ok(strike('S',.095).vel<.84);
  assert.ok(!hands.catch('C1',.13));
  assert.ok(hands.catch('C1',.31));
  assert.equal(strike('H',.36).limb,'RH');
  assert.equal(strike('S',.37),null);
  assert.equal(strike('S',.74).vel,.84);
});

const get=(a,slot,part)=>a.piece.events.find(e=>e.slot===slot&&(e.lane||e.part)===part);
const reply=a=>a.piece.events.filter(e=>e.solo&&e.slot<64).map(e=>e.slot);
const quote=a=>a.piece.events.filter(e=>e.quote&&e.slot<32).map(e=>e.slot);
const hook=a=>a.piece.events.filter(e=>e.part==='guitar').map(e=>[e.slot,e.midi]);
for(const id of ['low','high']){
  const a=arrange(id);
  const {piece:{events,bpm,bars},trace}=a;
  const other=groups[id==='low'?'high':'low'];
  test(id+' | each cue predates its decision and exists in the take',()=>{
    for(const decision of trace){
      assert.ok(decision.from.length);
      for(const cue of decision.from){
        assert.ok(cue.b<decision.slot/4);
        assert.ok(events.some(e=>e.part===cue.part&&e.b===cue.b&&e.lane===cue.lane&&e.midi===cue.midi));
      }
    }
    assert.equal(trace.filter(e=>e.choice==='leave the guitar in front').length,2);
    assert.equal(trace.filter(e=>e.choice==='yield on the next subdivision').length,1);
  });

  test(id+' | moving the bass accent moves the drum and then the piano',()=>{
    const b=arrange(id,{swap:{bass:other.bass}});
    const mid=id==='low'?3:2;
    assert.deepEqual(quote(a),[24,24+mid,30]);
    assert.deepEqual(quote(b),[24,24+5-mid,30]);
    assert.deepEqual(reply(a).slice(0,3),[34,34+mid,40]);
    assert.deepEqual(reply(b).slice(0,3),[34,34+5-mid,40]);
    const muted=arrange(id,{omit:e=>e.part==='bass'&&e.slot===8+mid});
    assert.deepEqual(quote(muted),[]);
    assert.deepEqual(reply(muted),[]);
    const noTom=arrange(id,{omit:e=>e.lane==='F'&&e.slot===30});
    assert.deepEqual(reply(noTom),[]);
    assert.deepEqual(get(noTom,14,'bass'),get(a,14,'bass'));
    assert.deepEqual(get(noTom,40,'K'),get(a,40,'K'));
  });

  test(id+' | early guitar stops only the unsounded part of the piano answer',()=>{
    const open=arrange(id,{omit:e=>e.part==='guitar'&&e.slot>=296&&e.slot<322});
    const notes=take=>take.piece.events.filter(e=>e.solo&&e.slot>=288).map(e=>e.slot);
    assert.equal(notes(a).length,3);
    assert.equal(notes(open).length,8);
    assert.deepEqual(notes(a),notes(open).slice(0,3));
    assert.ok(get(a,296,'piano').d<get(open,296,'piano').d);
    for(const s of [296,300,304,308,310,312,316]){
      const part=s%8===4?'S':'K';
      assert.ok(get(open,s,part));
      assert.equal(get(a,s,part).b,get(open,s,part).b);
    }
  });

  test(id+' | new chart retains the same clock, playable contacts and multiple chairs',()=>{
    for(const part of ['drums','bass','guitar','piano']){
      const changed=arrange(id,{swap:{[part]:other[part]}});
      assert.equal(changed.piece.bpm,bpm);
      const by=e=>e.part===part;
      assert.notDeepEqual(events.filter(by),changed.piece.events.filter(by));
      if(part!=='guitar')assert.deepEqual(hook(a),hook(changed));
      const free=new Map();
      for(const e of changed.piece.events){
        assert.ok(e.vel>0&&e.vel<=1&&e.b>=0&&e.d>0&&e.b+e.d<=bars*4);
        const voice=e.limb??(e.part==='piano'?'key'+e.midi:e.part);
        if(e.lane)assert.ok(e.limb);
        const last=free.get(voice);
        if(last)assert.ok(e.b+1e-6>=last,voice+' at '+e.slot);
        if(e.art==='join')assert.ok(Math.abs(last-e.b)<1e-6);
        if(e.art==='ghost')assert.ok([28,30,31,33,35].includes(e.midi));
        free.set(voice,e.b+(e.lane?.105*bpm/60:e.d));
      }
    }
  });

  test(id+' | pulse survives the soft bridge, handoffs and cymbal catches',()=>{
    for(let bar=0;bar<bars-1;bar++){
      for(const s of [0,6,8]){
        const slot=16*bar+s;
        assert.ok(Math.abs(get(a,slot,'K').b-get(a,slot,'bass').b)*60000/bpm<9);
      }
      for(const s of [4,12]){
        const slot=16*bar+s;
        assert.ok(Math.abs(get(a,slot,'S').b-slot/4)*60000/bpm<18);
      }
    }
    const build=events.filter(e=>e.slot>=192&&e.slot<256&&e.lane==='S'&&[4,12].includes(e.slot%16));
    assert.equal(build.length,8);
    assert.ok(build.at(-1).vel>build[0].vel*2);
    for(let i=1;i<build.length;i++)assert.ok(build[i].vel>build[i-1].vel);
    assert.equal(events.filter(e=>e.choke!=null).length,2);
    for(const e of events.filter(e=>e.lane==='O'))assert.ok(get(a,e.slot+1,'P'));
  });
}

test('drum feature keeps both four-bar crescendos exposed and brings the bass in at the same beat',()=>{
  const {piece,trace}=feature();
  for(const {start,withBass,accent} of trace){
    const section=piece.events.filter(e=>e.b>=start&&e.b<accent);
    assert.ok(section.length>40&&section.every(e=>e.lane||e.part==='bass'));
    assert.equal(section.find(e=>e.part==='bass').slot,withBass*4);
    assert.equal(withBass-start,16);
    assert.equal(section.filter(e=>e.choke!=null).length,1);
  }
});
