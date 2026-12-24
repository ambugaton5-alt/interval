// Build a self-contained draft from the local Studio bank. No network assets.
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {createRequire} from 'node:module';
import {pathToFileURL} from 'node:url';
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {editableStudy,chordChoices} from './studies.mjs';
import {performance,coverage} from './plan.mjs';

const require=createRequire(import.meta.url);
const {chromium}=require('playwright');
const bank=require('../../inst/acoustic-hd.json');
const spec=require('../../rooms/rooms.json').room;
const credit=`${bank.attribution}
Timing and string groups adapted from GuitarSet, 03_SS3-98-C_comp annotations, bars 1–3 and 13.
Q. Xi, R. Bittner, J. Pauwels, X. Ye and J. P. Bello. https://zenodo.org/records/3371780
Room impulse shaped from ${spec.name}. ${spec.attribution}. ${spec.source}
Both the annotations and room are CC BY 4.0 https://creativecommons.org/licenses/by/4.0/
`;
const selected=new Set();
for(const chord of chordChoices) for(const loopOnly of [false,true]) {
  const score=editableStudy({loopOnly,ending:!loopOnly,chords:Array(4).fill(chord)});
  const c=coverage(performance(score),{gtr:bank});
  assert.ok(c.ready);
  c.notes.forEach(n=>selected.add(n.zone));
}
const server=spawn(process.execPath,['dev/tools/serve.mjs','0'],{windowsHide:true});
let browser;
try {
  const [msg]=await once(server.stdout,'data');
  const base=String(msg).match(/http:\/\/127\.0\.0\.1:\d+\//)[0];
  browser=await chromium.launch({channel:'chrome'});
  const page=await browser.newPage({serviceWorkers:'block'});
  page.on('pageerror',e=>console.error(e.message));
  await page.goto(base+'rooms/rooms.json');
  const pack=await page.evaluate(async ({zones,spec,parts,mark})=>{
    const encode=arr=>{
      const u=new Uint8Array(arr.buffer,arr.byteOffset,arr.byteLength);
      let s='';
      for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode(...u.subarray(i,i+8192));
      return btoa(s);
    };
    const ctx=new OfflineAudioContext(1,1,48000);
    const decode=async path=>ctx.decodeAudioData(await (await fetch(path)).arrayBuffer());
    const raw=await decode('/rooms/'+spec.file);
    const {shape}=await import('/studio-room.js');
    const ir=shape([0,1,2,3].map(i=>raw.getChannelData(i)),48000,spec,.24);
    const notes=[];
    for(const part of new Set(zones.map(z=>z.part))){
      const x=(await decode('/inst/'+parts[part].file)).getChannelData(0);
      let peak=0;
      for(let i=0;i<mark+2048;i++)if(Math.abs(x[i])>Math.abs(x[peak]))peak=i;
      if(Math.abs(x[peak])<.1)throw Error('Missing alignment marker');
      for(const z of zones.filter(n=>n.part===part)){
        const start=z.start+peak-mark;
        const data=x.subarray(start,start+z.len);
        if(data.length!==z.len)throw Error('Truncated recording');
        notes.push({...z,audio:encode(Int16Array.from(data,v=>Math.max(-32768,Math.min(32767,Math.round(v*32767)))))});
      }
    }
    return {notes,room:{n:ir.n,channels:ir.ch.map(encode)}};
  },{zones:[...selected].map(i=>bank.zones[i]),spec,parts:bank.parts,mark:bank.mark});
  const out=fs.mkdtempSync('dev/project/audit/rig-listening/acoustic-');
  const read=name=>fs.readFileSync(new URL(name,import.meta.url),'utf8');
  const modules=['studies','plan','acoustic'].map(m=>read('./'+m+'.mjs')).join('\n');
  const html=read('./player.html').replace('/* MODULES */',()=>modules)
    .replace('/* DATA */',()=>JSON.stringify({...pack,credit}).replaceAll('<','\\u003c'));
  fs.writeFileSync(out+'/play.html',html);
  fs.writeFileSync(out+'/CREDITS.txt',credit);
  console.log(out);
  await page.goto(pathToFileURL(out+'/play.html').href);
  await page.waitForFunction(()=>window.study);
  const report=await page.evaluate(async()=>{
    const stats={};
    for(const key of ['study','loop']){
      const {clip,stats:s}=await window.study.render({ending:key==='study'});
      stats[key]=s;
      const n=clip.length, data=new ArrayBuffer(44+6*n), d=new DataView(data);
      const tag=(i,v)=>[...v].forEach((c,k)=>d.setUint8(i+k,c.charCodeAt(0)));
      const u16=(i,v)=>d.setUint16(i,v,true),u32=(i,v)=>d.setUint32(i,v,true);
      tag(0,'RIFF');u32(4,36+6*n);tag(8,'WAVEfmt ');u32(16,16);u16(20,1);u16(22,2);
      u32(24,48000);u32(28,288000);u16(32,6);u16(34,24);tag(36,'data');u32(40,6*n);
      for(let c=0;c<2;c++){
        const x=clip.getChannelData(c);
        for(let i=0;i<n;i++){
          const v=Math.round(x[i]*8388607), k=44+i*6+c*3;
          d.setUint16(k,v,true);d.setUint8(k+2,v>>16);
        }
      }
      window[key+'Wav']=new Blob([data]);
    }
    return {stats,notes:window.study.notes};
  });
  console.log(report.stats);
  assert.ok(report.stats.loop.seam<.02 && report.stats.study.tail<.001);
  for(const key of ['loop','study']){
    const bytes=await page.evaluate(k=>new Promise((resolve,reject)=>{
      const f=new FileReader();
      f.onload=()=>resolve(f.result.split(',')[1]);f.onerror=reject;
      f.readAsDataURL(window[k+'Wav']);
    }),key);
    const wav=Buffer.from(bytes,'base64');
    assert.equal(wav.length,44+6*report.stats[key].frames);
    fs.writeFileSync(out+'/'+key+'.wav',wav);
  }
  await page.setViewportSize({width:360,height:720});
  await page.click('#play');
  const ready=()=>page.waitForFunction(()=>document.querySelector('#status').textContent.startsWith('Playing'));
  await ready();
  await page.locator('#chords select').first().selectOption('Dm7');
  await page.focus('#tempo');await page.keyboard.press('End');
  await ready();
  assert.match(await page.textContent('#status'),/Dm7/);
  assert.equal(await page.inputValue('#tempo'),'144');
  assert.ok(await page.evaluate(()=>document.body.scrollWidth<=innerWidth));
  await page.click('#reset');await ready();
  await page.click('#play');
  assert.equal(await page.textContent('#status'),'Ready');
  fs.writeFileSync(out+'/evidence.json',JSON.stringify({...report,score:editableStudy()},null,2));
  console.log('Playback, chord change, tempo, reset and stop passed');
} finally {await browser?.close();server.kill();}
