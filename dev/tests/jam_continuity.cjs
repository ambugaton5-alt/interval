// Run in a disposable Jam. Only the arranged guitar part is controlled.
// The worklet, queue, harmonic changes and lighting run at their normal rates.
'use strict';
const assert=require('node:assert/strict');
const {writeFileSync}=require('node:fs');
const {chromium}=require('playwright');
const {root,serve,snapshot}=require('../render/truth/set-1121/jam/build.cjs');
const {init,setup,settledNeck}=require('../performance/pc/jam.cjs');

function score() {
  const part=[];
  const major=[41,48,53,57,60,65], minor=major.with(3,56);
  [major,minor,major,minor].forEach((notes,bar)=>{
    notes.forEach((n,s)=>{
      if(bar===1 && s!==3)return;
      const t=bar*2+(bar===1?0:s*.015);
      if(bar)part.push({inst:'gtr',t,k:'damp',s,fast:true});
      part.push({inst:'gtr',t,k:'pluck',s,n,v:.85,mute:0});
    });
  });
  part.push({inst:'gtr',t:7.5,k:'damp',s:-1,fast:true});
  return part;
}

function witness(part) {
  const t=IntervalBand.transport,build=t.build,orig=IntervalNib.events;
  const result=pc.take={events:[],frames:[]},ids=new WeakMap();
  const board=pc.board,strike=board.strike;
  // The worklet timestamps a new pick just before the display's last
  // release sample. The next frame must already be pressing that string.
  const copy=Object.create(board),k=board.marks.find(m=>m.chord),id=k.id;
  Object.assign(copy,{marks:[k],hand:null,hov:null,lamps:null,silentPoses:[],
    t0:new Map(),tOff:new Map(),amp:new Map(),tau:new Map(),durations:new Map(),
    drives:new Map(),repeats:new Map(),tapIds:new Set(),bare:new Map(),schedule(){}});
  const pick=at=>copy.strike([id],{starts:[at],amp:.9,dur:.5,
    drive:{id,depth:.6,rise:32,cooling:1000,elapsed:0}});
  pick(1000);
  copy.lights(1100);
  copy.lights(1501);
  pick(1499);
  copy.lights(1550);
  result.repress=copy.depths.get(id)?.z;
  result.fallback=[];
  board.strike=function(ids,opts){
    if(t.playing&&!opts.drive)result.fallback.push({ids,at:t.nowFrame()-result.start,
      voices:[...(this.nib?.voices.values()||[])].map(a=>[a.s,a.drive?.id,a.pitch,Math.round(a.at*t.sr)-result.start]),
      queued:this.nib?.queue.map(a=>[a.s,a.pitch,Math.round(a.at*t.sr)-result.start])});
    return strike.apply(this,arguments);
  };
  let serial=0;
  function identity(a){
    if(!a)return null;
    if(!ids.has(a))ids.set(a,++serial);
    return ids.get(a);
  }
  t.build=function(){
    build.apply(this,arguments);
    const arr=this.arr;
    result.marks=arr.marks.map(m=>m.name);
    this.events=arr.events=arr.events.filter(e=>e.inst!=='gtr'&&e.inst!=='gtr2')
      .concat(part).sort((a,b)=>a.t-b.t);
  };
  IntervalNib.events=function(clock,batch){
    orig.apply(this,arguments);
    if(clock!==t||!t.playing)return;
    result.start??=t.startFrame;
    result.sr=t.sr;
    // The grouped listener can read the next sample after this frame's
    // ink has already stepped. Probe that boundary on an isolated copy.
    if(!result.boundary){
      const e=batch.find(e=>e.inst==='gtr' && e.k==='pluck');
      if(e && board.nib?.queue.some(q=>q.s===e.s && q.pitch===e.n)){
        const copy=Object.create(board);
        result.boundary=[];
        copy.rung=new Set();
        copy.strike=ids=>result.boundary.push(...ids);
        const play=()=>copy.pluck([e.n],e.v,1,4,{d:{frames:[e.f]},through:-Infinity},e.f,performance.now());
        play();
        result.checkFallback=[];
        copy.nib=null;
        copy.strike=ids=>result.checkFallback.push(...ids);
        play();
      }
    }
    for(const e of batch)if(e.inst==='gtr')
      result.events.push({sample:e.f-result.start,k:e.k,s:e.s,n:e.n});
  };
  pc.observe=(s,active,trace)=>{
    if(result.start==null||!t.playing)return;
    const sample=t.nowFrame()-result.start,voices=[];
    for(const a of s.nib?.voices.values()||[]){
      const id=a.drive?.id,k=active.find(x=>x.k.id===id);
      const stop=k?.k||s.marks.find(m=>m.id===id)||s.printMarks?.get(id);
      voices.push({s:a.s,f:a.f,pitch:a.pitch,voice:identity(a),drive:identity(a.drive),
        onset:Math.round(a.at*t.sr)-result.start,gate:a.gate,id,ink:s.nibPoses?.get(a.s)?.t,
        x:stop?.x,y:stop?.y,start:s.t0.get(id),z:s.depths?.get(id)?.z,gain:k?.I,
        lamp:trace?.lamps.includes(id),slide:a.slide});
    }
    result.frames.push({sample,time:performance.now(),mode:trace?.mode||'standard',spp:trace?.spp,
      lights:active.filter(k=>k.I>0).map(k=>k.k.id),
      motion:trace?.motionSpp,voices});
  };
}

async function take(browser,base,visual,theme,mode) {
  const page=await browser.newPage({viewport:{width:1366,height:768},serviceWorkers:'block'});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  try {
    await page.addInitScript(init,{visual,audio:'standard',theme});
    await page.goto(base+'index.html#/jam',{waitUntil:'domcontentloaded'});
    await page.waitForFunction(()=>window.IVJam?.snapshot()?.song && pc.board?.ready);
    await page.evaluate(setup,['IV','iv','IV','iv']);
    const click=k=>page.locator('[data-k="'+k+'"]:visible').first().click();
    await click('jam-mode:write');
    if(mode==='play')await click('jam-mode:play');
    await page.evaluate(async()=>{
      const B=IntervalBand;
      await B.ensureSounds(B.buildSong(pc.jam.song(),{}).band,15000,'british_crunch');
      await document.fonts.ready;
    });
    await page.waitForFunction(settledNeck,visual==='high',{timeout:150000});
    await page.evaluate(witness,score());
    assert.equal(await page.evaluate(()=>pc.take.repress),-.6,'A new pick waited for an old release');
    await click('jam-play');
    if(process.env.INK_SHOTS){
      for(const [label,sec] of [['F',1],['Fm',2.2],['strum',6.2]]){
        await page.waitForFunction(t=>pc.take.frames.at(-1)?.sample>=t*pc.take.sr,sec);
        await page.locator('.iv-jam-neck:visible').first().screenshot({
          path:require('node:path').join(process.env.INK_SHOTS,[visual,mode,theme,label].join('-')+'.png')});
      }
    }
    await page.waitForFunction(()=>pc.take.start!=null &&
      IntervalBand.transport.nowFrame()-pc.take.start>=8.35*pc.take.sr,null,{timeout:18000});
    await click('jam-play');
    await page.waitForFunction(()=>!IntervalBand.playing && !pc.board.nib && !pc.board.nibPoses?.size);
    assert.deepEqual(errors,[]);
    return await page.evaluate(()=>({...pc.take,gpu:pc.gpu,night:pc.board.night,mode:pc.jam.writing()?'write':'play'}));
  }catch(e){
    console.error(errors,await page.evaluate(()=>({board:pc.board?.host.isConnected,
      same:pc.board?.host.__udf===pc.jam?.board,surface:window.porcelain?.board?.host.className,
      tracing:window.porcelain?.board===pc.board,mode:window.porcelain?.mode,spp:window.porcelain?.spp,
      neck:document.querySelector('.iv-jam-neck')?.getBoundingClientRect().toJSON()})));
    throw e;
  }finally{await page.close()}
}

function verify({frames,events,sr,marks,gpu,night,mode,boundary,checkFallback,fallback},visual,theme,expectedMode){
  const high=visual==='high';
  assert.deepEqual(marks,['F','Fm','F','Fm']);
  assert.equal(mode,expectedMode);
  assert.equal(night,theme==='dark');
  assert.deepEqual(boundary,[],'Grouped cue doubled a queued attack');
  assert(checkFallback.length>0,'Missing control for an unclaimed pitch');
  assert.deepEqual(fallback,[],'Grouped cue doubled a played attack');
  assert(!/SwiftShader|llvmpipe|Basic Render Driver/i.test(gpu));
  const planned=score().map(({t,k,n,s})=>({sample:Math.round(t*sr),k,s,n}));
  assert.deepEqual(events.filter(e=>e.sample<sr*8).map(({sample,k,s,n})=>({sample,k,s,n})),planned);
  const windowAt=(t,end)=>{
    const frame=frames.find(x=>x.sample>=t*sr && x.sample<end*sr);
    assert(frame,'No Jam render between '+t+' and '+end+' seconds');
    return frame;
  };
  function check(frame,ok,reason){
    if(ok)return;
    const i=frames.indexOf(frame);
    console.error(JSON.stringify({event:events.findLast(e=>e.sample<=frame.sample),
      surrounding:frames.slice(Math.max(0,i-1),i+2)}));
    assert.fail(reason+' at '+frame.sample);
  }
  const tuning=[40,45,50,55,59,64];
  const stops=new Set(planned.filter(e=>e.k==='pluck').map(e=>e.s+':'+(e.n-tuning[e.s])));
  const seen=new Set();
  for(const [time,end] of [[.4,.9],[2.25,2.6],[4.25,4.7],[6.25,6.7],[8.15,8.35]]){
    const frame=windowAt(time,end);
    check(frame,frame.voices.length===6,'Incomplete chord');
    check(frame,high?frame.mode==='path-traced'&&frame.spp>0&&frame.motion>0:frame.mode==='standard','Renderer changed');
    for(const v of frame.voices){
      const e=events.findLast(a=>a.s===v.s && a.k==='pluck' && a.sample<=frame.sample);
      check(frame,e && v.onset===e.sample && v.pitch===e.n && !v.slide &&
        v.id===v.s+':'+(e.n-tuning[v.s]),'Incorrect physical attack');
      if(time===2.25 && v.s!==3)continue;
      check(frame,!seen.has(v.voice) && v.drive && v.z<0 && v.gain>0 && v.ink!=null && (!high||v.lamp),
        'Missing new stroke, light or press on string '+v.s);
      seen.add(v.voice);
    }
  }
  assert.equal(seen.size,25); // 6 + 1 + 6 + 6 + first six attacks of the loop
  const tied=new Map();
  let count=0;
  for(const frame of frames){
    check(frame,frame.lights.every(id=>stops.has(id)),'Light on an unplayed position');
    if(frame.sample<.4*sr || frame.sample>3.8*sr)continue;
    count++;
    for(const s of [0,1,2,4,5]){
      const v=frame.voices.find(a=>a.s===s),prev=tied.get(s);
      check(frame,v?.z<0 && v.gate===4 && !v.slide,'Tie lifted on string '+s);
      // While A is releasing the projector can change slots. The original
      // five must all have light on both sides of that transfer.
      if(Math.abs(frame.sample/sr-2)>.18)
        check(frame,v.gain>0 && (!high||v.lamp),'Missing held light on string '+s);
      if(prev)check(frame,v.voice===prev.voice && v.drive===prev.drive && v.onset===prev.onset &&
        v.start===prev.start && !(v.gain>prev.gain),'Tie restarted on string '+s);
      if(prev)check(frame,Math.hypot(v.x-prev.x,v.y-prev.y)<.05,'Tied stop moved on string '+s);
      tied.set(s,v);
    }
  }
  const released=windowAt(7.6,7.99);
  check(released,!released.voices.length,'Global damp missed');
  return {tiedFrames:count,voices:seen.size,change:events.find(e=>e.s===3&&e.n===56).sample};
}

module.exports={verify};
if(require.main===module)(async()=>{
  const dir=process.env.INK_DIR||root,server=await serve(dir);
  let browser;
  try {
    browser=await chromium.launch({channel:'chrome',args:['--mute-audio']});
    const build=snapshot(dir,['index.html','optics/folio.js']);
    const visual=process.argv.includes('--standard')?'standard':'high';
    const theme=process.argv.includes('--day')?'light':'dark', mode=process.argv.includes('--write')?'write':'play';
    const data=await take(browser,server.url,visual,theme,mode);
    if(process.env.JAM_TAKE)writeFileSync(process.env.JAM_TAKE,JSON.stringify({build,...data}));
    console.log(build,visual,theme,mode,data.gpu,verify(data,visual,theme,mode));
  } finally {await browser?.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
