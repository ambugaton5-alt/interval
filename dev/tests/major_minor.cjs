// Exercise the generated app with a fresh profile, real scores and real band clock.
const {test,before,after} = require('node:test');
const {once} = require('node:events');
const {spawn} = require('node:child_process');
const path = require('node:path');
const assert = require('node:assert/strict');
const {chromium} = require('playwright');

let server, base, browser;
before(async () => {
  server = spawn(process.execPath,['dev/tools/serve.mjs','0'],{cwd:path.resolve(__dirname,'../..'),windowsHide:true});
  base = (await once(server.stdout,'data'))[0].toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0];
  browser = await chromium.launch({channel:'chrome',args:['--mute-audio','--disable-webgl']});
});
after(async () => {await browser?.close();server?.kill()});
const key = k => '[data-k="'+k+'"]';
async function open(t, width, height, theme='light') {
  const p = await browser.newPage({serviceWorkers:'block',viewport:{width,height},hasTouch:width<600});
  const errors = [];
  p.on('pageerror',e=>errors.push(e.message));
  t.after(async()=>{await p.close();assert.deepEqual(errors,[])});
  await p.addInitScript(theme=>{
    localStorage.setItem('interval.tour.v1','done');
    localStorage.setItem('interval.prefs.v1',JSON.stringify({theme}));
    window.scores = [];
    addEventListener('ivl-notes',e=>{if(e.detail.src==='score') window.scores.push(e.detail.midis)});
  },theme);
  return p;
}
const state = p=>p.evaluate(()=>({
  id:IntervalBand.songId, songs:JSON.parse(JSON.stringify(IntervalBand.songs)), context:interval.api.context.get(),
  jam:localStorage.getItem('interval.jam.v1'),history:localStorage.getItem('interval.srs.v1')
}));
const step = p=>p.locator('.iv-study nav [aria-current=step]').first().getAttribute('data-k');
const hasRoom = p=>p.evaluate(()=>[...document.querySelectorAll('.iv-place:not([hidden]) .iv-study :is(button,a,summary)')]
  .filter(el=>el.getClientRects().length).every(el=>{const r=el.getBoundingClientRect();return r.left>=-1 && r.right<=innerWidth+1}));

test('a four-string comparison, the isolated third and real band follow the same change',async t=>{
  const p = await open(t,390,844);
  await p.goto(base+'#/jam');
  await p.waitForFunction(()=>window.IVJam?.snapshot()?.song);
  await p.evaluate(()=>{
    const j=document.querySelector('.iv-jam').__jam, song=structuredClone(j.song());
    song.title='Saved rehearsal'; song.edited=true;
    IntervalBand.saveSong(IntervalBand.songId,song);
  });
  await p.evaluate(()=>{location.hash='/practice/compare'});
  await p.waitForSelector('.iv-cmp-grip .fw-chart');
  const grips = [[53,57,60,65],[53,56,60,65]];
  assert.deepEqual(await p.locator('.iv-cmp-grip figure').evaluateAll(figs=>
    figs.map(f=>f.dataset.midis.split(',').filter(Boolean).map(Number))),grips);
  await p.click(key('cmp-both'));
  await p.waitForFunction(()=>scores.length===2);
  assert.deepEqual(await p.evaluate(()=>scores),grips);
  await p.click(key('cmp-practice'));
  await p.click(key('study-repeat'));
  await p.click(key('study-line'));
  await p.waitForFunction(()=>scores.length===5);
  assert.deepEqual(await p.evaluate(()=>scores.slice(2)),[[57],[56],[55]]);
  const original=await state(p);
  await p.click(key('study-band'));
  await p.waitForSelector('.is-band');
  const enabled = key('study-next');
  const cue = p.locator('.is-band [data-next]');
  assert.equal(await p.locator(enabled+'[aria-pressed=true]').count(),1);
  assert.equal(await cue.count(),0);
  await p.click(enabled);
  assert.equal(await p.getAttribute(enabled,'aria-pressed'),'false');
  await p.click(enabled);
  assert.equal(await p.evaluate(()=>IntervalBand.playing),false);
  assert.ok(await hasRoom(p));
  await p.click(key('jam-play'));
  await p.waitForFunction(()=>IntervalBand.previewing==='handoff');
  assert.deepEqual(await p.evaluate(()=>{
    const s=IntervalBand.current().song;
    return [s.title,s.style,s.tempo,s.meter,s.sections[0].chords.map(c=>c[0].root),s.sections[0].chords.map(c=>c[0].q)];
  }),['Major to minor','neosoul',76,'4/4',[0,9,5,5],['maj','min','maj','min']]);
  await p.waitForFunction(()=>IntervalBand.position()?.bar===2 &&
    document.querySelector('.is-band .is-track .active')?.textContent==='F' &&
    document.querySelector('.is-band .is-count .active'));
  assert.deepEqual(await p.locator('.is-band [data-chord]').evaluateAll(els=>els.map(el=>el.dataset.chord)),['F','Fm']);
  for (const [bar, name, midi, fret] of [[2,'A♭',56,1],[3,'G',55,0]]) {
    await p.waitForFunction(bar=>IntervalBand.position()?.bar===bar &&
      IntervalBand.position().beat===3 && document.querySelector('.is-band [data-next]'),bar,{timeout:5000});
    assert.deepEqual(await cue.evaluateAll(nodes=>nodes.map(n=>[
      n.dataset.next,+n.dataset.midi,+n.dataset.string,+n.dataset.fret,
      n.getBoundingClientRect().bottom<=document.querySelector('.iv-dock.is-jam').getBoundingClientRect().top
    ])),[[name,midi,3,fret,true]]);
    if(bar===2) await p.waitForFunction(()=>document.querySelector('.is-band [data-current]')?.dataset.current==='A♭' &&
      !document.querySelector('.is-band [data-next]'));
  }
  assert.equal(await p.innerText(key('jam-play')),'Stop');
  assert.ok((await p.locator(key('jam-play')).boundingBox()).height>=52);
  await p.click(key('jam-play'));
  await p.waitForFunction(()=>!IntervalBand.playing);
  assert.equal(await cue.count(),0);
  await p.click(key('jam-play'));
  await p.click(key('jam-return'));
  await p.waitForSelector(key('study-band'));
  assert.equal(await step(p),'study-repeat');
  assert.equal(await p.evaluate(()=>IntervalBand.playing),false);
  assert.deepEqual(await state(p),original);
  await p.goForward();
  await p.waitForSelector('.is-band');
  assert.equal(await p.evaluate(()=>IntervalBand.playing),false);
  await p.click(key('jam-return'));
  await p.waitForSelector(key('study-band'));
  assert.equal(await step(p),'study-repeat');
});

test('Hear line follows the moving string on each instrument, including the doubled ukulele A',async t=>{
  const p = await open(t,412,749);
  await p.goto(base+'#/practice/major-minor?step=improvise');
  await p.waitForSelector(key('study-line'));
  const line = async pitches=>{
    await p.evaluate(()=>{window.scores=[]});
    await p.tap(key('study-line'));
    await p.waitForFunction(()=>scores.length===3);
    assert.deepEqual(await p.evaluate(()=>scores),pitches.map(n=>[n]));
  };
  const set = (instrument,tuning,capo=0)=>p.evaluate(c=>{interval.api.context.set(c)}, {instrument,tuning,capo});
  for (const [instrument,tuning,string,g] of [
    ['bass','bassStandard',1,43],['banjo','banjoOpenG',3,55],
    ['ukulele','ukuleleLowG',4,55],['ukulele','ukuleleHighG',4,67]
  ]) {
    await set(instrument,tuning);
    const grips=await p.locator('.iv-study .is-chord').evaluateAll(els=>els.map(el=>el.dataset.midis.split(',').map(Number)));
    assert.deepEqual(grips.map(row=>row.at(-string)),[g+2,g+1]);
    assert.equal(await p.innerText('.iv-study .is-voice > small'),'String '+string);
    assert.deepEqual(await p.locator('.iv-study .is-voice button small').allTextContents(),['Fret 2','Fret 1','Open']);
    assert.equal(await p.getAttribute(key('note-1'),'aria-label'),'Hear A flat, string '+string+', fret 1');
    assert.match(await p.innerText('.iv-study .is-tip'),/^Play the line/);
    assert.ok(await hasRoom(p));
    await line([g+2,g+1,g]);
  }
  await p.tap(key('study-band'));
  await p.waitForSelector('.is-band');
  assert.match(await p.innerText('.is-band .is-tip'),/^Play the line/);
  await p.tap(key('jam-return'));
  await p.tap(key('study-transfer'));
  await p.tap(key('ending-major'));
  await line([69,69,67]);
  await p.tap(key('ending-minor'));
  await line([69,68,67]);
  await set('guitar','standard',2);
  await p.tap(key('study-repeat'));
  await line([69,68,67]);
  await set('guitar','standard');
  await line([57,56,55]);
});

test('Practice and Home reach both endings, saving in Jam preserves the original',async t=>{
  const p = await open(t,1366,768,'dark');
  await p.goto(base+'#/stand');
  await p.click(key('nav-practice'));
  await p.click(key('study-transfer'));
  await p.click(key('ending-major'));
  await p.click(key('study-band'));
  await p.waitForSelector('.is-band');
  assert.equal(await p.innerText('.is-band h1'),'Clear Morning');
  assert.deepEqual(await p.locator('.is-band .is-track span').allTextContents(),['C','G','Am','F']);
  const original = await state(p);
  await p.click(key('jam-return'));
  await p.click(key('ending-minor'));
  await p.reload();
  await p.waitForSelector(key('ending-minor')+'[aria-current]');
  await p.click(key('study-band'));
  await p.waitForSelector('.is-band');
  assert.deepEqual(await p.locator('.is-band .is-track span').allTextContents(),['C','G','Am','Fm']);
  await p.click(key('study-open-jam'));
  await p.waitForSelector(key('jam-keep'));
  await p.click(key('jam-keep'));
  await p.waitForSelector('.is-band',{state:'detached'});
  const now=await state(p);
  assert.notEqual(now.id,original.id);
  assert.equal(now.songs[now.id].tempo,92);
  assert.equal(now.songs[now.id].title,'Clear Morning · Minor ending');
  for (const [id,song] of Object.entries(original.songs)) assert.deepEqual(now.songs[id],song);
});

test('a delayed fetch cannot reopen a departed session or take playback',async t=>{
  const p = await open(t,320,600);
  let release;
  const gate = new Promise(ok=>{release=ok});
  await p.route('**/practice-session.js*',async r=>{await gate;await r.continue()});
  await p.goto(base+'#/stand');
  const request=p.waitForRequest('**/practice-session.js*');
  await p.click(key('nav-practice'));
  await request;
  await p.evaluate(()=>{location.hash='/stand'});
  await p.waitForSelector('.iv-sth-string');
  release();
  await p.waitForFunction(()=>window.IVStudy);
  assert.equal(await p.locator('.iv-study').count(),0);
  await p.click(key('nav-practice'));
  await p.click(key('study-improvise'));
  await p.waitForSelector(key('study-improvise')+'[aria-current]');
  assert.ok(await hasRoom(p));
  assert.equal(await p.evaluate(()=>interval.snapshot().owner),null);
});
