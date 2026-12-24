// An isolated arrangement trial. Leave the installed score planner intact.
// Jam's recorder, real sample banks and the plan input of its transport
// both receive the same authored chart. No recordings, credentials or network.
import {createRequire} from 'node:module';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {mkdirSync,writeFileSync,readFileSync} from 'node:fs';
import {transfer} from './transfer.mjs';
import assert from 'node:assert/strict';
import {env} from '../../project/library/lib.mjs';
import {tunes,write} from './score.mjs';
import {prefs} from '../musicians/charts.mjs';
const {chromium}=createRequire(import.meta.url)('playwright');
const {band}=await env(),T=band.mods.theory;
const study=process.argv.includes('--composer')?await import('../composer/trial.mjs'):null;
const out=study?.out??'dev/sound-lab/out/composition/';
mkdirSync(out,{recursive:true});
const server=spawn(process.execPath,['dev/tools/serve.mjs','0'],{windowsHide:true,stdio:['ignore','pipe','inherit']});
let browser;
try{
 const base=(await once(server.stdout,'data'))[0].toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0];
 browser=await chromium.launch({channel:'chrome',args:['--mute-audio','--disable-webgl']});
 await Promise.all((process.argv[2]||'light,change,rain').split(',').map(async id=>{
   const page=await browser.newPage({serviceWorkers:'block',viewport:{width:390,height:844}});
   const faults=[];
   page.on('pageerror',e=>faults.push(e.message));
   await page.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
   await page.addInitScript(()=>{
     localStorage.setItem('interval.tour.v1','done');
     localStorage.setItem('interval.quality.audio','studio');
   });
   await page.goto(base+'#/jam',{waitUntil:'domcontentloaded'});
   await page.waitForFunction(()=>window.IVJam?.snapshot()?.song);
   await page.evaluate(async()=>{
     const B=IntervalBand;
     await Promise.all([B.ensureTracksV2(),B.ensureRigs(),B.mods.styles.ensureTurns(),window.IntervalRhythm?.feelReady]);
   });
   await page.evaluate('window.prefs='+prefs.toString());
   for(const mode of (process.argv[3]||'hook,pocket,stock').split(',')){
     let trial;
     if(study)trial=study.trial(T,id,mode,band);
     else if(mode==='transfer'){
       const record=JSON.parse(readFileSync('dev/sound-lab/out/musicians/221/'+id+'-exchange.json'));
       const result=transfer(T,record);
       trial={...result.song,mode,events:result.events,length:result.seconds};
     }else trial=write(T,id,mode);
     const result=await page.evaluate(async ({trial,template})=>{
       const B=IntervalBand,A=B.mods.arranger,original=A.arrange;
       const track=B.resolveTrack('v2:'+template).track;
       const s=B.buildTrackV2Song(track);
       const {title,key,tempo,sections,mode}=trial;
       Object.assign(s,{title,key,tempo,sections});
       if(trial.choice)s.jamResponse={v:1,choice:trial.choice};
       for(const [inst,mix] of Object.entries(trial.mix??{}))Object.assign(s.band[inst],mix);
       window.prefs(B,s);
       B.setBleed?.(track.mixChain.bleed);
       B.setArc?.(track.arc);
       const spec={preview:true,responseState:s.jamResponse};
       let plan,r;
       try{
         A.arrange=(song,opts)=>{
           const a=original(song,{...opts,ending:mode==='transfer',loop:false});
           if(Math.abs(a.length-trial.length)>1e-6)throw Error('Form drift');
           if(trial.choice?.mode==='trade'){
             for(const m of a.marks)if(m.response?.turn!==trial.parts[m.bar].owner)
               throw Error('Turn mismatch '+JSON.stringify(m));
           }
           if(mode!=='stock')a.events=trial.events;
           plan=a;
           return a;
         };
         r=await B.renderSong(s,spec);
       }finally{A.arrange=original}
       const t=new B.transport.constructor(),queue=[];
       t.ctx={sampleRate:48000,state:'running',currentTime:0};
       t.ready=Promise.resolve();
       t.node={port:{postMessage(msg){if(msg.type==='events')queue.push(...msg.list)}}};
       await t.play(s,{plan:()=>structuredClone(plan),from:0,loop:false});
       const start=t.startFrame;
       while(t.playing&&t.ctx.currentTime<plan.length+.25){
         t.ctx.currentTime+=.08;t.tick();
       }
       t.stop();
       const keyOf=e=>JSON.stringify([e.inst,e.k,e.n,e.p,e.v,e.art,e.lv,e.atk,e.g]);
       for(const [i,e] of plan.events.entries()){
         const actual=queue[i];
         if(!actual||actual.f-start!==Math.round(e.t*48000)||keyOf(actual)!==keyOf(e))
           throw Error('Transport '+JSON.stringify([i,e,actual]));
       }
       window.take=new Uint8Array(await r.blob.arrayBuffer());
       return {events:plan.events,changes:plan.marks.filter(m=>!m.seg).map(m=>m.name),room:r.room,
         frames:queue.filter(e=>e.f-start<Math.round(plan.length*48000)).length,
         bytes:take.length,song:r.song,seconds:plan.length};
     },{trial,template:trial.template??tunes[id]?.template??id});
     assert.equal(result.room,true);
     assert.equal(result.events.length,result.frames);
     assert.equal(result.changes.length,trial.sections.reduce((n,s)=>n+s.bars,0));
     const chunks=[];
     for(let i=0;i<result.bytes;i+=524288){
       const b64=await page.evaluate(i=>{
         let s='';
         for(let j=i;j<i+524288;j+=8192)s+=String.fromCharCode(...take.subarray(j,j+8192));
         return btoa(s);
       },i);
       chunks.push(Buffer.from(b64,'base64'));
     }
     const pcm=Buffer.concat(chunks);
     assert.equal(pcm.readUInt32LE(24),48000);
     assert.equal(pcm.length,result.bytes);
     assert.deepEqual(faults,[]);
     writeFileSync(out+id+'-'+mode+'.wav',pcm);
     writeFileSync(out+id+'-'+mode+'.json',JSON.stringify(result));
     console.log(id,mode,result.seconds,result.frames,result.bytes);
   }
   await page.close();
 }));
}finally{await browser?.close();server.kill()}
