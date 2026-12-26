'use strict';
// With serve.mjs running: node dev/render/face/map/sound.cjs
// Isolate a map press. Tap the final gain on its way to the speaker, after
// volume, EQ and limiting. Only this browser's own output goes into the meter.
const { chromium } = require(process.env.PW || 'playwright');
const assert = require('node:assert/strict');

async function measure() {
  const { score, player } = await import('/dev/render/face/map/score.js');
  const sound = await import('/dev/render/face/sound.js');
  const { t } = await (await fetch('terms.json')).json();
  const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
  const ctx = sound.clock(), sr = ctx.sampleRate;
  const url = URL.createObjectURL(new Blob([`
    class Meter extends AudioWorkletProcessor {
      process([channels]) {
        if (channels?.[0]) this.port.postMessage([currentFrame, channels[0]]);
        return true;
      }
    }
    registerProcessor('meter', Meter);
  `], { type: 'text/javascript' }));
  await ctx.audioWorklet.addModule(url);
  URL.revokeObjectURL(url);
  const meter = new AudioWorkletNode(ctx, 'meter', { numberOfOutputs: 0 });
  const pcm = new Float32Array(90 * sr);
  meter.port.onmessage = ({ data: [i, block] }) => pcm.set(block, i);
  const connect = AudioNode.prototype.connect;
  AudioNode.prototype.connect = function (to, ...args) {
    if (to === ctx.destination) connect.call(this, meter);
    return connect.call(this, to, ...args);
  };
  await sound.open(false);
  AudioNode.prototype.connect = connect;
  await ctx.resume();
  let inst;
  const audio = player({
    open_: () => sound.open(false), instrument: () => inst,
    playing() {}, board: () => ({ wake() {} })
  });
  const events = [];
  const start = AudioBufferSourceNode.prototype.start;
  AudioBufferSourceNode.prototype.start = function (at, ...args) {
    start.call(this, at, ...args);
    events.push(at);
  };
  function stats(from, duration) {
    const samples = pcm.subarray(Math.round(from * sr), Math.round((from + duration) * sr));
    let peak = 0, sum = 0;
    for (const v of samples) { peak = Math.max(peak, Math.abs(v)); sum += v * v; }
    return { peak, rms: Math.sqrt(sum / samples.length) };
  }
  function fundamental(from) {
    // A4 on the card. Look for the strongest line within 24 Hz either
    // side of each possible A, without relying on the note sent to the player.
    let best = 0, hz = 0;
    for (const centre of [220, 440]) for (let f = centre - 24; f <= centre + 24; f++) {
      let x = 0, y = 0;
      for (let i = 0; i < sr * .35; i++) {
        const v = pcm[Math.round(from * sr) + i], a = 2 * Math.PI * f * i / sr;
        x += v * Math.cos(a);
        y += v * Math.sin(a);
      }
      if (x*x + y*y > best) { best = x*x + y*y; hz = f; }
    }
    return hz;
  }
  async function play(card, cut = false) {
    events.length = 0;
    let light = 0;
    const levels = new Float32Array(512);
    await audio.play(score(t[card], inst.family));
    if (audio.error) throw Error(audio.error);
    const first = events[0];
    while (audio.busy && ctx.currentTime < first + 8) {
      await sleep(16);
      sound.levels(levels);
      audio.echo(levels);
      light = Math.max(light, levels[480]);
      if (cut && ctx.currentTime >= first + .14) audio.stop();
    }
    if (audio.busy || !events.length) throw Error('Playback failed for ' + card);
    await sleep(cut ? 520 : 80);
    const rest = cut ? stats(first + .28, .3).peak : 0;
    const values = stats(first, ctx.currentTime - first - .04);
    return { card, instrument: inst.id, starts: events.length, light, ...values,
      hz: card === 'frequency' ? fundamental(first + .05) : undefined, rest };
  }

  const rows = [];
  for (const instrument of ['guitar', 'guitar7', 'guitar8', 'bass', 'ukulele', 'banjo']) {
    const rig = IntervalInstruments.current({ instrument });
    inst = { ...rig, n: rig.strings };
    sound.use(inst);
    rows.push(await play('frequency'));
  }
  rows.push(await play('compound-metre'));
  const clicks = events.map(at => stats(at, .14).rms);
  rows.push(await play('backbeat'));
  const at = [...new Set(events)];
  const strokes = at.map(t => stats(t, .14).rms);
  const spacing = at.map(t => t - at[0]);
  rows.push(await play('pickup'));
  const stopped = await play('backbeat', true);
  sound.volume(0);
  await sleep(250);
  const silent = await play('groove', true);
  return { rows, clicks, strokes, spacing, stopped, silent };
}

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROME,
    args: ['--autoplay-policy=no-user-gesture-required'] });
  try {
    const page = await browser.newPage(), errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.route('**/map-sound.html', route => route.fulfill({
      contentType: 'text/html', body: '<script>window.IL={}</script><script src="/app/instruments.js"></script><script src="/app/theory.js"></script>'
    }));
    await page.goto('http://127.0.0.1:' + (process.env.PORT || 41760) + '/map-sound.html');
    const result = await page.evaluate(measure);
    console.log(JSON.stringify(result, (_, v) => typeof v === 'number' ? +v.toFixed(5) : v, 2));
    assert.deepEqual(errors, []);
    const { rows, clicks, strokes, spacing, stopped, silent } = result;
    assert.deepEqual(rows.map(r => r.starts), [1, 1, 1, 1, 1, 1, 6, 12, 10]);
    for (const row of rows) {
      assert.ok(row.peak > .02 && row.peak < 1 && row.rms > .001 && row.light > 0, row.card);
      if (row.card === 'frequency') assert.ok(Math.abs(row.hz - (row.instrument === 'bass' ? 220 : 440)) <= 4, row.instrument);
    }
    for (const i of [0, 3]) assert.ok(clicks[i] > clicks[i+1] && clicks[i] > clicks[i+2], 'missing accent');
    assert.equal(strokes.length, 8);
    assert.ok(strokes.every(rms => rms > .001), 'missing hit');
    // The card says 100 bpm. Every other hat has a kick or snare with it.
    for (const [i, sec] of spacing.entries()) {
      assert.ok(Math.abs(sec - i * .3) < .0001, 'wrong subdivision');
      if (i % 2 === 0) assert.ok(strokes[i] > 2 * strokes[i+1], 'missing kick or snare');
    }
    assert.ok(stopped.peak > .02 && stopped.rest < .0001, 'later hits survived Stop');
    assert.equal(silent.peak, 0, 'mixed example bypassed volume');
    console.log('Measured six instruments, accent and click, kick, snare, hats, mixed example, Stop and zero volume.');
  } finally { await browser.close(); }
})().catch(err => { console.error(err); process.exitCode = 1; });
