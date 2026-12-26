// node serve.mjs, then node tools/thirty.cjs [directory for photos] [picture ids...]
// Each card gets a clean profile, real navigation and the normal first launch.
const assert = require('node:assert/strict');
const { chromium } = require(process.env.PW || 'playwright');
const fs = require('node:fs'), path = require('node:path');
const [, , out, ...ids] = process.argv;
const width = Number(process.env.WIDTH || 1720), height = width === 3440 ? 1360 : 900;
const url = 'http://127.0.0.1:' + (process.env.PORT || 41760) + '/stage.html?flat' + (process.env.NIGHT ? '' : '&day');
const shelf = '#panel .card_[data-k^="see"]';
async function visit(browser, work) {
  const page = await browser.newPage({ viewport: { width, height }, reducedMotion: 'reduce',
    colorScheme: process.env.NIGHT ? 'dark' : 'light' });
  const errors = [];
  page.on('pageerror', e => errors.push(String(e)));
  page.setDefaultTimeout(30000);
  try {
    await page.goto(url);
    await page.waitForFunction(() => window.stage?.glossary && stage.library && stage.catalogue && stage.band.ready());
    await page.locator(shelf).first().waitFor();
    const result = await work(page);
    assert.equal(await page.evaluate(() => stage.state.night), !!process.env.NIGHT, 'wrong light');
    assert.deepEqual(errors, []);
    return result;
  } finally { await page.close(); }
}
async function inspect(page, card) {
  await page.locator('#panel [data-k="see' + card.id + '"]').click();
  await page.locator('#idea .what').waitFor();
  await page.evaluate(() => document.fonts.ready);
  const opening = await page.evaluate(() => {
    const root = document.querySelector('#idea'), { state, scene, ex } = stage;
    const controls = [...root.querySelectorAll('[data-move]')].map(n => {
      const { left, right, top, bottom } = n.getBoundingClientRect();
      const hit = document.elementFromPoint((left + right) / 2, (top + bottom) / 2);
      return { move: n.dataset.move, label: n.innerText,
        visible: n.contains(hit) && top >= 0 && bottom <= innerHeight && n.scrollWidth <= n.clientWidth + 1 };
    });
    return { id: ex.id, tonic: state.tonic, scale: state.scale, notes: scene.notes.length,
      controls, selection: ex.selection, pieces: stage.board.cur.scene.loose?.length || 0,
      lead: root.querySelector('.read')?.innerText,
      playing: !!(stage.going() || stage.band.busy() || stage.band.playing() || stage.player.playing() || stage.atlas.playing),
      words: root.innerText.split('\n').slice(2, 25).join(' ') };
  });
  if (out) await page.screenshot({ path: path.join(out, card.file), type: 'jpeg', quality: 87 });
  const { id, lead, controls, playing, notes, pieces, selection } = opening;
  assert.equal(id, card.id);
  assert.equal(playing, false, id + ' started before the player');
  assert.ok(lead?.trim(), id + ' has no opening');
  assert.doesNotMatch(opening.words, /undefined|NaN|\[object /, id);
  assert.equal(controls[0]?.label, 'Hear it', id);
  for (const c of controls) assert.ok(c.visible, id + ' cropped or covered ' + c.move);
  if (id === 'r:ear') {
    assert.equal(pieces, 0, 'the ear exercise gives away the rhythm');
    assert.equal(selection.seen, false);
  } else if (id !== 'r:mine' && (id.startsWith('r:') || lesson.has(id) || id === 'boxes' || id === 'moves')) {
    assert.equal(selection?.seen, true, id + ' starts hidden');
    assert.equal(controls[1]?.move, 'guess', id + ' lost the question');
    assert.ok(!controls.some(c => c.move === 'show'), id + ' already shown');
    if (!id.startsWith('r:')) {
      assert.ok(notes && pieces, id + ' needs both paper and neck');
      assert.match(lead, /\b(play|sing|hum|follow|listen|tap|hold|climb)\b/i, id + ' has no first action');
    }
  }
  return { ...card, opening };
}
const lesson = new Set(('mediants fourths upper cadences guides secondary borrowed tritone bass pedal ' +
  'modulation diminished whole minors overtones counterpoint motif target form metric').split(' '));
(async () => {
  if (out) fs.mkdirSync(out, { recursive: true });
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || process.env.CHROME, args: ['--mute-audio'] });
  try {
    const cards = await visit(browser, async p => {
      const expected = await p.evaluate(async () => (await import('/dev/render/face/ideas.js')).ALL.map(x => x.id));
      const rows = await p.locator(shelf).evaluateAll(nodes => nodes.map((n, i) => ({
        id: n.dataset.k.slice(3), name: n.querySelector('b').innerText, question: n.querySelector('.q').innerText,
        file: String(i + 1).padStart(2, '0') + '-' + n.dataset.k.slice(3).replace(':', '-') + '.jpg'
      })));
      assert.deepEqual(rows.map(c => c.id).sort(), expected.sort(), 'shelf and registry disagree');
      assert.ok(rows.length >= 79 && new Set(expected).size === rows.length);
      return rows;
    });
    const queue = cards.filter(c => !ids.length || ids.includes(c.id)), rows = [];
    assert.equal(queue.length, ids.length || cards.length);
    async function worker() {
      while (queue.length) {
        const card = queue.shift();
        const row = await visit(browser, page => inspect(page, card));
        console.log(card.id, row.opening.id, row.opening.notes, row.opening.words.slice(0, 90));
        rows.push(row);
      }
    }
    await Promise.all([worker(), worker()]);
    rows.sort((a,b) => a.file.localeCompare(b.file));
    if (out) fs.writeFileSync(path.join(out, 'openings.json'), JSON.stringify(rows, null, 2));
    console.log(rows.length + ' cold visits');
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });
