'use strict';
// Scale-made tracks have their own list and IDs. Probe them separately
// so a green test for ordinary charts cannot conceal a displaced track.
const assert = require('node:assert/strict');
const {restore} = require('./damage.cjs');
const {disk} = require('./page.cjs');
const {chart} = require('./check.cjs');
module.exports = async function trackWindows(browser,url) {
  const ctx = await browser.newContext({viewport:{width:960,height:540},deviceScaleFactor:.5});
  ctx.setDefaultTimeout(120000);
  const errors = [], id = 'over:probe';
  ctx.on('page',p => p.on('pageerror',e => errors.push(e.message)));
  try {
    const witness = await ctx.newPage();
    await witness.goto(new URL('/release.json',url).href);
    const make = () => ctx.newPage().then(async p => {
      await p.goto(url);
      await p.waitForFunction(() => window.stage?.library && stage.band.ready());
      return p;
    });
    const a = await make();
    const original = await a.evaluate(async id => {
      const {make} = await import('/dev/render/face/over.js');
      const form = make({tonic:'C',scale:'major',style:'pop',tempo:120});
      const track = {id,form,kept:true,at:1};
      stage.keep({over:[track]});
      return track;
    },id);
    const b = await make(), read = async () => JSON.parse((await witness.evaluate(disk)).stage).over;
    for (const p of [a,b]) {
      const opened = await p.evaluate(id => {
        stage.openSong(stage.over.get(id));
        return stage.whole();
      },id);
      assert.deepEqual(opened,original.form);
    }
    const edit = async (p,bpm) => p.evaluate(bpm => {
      stage.reform({...stage.whole(),bpm});
      return stage.whole();
    },bpm);
    const first = await edit(a,133);
    await b.waitForFunction(id => stage.over.get(id).form.bpm === 133,id);
    assert.deepEqual(await b.evaluate(() => stage.whole()),original.form);
    const second = await edit(b,144);
    const versions = async () => (await read()).map(x => x.form.bpm).sort((a,b) => a-b);
    const competing = await versions();
    console.log('Track after two edits:',competing.join(', '));
    for (const p of [a,b]) await restore(p,JSON.stringify({data:{over:[original]}}));
    const restored = await versions();
    console.log('Track after two restores:',restored.join(', '));
    await Promise.all([a.close(),b.close()]);
    const rows = await read();
    assert.deepEqual(competing,[133,144],'lost competing scale-track edit');
    assert.deepEqual(restored,[120,133,144],'lost restored scale track');
    const fresh = await make();
    // mergeList puts the newly restored row first. The active edit
    // must still own the original ID and each sibling its exact number.
    assert.deepEqual(rows.map(x => x.id),[id+'~3',id,id+'~2']);
    assert.deepEqual(rows.map(x => x.take),[3,undefined,2]);
    assert.equal(JSON.stringify(rows.map(x => x.form)),JSON.stringify([original.form,second,first]));
    assert.equal(new Set(rows.map(x => x.id)).size,3);
    for (const {id,form,kept} of rows) {
      assert(kept);
      const open = await fresh.evaluate(id => {
        stage.openSong(stage.over.get(id));
        return [stage.whole(),stage.song.events.map(x => [x.section,x.bar,x.i,x.name])];
      },id);
      assert.deepEqual(open,[form,chart(form)]);
    }
    assert.deepEqual(await read(),rows);
    assert.deepEqual(errors,[]);
    console.log('Three scale-track versions reopened');
  } finally { await ctx.close(); }
};
