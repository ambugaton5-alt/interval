// node dev/tests/marker_motion.cjs [built root]
// Observe the real WebGL draw. Pin the clock only for precise travel measurements.
'use strict';
const assert=require('node:assert/strict');
const {run,root,open}=require('../render/truth/set-1121/afterlight/session.cjs');
const host='.iv-jam-neck .udf-board';
const eps=(a,b)=>assert(Math.abs(a-b)<.0001,`${a} differs from ${b}`);

async function travel(p) {
  return p.evaluate(()=>{
    const s=study.board, stops=s.marks.filter(k=>k.chord && k.glass).slice(0,8);
    const k=stops[0], o=s.marks.indexOf(k)*10;
    s.t0.clear(); s.tOff.clear(); s.hand=s.hov=null;
    const sample=(time)=>{
      s.silentPoses=[];
      const top=s.lights(time);
      s.liveStep();
      const a=s.voices.get(k), active=s.clay?.active.get(k);
      const x=s.livePrev[o], y=s.livePrev[o+1];
      return {
        z:a?.lift||0,power:a?.I||0,x,y,height:s.livePrev[o+4],radius:s.livePrev[o+3],
        emit:top.length,pressed:s.faces.filter(a=>a.lift<0).length,
        pose:s.clay ? active?.lift || 0 : a?.lift || 0,
        centre:!s.clay || s.clay.positions.get(k).x===x && s.clay.positions.get(k).y===y
      };
    };
    const origin=performance.now(), before=sample(origin-1);
    s.strike(stops.map(k=>k.id), {gap:0,tap:true,dur:.6,starts:stops.map(()=>origin)});
    const frames=[0,18,36,250,600,690,780,6500].map(ms=>sample(origin+ms));
    s.schedule(false);
    return {before,frames,count:stops.length,overhead:!!(s.pcTrace && window.porcelain?.overhead)};
  });
}
async function pick(p) {
  return p.evaluate(sel=>{
    const b=document.querySelector(sel), r=b.querySelector('.udf-scroller').getBoundingClientRect();
    for (const k of b.querySelectorAll('.udf-n[data-id]:not(.k-ghost,.is-dim,.k-target,.k-chromatic)')) {
      const q=k.querySelector('.udf-n-shape').getBoundingClientRect();
      if(q.left>r.left+5 && q.right<r.right-5 && q.top>r.top && q.bottom<r.bottom)
        return {id:k.dataset.id,x:q.x+q.width/2,y:q.y+q.height/2};
    }
  },host);
}
async function key(p) {
  await p.evaluate(()=>{
    study.frames=[];
    window.keys=[];
    addEventListener('fw-press',e=>{if(e.detail.state==='key')keys.push(e.target.dataset.s+':'+e.target.dataset.f)});
  });
  await p.locator(host+' .udf-scroller').press('Enter');
  const id=await p.evaluate(()=>keys.at(-1));
  assert(id,'Keyboard activation did not identify the played cell');
  return id;
}
async function band(p,flat) {
  await p.evaluate(flat=>{
    window.heard=[];
    addEventListener('ivl-notes',e=>{if(e.detail.src==='band')heard.push(e.detail.midis)});
    study.frames=[];
    if(flat){
      window.flatHits=[];
      new MutationObserver(rs=>{
        for(const {target:k} of rs) {
          const b=k.closest('.udf-board');
          if(k.hasAttribute('data-fw-hit') && b) flatHits.push(b.__udf.instrument.midi[k.dataset.s]+Number(k.dataset.f));
        }
      }).observe(document.querySelector('.iv-jam-neck'),{subtree:true,attributes:true,attributeFilter:['data-fw-hit']});
    }
  },flat);
  const play=p.locator('[data-k="jam-play"]:visible').first();
  await play.click();
  await p.waitForFunction(flat=>heard.length && (flat ? flatHits : study.frames.flatMap(f=>
    f.faces.filter(([,I,z])=>I>0 && z===-.6).map(([id])=>study.board.pitchOf(id))))
    .some(m=>heard.flat().includes(m)),flat,{timeout:15000});
  await play.click();
}
async function lit(browser,base,phone) {
  const p=await open(browser,base,phone?'dark':'light','',{size:phone?[412,749]:[1280,800],tier:phone?'standard':'high'});
  try {
    // In Jam the next draw can park a finished neck and move the shared
    // camera to a chord chart. Inspect the neck's own presented frame.
    await p.waitForFunction(()=>!study.board.pcTrace || (window.porcelain?.ready &&
      study.board.host.classList.contains('ivl-lit') && !study.board.failed));
    await p.evaluate(()=>{
      // Opal presents the optical frame directly, bypassing the card renderer.
      const pc=window.porcelain;
      if(!pc?.ready)return;
      const frame=pc.frame;
      pc.frame=function(s,...args){
        const drawn=frame.call(this,s,...args);
        if(drawn && s===study.board)study.frames.push({faces:pc.active.map(a=>[a.id,a.gain,a.z])});
        return drawn;
      };
    });
    const {before,frames,count,overhead}=await travel(p);
    for(const [i,z] of [0,-.45,-.6,-.6,-.6,-.15,0,0].entries()){
      const f=frames[i];
      eps(f.z,z); eps(f.pose,z); eps(f.height-before.height,z);
      // Opal looks straight down. The spring changes height and contact,
      // while the oblique Standard view also projects travel onto the page.
      eps(f.radius,before.radius);
      eps(f.x-before.x,overhead?0:-.38*z); eps(f.y-before.y,overhead?0:-1.25*z);
      assert(f.centre);
    }
    assert.equal(frames[3].emit,Math.min(6,count));
    assert.equal(frames[3].pressed,count);
    assert(frames[6].power>0,'Light ended before its cooling tail');
    assert.deepEqual(frames[7],before);
    const keyId=await key(p);
    await p.waitForFunction(id=>study.frames.some(f=>f.faces.some(([k,I,z])=>k===id && I>0 && z<0)), keyId);
    await p.waitForFunction(()=>!study.board.depths.size);
    if(!phone) {
      await band(p,false);
      await p.waitForFunction(()=>!study.board.depths.size);
    }
    const pos=await pick(p);
    assert(pos);
    await p.evaluate(()=>study.frames=[]);
    if(phone) {
      await p.touchscreen.tap(pos.x,pos.y);
      assert.equal(await p.locator(host+' .is-hover').count(),0);
    } else {
      await p.mouse.move(pos.x,pos.y);
      await p.waitForFunction(id=>study.board.depths.get(id)?.z===1.5,pos.id);
      await p.mouse.down();
      await p.waitForFunction(id=>study.board.depths.get(id)?.z===-.6,pos.id);
      await p.mouse.up();
    }
    await p.waitForFunction(id=>study.frames.some(f=>f.faces.some(([k,I,z])=>k===id && I>0 && z===-.6)),pos.id);
    await p.evaluate(()=>study.board.host.closest('.iv').dataset.motion='reduce');
    await p.waitForFunction(()=>!study.board.depths.size);
    const local=await travel(p);
    assert(local.frames.every(f=>f.z===0 && f.height===local.before.height));
    assert(local.frames[3].power>0);
    await p.evaluate(()=>study.board.host.closest('.iv').dataset.motion='auto');
    await p.emulateMedia({reducedMotion:'reduce'});
    await p.waitForFunction(()=>!study.board.depths.size);
    const reduced=await travel(p);
    assert(reduced.frames.every(f=>f.z===0 && f.height===reduced.before.height));
    assert(reduced.frames[3].power>0);
    assert.deepEqual(p.issues,[]);
    console.log(phone?'Standard phone':'High desktop', 'hover, input, release, reduced motion',count,'voices');
  }finally{await p.close()}
}
async function flat(browser,base) {
  const p=await open(browser,base,'light','lit=off',{size:[1280,800],flat:true});
  try{
    // Flat startup exposes the first note while Jam is still fitting the
    // neck. A scroll correctly cancels hover. Aim only after the fit ends.
    await p.locator(host).evaluate(async b=>{
      await document.fonts.ready;
      const u=b.__udf;
      let last, stable=0;
      for(let i=0;i<120;i++){
        await new Promise(requestAnimationFrame);
        const current=u.fw+':'+u.scroller.scrollLeft;
        stable=current===last ? stable+1 : 0;
        if(stable===5)return;
        last=current;
      }
      throw Error('Jam did not settle before hover');
    });
    const pos=await pick(p);
    const mark=p.locator(host+' .udf-n[data-id="'+pos.id+'"] .udf-n-shape');
    await p.mouse.move(pos.x,pos.y);
    await p.waitForFunction(el=>parseFloat(getComputedStyle(el).translate)<-.15,await mark.elementHandle());
    assert.equal(await mark.evaluate(el=>getComputedStyle(el).transitionDuration),'0.12s');
    await p.mouse.down();
    await p.waitForFunction(el=>parseFloat(getComputedStyle(el).translate)>.06,await mark.elementHandle());
    assert.equal(await mark.evaluate(el=>getComputedStyle(el).transitionDuration),'0.036s');
    await p.mouse.up();
    await p.mouse.move(0,0);
    // The pointer's click is suppressed for 500ms after release. Wait
    // until the same note can actually sound from the keyboard.
    await p.waitForFunction(id=>{
      const b=document.querySelector('.iv-jam-neck .udf-board');
      const [s,f]=id.split(':').map(Number);
      return !IntervalFeel.pressed([b.__udf.instrument.midi[s]+f]) && !b.querySelector('[data-fw-hit]');
    },pos.id);
    const played=await key(p);
    await p.locator(host+' [data-id="'+played+'"][data-fw-hit]').waitFor({state:'attached',timeout:3500});
    await band(p,true);
    await mark.evaluate(el=>el.closest('.iv').dataset.motion='reduce');
    assert.equal(await mark.evaluate(el=>getComputedStyle(el).translate),'none');
    await mark.evaluate(el=>el.closest('.iv').dataset.motion='auto');
    await p.emulateMedia({reducedMotion:'reduce'});
    assert.equal(await mark.evaluate(el=>getComputedStyle(el).translate),'none');
    assert.deepEqual(p.issues,[]);
    console.log('Flat keyboard, hover, press and reduced motion');
  }finally{await p.close()}
}
(async()=>{
  const dir=process.argv[2] || root;
  if(!process.argv.includes('--flat'))await run(dir,async(...args)=>{for(const phone of [false,true])await lit(...args,phone)});
  if(!process.argv.includes('--lit'))await run(dir,flat,{flat:true});
})().catch(e=>{console.error(e);process.exitCode=1});
