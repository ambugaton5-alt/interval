'use strict';
// Run serve.mjs first. The same note changes in D Dorian on the Circle
// and the Mode ruler. Looking up the answer must not schedule a review.
const assert = require('node:assert/strict');
const { chromium } = require(process.env.PW || 'playwright');
const url = 'http://127.0.0.1:' + (process.env.PORT || 41760) + '/stage.html?flat&day';
const move = (p, id) => p.locator('#idea [data-move=' + id + ']');
const key = (p, text) => p.locator('#idea [data-k=i' + text + ']');
const notes = p => p.locator('#idea .leaf > .keys button').allTextContents();
const review = (p, id) => p.evaluate(id => {
  const saved = JSON.parse(localStorage.getItem('interval-stage'))?.ideas?.[id];
  return [stage.atlas.due(Infinity).some(x => x.id === id), saved?.n, saved?.due];
}, id);

async function directions(p, id) {
  await p.evaluate(id => stage.showIdea(id, { tonic: 'D', scale: 'dorian' }), id);
  if (id === 'circle') {
    await p.click('#idea [data-k=cimnotes]');
    assert.deepEqual(await notes(p), ['B down to B♭', 'F up to F♯']);
  }
  await move(p, 'guess').press('Enter');
  if (id === 'circle') assert.deepEqual(await notes(p), ['Darker', 'Brighter'], 'the directions give away the answer');
}

async function modes(p, id) {
  await directions(p, id);
  const check = async scale => {
    assert.equal(await move(p, 'guess').getAttribute('aria-checked'), 'true');
    assert.deepEqual(await p.evaluate(() => [stage.state.tonic, stage.state.scale]), ['D', scale]);
    if (id === 'circle') assert.deepEqual(await notes(p), ['Darker', 'Brighter']);
  };
  await key(p, 'Brighter').click();
  await move(p, 'show').click();
  assert.deepEqual(await review(p, id), [false, undefined, undefined], id + ' recorded a skipped question');
  await check('mixolydian');

  // F sharp drops back to F. This time play it, then skip another question.
  await key(p, 'Darker').click();
  assert.ok(await move(p, 'show').isVisible());
  await p.evaluate(() => {
    const n = stage.scene.notes.find(q => q.midi % 12 === 6);
    stage.ex.touch(n.s, n.f);
  });
  await check('dorian');
  const answered = await review(p, id);
  assert.ok(answered[0] && Number.isFinite(answered[2]), id + ' forgot a real answer');
  await key(p, 'Darker').click();
  await move(p, 'show').press('Enter');
  await check('minor');
  assert.deepEqual(await review(p, id), answered, id + ' changed a previous review date');
  if (id === 'circle') {
    await move(p, 'guess').click();
    assert.deepEqual(await notes(p), ['E down to E♭', 'B♭ up to B']);
  }
}

async function chord(p) {
  await p.evaluate(() => stage.showIdea('moves', { tonic: 'G' }));
  await move(p, 'guess').click();
  for (const action of [b => b.click(), b => b.press('Enter')]) {
    const hear = move(p, 'hear');
    await action(hear);
    assert.equal(await hear.innerText(), 'Stop', 'the hidden chord cannot be stopped');
    assert.equal(await p.evaluate(() => stage.atlas.playing), true);
    await action(hear);
    assert.equal(await p.evaluate(() => stage.atlas.playing), false, 'the second press replayed the chord');
    assert.equal(await hear.innerText(), 'Hear it');
    assert.ok(await move(p, 'show').isVisible(), 'hearing a chord revealed the answer');
  }
  assert.deepEqual(await review(p, 'moves'), [false, undefined, undefined]);
}

(async () => {
  const browser = await chromium.launch({ args: ['--mute-audio'] }), errors = [];
  async function run(check, fault) {
    const p = await browser.newPage({ viewport: { width: 1720, height: 900 }, reducedMotion: 'reduce' });
    p.on('pageerror', e => errors.push(e.message));
    try {
      if (fault) await p.route('**/' + fault.file, async route => {
        const response = await route.fetch(), source = await response.text();
        const body = source.replace(fault.before, fault.after);
        assert.notEqual(body, source);
        await route.fulfill({ response, body });
      });
      await p.goto(url);
      await p.waitForFunction(() => window.stage?.library && stage.glossary && stage.band.ready());
      await check(p);
    } finally { await p.close(); }
  }
  try {
    await run(async p => { await modes(p, 'circle'); await modes(p, 'ruler'); await chord(p); });
    console.log('Circle and ruler skips, answers and previous dates, chord play and stop by mouse and keyboard');
    await assert.rejects(run(p => modes(p, 'ruler'), {
      file: 'ideas.js', before: "key('Show me', () => go(guess.i))",
      after: "key('Show me', () => { settleOn('ruler', false); go(guess.i); })"
    }), { code: 'ERR_ASSERTION', message: /^ruler recorded a skipped question/ });
    await assert.rejects(run(p => directions(p, 'circle'), {
      file: 'circle/page.js', before: "if (ask) return d > 0 ? 'Brighter' : 'Darker';", after: ''
    }), { code: 'ERR_ASSERTION', message: /^the directions give away the answer/ });
    await assert.rejects(run(chord, {
      file: 'voices/page.js', before: "K.playKey('Hear the chord', hearIt)", after: "key('Hear the chord', hearIt)"
    }), { code: 'ERR_ASSERTION', message: /^the hidden chord cannot be stopped/ });
    assert.deepEqual(errors, []);
    console.log('Caught a recorded skip, an answer on a button and a missing Stop');
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });
