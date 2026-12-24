// The Practice studies as one place: names, the row between them, Pin, Back, Start over and the marks.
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
const studies = [
  ['minor','Major to minor','#/library/practice'],
  ['shuffle','Quick change','#/library/practice?step=shuffle'],
  ['position','Five frets','#/library/practice?step=position'],
  ['modes','Parallel modes','#/library/practice?step=modes'],
  ['one','One note','#/library/practice?step=one'],
  ['caged','Follow the light','#/library/practice?step=caged']];
const names = studies.map(s=>s[1]);
const passage = '#/library/practice?step=modes&home=E&pair=3&song=green-line&bar=3';

async function open(t,{width=1366,height=768,theme='light',stand}={}) {
  const p = await browser.newPage({serviceWorkers:'block',viewport:{width,height}});
  const errors = [];
  p.on('pageerror',e=>errors.push(e.message));
  t.after(async()=>{await p.close();assert.deepEqual(errors,[])});
  await p.addInitScript(({theme,stand})=>{
    localStorage.setItem('interval.tour.v1','done');
    if (!localStorage.getItem('interval.prefs.v1')) localStorage.setItem('interval.prefs.v1',JSON.stringify({theme}));
    if (stand && !localStorage.getItem('interval.stand.v1')) localStorage.setItem('interval.stand.v1',JSON.stringify(stand));
  },{theme,stand});
  return p;
}
const at = async (p,name) => p.waitForFunction(name=>[...document.querySelectorAll('.iv-study .iv-itabs [aria-current=page]')].some(e=>e.checkVisibility() && e.textContent===name),name);
const hash = p => p.evaluate(()=>location.hash);
const keys = (p,sel) => p.locator('.iv-sth-pins a.iv-st-key'+sel).evaluateAll(els=>els.map(a=>['.iv-st-place','strong'].map(s=>a.querySelector(s).textContent)));

test('one press takes you from any study to any other, and each can be pinned',async t=>{
  const p = await open(t);
  for (const [,from,href] of [...studies,[null,'Parallel modes',passage]]) {
    await p.goto(base+href);
    await at(p,from);
    assert.deepEqual(await p.locator('.iv-study .iv-itabs a').allTextContents(),names,from);
    assert.equal(await p.locator('.iv-study .iv-st-pinbtn').count(),1,from+' has one Pin');
    for (const [k,to] of studies.filter(s=>s[1]!==from)) {
      await p.click(key('study-'+k));
      await at(p,to);
      await p.goBack();
      await at(p,from);
    }
  }
  assert.ok((await hash(p)).includes('song=green-line'));
});

test('Home, its pins and Recent use the name of the study they open, and old saves are left alone',async t=>{
  const now = Date.now();
  const stand = {v:1,seen:{},pins:[
    {id:'old',place:'library',href:'#/library/practice?step=shuffle&part=neck',title:'Major to minor',sub:'Practice · 10 min',at:now},
    {id:'older',place:'library',href:'#/library/practice?step=position',title:'Major to minor',sub:'Practice · 10 min',at:now},
    {id:'song',place:'library',href:passage,title:'Major to minor',sub:'Practice · 10 min',at:now}]};
  const p = await open(t,{stand});
  const saved = () => p.evaluate(()=>JSON.parse(localStorage.getItem('interval.stand.v1')).pins.filter(x=>x.title==='Major to minor').length);
  await p.goto(base+'#/');
  await p.waitForSelector(key('stand-practice'));
  assert.deepEqual(await keys(p,''),[['Practice','Quick change'],['Practice','Five frets'],['Practice','Green Line']]);
  assert.match(await p.innerText('.iv-sth-pins'),/Neck/);
  assert.equal(await saved(),3,'the saved pins keep the title they were saved with');
  assert.match(await p.innerText(key('stand-practice')),/Major to minor/);

  // Play something in each study. Home then opens that one, under its name.
  for (const [k,name,play] of [['one','One note','one-play'],['modes','Parallel modes','mode-loop'],['shuffle','Quick change','shuffle-loop'],
    ['position','Five frets','five-hear'],['minor','Major to minor','study-loop']]) {
    await p.goto(base+studies.find(s=>s[0]===k)[2]);
    await p.click(key(play));
    await p.waitForFunction(()=>JSON.parse(localStorage.getItem('interval.stand.v1')).checkpoint?.href===location.hash);
    await p.keyboard.press('Escape');
    await p.goto(base+'#/');
    await p.waitForSelector(key('stand-practice'));
    assert.match(await p.innerText(key('stand-practice')),new RegExp(name));
    await p.click(key('stand-practice'));
    await at(p,name);
    assert.equal(await p.innerText(key('lib-back')),'Home');
  }

  // A pin takes the address on show, so two keys in One note are two pins.
  await p.goto(base+'#/library/practice?step=one');
  await p.click('.iv-study .iv-st-pinbtn');
  await p.click(key('one-loop-two'));
  assert.equal(await p.getAttribute('.iv-study .iv-st-pinbtn','aria-pressed'),'false');
  await p.goto(base+'#/');
  await p.waitForSelector(key('stand-practice'));
  assert.deepEqual((await keys(p,':not([data-pin=""])')).map(x=>x[1]).sort(),['Five frets','Green Line','One note','Quick change']);
  for (const [place,name] of await keys(p,'[data-pin=""]')) assert.ok(place==='Practice' && names.includes(name),place+' '+name);
  assert.ok(await p.locator('.iv-sth-pins a.iv-st-key[data-pin=""]').count()>=2);
});

test('the end of each study offers Start over and the next one, at the tempo you were using',async t=>{
  const p = await open(t);
  const on = () => p.innerText(key('study-on'));
  const walk = async (href,steps,next,again) => {
    await p.goto(base+href);
    for (const step of steps) {
      assert.equal(await on(),'Next · '+step);
      assert.equal(await p.locator(key('study-again')+':visible').count(),0,'Start over waits for the end');
      const was = await p.locator('.iv-study').innerText();
      await p.click(key('study-on'));
      await p.waitForFunction(was=>document.querySelector('.iv-study').innerText!==was,was);
    }
    assert.equal(await on(),'Next · '+next);
    const end = await hash(p);
    assert.equal(await p.innerText(key('study-again')),'Start over');
    await p.click(key('study-again'));
    await p.waitForFunction(()=>!document.querySelector('[data-k=study-again]')?.checkVisibility());
    assert.equal(await hash(p),again);
    await p.goto(base+end);
    await p.click(key('study-on'));
    await at(p,next);
  };
  await walk('#/library/practice',['With the band','Another song'],'Quick change','#/library/practice');
  await walk('#/library/practice?step=shuffle&tempo=84',['Neck','Time','Music','Another song'],'Five frets','#/library/practice?step=shuffle&part=ear&tempo=84');
  await walk('#/library/practice?step=position',['Triad line','Shift scales'],'Parallel modes','#/library/practice?step=position&lo=5&row=2&lens=fixed&bar=0');

  // The other two have no steps. They always offer the next, and Start over once there is something to undo.
  await p.goto(base+'#/library/practice?step=modes');
  assert.equal(await on(),'Next · One note');
  assert.equal(await p.locator(key('study-again')+':visible').count(),0);
  await p.click(key('mode-darker'));
  await p.waitForSelector('.is-form button:text-is("E Phrygian")');
  await p.click(key('study-again'));
  await p.waitForSelector('.is-form button:text-is("E Dorian")');
  assert.equal(await p.locator(key('study-again')+':visible').count(),0);
  await p.click(key('study-on'));
  await at(p,'One note');
  assert.equal(await on(),'Next · Follow the light');
});

test('Back leaves for the page you came from, however many studies you opened',async t=>{
  const p = await open(t);
  for (const [from,link,label] of [
    ['#/library','shelf-practice','Library'],
    ['#/practice/compare','cmp-practice','Compare chords'],
    ['#/fretboard/modes?tonic=D&mode=dorian&view=parallel','sr-parallel','Mode ruler'],
    ['#/library/FS02','','Lesson']]) {
    await p.goto(base+from);
    const door = p.locator(link && await p.locator(key(link)).count() ? key(link) : '#iv-main a[href^="#/library/practice"]:visible').first();
    await door.click();
    await p.waitForSelector('.iv-study .iv-itabs');
    assert.match(await p.innerText(key('lib-back')),new RegExp(label),from);
    await p.click(key('study-one'));
    await at(p,'One note');
    await p.click(key('study-on'));
    await at(p,'Follow the light');
    assert.match(await p.innerText(key('lib-back')),new RegExp(label),from);
    await p.click(key('lib-back'));
    await p.waitForFunction(from=>location.hash.startsWith(from),from.split('?')[0]);
    await p.locator('.iv-study').first().waitFor({state:'hidden'});
  }
});

// WCAG relative luminance from a computed rgb().
const ratio = (a,b) => {
  const l = c => c.match(/[\d.]+/g).slice(0,3).map(v=>(v/=255)<=.03928 ? v/12.92 : ((v+.055)/1.055)**2.4).reduce((s,v,i)=>s+v*[.2126,.7152,.0722][i],0);
  const [x,y] = [l(a),l(b)].sort((m,n)=>n-m);
  return (x+.05)/(y+.05);
};
test('home is the one shared blue square in the studies and on both Mode rulers',async t=>{
  for (const theme of ['light','dark']) {
    const p = await open(t,{theme});
    const mark = name => p.evaluate(name=>{
      const el = document.querySelector('.iv').appendChild(document.createElement('i'));
      el.style.color = 'var('+name+')';
      const color = getComputedStyle(el).color;
      el.remove();
      return color;
    },name);
    const paint = (sel,ink) => p.locator(sel).evaluateAll((els,ink)=>els.map(e=>[getComputedStyle(e)[ink ? 'fill' : 'backgroundColor'],getComputedStyle(e)[ink ? 'fill' : 'color']]),ink);

    await p.goto(base+'#/library/practice?step=modes');
    await p.click('.is-notes summary');
    await p.waitForSelector('.pm-home');
    const home = await mark('--mark-home'), letter = await mark('--mark-letter');
    const homes = await paint('.pm-home');
    assert.equal(homes.length,4);
    for (const [face,text] of homes) assert.deepEqual([face,text],[home,letter],theme);
    assert.ok(ratio(home,letter)>=4.5,theme+' '+ratio(home,letter));
    assert.ok(await p.$eval(key('sel-mode-home'),e=>parseFloat(getComputedStyle(e).paddingLeft))>=10,'the Home note picker has room');

    // The ruler inside a lesson: its 1 and 8 match its own key.
    await p.goto(base+'#/library/LX-MODES');
    await p.waitForFunction(()=>document.querySelector('.ivsr.is-embed .f-home') || !document.querySelector('#iv-main')?.scrollBy(0,400),null,{polling:100});
    const ruler = p.locator('.ivsr.is-embed').first();
    assert.ok(await ruler.locator('.f-home').count()>=2);
    assert.equal(await ruler.locator('.f-red').count(),0);
    for (const [fill] of await paint('.ivsr.is-embed .f-home',true)) assert.equal(fill,home,theme);
    assert.equal(await ruler.locator('.ivsr-legend span',{hasText:'Home'}).first().locator('rect').evaluate(e=>getComputedStyle(e).fill),home);

    await p.goto(base+'#/fretboard/modes?tonic=C&mode=ionian&view=relative');
    await p.waitForSelector('.sr-stock .sr-home:not(.sr-root)');
    assert.deepEqual(await p.evaluate(()=>{
      const el = document.querySelector('.ivsr.sr-stock'), probe = el.appendChild(document.createElement('i'));
      const out = ['--sr-home','--sr-root'].map(v=>{probe.style.color='var('+v+')';return getComputedStyle(probe).color});
      probe.remove();
      return out;
    }),[home,await mark('--mark-root')],theme);
  }
});

// Follow the light has the whole neck in place of this sheet.
test('the sheet, its row and its main key stay put in every study, at rest and with the band',async t=>{
  for (const [width,height,theme] of [[3440,1360,'dark'],[1720,1360,'light'],[1366,768,'light']]) {
    const p = await open(t,{width,height,theme});
    let first;
    const look = async name => {
      const now = await p.evaluate(()=>{
        const box = s => document.querySelector('.iv-place:not([hidden]) .iv-study '+s).getBoundingClientRect(), main = document.getElementById('iv-main');
        const top = box('.is-top'), h1 = box('h1'), tabs = box('.iv-itabs'), row = box('.is-steps'), sheet = box('.is-paper'), play = box('.is-sounds>.iv-btn');
        return {scrolls:main.scrollHeight>main.clientHeight+1,spill:document.documentElement.scrollWidth>document.documentElement.clientWidth,
          place:[top.left,top.right,h1.left,h1.top,(tabs.left+tabs.right)/2,row.top,row.height,sheet.left,sheet.top,sheet.width,sheet.height,play.left,play.top,play.width].map(Math.round)};
      });
      assert.deepEqual([now.scrolls,now.spill],[false,false],name+' at '+width);
      now.place.forEach((v,i)=>assert.ok(Math.abs(v-(first ||= now.place)[i])<=1,name+' at '+width+' '+now.place+' beside '+first));
    };
    for (const [,name,href] of [...studies.filter(s=>s[0]!=='caged'),[null,'Parallel modes',passage]]) {
      await p.goto(base+href);
      await at(p,name);
      await p.waitForSelector('.is-sheet>*');
      await look(name);
    }
    for (const [href,start] of [['#/library/practice?step=repeat','study-band'],['#/library/practice?step=shuffle&part=music','study-band'],
      ['#/library/practice?step=position','study-band'],[passage,'study-band'],['#/library/practice?step=one','one-play']]) {
      await p.goto(base+href);
      await p.click(key(start));
      await p.waitForFunction(()=>IntervalBand.position()?.counting && document.querySelector('.iv-dock:not([hidden])'));
      await look(href+' with the band');
      await p.click(key(start));
      await look(href+' after Stop');
    }
  }
});
