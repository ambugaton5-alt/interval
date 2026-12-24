// Adjacent string selection in One string. Keep timing separate from pixel tests.
// Use --detail for individual frames and GL calls, never during paired playback.
'use strict';
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {root,serve,snapshot}=require('../../render/truth/set-1121/jam/build.cjs');
const {profile}=require('../../render/truth/set-1121/jam/preview.cjs');
const flag=name=>process.argv.includes('--'+name);
const dir=process.env.INK_DIR||root;
function observe(detail) {
  Object.defineProperty(window,'IntervalFolioLit',{configurable:true,set(fl){
    Object.defineProperty(window,'IntervalFolioLit',{value:fl,configurable:true});
    const live=fl.liveStep;
    fl.liveStep=function(...args){
      const active=live.apply(this,args);
      if(this.svg?.matches('.udf-neck'))this.host.surface=this;
      return active;
    };
  }});
  const out=window.logMoves=[];
  let run;
  const t=()=>performance.now()-run.click;
  document.addEventListener('click',e=>{
    const host=e.target.closest('.udf-sname')?.closest('.udf-board');
    if(!host?.surface)return;
    const s=host.surface, start=s.study[1], frames=[], costs=[];
    run={start,frames,costs,click:performance.now()};
    out.push(run);
    const lens=host.closest('.iv-ln-neck');
    const observer=new MutationObserver(changes=>{
      for(const r of changes)if([...r.removedNodes].includes(lens))run.detached=true;
    });
    if(lens)observer.observe(lens.parentNode,{childList:true});
    requestAnimationFrame(function frame(){
      frames.push([t(),s.study?.[1],s.cw,s.ch,s.studyMove?1:0,window.porcelain?.spp]);
      if(t()<550)requestAnimationFrame(frame);
      else{observer.disconnect();run.done=true;run=null}
    });
  },true);
  if(!detail)return;
  const time=(obj,key)=>{
    const old=obj[key];
    obj[key]=function(...args){
      if(!run)return old.apply(this,args);
      const begin=t(),result=old.apply(this,args),ms=t()-begin;
      if(ms>=.5)run.costs.push([begin,key,ms]);
      return result;
    };
  };
  for(const k of ['getError','texImage2D','texSubImage2D','copyTexSubImage2D','generateMipmap','drawArrays','readPixels','clientWaitSync'])
    time(WebGL2RenderingContext.prototype,k);
  window.timeBoard=host=>{
    const s=host.surface;
    for(const k of ['frame','measureAll','reink','liveStep','resize'])time(s,k);
    time(host.__udf,'update');
    if(window.porcelain)time(window.porcelain,'frame');
  };
}
(async()=>{
  const high=!flag('standard'),detail=flag('detail'),tier=high?'high':'standard';
  const mode=!high?null:flag('baked')?'precomputed':'path-traced';
  const server=await serve(dir);
  const browser=await chromium.launch({channel:'chrome',args:['--mute-audio']});
  try{
    const p=await browser.newPage({serviceWorkers:'block',viewport:{width:1366,height:768}});
    const errors=[];
    if(mode==='precomputed')await p.route('**/optics/crown.bin*',()=>{});
    p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
    p.on('console',m=>{if(/studio render failed|surface off|Folio is using/.test(m.text()))console.error(m.text())});
    await p.addInitScript(profile,{phone:false,tier,theme:flag('day')?'light':'dark'});
    await p.addInitScript(observe,detail);
    await p.goto(server.url+'index.html#/fretboard/string?key=E');
    const b=p.locator('.udf-board:visible').first();
    await b.scrollIntoViewIfNeeded();
    await p.waitForFunction(mode=>[...document.querySelectorAll('.udf-board')].some(el=>el.surface?.study &&
      el.__udf.scene.selectString && el.surface.pcTrace===!!mode) &&
      (!mode||window.porcelain?.ready&&porcelain.mode===mode),mode,{timeout:150000});
    await p.evaluate(()=>document.fonts.ready.then(()=>true));
    if(mode==='path-traced'&&flag('settled'))await p.waitForFunction(()=>window.porcelain.spp===256);
    await p.waitForTimeout(750);
    const first=await b.evaluate(el=>{
      window.timeBoard?.(el);
      const scene=el.__udf.scene;
      return scene.activeString??[...scene.isolate][0];
    });
    const next=first===0?1:first-1;
    for(const lane of [next,first,next]){
      await b.locator('.udf-sname[data-string="'+lane+'"] rect').click();
      await p.waitForFunction(()=>logMoves.at(-1)?.done);
      await p.waitForTimeout(350);
    }
    const moves=await p.evaluate(()=>logMoves);
    assert.deepEqual(errors,[]);
    const round=n=>+n.toFixed(1);
    const results=moves.map(({frames,costs,start,detached})=>{
      const end=frames.at(-1)[1];
      assert(Number.isFinite(end)&&Math.abs(start-end)>10);
      const moved=frames.find(f=>Math.abs(f[1]-start)>.1);
      const finish=frames.findIndex(f=>!f[4]&&Math.abs(f[1]-end)<.1);
      assert(finish>0);
      const list=frames.slice(0,finish+1);
      return {firstMove:round(moved[0]),settled:round(list.at(-1)[0]),steps:list.length,
        largest:round(Math.max(...list.map((f,i)=>Math.abs(f[1]-(list[i-1]?.[1]??start))))),
        gap:round(Math.max(...list.map((f,i)=>f[0]-(list[i-1]?.[0]??0)))),detached:!!detached,
        ...(detail?{frames:list.map(a=>a.map(x=>x==null?null:round(x))),costs:costs.filter(a=>a[2]>=1).map(([t,k,ms])=>[round(t),k,round(ms)])}:{})};
    });
    console.log(JSON.stringify({tier,mode,chrome:browser.version(),app:snapshot(dir,['index.html','optics/folio.js']),results}));
  }finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
