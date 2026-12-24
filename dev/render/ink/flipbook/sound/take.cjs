// One performance for all prints. Only Meta Open Sound's local CC0 acoustic bank.
// From the project root: node dev/render/ink/flipbook/sound/take.cjs
"use strict";
const assert=require("node:assert/strict");
const fs=require("node:fs"),path=require("node:path");
const {chromium}=require("playwright");
const {duration,events}=require("./score.json");
const inst=path.resolve(__dirname,"../../../../../inst");
const bank=require(path.join(inst,"acoustic-hd.json"));
const open=[64,59,55,50,45,40];
const sr=48000, index=t=>Math.round(t*sr);
const length=index(duration);
const left=new Float32Array(length),right=new Float32Array(length);
const zones=[];
let previous=-1,last={};
for(const n of events){
  const {string,fret,midi,velocity,at,end}=n;
  assert.ok(at>=previous && at>=(last[string]||0) && at<end && end<=duration-.45);
  previous=at;last[string]=end;
  assert.ok(fret>=2 && fret<=5 && open[string-1]+fret===midi);
  const z=bank.zones.find(x=>x.str===6-string && x.root===midi && velocity>=x.vlo && velocity<x.vhi);
  assert.ok(z);
  zones.push(z);
}
async function read(){
  const b=await chromium.launch({channel:"chrome",args:["--mute-audio","--disable-webgl"]});
  const recordings={};
  try{
    const p=await b.newPage({offline:true,permissions:[]});
    for(const part of new Set(zones.map(z=>z.part))){
      const file=path.join(inst,bank.parts[part].file);
      const rows=[...new Set(zones.filter(z=>z.part===part))];
      const data=await p.evaluate(async({clip,rows,sr})=>{
        const c=new OfflineAudioContext(1,1,sr);
        const bank=await c.decodeAudioData(Uint8Array.from(atob(clip),ch=>ch.charCodeAt(0)).buffer);
        const out={};
        for(const z of rows){
          const bytes=new Uint8Array(bank.getChannelData(0).slice(z.start,z.start+z.len).buffer);
          let bin="";
          for(let k=0;k<bytes.length;k+=8192) bin+=String.fromCharCode(...bytes.subarray(k,k+8192));
          out[z.start]=btoa(bin);
        }
        return out;
      },{clip:fs.readFileSync(file).toString("base64"),rows,sr:bank.sr});
      for(const z of rows){
        const raw=Buffer.from(data[z.start],"base64");
        assert.equal(raw.length,z.len*4);
        recordings[part+"/"+z.start]=new Float32Array(raw.buffer,raw.byteOffset,z.len);
      }
    }
  }finally{await b.close()}
  return recordings;
}
function pluck(n,zone,src){
  const ratio=2**(zone.tune/1200)*bank.sr/sr;
  const t=index(n.at),len=index(n.end)-t,pan=(3.5-n.string)*.032;
  const release=index(n.end>9?.42:.069);
  assert.ok(len*ratio+2<src.length);
  // Retain the real pick and its decay. One level correction per contact.
  const rms=Math.sqrt(src.slice(0,13440).reduce((a,v)=>a+v*v,0)/13440);
  const onset=src.findIndex(x=>Math.abs(x)>.02*rms);
  assert.ok(rms>.001 && onset>=0);
  const gain=(.038+.115*n.velocity**1.5)/rms*(n.at>6.6?.76:1);
  let low=0;
  for(let i=0;i<len;i++){
    const x=i*ratio,k=x|0;
    const sample=src[k]+(x-k)*(src[k+1]-src[k]);
    low+=.43*(sample-low);
    const damp=Math.sin(Math.min(1,(len-i)/release)*Math.PI/2)**2;
    const y=(.49*sample+.51*low)*gain*damp*Math.min(1,i/24);
    left[t+i]+=y*(1-pan);
    right[t+i]+=y*(1+pan);
  }
  console.log(n.at.toFixed(3),n.midi,"recording onset",Math.round(onset/ratio/sr*10000)/10,"ms");
}
// A handful of quiet reflections with a short, absorbent tail. Keep the
// direct signal central for small mono speakers. No external room files.
function room(){
  const mono=Float32Array.from(left,(v,i)=>(v+right[i])/2);
  for(const [bus,taps] of [[left,[13,27,33,46,54,67,77]],[right,[16,23,38,48,59,63,72]]]){
    for(const [k,ms] of taps.entries()){
      const d=index(ms*.001), g=[.095,.079,-.066,.058,.045,-.036,.032][k];
      const bin=new Float32Array(d);
      let memory=0;
      for(let i=d;i<length;i++){
        const j=i%d;
        memory+=.32*(mono[i-d]+bin[j]*.49-memory);
        bin[j]=memory;
        bus[i]+=memory*g;
      }
    }
  }
}
function output(){
  const b=Buffer.alloc(44+length*4);
  b.write("RIFF");b.writeUInt32LE(b.length-8,4);b.write("WAVEfmt ",8);
  b.writeUInt32LE(16,16);b.writeUInt16LE(1,20);b.writeUInt16LE(2,22);
  b.writeUInt32LE(sr,24);b.writeUInt32LE(sr*4,28);b.writeUInt16LE(4,32);b.writeUInt16LE(16,34);
  b.write("data",36);b.writeUInt32LE(length*4,40);
  let peak=0,sum=0;
  for(const ch of [left,right])for(const v of ch)peak=Math.max(peak,Math.abs(v));
  assert.ok(peak>.05 && Number.isFinite(peak));
  const gain=.79/peak;
  for(let i=0;i<length;i++){
    const fade=Math.max(0,Math.min(1,(index(duration-.48)-i)/index(.16)));
    for(const [ch,v] of [left[i],right[i]].entries()){
      const sample=v*gain*fade;
      b.writeInt16LE(Math.round(sample*32767),44+i*4+ch*2);sum+=sample*sample;
    }
  }
  assert.ok(b.subarray(44,44+4*index(.35)).every(x=>!x));
  assert.ok(b.subarray(b.length-4*index(.45)).every(x=>!x));
  console.log({duration,frames:length,peakOut:.79,rmsDB:10*Math.log10(sum/(2*length))});
  fs.writeFileSync(path.join(__dirname,"take.wav"),b);
}
read().then(s=>{
  events.forEach((n,i)=>pluck(n,zones[i],s[zones[i].part+"/"+zones[i].start]));
  room();output();
}).catch(e=>{console.error(e);process.exitCode=1});
