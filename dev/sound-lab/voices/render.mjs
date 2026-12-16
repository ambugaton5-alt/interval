import {createRequire} from 'node:module';
import {pathToFileURL} from 'node:url';
import {readFileSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {out,pack,credits,sha} from './package.mjs';
import {voices} from './chains.mjs';
import {loudness} from '../../tools/loudness.mjs';
import {wav} from '../song/wave.mjs';
export const lu=x=>loudness(x,48000).integratedLUFS;
export const scale=(x,g)=>x.map(ch=>ch.map(v=>v*g));
export const db=v=>10**(v/20);
export const peak=x=>x.reduce((v,ch)=>ch.reduce((p,y)=>Math.max(p,Math.abs(y)),v),0);
export async function open(){
  return createRequire(import.meta.url)('playwright').chromium.launch({channel:'chrome',args:['--mute-audio']});
}
export async function load(browser,file){
  const p=await browser.newPage({offline:true,serviceWorkers:'block'});
  p.on('pageerror',console.error);
  await p.goto(pathToFileURL(file).href);
  return p;
}
export async function render(p,voice,phrase,custom={},monitor=false){
  const info=await p.evaluate(async ({voice,phrase,custom,monitor})=>{
    const sr=48000,pre=6144;
    const frames=Math.round(session.bank.phrases[phrase].seconds*sr);
    const ctx=new OfflineAudioContext(2,frames+pre,sr);
    const {processor,rooms,phrases,models}=await prepare(ctx,session,new WeakMap());
    const setting=desk.voices[voice];
    let error=false;
    const match=monitor?session.matches[voice][phrase]:{wet:1,dry:1};
    const graph=await signal(ctx,processor,models,setting,phrases[phrase],rooms,match,{...setting,...custom},()=>{error=true;});
    if(monitor)graph.output.connect(ceiling(ctx)).connect(ctx.destination);
    else graph.output.connect(ctx.destination);
    graph.output.gain.value=1;
    graph.start(pre/sr,0,false,null);
    try{
      window.audio=await ctx.startRendering();
      if(error)throw Error('Capture failed');
      return {frames,pre};
    }finally{graph.dispose();}
  },{voice,phrase,custom,monitor});
  return readStereo(p,info);
}
export async function readStereo(p,info){
  const pcm=[];
  for(let c=0;c<2;c++){
    const chunks=[];
    for(let i=info.pre;i<info.pre+info.frames;i+=240000){
      const b64=await p.evaluate(({c,i})=>{
        const x=new Uint8Array(audio.getChannelData(c).slice(i,i+240000).buffer);
        let s='';
        for(let j=0;j<x.length;j+=8192)s+=String.fromCharCode(...x.subarray(j,j+8192));
        return btoa(s);
      },{c,i});
      chunks.push(Buffer.from(b64,'base64'));
    }
    const b=Buffer.concat(chunks);
    pcm.push(new Float32Array(b.buffer,b.byteOffset,info.frames));
  }
  return pcm;
}
async function calibrate(){
  const stamp=pack(null,true);
  const browser=await open();
  const phrases=JSON.parse(readFileSync(out+'bank.json')).phrases;
  const jobs=voices.flatMap((v,j)=>phrases.map((p,i)=>({i,j,main:p.id===v.phrase})))
    .sort((a,b)=>Number(b.main)-Number(a.main));
  const matches=voices.map(()=>[]),dry=[];
  try{
    const bench=out+'bench.html';
    async function worker(){
      const page=await load(browser,bench);
      while(jobs.length){
        const {i,j,main}=jobs.shift();
        const v=voices[j],phrase=phrases[i];
        const x=await render(page,j,i);
        const fit=pcm=>{
          const max=peak(pcm),level=lu(pcm);
          assert.ok(max>0&&Number.isFinite(max)&&Number.isFinite(level));
          return Math.min(.675/max,db(-22-level));
        };
        if(!dry[i])dry[i]=fit(await render(page,j,i,{dry:true}));
        const wet=fit(x);
        const y=scale(x,wet);
        const level=lu(y);
        const mono=y[0].map((v,k)=>(v+y[1][k])*.5);
        matches[j][i]={wet,dry:dry[i],level,peak:peak(y),fold:lu([mono,mono])-level};
        console.log(v.id,phrase.id,level.toFixed(2),peak(y).toFixed(2),matches[j][i].fold.toFixed(2));
        if(main){
          writeFileSync(out+v.id+'.wav',wav(y,v.name+' - '+phrase.name,credits));
          writeFileSync(out+v.id+'.f32',Buffer.concat(y.map(ch=>Buffer.from(ch.buffer,ch.byteOffset,ch.byteLength))));
        }
      }
    }
    await Promise.all([worker(),worker()]);
    assert.equal(stamp,sha(readFileSync(bench)));
    assert.equal(stamp,pack(null,true),'Signal source changed during calibration');
    const player=pack(matches);
    writeFileSync(out+'matches.json',JSON.stringify({stamp,player,matches},null,2));
    console.log({player});
  }finally{await browser.close();}
}
if(process.argv.includes('--calibrate'))await calibrate();
