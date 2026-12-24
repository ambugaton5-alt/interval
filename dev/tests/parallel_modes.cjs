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
const back=p=>click(p,'lib-back');
const state=p=>p.evaluate(()=>JSON.stringify([IntervalBand.songId,IntervalBand.songs,interval.api.context.get(),localStorage.getItem('interval.jam.v1')]));

test('One loop takes turns between the modes until Stop, and can leave the note to you',async t=>{
  const p=await open(t,1366,768);
  await p.goto(base+'#/library/practice?step=repeat');
  await click(p,'study-modes');
  await p.waitForSelector(key('mode-loop'));
  assert.deepEqual(await p.locator('.is-form button').allTextContents(),['E Dorian','E Aeolian']);
  // The string with the moving note is on top, at the size of every other neck.
  const neck=()=>p.locator('.is-five-grid b').evaluateAll(els=>els.map(e=>[+e.dataset.string,+e.dataset.fret,e.textContent,e.className]));
  assert.deepEqual(await neck(),[[2,0,'B','is-tone'],[2,1,'C','is-scale is-moved'],[2,2,'C♯','is-tone is-moved'],[4,2,'E','is-tone is-home']]);
  assert.equal(await p.locator('.pm-rulers').isVisible(),false);
  const original=await state(p);
  await p.evaluate(()=>{
    window.sent=[];
    const play=interval.audio.startTransport.bind(interval.audio);
    interval.audio.startTransport=o=>play({...o,steps:(bar,q)=>{const notes=o.steps(bar,q);sent.push([bar,q,notes.map(n=>n.midi)]);return notes}});
  });
  const bar=n=>p.evaluate(n=>sent.filter(s=>s[0]===n).flatMap(s=>s[2]),n);
  const reach=n=>p.waitForFunction(n=>sent.some(s=>s[0]===n),n,{timeout:40000});
  await click(p,'mode-loop');
  await p.waitForSelector('[data-midi="61"].sounding');
  await p.waitForSelector('[data-midi="60"].sounding');
  assert.equal(await p.locator('.is-form .active').textContent(),'E Aeolian');
  await click(p,'mode-gap:gap');
  // Two gaps used to end it. It goes round until Stop.
  await reach(8);
  assert.deepEqual(await bar(0),[40,52,59,61,59,52]);
  assert.deepEqual(await bar(1),[40,52,59,60,59,52]);
  for(const n of [4,5,6,7]) assert.deepEqual(await bar(n),[40,52,59,59,52]);
  // The gap keeps the hexagon, rings it and names it the way it is written.
  await p.waitForFunction(()=>document.querySelector('.is-line strong').textContent==='Play C♯');
  const asked=await p.evaluate(()=>[document.querySelector('.is-line strong').getAttribute('aria-label'),
    [...document.querySelectorAll('.is-five-grid [data-next]')].map(e=>[e.textContent,e.className])]);
  assert.deepEqual(asked,['Play C sharp',[['C♯','is-tone is-moved']]]);
  assert.equal(await p.evaluate(()=>interval.audio.isPlaying()),true);
  await click(p,'mode-loop');
  await settled(p);
  assert.equal(await p.locator('.sounding,[data-next]').count(),0);
  // Either name plays its own phrase once.
  await p.evaluate(()=>{events.length=0});
  await click(p,'mode-bar-1');
  await p.waitForFunction(()=>interval.audio.isPlaying());
  await settled(p);
  assert.deepEqual(await scores(p),[40,52,59,60,59,52]);
  assert.equal(await state(p),original);
  await p.goBack();
  await p.waitForSelector(key('study-show:line'));
  assert.match(p.url(),/step=repeat/);
});

test('Single-string octave, aligned scale degrees, real sound and an independent keyboard cursor',async t=>{
  const p=await open(t,390,844);
  await p.goto(base+start);
  await p.click('.is-notes summary');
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
  const change=p.locator('.is-line strong');
  await change.waitFor();
  assert.equal(await change.textContent(),'G♯ → G');
  await p.click('.is-notes summary');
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
    await p.waitForSelector('.is-chart');
    assert.deepEqual(await p.locator('.is-chart li').evaluateAll(els=>els.flatMap(e=>e.children[2] ? [[+e.dataset.bar,e.children[2].textContent]] : [])),[[bar,note],[bar+4,note]]);
    await click(p,'study-band');
    await p.waitForFunction(()=>IntervalBand.previewing==='practice' && IntervalBand.position() && document.querySelector('.is-live .is-five-grid b'));
    assert.equal(await p.evaluate(()=>IntervalBand.soundingMarks().length),8);
    // The note is ringed before the bar, then stands out over the chord it belongs to.
    await p.waitForFunction(bar=>IntervalBand.position()?.bar===bar-2 && document.querySelector('.is-live [data-next]'),bar);
    assert.equal(await p.locator('.is-live [data-next]').getAttribute('data-next'),note);
    await p.waitForFunction(bar=>IntervalBand.position()?.bar===bar-1 && document.querySelector('.is-live .is-held'),bar);
    assert.equal(await p.locator('.is-live .is-held').textContent(),note);
    assert.equal(await p.locator('.is-live .is-bar').first().locator('.is-beats strong').allTextContents().then(a=>a.join()),note);
    assert.equal(await p.locator('.is-form .active').textContent(),await p.locator('.is-live .is-bar strong').first().textContent());
    await click(p,'passage-cue-'+bar);
    await p.waitForSelector(key('mode-loop'));
    assert.equal(await p.evaluate(()=>IntervalBand.playing||interval.api.audio.isPlaying()),false);
    await back(p);
    await p.waitForSelector('.is-chart .is-selected[data-bar="'+bar+'"]');
    assert.equal(await state(p),original);
  }
});

test('A late catalogue cannot take playback after Cancel or Back',async t=>{
  const p=await open(t,390,844);
  let resume;
  const gate=new Promise(ok=>{resume=ok});
  await p.route('**/tracks-v2.json*',async r=>{await gate;await r.continue()});
  await p.goto(base+start+'&home=E&pair=3&song=green-line&bar=7');
  await p.waitForSelector(key('study-band'));
  const request=p.waitForRequest('**/tracks-v2.json*');
  await click(p,'study-band');
  await request;
  await click(p,'study-band');
  await click(p,'study-band');
  await back(p);
  await p.waitForSelector(key('mode-loop'));
  resume();
  await p.waitForFunction(()=>IntervalBand.tracksV2());
  assert.equal(await p.evaluate(()=>IntervalBand.playing||interval.api.audio.isPlaying()),false);
});

test('Touch, a mirrored high G, no horizontal spill, and no false Locrian fifth',async t=>{
  const p=await open(t,320,600,'dark');
  await p.goto(base+start);
  await p.waitForSelector(key('mode-loop'));
  await p.evaluate(()=>interval.api.context.set({hand:'left',instrument:'ukulele',tuning:'ukuleleHighG'}));
  await p.click('.is-notes summary');
  await p.waitForFunction(()=>document.querySelector('.is-five-grid small').textContent==='1 A');
  assert.deepEqual(await p.locator('.is-five-grid [data-string="1"]').evaluateAll(nodes=>nodes.map(n=>+n.dataset.midi)),[73,72,71]);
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
    assert.ok(await p.evaluate(()=>[...document.querySelectorAll('.is-parallel :is(.is-sheet,.pm-range,.is-sounds,.pm-scale,.pm-scale b,.pm-axis)')].every(n=>{
      const r=n.getBoundingClientRect();
      return r.left>=0 && r.right<=innerWidth+1 && n.scrollWidth<=n.clientWidth+1;
    })),String(width));
  }
  await p.evaluate(()=>interval.api.context.set({capo:12}));
  await p.waitForFunction(()=>document.querySelector('.pm-caption strong').textContent==='Intervals');
  assert.deepEqual(await p.locator('.pm-axis span').allTextContents(),Array.from({length:13},(_,i)=>String(i)));
  assert.match(await p.locator('.pm-scale .pm-moved button').last().getAttribute('aria-label'),/diminished fifth, 6 semitones/);
});

test('the neck and its key stay above the transport on a phone held upright',async t=>{
  const p=await open(t,412,749);
  await p.goto(base+start);
  await click(p,'mode-loop');
  await p.waitForSelector('.is-five-grid .sounding');
  const [sheet,dock]=await p.evaluate(()=>['.is-paper','.iv-dock'].map(q=>{
    const {top,bottom}=document.querySelector(q).getBoundingClientRect();
    return {top,bottom};
  }));
  assert.ok(sheet.bottom<=dock.top+1 && sheet.top>=0,JSON.stringify([sheet,dock]));
  await click(p,'mode-loop');
  await settled(p);
});
