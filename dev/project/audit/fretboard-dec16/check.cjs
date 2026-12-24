// Run on a built checkout or a staged copy via INK_DIR. No real player profile.
'use strict';
const assert = require('node:assert/strict');
const {chromium} = require('playwright');
const {root,serve} = require('../../../render/truth/set-1121/jam/build.cjs');
const path = require('node:path');

async function inspect(browser,url,width,height,theme,query,id) {
  const page=await browser.newPage({viewport:{width,height},isMobile:width<600,hasTouch:width<600,
    deviceScaleFactor:1, serviceWorkers:'block', reducedMotion:'reduce'});
  try {
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.addInitScript(theme=>{
      localStorage.setItem('interval.tour.v1','done');
      localStorage.setItem('interval.prefs.v1',JSON.stringify({theme,labels:'notes'}));
    },theme);
    await page.goto(url+'index.html#/fretboard/shapes?box=all&'+query);
    const board=page.locator('.iv-at-neck .udf-board:visible').first();
    await board.waitFor({timeout:12000});
    await page.waitForFunction(()=>document.querySelector('.iv-at-neck .udf-board')?.__udf?.scene?.notes.length);
    await page.evaluate(async()=>{await document.fonts.ready});
    await page.waitForTimeout(400);
    const state=await board.evaluate((b,width)=>{
      const {scene,scroller}=b.__udf;
      const find=(selector)=>document.querySelector(selector);
      const fill=e=>e&&getComputedStyle(e).fill;
      const signs={};
      for(const [name,shape,cls] of [['home','square','s-sq'],['root','diamond','s-dia']]){
        const n=scene.notes.find(n=>n.shape===shape&&!n.dim);
        if(!n)continue;
        const el=b.querySelector('.udf-n.'+cls+' .udf-n-shape');
        signs[name]={pitch:n.midi%12, description:scene.describe(n.s,n.f), ink:fill(el),
          map:fill(find('.iv-at-map .m-r.'+shape))};
      }
      return {label:scroller.getAttribute('aria-label'),reset:find('[data-k="at-reset"]')?.title,
        count:scene.notes.length,signs,overflow:document.documentElement.scrollWidth-width};
    },width);
    if(process.argv.includes('--save'))await page.screenshot({path:path.join(__dirname,id+'.png')});
    const scroller=board.locator('.udf-scroller');
    await scroller.focus();
    await scroller.press('Home');
    if(id==='map'){
      await page.waitForFunction(()=>document.querySelector('.iv-at-neck .udf-sr')?.textContent.includes('E2'));
      state.spoken=await board.locator('.udf-sr').textContent();
    }
    await page.locator('[data-k="at-positions"]').click();
    await page.locator('[data-k="at-position"] option').first().waitFor({state:'attached'});
    state.roles=await page.locator('[data-k="at-position"] option').evaluateAll(nodes=>
      [...new Set(nodes.map(n=>n.textContent.split(', ').slice(-2).join(', ')))].filter(x=>/home|root/.test(x)));
    assert.deepEqual(errors,[]);
    console.log(id,JSON.stringify(state));
    return state;
  } finally {await page.close()}
}

// Check what a player can actually read and tap on Repeat. A muted guide
// in Jam and a visually hidden fret answer are separate capabilities.
async function repeat(browser,url,width){
  const page=await browser.newPage({viewport:{width,height:width===320?600:844},
    isMobile:true,hasTouch:true,serviceWorkers:'block',reducedMotion:'reduce'});
  try{
    await page.addInitScript(()=>localStorage.setItem('interval.tour.v1','done'));
    await page.goto(url+'index.html#/library/practice?step=repeat');
    const voice=page.locator('.iv-study .is-voice button');
    await voice.first().waitFor();
    await page.evaluate(async()=>{await document.fonts.ready});
    const grips=await page.locator('.iv-study [data-chord]').evaluateAll(els=>
      els.map(el=>[el.dataset.chord,el.dataset.midis.split(',').filter(Boolean).map(Number)]));
    assert.deepEqual(grips,[['F',[53,57,60,65]],['Fm',[53,56,60,65]]]);
    const labels=[];
    for(const el of await voice.all()){
      await el.evaluate(b=>b.scrollIntoView({block:'center',behavior:'instant'}));
      const [label,w,h,hit]=await el.evaluate(b=>{
        const r=b.getBoundingClientRect();
        return [b.getAttribute('aria-label'),r.width,r.height,
          b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))];
      });
      console.log(width,label,w,h,hit);
      assert(w>=24 && h>=24 && hit);
      labels.push(label);
    }
    assert.deepEqual(labels,['Hear A, string 3, fret 2','Hear A♭, string 3, fret 1','Hear G, string 3, fret 0']);
    await page.goto(url+'index.html#/fretboard/explain?demo=D06&step=1');
    await page.locator('.iv-ln-demo:visible').first().waitFor();
    console.log('D06 prediction prompts',await page.locator('.iv-ln-predict:visible').count());
  }finally{await page.close()}
}

async function run(){
  const server=await serve(process.env.INK_DIR||root);
  let browser;
  try{
    browser=await chromium.launch({channel:'chrome',args:['--mute-audio','--disable-webgl']});
    for(const width of [320,390])await repeat(browser,server.url,width);
    if(process.argv.includes('--repeat-only'))return;
    const check=(...args)=>inspect(browser,server.url,...args);
    const c=await check(320,700,'light','key=C&sys=caged','scale');
    const e=await check(390,844,'dark','key=E&sys=nps&seams=map','map');
    const f=await check(1366,768,'light','key=C&sys=caged&show=chord&chord=3','four');
    const g=await check(3440,1440,'dark','key=C&sys=caged&show=chord&chord=4','five');
    const i=await check(390,844,'light','key=C&sys=caged&show=chord&chord=0','one');
    for(const s of [c,e,f,g,i]){
      assert.equal(s.overflow,0);
      assert.doesNotMatch([s.label,s.reset].join(' '),/in red|stays red/i);
    }
    for (const s of [c,e]) {
      assert.match(s.label,/blue square/i);
      assert.ok(s.signs.home.ink);
      assert.equal(s.signs.home.map,s.signs.home.ink);
    }
    assert.match(e.spoken,/E2, home$/);
    assert.equal(f.signs.home.pitch,0);
    assert.equal(f.signs.root.pitch,5);
    assert.notEqual(f.signs.home.ink,f.signs.root.ink);
    assert.match(f.signs.home.description,/C3, home$/);
    assert.match(f.signs.root.description,/F2, chord root$/);
    assert.deepEqual(f.roles.sort(),['diamond, chord root','square, home']);
    assert.equal(g.signs.home,undefined);
    assert.equal(g.signs.root.pitch,7);
    assert.deepEqual(g.roles,['diamond, chord root']);
    assert.match(i.signs.home.description,/C3, chord root and home$/);
    assert.deepEqual(i.roles,['square, chord root and home']);
  }finally{await browser?.close();server.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1});

