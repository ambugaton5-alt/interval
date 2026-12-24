// Play with band stays in Practice. Real page, real arrangements and the real band clock.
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
const quick = '#/library/practice?step=shuffle&part=music&tempo=114';
const label = p => p.innerText('.iv-place:not([hidden]) '+key('study-band'));
const studies = {quick,minor:'#/library/practice?step=repeat',five:'#/library/practice?step=position&lens=line'};
async function open(t, width=1366, height=768, theme='light') {
  const p = await browser.newPage({serviceWorkers:'block',viewport:{width,height},hasTouch:width<600});
  p.setDefaultTimeout(35000);
  const errors = [];
  p.on('pageerror',e=>errors.push(e.message));
  t.after(async()=>{await p.close();assert.deepEqual(errors,[])});
  await p.addInitScript(theme=>{
    if (localStorage.getItem('interval.tour.v1')) return;
    localStorage.setItem('interval.tour.v1','done');
    localStorage.setItem('interval.prefs.v1',JSON.stringify({theme}));
  },theme);
  return p;
}
// Give the player a song of their own first, so an untouched one can be proved.
async function own(p) {
  await p.goto(base+'#/jam');
  await p.waitForFunction(()=>window.IVJam?.snapshot()?.song && IntervalBand.songs[IntervalBand.songId]);
}
const state = p => p.evaluate(()=>JSON.stringify([IntervalBand.songId,IntervalBand.songs,interval.api.context.get(),
  localStorage.getItem('interval.jam.v1'),localStorage.getItem('interval.band.v1')]));
const silent = p => p.evaluate(()=>[!!IntervalBand.playing,IntervalBand.previewing||null,interval.audio.current()?.playing||false]);
const at = (p,bar,beat) => p.waitForFunction(([bar,beat])=>{
  const pos=IntervalBand.position();
  return IntervalBand.previewing==='practice' && pos?.bar===bar && pos.beat===beat;
},[bar,beat]);
const read = p => p.evaluate(()=>{
  const text=s=>[...document.querySelectorAll('.is-live '+s)].map(e=>e.textContent);
  return {names:text('.is-bar>div>strong'),labels:text('.is-bar small'),active:text('.is-form .active'),out:text('.is-form .is-out'),
    call:[...document.querySelectorAll('.is-live .is-bar')].map(b=>[...b.querySelectorAll('.is-beats>div')].map(d=>d.querySelector('strong')?.textContent||''))};
});

test('one press plays Quick change in place, with the right chord, call and neck, and leaves the song alone',async t=>{
  const p = await open(t);
  await own(p);
  await p.goto(base+quick);
  await p.waitForSelector(key('study-band'));
  const before = await state(p);
  await p.click(key('study-band'));
  await p.waitForFunction(()=>IntervalBand.position()?.counting && document.querySelector('.is-bar small')?.textContent==='Count-in');
  assert.equal(await p.evaluate(()=>location.hash),quick);
  // One key starts and stops it, in the same place.
  assert.equal(await label(p),'Stop');
  assert.equal(await p.evaluate(()=>document.activeElement.dataset.k),'study-band');
  await at(p,0,1);
  assert.deepEqual(await read(p),{names:['A7','D7'],labels:['Now','Next'],active:['A7'],out:[],call:[['A','C','A',''],['','','','']]});
  const neck = () => p.locator('.is-live .is-five-grid b:not(.is-quiet)').evaluateAll(els=>els.map(e=>[+e.dataset.string,+e.dataset.fret,e.textContent,e.className]));
  assert.deepEqual(await neck(),[[1,5,'A','is-root is-home is-held'],[1,8,'C','is-scale is-held']]);
  // The next call starts on A, so its place is ringed on the last open beat.
  await at(p,1,3);
  await p.waitForFunction(()=>document.querySelector('.is-live [data-next]'));
  assert.deepEqual(await p.locator('.is-live [data-next]').evaluateAll(els=>els.map(e=>[e.dataset.next,e.dataset.string,e.dataset.fret])),[['A','1','5']]);
  assert.deepEqual(await p.locator('.is-live .is-five-grid .is-root').allTextContents(),['D','D']);
  assert.ok((await p.locator('.is-live .is-five-grid .is-home').allTextContents()).every(n=>n==='A'));
  for (const [bar,now,next] of [[4,'D7','D7'],[8,'E7','D7']]) {
    await at(p,bar,1);
    const seen = await read(p);
    assert.deepEqual([seen.names,seen.active],[[now,next],[now]]);
    // A7 and D7 hold the A that opens the call. E7 does not.
    assert.equal(seen.call[0].join(''),now==='D7'?'ACA':'');
  }
  assert.deepEqual(await p.evaluate(()=>[location.hash,IntervalBand.transport.opts.response?.duet,
    IntervalBand.position().mark.response.mode,IntervalBand.current().song.sections.length]),[quick,false,'responsive',1]);
  await p.click(key('study-band'));
  assert.deepEqual(await silent(p),[false,null,false]);
  assert.equal(await p.evaluate(()=>document.activeElement.dataset.k),'study-band');
  assert.equal(await p.locator('.is-live').count(),0);
  assert.equal(await label(p),'Play with band');
  assert.equal(await state(p),before);
});

test('Stop, Escape and a start that fails all put the study back with its key and its notes',async t=>{
  const p = await open(t);
  for (const [name,href] of Object.entries(studies)) for (const way of ['Stop','Escape','fail']) {
    await p.goto(base+href);
    await p.waitForSelector(name==='quick' ? '.is-chart strong' : '.is-five-grid b');
    const rest = () => p.locator('.is-sheet').innerText();
    const was = await rest();
    if (way==='fail') await p.evaluate(()=>{window.load=IntervalBand.previewTrack;IntervalBand.previewTrack=async()=>false});
    await p.click(key('study-band'));
    if (way==='fail') {
      await p.getByText('The band couldn’t load').last().waitFor();
      await p.evaluate(()=>{IntervalBand.previewTrack=load});
    } else {
      await p.waitForFunction(()=>IntervalBand.position()?.counting && document.querySelector('.is-live'));
      // Hiding the notes is for that take. The page comes back with them.
      if (name==='five') await p.click(key('five-hide'));
      if (way==='Stop') await p.click(key('study-band'));
      else await p.keyboard.press('Escape');
    }
    await p.waitForFunction(()=>!document.querySelector('.is-live'));
    assert.equal(await label(p),'Play with band',name+' '+way);
    assert.equal(await rest(),was,name+' '+way);
    if (name==='five') {
      assert.ok(await p.locator('.is-five-grid b').count()>2,way);
      assert.ok(await p.isEnabled(key('five-hear')),way);
    }
  }
});

test('Major to minor moves one finger, Five frets prints its line, and both leave everything else alone',async t=>{
  const p = await open(t,412,749,'dark');
  await own(p);
  const before = await state(p);
  await p.goto(base+studies.minor);
  await p.tap(key('study-band'));
  await at(p,2,3);
  await p.waitForFunction(()=>document.querySelector('.is-live [data-next]'));
  const next = () => p.locator('.is-live [data-next]').evaluateAll(els=>els.map(e=>[e.dataset.next,e.dataset.string,e.dataset.fret]));
  assert.deepEqual(await next(),[['A♭','3','1']]);
  assert.deepEqual((await read(p)).call,[['A','','',''],['A♭','','','']]);
  assert.equal(await p.evaluate(()=>IntervalBand.position().mark.response.guide),true);
  // The next note keeps its own hexagon inside the ring, and the note under your finger leads the chord.
  assert.match(await p.getAttribute('.is-live [data-next]','class'),/is-moved/);
  assert.deepEqual(await p.locator('.is-live .is-five-grid b:not(.is-quiet,[data-next])').evaluateAll(els=>els.map(e=>[e.textContent,e.className])),[['A','is-tone is-held is-moved']]);
  // Escape is the transport's Stop. It puts the same study back.
  await p.keyboard.press('Escape');
  await p.waitForSelector(key('study-band'));
  assert.deepEqual(await silent(p),[false,null,false]);
  await p.goto(base+studies.five);
  await p.tap(key('study-band'));
  await at(p,1,1);
  assert.deepEqual((await read(p)).call[0],['A','C','E','']);
  await p.tap(key('five-shift'));
  assert.deepEqual((await read(p)).call[0],['','','','']);
  await p.tap(key('five-higher'));
  assert.equal(await p.evaluate(()=>IntervalBand.playing),true);
  await p.tap(key('study-band'));
  assert.equal(await p.innerText('.is-five-window > div:first-child > span'),'Frets 6–10');
  assert.equal(await p.getAttribute(key('five-shift'),'aria-pressed'),'true');
  assert.equal(await state(p),before);
});

test('Band drops out leaves truly empty bars, says so first, keeps the beat moving and comes back on one',async t=>{
  for (const [name,href] of Object.entries(studies)) {
    const p = await open(t);
    await p.goto(base+href);
    await p.click(key('study-band'));
    await p.waitForSelector('.is-live');
    await p.evaluate(()=>{
      window.volumes=[];
      const T=IntervalBand.transport, post=T.post.bind(T);
      T.post=m=>{if(m.mix) volumes.push(m.mix.click.vol);return post(m)};
    });
    await p.click(key('study-out:out'));
    assert.equal(await p.getAttribute(key('study-out:out'),'aria-checked'),'true');
    await at(p,0,0);
    // The count is heard. The click written into the empty bars is not.
    assert.deepEqual(await p.evaluate(()=>[volumes.at(-2)>0,volumes.at(-1)]),[true,0]);
    if (name==='minor') {
      await at(p,3,2);
      let seen = await read(p);
      assert.deepEqual([seen.labels,seen.out],[['Now','Next · band out'],[]]);
      await at(p,0,2);
      seen = await read(p);
      assert.deepEqual([seen.names,seen.labels,seen.out],[['C','Am'],['Now · band out','Next · band out'],['C','Am']]);
      assert.equal(await p.locator('.is-bar.is-out .active').innerText(),'3');
      await at(p,1,1);
      assert.deepEqual((await read(p)).labels,['Now · band out','Next · band back']);
      await at(p,2,0);
      assert.deepEqual((await read(p)).labels,['Now','Next']);
    }
    // Every pass is a new performance. Check four of them, attack by attack.
    const rows = await p.evaluate(gap=>{
      const T=IntervalBand.transport, rows=[];
      for (let cycle=0;cycle<4;cycle++) {
        T.cycle=cycle;
        T.build(T.song);
        const a=T.arr, start=a.countIn||0, count=a.marks.length;
        const hits=Array.from({length:count},()=>[]);
        for (const e of a.events) {
          if (!['pluck','on','hit'].includes(e.k)) continue;
          // A rolled chord may lead the barline it belongs to by a hair, so the return is counted
          // with the bar it opens. A silent bar is measured from its own barline.
          const x=e.t-start, bar=Math.floor((x+.05)/a.barSec);
          const rest=(cycle*count+bar)%(gap[0]+gap[1])>=gap[0];
          if (hits[bar] && !(rest && x<bar*a.barSec-1e-6)) hits[bar].push(x/a.secPerBeat-bar*4);
        }
        hits.forEach((list,bar)=>rows.push([(cycle*count+bar)%(gap[0]+gap[1])>=gap[0],list.length,Math.min(...list)]));
      }
      return rows;
    },name==='five'?[6,2]:[4,2]);
    const empty=rows.filter(r=>r[0]), full=rows.filter(r=>!r[0]);
    assert.ok(empty.length>=4,name);
    assert.deepEqual(empty.map(r=>r[1]),empty.map(()=>0),name+' leaves its bars empty');
    assert.ok(full.every(r=>r[1]>4),name+' plays the others');
    rows.forEach((r,i)=>{if(i && rows[i-1][0] && !r[0]) assert.ok(r[2]<.1,name+' returns on beat one')});
    await p.click(key('study-band'));
    await p.click(key('study-band'));
    await p.click(key('study-out:in'));
    await at(p,0,1);
    assert.deepEqual((await read(p)).out,[]);
    assert.equal(await p.evaluate(()=>!!IntervalBand.current().song.practice?.gaps),false);
  }
});

test('Cancel, Back and leaving during a slow start all end in silence',async t=>{
  const p = await open(t);
  await own(p);
  const before = await state(p);
  await p.goto(base+'#/library');
  for (const [name,href] of Object.entries(studies)) for (const way of ['cancel','back','leave']) {
    await p.evaluate(h=>{location.hash=h},href.slice(1));
    await p.waitForSelector(key('study-band'));
    await p.evaluate(()=>{
      const T=IntervalBand.transport;
      window.realPlay ||= T.play;
      window.resumed=null;
      T.play=async function(song,opts){await new Promise(ok=>{window.resumed=ok});return opts.alive() && window.realPlay.call(T,song,opts)};
    });
    await p.click(key('study-band'));
    await p.waitForFunction(()=>window.resumed);
    assert.equal(await label(p),'Cancel');
    if (way==='cancel') await p.click(key('study-band'));
    if (way==='back') await p.goBack();
    if (way==='leave') await p.evaluate(()=>{location.hash='/fretboard'});
    await p.waitForFunction(()=>!document.querySelector('.iv-place:not([hidden]) .is-live'));
    await p.evaluate(async()=>{resumed();await new Promise(r=>setTimeout(r,250))});
    assert.deepEqual(await silent(p),[false,null,false],name+' '+way);
    await p.evaluate(()=>{IntervalBand.transport.play=window.realPlay});
    if (way!=='back') await p.evaluate(()=>{location.hash='/library'});
  }
  // Once it is sounding, Back and a new address stop it as well.
  for (const way of ['back','leave']) {
    await p.evaluate(h=>{location.hash=h},studies.minor.slice(1));
    await p.click(key('study-band'));
    await p.waitForFunction(()=>IntervalBand.position()?.counting);
    if (way==='back') await p.goBack();
    else await p.evaluate(()=>{location.hash='/library/practice?step=improvise'});
    await p.waitForFunction(()=>!document.querySelector('.is-live'));
    assert.deepEqual(await silent(p),[false,null,false],way);
    if (way==='leave') assert.equal(await label(p),'Play with band');
  }
  assert.equal(await state(p),before);
});

test('chords, neck, choice and Stop share one screen, and the notes are right on other instruments',async t=>{
  for (const [width,height,theme] of [[412,749,'light'],[808,325,'dark'],[1366,768,'dark'],[3440,1360,'light']]) {
    const p = await open(t,width,height,theme);
    for (const [name,href] of Object.entries(studies)) {
      await p.goto(base+href);
      await p.click(key('study-band'));
      await p.waitForFunction(()=>IntervalBand.position()?.counting && document.querySelector('.iv-dock:not([hidden])'));
      const missed = await p.evaluate(()=>{
        const dock=document.querySelector('.iv-dock').getBoundingClientRect();
        const main=document.getElementById('iv-main').getBoundingClientRect();
        // On its side the phone uses the transport's own Stop.
        const parts=['.is-form','.is-now','.is-five-grid',...innerHeight>520?['[data-k=study-band]','.is-choice']:[]];
        return [document.documentElement.scrollWidth>document.documentElement.clientWidth && 'wide',!document.querySelector('.iv-dock [data-k=dock-stop]') && 'transport',
          ...parts.map(sel=>{
            const r=document.querySelector('.is-live '+sel).getBoundingClientRect();
            return (r.top<main.top-1 || r.bottom>dock.top+1 || r.left<0 || r.right>innerWidth+1 || !r.height) && sel;
          })].filter(Boolean);
      });
      assert.deepEqual(missed,[],name+' at '+width+'×'+height);
      await p.click(key('study-band')+':visible, .iv-dock '+key('dock-stop')+':visible');
    }
  }
  const p = await open(t,412,749);
  await p.goto(base+quick);
  await p.waitForSelector(key('study-band'));
  for (const [instrument,tuning,hand] of [['bass','bassStandard','right'],['ukulele','ukuleleHighG','left'],['banjo','banjoOpenG','right']]) {
    for (const href of [quick,studies.minor]) {
      await p.goto(base+href);
      await p.waitForSelector(key('study-band'));
      await p.evaluate(c=>interval.api.context.set(c),{instrument,tuning,hand});
      await p.click(key('study-band'));
      await at(p,0,1);
      const marks = await p.evaluate(()=>{
        const inst=IntervalInstruments.current(interval.api.context.get()), chord=IntervalBand.soundingMarks()[0].chord;
        return [...document.querySelectorAll('.is-live .is-five-grid b')].map(e=>
          inst.pitch(inst.strings-e.dataset.string,+e.dataset.fret)===+e.dataset.midi && inst.playable(inst.strings-e.dataset.string,+e.dataset.fret));
      });
      assert.ok(marks.length>=3 && marks.every(Boolean),instrument+' '+href);
      // Another tuning puts the page back rather than leaving an old neck on it.
      await p.evaluate(()=>interval.api.context.set({instrument:'guitar',tuning:'standard',hand:'right'}));
      assert.deepEqual(await silent(p),[false,null,false]);
      assert.equal(await p.locator('.is-live').count(),0);
    }
  }
});

test('a loop and the band it leads to are about as loud as each other',async t=>{
  const p = await open(t);
  // Mean level over a few bars, at the last gain before the speakers.
  const level = async (href,start) => {
    await p.goto(base+'#/library');
    await p.goto(base+href);
    await p.click(key(start));
    await p.waitForFunction(()=>interval.audio.isPlaying() && IntervalBand.transport.outputGate &&
      (!IntervalBand.previewing || (IntervalBand.position() && !IntervalBand.position().counting)));
    const db = await p.evaluate(async()=>{
      const {ctx,outputGate} = IntervalBand.transport, meter = ctx.createAnalyser(), wave = new Float32Array(meter.fftSize = 32768);
      outputGate.connect(meter);
      let power = 0;
      for (let i=0;i<12;i++) {
        await new Promise(ok=>setTimeout(ok,700));
        meter.getFloatTimeDomainData(wave);
        power += wave.reduce((sum,v)=>sum+v*v,0)/wave.length/12;
      }
      outputGate.disconnect(meter);
      return 10*Math.log10(power);
    });
    await p.keyboard.press('Escape');
    return db;
  };
  const step = '#/library/practice?step=';
  for (const [band,loops] of [
    [quick,[[step+'shuffle&part=ear','shuffle-loop'],[step+'shuffle&part=neck','shuffle-loop'],[step+'shuffle&part=time','shuffle-loop']]],
    [studies.minor,[[step+'compare','study-loop']]],
    [step+'modes&home=E&pair=3&song=green-line&bar=3',[[step+'modes','mode-loop']]]]) {
    const loud = await level(band,'study-band');
    for (const [href,start] of loops) {
      const loop = await level(href,start);
      assert.ok(Math.abs(loop-loud)<5,href+' is '+loop.toFixed(1)+' dB beside '+loud.toFixed(1));
    }
  }
});
