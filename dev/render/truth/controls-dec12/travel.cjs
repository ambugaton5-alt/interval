// Run from the repo root. This probe uses the same sheet-first lamp and cache
// key as shadows.cjs in every case. Only entry handling varies between cases.
const assert = require('node:assert/strict');
const {run,settle,refresh,checkLight,hash} = require('./probe.cjs');

function instrument({selector,mode}) {
  const counts=study.counts={measure:0,mask:0,ink:0,finish:0};
  window.watchBoard=s=>{
    if(!s.host.matches(selector)||s.watched) return;
    s.watched=true;
    const {measure,build,printInk}=s;
    // Keep the transform values until the entry animations finish. A change
    // smaller than half a CSS pixel can escape measureAll's rounded key.
    let baked;
    const geometry=g=>g.marks.flatMap(k=>[k.m.a,k.m.b,k.m.c,k.m.d,k.m.e,k.m.f,k.M]);
    s.measure=function(){
      counts.measure++;
      if(mode!=='baseline' && this.liveOn && !this.host.classList.contains('ivl-lit'))
        this.host.classList.add('ivl-lit');
      const g=measure.call(this);
      const first=g.marks[0];
      if(this.finishing) {
        this.finishing=false;
        const next=geometry(g);
        counts.matrixDelta=baked?.length===next.length?next.reduce((d,v,i)=>Math.max(d,Math.abs(v-baked[i])),0):null;
        if(counts.matrixDelta!==0) this.geoSig='';
        baked=null;
      }
      if(first && !this.initial){
        this.initial={fill:first.fill,stroke:first.sw,fonts:document.fonts.status};
        if(mode==='finish'){
          // Only at entry. The normal measures handle subsequent lamp, scroll
          // and gesture changes. Never invalidate the distance field here.
          const board=this;
          const animations=document.getAnimations().filter(a=>{
            const target=a.effect?.target;
            return a.playState==='running' && a.effect.getTiming().iterations!==Infinity &&
              (board.host.contains(target) || target?.contains(board.host));
          });
          Promise.allSettled([document.fonts.ready,...animations.map(a=>a.finished)]).then(()=>{
            requestAnimationFrame(()=>{
              if(!board.ready || !board.host.isConnected) return;
              counts.finish++;
              board.inkKey=null;
              board.cvSig='';
              board.finishing=true;
              board.schedule(true);
            });
          });
        }
      }
      return g;
    };
    s.build=function(...args){ counts.mask++; if(mode==='finish' && !counts.finish)baked=geometry(args[0]); return build.apply(this,args); };
    s.printInk=function(...args){ counts.ink++; return printInk.apply(this,args); };
  };
}

function hook(mode) {
  return async(p,selector)=>{
    await p.addInitScript(instrument,{selector,mode});
    // Inject the observer just before the first measure. No file on disk changes.
    await p.route('**/index.html*',async route=>{
      const response=await route.fetch();
      const src=await response.text(), anchor='measureAll(){';
      assert.equal(src.split(anchor).length,2);
      await route.fulfill({response,body:src.replace(anchor,anchor+'window.watchBoard(this);')});
    });
  };
}

async function capture(p,save,file) {
  const data=await p.evaluate(async()=>{
    const s=study.board,b=s.host.getBoundingClientRect();
    const frames=study.frames.splice(0);
    if(frames.length) study.last=frames.at(-1);
    return {initial:s.initial,counts:study.counts,frame:study.last,clip:{x:Math.floor(b.left),y:Math.floor(b.top),
      width:Math.ceil(b.right)-Math.floor(b.left),height:Math.ceil(b.bottom)-Math.floor(b.top)}};
  });
  assert(checkLight(data.frame));
  let bytes=await p.screenshot({clip:data.clip});
  if(file && !file.includes('bend')) {
    // The composited corners can keep fading after the board itself goes
    // idle. Require consecutive identical stills, without masking the edges.
    let previous;
    for(let i=0;i<10;i++){
      previous=bytes;
      bytes=await p.screenshot({clip:data.clip});
      if(previous.equals(bytes))break;
    }
    assert(previous.equals(bytes),'stationary crop still changing');
  }
  if(file)save(file,bytes);
  return {...data,sha256:hash(bytes),file};
}

async function pan(p,theme,save) {
  await p.click('[data-k="jam-mode:write"]');
  await settle(p);
  await p.waitForFunction(()=>document.getAnimations().every(a=>a.playState!=='running' || a.effect.getTiming().iterations===Infinity));
  await settle(p);
  const steps=[];
  const base=await p.evaluate(()=>study.board.box.scrollLeft);
  for(const dx of [0,64,128,64,0]){
    await p.evaluate(x=>study.board.box.scrollTo({left:x,behavior:'instant'}),base+dx);
    await p.waitForFunction(x=>study.board.box.scrollLeft===x,base+dx);
    await settle(p);
    const item=await capture(p,save,theme+'-pan-'+steps.length+'.png');
    const pos=await p.evaluate(()=>{
      const s=study.board,m=s.marks.find(k=>k.id==='3:5'), r=m.shapeEl.getBoundingClientRect();
      const a=s.cv.getBoundingClientRect(),i=s.marks.indexOf(m)*10;
      const sheet=s.sheetIv.getBoundingClientRect();
      return {x:r.left+r.width/2,painted:a.left+s.livePrev[i],
        origin:Math.round((s.area.getBoundingClientRect().left-sheet.left)/32)*32};
    });
    assert(Math.abs(pos.x-pos.painted)<.5);
    assert.equal(pos.origin,item.frame.vp[0]);
    assert(!item.frame.notes.some(n=>n.I>0));
    if(steps.length) assert.equal(item.frame.shadows-steps.at(-1).frame.shadows,theme==='dark'?1:0);
    assert(Math.abs((steps[0]?.pos.x??pos.x)-pos.x-dx)<.5);
    if(steps.length) {
      assert.equal(item.counts.mask,steps[0].counts.mask);
      assert.equal(item.counts.ink,steps[0].counts.ink);
    }
    if(steps.length>=3)assert.equal(item.sha256,steps[4-steps.length].sha256,'pan return');
    steps.push({...item,dx,pos});
  }
  return steps;
}

async function bend(p,theme,save) {
  const point=await p.evaluate(()=>{
    const k=study.board.marks.find(k=>k.id==='4:1'),r=k.shapeEl.getBoundingClientRect();
    return {x:r.left+r.width/2,y:r.top+r.height/2};
  });
  await p.mouse.move(point.x,point.y);
  await p.mouse.down();
  await p.waitForFunction(()=>study.strikes.length && study.board.hand?.kind==='armed',null,{timeout:5000});
  const steps=[];
  for(const dy of [-16,-36]){
    await p.mouse.move(point.x,point.y+dy);
    await p.waitForFunction(()=>study.board.svg.querySelector('.fw-bend-str'),null,{timeout:3000});
    await settle(p);
    const data=await p.evaluate(()=>{
      const s=study.board,k=s.marks.find(k=>k.id==='4:1'),r=k.shapeEl.getBoundingClientRect();
      const a=s.glass.getBoundingClientRect(),scale=s.glass.width/a.width;
      const x=Math.round((r.left+r.width/2-a.left)*scale);
      const y=(r.top+r.height/2-a.top)*scale;
      const col=s.glass.getContext('2d').getImageData(x,0,1,s.glass.height).data;
      let lo=Math.round(y),hi=lo;
      while(lo>0 && col[lo*4+3]>128) lo--;
      while(hi+1<s.glass.height && col[hi*4+3]>128) hi++;
      return {y:y/scale+a.top,glassY:(lo+hi)/2/scale+a.top,height:(hi-lo-1)/scale,
        shadowY:s.livePrev[s.marks.indexOf(k)*10+1]+a.top,cue:s.svg.querySelector('.fw-bend-cue')?.textContent};
    });
    const item=await capture(p,save,theme+'-bend'+dy+'.png');
    assert(data.cue.endsWith('↑'));
    assert(data.y < (steps.at(-1)?.data.y??point.y)-4);
    assert(Math.abs(data.glassY-data.y)<1 && data.height>=25);
    assert(Math.abs(data.shadowY-data.y)<.5);
    assert(item.frame.notes.some(n=>n.id==='4:1' && n.I>0));
    steps.push({...item,data,dy});
  }
  await p.mouse.up();
  await p.mouse.move(0,0);
  await p.waitForFunction(()=>!study.board.svg.querySelector('.fw-spring,.fw-bend-str,.fw-bend-cue'));
  await settle(p);
  const end=await p.evaluate(()=>{
    const s=study.board,k=s.marks.find(k=>k.id==='4:1'),r=k.shapeEl.getBoundingClientRect();
    return {y:r.top+r.height/2,shadowY:s.livePrev[s.marks.indexOf(k)*10+1]+s.cv.getBoundingClientRect().top};
  });
  assert(Math.abs(end.y-point.y)<.5 && Math.abs(end.shadowY-point.y)<.5);
  return {point,steps,end};
}

run(async(open,save)=>{
  const cases=[];
  for(const theme of ['dark','light']){
    for(const mode of process.env.IV_QUICK?['finish']:['finish','early','baseline']){
      const p=await open({theme,beforeLoad:hook(mode)});
      if(mode==='finish')await p.waitForFunction(()=>study.counts.finish>0);
      await settle(p);
      await p.waitForFunction(()=>document.getAnimations().every(a=>a.playState!=='running' || a.effect.getTiming().iterations===Infinity));
      await settle(p);
      await p.waitForFunction(()=>study.board.ready && !study.board.raf);
      await p.waitForTimeout(750); // leave the route entry fade behind before comparing the whole crop
      const cold=await capture(p,save,theme+'-'+mode+'.png');
      await refresh(p);
      const full=await capture(p,save,theme+'-'+mode+'-full.png');
      console.log(theme,mode,cold.sha256.slice(0,8),full.sha256.slice(0,8),cold.counts);
      if(mode==='finish'){
        assert.equal(cold.counts.finish,1);
        assert.equal(cold.sha256,full.sha256,'entry and full redraw differ');
      }
      const gesture=mode==='finish'&&!process.env.IV_QUICK?await bend(p,theme,save):undefined;
      cases.push({theme,mode,cold,full,gesture});
      await p.close();
    }
    if(process.env.IV_QUICK) continue;
    const p=await open({theme,jam:true,beforeLoad:hook('finish')});
    cases.push({theme,pan:await pan(p,theme,save)});
    await p.close();
  }
  return cases;
}).catch(e=>{console.error(e);process.exitCode=1;});
