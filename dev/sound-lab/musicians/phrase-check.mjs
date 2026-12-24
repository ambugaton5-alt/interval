import assert from 'node:assert/strict';
import {setup} from './session.mjs';

const root=process.argv[2]||'.',stock=setup(root,null);
let total=0;
const eq=(a,b)=>assert.equal(JSON.stringify(a.events),JSON.stringify(b.events));
for(const direction of ['theme','backing']){
  const {B,song,plan}=setup(root,direction);
  const T=B.mods.theory;
  for(const style of ['jazz','neosoul','funk']){
    const s=song(style),sec=s.sections[0];
    const initial=JSON.stringify(s);
    const check=(p,pass)=>{
      const attacks=inst=>p.events.filter(e=>e.inst===inst&&e.k==='on');
      const keys=attacks('keys'),low=attacks('bass'),kit=p.events.filter(e=>e.inst==='drums');
      assert.ok(!p.events.some(e=>e.inst.startsWith('gtr')));
      assert.equal(p.brain.response.parts.length,sec.bars);
      assert.equal(p.brain.response.parts[0],direction==='backing'||pass%2?'space':'theme');
      const active=new Map();
      for(const e of p.events){
        assert.ok(e.t>=0&&e.t<p.length);
        const id=e.inst+'/'+e.n;
        if(e.k==='on'){
          assert.ok(!active.has(id),'overlap '+id);
          assert.ok(e.n>=28&&e.n<=87&&e.v>.3&&e.v<=.74);
          if(e.inst==='bass')assert.equal([...active.keys()].some(k=>k.startsWith('bass/')),false);
          active.set(id,e.t);
        }else if(e.k==='off'){
          assert.ok(e.t-active.get(id)>.024,'release '+id);
          active.delete(id);
        }
      }
      assert.equal(active.size,0);
      const pc=T.tonicPc(s.key);
      for(const m of p.marks){
        const first=low.find(e=>e.t>=m.t-.001);
        assert.ok(first&&first.t-m.t<.02,'lost written change');
        // C6 to C7 in the first chorus walks G–A–Bb over the bar.
        const seventh=style==='jazz'&&m.bar===7&&pass%2===0;
        assert.equal(first.n%12,T.mod12(pc+(seventh?10:m.chord.bass??m.chord.root)));
      }
      const inBar=(list,i)=>list.filter(e=>Math.floor(e.t/p.barSec+.00001)===i);
      const at=(i,beat,n)=>inBar(keys,i).some(e=>e.n%12===T.mod12(n+pc)&&
        Math.abs(e.t-(i*4+beat)*p.secPerBeat)<.044);
      if(style==='funk'){
        const kicks=kit.filter(e=>e.p==='K');
        assert.ok(kicks.every(k=>low.some(e=>Math.abs(e.t-k.t)<.012)));
        assert.ok(keys.filter(e=>kicks.every(k=>Math.abs(e.t-k.t)>.025)).length>keys.length*.15);
        assert.ok(at(1,0,8)&&at(1,0,2),'F sharp dominant lost third or seventh');
        assert.ok(at(3,0,6)&&at(3,0,0),'E9 lost third or seventh');
        assert.ok(at(8,0,9)&&at(9,0,8)&&at(10,0,7),'minor turn');
        assert.ok(!p.events.some(e=>e.t>=15*p.secPerBeat&&e.t<16*p.secPerBeat-.001));
      }
      if(style==='neosoul'&&direction==='theme'&&pass%2===0){
        assert.ok(at(4,2.25,11)&&at(5,0,10)&&at(6,0,9)&&at(7,0,8)&&at(8,0,7));
        const common=inBar(keys,6).find(e=>e.n%12===pc);
        assert.ok(p.events.some(e=>e.k==='off'&&e.inst==='keys'&&e.t0===common.t&&
          e.n===common.n&&e.t>7*p.barSec),'C not held across IV–iv');
      }
      if(style==='jazz'&&direction==='theme'){
        assert.ok(at(12,0,2)&&at(12,2,0)&&at(12,3,5)&&at(13,0,4)&&at(13,1,11));
        assert.ok(!pass||pass%2===0||inBar(low,8).length===2);
      }
      total++;
    };
    const base=plan(s,0),next=plan(s,1);
    assert.notEqual(base.hash,next.hash);
    eq(next,plan(s,1));
    for(const c of [{mode:'steady'},{mode:'trade'},{guide:true},{space:2},{variation:0}])
      eq(plan(s,0,c),stock.plan(s,0,c));
    for(const o of [{loop:false,ending:true},{direct:{bars:[{fill:{kind:'soft'}}]}}])
      eq(plan(s,0,{},o),stock.plan(s,0,{},o));
    for(const change of [
      a=>a.sections[0].chords[1][0].root=11,
      a=>a.sections[0].mute={bass:true},a=>a.sections[0].parts={keys:'none'},
      a=>a.sections[0].beat='custom',a=>a.band.gtr.on=true,
      a=>a.band.bass.on=false,a=>a.practice={gaps:true},a=>a.band.keys.voice='p_warm']){
      const edited=structuredClone(s);
      change(edited);
      eq(plan(edited,1),stock.plan(edited,1));
    }
    assert.equal(JSON.stringify(s),initial);
    const normal=s.tempo;
    for(const tonic of T.TONICS)for(const tempo of style==='jazz'?[110,normal,210]:[65,normal,146]){
      s.key.tonic=tonic;s.tempo=tempo;
      for(const pass of [0,1,2,7]){
        try{check(plan(s,pass),pass)}
        catch(e){console.log(style,direction,tonic,tempo,pass);throw e}
      }
    }
    console.log(direction,style,base.events.length,next.events.length);
  }
}
console.log(total,'plans passed');
