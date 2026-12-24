// node check.cjs [v3|v4|BUILD_DIR] [NEW_OUTPUT_DIR] [--standard]
// v3 selects Preview 2 and verifies the old failure. v4 and supplied
// candidates must pass the emission checks. Use a fresh output directory.
// A BUILD_DIR can be the unpacked assets/www from a signed Android preview.
// The phone view uses Jam's own positions. A second, controlled shot moves
// the same renderer onto a plate where one lamp can be blocked independently.
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const {chromium} = require('playwright');
const {PNG} = require('pngjs');
const {build, root, snapshot} = require('../jam/build.cjs');
const {observe} = require('../jam/check.cjs');
const {phoneSize, profile, route} = require('../jam/preview.cjs');
const {settle, refresh} = require('../../controls-dec12/probe.cjs');

// Inspect the label texture the GPU actually received, including accidentals.
// In the negative control keep the geometry intact and force the first
// lamp's visibility on the second piece to 7/7 in all six vertices.
function instrument() {
  const gl = WebGLRenderingContext.prototype;
  const upload = gl.texImage2D, write = gl.bufferData;
  window.labels = new WeakMap();
  gl.texImage2D = function(...args) {
    if (args.length===6 && args[5] instanceof HTMLCanvasElement)
      labels.set(this.getParameter(this.TEXTURE_BINDING_2D), args[5]);
    return upload.apply(this,args);
  };
  gl.bufferData = function(target,data,usage) {
    if (window.bypass && data?.length===6*6*30 && data[4]===12 && data[184]===11) {
      data=data.slice();
      for(let i=180+19;i<360;i+=30) data[i]=(data[i]|7);
      window.injected=true;
    }
    return write.call(this,target,data,usage);
  };
}

async function sample(p, ids, hits, options={}) {
  return p.evaluate(async ({ids,hits,options})=>{
    const s=study.board;
    const move=options.layout && options.layout!==study.layout;
    if (move) study.layout=options.layout;
    study.hits=hits;
    window.bypass=!!options.bypass;
    window.injected=false;
    if (bypass) s.cvSig='';
    s.inval=true;
    s.schedule(!!move);
    for(let i=0;i<3;i++) await new Promise(requestAnimationFrame);
    if(bypass && !injected) throw Error('Visibility intervention missed the card buffer');
    const canvas=document.createElement('canvas'), ctx=canvas.getContext('2d');
    return ids.map(id=>{
      const k=typeof id==='number'?s.marks[id]:s.marks.find(m=>m.id===id);
      if(!k || !s.clayDrawn?.has(k))throw Error('Missing glazed face '+id);
      const r=k.M*s.dpr, n=Math.ceil(2.7*r);
      canvas.width=canvas.height=n;
      const x=Math.round(k.x*s.dpr-n/2), y=Math.round(k.y*s.dpr-n/2);
      const crop=c=>{
        ctx.clearRect(0,0,n,n);
        ctx.drawImage(c,-x,-y);
        return canvas.toDataURL().split(',')[1];
      };
      return {id:k.id,label:k.lab.textContent,material:s.clay.selected.get(k).id,
        x:k.x,y:k.y,width:2*k.M,r,cx:k.x*s.dpr-x,cy:k.y*s.dpr-y,
        mask:crop(labels.get(s.tMask)),face:crop(s.cv),paper:crop(s.under)};
    });
  },{ids,hits,options});
}

const decode = png => PNG.sync.read(Buffer.from(png,'base64'));
const round = n => +n.toFixed(3);
const info = ({id,label,material,x,y,width})=>({id,label,material,x,y,width});
// Measure positive channel excursions as well as absolute movement. A shadow
// or change in hue alone must never count as elevated light exposure.
function measure(now,base) {
  assert.deepEqual(info(now),info(base),'Unregistered light comparison');
  const {width,data:a}=decode(now.face), b=decode(base.face).data, mask=decode(base.mask).data;
  const paper=decode(now.paper).data, stock=decode(base.paper).data;
  const sets={};
  const adjacent=[-width-1,-width,-width+1,-1,1,width-1,width,width+1];
  const linear=v=>v<10.315?v/3294.6:((v/255+.055)/1.055)**2.4;
  const Y=(rgb,i)=>.2126*linear(rgb[i])+.7152*linear(rgb[i+1])+.0722*linear(rgb[i+2]);
  function add(name,i,src=a,ref=b) {
    const s=sets[name]??={n:0,peak:0,rise:0,green:0,blue:0,mean:0,Y:0,baseY:0};
    const r=src[i]-ref[i],g=src[i+1]-ref[i+1],bl=src[i+2]-ref[i+2];
    s.peak=Math.max(s.peak,Math.abs(r),Math.abs(g),Math.abs(bl));
    s.rise=Math.max(s.rise,r,g,bl);
    s.green=Math.max(s.green,g-.5*(r+bl));
    s.blue=Math.max(s.blue,bl-.5*(r+g));
    s.mean+=Math.max(0,.2126*r+.7152*g+.0722*bl);
    s.Y+=Y(src,i);
    s.baseY+=Y(ref,i);
    s.n++;
  }
  for(let y=0;y<width;y++)for(let x=0;x<width;x++){
    const i=4*(y*width+x), u=(x+.5-now.cx)/now.r,v=(y+.5-now.cy)/now.r,d=Math.hypot(u,v);
    if(d>1.16 && d<1.32 && Math.abs(u)<.43) add('paper',i,paper,stock);
    if(a[i+3]<250 || b[i+3]<250)continue;
    if(d<.5)add('core',i);
    if(d<.7 && mask[i+2]>225)add('letter',i);
    // Separate the immediate cut from the average porcelain around it.
    if(d<.73 && mask[i+2]<20 && adjacent.some(o=>mask[i+2+4*o]>100))add('cut',i);
    if(d<.65 && mask[i+2]<20 && [-width,-1,1,width].every(o=>mask[i+2+4*o]<20))add('body',i);
    if(d<.64 || d>1.12 || mask[i+2]>20)continue;
    add('rim',i);
    if(d>.986 || d<.72)continue;
    if(Math.abs(u)>.6)add(u<0?'left':'right',i);
    if(Math.abs(v)>.6)add(v<0?'above':'below',i);
  }
  assert(sets.letter?.n>4 && sets.rim?.n>20,'Incomplete mask for '+now.label);
  for(const s of Object.values(sets))for(const k of ['mean','Y','baseY'])s[k]=round(s[k]/s.n);
  const contrast=(a,b)=>round((Math.max(a,b)+.05)/(Math.min(a,b)+.05));
  sets.contrast=contrast(sets.letter.Y,sets.body.Y);
  sets.cutContrast=contrast(sets.letter.Y,sets.cut.Y);
  sets.restContrast=contrast(sets.letter.baseY,sets.body.baseY);
  return sets;
}

function quiet(m) {
  assert(m.letter.peak<=1 && m.core.peak<=1,'False attack on the receiver');
}

// Use the same test for pearl, ivory and the original APK. A bright face
// changing colour without lighting either the glyph or the paper fails it.
function checkEmitter(levels) {
  const [low,high]=levels;
  for(const m of levels) {
    assert(m.letter.mean>10 && m.cutContrast>3,'Missing or washed out inlay');
    assert(m.rim.mean>5 && m.paper.mean>2,'No visible ring or spill onto paper');
    assert(m.facing.mean>m.away.mean+3 && m.facing.blue>5,'Missing cool return');
  }
  for(const k of ['letter','rim','paper','facing']){
    assert(high[k].mean>low[k].mean,'No intensity response in '+k);
  }
}

async function pale(p,save,name,ids,rest,side,opposite,clip) {
  const levels=[];
  for(const power of [.35,1]){
    const pair=await sample(p,ids,[[ids[0],power,0]]);
    const {body,letter,rim,paper,contrast,cutContrast,restContrast}=measure(pair[0],rest[0]);
    const receiver=measure(pair[1],rest[1]);
    quiet(receiver);
    levels.push({power,body,letter,rim,paper,contrast,cutContrast,restContrast,
      facing:receiver[side],away:receiver[opposite]});
    await save(name+(power===1?'-full':'-quiet'),clip);
  }
  const fade=await sample(p,ids,[]);
  fade.forEach((m,i)=>released(measure(m,rest[i])));
  return levels;
}
function released(m) {
  quiet(m);
  assert(m.rim.peak<=1 && m.paper.peak<=1,'Residual light after release '+JSON.stringify({rim:m.rim,paper:m.paper}));
}

// Leave the camera, role selection, glyphs and resting stamp in place.
// Hold lift and size fixed for the energy comparison. Then exercise the
// normal strike clock on those very same markers, including its decay.
async function jam(p,save,ivory) {
  await p.click('[data-k="jam-mode:write"]');
  await p.mouse.move(0,0);
  await settle(p);
  await p.evaluate(()=>{
    const b=document.querySelector('.iv-jam').__jam.board;
    b.park();
    b.scroller.scrollTo({left:96,behavior:'instant'});
  });
  await refresh(p);
  const scene=await p.evaluate(()=>{
    const j=document.querySelector('.iv-jam').__jam, s=study.board;
    study.clock=s.lights;
    study.hits=[];
    s.hand=s.hov=null;
    study.lamps=s.lights=function(){
      const list=study.hits.map(([key,I,lift=4.3])=>({
        k:typeof key==='number'?this.marks[key]:this.marks.find(m=>m.id===key),I,lift,swell:1
      }));
      this.silentPoses=list.filter(a=>!a.I);
      return this.faces=list.filter(a=>a.I);
    };
    return {spacing:j._ssDrawn,scroll:j.board.scroller.scrollLeft,dpr:s.dpr,theme:s.night?'dark':'light'};
  });
  assert.equal(scene.spacing,22);
  assert.equal(scene.scroll,96);
  const ids=ivory?['4:5','3:5']:['3:5','4:5'];
  const at=I=>sample(p,ids,I==null?[]:[[ids[0],I]]);
  const cold=await at(null);
  await at(0);
  const rest=await at(null);
  scene.registration=rest.map((m,i)=>{
    const {rim,paper}=measure(m,cold[i]);
    return {rim:rim.peak,paper:paper.peak};
  });
  assert.deepEqual(rest.map(m=>m.label),ivory?['E','C']:['C','E']);
  // C is a diamond with a slightly wider tip than the circular E.
  assert(Math.abs(rest[ivory?0:1].width-20)<.1,'Expected a 20 px E');
  if(ivory){
    assert.equal(rest[0].material,6);
    const levels=await pale(p,save,'ivory',ids,rest,'above','below');
    return {scene,marks:rest.map(info),levels};
  }
  await save('write');
  const scaleIds=['5:5','4:5'];
  const scale=await sample(p,scaleIds,[]);
  assert.equal(scale[0].material,8);
  assert.deepEqual(scale.map(m=>m.label),['A','E']);
  const pearl=await pale(p,save,'scale',scaleIds,scale,'above','below');
  const lifted=await at(0), soft=await at(.35), full=await at(1);
  const low=measure(soft[1],lifted[1]), high=measure(full[1],lifted[1]);
  quiet(low); quiet(high);
  assert(high.below.green>low.below.green && low.below.green>high.above.green,'C should light the lower edge of E');
  await save('receive');
  released(measure((await at(null))[1],rest[1]));
  await p.evaluate(id=>{
    const s=study.board;
    s.strike([id],{amp:.94,tau:.65,gap:0,tap:true});
    study.origin=s.t0.get(id);
    study.ms=24;
    s.lights=function(){return study.clock.call(this,study.origin+study.ms)};
  },ids[0]);
  const replay=[];
  for(const ms of [24,180,640,6500]){
    await p.evaluate(t=>{study.ms=t},ms);
    const pair=await at(null), face=measure(pair[0],rest[0]), receiver=measure(pair[1],rest[1]);
    const lit=await p.evaluate(()=>study.frames.at(-1).painted);
    if(ms===6500){
      released(face); released(receiver);
      assert.deepEqual(lit,[]);
    }else{
      assert.deepEqual(lit,[ids[0]]);
      assert(face.letter.rise>10,'Strike did not light C');
      quiet(receiver);
    }
    if(ms===180)await save('strike');
    replay.push({ms,lit,letter:face.letter,rim:face.rim,receiver:receiver.below});
  }
  return {scene,marks:rest.map(info),scale:scale.map(info),pearl,low,high,replay};
}

async function plate(p,save) {
  await p.evaluate(()=>{
    const b=document.querySelector('.iv-jam').__jam.board;
    const styles=[{shape:'diamond'},{},{tone:'b'},{kind:'ghost'},{},{pair:'b',kind:'tonic'}];
    const notes=['C','E','B♭','A','G','D♭'].map((label,i)=>({
      label,s:3,f:i+2,id:'3:'+(i+2),kind:'note',...styles[i]
    }));
    b.update({...b.scene,notes});
  });
  await settle(p);
  const clip=await p.evaluate(()=>{
    const s=study.board, measure=s.measure.bind(s);
    s.lights=study.lamps;
    s.t0.clear();s.tOff.clear();s.hand=s.hov=null;
    const area=s.area.getBoundingClientRect(),box=s.host.getBoundingClientRect();
    const cx=Math.round((Math.max(box.left,area.left)+Math.min(box.right,area.right))/2-area.left);
    const cy=Math.round(s.H*.49);
    s.measure=()=>{
      const g=measure();
      g.marks.sort((a,b)=>a.x-b.x);
      const delta=(['near','pearl'].includes(study.layout)?29:60)*10/13;
      const gX=study.layout==='blocked'?-delta/2:study.layout==='pearl'?88-delta:-88;
      const centres=[-delta,0,delta,88,gX,131];
      g.marks.forEach((k,i)=>{
        const x=cx+centres[i];
        k.m=new DOMMatrix().translate(x,cy).scale(10/k.M).translate(-k.x,-k.y).multiply(k.m);
        Object.assign(k,{x,y:cy,M:10,w0:0,rings:[]});
      });
      g.sigMask='plate '+centres.join(',');
      return g;
    };
    return {x:Math.round(area.left+cx-155),y:Math.round(area.top+cy-36),width:310,height:72};
  });
  const ids=[0,1,2,3,4,5];
  const frame=(hits,layout='near',bypass=false)=>sample(p,ids,hits,{layout,bypass});
  const rest=await frame([]);
  assert.deepEqual(rest.map(k=>k.label),['C','E','B♭','A','G','D♭']);
  await save('rest',clip);
  const roles=[];
  for(const power of [.35,1]){
    const pieces=await frame(ids.map(i=>[i,power]));
    await save(power===1?'full':'quiet',clip);
    roles.push({power,changes:pieces.map((m,i)=>{
      const {letter,rim,paper,contrast,cutContrast,restContrast}=measure(m,rest[i]);
      assert(rim.rise>5,'Unlit rim on '+m.label);
      return {...info(m),letter,rim,paper,contrast,cutContrast,restContrast};
    })});
  }
  (await frame([])).forEach((m,i)=>released(measure(m,rest[i])));
  const passive=await frame([[0,0],[2,0]]);
  const receive=async (power,blue)=>measure((await frame([[0,power],[2,blue]]))[1],passive[1]);
  const jade=await receive(1,0), cobalt=await receive(0,1), both=await receive(1,1);
  await save('both',clip);
  for(const m of [jade,cobalt,both])quiet(m);
  assert(jade.left.green>jade.right.green && cobalt.right.blue>cobalt.left.blue,'Wrong reflected colour or direction');
  assert(both.left.green>1 && both.right.blue>1,'Simultaneous lights lost');
  const hit=[[0,1],[2,1]], noJade=[[0,0],[2,1]];
  const far=measure((await frame(hit,'far'))[1],(await frame(noJade,'far'))[1]);
  assert(far.left.green>0 && far.left.green<jade.left.green,'Missing distance falloff');
  // An elevated lamp can clear part of a resting piece. First measure
  // that path, then drop the lamp for a fully obstructed comparison.
  const partial=measure((await frame(hit,'blocked'))[1],(await frame(noJade,'blocked'))[1]);
  const ground=[[0,1,0],[2,1]];
  const base=(await frame([[0,0,0],[2,1]],'blocked'))[1];
  const blocked=measure((await frame(ground,'blocked'))[1],base);
  await save('blocked',clip);
  const forced=measure((await frame(ground,'blocked',true))[1],base);
  quiet(blocked); quiet(forced);
  assert(blocked.rim.peak<=1 && forced.left.green>1,'G must block the C lamp without extinguishing B♭');
  // With reduced motion an emitter can remain flush with the page. Track
  // the actual pearl separately so its warm pigment cannot pass as spill.
  const alone=await frame([],'pearl');
  assert.equal(alone[3].material,8);
  const pearl=await pale(p,save,'pearl',[3,4],alone.slice(3,5),'right','left',clip);
  return {roles,jade,cobalt,both,far,partial,blocked,forced,pearl};
}

async function view(browser,dir,out,theme,tier,ivory=false) {
  const p=await browser.newPage({...phoneSize,permissions:[],serviceWorkers:'block',reducedMotion:'reduce'});
  const errors=[];
  try{
    const fail=message=>{console.warn(message.slice(0,1500));errors.push(message)};
    p.on('pageerror',e=>fail(e.message));
    p.on('console',m=>{if(/interval lit\].*(?:off:|unavailable|fail)|GL_INVALID|shader error/i.test(m.text()))fail(m.text())});
    // Assets-only APK extractions have no dev server script. Intercept this
    // origin locally, reading exactly the files served by each bundle.
    await p.route('**/*',async r=>{
      const url=new URL(r.request().url()), file=path.resolve(dir,'.'+decodeURIComponent(url.pathname));
      if(url.hostname!=='preview.invalid' || !file.startsWith(dir+path.sep) || !fs.existsSync(file))return r.fulfill({status:404});
      return r.fulfill({path:file});
    });
    await p.addInitScript(profile,{phone:true,theme,tier});
    await p.addInitScript(observe);
    await p.addInitScript(instrument);
    const url=new URL(route(),'https://preview.invalid/');
    if(ivory)url.searchParams.set('finish','ivory');
    await p.goto(url.href);
    await p.waitForSelector('.iv-jam-neck[data-porcelain] .fo-cards',{timeout:10000});
    await settle(p);
    const save=(name,clip)=>p.screenshot({path:path.join(out,theme+'-'+name+'.png'),clip});
    const write=await jam(p,save,ivory);
    assert.equal(write.scene.theme,theme);
    assert.equal(await p.evaluate(()=>IntervalQuality.tier('visual')),tier);
    const test=ivory?{}:await plate(p,save);
    assert.deepEqual(errors,[]);
    return ivory?write:{write,...test};
  }finally{await p.close()}
}

async function main() {
  const [target='v4',destination]=process.argv.slice(2).filter(arg=>arg!=='--standard');
  const tier=process.argv.includes('--standard')?'standard':'high';
  const apk=path.join(root,'dev/android/out/porcelain/verify2/assets/www');
  const source=target==='v3' && fs.existsSync(apk)?apk:target;
  const built=['v3','v4'].includes(source)?build(source):null;
  const dir=built?.dir || path.resolve(source);
  const out=destination?path.resolve(destination):fs.mkdtempSync(path.join(os.tmpdir(),'interval-receiver-'));
  if(destination)fs.mkdirSync(out);
  console.log(out);
  const report={tier,phoneSize,reference:target==='v3',assets:snapshot(dir,['index.html','folio-lit.js','folio.css',...fs.readdirSync(dir).filter(f=>/^glaze-/.test(f))]),
    units:'8-bit changes from registered pixels. Peak absolute channel difference, rise positive channel difference, mean positive luma, green or blue minus mean of other two channels. Y and baseY are mean linear relative luminance. Contrast uses (lighter + .05) / (darker + .05) of lettering and body. Cut contrast uses only the immediately adjacent bevel.'};
  let browser;
  try {
    browser=await chromium.launch({channel:'chrome',args:['--mute-audio','--enable-unsafe-swiftshader']});
    report.chrome=browser.version();
    for(const theme of ['light','dark']){
      const r=report[theme]=await view(browser,dir,out,theme,tier);
      r.ivory=await view(browser,dir,out,theme,tier,true);
      console.log(theme,'Write green',r.write.low.below.green,r.write.high.below.green,
        'jade/cobalt',r.both.left.green,r.both.right.blue,'blocked/forced',r.blocked.rim.peak,r.forced.left.green);
      console.log('Zero lift A, mean rim / paper / facing G, letter contrast',
        r.pearl.map(m=>[m.rim.mean,m.paper.mean,m.facing.mean,m.contrast]));
      console.log('Zero lift E, mean rim / paper / facing C, letter contrast',
        r.ivory.levels.map(m=>[m.rim.mean,m.paper.mean,m.facing.mean,m.contrast]));
      for(const levels of [r.pearl,r.write.pearl,r.ivory.levels]){
        if(target==='v3')assert.throws(()=>checkEmitter(levels),/inlay|paper/);
        else checkEmitter(levels);
      }
    }
    assert.deepEqual(snapshot(dir,Object.keys(report.assets)),report.assets,'Assets changed during the run');
  }catch(error){
    report.error=error.message;
    throw error;
  }finally{
    await browser?.close();
    fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2)+'\n');
    if(built)fs.rmSync(built.dir,{recursive:true,force:true,maxRetries:3});
  }
}
main().catch(e=>{console.error(e);process.exitCode=1});
