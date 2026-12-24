// Real Shapes and Demonstrations in fresh profiles. Compare incident light
// with the very same print at the very same camera position.
const assert = require('node:assert/strict');
const path = require('node:path'), fs = require('node:fs');
const {chromium} = require('playwright');
const {serve,root} = require('../render/truth/set-1121/jam/build.cjs');
const {profile} = require('../render/truth/set-1121/jam/preview.cjs');
const out = process.env.INK_SHOTS, flat = process.argv.includes('--flat');
const phone = process.argv.includes('--phone');
const before = process.argv.includes('--before');
const traced=process.argv.includes('--trace');
const desktop=!phone&&!flat&&!before;
async function check(browser,url,theme) {
  const p = await browser.newPage({serviceWorkers:'block',reducedMotion:'reduce',
    viewport:phone?{width:412,height:749}:{width:1366,height:768},deviceScaleFactor:phone?2:1});
  const errors=[];
  // Compare the same renderer at the same sampling depth. Otherwise
  // driver link time can put a different renderer in the reset frame.
  if(desktop&&!traced)await p.route('**/optics/crown.bin*',()=>{});
  p.setDefaultTimeout(6000);
  p.setDefaultNavigationTimeout(30000);
  p.on('pageerror',e=>errors.push(e.message));
  p.on('console',m=>{
    if(flat && m.text()==='[interval lit] off: WebGL unavailable')return;
    if (/\[interval lit\].*(off:|fail|ink:|unavailable)/.test(m.text())) errors.push(m.text());
  });
  await p.addInitScript(profile,{theme,tier:'high',phone});
  if(flat)await p.addInitScript(()=>{
    // Some Chrome configurations still offer a software GL context
    // with --disable-webgl. Exercise actual context acquisition failure.
    const context=HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext=function(type,...args){
      return /webgl/i.test(type)?null:context.call(this,type,...args);
    };
  });
  await p.addInitScript(()=>{
    // The High desktop pass composites paper, pencil and ceramic in one
    // linear-light frame. Read that actual presentation at native scale.
    window.readOpticalSheet=s=>{
      const canvas=s.host.querySelector('.pc-porcelain')||s.under;
      if(canvas.width!==s.cw||canvas.height!==s.ch)throw Error('Missing printed frame');
      const copy=document.createElement('canvas');
      copy.width=s.cw;copy.height=s.ch;
      const ctx=copy.getContext('2d',{willReadFrequently:true});
      ctx.drawImage(canvas,0,0);
      return ctx;
    };
    Object.defineProperty(window,'IntervalFolioLit',{configurable:true,set(fl){
      Object.defineProperty(window,'IntervalFolioLit',{value:fl,configurable:true});
      const old=fl.liveStep;
      fl.liveStep=function(...args){
        if (this.svg?.matches('.udf-neck')) this.host.testSurface=this;
        return old.apply(this,args);
      };
    }});
  });
  const b=p.locator('.udf-board:visible').first();
  const settle=async()=>{
    await p.evaluate(()=>document.fonts.ready.then(()=>true));
    await p.waitForTimeout(520);
    await p.evaluate(async()=>{for(let n=0;n<3;n++)await new Promise(requestAnimationFrame)});
  };
  const shot=async name=>{
    if(!out)return;
    fs.mkdirSync(out,{recursive:true});
    const tag=(before?'before-':'')+name+'-'+theme+(phone?'-phone':'')+(flat?'-flat':'');
    await b.screenshot({path:path.join(out,tag+'.png')});
  };
  async function visit(route,selector) {
    await p.goto(url+'index.html#/fretboard/'+route);
    await b.locator(selector).first().waitFor({state:'attached',timeout:9000});
    if (!flat) await b.locator('canvas.fo-cards').waitFor({timeout:20000});
    await b.scrollIntoViewIfNeeded();
    // High attaches the empty cards placeholder before the optical program
    // links. Only its actual presentation canvas has claimed the markers.
    if(desktop)await b.locator('canvas.pc-porcelain').waitFor({timeout:45000});
    await settle();
    if(!before) {
      const count=await b.evaluate((b,q)=>{
        const a=[...b.querySelectorAll(q)];
        return [a.length,a.filter(e=>e.hasAttribute('data-sheet-ink')).length,b.querySelectorAll('.is-sounding').length];
      },selector);
      assert(count[0]>0);
      if(flat){
        // A failed desktop link can leave records on the SVG. Only
        // .ivl-lit.fw-printed transfers the image to a visible canvas.
        assert.equal(count[2],0);
        assert(await b.evaluate((b,q)=>!b.matches('.ivl-lit')&&!b.querySelector('canvas.pc-porcelain,canvas.fo-cards')&&
          [...b.querySelectorAll(q)].every(el=>getComputedStyle(el).filter!=='opacity(0)'),selector),route);
      }else assert.deepEqual(count.slice(1),[count[0],0],route+' '+count);
    }
  }
  async function checkPrint(){
    await visit('shapes?box=all&seams=map','.udf-ribbon.is-chip .udf-ribbon-bar');
    await shot('map');
    const map=await b.evaluate(b=>{
      const a=[...b.querySelectorAll('.udf-n.t-ab')], s=b.testSurface;
      const m=s?.marks.filter(k=>k.splitInk);
      const rect=b.querySelector('.udf-ribbon.is-chip .udf-ribbon-bar');
      return [a.length,a.filter(n=>n.classList.contains('fo-lit')).length,
        m?.length,s?.sheetInk?.entries[s.sheetInk.nodes.indexOf(rect)]?.shape[4],s?.study];
    });
    console.log(theme,'Map',map);
    if(!before) {
      assert(map[0]>0);
      assert.equal(map[1],flat?0:map[0]);
      if(!flat) {assert.equal(map[2],map[0]);assert.equal(map[3],3);assert(!map[4]);}
      if(!await p.evaluate(()=>!!window.IVFbExport))await p.addScriptTag({url:'fb-export.js'});
      const saved=await b.evaluate(b=>{
        const print=IVFbExport.buildStandaloneSvg(b.querySelector('svg.udf-neck'));
        const svg=new DOMParser().parseFromString(print,'image/svg+xml');
        const halves=[...svg.querySelectorAll('.t-ab')];
        return [halves.length,halves.every(n=>n.querySelector('.udf-n-shape').getAttribute('fill')!==n.querySelector('.udf-n-split').getAttribute('fill')),
          parseFloat(svg.querySelector('.is-chip .udf-ribbon-bar').getAttribute('rx')),!!svg.querySelector('[data-sheet-ink],.fo-lit,canvas')];
      });
      assert.deepEqual(saved,[map[0],true,3,false]);
      if(phone) {
        await p.evaluate(()=>IntervalFretboardState.set({orient:'vertical'}));
        await settle();
        const vertical=await b.evaluate(b=>{
          const neck=b.querySelector('svg.udf-neck');
          return [b.dataset.orient,getComputedStyle(neck).transform,b.testSurface?.marks.find(k=>k.splitInk)?.splitAxis,b.__udf.geometry.vert];
        });
        assert.deepEqual(vertical,['v','none',flat?undefined:2,true]);
        await shot('portrait');
        await p.evaluate(()=>IntervalFretboardState.set({orient:'horizontal'}));
        await settle();
        assert.equal(await b.getAttribute('data-orient'),'h');
      }
      await p.evaluate(()=>IntervalFretboardLayers.handleLiveListenEvent({type:'frame',poly:true,midi:48,chroma:[1,0,0,0,1,0,0,1,0,0,0,0]}));
      await settle();
      const live=await b.evaluate(b=>[...b.querySelectorAll('.fb-live-chord-tone .udf-n-pulse')].map(el=>[el.hasAttribute('data-sheet-ink'),getComputedStyle(el).stroke]));
      assert(live.length>0 && live.every(([on,stroke])=>on===!flat && stroke!=='none'));
      assert(new Set(live.map(a=>a[1])).size===2);
      await shot('chord');
      await p.evaluate(()=>IntervalFretboardLayers.clearLiveIllumination());
      await settle();
      assert.equal(await b.locator('.udf-n-pulse[data-sheet-ink]').count(),0);
      if(!flat) {
        for(const [orientation,leftHanded,axis] of [['h',false,1],['h',true,-1],['v',false,2]]){
          await b.evaluate((b,opts)=>b.__udf.update({...b.__udf.scene,...opts}),{orientation,leftHanded});
          await settle();
          const dye=await b.evaluate(b=>{
            const s=b.testSurface, m=s.marks.find(k=>k.splitInk);
            const ctx=s.pcTrace?readOpticalSheet(s):s.cvx;
            const pixel=(x,y)=>Array.from(ctx.getImageData(Math.floor(x*s.dpr),Math.floor(y*s.dpr),1,1).data);
            const vertical=m.splitAxis===2;
            const sample=t=>pixel(m.x+(vertical?0:t*m.M*m.splitAxis),m.y+(vertical?t*m.M:0));
            return [m.splitAxis,sample(-.58),sample(.58),m.fill,m.splitInk];
          });
          const [actual,a,c,f,g]=dye;
          assert.equal(actual,axis);
          const distance=(x,y)=>Math.hypot(...y.map((v,i)=>v-x[i]));
          assert(a[3]&&c[3]&&distance(a,f)+distance(c,g)<distance(c,f)+distance(a,g),JSON.stringify(dye));
        }
        await b.evaluate(b=>b.__udf.update({...b.__udf.scene,orientation:'h',leftHanded:false}));
        await settle();
      }
    }
    for(const [mode,selector,name] of [
      ['split','.udf-region[class*="t-tile"]','zones'],
      ['overlap','.udf-link.k-lane .udf-link-a','bands'],
      ['links','.udf-region[class*="t-door"]','doors']]){
      await visit('shapes?box='+(name==='doors'?'C':'all')+'&seams='+mode,selector);
      await shot(name);
      if(!before) {
        assert.equal(await b.locator('.udf-tab').count(),0);
        if(!flat)assert.equal(await b.evaluate(b=>!!b.testSurface.study),name==='doors');
      }
    }
    if(!before) {
      // G7 in C leaves home on paper. A Night override for a raised
      // tonic used to drop the square but leave the knockout and letter.
      await visit('shapes?box=all&tones=roles&chord=4&seams=none','.udf-n.is-available.s-sq > .udf-n-shape');
      const home=await b.evaluate(b=>[...b.querySelectorAll('.udf-n.is-available.s-sq')].map(el=>{
        const outline=el.querySelector('.udf-n-shape'),label=el.querySelector('.udf-n-label');
        const stroke=getComputedStyle(outline).stroke;
        const plate=b.testSurface?.sheetInk,die=plate?.entries[plate.nodes.indexOf(outline)];
        return [stroke!=='none'&&stroke===getComputedStyle(label).fill,!!(die?.reserve&&die.sa>0)];
      }));
      assert(home.length>0&&home.every(([matched,printed])=>matched&&(flat||printed)),'Incomplete home print in '+theme);
      await visit('shapes?box=all&seams=none','.udf-fretnum');
      await p.evaluate(()=>IntervalFretboardState.set({boxSys:'rectstack',rectColour:true,warpShear:true}));
      await settle();
      const check=await b.evaluate(b=>['.fb-colour-note','.fb-warp-sheared'].map(q=>{
        const a=[...b.querySelectorAll(q)];return [a.length,a.filter(el=>el.hasAttribute('data-sheet-ink')).length];
      }));
      console.log('Colour and shear',check);
      for(const [n,printed] of check) {assert(n);assert.equal(printed,flat?0:n)}
      await shot('colour');
      await p.evaluate(()=>IntervalFretboardState.set({boxSys:'caged',rectColour:false,warpShear:false}));
      await settle();
      assert.equal(await b.locator('.fb-colour-note,.fb-warp-sheared').count(),0);
    }
    await visit('explain?demo=D04&step=3','.udf-region');
    await shot('positions');
  }
  if(!process.argv.includes('--spotlight'))await checkPrint();
  await visit('explain?demo=D05&step=2','.udf-hull-a');
  async function ready(){
    if(!desktop)return;
    if(traced)await p.waitForFunction(()=>{
      if(window.porcelain?.traceError)throw Error(porcelain.traceError);
      return window.porcelain?.mode==='path-traced'&&porcelain.spp===256;
    },null,{timeout:120000});
    else await p.waitForFunction(()=>window.porcelain?.ready&&porcelain.mode==='precomputed',null,{timeout:30000});
  }
  await ready();
  await shot('grip');
  if(!flat&&!before){
    const changes=await b.evaluate(async b=>{
      const s=b.testSurface,original=s.study;
      if(!original)throw Error('No focus on the printed grip');
      const read=ctx=>ctx.getImageData(0,0,s.cw,s.ch).data;
      const compare=(a,b)=>{
        let n=0,peak=0,sum=0;
        for(let i=0;i<a.length;i++)if(a[i]!==b[i]){
          const d=Math.abs(a[i]-b[i]);
          n++;peak=Math.max(peak,d);sum+=d;
        }
        return [n,peak,sum/a.length];
      };
      const toggle=async value=>{
        s.study=value;s.cvSig='';s.valid=null;s.schedule(false);
        for(let i=0;i<4;i++)await new Promise(requestAnimationFrame);
        if(window.porcelain?.mode==='path-traced'){
          const limit=performance.now()+60000;
          while(porcelain.spp<256){
            if(performance.now()>limit)throw Error('Unfinished trace at '+porcelain.spp);
            await new Promise(requestAnimationFrame);
          }
        }
        if(!s.pcTrace)return [read(s.uctx),read(s.cvx),read(s.gctx)];
        const sheet=read(readOpticalSheet(s)),faces=[];
        for(const m of s.marks){
          const x=Math.round(m.x*s.dpr),y=Math.round(m.y*s.dpr),r=Math.floor(.6*m.M*s.dpr);
          for(let j=y-r;j<=y+r;j++)for(let i=x-r;i<=x+r;i++){
            if(i<0||j<0||i>=s.cw||j>=s.ch)continue;
            const k=4*(j*s.cw+i);
            faces.push(sheet[k],sheet[k+1],sheet[k+2]);
          }
        }
        return [sheet,faces,read(s.gctx)];
      };
      const a=await toggle(null),c=await toggle(original),d=await toggle(null);
      // Keep the historic 21-pixel centre patch including the string and
      // fret crossing. Measure print coverage separately from its light.
      if(s.pcTrace && s.wetPlate){
        const x=Math.round(original[0]*s.cw/s.W),y=Math.round((s.H-original[1])*s.ch/s.H);
        const patch=s.wetPlate.getContext('2d').getImageData(x-10,y-10,21,21).data;
        const parts=[[0,0,0],[0,0,0],[0,0,0]];
        for(let j=0;j<21;j++)for(let i=0;i<21;i++){
          const alpha=patch[4*(21*j+i)+3],row=parts[alpha===0?0:alpha===255?2:1];
          const k=4*((y+j-10)*s.cw+x+i-10);
          const luma=p=>.2126*p[k]+.7152*p[k+1]+.0722*p[k+2];
          row[0]++;row[1]+=luma(a[0]);row[2]+=luma(c[0]);
        }
        window.gripPatch={size:[s.cw,s.ch],centre:[x,y],paperEdgeSolid:parts.map(([n,off,on])=>
          n?[n,+(off/n).toFixed(2),+(on/n).toFixed(2)]:[0])};
      }
      const paper=buf=>{
        const at=(x,y)=>{
          let sum=0,n=0;
          for(let j=-10;j<=10;j++)for(let i=-10;i<=10;i++){
            const u=Math.round(x*s.cw/s.W)+i,v=Math.round(y*s.ch/s.H)+j;
            if(u<0||u>=s.cw||v<0||v>=s.ch)continue;
            const k=(v*s.cw+u)*4;
            sum+=.2126*buf[k]+.7152*buf[k+1]+.0722*buf[k+2];n++;
          }
          return Math.round(sum/n);
        };
        const paper=s.area.getBoundingClientRect(), view=b.querySelector('.udf-scroller').getBoundingClientRect();
        return [at(view.left-paper.left+18,s.H*.73),at(original[0],s.H-original[1]),at(view.right-paper.left-18,s.H*.73)];
      };
      return [a.map((x,i)=>compare(x,c[i])),a.map((x,i)=>compare(x,d[i])),s.faces.length,
        paper(a[0]),paper(c[0]),paper(d[0]),window.porcelain?.mode,!!s.pcTrace];
    });
    console.log('Focus, reset and sounding count',changes);
    const [delta,reset,voices,off,on,restored,renderer,optical]=changes;
    if(desktop){
      console.log('Grip print and exposure',await p.evaluate(()=>window.gripPatch));
      assert(optical);
      assert.equal(renderer,traced?'path-traced':'precomputed');
      // D05 has bright paper by day and much darker stock at night.
      // Guard the small additional lift as well as the original contrast.
      const gain=on[1]-off[1];
      const [min,max]=theme==='light'?(traced?[9,14]:[15,21]):[43,55];
      assert(gain>=min&&gain<=max,JSON.stringify({gain,min,max}));
      assert.deepEqual(restored,off);
    }
    for (const i of [0,2]){
      assert(on[1]>on[i]+20,JSON.stringify({off,on}));
      assert(off[i]>2 && on[i]>2,'Do not sample a culled region of the sheet');
      if(theme==='light')assert(on[i]>.62*off[i] && on[i]<.87*off[i],JSON.stringify({off,on}));
      else if(desktop)assert(on[i]<off[i]&&on[i]>.65*off[i],JSON.stringify({off,on}));
    }
    assert(delta[0][1]>2 && delta[1][1]>2 && delta[2][0]===0);
    // Bound individual outliers and average error in the sampled image.
    // Prepared plates, phone and the separate annotation layer stay exact.
    assert(reset.every(([,peak,mean],i)=>desktop&&traced&&i<2?peak<=16&&mean<.15:peak<=1));
    assert.equal(voices,0);
    for (const mode of ['off','auto']) {
      await p.locator('[data-k="settings"]:visible,[data-k="settings-rail"]:visible').first().click();
      await p.locator('[data-k="set-study-light:'+mode+'"]').click();
      await p.keyboard.press('Escape');
      await b.scrollIntoViewIfNeeded();
      await settle();
      assert.deepEqual(await b.evaluate(b=>[b.closest('.iv').dataset.studyLight,!!b.testSurface.study]),[mode,mode==='auto']);
      if(mode==='off'){await ready();await shot('grip-off')}
    }
    if(desktop && process.argv.includes('--subject')){
      // The fitted view can have no scroll range. Open the cutout a
      // little first, then keep that zoom fixed for the comparison.
      await b.evaluate(el=>el.__udf.zoomBy(1.25));
      await settle();
      await ready();
      const aim=await b.evaluate(el=>{
        const s=el.testSurface,v=el.querySelector('.udf-scroller');
        const saved={target:s.study,scroll:v.scrollLeft};
        v.scrollLeft+=v.scrollLeft>(v.scrollWidth-v.clientWidth)/2?-64:64;
        return saved;
      });
      await settle();
      const outside=await b.evaluate(el=>{
        const s=el.testSurface,k=s.marks.find(m=>m.id==='1:7'),v=el.querySelector('.udf-scroller');
        const r=k.shapeEl.getBoundingClientRect(),hull=el.querySelector('.udf-hull-a').getBoundingClientRect();
        return {target:s.study,scroll:v.scrollLeft,x:r.x+r.width/2,y:r.y+r.height/2,
          outside:r.top>hull.bottom || r.bottom<hull.top || r.left>hull.right || r.right<hull.left};
      });
      assert(Math.abs(outside.scroll-aim.scroll)>32,JSON.stringify({aim,outside}));
      assert(outside.outside,'Expected a note outside the grip');
      assert.deepEqual(outside.target,aim.target,'Scroll moved the lamp on the sheet');
      await p.mouse.click(outside.x,outside.y);
      await b.evaluate(async el=>{
        const limit=performance.now()+2000;
        while(!el.testSurface.faces.some(a=>a.k.id==='1:7' && a.I>0)){
          if(performance.now()>limit)throw Error('No outside E');
          await new Promise(requestAnimationFrame);
        }
      });
      assert.deepEqual(await b.evaluate(el=>el.testSurface.study),aim.target,'A pluck moved the lamp');
      await b.evaluate((el,x)=>{el.querySelector('.udf-scroller').scrollLeft=x},aim.scroll);
      await settle();
    }
    await b.evaluate(b=>{
      const u=b.__udf;
      u.update({...u.scene,regions:[],hulls:[],activeString:null});
    });
    await settle();
    assert(!await b.evaluate(b=>b.testSurface.study));
    await b.evaluate(b=>b.__udf.update({...b.__udf.scene,activeString:1}));
    await settle();
    assert(await b.evaluate(b=>b.testSurface.study && b.querySelector('.udf-lane.is-active').hasAttribute('data-sheet-ink')));
    await shot('string');
    await p.emulateMedia({contrast:'more'});
    await settle();
    assert(!await b.evaluate(b=>b.testSurface.study));
    await p.emulateMedia({contrast:'no-preference'});
    await visit('explain?demo=D06&step=0','.udf-fretnum');
    const aim=await b.evaluate(el=>el.testSurface.study);
    assert(aim);
    await b.evaluate(el=>{
      const mark=el.querySelector('.udf-n');
      mark.style.translate='0 24px';
      mark.dispatchEvent(new Event('fw-moved',{bubbles:true}));
    });
    await settle();
    assert.deepEqual(await b.evaluate(el=>el.testSurface.study),aim,'A moving note must not drag the lamp');
    await b.evaluate(el=>el.__udf.update({...el.__udf.scene,question:true}));
    await settle();
    assert(!await b.evaluate(el=>el.testSurface.study));
  }
  assert.deepEqual(errors,[]);
  await p.close();
}
(async()=>{
  const server=await serve(process.env.INK_DIR||root);
  const browser=await chromium.launch({channel:'chrome',args:['--mute-audio',flat?'--disable-webgl':'--enable-unsafe-swiftshader']});
  try{for(const theme of ['light','dark'])await check(browser,server.url,theme)}
  finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
