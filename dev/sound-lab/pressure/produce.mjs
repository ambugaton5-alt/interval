import {mkdirSync,writeFileSync} from 'node:fs';
import {out,rate,frames,beat,lu,db,mul,ff,input,inputHashes,save,normalize} from './common.mjs';
import {part,names} from './score.mjs';
import {pickup} from './pickup.mjs';
import {bass} from './bass.mjs';
import {drums} from './drums.mjs';
import {eq,heavy,seat,voices} from './amp.mjs';
import {shape} from '../../../studio-room.js';
import assert from 'node:assert/strict';

mkdirSync(out,{recursive:true});
function clean(di,side){
  // Each part gets a different repeat time. Strip lows and brightness
  // with each pass to leave room for the unprocessed melody.
  const input=eq(di,['hp',83,.72],['low',295,.707,1.65],['peak',side?2100:1850,.91,-2.8],
    ['lp',side?4100:5440,.66]);
  const sound=input.map(v=>.3*Math.tanh(3.7*v));
  let repeats=sound;
  const delay=Math.round(beat*(side?.75:1));
  for(let k=1;k<=4;k++){
    repeats=eq(repeats,['hp',238,.73],['lp',3160,.67]);
    const gain=(side?.29:.19)*.43**(k-1);
    for(let i=delay*k;i<sound.length;i++)sound[i]+=gain*repeats[i-k*delay];
  }
  return sound;
}
function encode(x){
  const max=x.reduce((a,v)=>Math.max(a,Math.abs(v)),0);
  assert.ok(max>0&&Number.isFinite(max));
  const scale=max/32767;
  const data=Int16Array.from(x,v=>Math.round(v/scale));
  return {scale,pcm:Buffer.from(data.buffer).toString('base64')};
}
function room(){
  const meta=JSON.parse(input('rooms/rooms.json')).room;
  const file='rooms/'+meta.file;
  input(file);
  const raw=ff(['-i',file,'-f','f32le','-']);
  const pcm=new Float32Array(raw.buffer,raw.byteOffset,raw.length/4);
  const four=Array.from({length:4},(_,i)=>Float32Array.from({length:pcm.length/4},(_,j)=>pcm[4*j+i]));
  return shape(four,rate,meta,.47).ch.map(encode);
}
const ledger={guitars:[],bass:[],kit:[]};
const sections=names.map((name,j)=>({name,start:Math.round(j*16*beat)/rate,
  end:(j===4?frames:Math.round((j+1)*16*beat))/rate}));
const strings=voices.map(()=>[new Float32Array(frames),new Float32Array(frames)]);
for(const [region,name] of names.entries()){
  const picks=[0,1].map(side=>pickup(part(region,side),side,region));
  for(const p of picks)ledger.guitars.push(...p.ledger);
  const target=[-21.9,-22,-24,-21.9,-21.9][region];
  for(const [voice,id] of voices.entries()){
    const pair=picks.map((p,c)=>region===2?clean(p.di,c):heavy(p,c,voice));
    const start=Math.round(region*16*beat);
    const level=lu(seat(pair));
    console.log(name,id,level.toFixed(2));
    const trim=db(target-level);
    for(const [c,x] of pair.entries()){
      const dst=strings[voice][c],len=Math.min(x.length,frames-start);
      for(let i=0;i<len;i++)dst[start+i]+=x[i]*trim;
    }
    if(region===1)save(id,normalize(seat(pair),-22));
  }
}
const bassDI=bass(ledger.bass);
const [low]=normalize([bassDI,bassDI],-26.5);
const kit=normalize(drums(e=>ledger.kit.push(e)),-24.1);
const all=voices.map((name,i)=>{
  const pair=seat(strings[i]);
  const x=pair.map((ch,c)=>ch.map((v,j)=>v+low[j]+kit[c][j]));
  save(name+'-band',normalize(x,-21));
  return {name,parts:strings[i].map(encode)};
});
const data={sections,voices,seconds:frames/rate,amps:all,bass:encode(low),kit:kit.map(encode),room:room()};
writeFileSync(out+'session.json',JSON.stringify(data));
writeFileSync(out+'ledger.json',JSON.stringify({...ledger,inputHashes},null,2));
console.log('guitars',ledger.guitars.length,'bass',ledger.bass.length,'kit',ledger.kit.length);
