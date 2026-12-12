// Run from the repository root. Chrome's Studio graph, isolated from player data.
import {createRequire} from 'node:module';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {acousticStudy} from './studies.mjs';
import {performance,coverage,frames} from './plan.mjs';

const require=createRequire(import.meta.url);
const {chromium}=require('playwright');
// The solo voice used a second, hidden pan before the channel strip. Test a
// centered source in this disposable graph, keeping the existing bus intact.
const source=require('../tools/sound_trace.cjs').engine();
const pan='dbl ? -0.72 : -0.28';
assert.equal(source.split(pan).length,2);
const engineSource=source.replace(pan,'dbl ? -0.72 : 0');
const sr=48000, offset=256;
const plans=[false,false,true].map((ending,cycle)=>performance(acousticStudy({ending}),{cycle,sr}));
const bank=require('../../inst/acoustic-hd.json');
const selections=plans.map(plan=>coverage(plan,{gtr:bank}));
assert.ok(selections.every(s=>s.ready));
const schedule=frames(plans,sr,offset);
const server=spawn(process.execPath,['dev/tools/serve.mjs','0'],{windowsHide:true});
let browser;
try {
  const [msg]=await once(server.stdout,'data');
  const base=String(msg).match(/http:\/\/127\.0\.0\.1:\d+\//)[0];
  browser=await chromium.launch({channel:'chrome'});
  const page=await browser.newPage({serviceWorkers:'block'});
  await page.addInitScript(()=>{
    localStorage.setItem('interval.tour.v1','done');
    localStorage.setItem('interval.quality.audio','studio');
  });
  await page.goto(base+'#/jam',{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>window.IVJam?.snapshot()?.song);
  await page.evaluate(async tempo=>{
    const B=IntervalBand;
    const band=B.defaultBand('folk');
    for (const k of Object.keys(band)) band[k].on=k==='gtr';
    Object.assign(band.gtr,{on:true,voice:'acoustic',part:'strum',pan:0,vol:.78,rev:.16});
    await B.ensureSounds(band,30000,null,{offline:true});
    B.transport.configure({band,tempo,style:'folk',room:.24,reverb:'room',clickVol:0});
  },acousticStudy().tempo);
  await page.waitForFunction(()=>IntervalBand.instHd.acoustic==='ready',null,{timeout:60000});
  const prep=fs.readFileSync(new URL('./recordings.mjs',import.meta.url),'utf8');
  const evidence=await page.evaluate(async ({schedule,sr,plans,offset,choices,prep,engineSource})=>{
    const T=IntervalBand.transport;
    const acoustic=await T.instLog.find(x=>x.id==='acoustic').make();
    if (acoustic.sr!==sr || acoustic.zones.length!==375) throw Error('Missing Studio recordings');
    const attacks=schedule.list.filter(e=>e.k==='pluck');
    for(const [i,e] of attacks.entries()) {
      const z=acoustic.zones[choices[i]];
      if(z.str!==e.s || z.root!==e.n || !(z.vlo<=e.lv && e.lv<z.vhi)) throw Error('Unexpected take');
    }
    const url=URL.createObjectURL(new Blob([prep],{type:'text/javascript'}));
    const {prepareAttacks}=await import(url);
    URL.revokeObjectURL(url);
    const treated=prepareAttacks(acoustic,choices);
    const exporter=await import('/studio-export.js');
    const room={mod:await import('/studio-room.js'),type:'room',amount:.24};
    const result=await exporter.render({engineSource,config:T.pendingConfig,
      zones:[acoustic],events:schedule.list,frames:Math.ceil(schedule.end/128)*128,sr,room,
      wavBlob:(l,r)=>[l,r]});
    if(!result?.room || result.amp) throw Error('Wrong acoustic route');
    const channels=result.blob;
    const starts=plans.map((_,i)=>offset+plans.slice(0,i).reduce((n,p)=>n+Math.round(p.length*sr),0));
    // Pass 2 has a real preceding chord and untouched room tails. Pass 3 ends on C.
    const clips={loop:[starts[1],starts[2]],study:[starts[2],schedule.end]};
    let peak=0;
    for(const x of channels) for(const v of x) peak=Math.max(peak,Math.abs(v));
    if(!(peak>.01 && peak<1)) throw Error('Invalid peak '+peak);
    // Keep the same playback gain as the first study when the strums get lighter.
    const gain=Math.min(.82/peak,2.246025851966521);
    window.files={};
    const stats={};
    for(const [name,[a,b]] of Object.entries(clips)) {
      const n=b-a,buf=new ArrayBuffer(44+4*n),d=new DataView(buf);
      const label=(k,s)=>[...s].forEach((c,i)=>d.setUint8(k+i,c.charCodeAt(0)));
      const u32=(k,v)=>d.setUint32(k,v,true),u16=(k,v)=>d.setUint16(k,v,true);
      label(0,'RIFF'); u32(4,36+n*4); label(8,'WAVEfmt '); u32(16,16);
      u16(20,1); u16(22,2); u32(24,sr); u32(28,sr*4); u16(32,4); u16(34,16);
      label(36,'data'); u32(40,n*4);
      let energy=0,seam=0,tail=0;
      for(const [c,x] of channels.entries()) {
        seam=Math.max(seam,Math.abs(x[b-1]-x[a])*gain);
        for(let i=0;i<n;i++) {
          const y=x[i+a]*gain;
          d.setInt16(44+4*i+2*c,Math.round(y*32767),true);
          energy+=y*y;
          if (i>=n-sr/4) tail=Math.max(tail,Math.abs(y));
        }
      }
      stats[name]={frames:n,rmsDb:10*Math.log10(energy/(2*n)),seam,tail};
      files[name]=new Blob([buf],{type:'audio/wav'});
    }
    return {peak,gain,stats,treated};
  },{schedule,sr,plans,offset,prep,engineSource,choices:selections.flatMap(x=>x.notes.map(n=>n.zone))});
  console.log(evidence);
  assert.ok(evidence.stats.loop.seam<.02 && evidence.stats.study.tail<.001);
  const out=fs.mkdtempSync('dev/project/audit/rig-listening/acoustic-');
  for(const name of ['loop','study']) {
    const encoded=await page.evaluate(name=>new Promise((resolve,reject)=>{
      const reader=new FileReader();
      reader.onload=()=>resolve(reader.result.split(',')[1]);
      reader.onerror=reject;
      reader.readAsDataURL(files[name]);
    }),name);
    const wav=Buffer.from(encoded,'base64');
    assert.equal(wav.length,44+4*evidence.stats[name].frames);
    fs.writeFileSync(out+'/'+name+'.wav',wav);
  }
  fs.writeFileSync(out+'/evidence.json',JSON.stringify({sr,...evidence,plans,selections},null,2));
  console.log(out);
} finally { await browser?.close(); server.kill(); }
