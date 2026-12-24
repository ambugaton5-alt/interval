// Compare actual pixels against an independent, unchanged no-WebGL build.
// Use --control to run the original failures alone. All browsers are disposable.
const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');
const {chromium} = require('playwright');
const {PNG} = require('pngjs');
const {root,serve,hash} = require('../render/truth/set-1121/jam/build.cjs');
const {profile} = require('../render/truth/set-1121/jam/preview.cjs');
const {checkCalliper,crossingProof,canaries,players}=require('../render/ink/check.cjs');
const arg = name => process.argv.includes('--'+name);
const out = arg('save') ? path.resolve(__dirname,'../render/ink/frames') : null;
const guides = {
  octaves: [{octaves:true}, {octaves:false}, '.fb-octave-arc'],
  triads: [{triadsInBox:true}, {triadsInBox:false}, '.fb-triad-tie'],
  stack: [{boxSys:'rectstack'}, {boxSys:'caged'}, '.fb-rs-rect,.fb-rs-stack']
};
function save(name, bytes) {
  if (out) fs.writeFileSync(path.join(out,name+'.png'),bytes);
}
function mask(a,b) {
  const A=PNG.sync.read(a), B=PNG.sync.read(b), {width:w,height:h}=A;
  assert.deepEqual([w,h],[B.width,B.height]);
  const hits=[];
  for(let i=0;i<w*h;i++) if(A.data.readUInt32LE(i*4)!==B.data.readUInt32LE(i*4)) hits.push(i);
  return {w,h,hits};
}
function coverage(reference,observed) {
  const {w,h,hits}=reference;
  assert.deepEqual([w,h],[observed.w,observed.h]);
  assert(hits.length,'Unlit guide missing');
  const expanded=new Uint8Array(w*h);
  for(const i of observed.hits) {
    const x=i%w;
    for(let j=i-2*w;j<=i+2*w;j+=w) if(j>=0&&j<w*h)
      expanded.fill(1,j-Math.min(x,2),j+Math.min(w-x,3));
  }
  return +(hits.filter(i=>expanded[i]).length/hits.length).toFixed(4);
}
const route='index.html#/fretboard/shapes?box=all&calliper=1';
async function shapes(browser,url,webgl,theme='light',phone=false) {
  const page=await browser.newPage({viewport:phone?{width:412,height:749}:{width:1366,height:768},
    deviceScaleFactor:1,serviceWorkers:'block',reducedMotion:'reduce'});
  const errors=[];
  page.on('pageerror',err=>errors.push(err.message));
  page.on('console',msg=>{
    if(msg.text().includes('[interval lit]'))console.log(msg.text());
    if(/\[interval lit\] (ink:|surface off:)/.test(msg.text()))errors.push(msg.text())
  });
  await page.addInitScript(profile,{phone,theme,tier:'high'});
  await page.addInitScript(()=>{
    Object.defineProperty(window,'IntervalFolioLit',{configurable:true,set(fl){
      Object.defineProperty(window,'IntervalFolioLit',{value:fl,writable:true,configurable:true});
      const live=fl.liveStep;
      fl.liveStep=function(...args){
        if(this.host.matches('.udf-board'))this.host.inkSurface=this;
        if(this.host.matches('.iv-at-neck .udf-board'))window.inkSurface=this;
        return live.apply(this,args);
      };
    }});
  });
  const response=await page.goto(url+route,{waitUntil:'domcontentloaded'});
  const board=page.locator('.iv-at-neck .udf-board:visible').first();
  const scroller=board.locator('.udf-scroller');
  await board.locator('.udf-n[data-s]').first().waitFor({state:'attached'});
  await page.waitForFunction(()=>window.IntervalFretboardState&&window.IVFbCalliper);
  if(webgl) await board.locator('canvas.fo-cards').waitFor({state:'visible'});
  await page.evaluate(()=>document.fonts.ready.then(()=>true));
  await page.mouse.move(0,0);
  const settle=()=>page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(()=>r())))));
  await page.waitForTimeout(650);
  await settle();
  assert.equal(await board.evaluate(b=>b.classList.contains('fw-printed')),webgl);
  const capture=async()=>{await settle();return scroller.screenshot({animations:'disabled'})};
  const state=async s=>{await page.evaluate(s=>IntervalFretboardState.set(s),s);await settle()};
  return {page,board,scroller,errors,capture,state,settle,sha:hash(await response.body()).slice(0,12)};
}
function measure(el) {
  const cells=Array.from(el.querySelectorAll('.udf-n[data-s]'),n=>({s:+n.dataset.s,f:+n.dataset.f}));
  return !!IVFbCalliper.measureCells(el,cells[0],cells[4]);
}
async function audit(url,kind,refs={}) {
  const webgl=kind!=='reference'&&kind!=='fallback', control=kind==='control';
  const browser=await chromium.launch({channel:'chrome',args:['--mute-audio',webgl?'--enable-unsafe-swiftshader':'--disable-webgl']});
  try {
    const scene=await shapes(browser,url,webgl);
    const {board,page,scroller,errors,capture,state,sha}=scene;
    const result={kind,sha,chrome:browser.version(),coldDrift:[]};
    if(control||kind==='reference')assert.equal(sha,'a807e7768aee','Recheck the baseline before changing the reference');
    async function stable(){
      let prev=await capture();
      for(let i=0;i<4;i++){
        const next=await capture(), diff=mask(prev,next);
        if(!diff.hits.length)return next;
        result.coldDrift.push(diff.hits.length);
        prev=next;
      }
      throw Error('Unstable frame '+result.coldDrift);
    }
    // Keep the first real toggle separate from settled cycles. No forced
    // repaint or camera refresh. Compare *all* channels on both returns.
    if(webgl){
      const [on,off]=guides.octaves;
      await state(off);
      const cold=await stable();
      await state(on);
      const first=await stable();
      await state(off);
      const back=await stable(), A=PNG.sync.read(cold), B=PNG.sync.read(back);
      const peak=A.data.reduce((m,v,i)=>Math.max(m,Math.abs(v-B.data[i])),0);
      result.firstReturn={pixels:mask(cold,back).hits.length,peak,coverage:coverage(control?refs.octaves:refs.flatoctaves,mask(cold,first))};
      console.log(kind,'cold Octaves',result.firstReturn);
      if(!control){
        assert(result.firstReturn.coverage>=.8);
        assert(peak<=1,'Visible cold drift');
      }
    }
    for(const [name,[on,off,selector]] of Object.entries(guides)){
      await state(off);
      const a=await stable();
      await state(on);
      const count=await board.locator(selector).count();
      assert(count>0,'No geometry for '+name);
      const b=await stable();
      const rasterMs=await page.evaluate(()=>window.inkSurface?.inkMs);
      save(kind+'-'+name,b);
      // The original no-WebGL exporter drew ties to corners of hidden cell
      // rectangles. Count its raw control AND the mask joining real notes.
      let valid=b;
      // The new arches and parallel voices deliberately leave the 2026
      // guide mask. Verify the musical endpoints and the shape independently
      // before using this version's flat SVG as the pixel reference.
      if(name==='octaves' && !control && kind!=='reference'){
        assert.equal(count,13);
        const arcs=await board.evaluate(b=>{
          const roots=[...b.querySelectorAll('.udf-n.k-tonic')].map(n=>{
            const m=n.querySelector('.udf-n-shape').getCTM();
            return {x:m.e,y:m.f,midi:n.__n.midi};
          });
          return [...b.querySelectorAll('.fb-octave-arc')].map(path=>{
            const len=path.getTotalLength(),a=path.getPointAtLength(0),
              e=path.getPointAtLength(len),m=path.getPointAtLength(len/2);
            const pitch=p=>roots.find(r=>Math.hypot(r.x-p.x,r.y-p.y)<.5)?.midi;
            return [pitch(e)-pitch(a), Math.hypot(m.x-(a.x+e.x)/2,m.y-(a.y+e.y)/2)];
          });
        });
        assert(arcs.every(([p,bow])=>p===12 && bow>5),JSON.stringify(arcs));
      }
      if(name==='triads'){
        const bad=await board.evaluate(board=>{
          const centres=[...board.querySelectorAll('.udf-n .udf-n-shape')].map(el=>{
            const m=el.getCTM();
            return [m.e,m.f];
          });
          const ties=[...board.querySelectorAll('.fb-triad-tie')];
          const invalid=ties.filter(t=>{
            if(!t.hasAttribute('data-edge'))return Array.from(t.points).some(p=>
              !centres.some(([x,y])=>Math.hypot(x-p.x,y-p.y)<.5));
            const [s,f,g]=t.dataset.edge.split(':').map(Number);
            const mark=(s,f)=>board.querySelector(`.udf-n[data-s="${s}"][data-f="${f}"] .udf-n-shape`).getCTM();
            const a=mark(s,f),b=mark(s+1,g),dx=b.e-a.e,dy=b.f-a.f;
            const group=ties.filter(u=>u.dataset.edge===t.dataset.edge);
            const off=5*(group.indexOf(t)-(group.length-1)/2), k=off/Math.hypot(dx,dy);
            if(t.points.length!==2 || +t.dataset.offset!==off)return true;
            return [a,b].some((q,i)=>Math.hypot(t.points[i].x-q.e+dy*k,t.points[i].y-q.f-dx*k)>.1);
          });
          for(const t of invalid)t.style.visibility='hidden';
          return invalid.length;
        });
        result.offCentre=bad;
        if(kind==='reference'){valid=await capture();save('reference-valid-triads',valid)}
        if(kind==='trial'||kind==='fallback'){
          assert.equal(bad,0);
          assert.equal(count,46);
          assert(await board.locator('.fb-triad-tie[data-offset="2.5"]').count()>0);
          const ticks=await board.locator('.fb-inversion').evaluateAll(nodes=>nodes.map(n=>[
            n.classList.contains('is-inv-1st')?1:2,n.getAttribute('d').split('M').length-1]));
          assert(ticks.length && ticks.every(([n,m])=>n===m));
          assert.equal(ticks.length,await board.locator('.fb-triad-tie.is-short').count());
        }
      }
      if(kind==='trial'){
        assert.equal(await board.locator(selector).evaluateAll(nodes=>nodes.filter(n=>n.hasAttribute('data-sheet-ink')).length),count);
        const style=await page.addStyleTag({content:'.iv-at-neck svg.udf-neck{filter:opacity(0)!important}'});
        const suppressed=await stable();
        await style.evaluate(el=>el.remove());
        const restored=await stable();
        const vector=mask(restored,suppressed);
        if(vector.hits.length)console.log('Vector changes',vector.hits.length,vector.hits.slice(0,8));
        assert.equal(vector.hits.length,0,'Stray vector paint for '+name);
      }
      await state(off);
      const c=await stable();
      const diff=mask(a,b), residue=mask(a,c);
      if(kind==='reference')refs[name]=mask(a,valid);
      result[name]={count,changed:diff.hits.length,residue:residue.hits.length,coverage:coverage(refs[name],diff),rasterMs};
      if(kind==='fallback')refs['flat'+name]=diff;
      if(kind==='trial'){
        result[name].flatCoverage=coverage(refs['flat'+name],diff);
        if(name==='octaves'||name==='triads'){
          result[name].legacyCoverage=result[name].coverage;
          result[name].coverage=result[name].flatCoverage;
          assert.equal(coverage(refs['flat'+name],mask(a,a)),0);
        }
        assert.equal(coverage(refs[name],mask(a,a)),0,'Withheld guide must fail');
      }
      console.log(kind,name,result[name]);
    }
    assert(await scroller.evaluate(measure));
    save(kind+'-measurement',await capture());
    result.siblings=await scroller.locator(':scope > svg.fb-calliper-overlay,.fb-calliper-pill').count();
    console.log(kind,sha,'separate calliper pieces',result.siblings);
    if(control){
      for(const name in guides)assert(result[name].coverage<.8,'Original missing-ink control no longer fails for '+name);
      assert(result.siblings,'Original floating Calliper control no longer fails');
    }else if(kind==='trial'){
      assert.equal(result.siblings,0,'The Calliper must print with the neck');
      for(const name in guides){
        assert(result[name].coverage>=.8 && result[name].flatCoverage>=.8,'Incomplete ink for '+name);
        assert.equal(result[name].residue,0,'Residue for '+name);
      }
    }
    assert.deepEqual(errors,[]);
    return result;
  } finally {await browser.close()}
}
async function main(){
  if(out)fs.mkdirSync(out,{recursive:true});
  const refs={},results=[];
  if(arg('freeze')||arg('control')){
    const base=await serve(root);
    try{
      results.push(await audit(base.url,'reference',refs));
      if(arg('freeze')){
        for(const [name,{w,h,hits}] of Object.entries(refs)){
          const bits=Buffer.alloc(Math.ceil(w*h/8));
          for(const i of hits)bits[i>>3]|=1<<(i%8);
          refs[name]={w,h,mask:require('node:zlib').deflateSync(bits).toString('base64')};
        }
        fs.writeFileSync(path.join(__dirname,'fixtures/ink-a807e7768aee.json'),JSON.stringify(refs)+'\n',{flag:'wx'});
        return;
      }
      results.push(await audit(base.url,'control',refs));
    }finally{base.close()}
    if(out)fs.writeFileSync(path.join(out,'controls.json'),JSON.stringify(results,null,2)+'\n');
  }
  if(arg('control'))return;
  for(const [name,{w,h,mask}] of Object.entries(require('./fixtures/ink-a807e7768aee.json'))){
    const bits=require('node:zlib').inflateSync(Buffer.from(mask,'base64')), hits=[];
    for(let i=0;i<w*h;i++)if(bits[i>>3]&(1<<(i%8)))hits.push(i);
    refs[name]={w,h,hits};
  }
  const trial=arg('production')?await serve(process.env.INK_DIR||root):await require('../render/ink/build.cjs').openTrial();
  try{
    const log=(name,rows)=>{if(out)fs.writeFileSync(path.join(out,name+'.json'),JSON.stringify(rows,null,2)+'\n')};
    if(!arg('scene')&&!arg('jam')){
      results.push(await audit(trial.url,'fallback',refs));
      results.push(await audit(trial.url,'trial',refs));
      log('guides',results);
    }
    if((!arg('production')||arg('scene'))&&!arg('jam')&&!arg('guides'))log('scene',await exercises(trial.url));
    if(!arg('scene')&&!arg('guides'))log('jam',await require('../render/ink/jam.cjs').run(trial.url,out));
    console.log('Fretboard ink checks passed');
  }finally{trial.close()}
}
async function exercises(url){
  const results=[];
  for(const webgl of [true,false]){
    // The SVG compositor on Windows switches between LCD and grayscale
    // type when the Calliper appears. Compare ink with one rasterizer.
    const browser=await chromium.launch({channel:'chrome',args:['--mute-audio','--disable-lcd-text',webgl?'--enable-unsafe-swiftshader':'--disable-webgl']});
    try{
      for(const theme of ['light','dark']){
        const suffix=(webgl?'lit':'flat')+'-'+theme;
        const scene=await shapes(browser,url,webgl,theme);
        const row={suffix,page:scene.sha};
        if(webgl && theme==='light')row.canaries=await canaries(scene,mask);
        console.log(suffix,row.canaries);
        row.crossing=await crossingProof(scene,save,suffix);
        console.log(suffix,row.crossing);
        row.measurement=await checkCalliper(scene,measure,save,suffix,webgl);
        console.log(suffix,row.measurement);
        if(webgl && theme==='light') {
          row.players=await players(scene,save);
          console.log(row.players);
        }
        assert.deepEqual(scene.errors,[]);
        results.push(row);
        await scene.page.close();
      }
      if(webgl){
        const {page,board,errors,sha,state,capture}=await shapes(browser,url,true,'light',true);
        const rasterMs={};
        for(const [key,[on,off,selector]] of Object.entries(guides)){
          await state(on);
          const selected=board.locator(selector);
          assert(await selected.count()>0);
          assert(await selected.evaluateAll(nodes=>nodes.every(n=>n.hasAttribute('data-sheet-ink'))));
          rasterMs[key]=await page.evaluate(()=>inkSurface.inkMs);
          if(key==='octaves')save('shapes-phone',await capture());
          await state(off);
        }
        results.push({suffix:'phone',page:sha,rasterMs});
        assert.deepEqual(errors,[]);
        await page.close();
      }
    }finally{await browser.close()}
  }
  return results;
}
module.exports={shapes,measure,mask,coverage};
if(require.main===module)main().catch(err=>{console.error(err);process.exitCode=1});
