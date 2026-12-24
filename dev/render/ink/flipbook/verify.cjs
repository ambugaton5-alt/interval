'use strict';
const {chromium}=require('playwright');
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {createHash}=require('node:crypto');
const work=process.env.INK_WORK;
const {duration,events}=require('./sound/score.json');
const restrained=process.argv.includes('--restrained');

// Measure the dark centre of each fresh stroke between frets 7 and 8.
// This avoids the marker faces, wires and lighter trailing impressions.
async function compareTravel(reference){
  const sharp=require('sharp');
  const folder=d=>path.join(d,'light');
  const data=(d,name)=>JSON.parse(fs.readFileSync(path.join(folder(d),name+'.json')));
  const plate=data(work,'plate'),before=data(reference,'plate');
  assert.equal(plate.travel,.8);
  for(const key of ['dims','strings','frets','marks'])assert.deepEqual(plate[key],before[key]);
  assert.deepEqual(data(work,'light-log'),data(reference,'light-log'));
  const scale=plate.dims[2];
  for(let m=0;m<3;m++){
    const deltas=[];
    for(const e of events){
      const f=Math.round(e.at*12),string=plate.strings[6-e.string];
      // Leave the outer bass edge open for the widest brush hairs. Sample
      // clear of the 8 below it, or that printed number biases the centre.
      const box={left:Math.round(852*scale)-12,top:Math.round(string.y*scale)-103,
        width:25,height:e.string===6?239:206};
      const mean=async(dir,n)=>{
        const b=await sharp(path.join(folder(dir),m+'-'+n+'.jpg')).extract(box).greyscale().raw().toBuffer();
        let mass=0,moment=0;
        for(let i=0;i<b.length;i++){
          const a=Math.max(0,115-b[i]);
          mass+=a;moment+=a*Math.floor(i/box.width);
        }
        assert(mass>0);
        return moment/mass;
      };
      const [a,b,c,d]=await Promise.all([mean(reference,f),mean(reference,0),mean(work,f),mean(work,0)]);
      deltas.push([a-b,c-d]);
    }
    const ratio=deltas.reduce((s,[x,y])=>s+x*y,0)/deltas.reduce((s,[x])=>s+x*x,0);
    const error=Math.max(...deltas.map(([x,y])=>Math.abs(y-plate.travel*x)));
    console.log('Ink',m,'attacks',deltas.length,'low G',deltas[0],'ratio',ratio,'max pixel error',error);
    assert(Math.abs(ratio-plate.travel)<.01&&error<2.5);
  }
}
async function main(){
  if(restrained&&process.env.INK_REFERENCE){
    await compareTravel(process.env.INK_REFERENCE);
    if(process.argv.includes('--plates-only'))return;
  }
  const file=path.join(__dirname,restrained?'Ink-in-motion-80.mp4':'Ink-in-motion.mp4'),b=fs.readFileSync(file);
  assert(b.indexOf('moov')<b.indexOf('mdat')&&b.indexOf('avc1')>0&&b.indexOf('mp4a')>0);
  const browser=await chromium.launch({channel:'chrome',args:['--mute-audio']});
  try{
    const p=await browser.newPage({viewport:{width:360,height:640},isMobile:true});
    console.log('sha256',createHash('sha256').update(b).digest('hex'));
    await p.setContent('<video playsinline muted preload="auto"></video>');
    const meta=await p.evaluate(async b64=>{
      const v=document.querySelector('video'),bytes=Uint8Array.from(atob(b64),x=>x.charCodeAt(0));
      v.src=URL.createObjectURL(new Blob([bytes],{type:'video/mp4'}));
      await new Promise((ok,fail)=>{v.onloadeddata=ok;v.onerror=()=>fail(Error('No decode'))});
      v.pause();v.controls=false;
      const ctx=new OfflineAudioContext(2,48000,48000);
      const audio=await ctx.decodeAudioData(bytes.buffer);
      const samples=audio.getChannelData(0);
      const stats=[];
      for(let start=0;start<42;start+=10.5){
        const s=samples.subarray(start*48000,(start+10.5)*48000);
        let peak=0,release=0;
        for(let i=0;i<s.length;i++){
          peak=Math.max(peak,Math.abs(s[i]));
          if(i>10.1*48000)release=Math.max(release,Math.abs(s[i]));
        }
        stats.push({peak,release,first:s.findIndex(y=>Math.abs(y)>.01)/48000});
      }
      return {width:v.videoWidth,height:v.videoHeight,time:v.duration,rate:audio.sampleRate,channels:audio.numberOfChannels,audio:audio.duration,stats};
    },b.toString('base64'));
    console.log('Chrome',browser.version(),'bytes',b.length,meta);
    assert.equal(meta.width,1080);assert.equal(meta.height,1920);
    assert(Math.abs(meta.time-duration*4)<.01&&Math.abs(meta.audio-meta.time)<.06);
    assert(meta.channels===2&&meta.stats.every(s=>s.peak>.5&&s.peak<1&&s.release<.005&&Math.abs(s.first-.35)<.045));
    for(const t of [.36,.45,10.86,17.6,21.36,22.7,25.2,28.1,31.86,38.6,41.94]){
      const frame=await p.evaluate(async t=>{
        const v=document.querySelector('video');
        await new Promise(resolve=>{v.onseeked=resolve;v.currentTime=t});
        const c=document.createElement('canvas');c.width=1080;c.height=1920;
        c.getContext('2d').drawImage(v,0,0);
        return c.toDataURL().split(',')[1];
      },t);
      await require('sharp')(Buffer.from(frame,'base64')).resize(360,640).toFile(path.join(work,'decode-'+t+'.png'));
    }
    console.log('11 phone frames decoded');
  }finally{await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1});
