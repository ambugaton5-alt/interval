// One note keeps sounding while the band changes chord. Real page, real band, and every pitch worked out from the open strings.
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
const key = k => '[data-k="'+k+'"]', home = '#/library/practice?step=one';
const open = {1:64,2:59,3:55,4:50,5:45,6:40}, names = ['C','D♭','D','E♭','E','F','F♯','G','A♭','A','B♭','B'];

async function start(t,hash=home,width=1366,height=768) {
  const p = await browser.newPage({serviceWorkers:'block',viewport:{width,height}});
  p.setDefaultTimeout(35000);
  const errors = [];
  p.on('pageerror',e=>errors.push(e.message));
  t.after(async()=>{await p.close();assert.deepEqual(errors,[])});
  await p.addInitScript(()=>{
    window.asked = 0;
    navigator.mediaDevices.getUserMedia = async()=>{window.asked++;throw Error('no input in this test')};
    localStorage.setItem('interval.tour.v1','done');
  });
  await p.goto(base+hash);
  await p.waitForSelector(key('one-play'));
  // Keep the held notes the page hands the band.
  await p.evaluate(()=>{
    window.bowed = [];
    const T = IntervalBand.transport, post = T.post.bind(T);
    T.post = m=>{ for (const e of m.list || []) if (e.inst==='synth') bowed.push([e.k,e.n]); return post(m); };
  });
  return p;
}
const at = (p,bar,beat=0) => p.waitForFunction(([bar,beat])=>{
  const pos = IntervalBand.position();
  return pos && !pos.counting && pos.bar===bar && pos.beat>=beat;
},[bar,beat]);
const words = p => p.evaluate(()=>['.one-job>small','.one-job>strong','.one-job>p b'].map(s=>document.querySelector(s)?.textContent));
const line = p => p.locator('.one-line button').evaluateAll(els=>els.map(e=>[...e.children].map(c=>c.textContent).join(' ').trim()));
const held = p => p.locator('.is-held').evaluate(e=>[+e.dataset.string,+e.dataset.fret,e.textContent,+e.dataset.midi]);
const untouched = p => p.evaluate(()=>JSON.stringify([IntervalBand.songId,IntervalBand.songs,interval.api.context.get(),interval.api.context.prefs(),
  localStorage.getItem('interval.jam.v1'),localStorage.getItem('interval.band.v1')]));
const quiet = p => p.waitForFunction(()=>!IntervalBand.previewing && !interval.audio.isPlaying() && !document.querySelector('.sounding'));

test('the label changes on the bar the chord changes, and the numbers stay behind',async t=>{
  const p = await start(t,home+'&loop=four'), before = await untouched(p);
  assert.deepEqual(await line(p),['Em B','C B','G B','D B']);
  assert.deepEqual(await words(p),['Your note','B',undefined]);
  await p.evaluate(()=>{
    // Every frame, note what the band is on and what the page says.
    window.seen = [];
    const look = ()=>{
      const pos = IntervalBand.position();
      if (pos && !pos.counting) {
        const last = seen.at(-1), text = document.querySelector('.one-job>strong').textContent, now = performance.now();
        if (last?.bar!==pos.bar) seen.push({bar:pos.bar,came:now});
        const row = seen.at(-1);
        if (row.said!==text) { row.said = text; row.wait = now-row.came; row.turns = (row.turns || 0)+1; }
      }
      requestAnimationFrame(look);
    };
    look();
  });
  await p.click(key('one-play'));
  await at(p,1,1);
  assert.deepEqual(await line(p),['Em 5 Steadies','C 7 Leans up','G B','D B']);
  await at(p,3,1);
  await at(p,0,1);
  const seen = await p.evaluate(()=>window.seen);
  assert.deepEqual(seen.map(s=>s.said),['5 of Em','7 of C','3 of G','6 of D','5 of Em']);
  assert.ok(seen.every(s=>s.wait<150 && s.turns<3),JSON.stringify(seen));
  assert.deepEqual(await line(p),['Em 5 Steadies','C 7 Leans up','G 3 Sweetens','D 6 Warms']);
  assert.deepEqual(await words(p),['B is the','5 of Em','Steadies.']);
  // Root diamond, your note solid inside the chord and open outside it.
  const face = async () => [(await p.locator('.is-held').getAttribute('class')).replace(' sounding',''),
    await p.locator('.is-five-grid .is-root:not(.is-held)').textContent()];
  assert.deepEqual(await face(),['is-held is-tone','E']);
  await at(p,1);
  assert.deepEqual(await face(),['is-held is-scale','C']);
  await p.click(key('one-play'));
  await quiet(p);
  assert.equal(await p.innerText(key('one-play')),'Play with band');
  assert.deepEqual(await line(p),['Em 5 Steadies','C 7 Leans up','G 3 Sweetens','D 6 Warms']);
  assert.equal(await untouched(p),before);
  assert.equal(await p.evaluate(()=>window.asked),0);
});

test('the drawn fret sounds the note it names, in the band and on its own',async t=>{
  for (const [hash,first] of [['&key=G',[1,7,'B',71]],['&key=Eb&note=Ab&loop=four',[2,9,'A♭',68]],['&key=Bb&loop=two',[1,9,'D♭',73]]]) {
    const p = await start(t,home+hash), [string,fret,name] = first;
    assert.deepEqual(await held(p),first);
    for (const [s,f,n,m] of await p.locator('.is-five-grid b').evaluateAll(els=>els.map(e=>[+e.dataset.string,+e.dataset.fret,e.textContent,+e.dataset.midi]))) {
      assert.equal(open[s]+f,m);
      assert.equal(names[m%12],n);
    }
    await p.click(key('one-play'));
    // It sounds alone through the count, before the first chord.
    await p.waitForFunction(()=>IntervalBand.position()?.counting && document.querySelector('.is-held.sounding'));
    assert.deepEqual(await p.evaluate(()=>window.bowed),[['on',open[string]+fret]]);
    assert.match((await words(p)).join(),new RegExp('^Count-in · [1-4],'+name+',$'));
    await p.click(key('one-play'));
    await quiet(p);
  }
});

test('changing the note never restarts the band, by mouse or arrow key',async t=>{
  const p = await start(t), pick = (string,fret) => p.locator('.is-pick:has([data-string="'+string+'"][data-fret="'+fret+'"])');
  // A note picked while the band is still loading is the one it starts with.
  await p.click(key('one-play'));
  await pick(1,5).click();
  await at(p,0,1);
  assert.deepEqual(await p.evaluate(()=>window.bowed.splice(0)),[['on',69]]);
  const run = () => p.evaluate(()=>[IntervalBand.transport.gen,IntervalBand.transport.startFrame,IntervalBand.previewing]);
  const before = await run();
  await pick(1,7).click();
  await pick(1,8).click({position:{x:4,y:6}});
  assert.deepEqual([await words(p),await held(p)],[['C is the','4 of G','Rubs.'],[1,8,'C',72]]);
  assert.match(await p.textContent('.one-job>p'),/One fret above B\. Slide down a fret/);
  await p.keyboard.press('ArrowRight');
  assert.deepEqual(await held(p),[3,7,'D',62]);
  await at(p,1,1);
  // The next bar redraws under a focused note and must not drop the focus.
  assert.deepEqual(await words(p),['D is the','2 of C','Floats.']);
  assert.equal(await p.evaluate(()=>document.activeElement.textContent),'D');
  assert.equal(await p.locator('.is-five-grid [aria-checked=true]').count(),1);
  await p.keyboard.press('ArrowLeft');
  await p.keyboard.press('ArrowLeft');
  assert.deepEqual(await held(p),[1,7,'B',71]);
  assert.deepEqual(await run(),before);
  assert.deepEqual(await p.evaluate(()=>window.bowed),[['off',69],['on',71],['off',71],['on',72],['off',72],['on',62],['off',62],['on',72],['off',72],['on',71]]);
  // Band only lets go of the note and leaves the band and the label going.
  await p.click(key('one-hold:off'));
  assert.deepEqual(await p.evaluate(()=>window.bowed.at(-1)),['off',71]);
  assert.equal(await p.locator('.sounding').count(),0);
  assert.equal(await p.locator('.is-held').count(),1);
  assert.deepEqual(await run(),before);
  await pick(1,5).click();
  assert.deepEqual(await p.evaluate(()=>window.bowed.length),11);
  assert.deepEqual(await run(),before);
  await p.click(key('one-hold:on'));
  assert.deepEqual(await p.evaluate(()=>window.bowed.at(-1)),['on',69]);
  assert.match(await p.evaluate(()=>location.hash),/key=G&note=A&loop=seven$/);
});

test('a new loop or key starts again in place, and the address opens the same choice',async t=>{
  const p = await start(t);
  await p.click(key('one-play'));
  await at(p,0);
  await p.click(key('one-loop-two'));
  await p.waitForFunction(()=>document.querySelector('.one-job>strong').textContent==='♭3 of Gm7');
  assert.deepEqual(await held(p),[1,6,'B♭',70]);
  await p.click(key('one-key'));
  await p.click(key('one-key:E♭'));
  await p.waitForFunction(()=>document.querySelector('.one-job>strong').textContent==='♭7 of A♭7');
  assert.deepEqual(await words(p),['G♭ is the','♭7 of A♭7','Leans down.']);
  const hash = await p.evaluate(()=>location.hash);
  assert.equal(hash,home+'&key=Eb&note=Gb&loop=two');
  await p.goto(base+'#/fretboard');
  await quiet(p);
  await p.goto(base+hash);
  await p.reload();
  await p.waitForSelector(key('one-play'));
  assert.deepEqual([(await held(p))[2],await line(p)],['G♭',['E♭m7 G♭','A♭7 G♭']]);
  // Another study and back keeps the choice, so the address has to say so too, or a pin saves the wrong one.
  await p.click(key('study-modes'));
  await p.waitForSelector(key('mode-loop'));
  await p.click(key('study-one'));
  await p.waitForSelector(key('one-play'));
  assert.deepEqual([(await held(p))[2],await p.evaluate(()=>location.hash)],['G♭',hash]);
  await p.click('.iv-study .iv-st-pinbtn');
  assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('interval.stand.v1')).pins[0].href),hash);
});

test('a chord on its own brings the note in a beat later and fills in just that number',async t=>{
  const p = await start(t);
  await p.evaluate(()=>{
    const audio = interval.audio, score = audio.playScore.bind(audio);
    audio.playScore = (notes,o)=>{ window.score = notes.map(n=>[n.at,n.midis || n.midi]); return score(notes,o); };
  });
  await p.click(key('one-play'));
  await at(p,0);
  await p.click(key('one-bar-1'));
  await p.waitForFunction(()=>document.querySelector('.one-job>strong').textContent==='7 of C');
  assert.equal(await p.evaluate(()=>IntervalBand.previewing),null);
  assert.deepEqual(await p.evaluate(()=>window.score),[[0,[48,60,52,55]],[1,71]]);
  assert.deepEqual((await line(p)).slice(0,3),['G 3 Sweetens','C 7 Leans up','F♯° B']);
  await quiet(p);
});

test('after a round the page points at the nearest note not heard yet, then at other chords',async t=>{
  const p = await start(t,home+'&loop=two');
  const tip = () => p.textContent('.is-tip');
  assert.equal(await tip(),'Press a chord to hear it on its own with B♭.');
  await p.click(key('one-play'));
  await at(p,0);
  assert.equal(await tip(),'Press another note. The band keeps going.');
  await at(p,1);
  assert.equal(await tip(),'Slide down one fret to A. Listen for it over Gm7.');
  for (let i=0;i<6;i++) {
    await p.focus('.is-held');
    await p.keyboard.press('ArrowRight');
    await at(p,0);
    await at(p,1);
  }
  assert.equal(await tip(),'Keep your note and change the company. Try Seven chords.');
});

test('Stop, Escape, leaving, a new tuning and Sound off all end in silence',async t=>{
  const p = await start(t);
  await p.evaluate(()=>{
    const T = IntervalBand.transport;
    window.level = ()=>{
      if (!T.ctx) return 0;
      if (!window.ear) { window.ear = T.ctx.createAnalyser(); T.outputGate.connect(ear); }
      const buf = new Float32Array(ear.fftSize);
      ear.getFloatTimeDomainData(buf);
      return Math.max(...buf.map(Math.abs));
    };
  });
  for (const leave of [()=>p.click(key('one-play')),()=>p.keyboard.press('Escape'),()=>p.evaluate(()=>interval.context.set({tuning:'dropD'})),
    ()=>p.goto(base+'#/library/practice?step=shuffle')]) {
    await p.click(key('one-play'));
    await at(p,0,1);
    await p.waitForFunction(()=>level()>.01);
    await leave();
    await quiet(p);
    await p.waitForFunction(()=>level()<.001,null,{timeout:4000});
  }
  await p.goto(base+home);
  await p.evaluate(()=>interval.context.setPrefs({sound:false}));
  await p.click(key('one-play'));
  assert.equal(await p.evaluate(()=>IntervalBand.previewing),null);
  assert.equal(await p.innerText(key('one-play')),'Play with band');
});

test('the line, the neck, the words and the next thing to try all clear the transport at the desk',async t=>{
  for (const [width,height] of [[3440,1360],[1720,1360],[1366,768]]) {
    const p = await start(t,home+'&loop=seven',width,height);
    await p.click(key('one-play'));
    await at(p,2);
    const box = await p.evaluate(()=>{
      const edge = s => document.querySelector(s).getBoundingClientRect();
      return {dock:edge('.iv-dock').top,ends:['.one-line','.is-five-grid','.one-job'].map(s=>edge(s).bottom),
        wide:[...document.querySelectorAll('.is-one *')].filter(e=>!e.closest('[data-mark]') && e.scrollWidth>e.clientWidth+1 && getComputedStyle(e).display!=='inline').map(e=>e.className || e.tagName)};
    });
    assert.ok(box.ends.every(y=>y<=box.dock),width+' '+JSON.stringify(box));
    assert.deepEqual(box.wide,[],String(width));
    await p.click(key('one-play'));
  }
});
