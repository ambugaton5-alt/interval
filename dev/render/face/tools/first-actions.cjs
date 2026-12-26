'use strict';
// Start serve.mjs. Walk the shelf and then use the same controls a player uses.
// Each kind of opening must survive a key change and an actual cold reload.
const assert = require('node:assert/strict');
const { chromium } = require(process.env.PW || 'playwright');
const url = 'http://127.0.0.1:' + (process.env.PORT || 41760) + '/stage.html?flat&day';
const move = name => '#idea [data-move=' + name + ']';
const prompt = p => p.locator('#idea .leaf > .read').first().innerText();
const silent = async p => assert.equal(await p.evaluate(() => !!(stage.atlas.playing || stage.going() ||
  stage.band.busy() || stage.player.playing() || stage.band.playing())), false, 'opened with sound');
const neutral = async p => assert.deepEqual(await p.evaluate(() => stage.atlas.due(Infinity).map(x => x.id)),
  [], 'an opening or a skipped question changed a review date');
async function enter(p, id) {
  await p.goto(url);
  await p.waitForFunction(() => window.stage?.library && stage.glossary && stage.band.ready());
  await p.click('#panel [data-k="see' + id + '"]');
  await p.waitForFunction(id => stage.ex?.id === id, id);
  await silent(p);
  await neutral(p);
}
async function worked(p, id) {
  assert.equal(await p.evaluate(() => stage.ex.selection.seen), true, id + ' opened hidden');
  assert.equal(await p.innerText(move('guess')), 'Guess first');
  if (id === 'borrowed') assert.match(await prompt(p), /E down to E♭, then D/);
}
async function resume(p, seen) {
  const saved = await p.evaluate(() => JSON.parse(localStorage.getItem('interval-resume')).page);
  assert.equal(!!saved.seen, seen);
  const text = await prompt(p);
  await p.reload();
  await p.waitForFunction(id => window.stage?.ex?.id === id, saved.id);
  assert.equal(await p.evaluate(() => stage.ex.selection.seen), seen, 'lost the chosen reveal state');
  assert.equal(await p.evaluate(() => stage.state.tonic), saved.tonic, 'changed key');
  assert.equal(await prompt(p), text, 'lost the prompt');
  await silent(p);
  await neutral(p);
}
async function cycle(p, id) {
  await enter(p, id);
  await worked(p, id);
  await p.click(move('hear'));
  await p.waitForFunction(() => stage.atlas.playing);
  await p.locator(move('hear')).getByText('Stop', { exact: true }).click();
  await silent(p);
  if (!id.startsWith('r:')) {
    await p.click(move('key'));
    await p.click('#idea [data-k=ihD]');
    assert.equal(await p.evaluate(() => stage.state.tonic), 'D');
    assert.equal(await p.evaluate(() => stage.ex.selection.seen), true, 'Key hid the example');
    if (id === 'borrowed') assert.match(await prompt(p), /B down to B♭, then A/);
  }
  await resume(p, true);
  const lead = await prompt(p);
  await p.click(move('guess'));
  assert.notEqual(await prompt(p), lead);
  if (id === 'borrowed') {
    const hidden = p.locator('#idea .atlas details .read').first();
    assert.equal(await p.locator('#idea .atlas > .read').count(), 0, 'definition gives away the answer');
    assert.equal(await hidden.isVisible(), false);
    await p.click('#idea .atlas summary');
    assert.match(await hidden.innerText(), /parallel key/);
  }
  if (id === 'borrowed' || id === 'modulation') {
    assert.equal(await p.evaluate(() => stage.scene.notes.length + stage.board.cur.scene.loose.length), 0);
    await p.click(move('key'));
    await p.click('#idea [data-k=ihF]');
    assert.equal(await p.evaluate(() => stage.state.tonic), 'F');
  }
  await resume(p, false);
  await p.click(move('show'));
  assert.equal(await p.evaluate(() => stage.ex.selection.seen), true);
  await neutral(p);
  console.log(id, 'hear, stop, guess, resume and show');
}
async function fret(p) {
  await enter(p, 'boxes');
  const cases = await p.evaluate(() => {
    const failures = [];
    for (const tonic of 'C G D A E B Fs Db Ab Eb Bb F'.split(' ')) for (const scale of ['major','minor']) {
      stage.showIdea('boxes', { tonic, scale });
      const ex = stage.ex, here = ex.five[ex.front], next = ex.five[ex.front + 1];
      if (ex.shown !== 'both') failures.push([tonic,scale,'missing']);
      if (next) {
        const edge = here.far.at(-1), text = document.querySelector('#idea .read').textContent;
        if (!text.includes('string 1 at fret ' + edge.f + '.') || !next.near.some(n => n.f === edge.f && n.s === edge.s))
          failures.push([tonic,scale,text]);
      }
    }
    return failures;
  });
  assert.deepEqual(cases, [], 'a shared fret must belong to both shapes');
  await p.evaluate(() => stage.showIdea('boxes', { tonic: 'A', scale: 'minor', term: 'seams', box: 1 }));
  await p.click('#idea [data-k=bxout]');
  await resume(p, false);
  assert.deepEqual(await p.evaluate(() => [stage.ex.shown, stage.ex.front, stage.scene.notes.length]), ['none', 1, 0]);
  await p.evaluate(() => stage.showIdea('moves', { tonic: 'G' }));
  assert.match(await prompt(p), /D climbs a whole step to E.*string 2/);
  await p.click('#idea [data-k=imC]');
  assert.equal(await p.locator('#idea h1').innerText(), 'G to C');
  await p.click(move('guess'));
  assert.ok(await p.locator(move('show')).isVisible());
  await resume(p, false);
  assert.equal(await p.locator('#idea h1').innerText(), 'G to C');
  await p.evaluate(() => stage.showIdea('doors', {symbol:'Am', scale:'minorPentatonic'}));
  assert.doesNotMatch(await prompt(p), /last two spaces/);
  await p.click('[data-k=d5notes]');
  assert.ok(await p.locator('[data-k=dopen]').isVisible());
  await p.evaluate(() => stage.showIdea('doors', {symbol:'Em', scale:'minor'}));
  assert.match(await prompt(p), /A and D.*E minor pentatonic/);
  await p.click('[data-k=d5notes]');
  assert.match(await prompt(p), /(?:F♯ and C|C and F♯).*E minor/);
  await p.click('[data-k=d7notes]');
  await p.click('[data-k=dopen]');
  assert.ok(await p.locator(move('show')).isVisible());
  console.log('24 positions, changing a chord and growing Em into seven notes');
}
// A second pass from a single Library. A sound key has to work, and the
// next picture must inherit neither a running player nor a review date.
async function pressEveryCard(p) {
  await p.goto(url);
  await p.waitForFunction(() => window.stage?.library && stage.glossary && stage.band.ready());
  const rows = await p.evaluate(async () => {
    const cards = () => [...document.querySelectorAll('#panel .card_[data-k^=see]')];
    const ids = cards().map(x => x.dataset.k.slice(3));
    const find = move => document.querySelector('#idea [data-move=' + move + ']');
    const label = () => find('hear')?.textContent.trim();
    async function until(ready) {
      for (let i = 0; i < 120 && !ready(); i++) await new Promise(resolve => setTimeout(resolve, 30));
      return ready();
    }
    const questions = [], failures = [];
    for (const id of ids) {
      const fail = why => failures.push([id, why]);
      cards().find(c => c.dataset.k === 'see' + id).click();
      if (!await until(() => stage.ex?.id === id && label() === 'Hear it')) {
        fail('no sound button');
        stage.closeIdea();
        continue;
      }
      find('hear').click();
      if (!await until(() => stage.atlas.playing && label() === 'Stop')) fail('did not start');
      if (label() === 'Stop') find('hear').click();
      if (!await until(() => !stage.atlas.playing && label() === 'Hear it')) fail('did not stop');
      if (stage.ex.selection?.seen && find('guess')) {
        questions.push(id);
        find('guess').click();
        if (stage.ex.selection.seen || !find('show')) fail('no question');
        else {
          find('show').click();
          if (!stage.ex.selection.seen) fail('answer stayed hidden');
        }
      }
      stage.closeIdea();
      await new Promise(resolve => setTimeout(resolve, 65));
      if (stage.atlas.playing || stage.band.playing()) fail('left playing');
      if (stage.atlas.due(Infinity).length) fail('added a review');
    }
    return { count: ids.length, questions, failures };
  });
  assert.deepEqual(rows.failures, []);
  assert.ok(rows.count >= 79 && rows.questions.length >= 68);
  console.log(rows.count, 'pictures played and stopped,', rows.questions.length, 'questions and reveals');
}

(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM || process.env.CHROME, args: ['--mute-audio'] });
  const errors = [];
  async function run(check, fault) {
    const p = await b.newPage({ viewport: { width: 1720, height: 900 }, reducedMotion: 'reduce' });
    p.on('pageerror', e => errors.push(e.message));
    try {
      if (fault) await p.route('**/' + fault.file, async route => {
        const response = await route.fetch(), src = await response.text();
        const body = src.replace(fault.from, fault.to);
        assert.notEqual(body, src);
        await route.fulfill({response,body});
      });
      await check(p);
    } finally { await p.close(); }
  }
  try {
    await run(pressEveryCard);
    await run(async p => {
      await enter(p, 'seam');
      assert.equal(await p.evaluate(() => stage.ex.selection.seen), false, 'keep the fret question on Pictures');
      await p.click(move('show'));
      await neutral(p);
      await p.evaluate(() => { stage.closeIdea(); stage.open({ id: 'word', w: 'b-string-shift' }); });
      assert.equal(await p.evaluate(() => stage.ex.selection.seen), true, 'show the shift on Words');
      assert.ok(await p.locator('#idea .atlas > p.read').isVisible());
      await resume(p, true);
      console.log('B-string shift is a question on Pictures and an explanation on Words');
    });
    await run(fret);
    await run(async p => {
      await enter(p, 'boxes');
      const rows = await p.evaluate(() => {
        stage.change({ inst: 'ukulele', capo: 9 });
        return ['C', 'E'].map(tonic => {
          stage.showIdea('boxes', { tonic, scale: 'major', view: 'together' });
          return [stage.ex.five.length, document.querySelector('#idea .read').textContent];
        });
      });
      assert.deepEqual(rows.map(r => r[0]), [2, 1]);
      assert.match(rows[0][1], /where two boxes meet/);
      assert.match(rows[1][1], /two sides of the box/);
      console.log('One and two positions above a high capo');
    });
    for (const id of ['borrowed','modulation','moves','boxes','r:odd-metre','r:double-kick']) await run(p => cycle(p,id));
    const cold = async p => { await enter(p,'moves'); await worked(p,'moves'); };
    await assert.rejects(run(cold,{file:'voices/page.js', from:'seen = o.seen !== false', to:'seen = !!o.seen'}),
      {code:'ERR_ASSERTION', message:/^moves opened hidden/});
    await assert.rejects(run(async p => {
      await enter(p,'borrowed');
      await p.click(move('guess'));
      await resume(p,false);
    },{file:'atlas/view.js', from:'tonic, scale, seen: false', to:'tonic, scale'}),
    {code:'ERR_ASSERTION', message:/^lost the chosen reveal state/});
    assert.deepEqual(errors,[]);
    console.log('Caught the hidden example and forgotten guess');
  } finally { await b.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });
