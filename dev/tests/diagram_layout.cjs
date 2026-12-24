// Actual sheet and controls, with or without the compositor. Set INK_SHOTS for evidence.
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path');
const {run, root} = require('../render/truth/set-1121/afterlight/session.cjs');
const {profile, phoneSize} = require('../render/truth/set-1121/jam/preview.cjs');
const out = process.env.INK_SHOTS, traced = process.argv.includes('--trace');
const lit = traced || process.argv.includes('--lit');
const results = [], errors = [];
const distance = ([l,t,r,b],[x,y,u,v]) => Math.hypot(Math.max(l-u,x-r,0),Math.max(t-v,y-b,0));
const overlaps = ([l,t,r,b],[x,y,u,v]) => Math.min(r,u)-Math.max(x,l)>.11 && Math.min(b,v)-Math.max(y,t)>.11;
function measure(b) {
  const all = sel => [...b.querySelectorAll(sel)];
  const {geometry:g, scroller, scene} = b.__udf;
  const rect = el => {
    const {left,top,right,bottom} = el.getBoundingClientRect();
    return [left,top,right,bottom].map(x=>+x.toFixed(2));
  };
  const ink = el => el.hasAttribute('data-sheet-ink') && getComputedStyle(el).filter==='opacity(0)';
  const visible = ([l,t,r,y]) => [[l,t],[r,y]].every(([x,v])=>b.contains(document.elementFromPoint(x,v)));
  const items = sel => all(sel).filter(n=>n.getBoundingClientRect().width).map(n=>[n.textContent,rect(n),ink(n)]);
  const cells=all('.udf-cell');
  const spans=all('.udf-ribbon.is-chip').map(el=>{
    const line = el.querySelector('.udf-span'), hit = rect(el.querySelector('.udf-ribbon-hit'));
    const text = el.querySelector('text'), label = rect(text), name = el.getAttribute('aria-label');
    const [a,k] = name.match(/\d+/g).slice(-2);
    // Independent of the ink projection. Derive both endpoints from actual playable cells.
    const edges=[a,k].flatMap(f=>rect(b.querySelector('.udf-cell[data-f="'+f+'"]')).filter((_,i)=>i%2===+g.vert));
    return {name, hit, label, tag:rect(el.children[1]), visible:visible(label), line:line && rect(line), printed:line && ink(line) && ink(text),
      extent:[Math.min(...edges),Math.max(...edges)], role:el.getAttribute('role')};
  });
  return {viewport:rect(scroller), fw:g.fw, vert:g.vert, ss:g.ss, radius:g.r,
    mode:b.matches('.ivl-lit')?window.porcelain?.mode || 'lit':'svg', samples:window.porcelain?.spp,
    sheet:rect(b.querySelector('.udf-neck')), captions:items('.udf-hull-t'), hulls:items('.udf-hull-a'),
    numbers:items('.udf-fretnum'), pieces:items('.udf-n-shape'), labels:items('.udf-n-label'),
    spans, cells:cells.map(rect), inlays:items('.udf-inlay'), regions:items('.udf-region'),
    stops:scene.notes.map(n=>n.id+'@'+n.midi),
    voices:all('.is-sounding').length};
}
// Sample native rendered text against its own paper. Keep anti-aliasing in the
// measurement, excluding the outline of the tag. This is a diagnostic, not an AA verdict.
async function contrast(png,data,scale) {
  const {data:p,info} = await require('sharp')(png).removeAlpha().raw().toBuffer({resolveWithObject:true});
  const linear = Array.from({length:256},(_,v)=>v<=10?v/3294.6:((v/255+.055)/1.055)**2.4);
  const boxes = data.captions.map(c=>c[1]).concat(data.spans.filter(s=>s.visible).map(s=>s.label));
  const ratios=[];
  for(const box of boxes){
    if(!box.every((x,i)=>i<2?x>=data.viewport[i]:x<=data.viewport[i])) continue;
    const [l,t,r,b] = box.map(x=>Math.round(scale*x));
    if(l<0 || t<0 || r>info.width || b>info.height) continue;
    const pixels=[];
    for(let y=t;y<b;y++)for(let x=l;x<r;x++){
      const k=(y*info.width+x)*3;
      pixels.push(.2126*linear[p[k]]+.7152*linear[p[k+1]]+.0722*linear[p[k+2]]);
    }
    pixels.sort((a,b)=>a-b);
    const at=q=>pixels[Math.floor(pixels.length*q)]+.05;
    ratios.push(+(at(.96)/at(.04)).toFixed(2));
  }
  return ratios;
}
function inspect(d) {
  const expect=(ok,desc)=>{ if(!ok) errors.push(d.tag+' '+desc); };
  expect(d.voices===0,'silent');
  expect(lit ? d.mode!=='svg' : d.mode==='svg','unexpected renderer');
  if(traced) expect(d.mode==='path-traced' && d.samples===256,'incomplete trace');
  expect(d.contrast.every(c=>c>=4.5),'low print contrast '+d.contrast);
  if(d.tag.startsWith('grip')){
    const [[title,box,printed]]=d.captions;
    expect(title==='C grip' && (!lit||printed),'missing caption');
    const gaps=[...d.pieces,...d.hulls,...d.inlays,...d.regions].map(a=>distance(box,a[1]));
    d.gap=Math.min(...gaps);
    expect(d.gap>=2,'caption clearance '+d.gap);
    expect(d.cells.every(r=>!overlaps(box,r)),'caption over playable cell');
    expect(box.every((v,i)=>i<2?v>=d.sheet[i]+2:v<=d.sheet[i]-2),'caption outside sheet');
    expect(d.contrast.length===1,'caption outside the view');
    return;
  }
  expect(d.spans.length===(d.tag.startsWith('nps')?4:9),'missing pattern');
  if(d.tag.startsWith('map'))expect(d.stops.length===84,'C major stops');
  for(const [i,s] of d.spans.entries()){
    const k=+d.vert;
    expect(s.role==='button' && s.line && (!lit || s.printed),s.name+' missing selectable print');
    if(!s.line)continue;
    expect(Math.abs(s.line[k]-s.extent[0]-4)<.25 && Math.abs(s.line[k+2]-s.extent[1]+4)<.25,s.name+' wrong endpoints');
    // In the upright view the baseline adjusts for the font ascent. Use the
    // tag's centred box for projection, and the glyph box for collisions.
    expect(Math.abs(s.tag[k]+s.tag[k+2]-s.extent[0]-s.extent[1])<.5,s.name+' off centre');
    expect(s.label.every((x,j)=>j<2?x>=s.hit[j]:x<=s.hit[j]),s.name+' clipped text');
    expect(d.cells.every(c=>!overlaps(c,s.hit)),s.name+' over playable cell');
    expect(d.spans.slice(0,i).every(q=>!overlaps(s.hit,q.hit)),s.name+' conflicting hits');
    expect(d.inlays.every(a=>!overlaps(a[1],s.label)),s.name+' over landmark');
    expect(s.hit.every((x,j)=>j<2?x>=d.sheet[j]-.1:x<=d.sheet[j]+.1),s.name+' outside sheet');
  }
}
async function check(browser,base,width,height,theme,left=false) {
  const phone = width < 900;
  const page = await browser.newPage({...(phone?phoneSize:{}),viewport:{width,height},serviceWorkers:'block',reducedMotion:'reduce'});
  page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(profile,{phone,theme,tier:'high'});
  if(left) await page.addInitScript(()=>localStorage.setItem('interval.context.v1',JSON.stringify({hand:'left'})));
  if(lit && !phone && !traced) await page.route('**/optics/crown.bin*',()=>{});
  if(!lit)await page.addInitScript(()=>{
    const get=HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext=function(k,...args){return /webgl/i.test(k)?null:get.call(this,k,...args)};
  });
  const board = page.locator('.udf-board:visible').first();
  const record = async name => {
    await page.evaluate(()=>document.fonts.ready.then(()=>true));
    await page.waitForTimeout(lit?700:250);
    if(name.endsWith('upright')) await board.locator('.udf-scroller').evaluate(s=>s.scrollIntoView({block:'center'}));
    if(traced)await page.waitForFunction(()=>{
      if(window.porcelain?.traceError)throw Error(porcelain.traceError);
      return window.porcelain?.mode==='path-traced' && porcelain.spp===256;
    },null,{timeout:120000});
    const data = await board.evaluate(measure);
    const tag = [name,width,height,theme,left?'left':'right'].join('-');
    data.tag=tag;
    if(traced) data.device=await page.evaluate(()=>{
      const gl=document.createElement('canvas').getContext('webgl2');
      return [navigator.userAgent,gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL),
        devicePixelRatio,porcelain.traceSize];
    });
    if(out) fs.mkdirSync(out,{recursive:true});
    const png=await page.screenshot(out?{path:path.join(out,tag+'.png')}:{});
    data.contrast=await contrast(png,data,phone?2:1);
    inspect(data);
    console.log(tag,data.mode,'fw',+data.fw.toFixed(1),'gap',data.gap?.toFixed(1)??'-','contrast',data.contrast.join(','));
    results.push(data);
    return data;
  };
  try {
    for(const [name,route,sel] of [
      ['grip','explain?demo=D05&step=2','.udf-hull-t'],
      ['map','shapes?box=all&seams=map','.udf-ribbon.is-chip .udf-ribbon-label'],
      ['nps','shapes?key=E&box=all&sys=nps&seams=map','.udf-ribbon.is-chip .udf-ribbon-label']
    ]) {
      await page.goto(base+'index.html?test='+name+'#/fretboard/'+route);
      await board.locator(sel+(lit?'[data-sheet-ink]':'')).first().waitFor({state:'attached'});
      await board.scrollIntoViewIfNeeded();
      const d=await record(name);
      if(!lit && width<=412){
        // Direct Explain does not need the preference module until the user
        // has opened Shapes. Load that same module to exercise a turn here.
        if(!await page.evaluate(()=>!!window.IntervalFretboardState)) await page.addScriptTag({url:'fb.js'});
        await board.evaluate(b=>b.__udf.zoomBy(1.25));
        const enlarged=await record(name+'-zoom');
        assert(enlarged.fw>d.fw);
        await page.evaluate(()=>IntervalFretboardState.set({orient:'vertical'}));
        const upright=await record(name+'-upright');
        assert(upright.vert);
        assert.deepEqual(upright.stops,d.stops);
        await page.evaluate(()=>IntervalFretboardState.set({orient:'horizontal'}));
      }
      if(width===1366 && name==='map'){
        const tag=board.locator('[data-ribbon="at0"]');
        const [x,y,,bottom]=d.spans[0].hit;
        await page.mouse.click(x+10,(y+bottom)/2);
        await board.locator('[data-ribbon="at0"][aria-pressed="true"]').waitFor();
        await board.locator('[data-ribbon="at1"]').press('Enter');
        await board.locator('[data-ribbon="at1"][aria-pressed="true"]').waitFor();
        assert.equal(await tag.getAttribute('aria-pressed'),'false');
      }
    }
  } finally { await page.close(); }
}
run(process.env.INK_DIR || root,async(browser,base)=>{
  const sizes=[[1366,768,'light'],[1366,768,'dark'],[412,749,'dark'],[320,600,'light',true],[808,325,'dark']];
  for(const size of traced?sizes.slice(0,2):sizes) await check(browser,base,...size);
  if(out) fs.writeFileSync(path.join(out,'layout.json'),JSON.stringify(results,null,2)+'\n');
  assert.deepEqual(errors,[]);
},{flat:!lit}).catch(e=>{console.error(e);process.exitCode=1});
