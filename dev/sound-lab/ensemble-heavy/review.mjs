import {readFileSync as read,writeFileSync as write} from 'node:fs';
import assert from 'node:assert/strict';
import {encode} from '../fault-ab/render.mjs';
import {rate,normalize,sha,ff,lu} from '../pressure/common.mjs';
import {pcm} from '../fault-motion/render.mjs';
import {kitScore,at} from '../groove/score.mjs';
import {out,blank} from './source.mjs';
import {play} from './drums.mjs';
import {tags} from './mix.mjs';

const W=name=>pcm(out+name+'.wav');
const oldPath='dev/sound-lab/out/balance/02 Dead Stop - New hands.wav';
const result={};
const credits=tags+' Original music by Interval. Dead Stop and Three feels use the original scores with alternate articulations, drums, bass and mix.';
const master=(name,src,description,title='Dead Stop')=>{
  const file=encode(name,src,credits+' '+description,out,title);
  result[name]={file};
  assert.equal(file.mp3,sha(read(out+name+'.mp3')));
};
function reel(name,cuts,seconds,description){
  const n=seconds*rate,stride=n+rate*.5;
  const output=blank(stride*cuts.length);
  const windows=cuts.map(([x,offset],index)=>{
    const clip=normalize(x.map(ch=>ch.slice(offset,offset+n).map((s,j)=>s*Math.min(1,j/350,(n-1-j)/1440))),-23);
    for(const c of [0,1]){
      assert.equal(clip[c].length,n);
      output[c].set(clip[c],index*stride);
    }
    return {start:index*stride/rate,duration:seconds,from:offset/rate};
  });
  master(name,output,description);
  const b=ff(['-i',out+name+'.mp3','-f','f32le','-']);
  const y=new Float32Array(b.buffer,b.byteOffset,b.length/4);
  for(const w of windows){
    const stereo=[0,1].map(c=>Float32Array.from({length:n},(_,j)=>y[(w.start*rate+j)*2+c]));
    w.decoded=lu(stereo);
    assert.ok(Math.abs(w.decoded+23)<.05);
  }
  result[name].windows=windows;
}
const dead=W('01 Dead Stop');
master('01 Dead Stop',dead,'Revised full band.');
master('02 Three feels',W('02 Three feels'),'Revised full band.','Three feels');
const start=at(3)-4800;
reel('03 Dead Stop - Band comparison',
  [pcm(oldPath),W('34 Kit change'),W('35 Mix change'),dead].map(x=>[x,start]),9,
  '20.5 reference, new kit and drummer only, revised mix and bass with 20.5 guitar, then revised guitar in that mix.');
const events=kitScore().filter(e=>e.frame<start+9*rate);
const unchanged=play(events,start+10*rate,'rock');
reel('04 Drums - Sound and playing',
  [W('32 Old kit'),unchanged.kit,W('30 New kit')].map(x=>[x,start]),9,
  '20.5 drums, new drum sound with the same score, new sound with the new performance.');
reel('05 Guitars - Opening and return',
  [0,at(21)-4800].flatMap(t=>[W('33 Old guitars'),W('31 New guitars')].map(x=>[x,t])),4.5,
  '20.5 then revised guitar pair at the opening. Same order at the return.');
write(out+'review.json',JSON.stringify(result,null,2));
