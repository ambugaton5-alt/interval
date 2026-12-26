const assert=require('node:assert/strict');
const browser=require('./pc-browser.cjs');
browser(async p=>{
  await p.waitForFunction(()=>stage.library && stage.catalogue);
  const enter=async(kind)=>{
    await p.evaluate(kind=>{
      if(stage.ex) stage.closeIdea();
      stage.go('play');
      const f=stage.band.loop({tonic:'C',scale:'major',meter:'4/4',tempo:84,bars:['I','V','vi'],title:'Three changes',style:'rock'});
      const chord=(root,bass)=>({root,q:root===9?'min':'maj',...(bass==null?{}:{bass})});
      const notes=kind==='line'?[chord(0),chord(7,11),chord(9)]:
        kind==='pedal'?[chord(0),chord(5,0),chord(7,0)]:
        kind==='same'?[chord(0),chord(0,10),chord(0,9)]:
        [chord(0),chord(7),chord(9)];
      f.sections=[{...f.sections[0],name:'Verse',bars:notes.length,chords:notes.map(x=>[x])}];
      stage.openSong({id:'test:'+kind,title:f.title,form:f,key:f.key,tempo:f.tempo});
      stage.songLines(0);
    },kind);
    await p.waitForFunction(()=>stage.ex?.id==='moves');
    return view();
  };
  function view(){
    return p.evaluate(()=>{
      const x=stage.ex, g=stage.M.idea, paper=x.drawn(g), words=k=>paper.filter(q=>q.t==='text'&&q.id?.startsWith(k)).map(q=>q.text);
      const bass=paper.filter(q=>q.t==='text'&&q.id?.startsWith('low-note'));
      const chords=paper.filter(q=>q.t==='text'&&q.id?.startsWith('chord'));
      return {bass:words('low-note'),chords:words('chord'),lines:words('string'),shapes:x.path().map(m=>m.f),
        aligned:bass.every((b,i)=>b.p[0]===chords[i]?.p[0]), links:paper.filter(q=>q.id?.startsWith('low-link')).length};
    });
  }
  const ordinary=await enter('ordinary');
  assert.deepEqual(ordinary.bass,[]);
  const line=await enter('line');
  if(process.env.PLANT==='root') line.bass[1]='G';
  assert.deepEqual(line.bass,['C','B','A'],'use the written bass, including the inversion');
  assert.deepEqual(line.chords,['C','G/B','Am']);
  assert.equal(line.lines.length,3);
  assert.deepEqual(line.shapes,ordinary.shapes);
  assert.ok(line.aligned);
  assert.equal(line.links,2);
  await browser.shots(p,'bass');
  await p.locator('[data-k=stalone]').click();
  assert.deepEqual((await view()).bass,[]);
  assert.deepEqual((await enter('pedal')).bass,['C','C','C']);
  assert.deepEqual((await enter('same')).bass,['C','B♭','A']);
  await p.evaluate(()=>{
    stage.closeIdea();
    stage.showIdea('moves',{tonic:'D',scale:'major',chords:['D','A/C#','Bm']});
  });
  assert.deepEqual((await view()).bass,['D','C♯','B']);
  console.log('Lines · C–B–A under C, G/B, Am, unchanged three grips, roots only, pedal, repeated chords, flats, sharps and Alone');
});
