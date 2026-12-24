'use strict';
// Observe cold High on Map without readbacks, screenshots or a synthetic RAF.
// Keep this separate from the fixed-time pixel and cancellation assertions.
const fs=require('node:fs'),assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {root,snapshot,serve}=require('../../render/truth/set-1121/jam/build.cjs');
const {boot,route,viewport:normal}=require('../../tests/first_strike.cjs');
const {events}=require('../../render/ink/response/passage.json');
const viewport=process.argv.includes('--wide')?{width:3440,height:1440}:normal;
const theme=process.argv.includes('--day')?'light':'dark';
async function time(event){
  const next=()=>new Promise(requestAnimationFrame);
  const t=porcelain,s=t.board,c=s.under.nextElementSibling,gl=c.getContext('webgl2');
  const debug=gl.getExtension('WEBGL_debug_renderer_info');
  const gpu=debug&&gl.getParameter(debug.UNMASKED_RENDERER_WEBGL);
  const {s:lane,midi:n,f,velocity:v,end,at}=event,id=lane+':'+f;
  const voice={inst:'gtr',s:lane,scoreAttack:1},ticks=[];
  await next();
  const origin=performance.now();
  const clock={gen:1,sr:48000,nowFrame:()=>Math.round(48*(performance.now()-origin))};
  try{
    IntervalNib.events(clock,[{...voice,k:'pluck',n,v,f:0},{...voice,k:'damp',f:Math.round((end-at)*clock.sr)}],
      {board:s.host,s:lane,f,dur:end-at});
    let last=0,ready=0,linked=0,complete=0;
    const round=v=>+v.toFixed(2);
    while(!complete||ticks.length<complete+14){
      const stamp=await next(),now=performance.now()-origin;
      if(now>5000||t.traceError||t.error||!t.ready||s!==t.board||document.hidden)throw Error('Interrupted startup');
      if(!ready&&now>=35&&t.lamps.includes(id)){
        handoff.gate=false;ready=now;
      }
      if(!ready)continue;
      if(!linked&&t.mode==='path-traced')linked=now;
      if(!complete&&t.traceWeight===1)complete=ticks.length+1;
      const k=t.active.find(a=>a.id===id);
      if(!k||t.lamps.length!==1||t.lamps[0]!==id)throw Error('Lost G during startup at '+now);
      ticks.push({at:round(now-ready),gap:last?round(stamp-last):0,weight:t.traceWeight||0,spp:t.spp,
        gain:round(k.gain),height:round(k.height)});
      last=stamp;
    }
    const gaps=ticks.slice(1).map(v=>v.gap).sort((a,b)=>a-b);
    const waiting=ticks.filter(v=>!v.weight);
    if(waiting.length>4&&waiting.at(-1).gain>=waiting[0].gain)throw Error('Prepared lamp stalled');
    return {gpu,canvas:[c.width,c.height],preparedFrames:waiting.length,firstMs:round(linked-ready),fullMs:ticks[complete-1].at,
      p95:gaps[Math.ceil(.95*gaps.length)-1],max:gaps.at(-1),over33:gaps.filter(g=>g>33.4).length,ticks};
  }finally{IntervalNib.stop(clock)}
}
async function main(){
  const dir=process.env.INK_DIR||root,server=await serve(dir);
  let browser;
  try{
    browser=await chromium.launch({channel:'chrome',args:['--mute-audio']});
    const p=await browser.newPage({viewport,screen:viewport,deviceScaleFactor:1,serviceWorkers:'block'}),errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    await p.addInitScript(boot,theme);
    await p.goto(server.url+route,{waitUntil:'domcontentloaded'});
    await p.waitForFunction(()=>handoff.waiting&&porcelain.ready&&porcelain.count===84&&
      porcelain.mode==='precomputed'&&!porcelain.board.inkMotion,null,{timeout:145000});
    const {ticks,...row}=await p.evaluate(time,events[0]);
    assert.deepEqual(errors,[]);
    const report={app:snapshot(dir,['index.html','optics/folio.js']),route,viewport,theme,chrome:browser.version(),...row};
    console.log(JSON.stringify(report));
    if(process.env.MOTION_REPORT)fs.writeFileSync(process.env.MOTION_REPORT,
      JSON.stringify({...report,ticks},null,2)+'\n',{flag:'wx'});
  }finally{await browser?.close();server.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1});
