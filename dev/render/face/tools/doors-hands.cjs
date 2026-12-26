'use strict';
// The actual menu, bars, hand and fingerings. A pitch on another string is no answer.
const { chromium } = require(process.env.PW || 'playwright'),
  assert = require('node:assert/strict');
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME });
  try {
    const p = await b.newPage({ viewport: { width: 1720, height: 900 }, reducedMotion: 'reduce' }),
      errors = [];
    p.on('pageerror', (e) => errors.push(e.message));
    await p.goto('http://127.0.0.1:' + (process.env.PORT || 41760) + '/stage.html?mute&flat');
    await p.waitForFunction(() => window.stage?.library && stage.catalogue);
    await p.evaluate(() => stage.open({ id: 'library' }));
    await p.click('[data-k=seedoors]', { timeout: 3000 });
    assert.equal(await p.evaluate(() => stage.ex?.id), 'doors');
    await p.click('[data-k=idone]');
    const unfollowed = await p.evaluate(() => {
      stage.open(null);
      stage.openSong(stage.list[0]);
      stage.view(stage.menu.ITEMS.find((x) => x.id === 'scale'));
      stage.change({ pos: 1 });
      const name = stage.song.events[1].symbol;
      stage.showIdea('doors');
      const actual = stage.ex.symbol;
      stage.closeIdea();
      stage.view(stage.menu.ITEMS.find((x) => x.id === 'schord'));
      return [name, actual];
    });
    assert.equal(unfollowed[1], unfollowed[0]);
    const songs = await p.evaluate(() => {
      stage.open(null);
      const bad = [],
        doubt = [];
      let n = 0;
      for (const song of stage.list) {
        stage.openSong(song);
        const seen = new Set();
        for (const [i, e] of stage.song.events.entries()) {
          if (seen.has(e.symbol)) continue;
          seen.add(e.symbol);
          stage.change({ pos: i });
          const orig = JSON.stringify(stage.state);
          stage.showIdea('doors');
          const { symbol, map } = stage.ex;
          if (symbol !== e.symbol) bad.push([song.id, i, e.symbol, symbol]);
          if (!map?.grip.length) doubt.push([song.id, e.symbol]);
          else {
            const grip = map.grip.map((p) => p.s + '-' + p.f);
            if (grip.length !== 3 || new Set(grip).size !== 3) bad.push([song.id, i, 'missing grip']);
          }
          stage.closeIdea();
          if (JSON.stringify(stage.state) !== orig) bad.push([song.id, 'state lost']);
          n++;
        }
      }
      return { n, bad, doubt };
    });
    console.log(songs.n, 'song chords', songs.bad.length, 'mismatches', songs.bad.slice(0, 8), 'no grip', songs.doubt);
    assert.equal(songs.bad.length, 0);
    for (const rig of [
      { inst: 'guitar', tuning: 'dropD', hand: 'left' },
      { inst: 'guitar7', tuning: 'sevenString', top: 'thick' }
    ]) {
      await p.evaluate((rig) => {
        stage.change(rig);
        stage.showIdea('doors', { symbol: 'Am', scale: 'dorian', from: 5 });
      }, rig);
      const places = () => p.evaluate(() => stage.ex.at.slice(0, 3).map((q) => [q.x, q.y, q.note.s, q.note.f]));
      const fixed = await places();
      for (const k of ['d5notes', 'd7notes']) {
        await p.click('[data-k=' + k + ']');
        assert.deepEqual(await places(), fixed, 'the three notes keep their places');
      }
      await p.click('[data-k=dopen]');
      const doors = await p.evaluate(() => {
        const g = stage.M.idea,
          ex = stage.ex;
        return [ex.pair.out, ex.pair.back].map((r) => {
          const p = r.notes[1];
          return [g.x(p.f), stage.M.y0 + g.k * g.row(p.s), p.s, p.f];
        });
      });
      for (const [x, y] of doors) await p.mouse.click(x, y);
      assert.deepEqual(
        await p.evaluate(() => [stage.ex.pair.out, stage.ex.pair.back].map((r) => [r.notes[1].s, r.notes[1].f])),
        doors.map((x) => x.slice(2))
      );
      assert(await p.locator('[data-k=dswap]').isVisible(), 'answer opens after the second press');
      await p.click('[data-k=dplay]');
      assert.equal(await p.evaluate(() => stage.scene.notes.filter((p) => p.ring).length), 2);
      await p.click('[data-k=dlook]');
      for (const dir of [-1, 1]) {
        const words = await p.evaluate((dir) => {
          const index = dir === -1 ? 0 : stage.ex.map.list.length - 1;
          stage.showIdea('doors', { symbol: 'Am', scale: 'dorian', index, dir, count: 7 });
          document.querySelector('[data-k=dopen]').click();
          return document.querySelector('#idea').innerText;
        }, dir);
        assert.match(words, dir === -1 ? /no lower/ : /no higher/);
      }
      await p.evaluate(() => stage.closeIdea());
    }
    assert.deepEqual(errors, []);
    console.log('Both crossings by pointer, both ends and both hands passed.');
  } finally {
    await b.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
