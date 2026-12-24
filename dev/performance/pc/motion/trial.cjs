// Unrecorded High workload on a disposable Map. INK_DIR selects a frozen build.
'use strict';
const fs=require('node:fs'), assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {serve,root,snapshot}=require('../../../render/truth/set-1121/jam/build.cjs');
const dir=process.env.INK_DIR||root;
const flag=name=>process.argv.includes('--'+name);
const seconds=Number(process.env.MOTION_SECONDS||6);
const viewport=flag('wide')?{width:3440,height:1440}:{width:1366,height:768};
const theme=flag('day')?'light':'dark';
const route='index.html#/fretboard/shapes?box=all&seams=map';
const ids=['0:5','1:7','2:7','3:5','4:5','5:5'],midi=[45,52,57,60,64,69];
async function open(browser,server){
  const p=await browser.newPage({viewport,screen:viewport,deviceScaleFactor:1,serviceWorkers:'block'});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  await p.addInitScript(theme=>{
    localStorage.setItem('interval.tour.v1','done');
    localStorage.setItem('interval.prefs.v1',JSON.stringify({theme,labels:'notes'}));
    localStorage.setItem('interval.quality.visual','high');
  },theme);
  await p.goto(server.url+route,{waitUntil:'domcontentloaded'});
  await p.waitForFunction(()=>window.porcelain?.mode==='path-traced'&&porcelain.count===84&&
    porcelain.spp===256&&!porcelain.active.length&&!porcelain.board.inkMotion,null,{timeout:145000});
  return {p,errors};
}
async function measure({mode,ids,midi,seconds}){
  const t=porcelain,B=IntervalBand,{ctx}=B.transport,visual=mode!=='audio'&&mode!=='idle';
  const audio=mode!=='idle'&&mode!=='light',pan=mode==='pan'||mode==='edit',edit=mode==='edit';
  const board=()=>t.board,scroller=()=>board().host.querySelector('.udf-scroller');
  const stats=()=>{
    const x=ctx.playbackStats||ctx.playoutStats;
    return [x?.underrunEvents,x?.underrunDuration,performance.memory?.usedJSHeapSize];
  };
  const next=()=>new Promise(requestAnimationFrame);
  const round=n=>+n.toFixed(2);
  const summary=a=>{
    if(!a.length)return null;
    a.sort((a,b)=>a-b);
    const q=v=>round(a[Math.ceil(a.length*v)-1]);
    return {n:a.length,p50:q(.5),p95:q(.95),p99:q(.99),max:q(1)};
  };
  const gaps=[],cadence=[],lead=[],lags=[],edits=[],counts={},pending=[],samples=[];
  const at=ctx.currentTime+.42,start=performance.now(),dur=1.14,period=1.24;
  let event=0,move=0,turn=0,last,stamp,chords=0,light=0,lamps=0,xmin=Infinity,xmax=-Infinity;
  let draws,initial,watch=30,first,previous,lowSpp=256,missed=0,hits,captures,poses=0,lastInk;
  const key=name=>Array.from(document.querySelectorAll('[data-k="'+name+'"]')).find(k=>k.getClientRects().length);
  for(;;){
    const tick=await next(),now=performance.now(),heard=B.clock.heardSec(),time=heard-at;
    if(document.hidden||ctx.state!=='running'||now-start>(seconds+5)*1000)throw Error('Clock stalled or page backgrounded');
    if(t.error||t.traceError||t.lost||t.mode!=='path-traced'||!board()?.under?.isConnected||
        (!edit&&t.spp!==256))throw Error('Lost traced scene');
    if(time>=seconds)break;
    if((audio||visual)&&event<=seconds-.35&&time+.8>=event){
      const when=at+event;
      if(audio){
        lead.push((when-ctx.currentTime)*1000);
        for(const [str,note] of midi.entries()){
          const contact=mode==='ink'?{board:scroller(),s:str,f:+ids[str].split(':')[1]}:undefined;
          if(!B.noteAt(note,when,{str,vel:.62,dur,exact:true,releaseAt:when+dur,contact}))throw Error('Guitar unavailable');
        }
      }
      if(visual)pending.push(when);
      event+=period;chords++;
    }
    if(pending.length&&heard+.055>=pending[0]&&board().ready){
      const when=pending.shift();
      if(mode!=='ink'||!window.IntervalNib?.contactLight)
        board().strike(ids,{tap:true,starts:ids.map(()=>now+(when-heard)*1000),amp:.62/.7,tau:.9,dur});
      if(previous!=null)missed++;
      previous=when;
    }
    if(time<0)continue;
    if(!initial){initial=stats();draws=t.draws;first=now;hits=t.pairHits;captures=t.pairCaptures}
    if(last!=null){gaps.push(now-last);cadence.push(tick-stamp)}
    last=now;stamp=tick;
    lowSpp=Math.min(lowSpp,t.spp);
    if(board().nibPoses?.size===6 && lastInk!==board().nibPoses){
      lastInk=board().nibPoses;
      poses++;
    }
    const n=t.lamps.length;
    if(n===6){
      if(!ids.every(id=>t.lamps.includes(id)))throw Error('Unexpected stop');
      light++;
      // Last chord's release can keep all lamps on. Require a new attack
      // above the previous tail on every string before counting this one.
      if(previous!=null&&heard>=previous&&ids.every(id=>t.active.some(a=>a.id===id&&a.gain>.45))){
        lags.push((heard-previous)*1000);previous=null;
      }
    }
    lamps=Math.max(lamps,n);
    const tag=t.motionSpp;
    counts[tag]=(counts[tag]||0)+1;
    if(pan){
      const left=scroller()?.scrollLeft;
      if(Number.isFinite(left)){xmin=Math.min(xmin,left);xmax=Math.max(xmax,left)}
      if(time>=move){board().host.__udf.glide(move%1.5===0?10:3,false);move+=.75}
    }
    if(edit){
      const label=turn%2?'notes':'degrees';
      const k=()=>board().marks.find(k=>k.id==='3:9')?.lab?.textContent;
      if(time>=.7+turn*2.5&&seconds-time>.6){
        const start=performance.now(),before=k(),draw=t.draws,open=key('at-nb-labels');
        if(!open)throw Error('Labels menu missing');
        open.click();
        const option=key('at-nb-labels:'+label);
        if(!option)throw Error('Label option missing');
        const opened=performance.now();
        option.click();
        edits.push({label,at:round(time),before,start,draw,menuMs:round(opened-start),selectMs:round(performance.now()-opened)});
        turn++;
      }
      const e=edits.at(-1);
      if(e&&e.start!=null&&now>e.start&&t.draws>e.draw&&k()&&k()!==e.before){
        e.after=k();e.changeMs=round(now-e.start);delete e.start;delete e.draw;
      }
    }
    if(time>=watch){samples.push([round(time),...stats()]);watch+=30}
  }
  const end=stats();
  const elapsed=round((performance.now()-first)/1000),commands=t.draws-draws;
  const reuse=hits==null?null:{hits:t.pairHits-hits,captures:t.pairCaptures-captures};
  if(audio)while(B.clock.heardSec()<at+event-period+dur+.45)await next();
  return {mode,seconds:elapsed,poses,frames:summary(gaps),raf:summary(cadence),
    over16_7:gaps.filter(x=>x>16.7).length,over25:gaps.filter(x=>x>25).length,over50:gaps.filter(x=>x>50).length,
    chords,minimumLeadMs:lead.length?round(Math.min(...lead)):null,firstSixObservedMs:summary(lags),sixFrames:light,maxLamps:lamps,
    missed:missed+Number(previous!=null)+pending.length,lowSpp,reuse,
    spanPx:pan?round(xmax-xmin):null,edits,draws:commands,counts,
    underruns:end[0]==null?null:end[0]-initial[0],underrunMs:end[1]==null?null:round((end[1]-initial[1])*1000),
    heapMB:[initial[2],end[2]].map(n=>n?round(n/1048576):null),samples};
}
async function main(){
  assert(Number.isFinite(seconds)&&seconds>=4);
  const server=await serve(dir);
  let browser;
  try{
    browser=await chromium.launch({channel:'chrome',args:['--mute-audio']});
    const {p,errors}=await open(browser,server);
    const {x,y,...info}=await p.evaluate(({ids,midi})=>{
      const t=porcelain,s=t.board,k=s.marks.find(k=>k.id==='5:5'),b=s.under.getBoundingClientRect(),z=IntervalScale.z();
      if(!ids.every((id,i)=>s.pitchOf(id)===midi[i]))throw Error('Unexpected tuning');
      const c=s.under.nextElementSibling,gl=c.getContext('webgl2'),ext=gl.getExtension('WEBGL_debug_renderer_info');
      const sc=s.host.querySelector('.udf-scroller');
      return {x:(b.left+k.x)*z,y:(b.top+k.y)*z,trace:t.traceSize,canvas:[c.width,c.height],range:sc.scrollWidth-sc.clientWidth,
        gpu:ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):null,timer:!!gl.getExtension('EXT_disjoint_timer_query_webgl2')};
    },{ids,midi});
    const report={app:snapshot(dir,['index.html','optics/folio.js']),route,theme,viewport,chrome:browser.version(),...info,runs:[]};
    console.log(report);
    await p.mouse.click(x,y,{delay:130});await p.mouse.move(2,2);
    await p.waitForFunction(()=>IntervalBand.primeVoice()&&IntervalBand.transport.outputGate&&
      IntervalBand.clock.ctx.state==='running'&&!porcelain.active.length);
    await p.waitForTimeout(650);
    report.sound=await p.evaluate(()=>({audio:IntervalQuality.tier('audio'),visual:IntervalQuality.tier('visual'),
      rate:IntervalBand.transport.ctx.sampleRate,engine:IntervalBand.transport.diagnostics().engine,scale:IntervalScale.z()}));
    for(const mode of flag('ink')?['six','ink']:['idle','audio','light','six','pan','edit']){
      if(mode==='pan'){
        await p.evaluate(()=>porcelain.board.host.__udf.zoomBy(1.18));
        await p.waitForFunction(w=>porcelain.traceSize[0]>w&&porcelain.spp===256&&!porcelain.board.inkMotion,
          info.trace[0],{timeout:145000});
        report.panTrace=await p.evaluate(()=>porcelain.traceSize);
      }
      const duration=mode==='edit'?seconds:Math.min(seconds,10);
      const limit=setTimeout(()=>p.close().catch(()=>{}),(duration+30)*1000);
      const row=await p.evaluate(measure,{mode,seconds:duration,ids,midi}).finally(()=>clearTimeout(limit));
      console.log(JSON.stringify(row));report.runs.push(row);
      assert.deepEqual(errors,[]);
      if(mode==='ink')assert(row.poses>=row.chords,'No six-string drawings');
      if(!['idle','audio'].includes(mode))assert(row.sixFrames>0&&row.firstSixObservedMs?.n+row.missed===row.chords);
      else assert.equal(row.maxLamps,0);
      if(row.spanPx!=null)assert(row.spanPx>50,'No camera travel');
      if(mode==='edit')assert(row.edits.length>=2&&row.edits.every(e=>e.changeMs>0&&e.after===(e.label==='degrees'?'3':'E')));
      await p.waitForFunction(()=>!porcelain.active.length);
      if(mode==='edit')await p.waitForFunction(()=>porcelain.spp===256&&porcelain.mode==='path-traced',null,{timeout:145000});
    }
    if(process.env.MOTION_REPORT)fs.writeFileSync(process.env.MOTION_REPORT,JSON.stringify(report,null,2)+'\n',{flag:'wx'});
    assert(report.runs.every(r=>r.minimumLeadMs===null||r.minimumLeadMs>0),'Guitar scheduled late');
    assert(report.runs.every(r=>r.missed===0),'Unobserved attack');
  }finally{await browser?.close();server.close()}
}
module.exports={open,ids,viewport};
if(require.main===module)main().catch(e=>{console.error(e);process.exitCode=1});
