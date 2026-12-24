import assert from 'node:assert/strict';
import {amp} from '../source-study/capture.mjs';
import {touch} from '../source-study/tone.mjs';
import {input,rate,ff,mul,lu,db} from '../pressure/common.mjs';
import {eq,oversample} from '../pressure/amp.mjs';
import {shape} from '../../../studio-room.js';
import {open,readStereo} from '../voices/render.mjs';

export async function clean(x){
  const pre=eq(x,['hp',59,.7],['low',198,.72,1],['peak',840,.88,-2.1],
    ['peak',2280,.7,2.3],['lp',6900,.72]);
  const ampOut=await amp(pre,.86);
  return eq(ampOut,['hp',62,.79],['peak',322,.87,-1.9],['high',2570,.72,-.7]);
}

export async function rhythm(x){
  const pre=eq(x,['hp',89,.75],['low',330,.7,-5],['peak',1120,.7,2],['high',2600,.71,3]);
  let bias=0,state=0;
  const drive=oversample(pre,s=>{
    const a=Math.tanh(s*17+.13-.3*bias);
    bias+=(a-bias)*.0028;
    const b=Math.tanh((a-bias)*3.6-.17)+Math.tanh(.17);
    state+=(b-state)*.15;
    return (b+state)*.5;
  });
  const cab=await amp(drive,.51);
  const out=eq(cab,['hp',76,.76],['peak',110,1.2,5.6],['peak',385,.97,-4.9],
    ['peak',770,1.05,-4.4],['high',2100,.71,4.9],['peak',3200,1.6,1.1],['lp',6300,.7]);
  const scaled=mul(out,db(-19-lu([out,out])));
  const dynamic=touch(x,pre,scaled.slice());
  // Return some of the saturated sustain after the pick. Both paths
  // share the same amp output and continuously follow the pickup.
  let peak=0,gate=0;
  for(let i=0;i<scaled.length;i++){
    peak=Math.max(Math.abs(pre[i]),peak*.9985);
    const target=Math.min(1,peak/.004);
    gate+=(target-gate)*(target>gate?.12:.006);
    dynamic[i]=(.6*dynamic[i]+.4*scaled[i])*gate;
  }
  return dynamic;
}

export async function room(send){
  const spec=JSON.parse(input('rooms/rooms.json')).room;
  const path='rooms/'+spec.file;
  input(path);
  const buf=ff(['-i',path,'-f','f32le','-']);
  const raw=new Float32Array(buf.buffer,buf.byteOffset,buf.length/4);
  const pcm=Array.from({length:4},(_,c)=>Float32Array.from({length:raw.length/4},(_,i)=>raw[4*i+c]));
  const {ch}=shape(pcm,rate,spec,.68);
  const pack=x=>Buffer.from(x.buffer,x.byteOffset,x.byteLength).toString('base64');
  const browser=await open();
  try{
    const page=await browser.newPage({offline:true});
    await page.evaluate(async({src,ir,rate})=>{
      const unpack=s=>new Float32Array(Uint8Array.fromBase64(s).buffer);
      const x=unpack(src);
      const ctx=new OfflineAudioContext(2,x.length,rate);
      const buffer=ctx.createBuffer(1,x.length,rate);
      buffer.copyToChannel(x,0);
      const impulse=ctx.createBuffer(4,unpack(ir[0]).length,rate);
      ir.forEach((s,c)=>impulse.copyToChannel(unpack(s),c));
      const node=new ConvolverNode(ctx,{normalize:false});
      node.normalize=false;
      node.buffer=impulse;
      const input=new AudioBufferSourceNode(ctx,{buffer});
      input.connect(node).connect(ctx.destination);
      input.start();
      window.audio=await ctx.startRendering();
    },{src:pack(send),ir:ch.map(pack),rate});
    return await readStereo(page,{pre:0,frames:send.length});
  }finally{await browser.close()}
}
