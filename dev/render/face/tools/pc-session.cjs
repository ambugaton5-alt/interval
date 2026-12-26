// Follow the same late split through all four practice tools and back to the song.
const assert = require('node:assert/strict');
require('./pc-browser.cjs')(async (p,ready)=>{
  const click = k => p.locator('[data-k="'+k+'"]').first().click({timeout:8000});
  const esc = () => p.keyboard.press('Escape');
  const passage = {section:0,a:8,b:9,win:{a:2,z:6}};
  const place = () => p.evaluate(()=>[stage.visit?.passage,stage.state.tempo,stage.song.key.tonic]);
  await p.waitForFunction(()=>stage.words && stage.library && stage.catalogue);
  await p.evaluate(()=>{
    stage.go('play');
    const f = stage.band.build(stage.list.find(t=>t.id==='v2:four-chords-g'));
    delete f.trackV2Id;
    f.title = 'Split rehearsal';
    const chords=Array.from({length:16},(_,i)=>[{root:[9,5,0,7][i%4],q:i%4?'maj':'min'}]);
    chords[8].push({root:5,q:'maj'});
    chords[9]=[{root:0,q:'maj'}];
    f.sections=[{...f.sections[0],name:'Verse',bars:chords.length,chords}];
    stage.keep({mine:[{id:'split',form:f,at:1}]});
    stage.openSong({id:'me:split',title:f.title,key:f.key,form:f});
    stage.ui.count=false;
    stage.change({tempo:74});
  });
  await click('slines');
  await click('lines-next');
  await click('lines-prev');
  await esc();
  await click('select-beats');
  await p.selectOption('[data-k=first-beat]','34');
  await p.selectOption('[data-k=last-beat]','38');
  await click('play-beats');
  await p.waitForFunction(()=>stage.band.where()?.beat===2);
  assert.deepEqual(await place(),[passage,74,'G']);
  assert.deepEqual(await p.evaluate(()=>[stage.band.where().seg,stage.song.events[stage.state.pos].symbol,stage.scene.title.split(' ')[0]]),[1,'C','C']);
  await p.keyboard.press('/');
  const input=p.locator('#panel input.find');
  await input.fill('Am7');
  await input.press('Enter');
  await p.waitForFunction(()=>stage.ui.panel?.id==='chord');
  await esc(); await esc();
  assert.deepEqual(await place(),[passage,74,'G']);
  assert.ok(await p.evaluate(()=>stage.band.playing()));
  await p.evaluate(()=>stage.halt());
  for (const [key,id] of [['slines','moves'],['snote','line'],['srhythm','song-rhythm'],['shard','bars']]) {
    await click(key);
    await p.waitForFunction(id=>stage.ex?.id===id,id,{timeout:10000});
    const data=await p.evaluate(()=>{
      const x=stage.ex;
      if (x.id==='moves') return x.cols().map(c=>[c.symbol,c.beats]);
      if (x.id==='line') return x.win;
      if (x.id==='song-rhythm') return [x.o.song.grip(0).name,x.shape().counts.filter(q=>Number.isInteger(q.beat)).map(q=>+q.text)];
      return [x.called(),x.ease.bpm,x.ease.win,x.plan(1).length/x.plan(1).secPerBeat];
    });
    assert.deepEqual(data, {moves:[['C',2],['G',2]],line:passage.win,'song-rhythm':['C',[3,4,1,2]],bars:['Bars 9 and 10',74,passage.win,4]}[id]);
    await esc();
    assert.deepEqual(await place(),[passage,74,'G']);
  }
  await p.reload();await ready();
  await p.waitForFunction(()=>stage.visit?.passage,null,{timeout:12000});
  assert.deepEqual(await place(),[passage,74,'G']);
  assert.equal(!!await p.evaluate(()=>stage.going()),false);
  await esc();
  assert.equal(await p.evaluate(()=>stage.song.id),'me:split');
  console.log('One session · bars 9 and 10, second chord, Find, Lines, One Note, Rhythm, Hard bars, silent reload and Esc at 74 bpm');
});
