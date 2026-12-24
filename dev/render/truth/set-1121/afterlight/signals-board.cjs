// Compare final composited sheets, including true motion through the ink.
// The injected guide duplicates the known crossing fixture under the original.
'use strict';
const {open} = require('./signals.cjs');
const {hash} = require('../jam/build.cjs');
const {crossing} = require('../../../ink/crossing.cjs');
const light = require('../../../../src/folio/page-light.json');
const {PNG}=require('pngjs');
const assert=require('node:assert/strict');
const path=require('node:path');
const fs=require('node:fs');
function diff(a,b,point=null) {
  const A=PNG.sync.read(a), B=PNG.sync.read(b);
  assert.deepEqual([A.width,A.height],[B.width,B.height]);
  let count=0,peak=0;
  for(let i=0;i<A.width*A.height;i++) {
    if(point && Math.hypot(i%A.width+.5-point.x,Math.floor(i/A.width)+.5-point.y)>point.radius) continue;
    let d=0;
    for(let j=i*4;j<i*4+3;j++) d=Math.max(d,Math.abs(A.data[j]-B.data[j]));
    if(d)count++;
    peak=Math.max(peak,d);
  }
  return {count,peak};
}
async function settle(p) {
  await p.evaluate(async()=>{
    await document.fonts.ready;
    for(let i=0;i<4;i++) await new Promise(requestAnimationFrame);
  });
}
async function registration(p) {
  return p.evaluate(light=>{
    const s=signalProbe.board, b=s.box;
    const k=s.marks.find(k=>k.lab);
    const label=k.lab, cs=getComputedStyle(label);
    const page=s.host.closest('.iv').getBoundingClientRect(), paper=s.area.getBoundingClientRect();
    const vp=s.vp || [];
    return {size:[s.cw,s.ch],dpr:s.dpr,quality:IntervalQuality.tier('visual'),
      origin:[paper.x-page.x,paper.y-page.y],camera:[b.scrollLeft,b.scrollTop,b.clientWidth],vp,
      lamp:s.night && vp.length?[vp[2]*light.night.center[0]-vp[0],vp[3]*light.night.center[1]-vp[1],light.night.lampZ]:
        s.night?'local':light.day.angleDeg,
      fonts:document.fonts.status,metrics:[label.textContent,label.getComputedTextLength(),cs.fontFamily,cs.fontSize,cs.fontWeight],
      pose:[k.id,k.x,k.y,k.M],glaze:s.host.querySelectorAll('[data-glaze]').length};
  },light);
}
async function capture(p) {
  const shot=()=>p.locator('.iv-at-neck .udf-scroller:visible').first().screenshot({scale:'css'});
  await settle(p);
  let prev=await shot();
  for(let i=0;i<5;i++) {
    const next=await shot();
    if(hash(next)===hash(prev))return next;
    prev=next;
  }
  throw Error('No matching stationary captures');
}

async function guide(p,save) {
  const point=await p.evaluate(crossing,true);
  assert(point,'Missing marked Shapes fixture');
  const parts=[],states=[];
  for(const [step,time] of [['before',0],['covered',900],['after',1800],['return',0]]) {
    await p.evaluate(time=>{
      const {motion,line}=inkMotion;
      motion.currentTime=time;
      line.setAttribute('opacity','0');
      signalProbe.board.schedule(true);
    },time);
    const off=await capture(p);
    await p.evaluate(()=>inkMotion.line.setAttribute('opacity','1'));
    const on=await capture(p);
    const printed=await p.evaluate(()=>inkMotion.rule.hasAttribute('data-sheet-ink'));
    assert(printed,'Guide is not printed');
    const region=diff(off,on,{...point,radius:9});
    states.push({step,region,printed});
    parts.push(on);
    save(step,on);
  }
  assert(states[0].region.peak>24 && !states[1].region.count && states[2].region.peak>24,
    'Guide occlusion '+JSON.stringify(states));
  const residue=diff(parts[0],parts[3]);
  assert.equal(residue.peak,0,'Guide failed to return to original pose');
  // An accidental second painted guide must be detected even at identical coordinates.
  const onePrint=async()=>{
    const count=await p.evaluate(()=>signalProbe.board.sheetInk.nodes.filter(n=>
      n.closest('.ink-crossing') && n.hasAttribute('data-sheet-ink')).length);
    assert.equal(count,1,'Duplicate guide');
  };
  await onePrint();
  await p.evaluate(()=>{
    inkMotion.line.append(inkMotion.rule.cloneNode(true));
    signalProbe.board.schedule(true);
  });
  await settle(p);
  await assert.rejects(onePrint,/Duplicate guide/);
  await p.evaluate(()=>{
    inkMotion.line.remove();
    inkMotion.motion.cancel();
    delete window.inkMotion;
    signalProbe.board.schedule(true);
  });
  return {states,residue,duplicateRejected:true};
}

async function bend(p,save) {
  const baseline=await capture(p);
  const cdp=await p.context().newCDPSession(p);
  const active=await p.evaluate(()=>{
    const b=signalProbe.board, marker=b.marks.find(k=>{
      if(!k.el?.matches('.udf-n[data-s]') || !k.lab || Number(k.el.dataset.f)<2) return false;
      const r=k.el.getBoundingClientRect(), h=b.box.getBoundingClientRect();
      return r.x>=h.x && r.right<=h.right && r.y>=h.y+32 && r.bottom<h.bottom-32;
    });
    const r=marker.shapeEl.getBoundingClientRect();
    return {x:r.x+r.width/2,y:r.y+r.height/2,s:+marker.el.dataset.s,id:marker.id};
  });
  const {x,y}=active;
  const results=[];
  for(const action of ['touchCancel','touchEnd']) {
    const touch=(type,dy=0)=>cdp.send('Input.dispatchTouchEvent',{type,
      touchPoints:['touchCancel','touchEnd'].includes(type)?[]:[{x,y:y+dy,id:1}]});
    await touch('touchStart');
    await p.waitForTimeout(260);
    await touch('touchMove',24);
    await p.waitForFunction(()=>document.querySelector('.fw-bend-str'));
    await settle(p);
    const during=await p.evaluate(active=>{
      const s=signalProbe.board;
      const lines=[...s.svg.querySelectorAll('.udf-l-strings line.udf-string')];
      const owns=n=>s.sheetInk.nodes.includes(n)&&n.hasAttribute('data-sheet-ink');
      const path=s.svg.querySelector('.fw-bend-str');
      const cue=s.svg.querySelector('.fw-bend-cue');
      const point=path.getAttribute('d').split('L')[1].split(',').map(Number);
      const projected=new DOMPoint(...point).matrixTransform(path.getScreenCTM());
      const k=s.marks.find(k=>k.id===active.id);
      const a=s.area.getBoundingClientRect();
      return {straight:lines.filter(owns).length,total:lines.length,duplicate:owns(lines[active.s]),
        printed:owns(path),cue:!!cue?.textContent&&owns(cue),shift:projected.y-active.y,
        poseError:Math.hypot(projected.x-a.x-k.x,projected.y-a.y-k.y)};
    },active);
    assert(during.printed && during.cue && !during.duplicate && during.straight===during.total-1,
      'One printed string required '+JSON.stringify(during));
    assert(during.shift>3 && during.poseError<.6,'Deflection off marker '+JSON.stringify(during));
    save(action+'-held',await p.locator('.iv-at-neck .udf-scroller:visible').first().screenshot({scale:'css'}));
    await touch(action);
    await p.waitForFunction(()=>{
      const s=signalProbe.board;
      return !s.svg.querySelector('.fw-bend-str,.fw-bend-cue,.fw-spring') &&
        [...s.svg.querySelectorAll('.udf-l-strings line.udf-string')].every(n=>n.hasAttribute('data-sheet-ink')) &&
        !s.t0.size;
    },null,{timeout:18000,polling:75});
    const returned=await capture(p);
    const residue=diff(baseline,returned);
    save(action+'-returned',returned);
    assert(residue.peak<=1,action+' left visible residue '+JSON.stringify(residue));
    results.push({active,action,during,residue});
  }
  await cdp.detach();
  return results;
}

module.exports=async function board(browser,base,theme,out) {
  const start=()=>open(browser,base,theme,'fretboard/shapes?box=all',{mobile:false,hasTouch:true});
  const save=(label,bytes)=>fs.writeFileSync(path.join(out,'shapes-'+theme+'-'+label+'.png'),bytes);
  const report={cold:[],variants:[]};
  let p,first,key;
  try {
    for(let i=0;i<3;i++) {
      p=await start();
      await p.waitForTimeout(650);
      const bytes=await capture(p), reg=await registration(p);
      first ||= bytes; key ||= reg;
      assert.deepEqual(reg,key,'Cold registration drift');
      assert.equal(key.fonts,'loaded');
      report.cold.push({hash:hash(bytes),diff:diff(first,bytes)});
      assert.deepEqual(p.errors,[]);
      if(i<2) await p.close();
    }
    report.reference=key;
    save('reference',first);
    const variation=Math.max(...report.cold.map(row=>row.diff.peak));
    assert(variation<=1,'Visible cold variation '+JSON.stringify(report.cold));
    const variant=async label=>{
      const after=await capture(p);
      const delta=diff(first,after), reg=await registration(p);
      assert.deepEqual(reg,key,label+' registration');
      assert(delta.peak<=Math.max(1,variation),label+' changed the board '+JSON.stringify(delta));
      report.variants.push({label,delta,hash:hash(after)});
    };
    const quality=async value=>{
      await p.evaluate(value=>{
        IntervalQuality.set('visual',value);
        dispatchEvent(new Event('resize'));
      },value);
      await settle(p);
    };
    await quality('standard');
    report.standard=await registration(p);
    assert(report.standard.dpr<key.dpr);
    await quality('high');
    await variant('standard-to-high');
    const dx=await p.evaluate(()=>{
      const box=signalProbe.board.box, before=box.scrollLeft;
      box.scrollLeft+=before ? -100 : 100;
      return box.scrollLeft-before;
    });
    assert(dx,'No actual pan');
    await settle(p);
    await p.evaluate(x=>signalProbe.board.box.scrollLeft=x,key.camera[0]);
    await variant('pan-and-return');
    await p.evaluate(()=>IntervalLit.rebuild());
    await variant('forced-redraw');
    report.guide=await guide(p,save);
    report.bend=await bend(p,save);
    assert.deepEqual(p.errors,[]);
    return report;
  } finally {await p?.close();}
};

