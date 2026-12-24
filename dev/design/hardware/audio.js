// Classic scripts in order: audio/clips.js, then audio.js. No fetch or input.
(() => {
  'use strict';

  const duration = 9.6;
  const wrap = t => t >= 0 ? t % duration : ((t % duration) + duration) % duration;
  const clamp = (v, low, high) => Math.min(high, Math.max(low, v));
  const gain = db => db <= -80 ? 0 : 10 ** (Math.min(db, 12) / 20);
  const knobs = Array.from({length: 3}, () => [5, 5, 5, 5, 5, 5]);
  let selected = 0, guitarDb = 0, bandDb = 0, muted = false, looping = true;
  let ctx, bus, voices, wanted = false, position = 0, started = 0;

  function decode(base64, frames, rate) {
    const binary = atob(base64);
    if (binary.length !== frames * 4) throw Error('Incomplete Copper Line print');
    const buffer = ctx.createBuffer(2, frames, rate);
    for (let c = 0; c < 2; c++) {
      const data = buffer.getChannelData(c);
      for (let i = 0, j = c * frames * 2; i < frames; i++, j += 2) {
        const sample = binary.charCodeAt(j) | (binary.charCodeAt(j + 1) << 8);
        data[i] = (sample << 16 >> 16) / 32768;
      }
    }
    return buffer;
  }

  function prepare() {
    const {parts, rate, frames} = window.RigClips || {};
    if (parts?.length !== 4 || frames / rate !== duration) {
      throw Error('Build Copper Line with node dev/design/hardware/clips.mjs');
    }
    ctx ??= new AudioContext();
    const buffers = parts.map(part => decode(part, frames, rate));
    const inputs = buffers.map(() => ctx.createGain());
    const input = ctx.createGain(), master = ctx.createGain();
    const guitar = ctx.createGain(), monitor = ctx.createGain();
    for (const voice of inputs.slice(0, 3)) voice.connect(input);
    // The amps are printed. These controls only trim and filter the selected print.
    const filters = [['lowshelf', 130], ['peaking', 760], ['peaking', 2900], ['highshelf', 5600]]
      .map(([type, frequency]) => {
        const filter = ctx.createBiquadFilter();
        filter.type = type;
        filter.frequency.value = frequency;
        filter.Q.value = 0.8;
        return filter;
      });
    filters.reduce((prev, filter) => prev.connect(filter), input).connect(master).connect(guitar).connect(monitor);
    inputs[3].connect(monitor);
    // Leave 6 dB of monitoring headroom. The safety curve is linear at
    // normal levels and softens hot combinations of boosts above 0.6.
    const guard = ctx.createWaveShaper();
    guard.curve = Float32Array.from({length: 65537}, (_, i) => {
      const x = i / 32768 - 1;
      return Math.abs(x) <= 0.6 ? x : Math.sign(x) * (0.6 + 0.25 * Math.tanh((Math.abs(x) - 0.6) * 4));
    });
    monitor.connect(guard).connect(ctx.destination);
    const meter = ctx.createAnalyser();
    meter.fftSize = 2048;
    guitar.connect(meter);
    bus = {buffers, inputs, input, filters, master, guitar, monitor, meter, samples:new Float32Array(meter.fftSize)};
    update(true);
  }

  function update(initial = false) {
    if (!bus) return;
    const now = ctx.currentTime;
    function set(param, value) {
      if (initial) param.value = value;
      else param.setTargetAtTime(value, now, 0.009);
    }
    // Complementary gain ramps stay synchronized even on fast reselection.
    for (let i = 0; i < 3; i++) set(bus.inputs[i].gain, Number(i === selected));
    const values = knobs[selected];
    set(bus.input.gain, gain((values[0] - 5) * 0.8));
    bus.filters.forEach((filter, i) => set(filter.gain, (values[i + 1] - 5) * 0.8));
    set(bus.master.gain, gain((values[5] - 5) * 1.2));
    set(bus.guitar.gain, gain(guitarDb));
    set(bus.inputs[3].gain, gain(bandDb));
    set(bus.monitor.gain, muted ? 0 : gain(-6));
  }

  function stop() {
    if (!voices) return;
    const now = ctx.currentTime;
    for (const {source, gate} of voices) {
      // A scrub can supersede a start before the first audible frame.
      if (now <= started) gate.gain.cancelScheduledValues(now);
      gate.gain.setTargetAtTime(0, now, 0.002);
      source.stop(now + 0.02);
    }
    voices = null;
  }

  function start() {
    started = ctx.currentTime + 0.006;
    voices = bus.buffers.map((buffer, i) => {
      const source = ctx.createBufferSource(), gate = ctx.createGain();
      source.buffer = buffer;
      source.loop = looping;
      gate.gain.value = 0;
      gate.gain.setTargetAtTime(1, started, 0.002);
      source.connect(gate).connect(bus.inputs[i]);
      source.onended = () => gate.disconnect();
      source.start(started, position);
      return {source, gate};
    });
  }

  window.RigAudio = {
    get time() {
      if (!voices) return position;
      const t = position + Math.max(0, ctx.currentTime - started);
      return looping ? wrap(t) : Math.min(t, duration);
    },
    setLoop(enabled) {
      const current = window.RigAudio.time;
      looping = enabled;
      if (voices) window.RigAudio.seek(current);
    },
    get rms() {
      if (!voices) return 0;
      const {meter, samples} = bus;
      meter.getFloatTimeDomainData(samples);
      let energy = 0;
      for (const v of samples) energy += v*v;
      return Math.sqrt(energy / samples.length);
    },
    get playing() { return !!voices; },
    async play() {
      if (!bus) prepare();
      wanted = true;
      await ctx.resume();
      if (wanted && !voices) start();
    },
    pause() {
      wanted = false;
      position = wrap(window.RigAudio.time);
      stop();
    },
    seek(seconds) {
      if (!Number.isFinite(seconds)) return;
      position = wrap(seconds);
      if (voices) { stop(); start(); }
    },
    select(index) {
      if (!knobs[index] || !Number.isInteger(index)) return;
      selected = index;
      update();
    },
    setMix(guitar, band) {
      if (Number.isFinite(guitar) || guitar === -Infinity) guitarDb = guitar;
      if (Number.isFinite(band) || band === -Infinity) bandDb = band;
      update();
    },
    setKnob(index, value) {
      if (!Number.isInteger(index) || index < 0 || index > 5 || !Number.isFinite(value)) return;
      knobs[selected][index] = clamp(value, 0, 10);
      update();
    },
    mute(value) {
      muted = !!value;
      update();
    },
  };
})();
