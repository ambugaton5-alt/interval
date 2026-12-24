// The top of the Library shelf: one pair of columns, every Practice study by name, one time on a card, and the
// reference pages on the Reference shelf even when a guide uses them too.
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const { once } = require('node:events');
const { chromium } = require('playwright');
let browser, server, base;
before(async () => {
  server = spawn(process.execPath, ['dev/tools/serve.mjs', '0'], { windowsHide: true });
  base = (await once(server.stdout,'data'))[0].toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0];
  browser = await chromium.launch({channel:'chrome',args:['--mute-audio','--disable-webgl']});
});
after(async () => { await browser?.close(); server?.kill(); });
async function open(t, width, height, route, theme = 'light') {
  const c = await browser.newContext({viewport:{width,height},serviceWorkers:'block'});
  const errors = [];
  t.after(async () => { await c.close(); assert.deepEqual(errors, []); });
  await c.addInitScript(theme => localStorage.setItem('interval.prefs.v1', JSON.stringify({theme})), theme);
  await c.route('**/*', r => r.request().url().startsWith(base) ? r.continue() : r.abort());
  const p = await c.newPage();
  p.on('pageerror', e => errors.push(e.message));
  p.setDefaultTimeout(15000);
  await p.goto(base+'#/'+route, {waitUntil:'domcontentloaded'});
  await p.waitForSelector('[data-k="shelf-practice"], .iv-article');
  await p.evaluate(() => document.fonts.ready);
  return p;
}

for (const [width, height] of [[3440,1360],[1720,1360],[1366,768],[1100,768],[412,749]]) {
  test(`the shelf lines up at ${width} px`, async t => {
    for (const tab of ['reference','lessons']) {
      const p = await open(t, width, height, 'library?tab='+tab, tab === 'lessons' ? 'dark' : 'light');
      const g = await p.evaluate(() => {
        const box = s => { const e = document.querySelector(s), r = e.getBoundingClientRect(); return {left:r.left, right:r.right, top:r.top, bottom:r.bottom}; };
        const page = document.querySelector('.iv-main');
        return {
          search:box('.iv-lx-search'), practice:box('.iv-s3-practice'), compare:box('.iv-tess'), labs:box('.iv-s3-btsgrid'),
          papers:['.iv-s3-practice','.iv-tess .ts-launch'].map(s => { const c = getComputedStyle(document.querySelector(s)); return [c.backgroundColor, c.boxShadow, c.borderRadius, c.borderColor, c.paddingLeft].join(' · '); }),
          sideways:page.scrollWidth - page.clientWidth,
          spill:[...document.querySelectorAll('.iv-s3-practice a, .iv-s3-gpath-grid :is(a,h3)')].filter(a => {
            const card = a.closest('.iv-s3-practice, .iv-s3-stage').getBoundingClientRect();
            return a.scrollWidth > a.clientWidth + 1 || a.getBoundingClientRect().right > card.right;
          }).map(a => a.textContent),
          rows:Object.values(Object.groupBy(document.querySelectorAll('.iv-s3-stage'), e => Math.round(e.getBoundingClientRect().top))).map(r => r.length),
        };
      });
      const near = (a, b, what) => assert.ok(Math.abs(a - b) <= 1.5, `${tab} · ${what}: ${a} and ${b}`);
      near(g.search.left, g.practice.left, 'left edge');
      near(g.search.right, g.practice.right, 'search and Practice');
      near(g.labs.left, g.practice.left, 'cards');
      if (width >= 1366) {
        near(g.practice.top, g.compare.top, 'one row');
        near(g.practice.bottom, g.compare.bottom, 'one height');
        near(g.compare.right, g.labs.right, 'right edge');
        assert.equal(g.papers[0], g.papers[1], 'one card');
      } else {
        assert.ok(g.compare.top >= g.practice.bottom, 'stacked');
        near(g.practice.right, g.compare.right, 'one width');
      }
      assert.ok(g.sideways <= 0, 'no sideways scroll');
      assert.deepEqual(g.spill, []);
      if (tab === 'lessons') assert.equal(new Set(g.rows).size, 1, 'no stage left over: '+g.rows);
    }
  });
}

test('the sheet under the sticky search reaches both edges', async t => {
  const p = await open(t, 1720, 1000, 'library?tab=lessons');
  await p.evaluate(() => document.querySelector('.iv-main').scrollTo(0, 500));
  await p.waitForSelector('.iv-s3.is-stuck');
  const g = await p.evaluate(() => {
    const dock = document.querySelector('.iv-s3-dock'), r = dock.getBoundingClientRect(), s = getComputedStyle(dock, '::before');
    return {left:r.left + parseFloat(s.left), right:r.right - parseFloat(s.right), page:document.querySelector('.iv-main').clientWidth,
      sideways:document.querySelector('.iv-main').scrollWidth - document.querySelector('.iv-main').clientWidth};
  });
  assert.ok(g.left <= 0 && g.right >= g.page && g.sideways <= 0, JSON.stringify(g));
});

test('the Practice row names every study and each opens its own', async t => {
  const p = await open(t, 1720, 1000, 'library?tab=reference');
  assert.deepEqual(await p.locator('.iv-s3-practice a').evaluateAll(as => as.map(a => [a.textContent, a.hash])), [
    ['Major to minor','#/library/practice'], ['Quick change','#/library/practice?step=shuffle'],
    ['Five frets','#/library/practice?step=position'], ['Parallel modes','#/library/practice?step=modes'],
    ['One note','#/library/practice?step=one'], ['Follow the light','#/library/practice?step=caged'],
  ]);
  await p.click('[data-k="shelf-practice-position"]');
  await p.waitForURL(/#\/library\/practice\?step=position/);
});

test('a card says its length once', async t => {
  for (const tab of ['reference','lessons']) {
    const p = await open(t, 1366, 768, 'library?tab='+tab);
    // the song study waits folded in Guides
    const times = await p.locator('.iv-s3-btscard').evaluateAll(cards => cards.map(c => (c.closest('details')?.setAttribute('open',''), c)).map(c => (c.innerText.match(/\d+ min\b/gi) || []).length));
    assert.ok(times.length >= 3);
    assert.ok(times.every(n => n === 1), tab+' '+times);
  }
});

test('reference pages stand on the Reference shelf even when a guide uses them', async t => {
  const p = await open(t, 1366, 768, 'library?topic=theory');
  const listed = async topic => {
    await p.goto(base+'#/library?topic='+topic);
    await p.waitForFunction(t => document.querySelector('.iv-s3-topic-h h2')?.textContent.toLowerCase().startsWith(t.slice(0, 6)), topic);
    return p.locator('.iv-s3-topic .iv-lx-card').evaluateAll(as => as.map(a => a.hash.replace('#/library/','')));
  };
  const seen = [];
  for (const topic of ['theory','fretboard','chords','technique','improvisation','songwriting']) seen.push(...await listed(topic));
  const reference = await p.evaluate(() => interval.api.content.readings.filter(r => r.kind === 'reference' && !Object.hasOwn(window.IV_LIB_MOVED || {}, r.id)).map(r => r.id));
  assert.deepEqual(reference.filter(id => !seen.includes(id)), []);
  assert.ok(seen.includes('E07'), 'the circle of fifths');

  const shown = () => p.locator('.iv-itabs .is-on').innerText(), next = () => p.locator('.iv-pathnav-next .iv-kicker').innerText();
  await listed('theory');
  await p.click('[data-k="lib-E07"]');
  await p.waitForSelector('.iv-article');
  assert.equal(await shown(), 'Reference');
  assert.match(await next(), /^Next in Theory$/i);
  assert.equal(await p.locator('[data-k="lib-back"]').evaluate(a => a.hash), '#/library?topic=theory');
  await p.goto(base+'#/library?tab=lessons');
  await p.click('.iv-s3-gpath a:has-text("Circle of fifths")');
  await p.waitForSelector('.iv-article');
  assert.equal(await shown(), 'Guides', 'opened from a guide, it stays with the guide');
  assert.match(await next(), /^Next article$/i);

  // Its Next and Previous links hold the guide to its end, from whichever shelf it was entered.
  await listed('theory');
  const guide = await p.evaluate(() => interval.api.content.collections.find(c => c.id === 'visual-theory-path').items);
  await p.goto(base+'#/library/FS06');
  for (let i = guide.indexOf('FS06'); i < guide.length; i++) {
    await p.waitForFunction(id => document.querySelector('.iv-article h1')?.textContent === interval.api.content.readings.find(r => r.id === id).title, guide[i]);
    assert.equal(await shown(), 'Guides', guide[i]);
    if (i > guide.indexOf('FS06')) assert.equal(await p.locator('.iv-pathnav-prev').evaluate(a => a.hash), '#/library/'+guide[i-1]);
    await p.click('.iv-pathnav-next');
  }
  await listed('theory');
  await p.click('[data-k="lib-E07"]');
  await p.waitForSelector('.iv-article');
  assert.match(await next(), /^Next in Theory$/i, 'and the shelf ends it');

  // Opened straight from its address, before the shelf script has arrived, it ends up the same.
  const direct = await open(t, 1366, 768, 'library/E07');
  await direct.waitForSelector('.iv-itabs .is-on');
  assert.match(await direct.locator('.iv-pathnav-next .iv-kicker').innerText(), /^Next in Theory$/i);
  assert.equal(await direct.locator('.iv-pathnav').count(), 1);
});

test('the Compare sounds card keeps its distance from the reading under it', async t => {
  for (const id of ['LX-ONENOTE','B04']) {
    const p = await open(t, 1366, 768, 'library/'+id);
    const gap = await p.locator('.iv-article .iv-tess').evaluate(e => e.nextElementSibling.getBoundingClientRect().top - e.getBoundingClientRect().bottom);
    assert.ok(gap >= 16, id+' '+gap);
  }
});

test('an empty search is as wide as its field', async t => {
  const p = await open(t, 3440, 1360, 'library?tab=reference', 'dark');
  await p.fill('[data-k="lib-q"]', 'qqqq');
  const [field, empty] = await Promise.all(['.iv-lx-search','.iv-lx-empty'].map(s => p.locator(s).evaluate(e => e.getBoundingClientRect().right)));
  assert.ok(Math.abs(field - empty) <= 1.5, field+' '+empty);
});
