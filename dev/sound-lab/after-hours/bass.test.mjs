import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {existsSync} from 'node:fs';
import {scoreFor} from '../human/studio.mjs';
import {rate,rms} from '../pressure/common.mjs';
import {performBass,positions} from './bass.mjs';
import {dir,verified} from './sources.mjs';
import {pickedTouches} from './picked.mjs';
import {song} from './song.mjs';

const available=spawnSync(process.env.FFMPEG||'ffmpeg',['-version'],{windowsHide:true}).status===0;
const local={skip:!available&&'Set FFMPEG to decode bass takes'};
const trial=existsSync(dir+'manifest.json');
const finger=existsSync('dev/sound-lab/out/03/darkblack/manifest.json');

test('positions reject an impossible string, a slide from open or too far and a sliding mute',()=>{
  for(const [n,position,art] of [[29,{string:3}],[33,{from:28}],[42,{from:34}],[42,{from:40},'mute']])
    assert.throws(()=>positions([{n,position,art}],'pick'),/No playable/);
  assert.throws(()=>positions([],'unknown'),RangeError);
});

for(const [id,voice] of [['low','finger'],['high','pick']]){
  const score=scoreFor(song(id).piece),notes=score.events.filter(n=>n.role==='bass');
  test(id+' moves E G A G E to a thinner string under one piano chord',()=>{
    const cell=notes.filter(e=>e.slot>=192&&e.slot<224);
    const plan=positions(cell,voice);
    assert.deepEqual(cell.map(e=>e.n),[40,43,45,43,40,40,43,45,43,40]);
    assert.deepEqual(plan.map(e=>e.string),[1,1,1,1,1,2,2,2,2,2]);
    assert.deepEqual(plan.map(e=>e.fret),[7,10,12,10,7,2,5,7,5,2]);
    const upper=score.events.filter(e=>e.role!=='bass'&&e.slot>=192&&e.slot<224);
    assert.equal(upper.length,4);
    assert.ok(upper.every(e=>e.role==='piano'&&e.slot===192&&e.endFrame>cell.at(-1).frame));
    for(const [i,e] of notes.entries())if(i)assert.ok(notes[i-1].endFrame<=e.frame);
  });

  test(id+' has one attack per note, audible contacts and room to stop',
    {skip:local.skip||(!(id==='low'?finger:trial)&&'Requires the local articulation bank')},()=>{
      const {pcm,counts,log}=performBass(score,voice,{gestures:true});
      assert.equal(log.length,notes.length);
      assert.deepEqual(counts,id==='low'?{ghost:6,mute:3,slide:8,release:45,short:3}:
        {ghost:0,mute:14,slide:8,release:44,short:19});
      assert.ok(pcm.every(x=>Number.isFinite(x)&&Math.abs(x)<1));
      for(const [i,n] of notes.entries()){
        const row=log[i];
        assert.equal(row.n,[28,33,38,43][row.string]+row.fret);
        assert.ok(rms(pcm,n.frame,n.endFrame-n.frame)>.0001);
        if(n.position?.from){
          assert.equal(n.position.from,row.n-row.fret+row.from);
          assert.ok(row.travel>=.044*rate&&row.travel<n.endFrame-n.frame);
        }
        if(n.art==='ghost')assert.match(row.source,/ghost/);
        if(row.release){
          assert.ok(notes[i+1]?.frame-n.endFrame>.052*rate||i===notes.length-1);
          // A short A in bar 15 is outside the staccato subset. Its
          // clipped sustain still needs a separate finger lift.
          assert.equal(row.source,id==='low'?'bass-hd':'pick-hd');
          if(n.art)assert.equal(row.slot,228);
        }
      }
      for(const slot of [128,256]){
        const start=notes.find(n=>n.slot===slot).frame;
        assert.ok(rms(pcm,start-rate/4,rate/5)<1e-6);
      }
    });
}

test('the string filter changes the same recorded note with all other variables held fixed',local,()=>{
  const render=string=>performBass({frames:rate,rate,events:[
    {id:'one',slot:0,role:'bass',frame:0,endFrame:rate/2,n:40,v:.73,position:{string}}
  ]},'pick');
  const a=render(1),b=render(2);
  assert.equal(a.log[0].offset,b.log[0].offset);
  assert.ok(rms(a.pcm.map((x,i)=>x-b.pcm[i]))>.001);
});

test('a fresh rotation on the verified pick library covers just its neighbouring pitches',
  {skip:!trial&&'Requires the local pick trial'},()=>{
    const read=pickedTouches();
    for(const row of verified().files.filter(f=>f.art)){
      const sample=read(row.n,row.art);
      assert.equal(sample.id,row.id);
      assert.ok(sample.left.every(Number.isFinite));
    }
    assert.equal(read(50,'stac').rr,1);
    assert.equal(read(51,'stac').rr,2);
    assert.equal(read(49,'stac'),undefined);
    assert.equal(read(33,'ghost'),undefined);
  });
