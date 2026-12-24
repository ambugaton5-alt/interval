// Quick change is five things to play. Real page, real loops, and every pitch worked out from the open strings.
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
const open = {1:64,2:59,3:55,4:50,5:45,6:40};
async function start(t,width=1366,height=768,theme='light') {
  const p = await browser.newPage({serviceWorkers:'block',viewport:{width,height}});
  p.setDefaultTimeout(35000);
  const errors = [];
  p.on('pageerror',e=>errors.push(e.message));
  t.after(async()=>{await p.close();assert.deepEqual(errors,[])});
  await p.addInitScript(theme=>{
    window.asked = 0;
    navigator.mediaDevices.getUserMedia = async()=>{window.asked++;throw Error('no input in this test')};
    if (localStorage.getItem('interval.tour.v1')) return;
    localStorage.setItem('interval.tour.v1','done');
    localStorage.setItem('interval.prefs.v1',JSON.stringify({theme}));
  },theme);
  return p;
}
async function go(p,part,tempo=84) {
  await p.goto(base+'#/library/practice?step=shuffle&part='+part+'&tempo='+tempo);
  await p.waitForSelector(key('shuffle-'+part)+'[aria-current]');
  // Keep what the page hands the player.
  await p.evaluate(()=>{
    const audio = window.interval.audio;
    if (!window.sent) {
      const loop = audio.startTransport.bind(audio), score = audio.playScore.bind(audio);
      audio.startTransport = o=>loop({...o,steps:(bar,q)=>{ const notes = o.steps(bar,q); sent.push([bar,q,notes]); return notes; }});
      audio.playScore = (notes,o)=>{ window.score = notes.filter(n=>n.midi || n.midis).map(n=>[n.at,n.midi || n.midis]); return score(notes,o); };
    }
    window.sent = [];
  });
}
const sent = p => p.evaluate(()=>window.sent);
const playing = p => p.evaluate(()=>interval.audio.isPlaying() && interval.audio.current().owner);
const marks = p => p.locator('.is-five-grid b').evaluateAll(els=>els.map(e=>[+e.dataset.string,+e.dataset.fret,e.textContent,+e.dataset.midi,
  e.dataset.next ? 'next' : e.className.replace(' sounding','')]));
const chordOf = (p,name) => p.waitForFunction(name=>document.querySelector('.is-form .active')?.textContent===name,name);

test('each step has its own thing to play, and the addresses, tempos and hints stay',async t=>{
  const p = await start(t);
  const own = {ear:['shuffle-held','shuffle-loop'],neck:['is-five-grid','shuffle-loop'],time:['shuffle-line','shuffle-loop'],music:['is-chart','study-band']};
  const hints = {ear:/rubs against the C♯/,neck:/frets 5 and 8 on the thin E/,time:/one-trip-let/,music:/F♯ over D7/};
  const seen = [];
  for (const [part,[area,play]] of Object.entries(own)) {
    await go(p,part,114);
    for (const [other,[area]] of Object.entries(own)) assert.equal(await p.locator('.is-paper .'+area).count(),+(other===part),part+' '+area);
    assert.equal(await p.locator('.is-paper .is-primary').getAttribute('data-k'),play);
    assert.equal(await p.locator(key('study-band')).count(),+(part==='music'));
    assert.equal(await p.locator(key('shuffle-bpm-114')).getAttribute('aria-current'),'step');
    assert.match(await p.locator('.is-notes details p').textContent(),hints[part]);
    seen.push(await p.locator('.is-tip').textContent());
  }
  assert.equal(new Set(seen).size,4);
  // No row promises a length, and the second line of each says what is in it.
  assert.deepEqual(await p.locator('.is-steps a').allInnerTexts(),
    ['Ear\nHold C or C♯','Neck\nFrets 5–9','Time\nLong, short','Music\nTexas Shuffle','Another song\nLong V Blues']);
  assert.equal(await p.evaluate(()=>window.asked),0);
});

test('Ear loops A7 and D7 under one held note, and the note changes while it loops',async t=>{
  const p = await start(t);
  await go(p,'ear');
  assert.equal(await p.locator('.is-over small').allTextContents().then(a=>a.join('')),'','the answers are not printed first');
  await p.click(key('shuffle-loop'));
  await p.waitForFunction(()=>[...document.querySelectorAll('.is-over small')].filter(s=>s.textContent).length===2);
  await p.click(key('shuffle-hold-sharp'));
  assert.equal(await playing(p),'Quick change','the loop keeps going');
  await p.waitForFunction(()=>[...document.querySelectorAll('.is-over small')].every(s=>s.textContent));
  assert.deepEqual(await p.locator('.is-over small').allTextContents(),['the third','rubs against C','rubs against C♯','the seventh']);
  const bars = await sent(p), voices = {}, held = [];
  for (const [bar,beat,notes] of bars) for (const {midis} of notes) {
    (voices[bar%2] ||= new Set()).add(midis.slice(0,4).join());
    held.push([bar*4+beat,midis[4]]);
  }
  // A C♯ E G below, then D A C F♯. The held note is C5 or C♯5, above both.
  assert.deepEqual([...voices[0]],['45,52,55,61']);
  assert.deepEqual([...voices[1]],['50,57,60,66']);
  assert.deepEqual(new Set([45,52,55,61].map(m=>m%12)),new Set([9,4,7,1]));
  assert.deepEqual(new Set([50,57,60,66].map(m=>m%12)),new Set([2,9,0,6]));
  const change = held.findIndex(n=>n[1]===73);
  assert.ok(change>0 && held.slice(0,change).every(n=>n[1]===72) && held.slice(change).every(n=>n[1]===73));
  assert.ok(held[change][0]-held[change-1][0]<=2,'the new note is taken up on the next beat or two');
  assert.deepEqual([open[1]+8,open[1]+9],[72,73]);
  assert.deepEqual(await p.locator('.shuffle-held>button').evaluateAll(els=>els.map(e=>e.getAttribute('aria-label'))),
    ['Hold C♯, string 1, fret 9','Hold C, string 1, fret 8']);
  await p.locator(key('shuffle-hold-sharp')).focus();
  await p.keyboard.press('ArrowDown');
  assert.equal(await p.locator('.shuffle-held [aria-checked=true]').getAttribute('data-k'),'shuffle-hold-c');
  await p.click(key('shuffle-loop'));
  assert.equal(await playing(p),false);
  assert.equal(await p.locator('.sounding').count(),0);
});

test('Neck prints the call in two octaves, then the two half steps into D7, and redraws with the chord',async t=>{
  const p = await start(t);
  await go(p,'neck');
  const check = found => found.forEach(([string,fret,name,midi])=>{
    assert.equal(open[string]+fret,midi,name);
    assert.equal(['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'][midi%12],name);
    assert.ok(fret>=5 && fret<=9);
  });
  let found = await marks(p);
  check(found);
  assert.deepEqual(found.map(m=>m.slice(0,4)),[[1,5,'A',69],[1,8,'C',72],[3,5,'C',60],[4,7,'A',57]]);
  // The other view has no Hear call, so going there ends one that is playing.
  await p.click(key('shuffle-hear'));
  await p.waitForFunction(()=>interval.audio.isPlaying());
  await p.click(key('shuffle-neck:change'));
  assert.equal(await playing(p),false);
  await p.click(key('shuffle-neck:call'));
  await p.click(key('shuffle-hear'));
  assert.deepEqual(await p.evaluate(()=>score),[[0,69],[5/3,72],[2,69],[4,57],[17/3,60],[6,57]]);
  await p.waitForFunction(()=>document.querySelector('.is-five-grid .sounding')?.dataset.midi==='57');
  await p.click(key('shuffle-hear'));

  await p.click(key('shuffle-neck:change'));
  await p.click(key('shuffle-loop'));
  await p.waitForFunction(()=>document.querySelector('.is-five-grid .sounding')?.textContent);
  const a7 = [[2,8,'G',67,'is-tone'],[3,6,'C♯',61,'is-tone'],[4,7,'A',57,'is-root is-home']];
  const d7 = [[2,7,'F♯',66,'is-tone'],[3,5,'C',60,'is-tone'],[4,7,'A',57,'is-tone is-home']];
  assert.deepEqual(await marks(p),a7);
  // On beat four the two frets the fingers slip to are ringed.
  await p.waitForSelector('.is-five-grid [data-next]');
  assert.deepEqual((await marks(p)).filter(m=>m[4]==='next').map(m=>m.slice(0,4)),[[2,7,'F♯',66],[3,5,'C',60]]);
  await chordOf(p,'D7');
  assert.deepEqual(await marks(p),d7);
  await chordOf(p,'A7');
  assert.deepEqual(await marks(p),a7);
  check([...a7,...d7]);
  assert.deepEqual([67-66,61-60],[1,1]);
  const strums = (await sent(p)).flatMap(([bar,q,notes])=>notes.filter(n=>n.midis).map(n=>[bar,q,n.midis.join()]));
  assert.deepEqual(strums.slice(0,5),[[1,0,'45,57,61,67'],[1,6,'45,57,61,67'],[2,0,'50,57,60,66'],[2,6,'50,57,60,66'],[3,0,'45,57,61,67']]);
  // Two views of one loop. Changing the view leaves it running.
  await p.click(key('shuffle-neck:call'));
  assert.equal(await playing(p),'Quick change');
  assert.deepEqual((await marks(p)).map(m=>m[2]).sort(),['A','A','C','C']);
});

test('Time keeps the pulse, and the click can leave two bars to the player and come back',async t=>{
  const p = await start(t);
  await go(p,'time',114);
  const line = await p.locator('.shuffle-line>div').evaluateAll(els=>els.map(e=>[...e.children].map(c=>c.textContent).join(' ')));
  assert.deepEqual(line,['1 A','trip','let','2','trip','let C','3 A','trip','let','4 Rest','trip','let']);
  await p.click(key('shuffle-loop'));
  await p.waitForFunction(()=>sent.some(([bar])=>bar===4));
  const pulse = {};
  for (const [bar,q,notes] of await sent(p)) (pulse[bar] ||= [])[q] = notes.map(n=>n.drum).join('+');
  const bar = ['hat+accent','','hat','hat+click','','hat','hat+click','','hat','hat+click','','hat'];
  for (const i of [0,1,2,3]) assert.deepEqual(pulse[i],bar,'bar '+(i+1));
  await p.click(key('shuffle-click:out'));
  assert.equal(await playing(p),'Quick change');
  // The bars after the click leaves are empty in the player, not turned down.
  await p.waitForFunction(()=>sent.some(([bar])=>bar===9));
  const heard = await p.evaluate(()=>[6,7,8].map(bar=>sent.filter(s=>s[0]===bar).flatMap(s=>s[2]).length));
  assert.deepEqual(heard,[0,0,12]);
  // The line keeps moving through the silence.
  await p.waitForFunction(()=>document.querySelector('.shuffle-line.is-out .active') && document.querySelector('.is-form .active.is-out')?.textContent==='Just you');
  await p.waitForFunction(()=>document.querySelector('.is-form .active')?.textContent==='Bar 1' && !document.querySelector('.shuffle-line.is-out'));
  await p.click(key('shuffle-click:in'));
  assert.equal(await p.locator('.is-form .is-out').count(),0);
});

test('a loop follows the tempo, choices stay put, and every way out is silent',async t=>{
  const p = await start(t);
  await go(p,'time');
  await p.click(key('shuffle-click:out'));
  await p.click(key('shuffle-loop'));
  await p.waitForSelector('.shuffle-line .active');
  await p.click(key('shuffle-bpm-114'));
  await p.waitForURL(/tempo=114/);
  await p.waitForSelector('.shuffle-line .active');
  assert.equal(await playing(p),'Quick change');
  assert.equal(await p.locator(key('shuffle-click:out')).getAttribute('aria-checked'),'true');
  await p.click(key('shuffle-loop'));
  await p.click(key('shuffle-bpm-84'));
  await p.waitForURL(/tempo=84/);
  assert.equal(await playing(p),false,'a stopped loop stays stopped');

  await go(p,'music',114);
  await p.click(key('study-band'));
  await p.click(key('study-out:out'));
  await p.click(key('study-band'));
  await p.click(key('shuffle-bpm-84'));
  await p.waitForURL(/tempo=84/);
  await p.click(key('study-band'));
  assert.equal(await p.locator(key('study-out:out')).getAttribute('aria-checked'),'true','the band still drops out at the other tempo');
  await p.click(key('study-band'));

  for (const leave of [()=>p.keyboard.press('Escape'),()=>p.click(key('shuffle-music')),()=>p.goBack(),()=>p.goto(base+'#/fretboard')]) {
    await go(p,'neck');
    await go(p,'ear');
    await p.click(key('shuffle-loop'));
    await p.waitForSelector('.is-over .sounding');
    await leave();
    await p.waitForFunction(()=>!interval.audio.isPlaying());
  }
  await go(p,'time');
  await p.evaluate(()=>interval.context.setPrefs({sound:false}));
  await p.click(key('shuffle-loop'));
  await p.getByText('Sound is off').waitFor();
  assert.equal(await playing(p),false);
  assert.equal(await p.locator(key('shuffle-loop')).innerText(),'Play loop');
});

test('Music prints the chorus the band plays, with the call over the bars that hold its A',async t=>{
  const p = await start(t);
  await go(p,'music');
  await p.waitForSelector('.is-chart strong');
  const chart = () => p.locator('.is-chart li').evaluateAll(els=>els.map(e=>[...e.children].map(c=>c.textContent)));
  const bars = await chart();
  assert.deepEqual(bars.map(b=>b[1]).join(' '),'A7 D7 A7 A7 D7 D7 A7 A7 E7 D7 A7 E7');
  assert.deepEqual(bars.flatMap((b,i)=>b.length>2 ? [[i+1,b[2]]] : []),[1,3,5,7,11].map(n=>[n,'A–C–A']));
  const catalogue = await p.evaluate(()=>{
    const {song,index} = IntervalBand.lessonTrack('v2:blues-shuffle','easy',{key:'A',tempo:84});
    return [song.sections[index].bars,song.tempo];
  });
  assert.deepEqual(catalogue,[12,84]);
  // The second song is the same chart with its two new bars marked. Nothing waits to be asked for.
  await go(p,'transfer');
  await p.waitForSelector('.is-chart strong');
  const second = await chart();
  assert.equal(second.map(b=>b[1]).join(' '),'A7 A7 A7 A7 D7 D7 A7 A7 E7 E7 A7 E7');
  assert.deepEqual(second.flatMap((b,i)=>b.length>2 ? [[i+1,b[2]]] : []),
    [[1,'A–C–A'],[2,'was D7'],[3,'A–C–A'],[5,'A–C–A'],[7,'A–C–A'],[10,'was D7'],[11,'A–C–A']]);
  assert.equal(await p.locator('.is-tip').textContent(),'Same A–C–A, but D7 makes you wait until bar five.');
  assert.equal(await p.locator('.iv-study details').count(),0);
});

test('the note, the keys and the transport share one screen on a desk, a half window and a laptop',async t=>{
  for (const [width,height,theme] of [[3440,1360,'dark'],[1720,1360,'light'],[1366,768,'dark'],[1366,768,'light']]) {
    const p = await start(t,width,height,theme);
    for (const part of ['ear','neck','time']) {
      await go(p,part);
      await p.click(key('shuffle-loop'));
      await p.waitForFunction(()=>interval.audio.isPlaying() && document.querySelector('.iv-dock'));
      const fit = await p.evaluate(()=>{
        const main = document.getElementById('iv-main');
        return [main.scrollHeight-main.clientHeight,document.documentElement.scrollWidth-document.documentElement.clientWidth,
          document.querySelector('.iv-study').getBoundingClientRect().bottom<=main.getBoundingClientRect().bottom];
      });
      assert.deepEqual(fit,[0,0,true],width+' '+part);
    }
  }
});

test('other tunings find their own A and C, and a banjo without the grip keeps the two moves',async t=>{
  const p = await start(t);
  for (const [instrument,tuning] of [['ukulele','ukuleleHighG'],['bass','bassStandard'],['banjo','banjoOpenG'],['banjo','banjoDoubleC']]) {
    await go(p,'neck');
    await p.evaluate(change=>interval.context.set(change),{instrument,tuning});
    await p.click(key('shuffle-neck:call'));
    const call = await marks(p);
    assert.ok(call.some(m=>m[3]%12===9) && call.some(m=>m[3]%12===0),tuning);
    assert.ok(call.every(m=>[9,0].includes(m[3]%12)),tuning);
    await p.click(key('shuffle-neck:change'));
    const at = async bar=>{
      await p.click(key('shuffle-bar-'+bar));
      await chordOf(p,['A7','D7'][bar]);
      return (await marks(p)).filter(m=>m[4]!=='next');
    };
    const [a7,d7] = [await at(0),await at(1)];
    const moved = a7.filter(m=>m[3]%12!==9);
    assert.ok(moved.length>=2,tuning);
    for (const [string,fret,,midi] of moved) assert.ok(d7.some(m=>m[0]===string && m[1]===fret-1 && m[3]===midi-1),tuning+' string '+string);
    await p.evaluate(()=>interval.audio.stopAll(0));
  }
});
