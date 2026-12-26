// Hard bars keeps a loop when the player stops after the count-in.
// Run with --passages to check only the path through a dragged selection.
const assert = require('node:assert/strict');
require('./pc-browser.cjs')(async (p,ready) => {
  const settled = async () => {
    await ready();
    await p.waitForFunction(()=>stage.library && stage.words && stage.catalogue);
    await p.evaluate(async ()=>{ await stage.band.raw().ensureBandV2(); });
  };
  const click = key => p.locator('[data-k="'+key+'"]').click();
  const saved = () => p.evaluate(()=>JSON.parse(localStorage.getItem('interval-stage'))?.spots ?? []);
  const view = () => p.evaluate(() => {
    const x = stage.ex, plan = x.plan(1), sight = x.sight();
    const local = w => [w.a,w.z].map(b=>b-x.first*plan.beatsPerBar);
    return {
      bars:x.called(), section:document.querySelector('#idea .where_').textContent,
      chords:sight.spans.map(c=>c.name), win:local(sight.w), sounding:local(plan.view.win),
      bpm:x.ease.bpm, speed:plan.view.bpm, full:x.ease.full.bpm, step:x.step,
      duration:Math.round(plan.length/plan.secPerBeat*1000)/1000,
      quiet:!(x.busy || stage.going() || stage.rhythm.on || stage.band.playing() || stage.band.busy())
    };
  });
  const back = () => p.evaluate(()=>{
    stage.closeIdea();
    if (stage.visit) stage.leave();
    stage.halt();
  });
  async function keep(a,z,bpm,drag=false) {
    if (drag) {
      await p.evaluate(async ({a,z,bpm})=>{
        stage.change({tempo:bpm});
        await stage.loopBars(1,2,{a,z});
      },{a,z,bpm});
      await p.waitForFunction(()=>stage.band.playing());
      await p.evaluate(()=>stage.songBars());
    } else {
      await p.evaluate(({a,z,bpm})=>stage.songBars({
        at:1,size:2,win:{a:a+4,z:z+4},full:120,bpm,step:'play'
      }),{a,z,bpm});
    }
    await p.waitForFunction(()=>stage.ex?.id==='bars');
    if (drag) await click('bslower');
    const before = await view();
    assert.deepEqual(before.win,[a,z]);
    assert.deepEqual(before.sounding,[a,z]);
    assert.equal(before.bpm,drag ? Math.round(.8*bpm) : bpm);
    if (drag) assert.equal(before.duration,z-a,'an exact passage has no extra landing bar');
    await click('iplay');
    await p.waitForFunction(()=>stage.rhythm.at?.plan.round>=0);
    await click('iplay');
    await back();
    return before;
  }

  await settled();
  assert.deepEqual(await saved(),[]);
  await p.evaluate(()=>{
    stage.open(null);
    stage.openSong(stage.list.find(t=>t.id==='v2:four-chords-g'));
  });
  const expected = [];
  if (!process.argv.includes('--passages')) {
    await keep(0,4,88);
    const second = await keep(2,6,97);
    if (process.env.PLANT === 'drop') await p.evaluate(()=>stage.keep({spots:JSON.parse(localStorage.getItem('interval-stage')).spots.slice(0,1)}));
    const pair = await saved();
    assert.equal(pair.length,2,'overlapping windows in the same bars must coexist');
    const updated = await keep(0,4,78);
    const after = await saved();
    assert.deepEqual(after.map(r=>r.bpm).sort(),[78,97],'speed changes update only the matching range');
    assert.deepEqual(after.find(r=>r.bpm===97),pair.find(r=>r.bpm===97),'the other review date is untouched');
    expected.push(second,updated);
  }
  expected.push(await keep(1,5,115,true),await keep(3,7,107,true));
  assert.equal((await saved()).length,expected.length,'two selections of the same two bars are separate');
  await p.reload(); await settled();
  const practice = async () => {
    await p.evaluate(()=>{
      stage.openSong(stage.list.find(t=>t.title==='Porch Light'));
      stage.go('practice');
    });
    const rows = p.locator('#panel [data-k^=spot]');
    assert.equal(await rows.count(),expected.length);
    return rows;
  };
  const labels = new Set();
  for (const item of expected) {
    const rows = await practice();
    if (!labels.size) {
      await rows.first().scrollIntoViewIfNeeded();
      await require('./pc-browser.cjs').shots(p,'practice');
    }
    const row = rows.filter({hasText:new RegExp('\\b'+item.bpm+'\\b')});
    assert.equal(await row.count(),1,'each speed identifies a single saved loop');
    const label = (await row.innerText()).replace(/\s+/g,' ');
    assert.match(label,/Four Chords in G/);
    assert.match(label,/bars? 2/i);
    assert.match(label,/beats?\b/i);
    labels.add(label.replace(/\d+ of \d+$/,'').trim());
    await row.click();
    await p.waitForFunction(()=>stage.ex?.id==='bars',null,{timeout:6000});
    assert.deepEqual(await view(),item,'restore the exact beats, chord and bar labels, tempo and quiet state');
    await back();
    console.log(label,'· restored quietly');
  }
  assert.equal(labels.size,expected.length,'the selection labels distinguish the loops without their speeds');
});
