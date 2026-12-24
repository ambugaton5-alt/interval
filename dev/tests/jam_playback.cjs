// Real Jam commands and WAV export. Disposable song and browser profile.
// Use --standard for the card pass. No clock overrides or arrangement edits
// in the reference take. The second take exercises changes during playback.
'use strict';
const assert=require('node:assert/strict');
const {writeFileSync}=require('node:fs');
const {chromium}=require('playwright');
const {root,serve,snapshot}=require('../render/truth/set-1121/jam/build.cjs');
const {init,setup,settledNeck}=require('../performance/pc/jam.cjs');

// The rock control is all downstrokes. Feed the real printed neck a separate
// Pop Rock bar with both directions, using the scheduler's spread and clock.
function checkSweeps(){
  const B=IntervalBand, song=B.buildSong(pc.jam.song(),{});
  song.style='pop';
  const arr=B.mods.arranger.arrange(song,{}),sr=48000;
  const t={sr,gen:1,song,arr,startFrame:0,playing:true,nowFrame:()=>0};
  const notes=arr.events.filter(e=>e.inst==='gtr' && e.k==='pluck' && e.t<arr.countIn+arr.barSec)
    .map(e=>({...e,f:Math.round(e.t*sr)}));
  IntervalNib.events(t,notes);
  try{
    const q=pc.board.nib.queue;
    if(q.length!==notes.length || !q.some(e=>e.dir<0) || !q.some(e=>e.dir>0))throw Error('Missing strum direction');
    for(let i=1;i<q.length;i++)if(q[i].at-q[i-1].at<.03){
      const dir=Math.sign(q[i].s-q[i-1].s);
      if(q[i].dir!==dir || q[i-1].dir!==dir)throw Error('Ink opposed the pick');
    }
    if(structuredClone(notes).some(e=>Object.getOwnPropertySymbols(e).length))throw Error('Drawing in worker command');
  }finally{IntervalNib.stop(t)}
}

function watch(){
  const t=IntervalBand.transport;
  pc.rail=pc.jam.view.querySelector('.iv-jam-rail');
  pc.grips=[...pc.rail.querySelectorAll('figure.fw-chart')];
  const source=pc.jam.song(),ctx=pc.jam.api.context.get();
  const spec={tonic:ctx.tonic,scale:ctx.scale,tempo:ctx.tempo,meter:ctx.meter};
  const ref=pc.ref={live:[],offline:[],seen:[],pulses:[],actions:[],unlit:[],fallback:[],travel:0,beam:0};
  const tracked=new Set();
  const strike=pc.board.strike;
  pc.board.strike=function(ids,opts){
    if(t.playing && t.gen===ref.gen && !opts.drive)ref.fallback.push({ids,at:t.nowFrame()-ref.start});
    return strike.apply(this,arguments);
  };
  const original=MessagePort.prototype.postMessage;
  // Capture the worklet messages themselves, including the offline mixer's
  // two-block lead. Pixels and musical events use different clocks.
  MessagePort.prototype.postMessage=function(msg){
    const result=original.apply(this,arguments);
    if(msg?.type!=='events'||!msg.list?.length)return result;
    if(this===t.node?.port && t.playing){
      ref.ampAtQueue??=window.IntervalAmp.status();
      ref.start??=t.startFrame;
      ref.sr=t.sr;
      ref.gen??=msg.gen;
      ref.marks??=t.arr.marks.map(m=>m.name);
      if(msg.gen===ref.gen)ref.live.push(...msg.list);
    }else if(pc.exporting && msg.gen===0)ref.offline.push(...msg.list);
    return result;
  };
  addEventListener('ivl-notes',({detail:d})=>{
    if(d.src==='band' && d.frames)ref.pulses.push({gen:d.gen,at:t.nowFrame(),samples:d.frames});
  });
  pc.observe=(s,act,trace)=>{
    if(!t.playing||!s.nib)return;
    if(s.nibPoses?.size || s.depths?.size || act.some(a=>a.lift))ref.travel++;
    if(s.study || s.host.hasAttribute('data-study'))ref.beam++;
    const at=t.nowFrame();
    for(const a of s.nib.voices.values()){
      const sample=Math.round(a.at*t.sr),gen=s.nib.gen;
      // Replay the first C cue on a copy after the second C takes its
      // place. The actual live take continues without delaying its clock.
      if(!ref.late && gen===ref.gen && a.s===1 && a.pitch===48 &&
          sample>ref.start && sample-ref.start<.25*t.sr){
        // A slow paint can arrive after both the original pick and its
        // fallback have expired. Let the board apply its actual deadline.
        const cue=(f,claim)=>{
          const copy=Object.create(s),lit=[];
          copy.rung=new Set();
          copy.strike=ids=>lit.push(...ids);
          if(claim!=null)copy.jamPicks={gen:claim,notes:[{f,pitch:48}]};
          copy.strokes=[{d:{gen,f,frames:[f],midis:[48]},tries:4,through:-Infinity}];
          copy.tick(performance.now());
          return lit;
        };
        ref.late=cue(ref.start);
        // An unexpired cue must still distinguish two passes, even if
        // the original attack is no longer in the live pick history.
        const fresh=Math.floor(at);
        ref.claimed=cue(fresh,gen);
        ref.control=cue(fresh,gen-1);
      }
      const key=[gen,sample,a.s].join('/');
      if(tracked.has(key))continue;
      const lamp=act.find(x=>x.k.id===a.drive?.id && x.I>0);
      if(!lamp || trace && !trace.lamps.includes(a.drive.id)){
        if(gen===ref.gen)ref.unlit.push({at,sample,s:a.s,id:a.drive?.id,
          gain:s.faces.find(x=>x.k.id===a.drive?.id)?.I,lights:act.map(x=>x.k.id)});
        continue;
      }
      tracked.add(key);
      ref.seen.push({gen,current:t.gen,sample,s:a.s,f:a.f,n:a.pitch,id:a.drive.id,
        at,gain:lamp.I,ink:s.nibPoses?.get(a.s)?.t,mode:trace?.mode||'standard'});
    }
  };
  pc.wav=async()=>{
    pc.exporting=true;
    try{
      const {blob,amped}=await IntervalBand.renderSong(source,spec);
      const bytes=await blob.arrayBuffer(),data=new DataView(bytes);
      ref.wav={size:bytes.byteLength,header:String.fromCharCode(...new Uint8Array(bytes,0,4)),
        sr:data.getUint32(24,true),amped,nonSilent:new Int16Array(bytes,44).some(v=>Math.abs(v)>256)};
    }finally{pc.exporting=false}
  };
}

async function checkCancel(page,firstBar){
  // After the real take, hold a second start across two loading updates.
  // A press already in progress must still land on the same Cancel button.
  const result=await page.evaluate(async firstBar=>{
    const B=IntervalBand,jam=pc.jam,{playSong,isLoading}=B;
    const play=()=>document.querySelector('.iv-dock [data-k="jam-play"]');
    if(firstBar){
      jam._jamCue=false;
      jam.pos.chord=0;
      jam.render();
    }
    const rail=jam.view.querySelector('.iv-jam-rail');
    let loading=false,finish;
    try{
      B.playSong=()=>new Promise(resolve=>{finish=resolve});
      B.isLoading=()=>loading;
      play().click();
      const cancel=play(),states=[],retained=rail.isConnected;
      for(const value of [true,false]){
        loading=value;
        B.transport.emit();
        states.push([play()===cancel,cancel.textContent.trim(),cancel.getAttribute('aria-description')]);
      }
      cancel.click();
      finish(true);
      await Promise.resolve();
      return {states,retained,playing:!!jam.playing,pending:!!jam.bandStarting,label:play().getAttribute('aria-label')};
    }finally{Object.assign(B,{playSong,isLoading})}
  },firstBar);
  assert.deepEqual(result,{states:[[true,'Loading sounds…','Loading sounds…'],[true,'Starting…','Starting…']],
    retained:firstBar,playing:false,pending:false,label:'Play band'});
}

async function intervene(page,action,bar){
  // Commit as soon as a downbeat is queued, with enough time remaining
  // to distinguish cancellation from a release after a sounded pick.
  const result=await page.waitForFunction(({action,bar})=>{
    const t=IntervalBand.transport,b=pc.board, now=t.nowFrame();
    const due=t.startFrame+bar*t.arr.barSec*t.sr;
    const note=b.nib?.queue.find(e=>e.s!=null && e.pitch!=null &&
      e.at*t.sr>=due && e.at*t.sr<due+t.sr*.25);
    if(!note || note.at*t.sr-now<t.sr*.15 || !pc.jam.playing)return;
    const x={action,gen:t.gen,sample:Math.round(note.at*t.sr),leadMs:Math.round(1000*(note.at-now/t.sr))};
    pc.ref.actions.push(x);
    if(action==='seek')document.querySelector('[data-k="jam-bar-2"]').click();
    if(action==='edit')pc.jam.editSong(song=>{
      const bars=song.sections[0].chords;
      bars[3]=structuredClone(bars[1]);
    });
    if(action==='stop')pc.jam.primary();
    if(action==='leave')location.hash='#/fretboard/shapes?box=all';
    return x;
  },{action,bar},{timeout:10000});
  const x=await result.jsonValue();
  console.log(x);
  if(action==='leave'){
    await page.locator('.iv-at-neck .udf-board:visible').first().waitFor();
    await page.waitForFunction(x=>IntervalBand.transport.nowFrame()>x.sample+4800,x);
    const away=await page.evaluate(()=>({
      playing:IntervalBand.playing,carry:window.interval.audio.current()?.carryJam,
      visible:!!pc.board.host.getClientRects().length,
      onMap:!!window.porcelain?.board?.host.closest('.iv-at-neck') && !!window.porcelain.board.nib
    }));
    assert.deepEqual(away,{playing:true,carry:true,visible:false,onMap:false});
    await page.evaluate(()=>{location.hash='#/jam'});
    await page.waitForFunction(()=>pc.board?.host.isConnected && pc.jam.playing);
    return;
  }
  await page.waitForFunction(x=>{
    const t=IntervalBand.transport;
    return t.gen!==x.gen && t.nowFrame()>x.sample+4800 &&
      (x.action==='stop'?!t.playing:t.playing && pc.ref.seen.some(v=>v.gen===t.gen));
  },x,{timeout:5000});
  const status=await page.evaluate(()=>{
    const t=IntervalBand.transport;
    return {offset:t.offsetSec,marks:t.arr.marks.map(m=>m.name),pending:!!pc.board.nib};
  });
  if(action==='seek')assert.equal(status.offset,4);
  if(action==='edit')assert.equal(status.marks[3],'F');
  if(action==='stop')assert(!status.pending);
}

function verify(r,visual){
  const {live,offline,seen,gen,start,sr,marks,wav}=r;
  assert.deepEqual(marks.slice(0,4),['C','F','G','C']);
  assert.equal(r.ampAtQueue.state,'on','First live batch preceded the selected amp');
  assert.equal(r.ampAtQueue.rig,'british_crunch');
  assert(wav.amped && wav.nonSilent && wav.header==='RIFF' && wav.sr===sr && sr===48000);
  const commands=(events,offset)=>events.map(e=>({...e,f:e.f-offset}));
  assert(live.length && offline.length,'Missing live or exported events');
  const a=commands(live,start),b=commands(offline,256);
  assert.equal(a.length,b.length,'Event counts differ');
  for(const [i,event] of a.entries())assert.deepEqual(event,b[i],'WAV mismatch at event '+i);
  const notes=live.filter(e=>e.inst==='gtr' && e.k==='pluck');
  const shown=seen.filter(v=>v.gen===gen);
  assert(notes.length && shown.length);
  assert.deepEqual(r.late,[],'Delayed grouped cue relit a replaced C');
  assert.deepEqual(r.claimed,[],'Grouped cue relit a current pick');
  assert(r.control?.length,'A previous pass claimed a fresh cue');
  assert.deepEqual(r.fallback,[],'Unexpected grouped lights in a fully voiced part');
  assert.equal(r.beam,0,'Jam must never borrow the study lamp');
  if(process.argv.includes('--reduce'))assert.equal(r.travel,0,'String or marker travelled under reduced motion');
  else assert(r.travel,'No active poses in the normal take');
  for(const v of shown){
    assert(notes.some(e=>e.f===v.sample && e.n===v.n && e.s===v.s),'Unscheduled lamp');
    assert.equal(v.mode,visual==='high'?'path-traced':'standard');
  }
  for(let i=0;i<4;i++)assert(shown.some(v=>Math.floor((v.sample-start)/(2*sr))===i),'No contact in bar '+(i+1));
  assert(!seen.some(v=>v.gen!==v.current),'Displayed a retired generation');
  for(const x of r.actions){
    if(x.action==='leave')continue;
    assert(!seen.some(v=>v.gen===x.gen && v.sample>=x.sample),'Retired attack painted after '+x.action);
    assert(!r.pulses.some(p=>p.gen===x.gen && p.samples.some(f=>f>=x.sample)),'Retired chord pulse after '+x.action);
  }
  const missed=notes.filter(e=>!shown.some(v=>e.f===v.sample&&e.s===v.s));
  // Keep late renders visible in the report even when the audio commands
  // agree. A dropped drawing must never be replayed as a later note.
  const delays=shown.map(v=>(v.at-v.sample)*1000/sr).sort((a,b)=>a-b);
  return {events:a.length,attacks:notes.length,lit:shown.length,sr,wavBytes:wav.size,
    missed:missed.map(e=>[e.f-start,e.s,e.n]),
    medianMs:+delays[Math.floor(delays.length/2)].toFixed(2),
    p95Ms:+delays[Math.ceil(delays.length*.95)-1].toFixed(2)};
}

async function main(){
  const dir=process.env.INK_DIR||root,server=await serve(dir);
  const visual=process.argv.includes('--standard')?'standard':'high';
  let browser;
  try{
    browser=await chromium.launch({channel:'chrome',args:['--mute-audio']});
    const page=await browser.newPage({viewport:{width:1366,height:768},serviceWorkers:'block'});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    page.on('console',m=>{if(m.text().includes('studio render failed'))console.log(m.text())});
    await page.addInitScript(init,{visual,theme:'dark',audio:'standard'});
    if(process.argv.includes('--reduce'))await page.emulateMedia({reducedMotion:'reduce'});
    await page.goto(server.url+'index.html#/jam',{waitUntil:'domcontentloaded'});
    await page.waitForFunction(()=>window.IVJam?.snapshot()?.song && pc.board?.ready);
    await page.evaluate(setup,['I','IV','V','I']);
    await page.evaluate(async()=>{
      const B=IntervalBand;
      pc.jam.st.repeat='off';
      pc.jam.render();
      await B.ensureSounds(B.buildSong(pc.jam.song(),{}).band,15000,'british_crunch');
      await document.fonts.ready;
    });
    await page.waitForFunction(settledNeck,visual==='high',{timeout:150000});
    await page.evaluate(checkSweeps);
    await page.evaluate(watch);
    const play=async()=>{
      await page.locator('[data-k="jam-play"]:visible').first().click();
      await page.waitForFunction(()=>pc.jam.playing && IntervalBand.playing);
    };
    await play();
    const shown=()=>page.evaluate(()=>({
      attached:pc.rail.isConnected && pc.grips.length===4 && pc.grips.every(el=>pc.rail.contains(el)),
      current:pc.rail.querySelector('.is-now > button')?.dataset.k,
      next:pc.rail.querySelector('.is-next > button')?.dataset.k,
      beat:!!pc.rail.querySelector('.is-now .ivj-beatbar'),
      count:!!pc.rail.querySelector('.is-next .ivj-beatbar.is-count'),
      jump:[...pc.rail.querySelectorAll('.iv-jam-bar > button')].every(el=>el.ariaLabel.endsWith(' — jump here')),
      stop:document.querySelector('.iv-dock [data-k="jam-play"]')?.ariaLabel
    }));
    const started={attached:true,jump:true,stop:'Stop band'};
    // Through the count-in the first chord is still to come.
    assert.deepEqual(await shown(),{...started,current:undefined,next:'jam-bar-0',beat:false,count:true});
    await page.waitForFunction(()=>IntervalBand.position()?.counting===false,null,{polling:30});
    await page.waitForFunction(()=>pc.rail.querySelector('.is-now'),null,{polling:30,timeout:1000});
    assert.deepEqual(await shown(),{...started,current:'jam-bar-0',next:'jam-bar-1',beat:true,count:false});
    await page.waitForFunction(()=>!IntervalBand.playing&&!pc.jam.playing,null,{timeout:23000});
    await page.evaluate(()=>pc.wav());
    await checkCancel(page,false);
    await checkCancel(page,true);
    console.log(await page.evaluate(()=>[pc.ref.live.length,pc.ref.offline.length,pc.ref.marks,pc.ref.wav]));
    await page.locator('[data-k="jam-mode:write"]').click();
    await play();
    await intervene(page,'seek',1);
    await intervene(page,'edit',3);
    await page.evaluate(()=>pc.jam.primary());
    await page.waitForFunction(()=>!IntervalBand.playing);
    await play();
    await intervene(page,'stop',1);
    await play();
    await intervene(page,'leave',1);
    await page.evaluate(()=>window.interval.audio.stopAll());
    await page.waitForFunction(()=>!IntervalBand.playing && !pc.board.nib && !pc.board.nibPoses?.size);
    const r=await page.evaluate(()=>pc.ref);
    if(process.env.JAM_TAKE)writeFileSync(process.env.JAM_TAKE,JSON.stringify(r));
    assert.deepEqual(errors,[]);
    console.log(snapshot(dir,['index.html','optics/folio.js']),visual,verify(r,visual));
  }finally{await browser?.close();server.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1});
