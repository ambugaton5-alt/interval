'use strict';
// Keep one musical instant fixed while the driver reports the desktop
// shader ready. No change to shader sources, lamp intensities or geometry.
const {chromium}=require('playwright');
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {root,snapshot,serve}=require('../render/truth/set-1121/jam/build.cjs');
const {events}=require('../render/ink/response/passage.json');
const dir=process.env.INK_DIR||root,out=process.env.INK_SHOTS;
const route='index.html#/fretboard/shapes?box=all&seams=map';
const viewport={width:1366,height:768};

function boot(theme){
  localStorage.setItem('interval.tour.v1','done');
  localStorage.setItem('interval.prefs.v1',JSON.stringify({theme,labels:'notes'}));
  localStorage.setItem('interval.quality.visual','high');
  const proto=WebGL2RenderingContext.prototype,query=proto.getProgramParameter;
  window.handoff={gate:true};
  proto.getProgramParameter=function(program,field){
    const answer=query.call(this,program,field);
    if(field===0x91B1&&this.canvas.matches('.pc-porcelain')&&window.porcelain?.ready&&handoff.gate){
      handoff.polling=true;
      if(answer)handoff.waiting=true;
      return false; // KHR_parallel_shader_compile.COMPLETION_STATUS_KHR
    }
    return answer;
  };
}
async function play({event,save}){
  const t=porcelain,s=t.board,c=s.under.nextElementSibling,gl=c.getContext('webgl2');
  const next=()=>new Promise(requestAnimationFrame);
  const {s:lane,midi:n,f,velocity:v,end,at}=event,id=lane+':'+f;
  const check=(ok,reason)=>{if(!ok)throw Error(reason)};
  const marks=[id,'1:3','0:5'].map(id=>s.marks.find(k=>k.id===id));
  const sx=c.width/s.W,sy=c.height/s.H;
  const x=Math.floor(sx*(marks[0].x-2*marks[0].M)),y=Math.floor(sy*(marks[1].y-2*marks[1].M));
  const w=Math.ceil(sx*(marks[2].x+2*marks[2].M))-x,h=c.height-y;
  const bytes=new Uint8Array(w*h*4),images={},rows=[];
  const zones=marks.map(k=>{
    const indices=[];
    for(let i=0;i<w*h;i++){
      const d=Math.hypot((x+i%w+.5)/sx-k.x,(c.height-Math.floor(i/w)-.5)/sy-k.y)/k.M;
      if(d>.53&&d<.78)indices.push(4*i);
    }
    return indices;
  });
  const origin=performance.now()+120,now=performance.now,frame=s.frame;
  let ms=0;
  const clock={gen:1,sr:48000,nowFrame:()=>48*ms};
  function capture(label){
    check(t.ready&&t.board===s&&c.isConnected&&!t.traceError&&!t.error,'Lost scene');
    gl.readPixels(x,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,bytes);
    check(!gl.getError(),'Readback failed');
    const Y=zones.map(zone=>{
      const sum=zone.reduce((v,i)=>v+.2126*bytes[i]+.7152*bytes[i+1]+.0722*bytes[i+2],0);
      return +(sum/zone.length).toFixed(2);
    });
    const row={label,ms,mode:t.mode,spp:t.spp,Y,weight:t.traceWeight||0,active:t.active.slice(),lamps:t.lamps.slice()};
    rows.push(row);
    if(save&&label!=='ramp'){
      const crop=document.createElement('canvas');crop.width=w;crop.height=h;
      crop.getContext('2d').drawImage(c,x,y,w,h,0,0,w,h);
      images[label]=crop.toDataURL().split(',')[1];
    }
    return row;
  }
  s.frame=function(){
    performance.now=()=>origin+ms;
    Object.defineProperty(document.timeline,'currentTime',{configurable:true,value:12000+ms+.0001});
    try{frame.call(s)}finally{performance.now=now;delete document.timeline.currentTime}
  };
  function step(time){
    ms=time;
    cancelAnimationFrame(s.raf);
    s.frame();
  }
  function strike(scoreAttack,offset){
    const voice={inst:'gtr',s:lane,scoreAttack};
    IntervalNib.events(clock,[{...voice,k:'pluck',n,v,f:offset},
      {...voice,k:'damp',f:offset+Math.round((end-at)*clock.sr)}],{board:s.host,s:lane,f,dur:end-at});
  }
  function film(){
    const rgba=new Uint8Array(c.width*c.height*4);
    gl.readPixels(0,0,c.width,c.height,gl.RGBA,gl.UNSIGNED_BYTE,rgba);
    check(!gl.getError(),'Film readback failed');
    return rgba;
  }
  try{
    check(s.pitchOf(id)===n&&n===43,'Wrong tuning');
    capture('rest');
    strike(1,0);
    step(15);
    step(42);
    const drive=s.drives.get(id),pose=s.nibPoses.get(lane);
    check(drive&&pose,'No accepted contact');
    check(!handoff.polling,'Link began before playback');
    handoff.started=true;
    const start=performance.now();
    while(!handoff.waiting){
      check(handoff.polling||performance.now()-start<10000,'Playback prevented shader startup');
      check(!t.traceError&&performance.now()-start<145000,'No live link '+t.traceError);
      await next();
    }
    capture('prepared');
    const first=bytes.slice();
    handoff.gate=false;
    const until=performance.now()+35000;
    let waiting=0;
    while(t.mode!=='path-traced'){
      check(!t.traceError&&performance.now()<until,'No live trace '+t.traceError);
      if(t.traceSize){
        check(t.spp===0&&t.mode==='precomputed'&&t.lamps[0]===id,'Incomplete trace exposed');
        gl.readPixels(x,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,bytes);
        check(!gl.getError()&&bytes.every((v,i)=>v===first[i]),'Partial strip on a held pose');
        waiting++;
      }
      await next();
    }
    check(waiting,'First exposure ran as a single pass');
    capture('handoff');
    check(s.drives.get(id)===drive&&s.nibPoses.get(lane)===pose,'Attack restarted');
    for(let i=1;i<=13;i++){
      step(42+16*i);
      capture(i===1?'held':i===13?'traced':'ramp');
      if(ms<83)check(s.nibPoses.get(lane)===pose,'Ink updated within exposure');
      if(ms>83)check(s.nibPoses.get(lane)!==pose,'Missing next drawing');
    }
    step(500);
    capture('decay');
    step(1200);
    step(4000);
    check(!t.active.length&&!s.drives.size&&!s.nibPoses.size,'Contact survived release');
    const limit=performance.now()+145000;
    while(t.spp!==256){check(!t.traceError&&performance.now()<limit,'Lost refinement');await next()}
    capture('settled');
    const dry=film();
    strike(2,4200*48);
    step(4242);
    check(t.lamps[0]===id&&s.nibPoses.get(lane),'New contact lost after link');
    performance.now=()=>origin+ms;
    try{IntervalNib.stop(clock)}finally{performance.now=now}
    step(4350);
    step(7400);
    check(!t.active.length&&!s.drives.size&&!s.nibPoses.size,'Contact survived cancellation');
    check(t.spp===256&&film().every((v,i)=>v===dry[i]),'Cancellation left a visible trail');
    return {rows,images};
  }finally{
    s.frame=frame;performance.now=now;delete document.timeline.currentTime;
    IntervalNib.stop(clock);
  }
}

function verify(rows){
  const [rest,prepared,linked,held]=rows;
  assert.equal(prepared.mode,'precomputed');
  assert.equal(linked.mode,'path-traced');
  assert.deepEqual(linked.active,prepared.active,'Contact moved at a frozen instant');
  assert(prepared.Y[0]>rest.Y[0]+60,'Missing ignition');
  assert(held.active[0].gain<linked.active[0].gain&&held.Y[0]<linked.Y[0],'Frozen light');
  let jump=0;
  for(const [i,row] of rows.entries()){
    if(!i||row.ms>250)continue;
    assert.deepEqual(row.lamps,['0:3']);
    assert.equal(row.active.length,1);
    assert(row.Y[0]>Math.max(row.Y[1],row.Y[2])+50,'Unclear pitch');
    if(i<2)continue;
    const prev=rows[i-1];
    assert(row.mode==='path-traced'&&row.spp>=4&&row.weight>=prev.weight,'Trace regressed');
    assert(row.active[0].gain<=prev.active[0].gain,'Double ignition');
    // Compare shoulder luminance in display codes. The unblended night
    // handoff moved the quiet A by 31 levels at identical musical time.
    const delta=row.Y.map((v,j)=>Math.abs(v-prev.Y[j]));
    if(i===2)assert(Math.max(...delta)<5,'Exposure jumped on link');
    jump=Math.max(jump,...delta);
  }
  assert(jump<7,'Exposure jumped during transition');
  assert.equal(rows.find(r=>r.label==='traced').weight,1);
  assert.equal(rows.at(-1).spp,256);
  return {prepared:prepared.Y,linked:linked.Y,maxStep:+jump.toFixed(2)};
}

async function main(){
  const server=await serve(dir);
  let browser;
  try{
    browser=await chromium.launch({channel:'chrome',args:['--mute-audio']});
    const report={app:snapshot(dir,['index.html','optics/folio.js']),route,viewport,chrome:browser.version(),rooms:{}};
    if(out)fs.mkdirSync(out,{recursive:true});
    for(const theme of process.argv.includes('--day')?['light']:process.argv.includes('--night')?['dark']:['dark','light']){
      const p=await browser.newPage({viewport,deviceScaleFactor:1,serviceWorkers:'block'}),errors=[];
      try{
        p.on('pageerror',e=>errors.push(e.message));
        await p.addInitScript(boot,theme);
        await p.route('**/optics/crown.bin*',async r=>{
          await p.waitForFunction(()=>window.handoff.started);
          await r.continue();
        });
        await p.goto(server.url+route,{waitUntil:'domcontentloaded'});
        await p.waitForFunction(()=>{
          const t=window.porcelain;
          if(t?.traceError||t?.error)throw Error(t.traceError||t.error);
          return t?.ready&&t.count===84&&t.mode==='precomputed'&&!t.active.length&&
            !t.board.inkMotion&&document.fonts.status==='loaded';
        },null,{timeout:145000});
        const {rows,images}=await p.evaluate(play,{event:events[0],save:!!out});
        report.rooms[theme]=rows;
        if(out)for(const [name,data] of Object.entries(images)){
          fs.writeFileSync(path.join(out,theme+'-'+name+'.png'),Buffer.from(data,'base64'),{flag:'wx'});
        }
        console.log(theme,verify(rows));
        assert.deepEqual(errors,[]);
      }finally{await p.close()}
    }
    if(out)fs.writeFileSync(path.join(out,'handoff.json'),JSON.stringify(report,null,2)+'\n',{flag:'wx'});
  }finally{await browser?.close();server.close()}
}
module.exports={boot,route,viewport};
if(require.main===module)main().catch(e=>{console.error(e);process.exitCode=1});
