const {run,settle,checkLight,hash} = require('./probe.cjs');
const assert = require('node:assert/strict');

run(async (open, save) => {
  const cases = [];
  for (const [theme,mode] of [['dark','current'],['dark','order'],['dark','key'],['dark','both'],['light','both']]) {
    const p = await open({mode,theme});
    await p.waitForFunction(()=>study.board.host.querySelector('.udf-n-shape')?.getBoundingClientRect().width>0);
    await p.evaluate(()=>IntervalLit.rebuild());
    await settle(p);
    const stages = {};
    async function sample(stage,action) {
      if (action) {
        await p.evaluate(action);
        await settle(p);
      }
      const {last,frames,clip,layers} = await p.evaluate(async () => {
        const s = study.board, b = s.host.getBoundingClientRect();
        const layers = {};
        for (const k of ['cv','under','over','glass']) {
          const data = await new Promise(resolve=>s[k].toBlob(resolve));
          layers[k] = Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',await data.arrayBuffer()))).map(v=>v.toString(16).padStart(2,'0')).join('');
        }
        return {last:study.frames.at(-1),frames:study.frames.splice(0),layers,
          clip:{x:Math.floor(b.left),y:Math.floor(b.top),width:Math.ceil(b.right)-Math.floor(b.left),height:Math.ceil(b.bottom)-Math.floor(b.top)}};
      });
      assert.equal(last.night,theme==='dark');
      const mismatches = frames.filter(f=>!checkLight(f)).length;
      const png = await p.screenshot({clip});
      if (mode==='both' && ['cold','ink','move'].includes(stage)) save(theme+'-'+stage+'.png',png);
      stages[stage] = {...last,clip,layers,sha256:hash(png),mismatches,frames:frames.length,match:checkLight(last)};
      console.log(theme,mode,stage,last.lamp.map(Math.round),last.vp,mismatches,hash(png).slice(0,8));
      if (mode==='both') assert.equal(mismatches,0);
    }
    await sample('cold');
    // Clear the field once, without touching the SVG or the camera.
    await sample('redraw',()=>{ study.board.liveSig=''; study.board.schedule(false); });
    await sample('cards',()=>{ const s=study.board; s.cvSig=''; s.valid=null; s.schedule(false); });
    await sample('ink',()=>{ const s=study.board; s.inkKey=null; s.schedule(true); });
    await sample('move',()=>{ study.board.host.style.translate='0 64px'; study.board.schedule(false); });
    await sample('back',()=>{ study.board.host.style.translate=''; study.board.schedule(false); });
    assert.equal(stages.move.vp[1]-stages.redraw.vp[1],64);
    assert.deepEqual(stages.move.size,stages.redraw.size);
    for (const tier of ['standard','high']) {
      await p.evaluate(t=>IntervalQuality.set('visual',t),tier);
      await p.waitForFunction(n=>study.board.cv.width===n*study.board.cv.clientWidth,tier==='high'?2:1);
      await sample(tier,()=>study.board.schedule(true));
    }
    assert.deepEqual(stages.high.vp,stages.cold.vp);
    assert.equal(stages.standard.dpr,1);
    assert.equal(stages.high.dpr,2);
    if (mode==='both') {
      assert.equal(stages.cold.sha256,stages.redraw.sha256);
      assert.equal(stages.cards.layers.under,stages.redraw.layers.under);
      assert.equal(stages.ink.layers.cv,stages.cards.layers.cv);
      for (const k of ['back','high']) assert.equal(stages[k].sha256,stages.ink.sha256,k);
      if (theme==='light') assert.equal(stages.move.shadows,stages.redraw.shadows);
    }
    cases.push({mode,theme,stages});
    await p.close();
  }
  return cases;
}).catch(e=>{console.error(e);process.exitCode=1;});
