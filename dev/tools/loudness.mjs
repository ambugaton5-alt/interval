// Offline mono/stereo meter for Interval exports. Units and gates: ITU-R BS.1770-5,
// EBU Tech 3341/3342. No normalization, playback, dependencies or file writes.
import { readFileSync, realpathSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const level = power => power > 0 ? -0.691 + 10 * Math.log10(power) : null;
const db = amplitude => amplitude > 0 ? 20 * Math.log10(amplitude) : null;
const mean = xs => xs.reduce((s, x) => s + x, 0) / xs.length;

function checkRate(rate) {
  if (rate !== 44100 && rate !== 48000) throw Error('Expected 44100 or 48000 Hz');
}

// Map the two published 48 kHz biquads to a new sample rate by bilinear
// substitution z^-1 -> (z^-1 + r)/(1 + r z^-1). Preserve the RLB numerator.
function kFilter(rate) {
  const r = (48000 - rate) / (48000 + rate);
  function map(a, b, c) {
    return [a + b*r + c*r*r, 2*r*(a+c) + b*(1+r*r), a*r*r + b*r + c];
  }
  const [s, d, e] = map(1, -1.69065929318241, 0.73248077421585);
  const [a, b, c] = map(1.53512485958697, -2.69169618940638, 1.19839281085285);
  const [t, u, v] = map(1, -1.99004745483398, 0.99007225036621);
  return [a/s, b/s, c/s, d/s, e/s, u/t, v/t];
}

function gate(powers, offset) {
  const absolute = powers.filter(p => p > 10 ** ((-70 + 0.691) / 10));
  if (!absolute.length) return [];
  const threshold = mean(absolute) * 10 ** (-offset / 10);
  return absolute.filter(p => p > threshold);
}

// Aggregate on a 10 ms grid for file maxima. Gate only complete windows at
// 100 ms intervals, with continuous filter state even over quiet passages.
export function loudness(channels, rate) {
  checkRate(rate);
  const frames = channels[0]?.length;
  if (![1, 2].includes(channels.length) || !frames || channels.some(x => x.length !== frames))
    throw Error('Expected non-empty mono or stereo channels of equal length');
  const hop = rate / 100;
  const energy = new Float64Array(Math.floor(frames / hop));
  const [a,b,c,d,e,u,v] = kFilter(rate);
  for (const x of channels) {
    let h1 = 0, h2 = 0, p1 = 0, p2 = 0, sum = 0, j = 0;
    for (let i = 0; i < frames; i++) {
      if (!Number.isFinite(x[i])) throw Error('Non-finite sample at ' + i);
      const h = a*x[i] + h1;
      h1 = b*x[i] - d*h + h2;
      h2 = c*x[i] - e*h;
      const y = h + p1;
      p1 = -2*h - u*y + p2;
      p2 = h - v*y;
      sum += y*y;
      if (i+1 === (j+1)*hop) {
        energy[j++] += sum / hop;
        sum = 0;
      }
    }
  }
  function windows(size) {
    let maximum = 0;
    const powers = [];
    for (let end = size; end <= energy.length; end++) {
      let sum = 0;
      for (let j = end-size; j < end; j++) sum += energy[j];
      maximum = Math.max(maximum, sum/size);
      if (end % 10 === 0) powers.push(sum/size);
    }
    return {powers, maximum: level(maximum)};
  }
  const m = windows(40), s = windows(300);
  const accepted = gate(m.powers, 10);
  // Local reporting policy: short excerpts do not support an LRA verdict.
  const range = frames >= 30 * rate ? gate(s.powers, 20).sort((a,b) => a-b) : [];
  const percentile = p => level(range[Math.round((range.length-1)*p)]);
  return {
    integratedLUFS: accepted.length ? level(mean(accepted)) : null,
    maxMomentaryLUFS: m.maximum, maxShortTermLUFS: s.maximum,
    rangeLU: range.length >= 2 ? percentile(0.95) - percentile(0.10) : null,
    blocks: m.powers.length, accepted: accepted.length
  };
}

// BS.1770 Annex 2 interpolation. Float headroom, 8x at either input rate.
// Seven fractional phases plus the original samples. Normalize each Blackman-
// windowed sinc to unity DC. Zero-extend both ends, including the filter tail.
const radius = 24;
const phases = Array.from({length:7}, (_, phase) => {
  const taps = Float64Array.from({length:2*radius}, (_, k) => {
    const t = Math.PI * (k - radius + 1 - (phase+1)/8);
    return Math.sin(t)/t * (0.42 + 0.5*Math.cos(t/radius) + 0.08*Math.cos(2*t/radius));
  });
  const sum = taps.reduce((a,b) => a+b);
  return taps.map(t => t/sum);
});

function channelStats(samples) {
  let sample = 0, sum = 0, sumSquares = 0;
  for (const x of samples) {
    sample = Math.max(sample, Math.abs(x));
    sum += x;
    sumSquares += x*x;
  }
  let peak = sample;
  if (sample > 0) {
    const data = new Float64Array(samples.length + 4*radius);
    data.set(samples, 2*radius);
    for (const taps of phases) {
      for (let i = 1; i <= samples.length + 2*radius; i++) {
        let y = 0;
        for (let k = 0; k < taps.length; k++) y += taps[k]*data[i+k];
        peak = Math.max(peak, Math.abs(y));
      }
    }
  }
  return {samplePeakDBFS: db(sample), truePeakDBTP: db(peak),
    rmsDBFS: db(Math.sqrt(sumSquares/samples.length)), dc: sum/samples.length};
}

export function measure(channels, rate) {
  const stats = loudness(channels, rate);
  const perChannel = channels.map(channelStats);
  const peaks = perChannel.map(c => c.truePeakDBTP).filter(p => p !== null);
  const result = {rate, frames: channels[0].length, ...stats, channels: perChannel,
    truePeakDBTP: peaks.length ? Math.max(...peaks) : null};
  if (channels.length === 2) {
    const [l,r] = channels;
    const mid = new Float64Array(l.length);
    for (let i=0; i<l.length; i++) mid[i] = (l[i]+r[i])/2;
    const mono = loudness([mid,mid], rate).integratedLUFS;
    result.dualMonoLUFS = mono;
    result.monoDeltaLU = mono === null || stats.integratedLUFS === null ? null : mono - stats.integratedLUFS;
  }
  return result;
}

// Read app PCM exports, 24-bit studies and float diagnostic files. Reject
// unknown formats instead of interpreting compressed or multichannel data.
export function decodeWav(bytes) {
  const tag = i => bytes.toString('latin1', i, i+4);
  if (bytes.length < 12 || tag(0) !== 'RIFF' || tag(8) !== 'WAVE' || bytes.readUInt32LE(4)+8 !== bytes.length)
    throw Error('Invalid RIFF/WAVE length or header');
  let fmt, data;
  for (let i=12; i<bytes.length;) {
    if (i+8 > bytes.length) throw Error('Truncated WAV chunk header');
    const size = bytes.readUInt32LE(i+4);
    const next = i+8+size+(size%2);
    if (next > bytes.length) throw Error('Truncated WAV chunk');
    if (tag(i) === 'fmt ') {
      if (fmt || size < 16) throw Error('Invalid WAV format chunk');
      fmt = bytes.subarray(i+8, i+8+size);
    }
    if (tag(i) === 'data') {
      if (data) throw Error('Multiple WAV data chunks');
      data = bytes.subarray(i+8, i+8+size);
    }
    i = next;
  }
  if (!fmt || !data?.length) throw Error('Missing WAV format or data');
  const format = fmt.readUInt16LE(0), count = fmt.readUInt16LE(2), rate = fmt.readUInt32LE(4);
  const bits = fmt.readUInt16LE(14), step = bits/8, stride = step*count;
  checkRate(rate);
  if (count < 1 || count > 2 || !(format === 1 && [16,24,32].includes(bits) || format === 3 && bits === 32))
    throw Error('Unsupported WAV format or channel count');
  if (fmt.readUInt16LE(12) !== stride || fmt.readUInt32LE(8) !== rate*stride || data.length % stride)
    throw Error('Invalid WAV frame alignment');
  const channels = Array.from({length:count}, () => new Float64Array(data.length/stride));
  const scale = 2 ** (bits-1);
  for (let i=0, offset=0; i<channels[0].length; i++) {
    for (const ch of channels) {
      ch[i] = format === 3 ? data.readFloatLE(offset) : data.readIntLE(offset, step)/scale;
      offset += step;
    }
  }
  return {rate, channels};
}

export function measureWav(bytes) {
  const {channels, rate} = decodeWav(bytes);
  return measure(channels, rate);
}

if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  if (process.argv.length < 3) throw Error('Usage: node dev/tools/loudness.mjs FILE.wav [...]');
  for (const file of process.argv.slice(2)) console.log(JSON.stringify({file, ...measureWav(readFileSync(file))}));
}
