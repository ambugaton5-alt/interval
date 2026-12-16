// From the checkout root with ffmpeg on PATH or set FFMPEG to the binary.
// node dev/render/ink/response/sound.cjs path/to/new.wav
'use strict';
const assert=require('node:assert/strict');
const {writeFileSync}=require('node:fs');
const {engine}=require('../../../tools/sound_trace.cjs');
const {bank,recorded}=require('../../../sound-lab/pressure/pickup.mjs');
const {wav}=require('../../../sound-lab/song/wave.mjs');
const {measure}=require('../../../tools/loudness.mjs');
const {duration,events}=require('./passage.json');
const out=process.argv[2];
assert(out && /\.wav$/i.test(out),'Give a new WAV path');
const open=[40,45,50,55,59,64],sr=48000,frame=t=>Math.round(t*sr);
const source=bank('acoustic-hd');
assert(source.sr===sr && source.channels===1 && source.license==='CC0-1.0');
const Processor=new Function('globalThis','sampleRate',engine()+'\nreturn globalThis.__BandProcessor;')({},sr);
const player=new Processor();
player.onMessage({type:'config',studio:true,open,room:.22,reverb:'room',mix:{gtr:{vol:.74,rev:.18}}});

// Load only the stops in the shot. Keep all three layers and the engine's
// normal string selector, release ownership, bends, sympathy and room.
const selected=source.zones.filter(z=>events.some(e=>z.root===e.midi && z.str===e.s));
const pcm=new Int16Array(selected.reduce((n,z)=>n+z.len,0));
let cursor=0;
const zones=selected.map(z=>{
  const {src,start}=recorded('acoustic-hd',z);
  const row={...z,start:cursor,len:z.len-start};
  for(let i=start;i<z.len;i++)pcm[cursor++]=Math.round(Math.max(-1,Math.min(1,src[i]))*32767);
  return row;
});
player.onMessage({type:'inst',id:'acoustic',sr,pcm,zones,layers:source.layers,rel:source.rel});
const list=[];
for(const [i,e] of events.entries()){
  const {s,f,midi,velocity:v,at,end,mute=0}=e;
  assert.equal(midi,open[s]+f);
  assert(at>=0 && end>at && end<=duration && v>0 && v<=1 && mute>=0 && mute<=1);
  const voice={inst:'gtr',s,scoreAttack:i+1};
  list.push({...voice,k:'pluck',n:midi,v,mute,f:frame(at)});
  for(const move of e.slides||[]){
    assert(move.at>=at && move.at+move.glide/1000<=end);
    list.push({...voice,k:'bend',semi:move.f-f,glide:move.glide,f:frame(move.at)});
  }
  list.push({...voice,k:'damp',f:frame(end)});
}
player.onMessage({type:'events',gen:0,list});
const trigger=player.trigger.bind(player);
let played=0,slides=0;
player.trigger=e=>{
  const hammer=e.k==='pluck' && events[e.scoreAttack-1].art==='hammer-on';
  // This bank has no literal hammer sample. Substitute the softest take
  // with a short rounded entrance, retaining the score's attack time.
  if(hammer)e.lv=.2;
  trigger(e);
  const voice=player.slots.gtr[e.s];
  if(e.k==='pluck'){
    assert(voice?.z?.str===e.s && voice.z.root===e.n,'Wrong acoustic recording');
    if(hammer)voice.atk=1/frame(.014);
    played++;
  }else if(e.k==='bend'){
    assert(voice?.active && voice.scoreAttack===e.scoreAttack && voice.rateTau>0);
    slides++;
  }
};
const frames=frame(duration),channels=[new Float32Array(frames),new Float32Array(frames)];
const block=[new Float32Array(128),new Float32Array(128)];
for(let at=0;at<frames;at+=128){
  player.process([],[block]);
  for(const [i,ch] of channels.entries())ch.set(block[i].subarray(0,frames-at),at);
}
assert.equal(played,events.length);
assert.equal(slides,list.length-played*2);
const raw=measure(channels,sr);
assert(Number.isFinite(raw.truePeakDBTP) && raw.truePeakDBTP>-65);
const gain=10**((-2-raw.truePeakDBTP)/20);
for(const ch of channels)for(let i=0;i<frames;i++)ch[i]*=gain*Math.min(1,(frames-1-i)/frame(.08));
const {truePeakDBTP,integratedLUFS}=measure(channels,sr);
assert(truePeakDBTP< -1.9 && Number.isFinite(integratedLUFS));
writeFileSync(out,wav(channels,'Interval · Fretboard response',source.attribution),{flag:'wx'});
console.log({out,sr,frames,played,slides,truePeakDBTP,integratedLUFS});
