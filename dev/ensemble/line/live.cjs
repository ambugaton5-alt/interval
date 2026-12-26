// With node dev/render/face/serve.mjs 41760 running, add --audio to wide.mjs.
// Run alone. Listen for signal on both sides of a real worker's key change.
const { chromium } = require(process.env.PW || 'playwright');
const assert = require('node:assert/strict');

exports.check = async function check(docs) {
  const browser = await chromium.launch({ args: ['--mute-audio', '--autoplay-policy=no-user-gesture-required'] });
  try {
    const page = await browser.newPage(), errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.goto('http://127.0.0.1:41760/stage.html?flat&band=line');
    await page.waitForFunction(() => window.stage?.band.ready(), null, { timeout: 60000 });
    await page.evaluate(() => stage.band.ours.open());
    for (const doc of docs) {
      const result = await page.evaluate(async doc => {
        const b = stage.band.ours.raw(), analyser = b.ctx.createAnalyser(), buf = new Float32Array(analyser.fftSize);
        await b.load(doc);
        b.out.connect(analyser);
        const peaks = [0, 0], changes = [];
        let expected, tardy, late = 0;
        const meter = ({ detail: d }) => {
          if (d.late > late) {
            late = d.late;
            tardy = { bar: b.position()?.bar, frame: d.frame, notes: d.tardy };
          }
        };
        const change = e => { if (e.detail.k === 'changed') changes.push(e.detail.frame); };
        b.addEventListener('meter', meter);
        b.addEventListener('tell', change);
        await b.play({ countIn: false });
        const until = performance.now() + 15000;
        while (performance.now() < until) {
          await new Promise(resolve => setTimeout(resolve, 25));
          const p = b.position();
          if (!p || p.counting) continue;
          if (p.bar >= 2) break;
          analyser.getFloatTimeDomainData(buf);
          for (const v of buf) peaks[p.bar] = Math.max(peaks[p.bar], Math.abs(v));
          if (p.bar === 0 && !expected && peaks[0] > .01) {
            const s = p.seg;
            expected = Math.round(s.zero + (s.bars[1].at / 1680 * 60 / s.bpm + s.lead) * 48000);
            await b.edit('setKey', doc.key === 'D dorian' ? 'G dorian' : 'Ab mixolydian');
          }
        }
        b.removeEventListener('meter', meter);
        b.removeEventListener('tell', change);
        b.out.disconnect(analyser);
        const r = { line: b.song.doc.taste?.line, peaks, late, tardy, problems: b.problems, expected, changes };
        await b.stop();
        return r;
      }, doc);
      console.log(doc.style, JSON.stringify(result));
      const { line, peaks, late, problems, expected, changes } = result;
      if (!line || peaks.some(v => v < .01) || late || problems.length || !expected || changes.length !== 1 || changes[0] !== expected) errors.push(doc.style);
    }
    assert.deepEqual(errors, []);
  } finally { await browser.close(); }
};
