// Same musical fixture as dev/performance/pc/jam.cjs. Use the transport's
// submitted frames, not the order or brightness of lights, as ground truth.
'use strict';
const assert = require('node:assert/strict');
const {phrase,open} = require('./signals.cjs');
function stats(values) {
  const sorted = [...values].sort((a,b)=>a-b);
  assert(sorted.length && sorted.every(Number.isFinite),'Missing frame statistics');
  const q=p=>sorted[Math.ceil(p*sorted.length)-1];
  return {count:sorted.length,median:q(.5),p95:q(.95),worst:q(1)};
}

function transportWatch(seconds) {
  const r=signalProbe, t=IntervalBand.transport;
  const post=t.post;
  const playback=()=>{
    const s=t.ctx?.playbackStats || t.ctx?.playoutStats;
    return {seconds:Number.isFinite(s?.underrunDuration)?s.underrunDuration:null,
      count:Number.isFinite(s?.underrunEvents)?s.underrunEvents:null};
  };
  t.post=function(msg,...args) {
    if (msg.type==='events' && t.playing && r.start==null) {
      r.start=t.startFrame;
      r.watch=true;
      r.peak=0;
      r.samples=[];
      r.hidden=false;
      r.seconds=seconds;
      const underrun=playback();
      r.arr=t.arr.marks.map(m=>m.name);
      r.expected=t.arr.events.filter(e=>e.inst==='gtr' && e.k==='pluck' && e.t<8)
        .map(e=>[Math.round(e.t*t.sr),e.n]);
      r.song={tempo:t.song.tempo,seed:t.song.seed,style:t.song.style};
      requestAnimationFrame(function frame(stamp) {
        r.frames.push(stamp);
        r.peak=Math.max(r.peak,t.peak || 0);
        r.hidden ||= document.visibilityState!=='visible';
        const elapsed=(t.nowFrame()-r.start)/t.sr;
        // Bound the probe itself. Score and per-face detail describe loop 1.
        // Subsequent loops record frame times, heap and audio counters only.
        if(elapsed>=8){r.sampled=true;r.watch=false;}
        if(elapsed>=r.samples.length*30 || elapsed>=seconds)
          r.samples.push({elapsed,cycle:t.cycle,heap:performance.memory?.usedJSHeapSize ?? null,
            ...playback()});
        if(elapsed<seconds && t.playing)return requestAnimationFrame(frame);
        r.elapsed=elapsed;
        r.watch=false;
        r.done=true;
        const end=playback();
        r.underrunMs=underrun.seconds==null || end.seconds==null ? null : (end.seconds-underrun.seconds)*1000;
        r.underrunCount=underrun.count==null || end.count==null ? null : end.count-underrun.count;
      });
    }
    return post.call(this,msg,...args);
  };
  r.events=[]; r.posts=[];
  window.IntervalLitMeter?.clear();
}

// Drive the actual Jam beat and light paths without an audio context. Use
// the transport's first 8-second arrangement on a repeating wall clock.
async function graphicsWatch({seconds,sr}) {
  const B=IntervalBand, r=signalProbe, j=document.querySelector('.iv-jam').__jam;
  // The real keypress fetches measured feel. Load it explicitly here so
  // warming the graphics score does not also wake the audio graph.
  const [groove,feel]=await Promise.all([IntervalRhythm.score(),
    fetch('feel.json').then(response=>response.json()),B.mods.styles.ensureTurns()]);
  groove.setFeel(feel);
  if (!window.IntervalMoments || !window.IntervalBrain) throw Error('No arrangement');
  const song=B.buildSong(j.song(),{});
  const plan={opts:{loop:true},cycle:0};
  B.transport.build.call(plan,song);
  r.graphicsSr=sr;
  r.song={tempo:song.tempo,seed:song.seed,style:song.style};
  r.arr=plan.arr.marks.map(m=>m.name);
  const strokes=plan.events.filter(e=>e.inst==='gtr' && e.k==='pluck' && e.t<8);
  r.expected=strokes.map(e=>[Math.round(e.t*sr),e.n]);
  r.watch=true;
  r.events=[];
  r.samples=[];
  r.hidden=false;
  r.seconds=seconds;
  j.playing=true;
  j.songSec=0;
  j.bandFirst=0;
  j.render();
  const start=r.start=performance.now();
  const elapsed=()=>(performance.now()-start)/1000;
  const clock={sr,gen:1,nowFrame:()=>elapsed()*sr};
  // Only this page's display reads the simulated clock. Neither the audio
  // transport nor a voice receives an event during the graphics control.
  j.bandOn=()=>j.playing;
  B.position=()=>{
    const sec=elapsed()%8, bar=Math.floor(sec/2), beat=Math.floor(sec*2)%4;
    return {counting:false,bar,half:0,change:bar,section:0,beat,beats:4,tempo:120};
  };
  j.bandTick();
  IntervalLitMeter.clear();
  let cycle=0;
  requestAnimationFrame(function frame(stamp) {
    r.frames.push(stamp);
    const at=elapsed();
    r.hidden ||= document.visibilityState!=='visible';
    if(at>=8) {r.watch=false;r.sampled=true;}
    if(at>=r.samples.length*30 || at>=seconds)
      r.samples.push({elapsed:at,cycle,heap:performance.memory?.usedJSHeapSize ?? null});
    if(at>=seconds) {
      clock.gen++;
      r.elapsed=at; r.done=true; r.watch=false;
      return;
    }
    if(at+.1>=cycle*8) {
      IntervalMoments.heard(clock,strokes.map(e=>({...e,f:cycle*8*sr+Math.round(e.t*sr)})));
      cycle++;
    }
    requestAnimationFrame(frame);
  });
}

function collect(load) {
  const r=signalProbe, t=IntervalBand.transport, s=r.board;
  const gl=s && document.createElement('canvas').getContext('webgl');
  const ext=gl?.getExtension('WEBGL_debug_renderer_info');
  const gpu=gl?.getParameter(ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER);
  const view={width:innerWidth,height:innerHeight,dpr:devicePixelRatio,
    pixels:s?[s.cw,s.ch]:null,litDpr:s?.dpr,night:s?.night,visual:IntervalQuality.tier('visual')};
  const audio=load==='graphics'?null:{tier:IntervalQuality.tier('audio'),engine:t.diagnostics(),room:!!window.IntervalRoom?.status().live,
    rig:IntervalAmp.status().rig,amp:IntervalAmp.status().state,slim:IntervalAmp.status().slim,
    electric:IntervalBand.instHd.electric,pick:IntervalBand.instHd.pick};
  const {song,arr,start,expected,frames,underrunMs,underrunCount,elapsed,seconds,samples,hidden}=r;
  const posts=r.posts.filter(e=>e.frame>=start && e.frame<start+t.sr*8);
  const events=r.events.filter(e=>e.src==='band' && e.frame>=start && e.frame<start+t.sr*8);
  const thirds=load==='audio'?[]:[9,8].map((pc,i)=>{
    if(load==='graphics'){
      const label=pc===9?'A':'A♭';
      const hit=r.passes.find(p=>p.at>=start+(i+1)*2000 &&
        p.on.some(a=>a.label===label && a.lift>0 && a.painted && a.visible));
      return {pc,face:hit?.on.find(a=>a.label===label && a.lift>0 && a.painted && a.visible)};
    }
    const bar=start+(i+1)*2*t.sr;
    const event=events.find(e=>e.frame>=bar-.25*t.sr && e.frame<bar+1.5*t.sr &&
      e.midi.some(m=>m%12===pc));
    const scheduled=posts.find(e=>e.midi%12===pc && e.frame>=bar-.25*t.sr && e.frame<bar+1.5*t.sr);
    if(!event || !scheduled) return {pc,event,scheduled};
    for(const pass of r.passes) {
      if (pass.at<event.at) continue;
      const face=pass.on.find(a=>a.label===(pc===9?'A':'A♭') && a.lift>0 && a.painted && a.visible &&
        a.onset>=event.at && s.pitchOf(a.id)===scheduled.midi);
      if(face) return {pc,event,scheduled,face,at:pass.at,frame:pass.frame,
        afterDispatchMs:pass.at-event.at,afterPluckMs:(pass.frame-scheduled.frame)*1000/t.sr};
    }
    return {pc,event,scheduled,observed:r.passes.flatMap(p=>p.on).filter(a=>
      a.label===(pc===9?'A':'A♭')).slice(0,4)};
  });
  return {song,view,gpu,arr,start,expected,frames,underrunMs,underrunCount,elapsed,seconds,samples,hidden,
    audio,sr:r.graphicsSr||t.sr,peak:r.peak,load,playing:!!t.playing,
    passes:r.passes.length,meter:window.IntervalLitMeter?.stats(),thirds,posts,
    events:load==='graphics'?r.events:events};
}

async function startAudio(p) {
  // A real interaction unlocks the audio graph before measuring playback.
  await p.keyboard.press('Shift');
  await p.evaluate(async()=>{
    const B=IntervalBand, j=document.querySelector('.iv-jam').__jam;
    await IntervalRhythm.feelReady;
    await B.ensureSounds(B.buildSong(j.song(),{}).band,15000,'british_crunch');
    await document.fonts.ready;
  });
  await p.waitForFunction(()=>IntervalBand.instHd.electric==='ready' &&
    IntervalBand.instHd.pick==='ready' && window.IntervalRoom?.status().live);
}
async function transport(browser,base,theme,out,{seconds=8.2,load='both',sr=48000,...context}={mobile:false}) {
  const p=await open(browser,base,theme,'jam',{...context,render:load!=='audio'});
  try {
    await p.waitForFunction(()=>window.IVJam?.snapshot()?.song);
    await p.evaluate(phrase);
    const play=p.locator('[data-k="jam-play"]:visible').first();
    if(load==='graphics')await p.evaluate(graphicsWatch,{seconds,sr});
    else {
      await startAudio(p);
      await p.evaluate(transportWatch,seconds);
      if(load==='audio')await p.evaluate(()=>IntervalBand.playSong({
        song:document.querySelector('.iv-jam').__jam.song(),loop:true,countIn:false,source:'jam'
      }));
      else await play.click();
    }
    await p.waitForFunction(()=>signalProbe.done,null,{polling:100,timeout:45000+seconds*1000});
    const data=await p.evaluate(collect,load);
    if(load==='graphics')await p.evaluate(()=>{
      const jam=document.querySelector('.iv-jam').__jam;
      jam.playing=false; jam.render();
    });
    else if(load==='audio')await p.evaluate(()=>IntervalBand.stop());
    else await play.click();
    await p.waitForFunction(()=>!IntervalBand.playing);
    if(load!=='audio')await p.waitForFunction(()=>!signalProbe.board.faces.length,null,{timeout:12500});
    assert.deepEqual(p.errors,[]);
    assert(data.elapsed>=seconds,'Playback stopped early');
    assert.deepEqual(data.arr,['C','F','Fm','C']);
    assert.deepEqual(data.song,{tempo:120,seed:21,style:'rock'});
    if(load==='graphics'){
      assert(!data.playing && !data.posts.length && data.events.length,'Graphics-only control sounded');
    } else {
      assert.equal(data.audio.tier,'studio');
      assert.equal(data.audio.engine.engine,'audio worklet');
      assert.deepEqual([data.audio.rig,data.audio.amp,data.audio.slim,data.audio.room],
        ['british_crunch','on',-1,true]);
      assert.deepEqual(data.posts.map(e=>[e.frame-data.start,e.midi]),data.expected);
      assert(data.peak>0,'Silent mix');
      data.queueLeadMs=stats(data.posts.map(p=>p.due-p.submitted));
    }
    assert.equal(data.passes>0,load!=='audio','Unexpected card pass count');
    assert(data.thirds.every(e=>e.face && e.face.lift>0),'Missing changing third '+JSON.stringify(data.thirds));
    data.frameMs=stats(data.frames.slice(1).map((f,i)=>f-data.frames[i]));
    data.targets={p95:data.frameMs.p95<=16.7,zeroReportedUnderrun:
      data.underrunMs==null && data.underrunCount==null ? null : !data.underrunMs && !data.underrunCount};
    data.software=/SwiftShader|llvmpipe|Basic Render Driver/i.test(data.gpu);
    data.stopped=true;
    return data;
  } finally {await p.close();}
}
module.exports=transport;

