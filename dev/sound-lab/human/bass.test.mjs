import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {rate,rms} from '../pressure/common.mjs';
import {bass} from './bass.mjs';

const ready=existsSync('dev/sound-lab/out/03/darkblack/manifest.json')&&
  spawnSync(process.env.FFMPEG||'ffmpeg',['-version'],{windowsHide:true}).status===0;
test('recorded short bass notes and taps use separate take rotations and leave silence before the next contact',
  {skip:!ready&&'Local matching bass subset and FFmpeg required'},()=>{
    const events=['stac','ghost','stac','ghost','held'].map((art,i)=>({
      role:'bass',n:33,id:'a'+i,v:art==='ghost'?.35:.76,art,
      frame:i*rate/2,endFrame:i*rate/2+(art==='held'?19200:7200)
    }));
    const score={events,rate,frames:3*rate};
    const {pcm,log,counts}=bass(score);
    assert.deepEqual(counts,{stac:2,ghost:2,rel:1});
    assert.equal(new Set(log.filter(e=>e.take).map(e=>e.take)).size,5);
    assert.ok(pcm.every(Number.isFinite));
    for(const e of events.slice(0,4)){
      assert.ok(rms(pcm,e.frame,2400)>.001);
      assert.equal(rms(pcm,e.endFrame,12000),0);
    }
    assert.ok(rms(pcm,events.at(-1).endFrame,3600)>.0001);
    assert.deepEqual(bass(score).pcm,pcm);
  });
