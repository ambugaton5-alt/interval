// EG-IPT v1, CC BY 4.0. Isolate, align, tune and downsample a mono DI.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
export const dir='dev/sound-lab/out/06/eg/';
function decode(b){
  assert.equal(b.toString('ascii',0,4),'RIFF');
  assert.equal(b.toString('ascii',8,12),'WAVE');
  assert.equal(b.readUInt32LE(4)+8,b.length);
  let format=false;
  for(let i=12;i<b.length-8;){
    const k=b.toString('ascii',i,i+4),n=b.readUInt32LE(i+4);
    assert.ok(i+8+n<=b.length);
    if(k==='fmt '){
      assert.deepEqual([b.readUInt16LE(i+8),b.readUInt16LE(i+10),b.readUInt32LE(i+12),b.readUInt16LE(i+22)],[1,1,96000,24]);
      format=true;
    }
    if(k==='data'){
      assert.ok(format&&n%3===0);
      return Float32Array.from({length:n/3},(_,j)=>b.readIntLE(i+8+3*j,3)/8388608);
    }
    i+=8+n+(n%2);
  }
  throw Error('Missing audio data');
}
const db=x=>20*Math.log10(x);
function contact(x){
  // Retain two milliseconds of pick motion before the 1 ms energy rise.
  const bins=Array.from({length:150},(_,i)=>{
    let p=0;
    for(let k=i*96;k<(i+1)*96;k++)p+=x[k]**2;
    return p;
  });
  const top=Math.max(...bins);
  assert.ok(top>.00001);
  return bins.findIndex(e=>e>=top*.07)*96;
}
function pitch(x,at,n,palm){
  const desired=440*2**((n-69)/12);
  const start=at+(palm?1632:7680),len=palm?14400:28800;
  const w=Float64Array.from({length:len},(_,i)=>x[start+i]*(.5-.5*Math.cos(2*Math.PI*i/(len-1))));
  function bin(hz){
    const k=2*Math.cos(2*Math.PI*hz/96000);
    let u=0,v=0;
    for(let i=0;i<len;i++){const y=w[i]+k*u-v;v=u;u=y;}
    return u*u+v*v-k*u*v;
  }
  const score=c=>{
    const f=desired*2**(c/1200);
    let sum=0;
    for(let h=1;h<=7;h++)sum+=bin(f*h)/h;
    return sum;
  };
  let top=-1,cents=0;
  for(let c=-120;c<=120;c+=3){
    const p=score(c);
    if(p>top){top=p;cents=c;}
  }
  const rough=cents;
  for(let c=rough-3;c<=rough+3;c+=.25){
    const p=score(c);
    if(p>top){top=p;cents=c;}
  }
  const hz=desired*2**(cents/1200),lag=Math.round(96000/hz);
  let xx=0,xy=0,yy=0;
  for(let i=start;i<start+len;i++){
    xx+=x[i]**2;xy+=x[i]*x[i+lag];yy+=x[i+lag]**2;
  }
  const similarity=xy/Math.sqrt(xx*yy);
  assert.ok(Math.abs(cents)<(palm?65:40)&&similarity>(palm?.65:.83),'Check pitch '+JSON.stringify({n,hz,cents,similarity}));
  return {cents,similarity,hz};
}
// Precompute 512 phases of a 64-tap windowed low-pass sinc. The worst
// allowed tune correction still leaves a guard band below output Nyquist.
const taps=Array.from({length:512},(_,j)=>{
  const w=Float64Array.from({length:64},(_,i)=>{
    const x=i-31-j/512;
    return (x===0?.43:Math.sin(.43*Math.PI*x)/(Math.PI*x))*(.42+.5*Math.cos(Math.PI*x/32)+.08*Math.cos(Math.PI*x/16));
  });
  const norm=w.reduce((s,a)=>s+a,0);
  return w.map(a=>a/norm);
});
export function extract(file){
  const {key,sha256,str,fr,palm}=file;
  const b=readFileSync(dir+key);
  assert.equal(createHash('sha256').update(b).digest('hex'),sha256);
  const x=decode(b),root=[40,45,50,55][str]+fr;
  const onset=contact(x),{cents,hz,similarity}=pitch(x,onset,root,palm);
  const step=2*2**(-cents/1200),skip=Math.max(0,onset-192);
  const frames=palm?14400:root===40||root===47||root===52?168000:72000;
  assert.ok(skip+step*frames+33<x.length,'Short note '+key);
  const y=new Float32Array(frames);
  let energy=0;
  for(let i=0;i<frames;i++){
    const p=i*step+skip,k=Math.floor(p),w=taps[Math.floor((p-k)*512)];
    let v=0;
    for(let j=0;j<64;j++)v+=w[j]*(x[k+j-31]??0);
    y[i]=v*Math.min(1,i/30,(frames-i)/960);
    if(i<7200)energy+=y[i]**2;
  }
  const rms=Math.sqrt(energy/7200),trim=(palm?.072:.105)/rms;
  assert.ok(trim>0&&trim<10);
  return {id:key,bank:'EG-IPT',root,str,fret:fr,art:palm?'palm':'ring',tune:-cents,hz,similarity,
    preDb:db(rms),trim,skip,contact:Math.round((onset-skip)/step),sha256,left:Buffer.from(y.buffer).toString('base64')};
}
export function importGuitar(){
  const m=JSON.parse(readFileSync(dir+'manifest.json'));
  assert.equal(m.license,'CC-BY-4.0');
  assert.equal(m.plan.length,13);
  const samples=m.plan.map(extract);
  const audit=samples.map(({left,...s})=>s);
  console.table(audit.map(({id,root,tune,skip,contact,hz,similarity,preDb})=>({id,root,tune,skip,contact,
    hz:hz.toFixed(1),similarity:similarity.toFixed(3),level:preDb.toFixed(1)})));
  writeFileSync(dir+'positions.json',JSON.stringify(audit,null,2));
  return samples;
}
if(process.argv[1]&&fileURLToPath(import.meta.url)===process.argv[1])importGuitar();
