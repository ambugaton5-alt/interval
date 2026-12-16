import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFileSync} from 'node:fs';
import {bassChannel, fingerBass, planNotes, preparePart, createReader} from './sampler.mjs';
import {createGuitarSelector} from './guitar.mjs';
import {scores} from './session.mjs';

const manifest = id => JSON.parse(readFileSync(new URL('../../inst/'+id+'.json',import.meta.url)));
const bass=manifest('bass-hd'), guitar=manifest('lead');
const hit = (t,n=36,v=.63)=>({inst:'bass',k:'on',t,n,v});
const off = (t,n=36)=>({inst:'bass',k:'off',t,n});

test('every native bass pitch uses the intended layer and rotates its takes independently',()=>{
  const choose=fingerBass(bass);
  for(let n=23;n<=64;n++) {
    const zones=bass.zones.filter(z=>z.root===n);
    for(const v of new Set(zones.map(z=>z.vlo))) {
      const pool=zones.filter(z=>z.vlo===v);
      const seen=new Set();
      for(let i=0;i<pool.length;i++) {
        const z=choose(hit(0,n,v)).zone;
        assert.equal(z.root,n);
        assert.equal(z.vlo,v);
        seen.add(z);
      }
      assert.equal(seen.size,pool.length);
    }
  }
  assert.equal(choose(hit(0,22)).ok,false);
  assert.equal(choose({...hit(0),art:'slap'}).ok,false);
});

test('a delayed key-up cannot touch the next note, even at the same pitch',()=>{
  for(const n of [36,38]){
    const notes=planNotes([hit(0),hit(.1,n),off(.12),off(.3,n)],'bass',48000,48000,fingerBass(bass));
    assert.deepEqual(notes.map(x=>x.end),[4800,14400]);
    assert.notEqual(notes[0].zone,notes[1].zone);
  }
});

test('on a chord change, a finger can stop one string while another rings into the wrap',()=>{
  const pluck=(t,s,n)=>({inst:'gtr',k:'pluck',t,s,n,v:.62});
  const notes=planNotes([pluck(.1,1,45),pluck(.11,2,50),
    {t:.3,inst:'gtr',s:1,k:'damp',relMs:20}],'gtr',48000,48000,createGuitarSelector(guitar));
  assert.equal(notes[0].end,14400);
  assert.equal(notes[0].release,960);
  assert.equal(notes[1].end,53280);
});

test('the same gestures compile at both rates with exact bank coverage',async()=>{
  for(const s of await scores()) for(const rate of [44100,48000]){
    const frames=Math.round(s.frames*rate/s.rate);
    for(const role of s.roles.filter(k=>k!=='drums')){
      const select=()=>role==='bass'?fingerBass(bass):createGuitarSelector(guitar);
      const a=planNotes(s.events,role,frames,rate,select());
      assert.deepEqual(a,planNotes(s.events.filter(e=>e.inst===role),role,frames,rate,select()));
      assert.ok(a.every(n=>n.end>n.frame && n.n===n.zone.root));
      if (role==='gtr') assert.ok(a.every(n=>n.slot===n.zone.str && !n.zone.pm));
    }
  }
});

for (const rate of [44100,48000]) test('streaming is sample-exact across partitions, reset and eight repeats at '+rate,()=>{
  const frames=rate+73;
  const pcm=Int16Array.from({length:32000},(_,i)=>Math.round(15000*Math.sin(i*.049)));
  const bank={ch:1,sr:32000,pcm,zones:[{root:36,start:0,len:pcm.length,tune:1.4,vlo:0,vhi:1.01}]};
  const events=[hit(0),off(.24),{...hit(.44),art:'ghost'},off(.58),hit(.95)];
  const notes=planNotes(events,'bass',frames,rate,fingerBass(bank));
  const plan=preparePart(bank,notes,frames,rate);
  const reader=createReader(plan);
  const baseline=new Float32Array(9*frames);
  reader.read(baseline);
  assert.ok(baseline.every(Number.isFinite));
  assert.ok(baseline[0]===0 && Math.abs(baseline[frames])>0);
  assert.ok(baseline.subarray(rate*.54,rate*.94).every(x=>x===0));
  for(let j=2;j<9;j++) assert.deepEqual(baseline.subarray(frames,2*frames),baseline.subarray(j*frames,(j+1)*frames));
  for(const sizes of [[64],[128],[512],[1,127,513,23,99]]) {
    const x=new Float32Array(baseline.length);
    reader.reset();
    for(let j=0,i=0;j<x.length;i++){
      const n=sizes[i%sizes.length];
      reader.read(x.subarray(j,j+n));
      j+=n;
    }
    assert.deepEqual(x,baseline);
  }
  assert.ok(bassChannel(baseline,rate).every(Number.isFinite));
  assert.throws(()=>preparePart({...bank,pcm:pcm.slice(10)},notes,frames,rate),/Zone/);
  assert.throws(()=>preparePart({...bank,pcm:new Int16Array(32000)},notes,frames,rate),/Missing attack/);
});
