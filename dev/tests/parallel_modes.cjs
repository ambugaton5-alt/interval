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
    window.events=[];
    addEventListener('ivl-notes',ev=>{if(ev.detail.src==='score')events.push(...ev.detail.midis)});
    localStorage.setItem('interval.prefs.v1',JSON.stringify({theme}));
  },theme);
  return p;
}
const start='#/library/practice?step=modes';
const click=(p,k)=>p.locator(key(k)+':visible').click();
const scores=p=>p.evaluate(()=>events);
const settled=p=>p.waitForFunction(()=>!interval.api.audio.isPlaying());
const back=p=>click(p,'pr-back');
const state=p=>p.evaluate(()=>JSON.stringify([IntervalBand.songId,IntervalBand.songs,interval.api.context.get(),localStorage.getItem('interval.jam.v1')]));

test('Practice plays the same registered phrase twice, isolates it, then leaves two spaces',async t=>{
  const p=await open(t,390,844);
  await p.goto(base+'#/library/practice?step=repeat');
  await click(p,'study-modes');
  await p.waitForSelector(key('mode-both'));
  assert.deepEqual(await p.locator('.pm-title strong').allTextContents(),['E Dorian','E Aeolian']);
  assert.deepEqual(await p.locator('.pm-strip small').allTextContents(),['String 2','Open','Fret 1','Fret 2']);
  const original=await state(p);
  for(const [action,notes] of [
    ['both',[40,52,59,61,59,52,40,52,59,60,59,52]],
    ['isolate',[40,61,40,60]],
    ['gap',[40,52,59,59,52,40,52,59,59,52]]]){
    await p.evaluate(()=>{events.length=0});
    await click(p,'mode-'+action);
    if(action==='gap') await p.waitForSelector('[data-midi="61"][data-heard=gap]');
    else await p.waitForSelector('[data-midi="61"][data-heard=note]');
    await settled(p);
    assert.deepEqual(await scores(p),notes);
    assert.equal(await p.locator('[data-heard]').count(),0);
  }
  assert.equal(await state(p),original);
  await back(p);
  await p.waitForSelector(key('study-modes'));
  assert.match(p.url(),/step=repeat/);
});

test('Single-string octave, aligned scale degrees, real sound and an independent keyboard cursor',async t=>{
  const p=await open(t,390,844);
  await p.goto(base+start);
  await p.waitForSelector(key('mode-scale-a'));
  const initial=await state(p);
  assert.equal(await p.locator('.pm-caption strong').textContent(),'String 4');
  assert.deepEqual(await p.locator('.pm-axis span').allTextContents(),Array.from({length:13},(_,i)=>String(i+2)));
  const rows=await p.locator('.pm-scale').evaluateAll(nodes=>nodes.map(row=>{
    const center=n=>n.getBoundingClientRect().left+n.getBoundingClientRect().width/2;
    const axis=[...document.querySelectorAll('.pm-axis span')];
    return [...row.querySelectorAll('button')].map(button=>{
      const fret=axis.find(n=>Math.abs(center(n)-center(button))<.5);
      return [button.firstChild.textContent,button.lastChild.textContent,Number(fret?.textContent)];
    });
  }));
  const common=[['1','E',2],['2','F♯',4],['♭3','G',5],['4','A',7],['5','B',9]];
  assert.deepEqual(rows,[['6','C♯',11],['♭6','C',10]].map(sixth=>[...common,sixth,['♭7','D',12],['8','E',14]]));
  const note=(s,d)=>p.locator('.pm-side[data-side="'+s+'"] button[data-degree="'+d+'"]');
  assert.match(await note(0,5).getAttribute('aria-label'),/C sharp, major sixth, string 4, Fret 11/i);
  await note(0,5).tap();
  await p.waitForSelector('.pm-side button[data-degree="5"][data-heard]');
  await settled(p);
  assert.deepEqual(await scores(p),[40,61]);
  await note(1,4).press('ArrowRight');
  assert.equal(await note(1,5).evaluate(el=>el===document.activeElement),true);
  await p.keyboard.press('Enter');
  await settled(p);
  assert.deepEqual(await scores(p),[40,61,40,60]);
  for(const [side,which,sixth] of [[0,'a',61],[1,'b',60]]){
    await p.evaluate(()=>events.length=0);
    await click(p,'mode-scale-'+which);
    await p.waitForSelector('.pm-side[data-side="'+side+'"] button[data-degree="7"][data-heard]');
    assert.equal(await note(side,0).getAttribute('data-heard'),null);
    await settled(p);
    assert.deepEqual(await scores(p),[40,52,54,55,57,59,sixth,62,64]);
  }
  assert.equal(await state(p),initial);
});

test('Modes on the neck, home selector, keyboard steps and cancelling an audible row',async t=>{
  const p=await open(t,390,844,'dark');
  await p.goto(base+'#/fretboard/modes?tonic=D&mode=lydian&view=parallel');
  await click(p,'sr-parallel');
  const change=p.locator('.pm-move b');
  await change.waitFor();
  assert.equal(await change.textContent(),'G♯ → G');
  await click(p,'mode-scale-b');
  await p.waitForFunction(()=>events.length>=2);
  await p.locator(key('mode-range')).press('ArrowRight');
  assert.equal(await change.textContent(),'C♯ → C');
  const n=(await scores(p)).length;
  await p.waitForTimeout(900);
  assert.equal((await scores(p)).length,n);
  assert.equal(await p.locator('[data-heard]').count(),0);
  await click(p,'sel-mode-home');
  await click(p,'sel-mode-home:C');
  assert.equal(await change.textContent(),'B → B♭');
  await p.locator(key('mode-range')).press('End');
  assert.equal(await change.textContent(),'G → G♭');
  assert.equal(await p.isDisabled(key('mode-darker')),true);
  await p.reload();
  await change.waitFor();
  assert.equal(await change.textContent(),'G → G♭');
  await back(p);
  await p.waitForSelector(key('sr-parallel'));
});

test('The five real arrangements follow the right section, with reversible marked visits',async t=>{
  const p=await open(t,390,844);
  for(const [home,pair,id,bar,note] of [
    ['E',3,'green-line',3,'C♯'],['E',3,'long-shadows',3,'C'],['D',0,'kite-string',3,'G♯'],
    ['D',0,'porch-light',2,'G'],['D',1,'porch-light',3,'C♯'],['D',1,'county-line',2,'C']]){
    await p.goto(base+start+'&home='+home+'&pair='+pair);
    await p.waitForSelector(key('mode-song-'+id));
    const original=await state(p);
    await click(p,'mode-song-'+id);
    await click(p,'passage-play');
    await p.waitForFunction(id=>IntervalBand.previewing==='v2:'+id,id);
    assert.equal(await p.locator('.pm-bars .pm-mark b').first().textContent(),note);
    assert.equal(await p.evaluate(()=>IntervalBand.soundingMarks().length),8);
    await p.waitForSelector('.pm-bars .is-playing[data-bar="'+bar+'"]');
    await click(p,'passage-cue-'+bar);
    await p.waitForSelector(key('mode-both'));
    assert.equal(await p.evaluate(()=>IntervalBand.playing||interval.api.audio.isPlaying()),false);
    await back(p);
    await p.waitForSelector('.pm-bars .is-selected[data-bar="'+bar+'"]');
    assert.equal(await state(p),original);
  }
});

test('A late catalogue cannot take playback after Cancel or Back',async t=>{
  const p=await open(t,390,844);
  let resume;
  const gate=new Promise(ok=>{resume=ok});
  await p.route('**/tracks-v2.json*',async r=>{await gate;await r.continue()});
  await p.goto(base+start+'&home=E&pair=3&song=green-line&bar=7');
  await p.waitForSelector(key('passage-play'));
  const request=p.waitForRequest('**/tracks-v2.json*');
  await click(p,'passage-play');
  await request;
  await click(p,'passage-play');
  await click(p,'passage-play');
  await back(p);
  await p.waitForSelector(key('mode-both'));
  resume();
  await p.waitForFunction(()=>IntervalBand.tracksV2());
  assert.equal(await p.evaluate(()=>IntervalBand.playing||interval.api.audio.isPlaying()),false);
});

test('Touch, a mirrored high G, no horizontal spill, and no false Locrian fifth',async t=>{
  const p=await open(t,320,600,'dark');
  await p.goto(base+start);
  await p.waitForSelector(key('mode-both'));
  await p.evaluate(()=>interval.api.context.set({hand:'left',instrument:'ukulele',tuning:'ukuleleHighG'}));
  await p.waitForFunction(()=>document.querySelector('.pm-strip small').textContent==='String 1');
  assert.deepEqual(await p.locator('.pm-strip b[data-midi]').evaluateAll(nodes=>nodes.map(n=>+n.dataset.midi)),[73,72,71]);
  const axis=await p.locator('.pm-axis span').allTextContents();
  assert.equal(+axis[0]-axis[12],12);
  assert.deepEqual(await p.locator('.pm-scale').first().locator('button span').allTextContents(),['8','♭7','6','5','4','♭3','2','1']);
  await p.locator('.pm-scale button[data-degree="0"]').first().press('ArrowLeft');
  assert.equal(await p.evaluate(()=>document.activeElement.dataset.degree),'1');
  await p.tap(key('mode-darker'));await p.tap(key('mode-darker'));
  assert.deepEqual(await p.locator('.pm-scale .pm-colour').allTextContents(),['B','B♭']);
  for(const [width,height] of [[320,600],[808,325],[1366,768]]){
    await p.setViewportSize({width,height});
    await p.waitForTimeout(220);
    // Adjacent buttons share the empty fret as a touch target. Measure the
    // visible notes and the complete ruler, including its hit regions.
    assert.ok(await p.evaluate(()=>[...document.querySelectorAll('.is-parallel :is(.pm-stage,.pm-range,.pm-keys,.pm-scale,.pm-scale b,.pm-axis)')].every(n=>{
      const r=n.getBoundingClientRect();
      return r.left>=0 && r.right<=innerWidth+1 && n.scrollWidth<=n.clientWidth+1;
    })),String(width));
  }
  await p.evaluate(()=>interval.api.context.set({capo:12}));
  await p.waitForFunction(()=>document.querySelector('.pm-caption strong').textContent==='Intervals');
  assert.deepEqual(await p.locator('.pm-axis span').allTextContents(),Array.from({length:13},(_,i)=>String(i)));
  assert.match(await p.locator('.pm-scale .pm-moved button').last().getAttribute('aria-label'),/diminished fifth, 6 semitones/);
});

test('Both compact layouts keep the ruler and playback above the transport',async t=>{
  const p=await open(t,320,600);
  await p.goto(base+start);
  await p.waitForSelector(key('mode-both'));
  for(const [width,height] of [[320,600],[808,325]]){
    await p.setViewportSize({width,height});
    await p.waitForTimeout(240);
    await click(p,'mode-both');
    await p.waitForSelector('.pm-side button[data-heard]');
    await p.waitForTimeout(250);
    const boxes=await p.evaluate(()=>['.pm-stage','.pm-keys','.iv-dock'].map(q=>{
      const {top,bottom}=document.querySelector(q).getBoundingClientRect();
      return {top,bottom};
    }));
    const [chart,keys,dock]=boxes;
    assert.ok(Math.max(chart.bottom,keys.bottom)<=dock.top+1 && chart.top>=0,JSON.stringify(boxes));
    await click(p,'mode-both');
    await settled(p);
  }
});
