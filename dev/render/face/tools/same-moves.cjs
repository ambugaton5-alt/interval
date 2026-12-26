'use strict';
// Run serve.mjs. Start with the controls on the paper, then use the keys.
const assert = require('node:assert/strict');
const { chromium } = require(process.env.PW || 'playwright');
const url = 'http://127.0.0.1:' + (process.env.PORT || 41760) + '/stage.html?flat&mute';
const mark = name => '#idea .moves [data-move=' + name + ']';
const ordered = ['hear', 'guess', 'show', 'key', 'song', 'neck'];
const expected = {
  hear: ['Hear it', 'Stop'], guess: ['Guess first'], show: ['Show me'], key: ['Key', 'Key and song'],
  song: ['Try it on my song', 'Back to C'], neck: ['On the neck']
};
async function checkCircle(p) {
  await p.evaluate(() => stage.showIdea('circle', { tonic: 'D', scale: 'dorian' }));
  const actions = await p.locator('#idea [data-move]').evaluateAll(l => l.map(x => x.dataset.move));
  assert.deepEqual(actions, ['hear', 'guess', 'key', 'neck'], 'Circle order');
  assert.equal(await p.innerText(mark('hear')), 'Hear it', 'Circle sound');
}
async function everyPage(p) {
  const result = await p.evaluate(async ({ ordered, expected }) => {
    const faults = [];
    let count = 0;
    function check(id) {
      count++;
      const root = document.querySelector('#idea');
      const controls = [...root.querySelectorAll('[data-move]')];
      const ids = controls.map(n => n.dataset.move);
      const fail = why => faults.push([id, why, ids]);
      if (ids.join() !== ordered.filter(k => ids.includes(k)).join()) fail('order or duplication');
      if (root.querySelectorAll('.moves').length !== Number(ids.length > 0)) fail('two groups');
      const first = root.querySelector('button:not(.what button):not(.resume button)');
      if (controls.length && first !== controls[0]) fail('local action before shared ones ' + first.dataset.k);
      for (const n of controls) {
        const key = n.dataset.move;
        if (!expected[key]?.includes(n.textContent.trim())) fail(key + ' called ' + n.textContent);
        if (!n.closest('.moves') || n.tagName !== 'BUTTON' || n.tabIndex < 0) fail('not a button');
        if (n.offsetWidth && n.scrollWidth > n.clientWidth + 1) fail('cropped ' + key);
      }
      for (const k of ['iplay','iHearthechord','iShowme','ihome','ciask','iguess','iAskagain','iAskmeagain','itake','citake','impsong','iover','cisong','dshow','dchord']) {
        for (const b of root.querySelectorAll('[data-k="'+k+'"]')) if (!b.dataset.move) fail('left behind ' + k);
      }
      if (id.startsWith('word:')) {
        if (!ids.includes('key')) fail('word lost Key');
        const word = stage.words.t[id.slice(5)];
        if ((word?.h || word?.H?.guitar) && !ids.includes('hear')) fail('word lost its sound');
      } else if (!ids.includes('hear') && !['map','doors'].includes(id)) fail('no primary action');
    }
    for (const row of stage.shelves().rows) {
      if (row.id === 'r:mine') {
        stage.go('library');
        document.querySelector('#panel [data-k="seer:mine"]').click();
      } else stage.showIdea(row.picture?.id || row.id, { ...row.picture?.o, term: row.word, tonic: 'D', scale: 'dorian' });
      if (row.id === 'map') await new Promise(done => setTimeout(done, 180));
      check(row.id);
      const guess = document.querySelector('#idea [data-move=guess]:not([role=switch])');
      if (guess) { guess.click(); check(row.id); }
      const show = document.querySelector('#idea [data-move=show]');
      if (show) { show.click(); check(row.id); }
      if (row.id === 'circle') for (const v of ['chords','strings']) {
        document.querySelector('#idea [data-k=ci'+v+']').click();
        check(row.id);
      }
    }
    return { count, faults };
  }, { ordered, expected });
  assert.ok(result.count >= 350, result.count + " states");
  assert.deepEqual(result.faults, []);
  console.log(result.count, 'states in the same order');
}
(async () => {
  const browser = await chromium.launch({args:['--mute-audio']});
  const errors = [];
  const page = async fault => {
    const p = await browser.newPage({viewport:{width:1720,height:900}});
    p.on('pageerror',e => errors.push(e.message));
    if (fault) await p.route('**/ideas.js',async route => {
      const response = await route.fetch(), source = await response.text();
      const body = fault === 'order' ? source.replace('parent.append(node);','parent.prepend(node);') :
        source.replace(" ? 'Stop' : 'Hear it');"," ? 'Stop' : 'Play now');");
      assert.notEqual(body, source);
      await route.fulfill({response,body});
    });
    await p.goto(url);
    await p.waitForFunction(() => window.stage?.catalogue && stage.glossary && stage.library);
    return p;
  };
  try {
    const p = await page();
    await checkCircle(p);
    await p.keyboard.press('k');
    await p.locator('#idea [data-k=ihG]').click();
    assert.equal(await p.evaluate(() => stage.state.tonic), 'G');
    await p.locator(mark('guess')).focus();
    await p.keyboard.press('Space');
    assert.equal(await p.getAttribute(mark('guess'), 'aria-checked'), 'true');
    await p.evaluate(() => stage.ex.move('notes', 1));
    await p.waitForSelector(mark('show'));
    await p.locator(mark('show')).press('Enter');
    await p.evaluate(() => stage.showIdea('moves',{tonic:'D'}));
    await p.keyboard.press('ArrowUp');
    await p.keyboard.press('ArrowDown');
    await p.evaluate(() => stage.showIdea('modulation',{tonic:'D'}));
    await p.locator(mark('guess')).press('Enter');
    await p.locator(mark('show')).press('Enter');
    await p.locator(mark('guess')).press('Enter');
    await p.waitForSelector(mark('show'));
    await p.evaluate(() => stage.showIdea('circle',{tonic:'D',scale:'dorian'}));
    await p.click('#idea [data-read=E07]');
    await p.waitForSelector('#idea article #s-reading-the-map');
    await p.evaluate(() => document.activeElement.blur());
    await p.keyboard.press('Space');
    assert.equal(await p.evaluate(() => !!stage.atlas.playing),false,'Space played the covered picture');
    await p.keyboard.press('Escape');
    await everyPage(p);
    await p.close();
    for (const fault of ['order','sound']) {
      const broken = await page(fault);
      await assert.rejects(checkCircle(broken), {code:'ERR_ASSERTION', message: new RegExp('^Circle ' + fault)});
      await broken.close();
    }
    assert.deepEqual(errors,[]);
    console.log('Key, guess, reveal, replay, reading and both planted faults passed');
  } finally { await browser.close(); }
})().catch(e => { console.error(e);process.exitCode=1; });
