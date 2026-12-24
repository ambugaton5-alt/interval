// Exercise the first few batches of a dry print with a temporary accent
// during a hold. Run with INK_DIR pointing at a frozen app if needed.
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path');
const {chromium} = require('playwright');
const {root,serve,hash} = require('../render/truth/set-1121/jam/build.cjs');
const dir = process.env.INK_DIR || root;

async function measure() {
  const t = window.porcelain, s = t.board, dry = s.sheetInk;
  const k = s.marks.find(m=>m.id==='3:9');
  if (!k || k.type!==1 || t.material(s,k).kind!==0) throw Error('Expected E on the dark glazed circle');
  const gl = s.under.nextElementSibling.getContext('webgl2');
  const [w,h] = t.traceSize, sx = w/s.W, sy = h/s.H, r = k.M;
  const x = Math.floor((k.x-r)*sx), y = Math.floor(h-(k.y+r)*sy);
  const nx = Math.ceil(2*r*sx)+1, ny = Math.ceil(2*r*sy)+1;
  const indices = s.printedIndices, scenes = t.scenes, voices = s.voices;
  const red = {...dry,signature:dry.signature+'|red reflector'};
  const ink = document.createElement('canvas');
  ink.width = s.cw;
  ink.height = s.ch;
  function check(held) {
    if (t.traceError || t.board!==s || t.mode!=='path-traced' || t.scenes!==scenes ||
        t.active.length!==Number(held) || s.inkMotion || gl.isContextLost())
      throw Error('Unexpected renderer, motion or board change');
  }
  function show(sheet,held=false) {
    s.sheetInk = sheet;
    t.print(s,ink,(copy,ctx)=>{
      ctx.clearRect(0,0,s.cw,s.ch);
      ctx.drawImage(s.wetPlate,0,0);
      if (sheet===red) {
        ctx.fillStyle='#ff0000';
        ctx.fillRect((k.x-4*r)*s.cw/s.W,(k.y-4*r)*s.ch/s.H,8*r*s.cw/s.W,8*r*s.ch/s.H);
      }
      copy.printedIndices = indices;
    });
    s.voices = held?new Map([[k,{I:1,lift:-.6}]]):voices;
    if (!t.frame(s,held?[{k,I:1}]:[])) throw Error('Missing traced frame');
    check(held);
    return t.spp;
  }
  const next = ()=>new Promise(resolve=>requestAnimationFrame(resolve));
  async function settle() {
    const start = performance.now();
    while (t.spp!==256) {
      if (performance.now()-start>60000) throw Error('Dry refinement stalled at '+t.spp);
      await next();
      check(false);
    }
    // Read linear radiance before the lens. Keep the same binding that
    // the application uses for its existing material_print control.
    const data = new Float32Array(nx*ny*4), fb = gl.createFramebuffer();
    const old = gl.getParameter(gl.READ_FRAMEBUFFER_BINDING), active = gl.getParameter(gl.ACTIVE_TEXTURE);
    try {
      gl.activeTexture(gl.TEXTURE0);
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER,fb);
      gl.framebufferTexture2D(gl.READ_FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,gl.getParameter(gl.TEXTURE_BINDING_2D),0);
      gl.readPixels(x,y,nx,ny,gl.RGBA,gl.FLOAT,data);
      if (gl.getError()!==gl.NO_ERROR) throw Error('Could not read the marker');
      return data;
    } finally {
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER,old);
      gl.activeTexture(active);
      gl.deleteFramebuffer(fb);
    }
  }
  const before = await settle();
  // Positive control. A lasting change must reflect in the quiet marker.
  show(red);
  const tinted = await settle();
  // A second dry exposure isolates variation from printing the plate
  // again or from a cold session before testing the interrupted return.
  show(dry);
  const repeated = await settle();
  show(red);
  // Stop immediately after the first dry batch, inject the same colour
  // for a few animation frames, then release onto the original sheet.
  const first = show(dry);
  show(red,true);
  // Aim for four refinement opportunities. A renderer pausing refinement
  // during the temporary change is valid, so leave a finite frame limit.
  for (let i=0; i<32 && t.spp<20; i++) {
    gl.finish();
    await next();
    check(true);
  }
  const held = t.spp, released = show(dry);
  const after = await settle();
  let samples=0, reflected=0, drift=0, residue=0, peak=0;
  for (let i=0; i<nx*ny; i++) {
    const j = 4*i;
    const d = Math.hypot((x+i%nx+.5)/sx-k.x,(h-y-Math.floor(i/nx)-.5)/sy-k.y)/r;
    // Alpha zero excludes every primary ray that hit paper.
    if (d<.45 || d>1 || before[j+3] || tinted[j+3] || after[j+3]) continue;
    samples++;
    if (tinted[j+1]<before[j+1]) reflected++;
    if ([0,1,2].some(c=>repeated[j+c]!==before[j+c])) drift++;
    const delta = Math.max(...[0,1,2].map(c=>Math.abs(after[j+c]-before[j+c])));
    if (delta!==0) residue++;
    peak=Math.max(peak,delta);
  }
  return {first,held,released,final:t.spp,samples,reflected,drift,residue,peak};
}

(async()=>{
  const server = await serve(dir);
  let browser;
  try {
    const hashes = ['index.html','optics/folio.js'].map(f=>hash(fs.readFileSync(path.join(dir,f))));
    browser = await chromium.launch({channel:'chrome',args:['--mute-audio']});
    const viewport = {width:1366,height:768};
    const page = await browser.newPage({viewport,screen:viewport,serviceWorkers:'block'});
    const errors = [];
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
    const result = await page.evaluate(measure);
    console.log('Print refinement',hashes,result);
    assert.deepEqual(errors,[]);
    assert.equal(result.first,4,'The dry return must start with a new batch');
    assert.equal(result.final,256,'The renderer must finish the dry sheet');
    assert.ok(result.samples>32 && result.reflected>8,'A lasting patch must tint the glaze');
    assert.equal(result.drift,0,'The uninterrupted dry return was unstable');
    assert.equal(result.residue,0,'Transient print contaminated the resting reflection');
  } finally {
    await browser?.close();
    server.close();
  }
})().catch(e=>{console.error(e);process.exitCode=1});
