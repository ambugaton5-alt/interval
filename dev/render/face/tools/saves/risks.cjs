'use strict';
// Safety gate. Fail (and show every reason) if an existing library can be
// overwritten by looking at it, or an invalid chart can be imported as music.
const assert = require('node:assert/strict');
const {good,broken,restore} = require('./damage.cjs');
const {disk,select,play} = require('./page.cjs');
const {readFile} = require('node:fs/promises');
module.exports = async function risks(browser,url) {
  const host = new URL(url).origin;
  const problems = [], check = (ok,message) => { if (!ok) problems.push(message); };
  const context = await browser.newContext();
  const old = '{"songs":{"bad":';
  const seed = '{"mine":[' + JSON.stringify({id:'recover',form:good}) + ',';
  context.on('page',p => p.on('pageerror',e => problems.push(e.message)));
  try {
    const witness = await context.newPage();
    await witness.goto(host + '/release.json');
    await witness.evaluate(([v,old]) => {
      localStorage['interval-stage'] = v;
      localStorage['interval.band.v1'] = old;
    },[seed,old]);
    const p = await context.newPage();
    await p.goto(url);
    await p.waitForFunction(() => window.stage?.library && stage.band.ready());
    await p.evaluate(() => stage.open({id:'songs'}));
    const loaded = await witness.evaluate(disk);
    check(loaded.stage === seed,'opening replaced truncated interval-stage');
    check(loaded.old['interval.band.v1'] === old,'opening replaced truncated interval.band.v1');
    check(await p.locator('[data-k=unsaved]').isVisible(),'no warning for unreadable Stage storage');
    const [download] = await Promise.all([
      p.waitForEvent('download'),p.locator('[data-k=unsaved]').first().click()
    ]);
    assert.equal(download.suggestedFilename(),'interval-unreadable-saves.txt');
    assert.deepEqual(await readFile(await download.path()),Buffer.from(seed));
    assert.equal((await witness.evaluate(disk)).stage,seed);
    console.log('Raw recovery file matches truncated shelf byte-for-byte');
    await p.close();
    const indented = JSON.stringify({mine:[{id:'valid',form:good}],extension:'♯'},null,2) + '\n';
    await witness.evaluate(v => {
      localStorage.clear();
      localStorage['interval-stage'] = v;
      localStorage['interval-stage:place'] = '{"oops":';
    },indented);
    const clean = await context.newPage();
    await clean.goto(url);
    await clean.waitForFunction(() => window.stage?.library && stage.band.ready());
    const opened = await clean.evaluate(select,{id:'me:valid',form:good,inst:'guitar'});
    assert.deepEqual(JSON.parse(opened.form),good);
    assert.equal((await witness.evaluate(disk)).stage,indented);
    const played = await clean.evaluate(play);
    assert(played.crossed && played.peak > 0);
    assert.equal((await witness.evaluate(disk)).stage,indented);
    console.log('Indented shelf unchanged after opening and playing with damaged navigation');
    await clean.close();
    await witness.evaluate(() => localStorage.clear());
    const q = await context.newPage();
    await q.goto(url);
    await q.waitForFunction(() => window.stage?.library && stage.band.ready());
    const held = broken('hold',f => f.sections[0].chords[1] = [null]);
    // The page's editor accepts a 33rd bar. Its storage contract must
    // not silently shrink to the old band's editor limit.
    const long = broken('long', () => {});
    long.form.sections = await q.evaluate(async () => {
      const {typed} = await import('/dev/render/face/write.js');
      return typed('C '.repeat(32) + 'G7','C').sections;
    });
    assert.equal(long.form.sections[0].bars,33);
    const bad = [
      broken('object meter', f => f.meter = {n:4,d:4}),
      broken('five chords', f => f.sections[0].chords[1] = Array(5).fill({root:2,q:'min'})),
      broken('missing count', f => delete f.sections[0].bars),
      broken('bare chord', f => f.sections[0].chords[0] = {root:7,q:'7'}),
      broken('empty roman', f => f.sections = [{bars:2,roman:''}])
    ];
    const incomplete = {id:'over:x',form:{page:{},text:'',style:'pop',bpm:90}};
    const text = await restore(q,JSON.stringify({data:{mine:[held,long,...bad],over:[incomplete]}}));
    const {mine=[],over=[]} = JSON.parse((await witness.evaluate(disk)).stage);
    check(mine.some(x => JSON.stringify(x) === JSON.stringify(long)),'restore lost the 33rd bar');
    const final = await q.evaluate(f => {
      const score = stage.band.score(f);
      return [score.bars,score.marks.at(-1).bi,score.marks.at(-1).name];
    },long.form);
    assert.deepEqual(final,[33,32,'G7']);
    console.log('33rd written bar reached the band as G7');
    check(!over.length,'restore accepted an incomplete scale track');
    check(mine.some(x => JSON.stringify(x) === JSON.stringify(held)),'restore lost a valid hold');
    for (const x of bad) check(!mine.some(y => y.id === x.id),'restore accepted ' + x.id);
    check(/6 things in it could not be read/.test(text),'wrong refusal count');
    console.log('Restore:',text);
    await q.close();
    await witness.evaluate(() => localStorage.clear());
    const cold = await context.newPage();
    await cold.goto(url);
    await cold.waitForFunction(() => window.stage?.library && stage.band.ready());
    const draft = {form:{...good,title:'Reclaimed'},at:1};
    await restore(cold,JSON.stringify({data:{drafts:{'my:absent':draft}}}));
    const record = JSON.parse((await witness.evaluate(disk)).stage);
    assert.deepEqual(record.drafts['my:absent'],draft);
    await cold.evaluate(() => stage.open({id:'songs'}));
    const copy = cold.locator('#panel button').filter({hasText:'Reclaimed'});
    if (await copy.count()) {
      await copy.first().click();
      check(await cold.evaluate(f => JSON.stringify(stage.whole()) === JSON.stringify(f),draft.form),
        'the recovered draft opened a different chart');
      const once = JSON.parse((await witness.evaluate(disk)).stage);
      assert.deepEqual(once.drafts['my:absent'],draft);
    } else check(false,'restored draft missing from Songs without the old library');
    await cold.close();
    const malformed = JSON.stringify({songs:{control:good,null:null,empty:{sections:[]},
      partial:{title:'Bad',sections:[{}]}}});
    await witness.evaluate(value => {
      localStorage.clear();
      localStorage['interval.band.v1'] = value;
    },malformed);
    const mixed = await context.newPage();
    await mixed.goto(url);
    await mixed.waitForFunction(() => window.stage?.library && stage.band.ready());
    const panel = await mixed.evaluate(() => {
      try { stage.open({id:'songs'}); return document.querySelector('#panel').textContent; }
      catch (e) { return 'error ' + e.message; }
    });
    if (panel.startsWith('error ')) console.log('Songs:',panel);
    check(panel.includes('Control'),'damaged legacy entry hides a good song');
    check(/3 .*(could not|can’t) be read/.test(panel),'no reason for three damaged songs');
    assert.equal((await witness.evaluate(disk)).old['interval.band.v1'],malformed);
    for (const problem of problems) console.log('UNSAFE',problem);
    assert.equal(problems.length,0,'safety defects');
  } finally { await context.close(); }
};
