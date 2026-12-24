// A new full-length listening take. Reuse the verified rhythm and clean
// prints, then bring the same paired graph into the gap before bar 25.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {out as main,pack,amplified} from '../song/package.mjs';
import {out,base,credits,hash,takeCredits} from './package.mjs';
import {open,load,lu,db,scale} from './render.mjs';
import {offline} from '../live/offline.mjs';
import {measureWav} from '../../tools/loudness.mjs';
import {wav} from '../song/wave.mjs';
if(!amplified)throw Error('Use --amplified');
const read=f=>JSON.parse(readFileSync(f)),bar=115200,frames=24*bar,pre=4096;
const old=read(main+'results.json'),heavy=read(out+'print.json');
for(const [file,sha] of Object.entries(old.inputs))assert.equal(hash(readFileSync(main+file)),sha);
const {stems}=read(main+'prints.json');
function stem(name){
  const data=readFileSync(main+name+'.f32');
  assert.equal(hash(data),stems[name].hash);
  return [0,1].map(c=>new Float32Array(data.buffer,data.byteOffset+c*33*bar*4,frames));
}
const test=out+'touch.html';
pack(1,test,{touch:true});
const browser=await open();
let crunch;
try{
  const page=await load(browser,test);
  const raw=await offline(page,frames+pre,[],{bass:0,kit:0},{once:true,rigKey:'crunch',preroll:pre});
  crunch=raw.map(ch=>ch.slice(pre));
}finally{await browser.close();}
const clean=stem('clean'),edge=stem('edge'),previous=stem('crunch'),bass=stem('bass'),kit=stem('kit');
const level=db(lu(previous)-lu(crunch));
crunch=scale(crunch,level);
function pickup(pair){
  return [31.25,31.5,31.75].map(beat=>{
    let power=0;
    for(let i=beat*28800;i<beat*28800+4800;i++)power+=((pair[0][i]+pair[1][i])*.5*old.trim)**2;
    return 10*Math.log10(power/4800);
  });
}
const prior=pickup(previous),now=pickup(crunch);
console.log({prior,now,level});
assert.ok(now[1]-now[0]>.5&&now[2]-now[1]>.5);
const final=[0,1].map(()=>new Float32Array(9*bar));
for(const name of ['left','right','bass','kit']){
  const data=readFileSync(out+name+'.f32');
  assert.equal(hash(data),heavy.stems[name].sha256);
  for(const [c,x] of final.entries()){
    const stem=new Float32Array(data.buffer,data.byteOffset+x.length*4*c,x.length);
    for(let i=0;i<x.length;i++)x[i]+=heavy.trim*stem[i];
  }
}
const assembled=[0,1].map(c=>{
  const track=new Float32Array(33*bar);
  for(let i=0;i<frames;i++){
    const part=i<3.875*bar?clean:i<7.78125*bar?edge:crunch;
    track[i]=old.trim*(part[c][i]+bass[c][i]+kit[c][i]);
  }
  track.set(final[c],frames);
  return track;
});
const levels=[0,4,8,12,16,20,24].map(b=>lu(assembled.map(ch=>ch.subarray(b*bar,(b===24?33:b+4)*bar))));
const output=wav(scale(assembled,db(-21-lu(assembled))),'Copper Line - Take 2',takeCredits);
const master=measureWav(output);
console.log({levels,master});
assert.ok(master.truePeakDBTP< -1&&Math.abs(master.monoDeltaLU)<1);
assert.ok(levels.every((v,i)=>!i||Math.abs(v-levels[i-1])<3));
writeFileSync(out+'Interval-Copper-Line-Take-2.wav',output);
// The drummer gives four beats from the original count-in print.
const backing=readFileSync(main+'backing.f32');
assert.equal(hash(backing),stems.backing.hash);
const practice=final.map((_,c)=>{
  const x=new Float32Array(10*bar);
  x.set(new Float32Array(backing.buffer,backing.byteOffset+c*34*bar*4,bar));
  for(let i=1;i<=960;i++)x[bar-i]*=i/960;
  for(const name of ['kit','bass']){
    const b=readFileSync(out+name+'.f32');
    assert.equal(hash(b),heavy.stems[name].sha256);
    const part=new Float32Array(b.buffer,b.byteOffset+c*9*bar*4,9*bar);
    for(let i=0;i<part.length;i++)x[bar+i]+=part[i];
  }
  return x;
});
const counted=wav(scale(practice,heavy.trim),'Copper Line Heavy - Play Along',credits);
assert.ok(measureWav(counted).truePeakDBTP< -1);
writeFileSync(base+'-Play-Along.wav',counted);
writeFileSync(out+'song.json',JSON.stringify({master,levels,prior,now,level,sha256:hash(output)},null,2));
