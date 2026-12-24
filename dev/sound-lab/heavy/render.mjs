import {createRequire} from 'node:module';
import {pathToFileURL} from 'node:url';
import {performance} from 'node:perf_hooks';
import {writeFileSync} from 'node:fs';
import {out,pack,credits} from './package.mjs';
import {wav} from '../song/wave.mjs';
import {loudness} from '../../tools/loudness.mjs';
export const frames=36*28800;
export const db=v=>10**(v/20),lu=x=>loudness(x,48000).integratedLUFS;
export const scale=(x,g)=>x.map(ch=>ch.map(v=>v*g));
export async function open(){
  const {chromium}=createRequire(import.meta.url)('playwright');
  return chromium.launch({channel:'chrome',args:['--mute-audio']});
}
export async function load(browser,file=out+'bench.html'){
  const page=await browser.newPage({offline:true,serviceWorkers:'block'});
  page.on('pageerror',e=>console.error(e));
  await page.goto(pathToFileURL(file).href);
  return page;
}
export async function render(p,n,levels={},options={}){
  const preroll=4096;
  const t=performance.now();
  await p.evaluate(async ({n,levels,options,preroll})=>{
    const ctx=new OfflineAudioContext(2,n+preroll,48000);
    const start={first:0,last:9,bpm:options.bpm??100,once:!options.repeat,preroll,revision:1};
    let error=false;
    const graph=await makeRig(ctx,bank,trim,()=>{},()=>{error=true;},{...options,start});
    for(const [k,v] of Object.entries(levels))graph[k].gain.value=v;
    try{
      window.audio=await ctx.startRendering();
      if(error)throw Error('Audio worklet failed');
    }finally{graph.stop();}
  },{n,levels,options,preroll});
  const duration=performance.now()-t;
  const pcm=[];
  for(const channel of [0,1]){
    const chunks=[];
    for(let i=preroll;i<preroll+n;i+=192000){
      const b64=await p.evaluate(({channel,i})=>{
        const x=new Uint8Array(audio.getChannelData(channel).slice(i,i+192000).buffer);
        let s='';
        for(let j=0;j<x.length;j+=8192)s+=String.fromCharCode(...x.subarray(j,j+8192));
        return btoa(s);
      },{channel,i});
      chunks.push(Buffer.from(b64,'base64'));
    }
    const buffer=Buffer.concat(chunks);
    pcm.push(new Float32Array(buffer.buffer,buffer.byteOffset,n));
  }
  console.log({duration:Math.round(duration),lufs:lu(pcm),levels,...options});
  return pcm;
}
if(process.argv.includes('--listen')){
  pack(1,true);
  const browser=await open();
  try{
    const p=await load(browser);
    for(const paths of [['boost','boost'],['hot','hot'],['boost','hot']]){
      const channels=await render(p,48000*6,{bass:0,kit:0},{paths});
      writeFileSync(out+paths.join('-')+'.wav',wav(scale(channels,db(-21-lu(channels))),'Tone check',credits));
    }
  }finally{await browser.close();}
}
