// Only disposable localStorage. Exercise a real download and a restore in an empty profile.
const assert=require('node:assert/strict');
const browser=require('./pc-browser.cjs');
const {readFile}=require('node:fs/promises');
browser(async (p,ready)=>{
  const song={v:1,title:'Studio draft',meter:'4/4',key:{tonic:'C',mode:'major'},tempo:110,
    style:'pop',band:{drums:{on:true}},sections:[{id:'s',name:'Verse',bars:3,chords:[
      [{root:0,q:'maj'}],[{root:2,q:'min',bass:5},{root:5,q:'maj'}],[{root:7,q:'maj'}]
    ]}],extra:{retain:[true,32]}};
  const legacy=JSON.stringify({songs:{seed:song}},null,2);
  const origin=new URL(p.url()).origin;
  const oldBytes=async()=> (await p.context().storageState()).origins.find(o=>o.origin===origin).localStorage.find(x=>x.name==='interval.band.v1')?.value;
  await p.addInitScript(value=>localStorage.setItem('interval.band.v1',value),legacy);
  await p.goto(p.url()+'&song=my:seed');
  await ready();await p.waitForFunction(()=>stage.song?.id==='my:seed');
  const panel=async(id,page=p)=>page.evaluate(id=>{stage.go('play');stage.ui.shelf='songs';stage.open({id});},id);
  const click=(k,page=p)=>page.locator('[data-k="'+k+'"]').click({timeout:7000});
  const location=()=>p.locator('[data-k=song-location]').allInnerTexts().then(a=>a.join(' '));
  await panel('songs');
  assert.match(await location(),/old app.*read.only/is);
  assert.match(await p.locator('#panel .shelves').innerText(),/old app.*read.only/is);
  await browser.shots(p,'old-song');
  await p.evaluate(()=>{
    const f=structuredClone(stage.whole());
    f.sections[0].chords[0][0].root=5;
    stage.reform(f);
  });
  await panel('songs');
  assert.match(await location(),/draft/i);
  assert.equal(await oldBytes(),legacy);
  await click('copy');
  await p.waitForFunction(()=>stage.song.id.startsWith('me:'));
  await panel('songs');
  assert.match(await location(),/this browser/i);
  assert.match(await location(),/Yours/);
  await browser.shots(p,'copy');
  await panel('settings');
  const [file]=await Promise.all([p.waitForEvent('download'),click('backup')]);
  const buffer=await readFile(await file.path());
  const saved=JSON.parse(buffer).data.mine[0].form;
  assert.equal(saved.sections[0].chords[0][0].root,5);
  assert.deepEqual(saved.extra,song.extra);
  const observed=await oldBytes();
  assert.equal(process.env.PLANT==='overwrite' ? observed.replace('Studio draft','Overwritten') : observed,legacy,'old library changed');
  const fresh=await p.context().browser().newContext({viewport:{width:1720,height:900}});
  try {
    const other=await fresh.newPage();
    await other.goto(p.url().split('&song=')[0]);
    await other.waitForFunction(()=>window.stage?.band.ready() && stage.list?.length);
    await panel('settings',other);
    const [chooser]=await Promise.all([other.waitForEvent('filechooser'),click('restore',other)]);
    await chooser.setFiles({name:'roundtrip.json',mimeType:'application/json',buffer});
    await other.waitForFunction(()=>JSON.parse(localStorage.getItem('interval-stage'))?.mine?.length);
    await other.reload(); await other.waitForFunction(()=>window.stage?.band.ready() && stage.list?.length);
    await panel('songs',other);
    await other.locator('#panel .shelves button').filter({hasText:'Studio draft'}).first().click({timeout:7000});
    assert.deepEqual(await other.evaluate(()=>stage.song.raw.form),saved);
    assert.equal(await other.evaluate(()=>localStorage.getItem('interval.band.v1')),null);
  } finally {await fresh.close()}
  await p.evaluate(()=>{stage.ui.shelf='new';stage.open({id:'songs'})});
  assert.match(await location(),/this browser/i);
  await p.locator('textarea[aria-label=Chords]').fill('C F G C');
  await p.locator('input[aria-label=Name]').fill('Kitchen');
  await click('begin');
  await p.waitForFunction(()=>stage.song?.title==='Kitchen');
  assert.equal(await oldBytes(),legacy);
  assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('interval-stage')).mine[0].form.title),'Kitchen');
  console.log('Songs · old bytes unchanged, local draft, copy, file recovery in a clean browser and a new song');
});
