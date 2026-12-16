'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {gzipSync}=require('node:zlib');
const sharp=require('sharp');
const {build,root,run,open,bar,settle,modes,metrics}=require('./session.cjs');
const {hash,snapshot}=require('../jam/build.cjs');
const times=[-1,18,42,68,100,135,180,235,320,440,640,900,1250,1500,1730,1940,6500];
async function sound(p,out){
  const data=await p.evaluate(async()=>{
    const b=IntervalBand,r=await b.renderSong(b.songs[b.songId],{tempo:120},()=>{});
    const url=await new Promise((resolve,reject)=>{
      const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=reject;reader.readAsDataURL(r.blob);
    });
    return {amp:r.amped,room:r.room,base64:url.split(',')[1],tempo:r.song.tempo,seed:r.song.seed};
  });
  const wav=Buffer.from(data.base64,'base64');delete data.base64;
  assert.equal(wav.toString('ascii',0,4),'RIFF');
  assert(wav.length>100000);
  fs.writeFileSync(path.join(out,'studio.wav'),wav);
  return {...data,bytes:wav.length,hash:hash(wav)};
}
// Freeze only the emitted note envelopes. Each chord is obtained through
// the actual chart key. Measured attack offsets survive the paused clock.
async function prepare(p,i){
  const {attacks}=await bar(p,i);
  if(attacks.length!==1)console.log('Chart notifications',attacks.length);
  assert(attacks.length && attacks.every(a=>a.map(h=>h.midi).join()===attacks[0].map(h=>h.midi).join()),'chart audition');
  await p.evaluate(async()=>{
    const b=document.querySelector('.iv-jam').__jam.board;
    b.zoomBy(b.fitFw({from:2,to:6})/b.fw);
    b.scroller.scrollTo({left:0,behavior:'instant'});
    await document.fonts.ready;
  });
  await settle(p);
  const events=await p.evaluate(async hits=>{
    const s=study.board;
    const events=hits.map(({id,midi,at})=>({id,midi,ms:Math.round(at-hits[0].at),amp:s.amp.get(id),tau:s.tau.get(id)}));
    if(events.some(e=>!e.amp || !e.tau))throw Error('Expired attack '+JSON.stringify(events));
    study.resume=s.lights;
    s.lights=function(){return study.resume.call(this,study.time)};
    s.hand=s.hov=null;
    s.t0.clear();s.amp.clear();s.tOff.clear();s.tau.clear();s.tapIds.clear();
    study.time=-1;
    study.events=events;
    s.valid=null;s.schedule(true);
    for(let i=0;i<4;i++)await new Promise(requestAnimationFrame);
    return events;
  },attacks.at(-1));
  events[0].notifications=attacks.length;
  return events;
}
async function sample(ms){
  const s=study.board;
  if(ms===18)for(const e of study.events){
    s.t0.set(e.id,e.ms);s.amp.set(e.id,e.amp);s.tau.set(e.id,e.tau);s.tapIds.add(e.id);
  }
  study.time=ms;
  if(ms===1500)for(const e of study.events)s.tOff.set(e.id,ms);
  study.frames.length=0;
  s.valid=null;s.schedule(false);
  for(let i=0;i<2;i++)await new Promise(requestAnimationFrame);
  const frame=study.frames.at(-1);
  if(!frame)throw Error('Missing draw '+ms);
  return {ms,...frame};
}
async function capture(p,mode,theme,name,out){
  if(mode==='write'){
    await p.click('[data-k="jam-mode:write"]');
    await settle(p);
  }
  const bars=[];
  for(let i=0;i<4;i++){
    const events=await prepare(p,i);
    const scene=await p.evaluate(metrics);
    assert.deepEqual(scene.buttons.map(b=>b[1].split('\n')[0]),['C','F','Fm','C']);
    assert.deepEqual(scene.quality,['high','studio']);
    if(name!=='production'){
      assert.equal(scene.stats.state,'ready');
      assert(scene.ink>0 && scene.marks.some(m=>m[7]));
    }
    if(mode==='write')assert.equal(scene.camera.spacing,22);
    const [,rail,neck]=[null,scene.css[0][1],scene.css[2][1]];
    const y=Math.floor(rail[1])-2;
    const clip={x:0,y,width:412,height:Math.ceil(neck[1]+neck[3]-y+12)};
    const frames=[];
    for(const ms of times){
      const f=await p.evaluate(sample,ms);
      const raw=await p.screenshot({clip});
      const file=[name,mode,theme,i,ms].join('-')+'.webp';
      const bytes=await sharp(raw).webp({quality:98,smartSubsample:true,effort:2}).toBuffer();
      fs.writeFileSync(path.join(out,file),bytes);
      if(ms===180){
        assert(f.faces.some(a=>a[1]>.1 && a[2]>0));
        if(name!=='production')assert(f.faces.every(([id])=>f.painted?.includes(id)),'Lost face '+file);
      }
      if(ms===6500)assert.equal(f.faces.length,0);
      frames.push({...f,file,source:hash(raw),hash:hash(bytes),bytes:bytes.length});
    }
    await p.evaluate(()=>{study.board.lights=study.resume;study.board.tapIds.clear()});
    const row={i,events,scene,clip,frames,exactReturn:frames[0].source===frames.at(-1).source};
    console.log(name,mode,theme,i,events.map(e=>e.midi).join(','),row.exactReturn);
    bars.push(row);
  }
  assert.deepEqual(bars[1].events.map(e=>e.midi===57?56:e.midi),bars[2].events.map(e=>e.midi));
  assert.deepEqual(p.issues,[]);
  return bars;
}
async function main(){
  const given=process.argv[2],out=path.resolve(__dirname,process.argv[3]||'comparison');
  const built=given?require(path.resolve(given,'proof.json')):build();
  assert(!built.baseline && built.bytes.optional===76562,'Capture requires the full, matched Jam control');
  const {dir,...manifest}=built;
  assert.deepEqual(snapshot(root,Object.keys(built.original)),built.original,'Production moved');
  fs.mkdirSync(out);
  const sum=dir=>['index.html','folio-lit.js','gesture.js','fb.js','fb-export.js','fb-calliper.js']
    .map(file=>fs.readFileSync(path.join(dir,file))).map(b=>[b.length,gzipSync(b,{level:9}).length])
    .reduce(([a,b],[x,y])=>[a+x,b+y],[0,0]);
  const [a,b]=sum(root),[x,y]=sum(dir);
  manifest.transfer={raw:x-a,compressed:y-b,optional:manifest.bytes.optional,combined:x-a+manifest.bytes.optional};
  manifest.seed=21;manifest.tempo=120;manifest.times=times;manifest.modes=modes;
  manifest.light=require('../../../../src/folio/page-light.json');
  manifest.bake=require('./assets/manifest.json').version;
  manifest.scenes={};
  const save=()=>fs.writeFileSync(path.join(out,'manifest.json'),JSON.stringify(manifest,null,2));
  save();
  // No study code is loaded into the production session.
  for(const [name,q] of Object.entries(modes))await run(name==='production'?root:dir,async(browser,base)=>{
    manifest.chrome=browser.version();
    for(const theme of ['light','dark']){
      const p=await open(browser,base,theme,q,{size:[412,749]});
      if(!manifest.sound){manifest.sound=await sound(p,out);save()}
      for(const mode of ['play','write']){
        const key=[name,mode,theme].join('-');
        manifest.scenes[key]=await capture(p,mode,theme,name,out);
        save();
      }
      await p.close();
    }
  });
  const tracks={};
  for(const [key,bars] of Object.entries(manifest.scenes)){
    tracks[key]=bars.map(b=>b.frames.map(f=>({ms:f.ms,file:f.file})));
  }
  fs.writeFileSync(path.join(out,'tracks.js'),'window.tracks='+JSON.stringify(tracks)+';\n');
}
if(require.main===module)main().catch(e=>{console.error(e);process.exitCode=1});
module.exports={capture,sample,prepare,sound};
