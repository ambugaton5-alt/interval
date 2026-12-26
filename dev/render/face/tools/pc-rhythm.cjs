const assert = require('node:assert/strict');
require('./pc-browser.cjs')(async p => {
  // A song with a change on beat three, an audible downstroke on each
  // beat and room to select three complete bars following the intro.
  await p.evaluate(() => {
    stage.open(null);
    const f = stage.band.build(stage.list.find(x => x.id === 'v2:four-chords-g'));
    delete f.trackV2Id;
    Object.assign(f.band.gtr, {on:true, part:'strum', strum:'D...D...D...D...'});
    f.band.drums.on = false;
    f.sections = [{...f.sections[0], bars:4, chords:[[0],[5,7],[9],[0]].map(b =>
      b.map(root => ({root,q:root === 9 ? 'min' : 'maj'})))}];
    stage.openSong({id:'rhythm-test',title:f.title,form:f,key:f.key,tempo:f.tempo});
    stage.change({tempo:83});
  });
  async function check(win, counts, chord) {
    await p.evaluate(win => stage.loopBars(1,3,win), win);
    await p.waitForFunction(() => stage.band.playing());
    await p.locator('[data-k=srhythm]').click();
    await p.waitForFunction(() => stage.ex?.id === 'song-rhythm');
    const pic = await p.evaluate(() => {
      const m = stage.ex.shape();
      return {beats:m.beats, counts:m.counts.filter(x=>Number.isInteger(x.beat)).map(x=>+x.text),
        grip:stage.ex.o.song.grip(0).name, strokes:m.strum?.slots.filter(x=>x.hit && !x.hit.miss).map(x=>x.beat)};
    });
    assert.equal(pic.beats,counts.length,'all and only the selected beats are drawn');
    assert.deepEqual(pic.counts,counts,'retain the counts of the original bars');
    assert.equal(pic.grip,chord,'the grip at the start of the selection');
    assert.deepEqual(pic.strokes,counts.map((_,i)=>i));
    await p.locator('[data-k=iplay]').click();
    await p.waitForFunction(() => stage.rhythm.at && !stage.rhythm.at.plan.counting);
    const played = await p.evaluate(() => {
      const {plan} = stage.rhythm.at;
      const notes = plan.events.filter(e=>e.inst === 'gtr' && e.k === 'pluck');
      const grip = stage.ex.o.song.grip(0).notes.map(x=>x.n);
      return {bpm:plan.bpm,beats:Math.round(plan.length/plan.secPerBeat),
        strokes:[...new Set(notes.map(x=>Math.round(x.t/plan.secPerBeat)))],
        grip:JSON.stringify(notes.slice(0,grip.length).map(e=>e.n)) === JSON.stringify(grip)};
    });
    assert.deepEqual(played,{bpm:83,beats:counts.length,strokes:pic.strokes,grip:true});
    await p.evaluate(() => { stage.closeIdea(); stage.leave(); });
    console.log('Rhythm ·',counts.join(' '),chord,played.bpm+' bpm');
  }
  await check(null,[1,2,3,4,1,2,3,4,1,2,3,4],'C');
  await check({a:2,z:7},[3,4,1,2,3],'D');
  const quiet = await p.evaluate(async () => {
    const { songParts } = await import('/dev/render/face/rhythm/song.js');
    const { layout } = await import('/dev/render/face/rhythm/score.js');
    const G = IntervalGroove, sec = [{bars:[[],[]]}];
    const { doc } = songParts(() => G.make({meter:'7/8'}),sec,75,{win:{a:5,z:10}})(0);
    const plan = G.plan(doc);
    // The muted guitar shown in practice adds an eighth-note lane.
    const counts = lanes => layout({...doc,lanes}).counts.filter(c=>c.beat%1===0).map(c=>+c.text);
    return {plain:counts(doc.lanes),practice:counts([...doc.lanes,{voice:'strum',div:2,hits:[]}]),
      seconds:plan.length,clicks:plan.events.length,accent:plan.events.findIndex(e=>e.accent)};
  });
  assert.deepEqual(quiet,{plain:[6,7,1,2,3],practice:[6,7,1,2,3],seconds:2,clicks:5,accent:2});
  console.log('Rhythm · 7/8 click and muted guitar retain counts 6 7 1 2 3');
});
