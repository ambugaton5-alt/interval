'use strict';
// node tools/no-quiz.cjs      With serve.mjs running. Owner's rule: no quizzes, meaning explicit questions with hidden answers. Playing from memory is welcome. Every picture and every word opens with all of it printed,
// nothing on the page asks to be guessed, and Practice brings nothing back to be answered. PLANT=button|hidden|due shows that it can fail.
const { chromium } = require(process.env.PW || 'playwright'), PLANT = process.env.PLANT || '';
const ASKS = /^(guess first|guess before you see|show me|ask again|ask me again|take it out|did you have it\?|yes|not yet|never mind)$/i;
const PRESSES = /which (one|note|fret|of these)[^.]*\?|press (it|the one|the two|your choice)|(^|[.?!] )find (it|the next note)|before you turn|try again from|sing it back|press each one to see/i;
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME, args: ['--mute-audio'] }), bad = [], errors = []; let n = 0;
  const p = await b.newPage({ viewport: { width: 1720, height: 900 }, reducedMotion: 'reduce' }); p.on('pageerror', e => errors.push(e.message));
  await p.goto(`http://127.0.0.1:${process.env.PORT || 41760}/stage.html?flat&mute`); await p.waitForFunction(() => document.body.dataset.ready && window.stage?.library && stage.catalogue && stage.words);
  const look = async where => { n++; const r = await p.evaluate(plant => { const leaf = document.querySelector('#idea'), ex = stage.ex;
      if (plant === 'button') leaf.querySelector('.moves, .leaf')?.append(Object.assign(document.createElement('button'), { textContent: 'Guess first' }));
      const scene = stage.board.cur.scene, ink = ex?.drawn && stage.M.idea ? ex.drawn(stage.M.idea).filter(d => d.t === 'text').map(d => d.text) : [];
      if (plant === 'hidden') ink.push('?');
      return { id: ex?.id ?? null, buttons: [...leaf.querySelectorAll('button')].map(x => x.innerText.trim()), text: [...leaf.querySelectorAll('.leaf > p, .leaf > h1')].map(x => x.innerText).join(' '), seen: ex?.selection?.seen,
        dark: (() => { try { return !!(ex?.spot && stage.M.idea && ex.spot(stage.M.idea)?.ask); } catch { return false; } })(), marks: [...ink, ...(scene.loose ?? []).map(q => q.label), ...scene.notes.map(q => q.label)].filter(t => t === '?').length }; }, PLANT);
    if (!r.id) return bad.push([where, 'did not open']); const say = w => bad.push([where, r.id, w]);
    for (const t of r.buttons) if (ASKS.test(t)) say('button: ' + t); if (r.seen === false) say('opens unanswered'); if (r.marks) say('a hidden mark'); if (r.dark) say('the lamp hides an answer'); const m = PRESSES.exec(r.text); if (m) say('asks: ' + m[0]); };
  for (const id of await p.evaluate(async () => (await import('/dev/render/face/ideas.js')).ALL.map(x => x.id).filter(id => id !== 'r:mine'))) { await p.evaluate(id => stage.showIdea(id, { tonic: 'G', scale: 'major' }), id); await look(id); await p.evaluate(() => stage.closeIdea()); }
  for (const w of await p.evaluate(() => Object.keys(stage.words.t).filter(w => stage.shelves().forWord(w)?.picture))) { await p.evaluate(w => stage.open({ id: 'word', w }), w); await look('word ' + w); await p.evaluate(() => stage.ex && stage.closeIdea()); }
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
