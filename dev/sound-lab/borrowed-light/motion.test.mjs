import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {bank} from '../pressure/pickup.mjs';
import {motion} from './motion.mjs';

const local={skip:spawnSync(process.env.FFMPEG||'ffmpeg',['-version'],{windowsHide:true}).status!==0&&
  'Set FFMPEG to measure the local vibrato bank'};

test('an invalid shake never selects a donor',()=>{
  for(const args of [[-1,1,1],[6,1,1],[3,1.5,1],[4,23,1],[3,1,0],[2,1,Infinity]])
    assert.throws(()=>motion(...args),RangeError);
});

test('B string G and high E string D retain different, uneven pitch movement',local,()=>{
  const g=motion(4,8,2.5),d=motion(5,10,2.5);
  assert.equal(g.index,515);
  assert.equal(d.index,539);
  assert.ok(g.depth>22&&g.depth<30&&g.hz>3.8&&g.hz<4.7);
  assert.ok(d.depth>29&&d.depth<36);
  assert.equal(g.repeated,false);
  // Real cycles do not return to the same pitch each nominal period.
  const phases=Array.from({length:8},(_,i)=>g.cents((i+.21)/g.hz));
  assert.ok(Math.max(...phases)-Math.min(...phases)>4);
  assert.equal(motion(4,8,.7).cents(.44),g.cents(.44));
  assert.equal(g.cents(2.57),g.cents(2.5));
});

test('all positions retain their string, stay voiced and join long tails without pitch steps',local,()=>{
  const zones=bank('lead-takes').zones;
  let repeats=0;
  for(let s=0;s<6;s++)for(let f=0;f<=22;f++){
    const {index,depth,cents,repeated}=motion(s,f,2.5),z=zones[index];
    assert.equal(z.str,s);
    assert.equal(z.kind,'vib');
    if(f===0)assert.ok(z.fret>0);
    assert.equal(cents(-.02),0);
    assert.equal(cents(0),0);
    if(repeated)repeats++;
    let prev=0,sum=0,peak=0,trough=0;
    for(let i=1;i<=2500;i++){
      const v=cents(i/1000);
      assert.ok(Math.abs(v-prev)<3,'pitch step at take '+index);
      peak=Math.max(peak,v);trough=Math.min(trough,v);
      sum+=v;prev=v;
    }
    assert.ok(peak>0&&trough<0&&peak-trough>depth*.42);
    assert.ok(Math.abs(sum/2500)<3,'pitch centre at take '+index);
  }
  assert.ok(repeats>0);
});
