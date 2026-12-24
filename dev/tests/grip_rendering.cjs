// Run against the built app. The SVG colour alone cannot catch a stale
// pigment in the prepared frame or in the fully lit porcelain.
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const { once } = require('node:events');
const { chromium } = require('playwright');
const { PNG } = require('pngjs');

let server, base, browser;
before(async () => {
  server = spawn(process.execPath, ['dev/tools/serve.mjs', '0'], { windowsHide:true });
  base = (await once(server.stdout,'data'))[0].toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0];
  browser = await chromium.launch({ channel:'chrome', args:['--mute-audio','--enable-unsafe-swiftshader'] });
});
after(async () => { await browser?.close(); server?.kill(); });

const rail = '.iv-jam-rail .fw-chart', neck = '.iv-jam-neck .udf-board';
const root = ' .s-dia:not(.is-open) .udf-n-shape';
async function open(t, route, theme, quality) {
  const page = await browser.newPage({viewport:{width:1320,height:815},serviceWorkers:'block'});
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  t.after(async () => { await page.close(); assert.deepEqual(errors,[]); });
  await page.addInitScript(({theme,quality}) => {
    if (quality === 'flat') localStorage.setItem('interval.lit','off');
    else localStorage.setItem('interval.quality.visual',quality);
    localStorage.setItem('interval.prefs.v1',JSON.stringify({theme}));
  }, {theme,quality});
  await page.goto(base+'#/'+route, {waitUntil:'domcontentloaded'});
  await page.evaluate(() => document.fonts.ready);
  return page;
}

// Sample inside the marker, allowing for antialiasing, engraving and white highlights.
async function checkPigment(page, selectors, pigment = 'vermilion') {
  const faces = await page.evaluate(list => list.map(selector => {
    const r = document.querySelector(selector).getBoundingClientRect();
    return {x:r.x+r.width/2,y:r.y+r.height/2,radius:Math.min(r.width,r.height)*.46};
  }), selectors);
  const png = PNG.sync.read(await page.screenshot());
  for (const [i,{x,y,radius}] of faces.entries()) {
    let matched = 0, total = 0;
    for (let v = Math.floor(y-radius); v <= y+radius; v++)
      for (let u = Math.floor(x-radius); u <= x+radius; u++) {
        if (Math.abs(u+.5-x)+Math.abs(v+.5-y)>radius) continue;
        const p = 4*(v*png.width+u);
        const [r,g,b] = png.data.subarray(p,p+3);
        if (pigment === 'lapis' ? b>r+20 && b>g+20 : r>g+20 && r>b+20) matched++;
        total++;
      }
    assert.ok(total && matched/total>.20, selectors[i]+' '+pigment+' '+matched+'/'+total);
  }
}

for (const quality of ['standard','high']) for (const theme of ['light','dark'])
test('Jam grips and neck share lapis squares and vermilion diamonds · '+quality+' '+theme, async t => {
  const page = await open(t,'jam',theme,quality);
  await page.waitForSelector(neck+'[data-porcelain] .s-dia.fo-lit[data-glaze]');
  assert.ok(await page.locator(neck).first().locator('[data-sheet-ink]').count());
  const grip = page.locator(rail).first();
  await grip.locator('.fw-c-fg[data-sheet-ink]').first().waitFor({state:'attached'});
  assert.equal(await grip.locator('.fw-c-mute').count(),1);
  assert.equal(await grip.locator('.is-open .fw-c-open').count(),2);
  assert.equal(await grip.locator('.udf-n[data-glaze]').count(),0);
  assert.equal(await grip.locator('.udf-n-shape[data-sheet-ink]').count(),5);
  await checkPigment(page,[rail+root,neck+root]);
  // The desktop path can switch to tracing after 1.5 seconds of quiet.
  await page.waitForTimeout(2400);
  await checkPigment(page,[rail+root,neck+root]);
  await page.locator('[data-k=jam-bar-3]').click();
  const tonic = neck+' .s-sq[data-label="C"][data-glaze] .udf-n-shape';
  await page.waitForSelector(tonic);
  await page.waitForTimeout(1600);
  const fGrip = '.iv-jam-rail .fw-chart[data-sym="F"]';
  await checkPigment(page,[tonic,fGrip+' .s-sq .udf-n-shape'],'lapis');
  await checkPigment(page,[neck+' .s-dia[data-label="F"] .udf-n-shape',fGrip+root]);
});

test('Compare chords carries the grip root into both ends of the printed voice',async t => {
  const page = await open(t,'practice/compare','light','flat');
  await page.waitForSelector('.iv-cmp-grip .fw-c-barre');
  assert.equal(await page.locator('.iv-cmp-grip .ivl-lit').count(),0);
  const faces = ['.iv-cmp-grip .fw-chart','.iv-diagram-sheet'];
  assert.equal(await page.locator('.iv-diagram-sheet .s-dia').count(),2);
  await checkPigment(page,faces.map(s => s+root));
  await page.setViewportSize({width:375,height:720});
  await page.locator('[data-k=cmp-swap]').click();
  const overflow = await page.evaluate(async () => {
    const main = document.querySelector('.iv-main');
    let excess = 0;
    for (let i=0;i<15;i++){
      await new Promise(requestAnimationFrame);
      excess=Math.max(excess,main.scrollWidth-main.clientWidth);
    }
    return excess;
  });
  assert.ok(overflow<=1,'redraw overflow '+overflow);
});

test('String captions in a reading retain open and stopped roots',async t => {
  const p=await open(t,'library/B02R','light','flat');
  const em=p.locator('.iv-tool .fw-chart[data-sym="Em"]').first();
  await em.waitFor();
  assert.deepEqual(await em.locator('.fw-c-tone').allTextContents(),['E','A','D','G','B','E']);
  assert.equal(await em.locator('.is-open.s-dia').count(),2);
  assert.equal(await em.locator('.s-dia:not(.is-open)').count(),1);
  assert.equal(await em.locator('.fw-c-tone.is-root').count(),0);
  assert.equal(await em.locator('.is-open.s-dia path').first().evaluate(e=>getComputedStyle(e).stroke),'rgb(203, 38, 22)');
});

test('Large charts persist across grip changes and keep finger, root and position legible',async t => {
  const p=await open(t,'library/chords/G','dark','flat');
  await p.setViewportSize({width:375,height:778});
  const large=p.getByRole('checkbox',{name:'Large charts'}).first();
  const fig=p.locator('.ivc-fam .ivc-chart').first();
  await fig.waitFor();
  const pixels=el=>parseFloat(getComputedStyle(el).fontSize)*el.getScreenCTM().a;
  const finger=fig.locator('.fw-c-fg').first();
  const small=await finger.evaluate(pixels);
  assert.ok(small>=12, 'normal finger '+small);
  const notes=await fig.getAttribute('data-midis');
  await large.check();
  assert.ok(await finger.evaluate(pixels)>small*1.6);
  assert.equal(await fig.getAttribute('data-midis'),notes);
  assert.match(await fig.getAttribute('aria-label'),/Root on strings?.*finger/);
  await p.evaluate(()=>{window.calls=[]; window.IntervalLight={strumChart:(f,sound)=>calls.push([f.dataset.midis,sound])}});
  await fig.press('Space');
  await fig.press('Enter');
  assert.deepEqual(await p.evaluate(()=>calls),[[notes,true],[notes,true]]);
  await p.locator('[data-k=ch-fam-full]').first().click();
  assert.ok(await large.isChecked());
  await p.locator('.ivc-fam .fw-c-barre').first().waitFor();
  assert.ok(await p.evaluate(()=>document.querySelector('.iv-main').scrollWidth<=innerWidth+1));
  const report=await p.evaluate(()=>{
    const b=IntervalChords, host=document.createElement('figure');
    host.className='fw-chart';
    document.querySelector('.iv').append(host);
    const result={positions:0,overlaps:[],outside:[]};
    // Draw the actual book's high positions, extensions and adjacent stops.
    for(const name of ['C','E','G','F','G7','C7b9','F#m7','Bbmaj7']) {
      const v=b.voicings(b.parse(name),b.inst());
      for(const family of v.fams) for(const row of family.rows) for(const g of row.grips){
        host.innerHTML=FWChart.svg(g);
        const svg=host.firstChild, {width,height}=svg.viewBox.baseVal;
        if(g.base>=10) result.positions++;
        for(const el of svg.querySelectorAll('.fw-c-tone,.fw-c-pos,.fw-c-link text')){
          const box=el.getBBox();
          if(box.x<-.2||box.y<0||box.x+box.width>width+.2||box.y+box.height>height+1)
            result.outside.push([name,g.base,el.textContent,box.x,box.width,width]);
        }
        const dots=[...svg.querySelectorAll('.fw-c-dot')].map(n=>n.getBoundingClientRect());
        dots.forEach((d,i)=>{for(const e of dots.slice(i+1))
          if(Math.min(d.right,e.right)>Math.max(d.left,e.left)&&Math.min(d.bottom,e.bottom)>Math.max(d.top,e.top))
            result.overlaps.push([name,g.base])});
      }
    }
    host.remove();
    return result;
  });
  assert.ok(report.positions>0);
  assert.deepEqual(report.outside,[]);
  assert.deepEqual(report.overlaps,[]);
});

test('F shapes share a grid from the nut through the two-digit positions',async t=>{
  const p=await open(t,'library/chords/F','dark','flat');
  await p.locator('[data-k=ch-fam-full]').first().click();
  const row=p.locator('.ivc-fam .ivc-row').first();
  await row.locator('.fw-c-pos').filter({hasText:/^10$/}).first().waitFor();
  const grids=await row.locator('.fw-chart-svg').evaluateAll(svgs=>svgs.map(svg=>{
    const string=svg.querySelector('.fw-c-str').getBoundingClientRect();
    const label=svg.querySelector('.fw-c-pos')?.getBoundingClientRect();
    const first=svg.querySelector('.fw-c-dot').getBoundingClientRect();
    return {nut:!!svg.querySelector('.fw-c-nut'),top:string.top,bottom:string.bottom,
      scale:svg.getScreenCTM().a,gap:label?Math.min(first.left,string.left)-label.right:null};
  }));
  assert.ok(grids.some(g=>g.nut)&&grids.some(g=>g.gap!==null));
  for(const g of grids){
    assert.equal(g.scale,grids[0].scale);
    assert.ok(Math.abs(g.top-grids[0].top)<1 && Math.abs(g.bottom-grids[0].bottom)<1);
    assert.ok(g.gap===null||g.gap>=3,'crowded position number '+g.gap);
  }
});

test('Compact Jam preserves the four grips and uses system colours in contrast mode',async t=>{
  const p=await open(t,'jam','dark','standard');
  await p.setViewportSize({width:390,height:844});
  await p.waitForSelector('.ivj-pair .fw-c-fg');
  await p.emulateMedia({forcedColors:'active'});
  await p.waitForSelector(rail+' .fw-c-fg');
  await p.waitForFunction(()=>!document.querySelector('.iv-jam-rail .fw-chart.ivl-lit'));
  const charts=await p.locator(rail).evaluateAll(figs=>figs.map(fig=>{
    const letter=fig.querySelector('.fw-c-fg'),stop=letter.parentNode.querySelector('path');
    return [parseFloat(getComputedStyle(letter).fontSize)*letter.getScreenCTM().a,
      getComputedStyle(letter).fill!==getComputedStyle(stop).fill,fig.getBoundingClientRect().right];
  }));
  assert.equal(charts.length,4);
  assert.ok(charts.every(([px,contrast,right])=>px>=8.5&&contrast&&right<=390),JSON.stringify(charts));
});

test('Jam can enlarge the rail and keep the selected chord in view',async t=>{
  const p=await open(t,'jam','light','standard');
  await p.emulateMedia({reducedMotion:'reduce'});
  await p.setViewportSize({width:390,height:844});
  const size=p.getByRole('button',{name:'Large charts',exact:true});
  const last=p.locator('[data-k=jam-bar-3]');
  const measure=()=>p.locator('.ivj-pair [data-bar="3"] .fw-c-fg, [data-k=jam-bar-3] .fw-c-fg').first()
    .evaluate(e=>parseFloat(getComputedStyle(e).fontSize)*e.getScreenCTM().a);
  await last.click();
  const compact=await measure();
  await size.click();
  assert.equal(await size.getAttribute('aria-pressed'),'true');
  // Compact Play now shows a readable pair. Large charts restore the
  // complete scrollable rail at its original enlarged size.
  assert.ok(compact>=12);
  const enlarged=await measure();
  assert.ok(enlarged>compact*1.25 && enlarged>=17,JSON.stringify({compact,enlarged}));
  await p.waitForFunction(()=>{
    const bar=document.querySelector('[data-k=jam-bar-3]').getBoundingClientRect();
    return bar.left>=0&&bar.right<=innerWidth+1;
  },null,{timeout:4000});
  assert.equal(await p.locator(rail).count(),4);
  await p.reload({waitUntil:'domcontentloaded'});
  assert.equal(await size.getAttribute('aria-pressed'),'true');
  await size.click();
  assert.equal(await measure(),compact);
});
