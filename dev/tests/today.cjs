// Keep the old filename in the browser suite. The assignment routes now open
// standalone references. All state is synthetic and each profile is temporary.
const {test,before,after} = require('node:test');
const assert = require('node:assert/strict');
const {chromium} = require('playwright');
const {spawn} = require('node:child_process');
const {once} = require('node:events');

let browser, server, base;
before(async () => {
  server = spawn(process.execPath, ['dev/tools/serve.mjs','0'], {windowsHide:true});
  const [msg] = await once(server.stdout,'data');
  base = msg.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0];
  browser = await chromium.launch({channel:'chrome', args:['--mute-audio']});
});
after(async () => { await browser?.close(); server?.kill(); });
const key = k => '[data-k="' + k + '"]';
const click = (p,k) => p.locator(key(k)+':visible').first().click();
const pair = '#/practice/compare?root=F&from=maj&to=min';
const pins = '.iv-sth .is-pins [data-pin]';
const protectedKeys = ['interval.practice.v3','interval.srs.v1','interval.start.v1','interval.tour.v1'];
const legacy = {
  'interval.practice.v3':JSON.stringify({
    v:3, x:{'find-note':{lv:2,L:{2:{n:9,last:[1,6]}}}}, listen:{on:false,lat:42},
    today:{d:'2026-12-13',q:[{ex:'find-note',lv:2,done:false,progress:{answers:[true,false]}},
      {ex:'hear-rhythm',lv:1,done:true},{ex:'land',lv:2,done:false}]},
    courses:{geo:{step:3,done:[1,2]}},
    pending:[{id:'find-note',lv:2,sc:0.5,meta:{attemptId:'saved-42',reading:'B11R'}}]
  }),
  'interval.srs.v1':JSON.stringify({right:3,wrong:2,items:{'reading:B11R':{lastAttemptId:'earlier-1'}}}),
  'interval.start.v1':'new', 'interval.tour.v1':'done'
};

async function fresh(t, {width=375,height=667,theme='light',hash=pair,saved={}}={}) {
  const context=await browser.newContext({viewport:{width,height}, hasTouch:width<900, permissions:[],serviceWorkers:'block'});
  const errors=[], requests=[], attempts=[];
  await context.route('**/*',route=>route.request().url().startsWith(base)?route.continue():route.abort());
  await context.exposeFunction('reportLegacyWrite',k=>attempts.push(k));
  context.on('request',r=>{ if (/\/practice\.js(?:\?|$)/.test(r.url())) requests.push(r.url()); });
  context.on('page',tab=>tab.on('pageerror',e=>{t.diagnostic(e.stack);errors.push(e.message);}));
  t.after(async()=>{
    await context.close();
    assert.deepEqual(errors,[]);
    assert.deepEqual(requests,[],'the legacy runner stayed unloaded');
    assert.deepEqual(attempts,[],'no grade, retry or reset, even temporarily');
  });
  await context.addInitScript(({theme,saved,protectedKeys})=>{
    if(location.protocol!=='http:')return;
    // Seed once. Seeding on every load would hide a destructive migration.
    if(!sessionStorage.getItem('seeded')) {
      sessionStorage.setItem('seeded','1');
      if(!localStorage.getItem('interval.prefs.v1'))localStorage.setItem('interval.prefs.v1',JSON.stringify({theme}));
      for(const [k,v] of Object.entries(saved))if(localStorage.getItem(k)==null)localStorage.setItem(k,v);
    }
    for(const name of ['setItem','removeItem','clear']) {
      const original=Storage.prototype[name];
      Storage.prototype[name]=function(k,...args) {
        if(this===localStorage && (name==='clear'||protectedKeys.includes(k))) {
          window.reportLegacyWrite(name+' '+k);
          throw new DOMException('Storage full','QuotaExceededError');
        }
        return original.call(this,k,...args);
      };
    }
    Object.defineProperty(navigator,'mediaDevices',{value:undefined});
    window.notes=[];
    addEventListener('ivl-notes',e=>{
      if(e.detail.src==='score') window.notes.push(e.detail.midis);
    });
  },{theme,saved,protectedKeys});
  const p=await context.newPage();
  p.setDefaultTimeout(12000);
  p.setDefaultNavigationTimeout(40000);
  await p.goto(base+hash,{waitUntil:'domcontentloaded'});
  await p.waitForSelector(key('nav-stand'));
  await p.evaluate(()=>document.fonts.ready);
  return p;
}
async function ready(p) {
  await p.waitForSelector(key('cmp-both'));
  await p.waitForFunction(()=>document.querySelectorAll('.iv-cmp-diagram .udf-n[data-id]').length===6);
}
async function unchanged(p,saved={}) {
  const state=await p.evaluate(keys=>({
    data:keys.map(k=>localStorage.getItem(k)),
    runner:!!(window.IVSRS||window.IVPR3||window.IVPR3T||window.IVHost?.daily),
    playing:interval.audio.isPlaying(),
    exercises:document.querySelectorAll('.iv-daily,.iv-pr5-drill,.iv-pr5-course,.iv-sth-remedy,.iv-x3-head').length
  }),protectedKeys);
  assert.deepEqual(state,{data:protectedKeys.map(k=>saved[k]??null),runner:false,playing:false,exercises:0});
}
async function choose(p,k,value) {
  await click(p,k);
  const row=p.locator(key(k+':'+value));
  await p.waitForSelector(key(k+'-pop')+'[open] .iv-menu button:focus');
  await row.scrollIntoViewIfNeeded();
  const box=await row.evaluate(el=>{
    const r=el.getBoundingClientRect();
    return {width:r.width,height:r.height,top:r.top,bottom:r.bottom,viewport:innerHeight,
      hits:[3,r.height/2,r.height-3].every(y=>el.contains(document.elementFromPoint(r.left+r.width/2,r.top+y)))};
  });
  assert.ok(box.hits && box.height>=44 && box.width>=44 && box.top>=-1 && box.bottom<=box.viewport+1,
    k+' '+value+' '+JSON.stringify(box));
  await row.click();
  assert.equal(await p.locator(':focus').getAttribute('data-k'),k);
}
async function expectNotes(p,midis) {
  await p.waitForFunction(n=>window.notes.length>=n,midis.length);
  assert.deepEqual(await p.evaluate(()=>window.notes),midis);
}
async function stop(p) {
  await click(p,'dock-stop');
  await p.waitForFunction(()=>!interval.audio.isPlaying());
  assert.equal(await p.locator('.iv-cmp .is-sounding,.iv-cmp .is-playing').count(),0);
}

for (const [width,height,theme] of [[412,749,'light'],[375,667,'dark'],[360,640,'light'],[320,600,'dark'],[808,325,'light'],[1366,768,'dark']]) {
  test('Direct comparison, reachable chord menus and spelling at '+width,async t=>{
    const p=await fresh(t,{width,height,theme,hash:'#/practice/today'});
    await p.waitForURL(base+'#/practice');
    await ready(p);
    assert.equal(await p.locator('.iv-cmp-summary').innerText(),'A falls to A♭. F and C stay put.');
    const labels=await p.locator('.iv-cmp-diagram .udf-n').evaluateAll(els=>Object.fromEntries(els.map(n=>[n.dataset.id,n.dataset.label])));
    assert.deepEqual(labels,{a0:'F',a1:'A',a2:'C',b0:'F',b1:'A♭',b2:'C'});
    await choose(p,'cmp-root','B');
    await choose(p,'cmp-from','aug');
    await choose(p,'cmp-to','sus4');
    await p.waitForURL(base+'#/practice/compare?root=B&from=aug&to=sus4');
    assert.equal(await p.locator(key('cmp-a')).innerText(),'Baug');
    assert.equal(await p.locator(key('cmp-b')).innerText(),'Bsus4');
    const layout=await p.locator('.iv-main').evaluate(async n=>{
      await document.fonts.ready;
      // On redraw the three chart canvases acquire their printed dimensions
      // on separate frames. Require a stable fit before changing the pair.
      let stable=0;
      for(let frame=0;frame<30 && stable<5;frame++) {
        await new Promise(requestAnimationFrame);
        stable=n.scrollWidth<=n.clientWidth+1 ? stable+1 : 0;
      }
      return {scroll:n.scrollWidth,client:n.clientWidth,stable};
    });
    assert.equal(layout.stable,5,JSON.stringify(layout));
    await click(p,'cmp-swap');
    await p.waitForURL(base+'#/practice/compare?root=B&from=sus4&to=aug');
    await unchanged(p);
  });
}

test('Old daily progress, pending grades and review history stay byte-identical through reload and redirects',async t=>{
  const hash='#/practice/changes?level=2&today=1&from=library%2FB11R';
  const p=await fresh(t,{saved:legacy,hash});
  await p.waitForURL(base+'#/practice/compare');
  await ready(p);
  await unchanged(p,legacy);
  await click(p,'cmp-swap');
  await click(p,'cmp-voice-1');
  await expectNotes(p,[[56],[57]]);
  await stop(p);
  await click(p,'nav-stand');
  await p.waitForSelector(key('stand-guide'));
  await unchanged(p,legacy);
  await p.reload({waitUntil:'domcontentloaded'});
  await p.waitForSelector(key('stand-guide'));
  await unchanged(p,legacy);
  for(const [path,target,selector] of [
    ['find-note?level=1&today=1&from=library%2FB11R','fretboard/shapes','.iv-place-fretboard .udf-board:visible'],
    ['hear-rhythm?level=1&today=1','library/E04',key('lib-back')],
    ['today','practice',key('cmp-both')]
  ]) {
    await p.goto(base+'#/practice/'+path,{waitUntil:'domcontentloaded'});
    await p.waitForURL(base+'#/'+target);
    await p.waitForSelector(selector);
    await unchanged(p,legacy);
  }
});

test('Each voice sounds exactly the two printed notes, with distinct attacks for shared tones',async t=>{
  const p=await fresh(t);
  await ready(p);
  for(const [i,a,b] of [[0,53,53],[1,57,56],[2,60,60]]) {
    await p.evaluate(()=>{notes.length=0;});
    await click(p,'cmp-voice-'+i);
    await p.waitForSelector('.iv-cmp-diagram .is-sounding[data-id=a'+i+']');
    assert.equal(await p.locator('.iv-cmp-diagram .is-sounding').count(),1);
    await expectNotes(p,[[a],[b]]);
    await p.waitForSelector('.iv-cmp-diagram .is-sounding[data-id=b'+i+']');
    assert.equal(await p.locator('.iv-cmp-diagram .is-sounding').count(),1);
    await p.waitForFunction(()=>!interval.audio.isPlaying());
    assert.equal(await p.locator('.iv-cmp .is-sounding,.iv-cmp .is-playing').count(),0);
  }
  await unchanged(p);
});

test('Stop cancels the second chord, navigating away cancels playback and muted controls stay silent',async t=>{
  const p=await fresh(t,{width:412,height:749});
  await ready(p);
  await p.waitForSelector('.iv-cmp-grip figure');
  const first=await p.locator('.iv-cmp-grip figure').first().evaluate(el=>el.dataset.midis.split(',').filter(Boolean).map(Number));
  for(const action of ['dock-stop','nav-stand']) {
    await p.evaluate(()=>{notes.length=0;});
    await click(p,'cmp-both');
    await expectNotes(p,[first]);
    if(action==='dock-stop')await stop(p);
    else await click(p,action);
    await p.waitForFunction(()=>!interval.audio.isPlaying());
    // The second chord would start after 1.4 beats at 75 bpm.
    await p.waitForTimeout(1250);
    assert.deepEqual(await p.evaluate(()=>notes),[first]);
  }
  await click(p,'nav-practice');
  await ready(p);
  await p.evaluate(()=>{notes.length=0;interval.context.setPrefs({sound:false});});
  await click(p,'cmp-both');
  await p.waitForSelector('.iv-receipt:visible');
  assert.match(await p.innerText('.iv-receipt'),/Sound is off/);
  await p.waitForTimeout(250);
  assert.deepEqual(await p.evaluate(()=>notes),[]);
  await unchanged(p);
});

test('Displayed frets produce concert F and Fm on guitar, re-entrant ukulele, bass and short-drone banjo',async t=>{
  const p=await fresh(t,{width:1366,height:768,theme:'dark'});
  await ready(p);
  const tunings=[
    ['guitar','standard',0,'right',[40,45,50,55,59,64]],
    ['guitar','standard',0,'left',[40,45,50,55,59,64]],
    ['ukulele','ukuleleHighG',2,'left',[67,60,64,69]],
    ['bass','bassStandard',0,'right',[28,33,38,43]],
    ['banjo','banjoOpenG',2,'left',[67,50,55,59,62]]
  ];
  let initial;
  for(const [instrument,tuning,capo,hand,open] of tunings) {
    await p.evaluate(ctx=>{notes.length=0;interval.context.set(ctx);},{instrument,tuning,capo,hand});
    await p.waitForFunction(()=>document.querySelectorAll('.iv-cmp-grip figure[data-midis]').length===2);
    const diagrams=await p.locator('.iv-cmp-grip figure').evaluateAll(figs=>figs.map(f=>{
      const markers=[...f.querySelectorAll('svg .udf-n .udf-n-shape[data-s]')].map(n=>{
        const rect=n.getBoundingClientRect();
        return [+n.dataset.s, rect.x+rect.width/2];
      }).sort(([a],[b])=>a-b);
      return {label:f.getAttribute('aria-label'),markers,midis:f.dataset.midis.split(',').map(x=>x===''?null:Number(x))};
    }));
    const expected=[];
    for(const [i,diagram] of diagrams.entries()) {
      const {label,markers,midis}=diagram;
      assert.match(label,i?/F minor/:/F major/);
      if(capo)assert.match(label,/capo 2/);
      const frets=label.split('Strings ')[1].split(', ');
      assert.equal(frets.length,open.length);
      const pitches=frets.map((f,s)=>f==='muted'?null:open[s]+(f==='open'?0:Number(f))+
        Math.max(0,capo-(instrument==='banjo'&&s===0?5:0)));
      assert.deepEqual(midis,pitches,instrument+' '+hand+' '+label);
      const heard=midis.filter(x=>x!=null);
      assert.deepEqual(new Set(heard.map(n=>n%12)),new Set([5,i?8:9,0]),label);
      assert.deepEqual(markers.map(([s])=>s),midis.flatMap((m,s)=>m==null?[]:[s]),'one marker per sounding string');
      for(let j=1;j<markers.length;j++)
        assert.equal(Math.sign(markers[j][1]-markers[j-1][1]),hand==='left'?-1:1,instrument+' '+hand);
      expected.push(heard);
    }
    if(instrument==='guitar'&&hand==='right')initial=expected;
    if(instrument==='guitar'&&hand==='left')assert.deepEqual(expected,initial,'left hand mirrors the chart without reordering the sound');
    await click(p,'cmp-both');
    await expectNotes(p,expected);
    await stop(p);
  }
  await unchanged(p);
});

test('A pin keeps the selected pair and setup across tabs and reload while the shared tempo stays live',async t=>{
  const home=await fresh(t,{width:412,height:749,hash:'#/stand',saved:legacy});
  await home.waitForSelector(key('stand-guide'));
  const p=await home.context().newPage();
  const custom='#/practice/compare?root=Db&from=sus4&to=min';
  await p.goto(base+custom,{waitUntil:'domcontentloaded'});
  await ready(p);
  const setup={instrument:'ukulele',tuning:'ukuleleHighG',capo:2,hand:'left',tonic:{letter:1,acc:0},scale:'dorian'};
  await p.evaluate(ctx=>interval.context.set(ctx),setup);
  assert.equal(await p.innerText(key('cmp-a')),'D♭sus4');
  await click(p,'stand-pin-here');
  await p.waitForSelector(key('stand-pin-here')+'[aria-pressed=true]');
  await home.waitForSelector(pins);
  assert.equal(await home.locator(pins).first().getAttribute('href'),custom);
  // Change just the first quality. from= is musical state on this route.
  await choose(p,'cmp-from','maj');
  const other=custom.replace('from=sus4','from=maj');
  await p.waitForURL(base+other);
  assert.equal(await p.getAttribute(key('stand-pin-here'),'aria-pressed'),'false');
  await click(p,'stand-pin-here');
  await home.waitForFunction(sel=>document.querySelectorAll(sel).length===2,pins);
  await p.close();
  await home.reload({waitUntil:'domcontentloaded'});
  await home.waitForSelector(pins);
  await home.evaluate(()=>interval.context.set({instrument:'guitar',tuning:'standard',capo:0,hand:'right',
    tonic:{letter:0,acc:0},scale:'major',tempo:117}));
  await home.waitForFunction(()=>document.querySelector('[data-k=stand-clip-tempo]').textContent.includes('117 bpm'));
  assert.deepEqual(await home.locator(pins).evaluateAll(links=>links.map(a=>a.hash).sort()),[custom,other].sort());
  await home.locator(pins+'[href="'+custom+'"]').click();
  await home.waitForURL(base+custom);
  await ready(home);
  const actual=await home.evaluate(()=>interval.context.get());
  for(const k of Object.keys(setup))assert.deepEqual(actual[k],setup[k],k);
  assert.equal(actual.tempo,117);
  assert.equal(await home.innerText(key('cmp-a')),'D♭sus4');
  assert.equal(await home.innerText(key('cmp-b')),'D♭m');
  await unchanged(home,legacy);
  await home.reload({waitUntil:'domcontentloaded'});
  await ready(home);
  assert.equal(await home.innerText(key('cmp-a')),'D♭sus4');
  assert.equal(await home.innerText(key('cmp-b')),'D♭m');
  await unchanged(home,legacy);
});
