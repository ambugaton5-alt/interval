// Record only this disposable page's WebGL canvas and Web Audio output.
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {serve,root,snapshot}=require('../../truth/set-1121/jam/build.cjs');
const app=process.env.INK_DIR||root,out=process.env.INK_SHOTS;
assert(out,'Choose a fresh INK_SHOTS directory');
const before=process.argv.includes('--before'),theme=process.argv.includes('--day')?'light':'dark';
const route='#/fretboard/shapes?box=all&seams=map',viewport={width:1366,height:768};
// CLI voicing standard 577555 --root Am. Map indices count upward from bass.
const ids=['0:5','1:7','2:7','3:5','4:5','5:5'],midi=[45,52,57,60,64,69];
const score=[
  [0,5,.62,.65],
  ...ids.map((_,i)=>[1.6+i*.46,i,1.75,.62]),
  [4.8,5,.21,.56],[5.03,5,.41,.65],
  ...ids.map((_,i)=>[6.1,i,1.85,.59])
];
const record={app:snapshot(app,['index.html','optics/folio.js']),viewport,route,theme,before,score,ids,midi};

async function capture({ids,midi,score,before,theme}){
  const t=porcelain,s=t.board,c=s.under.nextElementSibling,band=IntervalBand;
  const {ctx,outputGate}=band.transport,clock=band.clock;
  const tile=document.createElement('canvas'),w=tile.width=720,h=tile.height=640;
  const g=tile.getContext('2d',{alpha:false});
  const points=ids.map((id,i)=>{
    const k=s.marks.find(m=>m.id===id);
    if(s.pitchOf(id)!==midi[i])throw Error('Unexpected tuning');
    return [k.x*c.width/s.W,k.y*c.height/s.H,k.lab.textContent];
  });
  const x=Math.round((points[0][0]+points[1][0])/2-w/2);
  const y=Math.round((points[0][1]+points[5][1])/2-272);
  if(x<0||y<0||x+w>c.width||y+544>c.height)throw Error('Unexpected framing');
  for(const [family,file] of [['Book','folio-newsreader-normal-6e4f2958c3.woff2'],['Label','interval-sans-normal-4d357f0851.woff']])
    document.fonts.add(await new FontFace(family,'url(fonts/'+file+')').load());
  const dark=theme==='dark';
  g.fillStyle=dark?'#1b1b1c':'#f6efdf';g.fillRect(0,0,w,h);
  g.fillStyle=dark?'#efe4ce':'#332716';
  g.font='42px Book';g.fillText(before?'Before':'Light in motion',30,63);
  g.textAlign='right';g.font='20px Label';g.letterSpacing='2px';
  g.fillStyle=dark?'#deb77c':'#894f22';
  g.fillText('A MINOR    /    '+(dark?'NIGHT':'DAY'),w-28,56);
  const draw=()=>g.drawImage(c,x,y,w,544,0,96,w,544);
  draw();
  const media=tile.captureStream(60),bus=ctx.createMediaStreamDestination(),chunks=[];
  outputGate.connect(bus);media.addTrack(bus.stream.getAudioTracks()[0]);
  const rec=new MediaRecorder(media,{mimeType:'video/webm;codecs=vp9,opus',videoBitsPerSecond:16000000,audioBitsPerSecond:192000});
  rec.ondataavailable=e=>chunks.push(e.data);
  const done=new Promise((resolve,reject)=>{rec.onstop=resolve;rec.onerror=reject});
  const samples=[],events=[];
  const at=ctx.currentTime+.65,epoch=performance.now();
  rec.start();
  try{
    for(const [offset,str,dur,vel] of score){
      const time=at+offset;
      if(!band.noteAt(midi[str],time,{str,dur,vel,exact:true,releaseAt:time+dur}))throw Error('Guitar unavailable');
      events.push({time,str,dur,vel});
    }
    let n=0;
    do{
      await new Promise(requestAnimationFrame);
      const heard=clock.heardSec(),now=performance.now();
      while(n<events.length && events[n].time<=heard+.06){
        const {time,str,dur,vel}=events[n++];
        s.strike([ids[str]],{tap:true,amp:vel/.7,tau:.9,dur,starts:[now+(time-heard)*1000]});
      }
      if(t.mode!=='path-traced'||t.spp!==256)throw Error('Lost traced scene');
      draw();
      samples.push([now-epoch,heard-at,t.motionSpp,t.lamps.slice(),ids.map(id=>t.active.find(a=>a.id===id)?.gain||0)]);
      if(now-epoch>18000)throw Error('Audio clock stalled');
    }while(clock.heardSec()-at<11.6);
    rec.stop();await done;
  }finally{
    outputGate.disconnect(bus);for(const track of media.getTracks())track.stop();
  }
  const buffer=new Uint8Array(await new Blob(chunks).arrayBuffer());
  let data='';
  for(let i=0;i<buffer.length;i+=8192)data+=String.fromCharCode(...buffer.subarray(i,i+8192));
  return {data:btoa(data),samples,points,crop:[x,y,w,544],sr:ctx.sampleRate};
}

async function main(){
  fs.mkdirSync(out,{recursive:true});
  const server=await serve(app);
  let browser;
  try{
    browser=await chromium.launch({channel:'chrome',args:['--mute-audio']});
    const p=await browser.newPage({viewport,screen:viewport,deviceScaleFactor:1,serviceWorkers:'block'});
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    await p.addInitScript(theme=>{
      localStorage.setItem('interval.tour.v1','done');
      localStorage.setItem('interval.prefs.v1',JSON.stringify({theme,labels:'notes'}));
      localStorage.setItem('interval.quality.visual','high');
    },theme);
    await p.goto(server.url+'index.html'+route,{waitUntil:'domcontentloaded'});
    await p.waitForFunction(()=>window.porcelain?.mode==='path-traced'&&porcelain.spp===256&&
      porcelain.count===84&&!porcelain.active.length&&!porcelain.board.inkMotion,null,{timeout:145000});
    const [x,y]=await p.evaluate(()=>{
      const s=porcelain.board,k=s.marks.find(k=>k.id==='5:5'),b=s.under.getBoundingClientRect(),z=IntervalScale.z();
      return [(b.left+k.x)*z,(b.top+k.y)*z];
    });
    await p.mouse.click(x,y,{delay:130});await p.mouse.move(2,2);
    await p.waitForFunction(()=>IntervalBand.primeVoice()&&IntervalBand.transport.outputGate&&
      IntervalBand.clock.ctx.state==='running'&&!porcelain.active.length);
    await p.waitForTimeout(650);
    const {data,samples,...info}=await p.evaluate(capture,record);
    assert.deepEqual(errors,[]);
    assert(samples.every(a=>a[3].every(id=>ids.includes(id))));
    assert(samples.some(a=>a[3].length===6)&&!samples.at(-1)[3].length);
    assert(samples.filter(a=>a[1]<1.6).every(a=>!a[3].includes('4:5')));
    const gaps=samples.slice(1).map((a,i)=>a[0]-samples[i][0]).sort((a,b)=>a-b);
    const timing={frames:samples.length,p95:gaps[Math.floor(gaps.length*.95)],p99:gaps[Math.floor(gaps.length*.99)],max:gaps.at(-1)};
    const onset=score.map(([t,str])=>samples.find(a=>a[1]>=t&&a[4][str]>.35)?.[0]);
    assert(onset.every(Number.isFinite));
    console.log(theme,timing,info,onset);
    fs.writeFileSync(path.join(out,'passage.webm'),Buffer.from(data,'base64'),{flag:'wx'});
    fs.writeFileSync(path.join(out,'passage.json'),JSON.stringify({...record,chrome:browser.version(),...info,timing,onset,samples},
      (_,v)=>typeof v==='number'?+v.toFixed(5):v)+'\n',{flag:'wx'});
  }finally{await browser?.close();server.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1});
