import assert from 'node:assert/strict';
import {mkdirSync,readFileSync as read,writeFileSync as write} from 'node:fs';
import {rate,normalize,rms,db} from '../pressure/common.mjs';
import {execFileSync} from 'node:child_process';
import {wav} from '../song/wave.mjs';
export const out='dev/sound-lab/out/ensemble-heavy/';
mkdirSync(out,{recursive:true});
export const blank=len=>[new Float32Array(len),new Float32Array(len)];
export const mix=parts=>parts.reduce((a,x)=>a.map((ch,c)=>ch.map((v,i)=>v+x[c][i])));
export const gain=(x,d)=>x.map(ch=>ch.map(v=>v*db(d)));
const cache=new Map();
export function source(name){
  if(cache.has(name))return cache.get(name);
  const meta=JSON.parse(read('kits/'+name+'.json'));
  assert.equal(meta.channels,2);
  // Decode each bank once. The browser player and all time measurements
  // in this experiment use 48 kHz. Preserve the independent stereo mics.
  const path='kits/'+name+'.mp3';
  const buf=execFileSync(process.env.FFMPEG||'ffmpeg',['-v','error','-i',path,
    '-af','aresample=48000:filter_size=48','-f','f32le','-'],{windowsHide:true,maxBuffer:145000000});
  const raw=new Float32Array(buf.buffer,buf.byteOffset,buf.length/4);
  const frame=i=>Math.round(i*rate/meta.sr);
  assert.ok(Math.abs(raw.length/2-frame(meta.frames))<1400);
  const pool={};
  for(const z of meta.zones){
    const a=frame(z.start),length=frame(z.len)-3;
    const x=[0,1].map(c=>Float32Array.from({length},(_,j)=>raw[2*(a+j)+c]));
    const mag=(i,n)=>Math.hypot(...x.map(ch=>rms(ch,i,n)))/Math.SQRT2;
    const first=Array.from({length:110},(_,i)=>mag(i*24,48));
    const peak=Math.max(...first);
    const contact=first.findIndex(v=>v>=peak*.18)*24;
    const power=mag(contact,4800),tail=mag(contact+4800,4800);
    assert.ok(power>1e-6&&contact>=0,name+' '+z.lane);
    (pool[z.lane]??=[]).push({...z,id:z.start,x,contact,power,tail});
  }
  for(const group of Object.values(pool))group.sort((a,b)=>a.v-b.v);
  cache.set(name,pool);
  return pool;
}
if(import.meta.main){
  const names=['metal','drs','rock','virtuosity','vintage','tight'];
  for(const [i,name] of names.entries()){
    const pool=source(name),y=blank(rate*5);
    const sequence=[[0,'K',1],[.34,'K',.76],[.56,'S',.95],[1,'K',.94],[1.36,'K',.69],
      [1.68,'S',.86],[2,'K',.99],[2,'C',.8],[2.26,'H',.54],[2.48,'K',.74],[2.5,'H',.76],
      [2.75,'H',.46],[2.98,'S',.98],[3.05,'H',.67],[3.29,'S',.28],[3.5,'T',.83],[3.7,'M',.91],[3.9,'F',.95]];
    for(const [t,lane,v] of sequence){
      const z=pool[lane].reduce((a,b)=>Math.abs(a.v-v)<Math.abs(b.v-v)?a:b);
      const start=Math.round((.06+t)*rate);
      const g=.075*v*(lane==='C'?.35:lane==='H'?.29:1)/z.power;
      for(const c of [0,1])for(let j=-Math.min(z.contact,144);j<Math.min(z.x[c].length-z.contact,y[c].length-start);j++)
        y[c][start+j]+=z.x[c][j+z.contact]*g;
    }
    const candidate=normalize(y,-25);
    write(out+(11+i)+' '+name+'.wav',wav(candidate,'Local kit comparison',JSON.parse(read('kits/'+name+'.json')).attribution));
    console.log(name,pool.K.slice(-7).map(z=>[z.contact,Math.round(20*Math.log10(z.power)),Math.round(20*Math.log10(z.tail/z.power))]));
    cache.delete(name);
  }
}
