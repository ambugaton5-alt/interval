'use strict';
// node tools/no-quiz.cjs      With serve.mjs running. Owner's rule: no quizzes, meaning explicit questions with hidden answers. Playing from memory is welcome. Every picture and every word opens with all of it printed,
// nothing on the page asks to be guessed, and Practice brings nothing back to be answered. PLANT=button|hidden|due shows that it can fail.
const { chromium } = require(process.env.PW || 'playwright'), PLANT = process.env.PLANT || '';
const ASKS = /^(guess first|guess before you see|show me|ask again|ask me again|take it out|did you have it\?|yes|not yet|never mind)$/i;
const PRESSES = /which (one|note|fret|of these)[^.]*\?|press (it|the one|the two|your choice)|(^|[.?!] )find (it|the next note)|before you turn|try again from|sing it back|press each one to see/i;
// PLANT=lesson inserts a collapsed question. PLANT=opening restores three orphans.
// Check the printed paragraph itself. The heading and the key controls can
// otherwise make a fragment like “The second one.” look like a sentence.
function openingFault(s) {
  const first = s.split(/[.!?]/u)[0].trim();
  if (!first || /\?|\b(?:guess|undefined|NaN)\b/i.test(s)) return 'missing or questioning opening';
  if (/^(?:yes|no|neither|both|exactly|right|correct|of course)\b|,\s*(?:yes|no)$|^(?:the )?(?:first|second|third|last|other)(?: one)?$/i.test(first)
      || first.split(/\s+/).length < 3 || /^(?:the )?(?:major|minor|perfect|augmented|diminished) \w+, [A-G][♯♭𝄪𝄫]?$/u.test(first))
    return 'answers a missing question';
}

async function lessons(p, plant) {
  return p.evaluate(async plant => {
    const { bodies } = await (await fetch('/content-text.json')).json(), result = [];
    for (const [id, body] of Object.entries(bodies)) {
      const r = stage.library.readings.find(x => x.id === id);
      if (!r) { result.push([id, ['absent from Library']]); continue; }
      stage.open({ id: 'reading', r });
      const a = document.querySelector('#panel article'), faults = [];
      const until = performance.now() + 4000;
      while (a && a.children.length < 2 && performance.now() < until)
        await new Promise(resolve => setTimeout(resolve, 10));
      if (!a?.isConnected || a.children.length < 2 || !a.getClientRects().length ||
          /could not be fetched/.test(a.innerText)) faults.push('lesson did not open');
      else {
        if (plant === 'lesson' && id === 'FS03')
          a.insertAdjacentHTML('beforeend', '<details><summary>Which note moved?</summary>F rose to F♯.</details>');
        for (const el of a.querySelectorAll('details, button, [aria-expanded]')) {
          const label = (el.querySelector('summary') || el).innerText.trim();
          if (el.matches('details.check') || /^(?:see|show|reveal) (?:the )?answer\b/i.test(label) ||
              (el.matches('details:not([open]), [aria-expanded=false]') && label.includes('?')))
            faults.push('hidden answer · ' + label);
        }
        // Include dormant rule predictions that are skipped by this reader.
        if (body.blocks.some(x => x.t === 'check' || x.predict)) faults.push('answer in lesson data');
        if (/\b(?:guess(?:es|ed|ing)?|see the answer)\b/i.test(a.innerText)) faults.push('guess or reveal in prose');
      }
      result.push([id, faults]);
      stage.open(null);
    }
    return result;
  }, plant);
}
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME, args: ['--mute-audio'] }), bad = [], errors = []; let n = 0;
  const p = await b.newPage({ viewport: { width: 1720, height: 900 }, reducedMotion: 'reduce' }); p.on('pageerror', e => errors.push(e.message));
  await p.goto(`http://127.0.0.1:${process.env.PORT || 41760}/stage.html?flat&mute`); await p.waitForFunction(() => document.body.dataset.ready && window.stage?.library && stage.catalogue && stage.words);
  const readings = await lessons(p, PLANT);
  if (readings.length < 139) bad.push(['missing lessons', readings.length]);
  for (const [id, faults] of readings) { n++; for (const fault of faults) bad.push([id, fault]); }
  console.log('lessons', readings.length, 'with faults', readings.filter(([, f]) => f.length).length);
  const studies = new Set(); let comparisons = 0;
  const look = async where => { n++; const r = await p.evaluate(plant => { const leaf = document.querySelector('#idea'), ex = stage.ex;
      if (plant === 'button') leaf.querySelector('.moves, .leaf')?.append(Object.assign(document.createElement('button'), { textContent: 'Guess first' }));
      const paragraph = leaf.querySelector('.leaf p.read.ask');
      if (plant === 'opening' && paragraph) {
        const orphan = { interval: 'For letters, yes.', accidental: 'The second one.', dyad: 'Two.' }[ex?.o?.term];
        if (orphan) paragraph.prepend(orphan + ' ');
      }
      const scene = stage.board.cur.scene, ink = ex?.drawn && stage.M.idea ? ex.drawn(stage.M.idea).filter(d => d.t === 'text').map(d => d.text) : [];
      if (plant === 'hidden') ink.push('?');
      return { opening: paragraph?.innerText ?? '', id: ex?.id ?? null, buttons: [...leaf.querySelectorAll('button')].map(x => x.innerText.trim()), text: [...leaf.querySelectorAll('.leaf > p, .leaf > h1')].map(x => x.innerText).join(' '), seen: ex?.selection?.seen,
        dark: (() => { try { return !!(ex?.spot && stage.M.idea && ex.spot(stage.M.idea)?.ask); } catch { return false; } })(), marks: [...ink, ...(scene.loose ?? []).map(q => q.label), ...scene.notes.map(q => q.label)].filter(t => t === '?').length }; }, PLANT);
    if (!r.id) return bad.push([where, 'did not open']); const say = w => bad.push([where, r.id, w]);
    if (['chord', 'distance', 'pitch', 'harmony'].includes(r.id)) {
      if (where.startsWith('word ')) studies.add(where);
      const fault = openingFault(r.opening);
      if (fault) say(fault + ' · ' + r.opening);
    }
    for (const t of r.buttons) if (ASKS.test(t)) say('button: ' + t); if (r.seen === false) say('opens unanswered'); if (r.marks) say('a hidden mark'); if (r.dark) say('the lamp hides an answer'); const m = PRESSES.exec(r.text); if (m) say('asks: ' + m[0]); };
  for (const id of await p.evaluate(async () => (await import('/dev/render/face/ideas.js')).ALL.map(x => x.id).filter(id => id !== 'r:mine'))) { await p.evaluate(id => stage.showIdea(id, { tonic: 'G', scale: 'major' }), id); await look(id); await p.evaluate(() => stage.closeIdea()); }
  for (const w of await p.evaluate(() => Object.keys(stage.words.t).filter(w => stage.shelves().forWord(w)?.picture))) {
    await p.evaluate(w => stage.open({ id: 'word', w }), w);
    await look('word ' + w);
    if (studies.has('word ' + w)) {
      const more = await p.evaluate(() => {
        const leaf = document.querySelector('#idea .leaf');
        const button = leaf.querySelector('[data-k=iComparetrue]') ||
          (stage.ex.id === 'distance' && [...leaf.querySelectorAll('button')].find(b => /^(Try [A-G]|Bring it down an octave|Turn back)/.test(b.innerText)));
        if (!button) return false;
        button.click();
        return true;
      });
      if (more) { comparisons++; await look('comparison ' + w); }
    }
    await p.evaluate(() => stage.ex && stage.closeIdea());
  }
  if (studies.size < 51) bad.push(['missing word studies', studies.size]);
  if (comparisons < 20) bad.push(['missing comparisons', comparisons]);
  console.log('word studies', studies.size, 'comparisons', comparisons);
  for (const a of ['hear-degree', 'hear-interval', 'hear-chords', 'hear-degree?level=2', 'lens.E09', 'lens.E14', 'lens.P03.3']) { await p.evaluate(a => stage.goTo('#/practice/' + a, { title: 'x' }), a); await p.waitForTimeout(60); await look(a); await p.evaluate(() => stage.ex?.kind === 'idea' && stage.closeIdea()); }
  // The cards say what a picture shows. They don't ask.
  for (const [name, line] of await p.evaluate(async () => { const { ALL } = await import('/dev/render/face/ideas.js'), { shelfLine } = await import('/dev/render/face/pictures/shelf-question.js'); return ['G', 'Fs', 'Eb'].flatMap(t => ALL.map(x => [x.name + ' in ' + t, shelfLine(x, t)])); })) { n++; if (!line || /\?|undefined/.test(line)) bad.push(['card', name, line]); }
  // A chord's own page asks nothing. Hiding the fingers to play it from memory is fine.
  for (const c of ['C', 'F', 'Am7']) { n++; await p.evaluate(c => stage.open({ id: 'chord', symbol: c }), c); for (const t of await p.evaluate(() => [...document.querySelectorAll('#panel button')].map(x => x.innerText.trim()))) if (ASKS.test(t)) bad.push(['chord ' + c, t]); await p.evaluate(() => stage.open(null)); }
  // An old visit saved in the middle of a question, and ideas once dated to come back.
  await p.evaluate(due => stage.keep({ ideas: { borrowed: { met: true, n: 0, due: 1 }, boxes: { met: true, n: 0, due: 1 }, ruler: { ask: true, due: 1 } }, ...(due ? {} : {}) }), 1); await p.evaluate(() => stage.go ? stage.go('practice') : stage.open({ id: 'practice' }));
  const pr = await p.evaluate(plant => document.querySelector('#panel').innerText + (plant === 'due' ? '\nWorth another look' : ''), PLANT); n++; for (const w of ['Worth another look', 'Not today']) if (pr.includes(w)) bad.push(['practice', w]);
  await p.evaluate(() => stage.showIdea('ruler', { tonic: 'G', scale: 'mixolydian' })); await p.evaluate(() => stage.ex.press?.('ArrowDown')); await look('ruler, once set to ask');
  for (const x of bad.slice(0, 60)) console.log(x.join(' | ')); if (errors.length) console.log('page errors', [...new Set(errors)].slice(0, 5)); console.log(`checks ${n} failed ${bad.length + errors.length}`); await b.close(); process.exit(bad.length || errors.length ? 1 : 0);
})();
