// INK_DIR selects a frozen app. The only synthetic input is a patch of
// red ink on the disposable Shapes sheet. No camera, light or pose changes.
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path');
const {chromium} = require('playwright');
const {root,serve,hash} = require('../render/truth/set-1121/jam/build.cjs');
const dir = process.env.INK_DIR || root;

async function measure() {
  const t = window.porcelain, s = t.board, sheet = s.sheetInk;
  const k = s.marks.find(m=>m.id==='3:9');
  if (!k || k.type!==1 || t.material(s,k).kind!==0) throw Error('Expected the dark E on string 3');
  const gl = s.under.nextElementSibling.getContext('webgl2');
  const [w,h] = t.traceSize, r = k.M, sx = w/s.W, sy = h/s.H;
  const x = Math.floor((k.x-r)*sx), y = Math.floor(h-(k.y+r)*sy);
  const nx = Math.ceil(2*r*sx)+1, ny = Math.ceil(2*r*sy)+1;
  const ink = document.createElement('canvas');
  ink.width = s.cw;
  ink.height = s.ch;
  const indices = s.printedIndices, scenes = t.scenes;
  const red = {...sheet,signature:sheet.signature+'|red patch'};
  function reprint(plate=red,held=false) {
    s.sheetInk = plate;
    t.print(s,ink,(copy,ctx)=>{
      ctx.clearRect(0,0,s.cw,s.ch);
      ctx.drawImage(s.wetPlate,0,0);
      if (plate===red) {
        ctx.fillStyle = '#ff0000';
        ctx.fillRect((k.x-4*r)*s.cw/s.W,(k.y-4*r)*s.ch/s.H,8*r*s.cw/s.W,8*r*s.ch/s.H);
      }
      copy.printedIndices = indices;
    });
    const voices=s.voices;
    try {
      if (held) s.voices=new Map([[k,{I:1,lift:-.6}]]);
      if (!t.frame(s,held?[{k,I:1}]:[]) || t.mode!=='path-traced' || t.scenes!==scenes ||
          t.active.length!==Number(held) || s.inkMotion)
        throw Error('Expected a dry print change with the same scene');
      return t.spp;
    } finally { s.voices=voices }
  }
  // Texture 0 is the traced RGBA16F buffer before the direct print, lens
  // spread and film. Alpha zero excludes rays that directly see the sheet.
  function read() {
    const data = new Float32Array(nx*ny*4), fb = gl.createFramebuffer();
    const old = gl.getParameter(gl.READ_FRAMEBUFFER_BINDING), active = gl.getParameter(gl.ACTIVE_TEXTURE);
    try {
      gl.activeTexture(gl.TEXTURE0);
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER,fb);
      gl.framebufferTexture2D(gl.READ_FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,gl.getParameter(gl.TEXTURE_BINDING_2D),0);
      gl.readPixels(x,y,nx,ny,gl.RGBA,gl.FLOAT,data);
      if (gl.getError()!==gl.NO_ERROR) throw Error('Unable to sample linear light');
      return data;
    } finally {
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER,old);
      gl.activeTexture(active);
      gl.deleteFramebuffer(fb);
    }
  }
  const before = read();
  const changedSpp = reprint();
  const start = performance.now();
  while (t.spp!==256) {
    if (t.traceError || t.board!==s || performance.now()-start>60000) throw Error('Print never settled');
    await new Promise(resolve=>requestAnimationFrame(resolve));
  }
  const after = read(), repeatedSpp = reprint(), repeated = read();
  let total=0, changed=0, greenLoss=0, repeatChanges=0;
  for (let i=0; i<nx*ny; i++) {
    const j=4*i;
    const d=Math.hypot((x+i%nx+.5)/sx-k.x,(h-y-Math.floor(i/nx)-.5)/sy-k.y)/r;
    if (d<.45 || d>1 || before[j+3] || after[j+3]) continue;
    total++;
    const loss=before[j+1]-after[j+1];
    greenLoss+=loss;
    if (loss>0) changed++;
    if (repeated[j+1]!==after[j+1]) repeatChanges++;
  }
  // A transient change during a strum must leave the resting sheet
  // alone. Keep a second change through release without another print.
  function release() {
    if (!t.frame(s,[]) || t.active.length) throw Error('Expected release');
    return t.spp;
  }
  const during=[reprint(sheet,true),reprint(red,true),release(),reprint(sheet,true),release()];
  return {id:k.id,changedSpp,repeatedSpp,total,changed,meanGreenLoss:greenLoss/total,repeatChanges,during};
}

(async()=>{
  const server=await serve(dir);
  let browser;
  try {
    browser=await chromium.launch({channel:'chrome',args:['--mute-audio']});
    const viewport={width:1366,height:768};
    const page=await browser.newPage({viewport,screen:viewport,serviceWorkers:'block'});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.addInitScript(()=>{
      localStorage.setItem('interval.tour.v1','done');
      localStorage.setItem('interval.prefs.v1',JSON.stringify({theme:'light',labels:'notes'}));
      localStorage.setItem('interval.quality.visual','high');
    });
    await page.goto(server.url+'index.html#/fretboard/shapes?box=all',{waitUntil:'domcontentloaded'});
    await page.waitForFunction(()=>{
      const t=window.porcelain;
      if (t?.error || t?.traceError) throw Error(t.error || t.traceError);
      return t?.ready && t.mode==='path-traced' && t.spp===256 && t.count===84 &&
        !t.active.length && !t.board.inkMotion && document.fonts.status==='loaded';
    },null,{timeout:120000});
    const result=await page.evaluate(measure);
    console.log('Dry ink',hash(fs.readFileSync(path.join(dir,'index.html'))),result);
    assert.deepEqual(errors,[]);
    assert.equal(result.changedSpp,4,'Changed print reused the resting history');
    assert.equal(result.repeatedSpp,256,'Identical print restarted the trace');
    assert.ok(result.total>32 && result.changed>8 && result.meanGreenLoss>0,'Missing colour in the reflection');
    assert.equal(result.repeatChanges,0,'Identical print disturbed the reflection');
    assert.deepEqual(result.during,[256,256,256,256,4],'Only a lasting change should reset on release');
  } finally {
    await browser?.close();
    server.close();
  }
})().catch(e=>{console.error(e);process.exitCode=1});
