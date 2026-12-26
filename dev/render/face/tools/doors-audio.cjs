'use strict';
// With serve.mjs running, node tools/doors-audio.cjs [phrase.wav [chord.wav]]
// Then node tools/doors-audio.cjs --details [slide.wav]
// Record the browser's final stereo mix. The band's plan and the light on the
// neck can both be right even when no sound reaches the speakers.
const assert = require('node:assert/strict');
const { writeFileSync } = require('node:fs');
const { chromium } = require(process.env.PW || 'playwright');

async function record(browser, fault) {
  const page = await browser.newPage({ viewport: { width: 1720, height: 900 } });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  try {
    // Tap *each* connection to the destination, after volume, without breaking
    // the real connection. The two players share the page's 48 kHz clock.
    await page.addInitScript(() => {
      const connect = AudioNode.prototype.connect, sums = new Map();
      window.mixOf = c => {
        if (!sums.has(c)) sums.set(c, c.createGain());
        return sums.get(c);
      };
      AudioNode.prototype.connect = function (to, ...args) {
        const out = connect.call(this, to, ...args);
        if (this.context instanceof AudioContext && to === this.context.destination)
          connect.call(this, mixOf(this.context), ...args);
        return out;
      };
    });
    await page.goto('http://127.0.0.1:' + (process.env.PORT || 41760) + '/stage.html?flat');
    await page.waitForFunction(() => window.stage?.library && stage.catalogue);
    const data = await page.evaluate(async fault => {
      if (!await stage.band.open()) throw Error('The band could not start');
      stage.change({ volume: fault === 'mute' ? 0 : .8 });
      const preview = fault === 'preview' || fault === 'details';
      stage.showIdea('doors', { symbol: 'Am', scale: 'dorian', from: 5, step: preview ? 'look' : 'play', seen: true, count: 7, tempo: 100 });
      if (stage.ex?.id !== 'doors') throw Error('Could not open the Doors picture');
      const c = (await import('/dev/render/face/sound.js')).clock(), sr = c.sampleRate;
      const url = URL.createObjectURL(new Blob([`
        registerProcessor('capture', class extends AudioWorkletProcessor {
          process([[left, right]]) {
            if (!left) return true;
            // Pool short render quanta to avoid hundreds of messages a second.
            if (!this.size || this.frame + this.size !== currentFrame) {
              this.frame = currentFrame;
              this.size = 0;
              this.l = new Float32Array(left.length * 16);
              this.r = new Float32Array(right.length * 16);
            }
            this.l.set(left, this.size);
            this.r.set(right, this.size);
            this.size += left.length;
            if (this.size === this.l.length) {
              this.port.postMessage([this.frame, this.l, this.r], [this.l.buffer, this.r.buffer]);
              this.size = 0;
            }
            return true;
          }
        });`], { type: 'text/javascript' }));
      await c.audioWorklet.addModule(url);
      URL.revokeObjectURL(url);
      const tap = new AudioWorkletNode(c, 'capture', { numberOfOutputs: 0, channelCountMode: 'explicit', channelCount: 2 });
      const blocks = [];
      let contiguous = 0;
      tap.port.onmessage = ({ data }) => {
        const prev = blocks.at(-1);
        if (!prev || prev[0] + prev[1].length !== data[0]) contiguous = 0;
        contiguous += data[1].length;
        blocks.push(data);
      };
      mixOf(c).connect(tap);
      // Keep the recording clock running before the first player connects.
      const zero = c.createConstantSource();
      zero.offset.value = 0;
      zero.connect(tap);
      zero.start();

      // Plant a fault *after* the plan, so the page and transport still see a
      // complete performance. The other players and volume stay untouched.
      const T = IntervalBand.transport, send = T.send;
      if (fault === 'no guitar') T.send = function (msg, ...args) {
        if (msg.type === 'events') msg = { ...msg, list: msg.list.filter(e => e.inst !== 'gtr') };
        return send.call(this, msg, ...args);
      };
      const until = async (ready, what) => {
        const limit = performance.now() + 30000;
        while (!ready()) {
          if (performance.now() > limit) throw Error('Timed out waiting for ' + what);
          await new Promise(r => setTimeout(r, 25));
        }
      };
      let start, frames, lead, reply;
      const segments = [];
      // Chromium sometimes delivers one isolated block while the worklet
      // starts up. Wait for 100 ms of consecutive frames before pressing Play.
      await until(() => contiguous >= .1 * sr, 'the audio tap');
      if (preview) {
        start = blocks.at(-1)[0];
        const press = k => document.querySelector('[data-k="' + k + '"]').click();
        for (const button of fault === 'details' ? ['d4','d♭7','d2','d6','dout','dreverse'] : ['d6']) {
          if (button === 'dout') { press('dopen'); press('dshow'); }
          const from = blocks.at(-1)[0];
          press(button);
          await until(() => !stage.atlas.playing && blocks.at(-1)[0] > from + sr * 3, button);
          segments.push([from - start, blocks.at(-1)[0] - start]);
        }
        frames = Math.ceil((blocks.at(-1)[0] - start) / 2);
      } else {
        const plucks = a => a.events.filter(e => e.inst === 'gtr' && e.k === 'pluck').map(({ t, n, duration }) => ({ t, n, duration }));
        stage.ex.play();
        await until(() => T.playing && T.arr && !T.arr.counting, 'the phrase');
        if (T.ctx !== c) throw Error('The band and neck do not share one clock');
        start = T.startFrame;
        frames = Math.round(T.arr.length * sr);
        lead = plucks(T.arr);
        await until(() => T.startFrame > start, 'the reply');
        reply = plucks(T.arr);
      }
      await until(() => blocks.at(-1)?.[0] >= start + frames * 2, 'the last output sample');
      stage.halt();
      const pcm = new Int16Array(4 * frames);
      let next = start, peak = 0;
      for (const [f, l, r] of blocks) {
        const end = Math.min(f + l.length, start + frames * 2);
        if (end <= next) continue;
        if (f > next) throw Error('Missing ' + (f - next) + ' output samples at frame ' + next);
        for (; next < end; next++) for (let ch = 0; ch < 2; ch++) {
          const x = (ch ? r : l)[next - f];
          peak = Math.max(peak, Math.abs(x));
          pcm[(next - start) * 2 + ch] = Math.round(32767 * Math.max(-1, Math.min(1, x)));
        }
      }
      if (next !== start + frames * 2) throw Error('Recording incomplete');
      let raw = '';
      const bytes = new Uint8Array(pcm.buffer);
      for (let i = 0; i < bytes.length; i += 16384) raw += String.fromCharCode(...bytes.subarray(i, i + 16384));
      return { sr, frames, lead, reply, peak, segments, pcm: btoa(raw) };
    }, fault);
    assert.deepEqual(errors, []);
    return { ...data, pcm: Buffer.from(data.pcm, 'base64') };
  } finally { await page.close(); }
}

function mono(pcm) {
  return Float32Array.from({ length: pcm.length / 4 }, (_, i) => (pcm.readInt16LE(i * 4) + pcm.readInt16LE(i * 4 + 2)) / 65536);
}

// Squared amplitude via Goertzel at each requested harmonic, Hann windowed.
const windows = new Map();
function power(audio, sr, start, count, midi, harmonics) {
  const f = 440 * 2 ** ((midi - 69) / 12);
  if (!windows.has(count)) windows.set(count, Float64Array.from({ length: count }, (_, j) => .5 - .5 * Math.cos(2 * Math.PI * j / count)));
  const hann = windows.get(count);
  let sum = 1e-12;
  for (let h = 1; h <= harmonics; h++) {
    const k = 2 * Math.cos(2 * Math.PI * f * h / sr);
    let a = 0, b = 0;
    for (let j = 0; j < count; j++) {
      const next = audio[start + j] * hann[j] + k * a - b;
      b = a;
      a = next;
    }
    sum += a * a + b * b - k * a * b;
  }
  return sum;
}

// Look for A, C, E and the added note above nearby frequencies. Also check
// each expected fundamental at fret 5 so harmonics alone cannot pass.
function addition({ pcm, sr, peak }, pc = 6, name = 'F♯') {
  assert.ok(peak > .02 && peak <= 1, 'Silent or clipped chord');
  const audio = mono(pcm), count = Math.round(sr * .2);
  let chord = false, together = 0, held = 0;
  for (let i = 0; i + count <= audio.length; i += count / 2) {
    const p = Array.from({ length: 49 }, (_, j) => power(audio, sr, i, count, j + 39, 2));
    const rings = pc => p.some((v, j) => (j + 39) % 12 === pc && v > (.002 * count / 4) ** 2 && v > 3 * (p[j - 1] + p[j + 1]) / 2);
    const tones = [9, 0, 4].filter(rings).length;
    if (tones === 3) chord = true;
    if (chord && tones >= 2 && rings(pc)) {
      together++;
      if ([60, 64, 69, pc === 11 ? 59 : 60 + pc].every(n => power(audio, sr, i, count, n, 1) > (.003 * count / 4) ** 2)) held++;
    }
  }
  assert.ok(chord, 'Missing A minor chord');
  assert.ok(together >= 2, 'Missing ' + name + ' over A minor');
  // A short decay after choking one of the chord strings survived 3–5
  // overlapping windows here. The held accompaniment lasts through the note.
  assert.ok(held >= 8, 'The added ' + name + ' should leave all three strings ringing');
  console.log('A minor and', name, 'overlap in', held, 'windows, peak', peak.toFixed(3));
}

// The first door in this example is frets 5, 7 and 8 on string 1.
// Look between the frets too. Three distinct plucks cannot pass for a slide.
function slide({ pcm, sr }, backwards) {
  const audio = mono(pcm), count = Math.round(.045 * sr);
  const trace = [];
  for (let i = 0; i + count <= audio.length; i += Math.round(.0025 * sr)) {
    let note, best = (.002 * count / 4) ** 2;
    for (let tenth = 680; tenth <= 730; tenth++) {
      const p = power(audio, sr, i, count, tenth / 10, 1);
      if (p > best) { note = tenth / 10; best = p; }
    }
    trace.push(note);
  }
  const want = [69, 70, 71, 71.5, 72];
  if (backwards) want.reverse();
  let from = 0;
  for (const midi of want) {
    // 90 ms at the frets and 10 ms between them. Measure every 2.5 ms
    // because a quick slide crosses that pitch in just over 10 ms.
    const n = Number.isInteger(midi) && midi !== 70 ? 37 : 5;
    const found = trace.findIndex((_, i) => i >= from && i + n <= trace.length &&
      trace.slice(i, i + n).every(p => Math.abs(p - midi) <= .21));
    assert.ok(found >= 0, 'Missing slide pitch ' + midi);
    from = found + n;
  }
  console.log('Slide', want.join(' → '));
}

// At each attack, compare energy at the note and its first four overtones
// with those very frequencies at the same beat of the band's reply.
function measure({ sr, frames, lead, reply, peak, pcm }) {
  assert.ok(Number.isFinite(peak) && peak > .02 && peak <= 1, 'Silent or clipped output, peak ' + peak);
  assert.ok(lead.length >= 4, 'Missing phrase');
  assert.equal(reply.length, 0, 'The guitar should leave the reply to you');
  const audio = mono(pcm);
  function rms(start) {
    let sum = 0;
    for (let i = start; i < start + frames; i++) sum += audio[i] ** 2;
    return Math.sqrt(sum / frames);
  }
  const band = rms(frames);
  assert.ok(band > .001, 'Silent backing');
  const lift = lead.map(({ t, n, duration }) => {
    const i = Math.round((t + .035) * sr), f = 440 * 2 ** ((n - 69) / 12);
    const count = Math.min(frames - i, Math.round(Math.min(.18, duration * .8) * sr));
    assert.ok(count >= sr * .06 && f > 0, 'Need a pitched attack with time to ring');
    return 10 * Math.log10(power(audio, sr, i, count, n, 5) / power(audio, sr, frames + i, count, n, 5));
  });
  const median = [...lift].sort((a, b) => a - b)[Math.floor((lift.length - 1) / 2)];
  console.log('peak', peak.toFixed(3), 'band RMS', band.toFixed(4), 'note lifts in dB', lift.map(x => x.toFixed(1)).join(' '));
  assert.ok(median >= 4, 'No clear guitar over the band');
  assert.ok(lift.every(db => db >= 1), 'A note of the phrase disappears');
}

function writeWav(path, { sr, pcm }) {
  const h = Buffer.alloc(44);
  h.write('RIFF'); h.writeUInt32LE(36 + pcm.length, 4); h.write('WAVEfmt ', 8);
  h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(2, 22);
  h.writeUInt32LE(sr, 24); h.writeUInt32LE(sr * 4, 28);
  h.writeUInt16LE(4, 32); h.writeUInt16LE(16, 34);
  h.write('data', 36); h.writeUInt32LE(pcm.length, 40);
  writeFileSync(path, Buffer.concat([h, pcm]));
}

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROME || undefined,
    ignoreDefaultArgs: ['--mute-audio'], args: ['--autoplay-policy=no-user-gesture-required'] });
  try {
    if (process.argv[2] === '--details') {
      const r = await record(browser, 'details');
      const take = i => {
        const [a, b] = r.segments[i], pcm = r.pcm.subarray(4 * a, 4 * b);
        let peak = 0;
        for (let j = 0; j < pcm.length; j += 2) peak = Math.max(peak, Math.abs(pcm.readInt16LE(j) / 32767));
        return { sr: r.sr, pcm, peak };
      };
      for (const [i, pc, name] of [[0, 2, 'D'], [1, 7, 'G'], [2, 11, 'B'], [3, 6, 'F♯']])
        addition(take(i), pc, name);
      slide(take(4), false);
      slide(take(5), true);
      if (process.argv[3]) writeWav(process.argv[3], { sr: r.sr, pcm: r.pcm.subarray(4 * r.segments[4][0]) });
      return;
    }
    const chord = await record(browser, 'preview');
    addition(chord);
    if (process.argv[3]) writeWav(process.argv[3], chord);
    const mix = await record(browser, 'none');
    measure(mix);
    if (process.argv[2]) writeWav(process.argv[2], mix);
    const cut = await record(browser, 'no guitar');
    assert.deepEqual(cut.lead, mix.lead);
    assert.throws(() => measure(cut), /No clear guitar/);
    const silent = await record(browser, 'mute');
    assert.deepEqual(silent.lead, mix.lead);
    assert.equal(silent.peak, 0);
    assert.throws(() => measure(silent), /Silent or clipped/);
    console.log('Caught a missing guitar and a silent mix. Zero volume stayed silent.');
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });
