// With Playwright on NODE_PATH, run node dev/render/realism/material/check.cjs
// --save writes inspection PNGs only in a new temporary folder.
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const {createHash} = require('node:crypto');
const {run, root} = require('../../truth/set-1121/afterlight/session.cjs');
const {profile} = require('../../truth/set-1121/jam/preview.cjs');
const {variant} = require('./variant.cjs');

const dir = process.env.INK_DIR || root;
const source = fs.readFileSync(path.join(dir, 'folio-studio.js'), 'utf8');
const out = process.argv.includes('--save') ? fs.mkdtempSync(path.join(os.tmpdir(), 'iv-glaze-')) : null;
const hash = s => createHash('sha256').update(s).digest('hex').slice(0,12);
const inputs = () => Object.fromEntries(['index.html','lenses.js','folio-lit.js','folio-studio.js','fb.js']
  .map(file=>[file,hash(fs.readFileSync(path.join(dir,file)))]));
if (out) console.log(out);

// Sample the composited card canvas at internal resolution. The blue channel
// of the uploaded mask identifies the inlay, independent of colour or weight.
function observe() {
  const masks = new WeakMap();
  const gl = WebGLRenderingContext.prototype, upload = gl.texImage2D;
  gl.texImage2D = function (...args) {
    if (args.length === 6 && args[5] instanceof HTMLCanvasElement)
      masks.set(this.getParameter(this.TEXTURE_BINDING_2D), args[5]);
    return upload.apply(this, args);
  };
  Object.defineProperty(window, 'IntervalFolioLit', {configurable:true, set(fl) {
    Object.defineProperty(window, 'IntervalFolioLit', {value:fl,configurable:true});
    const step = fl.liveStep;
    fl.liveStep = function (...args) {
      const result = step.apply(this, args);
      if (this.svg?.matches('.iv-at-neck .udf-neck')) {
        window.neck = this;
        window.mask = masks.get(this.tMask);
      }
      return result;
    };
  }});
}

function measurements() {
  const s = window.neck;
  const read = c => c.getContext('2d').getImageData(0,0,c.width,c.height).data;
  const img = read(s.cv), ids = read(window.mask);
  const med = a => a.sort((a,b)=>a-b)[a.length >> 1];
  const linear = Array.from({length:256},(_,i)=>i<=10 ? i/3294.6 : ((i/255+.055)/1.055)**2.4);
  return s.marks.map(k => {
    const [x,y,r] = [k.x,k.y,k.M].map(n=>n*s.dpr);
    const ink=[], field=[], edge=[];
    for(let i=Math.floor(x-r);i<x+r;i++)for(let j=Math.floor(y-r);j<y+r;j++){
      const offset=4*(j*s.cw+i), a=(i+.5-x)/r, b=(j+.5-y)/r, rho=Math.hypot(a,b);
      if (rho>.965 || img[offset+3]<250 || ids[offset]<255) continue;
      const lum=.2126*linear[img[offset]]+.7152*linear[img[offset+1]]+.0722*linear[img[offset+2]];
      if(ids[offset+2]===255) ink.push(lum);
      if(ids[offset+2]===0){
        if(rho<.61)field.push(lum);
        if(rho>.66)edge.push([lum,a,b]);
      }
    }
    const fg=med(ink),bg=med(field);
    // Locate the brightest eight shoulder pixels in die coordinates.
    const top=edge.sort(([a],[b])=>b-a).slice(0,8);
    const avg=i=>top.reduce((v,p)=>v+p[i],0)/top.length;
    return {id:k.id,tonic:k.type===0,x:x/s.cw,
      contrast:(Math.max(fg,bg)+.05)/(Math.min(fg,bg)+.05),peak:avg(0),dx:avg(1),dy:avg(2)};
  });
}

async function probe(browser, url, name, theme) {
  const script = variant(source,name);
  const p = await browser.newPage({viewport:{width:1440,height:810},serviceWorkers:'block'});
  const errors = [];
  let served=0;
  try {
    await p.route('**/folio-studio.js*', route => {
      served++;
      return route.fulfill({body:script,contentType:'application/javascript'});
    });
    p.on('pageerror', e=>errors.push(e.message));
    p.on('console', m=>{
      if (/GL_INVALID|shader error|\[interval lit\].*(off:|fail|unavailable)/i.test(m.text())) {
        console.error(m.text()); errors.push(m.text());
      }
    });
    await p.addInitScript(profile,{theme,tier:'high'});
    await p.addInitScript(observe);
    await p.goto(url+'index.html#/fretboard/shapes?box=all');
    await p.evaluate(()=>document.fonts.ready);
    await p.waitForFunction(()=>window.mask && window.neck?.clayDrawn?.size===84 &&
      !neck.inkMotion && !neck.geoDirty && neck.host.querySelectorAll('[data-glaze]').length===84);
    const marks = await p.evaluate(measurements);
    if(out) await p.locator('.iv-at-neck .udf-board:visible').first().screenshot({path:path.join(out,theme+'-'+name+'.png')});
    assert.equal(served,1);
    assert.deepEqual(errors,[]);
    const tones=marks.filter(k=>!k.tonic), avg=(a,key)=>a.reduce((sum,k)=>sum+k[key],0)/a.length;
    assert.equal(tones.length,72);
    const report = {script:hash(script),contrast:Math.min(...marks.map(k=>k.contrast)),peak:avg(tones,'peak'),
      x:avg(tones,'dx'),y:avg(tones,'dy'),left:avg(tones.filter(k=>k.x<.25),'dx'),
      right:avg(tones.filter(k=>k.x>.75),'dx')};
    console.log(theme,name,JSON.stringify(report,(_,v)=>typeof v==='number'?+v.toFixed(3):v));
    return report;
  } finally { await p.close(); }
}

run(dir,async(browser,url)=>{
  const build=inputs();
  console.log(browser.version(), build);
  const day={},night={};
  const pair=['control','satin','soft','control-reverse','satin-reverse','soft-reverse'];
  for(const theme of ['light','dark']) for(const name of theme==='light'
    ? pair.concat('satin-shift','satin-fixed','soft-shift','soft-fixed') : pair){
    const report=await probe(browser,url,name,theme);
    (theme==='light'?day:night)[name]=report;
    assert(report.contrast>=4.5,'Check the inlay of '+theme+' '+name);
  }
  assert.deepEqual(inputs(),build,'The build changed during this comparison');
  if(out)fs.writeFileSync(path.join(out,'report.json'),JSON.stringify({chrome:browser.version(),build,day,night},null,2)+'\n');
  for(const room of [day,night])assert(Math.abs(room.control.x-room['control-reverse'].x)<.01);
  assert(day.satin.peak>day.soft.peak+.15,'Day finishes must be distinguishable');
  for(const name of ['satin','soft']){
    const live=day[name], frozen=day[name+'-fixed'], shifted=day[name+'-shift'];
    const moves=sample=>Math.abs(sample.right-sample.left)>.05;
    assert(moves(live),'Static reflection');
    assert(!moves(frozen),'Did not catch the stationary window');
    // A reflected patch travels along the curved shoulder in both axes.
    assert(Math.hypot(live.x-shifted.x,live.y-shifted.y)>.05,'No response to a shifted eye');
    assert(live.x<-.35 && day[name+'-reverse'].x>.35,'Window did not reverse');
    assert(night[name+'-reverse'].x-night[name].x>.4,'Lamp did not move');
  }
}).catch(err=>{console.error(err);process.exitCode=1});
