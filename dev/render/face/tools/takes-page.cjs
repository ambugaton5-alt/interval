'use strict';
// Run after serve.mjs on PORT. No real profile, song or input. Optional SHOTS directory.
const { chromium } = require(process.env.PW || 'playwright');
const { strict: assert } = require('node:assert');
const url = 'http://127.0.0.1:' + (process.env.PORT || 41761) + '/stage.html?flat&day';
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROME, args: ['--mute-audio', '--autoplay-policy=no-user-gesture-required'] });
  try {
    const context = await browser.newContext({ viewport: { width: 1720, height: 900 } });
    // Check output after the count-in, without recording input or retaining audio.
    await context.addInitScript(() => {
      const connect = AudioNode.prototype.connect, meters = [];
      AudioNode.prototype.connect = function(target, ...args) {
        if (target instanceof AudioDestinationNode) {
          const analyser = this.context.createAnalyser();
          connect.call(this, analyser); meters.push(analyser);
        }
        return connect.call(this, target, ...args);
      };
      window.hasSound = () => meters.some(node => {
        const data = new Float32Array(node.fftSize);
        node.getFloatTimeDomainData(data);
        return data.some(v => Math.abs(v) > .001);
      });
    });
    const errors = [], open = async () => {
      const p = await context.newPage();
      p.on('pageerror', e => errors.push(e.message));
      await p.goto(url);
      await p.waitForFunction(() => window.stage?.band.ready());
      return p;
    };
    const read = p => p.evaluate(() => JSON.parse(localStorage['interval-stage']).mine || []);
    const press = (p, key) => p.locator('[data-k="' + key + '"]').first().click();
    const shot = (p, name) => process.env.SHOTS && p.screenshot({ path: process.env.SHOTS + '/' + name + '.jpg', quality: 86 });
    const a = await open();
    await press(a, 'song'); await press(a, 'tnew');
    await a.locator('textarea').fill('C Dm Em F'); await a.getByLabel('Name', { exact: true }).fill('Scratch'); await press(a, 'begin');
    await a.waitForFunction(() => stage.song?.title === 'Scratch');
    const seed = await read(a), b = await open();
    await b.waitForFunction(() => stage.song?.title === 'Scratch');
    for (const p of [a,b]) { await p.keyboard.press('c'); await p.waitForFunction(() => stage.ui.edit != null); }
    await b.locator('[data-bar="3"] button').first().click();
    const edit = (p, name) => p.evaluate(async name => {
      const write = await import('./write.js');
      stage.swap(write.word(name, stage.whole().key.tonic));
    }, name);
    await edit(a, 'Cmaj7');
    await b.evaluate(() => stage.change({ volume: .35 }));
    assert.equal((await read(b)).length, 1);
    await edit(b, 'G');
    // Independent shelf to race two browser processes through the same storage snapshot.
    for (let i = 0; i < 20; i++) {
      const key = 'scratch-' + i, pages = [a, b];
      await a.evaluate(({ key, seed }) => { localStorage[key] = JSON.stringify({ mine: seed }); }, { key, seed });
      await Promise.all(pages.map(p => p.evaluate(async key => {
        const { shelf } = await import('/dev/render/face/keep.js'), w = window.scratch = shelf(localStorage, key);
        addEventListener('storage', e => { if (e.key === key) w.heard(); });
      }, key)));
      const at = Date.now() + 35;
      await Promise.all(pages.map((p, j) => p.evaluate(({ at, j }) => {
        const next = structuredClone(scratch.store.mine);
        next[0].form.sections[0].chords[0][0].q = j ? 'maj7' : 'min';
        while (Date.now() < at) {} // test barrier
        scratch.keep({ mine: next });
      }, { at, j })));
      await Promise.all(pages.map(p => p.waitForFunction(key => JSON.parse(localStorage[key]).mine.length === 2, key)));
      assert.deepEqual(await b.evaluate(key => JSON.parse(localStorage[key]).mine.map(x => x.form.sections[0].chords[0][0].q).sort(), key), ['maj7', 'min']);
    }
    console.log('Aligned browser writes · 20 pairs retained');
    await a.close(); await b.close();
    const c = await open();
    await c.waitForFunction(() => stage.song?.title === 'Scratch');
    const takes = await read(c);
    assert.equal(takes.length, 2, 'both edits after closing both tabs');
    const names = await c.evaluate(async takes => {
      const songs = await import('./songs.js');
      return takes.map(x => songs.fromBand(x.form).sections[0].bars.flat().map(c => c.name).join(' '));
    }, takes);
    assert.deepEqual(names.sort(), ['C Dm Em G', 'Cmaj7 Dm Em F']);
    console.log('Two closed windows ·', names.join(' / '));
    await c.evaluate(() => stage.open({ id: 'songs' }));
    for (let i = 0; i < 2; i++) {
      // Preview just the proposed buttons beside the real controls. Stage source stays untouched.
      await c.evaluate(async () => {
        const { song, open, visitSong, visit } = stage, write = await import('./write.js');
        const store = JSON.parse(localStorage['interval-stage']);
        const el = (tag, attrs, ...children) => {
          const [name, cls] = tag.split('.'), n = document.createElement(name);
          n.className = cls; if (attrs.on) n.onclick = attrs.on;
          n.append(...children.flat()); return n;
        };
        function takeKeys() {
          if (!song || visit) return [];
          const mine = store.mine || [], find = id => mine.find(x => 'me:' + x.id === id);
          const source = find(song.id)?.takeOf ?? song.id, a = find(source) ?? store.drafts?.[source];
          if (!a) return [];
          return mine.filter(x => x.takeOf === source).map(x => {
            const d = write.firstDifference(a.form, x.form);
            if (!d) return el('p.q', {}, `Take ${x.take} · no bar difference found`);
            return el('div.now_', {}, el('b', {}, `First difference · bar ${d.bar}`), d.takes.map((t, i) => {
              const name = 'Take ' + (i ? x.take : 1);
              if (!t) return el('span.q', {}, name + ' ends earlier');
              return el('button.pick', { on: () => {
                open(null);
                visitSong(t, name, 0, { name: 'Back to takes', go: () => open({ id: 'songs' }) });
              } }, `Hear ${name} · ${t.chords}`);
            }));
          });
        }
        document.querySelector('#panel .now_').after(...takeKeys());
      });
      const expected = ['C', 'Cmaj7'][i];
      await c.getByText('First difference · bar 1').waitFor();
      await c.waitForTimeout(300);
      if (!i) await shot(c, 'takes');
      await c.getByRole('button', { name: 'Hear Take ' + (i + 1) + ' · ' + expected, exact: true }).click();
      await c.waitForFunction(() => stage.band.playing() && stage.band.where()?.counting === false && hasSound());
      assert.deepEqual(await c.evaluate(() => stage.song.events.map(e => e.name)), [expected]);
      assert.equal(await c.evaluate(() => stage.song.sections[0].bars.length), 1);
      await shot(c, 'bar-' + i);
      await c.getByText('Back to takes', { exact: true }).click();
      assert.deepEqual(await read(c), takes);
      console.log('Nonzero band output after count-in · bar 1 ·', expected);
    }
    for (let i = 0; i < 2; i++) {
      const [chooser] = await Promise.all([c.waitForEvent('filechooser'), c.evaluate(() => { stage.open({ id:'settings' }); document.querySelector('[data-k="restore"]').click(); })]);
      await chooser.setFiles({ name: 'scratch.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify({ data: { mine: seed } })) });
      await c.waitForFunction(() => JSON.parse(localStorage['interval-stage']).mine.length === 3);
      await c.waitForFunction(() => document.querySelector('#caption').textContent.includes('Brought back'));
      assert.equal((await read(c)).length, 3);
    }
    console.log('Earlier backup restored twice · three versions');
    await c.evaluate(() => stage.open({ id: 'songs' })); await press(c, 'tnew');
    await c.locator('textarea').fill('% Am - F C,,G');
    assert.match(await c.locator('.read_').textContent(), /Not read yet.*%.*C,,G/);
    await shot(c, 'paste');
    assert.deepEqual(errors, []);
    console.log('Incomplete paste flagged · no page errors');
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });
