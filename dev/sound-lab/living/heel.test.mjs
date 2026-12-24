import assert from 'node:assert/strict';
import test from 'node:test';
import {existsSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {rms} from '../pressure/common.mjs';
import {hands,pickup} from './heel.mjs';
import {stack} from './stack.mjs';
import {at,rate} from './clock.mjs';
import {form} from './form.mjs';

const bars=form(),left=hands(bars,0),right=hands(bars,1);
test('the two hands meet on independent recordings, including the first strokes after trading',()=>{
  const peers=new Map(left.map(e=>[16*e.bar+e.i,e]));
  let together=0;
  for(const r of right){
    const l=peers.get(16*r.bar+r.i);
    if(!l)continue;
    assert.ok(Math.abs(r.start-l.start)<=.011*rate);
    const ids=new Set(l.strings.map(s=>s.id));
    for(const s of r.strings)assert.ok(!ids.has(s.id),r.bar+'/'+r.i+' '+s.id);
    together++;
  }
  assert.equal(together,382);
  for(const part of [left,right]){
    for(const [j,e] of part.entries()){
      assert.ok(e.start>(part[j-1]?.end??0));
      assert.ok(e.start<e.release&&e.release<e.end);
      const root=e.strings[0];
      if(e.palm)assert.ok(root.id==='sg'||root.id.startsWith('p/'));
      if(root.pitch===36)assert.ok(e.strings.some(s=>s.id.startsWith('C2_s1_')));
      if([48,64,80,100,132].includes(e.bar))assert.ok(e.end<at(e.bar,8));
    }
  }
  assert.deepEqual(bars,form());
});

test('one hand keeps the gallop while the other rings out, then they swap for the run',()=>{
  for(let bar=89;bar<=96;bar++){
    const [fast,held]=(bar<93?[left,right]:[right,left]).map(p=>p.filter(e=>e.bar===bar));
    assert.deepEqual(fast.map(e=>e.i),bars[bar-1].riff.map(h=>h.i));
    assert.ok(held.every(e=>e.held&&e.art==='chord'));
    assert.ok(held.length>=2&&held.length<=4);
    assert.ok(held[0].end-held[0].start>rate*.7);
  }
});

const ready=existsSync('dev/sound-lab/out/06/eg/6-0-palm.wav')&&
  spawnSync(process.env.FFMPEG||'ffmpeg',['-version'],{windowsHide:true}).status===0;
test('a real palm approach makes it through the amp, but the written two-beat rest stays clear',
  {skip:!ready&&'Local EG-IPT and FFmpeg required'},async()=>{
    const from=at(47,0,-100),to=at(49);
    const {di,notes}=pickup(bars,0,{from,to});
    const output=await stack(di,0);
    assert.ok(output.every(Number.isFinite));
    const palm=notes.find(n=>n.bar===47&&n.palm);
    assert.ok(rms(di,palm.start-from-144,144)>.00001);
    assert.ok(rms(output,palm.start-from,1920)>.005);
    assert.ok(rms(output,at(48,10)-from,rate*.65)<1e-5);
  });
