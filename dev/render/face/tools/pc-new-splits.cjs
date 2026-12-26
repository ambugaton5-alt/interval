const assert = require('node:assert/strict');
require('./pc-browser.cjs')(async p => {
  await p.waitForFunction(() => stage.library && stage.catalogue);
  const results = await p.evaluate(async () => {
    const { timeline } = await import('/dev/render/face/line/play.js');
    const { bounds } = await import('/dev/render/face/passage.js');
    const rows = [];
    for (const [meter, chords] of [['4/4','I,ii,V'],['3/4','I,ii'],['7/8','I,ii'],['9/8','I,ii']]) {
      const f = stage.band.loop({ tonic:'C', scale:'major', meter, tempo:120, bars:[chords,'IV'], title:'Split', name:'First', style:'rock' });
      f.meter = meter;
      f.sections.push({...f.sections[0],name:'Second'});
      const g = {...f,next:{}};
      const onsets = chart => timeline(chart).filter(m=>!m.section && !m.bar).map(m=>m.a);
      rows.push([meter,onsets(f),onsets(g),bounds(g,120,1).filter(x=>!x.bar).map(x=>x.seg)]);
    }
    return rows;
  });
  assert.deepEqual(results,[
    ['4/4',[0,1,3],[0,1,2],[0,1,2,2]],
    ['3/4',[0,2],[0,1],[0,1,1]],
    ['7/8',[0,4],[0,2],[0,0,1,1,1,1,1]],
    ['9/8',[0,5],[0,3],[0,0,0,1,1,1,1,1,1]]
  ]);
  await p.evaluate(()=>{
    stage.go('play');
    const f = stage.band.loop({ tonic:'C', scale:'major', meter:'4/4', tempo:120, bars:['I,ii,V','IV'], title:'Split', name:'First', style:'rock' });
    f.next = {};
    stage.openSong({id:'test:triple',title:f.title,key:f.key,form:f});
    stage.ui.count = false;
  });
  const click = k => p.locator('[data-k="'+k+'"]').first().click({timeout:5000});
  await click('select-beats');
  await p.selectOption('[data-k=first-beat]','2');
  await p.selectOption('[data-k=last-beat]','4');
  await click('play-beats');
  await p.waitForFunction(()=>stage.band.where()?.beat===2);
  assert.deepEqual(await p.evaluate(()=>{
    const x = stage.band.where();
    stage.halt();
    return [stage.visit.passage.win,x.seg,stage.song.events[stage.state.pos].symbol];
  }),[{a:2,z:4},2,'G']);
  await click('slines');
  await p.waitForFunction(()=>stage.ex?.id==='moves');
  const lines = await p.evaluate(()=>{
    const plan = stage.ex.plan(1);
    return [stage.ex.cols().map(c=>c.symbol),plan.marks.map(m=>m.seg),plan.length,
      plan.events.filter(e=>e.k==='on' && e.inst==='bass').map(e=>e.n%12)];
  });
  assert.deepEqual(lines,[['G'],[2],1,[7]]);
  await p.keyboard.press('Escape');
  await click('snote');
  await p.waitForFunction(()=>stage.ex?.id==='line');
  await p.evaluate(()=>stage.ex.play());
  await p.waitForFunction(()=>stage.rhythm.at?.plan);
  const one = await p.evaluate(()=>{
    const plan = stage.rhythm.at.plan;
    stage.halt();
    return [plan.marks.map(m=>m.seg),plan.length,
      plan.events.filter(e=>e.k==='on' && e.inst==='bass').map(e=>e.n%12)];
  });
  assert.deepEqual(one,[[2],1,[7]]);
  console.log('New band · 4/4, 3/4, 7/8, 9/8 split timings and section map. Third chord selected and played in the song, Lines and One Note.');
});
