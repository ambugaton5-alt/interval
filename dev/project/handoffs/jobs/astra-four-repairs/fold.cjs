'use strict';
// With serve.mjs running. Measure the scrollable part of the page after the
// fonts have loaded. PLANT=fold pushes a definition under the bottom edge.
const assert = require('node:assert/strict');
const { chromium } = require(process.env.PW || 'playwright');
const { join } = require('node:path');
const { mkdirSync } = require('node:fs');

async function census(page) {
  return page.evaluate(async plant => {
    const subjects = 'pitch rhythm intervals scales keys chords harmony melody form'.split(' ');
    const words = Object.entries(stage.words.t), issues = [], below = [], offscreen = [];
    const theory = words.filter(([, w]) => subjects.includes(w.c));
    stage.open({id:'word', w:'dorian'});
    await document.fonts.ready;
    stage.closeIdea();
    for (const [id, word] of words) {
      stage.open({id:'word', w:id});
      const leaf = document.querySelector('#idea .leaf'), definitions = leaf.querySelectorAll('.atlas > p.read');
      const text = definitions[0], family = stage.state.inst.replace(/\d/, '');
      const expected = (word.S?.[family] || word.s).replace(/<[^>]+>/g, '').trim();
      if (stage.ex.o.term !== id || definitions.length !== 1 || text.textContent.trim() !== expected) {
        issues.push([id, 'wrong or missing definition']);
      } else {
        if (plant && id === 'dorian') text.style.transform = 'translateY(110vh)';
        const rect = text.getBoundingClientRect(), box = leaf.getBoundingClientRect();
        const fold = Math.min(box.bottom, innerHeight);
        if (subjects.includes(word.c)) {
          if (rect.top >= fold) below.push(id);
          if (rect.top >= innerHeight) offscreen.push(id);
        }
        if (!rect.height || rect.top < box.top || rect.bottom > fold ||
            rect.left < box.left || rect.right > box.right || leaf.scrollWidth > leaf.clientWidth + 1) {
          issues.push([id, 'clipped']);
        }
      }
      stage.closeIdea();
    }
    return { all: words.length, theory: theory.length, below, offscreen, issues };
  }, process.env.PLANT === 'fold');
}

(async () => {
  const b = await chromium.launch({executablePath:process.env.CHROME, args:['--mute-audio']});
  const errors = [];
  try {
    for (const [width, height] of [[3440,1440], [1720,900]]) {
      const p = await b.newPage({viewport:{width,height}, reducedMotion:'reduce'});
      p.on('pageerror', e => errors.push(e.message));
      await p.goto('http://127.0.0.1:'+(process.env.PORT || 41760)+'/stage.html?flat&mute&day');
      await p.waitForFunction(() => document.body.dataset.ready && window.stage?.library && stage.catalogue && stage.words);
      const r = await census(p);
      assert.equal(r.theory, 224);
      assert.equal(r.all, 320);
      console.log(width+'x'+height, r.below.length+'/'+r.theory, 'start below column,',
        r.offscreen.length+' below viewport,', r.issues.length+'/'+r.all, 'missing, wrong or clipped');
      if (r.below.length) console.log('Below column:', r.below.join(' '));
      errors.push(...r.issues);
      if (process.env.SHOT) {
        mkdirSync(process.env.SHOT, {recursive:true});
        await p.evaluate(() => stage.open({id:'word', w:'dorian'}));
        await p.evaluate(() => document.fonts.ready);
        await p.screenshot({path:join(process.env.SHOT,'dorian-'+width+'.png'), animations:'disabled'});
      }
      await p.close();
    }
    assert.equal(errors.length, 0, JSON.stringify(errors.slice(0,5)));
  } finally { await b.close(); }
})().catch(e => {console.error(e.message); process.exitCode = 1;});
