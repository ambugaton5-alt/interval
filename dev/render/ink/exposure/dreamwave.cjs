// node dev/render/ink/exposure/dreamwave.cjs [CHECKOUT_OR_SNAPSHOT] [FRESH_OUTPUT]
// The chart produces the chord, voicing, strength and timing. Replay only
// the lighting clock to compare the same passage between renderers.
'use strict';
const fs=require('node:fs'), os=require('node:os'), path=require('node:path');
const assert=require('node:assert/strict');
const {PNG}=require('pngjs');
const {root,snapshot,hash}=require('../../truth/set-1121/jam/build.cjs');
const {profile,phoneSize}=require('../../truth/set-1121/jam/preview.cjs');
const {observe,diff}=require('../../truth/set-1121/jam/check.cjs');
const {run,bar,settle}=require('../../truth/set-1121/afterlight/session.cjs');
const {sample}=require('../../truth/set-1121/afterlight/capture.cjs');

function masks(){
  window.letters=new WeakMap();
  const gl=WebGLRenderingContext.prototype,upload=gl.texImage2D;
  gl.texImage2D=function(...args){
    if(args.length===6 && args[5] instanceof HTMLCanvasElement)
      letters.set(this.getParameter(this.TEXTURE_BINDING_2D),args[5]);
    return upload.apply(this,args);
  };
}

async function prepare(p,index){
  const {attacks}=await bar(p,index);
  assert.equal(attacks.length,1,'Expected one real chart audition');
  await p.evaluate(async hits=>{
    const s=study.board,b=document.querySelector('.iv-jam').__jam.board;
    study.events=hits.map(({id,midi,at})=>({id,midi,ms:at-hits[0].at,amp:s.amp.get(id),tau:s.tau.get(id)}));
    if(study.events.some(e=>!e.amp || !e.tau))throw Error('Expired strike');
    study.resume=s.lights;
    study.time=-1;
    s.lights=function(){return study.resume.call(this,study.time)};
    s.hand=s.hov=null;
    s.t0.clear();s.tOff.clear();s.amp.clear();s.tau.clear();s.tapIds.clear();
    b.park();
    b.scroller.scrollTo({left:0,behavior:'instant'});
    await document.fonts.ready;
    s.valid=null;
    s.schedule(true);
  },attacks[0]);
  await settle(p);
  return p.evaluate(()=>{
    const s=study.board,mask=letters.get(s.tMask);
    const card=s.cv.getBoundingClientRect(),box=s.host.getBoundingClientRect();
    const positions=s.marks.map(k=>({
      id:k.id,label:k.lab.textContent,r:k.M,x:card.left+k.x,y:card.top+k.y,
      material:s.clay?.selected.get(k)?.id,
      active:study.events.some(e=>e.id===k.id)
    }));
    // Some quiet positions are printed. Register the complete column
    // independently of the subset of stones in the lighting pass.
    const third=[...s.svg.querySelectorAll('.udf-n:not(.m-was)')]
      .filter(g=>g.__n?.f===3).sort((a,b)=>b.__n.s-a.__n.s);
    const anchor=positions.find(k=>k.id.endsWith(':3'));
    const x=Math.max(0,Math.floor(box.x)),y=Math.max(0,Math.floor(box.y));
    const end=Math.min(box.right,innerWidth,Math.ceil(anchor.x+Math.max(55,3.6*anchor.r)));
    const clip={x,y,width:Math.floor(end)-x,height:Math.floor(Math.min(innerHeight,box.bottom))-y};
    const scale=devicePixelRatio;
    // Register the actual glyph texture against the browser composite, not
    // a second rendering of the type or a guess based on its foreground.
    const labels=document.createElement('canvas');
    labels.width=clip.width*scale;labels.height=clip.height*scale;
    const ctx=labels.getContext('2d');
    ctx.drawImage(mask,(card.left-x)*scale,(card.top-y)*scale,mask.width*scale/s.dpr,mask.height*scale/s.dpr);
    return {events:study.events,positions,column:third.map(g=>g.querySelector('.udf-n-label').textContent),clip,scale,
      boardDpr:s.dpr,studio:!!s.clay,mask:labels.toDataURL().split(',')[1],
      chord:document.querySelector('.iv-jg-read').innerText.split(' ')[0]};
  });
}

const round=n=>+n.toFixed(2);
function exposure(scene,mask,composite,base){
  const {clip,scale}=scene, {width,data:pixels}=composite;
  assert.equal(width,mask.width);
  const linear=v=>v<10.315?v/3294.6:((v/255+.055)/1.055)**2.4;
  const Y=(rgb,i)=>.2126*linear(rgb[i])+.7152*linear(rgb[i+1])+.0722*linear(rgb[i+2]);
  const y8=(rgb,i)=>.2126*rgb[i]+.7152*rgb[i+1]+.0722*rgb[i+2];
  return scene.positions.filter(k=>k.x-k.r>=clip.x && k.x+k.r<=clip.x+clip.width).map(k=>{
    const cx=(k.x-clip.x)*scale,cy=(k.y-clip.y)*scale,r=k.r*scale;
    const buckets={};
    for(let y=Math.floor(cy-1.25*r);y<cy+1.25*r;y++)for(let x=Math.floor(cx-1.25*r);x<cx+1.25*r;x++){
      if(x<0 || x>=width || y<0 || y>=composite.height)continue;
      const i=4*(y*width+x),u=(x+.5-cx)/r,v=(y+.5-cy)/r,d=Math.hypot(u,v);
      const ink=mask.data[i+2];
      const zone=d<.69 && ink>180?'letter':d<.66 && ink<15?'body':
        d>.74 && d<.97?'rim':d>1.1 && d<1.24 && Math.abs(u)>.7?'paper':null;
      if(!zone)continue;
      const b=buckets[zone]??={n:0,Y:0,delta:0,peak:0};
      const change=y8(pixels,i)-y8(base.data,i);
      b.n++;b.Y+=Y(pixels,i);b.delta+=change;b.peak=Math.max(b.peak,change);
    }
    const {letter,body,rim,paper}=buckets;
    assert(letter?.n>3 && body?.n>12,'Incomplete mask '+k.id+' '+k.label);
    for(const b of Object.values(buckets)){b.Y/=b.n;b.delta=round(b.delta/b.n)}
    return {id:k.id,label:k.label,active:k.active,letterSamples:letter.n,
      contrast:round((Math.max(letter.Y,body.Y)+.05)/(Math.min(letter.Y,body.Y)+.05)),
      letter:letter.delta,body:body.delta,rim:rim.delta,rimPeak:round(rim.peak),paper:paper.delta};
  });
}

async function chord(p,index,prefix,out,reduce){
  const {mask:source,...scene}=await prepare(p,index);
  const mask=PNG.sync.read(Buffer.from(source,'base64'));
  assert.deepEqual(scene.column,['G','D','B♭','F','C','G']);
  assert.equal(scene.chord,index?'Fmaj7':'B♭maj7');
  let baseline,base;
  const frames={};
  for(const [stage,ms] of Object.entries({rest:-1,start:18,attack:180,decay:680,off:1500,release:6500})){
    const frame=await p.evaluate(sample,ms);
    if(stage==='start'||stage==='off')continue;
    const png=await p.screenshot({clip:scene.clip});
    const image=PNG.sync.read(png);
    baseline??=png;base??=image;
    const readings=exposure(scene,mask,image,base);
    const file=prefix+'-'+(index?'F':'Bb')+'-'+stage+'.png';
    fs.writeFileSync(path.join(out,file),png);
    frames[stage]={ms,file,sha256:hash(png),faces:frame.faces,painted:frame.painted,readings};
    if(stage==='attack'){
      const active=readings.filter(m=>m.active);
      assert(active.some(m=>m.label==='F') && (index || active.some(m=>m.label==='B♭')),'Missing visible root');
      for(const m of active){
        assert(frame.faces.some(([id])=>id===m.id),'Missing face '+m.id);
        if(scene.studio)assert(frame.painted.includes(m.id),'Unpainted '+m.id);
        assert(Math.max(Math.abs(m.body),Math.abs(m.letter),m.rimPeak)>5,'Invisible strike '+m.id);
      }
      assert.equal(frame.faces.every(a=>a[2]===0),reduce);
      console.log(file,active.map(m=>m.label+' '+m.letter+'/'+m.body+' contrast '+m.contrast).join(', '));
    }
    if(stage==='release'){
      assert.equal(frame.faces.length,0);
      frames.release.return=diff(baseline,png);
    }
  }
  await p.evaluate(()=>{study.board.lights=study.resume});
  return {scene,frames};
}

async function inspect(browser,url,theme,phone,out,results){
  const viewport=phone?phoneSize:{viewport:{width:1440,height:900}};
  const tier=phone?'standard':'high';
  const p=await browser.newPage({...viewport,serviceWorkers:'block'});
  const errors=[];
  try{
    p.on('pageerror',e=>errors.push(e.message));
    p.on('console',e=>{if(/GL_INVALID|shader error|interval lit\].*(?:fail|off:|unavailable)/i.test(e.text()))errors.push(e.text())});
    await p.addInitScript(profile,{theme,phone,tier});
    await p.addInitScript(observe);
    await p.addInitScript(masks);
    await p.goto(url+'index.html#/jam');
    await p.waitForFunction(()=>window.IVJam?.snapshot()?.song);
    await p.evaluate(()=>document.querySelector('.iv-jam').__jam.loadPreset('v2:synthwave-dreamwave'));
    await p.locator('[data-k=jam-invite]').filter({hasText:'double-stops breathe across B♭maj7 and Fmaj7'}).waitFor();
    // Dismiss the load receipt through the app before sampling. On a
    // phone the banner can otherwise obscure the sixth string.
    await p.evaluate(()=>document.querySelector('[data-k=receipt-close]')?.click());
    await p.locator('.iv-receipt').waitFor({state:'hidden'});
    await p.waitForSelector('.iv-jam-neck .udf-board[data-porcelain] .fo-cards',{timeout:15000});
    await settle(p);
    await p.locator('[data-k=jg-prev]').first().evaluate(b=>b.click());
    await settle(p);
    // The same studio serves the first touch and every later phrase.
    for(const mode of phone?['initial','normal','reduced']:['normal','reduced']){
      if(phone && mode==='normal'){
        await p.tap('[data-k=jam-bar-0]');
        await p.waitForSelector('.iv-jam-neck .udf-board[data-porcelain] .fo-cards',{timeout:15000});
        // Jam debounces the synthetic click following a genuine touch.
        // Let that guard expire before replaying via the chart buttons.
        await p.waitForFunction(()=>performance.now()-document.querySelector('.iv-jam').__jam.pressAt>700);
        await settle(p);
      }
      const reduce=mode==='reduced';
      await p.emulateMedia({reducedMotion:reduce?'reduce':'no-preference'});
      const key=[phone?'phone':'pc',theme,mode].join('-');
      const pair=results[key]={tier,viewport:viewport.viewport};
      for(const i of [0,1]){
        const take=pair[i?'F':'Bb']=await chord(p,i,key,out,reduce);
        assert.equal(take.scene.studio,true,'Unexpected renderer');
      }
    }
    assert.deepEqual(errors,[]);
  }finally{await p.close()}
}

async function main(){
  const dir=path.resolve(process.argv[2]||root);
  const out=process.argv[3]?path.resolve(process.argv[3]):fs.mkdtempSync(path.join(os.tmpdir(),'dreamwave-'));
  if(process.argv[3])fs.mkdirSync(out);
  console.log(out);
  const files=['index.html','folio-lit.js','folio-studio.js','folio.css','tracks-v2.json'];
  const data={assets:snapshot(dir,files),track:'v2:synthwave-dreamwave',
    units:'Letter, body, rim and paper are mean signed changes in 8-bit luma against rest. Contrast uses mean linear luminance of the actual masked glyph and adjacent face. Time is milliseconds from the first pluck.',
    results:{}};
  try{
    await run(dir,async(browser,url)=>{
      data.chrome=browser.version();
      for(const phone of [true,false])for(const theme of ['light','dark'])await inspect(browser,url,theme,phone,out,data.results);
    });
    assert.deepEqual(snapshot(dir,files),data.assets,'Inputs changed during the run');
  }catch(e){data.error=e.message;throw e}
  finally{fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(data,null,2)+'\n')}
}
main().catch(e=>{console.error(e);process.exitCode=1});
