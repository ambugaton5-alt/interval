// Measure the production renderer with the actual CAGED ink and geometry.
// --baseline keeps the failed measurements from an earlier build for comparison.
// INK_DIR selects a frozen public app; INK_SHOTS retains the report and full frames.
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path');
const {chromium} = require('playwright');
const {root, serve, hash} = require('../render/truth/set-1121/jam/build.cjs');
const out = process.env.INK_SHOTS, dir = process.env.INK_DIR || root;
const baseline = process.argv.includes('--baseline');
const viewport = {width:1366,height:768};
const errors = [], report = {viewport, build:{}, rooms:{}};
for (const file of ['index.html','optics/folio.js','optics/crown.bin','lenses.js'])
  report.build[file]=hash(fs.readFileSync(path.join(dir,file)));

// Run synchronously in one browser task. Reuse the same printed board and
// fixed poses. Sample texture 0 before the film curve, spread and resizing.
function measure(keepFrames) {
  const t=window.porcelain, s=t.board, trace=t.mode==='path-traced';
  const canvas=s.under.nextElementSibling, gl=canvas.getContext('webgl2');
  const [w,h]=trace?t.traceSize:[canvas.width,canvas.height];
  const gpu=gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL);
  const lamp=s.marks.find(k=>k.id==='4:13'), far=s.marks.find(k=>k.id==='4:1');
  if (!lamp || !far || !s.clay.selected.has(lamp) || !s.clay.selected.has(far))
    throw Error('Expected two selected C markers at frets 1 and 13');
  const r=lamp.M, scaleX=w/s.W, scaleY=h/s.H, radius=Math.ceil(1.8*r*scaleX);
  const x0=Math.round(lamp.x*scaleX)-radius, y0=Math.round(h-lamp.y*scaleY)-radius;
  const n=radius*2, face=[], paper=[], red=[];
  for(let i=0;i<n*n;i++){
    const x=(x0+i%n+.5)/scaleX, y=(h-y0-Math.floor(i/n)-.5)/scaleY;
    const d=Math.hypot(x-lamp.x,y-lamp.y)/r;
    if(d<.72)face.push(4*i);
    if(d>1.23 && d<1.58 && !s.marks.some(k=>k!==lamp && Math.hypot(x-k.x,y-k.y)<1.3*k.M))
      paper.push(4*i);
    if(d<1.65)red.push(4*i);
  }
  const original=s.voices, fb=gl.createFramebuffer(), samples=[], film=[], frames=[];
  // The camera can compress or spread a difference. Check RGB codes before
  // CSS rescaling as well as radiance, even if the two buffers differ in size.
  function developed() {
    const sx=canvas.width/s.W, sy=canvas.height/s.H;
    const x=Math.floor((lamp.x-1.65*r)*sx), y=Math.floor(canvas.height-(lamp.y+1.65*r)*sy);
    const nx=Math.ceil(3.3*r*sx)+1, ny=Math.ceil(3.3*r*sy)+1;
    const rgb=[], codes=new Uint8Array(nx*ny*4);
    gl.readPixels(x,y,nx,ny,gl.RGBA,gl.UNSIGNED_BYTE,codes);
    if(gl.getError()!==gl.NO_ERROR)throw Error('Unable to read developed colour');
    for(let i=0;i<nx*ny;i++){
      const dx=(x+i%nx+.5)/sx-lamp.x, dy=(canvas.height-y-Math.floor(i/nx)-.5)/sy-lamp.y;
      if(Math.hypot(dx,dy)<1.65*r)rgb.push(codes[4*i],codes[4*i+1],codes[4*i+2]);
    }
    if(keepFrames)frames.push(canvas.toDataURL('image/png'));
    film.push(rgb);
  }
  function exposure(I,projectFar=false) {
    // A distant voice stays posed just at the direct-light threshold.
    // Adding it to the projected list shifts the held C by one slot. It
    // cannot reach these pixels directly. Keep both scissor regions fixed.
    s.voices=new Map([[lamp,{I,lift:.002}],[far,{I:.0101,lift:.002}]]);
    const lights=[{k:lamp,I}];
    if(projectFar)lights.push({k:far,I:.0101});
    if(!t.frame(s,lights) || (t.mode==='path-traced')!==trace)throw Error('Renderer changed');
    if(trace && I===1 && film.length<2)developed();
    const old=gl.getParameter(gl.READ_FRAMEBUFFER_BINDING), unit=gl.getParameter(gl.ACTIVE_TEXTURE);
    const data=new Float32Array(n*n*4);
    try {
      gl.activeTexture(gl.TEXTURE0);
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER,fb);
      gl.framebufferTexture2D(gl.READ_FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,gl.getParameter(gl.TEXTURE_BINDING_2D),0);
      gl.readPixels(x0,y0,n,n,gl.RGBA,gl.FLOAT,data);
      if(gl.getError()!==gl.NO_ERROR)throw Error('Unable to read linear light');
    } finally {
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER,old);
      gl.activeTexture(unit);
    }
    const average=region=>region.reduce((v,i)=>v+data[i],0)/region.length;
    samples.push({I,projectFar,face:average(face),paper:average(paper),lamps:t.lamps.slice(),motion:t.motionSpp});
    return data;
  }
  try {
    const quiet=exposure(0);
    for(const x of [.1,.25,.5,.75])exposure(x);
    const held=exposure(1), extra=exposure(1,true), back=exposure(1), silent=exposure(0);
    const delta=(a,b)=>{
      let sum=0,peak=0,changed=0;
      for(const i of red){
        const d=Math.abs(a[i]-b[i]);
        peak=Math.max(peak,d);sum+=d*d;
        if(d>0)changed++;
      }
      return {rms:Math.sqrt(sum/red.length),peak,changed,total:red.length};
    };
    const ratios={};
    for(const k of ['face','paper']){
      const low=samples[0][k], span=samples[5][k]-low;
      ratios[k]=samples.slice(1,5).map(v=>(v[k]-low)/span);
    }
    let developedRGB;
    if(trace){
      let peak=0, changed=0, sum=0;
      for(let i=0;i<film[0].length;i+=3){
        let rgbPeak=0;
        for(let c=i;c<i+3;c++){
          const d=Math.abs(film[0][c]-film[1][c]);
          rgbPeak=Math.max(rgbPeak,d);
          sum+=d*d;
        }
        peak=Math.max(peak,rgbPeak);
        if(rgbPeak)changed++;
      }
      developedRGB={width:canvas.width,height:canvas.height,changed,total:film[0].length/3,
        peak,rms:Math.sqrt(sum/film[0].length)};
    }
    return {mode:t.mode,spp:t.spp,gpu,width:w,height:h,ids:[lamp.id,far.id],separation:(lamp.x-far.x)/r,developedRGB,frames,
      pixels:[face.length,paper.length],samples,ratios,reorder:delta(held,extra),repeat:delta(held,back),release:delta(quiet,silent)};
  } finally {
    gl.deleteFramebuffer(fb);
    s.voices=original;
    t.frame(s,[]);
  }
}
function verify(d) {
  assert.ok(d.separation>15 && d.pixels.every(n=>n>32));
  assert.equal(d.samples[5].lamps.length,1);
  assert.equal(d.samples[6].lamps.length,2);
  assert.equal(d.samples[5].motion,d.samples[6].motion);
  if(d.mode==='path-traced')assert.equal(d.spp,256);
  for(const region of ['face','paper'])assert(d.samples[5][region]>d.samples[0][region]);
  if (baseline) return;
  if(d.mode==='path-traced')assert(d.developedRGB.total>32 && d.developedRGB.peak<=1,'Visible flash on distant insertion');
  for(const v of Object.values(d.ratios)) v.forEach((value,i)=>{
    const x=d.samples[i+1].I;
    assert(Math.abs(value-x*(.8+.2*x))<.015,d.mode+' decay at '+x);
  });
  assert(d.reorder.rms<.0001 && d.repeat.rms<.0001 && d.release.rms<.0001,'Held light changed or did not clear');
}
async function run(browser,url,theme){
  const page=await browser.newPage({viewport,screen:viewport,deviceScaleFactor:1,serviceWorkers:'block'});
  const record=report.rooms[theme]={};
  page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(theme=>{
    localStorage.setItem('interval.tour.v1','done');
    localStorage.setItem('interval.prefs.v1',JSON.stringify({theme,labels:'notes'}));
    localStorage.setItem('interval.quality.visual','high');
  },theme);
  // Delay the real studio fetch just long enough to measure the prepared
  // path independently, then let this same page finish linking normally.
  let release;
  const gate=new Promise(resolve=>{release=resolve});
  await page.route('**/optics/crown.bin*',async r=>{await gate;await r.continue()});
  try{
    await page.goto(url+'index.html#/fretboard/shapes?box=all&seams=map',{waitUntil:'domcontentloaded'});
    for(const mode of ['precomputed','path-traced']){
      await page.waitForFunction(mode=>{
        const t=window.porcelain;
        if(t?.error || t?.traceError)throw Error(t.error||t.traceError);
        return t?.ready && t.mode===mode && t.board?.under?.isConnected && t.count===84 &&
          !t.active.length && !t.board.inkMotion && (mode==='precomputed'||t.spp===256) && document.fonts.status==='loaded';
      },mode,{timeout:135000});
      const {frames,...d}=await page.evaluate(measure,Boolean(out));
      record[mode]=d;
      if(out)frames.forEach((url,i)=>fs.writeFileSync(path.join(out,theme+(i?'-inserted':'-single')+'.png'),
        Buffer.from(url.split(',')[1],'base64')));
      if(d.developedRGB)console.log(theme,'developed',d.developedRGB);
      console.log(theme,mode,JSON.stringify({ratios:d.ratios,reorder:d.reorder,repeat:d.repeat,release:d.release}));
      if(mode==='precomputed')release();
    }
    if(out && !baseline) {
      const press=await page.evaluate(()=>{
        const s=porcelain.board,k=s.marks.find(k=>k.id==='4:13'),b=s.under.getBoundingClientRect();
        return [(b.x+k.x)*IntervalScale.z(),(b.y+k.y)*IntervalScale.z()];
      });
      await page.mouse.move(...press);
      await page.mouse.down();
      await page.waitForFunction(()=>porcelain.lamps.includes('4:13')&&porcelain.active.some(a=>a.id==='4:13'&&a.gain>.5&&a.z<-.5));
      await page.screenshot({path:path.join(out,theme+'-sounding.png')});
      await page.mouse.up();
      await page.mouse.move(1,1);
      await page.waitForFunction(()=>porcelain.spp===256&&!porcelain.active.length);
      await page.screenshot({path:path.join(out,theme+'-released.png')});
    }
  } finally {release();await page.close()}
}
(async()=>{
  if(out)fs.mkdirSync(out,{recursive:true});
  const server=await serve(dir);
  let browser;
  try{
    browser=await chromium.launch({channel:'chrome',args:['--mute-audio']});
    report.chrome=browser.version();
    for(const room of ['light','dark'])await run(browser,server.url,room);
    assert.deepEqual(errors,[]);
    for(const room of Object.values(report.rooms))Object.values(room).forEach(verify);
  } finally {
    if(out)fs.writeFileSync(path.join(out,'light.json'),JSON.stringify(report,null,2)+'\n');
    await browser?.close();
    server.close();
  }
})().catch(e=>{console.error(e);process.exitCode=1});
