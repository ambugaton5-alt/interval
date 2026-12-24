// Run with Playwright and Chrome. MARKER_EVIDENCE keeps the local crops.
'use strict';
const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');
const {chromium} = require('playwright');
const {serve,root} = require('../render/truth/set-1121/jam/build.cjs');
const {shapes} = require('./fretboard_ink.cjs');
const out = process.env.MARKER_EVIDENCE;
const baseline = process.env.INK_DIR && !process.argv.includes('--trial');
const save = async (locator,name) => {
  if (!out) return;
  if (baseline) name='before-'+name;
  fs.mkdirSync(out,{recursive:true});
  await locator.screenshot({path:path.join(out,name+'.png')});
};

function inventory() {
  const marks = {};
  require('node:vm').runInNewContext(fs.readFileSync(path.join(root,'dev/src/page/blocks/56-iv-marks.js'),'utf8'),{window:marks});
  const M = marks.IntervalMarks, data = require(path.join(root,'content-text.json')).examples;
  const check = (id,v) => M.chordFigure(data[id],{id:v});
  for (const [id,v] of [['b03-ballad','ballad'],['n07-major','scale'],['n15-arps','dm'],['interval-thirds','major'],['b10-make-something','on-three']]) assert(!check(id,v));
  for (const v of ['c-high','c-low','am-d','am-baritone']) assert(check('u03-c-am',v));
  assert.equal(M.present([{hidden:true,ring:'unison'}],{'ring:unison':'same'}).length,0);
  assert.equal(M.roleOf({kind:'tonic',shape:'diamond'}),'root');
  assert.equal(M.roleOf({small:true,kind:'tonic'}),'rest');
  const examples = new Set();
  let variants=0, roots=0;
  for(const e of Object.values(data)) for(const v of e.variants) {
    if(!M.chordFigure(e,v)) continue;
    const notes = v.score.filter(x=>x.contact);
    const degree = v.tones?.find(x=>x.degree==='1');
    const pc = 'C D EF G A B'.indexOf(v.root[0]) + (v.root[1]==='#'?1:v.root[1]==='b'?-1:0);
    if(degree) assert.equal(degree.pc,(pc+12)%12,e.id);
    const positions = new Set(notes.filter(x=>x.midi%12===(pc+12)%12).map(x=>x.contact.string+':'+x.contact.fret));
    assert(positions.size,e.id+' '+v.id);
    roots+=positions.size; examples.add(e.id); variants++;
  }
  console.log({examples:examples.size,variants,roots});
  assert(variants>=149);
}

// Keep pitches and positions constant. Compare the face and its two ink
// rules against a separately computed rounded-square/hexagon silhouette.
async function study(page,board,lit,tag,settle) {
  await board.evaluate(b=>{
    const u=b.__udf, h=u.scene;
    const notes=[
      {kind:'tonic',label:'C'}, {shape:'diamond',kind:'tonic',label:'E'},
      {kind:'note',pair:'a',label:'F♯'}, {kind:'note',pair:'b',label:'B♭'},
      {kind:'note',label:'G'}, {kind:'tonic',pair:'b',label:'C'}
    ].flatMap((n,i)=>[0,1,2].map(j=>({...n,s:5-i,f:1+j,id:(5-i)+':'+(1+j),
      ring:[null,'octave','unison'][j]})));
    notes.push({id:'0:4',s:0,f:4,kind:'ghost',label:''},{id:'1:4',s:1,f:4,kind:'note',label:'',small:true});
    u.update({...h,notes,links:[],regions:[],hulls:[],badges:[],legend:null});
  });
  await page.waitForTimeout(520);
  await settle();
  await save(board,'roles-'+tag);
  const result=await board.evaluate(b=>{
    const notes=[...b.querySelectorAll('.udf-n:not(.m-was)')];
    const faces=notes.slice(0,18).map(n=>{
      const shape=n.querySelector('.udf-n-shape'), bb=shape.getBBox();
      const r=+shape.dataset.radius, rings=[...n.querySelectorAll('.udf-n-ring > *')];
      const m=window.inkSurface?.marks.find(k=>k.el===n), rule=rings.at(-1);
      const sw=getComputedStyle(shape);
      return {label:n.dataset.label,f:+n.dataset.f,
        type:n.classList.contains('s-dia')?2:n.classList.contains('s-sq')?0:n.classList.contains('s-hex')?1.25:1,
        width:bb.width,r, count:rings.length, delta:rule?(rule.getBBox().width-bb.width)/2:0,
        printed:rings.filter(r=>r.hasAttribute('data-sheet-ink')).length,
        lit:n.classList.contains('fo-lit'), M:m?.M, scale:m&&Math.hypot(m.m.a,m.m.b),
        pair:n.classList.contains('p-b'),stroke:sw.stroke,fill:sw.fill};
    });
    return {faces,printed:notes.slice(18).filter(n=>n.querySelector('.udf-n-shape[data-sheet-ink]')).length};
  });
  console.log(tag, result.faces.length, 'faces,',result.printed,'printed backgrounds');
  if(baseline)return;
  assert.equal(result.faces.length,18);
  for(const n of result.faces) {
    const half = n.type===0?.9:n.type===2?.73*Math.SQRT2+.16:n.type===1.25?11.898/13+.16:1;
    assert(Math.abs(n.width/2-half*n.r)<.025,JSON.stringify(n));
    assert.equal(n.count,n.f-1);
    if(n.count) assert(Math.abs(n.delta-(n.count===1?4.25:8.25))<.08,JSON.stringify(n));
    if(n.pair) assert(n.stroke!=='none'&&n.stroke!==n.fill,JSON.stringify(n));
    assert.equal(n.lit,lit);
    assert.equal(n.printed,lit?n.count:0);
    if(lit)assert(Math.abs(n.M/n.scale-n.r)<.01);
  }
  assert.equal(result.printed,lit?2:0);
}

// Swap the neighbour's colour without moving the target, the light or the
// paper. The reflected pigment can change the near bevel only.
async function reflection(board,settle) {
  await board.evaluate(b=>{
    const u=b.__udf;
    u.update({...u.scene,stringSpacing:32,notes:[
      {s:4,f:2,id:'4:2',kind:'tonic',label:'C'},
      {s:3,f:2,id:'3:2',kind:'note',label:'A'}
    ]});
  });
  await settle();
  await board.page().waitForTimeout(460);
  const result=await board.evaluate(async()=>{
    const s=window.inkSurface, [a,t]=s.marks.filter(m=>m.glass);
    const read=()=>s.cvx.getImageData(0,0,s.cw,s.ch).data;
    const before=read(), old=a.fill;
    a.fill=[0,0,0];
    s.cvSig=''; s.valid=null; s.schedule(false);
    for(let i=0;i<3;i++)await new Promise(requestAnimationFrame);
    const after=read();
    a.fill=old;
    let near=0,far=0,centre=0,peak=0;
    for(let i=0;i<before.length;i+=4) {
      const x=((i/4)%s.cw+.5)/s.dpr-t.x, y=(Math.floor(i/4/s.cw)+.5)/s.dpr-t.y;
      const r=Math.hypot(x,y)/t.M;
      if(r>1) continue;
      const delta=Math.max(...[0,1,2].map(j=>Math.abs(before[i+j]-after[i+j])));
      if(delta) {
        peak=Math.max(peak,delta);
        if(r<.55)centre++;
        else if(y*(a.y-t.y)>0)near++;
        else far++;
      }
    }
    return {near,far,centre,peak};
  });
  console.log('bevel',result);
  assert(result.near>0 && result.peak<12 && !result.centre && !result.far);
}

// A real piece can travel. Print is replaced at its new address immediately.
async function movingDot(page,board,settle) {
  await page.emulateMedia({reducedMotion:'no-preference'});
  const moving=await board.evaluate(b=>{
    const u=b.__udf, h=u.scene;
    u.update({...h,notes:h.notes.map(n=>
      n.small || n.s===2 && n.f===3 ? {...n,f:5,id:n.s+':5'} : n)});
    const piece=b.querySelector('.udf-n[data-s="2"][data-f="5"].is-air');
    if(!piece) return false;
    for(const a of piece.getAnimations()) { a.pause(); a.currentTime=80; }
    return [!!b.querySelector('.is-small.is-air'),getComputedStyle(piece).opacity,
      ...[piece,piece.querySelector('.udf-n-label')].map(n=>getComputedStyle(n).scale)];
  });
  assert.deepEqual(moving,[false,'1','none','none']);
  await settle();
  await board.locator('.is-small[data-f="5"]:not(.is-air) .udf-n-shape[data-sheet-ink]').waitFor({state:'attached'});
  await board.locator('.udf-n.is-air').evaluateAll(nodes=>nodes.forEach(n=>n.getAnimations().forEach(a=>a.finish())));
  await page.emulateMedia({reducedMotion:'reduce'});
}

async function tour(page,sound) {
  await page.evaluate(sound=>{
    interval.api.context.setPrefs({sound});
    window.strikes=[]; window.flashes=[];
    IntervalFeel.bus.on(e=>strikes.push(e.midi));
    new MutationObserver(changes=>{
      for(const {target} of changes) if(target.matches('.ivt-glow.is-ring')) flashes.push(+target.dataset.ivtMidi);
    }).observe(document.body,{attributes:true,attributeFilter:['class'],subtree:true});
    IVTour.start();
  },sound);
  await page.locator('.ivt-card').waitFor();
  assert.deepEqual(await page.locator('.ivt-n.is-root text').allTextContents(),['E','E','E']);
  await page.locator('[data-k="tour-inst-guitar"]').click();
  await page.waitForTimeout(950);
  const got=await page.evaluate(()=>({strikes,flashes}));
  console.log('tour',got);
  const expected=sound?[40,47,52,55,59,64]:[];
  assert.deepEqual(got.strikes,expected);
  assert.deepEqual(got.flashes,expected);
}

async function check(browser,url,lit,theme) {
  const {page,board,errors,settle,sha}=await shapes(browser,url,lit,theme,true);
  const tag=theme+(lit?'-lit':'-flat');
  console.log(sha,tag);
  page.setDefaultTimeout(8000);
  try {
    await study(page,board,lit,tag,settle);
    if(lit&&!baseline) {
      await movingDot(page,board,settle);
      await reflection(board,settle);
    }
    await page.goto(url+'index.html#/library/B03');
    const fig=page.locator('figure[data-example="b03-ballad"] .udf-board').first();
    await fig.scrollIntoViewIfNeeded();
    await page.waitForTimeout(550);
    await save(fig,'lesson-'+tag);
    const roots=await fig.locator('.udf-n.s-dia').evaluateAll(ns=>ns.map(n=>n.__n.midi).sort());
    if(!baseline)assert.deepEqual(roots,[40,52,64]);
    if(!baseline)assert.equal(await fig.locator('.udf-n.s-dia[aria-label*="chord root"]').count(),3);
    await page.goto(url+'index.html#/fretboard/shapes?sheet=1&tones=roles&chord=4');
    const sheet=page.locator('.iv-at-sheet:visible').first();
    await sheet.waitFor();
    await page.waitForTimeout(320);
    if(!baseline)assert(await sheet.locator('path.mi-n.is-root').count()>0);
    await save(sheet.locator('li').first(),'boxes-'+tag);
    await page.goto(url+'index.html#/jam');
    const jam=page.locator('.iv-jam-neck .udf-board:visible').first();
    await jam.waitFor();
    await page.waitForTimeout(550);
    await save(jam,'jam-'+tag);
    if(!baseline) {
      assert(await jam.locator('.s-dia').count()>0);
      assert.equal(await page.locator('.iv-jam-neck .mk-sym.is-next .mk-ring').count(),1);
      assert.equal(await page.locator('.iv-jam-neck .iv-mk:has(.is-next)').getAttribute('data-term'),'chord-tone');
    }
    if(!lit&&!baseline)await tour(page,theme==='light');
    assert.deepEqual(errors,[]);
  }finally{await page.close()}
}

(async()=>{
  inventory();
  const server=await serve(process.env.INK_DIR||root);
  try {
    for(const lit of baseline?[true]:[true,false]) {
      const browser=await chromium.launch({channel:'chrome',args:['--mute-audio',lit?'--enable-unsafe-swiftshader':'--disable-webgl']});
      try{ for(const theme of ['light','dark'])await check(browser,server.url,lit,theme) }
      finally{await browser.close()}
    }
  }finally{server.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
