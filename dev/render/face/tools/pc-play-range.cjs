'use strict';
const assert = require('node:assert/strict');
require('./pc-browser.cjs')(async page => {
  const cases = await page.evaluate(async () => {
    const over = await import('/dev/render/face/over.js'), band = stage.band;
    const track = { ...over.make({ tonic: 'C', scale: 'major', style: 'funk' }), text: '| C Dm | G |', bpm: 150 };
    const app = band.loop({ tonic: 'C', scale: 'major', tempo: 150, meter: '4/4', bars: ['I,ii', 'V'], title: 'Part', name: 'Split', style: 'funk' });
    const results = [];
    for (const form of [app, { ...app, next: {} }, track]) {
      const win = { a: 2, z: 5 }, seen = [], next = [], counting = [], bad = [];
      if (!await band.play(form, { win, countIn: true })) throw Error(band.reason());
      const start = performance.now();
      while (performance.now() - start < 6000 && seen.length < 5) {
        const w = band.where();
        if (w?.counting) counting.push(w.beat);
        else if (w) {
          const id = [w.bar, w.seg, w.beat].join('.');
          if (seen.at(-1) !== id) {
            seen.push(id);
            const n = band.next();
            next.push([n?.bar, n?.seg]);
            if (!(n?.in >= 0 && n?.in <= .81)) bad.push(n);
          }
        }
        await new Promise(r => setTimeout(r, 12));
      }
      band.stop();
      const warming = band.play(form, { win, countIn: true });
      band.stop();
      const cancelled = !await warming;
      results.push({ cancelled, seen, next, count: [...new Set(counting)], bad, stopped: !band.playing() && !band.where() });
    }
    return results;
  });
  for (const result of cases) {
    assert.deepEqual(result.seen, ['0.1.2', '0.1.3', '1.0.0', '0.1.2', '0.1.3']);
    assert.deepEqual(result.next, [[1, 0], [1, 0], [0, 1], [1, 0], [1, 0]]);
    assert.deepEqual(result.count, [0, 1, 2, 3]);
    assert.deepEqual(result.bad, []);
    assert.ok(result.cancelled && result.stopped);
  }
  console.log('Song, new-band song and scale track: beats 3–5 twice, next chord, count-in, stop and cancellation');
});
