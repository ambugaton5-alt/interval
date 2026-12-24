import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {Ear} from './ear.mjs';
import {pickup} from '../living/heel.mjs';
import {form} from '../living/form.mjs';
import {at,rate} from '../living/clock.mjs';

function play(sr,notes,power=false){
  const step=Math.round(sr*.18);
  const pcm=new Float32Array(notes.length*step);
  notes.forEach((root,k)=>{
    const tones=power?[root,root+7,root+12]:[root];
    for(let i=0;i<sr*.12;i++){
      const t=i/sr;
      const env=.12*Math.min(1,t/.0025,(.12-t)/.0035);
      for(const [j,m] of tones.entries())
        pcm[k*step+i]+=env*(j?.6:1)*Math.sin(2*Math.PI*440*2**((m-69)/12)*t);
    }
  });
  return pcm;
}

function stream(ear,x,size){
  const log=[];
  for(let i=0;i<x.length;i+=size)log.push(...ear.push(x.subarray(i,i+size)));
  return log.concat(ear.flush());
}

test('repeated pitches, fretted notes, fifths and octaves retain root and owner',()=>{
  const notes=[30,35,36,36,36,41,46,48,50,53,61,65,72];
  for(const sr of [44100,48000,96000])for(const chord of [false,true]){
    const events=stream(new Ear(sr),play(sr,notes,chord),128);
    assert.deepEqual(events.filter(e=>e.k==='on').map(e=>e.midi),notes);
    assert.equal(events.length,notes.length*2);
    notes.forEach((_,i)=>{
      const [on,off]=events.slice(i*2,i*2+2);
      assert.equal(on.k,'on');
      assert.ok(on.vel>0&&on.vel<=1&&on.confidence>0&&on.confidence<=1);
      assert.ok(Math.abs(on.t-i*.18)<.01);
      assert.equal(off.k,'off');
      assert.equal(off.id,on.id);
      assert.ok(off.t>on.t+.10&&off.t<on.t+.18);
    });
  }
});

test('the listener is causal, block invariant and clears all state',()=>{
  const pcm=play(rate,[36,38,39,41]);
  const ear=new Ear(rate);
  const expected=stream(ear,pcm,pcm.length);
  for(const size of [73,128,515]){
    ear.reset();
    assert.deepEqual(stream(ear,pcm,size),expected);
  }
  ear.reset();
  const n=Math.round(rate*.067);
  assert.deepEqual(ear.push(pcm.subarray(0,n)),[]);
  const onset=ear.push(pcm.subarray(n,n+480));
  assert.deepEqual(onset,[expected[0]]);
  assert.deepEqual(ear.flush(),[{k:'off',id:onset[0].id,t:(n+480)/rate}]);
  assert.deepEqual(ear.flush(),[]);
  ear.reset();
  assert.deepEqual(ear.push(pcm.subarray(0,128)),[]);
  ear.reset();
  assert.deepEqual(ear.push(new Float32Array(rate)),[]);
  assert.deepEqual(ear.flush(),[]);
  assert.throws(()=>new Ear(0),/Sample rate/);
});

const available=existsSync('dev/sound-lab/out/06/eg/6-0-palm.wav')&&
  spawnSync(process.env.FFMPEG||'ffmpeg',['-version'],{windowsHide:true}).status===0;
test('both dry Low Tide parts keep repeated attacks and the lower voice of chords',
  {skip:!available&&'Local SG palm and FFmpeg required'},t=>{
    const from=at(28),to=at(134);
    for(const side of [0,1]){
      const {di,notes}=pickup(form(),side,{from,to});
      const actual=stream(new Ear(rate),di,128).filter(e=>e.k==='on');
      let j=0,matched=0,roots=0;
      const tolerance=.02*rate;
      for(const n of notes){
        while(j<actual.length&&actual[j].t*rate+from<n.start-tolerance)j++;
        if(j<actual.length&&actual[j].t*rate+from<=n.start+tolerance){
          matched++;
          if(actual[j].midi===n.strings[0].pitch)roots++;
          j++;
        }
      }
      t.diagnostic(JSON.stringify({side,written:notes.length,candidates:actual.length,matched,roots}));
      assert.equal(notes.length,419);
      assert.ok(matched>=.98*notes.length&&matched>=.98*actual.length);
      assert.ok(roots>=.97*notes.length);
      if(!side){
        const gallop=actual.filter(e=>e.t*rate+from>=at(89)-tolerance&&e.t*rate+from<at(90)-tolerance);
        assert.deepEqual(gallop.map(e=>e.midi),Array(12).fill(36));
      }
    }
  });
