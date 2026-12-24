// Compare matched PC boards on the current build and an earlier build (--before).
// node dev/tests/crown_pc.cjs [--before] [output-directory]
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs'), os = require('node:os'), path = require('node:path');
const {chromium} = require('playwright'), {PNG} = require('pngjs');
const {serve, root} = require('../render/truth/set-1121/jam/build.cjs');
const before = process.argv.includes('--before');
const out = process.argv.slice(2).find(s => !s.startsWith('--')) ||
  fs.mkdtempSync(path.join(os.tmpdir(), 'iv-crown-pc-'));
const errors = [], results = {};
const viewport = {width:1366, height:768};

// Measure the red emitter in its own channel. Daylight compression can
// lower green and blue even when the red light on the paper increases.
function delta(a,b,{x,y,r}) {
  assert.equal(a.width,b.width);
  assert.equal(a.height,b.height);
  const sums = [0,0,0], counts = [0,0,0];
  const linear = t => Math.pow(t/255,2.2);
  for(let i=0; i<a.width*a.height; i++) {
    const d = Math.hypot(i%a.width+.5-x, Math.floor(i/a.width)+.5-y)/r;
    const zone = d<.92 ? 0 : d>1.14 && d<1.58 ? 1 : d>7 ? 2 : -1;
    if(zone<0) continue;
    counts[zone]++;
    sums[zone] += linear(b.data[i*4])-linear(a.data[i*4]);
  }
  return sums.map((s,i)=>s/counts[i]);
}

// Read the linear scene, before film blur, colour compression or canvas scaling.
// Alpha here is the paper contribution. A nonzero value disqualifies that
// pixel in BOTH frames, even if only a single ray hit paper at the edge.
function reflectance(fixture=false) {
  const t=window.porcelain, s=t.board, [w,h]=t.traceSize;
  const gl=document.querySelector('.pc-porcelain').getContext('webgl2');
  const source=s.marks.find(k=>k.id==='4:1');
  const near=s.marks.filter(k=>k!==source && Math.hypot(k.x-source.x,k.y-source.y)<4.1*source.M);
  function sample(lamp,receivers) {
    const fb=gl.createFramebuffer(), old=gl.getParameter(gl.READ_FRAMEBUFFER_BINDING);
    const unit=gl.getParameter(gl.ACTIVE_TEXTURE);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER,fb);
    gl.framebufferTexture2D(gl.READ_FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,
      gl.getParameter(gl.TEXTURE_BINDING_2D),0);
    gl.activeTexture(unit);
    const pixels={};
    for(const k of receivers) {
      const x=k.x*w/s.W,y=h-k.y*h/s.H, a=Math.ceil(k.M*w/s.W*1.2);
      const left=Math.floor(x)-a, bottom=Math.floor(y)-a, n=2*a;
      const data=new Float32Array(n*n*4);
      gl.readPixels(left,bottom,n,n,gl.RGBA,gl.FLOAT,data);
      const face=pixels[k.id+' '+k.lab.textContent]=[];
      for(let i=0;i<n*n;i++){
        const dx=(left+i%n+.5-x)*s.W/w, dy=(y-bottom-Math.floor(i/n)-.5)*s.H/h;
        // Shoulder facing C. Exclude lettering and the back of the die.
        if(Math.hypot(dx,dy)>.55*k.M && Math.hypot(dx,dy)<1.16*k.M &&
           dx*(lamp.x-k.x)+dy*(lamp.y-k.y)>0)
          face.push(data[4*i+3]===0 ? [data[4*i],data[4*i+1],data[4*i+2]] : null);
      }
    }
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER,old);
    gl.deleteFramebuffer(fb);
    if(gl.getError()!==gl.NO_ERROR)throw Error('Cannot read linear trace');
    return pixels;
  }
  if(!fixture)return sample(source,near);

  // Replay three unlettered production dies on a blank sheet. Move just the
  // middle one off axis, with identical on/off samples at each position.
  const originals=[source,...near.slice(0,2)], r=source.M;
  function pair(offset,move=0){
    const marks=originals.map((k,i)=>({...k,x:s.W/2+(i===1?offset*r:0),y:s.H/2+(1-i)*2.11*r,M:r}));
    const [lamp,,receiver]=marks, positions=new Map(marks.map(k=>[k,k]));
    if(move)positions.set(marks[1],{x:marks[1].x+move*r,y:marks[1].y});
    const selected=new Map(marks.map((k,i)=>[k,s.clay.selected.get(originals[i])]));
    const q={...s,marks,clay:{...s.clay,selected,positions},voices:new Map(),sheetInk:{entries:[]}};
    const blank=document.createElement('canvas');
    t.mask(q,blank);
    t.print(q,blank,copy=>{copy.printedIndices=[]});
    function frame(I){
      q.voices.set(lamp,{lift:.001,I});
      if(!t.frame(q,[{k:lamp,I}])||t.mode!=='path-traced')throw Error('Fixture not traced');
      return sample(lamp,[receiver]);
    }
    try { return [frame(0),frame(1)]; } finally { t.leave(q); }
  }
  try { return {open:pair(2.25),blocked:pair(0),moved:pair(0,2.25)}; }
  finally { t.frame(s,[]); }
}

function colourGain(a,b,...controls) {
  const sum=[0,0,0], markers={};
  let count=0;
  for(const [name,initial] of Object.entries(a)){
    const rgb=[0,0,0];
    let n=0;
    initial.forEach((pixel,i)=>{
      const next=b[name][i];
      if(!pixel||!next||controls.some(c=>!c[name][i]))return;
      n++;
      pixel.forEach((v,j)=>rgb[j]+=next[j]-v);
    });
    assert(n>0,'No pure ceramic samples on '+name);
    count+=n;
    rgb.forEach((v,j)=>sum[j]+=v);
    markers[name]={n,rgb:rgb.map(v=>v/n)};
  }
  const rgb=sum.map(v=>v/count);
  return {rgb,red:rgb[0]-(rgb[1]+rgb[2])/2,markers};
}

async function check(browser, url, theme) {
  const p = await browser.newPage({viewport,screen:viewport,deviceScaleFactor:1,serviceWorkers:'block'});
  p.setDefaultTimeout(20000);
  p.on('pageerror',e=>errors.push(e.message));
  await p.addInitScript(theme=>{
    localStorage.setItem('interval.tour.v1','done');
    localStorage.setItem('interval.prefs.v1',JSON.stringify({theme, labels:'notes'}));
    localStorage.setItem('interval.quality.visual','high');
  },theme);
  const state = () => p.evaluate(()=>{
    const t = window.porcelain;
    return t && {mode:t.mode, spp:t.spp, motion:t.motionSpp, ready:t.ready, count:t.count,
      night:t.board?.night, jam:!!t.board?.jam, lamps:t.lamps, error:t.error};
  });
  const settled = () => p.waitForFunction(before=>{
    const t=window.porcelain;
    return t?.ready && t.board?.under?.isConnected && !t.active.length && !t.board.inkMotion &&
      (before || (t.mode==='path-traced' && t.spp>=256)) && document.fonts.status==='loaded';
  },before,{timeout:130000});
  const record = results[theme] = {};
  const shot = async name => {
    const clip=await p.evaluate(()=>{
      const el=porcelain.board.host;
      const b=el.getBoundingClientRect(), z=IntervalScale.z();
      return {x:Math.floor(b.x*z),y:Math.floor(b.y*z),width:Math.floor(b.width*z),height:Math.floor(b.height*z)};
    });
    record[name] = await state();
    return PNG.sync.read(await p.screenshot({clip,path:path.join(out,theme+'-'+name+'.png')}));
  };
  try {
    await p.goto(url+'index.html#/fretboard/shapes?box=all');
    await settled();
    const rest = await shot('rest');
    const resting=!before && await p.evaluate(reflectance);
    assert.equal(record.rest.night,theme==='dark');
    const pos=await p.evaluate(()=>{
      const s=porcelain.board, k=s.marks.find(k=>k.id==='4:1');
      const area=s.under.getBoundingClientRect(), b=s.host.getBoundingClientRect(), z=IntervalScale.z();
      const X=(area.left+k.x)*z,Y=(area.top+k.y)*z;
      return {X,Y,x:X-Math.floor(b.x*z),y:Y-Math.floor(b.y*z),r:k.M*z,label:k.lab.textContent};
    });
    assert.equal(pos.label,'C');
    await p.mouse.move(pos.X,pos.Y);
    await p.waitForFunction(()=>porcelain.active.some(a=>a.id==='4:1' && a.z>1 && !a.gain));
    await shot('hover');
    await p.mouse.down();
    await p.waitForFunction(()=>porcelain.lamps.includes('4:1') && porcelain.active.some(a=>a.id==='4:1' && a.z<-.5 && a.gain>.5));
    const held = await shot('held');
    const lit=!before && await p.evaluate(reflectance);
    await p.mouse.up();
    await p.mouse.move(2,2);
    await settled();
    const released=await shot('released');
    if(!before) {
      const unlit=await p.evaluate(reflectance);
      const neighbours=record.neighbours=colourGain(resting,lit,unlit);
      const after=record.after=colourGain(resting,unlit,lit);
      const fixture=await p.evaluate(reflectance,true);
      const open=record.open=colourGain(...fixture.open,...fixture.blocked);
      const blocked=record.blocked=colourGain(...fixture.blocked,...fixture.open);
      const moved=record.moved=colourGain(...fixture.moved,...fixture.blocked);
      assert(moved.red>open.red*.55,'Moving a blocker aside should restore the reflection');
      console.log(theme,'reflected red, released, open, blocked',neighbours.red,after.red,open.red,blocked.red);
      assert(neighbours.rgb[0]>0 && neighbours.red*.05>Math.abs(after.red),'Expected red light on neighbouring ceramic and a clean release');
      assert(open.red>0 && blocked.red<open.red*.5,'Middle piece should intercept most of the red light');
    }
    record.press = delta(rest,held,pos);
    record.release = delta(rest,released,pos);
    console.log(theme, 'press, release', record.press, record.release);
    const [face,paper,far] = record.press;
    assert(face>far && paper>far,'C should light both the ceramic and nearby paper');
    assert(record.release.every((v,i)=>Math.abs(v)<.002+Math.abs(record.press[i])*.1),'Residual light');
    if(!before)assert(record.held.motion>=4,'Expected live ray samples');
    // The occlusion fixture just parked a different sheet on the shared
    // canvas. Finish restoring the real neck before checking transients.
    await settled();
    await p.locator('.iv-at-neck .udf-cell[data-s="2"][data-f="1"]:visible').first().click();
    await p.waitForFunction(()=>porcelain.board.marks.some(k=>k.lab?.textContent==='E♭' && k.id.startsWith('visit:') && porcelain.lamps.includes(k.id)));
    await shot('visitor');
    if(!before)assert.equal(record.visitor.spp,record.rest.spp,'Visitor reset the whole stationary sheet');
    await p.waitForFunction(()=>!porcelain.board.marks.some(k=>k.id.startsWith('visit:')));
    await p.evaluate(()=>{ location.hash='#/jam'; });
    await p.waitForFunction(()=>porcelain.ready && porcelain.board?.jam);
    const play=p.locator('[data-k="jam-play"]:visible').first();
    await play.click();
    await p.waitForFunction(()=>porcelain.board?.jam && porcelain.lamps.length>=2);
    await shot('jam');
    await play.click();
    if(!before) for (const item of [record.visitor,record.jam]) {
      assert.equal(item.mode,'path-traced');
      assert(item.motion>=4,'Expected live ray samples');
    }
  } catch(e) {
    console.error(theme,await state(),errors);
    throw e;
  } finally { await p.close(); }
}

(async()=>{
  fs.mkdirSync(out,{recursive:true});
  console.log('Captures',out);
  const server=await serve(process.env.INK_DIR||root);
  let browser;
  try {
    browser=await chromium.launch({channel:'chrome',args:['--mute-audio']});
    for(const theme of ['dark','light'])await check(browser,server.url,theme);
    assert.deepEqual(errors,[]);
  } finally {
    fs.writeFileSync(path.join(out,'report.json'),JSON.stringify({before,viewport,results,errors},null,2)+'\n');
    await browser?.close();
    server.close();
  }
})().catch(e=>{console.error(e);process.exitCode=1});

