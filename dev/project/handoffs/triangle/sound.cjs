'use strict';

const assert = require('node:assert/strict');
const {execFileSync} = require('node:child_process');
const path = require('node:path');
const bank = require('../../../../inst/acoustic-hd.json');
const rate = 48000;
const open = [64, 59, 55, 50, 45, 40];
const cache = new Map();

// Use the same picking strength on both strings. A pitch alone would select
// the same sample twice, losing the timbre change at the heart of the lesson.
function recording({string, fret}, midi, ffmpeg) {
  assert(Number.isInteger(fret) && fret >= 0 && open[string - 1] + fret === midi,
    'Pitch mismatch on string ' + string + ', fret ' + fret);
  const key = string + ':' + fret;
  if (cache.has(key)) return cache.get(key);
  const z = bank.zones.find(x => x.str === 6 - string && x.root === midi &&
    x.vlo <= .65 && .65 < x.vhi);
  assert(z, 'No acoustic recording for ' + key);
  const file = path.resolve(__dirname, '../../../../inst', bank.parts[z.part].file);
  const raw = execFileSync(ffmpeg, ['-v', 'error', '-i', file, '-af',
    'atrim=start_sample=' + z.start + ':end_sample=' + (z.start + z.len),
    '-f', 'f32le', '-ac', '1', 'pipe:1'], {windowsHide: true, maxBuffer: 4000000});
  assert.equal(raw.length, z.len * 4, 'Short recording for ' + key);
  const pcm = new Float32Array(raw.buffer, raw.byteOffset, z.len);
  // Match the initial body of the notes with one constant per take. Preserve
  // the original pick transient, decay and all subsequent score dynamics.
  const count = Math.round(.28 * bank.sr);
  let energy = 0;
  for (let i = 0; i < count; ++i) energy += pcm[i] * pcm[i];
  const rms = Math.sqrt(energy / count);
  assert(rms > .001, 'Silent recording for ' + key);
  const take = {pcm, rms, step: bank.sr / rate * 2 ** (z.tune / 1200)};
  cache.set(key, take);
  return take;
}

module.exports = function render(score, seconds, ffmpeg) {
  const out = new Float32Array(Math.round(seconds * rate));
  for (const {at, length, contact, midi, trim = .65} of score) {
    assert(at >= 0 && at < seconds && length > 0 && Number.isFinite(trim));
    const {pcm, rms, step} = recording(contact, midi, ffmpeg);
    const start = Math.round(at * rate);
    const frames = Math.min(Math.round(length * rate), out.length - start,
      Math.floor((pcm.length - 1) / step));
    const release = Math.min(frames * .2, rate * .09);
    const gain = trim / rms;
    for (let i = 0; i < frames; ++i) {
      const x = i * step, j = Math.floor(x);
      const sample = pcm[j] + (pcm[j + 1] - pcm[j]) * (x - j);
      const tail = frames - 1 - i;
      const fade = tail >= release ? 1 : .5 - .5 * Math.cos(Math.PI * tail / release);
      out[start + i] += sample * gain * Math.min(1, i / 32) * fade;
    }
  }
  let peak = 0;
  for (const x of out) peak = Math.max(peak, Math.abs(x));
  assert(Number.isFinite(peak));
  if (peak) for (let i = 0; i < out.length; ++i) out[i] *= .65 / peak;
  return out;
};
