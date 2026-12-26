'use strict';
// Start serve.mjs first. PW=path/to/playwright PORT=41760 node tools/theory-repairs.cjs
// SHOTS optionally keeps the sight checks. Only a disposable browser profile is used.
const { chromium } = require(process.env.PW || 'playwright');
const assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
const url = 'http://127.0.0.1:' + (process.env.PORT || 41760) + '/stage.html?flat&mute&' + (process.env.NIGHT ? 'night' : 'day');
const viewport = { width: +(process.env.WIDTH || 1720), height: +(process.env.HEIGHT || 900) };
const report = [], errors = [];
(async () => {
  const browser = await chromium.launch({ args: ['--mute-audio', '--autoplay-policy=no-user-gesture-required'] });
  try {
    const p = await browser.newPage({ viewport, reducedMotion: 'reduce' });
    p.on('pageerror', e => errors.push(e.message));
    const click = k => p.locator('[data-k="' + k + '"]:visible').first().click();
    async function shot(name) {
      if (!process.env.SHOTS) return;
      fs.mkdirSync(process.env.SHOTS, { recursive: true });
      await p.screenshot({ path: path.join(process.env.SHOTS, name + '.jpg'), quality: 89 });
    }
    async function check(label, run) {
      try { await run(); console.log('OK', label); }
      catch (e) { report.push(label); console.error(label, e.message); }
    }
    await p.goto(url);
    await p.waitForFunction(() => window.stage?.library && stage.catalogue && stage.words && stage.band.ready());
    await p.evaluate(async () => { await document.fonts.ready; await stage.passages(); });

    // Verify what the neck and the playback steps actually say, even if the chart already looks right.
    await check('Written alterations and bass notes', async () => {
      await click('song'); await click('tnew');
      await p.locator('textarea[aria-label=Chords]').fill('Gmaj7 Gmaj7#11 G/F G');
      await p.getByPlaceholder('Its name').fill('One changing note'); await click('begin');
      const bar = async i => {
        await click('b' + i + '.0'); await shot('bar-' + (i + 1));
        return p.evaluate(() => {
          const s = stage.scene, inst = stage.model.instrument(stage.state), play = s.plays.find(x => x.id === 'chord');
          return { title: s.title, label: play.name, cue: s.caption, notes: [...new Set(s.notes.map(x => x.name))],
            midi: play.steps.map(x => inst.midi[x.s] + x.f), chords: stage.linesOf(0).cols.map(x => x.symbol) };
        });
      };
      const raised = await bar(1), bass = await bar(2);
      assert.deepEqual(raised.chords, ['Gmaj7', 'Gmaj7#11', 'G/F', 'G']);
      for (const [b, name, add, omit] of [[raised, 'Gmaj7♯11', 'C♯', 'C'], [bass, 'G/F', 'F', 'F♯']]) {
        assert.ok(b.label.includes(name) && b.title.includes(name), b.title);
        assert.ok(b.notes.includes(add) && !b.notes.includes(omit), b.notes.join(' '));
      }
      assert.ok(raised.midi.some(n => n % 12 === 1));
      assert.equal(Math.min(...bass.midi) % 12, 5);
      assert.match(bass.cue, /Next, G: F to G in the bass/);
    });
    await check('Raised elevenths keep the fourth’s letter in all keys', async () => {
      const bad = await p.evaluate(async () => {
        const { read, symbolOf } = await import('/dev/render/face/view-chords.js'), bad = [];
        for (const [i, note] of ['C', 'Db', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'].entries()) {
          const c = read(note + 'maj7#11'), raised = c?.tones.find(t => t.role === '♯11');
          if (!c || raised?.pc !== (i + 6) % 12 || 'CDEFGAB'.indexOf(raised.name[0]) !== (c.root.letter + 3) % 7 ||
              !c.tones.some(t => t.pc === (i + 7) % 12) || read(symbolOf(c))?.id !== c.id) bad.push(note);
        }
        return bad;
      });
      assert.deepEqual(bad, []);
    });

    const lesson = async id => {
      await p.evaluate(id => { stage.closeIdea(); stage.goTo('#/library/' + id); }, id);
      await p.locator('#idea article .fig').first().waitFor();
    };
    const state = () => p.evaluate(() => [stage.ex.id, stage.state.inst, stage.state.tuning, stage.state.capo, stage.state.tonic,
      stage.state.scale, stage.song.id, stage.scene.notes.map(n => [n.s, n.f, n.midi, n.label, n.role])]);
    for (const id of ['B09', 'u09', 'E01']) await check('Borrow the neck · ' + id, async () => {
      await lesson(id);
      const before = await state(), button = p.locator('#idea [data-kind=view] button[data-g]').first();
      await button.press('Enter');
      const moved = [];
      for (const fret of [5, 7]) {
        const point = await p.evaluate(f => {
          const { x, y } = stage.board.where(2, f); return { x, y, canvas: document.elementFromPoint(x, y)?.id };
        }, fret);
        assert.equal(point.canvas, 'neck');
        await p.mouse.click(point.x, point.y);
        moved.push(await p.evaluate(() => stage.state.ref));
      }
      await shot('loan-' + id);
      assert.deepEqual(moved, [{ s: 2, f: 5 }, { s: 2, f: 7 }]);
      assert.equal(await button.getAttribute('aria-pressed'), 'true');
      const play = p.locator('#idea [data-lens]:visible');
      assert.equal(await play.count(), 1);
      const action = id === 'E01' ? 'turn' : 'match';
      if (action === 'match') assert.equal(await play.innerText(), 'Hear the same pitch');
      await play.click();
      const result = await p.evaluate(action => {
        const inst = stage.model.instrument(stage.state), seq = stage.scene.plays.find(p => p.id === action).steps;
        return { playing: stage.player.playing(), midi: seq.map(n => inst.midi[n.s] + n.f) };
      }, action);
      assert.equal(result.playing, action);
      assert.ok(result.midi.length >= 2);
      if (id === 'E01') assert.deepEqual(result.midi.slice(0, 2), [57, 61]);
      else assert.ok(result.midi.every(n => n === (id === 'B09' ? 57 : 71)));
      await click('atlas-give');
      assert.equal(await button.getAttribute('aria-pressed'), 'false');
      assert.deepEqual(await state(), before);
    });

    await check('Rhythm and glossary stay beside the selected comparison', async () => {
      const ids = await p.evaluate(async () => Object.entries((await (await fetch('/content-text.json')).json()).bodies)
        .filter(([, r]) => r.blocks.some(b => b.kind === 'pulse' && b.states?.length > 1)).map(([id]) => id));
      let switched = 0, words = 0;
      for (const id of ids) {
        await lesson(id);
        const rows = await p.evaluate(() => {
          const article = document.querySelector('#idea article');
          const links = () => [...article.querySelectorAll('button.word')].map(b => b.textContent);
          const before = links(), failures = [];
          let count = 0;
          for (const fig of article.querySelectorAll('[data-kind=pulse]')) {
            const choices = [...fig.querySelectorAll('[data-k][aria-pressed]:not([data-g])')];
            if (choices.length < 2) continue;
            for (const b of [choices[1], choices[0]]) {
              b.scrollIntoView({ block: 'center' }); b.focus();
              const leaf = article.closest('.leaf'), top = leaf.scrollTop, y = b.getBoundingClientRect().top;
              b.click();
              if (!b.isConnected || b !== document.activeElement || b.getAttribute('aria-pressed') !== 'true' ||
                Math.abs(leaf.scrollTop - Math.min(top, leaf.scrollHeight - leaf.clientHeight)) > 1 ||
                Math.abs(b.getBoundingClientRect().top - y - (top - leaf.scrollTop)) > 2 || links().join() !== before.join()) failures.push(b.dataset.k);
              count++;
            }
          }
          return { count, words: before.length, failures };
        });
        if (id === 'E04') await shot('metre');
        assert.deepEqual(rows.failures, [], id);
        switched += rows.count; words += rows.words;
      }
      assert.ok(switched >= 48 && words >= 112, switched + ' changes and ' + words + ' glossary buttons');
      console.log(switched, 'changes in', ids.length, 'readings retained', words, 'glossary buttons');
    });
    for (const term of ['deceptive-cadence', 'resolution', 'enclosure']) await check('Listen and return · ' + term, async () => {
      const expected = await p.evaluate(term => {
        stage.closeIdea(); stage.open({ id: 'word', w: term });
        const e = stage.passages.of.get(term)[0];
        return { song: e.song, listen: e.listen, id: ['heard', e.id, e.sectionIndex, e.bar, e.endSectionIndex, e.endBar].join(':') };
      }, term);
      const buttons = p.locator('#idea .insong button');
      assert.ok(await buttons.count() <= 4);
      const context = () => p.evaluate(() => [stage.ex.id, stage.ex.o.term, stage.state.tonic, stage.song.id, document.querySelector('#idea .leaf').scrollTop]);
      for (let i = 0; i < 2; i++) {
        const b = buttons.nth(i);
        await b.evaluate(b => b.scrollIntoView({ block: 'center' }));
        const before = await context();
        if (!i) {
          await shot(term);
          const text = await b.textContent();
          assert.ok(text.includes(expected.song) && text.includes(expected.listen), text);
        }
        await b.click(); await p.waitForFunction(() => !!stage.visit);
        if (!i) assert.equal(await p.evaluate(() => stage.song.id), expected.id);
        await click('leave');
        assert.deepEqual(await context(), before);
        assert.ok(await b.evaluate(b => document.activeElement === b));
      }
    });
    assert.deepEqual(errors, []);
    assert.deepEqual(report, []);
  } finally { await browser.close(); }
})().catch(err => { console.error(err); process.exitCode = 1; });
