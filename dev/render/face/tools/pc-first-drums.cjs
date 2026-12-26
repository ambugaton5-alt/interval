// First-band regression. Use the lesson's real transport as the reference.
const assert = require('node:assert/strict');
require('./pc-browser.cjs')(async (p, ready) => {
  const picture = async () => {
    await p.locator('[data-k=srhythm]').click();
    await p.waitForFunction(() => stage.ex?.id === 'song-rhythm');
    return p.evaluate(() => {
      const m = stage.ex.shape(), drums = m.lanes.filter(l=>l.voice.startsWith('drums.'));
      return { beats:m.beats, hits:drums.flatMap(l=>l.slots.filter(s=>s.hit && !s.hit.miss)
        .map(s=>l.voice.slice(6)+' '+Math.round(s.x*m.beats*4))).sort() };
    });
  };
  // Read the real lesson and capture this pass. Different starts can have
  // different kicks and fills. Both omitted and invented drum hits matter.
  await p.waitForFunction(()=>stage.library && stage.catalogue && stage.words);
  await p.evaluate(() => stage.open({id:'reading',r:stage.library.readings.find(x=>x.id==='bs04')}));
  await p.locator('button.play_[data-g^="les:bs04."]').click();
  await p.waitForFunction(()=>stage.band.playing());
  const live = () => p.evaluate(() => {
    const arr = stage.band.raw().transport.arr;
    return arr.events.filter(e=>e.inst==='drums')
      .map(e=>e.p+' '+Math.round((e.t-(arr.countIn||0))*4/arr.secPerBeat)).sort();
  });
  const played = await live();
  await p.evaluate(()=>stage.open(null));
  const got = await picture();
  assert.equal(got.beats,16,'BS04 shows all four bars of Em and C');
  assert.deepEqual(got.hits,[...new Set(played)],'the drawing follows this performance');
  await p.locator('[data-k=iplay]').click();
  await p.waitForFunction(()=>stage.rhythm.at && !stage.rhythm.at.plan.counting);
  const practice = await p.evaluate(() => {
    const arr = stage.rhythm.at.plan;
    return arr.events.filter(e=>e.inst==='drums').map(e=>e.p+' '+Math.round(e.t*4/arr.secPerBeat)).sort();
  });
  assert.deepEqual(practice,played,'the practice loop plays the same drum hits');
  console.log('BS04 · 4 bars,',played.length,'drum hits,',played.filter(x=>x.startsWith('K ')).length,'kicks, drawing and playback agree');
  const track = await p.evaluate(()=>stage.whole());
  await p.reload(); await ready();
  await p.evaluate(f => {
    stage.open(null);
    stage.openSong({id:'cold-drums',title:f.title,form:f,key:f.key,tempo:f.tempo});
  },track);
  const cold = await picture();
  const scored = await p.evaluate(() => {
    if (!window.IntervalBandV2) return null;
    const a = stage.band.score(stage.whole());
    return a.events.filter(e=>e.inst==='drums').map(e=>e.p+' '+Math.round(e.t*4/a.secPerBeat)).sort();
  });
  assert.ok(scored);
  assert.deepEqual(cold.hits,[...new Set(scored)],'before Play, wait for the same arranger');
  await p.evaluate(()=>{ stage.closeIdea(); return stage.loopBars(0,2,{a:2,z:10}); });
  await p.waitForFunction(()=>stage.band.playing());
  const selected = await live();
  const partial = await picture();
  assert.deepEqual(partial,{beats:8,hits:[...new Set(selected)]},'partial bars retain the played attacks');
  console.log('First band · cold score and eight selected beats agree');
  const all = await p.evaluate(async () => {
    const { songParts } = await import('/dev/render/face/rhythm/song.js');
    const { layout } = await import('/dev/render/face/rhythm/score.js');
    let sections=0, strokes=0, worst=0;
    const bad = [];
    for (const t of stage.list) {
      const f = stage.band.build(t), arr = stage.band.score(f);
      const drums = await stage.band.drumScore(f,f.tempo);
      const part = songParts(i=>stage.band.groove(f,i), f.sections.map(s=>({bars:Array(s.bars)})), f.tempo, null, {drums});
      for (const [i,s] of f.sections.entries()) {
        const { doc } = part(i), m = layout(doc);
        const begin = arr.marks.find(x=>x.si===i && !x.bi && !x.seg);
        const spb = begin.secPerBeat ?? arr.secPerBeat;
        const expected = arr.events.filter(e=>e.inst==='drums' && e.t>=begin.t-.03 && e.t<begin.t+m.beats*spb-.03)
          .map(e=>[e.p,e.t-begin.t]);
        const drawn = m.lanes.filter(l=>l.voice.startsWith('drums.')).flatMap(l=>l.slots.filter(q=>q.hit)
          .map(q=>[l.voice.slice(6),q.x*m.beats*spb]));
        const cmp = (a,b) => a[0].localeCompare(b[0]) || a[1]-b[1];
        const played = IntervalGroove.plan(doc).events.filter(e=>e.inst==='drums')
          .map(e=>[e.p,e.t*spb/IntervalGroove.secPerBeat(doc.meter,doc.tempo)]).sort(cmp);
        expected.sort(cmp); drawn.sort(cmp);
        const off = Math.max(0,...expected.map(([l,t],j)=>played[j]?.[0]===l ? Math.abs(played[j][1]-t) : Infinity));
        // A layered snare can trigger two samples on a single visible stroke.
        const places = played.filter(([l,t],j)=>!j || l!==played[j-1][0] || t!==played[j-1][1]);
        const same = places.length===drawn.length && places.every(([l,t],j)=>drawn[j][0]===l && Math.abs(drawn[j][1]-t)<1e-5);
        if (off>.031 || expected.length!==played.length || !same) bad.push([t.id,s.name,expected.length,played.length,off]);
        sections++; strokes+=played.length; worst=Math.max(worst,off);
      }
    }
    return {sections,strokes,worst,bad:bad.slice(0,8)};
  });
  assert.deepEqual(all.bad,[]);
  console.log('Catalogue ·',all.sections,'sections,',all.strokes,'drum strokes, largest shift',Math.ceil(all.worst*1000),'ms');
});
