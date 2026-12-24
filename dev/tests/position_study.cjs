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
  },theme);
  return p;
}
const start='#/library/practice?step=position';
const go=(p,k)=>p.locator(key(k)+':visible').click();
const dots=p=>p.locator('.is-five-grid:visible b').evaluateAll(nodes=>nodes.map(n=>[+n.dataset.string,+n.dataset.fret,+n.dataset.midi]));
const choice=(p,k)=>p.locator(key('five-'+k)+':visible').getAttribute('aria-pressed');

test('One scale stays put, the F line plays in printed order, and a chosen window survives Back',async t=>{
  const p=await open(t,390,844);
  await p.addInitScript(()=>{
    window.played=[];
    addEventListener('ivl-notes',e=>{if(e.detail.src==='score') played.push(...e.detail.midis)});
  });
  await p.goto(base+'#/library/practice?step=repeat');
  await go(p,'study-position');
  assert.equal(await choice(p,'fixed'),'true');
  const initial=await dots(p);
  assert.deepEqual(initial,[[2,5,64],[2,8,67],[3,5,60],[3,7,62],[3,9,64],[4,5,55],[4,7,57]]);
  await go(p,'five-bar-2');
  assert.deepEqual(await dots(p),initial);
  await go(p,'five-shift');
  assert.deepEqual(await dots(p),[[2,6,65],[2,8,67],[3,5,60],[3,7,62],[4,5,55],[4,7,57]]);
  await go(p,'five-line');
  assert.deepEqual(await dots(p),[[2,6,65],[3,5,60],[4,7,57]]);
  await go(p,'five-hear');
  await p.waitForFunction(()=>played.length===3);
  assert.deepEqual(await p.evaluate(()=>played),[57,60,65]);
  await go(p,'five-higher');
  await go(p,'five-up');
  await go(p,'study-jam');
  await p.waitForSelector('.is-band');
  assert.equal(await choice(p,'line'),'true');
  const range=async()=>p.locator('.is-five-window:visible > div > span').allTextContents();
  assert.deepEqual(await range(),['Frets 6–10','Strings 3–1']);
  await go(p,'five-shift');
  await go(p,'jam-return');
  await p.waitForSelector(key('study-jam'));
  assert.equal(await choice(p,'shift'),'true');
  assert.equal(await choice(p,'bar-2'),'true');
  assert.deepEqual(await range(),['Frets 6–10','Strings 3–1']);
  assert.equal(await p.evaluate(()=>IntervalBand.playing),false);
});

test('Shift scales opens where a note moves, points at it and says which way it went',async t=>{
  const p=await open(t,1366,768);
  await p.goto(base+start);
  await p.waitForSelector('.is-five-grid b');
  const same=await dots(p);
  const seen=()=>p.evaluate(()=>[document.querySelector('.is-form .active').textContent,
    [...document.querySelectorAll('.is-five-grid .is-moved')].map(e=>e.textContent),document.querySelectorAll('.is-five-grid .is-gone').length,
    document.querySelector('.is-tip').textContent]);
  await go(p,'five-shift');
  assert.notDeepEqual(await dots(p),same);
  assert.deepEqual(await seen(),['F',['F'],2,'F and Dm share this scale. E moves up one fret to F and the other four stay. Find F on string 2, fret 6.']);
  // E sat at frets 5 and 9. Those two places are tinted.
  assert.match(p.url(),/lens=shift&bar=2/);
  await go(p,'five-bar-4');
  assert.deepEqual(await seen(),['G',['B'],1,'G and Em share this scale. C moves down one fret to B and the other four stay. Find B on string 4, fret 9.']);
  await go(p,'five-bar-0');
  assert.deepEqual(await dots(p),same);
  assert.deepEqual((await seen()).slice(1,3),[[],0]);
});

test('One loop, one clock. A view change leaves the band and saved original untouched',async t=>{
  const p=await open(t,390,844,'dark');
  await p.goto(base+start);
  await go(p,'study-jam');
  await p.waitForFunction(()=>IntervalBand.songs[IntervalBand.songId]?.preset==='start');
  const songs=()=>p.evaluate(()=>JSON.stringify(IntervalBand.songs));
  const before=await songs();
  await go(p,'jam-play');
  await p.waitForFunction(()=>IntervalBand.position()?.bar===0 && IntervalBand.position()?.mark?.response);
  const fixed=await dots(p);
  await p.evaluate(()=>{window.arranged=IntervalBand.soundingMarks()[0]});
  await go(p,'five-line');
  const ring=p.locator('.is-band .is-five-grid [data-next]');
  await ring.waitFor({timeout:7000});
  assert.equal(await ring.count(),1);
  assert.equal(await ring.getAttribute('data-next'),'A');
  assert.equal(await p.evaluate(()=>IntervalBand.position().beat),3);
  await p.waitForFunction(()=>IntervalBand.position()?.bar===1);
  await go(p,'five-fixed');
  assert.deepEqual(await dots(p),fixed);
  await go(p,'five-hide');
  assert.deepEqual(await dots(p),[]);
  await go(p,'five-hide');
  await p.waitForFunction(()=>IntervalBand.position()?.bar===2);
  assert.deepEqual(await dots(p),fixed);
  await go(p,'five-shift');
  assert.equal(await p.locator('.is-band .is-root').textContent(),'F');
  assert.deepEqual(await p.evaluate(()=>[arranged===IntervalBand.soundingMarks()[0],IntervalBand.position().mark.response.guide,
    IntervalBand.soundingMarks().map(m=>IntervalBand.romanOf(m.chord)).join(' ')]),[true,false,'I vi IV ii V iii']);
  await go(p,'jam-play');
  assert.equal(await ring.count(),0);
  assert.equal(await songs(),before);
  await go(p,'jam-discard');
  await p.waitForSelector('.is-band',{state:'detached'});
  assert.equal(await songs(),before);
});

test('Kept songs use the chosen contacts, respect position steps and store no lens in the song',async t=>{
  const p=await open(t,390,844);
  await p.goto(base+start);
  await go(p,'five-shift');
  await go(p,'study-jam');
  await go(p,'jam-keep');
  await p.waitForSelector('.is-band',{state:'detached'});
  await go(p,'jam-play');
  await p.waitForFunction(()=>IntervalBand.position()?.bar===2);
  await p.waitForSelector('.iv-jam-neck [data-id="4:6"]');
  const read=()=>p.evaluate(()=>{
    const j=document.querySelector('.iv-jam').__jam;
    return [j.position().lo,j.board.scene.notes.map(n=>n.id).sort(),j.song().sections[0].bars,
      Object.keys(j.song().jamResponse).sort(),j.song().jamResponse.choice.guide];
  });
  assert.deepEqual(await read(),[5,['2:5','2:7','3:5','3:7','4:6','4:8'],6,['choice','study','v'],false]);
  await go(p,'jam-play');
  await go(p,'jg-next');
  assert.equal((await read())[0],7);
  await p.reload();
  await p.waitForFunction(()=>window.IVJam?.snapshot()?.song);
  assert.equal(await p.evaluate(()=>IntervalBand.playing),false);
  assert.equal(await p.evaluate(()=>document.querySelector('.iv-jam').__jam.song().sections[0].bars),6);
});

test('Short landscape, left-handed crop, re-entrant ukulele and night paper',async t=>{
  const p=await open(t,320,600,'dark');
  await p.goto(base+start);
  await p.waitForSelector(key('five-fixed'));
  await p.evaluate(()=>interval.api.context.set({hand:'left',instrument:'ukulele',tuning:'ukuleleHighG',capo:2}));
  await p.waitForFunction(()=>document.querySelector('.is-five-grid .is-fret')?.textContent==='9');
  assert.ok(await p.evaluate(()=>[...document.querySelectorAll('.is-five-grid b')].every(n=>{
    const inst=IntervalInstruments.current(interval.api.context.get());
    return inst.pitch(inst.strings-n.dataset.string,+n.dataset.fret)===+n.dataset.midi;
  })));
  await go(p,'study-jam');
  for(const [width,height] of [[320,600],[808,325],[1366,768]]){
    await p.setViewportSize({width,height});
    await p.waitForTimeout(350);
    assert.ok(await p.evaluate(()=>{
      const box=document.querySelector('.is-band .is-foot').getBoundingClientRect();
      const dock=document.querySelector('.iv-dock.is-jam').getBoundingClientRect();
      const keep=document.querySelector('[data-k="jam-keep"]').getBoundingClientRect();
      return box.left>=0 && box.right<=innerWidth+1 && box.bottom<=dock.top+1 &&
        (innerHeight>350 || keep.bottom<=dock.top);
    }),'beat and hide control fit at '+width);
  }
});
