// Compile dry performances, retaining a note-level ledger outside the player.
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {shape} from '../../../studio-room.js';
import {pieces} from './music.mjs';
import {metal} from './range.mjs';
import {analyzeVoicing} from '../../corpus/theory.mjs';

const out='dev/sound-lab/out/06/voices/',rate=48000;
mkdirSync(out,{recursive:true});
const files={},banks={},cache=new Map(),ledger=[];
function input(file){
  const b=readFileSync(file);
  files[file]=createHash('sha256').update(b).digest('hex');
  return b;
}
for(const name of ['lead','lead-takes','electric-hd'])banks[name]=JSON.parse(input('inst/'+name+'.json'));
function decoded(file){
  if(!cache.has(file)){
    const ff=spawnSync(process.env.FFMPEG||'ffmpeg',['-v','error','-i',file,'-f','f32le','-'],
      {maxBuffer:80000000,windowsHide:true});
    if(ff.error)throw ff.error;
    assert.equal(ff.status,0,ff.stderr.toString());
    input(file);
    cache.set(file,new Float32Array(ff.stdout.buffer,ff.stdout.byteOffset,ff.stdout.length/4));
  }
  return cache.get(file);
}
function pack(x){
  const peak=x.reduce((a,v)=>Math.max(a,Math.abs(v)),0);
  assert.ok(peak>0&&Number.isFinite(peak));
  const scale=peak/32767;
  const bytes=Buffer.alloc(x.length*2);
  for(let i=0;i<x.length;i++)bytes.writeInt16LE(Math.round(x[i]/scale),2*i);
  return {data:bytes.toString('base64'),scale};
}
function sample(name,zone,n,seconds){
  const z=banks[name].zones[zone];
  const part=banks[name].parts[z.part];
  const pcm=decoded('inst/'+part.file);
  assert.ok(Math.abs(pcm.length-part.frames)<1200&&z.start+z.len<=pcm.length,part.file+' '+pcm.length);
  const ratio=2**((n-z.root+(z.tune??0)*.01)/12);
  const bins=new Float64Array(name==='electric-hd'?125:55);
  for(let i=0;i<bins.length*48;i++)bins[Math.floor(i/48)]+=pcm[z.start+i]**2;
  const top=Math.max(...bins);
  const contact=bins.findIndex(p=>p>=top*.047)*48;
  const skip=Math.max(0,contact-96);
  const len=Math.min(Math.ceil(seconds*rate),Math.floor((z.len-skip-3)/ratio));
  const signal=new Float32Array(len);
  let power=0;
  for(let i=0;i<len;i++){
    const pos=i*ratio,k=Math.floor(pos),t=pos-k,j=z.start+skip+k;
    const a=pcm[j-1],b=pcm[j],c=pcm[j+1],d=pcm[j+2];
    const v=b+.5*t*(c-a+t*(2*a-5*b+4*c-d+t*(3*(b-c)+d-a)));
    signal[i]=v*Math.min(1,i/24);
    if(i<5760)power+=v*v;
  }
  const rms=Math.sqrt(power/Math.min(5760,len));
  assert.ok(rms>.00001);
  return {signal,rms,root:z.root,skip,ratio,start:z.start,take:z.take};
}
for(const grip of new Set(metal().events.map(e=>e.grip.padEnd(8,'x'))))
  assert.ok(analyzeVoicing({tuning:'eightString',grip}).ok,grip);

function direct(piece,side=0){
  const {events,bpm,id}=piece,extended=id==='metal';
  const beat=60*rate/bpm,frames=Math.round(piece.beats*beat)+2*rate;
  const signal=new Float32Array(frames),hands=new Float32Array(frames);
  const rounds=new Map(),last=new Map();
  for(const [index,e] of events.entries()){
    const {str,fr,art,n,v}=e;
    const bank=extended?'electric-hd':e.takeIndex!=null?'lead-takes':'lead';
    const {zones}=banks[bank];
    let zone;
    if(extended){
      // Each side uses its own two soft and two hard takes at a root.
      const root=zones.reduce((m,z)=>Math.abs(z.root-n)<Math.abs(m-n)?z.root:m,36);
      const turn=rounds.get(root)??0;
      const soft=art==='palm'&&(e.up||turn%4===2);
      const choices=zones.map((z,i)=>({z,i})).filter(({z})=>z.root===root&&(z.v<.67)===soft&&z.rr%2===side);
      zone=choices.find(({i})=>i!==last.get(root)&&i===choices[turn%choices.length].i)?.i
        ??choices.find(({i})=>i!==last.get(root)).i;
      last.set(root,zone);
      rounds.set(root,turn+1);
    }else{
      zone=e.takeIndex??zones.findIndex(z=>z.root===n&&z.str===str&&z.fret===fr&&!!z.pm===(art==='palm'));
      const z=zones[zone];
      assert.ok(z&&z.root===n&&(!z.kind||z.kind===art),JSON.stringify(e));
      if(art!=='bend')assert.ok(z.str===str&&z.fret===fr);
    }
    const frame=Math.round(e.beat*beat+e.offsetMs*48);
    const next=events.slice(index+1).find(q=>q.str===str);
    const until=next?Math.round(next.beat*beat+next.offsetMs*48):frames;
    const palm=art==='palm',jazz=id==='jazz';
    const hold=Math.round((e.beat+e.duration)*beat)-frame;
    const ending=e.beat+e.duration>=15.45;
    const release=Math.round(rate*(ending?.49:extended?(palm?.047:.043):jazz?.153:palm?.026:id==='lead'?.095:.041));
    const size=Math.min(until-frame,hold+release);
    const s=sample(bank,zone,n,size/rate);
    const length=Math.min(size,s.signal.length);
    assert.ok(length>=hold-48&&hold>0,'Short source '+id+' '+index+' '+length+' '+hold);
    const tail=Math.max(0,Math.min(hold,length-Math.min(release,Math.floor(.43*length))));
    const trim=(palm?.082:.102)*v**1.16/s.rms;
    const entrance=jazz?275:26;
    let body=0,low=0;
    for(let i=0;i<length;i++){
      const x=s.signal[i],t=i/rate;
      const opening=extended&&palm?Math.exp(-t/(.023+.014*v)):1;
      const cutoff=jazz?2000+3600*v*v:extended&&palm?550+opening*(e.up?9500:7200):4000+8800*v*v;
      body+=(x-body)*(1-Math.exp(-2*Math.PI*cutoff/rate));
      low+=.087*(body-low);
      const envelope=Math.min(1,i/entrance)*(i<tail?1:.5+.5*Math.cos(Math.PI*(i-tail)/(length-tail)));
      // A short, bright pick travels with a much more heavily damped
      // fundamental. The low string is modeled from ringing C2, A1–F#1
      // lying below the recorded guitar's range.
      const depth=extended&&palm?Math.exp(-t*(7.8-3*v)):1;
      const edge=extended?(body-low)*(.18+.94*Math.exp(-t/.025)):0;
      signal[frame+i]+=(body+edge)*envelope*depth*trim;
      const touch=(extended?(palm?.94+.94*(v-.65):.95+.55*(v-.72)):.42+.7*v);
      const weight=touch*(1+.33*Math.exp(-t/.024))*(palm?.72+.28*opening:1-.19*i/length);
      hands[frame+i]=Math.max(hands[frame+i],envelope*weight);
    }
    ledger.push({id,side,beat:e.beat,frame,n,str,fr,v,art,bank,zone,root:s.root,take:s.take,
      start:s.start,skip:s.skip,ratio:s.ratio,hold,length,position:e.position});
  }
  // Store the return control at 1 kHz and interpolate in the player.
  const control=Buffer.alloc(Math.ceil(frames/48));
  for(let i=0;i<control.length;i++)control[i]=Math.min(255,Math.round(hands[i*48]*155));
  return {...pack(signal),control:control.toString('base64')};
}
const phrases=[...pieces,metal()].map(piece=>{
  const {events,...info}=piece;
  const channels=[direct(piece)];
  if(piece.id==='metal')channels.push(direct(metal(1),1));
  return {...info,seconds:Buffer.from(channels[0].data,'base64').length/(2*rate),channels};
});
const rooms=JSON.parse(input('rooms/rooms.json'));
const impulses={};
for(const [key,room] of Object.entries(rooms)){
  const x=decoded('rooms/'+room.file);
  const channels=Array.from({length:4},(_,k)=>Float32Array.from({length:x.length/4},(_,i)=>x[4*i+k]));
  impulses[key]=shape(channels,rate,room,key==='hall'?.61:.44).ch.map(pack);
}
writeFileSync(out+'bank.json',JSON.stringify({phrases,impulses}));
writeFileSync(out+'sources.json',JSON.stringify({files,ledger},null,2));
console.table(phrases.map(p=>({name:p.name,seconds:p.seconds,contacts:ledger.filter(e=>e.id===p.id).length})));
