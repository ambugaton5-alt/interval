// Run after building the app and the A shuffle bank. Synthetic calls only.
// Render each call once. Compare its own final reply to the other take's.
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {session} from '../../tools/sound_audit.mjs';
import {appPrint,listen,out} from './browser.mjs';
import {voiceBytes} from './voice-files.mjs';
import {decodeWav,measure,measureWav} from '../../tools/loudness.mjs';
import {writeWav16Stereo} from '../session-players/render-session.mjs';
await import('../../src/band/band-v2-entry.js');

const v2=globalThis.IntervalBandV2;
const {band,tracks}=await session({engine:v2});
const song=band.buildTrackV2Song(tracks.find(t=>t.id==='v2:blues-shuffle'));
song.band.keys.on=false;
song.seed=1968;
const sr=48000,spb=60/song.tempo,bar=4*spb;
const dir=path.join(listen,'Echo and turn');

// Start, pitch, length, accent. In the last pair both players finish
// with the same two calls. Only the remembered opening distinguishes them.
const a=[[.32,57,.40,.82],[1.03,60,.26,.58],[1.68,57,.55,.72]];
const hold=structuredClone(a);
hold[2][2]=4.65;
const long=[[.25,57,.28,.80],[.69,60,.23,.56],[1.02,62,.34,.68],[1.67,64,.22,.61],[2.04,67,.24,.84],[2.65,64,.36,.75]];
const high=a.map(([t,n,d,v])=>[t,n+12,d,v]);
const theme=[[.18,64,.23,.79],[.66,62,.35,.65],[1.23,60,.31,.55],[1.68,57,.54,.75]];
const callback=phrase=>[...phrase,
  [8.45,61,.39,.74],[9.04,64,.63,.73],
  [16.18,64,.24,.72],[16.75,62,.38,.63],[17.44,60,.32,.8],
  [48.31,64,.38,.84],[49.02,67,.24,.52],[49.673,64,.63,.71]];
const pairs=[[a,hold],[a,long],[a,high],[callback(a),callback(theme)]];

function play(call,seconds) {
  let frame=0;
  const tr={playing:true,cycle:0,sr,startFrame:0,nowFrame:()=>frame,scheduleFrame:()=>frame+1440};
  globalThis.window={IntervalBand:{transport:tr},IntervalListen:{getDiagnostics:()=>({active:true}),subscribe:()=>()=>{}}};
  v2.resetPartner();
  v2.onTransportStart(song);
  const choice={mode:'responsive',space:1,variation:2};
  tr.arr=band.mods.arranger.arrange(song,{engine:'v2',ending:false,realtime:true,ensemble:{jam:{choice},pass:0}});
  const stream=call.flatMap(([beat,midi,dur,vel])=>[
    {type:'noteOn',beat,midi,vel},{type:'noteOff',beat:beat+dur,midi,vel}
  ]);
  const part=call.flatMap(([beat,n,dur,v])=>[
    {inst:'keys',k:'on',n,t:beat*spb,v,lv:v},
    {inst:'keys',k:'off',n,t:(beat+dur)*spb,t0:beat*spb}
  ]);
  const reply=[];
  for(;frame<sr*seconds;frame+=Math.round(.09*sr)){
    while(stream.length&&stream[0].beat<=frame/sr/spb)v2.pushPlayerNote(stream.shift());
    const rows=v2.scheduleReplies(tr,[]);
    v2.observeTransport(rows,frame);
    for(const e of rows){
      const t=e.f/sr;
      (t>=seconds-bar-.01?reply:part).push({...e,t});
    }
  }
  return {part,reply,trace:tr.arr.scheduledReplies};
}

// One pass through the app amp and room, with a decay gap between stems.
const events=[];
let length=0;
function place(rows,duration,offset=0){
  const start=length;
  for(const e of rows)events.push({...e,t:e.t+start-offset,...(e.t0!=null?{t0:e.t0+start-offset}:{})});
  length+=duration+1.2;
  return Math.round(start*sr)+256; // offline renderer lead
}
const clips=[];
for(const [i,pair] of pairs.entries()){
  const seconds=(i===3?14:2)*bar;
  const takes=pair.map(call=>play(call,seconds));
  const pitches=takes.map(t=>t.reply.filter(e=>e.k==='pluck').map(e=>e.n));
  assert.notDeepEqual(pitches[0],pitches[1]);
  if(i===3)for(const {trace} of takes){
    // The answer in bar 14 must refer back to the actual opening.
    const last=trace.at(-1);
    assert.equal(last.intent,'recall');
    assert.equal(last.reference.id,trace[0].reference.id);
    assert(last.t>=13*bar);
  }
  if(!i)assert.deepEqual(pitches,[[57,60,54],[]]);
  const endings=takes.map(t=>t.reply.length?place(t.reply,bar,seconds-bar):null);
  for(const [j,take] of takes.entries()){
    const start=place(take.part,seconds);
    for(const end of [endings[j],endings[1-j]])clips.push({start,end,seconds});
  }
}
if(process.argv.includes('--check')){
  console.log(clips.length/2,'pairs, including two recalls in the second chorus');
  process.exit(0);
}
const manifest=JSON.parse(fs.readFileSync(path.join(out,'desktop.json')));
assert.deepEqual([manifest.track,manifest.tonic,manifest.sr,manifest.tempo],[song.trackV2Id,'A',sr,114]);
const printed=await appPrint({events:events.sort((a,b)=>a.t-b.t),length});
assert(printed.info.amped && printed.info.room);
const stems=decodeWav(printed.bytes);
assert.equal(stems.rate,sr);
const trio=manifest.renders[0].files.map(f=>decodeWav(voiceBytes(path.join(out,manifest.folder),f)).channels);
assert.equal(trio.length,3);
for(const clip of clips){
  const {start,end,seconds}=clip;
  const n=Math.round(seconds*sr),boundary=Math.round((seconds-bar)*sr);
  clip.audio=stems.channels.map((voice,c)=>Float32Array.from({length:n},(_,i)=>{
    const [kit,bass,gtr]=trio;
    const backing=kit[c][i]+bass[c][i]+gtr[c][i]*.62;
    const position=i/sr%(2*bar);
    const call=Math.min(1,Math.max(0,(bar-position)/.055),position/.055);
    const reply=end!=null&&i>=boundary?voice[end+i-boundary]:0;
    const mix=voice[start+i]*(1.1+.55*call)+reply*1.1+backing*.8;
    return mix*Math.min(1,i/384,(n-1-i)/5760);
  }));
  clip.stats=measure(clip.audio,sr);
}

// Use one target with enough true-peak headroom for the loudest file.
const level=Math.min(-17,...clips.map(c=>c.stats.integratedLUFS-c.stats.truePeakDBTP-1.4));
fs.mkdirSync(dir,{recursive:true});
for(const [i,clip] of clips.entries()){
  // Changing gain between alternatives would also change the call.
  // Anchor each pair to its louder take and keep the shared prefix identical.
  const louder=Math.max(clip.stats.integratedLUFS,clips[i^1].stats.integratedLUFS);
  const gain=10**((level-louder)/20);
  const [left,right]=clip.audio.map(ch=>ch.map(x=>x*gain));
  const file=path.join(dir,'take-'+String(i+1).padStart(2,'0')+'.wav');
  writeWav16Stereo(file,left,right,sr);
  const stats=measureWav(fs.readFileSync(file));
  assert(stats.truePeakDBTP<-.9 && Math.abs(stats.integratedLUFS-(level+clip.stats.integratedLUFS-louder))<.1,file);
  if(i%2){
    const first=decodeWav(fs.readFileSync(path.join(dir,'take-'+String(i).padStart(2,'0')+'.wav')));
    const second=decodeWav(fs.readFileSync(file));
    const split=Math.round((clip.seconds-bar)*sr);
    for(let c=0;c<2;c++)assert(first.channels[c].subarray(0,split).every((x,j)=>x===second.channels[c][j]),'mismatched lead-in: '+file);
  }
}
fs.copyFileSync(path.join(import.meta.dirname,'echo-pairs.html'),path.join(dir,'Texas Shuffle.html'));
console.log(clips.length/2,'pairs at',level.toFixed(1),'LUFS in',dir);
