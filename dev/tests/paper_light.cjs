// node --test dev/tests/paper_light.cjs (Playwright, Chrome, pngjs)
// The paper itself: light by day on a phone, the same under a chart as beside
// it, steady while a neck's light arrives, and never left dark by a bad frame.
// Set INK_DIR to test a frozen build.
'use strict';
const {test,before,after} = require('node:test');
const assert = require('node:assert/strict');
const {spawn} = require('node:child_process');
const {once} = require('node:events');
const {join} = require('node:path');
const {chromium} = require('playwright');
const {PNG} = require('pngjs');

const laptop = {width:1366,height:768}, phone = {width:412,height:749}, sideways = {width:808,height:325};
let server, url, browser;
before(async () => {
  server = spawn(process.execPath, ['dev/tools/serve.mjs','0'],
    {cwd:process.env.INK_DIR || join(__dirname,'../..'), windowsHide:true});
  const [line] = await once(server.stdout,'data');
  url = line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0];
  browser = await chromium.launch({channel:'chrome',args:['--mute-audio','--enable-unsafe-swiftshader']});
});
after(async () => { await browser?.close(); server?.kill(); });

async function open(viewport, theme) {
  const touch = viewport !== laptop;
  const context = await browser.newContext({viewport,hasTouch:touch,isMobile:touch,serviceWorkers:'block'});
  await context.addInitScript(theme => {
    localStorage.setItem('interval.tour.v1','done');
    localStorage.setItem('interval.prefs.v1',JSON.stringify({theme}));
  },theme);
  const page = await context.newPage();
  page.faults = [];
  page.on('pageerror',e => page.faults.push(e.message));
  page.on('console',m => { if (/surface off/.test(m.text())) page.faults.push(m.text()); });
  await page.goto(url);
  await page.waitForFunction(() => document.querySelector('.iv')?.childElementCount && window.IntervalLit);
  return page;
}
const visit = async (page, hash) => {
  await page.evaluate(hash => { location.hash = hash; },hash);
  await page.waitForTimeout(1800);
};
const frame = async page => PNG.sync.read(await page.screenshot());
// The middle of the brightness range ignores type, rules and stones.
function paper(png, x=0, y=0, w=png.width, h=png.height) {
  return [0,1,2].map(c => {
    const values = [];
    for (let j=Math.max(0,Math.round(y)); j<Math.min(png.height,Math.round(y+h)); j++)
      for (let i=Math.max(0,Math.round(x)); i<Math.min(png.width,Math.round(x+w)); i++)
        values.push(png.data[4*(j*png.width+i)+c]);
    return values.sort((a,b)=>a-b)[values.length>>1];
  });
}
const gap = (a,b) => Math.max(...a.map((v,c)=>Math.abs(v-b[c])));

const places = ['#/home','#/fretboard','#/fretboard/chords','#/library','#/library/FS02','#/library/chords',
  '#/library/practice','#/library/practice?step=shuffle&part=ear&tempo=84','#/practice','#/jam'];
for (const viewport of [phone,sideways]) for (const theme of ['light','dark'])
  test(`${viewport.width}x${viewport.height} ${theme} paper`, async () => {
    const page = await open(viewport,theme);
    try {
      for (const hash of places) {
        await visit(page,hash);
        const png = await frame(page), whole = paper(png);
        if (theme==='light') assert.ok(Math.min(...whole)>=210,`${hash} is grey: ${whole}`);
        else assert.ok(Math.max(...whole)<=45,`${hash} is not night: ${whole}`);
        // The cards are cut from the same light sheet as the page.
        const cards = await page.$$eval('.is-paper,.ivj-pair,.ivj-index',all => all.map(e => {
          const r = e.getBoundingClientRect();
          return {name:e.className,x:r.x,y:r.y,w:r.width,h:Math.min(r.height,innerHeight-r.y)};
        }).filter(r => r.w>40 && r.y>=0 && r.h>30));
        for (const r of cards) {
          const tone = paper(png,r.x+4,r.y+4,r.w-8,r.h-8);
          if (theme==='light') assert.ok(Math.min(...tone)>=210,`${hash} ${r.name} is grey: ${tone}`);
          else assert.ok(Math.max(...tone)<=60,`${hash} ${r.name} is not night: ${tone}`);
        }
        if (viewport===phone && hash==='#/jam') assert.ok(cards.length,'Jam shows its chord row');
      }
    } finally { await page.context().close(); }
  });

for (const [viewport,theme] of [[laptop,'light'],[laptop,'dark'],[phone,'light'],[phone,'dark']])
  test(`${viewport.width}px ${theme} charts sit on their own card`, async () => {
    const page = await open(viewport,theme);
    try {
      for (const hash of ['#/library/practice','#/library/chords','#/library/chords/G','#/fretboard/chords','#/practice','#/library/HV03']) {
        await visit(page,hash);
        const chart = page.locator('.fw-chart:visible').first();
        await chart.scrollIntoViewIfNeeded();
        await page.waitForFunction(() => document.querySelector('.fw-chart.ivl-lit'),null,{timeout:15000});
        await page.mouse.move(2,2);
        await page.waitForTimeout(900);
        const boxes = await page.$$eval('.fw-chart.ivl-lit',all => all.map(e => {
          const sheet = e.previousElementSibling?.matches('.ivl-under') ? e.previousElementSibling : e;
          const r = sheet.getBoundingClientRect();
          return {x:r.x,y:r.y,w:r.width,h:r.height};
        }).filter(r => r.w>40 && r.y>60 && r.y+r.h<innerHeight-70 && r.x>8 && r.x+r.w<innerWidth-8));
        assert.ok(boxes.length,`${hash} shows a lit chart`);
        const png = await frame(page);
        for (const r of boxes.slice(0,4)) for (const side of [-1,1]) {
          const y = r.y+r.h/2-3, edge = side<0 ? r.x : r.x+r.w;
          const inside = paper(png,side<0?edge+2:edge-7,y,5,6), beside = paper(png,side<0?edge-8:edge+3,y,5,6);
          assert.ok(gap(inside,beside)<=6,`${hash} chart ${inside} on card ${beside}`);
        }
      }
      assert.deepEqual(page.faults,[]);
    } finally { await page.context().close(); }
  });

for (const theme of ['light','dark']) test(`neck paper stays put while its light arrives, ${theme}`, async () => {
  const page = await open(laptop,theme);
  try {
    // Hold the desktop optics back so the unlit sheet is on screen for a while.
    await page.route('**/optics/folio.js*',async route => { await page.waitForTimeout(1200); await route.continue(); });
    await page.waitForTimeout(1500);
    await page.evaluate(() => { location.hash = '#/fretboard'; });
    const state = () => page.evaluate(() => {
      const board = [...document.querySelectorAll('.udf-board[data-orient]')].find(b => b.offsetWidth>400);
      if (!board) return null;
      const r = board.querySelector('.udf-scroller').getBoundingClientRect(), b = board.getBoundingClientRect(), pc = window.porcelain;
      return {x:r.x,y:r.y,w:r.width,h:r.height,left:b.x,
        stage:!board.classList.contains('ivl-lit') ? 'unlit' : pc?.mode==='path-traced' ? (pc.spp>=64 ? 'traced' : 'settling') : 'plate'};
    });
    const seen = {}, end = Date.now()+40000;
    let plate = 0;
    while (Date.now()<end && !seen.traced) {
      const at = await state();
      if (!at) { await page.waitForTimeout(20); continue; }
      const png = await frame(page), now = await state();
      if (now?.stage!==at.stage || now.y!==at.y) continue;
      seen[at.stage] = [.06,.25,.45,.65,.85,.96].map(u => paper(png,at.x+at.w*u-14,at.y+at.h*.07-3,28,6));
      seen[at.stage].margin = paper(png,at.left+6,at.y+at.h*.07,6,6);
      // Without the desktop optics the standard sheet is the last stage.
      if (at.stage==='plate' && !(await page.evaluate(() => window.porcelain?.enabled)) && ++plate>12) break;
    }
    const last = seen.traced || seen.plate;
    assert.ok(last,'the neck was lit');
    if (seen.traced) assert.ok(seen.unlit && seen.plate,'every stage was on screen');
    const steady = seen.traced ? 4 : 12;
    for (const stage of ['unlit','plate']) for (const [i,tone] of (seen[stage] || []).entries())
      assert.ok(gap(tone,last[i])<=steady,`${stage} ${tone} settles to ${last[i]}`);
    if (seen.traced) assert.ok(gap(last.margin,last[0])<=4,`margin ${last.margin} beside ${last[0]}`);
  } finally { await page.context().close(); }
});

for (const theme of ['light','dark']) test(`the Compare sheet lies on the paper its light settles to, ${theme}`, async () => {
  const page = await open(laptop,theme);
  try {
    await visit(page,'#/practice');
    const sheet = page.locator('.iv-tools .iv-diagram-sheet');
    // taking pictures keeps headless Chrome painting
    const end = Date.now()+20000;
    while (Date.now()<end && !await sheet.evaluate(e => e.classList.contains('ivl-lit'))) await frame(page);
    assert.ok(await sheet.evaluate(e => e.classList.contains('ivl-lit')),'the sheet was lit');
    await page.waitForTimeout(500);
    const tone = async () => { const r = await sheet.boundingBox(); return paper(await frame(page),r.x+r.width*.4,r.y+5,30,6); };
    const lit = await tone();
    // what is under the light: the sheet as it opens
    await sheet.evaluate(e => { for (const c of e.parentElement.querySelectorAll('canvas')) c.style.visibility = 'hidden'; });
    const unlit = await tone();
    assert.ok(gap(unlit,lit)<=6,unlit+' settles to '+lit);
  } finally { await page.context().close(); }
});

for (const viewport of [laptop,phone]) test(`Compare keeps its light at ${viewport.width}px`, async () => {
  const page = await open(viewport,'light');
  try {
    await visit(page,'#/practice');
    const lit = '.iv-tools :is(.udf-board,.fw-chart)';
    const allLit = () => page.waitForFunction(q => {
      const all = [...document.querySelectorAll(q)].filter(e => e.offsetWidth);
      return all.length>2 && all.every(e => e.classList.contains('ivl-lit'));
    },lit,{timeout:15000});
    await allLit();
    // Overlapping chords ask for more lamps than the sheet has, and name
    // stones that are both posed and sounding.
    for (const [key,wait] of [['a',700],['b',700],['both',1500],['b',350],['a',500],['both',700],['b',350],['a',500],['both',900]]) {
      await page.locator(`[data-k="cmp-${key}"]:visible`).first().click();
      await page.waitForTimeout(wait);
    }
    assert.deepEqual(page.faults,[]);
    assert.deepEqual(await page.$$eval(lit,all => all.filter(e => e.offsetWidth && !e.classList.contains('ivl-lit')).length),0);

    // A frame that throws takes the light off. It has to come back by itself.
    await page.evaluate(() => {
      const stone = document.querySelector('.iv-diagram-sheet .udf-n');
      Object.defineProperty(stone,'__pose',{configurable:true,get() { delete stone.__pose; throw Error('one bad frame'); }});
    });
    await page.locator('[data-k="cmp-a"]:visible').first().click();
    await page.waitForTimeout(400);
    assert.equal(page.faults.length,1,page.faults.join('; '));
    await allLit();
  } finally { await page.context().close(); }
});
