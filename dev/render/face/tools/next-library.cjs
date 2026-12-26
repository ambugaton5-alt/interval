// Open the same late split from Library, then compare the authored examples.
const assert = require('node:assert/strict');
const browser = require('./pc-browser.cjs');
browser(async (p,ready) => {
  const key = k => p.locator('[data-k="'+k+'"]');
  const click = k => key(k).click({timeout:8000});
  const idea = id => p.waitForFunction(id=>stage.ex?.id===id,id,{timeout:10000});
  const place = () => p.evaluate(()=>[stage.song.id,stage.visit?.passage,stage.state.tempo,stage.state.tonic,
    stage.state.pos,stage.state.box,stage.ui.section,stage.ui.place,!!stage.ui.panel,!!stage.ex,!!stage.going()]);
  const library = async () => {
    await click('library');
    assert.equal(await key('tpictures').getAttribute('aria-selected'),'true');
    await key('seemoves').waitFor({state:'attached'});
  };
  const back = async () => {
    const label = p.getByRole('button',{name:/back to bars/i});
    if (await label.isVisible()) await label.click();
    else await click('return-song');
  };
  const selected = {section:0,a:8,b:9,win:{a:2,z:6}};
  await p.waitForFunction(()=>stage.words && stage.library && stage.catalogue);
  await p.evaluate(()=>{
    stage.go('play');
    const f = stage.band.build(stage.list.find(t=>t.id==='v2:four-chords-g'));
    delete f.trackV2Id;
    f.title='Split rehearsal';
    const chords=Array.from({length:16},(_,i)=>[{root:[9,5,0,7][i%4],q:i%4?'maj':'min'}]);
    chords[8].push({root:5,q:'maj'});
    chords[9]=[{root:0,q:'maj'}];
    f.sections=[{...f.sections[0],name:'Verse',bars:chords.length,chords}];
    stage.keep({mine:[{id:'split',form:f,at:1}]});
    stage.openSong({id:'me:split',title:f.title,key:f.key,form:f});
    stage.ui.count=false;
    stage.change({tempo:74});
  });
  await p.evaluate(({a,b,win})=>stage.loopBars(a,b,win),selected);
  await p.waitForFunction(()=>stage.band.playing());
  await p.evaluate(()=>{stage.halt(); stage.change({pos:1,box:1})});
  const saved = await place();
  assert.deepEqual(saved.slice(1,5),[selected,74,'G',1]);
  await library();
  for (const k of ['your-change','your-note','your-rhythm']) {
    assert.ok(await key(k).isVisible(),k+' is offered on the Pictures shelf');
  }
  const shelf = p.locator('#panel .body');
  assert.match(await shelf.innerText(),/Your passage[\s\S]*Split rehearsal[\s\S]*\b9\b[\s\S]*\b10\b/i);
  const headerFits = () => p.evaluate(()=>{
    const box = s => document.querySelector(s).getBoundingClientRect();
    const back = box('#from [data-k=leave]'), hear = box('#hear button');
    return (back.right+4<=hear.left || hear.bottom<=back.top) &&
      back.right<=box('#panel').left && box('#caption').bottom<box('#win2').top;
  });
  assert.ok(await headerFits(),'Back and Hear sit apart with the Library open');
  await p.setViewportSize({width:3440,height:1440});
  await p.waitForFunction(()=>stage.M.panel===1720);
  assert.ok(await headerFits(),'Back and Hear sit apart at full size');
  await p.setViewportSize({width:1720,height:900});
  await p.waitForFunction(()=>stage.M.panel===860);
  for (const [mine,example] of [['your-change','seemoves'],['your-note','seeline'],['your-rhythm','seer:old-faithful']]) {
    const order = await shelf.locator('[data-k]').evaluateAll(nodes=>nodes.map(n=>n.dataset.k));
    assert.ok(order.includes(example) && order.indexOf(mine)<order.indexOf(example),mine+' appears before the authored example');
  }
  await browser.shots(p,'library-passage');
  if (process.env.PLANT==='beats') await p.evaluate(()=>stage.visit.passage.win.a++);
  for (const [k,id] of [['your-change','moves'],['your-note','line'],['your-rhythm','song-rhythm']]) {
    if (k!=='your-change') await library();
    await click(k);
    await idea(id);
    const score = () => p.evaluate(()=>{
      const x=stage.ex;
      if (x.id==='moves') return x.cols().map(c=>[c.symbol,c.beats]);
      if (x.id==='line') return [x.win,x.line()[x.at].name];
      return [x.o.song.grip(0).name,x.shape().counts.filter(q=>Number.isInteger(q.beat)).map(q=>+q.text)];
    });
    const expected = {moves:[['C',2],['G',2]],line:[selected.win,'C'],'song-rhythm':['C',[3,4,1,2]]}[id];
    assert.deepEqual(await score(),expected,k);
    if (id==='moves') await browser.shots(p,'library-compare');
    await click('picture-example');
    await idea(id==='song-rhythm'?'r:old-faithful':id);
    assert.equal(await key('picture-example').getAttribute('aria-pressed'),'true');
    if (id==='moves') assert.deepEqual(await p.evaluate(()=>stage.ex.cols().map(c=>c.symbol)),['G','Em']);
    if (id==='line') assert.equal(await p.evaluate(()=>stage.ex.win),null);
    await click('picture-passage');
    await idea(id);
    assert.deepEqual(await score(),expected,k+' switches back to the exact beats');
    await back();
    assert.deepEqual(await place(),saved,k+' returns directly to the same stopped passage');
  }
  await library();
  const search = p.locator('#panel input.find');
  await search.fill('circle of fifths');
  assert.equal(await shelf.locator('[data-k^=your-]:visible').count(),0,'unrelated searches omit the passage');
  await search.fill('');
  for (const [k,id] of [['seemoves','moves'],['seeline','line'],['seer:old-faithful','r:old-faithful']]) {
    await click(k);
    await idea(id);
    if (id==='moves') assert.deepEqual(await p.evaluate(()=>stage.ex.cols().map(c=>c.symbol)),['G','Em']);
    if (id==='line') assert.deepEqual(await p.evaluate(()=>[stage.ex.win,stage.ex.line().map(c=>c.name)]),[null,['Em','C','G','D']]);
    await click('idone');
    assert.equal(await p.evaluate(()=>stage.ui.panel?.id),'library','Close returns to authored cards');
  }
  await p.keyboard.press('Escape');
  assert.deepEqual(await place(),saved);
  await p.reload(); await ready();
  await p.waitForFunction(()=>stage.visit?.passage);
  assert.deepEqual(await place(),saved,'the Library leaves the same quiet selection on disk');
  await p.evaluate(()=>{stage.leave(); return stage.loopBars(8,8,{a:0,z:2})});
  await p.waitForFunction(()=>stage.band.playing());
  const live = await place();
  await library();
  assert.equal(await key('your-change').isVisible(),false,'only Em falls inside these two beats');
  assert.ok(await key('your-note').isVisible() && await key('your-rhythm').isVisible());
  await click('your-note');
  await idea('line');
  assert.deepEqual(await p.evaluate(()=>stage.ex.win),{a:0,z:2});
  await back();
  await p.waitForFunction(()=>stage.band.playing(),null,{timeout:10000});
  assert.deepEqual(await place(),live,'one press resumes a live single-chord loop');
  await p.evaluate(()=>stage.halt());
  console.log('Library · bars 9 and 10 in three pictures, one-step return, separate examples, quiet reload, live single chord');
});
