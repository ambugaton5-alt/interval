import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {session} from '../tools/sound_audit.mjs';

const ctx=vm.createContext({});
ctx.window=ctx;
for (const f of ['music-brain.js','partner.js']) vm.runInContext(readFileSync(f,'utf8'),ctx);
const B=ctx.IVPartner.Brain;
const {themeMemory}=ctx.IntervalBrain;
const opening=[60,67,63,62,60].map((midi,i)=>({
  b:[0,.75,1.25,2,3][i],midi,d:.32,vel:.55+i*.05
}));
test('different players recognise a transposed, stretched figure and retain the first idea after a long digression',()=>{
  const book=themeMemory(4);
  const head=book.remember(opening,0,'guitar');
  const slow=book.voice(head,{root:65,stretch:2,offset:19});
  assert.equal(book.remember(slow,30,'bass'),head);
  slow[0].midi=92;
  for(let i=0;i<45;i++){
    const other=opening.map(e=>({...e}));
    other[2].midi=i+20;
    book.remember(other,31+i*4,'keys');
  }
  assert.equal(book.size,4);
  assert.equal(book.choose(396,{returning:true,part:'wind'}),head);
  const mirror=book.voice(head,{root:72,direction:-1});
  assert.deepEqual(Array.from(mirror,e=>e.midi),[72,65,69,70,72]);
  assert.equal(mirror[1].b,.75);
  book.played(head,396);
  assert.throws(()=>book.choose(390),/order/);
  assert.throws(()=>book.remember([opening[0],opening[0]],400),/line/);
  assert.deepEqual(Array.from(book.voice(999,{root:60})),[]);
  assert.equal(themeMemory().size,0);
});

const on=(id,midi=60)=>({k:'on',id,midi,vel:.76});
const off=id=>({k:'off',id});
function make(overrides={}){
  const chart=B.buildChart({tokens:['i9','i','bVImaj7','V7b9','i'],tonicPc:0,mode:'minor',bpb:4});
  return B.Partner({chart,style:'prog',seed:121,tempo:112,per:B.PERSONAS.rock,
    roles:'answer',turnBars:2,conversation:true,bandStyle:{sub:4},inst:B.INSTRUMENTS.lead,
    set:{complexity:4,busy:3,register:'mid',dynamics:'expressive',feel:'natural',swing:'match'},...overrides});
}
const question=[[0,on(1)],[.4,off(1)],[.75,on(2,67)],[1.17,off(2)],[1.25,on(3,63)],[1.93,off(3)],
  [2,on(4,62)],[2.87,off(4)],[3,on(5)]];
function run(list,step=16){
  const f=make().openFloor({from:4,until:12});
  let t=0;
  const log=[];
  for(const [b,e] of [...list,[12,null]]){
    while(t+step<b){t+=step;log.push(...f.advance(t));}
    log.push(...f.advance(b,e?[e]:[]));
    t=b;
  }
  return log;
}
test('the session sees nothing beyond the last observed edge, and host tick size cannot rewrite the past',()=>{
  assert.equal(make({conversation:false}).openFloor,undefined);
  const a=run([...question,[3.4,off(5)]]);
  const later=run([...question,[6.8,off(5)]]);
  assert.deepEqual(a,run([...question,[3.4,off(5)]],1/128));
  assert.ok(a.length>=6&&later.length>=4);
  assert.ok(a[0].b>=4&&a[0].b<4.1&&later[0].b>=7.05);
  assert.equal(run(question).length,0);
  assert.equal(run([...question,[3.1,on(6)],[3.4,off(5)],[4,off(5)]]).length,0);
  const f=make().openFloor({from:1,until:5});
  f.advance(1);
  assert.throws(()=>f.advance(.9),/clock/);
  assert.throws(()=>f.advance(2,[on('a',-1)]),/identified/);
});
test('an interruption cuts a sounding note exactly once, cancels its future attacks and leaves the player room',()=>{
  const q=[...question,[3.4,off(5)]],plain=run(q);
  const start=plain[0].b+.055;
  const edit=run([...q,[start,on(6,70)],[start+.4,off(6)],[5.9,on(7,72)],[6.8,off(7)]],.09);
  assert.deepEqual(edit.filter(e=>e.b<start),plain.filter(e=>e.b<start));
  assert.deepEqual(Array.from(edit.filter(e=>e.b===start),e=>[e.k,e.id,e.interrupted]),
    [['off',plain[0].id,true]]);
  assert.ok(edit.some(e=>e.k==='on'&&e.b>6.8));
  assert.ok(!edit.some(e=>e.k==='on'&&e.b>start&&e.b<=start+.4));
  const active=new Set();
  for(const e of edit)if(e.k==='on'){assert.equal(active.size,0);active.add(e.id);}
  else assert.ok(active.delete(e.id));
  assert.equal(active.size,0);
});
test('a note at the exact proposed entrance has priority, including repeated pitches with separate ownership',()=>{
  const q=[...question,[3.4,off(5)]],at=run(q)[0].b;
  const e=run([...q,[at,on(6)],[at+.1,on(7)],[at+.2,off(7)],[8.2,off(6)]]);
  assert.ok(e.length>=2&&e[0].b>=8.45);
});

test('all first-choice style metres and all lead voices can recall a shared idea after a change of instrument',async t=>{
  const {band}=await session();
  const {STYLES,METERS}=band.mods.styles;
  let count=0;
  for(const [style,bandStyle] of Object.entries(STYLES)){
    const meter=METERS[bandStyle.meters[0]], bpb=meter.beats;
    const chart=B.buildChart({tokens:['ii7','V7','Imaj7','Imaj7'],tonicPc:5,bpb,
      compound:meter.unit==='dotted quarter'});
    const family=B.BAND_FAMILY[style],per=B.PERSONAS[family]||B.PERSONAS.pop;
    for(const inst of Object.values(B.INSTRUMENTS)){
      const p=make({chart,bandStyle,style,inst,per,tempo:bandStyle.tempo/(meter.scale||1)});
      const book=themeMemory(),id=book.remember(opening,0,'bass');
      const from=64*bpb,until=from+bpb*2;
      const f=p.openFloor({book,from,until,returning:true});
      f.advance(from-1,[on(23,65)]);
      f.advance(from-.5,[off(23)]);
      const log=f.advance(until);
      assert.ok(log.length>=4,style+' '+inst.name);
      let last=from,active=null;
      for(const e of log){
        assert.ok(e.b>=last&&e.b<=until);
        last=e.b;
        if(e.k==='on'){
          assert.equal(e.theme,id);
          assert.ok(e.midi>=inst.lo&&e.midi<=inst.hi);
          assert.equal(active,null);
          active=e.id;
        }else{assert.equal(active,e.id);active=null;}
      }
      assert.equal(active,null); count++;
    }
  }
  t.diagnostic(count+' new instrument and style pairings');
});
