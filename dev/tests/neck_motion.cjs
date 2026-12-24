// Real mounted Fretboard. Follow, direct manipulation and the printed
// subject must stay independent of one another. No screenshots during motion.
'use strict';
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {root,serve}=require('../render/truth/set-1121/jam/build.cjs');
const {profile}=require('../render/truth/set-1121/jam/preview.cjs');

async function check(browser,url,tier) {
  const phone=tier==='standard';
  const p=await browser.newPage({serviceWorkers:'block',viewport:phone?{width:390,height:820}:{width:1366,height:768}});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  await p.addInitScript(profile,{phone,tier,theme:phone?'light':'dark'});
  await p.addInitScript(()=>{
    Object.defineProperty(window,'IntervalFolioLit',{configurable:true,set(fl){
      Object.defineProperty(window,'IntervalFolioLit',{value:fl,configurable:true});
      const live=fl.liveStep;
      fl.liveStep=function(...args){
        const busy=live.apply(this,args);
        if(this.svg?.matches('.udf-neck')){
          this.host.surface=this;
          this.host.samples?.push({at:document.timeline.currentTime,aim:this.study,target:this.studyTarget,
            moving:!!this.studyMove,poses:this.nibPoses?.size||0});
        }
        return busy;
      };
    }});
  });
  await p.goto(url+'index.html#/fretboard/string?key=E');
  const b=p.locator('.udf-board:visible').first();
  await b.scrollIntoViewIfNeeded();
  await p.waitForFunction(()=>[...document.querySelectorAll('.udf-board')].some(el=>el.surface?.study && el.__udf.scene.selectString));
  if(!phone)await p.waitForFunction(()=>window.porcelain?.mode==='path-traced',null,{timeout:150000});
  await p.evaluate(()=>document.fonts.ready.then(()=>true));
  await p.waitForTimeout(750);
  const frames=n=>p.evaluate(async n=>{while(n--)await new Promise(requestAnimationFrame)},n);
  const current=()=>b.evaluate(el=>el.surface.study);
  const initial=await b.evaluate(el=>{
    const u=el.__udf;
    return {lane:u.scene.activeString??[...u.scene.isolate][0],n:u.geometry.n,aim:el.surface.study,pc:el.surface.pcTrace};
  });
  assert.equal(initial.pc,!phone);
  const first=initial.lane, next=first+1<initial.n?first+1:first-1;
  const select=async lane=>{
    await b.evaluate(el=>el.samples=[]);
    await b.locator('.udf-sname[data-string="'+lane+'"] rect').click();
    await p.waitForTimeout(340);
    await frames(2);
    return b.evaluate(el=>el.samples);
  };
  await b.evaluate(el=>{
    const neck=el.closest('.iv-ln-neck');
    const observer=new MutationObserver(records=>{
      if(records.some(r=>[...r.removedNodes].includes(neck)))el.detachedDuringMove=true;
    });
    observer.observe(neck.parentNode,{childList:true});
    el.stopWatching=()=>{observer.disconnect();return !!el.detachedDuringMove};
  });
  const transition=await select(next);
  assert.equal(await b.evaluate(el=>el.stopWatching()),false,'String selection detached the live neck');
  const last=transition.at(-1);
  console.log(tier,first,'->',next,transition.slice(0,12).map(r=>[Math.round(r.at-transition[0].at),r.aim?.[1]]));
  assert(last?.aim && Math.abs(last.aim[1]-initial.aim[1])>10);
  assert.deepEqual(last.aim,last.target);
  assert(transition.some(r=>r.moving && r.aim[1]!==initial.aim[1] && r.aim[1]!==last.aim[1]),'Missing intermediate aim');
  const direction=Math.sign(last.aim[1]-initial.aim[1]);
  let previous=initial.aim;
  for(const {aim,target} of transition){
    assert(aim && (aim[1]-previous[1])*direction>=-.01,'Lamp reversed or went out');
    assert(Math.abs(aim[1]-previous[1])<Math.abs(last.aim[1]-initial.aim[1])*.45,'Lamp skipped most of the move');
    assert(Math.abs(aim[0]-target[0])<.1,'Lamp slid along the string');
    previous=aim;
  }
  await p.waitForTimeout(550);
  if(!phone)await p.waitForFunction(()=>window.porcelain?.mode==='path-traced'&&porcelain.spp===256);
  const rapid=await b.evaluate(async(el,first)=>{
    const s=el.surface,u=el.__udf,tick=()=>new Promise(requestAnimationFrame);
    const scene=u.scene, from=s.study;
    u.update({...scene,activeString:first});
    for(let i=0;i<6&&!s.studyMove;i++)await tick();
    await tick();
    const mid=s.study;
    u.update(scene);
    await tick();
    const resumed=s.study;
    await new Promise(resolve=>setTimeout(resolve,300));
    return {from,mid,resumed,end:s.study};
  },first);
  assert.notDeepEqual(rapid.mid,rapid.from);
  assert.deepEqual(rapid.resumed,rapid.mid,'Retarget jumped away from the last displayed beam');
  assert.deepEqual(rapid.end,rapid.from);
  // Adjacent inputs can get ahead of the actual light. Retarget before
  // the first move settles and check every displayed frame of the chase.
  const chase=await b.evaluate(async el=>{
    const u=el.__udf,s=el.surface,scene=u.scene,tick=()=>new Promise(requestAnimationFrame);
    const lane=scene.activeString??[...scene.isolate][0],step=lane<3?1:-1;
    el.samples=[];
    for(let i=1;i<=2;i++){
      const old=s.studyTarget;
      u.update({...scene,activeString:lane+i*step});
      for(let n=0;n<6 && s.studyTarget===old;n++)await tick();
      await tick();
    }
    const gap=u.geometry.ss, samples=el.samples.slice();
    u.update(scene);
    await new Promise(resolve=>setTimeout(resolve,340));
    return {gap,samples};
  });
  assert(chase.samples.some(r=>r.moving),'No adjacent motion during fast selection');
  assert(chase.samples.every(r=>Math.abs(r.aim[1]-r.target[1])<=chase.gap+1),'Beam trailed by more than a string');
  assert.deepEqual(chase.samples.at(-1).aim,chase.samples.at(-1).target);
  const far=next<initial.n/2?initial.n-1:0;
  assert((await select(far)).every(r=>!r.moving),'Long sweep across unrelated strings');
  await b.evaluate(el=>el.closest('.iv').dataset.motion='reduce');
  const near=far===0?1:far-1;
  const still=await select(near);
  assert(still.length && still.every(r=>!r.moving));
  assert(Math.abs(still.at(-1).aim[1]-last.aim[1])>10);
  await b.evaluate(el=>el.closest('.iv').dataset.motion='auto');
  await p.emulateMedia({reducedMotion:'reduce'});
  assert((await select(far)).every(r=>!r.moving));
  await p.emulateMedia({reducedMotion:'no-preference'});
  await b.evaluate(async(el,lane)=>{
    const u=el.__udf;
    u.update({...u.scene,activeString:lane});
    await new Promise(requestAnimationFrame);
    el.closest('.iv').dataset.studyLight='off';
  },near);
  await frames(3);
  assert.deepEqual(await b.evaluate(el=>[!!el.surface.study,!!el.surface.studyMove,el.hasAttribute('data-study')]),[false,false,false]);
  await b.evaluate(el=>el.closest('.iv').dataset.studyLight='auto');
  await frames(4);
  assert(await current());
  console.log(tier,'adjacent string, reversal, distant cut, both motion settings, Off and Auto passed');
  if(phone)await camera(p,b);
  assert.deepEqual(errors,[]);
  await p.close();
}

async function camera(p,b){
  const position=()=>b.evaluate(el=>el.__udf.scroller.scrollLeft);
  const advance=()=>b.evaluate(async el=>{
    const u=el.__udf;
    u.glide(u.geometry.to,false);
    for(let i=0;i<4;i++)await new Promise(requestAnimationFrame);
    return u.scroller.scrollLeft;
  });
  await b.evaluate(el=>{
    const u=el.__udf;
    u.zoomBy(1.35);
    u.scroller.scrollLeft=0;
    u.scroller.focus();
  });
  assert(await advance()>0);
  await p.keyboard.press('Home');
  const home=await position();
  assert.equal(home,0);
  await p.waitForTimeout(320);
  assert.equal(await position(),home,'Old camera took keyboard focus offscreen');
  await advance();
  await b.evaluate(el=>el.__udf.scroller.dispatchEvent(new PointerEvent('pointerdown',{pointerId:12,pointerType:'pen'})));
  const hand=await position();
  await p.waitForTimeout(250);
  assert.equal(await position(),hand,'The neck moved under a new press');
  await b.evaluate(el=>el.__udf.scroller.dispatchEvent(new PointerEvent('pointercancel',{pointerId:12,pointerType:'pen'})));
  await advance();
  const landed=await b.evaluate(async el=>{
    const u=el.__udf,s=u.scroller;
    el.closest('.iv').dataset.motion='reduce';
    await new Promise(requestAnimationFrame);
    return s.scrollWidth-s.clientWidth-s.scrollLeft;
  });
  assert(Math.abs(landed)<1,'Motion change did not complete the fit');
  await b.evaluate(el=>el.closest('.iv').dataset.motion='auto');
  for(const leftHanded of [false,true]){
    const result=await b.evaluate(async(el,leftHanded)=>{
      const u=el.__udf,s=u.scroller;
      u.update({...u.scene,leftHanded});
      u.fitRange({from:0,to:5});
      await new Promise(resolve=>setTimeout(resolve,900));
      const g=u.geometry;
      const point=f=>(g.lh?g.length-g.center(f):g.center(f))-s.scrollLeft;
      const f=g.to;
      const start=point(f);
      u.nudge(f-5);
      await new Promise(requestAnimationFrame);
      u.nudge(f);
      await new Promise(resolve=>setTimeout(resolve,650));
      return {start,end:point(f),width:s.clientWidth,r:g.r};
    },leftHanded);
    console.log('Follow',leftHanded?'mirrored':'normal',result);
    assert(result.start<0||result.start>result.width);
    assert(result.end>=result.r && result.end<=result.width-result.r,'Latest target did not fit');
  }
  console.log('Keyboard, direct press, live motion switch and rapid follow passed');
}

(async()=>{
  const server=await serve(process.env.INK_DIR||root);
  const browser=await chromium.launch({channel:'chrome',args:['--mute-audio']});
  try{
    for(const tier of ['standard','high'])await check(browser,server.url,tier);
  }finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
