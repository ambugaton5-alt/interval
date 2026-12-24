import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {amp} from '../source-study/capture.mjs';
import {eq} from '../pressure/amp.mjs';
import {rate,db,rms,lu} from '../pressure/common.mjs';
import {drive,mic,voices} from './drive.mjs';
import {out} from './speaker.mjs';

const dB=x=>20*Math.log10(Math.max(x,1e-10));
const round=x=>Number(x.toFixed(2));
const sine=(hz,level)=>Float32Array.from({length:rate*.5},(_,i)=>db(level)*Math.sin(2*Math.PI*i*hz/rate));
function bin(x,hz,start=0){
  let a=0,b=0;
  const w=2*Math.PI*hz/rate;
  for(let i=start;i<x.length;i++){
    a+=x[i]*Math.cos(w*i);
    b+=x[i]*Math.sin(w*i);
  }
  return Math.hypot(a,b);
}
function harmonics(x,hz){
  const n=rate/4;
  // Measure the middle half of the tone. The finite offline print
  // includes the compensated filter's trailing edge in its last samples.
  x=x.subarray(n/2,n*1.5);
  let h=0;
  const fundamental=bin(x,hz)*2/n;
  for(let j=2;j*hz<rate/2;j++)h+=(bin(x,hz*j)*2/n)**2;
  const other=Math.max(0,2*rms(x)**2-fundamental**2-h);
  return {fundamental:round(dB(fundamental)),thd:round(dB(Math.sqrt(h)/fundamental)),
    residual:round(dB(Math.sqrt(other)/fundamental))};
}

// Probe the actual endpoints. Everything except harmonics and the
// fundamental counts toward residual, including ripple and settling.
const responses={};
for(const k of voices){
  const points=[];
  for(const level of [-42,-30,-18]){
    points.push({level,...harmonics(await drive(sine(220,level),k),220)});
  }
  const test=harmonics(await drive(sine(3800,-18),k),3800);
  const range=round(points[2].fundamental-points[0].fundamental);
  responses[k]={points,range,test};
  console.log(k,range,points.map(x=>x.thd).join(' '),test.residual);
  assert.ok(range>1&&points[2].thd>points[0].thd);
}

const pulse=new Float32Array(12000);
pulse[200]=.001;
const plus=await amp(pulse),minus=await amp(pulse,-1);
const old=eq(plus.map((v,i)=>(v-minus[i])/2),['hp',76,.76],['peak',110,1.2,5.6],
  ['peak',385,.97,-4.9],['peak',770,1.05,-4.4],['high',2100,.71,4.9],
  ['peak',3200,1.6,1.1],['lp',6300,.7]);
const fresh=mic(pulse,'rhythm');
const transfer=[100,160,475,800,1650,2400,3500,4750,6000].map(hz=>({
  hz,old:round(dB(bin(old,hz)/.001)),fresh:round(dB(bin(fresh,hz)/.001))}));
console.table(transfer);

const load=p=>JSON.parse(readFileSync(p));
const before=out+'../undertow/';
const a=load(before+'amps.json'),b=load(out+'amps.json');
assert.equal(a.scoreHash,b.scoreHash);
assert.deepEqual(a.takes,b.takes);
const parts={};
function get(p){
  const buf=readFileSync(p);
  return new Float32Array(buf.buffer,buf.byteOffset,buf.length/4);
}
function shape(x){
  const e=Array.from({length:Math.floor(x.length/2400)},(_,i)=>rms(x,i*2400,2400));
  const m=e.reduce((a,b)=>a+b,0)/e.length;
  const t=e.map(v=>v-m),norm=Math.hypot(...t);
  const active=e.filter(z=>z>.005).sort((a,b)=>a-b);
  const level=p=>dB(active[Math.floor(active.length*p)]);
  return {spread:round(level(.9)-level(.1)),unit:t.map(v=>v/norm)};
}
for(const [i,{name,digest}] of b.programs.entries()){
  if(['opening','close'].includes(name))assert.equal(digest,a.programs[i].digest);
  const [v,w]=[before,out].map(dir=>get(dir+name+'.f32'));
  const old=shape(v),current=shape(w);
  const corr=old.unit.reduce((s,y,j)=>s+y*current.unit[j],0);
  const match=lu([v,v])-lu([w,w]);
  parts[name]={previous:old.spread,current:current.spread,correlation:round(corr),levelDifference:round(match)};
  assert.ok(Math.abs(match)<.01);
}
console.table(parts);
const first=load(before+'session.json'),second=load(out+'session.json');
assert.deepEqual(first.bass,second.bass);
assert.deepEqual(first.hits,second.hits);
assert.ok(Math.abs(first.phone.integratedLUFS-second.phone.integratedLUFS)<.01);
writeFileSync(out+'bench.json',JSON.stringify({responses,parts,transfer},null,2));
