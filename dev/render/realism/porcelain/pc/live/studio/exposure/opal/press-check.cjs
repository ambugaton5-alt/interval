// Measure repeated presses separately from the first one. Use the package's
// own input and lamp paths. No screenshots or GPU readback in the loop.
'use strict';
const assert=require('node:assert/strict');
const path=require('node:path'),fs=require('node:fs');
const {chromium}=require('playwright');
const {serve}=require('../../../../check.cjs');
const {routes}=require('../../../../launcher.cjs');
const dir=process.env.INTERVAL_STUDIO_DIR||require('./build.cjs').destination;
const output=process.argv[2];

async function run(url){
  const ctx=await chromium.launchPersistentContext('',{channel:'chrome',headless:true,
    viewport:{width:3440,height:1440},deviceScaleFactor:1,ignoreDefaultArgs:['about:blank'],
    args:['--app=data:text/html,presses','--mute-audio','--no-first-run','--no-default-browser-check']});
  const errors=[];
  try{
    const page=ctx.pages()[0];
    page.on('pageerror',e=>errors.push(e.message));
    await page.addInitScript(()=>{
      const rows=window.pressTimes=[];
      addEventListener('ivl-notes',e=>{
        const t=rows.at(-1);
        if(!t||t.lit||e.detail?.src!=='audition')return;
        t.audition=performance.now();
        t.latency=(window.IntervalFeel?.lastLatency||0)*1000;
      },true);
      addEventListener('pointerdown',e=>{
        const t={id:window.nextPress,input:e.timeStamp,received:performance.now()};
        rows.push(t);
        function tick(){
          const p=window.porcelain;
          if(p.active.some(v=>v.id===t.id&&v.z<0))t.down??=performance.now();
          if(p.active.some(v=>v.id===t.id&&v.gain>.01))t.inlay??=performance.now();
          if(p.lamps.includes(t.id)){
            t.lit=performance.now();
            t.projectors=p.lamps.length;
            t.strike=p.board.t0.get(t.id);
          }
          else requestAnimationFrame(tick);
        }
        requestAnimationFrame(tick);
      },true);
    });
    await page.goto(url+routes.neck);
    await page.waitForFunction(()=>window.porcelain?.ready&&porcelain.count===84);
    const points=await page.evaluate(()=>{
      const s=porcelain.board,b=s.under.getBoundingClientRect(),z=IntervalScale.z();
      return s.marks.filter(k=>k.id.startsWith('3:')||k.id.startsWith('2:')).map(k=>({
        id:k.id,x:(b.x+k.x)*z,y:(b.y+k.y)*z
      })).filter(p=>p.x>0&&p.x<innerWidth*z&&p.y>0&&p.y<innerHeight*z);
    });
    const first=points.find(p=>p.id==='3:9');
    assert(first);
    const order=[first,...points.filter(p=>p!==first)];
    for(const {id,x,y} of order){
      await page.mouse.move(x,y);
      await page.waitForFunction(id=>porcelain.active.some(m=>m.id===id&&m.z>.5)&&!porcelain.lamps.includes(id),id);
      await page.evaluate(id=>window.nextPress=id,id);
      await page.mouse.down();
      await page.waitForFunction(id=>pressTimes.at(-1)?.id===id&&pressTimes.at(-1).lit,id);
      await page.mouse.up();
    }
    const data=await page.evaluate(()=>({gpu:porcelain.gpu,visual:IntervalQuality.tier('visual'),
      times:pressTimes.map(t=>({id:t.id,dispatch:+(t.received-t.input).toFixed(1),
        audition:+(t.audition-t.input).toFixed(1),scheduledWait:+t.latency?.toFixed(1),
        strike:+(t.strike-t.input).toFixed(1),down:+(t.down-t.input).toFixed(1),
        inlay:+(t.inlay-t.input).toFixed(1),projectors:t.projectors,
        lamp:+(t.lit-t.input).toFixed(1),afterStrike:+(t.lit-t.strike).toFixed(1)}))}));
    assert.deepEqual(errors,[]);
    assert.equal(data.visual,'high');
    assert.equal(data.times.length,order.length);
    assert(data.times.every(t=>Number.isFinite(t.afterStrike)&&t.afterStrike>=0&&t.inlay<=t.lamp));
    assert(data.times.length>=12);
    function summarize(key){
      const a=data.times.slice(1).map(t=>t[key]).filter(Number.isFinite).sort((a,b)=>a-b);
      return {n:a.length,median:a[Math.floor(a.length/2)],p95:a[Math.ceil(.95*a.length)-1],max:a.at(-1)};
    }
    const report={method:'Muted Chrome, 3440 by 1440. Pointer down to first animation callback observing the state in ms. Lamp is one of six projected sources. Inlay is the light on the face.',
      first:data.times[0],subsequent:{down:summarize('down'),inlay:summarize('inlay'),lamp:summarize('lamp')},...data};
    console.log(report);
    if(output)fs.writeFileSync(output,JSON.stringify(report,null,2)+'\n');
  }finally{await ctx.close()}
}
serve(path.join(dir,'Interval Prototype.exe'),run).catch(e=>{console.error(e);process.exitCode=1});
