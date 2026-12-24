// Observe unmodified Jam edits, then replay the actual per-string strike offsets
// with the note clock held at the changing third. Everything runs in fresh contexts.
const {run,settle,refresh,checkLight}=require('../../controls-dec12/probe.cjs');
const {install}=require('../variant.cjs');
const assert=require('node:assert/strict');

async function start(p){
  await p.waitForFunction(()=>window.IVJam?.snapshot()?.song);
  await p.evaluate(()=>{
    const j=document.querySelector('.iv-jam').__jam,B=IntervalBand,song=structuredClone(j.song());
    song.sections[0].chords=['I','IV','V','I'].map(r=>[B.chordOf(r)]);
    song.sections[0].bars=4;
    B.saveSong(B.songId,song);j.selectSection(0);
    const audio=j.api.audio, audition=audio.audition.bind(audio);
    study.calls=[];
    audio.audition=(notes,opts)=>{study.calls.push(notes);return audition(notes,opts)};
  });
  await p.click('[data-k="jam-mode:write"]');
  await settle(p);
}

async function edit(p,name,theme,trace,save){
  await p.evaluate(()=>{study.frames=[];study.calls=[];study.strikes=[];});
  const key=name==='F'?'jam-bar-1':'ivs-qual-min';
  await p.click('[data-k="'+key+'"]');
  await p.waitForFunction(()=>study.strikes.length && study.frames.some(f=>f.notes.length));
  await p.waitForFunction(()=>{
    const x=study.board.area.getBoundingClientRect().left;
    if(x!==study.lastX){study.lastX=x;study.moved=performance.now()}
    return performance.now()-study.moved>460;
  });
  const event=await p.evaluate(()=>{
    const {calls,strikes,frames}=study;
    const active=frames.filter(f=>f.at>=strikes[0][0].at && f.notes.length);
    return {strikes,pitches:calls.at(-1),observed:active.length,lights:active.every(f=>f.notes.some(n=>n.I>0)),
      stamps:active.slice(0,16).map(f=>Math.round(f.at-strikes[0][0].at))};
  });
  assert.equal(event.strikes.length,1);
  assert(event.lights&&event.observed);
  const third=name==='F'?9:8;
  assert.deepEqual(Array.from(new Set(event.pitches.map(m=>m%12))).sort((a,b)=>a-b),[0,5,third]);
  await p.evaluate(()=>{
    const b=document.querySelector('.iv-jam').__jam.board;
    b.zoomBy(b.fitFw({from:2,to:6})/b.fw);
    b.scroller.scrollTo({left:0,behavior:'instant'});
  });
  await settle(p);await refresh(p);
  const sample=await p.evaluate(({strike,third})=>{
    const s=study.board;
    const rect=s.host.getBoundingClientRect();
    const target=strike.filter(h=>h.midi%12===third).map(h=>{
      const k=s.marks.find(k=>k.id===h.id);
      const r=k.shapeEl.getBoundingClientRect();
      return {id:h.id,label:k.el.dataset.label,x:r.x+r.width/2,y:r.y+r.height/2,at:h.at,width:r.width,visible:r.left>rect.left&&r.right<rect.right};
    }).find(t=>t.visible);
    if(!target)throw Error('Third outside board');
    const lights=s.lights;
    s.hand=s.hov=null;s.t0.clear();s.tOff.clear();s.amp.clear();s.tau.clear();
    for(const {id,at,amp,tau} of strike){
      s.t0.set(id,at);s.amp.set(id,amp);s.tau.set(id,tau);s.tapIds.add(id);
    }
    s.lights=function(){return lights.call(this,target.at+180)};
    study.restore=()=>{s.lights=lights;s.t0.clear();s.amp.clear();s.tau.clear();s.tOff.clear()};
    study.frames=[];s.valid=null;s.cvSig='';s.schedule(false);
    return {target,clip:{x:Math.floor(rect.x),y:Math.floor(rect.y),width:Math.ceil(rect.right)-Math.floor(rect.x),height:Math.ceil(rect.bottom)-Math.floor(rect.y)},
      rings:s.marks.map(k=>k.rings?.length||0),scale:s.dpr};
  },{strike:event.strikes[0],third});
  assert.equal(sample.target.label,name==='F'?'A':'A♭');
  await p.waitForFunction(()=>study.frames.length);
  if(trace)await p.waitForFunction(()=>study.board.traceReport.done||window.traceError);
  const frame=await p.evaluate(()=>({last:study.frames.at(-1),trace:study.board.traceReport,error:window.traceError}));
  assert(!frame.error,frame.error);
  if(trace)assert.equal(frame.trace.spp,96);
  assert(checkLight(frame.last));
  assert(frame.last.notes.some(n=>n.id===sample.target.id&&n.I>0));
  const file=theme+'-'+(trace?'pc':'fast')+'-'+name+'.png';
  const hash=save(file,await p.screenshot({clip:sample.clip}));
  await p.evaluate(()=>study.restore());
  console.log(file,sample.target.label,event.observed);
  return {file,hash,...sample,...event,...frame};
}
async function desktop(p){
  await refresh(p);
  await p.waitForFunction(()=>study.board.traceReport?.done||window.traceError);
  const point=await p.locator('.iv-at-neck g.k-tonic[data-id="4:1"]').evaluate(el=>{
    const r=el.querySelector('.udf-n-shape').getBoundingClientRect();const z=IntervalScale.z();return {x:(r.left+r.width/2)*z,y:(r.top+r.height/2)*z};
  });
  const baseline=await p.evaluate(()=>{
    const s=study.board;
    if(!s.traceReport.spp)throw Error('Trace unavailable');
    study.strikes=[];study.frames=[];study.draws=[];
    const draw=window.trace1121;
    window.trace1121=b=>{
      const prev=b.traceReport;
      draw(b);
      if(b===s&&b.traceReport!==prev&&b.faces?.length)
        study.draws.push({t:performance.now(),spp:b.traceReport.spp,visible:b.host.querySelector('.pt1121')?.style.display==='block'});
    };
    return {w:s.cw,h:s.ch,totals:s.traceTotals,stats:s.traceReport,count:s.marks.length};
  });
  await p.mouse.click(point.x,point.y);
  await p.mouse.move(1,1);
  await p.waitForFunction(()=>study.draws.length>=3 && study.draws.at(-1).t-study.draws[0].t>640);
  const live=await p.evaluate(()=>({draws:study.draws,strikes:study.strikes,totals:study.board.traceTotals,error:window.traceError}));
  assert(!live.error,live.error);
  assert(live.draws.every(d=>d.spp===4&&d.visible));
  assert.deepEqual(live.strikes.at(-1).map(n=>n.id),['4:1']);
  const intervals=live.draws.slice(1).map((d,i)=>d.t-live.draws[i].t).sort((a,b)=>a-b);
  const median=intervals[Math.floor(intervals.length*.5)],p95=intervals[Math.floor(intervals.length*.95)];
  console.log('desktop',baseline.w,baseline.h,live.draws.length,median,p95,live.totals);
  return {viewport:p.viewportSize(),logical:await p.evaluate(()=>({width:innerWidth,height:innerHeight,dpr:devicePixelRatio})),baseline,live,median,p95};
}
run(async(open,save)=>{
  const runs=[];
  const mode=process.argv[3]||'all';
  const prepare=pc=>async p=>{
    p.on('pageerror',e=>console.error(e.message));
    await install(p,{pc,refined:true});
  };
  if(mode!=='desktop')for(const theme of ['light','dark'])for(const trace of [false,true]){
    const p=await open({jam:true,theme,beforeLoad:prepare(trace)});
    await start(p);
    for(const name of ['F','Fm'])runs.push(await edit(p,name,theme,trace,save));
    await p.close();
  }
  if(mode!=='jam')for(const viewport of [{width:1366,height:768},{width:3440,height:1440}]){
    const p=await open({theme:'dark',beforeLoad:prepare(true)});
    await p.setViewportSize(viewport);
    await settle(p);
    runs.push(await desktop(p));await p.close();
  }
  return runs;
}).catch(e=>{console.error(e);process.exitCode=1});
