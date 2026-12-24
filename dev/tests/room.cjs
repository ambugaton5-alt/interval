// The three-place layout (dev/design/ROOM.md). Run with node --test dev/tests/room.cjs. All profiles are disposable.
const {test,before,after} = require('node:test');
const assert = require('node:assert/strict');
const {chromium} = require('playwright');
const {spawn} = require('node:child_process');
const {once} = require('node:events');
let server, base;
before(async()=>{
  server=spawn(process.execPath,['dev/tools/serve.mjs','0'],{windowsHide:true});
  base=(await once(server.stdout,'data'))[0].toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0];
});
after(()=>server?.kill());
const key=k=>'[data-k="'+k+'"]';
const PLAY='.iv-dock .iv-jam-play';
async function open(t,route='?layout=room#/jam',width=1720,height=680){
  // One browser for each page. Chrome stops drawing after a few of these in one browser, in either layout.
  const browser=await chromium.launch({channel:'chrome',args:['--mute-audio']});
  const p=await browser.newPage({viewport:{width,height},permissions:[],serviceWorkers:'block'});
  p.setDefaultTimeout(9000);
  p.setDefaultNavigationTimeout(35000);
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  t.after(async()=>{await browser.close();assert.deepEqual(errors,[])});
  await p.addInitScript(()=>Object.defineProperty(navigator,'mediaDevices',{value:undefined}));
  await p.goto(base+route,{waitUntil:'domcontentloaded'});
  await p.waitForFunction(()=>window.interval);
  await p.evaluate(()=>document.fonts.ready);
  return p;
}
const go=(p,hash)=>p.evaluate(h=>location.hash=h.slice(1),hash);
const playing=p=>p.evaluate(()=>!!interval.api.audio.current()?.playing);
const until=(p,want)=>p.waitForFunction(w=>!!interval.api.audio.current()?.playing===w,want);
const label=p=>p.locator(PLAY).getAttribute('aria-label').then(a=>a||p.locator(PLAY).textContent());
const box=(p,sel)=>p.locator(sel).filter({visible:true}).first().boundingBox();

test('the layout is a choice: classic until chosen, remembered, and one press back',async t=>{
  const p=await open(t,'#/jam');
  assert.equal(await p.locator('.iv[data-room]').count(),0);
  await p.goto(base+'?layout=room#/jam',{waitUntil:'domcontentloaded'});
  await p.waitForSelector('.iv[data-room]');
  await p.goto(base+'#/fretboard',{waitUntil:'domcontentloaded'});
  await p.waitForSelector('.iv[data-room]');
  await p.locator(key('room-settings')).click();
  const classic=p.locator(key('set-layout')+' button, button'+key('set-layout:classic')).filter({hasText:'Classic'}).first();
  await Promise.all([p.waitForNavigation({waitUntil:'domcontentloaded'}),classic.click()]);
  await p.waitForFunction(()=>window.interval);
  await p.waitForSelector(key('nav-stand'));
  assert.equal(await p.locator('.iv[data-room]').count(),0);
});

test('the two bars and the song stay put on every page',async t=>{
  const p=await open(t);
  const spots=()=>p.evaluate(()=>['.iv-room-title','[data-k="room-play"]','[data-k="room-library"]','[data-k="room-tools"]','[data-k="room-find"]','.iv-dock .iv-jam-play','.iv-dock'].map(s=>{
    const r=document.querySelector(s).getBoundingClientRect();return [Math.round(r.x),Math.round(r.y)];
  }));
  await p.waitForSelector(PLAY);
  await p.waitForTimeout(600);
  const at=await spots();
  for(const hash of ['#/fretboard','#/fretboard/chords','#/fretboard/keys','#/library','#/library/practice','#/practice','#/library/chords/G','#/library/terms/dorian','#/stand']){
    await go(p,hash);
    await p.waitForTimeout(900);
    assert.deepEqual(await spots(),at,hash);
  }
});

test('every window opens in the same place, one at a time, clear of the neck',async t=>{
  const p=await open(t);
  await p.waitForSelector(PLAY);
  const side=()=>p.evaluate(()=>[...document.querySelectorAll('dialog.is-docked[open],.ivj-insp')].filter(e=>e.offsetWidth&&getComputedStyle(e).visibility!=='hidden').map(e=>{
    const r=e.getBoundingClientRect();return [r.x,r.y,r.right,r.bottom].map(Math.round);
  }));
  const opens=[
    ['Write',()=>p.locator(key('jam-write')).click()],
    ['Band',()=>p.locator(key('jam-response')).click()],
    ['Find',()=>p.keyboard.press('/')],
    ['Settings',()=>p.locator(key('room-settings')).click()],
    ['Key',()=>p.keyboard.press('k')],
    ['Tuner',()=>p.keyboard.press('t')],
    ['Metronome',()=>p.keyboard.press('m')],
  ];
  let slot;
  for(const [name,act] of opens){
    await act();
    await p.waitForTimeout(900);
    const now=await side();
    assert.equal(now.length,1,name+' opens alone: '+JSON.stringify(now));
    slot??=now[0];
    assert.deepEqual(now[0],slot,name);
    const neck=await box(p,'.iv-room-stage .udf-board, .iv-room-stage svg.udf-neck');
    assert.ok(neck.x+neck.width<=slot[0]+1,name+' covers the neck');
    const dock=await box(p,'.iv-dock');
    assert.ok(slot[3]<=dock.y+1,name+' covers the bottom bar');
    await p.keyboard.press('Escape');
    await p.waitForTimeout(500);
    assert.equal((await side()).length,0,name+' closes with Escape');
  }
});

test('the band plays on while pages change, and Space stops it from any of them',async t=>{
  const p=await open(t);
  await p.waitForSelector(PLAY);
  await p.waitForTimeout(800);
  for(const hash of ['#/fretboard','#/fretboard/chords','#/fretboard/boxes','#/library','#/library/chords/G','#/practice','#/library/practice']){
    await go(p,'#/jam');
    await p.waitForTimeout(500);
    await p.evaluate(()=>document.activeElement?.blur());
    await p.keyboard.press(' ');
    await until(p,true);
    await go(p,hash);
    await p.waitForTimeout(700);
    assert.equal(await playing(p),true,hash+' keeps the band');
    await p.evaluate(()=>document.activeElement?.blur());
    await p.keyboard.press(' ');
    await until(p,false);
  }
});

test('Space types in a search field, plays after a click, and presses a key reached with Tab',async t=>{
  const p=await open(t);
  await p.waitForSelector(PLAY);
  await p.waitForTimeout(800);
  await p.keyboard.press('/');
  await p.keyboard.type('a minor');
  assert.equal(await p.locator(key('find-input')).inputValue(),'a minor');
  assert.equal(await playing(p),false);
  await p.keyboard.press('Escape');
  await p.locator(key('room-library')).click();
  await p.waitForSelector(key('lib-q'));
  await p.locator(key('lib-q')).click();
  await p.keyboard.type('open g');
  assert.equal(await p.locator(key('lib-q')).inputValue(),'open g');
  assert.equal(await playing(p),false);
  await p.locator(key('room-play')).click();
  await p.locator(key('room-view:fretboard')).click();
  await p.waitForTimeout(500);
  await p.keyboard.press(' ');
  await until(p,true);
  await p.keyboard.press(' ');
  await until(p,false);
  await p.locator(key('room-tools')).focus();
  await p.keyboard.press('Tab');
  await p.keyboard.press(' ');
  await p.waitForSelector('.iv-find.is-docked');
  assert.equal(await playing(p),false);
});

test('Practice plays from the same key as everything else',async t=>{
  const p=await open(t,'?layout=room#/library/practice');
  await p.waitForSelector('.iv-study [data-main]',{state:'attached'});
  await p.waitForFunction(()=>/Play/.test(document.querySelector('.iv-room-now strong')?.textContent));
  await p.locator(PLAY).click();
  await until(p,true);
  await p.locator(PLAY).click();
  await until(p,false);
});

test('reading, the chord book and terms open beside the neck and close back to it',async t=>{
  const p=await open(t);
  await p.waitForSelector(PLAY);
  await go(p,'#/library/chords/G');
  await p.waitForSelector(key('room-close'));
  assert.ok(await p.locator('.iv-room-stage').isVisible());
  await p.locator(key('room-close')).click();
  await p.waitForFunction(()=>location.hash.startsWith('#/jam'));
  await go(p,'#/library/terms/dorian');
  await p.waitForSelector('.iv-term-card[data-dock=room]');
  await p.keyboard.press('Escape');
  await p.waitForFunction(()=>!document.querySelector('.iv-term-card'));
});

test('the Library lists every lesson once',async t=>{
  const p=await open(t,'?layout=room#/library');
  await p.waitForSelector('.iv-s3-allcols a');
  const seen=await p.evaluate(()=>{
    const hrefs=[...document.querySelectorAll('.iv-s3-allcols a')].map(a=>a.getAttribute('href').slice(10));
    const refs=interval.api.content.readings.filter(r=>r.kind==='reference').map(r=>r.id);
    return {hrefs,missing:refs.filter(id=>!hrefs.includes(id))};
  });
  assert.equal(new Set(seen.hrefs).size,seen.hrefs.length);
  assert.ok(seen.hrefs.length>90,String(seen.hrefs.length));
  assert.deepEqual(seen.missing,[]);
});

test('Find offers pins and what was open last before a word is typed',async t=>{
  const p=await open(t);
  await p.waitForSelector(PLAY);
  // Pages are remembered from the first press on.
  await p.locator(key('room-library')).click();
  await p.waitForFunction(()=>window.IVStand);
  await go(p,'#/library/chords/G');
  await p.waitForTimeout(3000);
  await go(p,'#/fretboard/modes');
  await p.waitForTimeout(3000);
  await p.keyboard.press('/');
  await p.waitForSelector('.iv-find-item');
  const groups=await p.locator('.iv-find-group').allTextContents();
  assert.equal(groups[0],'Recent');
});

test('the bottom bar fits every width that has a room',async t=>{
  // A fresh window for each width: a page behind another gets no resize event.
  for(const width of [1720,1530,1410,1390,1110]){
    const p=await open(t,'?layout=room#/jam',width,768);
    await p.waitForSelector(PLAY);
    for(const hash of ['#/jam','#/fretboard','#/fretboard/chords']){
      await go(p,hash);
      await p.waitForTimeout(900);
      const [end,write,step,inner]=await p.evaluate(()=>{
        const keys=[...document.querySelectorAll('.iv-room-neck :is(button,summary)')].filter(e=>e.offsetWidth&&!e.closest('.iv-menu'));
        return [Math.max(...keys.map(e=>e.getBoundingClientRect().right)),document.querySelector('[data-k=jam-write]').getBoundingClientRect().x,document.querySelector('.iv').dataset.snug,innerWidth];
      });
      assert.ok(end<=write,`${width} ${hash}: ${end} > ${write} at step "${step}", inner width ${inner}`);
    }
  }
});

const SIZES=[[1720,680],[412,749],[808,325],[768,1024],[1000,700]];
const songs=[['four-chords-g','Four Chords in G'],['heavy-riff-pocket','Heavy Riff'],['jazz-bebop-blues','Bebop']];
const load=async(p,[id,name])=>{
  await p.locator(key('ivs-song')).filter({visible:true}).first().click();
  await p.locator(key('ivj-tl-q')).filter({visible:true}).fill(name);
  await p.locator(key('ivj-pre-v2-'+id)).filter({visible:true}).first().click();
  await p.waitForTimeout(900);
  await p.keyboard.press('Escape');
  await p.waitForTimeout(600);
};

test('with any song open the neck starts in the top quarter and its chords stay above Play',async t=>{
  for(const [width,height] of SIZES){
    const p=await open(t,'?layout=room#/jam',width,height);
    await p.waitForSelector(PLAY);
    for(const song of songs){
      const [id]=song;
      await load(p,song);
      const at=await p.evaluate(()=>{
        const r=s=>document.querySelector(s).getBoundingClientRect();
        return {neck:r('.iv-jam-neck').y/innerHeight,chords:r(document.querySelector('.ivj-pair') ? '.ivj-pair' : '.iv-jam-rail').bottom,dock:r('.iv-dock').y};
      });
      assert.ok(at.neck<=.25,`${width} ${id}: the neck starts at ${at.neck}`);
      assert.ok(at.chords<=at.dock+1,`${width} ${id}: chords end at ${at.chords}, Play starts at ${at.dock}`);
    }
  }
});

test('Count-in is beside Loop',async t=>{
  for(const [width,height] of SIZES.slice(0,3)){
    const p=await open(t,'?layout=room#/jam',width,height);
    await p.waitForSelector(PLAY);
    const count=()=>p.locator('.ivj-looppop [aria-checked]').filter({hasText:'Count-in'}).getAttribute('aria-checked');
    await p.locator('.ivj-looppop summary').click();
    const was=await count();
    await p.locator('.ivj-looppop [aria-checked]').filter({hasText:'Count-in'}).click();
    await p.waitForTimeout(300);
    if(!await p.locator('.ivj-looppop[open]').count()) await p.locator('.ivj-looppop summary').click();
    assert.notEqual(await count(),was);
  }
});

test('the menu by the song’s name pins, copies a link with the key, saves and prints',async t=>{
  for(const [width,height] of SIZES.slice(0,3)){
    const p=await open(t,'?layout=room#/jam',width,height);
    await p.waitForSelector(PLAY);
    await p.locator('.iv-room-more summary').click();
    const names=await p.locator('.iv-room-more .iv-menu').textContent();
    for(const name of ['Pin this page','Copy a link','Save as a picture','Print a study sheet']) assert.ok(names.includes(name),name);
    assert.equal(names.includes('Settings'),width<1100);
    // A test browser has no clipboard, so the message shows the address itself.
    await p.locator('.iv-room-more button').filter({hasText:'Copy a link'}).click();
    await p.waitForSelector('.iv-receipt:not([hidden])');
    assert.match(await p.locator('.iv-receipt').textContent(),/link (copied|ready.*#\/fretboard\?fb=)/);
  }
});

test('a phone has the same room: five words, one row of tabs, and Stop never covered',async t=>{
  for(const [width,height] of [[412,749],[360,640],[808,325]]){
    const p=await open(t,'?layout=room#/jam',width,height);
    await p.waitForSelector(PLAY);
    const words=await p.locator('.iv-rail').filter({visible:true}).innerText();
    for(const word of ['Play','Practice','Library','Tools','Find']) assert.ok(words.includes(word),word);
    assert.deepEqual(await p.locator('.iv-room-stagenav :is(button,a)').allTextContents(),['Song','Neck','Boxes','Chords']);
    await p.locator(PLAY).click();
    await until(p,true);
    const clear=()=>p.evaluate(sel=>{
      const e=document.querySelector(sel),r=e.getBoundingClientRect();
      return e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))&&document.documentElement.scrollWidth<=innerWidth;
    },PLAY);
    for(const step of [()=>p.locator(key('jam-response')).click(),()=>p.locator(key('jam-write')).click(),()=>p.locator(key('room-find')).click(),()=>p.keyboard.press('Escape'),
      ()=>go(p,'#/fretboard'),()=>go(p,'#/fretboard/boxes'),()=>go(p,'#/fretboard/chords'),()=>go(p,'#/library'),()=>go(p,'#/library/E05'),()=>go(p,'#/library/practice'),()=>go(p,'#/practice'),()=>go(p,'#/fretboard/keys')]){
      await step();
      await p.waitForTimeout(700);
      assert.ok(await clear(),`${width}: ${step}`);
      assert.ok(await playing(p),`${width}: ${step}`);
    }
    await p.locator(PLAY).click();
    await until(p,false);
  }
});

test('turning the phone, or the window, keeps the band playing and the page',async t=>{
  const p=await open(t,'?layout=room#/jam',412,749);
  await p.waitForSelector(PLAY);
  await p.locator(PLAY).click();
  await until(p,true);
  for(const [width,height,form] of [[808,325,'side'],[1720,680,'desk'],[412,749,'hand'],[808,325,'side']]){
    await p.setViewportSize({width,height});
    await p.waitForFunction(f=>document.querySelector('.iv').dataset.room===f,form);
    await p.waitForTimeout(700);
    assert.ok(await playing(p),form);
    const neck=await box(p,'.iv-jam-neck');
    assert.ok(neck.y<=height*.25,`${form}: ${neck.y}`);
  }
  await go(p,'#/library/E05');
  await p.waitForTimeout(700);
  await p.setViewportSize({width:412,height:749});
  await p.waitForFunction(()=>document.querySelector('.iv').dataset.room==='hand');
  assert.ok(await p.locator('#iv-main').isVisible());
});

test('a phone keeps every control the neck has, and widening the window hands them to the bar',async t=>{
  for(const [width,height] of [[412,749],[360,640],[808,325]]){
    const p=await open(t,'?layout=room#/jam',width,height);
    await p.waitForSelector(PLAY);
    const cut=()=>p.evaluate(()=>[...document.querySelectorAll('.iv-dock button,.iv-room-head button,.iv-room-stage :is(.iv-neckbar,.iv-jg-bar) :is(.iv-mbtn,.iv-nbkey,.iv-stepper button)')].filter(b=>b.getClientRects().length&&!b.closest('.iv-menu')).filter(b=>{const r=b.getBoundingClientRect();return r.left<0||r.right>innerWidth+.5}).map(b=>b.dataset.k));
    assert.deepEqual(await cut(),[],`${width}: every key is on the screen`);
    for(const k of ['jg-nb-show','jg-nb-labels','jg-nb-more','jg-prev','jg-next']) assert.ok(await p.locator('.iv-room-stage '+key(k)).filter({visible:true}).count(),`${width}: ${k}`);
    const more=await p.locator('.iv-room-stage details:has('+key('jg-nb-more')+'), .iv-room-stage '+key('jg-nb-more')).first().textContent();
    for(const name of ['Chord shapes','Whole neck',...(width<height ? ['Large charts'] : [])]) assert.ok(more.includes(name),`${width}: ${name}`);
    await go(p,'#/fretboard');
    await p.waitForTimeout(1200);
    assert.ok(await p.locator('.iv-room-stage .iv-neckbar .iv-mbtn').filter({visible:true}).count()>1);
    assert.deepEqual(await cut(),[],`${width}: every key is on the screen in Neck`);
    await p.setViewportSize({width:1720,height:680});
    await p.waitForFunction(()=>document.querySelector('.iv').dataset.room==='desk');
    await p.waitForTimeout(900);
    assert.ok(await p.locator('.iv-room-neckbar .iv-mbtn').filter({visible:true}).count()>1,'the bar holds the neck’s controls');
  }
});
