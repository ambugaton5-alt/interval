// With serve.mjs running: node tools/steady-beat.cjs
// Keep the original speaker paths. Mirror the destination and the band at
// identical sample frames, so subtracting the band leaves the page's click
// *after* both compressors, even over a loud snare.
'use strict';
const assert = require('node:assert/strict');

function mirror() {
  const connect = AudioNode.prototype.connect, sums = new Map();
  AudioNode.prototype.connect = function (to, ...args) {
    const result = connect.call(this, to, ...args), c = this.context;
    if (c instanceof AudioContext && to === c.destination) {
      if (!sums.has(c)) sums.set(c, c.createGain());
      connect.call(this, sums.get(c), ...args);
    }
    return result;
  };
  window.outputOf = c => sums.get(c);
}

async function begin(drop = false) {
  const B = stage.band.ours.raw(), c = B.ctx, rate = c.sampleRate;
  const url = URL.createObjectURL(new Blob([`
    registerProcessor('beats', class extends AudioWorkletProcessor {
      process([[mix], [band]]) {
        if (!mix || !band) return true;
        if (!this.n) {
          this.at = currentFrame;
          this.n = this.peak = 0;
          this.samples = new Float32Array(mix.length * 16);
        }
        for (let i = 0; i < mix.length; i++) {
          this.peak = Math.max(this.peak, Math.abs(band[i]));
          this.samples[this.n++] = mix[i] - band[i];
        }
        if (this.n === this.samples.length) {
          this.port.postMessage([this.at, this.samples, this.peak], [this.samples.buffer]);
          this.n = 0;
        }
        return true;
      }
    })`], { type: 'text/javascript' }));
  await c.audioWorklet.addModule(url);
  URL.revokeObjectURL(url);
  const tap = new AudioWorkletNode(c, 'beats', {
    numberOfInputs: 2, numberOfOutputs: 0, channelCountMode: 'explicit', channelCount: 1
  });
  const blocks = [], starts = [], legacy = [], frames = [];
  tap.port.onmessage = ({ data }) => blocks.push(data);
  outputOf(c).connect(tap, 0, 0);
  B.out.connect(tap, 0, 1);

  const proto = AudioBufferSourceNode.prototype, start = proto.start;
  proto.start = function (time, ...args) {
    if (this.context === c && this.buffer?.length === Math.floor(rate * .03)) {
      starts.push(time);
      if (drop && starts.length === 4) return;
    }
    return start.call(this, time, ...args);
  };
  // The independent score for this constant-tempo 4/4 fixture. Never
  // extrapolate the number of expected clicks from detected clicks.
  const first = B.segs[0], beat = 60 / stage.state.tempo;
  const zero = (first.zero + B.off) / 48000 + first.lead + first.start / 1680 * beat;
  const from = c.currentTime + .2;
  window.watchBeat = () => {
    const w = stage.band.where();
    if (!w || w.counting) return;
    frames.push([c.currentTime, w.beat]);
    for (const x of stage.band.beats(.05) || [])
      if (!legacy.some(t => Math.abs(t - x.t) < .02)) legacy.push(x.t);
  };
  window.readBeats = () => {
    proto.start = start;
    outputOf(c).disconnect(tap);
    B.out.disconnect(tap);
    tap.port.close();
    if (!blocks.length) throw Error('No recorded audio');
    const startFrame = blocks[0][0], pcm = new Float32Array(blocks.length * blocks[0][1].length);
    let n = 0, peak = 0;
    for (const [at, samples, loud] of blocks) {
      if (at !== startFrame + n) throw Error('Discontinuous recording');
      pcm.set(samples, n);
      n += samples.length;
      peak = Math.max(peak, loud);
    }
    // Find transients first, blind to tempo and schedule. Verify the waveform
    // against either of the two damped sinusoids over its first 6 ms.
    const clicks = [];
    function correlation(i, speed) {
      let dot = 0, a = 0, b = 0;
      for (let j = 0; j < rate * .006; j++) {
        const t = (j + 1) * speed / rate, x = Math.sin(2 * Math.PI * 1900 * t) * Math.exp(-220 * t);
        dot += x * pcm[i+j]; a += x*x; b += pcm[i+j] ** 2;
      }
      return dot / Math.sqrt(a*b);
    }
    for (let i = 0; i < pcm.length - rate * .006; i++) {
      if (Math.abs(pcm[i]) < .008) continue;
      if (Math.max(correlation(i, 1), correlation(i, 1.25)) > .88) {
        clicks.push((startFrame + i - 1) / rate);
        i += Math.floor(.035 * rate);
      }
    }
    const to = (startFrame + n) / rate - .04, grid = [];
    for (let t = zero + beat; t < to; t += beat) if (t >= from) grid.push(t);
    const shown = frames.filter((f, i) => i && frames[i-1][1] !== f[1]).map(f => f[0]);
    return { from, to, zero, beat, grid, legacy, starts, clicks, shown, peak, lag: c.currentTime - to - .04 };
  };
}

function check(r) {
  const { beat, grid, starts, clicks, from, to, lag, peak } = r;
  assert(peak > .02 && lag < .25 && grid.length >= 6, 'short, stale or silent band recording');
  const times = clicks.map(t => t - .012); // two Web Audio compressor lookaheads
  const compare = (events, kind) => {
    for (const t of grid)
      assert.equal(events.filter(x => Math.abs(x - t) < .012).length, 1, kind + ' missing or doubled at ' + t);
    const inside = events.filter(t => t >= from && t < to);
    for (let i = 1; i < inside.length; i++)
      assert(Math.abs(inside[i] - inside[i-1] - beat) <= .012, kind + ' spacing');
  };
  compare(starts, 'scheduled click');
  compare(times, 'recorded click');
}
module.exports = { mirror, begin, check };

if (require.main === module) (async () => {
  const { chromium } = require(process.env.PW || 'playwright');
  const browser = await chromium.launch({ args: ['--mute-audio', '--autoplay-policy=no-user-gesture-required'] });
  try {
    const p = await browser.newPage({ viewport: { width: 1720, height: 960 } });
    await p.addInitScript(mirror);
    await p.goto('http://127.0.0.1:' + (process.env.PORT || 41760) + '/stage.html?flat');
    await p.waitForFunction(() => window.stage?.band.ready());
    await p.evaluate(() => stage.lend('Find', s => ({ ...s, tonic: 'D', scale: 'dorian' }), 'key'));
    await p.click('[data-k=over]');
    await p.waitForFunction(() => stage.band.playing() && !stage.band.where()?.counting && stage.band.beats(.15));
    for (const mode of ['idle', 'busy', 'missing']) {
      await p.evaluate(begin, mode === 'missing');
      await p.keyboard.press('m');
      const r = await p.evaluate(async busy => {
        const c = stage.band.ours.raw().ctx, end = c.currentTime + 6;
        let last = 0, count = 0;
        while (c.currentTime < end) {
          await new Promise(r => setTimeout(r, 16));
          watchBeat();
          const t = stage.band.beats(.09)?.[0]?.t;
          if (busy && t && t !== last && t - c.currentTime > .055) {
            last = t;
            if (++count % 2) continue;
            const until = performance.now() + 105;
            while (performance.now() < until) {} // stall only the page
          }
        }
        return readBeats();
      }, mode === 'busy');
      await p.keyboard.press('m');
      const gaps = ts => ts.slice(1).map((t, i) => +(t - ts[i]).toFixed(3));
      console.log(mode, 'grid', r.grid.length, 'band peak', r.peak.toFixed(3),
        '50 ms gaps', gaps(r.legacy).join(), 'page gaps', gaps(r.shown).join(),
        'schedule', gaps(r.starts).join(), 'PCM', gaps(r.clicks).join());
      if (process.env.DETAILS) console.log(r);
      if (mode === 'missing') {
        assert.throws(() => check(r), /recorded click missing/);
        console.log('Caught the missing fourth click after scheduling');
      } else check(r);
    }
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });
