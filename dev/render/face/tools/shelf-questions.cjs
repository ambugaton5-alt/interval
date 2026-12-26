// Start serve.mjs, then node tools/shelf-questions.cjs.
const assert = require('node:assert/strict');
const { chromium } = require(process.env.PW || 'playwright');
const url = 'http://127.0.0.1:' + (process.env.PORT || 41760) + '/stage.html?flat&mute&day';
const tonics = 'C Db D Eb E F Fs G Ab A Bb B'.split(' ');

// Read the real cards and ask the two searches for the words we can see.
// Get the expected spelling from the papers, independently of the shelf.
async function check(page, tonic) {
  const rows = await page.evaluate(async tonic => {
    const { pictures, keys } = await import('./pictures/index.js');
    const { far } = await import('./pictures/far.js');
    const { question } = await import('./pictures/first-questions.js');
    const { parse, pcOf } = await import('./kit.js');
    const key = keys[pcOf(parse(tonic))];
    stage.open(null);
    stage.change({ tonic, scale: tonic === 'D' ? 'dorian' : 'major' }, 'back');
    stage.ui.books = 'pictures';
    stage.go('library');
    const card = id => document.querySelector('#panel [data-k="see' + id + '"]');
    const field = document.querySelector('#panel .find');
    function filter(text) {
      field.value = text;
      field.dispatchEvent(new Event('input'));
    }
    const rows = [];
    for (const id of [...Object.keys(pictures), ...Object.keys(far), 'boxes', 'moves']) {
      const item = card(id), name = item.querySelector('b').textContent;
      const text = item.querySelector('.q').textContent;
      const first = stage.search(text)[0]?.name;
      let expected;
      if (id === 'moves') {
        item.click();
        expected = 'Which note moves from ' + document.querySelector('#idea h1').textContent + '?';
        stage.closeIdea();
      } else if (id === 'boxes') expected = 'Where does one box meet the next?';
      else if (id === 'overtones') expected = 'Which pair of notes sounds smoother?';
      else expected = pictures[id] ? question(id, pictures[id](key)) : far[id](key).question;
      rows.push({ id, name, first, text, expected });
    }
    for (const row of rows) {
      filter(row.text.replaceAll('♭', 'b').replaceAll('♯', '#'));
      row.found = !!card(row.id);
    }
    return rows;
  }, tonic);
  assert.equal(rows.length, 22);
  for (const r of rows) {
    const label = tonic + ' ' + r.id;
    assert.equal(r.text, r.expected, label + ' question');
    assert.equal(r.first, r.name, label + ' Find');
    assert.ok(r.found, label + ' Pictures search');
  }
  return rows;
}

(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM, args: ['--mute-audio'] });
  try {
    for (const fault of [null, 'old question', 'fixed key']) {
      const p = await b.newPage({ viewport: { width: 1720, height: 900 } });
      const errors = [];
      p.on('pageerror', e => errors.push(e.message));
      if (fault) await p.route('**/pictures/shelf-question.js', async route => {
        const response = await route.fetch(), source = await response.text();
        const body = fault === 'fixed key' ? source.replace('keys[pcOf(parse(home))]', "'C'")
          : source.replace('question(id, pictures[id](key))', 'pictures[id](key).question');
        assert.notEqual(body, source);
        await route.fulfill({ response, body });
      });
      await p.goto(url);
      await p.waitForFunction(() => window.stage?.glossary && stage.library && stage.catalogue && stage.band.ready());
      if (fault) {
        if (fault === 'fixed key') await assert.rejects(check(p, 'G'), /G secondary question/);
        else await assert.rejects(check(p, 'C'), /C cadences question/);
        console.log('Caught planted fault', fault);
      } else {
        for (const tonic of tonics) {
          const rows = await check(p, tonic);
          console.log(tonic, rows.find(r => r.id === 'modulation').text, rows.find(r => r.id === 'moves').text);
        }
        // The paper spells C sharp as D flat. The two chords keep C sharp.
        const rows = await check(p, 'Cs');
        assert.match(rows.find(r => r.id === 'modulation').text, /D♭ major/);
        assert.match(rows.find(r => r.id === 'moves').text, /C♯ to A♯m/);
        for (const [q, id] of [['C becomes Am', 'moves'], ['one box is missing', 'boxes'],
          ['four pairs of notes', 'form'], ['notes sounds smoother', 'overtones']]) {
          await p.locator('#panel .find').fill(q);
          const name = await p.locator('#panel [data-k="see' + id + '"] b').textContent();
          assert.equal(await p.evaluate(q => stage.search(q)[0]?.name, q), name, q);
        }
        console.log('20 papers, Five boxes and One chord to the next in 12 keys, C sharp and both searches passed.');
      }
      assert.deepEqual(errors, []);
      await p.close();
    }
  } finally { await b.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });
