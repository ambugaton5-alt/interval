// Records the app's own sound and necks for the offline copy. Run preview.mjs first, then: node capture.cjs
// Uses an empty Chrome profile and no microphone. The output tap follows Astra's lesson-direction/check.cjs.
const { chromium } = require('playwright');
const fs = require('node:fs'), path = require('node:path');
const out = path.join(__dirname, 'proof');
const base = `http://127.0.0.1:${process.argv[2] || 41752}/#/library/`;
const RATE = 32000;

function tap() {
  localStorage.setItem('interval.tour.v1', 'done');
  localStorage.setItem('interval.prefs.v1', JSON.stringify({ theme: 'light' }));
  window.take = []; window.heard = [];
  addEventListener('ivl-notes', (e) => { if (e.detail.src === 'score') window.heard.push(...e.detail.midis); });
  const taps = new Map(), connect = AudioNode.prototype.connect;
  AudioNode.prototype.connect = function (dest, ...args) {
    if (dest === this.context.destination && this.context.createScriptProcessor) {
      if (!taps.has(dest)) {
        const sink = this.context.createScriptProcessor(2048, 1, 1);
        sink.onaudioprocess = (e) => { if (window.saving) { window.sr = e.inputBuffer.sampleRate; window.take.push(e.inputBuffer.getChannelData(0).slice()); } };
        connect.call(sink, dest); taps.set(dest, sink);
      }
      connect.call(this, taps.get(dest));
    }
    return connect.call(this, dest, ...args);
  };
}

(async () => {
  fs.mkdirSync(out, { recursive: true });
  const browser = await chromium.launch({ channel: 'chrome', args: ['--mute-audio', '--disable-webgl'] });
  const p = await browser.newPage({ viewport: { width: 412, height: 900 }, deviceScaleFactor: 2, serviceWorkers: 'block', hasTouch: true });
  p.setDefaultTimeout(30000);
  p.on('pageerror', (e) => { throw e; });
  await p.addInitScript(tap);
  const key = (k) => p.locator(`[data-k="${k}"]`);
  const begin = () => p.evaluate(() => { window.take = []; window.heard = []; window.saving = true; });
  // Trim to the first sound, resample, return 16-bit mono.
  const end = async (id, seconds) => {
    const r = await p.evaluate(async ([rate, seconds]) => {
      window.saving = false;
      const n = window.take.reduce((a, x) => a + x.length, 0), all = new Float32Array(n);
      let at = 0; for (const x of window.take) { all.set(x, at); at += x.length; }
      const first = all.findIndex((v) => Math.abs(v) > 0.0006);
      if (first < 0) return { error: 'silent' };
      const len = Math.round(seconds * window.sr);
      if (first + len > n) return { error: `short: ${(n - first) / window.sr}s` };
      const off = new OfflineAudioContext(1, Math.round(seconds * rate), rate), src = off.createBufferSource();
      const buf = off.createBuffer(1, len, window.sr); buf.copyToChannel(all.subarray(first, first + len), 0);
      src.buffer = buf; src.connect(off.destination); src.start();
      const y = (await off.startRendering()).getChannelData(0);
      let peak = 0; for (const v of y) peak = Math.max(peak, Math.abs(v));
      const ints = Int16Array.from(y, (v) => Math.round(32767 * Math.max(-1, Math.min(1, v)))), bytes = new Uint8Array(ints.buffer);
      let s = ''; for (let i = 0; i < bytes.length; i += 8192) s += String.fromCharCode(...bytes.subarray(i, i + 8192));
      return { s: btoa(s), peak, sr: window.sr, heard: window.heard };
    }, [RATE, seconds]);
    if (r.error) throw Error(`${id} ${r.error}`);
    fs.writeFileSync(path.join(out, id + '.pcm'), Buffer.from(r.s, 'base64'));
    console.log(id, `${seconds.toFixed(2)}s peak ${r.peak.toFixed(2)} from ${r.sr} Hz`, r.heard.join(' '));
    return r.heard;
  };
  const meta = { rate: RATE, boards: {}, bands: {} };

  async function neck(lab, ids, lessonLab) {
    for (const id of ids) {
      const st = lessonLab.states.find((s) => s.id === id);
      await key(`lab-s-${lab}:${id}`).click();
      await p.waitForTimeout(700);
      const board = p.locator(`[data-lab="${lab}"] .udf-board`).first();
      await board.scrollIntoViewIfNeeded();
      await board.screenshot({ path: path.join(out, `${lab}-${id}.png`) });
      const marks = await board.evaluate((el) => {
        const b = el.getBoundingClientRect();
        return [...el.querySelectorAll('g.udf-n')].map((g) => { const r = g.getBoundingClientRect(); return { t: g.textContent.trim(), x: (r.x + r.width / 2 - b.x) / b.width, y: (r.y + r.height / 2 - b.y) / b.height, w: Math.max(r.width, r.height) / b.width }; });
      });
      const last = st.seq.at(-1), secs = ((last[2] + last[3]) * 60) / lessonLab.bpm + 0.5;
      await begin();
      await key(`lab-play-${lab}`).click();
      await p.waitForTimeout(secs * 1000 + 1500);
      const open = { 6: 40, 5: 45, 4: 50, 3: 55, 2: 59, 1: 64 };
      const heard = await end(`${lab}-${id}`, secs), want = st.seq.map(([s, f]) => open[s] + f);
      if (heard.join() !== want.join()) throw Error(`${lab} ${id} played ${heard} but shows ${want}`);
      // low string first, the order the line is played in
      meta.boards[`${lab}-${id}`] = { marks: marks.sort((a, b) => b.y - a.y), bpm: lessonLab.bpm, beats: st.seq.map((x) => x[2]) };
    }
  }
  async function band(prefix, names, tempo) {
    for (const [i, want] of names.entries()) {
      await key(`${prefix}-var:${i}`).click();
      await p.waitForTimeout(400);
      // a count-in bar, the four bars, and the first bar again: enough to loop without a seam
      const bar = 240 / tempo, secs = bar * 6 + 0.1;
      await begin();
      await key(`${prefix}-play`).click();
      await p.waitForFunction(() => window.IntervalBand.looping);
      await p.waitForTimeout(secs * 1000 + 1800);
      const got = await key(`${prefix}-play`).evaluate((b) => [...b.closest('figure,.iv-fig').querySelectorAll('.iv-tool-bar')].map((x) => x.innerText.split('\n')[0].trim()).join(' '));
      if (got !== want) throw Error(`${prefix} ${i} shows ${got}, expected ${want}`);
      await end(`${prefix}-${i}`, secs);
      meta.bands[`${prefix}-${i}`] = { tempo, chords: got.split(' ') };
      await key(`${prefix}-play`).click();
      await p.waitForTimeout(900);
    }
  }
  const lab = (f) => JSON.parse(/```iv-lab\n([\s\S]*?)\n```/.exec(fs.readFileSync(path.join(__dirname, 'lessons', f + '.md'), 'utf8'))[1]);

  await p.goto(base + 'LX-FIFTHS'); await p.waitForTimeout(5000);
  await neck('fifths-seam', ['stay', 'bend'], lab('LX-FIFTHS'));
  await p.getByText('Anticlockwise from A on the outer ring', { exact: false }).scrollIntoViewIfNeeded(); await p.waitForTimeout(2500);
  const wheel = p.locator('svg.iv-cf-wheel').first();
  await wheel.scrollIntoViewIfNeeded(); await p.waitForTimeout(500);
  await wheel.evaluate((e) => e.scrollIntoView({ block: 'center' })); await p.waitForTimeout(300);
  await wheel.screenshot({ path: path.join(out, 'wheel.png') });
  const play = await p.evaluate(() => [...document.querySelectorAll('[data-k^="tool-pl-"][data-k$="-play"]')].map((e) => e.dataset.k.slice(0, -5)));
  await band(play[0], ['Am Dm G C', 'A Dm G C'], 72);
  meta.songs = play[0];
  meta.chords = [];
  for (const [name, want] of [['Am', [45, 52, 57, 60, 64]], ['A', [45, 52, 57, 61, 64]]]) {
    const chart = p.locator('.iv-fig,figure').filter({ has: p.getByText('One note apart', { exact: true }) }).last().locator('figure.fw-chart[data-sym="' + name + '"]').first();
    await chart.evaluate((e) => e.scrollIntoView({ block: 'center' })); await p.waitForTimeout(400);
    await chart.screenshot({ path: path.join(out, 'chord-' + name + '.png') });
    await begin(); await chart.click(); await p.waitForTimeout(3600);
    const heard = await end('chord-' + name, 2.4);
    if (heard.length && heard.join() !== want.join()) throw Error(name + ' played ' + heard);
    meta.chords.push(name);
  }

  await p.setViewportSize({ width: 530, height: 900 });
  await p.goto(base + 'HLS-KEYS'); await p.waitForTimeout(5000);
  await neck('keys-line', ['c', 'd', 'f'], lab('HLS-KEYS'));
  const play2 = await p.evaluate(() => [...document.querySelectorAll('[data-k^="tool-pl-"][data-k$="-play"]')].map((e) => e.dataset.k.slice(0, -5)));
  await band(play2[0], ['Am Dm G C', 'Bm Em A D', 'Dm Gm C F'], 66);
  meta.keys = play2[0];
  fs.writeFileSync(path.join(out, 'meta.json'), JSON.stringify(meta, null, 1));
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
