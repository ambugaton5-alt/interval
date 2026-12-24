import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {prepareTouch} from '../song/articulations.mjs';
import {eq} from '../pressure/amp.mjs';
import {playBass} from '../tidal/players.mjs';
import {rate,sha,ff} from '../pressure/common.mjs';

const dir='dev/sound-lab/out/03/darkblack/';
const cache=new Map();
export function touch(row){
  if(!cache.has(row.id)){
    const path=dir+row.id;
    assert.equal(sha(readFileSync(path)),row.sha256);
    const bytes=ff(['-i',path,'-ar','44100','-ac','1','-f','f32le','-']);
    const take=prepareTouch(new Float32Array(bytes.buffer,bytes.byteOffset,bytes.length/4),row);
    // The separate staccato pickup is brighter than the finger bank.
    // Keep its contact transient, then sit its body under the next pluck.
    if(row.art==='stac'){
      take.left=eq(take.left,['hp',34,.72],['high',920,.72,-3.4],['lp',4400,.75]);
      take.trim*=.74;
    }
    cache.set(row.id,take);
  }
  return cache.get(row.id);
}

export function bass(score){
  const manifest=JSON.parse(readFileSync(dir+'manifest.json'));
  assert.equal(manifest.license,'CC0-1.0');
  assert.equal(manifest.revision,'6e7d674cdb41be7a54dbccb15472401ad01099b9');
  const turns=new Map(),regular=[],extras=[],counts={ghost:0,stac:0,rel:0};
  function take(art,e,frame,until){
    const key=art+'/'+e.n;
    const choices=manifest.files.filter(f=>f.art===art&&f.n===e.n);
    if(!choices.length)return false;
    const i=turns.get(key)??0;
    const sample=touch(choices[i%choices.length]);
    turns.set(key,i+1);
    extras.push({sample,e,frame,until});
    counts[art]++;
    return true;
  }
  const notes=score.events.filter(e=>e.role==='bass');
  for(const [i,e] of notes.entries()){
    const {frame,endFrame}=e;
    const duration=(endFrame-frame)/rate;
    const next=notes[i+1]?.frame??score.frames;
    assert.ok(endFrame<=next&&duration>0,e.id);
    if(e.art==='ghost'){
      assert.ok(take('ghost',e,frame,endFrame),'No ghost for '+e.n);
      continue;
    }
    if(duration<=.225&&take('stac',e,frame,endFrame))continue;
    regular.push(e);
    if(duration>.32&&next-endFrame>=.072*rate)take('rel',e,endFrame,next);
  }
  const {pcm,log}=playBass({...score,events:regular});
  for(const {sample,e,frame,until} of extras){
    const {left,contact,trim,art,id}=sample;
    const start=frame-(art==='rel'?0:contact);
    const len=Math.min(until-start,left.length);
    const fade=Math.min(.026*rate,len*.3);
    for(let j=Math.max(0,-start);j<len;j++)
      pcm[start+j]+=left[j]*trim*e.v*Math.min(1,(len-1-j)/fade);
    log.push({id:e.id,take:id});
  }
  return {pcm,log,counts};
}
