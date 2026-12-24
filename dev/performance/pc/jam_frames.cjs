// The disposable C–F–G–C in Jam Play. Keep detailed tracing out of
// comparison runs. No screenshots, pixel reads or audio clock overrides.
'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {root,serve,snapshot}=require('../../render/truth/set-1121/jam/build.cjs');
const {init,setup,settledNeck}=require('./jam.cjs');
const arg=name=>process.argv.includes('--'+name);
const dir=process.env.INK_DIR||root;
const config={visual:arg('standard')?'standard':'high',audio:arg('studio')?'studio':'standard',
  theme:arg('day')?'light':'dark',detail:arg('detail'),seconds:arg('short')?2.5:8.25,
  viewport:arg('wide')?{width:3440,height:1440}:{width:1366,height:768}};

async function instrument({detail,seconds}){
  const jam=pc.jam,t=IntervalBand.transport,s=pc.board,p=window.porcelain;
  const ticks=[],activity=[],queue=[],lit=[],frames=[],dropouts=[],idle=[];
  const data=pc.data={ticks,activity,queue,lit,frames,dropouts,idle,gpu:pc.gpu,dpr:devicePixelRatio,
    view:[innerWidth,innerHeight],canvas:[s.cw,s.ch]};
  const round=x=>Math.round(x*100)/100;
  const underrun=()=>{const stats=t.ctx?.playbackStats||t.ctx?.playoutStats;
    return Number.isFinite(stats?.underrunDuration)?round(stats.underrunDuration*1000):null};
  const sample=()=>round((t.nowFrame()-data.base)*1000/t.sr);
  const elapsed=()=>round(performance.now()-data.click);
  const heard=new Set();
  let onset,step,draw,previous,underruns;
  const send=t.send,originalFrame=s.frame;
  pc.finished=false;
  t.send=function(msg){
    if(t.playing && msg.type==='events'){
      if(data.base==null){
        data.base=t.startFrame;
        data.sr=t.sr;
        data.marks=t.arr.marks.map(m=>m.name);
        data.queued=elapsed();
        data.lead=round(1000*(t.startFrame/t.sr-t.ctx.currentTime));
        data.engine=t.diagnostics();
        data.ampAtQueue=window.IntervalAmp?.status()?.state;
        data.beginUnderrun=underruns=underrun();
      }
      for(const e of msg.list)if(e.inst==='gtr'&&e.k==='pluck'&&e.f-data.base<seconds*t.sr)
        queue.push([e.f-data.base,e.s,e.n]);
    }
    return send.apply(this,arguments);
  };
  function wrap(obj,key,fn){
    const original=obj?.[key];
    if(typeof original!=='function')return;
    obj[key]=function(...args){return fn.call(this,original,args)};
  }
  wrap(s,'frame',function(fn,args){
    if(data.base!=null)step=sample();
    return fn.apply(this,args);
  });
  if(detail){
    data.contacts=[];
    // Main-thread observations only. Replies bound worklet latency, including
    // message queues. Never log model payloads or synchronously drain the GPU.
    const start=data.startup={worklet:[],underruns:[]};
    const mark=()=>{
      const ms=elapsed(),n=underrun();
      if(n!=null && n!==start.underruns.at(-1)?.[1])start.underruns.push([ms,n]);
      return ms;
    };
    wrap(MessagePort.prototype,'postMessage',function(fn,args){
      const msg=args[0];
      if(data.click && msg?.requestId!=null && ['init','load-model'].includes(msg.type)){
        const {type,requestId}=msg;
        const entry={type,requestId,sent:mark()};
        start.worklet.push(entry);
        const reply=e=>{
          if(e.data?.requestId!==requestId)return;
          entry.event=round(e.timeStamp-data.click);
          entry.observed=mark();
          this.removeEventListener('message',reply,true);
        };
        // Keep event time separate from listener entry. The processor's
        // promise chain can build the song before this observer runs.
        this.addEventListener('message',reply,true);
      }
      return fn.apply(this,args);
    });
    const gl=s.pcTrace && s.under.nextElementSibling.getContext('webgl2');
    function firstDraw(){
      start.lightSubmitted=mark();
      if(!gl)return;
      const fence=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);
      if(!fence)return;
      requestAnimationFrame(function poll(){
        const result=gl.clientWaitSync(fence,0,0);
        if(result===gl.TIMEOUT_EXPIRED && !pc.finished){
          start.gpuBusyThrough=elapsed();
          requestAnimationFrame(poll);
          return;
        }
        if(result!==gl.WAIT_FAILED && result!==gl.TIMEOUT_EXPIRED)start.gpuReadyBy=mark();
        gl.deleteSync(fence);
      });
    }
    pc.firstDraw=firstDraw;
    data.start={section:jam.songSec,sections:jam.song().sections.length,chord:jam.pos.chord,writing:jam.writing(),
      fitted:jam.boardFitted,shown:jam.jamShown(),same:jam._shownForm===jam.performedForm(),
      tokens:[jam._shownTokens,jam.performedForm().full?.join(' ')],cue:!!jam._jamCue};
    wrap(jam,'startRail',function(fn,args){
      const rail=fn.apply(this,args);
      data.start.reuse=!!rail;
      return rail;
    });
    data.invalidations=[];
    data.motion=[];
    for(const type of ['transitionrun','animationstart'])document.addEventListener(type,e=>{
      if(data.click && elapsed()<600)data.motion.push([elapsed(),e.target.getAttribute('class'),e.propertyName||e.animationName]);
    },true);
    const charts=new Set(jam.view.querySelectorAll('figure.fw-chart'));
    wrap(Object.getPrototypeOf(Object.getPrototypeOf(s)),'schedule',function(fn,args){
      if(data.click && args[0] && this.host.isConnected && elapsed()<1000){
        const stack=new Error().stack.split('\n').slice(2,4).map(l=>l.trim().replace(/http.*?:\d+\//,''));
        data.invalidations.push([elapsed(),this===s?'neck':charts.has(this.host)?'chart':'other',...stack]);
      }
      return fn.apply(this,args);
    });
    const ready=new Map([...document.fonts].map(f=>[f,f.status]));
    const sheets=[...document.styleSheets];
    data.styles=[];
    new MutationObserver(records=>{
      if(!data.click||elapsed()>1000)return;
      for(const r of records)for(const n of [...r.addedNodes,...r.removedNodes]){
        if(n.matches?.('link,style,script')||n.querySelector?.('style,link')||r.target.matches?.('style'))
          data.styles.push([elapsed(),n.isConnected,n.nodeName,n.id,n.href||n.src||n.textContent.slice(0,50)]);
      }
    }).observe(document,{subtree:true,childList:true});
    document.fonts.addEventListener('loading',()=>data.styles.push([elapsed(),'loading',
      [...document.styleSheets].filter(sh=>!sheets.includes(sh)).map(sh=>sh.href||sh.ownerNode.id)]));
    data.fonts=[...ready].map(([f,status])=>[f.family,f.style,f.weight,status]);
    document.fonts.addEventListener('loadingdone',e=>data.invalidations.push([elapsed(),'font',
      e.fontfaces.map(f=>[f.family,f.style,f.weight,ready.get(f)||'new'])]));
    new MutationObserver(records=>{
      for(const r of records)if(data.click && elapsed()<1000)
        data.invalidations.push([elapsed(),r.attributeName,r.target.tagName,r.oldValue,r.target.getAttribute(r.attributeName)]);
    }).observe(document.body,{subtree:true,attributes:true,attributeOldValue:true,attributeFilter:['data-theme','data-motion','data-study-light']});
    const record=(obj,names,label='')=>{
      for(const name of names)wrap(obj,name,function(fn,args){
        const start=performance.now(),when=data.base==null?null:sample();
        const value=fn.apply(this,args),duration=performance.now()-start;
        if(data.click && duration>=.1)activity.push([round(start-data.click),label+name,round(duration),when]);
        return value;
      });
    };
    record(jam,['render','renderBoard','renderGuide','bandTick','paintRail','paintReadout','onChordChange','paintChord','fitBoard','paintBeat','renderBand','performedForm','paintPair','lightGrip','railFollow','preRoll']);
    let points=0,ms=0;
    wrap(SVGGeometryElement.prototype,'getPointAtLength',function(fn,args){
      const start=performance.now(),v=fn.apply(this,args);
      points++;ms+=performance.now()-start;
      return v;
    });
    wrap(jam.board,'update',function(fn,args){
      points=ms=0;
      const start=elapsed(),value=fn.apply(this,args);
      if(points)activity.push([start,'points',round(ms),points]);
      return value;
    });
    record(jam.board,['fitRange','update'],'neck.');
    record(jam.api,['paintTransport']);
    record(t,['build','tick','emit','configure'],'audio.');
    record(s,['frame','resize','measureAll','reink','tick','lights','sheetStep','liveStep','visX'],'ink.');
    record(s.svg,['getAnimations'],'neck.');
    const ink=data.ink={full:0,strips:0,dual:0,dry:0,area:0};
    wrap(p,'print',function(fn,args){
      const [board,canvas,,partial]=args;
      if(board===s && data.click){
        // Count actual second impressions, including a later refinement.
        const paint=args[2];
        args[2]=function(sheet,ctx,dpr){
          if(ctx.canvas!==canvas)ink.dry++;
          return paint(sheet,ctx,dpr);
        };
        const boxes=partial&&board.nibRects;
        if(boxes?.length){
          ink.strips++;
          for(const [,,w,h] of boxes)ink.area+=w*h;
        }else{
          ink.full++;
          if(board.nibPoses?.size)ink.dual++;
          ink.area+=canvas.width*canvas.height;
        }
      }
      return fn.apply(this,args);
    });
    if(s.pcTrace)record(s.under.nextElementSibling.getContext('webgl2'),
      ['getError','texSubImage2D','texImage2D','copyTexImage2D','generateMipmap'],'gl.');
    if(p)record(p,['print'],'gpu.');
    const poses=data.poses=[];
    wrap(p,'frame',function(fn,args){
      const board=args[0],start=performance.now(),neck=board===s;
      const pre=data.base==null?null:sample();
      if(neck)draw=pre;
      const value=fn.apply(this,args);
      if(data.click && value)frames.push([round(start-data.click),neck?'neck':'other',round(performance.now()-start),
        pre,p.spp,p.motionSpp,p.lamps.length,p.scenes]);
      if(data.click && value && neck)poses.push({frame:frames.length-1,lamps:p.lamps,
        plate:[s.cw,s.ch],trace:p.traceSize,
        active:p.active.map(({id,height,gain,dx,dy})=>[id,Math.fround(height),Math.fround(gain),dx,dy]),
        ink:s.inkMotion?true:Array.from(s.nibPoses||[],([lane,pose])=>[lane,pose.f]),
        hits:p.pairHits,captures:p.pairCaptures});
      return value;
    });
    if(PerformanceObserver.supportedEntryTypes.includes('long-animation-frame')){
      data.long=[];
      new PerformanceObserver(list=>{
        for(const e of list.getEntries())if(data.click && e.startTime>=data.click-20)
          data.long.push([round(e.startTime-data.click),round(e.duration),round(e.styleAndLayoutStart?e.startTime+e.duration-e.styleAndLayoutStart:0),
            e.scripts.map(a=>[a.sourceFunctionName,round(a.duration),round(a.forcedStyleAndLayoutDuration)])]);
      }).observe({type:'long-animation-frame'});
    }
  }
  pc.observe=(board,active,trace)=>{
    if(data.base==null || !t.playing || !board.nib)return;
    const output=sample();
    for(const a of board.nib.voices.values()){
      if(heard.has(a))continue;
      const attack=Math.round(a.at*t.sr)-data.base;
      const projected=a.drive && active.some(x=>x.k.id===a.drive.id&&x.I>0) &&
        (!trace || trace.lamps.includes(a.drive.id));
      if(detail && !projected && output-attack*1000/t.sr<250){
        const face=a.drive && board.faces.find(x=>x.k.id===a.drive.id);
        data.contacts.push([attack,a.s,a.pitch,step,output,a.drive?.id,face?.I,
          active.map(x=>[x.k.id,round(x.I)])]);
      }
      if(!projected)continue;
      if(detail && !heard.size)pc.firstDraw();
      heard.add(a);
      if(attack<seconds*t.sr)lit.push([attack,a.s,a.pitch,step,draw,output,trace?.mode||'standard']);
    }
  };
  for(let i=0;i<=60;i++){
    const x=await new Promise(requestAnimationFrame);
    if(i)idle.push(round(x-previous));
    previous=x;
  }
  document.addEventListener('click',function click(e){
    if(!e.target.closest('[data-k="jam-play"]'))return;
    document.removeEventListener('click',click,true);
    data.click=performance.now();
    // A cold Play may create the context and prepare its amp before the
    // first message. Don't hide stalls by moving the queue boundary.
    data.clickUnderrun=underrun();
    data.ampAtClick=window.IntervalAmp?.status()?.state;
    if(detail)performance.mark('jam-press');
    previous=document.timeline.currentTime;
    requestAnimationFrame(function frame(stamp){
      const gap=round(stamp-previous);
      previous=stamp;
      if(data.base!=null){
        const ms=sample(),n=underrun();
        if(underruns!==n){
          dropouts.push([ms,n]);underruns=n;
          if(detail)data.startup.underruns.push([elapsed(),n]);
        }
        if(onset==null && ms>=0)data.firstTick=onset=elapsed();
        if(onset!=null)ticks.push([ms,gap]);
        if(ms>=seconds*1000){
          data.endUnderrun=n;
          data.ampAtEnd=window.IntervalAmp?.status()?.state;
          data.peak=t.peak;
          // A clean repeat must never run two sets of instrument hooks.
          if(!detail){
            t.send=send;
            s.frame=originalFrame;
            pc.observe=null;
          }
          pc.finished=true;
          return;
        }
      }
      requestAnimationFrame(frame);
    });
  },true);
}
// A long gap with little JS can be in a different process. Keep just
// named spans and times, never stack payloads, URLs or the raw trace.
async function traceTasks(page){
  const session=await page.context().newCDPSession(page);
  const names=new Map(),spans=[];
  let press;
  session.on('Tracing.dataCollected',({value})=>{
    for(const e of value){
      if(e.name==='thread_name')names.set(e.tid,e.args.name);
      if(e.name==='jam-press')press=e.ts;
      if(e.ph==='X' && e.dur>=4000)spans.push([e.ts,e.tid,e.name,e.dur]);
    }
  });
  await session.send('Tracing.start',{categories:'devtools.timeline,blink.user_timing,toplevel,v8,gpu,audio',
    transferMode:'ReportEvents'});
  return async()=>{
    const done=new Promise(resolve=>session.once('Tracing.tracingComplete',resolve));
    await session.send('Tracing.end');
    await done;
    await session.detach();
    assert(press);
    const until=press+(config.seconds+1)*1e6;
    return spans.filter(a=>a[0]>=press-10000 && a[0]<until)
      .map(([ts,id,name,dur])=>[Math.round((ts-press)/100)/10,names.get(id)||id,name,Math.round(dur/100)/10])
      .sort((a,b)=>a[0]-b[0]);
  };
}
function summarize(d){
  const q=(ms,p)=>ms.slice().sort((a,b)=>a-b)[Math.ceil(ms.length*p)-1];
  const summary=v=>[q(v,.5),q(v,.95),Math.max(...v)];
  const delay=d.lit.map(([attack,,,,,after])=>Math.round((after-attack*1000/d.sr)*100)/100);
  return {idle:summary(d.idle),gaps:summary(d.ticks.map(t=>t[1])),delay:summary(delay),
    clickToQueue:d.queued,first:d.lit.find(a=>a[0]===d.queue[0][0])?.slice(3,6)??null,
    attacks:d.queue.length,lit:d.lit.length,
    underrun:d.endUnderrun===null?null:Math.round(d.endUnderrun-d.beginUnderrun),
    ...(d.clickUnderrun!==undefined?{
      clickUnderrun:d.endUnderrun===null?null:Math.round(d.endUnderrun-(d.clickUnderrun??0)),
      amp:[d.ampAtClick,d.ampAtQueue,d.ampAtEnd],
      returnC:d.lit.filter(a=>a[0]===287291&&a[1]===1).map(a=>Math.round((a[5]-a[0]*1000/d.sr)*100)/100)
    }:{})};
}

// Retain missed notes alongside timings. A fast frame that skips a whole
// contact cannot count as a zero-latency hit.
function report(paths){
  const trials=paths.map(file=>JSON.parse(fs.readFileSync(file,'utf8')));
  const first=trials[0];
  assert(first,'Supply one or more JAM_FRAMES captures');
  const runs=trials.map(d=>{
    assert.deepEqual(d.queue,first.queue,'Different played notes');
    for(const k of ['sr','chrome','dpr','gpu','view'])assert.deepEqual(d[k],first[k],k);
    assert.equal(d.app['optics/folio.js'],first.app['optics/folio.js']);
    const seen=new Set(d.lit.map(v=>v.slice(0,3).join('/')));
    assert.equal(seen.size,d.lit.length,'Repeated observation');
    const missed=d.queue.filter(q=>!seen.has(q.join('/')));
    const summary=summarize(d);
    const phase=ms=>ms<1000?'opening':ms<6250 && (ms+100)%2000<350?'changes':'between';
    const gaps={};
    for(const k of ['opening','changes','between']){
      const times=d.ticks.filter(t=>phase(t[0])===k).map(t=>t[1]).sort((a,b)=>a-b);
      gaps[k]=[times.length,times[Math.ceil(times.length*.95)-1],times.at(-1)];
    }
    const detail=d.config.detail ? {
      ink:d.ink,
      startRenders:d.activity.filter(([ms,name])=>ms<d.queued+500 && name==='render').length,
      outlineSamples:d.activity.filter(a=>a[1]==='points').map(a=>[a[0],a[2],a[3]]),
      neckUpdates:d.activity.filter(a=>a[1]==='neck.update').map(a=>[a[3],a[2]]),
      otherDraws:d.frames.filter(a=>a[1]==='other').length,
      missedContacts:d.contacts?.filter(v=>missed.some(m=>m[0]===v[0]&&m[1]===v[1])),
    } : undefined;
    return {page:d.app['index.html'],theme:d.config.theme,visual:d.config.visual,audio:d.config.audio,
      ...(d.config.warm?{warm:true}:{}),
      canvas:d.canvas,seconds:d.config.seconds,lead:d.lead,latencyMs:d.engine.latencyMs,firstTick:d.firstTick,...summary,
      // This is when the browser counter changed, not a timestamp for the lost samples.
      underrunObservations:d.dropouts,
      missed,phaseGaps:gaps,overBudget:d.ticks.filter(t=>t[1]>16.7).length,frames:d.ticks.length,detail};
  });
  return {chrome:first.chrome,gpu:first.gpu,viewport:first.config.viewport,view:first.view,dpr:first.dpr,
    sr:first.sr,optics:first.app['optics/folio.js'],runs};
}
// Verify the actual six-string G in the third bar. Its isolated high
// string used to consume a solo pass despite the other five emitters.
function checkChordLight(d){
  const frames=d.poses.filter(p=>{
    const [,kind,,ms]=d.frames[p.frame];
    return kind==='neck'&&ms>=4000&&ms<6000&&p.lamps.length===6&&
      p.active.filter(([,height,gain])=>gain>=.055).length>=3;
  });
  assert(frames.length,'No lit six-string G frames');
  for(const p of frames){
    assert.equal(d.frames[p.frame][5],8,'Dense Jam chord used the solo ray budget');
    assert.deepEqual(p.trace,frames[0].trace,'Lighting grid changed mid-chord');
  }
  console.log('Dense G, frames / trace / plate',frames.length,frames[0].trace,frames[0].plate);
}

async function main(){
  if(arg('check-light'))assert(config.visual==='high'&&config.detail&&config.seconds>6,
    'Use --check-light with High, --detail and the full passage');
  if(arg('gpu'))assert(config.visual==='high'&&config.detail&&!arg('tasks'),'Use --gpu with High --detail and no task trace');
  if(arg('pair'))assert(!config.detail&&!arg('warm'),'Use --pair for clean cold and warm timings only');
  if(arg('tasks'))assert(config.detail,'Use --tasks with --detail');
  const server=await serve(dir);
  let browser;
  try{
    browser=await chromium.launch({channel:'chrome',args:['--mute-audio']});
    const page=await browser.newPage({viewport:config.viewport,deviceScaleFactor:1,serviceWorkers:'block'});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.addInitScript(init,config);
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
    await page.waitForFunction(settledNeck,config.visual==='high',{timeout:150000});
    if(config.audio==='studio')await page.waitForFunction(()=>IntervalBand.instHd.electric==='ready'&&
      IntervalBand.instHd.pick==='ready'&&window.IntervalRoom?.status().live);
    const play=page.locator('[data-k="jam-play"]:visible').first();
    if(arg('warm')){
      config.warm=true;
      await play.click();
      await page.waitForFunction(()=>pc.jam.playing&&IntervalBand.playing);
      await page.waitForFunction(()=>!pc.jam.playing&&!IntervalBand.playing,null,{timeout:25000});
      await page.waitForFunction(settledNeck,config.visual==='high',{timeout:150000});
    }
    async function capture(output){
      await page.evaluate(instrument,config);
      if(arg('gpu'))await page.evaluate(require('./jam_gpu.cjs').measureGPU);
      const tasks=arg('tasks')?await traceTasks(page):null;
      await play.click();
      await page.waitForFunction(()=>pc.finished,null,{polling:100,timeout:25000});
      const result=await page.evaluate(()=>pc.data);
      if(arg('gpu')){
        result.gpuMicros=await page.evaluate(()=>pc.readGPU());
        console.log('Active GPU draws, count and median / p95 / max ms',require('./jam_gpu.cjs').summarizeGPU(result.gpuMicros));
      }
      if(tasks)result.tasks=await tasks();
      assert.deepEqual(errors,[]);
      assert.deepEqual(result.marks.slice(0,4),['C','F','G','C']);
      assert(!/SwiftShader|llvmpipe|Basic Render Driver/i.test(result.gpu));
      assert.equal(result.engine.engine,'audio worklet');
      assert(result.ticks.length && result.lit.length && result.lit.every(a=>
        a[6]===(config.visual==='high'?'path-traced':'standard') &&
        result.queue.some(e=>e[0]===a[0]&&e[1]===a[1]&&e[2]===a[2])));
      const app=snapshot(dir,['index.html','optics/folio.js']);
      const summary=summarize(result);
      console.log(app['index.html'].slice(0,12),config,summary);
      if(result.startup)console.log('After Play (ms)',result.startup,'Ink impressions and requested pixels',result.ink);
      if(output)fs.writeFileSync(output,
        JSON.stringify({app,config,chrome:browser.version(),summary,...result})+'\n',{flag:'wx'});
      if(arg('check-light'))checkChordLight(result);
      return result.queue;
    }
    const output=process.env.JAM_FRAMES;
    const queue=await capture(output);
    if(arg('pair')){
      // Let the entire first performance finish, just as --warm does.
      await page.waitForFunction(()=>!pc.jam.playing&&!IntervalBand.playing,null,{timeout:25000});
      await page.waitForFunction(settledNeck,config.visual==='high',{timeout:150000});
      config.warm=true;
      const repeat=await capture(output&&output.replace(/(?:\.json)?$/,'.warm.json'));
      assert.deepEqual(repeat,queue,'The repeat played different notes');
    }
    if(await page.evaluate(()=>IntervalBand.playing))await play.click();
    await page.waitForFunction(()=>!IntervalBand.playing);
    assert.deepEqual(errors,[]);
  }finally{await browser?.close();server.close()}
}
if(process.argv[2]==='--report')console.log(JSON.stringify(report(process.argv.slice(3)),null,2));
else main().catch(e=>{console.error(e);process.exitCode=1});
