// Offline preparation. Recordings play at their original pitch and duration
// regardless of the length of the bar. Keep identical positions deduplicated.
import {prepareKit} from './kit.mjs';
import {pocket} from './pocket.mjs';
import {shape} from '/studio-room.js';

export function bassTake(bank,z,seconds,rate) {
  if (!Number.isInteger(z.start) || z.start<0 || z.start+z.len>bank.pcm.length || bank.ch!==1)
    throw Error('Invalid bass zone');
  const step = bank.sr/rate * 2**(z.tune/1200);
  const size = Math.min(Math.ceil(seconds*rate),Math.floor((z.len-3)/step));
  const left = new Float32Array(size);
  let power=0;
  const body=Math.min(size,Math.round(.18*rate));
  const pcm=bank.pcm;
  for (let i=0;i<size;i++) {
    const x=i*step, k=Math.floor(x), t=x-k, j=z.start+k;
    const a=pcm[k?j-1:j], b=pcm[j], c=pcm[j+1], d=pcm[j+2];
    const y=(b+.5*t*(c-a+t*(2*a-5*b+4*c-d+t*(3*(b-c)+d-a))))/32768;
    left[i]=y*Math.min(1,i/(rate*.00065),(size-i)/(rate*.024));
    if (i<body) power+=y*y;
  }
  if (!(power>1e-5)) throw Error('Missing bass attack');
  // Retain part of the player's level variation within each recorded layer.
  const rms=Math.sqrt(power/body);
  const trim=(.09*(z.v**1.18)/rms)**.76;
  // Retain the pick-up before contact, but keep slow low-string attacks
  // from moving the groove on alternate takes.
  const bin=Math.round(rate*.002);
  const powerBins=new Float64Array(30);
  for(let i=0;i<bin*30;i++) powerBins[Math.floor(i/bin)]+=left[i]*left[i];
  const top=Math.max(...powerBins);
  if (!(top>0)) throw Error('Late or missing bass contact');
  const onset=powerBins.findIndex(x=>x>=top*.10)*bin;
  const skip=Math.max(0,Math.min(onset-2*bin,7*bin));
  const attack=left.slice(skip);
  for (let i=0;i<bin/2;i++) attack[i]*=2*i/bin;
  return {left:attack,trim,root:z.root,rr:z.rr,layer:z.v,contact:onset-skip,skip};
}

// Store a separate scale per channel so quiet recordings retain resolution.
// The worklet never sees JSON, base64 or a decoder.
export function encode(x) {
  let peak=0;
  for (const v of x) peak=Math.max(peak,Math.abs(v));
  if (!(peak>0 && Number.isFinite(peak))) throw Error('Empty or invalid channel');
  const pcm=Int16Array.from(x,v=>Math.round(v*32767/peak));
  const b=new Uint8Array(pcm.buffer);
  let data='';
  for (let i=0;i<b.length;i+=8192) data+=String.fromCharCode(...b.subarray(i,i+8192));
  return {scale:peak/32767,data:btoa(data)};
}

export async function build(loader) {
  const io=Function('const __mods={};'+loader+';return __mods.kits')();
  const bank=await io.instMessage('bass','bass-hd');
  const rate=48000;
  const kits=await Promise.all(['tight','perc'].map(async id=>io.kitMessage(await io.loadKit(id))));
  const events=pocket.events.slice().sort((a,b)=>a.beat-b.beat);
  const kitEvents=events.filter(e=>e.inst==='drums').map(e=>({...e,t:e.beat*60/pocket.bpm}));
  const {samples,hits}=prepareKit(...kits,kitEvents,rate);
  const lanes=new Map();
  const commands=[];
  let di=0;
  for (const e of events) {
    if (e.inst==='drums') {
      const h=hits[di++];
      commands.push({beat:e.beat,lane:e.p,sample:h.sample,gain:h.gain,alternatives:h.alternatives,
        open:h.opens,hat:h.choke==='hat'});
      continue;
    }
    if (e.inst!=='bass' || e.k!=='on' || !['ghost','pluck'].includes(e.art)) throw Error('Unsupported gesture');
    const zones=bank.zones.filter(z=>z.root===e.n && e.v>=z.vlo && e.v<z.vhi);
    if (!zones.length) throw Error('Missing pitch or touch '+e.n);
    const id=e.n+'/'+zones[0].vlo;
    if (!lanes.has(id)) lanes.set(id,{group:lanes.size,zones,seconds:.27});
    const lane=lanes.get(id),ghost=e.art==='ghost';
    if (!ghost) lane.seconds=Math.max(lane.seconds,e.duration*60/76+.14);
    commands.push({beat:e.beat,lane:'bass',group:lane.group,velocity:e.v,duration:e.duration,ghost,n:e.n});
  }
  const groups=[];
  for (const lane of lanes.values()) {
    groups.push(lane.zones.map(z=>{
      samples.push(bassTake(bank,z,lane.seconds,rate));
      return samples.length-1;
    }));
  }
  const {room}=await (await fetch('/rooms/rooms.json')).json();
  const ir=await new OfflineAudioContext(2,128,rate).decodeAudioData(
    await (await fetch('/rooms/room.wav')).arrayBuffer());
  if(ir.numberOfChannels!==4) throw Error('Expected true stereo room');
  const space=shape([0,1,2,3].map(i=>ir.getChannelData(i)),rate,room,.30);
  return {rate,bpm:pocket.bpm,bars:pocket.bars,beats:4,commands,groups,room:space.ch.map(encode),
    samples:samples.map(({left,right,...rest})=>({...rest,left:encode(left),right:right?encode(right):null}))};
}
