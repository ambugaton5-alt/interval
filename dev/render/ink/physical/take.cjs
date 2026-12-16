// One scripted passage on the actual Map view. Record only the light from
// Interval's own canvas and the music synthesized by this disposable page.
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {root,serve,snapshot}=require('../../truth/set-1121/jam/build.cjs');
const app=process.env.INK_DIR||root,dir=process.env.INK_SHOTS;
assert(dir,'Use a fresh INK_SHOTS directory');
const viewport={width:1366,height:768},route='#/fretboard/shapes?box=all&seams=map';
// A over silent E, then F, G and A on the two thinnest strings.
const notes=['5:5','4:6','5:3','5:5'];
const start=[400,3400,3990,4580];
const report={app:snapshot(app,['index.html','optics/folio.js']),viewport,route,notes,start};
async function take(){
  fs.mkdirSync(dir,{recursive:true});
  const server=await serve(app);
  let browser;
  try{
    browser=await chromium.launch({channel:'chrome',args:['--mute-audio']});
    const page=await browser.newPage({viewport,screen:viewport,deviceScaleFactor:1,serviceWorkers:'block'});
    await page.addInitScript(()=>{
      localStorage.setItem('interval.tour.v1','done');
      localStorage.setItem('interval.prefs.v1',JSON.stringify({theme:'dark',labels:'notes'}));
      localStorage.setItem('interval.quality.visual','high');
    });
    await page.goto(server.url+'index.html'+route,{waitUntil:'domcontentloaded'});
    await page.waitForFunction(()=>window.porcelain?.mode==='path-traced'&&porcelain.spp===256&&
      porcelain.count===84&&!porcelain.active.length&&!porcelain.board.inkMotion,null,{timeout:145000});
    const points=report.points=await page.evaluate(notes=>{
      const s=porcelain.board,b=s.under.getBoundingClientRect(),z=IntervalScale.z();
      return notes.map(id=>{
        const k=s.marks.find(k=>k.id===id);
        return {id,x:(b.left+k.x)*z,y:(b.top+k.y)*z,label:k.lab.textContent,split:!!k.splitInk};
      });
    },notes);
    console.log(points);
    const press=async({x,y})=>{
      await page.mouse.move(x,y);await page.mouse.down();
      await page.waitForTimeout(170);await page.mouse.up();
    };
    await press(points[0]);await page.mouse.move(1,1);
    await page.waitForFunction(()=>IntervalBand.primeVoice()&&IntervalBand.transport.outputGate&&
      IntervalBand.transport.ctx.state==='running'&&!porcelain.active.length);
    await page.waitForTimeout(900);
    const recording=await page.evaluate(()=>{
      const s=porcelain.board,c=s.under.nextElementSibling;
      const tile=document.createElement('canvas');
      tile.width=640;tile.height=416;
      const g=tile.getContext('2d',{alpha:false});
      const a=s.marks.find(m=>m.id==='5:5');
      const x=Math.round(c.width*a.x/s.W-320),y=Math.max(0,Math.round(c.height*a.y/s.H-150));
      const draw=()=>g.drawImage(c,x,y,640,416,0,0,640,416);
      draw();
      const media=tile.captureStream(60);
      const {ctx,outputGate}=IntervalBand.transport;
      const bus=ctx.createMediaStreamDestination();
      outputGate.connect(bus);
      media.addTrack(bus.stream.getAudioTracks()[0]);
      const chunks=[],samples=[];
      const recorder=new MediaRecorder(media,{mimeType:'video/webm;codecs=vp9,opus',videoBitsPerSecond:12000000,audioBitsPerSecond:192000});
      recorder.ondataavailable=e=>chunks.push(e.data);
      let ticket;
      const epoch=performance.now();
      function frame(){
        draw();
        const t=porcelain;
        samples.push([Math.round(performance.now()-epoch),t.mode,t.spp,t.motionSpp,t.lamps.slice(),t.active.find(a=>a.id==='5:5')?.gain||0]);
        ticket=requestAnimationFrame(frame);
      }
      frame();recorder.start();
      window.finishPassage=()=>new Promise(resolve=>{
        recorder.onstop=async()=>{
          outputGate.disconnect(bus);
          for(const t of media.getTracks())t.stop();
          const bytes=new Uint8Array(await new Blob(chunks).arrayBuffer());
          let data='';
          for(let i=0;i<bytes.length;i+=8192)data+=String.fromCharCode(...bytes.subarray(i,i+8192));
          resolve({data:btoa(data),samples});
        };
        cancelAnimationFrame(ticket);recorder.stop();
      });
      return {x,y,source:[c.width,c.height],sr:ctx.sampleRate};
    });
    const epoch=performance.now();
    for(const [i,pt] of points.entries()){
      await page.waitForTimeout(Math.max(0,start[i]-(performance.now()-epoch)));
      await press(pt);
    }
    await page.mouse.move(2,2);
    await page.waitForFunction(()=>!porcelain.lamps.length&&!porcelain.active.length);
    await page.waitForTimeout(500);
    const {data,samples}=await page.evaluate(()=>finishPassage());
    const seen=samples.filter(a=>a[4].length);
    console.log('Samples',samples.length,'elapsed',samples.at(-1)[0],'ms',seen.length,'lit');
    assert(samples.every(a=>a[1]==='path-traced'&&a[2]===256));
    assert.equal(samples.at(-1)[4].length,0);
    assert(notes.every(id=>seen.some(a=>a[4].includes(id))));
    assert(samples.every(a=>!a[4].includes('4:5')),'E sounded');
    const envelope=samples.filter(a=>a[0]<start[1]).map(a=>a[5]);
    const peak=Math.max(...envelope);
    assert(peak>.4&&envelope.slice(envelope.indexOf(peak)).some(v=>v>0&&v<.15),'Missing A tail');
    report.envelope=samples.map(a=>[a[0],a[5]]);
    report.recording={...recording,duration:samples.at(-1)[0],frames:samples.length,active:seen.length,
      onset:notes.map((id,i)=>samples.find(a=>a[0]>=start[i]&&a[4].includes(id))?.[0])};
    assert(report.recording.onset.every(Boolean));
    fs.writeFileSync(path.join(dir,'passage.webm'),Buffer.from(data,'base64'),{flag:'wx'});
    fs.writeFileSync(path.join(dir,'passage.json'),JSON.stringify(report,null,2)+'\n',{flag:'wx'});
    console.log(report.recording);
  }finally{await browser?.close();server.close()}
}
take().catch(e=>{console.error(e);process.exitCode=1});
