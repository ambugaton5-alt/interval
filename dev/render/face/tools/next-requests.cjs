// Keep two quick edits, and preserve their new value if the player switches bands.
const assert=require('node:assert/strict');
const browser=require('./pc-browser.cjs');
browser(async p=>{
  await p.waitForFunction(()=>stage.library&&stage.catalogue);
  await p.evaluate(()=>{
    stage.go('play');
    stage.over.begin('C','major','rock');
    stage.halt();
    stage.reform({...stage.song.form,text:'| C | F | G | C |',bpm:60,soloist:'trade',blocks:1,loop:true,tune:false});
    stage.ui.count=false;
    stage.start(0);
  });
  await p.waitForFunction(()=>stage.band.ours.raw()?.position()?.chord==='C',null,{timeout:50000});
  const ask=async(name)=>p.getByRole('option',{name,exact:true}).first().click({timeout:4500});
  await p.keyboard.press('k');
  await ask('D');
  const minor=await p.evaluate(()=>stage.model.controls(stage.state).find(c=>c.id==='scale').items.find(i=>i.set.scale==='minor').name);
  await ask(minor);
  const target=await p.evaluate(()=>stage.over.home(stage.song.form));
  assert.deepEqual(target,{tonic:'D',scale:'minor'});
  await p.keyboard.press('Escape');
  const pending=p.locator('[data-k=pending-change]');
  assert.match(await pending.innerText({timeout:2000}),/D minor/i);
  assert.equal(await p.evaluate(()=>stage.state.tonic),'C');
  await browser.shots(p,'queued');
  await p.evaluate(()=>stage.halt());
  assert.deepEqual(await p.evaluate(()=>[stage.state.tonic,stage.state.scale]),['D','minor']);
  await p.evaluate(()=>{
    stage.openSong(stage.list.find(t=>t.id==='v2:four-chords-g'));
    stage.change({tempo:92});
    return stage.loopBars(0,1,{a:0,z:7});
  });
  await p.waitForFunction(()=>stage.band.playing()&&!stage.band.isNew() && stage.band.raw().clock.position()?.mark);
  // Following the second chord used to send its old speed back to the band.
  await p.evaluate(()=>stage.change({tempo:120}));
  await p.waitForFunction(()=>stage.state.pos===1);
  assert.equal(await p.evaluate(()=>stage.state.tempo),92);
  assert.match(await pending.innerText({timeout:1500}),/120 bpm/);
  await p.waitForFunction(()=>{
    const position=stage.band.raw().clock.position();
    return position && Math.round(60/position.arr.secPerBeat)===120 && stage.state.tempo===120;
  },null,{timeout:12000});
  assert.equal(await pending.count(),0);
  await p.evaluate(()=>{
    stage.open({id:'players'});
    stage.change({tempo:140});
    document.querySelector('[data-k=newband]').click();
  });
  await p.waitForFunction(()=>stage.band.isNew()&&stage.band.playing()&&stage.band.raw().position()?.seg.bpm===140);
  assert.equal(await p.locator('#feet b.num').innerText(),'140');
  assert.equal(await pending.count(),0);
  console.log('Requests · D then minor, stop before landing, follow a chord while waiting for 120 and change bands with 140 pending');
});
