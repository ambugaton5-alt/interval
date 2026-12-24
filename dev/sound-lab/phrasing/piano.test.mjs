import test from 'node:test';
import assert from 'node:assert/strict';
import {bank} from '../pressure/pickup.mjs';
import {piano} from './piano.mjs';

const bar=(notes,n)=>notes.filter(e=>e.b>=4*(n-1)&&e.b<4*n);
const end=e=>e.b+e.d;
const pitch=e=>e.midi;

for(const [id,name] of [['low','Alma'],['high','Sol']]){
  const notes=piano(id);
  test(name+' has room to release and restrike every key',()=>{
    const keys=bank('piano-hd');
    const release=new Map();
    let last=3;
    for(const e of notes){
      assert.equal(e.part,'piano');
      assert.ok(e.b>=last&&e.d>0&&end(e)<=96);
      assert.ok(Number.isInteger(e.midi)&&e.vel>0&&e.vel<1);
      assert.ok(e.b>(release.get(e.midi)??0)+.1,'Key '+e.midi+' at '+e.b);
      last=e.b;
      release.set(e.midi,end(e));
      const held=[...release].filter(([,off])=>off>last).map(([n])=>n).sort((a,b)=>a-b);
      // The two hands must each be able to reach their notes within an octave.
      const upper=held.filter(n=>n>held[0]+12);
      assert.ok(held.length<=5&&(!upper.length||upper.at(-1)-upper[0]<=12));
      const z=keys.zones.find(z=>e.midi>=z.lo&&e.midi<=z.hi&&e.vel>=z.vlo&&e.vel<z.vhi);
      assert.ok(z,'Missing piano layer for '+e.midi);
      const speed=2**((e.midi-z.root+z.tune/100)/12);
      assert.ok((z.len-3)/keys.sr/speed>e.d*60/94+.07,'Short sample for '+e.midi);
    }
  });

  test(name+' carries the solo over bar lines, peaks in bar nine and yields to guitar',()=>{
    const solo=notes.filter(e=>e.b>=24&&e.b<44&&e.midi>=62);
    assert.deepEqual(solo.slice(0,4).map(pitch),id==='low'?[62,64,67,69]:[69,65,62,64]);
    const gaps=solo.slice(1).map((e,i)=>e.b-solo[i].b);
    assert.ok(gaps.some(d=>d<.3)&&gaps.some(d=>d>.6));
    assert.ok(gaps.some(d=>Math.abs(d-1/3)<.015));
    const ties=[28,32,36,40].filter(b=>solo.some(e=>e.b<b&&end(e)>b));
    assert.ok(ties.length>=3);
    const peak=solo.reduce((a,b)=>a.vel>b.vel?a:b);
    assert.ok(peak.b>=32&&peak.b<36&&peak.vel>solo.at(-1).vel+.18);
    assert.ok(bar(notes,11).every(e=>end(e)<42.6));
  });

  test(name+' follows the inner voices, the stop and the final roll',()=>{
    for(let n=1;n<=24;n++)assert.ok(bar(notes,n).length,'Missing bar '+n);
    for(const n of [14,18]){
      assert.ok(bar(notes,n).some(e=>e.midi===59&&end(e)>4*n-.2));
      assert.ok(bar(notes,n+1).some(e=>e.midi===58&&e.b<4*n+.1));
    }
    const stop=bar(notes,16);
    assert.deepEqual([...new Set(stop.map(e=>Math.round((e.b-60)*4)/4))],[0,1.5]);
    assert.ok(stop.every(e=>end(e)<62));
    assert.deepEqual(bar(notes,23).map(pitch).filter(n=>n>=61),[62,61]);
    const final=bar(notes,24);
    assert.deepEqual(final.map(pitch),id==='low'?[53,57,60,64,69]:[53,60,64,69]);
    assert.ok(final.at(-1).b-final[0].b>.07&&final.every(e=>end(e)>95.5));
  });
}
