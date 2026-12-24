// Inspect the displayed Map at native resolution and above the trace ceiling.
// Readback and the controlled event clock make this unsuitable for timing.
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {root,serve,snapshot}=require('../../../render/truth/set-1121/jam/build.cjs');
const {open,viewport}=require('../../../performance/pc/motion/trial.cjs');
const passage=require('../../../render/ink/response/passage.json');

function compare(events){
  const t=porcelain,s=t.board,c=s.under.nextElementSibling,gl=c.getContext('webgl2');
  const w=c.width,h=c.height,quiet=new Uint8Array(w*h*4),bytes=new Uint8Array(quiet.length);
  function read(out){
    gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,out);
    if(gl.getError()||t.mode!=='path-traced'||t.spp!==256)throw Error('Lost trace');
  }
  function delta(){
    read(bytes);
    let pixels=0,peak=0;
    for(let i=0;i<bytes.length;i+=4){
      const d=Math.max(Math.abs(quiet[i]-bytes[i]),Math.abs(quiet[i+1]-bytes[i+1]),
        Math.abs(quiet[i+2]-bytes[i+2]),Math.abs(quiet[i+3]-bytes[i+3]));
      if(d){pixels++;peak=Math.max(peak,d)}
    }
    return {pixels,peak};
  }
  // One native crop, fixed to the same piece through the whole sequence.
  const k=s.marks.find(m=>m.id==='0:3'),x=Math.round(k.x*w/s.W),y=Math.round(k.y*h/s.H);
  const sheet=document.createElement('canvas'),ctx=sheet.getContext('2d');
  const W=330,H=276;
  sheet.width=3*W;sheet.height=H;
  const crop=i=>ctx.drawImage(c,x-111,Math.min(y-188,h-H),W,H,i*W,0,W,H);
  const now=performance.now,origin=now.call(performance)+100;
  let frame=0;
  const clock={gen:1,sr:48000,nowFrame:()=>frame};
  const step=ms=>{
    frame=48*ms;
    performance.now=()=>origin+ms;
    Object.defineProperty(document.timeline,'currentTime',{configurable:true,value:12000+ms+.0001});
    cancelAnimationFrame(s.raf);s.raf=0;s.frame();
    cancelAnimationFrame(s.raf);s.raf=0;
  };
  try{
    for(const {s:lane,f,midi:n,at,end,velocity:v} of events){
      if(s.pitchOf(lane+':'+f)!==n)throw Error('Unexpected tuning');
      const voice={inst:'gtr',s:lane,scoreAttack:lane+1};
      IntervalNib.events(clock,[{...voice,k:'pluck',f:Math.round((at-events[0].at)*48000),v,n},
        {...voice,k:'damp',f:Math.round((end-events[0].at)*48000)}],
        {board:s.host,s:lane,f,dur:end-at});
    }
    // The inactive frame is the already converged board before the first contact.
    read(quiet);crop(0);
    step(20);crop(1);
    if(t.lamps.length!==1||t.lamps[0]!==k.id)throw Error('Wrong first strike');
    const attack=delta();
    for(const ms of [60,85,110,160,240,350])step(ms);
    if(t.lamps.length!==6||s.nibPoses?.size!==6)throw Error('Missing chord');
    const chord=delta();
    for(const ms of [750,1400,1750,1900,2400,3200,4300,6000])step(ms);
    if(t.active.length||s.nibPoses.size||s.drives.size||s.inkMotion)throw Error('Still moving');
    const release=delta();crop(2);
    return {canvas:[w,h],trace:t.traceSize,spp:t.spp,attack,chord,release,
      image:sheet.toDataURL().split(',')[1]};
  }finally{
    performance.now=now;delete document.timeline.currentTime;IntervalNib.stop(clock);
  }
}

async function main(){
  const dir=process.env.INK_DIR||root,out=process.env.INK_SHOTS;
  assert(out&&process.argv.includes('--wide'),'Set INK_SHOTS to a fresh directory and pass --wide');
  const theme=process.argv.includes('--day')?'light':'dark';
  fs.mkdirSync(out,{recursive:true});
  const server=await serve(dir);
  let browser;
  try{
    browser=await chromium.launch({channel:'chrome',args:['--mute-audio']});
    const {p,errors}=await open(browser,server);
    const report={app:snapshot(dir,['index.html','optics/folio.js']),theme,viewport,
      chrome:browser.version(),frames:[]};
    for(const zoom of [1,1.6]){
      if(zoom!==1){
        await p.evaluate(z=>porcelain.board.host.__udf.zoomBy(z),zoom);
        await p.waitForFunction(()=>{
          const t=porcelain,c=t.board.under.nextElementSibling;
          return c.width*c.height>6e6&&t.traceSize[0]<c.width&&t.spp===256&&!t.active.length;
        },null,{timeout:145000});
      }
      const {image,...data}=await p.evaluate(compare,passage.events.slice(-6));
      assert.equal(data.canvas[0]!==data.trace[0],zoom!==1);
      assert(data.attack.pixels&&data.chord.pixels);
      console.log(theme,zoom,data);
      report.frames.push({zoom,...data});
      fs.writeFileSync(path.join(out,theme+'-'+zoom+'.png'),Buffer.from(image,'base64'),{flag:'wx'});
    }
    assert.deepEqual(errors,[]);
    fs.writeFileSync(path.join(out,theme+'.json'),JSON.stringify(report,null,2)+'\n',{flag:'wx'});
  }finally{await browser?.close();server.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1});
