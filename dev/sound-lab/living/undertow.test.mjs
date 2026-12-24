import assert from 'node:assert/strict';
import test from 'node:test';
import {existsSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {at,rate} from './clock.mjs';
import {form} from './form.mjs';
import {rhythm} from './rhythm.mjs';
import {foundation,foundationScore} from './undertow.mjs';

const bars=form();
const {notes,drums}=foundationScore(bars);
const source=rhythm(bars);
const loud=e=>e.bar>=29&&e.bar<=100||e.bar>=113&&e.bar<=132;
test('hands keep the backbeat and tom fills as bass and kick choose their own pickups',()=>{
  const hand=e=>['T','M','F','S'].includes(e.lane);
  assert.deepEqual(drums.filter(hand),source.drums.filter(e=>hand(e)&&loud(e)));
  const kicks=drums.filter(e=>e.lane==='K');
  assert.ok(kicks.length<source.drums.filter(e=>e.lane==='K'&&loud(e)).length);
  assert.ok(kicks.length>notes.length);
  assert.ok(drums.filter(e=>e.lane.startsWith('C')).length>
    source.drums.filter(e=>e.lane.startsWith('C')).length);
  const last=new Map();
  for(const e of drums){
    assert.ok(loud(e));
    assert.ok(e.frame-(last.get(e.limb)??-Infinity)>.1*rate);
    last.set(e.limb,e.frame);
  }
});

test('bass bridges the early second C, releases for stops and leaves the gallop to the guitarist',()=>{
  assert.ok(notes[0].endFrame>at(29,3));
  assert.ok(notes[0].endFrame<at(29,5));
  assert.equal(notes.filter(e=>e.bar===89).length,8);
  for(const [j,e] of notes.entries()){
    assert.ok(loud(e));
    assert.ok(e.frame>(notes[j-1]?.endFrame??-1));
    const hit=bars[e.bar-1].riff.find(h=>h.i===e.i);
    assert.equal(e.n,hit.n-12);
    assert.notEqual(hit.art,'pickup');
    assert.ok(e.endFrame-e.frame>=4608);
    assert.ok(e.endFrame<=at(e.bar,[48,64,80,100,132].includes(e.bar)?8:16));
  }
  assert.deepEqual(bars,form());
});

const ready=existsSync('dev/sound-lab/out/06/bank.json')&&
  spawnSync(process.env.FFMPEG||'ffmpeg',['-version'],{windowsHide:true}).status===0;
test('a later excerpt preserves the preceding sample rotations and ringing cymbal',
  {skip:!ready&&'Requires the local 06 drum bank and FFmpeg'},()=>{
    const from=at(29),to=at(32),cut=at(30,2),stop=at(31,5);
    const all=foundation(bars,{from,to}),part=foundation(bars,{from:cut,to:stop});
    for(const [i,ch] of [all.bass,...all.kit].entries()){
      assert.equal(ch.length,to-from);
      assert.ok(ch.every(Number.isFinite));
      assert.ok(ch.some(x=>Math.abs(x)>.03));
      const clip=[part.bass,...part.kit][i];
      assert.equal(clip.length,stop-cut);
      assert.ok(clip.every((x,j)=>Math.abs(x-ch[cut-from+j])<1e-6));
    }
  });
