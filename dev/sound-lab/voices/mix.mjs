// Assemble only the default settings heard through the offline player.
import {readFileSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {decodeWav,measure} from '../../tools/loudness.mjs';
import {wav} from '../song/wave.mjs';
import {voices} from './chains.mjs';
import {base,out,credits,html,sha} from './package.mjs';
import {scale,db,lu,load,open,readStereo} from './render.mjs';

const sr=48000;
assert.equal(JSON.parse(readFileSync(out+'audit.json')).player,sha(readFileSync(html)));
function pair(id){
  const bytes=readFileSync(out+id+'.f32');
  const x=new Float32Array(bytes.buffer,bytes.byteOffset,bytes.length/4);
  const channels=[x.subarray(0,x.length/2),x.subarray(x.length/2)];
  const orig=decodeWav(readFileSync(out+id+'.wav'));
  for(const [i,ch] of channels.entries()){
    assert.equal(orig.channels[i].length,ch.length);
    assert.ok(ch.every((s,j)=>Math.abs(s-orig.channels[i][j])<2e-7));
  }
  return channels;
}
function tail(channels){
  for(const ch of channels)for(let i=0;i<9600;i++){
    ch[ch.length-1-i]*=.5-.5*Math.cos(Math.PI*i/9600);
  }
  return channels;
}
function master(file,channels,title,credit=credits){
  const m=measure(channels,sr);
  console.log(title,m.frames/sr,m.integratedLUFS,m.truePeakDBTP,m.monoDeltaLU);
  assert.ok(m.truePeakDBTP< -1&&m.monoDeltaLU> -2);
  writeFileSync(file+'.wav',wav(channels,title,credit));
  return m;
}
const parts=voices.map(v=>tail(pair(v.id)));
const length=parts.reduce((n,x)=>n+x[0].length,0);
const tape=[new Float32Array(length),new Float32Array(length)];
let pos=0;
const cues=voices.map((v,j)=>{
  const cue={name:v.name,start:pos/sr};
  for(let c=0;c<2;c++)tape[c].set(parts[j][c],pos);
  pos+=parts[j][0].length;
  return cue;
});
console.table(cues);
const reel=master(base,tape,'Signal Chain');
master(out+'Interval-Velvet',parts[0],'Last Table - Velvet');
master(out+'Interval-Fault-Line',parts.at(-1),'Below Zero - Fault Line');

async function roomReturn(kit,bass){
  const browser=await open();
  try{
    const page=await load(browser,html);
    const send=kit.map((k,c)=>{
      const ch=k.map((s,i)=>.32*s+.09*bass[c][i]);
      return Buffer.from(ch.buffer).toString('base64');
    });
    const frames=kit[0].length;
    await page.evaluate(async({send,frames})=>{
      const ctx=new OfflineAudioContext(2,frames,48000);
      const {rooms}=await prepare(ctx,session,new WeakMap());
      const buffer=ctx.createBuffer(2,frames,48000);
      send.forEach((s,c)=>buffer.copyToChannel(new Float32Array(Uint8Array.from(atob(s),x=>x.charCodeAt(0)).buffer),c));
      const src=new AudioBufferSourceNode(ctx,{buffer});
      const cv=new ConvolverNode(ctx,{normalize:false});
      cv.normalize=false;cv.buffer=rooms.room;
      src.connect(new BiquadFilterNode(ctx,{type:'highpass',frequency:175,Q:-3})).connect(cv).connect(ctx.destination);
      src.start();
      window.audio=await ctx.startRendering();
    },{send,frames});
    return await readStereo(page,{pre:0,frames});
  }finally{await browser.close();}
}
if(!process.argv.includes('--solo')){
  const {backing}=await import('./backing.mjs');
  const {bass,kit}=await backing();
  const guitars=pair('fault');
  const level=(x,target)=>scale(x,db(target-lu(x)));
  const b=level(bass,-26),k=level(kit,-23.5);
  const room=await roomReturn(k,b);
  const band=guitars.map((ch,c)=>{
    assert.equal(ch.length,b[c].length);
    assert.equal(ch.length,k[c].length);
    return ch.map((s,i)=>s+b[c][i]+k[c][i]+room[c][i]);
  });
  const credit=credits+' Karoryfer Samples, Black And Blue Basses (CC0). DRSKit by Lars Muldjord, Bent Bisballe Nyeng and Jes Eiler of DRSDrums, close-mic mix. CC BY 4.0 https://creativecommons.org/licenses/by/4.0/.';
  const full=master(out+'Interval-Below-Zero',level(tail(band),-21),'Below Zero - Band',credit);
  writeFileSync(out+'mix.json',JSON.stringify({cues,reel,full},null,2));
}
