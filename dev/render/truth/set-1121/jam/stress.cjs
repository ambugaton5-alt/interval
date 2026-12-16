const assert = require('node:assert/strict');
const fs = require('node:fs');
const {chromium} = require('playwright');
const {build, serve} = require('./build.cjs');
const {phoneSize,route} = require('./preview.cjs');
const {setup,write} = require('./check.cjs');
const {settle} = require('../../controls-dec12/probe.cjs');

async function stress(dir) {
  const server=await serve(dir);
  let browser;
  const errors=[];
  try {
    browser=await chromium.launch({channel:'chrome',args:['--mute-audio','--enable-unsafe-swiftshader']});
    const p=await browser.newPage({...phoneSize,serviceWorkers:'block'});
    p.on('pageerror',e=>errors.push(e.message));
    await setup(p,'trial',server.url,'dark');
    await write(p);
    // A dense synthetic board in a disposable page. Keep real marks and masks,
    // promote enough passing notes to reach the 16-face cap, retain one ghost.
    const stats=await p.evaluate(async ()=>{
      const s=study.board;
      const pool=s.marks.filter(k=>k.glass&&k.el.__n&&k.fill);
      const ghost=pool.find(k=>!s.clay.selected.has(k));
      const marks=pool.slice(0,16);
      if(!ghost||marks.length<16)throw Error('need a ghost and 16 positions, found '+pool.length);
      const previous=[ghost.el.getAttribute('class'),ghost.el.__n,ghost.type];
      for(const k of marks)if(!s.clay.selected.has(k)){
        k.el.setAttribute('class','udf-n k-note fo-lit');
        k.el.__n={kind:'note',label:'E'};
        k.type=1;
      }
      const ids=marks.map(k=>k.id);
      const lights=s.lights;
      s.strike(ids,{amp:.9,tau:.72,gap:0,tap:true});
      const t=s.t0.get(ids[0]);
      s.lights=function(){return lights.call(this,t+180)};
      for(let i=6;i<16;i++)s.amp.set(ids[i],.4);
      async function frame() {
        const n=study.frames.length;
        s.schedule(false);
        await new Promise(requestAnimationFrame);
        await new Promise(requestAnimationFrame);
        if(n===study.frames.length)throw Error('skipped quiet face');
        return study.frames.at(-1);
      }
      const full=await frame(), fullPixels=s.cv.toDataURL();
      // Six fixed bright lamps. The last, quieter face stops, then re-enters.
      s.t0.delete(ids[15]);
      const partial=await frame(), changed=s.cv.toDataURL()!==fullPixels;
      s.t0.set(ids[15],t);
      const repeat=await frame(), restored=s.cv.toDataURL()===fullPixels;
      s.amp.set(ids[10],1.1);
      const rotated=await frame();
      ghost.el.setAttribute('class',previous[0]);
      ghost.el.__n=previous[1]; ghost.type=previous[2];
      s.t0.clear();s.amp.clear();
      const first=ids.find(id=>id!==ghost.id);
      s.strike([first,ghost.id],{tap:true,gap:0});
      const now=s.t0.get(first);
      s.lights=function(){return lights.call(this,now+180)};
      const mixed=await frame(), glass=s.glassBoxes.length;
      s.tOff.set(first,now+40);
      const release=await frame();
      s.tOff.delete(first);
      const retrigger=await frame();
      return {full,partial,changed,repeat,restored,rotated,mixed,glass,release,retrigger};
    });
    assert.equal(stats.full.painted.length,16);
    assert.equal(stats.full.lamps.length,6);
    assert.deepEqual(stats.full.lamps,stats.partial.lamps);
    assert.equal(stats.partial.painted.length,15);
    assert(stats.changed&&stats.restored);
    assert.deepEqual(stats.full,stats.repeat);
    assert.notDeepEqual(stats.rotated.lamps,stats.full.lamps);
    assert.deepEqual([...stats.rotated.painted].sort(),[...stats.full.painted].sort());
    assert.equal(stats.mixed.painted.length,1);
    assert.equal(stats.glass,1);
    assert.notDeepEqual(stats.release.faces,stats.mixed.faces);
    assert.deepEqual(stats.retrigger,stats.mixed);
    console.log('16 faces, six lamps, quiet release, lamp reorder, single legacy overlay, retrigger passed');

    await p.reload();
    await settle(p);
    const tiers=[];
    for(const tier of ['standard','high','standard']){
      await p.evaluate(t=>IntervalQuality.set('visual',t),tier);
      await settle(p);
      await p.waitForFunction(()=>study.board.clayDrawn?.size>0);
      tiers.push(await p.evaluate(()=>[IntervalQuality.tier('visual'),study.board.dpr,study.board.clayDrawn.size]));
    }
    assert.deepEqual(tiers[0],tiers[2]);
    assert(tiers[1][1]>tiers[0][1]);
    console.log('quality round trip',tiers);

    // Throw once in the optional path. The card and glass passes must recover.
    const fallback=await p.evaluate(async ()=>{
      const s=study.board, fl=IntervalFolioLit, cards=fl.cards;
      const k=[...s.clayDrawn][0];
      fl.cards=function(...args) {
        if(args[2]===s&&s.clay){fl.cards=cards;throw Error('forced fallback')}
        return cards.apply(this,args);
      };
      s.strike([k.id],{tap:true});
      const at=s.t0.get(k.id)+180,lights=s.lights;
      s.lights=function(){return lights.call(this,at)};
      await new Promise(requestAnimationFrame);
      await new Promise(requestAnimationFrame);
      return [!!s.clayFailed,!!s.clayDrawn,s.glassBoxes.length,
        !!s.cv?.width,s.host.closest('.iv-jam-neck').hasAttribute('data-porcelain')];
    });
    assert.deepEqual(fallback,[true,false,1,true,false]);
    await p.goto(server.url+route(true).replace('#/jam','#/fretboard/shapes?box=all'));
    await p.waitForSelector('.iv-at-neck .fo-cards');
    assert.equal(await p.locator('[data-porcelain]').count(),0);
    if(process.argv.includes('--studio')){
      const missing=await browser.newPage({...phoneSize,serviceWorkers:'block'});
      await missing.addInitScript(require('./check.cjs').observe);
      await missing.addInitScript(require('./preview.cjs').profile,{phone:true,theme:'dark'});
      missing.on('pageerror',e=>errors.push(e.message));
      await missing.route('**/glaze-*.webp',r=>r.abort());
      const rejected=missing.waitForEvent('console',m=>m.text().includes('glaze texture unavailable'));
      await Promise.all([missing.goto(server.url+route()),rejected]);
      await missing.waitForSelector('.iv-jam-neck .fo-cards');
      await settle(missing);
      assert.equal(await missing.locator('[data-porcelain]').count(),0);
      await missing.close();
      console.log('missing texture fell back to ordinary cards');
    }
    assert.deepEqual(errors,[]);
    console.log('draw failure recovery and route isolation passed');
  } finally {await browser?.close();server.close()}
}
if(require.main===module){
  const {dir}=build(process.argv.includes('--studio')?'v2':'v1');
  stress(dir).finally(()=>fs.rmSync(dir,{recursive:true,force:true,maxRetries:3}))
    .catch(e=>{console.error(e);process.exitCode=1});
}
module.exports=stress;
