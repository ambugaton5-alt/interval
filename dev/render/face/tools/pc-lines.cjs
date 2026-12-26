'use strict';
// Run with serve.mjs and PORT set. PLANT=duration changes the last column.
const assert = require('node:assert/strict');
require('./pc-browser.cjs')(async p => {
  await p.waitForFunction(() => stage.library && stage.words && stage.catalogue);
  const key = k => p.locator('[data-k="' + k + '"]');
  const setup = async pos => p.evaluate(pos => {
    stage.open(null);
    stage.openSong(stage.list.find(s => s.id === 'v2:four-chords-g'));
    const f = structuredClone(stage.whole());
    f.title = 'Long section';
    const chords = Array.from({length:17}, (_,i) => [[9,5,0,7][i%4]].map(root=>({root,q:root===9?'min':'maj'})));
    chords[8].push({root:5,q:'maj'});
    chords[9] = [{root:0,q:'maj'}];
    chords[10] = [{root:0,q:'maj'}];
    f.sections = [{...f.sections[0],name:'Verse',bars:chords.length,chords}];
    stage.openSong({id:'test:pc-lines',title:f.title,key:f.key,form:f},{at:pos});
    stage.change({tempo:74});
    const seq = stage.song.events.map(e=>e.symbol);
    return seq.filter((x,i)=>x!==seq[i-1]);
  },pos);
  const enter = async () => {
    await key('slines').click();
    await p.waitForFunction(()=>stage.ex?.id==='moves');
  };
  const cols = () => p.evaluate(()=>stage.ex.cols().map(c=>c.symbol));
  const song = await setup(0);
  await enter();
  assert.equal(await key('lines-next').count(),1,'Lines needs the rest of this section');
  const first = await cols(), seen = [...first];
  assert.equal(first.length,8);
  let pages = 1;
  while (await key('lines-next').isEnabled()) {
    assert.ok(++pages<song.length);
    await key('lines-next').click();
    const row = await cols();
    assert.ok(row.length>1 && row.length<=8);
    assert.equal(row[0],seen.at(-1),'show the change across pages');
    seen.push(...row.slice(1));
  }
  assert.deepEqual(seen,song);
  while (await key('lines-prev').isEnabled()) await key('lines-prev').click();
  assert.deepEqual(await cols(),first);
  await p.evaluate(()=>{stage.closeIdea(); stage.change({pos:9})});
  await enter();
  assert.equal((await cols())[0],'C','open at the selected second chord');
  assert.ok(await key('lines-prev').isEnabled());
  console.log('Lines reached all',song.length,'chords in',pages,'pages and reopened at the split');
  await p.evaluate(()=>{
    stage.closeIdea();
    stage.change({pos:stage.song.events.length-1});
  });
  await enter();
  assert.deepEqual(await cols(),song.slice(-2),'the final chord needs the change into it');
  assert.ok(await key('lines-next').isDisabled());
  await p.evaluate(async ()=>{
    stage.closeIdea();
    await stage.loopBars(0,16);
    stage.halt();
    stage.change({pos:9});
  });
  await enter();
  assert.deepEqual(await cols(),first,'an explicit loop opens at its first beat');
  for(let i=1;i<pages;i++) await key('lines-next').click();
  assert.deepEqual(await cols(),song.slice(14));
  assert.ok(await key('lines-next').isDisabled());
  await p.evaluate(async ()=>{
    stage.closeIdea();
    stage.leave();
    await stage.loopBars(8,8,{a:2,z:4});
    stage.halt();
  });
  await enter();
  assert.deepEqual(await cols(),['C'],'an explicit one-chord selection stays on one chord');
  assert.ok(await p.evaluate(()=>{
    const plan = stage.ex.plan(1);
    return Math.abs(plan.length-2*60/74)<1e-5 && stage.ex.at.length>0;
  }));
  await key('stlook').click();
  assert.ok(await p.locator('#idea').getByText('One chord lasts through these beats.').isVisible());
  console.log('Lines kept the closing change, a full 17-bar loop and a single split chord');
  await p.evaluate(async ()=>{
    stage.closeIdea();
    stage.leave();
    await stage.loopBars(8,10,{a:2,z:7});
    stage.halt();
  });
  await enter();
  const clip = await p.evaluate(plant=>{
    const plan = stage.ex.plan(1);
    if (plant==='duration') stage.ex.cols().at(-1).beats++;
    return {
      cols:stage.ex.cols().map(c=>[c.symbol,c.beats]),
      bpm:60/plan.secPerBeat,beats:plan.length/plan.secPerBeat,
      marks:plan.marks.map(m=>[m.bi,m.seg,Math.round(m.t/plan.secPerBeat*1e6)/1e6]),
      sounded:plan.events.some(e=>e.inst==='gtr' && e.k==='pluck' && e.t===0)
    };
  },process.env.PLANT);
  assert.deepEqual(clip.cols,[['C',2],['G',3]]);
  assert.deepEqual(clip.marks,[[0,1,0],[1,0,2]]);
  assert.ok(clip.sounded && Math.abs(clip.bpm-74)<1e-5 && Math.abs(clip.beats-5)<1e-5);
  assert.ok(!await p.evaluate(()=>stage.ex.busy));
  await key('iplay').click();
  await p.waitForFunction(()=>stage.rhythm.at?.plan && !stage.rhythm.at.plan.counting);
  assert.ok(await p.evaluate(()=>Math.abs(stage.rhythm.at.plan.length-5*60/74)<1e-5));
  await p.evaluate(()=>stage.ex.stop());
  console.log('Lines played C for two beats, then G for three, at 74 bpm');
});
