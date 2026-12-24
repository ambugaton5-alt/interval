// Exercise the real Shapes printer with the paper clock pinned. Stone and
// lamp animation, RAF and the app's audio clock keep their native cadence.
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {serve,root}=require('../render/truth/set-1121/jam/build.cjs');
const {profile}=require('../render/truth/set-1121/jam/preview.cjs');

async function check(browser,url,flat) {
  const p=await browser.newPage({serviceWorkers:'block',viewport:{width:412,height:749},hasTouch:true,isMobile:true});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.on('console',m=>{if(/\[interval lit\].*(ink:|surface off:)/.test(m.text()))errors.push(m.text())});
  await p.addInitScript(profile,{theme:'light',phone:true});
  await p.addInitScript(()=>{
    const gl=WebGLRenderingContext.prototype, upload=gl.texImage2D;
    window.plates=new WeakMap();
    window.pigment=[];
    for(const op of ['fill','stroke']){
      const proto=CanvasRenderingContext2D.prototype, call=proto[op];
      proto[op]=function(...args){
        if(this[op+'Style']===(op==='fill'?'#521952':'#265278')){
          pigment.push({op,w:this.globalAlpha,width:this.lineWidth,dash:this.getLineDash(),frame:document.timeline.currentTime});
        }
        return call.apply(this,args);
      };
    }
    gl.texImage2D=function(...args){
      if(args[5] instanceof HTMLCanvasElement && this.getParameter(this.ACTIVE_TEXTURE)===this.TEXTURE3){
        const key=this.getParameter(this.TEXTURE_BINDING_2D);
        plates.set(key,{canvas:args[5],id:(plates.get(key)?.id||0)+1});
      }
      return upload.apply(this,args);
    };
    Object.defineProperty(window,'IntervalFolioLit',{configurable:true,set(fl){
      Object.defineProperty(window,'IntervalFolioLit',{value:fl,configurable:true});
      const live=fl.liveStep;
      fl.liveStep=function(...args){
        if(this.svg?.matches('.udf-neck'))this.host.inkTest=this;
        return live.apply(this,args);
      };
    }});
  });
  await p.goto(url+'index.html'+(flat?'?lit=off':'')+'#/fretboard/shapes?box=all');
  const b=p.locator('.iv-at-neck .udf-board:visible').first();
  await b.locator('.udf-n[data-s]').first().waitFor({state:'attached'});
  if(!flat)await b.locator('.fo-cards').waitFor();
  await p.evaluate(()=>document.fonts.ready.then(()=>true));
  await p.addScriptTag({url:'fb-export.js'});
  await p.waitForTimeout(1200);
  const result=await b.evaluate(async b=>{
    const svg=b.querySelector('svg.udf-neck'),s=b.inkTest;
    const frames=async n=>{while(n-->0)await new Promise(requestAnimationFrame)};
    const tick=async tm=>{Object.defineProperty(document.timeline,'currentTime',{configurable:true,value:tm});await frames(3)};
    const read=()=>{
      const c=plates.get(s.tInk).canvas;
      return c.getContext('2d').getImageData(0,0,c.width,c.height).data;
    };
    const exported=()=>IVFbExport.buildStandaloneSvg(svg).match(/fb-octave-arc/g)?.length||0;
    const log=[], held=[];
    // Exercise smooth continuous 60 Hz guide drawing and wet-tip drying.
    await tick(1000);
    const base=s&&read();
    const inspect=()=>{
      if(!s){
        const line=svg.querySelector('.fb-octave-arc'), blot=svg.querySelector('[data-blot]');
        const cs=line && getComputedStyle(line);
        return [line?.getAnimations().length||0,cs?.strokeDasharray.split(',').length||0,
          +(cs?.opacity||0),+(blot?.style.strokeOpacity||0),cs?.strokeDasharray];
      }
      const curr=read();
      let weight=0;
      for(let i=3;i<base.length;i+=4)weight+=Math.abs(curr[i]-base[i]);
      return [s.inkMotion?.t??0,s.inkMotion?.fresh.size||0,s.inkMotion?.blot.size||0,weight,plates.get(s.tInk).id];
    };
    IntervalFretboardState.set({octaves:true});
    await frames(5);
    log.push(inspect());
    const first=exported();
    for(const time of [1050,1110,1180,1260,1360]){
      await tick(time);
      log.push(inspect());
    }
    const last=exported();
    IntervalFretboardState.set({octaves:false});
    await frames(5);
    log.push(inspect());
    for(const time of [1420,1480,1560]){
      await tick(time);
      log.push(inspect());
    }
    const add=(kind,mount,props,style)=>{
      const el=document.createElementNS(svg.namespaceURI,kind);
      for(const [k,v] of Object.entries(props))el.setAttribute(k,v);
      el.style.cssText=style;
      svg.querySelector(mount).append(el);
      return el;
    };
    await tick(2000);
    const rect=add('rect','.udf-l-regions',{class:'udf-region',x:25,y:28,width:60,height:34},
      'fill:#521952!important;stroke:none!important;opacity:1;fill-opacity:1!important');
    await frames(3);
    const ring=add('circle','.udf-n-ring',{r:25},
      'fill:none!important;stroke:#265278!important;stroke-width:2;opacity:1;stroke-opacity:1!important');
    await frames(4);
    const probe=()=>{
      const from=op=>{
        const m=pigment.filter(d=>d.frame===document.timeline.currentTime&&d.op===op);
        return m.length>1 && m[0].dash.length ? m[0] : m.at(-1);
      };
      const w=s?from('fill')?.w||0:Number(getComputedStyle(rect).opacity);
      const dash=s?from('stroke')?.dash[0]||0:parseFloat(getComputedStyle(ring).strokeDasharray)||0;
      const width=s?from('stroke')?.width||0:parseFloat(getComputedStyle(ring).strokeWidth);
      return [Number(w.toFixed(3)),Math.round(dash),Number(width.toFixed(3))];
    };
    const field=[probe()];
    for(const time of [2060,2120,2180,2240,2360]){await tick(time);field.push(probe())}
    rect.remove();
    ring.remove();
    await frames(4);
    const out=s?s.inkMotion?.blot.size:svg.querySelectorAll('[data-blot]').length;
    const activeExport=IVFbExport.buildStandaloneSvg(svg);
    const residue=/data-blot|#521952|rgb\(82, 25, 82\)/i.test(activeExport);
    await tick(2440);
    svg.querySelector('.udf-n-ring').append(ring);
    await frames(4);
    const reversal=s?pigment.findLast(d=>d.op==='stroke')?.w:Number(getComputedStyle(ring).opacity);
    // Exercise the guard against leaving old answers visible when a question
    // replaces the example. Neither the ring nor its old wash may persist.
    const question=document.createElement('div');
    question.hidden=true;
    question.className='iv-ln-predict';
    b.closest('.iv-place-fretboard').append(question);
    ring.remove();
    await frames(4);
    const withheld=s?s.inkMotion?.blot.size||0:svg.querySelectorAll('[data-blot]').length;
    question.remove();
    await tick(2600);
    svg.querySelector('.udf-n-ring').append(ring);
    const label=add('text','.udf-l-annos',{class:'udf-anno',x:64,y:62},'fill:#231c14;opacity:1');
    label.textContent='C♯ · D♭';
    await frames(4);
    const intact=s?s.sheetInk.nodes.includes(label)&&!s.inkMotion?.fresh.has(s.sheetInk.keys[s.sheetInk.nodes.indexOf(label)]) :
      !label.getAnimations().length&&getComputedStyle(label).clipPath==='none';
    await tick(2660);
    const partial=probe();
    ring.remove();
    await frames(4);
    await tick(2720);
    svg.querySelector('.udf-n-ring').append(ring);
    await frames(4);
    const resumed=probe();
    await tick(2780);
    const next=probe();
    await tick(3100);
    const settled=probe();
    ring.remove();
    label.remove();
    return {first,last,log,field,out,residue,reversal,withheld,intact,partial,resumed,next,settled};
  });
  console.log(flat?'Flat':'Lit',{...result,log:result.log.map(row=>row.slice(0,flat?4:5))});
  assert.deepEqual(errors,[]);
  assert(result.first>0);
  assert.equal(result.first,result.last);
  const alphas=result.field.map(([alpha])=>alpha);
  assert(alphas[0]<alphas[1] && alphas[1]<alphas[2] && alphas.at(-1)===1);
  assert(result.intact,'Clipped a temporary pitch label');
  assert.deepEqual(result.resumed,result.partial,'Interrupted nib moved before the guide resumed');
  assert(result.next[1]>result.partial[1]);
  assert.deepEqual(result.settled,[0,0,2]);
  assert.equal(result.out,2);
  assert(!result.residue);
  assert(result.reversal>0 && result.reversal<1);
  assert.equal(result.withheld,0);
  const L=result.log;
  if(flat) {
    assert(L[0][2]>.99 && L[0][1]<L[1][1] && L[1][1]<L[2][1]);
    assert.deepEqual(L.at(-1).slice(0,4),[0,0,0,0]);
  } else {
    assert(L[0][3]>0,'First exposure of an octave arc was blank');
    assert(L[1][3]>L[0][3] && L[2][3]>L[1][3]);
    assert(L.at(-1)[3]===0);
  }
  // Change motion preference during a held frame. The finished drawing
  // must appear without waiting for another tick of the paper clock.
  await p.evaluate(()=>IntervalFretboardState.set({octaves:true}));
  await b.evaluate(async b=>{
    for(let i=0;i<5;i++)await new Promise(requestAnimationFrame);
    if(!b.inkTest?.inkMotion&&!b.querySelector('.fb-octave-arc')?.getAnimations().length)
      throw Error('Expected a held drawing before enabling reduced motion');
  });
  await p.emulateMedia({reducedMotion:'reduce'});
  const checkStill=async visible=>assert(await b.evaluate(async(b,visible)=>{
    for(let i=0;i<5;i++)await new Promise(requestAnimationFrame);
    const el=b.querySelector('.fb-octave-arc');
    return !b.inkTest?.inkMotion&&!b.querySelector('[data-blot]')&&
      (visible?el&&!el.getAnimations().length&&getComputedStyle(el).opacity==='1':!el);
  },visible),'Reduced motion should display the settled print immediately');
  await checkStill(true);
  await p.evaluate(()=>IntervalFretboardState.set({octaves:false}));
  await checkStill(false);
  await p.evaluate(()=>IntervalFretboardState.set({octaves:true}));
  await checkStill(true);
  await p.close();
}
(async()=>{
  const server=await serve(process.env.INK_DIR||root);
  const browser=await chromium.launch({channel:'chrome',args:['--mute-audio','--enable-unsafe-swiftshader']});
  try{for(const flat of [true,false])await check(browser,server.url,flat)}
  finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
