'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {PNG}=require('pngjs');
const {serve,root}=require('../render/truth/set-1121/jam/build.cjs');
const {profile}=require('../render/truth/set-1121/jam/preview.cjs');
const fs=require('node:fs'),path=require('node:path');
const traced=process.argv.includes('--trace');

// Measure only pixels that carry dry ink. Ignore the string crossings
// when comparing the contour with the smaller strokes in the letter.
function wholeMark(rest,hit,r,theme){
  const day=theme==='light', letter=[], rim=[], spill=[], outside=[], face=[], stock=[];
  const {width,height,data}=rest;
  for(let y=0;y<height;y++)for(let x=0;x<width;x++){
    const dx=(x+.5-width/2)/r,dy=(y+.5-height/2)/r,d=Math.hypot(dx,dy);
    const i=4*(y*width+x),red=data[i],gain=hit.data[i]-red;
    if(day?red<145:red>65){
      if(d<.58){letter.push(gain);face.push(hit.data[i])}
      if(Math.abs(d-1)<.16 && Math.abs(dy)>.4)rim.push(gain);
    }
    if(d>1.22 && d<1.44 && Math.abs(dy)>.4){spill.push(gain);stock.push(hit.data[i])}
    if(d>2.1)outside.push(Math.abs(gain));
  }
  const median=a=>a.sort((x,y)=>x-y)[a.length>>1];
  const l=median(letter),edge=median(rim),glow=median(spill);
  console.log(theme,'median red gain',{letter:l,rim:edge,glow},'lit',median(face),'paper',median(stock));
  assert.ok(l>55 && edge>55 && Math.abs(l-edge)<40,'letter and outline should light together');
  // Night High starts with pale ink. Compare the developed letter to
  // its surroundings directly, since they have different dry levels.
  assert.ok(glow>1 && (day?glow<l*.6:median(face)>2.5*median(stock)),'close glow should leave the print distinct');
  assert.ok(median(outside)<2,'light should stay on the intended note');
}

for(const tier of traced?['high']:['standard','high'])test('wet print on the neck • '+(traced?'traced':tier),async t=>{
  const server=await serve(process.env.INK_DIR||root);
  t.after(()=>server.close());
  const browser=await chromium.launch({channel:'chrome',args:['--mute-audio','--enable-unsafe-swiftshader']});
  t.after(()=>browser.close());
  const p=await browser.newPage({viewport:{width:1280,height:850},hasTouch:tier==='standard',serviceWorkers:'block'});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.on('console',m=>{if(/surface off:|shader error|GL_INVALID|not compiled/i.test(m.text()))errors.push(m.text())});
  await p.addInitScript(profile,{tier,theme:'dark'});
  // Keep the dry and released samples on the same camera. A renderer
  // handover during this comparison changes the untouched desk as well.
  let release;
  const gate=new Promise(resolve=>{release=resolve});
  if(tier==='high'&&!traced)await p.route('**/optics/crown.bin*',async r=>{await gate;await r.continue()});
  t.after(release);
  await p.addInitScript(()=>{
    Object.defineProperty(window,'IntervalFolioLit',{configurable:true,set(fl){
      Object.defineProperty(window,'IntervalFolioLit',{value:fl,writable:true,configurable:true});
      const step=fl.sheetStep;
      fl.sheetStep=function(){
        if(this.host.matches('.udf-board'))this.host.scene=this;
        if(this.host.matches('.iv-at-neck .udf-board'))window.neck=this;
        return step.call(this);
      };
    }});
  });
  await p.goto(server.url+'index.html#/fretboard/shapes?box=E',{waitUntil:'domcontentloaded'});
  await p.waitForFunction(()=>window.neck?.ready && neck.printMarks?.size);
  await p.evaluate(()=>document.fonts.ready);
  // Chords and Shapes host the same camera under different containers.
  // The neck test hook above belongs to Shapes only.
  const ready=()=>p.waitForFunction(traced=>{
    const t=window.porcelain;
    if(t?.traceError)throw Error(t.traceError);
    return t?.ready && (traced?t.mode==='path-traced'&&t.spp===256:t.mode==='precomputed');
  },traced,{timeout:traced?120000:30000});
  await p.waitForFunction(tier=>neck.host.matches('.ivl-lit.fw-printed') &&
    (tier==='standard'||(window.porcelain?.ready && porcelain.board===neck &&
      porcelain.count===neck.marks.length)),tier);
  if(tier==='high')await ready();
  await p.waitForTimeout(600);
  const clip=await p.evaluate(()=>{
    const box=neck.area.getBoundingClientRect();
    const visible=[...neck.printMarks.values()].filter(k=>{
      const x=k.x+box.x,y=k.y+box.y;
      return x>120 && x<innerWidth-120 && y>120 && y<innerHeight-120;
    }).sort((a,b)=>b.M-a.M);
    const k=window.mark=visible[0];
    if(!k)throw Error('no visible print');
    const start=performance.now();
    window.age=0;
    performance.now=()=>start+age;
    return {x:Math.round(k.x+box.x)-100,y:Math.round(k.y+box.y)-80,width:200,height:160};
  });
  async function snap(ms){
    const info=await p.evaluate(async ms=>{
      window.age=ms;
      if(ms===0)mark.el.dispatchEvent(new CustomEvent('fw-press',{bubbles:true,detail:{state:'strike',mark:mark.el}}));
      await new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)));
      return {id:mark.id,raised:neck.marks.some(k=>k.el===mark.el),
        hit:neck.printHits?.[0]?.k.id,phase:neck.printHits?.[0]?.phase,high:neck.pcTrace};
    },ms);
    assert.equal(info.high,tier==='high');
    assert.equal(info.raised,false);
    if(ms===80||ms===185){
      assert.equal(info.id,info.hit);
      assert.equal(info.phase,ms/315);
    }
    const bytes=await p.screenshot({clip});
    if(process.env.CHART_SHOTS)fs.writeFileSync(path.join(process.env.CHART_SHOTS,tier+'-neck-'+ms+'.png'),bytes);
    return PNG.sync.read(bytes).data;
  }
  const rest=await snap(-1);
  await snap(0);
  const first=await snap(80), second=await snap(185),end=await snap(8000);
  const change=(a,b)=>a.reduce((n,x,i)=>n+(Math.abs(x-b[i])>9),0);
  console.log('changed channels',change(rest,first),change(first,second),change(rest,end));
  assert.ok(change(rest,first)>20);
  assert.ok(change(first,second)>20);
  assert.ok(change(rest,end)<20);
  await p.emulateMedia({reducedMotion:'reduce'});
  await p.evaluate(async()=>{
    neck.strike([mark.id]);
    window.age+=80;
    await new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)));
    if(neck.printHits?.[0]?.phase!==1)throw Error('motion remained enabled');
  });
  // A synthetic light alone misses the gesture layer creating a
  // temporary raised note over the dot. Exercise the real input path.
  await p.emulateMedia({reducedMotion:'no-preference'});
  for(const [route,dot,theme] of [['shapes?box=E',true,'dark'],['chords',false,'dark'],['chords',false,'light']]){
    await p.evaluate(theme=>localStorage.setItem('interval.prefs.v1',JSON.stringify({theme})),theme);
    await p.goto(server.url+'index.html?tap='+dot+theme+'#/fretboard/'+route,{waitUntil:'domcontentloaded'});
    const board=p.locator('.udf-board.ivl-lit.fw-printed:visible').first();
    await board.waitFor();
    await p.evaluate(()=>document.fonts.ready);
    await p.waitForTimeout(800);
    if(tier==='high')await ready();
    const [x,y,r]=await board.evaluate((b,dot)=>{
      const s=b.scene,box=s.area.getBoundingClientRect();
      const k=[...s.printMarks.values()].find(a=>a.dot===dot && (dot||a.el.dataset.label==='B') && a.x+box.x>160 &&
        a.x+box.x<900 && a.y+box.y>250 && a.y+box.y<690);
      if(!k)throw Error('No printed stop in view');
      const log=window.hits=[];
      const lights=s.lights;
      s.lights=function(...args){
        const out=lights.apply(this,args);
        if(this.printHits)log.push(this.printHits.map(h=>h.k.id));
        return out;
      };
      window.target=k.id;
      const strike=s.strike;
      s.strike=function(...args){
        strike.apply(this,args);
        if(args[0].includes(k.id)){
          const start=s.t0.get(k.id);
          performance.now=()=>start+80;
        }
      };
      return [k.x+box.x,k.y+box.y,k.M];
    },dot);
    const crop={x:Math.round(x)-28,y:Math.round(y)-28,width:56,height:56};
    const sample=async state=>{
      const bytes=await p.screenshot({clip:crop});
      if(process.env.CHART_SHOTS)fs.writeFileSync(path.join(process.env.CHART_SHOTS,[tier,theme,state].join('-')+'.png'),bytes);
      return PNG.sync.read(bytes);
    };
    const before=dot?null:await sample('rest');
    if(tier==='high')await p.mouse.click(x,y);
    else await p.touchscreen.tap(x,y);
    await p.waitForFunction(()=>hits.length>0,null,{timeout:5000});
    assert.ok(await p.evaluate(()=>hits.every(ids=>ids.length===1 && ids[0]===target)));
    assert.equal(await board.locator('.fw-visit').count(),0);
    if(!dot)wholeMark(before,await sample('hit'),r,theme);
  }
  release();
  assert.deepEqual(errors,[]);
});
