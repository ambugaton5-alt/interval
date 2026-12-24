'use strict';
const assert = require('node:assert/strict');
const {test} = require('node:test');
const {chromium} = require('playwright');
const {serve, root} = require('../render/truth/set-1121/jam/build.cjs');

test('Share saves and prints the displayed neck after switching tools', async t => {
  const server = await serve(process.env.INK_DIR || root);
  t.after(() => server.close());
  const browser = await chromium.launch({channel:'chrome',args:['--disable-gpu','--disable-webgl','--mute-audio']});
  t.after(() => browser.close());
  const p = await browser.newPage({viewport:{width:1366,height:768},serviceWorkers:'block',reducedMotion:'reduce'});
  await p.addInitScript(() => {
    localStorage.setItem('interval.tour.v1','done');
    localStorage.setItem('interval.prefs.v1',JSON.stringify({theme:'dark',labels:'notes'}));
  });
  await p.goto(server.url+'index.html#/fretboard/chords?cv=voices',{waitUntil:'domcontentloaded'});
  await p.waitForSelector('.iv-udf .udf-neck .udf-n.p-b:visible');
  if (process.env.INK_DIR) await p.addScriptTag({url:'fb-export.js'});
  else await p.addScriptTag({path:require.resolve('../src/fretboard/fb-export.js')});
  await p.evaluate(() => {location.hash='#/fretboard/shapes?box=all&tones=roles&chord=4'});
  await p.waitForSelector('.iv-at-neck svg.udf-neck .s-dia:visible');
  const popup = p.waitForEvent('popup',{timeout:5000});
  const out = await p.evaluate(() => {
    // Keep Chromium's real window creation and return value, including noopener.
    document.addEventListener('click',e=>{if(e.target.closest('a[download]'))e.preventDefault()},true);
    window.appPrints=0;
    window.print=()=>window.appPrints++;
    const open=window.open;
    window.open=(...args)=>{
      const child=open.apply(window,args);
      if(child)child.print=()=>{
        child.prints=(child.prints||0)+1;
        child.readyAtPrint=child.document.querySelectorAll('.udf-n').length;
      };
      return child;
    };
    const parse=(text,type='image/svg+xml')=>new DOMParser().parseFromString(text,type);
    const notes=el=>[...el.querySelectorAll('.udf-n')].map(n=>[
      n.getAttribute('transform'),n.querySelector('.udf-n-label')?.textContent,n.classList.contains('s-dia')
    ]);
    const stale=document.querySelector('.iv-udf[hidden] svg.udf-neck');
    const live=document.querySelector('.iv-at-neck svg.udf-neck');
    const saved=parse(IVFbExport.exportFolioSvg().svgText);
    const started=IVFbExport.printFolioSheet();
    return {visible:notes(live),prior:notes(stale),saved:notes(saved),started,
      explicit:notes(parse(IVFbExport.buildStandaloneSvg(stale))),
      description:saved.documentElement.getAttribute('aria-label'),
      home:saved.querySelector('.s-sq.is-available .udf-n-shape')?.getAttribute('stroke'),
      paper:saved.querySelector('.s-sq.is-available .udf-n-shape')?.getAttribute('fill'),
      board:saved.querySelector('.udf-boardbg')?.getAttribute('fill'),
      colour:saved.querySelector('.s-hex .udf-n-shape')?.getAttribute('fill'),
      chord:saved.querySelector('.s-dia .udf-n-shape')?.getAttribute('fill')};
  });
  assert.equal(out.visible.length,84);
  assert.ok(out.prior.length && out.prior.length<out.visible.length);
  assert.equal(out.saved.length,out.visible.length);
  assert.deepEqual(out.saved,out.visible);
  assert.equal(out.board,'#E7E4DF','the neck keeps its board on paper');
  const sheet=await popup;
  assert.equal(await p.evaluate(()=>window.appPrints),0,'Never print the whole app');
  assert.equal(out.started,true);
  await sheet.waitForFunction(()=>window.prints===1,null,{timeout:3000});
  assert.deepEqual(await sheet.evaluate(()=>[opener===null,window.readyAtPrint,document.querySelectorAll('svg').length]),[true,84,1]);
  assert.deepEqual(await sheet.locator('.udf-n').evaluateAll(ns=>ns.map(n=>[
    n.getAttribute('transform'),n.querySelector('.udf-n-label')?.textContent,n.classList.contains('s-dia')
  ])),out.visible);
  assert.equal(p.context().pages().length,2);
  const html=await sheet.content();
  await Promise.all([sheet.waitForEvent('close'),sheet.evaluate(()=>{dispatchEvent(new Event('afterprint'))})]);
  assert.equal(p.context().pages().length,1);
  // Check both paper sizes without dispatching a job to a printer.
  const proof=await browser.newPage({serviceWorkers:'block'});
  await proof.setContent(html);
  for(const format of ['A4','Letter']){
    const pdf=await proof.pdf({format,printBackground:true});
    assert.equal(pdf.toString('latin1').match(/\/Type\s*\/Page\b/g)?.length,1,format);
  }
  await proof.close();
  const blocked=await p.evaluate(()=>{
    window.open=()=>null;
    let message;
    const started=IVFbExport.printFolioSheet({receipt:r=>message=r.text});
    return {started,message,prints:window.appPrints};
  });
  assert.equal(blocked.started,false);
  assert.equal(blocked.prints,0);
  assert.match(blocked.message,/Save as a picture/);
  assert.deepEqual(out.explicit,out.prior);
  assert.equal(out.chord,'rgb(203, 38, 22)');
  assert.equal(out.home,'rgb(38, 78, 148)');
  assert.notEqual(out.home,out.paper,'C is home but outside the G chord');
  assert.match(out.description,/C major.*Chord G.*Square · home.*Hexagon · colour note/);
  assert.equal(out.colour,'rgb(16, 98, 70)');
  for (const [index,theme] of [[3,'light'],[0,'light'],[0,'dark']]) {
    await p.evaluate(theme=>interval.context.setPrefs({theme}),theme);
    await p.locator('[data-k=at-chord-'+index+']:visible').click();
    const combined=index===0;
    const active=p.locator('.iv-at-neck svg.udf-neck:visible');
    await active.locator(combined?'.s-dia.is-home .home-cue':'.s-sq:not(.is-available)').first().waitFor({state:'attached'});
    const result=await p.evaluate(()=>{
      const saved=new DOMParser().parseFromString(IVFbExport.exportFolioSvg().svgText,'image/svg+xml');
      return {label:saved.documentElement.getAttribute('aria-label'),
        ink:saved.querySelector('.s-dia .udf-n-shape')?.getAttribute('fill'),
        cue:saved.querySelector('.s-dia .home-cue')?.getAttribute('stroke'),
        square:saved.querySelector('.s-sq .udf-n-shape')?.getAttribute('fill')};
    });
    assert.equal(result.ink,'rgb(203, 38, 22)');
    assert.match(result.label,combined?/Chord C.*home and root/:/Chord F.*Square · home/);
    assert.equal(combined?result.cue:result.square,'rgb(38, 78, 148)');
    if (combined) {
      assert.equal(result.square,undefined);
      assert.match(await p.locator('.iv-at-neck .udf-scroller:visible').first().getAttribute('aria-label'),/C, home and root/);
      assert.match(await active.locator('.s-dia.is-home').first().getAttribute('aria-label'),/home and root/);
    }
  }
  const empty=await p.evaluate(() => {
    document.querySelector('.iv-at-neck').style.display='none';
    let warned=false;
    const saved=IVFbExport.exportFolioSvg({receipt:()=>{warned=true}});
    return {saved, warned, printed:IVFbExport.printFolioSheet()};
  });
  assert.deepEqual(empty,{saved:null,warned:true,printed:false});
});
