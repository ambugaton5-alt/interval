// The grey look (dev/src/page/blocks/71-iv-plain.css) has no colour, picture, soft shadow or capitals of its own, corners
// of at most 8px and five text sizes. This opens every page and panel and names each part that breaks a rule.
// Run with node --test dev/tests/plain_look.cjs. All profiles are disposable.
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

// Drawings. The look does not style what is inside them.
const DRAWN='svg,canvas,img,video,iframe,.udf-scroller,.udf-canvas,.iv-mk-legend,[data-k=jam-play],.iv-song-disc';
// These wait for Owner's finished fretboard: note and degree colours, chord charts, small necks. Once it is settled, empty this list.
const WAITING='.iv-at-mini,.iv-cf-ch,.iv-cf-fnkey,.iv-tool-bar,.udf-key-sym,.iv-ln-sw,.sr-delta,.sr-step,.sr-tint,.iv-cmp-voices,.ivc-tone,.ivc-chart-key,.ivc-grid,.fw-chart,.iv-study :is(.is-moved,.is-tone,.is-scale,.is-root,.is-held)';
// Names set large on purpose: a chord, a tuned note, the wordmark. A lesson has its own three reading sizes.
const LARGE='.iv-jam-sym,.one-job strong,.ivc-h1,.ivtn-big,.fw-wm,.ivp-dial,.udf-q,.iv-prose,.iv-ln-fig-lead,.iv-ln-caption,.iv-tool-varnote';

const strays=([DRAWN,WAITING,LARGE])=>{
  const rgb=s=>{const m=(s.match(/-?[\d.]+(?:e-?\d+)?/g)||[]).map(Number);if(m.length<3)return null;const k=s.startsWith('color(')?255:1;return [m[0]*k,m[1]*k,m[2]*k,m[3]??1]};
  const hue=c=>c&&c[3]>.04?Math.max(...c.slice(0,3))-Math.min(...c.slice(0,3)):0;
  const lum=c=>{const [r,g,b]=c.slice(0,3).map(v=>(v/=255)<=.04045?v/12.92:((v+.055)/1.055)**2.4);return .2126*r+.7152*g+.0722*b};
  const root=getComputedStyle(document.querySelector('.iv')), sizes=[1,2,3,4,5].map(n=>parseFloat(root.getPropertyValue('--t'+n)));
  const sheet=rgb(root.backgroundColor), ink=rgb(root.color);
  const out=new Map();
  const add=(e,why,value)=>{
    const name=(e.getAttribute('class')||'').split(/\s+/).filter(x=>x&&!x.startsWith('is-')).slice(0,3).join('.');
    const host=(e.parentElement?.closest('[class]')?.getAttribute('class')||'').split(/\s+/)[0];
    out.set(`${why}: ${e.tagName.toLowerCase()}${name&&'.'+name} in .${host}`,`${value} “${(e.textContent||'').trim().slice(0,24)}”`);
  };
  for(const e of document.querySelectorAll('.iv *')){
    if(e.closest(DRAWN)||e.closest(WAITING))continue;
    const r=e.getBoundingClientRect();
    if(r.width<4||r.height<4||!e.checkVisibility({opacityProperty:true,visibilityProperty:true}))continue;
    for(const pseudo of [null,'::before','::after']){
      const t=getComputedStyle(e,pseudo), at=pseudo||'';
      if(pseudo&&(t.content==='none'||t.content==='normal'||t.display==='none'))continue;
      const fill=rgb(t.backgroundColor);
      if(hue(fill)>7)add(e,'colour'+at,t.backgroundColor);
      // a solid fill is the sheet or its ink, and what is chosen has a rule under it, not a block behind it
      else if(!pseudo&&fill?.[3]>.9&&r.height>12&&![sheet,ink].some(c=>c.every((v,i)=>i>2||Math.abs(v-fill[i])<4)))add(e,'fill',t.backgroundColor);
      else if(!pseudo&&fill?.[3]>.02&&fill[3]<=.9&&e.matches('.is-on,.active,[aria-pressed=true],[aria-checked=true],[aria-selected=true],[aria-current]')&&!e.matches(':hover'))add(e,'block behind a choice',t.backgroundColor);
      // a fade at an edge and a drawn arrow are allowed
      if(/url\(|gradient/.test(t.backgroundImage)&&!/^linear-gradient\(90deg|data:image\/svg/.test(t.backgroundImage))add(e,'picture'+at,t.backgroundImage.slice(0,70));
      if(!pseudo&&t.borderImageSource!=='none')add(e,'picture'+at,t.borderImageSource.slice(0,70));
      if(t.boxShadow!=='none')for(const s of t.boxShadow.split(/,(?![^(]*\))/)){
        const colour=s.match(/(rgba?|color)\([^)]*\)/)?.[0]||'', c=rgb(colour), px=(s.replace(colour,'').match(/-?[\d.]+px/g)||[]).map(parseFloat);
        if(!c||c[3]<=.03)continue;
        // one soft shadow exists, under what floats: a menu, a message, a term card, a small window
        if(px[2]>0&&!(px[1]===8&&px[2]===24&&c[3]<=.17))add(e,'shadow'+at,s.trim());
        if(hue(c)>7)add(e,'colour'+at,s.trim());
      }
      for(const s of ['Top','Bottom','Left'])if(parseFloat(t[`border${s}Width`])&&t[`border${s}Style`]!=='none'&&hue(rgb(t[`border${s}Color`]))>7)add(e,'colour'+at,t[`border${s}Color`]);
      const corner=parseFloat(t.borderTopLeftRadius), round=t.borderTopLeftRadius.endsWith('%')||Math.abs(r.width-r.height)<2&&corner>=r.width/2;
      if(corner>8&&!round&&(fill?.[3]>.04||t.boxShadow!=='none'||parseFloat(t.borderTopWidth)&&rgb(t.borderTopColor)?.[3]>.04))add(e,'corner'+at,t.borderTopLeftRadius);
    }
    const words=[...e.childNodes].filter(n=>n.nodeType===3).map(n=>n.data).join('').trim();
    if(!words)continue;
    const t=getComputedStyle(e), size=parseFloat(t.fontSize);
    if(t.textTransform==='uppercase'&&/[a-z]/.test(words))add(e,'capitals','');
    if(hue(rgb(t.color))>14)add(e,'colour',t.color);
    if(size&&!e.closest(LARGE)&&!sizes.some(s=>Math.abs(s-size)<.3))add(e,'text size',size+'px');
    if(e.closest('[disabled],[aria-disabled=true],[inert]'))continue;
    let under=null;
    for(let u=e;u&&!under;u=u.parentElement){const c=rgb(getComputedStyle(u).backgroundColor);if(c?.[3]>.9)under=c}
    const colour_=rgb(t.color);
    if(under&&colour_){const seen=colour_.slice(0,3).map((v,i)=>v*colour_[3]+under[i]*(1-colour_[3])), a=lum(seen), b=lum(under), ratio=(Math.max(a,b)+.05)/(Math.min(a,b)+.05);if(ratio<4.5)add(e,'faint text',ratio.toFixed(1))}
  }
  return [...out];
};

const PAGES=['jam','fretboard','fretboard/boxes','fretboard/chords','fretboard/keys','fretboard/intervals','fretboard/modes','fretboard/common','practice/compare',
  'library','library/B03','library/FS02','library/BTS-MIAB','library/E33','library/terms','library/chords','library/chords/G'];
// Chrome can stop drawing after many pages, so a press does not wait for the page to hold still
const press=l=>l.click({force:true});
const word=(p,text)=>press(p.getByText(text,{exact:true}).filter({visible:true}).last());
const PANELS={
  Key:p=>p.keyboard.press('k'), Tuner:p=>p.keyboard.press('t'), Pulse:p=>p.keyboard.press('m'), Find:p=>p.keyboard.press('/'),
  Songs:p=>press(p.locator('[data-k=ivs-song]').filter({visible:true}).first()), Band:p=>word(p,'Band'), Write:p=>word(p,'Write'),
};
const WINDOWS={
  'library/B03':p=>press(p.locator('.iv-prose .iv-term').first()),
  'library/terms':p=>press(p.locator('[data-k=terms-jump]')),
  'fretboard/modes':p=>word(p,'Filter notes'),
};

for(const [name,width,height,colorScheme] of [['a desk by day',1720,680,'light'],['a desk at night',1720,680,'dark'],['a phone',412,749,'light']])
test('nothing on '+name+' brings back a colour, a shadow or a size of its own',async t=>{
  const browser=await chromium.launch({channel:'chrome',args:['--mute-audio']});
  const p=await browser.newPage({viewport:{width,height},colorScheme,permissions:[],serviceWorkers:'block'});
  p.setDefaultTimeout(9000);
  const errors=[], found=new Map();
  p.on('pageerror',e=>errors.push(e.message));
  t.after(()=>browser.close());
  await p.addInitScript(()=>Object.defineProperty(navigator,'mediaDevices',{value:undefined}));
  await p.goto(base+'?layout=room&look=plain&paper=grey#/jam',{waitUntil:'domcontentloaded'});
  await p.waitForFunction(()=>window.interval);
  await p.evaluate(()=>document.fonts.ready);
  const look=async where=>{
    await p.waitForTimeout(1300);
    for(const [what,value] of await p.evaluate(strays,[DRAWN,WAITING,LARGE]))if(!found.has(what))found.set(what,`${where}: ${what} = ${value}`);
  };
  const go=async page=>{await p.evaluate(h=>{location.hash='#/'+h},page);await p.waitForTimeout(500)};
  for(const page of PAGES){await go(page);await look(page)}
  for(const [page,open] of Object.entries(WINDOWS)){await go(page);await p.waitForTimeout(900);await open(p);await look(page+', window open');await p.keyboard.press('Escape');await p.waitForTimeout(700)}
  await go('jam');
  await word(p,'Practice');
  for(const study of ['Major to minor','Quick change','Five frets','Parallel modes','One note']){await word(p,study);await look('Practice, '+study)}
  await go('jam');
  for(const [panel,open] of Object.entries(PANELS)){await open(p);await look(panel);await p.keyboard.press('Escape');await p.waitForTimeout(400)}
  // the link that keyboard players meet first
  await go('jam');
  const skip=await p.evaluate(()=>{const e=document.querySelector('.iv-skip');e.focus();const t=getComputedStyle(e);return [t.color,t.backgroundColor]});
  assert.notEqual(...skip,'“Skip to content” can be read');
  assert.deepEqual(errors,[]);
  assert.deepEqual([...found.values()],[]);
});

// Jam as it is used: a song, the band playing, Large charts, replies beside the chart, a long section.
for(const [name,width,height,colorScheme] of [['a desk by day',1720,680,'light'],['a desk at night',1720,680,'dark'],['a phone',412,749,'light']])
test('nor does a song that plays on '+name,async t=>{
  const browser=await chromium.launch({channel:'chrome',args:['--mute-audio']});
  const p=await browser.newPage({viewport:{width,height},colorScheme,permissions:[],serviceWorkers:'block'});
  p.setDefaultTimeout(15000);
  const errors=[], found=new Map(), key=k=>p.locator(`[data-k="${k}"]`).filter({visible:true}).first();
  p.on('pageerror',e=>errors.push(e.message));
  t.after(()=>browser.close());
  await p.goto(base+'?layout=room&look=plain&paper=grey#/jam',{waitUntil:'domcontentloaded'});
  await p.waitForFunction(()=>window.interval);
  await p.evaluate(()=>document.fonts.ready);
  const look=async where=>{
    await p.waitForTimeout(900);
    for(const [what,value] of await p.evaluate(strays,[DRAWN,WAITING,LARGE]))if(!found.has(what))found.set(what,`${where}: ${what} = ${value}`);
  };
  const jam=(f,v)=>p.evaluate(([f,v])=>{document.querySelector('.iv-jam').__jam[f](v)},[f,v]);
  const pick=async(id,title)=>{
    await press(key('ivs-song'));await key('ivj-tl-q').fill(title);await press(key('ivj-pre-v2-'+id));
    await p.waitForFunction(id=>IntervalBand.songs[IntervalBand.songId]?.trackV2Id==='v2:'+id,id);
    await p.keyboard.press('Escape');
  };
  const play=async()=>{await press(key('jam-play'));await p.waitForFunction(()=>IntervalBand.playing&&IntervalBand.position()&&!IntervalBand.position().counting,null,{timeout:40000})};
  const stop=async()=>{await press(key('jam-play'));await p.waitForFunction(()=>!IntervalBand.playing)};
  await pick('four-chords-g','Four Chords in G');
  await look('a song');
  await play();await look('a song, playing');
  await jam('set',{largeCharts:true});await look('Large charts, playing');
  await stop();await look('Large charts');
  await jam('set',{largeCharts:false});
  await jam('openResponse');
  await press(key('response-preset-reply'));await look('Band, replies');
  await press(key('response-full-band'));
  await p.keyboard.press('Escape');
  await play();await look('replies, playing');
  await stop();
  await jam('set',{largeCharts:true});await look('Large charts, replies');
  await jam('set',{largeCharts:false});
  assert.deepEqual(errors,[]);
  assert.deepEqual([...found.values()],[]);
});
