// Matched plates in the normal PC tracer. Run with INK_DIR pointing at a
// frozen app, and INK_SHOTS at a fresh directory. No shader substitution.
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {chromium} = require('playwright');
const {PNG} = require('pngjs');
const {serve, snapshot, hash} = require('../../truth/set-1121/jam/build.cjs');

assert(process.env.INK_DIR && process.env.INK_SHOTS, 'Set INK_DIR and INK_SHOTS');
const app = path.resolve(process.env.INK_DIR), out = path.resolve(process.env.INK_SHOTS);
const route = '#/fretboard/shapes?box=all&seams=map';
const viewport = {width:3440, height:1440};
const files = ['index.html','optics/folio.js','optics/crown.bin','lenses.js','folio-lit.js'];
// Same lift and peak power as the material controls. Displace the first
// die vertically in sheet coordinates to put its rim across the string.
const pose = [{id:'3:9',label:'E',dy:-5.375},{id:'4:8',label:'G',dy:0}];
const settings = {pose, gain:1, lift:-0.6};
const report = {app:snapshot(app,files),route,viewport,settings,images:{},errors:[]};
function write(name,bytes) {
  fs.writeFileSync(path.join(out,name),bytes,{flag:'wx'});
  report.images[name] = hash(bytes);
}
function detail(bytes,clip) {
  const src=PNG.sync.read(bytes), dst=new PNG(clip);
  assert.equal(src.width,viewport.width);
  assert.equal(src.height,viewport.height);
  PNG.bitblt(src,dst,clip.x,clip.y,clip.width,clip.height,0,0);
  return PNG.sync.write(dst);
}

async function plate(browser,url,theme) {
  const p=await browser.newPage({viewport,screen:viewport,deviceScaleFactor:1,serviceWorkers:'block'});
  p.on('pageerror',e=>report.errors.push(e.message));
  await p.addInitScript(theme=>{
    localStorage.setItem('interval.tour.v1','done');
    localStorage.setItem('interval.prefs.v1',JSON.stringify({theme,labels:'notes'}));
    localStorage.setItem('interval.quality.visual','high');
  },theme);
  const settled=()=>p.waitForFunction(()=>{
    const t=window.porcelain,s=t?.board;
    if(t?.traceError||t?.error)throw Error(t.traceError||t.error);
    return t?.ready && t.mode==='path-traced' && t.spp===256 && s?.under?.isConnected &&
      !s.inkMotion && !t.active.length && t.count===84 && document.fonts.status==='loaded';
  },null,{timeout:120000});
  try {
    await p.goto(url+'index.html'+route,{timeout:60000});
    // The lit layer paints its own labels and hides the source SVG.
    await p.waitForSelector('.udf-ribbon.is-chip .udf-ribbon-label',{state:'attached'});
    await settled();
    const room=report[theme]=await p.evaluate(pose=>{
      const t=porcelain,s=t.board,b=s.under.getBoundingClientRect(),z=IntervalScale.z();
      return {gpu:t.gpu,mode:t.mode,spp:t.spp,size:t.traceSize,dark:s.night,unit:s.unit,
        sheet:[s.W,s.H],zoom:z,dpr:devicePixelRatio,count:t.count,ink:s.printedIndices.length,
        lamps:pose.map(({id,dy})=>{
          const k=s.marks.find(m=>m.id===id);
          return {id,label:k.lab.textContent,x:(b.left+k.x)*z,y:(b.top+k.y+dy)*z,
            stringY:(b.top+k.y)*z,r:k.M*z};
        })};
    },pose);
    console.log(theme,room);
    assert.equal(room.dark,theme==='dark');
    assert(room.ink>50);
    assert.deepEqual(room.lamps.map(a=>a.label),pose.map(a=>a.label));
    const [a,b]=room.lamps;
    const crop=room.crop={x:Math.round((a.x+b.x)/2)-360,y:Math.round((a.y+b.y)/2)-192,
      width:720,height:384};
    const rest=await p.screenshot();
    write(theme+'-rest.png',rest);
    write(theme+'-rest-detail.png',detail(rest,crop));

    await p.evaluate(({pose,gain,lift})=>{
      const t=porcelain,s=t.board,voices=s.voices,positions=s.clay.positions;
      const act=pose.map(({id})=>({k:s.marks.find(m=>m.id===id),I:gain,lift}));
      try {
        s.voices=new Map(act.map(v=>[v.k,v]));
        s.clay.positions=new Map(positions);
        act.forEach(({k},i)=>s.clay.positions.set(k,{x:k.x,y:k.y+pose[i].dy}));
        if(!t.frame(s,act))throw Error('Pose could not be traced');
      } finally {
        s.voices=voices;
        s.clay.positions=positions;
      }
    },settings);
    const held=await p.screenshot();
    room.frame=await p.evaluate(()=>{
      const t=porcelain;
      return {active:t.active,lamps:t.lamps,spp:t.spp,motionSpp:t.motionSpp,mode:t.mode};
    });
    console.log(theme,room.frame);
    assert.equal(room.frame.mode,'path-traced');
    assert.equal(room.frame.spp,256);
    assert(room.frame.motionSpp>=8);
    assert.deepEqual(room.frame.lamps,pose.map(a=>a.id));
    for(const {id,dy} of pose) {
      const v=room.frame.active.find(a=>a.id===id);
      assert(v && v.gain===settings.gain && v.z===settings.lift && Math.abs(v.dy-dy)<1e-5);
    }
    write(theme+'-held.png',held);
    write(theme+'-held-detail.png',detail(held,crop));
    await p.evaluate(()=>porcelain.frame(porcelain.board,[]));
    await settled();
    const release=detail(await p.screenshot(),crop);
    room.restored=hash(release)===report.images[theme+'-rest-detail.png'];
    assert(room.restored,'The released detail differs from the original sheet');
  } finally {await p.close()}
}
(async()=>{
  fs.mkdirSync(out,{recursive:true});
  assert.equal(fs.readdirSync(out).length,0,'Use a fresh output directory');
  const server=await serve(app);
  let browser;
  try {
    browser=await chromium.launch({channel:'chrome',args:['--mute-audio']});
    report.chrome=browser.version();
    for(const theme of ['dark','light'])await plate(browser,server.url,theme);
    assert.deepEqual(report.dark.lamps,report.light.lamps);
    assert.deepEqual(report.errors,[]);
    assert.deepEqual(snapshot(app,files),report.app);
    fs.writeFileSync(path.join(out,'plates.json'),JSON.stringify(report,null,2)+'\n');
    console.log('Matched camera plates',out);
  } finally {await browser?.close();server.close()}
})().catch(error=>{console.error(error);process.exitCode=1});
