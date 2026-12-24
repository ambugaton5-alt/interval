import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {rhythm} from './rhythm.mjs';

const read=path=>JSON.parse(readFileSync(new URL('../../../'+path,import.meta.url)));
const bass=read('inst/bass-hd.json'),kit=read('kits/tight.json');
const passes=[rhythm(),rhythm(1)];
const bar=e=>Math.floor(e.beat/4)+1;
const slot=e=>Math.round(e.beat*4)%16;
const pick=(events,i,lane)=>events.filter(e=>bar(e)===i&&(e.p??e.inst)===lane);
const slots=(events,i,lane)=>pick(events,i,lane).map(slot);

test('the band enters after one bar and stops attacking after the last E',()=>{
  assert.throws(()=>rhythm(-1));
  assert.throws(()=>rhythm(.5));
  assert.deepEqual(rhythm(2),passes[0]);
  for(const part of ['drums','bass']){
    const ids=pass=>pass.filter(e=>e.inst===part).map(e=>e.id);
    assert.notDeepEqual(...passes.map(ids));
  }
  const roots=[28,31,33,28,28,31,33,33,33,28,28,36,38,28,35,28,28,31,33,36,38,28,35];
  for(const take of passes){
    assert.equal(new Set(take.map(e=>e.id)).size,take.length);
    assert.ok(take.every((e,i)=>e.beat>=(take[i-1]?.beat??4)&&e.beat<=126.02));
    assert.equal(take[0].beat,4);
    assert.deepEqual(roots.map((_,i)=>pick(take,i+2,'bass')[0].n),roots);
    assert.ok(take.every(e=>e.v>0&&e.v<=1));
    for(const i of [4,8,16,20,24,28]){
      const stop=(i-1)*4+(i===28?3.5:3);
      for(const e of take.filter(e=>bar(e)===i)){
        assert.ok(e.beat+(e.duration??0)<stop,e.id);
        assert.ok(!['C','R','O','B','T','M','F'].includes(e.p),e.id);
      }
    }
  }
});

test('syncopation survives the return and the blues answer moves to half time',()=>{
  for(const take of passes){
    for(const i of [3,5,7,17,19]){
      const bassSlots=slots(take,i,'bass');
      for(const s of [0,3,6,10,12])assert.ok(bassSlots.includes(s),i+'/'+s);
      assert.ok(slots(take,i,'K').includes(6));
      assert.ok(slots(take,i,'K').includes(10));
    }
    assert.notDeepEqual(pick(take,5,'bass').map(e=>e.n),pick(take,17,'bass').map(e=>e.n));
    for(const i of [9,10,11,12]){
      assert.deepEqual(pick(take,i,'S').filter(e=>e.v>.6).map(slot),[8]);
    }
  }
});

test('study 5 locks all 18 accents with the kick, each root one octave down',()=>{
  const changes=[
    [[0,28],[8,31]],[[0,28],[6,33],[12,31]],[[0,28],[8,31]],[[0,36],[8,38]],
    [[0,28],[8,31]],[[0,28],[6,33],[12,31]],[[0,28]],[[0,36],[4,38],[8,28]]
  ];
  for(const take of passes){
    changes.forEach((row,i)=>{
      const kicks=slots(take,25+i,'K');
      for(const [s,n] of row){
        assert.ok(kicks.includes(s));
        assert.equal(pick(take,25+i,'bass').find(e=>slot(e)===s)?.n,n);
      }
    });
    const punches=pick(take,32,'bass');
    assert.deepEqual(punches.map(slot),[0,4,8]);
    assert.deepEqual(slots(take,32,'K'),[0,4,8]);
    for(const e of take.filter(e=>bar(e)===32&&slot(e)<8)){
      assert.ok([0,4].includes(slot(e)));
      assert.ok(e.beat+(e.duration??0)<124+slot(e)/4+.5);
    }
    assert.ok(punches[2].duration>1.7);
  }
});

test('bass is monophonic and every attack fits its recorded pitch and touch at 76 bpm',()=>{
  for(const take of passes){
    const notes=take.filter(e=>e.inst==='bass');
    for(const [i,e] of notes.entries()){
      assert.ok(e.duration>0&&e.beat+e.duration<=Math.min(bar(e)*4,notes[i+1]?.beat??Infinity),e.id);
      const pool=bass.zones.filter(z=>z.root===e.n&&e.v>=z.vlo&&e.v<z.vhi);
      // Two round robins per softer layer, four per harder layer.
      assert.equal(new Set(pool.map(z=>z.rr)).size,e.v<.7841?2:4,e.id);
      if(e.art==='ghost')assert.ok([28,30,31,33,35].includes(e.n)&&e.v<=.36,e.id);
      else if(e.duration<=.36){
        assert.ok([28,30,31,33,34,35,37,38,40,42,43,45,47,49,50].includes(e.n),e.id);
        assert.ok(e.duration*60/76*1.056+.08<.394,e.id);
      }else{
        const min=e.duration*60/76*1.056+.11;
        assert.ok(pool.every(z=>(z.len-3)/bass.sr/2**(z.tune/1200)>min),e.id);
      }
    }
  }
});

test('all hits use the tight kit, with two hands and a positive close after every open hat',()=>{
  const lanes=new Set(kit.zones.map(z=>z.lane));
  for(const take of passes){
    const hands=new Map(),hats=[];
    for(const e of take.filter(e=>e.inst==='drums')){
      assert.ok(lanes.has(e.p),e.id);
      if(['O','H','P'].includes(e.p))hats.push(e);
      if(e.p==='P'||e.p==='K')continue;
      const k=Math.round(e.beat*4);
      hands.set(k,(hands.get(k)??0)+1);
      assert.ok(hands.get(k)<=2,e.id);
    }
    for(const [i,e] of hats.entries()){
      if(e.p==='O')assert.ok(['H','P'].includes(hats[i+1]?.p)&&hats[i+1].beat-e.beat<.8,e.id);
    }
  }
});
