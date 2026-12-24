import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {rate,rms} from '../pressure/common.mjs';
import {solo,barTime,beat} from './song.mjs';
import {render} from './guitar.mjs';
import {resonance} from './coupling.mjs';
import {study,separate} from './comparison.mjs';
import {countIn} from './trio.mjs';
import {combo} from './amp.mjs';

const local={skip:spawnSync(process.env.FFMPEG||'ffmpeg',['-version'],{windowsHide:true}).status!==0&&'Set FFMPEG'};
const window=(e,t0)=>({...e,at:e.at-t0,off:e.off-t0,move:e.move.map(m=>({...m,at:m.at-t0,end:m.end-t0}))});

test('the same notes and releases with a separate pick or one continuing string',()=>{
  const {events}=study();
  const first=events.filter(e=>e.at<7),again=events.filter(e=>e.at>=7&&e.at<14);
  const replay=again.flatMap(separate);
  assert.equal(first.length,14);
  assert.equal(again.length,9);
  assert.equal(first.length,replay.length);
  for(const [i,e] of replay.entries()){
    assert.deepEqual([e.s,e.f,e.v],[first[i].s,first[i].f,first[i].v]);
    assert.ok(Math.abs(e.at-7-first[i].at)<1e-7&&Math.abs(e.off-7-first[i].off)<1e-7);
  }
});

test('each string stops independently and every slur identifies the landing fret',local,()=>{
  const {log,strings,di,modes,ring}=render(solo());
  assert.equal(log.length,100);
  const all=log.flatMap(e=>e.contacts);
  assert.deepEqual(['hammer','pull','slide'].map(k=>all.filter(e=>e.kind===k).length),[16,18,8]);
  assert.deepEqual(['up','down','finger'].map(k=>log.filter(e=>e.pick===k).length),[30,59,11]);
  assert.equal(log.filter(e=>e.shake).length,9);
  assert.ok(log.every(e=>!e.shake?.repeated));
  for(let s=0;s<6;s++){
    let end=0;
    for(const e of log.filter(e=>e.s===s)){
      assert.ok(e.at>=end&&e.start<=e.at&&e.end>=e.off);
      assert.ok(rms(strings[s],e.at,e.off-e.at)>.001);
      let fret=e.f;
      for(const c of e.contacts){
        assert.equal(c.from,fret);
        assert.ok(c.at>e.at&&c.end<e.off);
        assert.equal(!!c.body,c.kind!=='slide');
        assert.ok(rms(strings[s],c.at-96,384)>.0001);
        fret=c.to;
      }
      assert.equal(e.finalFret,fret);
      end=e.end;
    }
  }
  assert.ok(di.every(x=>Math.abs(x)<1));
  assert.ok(modes.some(m=>m.energy>0)&&rms(ring)<.09*rms(di));
  assert.ok(rms(di,di.length-rate)<1e-8);
});

// A short Hann-windowed frequency search on the rendered DI, independent
// of the score's bend and vibrato metadata.
function cents(x,start,target){
  const length=2304;
  let best=0,power=0;
  for(let i=-90;i<=90;i++){
    const step=2*Math.PI*target*2**(i/1200)/rate;
    const k=2*Math.cos(step);
    let a=0,b=0;
    for(let j=0;j<length;j++){
      const sample=x[start+j]*(.5-.5*Math.cos(2*Math.PI*j/length));
      const y=sample+k*a-b;
      b=a;a=y;
    }
    const p=a*a+b*b-k*a*b;
    if(p>power){power=p;best=i;}
  }
  return best;
}

test('F rises to G and shakes while the other G stays put',local,()=>{
  const events=solo().events.filter(e=>e.label==='7.0').map(e=>window(e,barTime(7)-.1));
  const {strings,log}=render({events,seconds:3});
  const start=s=>log.find(e=>e.s===s).at;
  const moving=log.find(e=>e.s===4);
  assert.equal(moving.shake.index,515);
  assert.equal(moving.bendIndex,554);
  assert.equal(moving.position,'suggested');
  assert.ok(Math.abs(cents(strings[4],start(4)+4800,349.23))<12);
  const read=s=>Array.from({length:15},(_,i)=>cents(strings[s],start(s)+72000+2400*i,392));
  const span=a=>Math.max(...a)-Math.min(...a);
  const g=read(5),bend=read(4);
  assert.ok(g.every(v=>Math.abs(v)<10)&&span(g)<6);
  assert.ok(bend.every(v=>Math.abs(v)<48)&&span(bend)>16);
  const noNeighbour=render({events:events.filter(e=>e.s===4),seconds:3});
  assert.ok(strings[4].every((v,i)=>v===noNeighbour.strings[4][i]));
  assert.equal(rms(noNeighbour.strings[5]),0);
});

test('reject impossible slurs, overlapping frets and unsupported open-string bends',local,()=>{
  const e={s:4,f:7,at:.1,off:.5,v:.59};
  const bad=(spec)=>render({seconds:1,events:[{...e,...spec}]});
  assert.throws(()=>bad({move:[{kind:'pull',at:.18,end:.2,to:9}]}));
  assert.throws(()=>bad({f:0,bend:[[0,130]]}));
  assert.throws(()=>bad({palm:true,shake:{depth:19,after:.17}}));
  assert.throws(()=>render({seconds:1,events:[e,{...e,at:.4,off:.7}]}),/Two fretted/);
});

test('a free B responds to a matched partial and stops when the hand closes',()=>{
  function response(hz){
    const strings=Array.from({length:6},()=>new Float32Array(rate));
    for(let i=0;i<rate*.4;i++)strings[3][i]=.1*Math.sin(2*Math.PI*hz*i/rate);
    const {ring}=resonance(strings,[{s:4,start:rate*.65,end:rate*.9}],[{s:4,at:0,off:1}]);
    assert.equal(rms(ring,rate*.65),0);
    return rms(ring,rate*.44,4800);
  }
  assert.ok(response(246.94)>10*response(287));
  assert.equal(response(0),0);
});

test('a pre-bend arrives high, falls, then pulls to B without picking again',local,()=>{
  const e=solo().events.find(e=>e.label==='19.0');
  const {strings,log}=render({events:[window(e,e.at-.12)],seconds:2});
  const x=strings[4],at=log[0].at;
  assert.equal(log.length,1);
  assert.ok(Math.abs(cents(x,at+4800,659.26))<30);
  assert.ok(Math.abs(cents(x,at+41000,587.33))<30);
  assert.ok(Math.abs(cents(x,at+52000,493.88))<30);
});

test('the amp preserves different touches and comes back to quiet after a held note',async()=>{
  const line=Float32Array.from({length:2*rate},(_,i)=>{
    const t=(i%rate)/rate;
    return t>.54?0:Math.sin(440*2*Math.PI*t)*(i<rate?.018:.112)*Math.min(1,t*150,(.54-t)*100);
  });
  const x=await combo(line);
  assert.ok(x.every(Number.isFinite));
  assert.ok(rms(x,rate+5000,10000)>rms(x,5000,10000)*1.68);
  assert.ok(rms(x,x.length-8000)<.0002);
});

test('pickup occupies count four of the play-along and bar one is the following pulse',()=>{
  const {hits,offset}=countIn();
  assert.equal(hits.length,4);
  assert.equal(hits[3].frame,offset);
  assert.ok(Math.abs(offset+rate*barTime(1)-hits[0].frame-4*beat*rate)<1);
  assert.ok(solo().events[0].at>0&&solo().events[0].at<beat/4);
});
