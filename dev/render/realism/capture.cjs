'use strict';
// The only replacement in a finish trial is the studio response. No test
// hooks ship. Keep service workers off and the same real Neck route for all.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const assert=require('node:assert/strict');
const {root}=require('../truth/set-1121/afterlight/session.cjs');
const {profile}=require('../truth/set-1121/jam/preview.cjs');
const {variant}=require('./material/variant.cjs');
const {geometry}=require('./fit.cjs');
const site=process.env.INK_DIR||root;
const hash=data=>crypto.createHash('sha256').update(data).digest('hex');
const read=f=>fs.readFileSync(path.join(site,f));
const route='index.html#/fretboard/shapes?box=all';
const viewport={width:1440,height:810};
const board='.iv-at-neck .udf-board';
function observe(degrade){
  const gl=WebGLRenderingContext.prototype,upload=gl.texImage2D;
  const levels=new WeakMap();
  gl.texImage2D=function(...args){
    if(args.length===9 && this.getParameter(this.ACTIVE_TEXTURE)===this.TEXTURE7){
      const tex=this.getParameter(this.TEXTURE_BINDING_2D);
      if(!levels.has(tex))levels.set(tex,[]);
      // Deliberate downgrade, keeping the authentic linear-light mip chain.
      if(degrade && args[1]--===0)return;
      levels.get(tex)[args[1]]=args[3];
      window.roomGL=this;
    }
    return upload.apply(this,args);
  };
  window.boundLevels=()=>{
    const ctx=window.roomGL;
    if(!ctx)return [];
    const active=ctx.getParameter(ctx.ACTIVE_TEXTURE);
    ctx.activeTexture(ctx.TEXTURE7);
    const bound=levels.get(ctx.getParameter(ctx.TEXTURE_BINDING_2D));
    ctx.activeTexture(active);
    return bound||[];
  };
  Object.defineProperty(window,'IntervalFolioLit',{configurable:true,set(fl){
    Object.defineProperty(window,'IntervalFolioLit',{value:fl,configurable:true});
    const step=fl.liveStep;
    fl.liveStep=function(...args){
      const result=step.apply(this,args);
      if(this.svg?.matches('.iv-at-neck .udf-neck'))window.neck=this;
      return result;
    };
  }});
}
async function open(browser,url,theme,finish='control',options={}){
  const page=options.context ? await options.context.newPage() : await browser.newPage({viewport,serviceWorkers:'block'});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(/GL_INVALID|shader error|surface off:|glaze texture unavailable/i.test(m.text()))errors.push(m.text())});
  await page.addInitScript(profile,{theme,tier:options.tier||'high'});
  if(!options.clean)await page.addInitScript(observe,!!options.degrade);
  const studio=variant(read('folio-studio.js').toString(),finish);
  let replacements=0;
  if(finish!=='control')await page.route(/\/folio-studio\.js(?:\?.*)?$/,async r=>{
    replacements++;
    await r.fulfill({contentType:'application/javascript',body:studio});
  });
  await page.goto(url+route);
  await page.waitForFunction(()=>document.querySelectorAll('.iv-at-neck .udf-n[data-glaze]').length===84);
  await page.evaluate(async()=>{
    await document.fonts.ready;
    for(let i=0;i<5;i++)await new Promise(requestAnimationFrame);
  });
  assert.equal(replacements,finish==='control'?0:1);
  const b=page.locator(board+':visible').first();
  assert.equal(await b.locator('.k-tonic.s-sq[data-glaze]').count(),12);
  const layout=await b.evaluate(geometry);
  const meta=await b.evaluate(b=>{
    const gl=window.roomGL, info=gl?.getExtension('WEBGL_debug_renderer_info');
    const {state,url,sha256,switches,reason,readyMs}=afterlightStats;
    return {gpu:info&&gl.getParameter(info.UNMASKED_RENDERER_WEBGL),levels:window.boundLevels?.(),
      quality:[IntervalQuality.pref('visual'),IntervalQuality.tier('visual'),IntervalQuality.note('visual')],
      lighting:[IntervalLit.state,IntervalLit.reason,IntervalLitMeter.gave?.median],
      room:{state,url,sha256,switches,reason,readyMs},zoom:visualViewport.scale,
      fonts:[...new Set([...document.fonts].filter(f=>f.status==='loaded').map(f=>f.family))],
      bounds:b.getBoundingClientRect().toJSON(),time:performance.now()};
  });
  assert.equal(meta.room.sha256,hash(read(meta.room.url)));
  assert.equal(meta.room.state,'ready');
  if(!options.clean)assert.equal(meta.levels[0],options.degrade?256:512,'unexpected bound room');
  assert.deepEqual(errors,[]);
  return {page,b,errors,layout,meta:{...meta,studio:hash(studio)},close:async()=>{await page.close();assert.deepEqual(errors,[])}};
}
// Hold only the visual note clock for paired exposures. The real gesture,
// transport and unmodified build are exercised separately.
async function strike(){
  const s=neck,k=s.marks.find(k=>k.id==='3:9'),t=performance.now(),lights=s.lights;
  let time=-1;
  s.lights=function(){return lights.call(this,t+time)};
  s.strike([k.id],{tap:true,starts:[t],dur:.6});
  window.sample=async ms=>{
    time=ms;
    s.schedule(false);
    await new Promise(requestAnimationFrame);
    const v=s.voices.get(k),p=s.clay.positions.get(k);
    return [ms,v?.I||0,v?.lift||0,p.x,p.y,s.faces.length];
  };
}
module.exports={site,read,hash,route,viewport,open,strike};
