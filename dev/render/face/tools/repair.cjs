// Start serve.mjs on PORT first. Exercise the actions behind Find, not just their rank.
'use strict';
const { chromium } = require(process.env.PW || 'playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const url = 'http://127.0.0.1:' + (process.env.PORT || 41760) + '/stage.html?flat&day';
const failures = [];
async function check(b, name, test, width = 1720) {
  if (process.env.CASE && !new RegExp(process.env.CASE).test(name)) return;
  const p = await b.newPage({ viewport: { width, height: width === 3440 ? 1360 : 900 }, reducedMotion: 'reduce' });
  const errors = [];
  p.on('pageerror', e => errors.push(e.message));
  const wait = async () => {
    await p.waitForFunction(() => window.stage?.glossary && stage.catalogue && stage.library && stage.band.ready() && stage.song);
    await p.evaluate(() => document.fonts.ready);
    await p.waitForTimeout(250);
  };
  const press = async (...keys) => {
    for (const k of keys) await p.locator('[data-k="' + k + '"]:visible').first().click();
  };
  try {
    await p.goto(url);
    await wait();
    p.setDefaultTimeout(6000);
    await press('play');
    await test(p, press, async () => { await p.reload(); await wait(); });
    assert.deepEqual(errors, []);
    console.log('ok', name);
  } catch (e) {
    failures.push(name);
    console.error('FAIL', name, e.message.slice(0, 300), errors.slice(0, 2));
  } finally { await p.close(); }
}

(async () => {
  const b = await chromium.launch({ args: ['--mute-audio', '--autoplay-policy=no-user-gesture-required'] });
  try {
    await check(b, 'I1 · chord cards and the Find action', async (p, press) => {
      await press('library', 'tchords');
      const rows = await p.evaluate(() => {
        const input = document.querySelector('#panel input.find'), bad = [];
        const qualities = ['', 'm', '5', 'dim', 'aug', 'sus2', 'sus4', '7sus4', '7', 'maj7', 'm7', 'm7b5', 'dim7', 'mmaj7', '7#5', '6', 'm6', 'add9', 'madd9', '6/9', '9', 'maj9', 'm9', '11', 'm11', '13', '7b9', '7#9'];
        for (const root of ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B']) for (const q of qualities) {
          input.value = root + q;
          input.dispatchEvent(new Event('input'));
          const cards = document.querySelectorAll('#panel button.pic');
          if (cards.length !== 1 || cards[0].dataset.k !== 'ch' + root + q) bad.push(root + q);
        }
        return bad;
      });
      assert.deepEqual(rows, []);
      for (const chord of ['Csus4', 'Asus2', 'C#sus4', 'D7sus4', 'C7#9', 'G/B']) {
        await press('play', 'find');
        const box = p.locator('#panel input.find');
        await box.fill(chord);
        await box.press('Enter');
        assert.deepEqual(await p.evaluate(() => [stage.ui.panel.symbol, stage.state.symbol]), [chord, chord.replaceAll('#', 's')]);
      }
    });
    await check(b, 'I3 · no impossible ukulele grip', async (p, press) => {
      await press('settings', 'sinstukulele', ...Array(7).fill('s+capo'), 'close');
      for (const [tuning, chords] of [['ukuleleHighG', ['C/E', 'D/F#']], ['ukuleleD', ['C/G', 'D/F#']]]) {
        if (tuning === 'ukuleleD') await press('settings', 'stuningukuleleD', 'close');
        for (const chord of chords) {
          await press('find');
          const box = p.locator('#panel input.find');
          await box.fill(chord);
          await box.press('Enter');
          assert.deepEqual(await p.evaluate(() => [stage.state.tuning, stage.state.capo, stage.ui.panel.symbol]), [tuning, 7, chord]);
          const panel = await p.locator('#panel').innerText();
          assert.doesNotMatch(panel, /Finger null|Strum every string|Hear it/);
          assert.match(panel, /No hand/);
          await p.evaluate(() => { stage.go('play'); stage.giveBack(); });
        }
      }
    });
    await check(b, 'B1 S5 · temporary instrument and persistent markers', async (p, press, reload) => {
      await press('settings', 'sinstbass', 'shandleft', 's+capo', 'smarksblocks', 'close', 'library', 'seer:beat');
      await reload();
      await press('return-song');
      assert.deepEqual(await p.evaluate(() => {
        const {inst, hand, capo, marks} = stage.state;
        return [inst, hand, capo, marks];
      }), ['bass', 'left', 1, 'blocks']);
    });
    await check(b, 'B4 B5 · restore a pin and remove it from Find', async (p, press) => {
      await press('library', 'seecircle', 'pin', 'return-song', 'settings');
      const [backup] = await Promise.all([p.waitForEvent('download'), press('backup')]);
      const buffer = fs.readFileSync(await backup.path());
      await press('close', 'library', 'seecircle', 'pin', 'return-song', 'settings');
      const [pick] = await Promise.all([p.waitForEvent('filechooser'), press('restore')]);
      await pick.setFiles({ name: 'test.json', mimeType: 'application/json', buffer });
      await p.waitForFunction(() => document.querySelector('#caption').innerText.includes('Brought back'));
      const receipt = await p.locator('#caption').innerText();
      await press('close', 'find');
      const pin = p.locator('#panel button').filter({hasText:'Pinned'});
      await pin.first().click();
      await press('pin');
      await p.keyboard.press('Escape');
      await p.locator('#panel input.find').waitFor();
      assert.equal(await pin.count(), 0);
      assert.doesNotMatch(receipt, /song or track/);
    });
    await check(b, 'F1 · favorite progression is listed, selectable and removable', async (p, press, reload) => {
      await press('song', 'fav', 'tprogressions');
      const loop = p.locator('button.loop').first(), title = await loop.locator('b').innerText();
      await loop.click();
      await press('tsongs', 'fav', 'close');
      await reload();
      await press('song');
      const rows = name => p.locator('#panel section').filter({has:p.getByRole('heading',{name, exact:true})}).locator('button');
      const fav = rows('Favorites').filter({hasText:title});
      assert.equal(await fav.count(), 1);
      await rows('Favorites').filter({hasText:'Four Chords in G'}).click();
      assert.equal(await rows('Recent').filter({hasText:title}).count(), 1);
      await press('close','find');
      assert.match(await p.locator('#panel').innerText(), /Played lately/);
      await press('close', 'song');
      await fav.click();
      assert.equal(await p.evaluate(() => stage.song.id), 'pr:axis');
      await press('fav');
      assert.equal(await fav.count(), 0);
    });
    await check(b, 'F2 · a restored song and its take retain their identities', async (p, press) => {
      await press('song', 'tnew');
      await p.getByPlaceholder('Its name').fill('Blue paper');
      await p.locator('textarea[aria-label=Chords]').fill('G C D');
      await press('begin','settings');
      const [file] = await Promise.all([p.waitForEvent('download'), press('backup')]);
      const buffer = fs.readFileSync(await file.path());
      await press('close', 'change', 'q2.min', 'change', 'settings');
      const [pick] = await Promise.all([p.waitForEvent('filechooser'), press('restore')]);
      await pick.setFiles({name:'work.json', mimeType:'application/json', buffer});
      await p.waitForFunction(() => document.querySelector('#caption').innerText.includes('Brought back'));
      await press('close','find');
      const search = p.locator('#panel input.find');
      await search.fill('Blue paper');
      assert.equal(await p.locator('#panel .list button').filter({hasText:'Blue paper'}).count(), 2);
      for (const [take, chord] of [[2, 'G'], [1, 'Am']]) {
        await search.fill('Blue paper Take ' + take);
        await search.press('Enter');
        assert.equal(await p.evaluate(() => stage.song.events[0].name), chord);
        await press('find');
      }
    });
    await check(b, 'S4 · neck focus keeps global shortcuts', async (p) => {
      await p.locator('#neck').focus();
      await p.keyboard.press('ArrowRight');
      for (const on of ['true', 'false']) {
        await p.keyboard.press('m');
        assert.equal(await p.locator('[data-k="click"]').getAttribute('aria-pressed'), on);
        assert.equal(await p.evaluate(() => stage.state.measure?.length ?? 0), 0);
      }
      await p.keyboard.press('t');
      assert.equal(await p.evaluate(() => stage.ui.panel.id), 'tuner');
      await p.keyboard.press('/');
      assert.equal(await p.evaluate(() => stage.ui.panel.id), 'find');
    });
    await check(b, 'S1 · visible frets on both monitors', async (p, press) => {
      for (const [width, height] of [[1720,900],[3440,1360]]) {
        await p.setViewportSize({ width, height });
        for (const [id, start, end] of [['high',12,22],['low',0,12],['all',0,22]]) {
          await press('settings', 'sfrets'+id);
          const checkWindow = async () => {
            const view = await p.evaluate(() => {
              const { from, to } = stage.M, win = document.querySelector('#win2').getBoundingClientRect();
              const edges = [from, to].map(f => stage.board.where(1, f));
              const inside = edges.every(({x,y}) => x > win.left && x < win.right && document.elementFromPoint(x,y)?.id === 'neck');
              const margins = [edges[0].x - win.left, win.right - edges[1].x];
              return { from, to, inside, margins, label: document.querySelector('[data-k=where]').innerText };
            });
            assert.deepEqual([view.from, view.to, view.inside], [start, end, true]);
            assert.ok(Math.max(...view.margins) < width * .1, JSON.stringify(view));
            assert.equal(view.label, 'Frets ' + start + '–' + end);
          };
          if (id !== 'all') await checkWindow();
          await press('close');
          await p.waitForTimeout(380);
          assert.deepEqual(await p.evaluate(() => [stage.M.from, stage.M.to]), [start, end]);
          if (id !== 'all') await checkWindow();
        }
      }
    });
    await check(b, 'P1 · Between the beats followed by Nothing still sounds', async (p, press, reload) => {
      await p.addInitScript(() => {
        window.clicks = 0;
        const start = AudioBufferSourceNode.prototype.start;
        AudioBufferSourceNode.prototype.start = function (...args) {
          if (Math.abs(this.buffer.duration - .03) < .001) window.clicks++;
          return start.apply(this, args);
        };
      });
      await reload();
      const open = async () => { await press('tools'); await p.getByText('Metronome',{exact:true}).first().click(); };
      await open();
      await press('onoff', 'goclick', 'split1');
      for (let i=0;i<2;i++) {
        if (i) { await reload(); await open(); await press('goclick'); }
        await p.waitForTimeout(240);
        await p.evaluate(() => window.clicks = 0);
        await p.waitForFunction(() => window.clicks >= 2, null, {timeout:2800});
        assert.equal(await p.locator('[data-k="onevery"]').getAttribute('aria-pressed'), 'true');
        await press('goclick');
      }
    });
    await check(b, 'P2 · the audible reference follows Concert A', async (p, press) => {
      await p.evaluate(() => {
        window.rates = [];
        const start = AudioBufferSourceNode.prototype.start;
        AudioBufferSourceNode.prototype.start = function (...args) {
          window.rates.push(this.playbackRate.value);
          return start.apply(this, args);
        };
      });
      await p.keyboard.press('t');
      const play = async () => {
        await p.evaluate(() => window.rates.length = 0);
        await press('peg1');
        await p.waitForFunction(() => window.rates.length);
        return p.evaluate(() => window.rates.at(-1));
      };
      const a = await play();
      await press(...Array(8).fill('a-'));
      const ratio = (await play()) / a;
      assert.ok(Math.abs(ratio - 432/440) < .0001, 'reference ratio ' + ratio);
    });
    await check(b, 'I2 · capo 2, A string sounds B', async (p, press) => {
      await p.evaluate(() => {
        navigator.mediaDevices.getUserMedia = async () => new MediaStream();
        navigator.mediaDevices.enumerateDevices = async () => [];
        AudioContext.prototype.createMediaStreamSource = function () {
          const oscillator = this.createOscillator(), gain = this.createGain();
          oscillator.frequency.value = 123.4708;
          gain.gain.value = .22;
          oscillator.connect(gain);
          oscillator.start();
          return gain;
        };
      });
      await press('settings','s+capo','s+capo','close');
      await p.keyboard.press('t');
      await press('tune');
      await p.waitForFunction(() => document.querySelector('.tell')?.innerText.includes('In tune'));
      assert.equal((await p.locator('.reads .big').innerText()).trim(), 'B');
      assert.match(await p.locator('#panel').innerText(), /A string · capo 2/);
      await press('tune');
    });
  } finally { await b.close(); }
  assert.deepEqual(failures, []);
})().catch(e => { console.error(e); process.exitCode = 1; });
