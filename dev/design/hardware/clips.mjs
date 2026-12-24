// node dev/design/hardware/clips.mjs
// Local, ignored playback data. Use the approved Copper Line prints only.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {mkdirSync, readFileSync, writeFileSync} from 'node:fs';
import {loudness, measure} from '../../tools/loudness.mjs';

const source = new URL('../../sound-lab/out/06/', import.meta.url);
const output = new URL('./audio/', import.meta.url);
const read = name => readFileSync(new URL(name, source));
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const {inputs, sections, trim, changes} = JSON.parse(read('results.json'));
const manifest = read('prints.json');
assert.equal(hash(manifest), inputs['prints.json'], 'Prints and listening mix disagree');
const {stems} = JSON.parse(manifest);
assert.equal(sections[1].name, 'Backbeat');
assert.equal(changes.filter(([bar]) => bar <= 4).at(-1)[1], 'edge');

// Preserve the same attribution as the listening copy (song/wave.mjs).
const header = read('Interval-Copper-Line.wav').subarray(0, 4096);
const comment = header.indexOf('ICMT');
assert(comment > 0, 'Missing source credits');
const credits = header.toString('utf8', comment + 8, comment + 7 + header.readUInt32LE(comment + 4));
assert(credits.includes('Guitar-TECHS') && credits.includes('DRSKit'));

const rate = 48000, bar = rate * 4 * 60 / 100, frames = 4 * bar;
const target = stems.edge.sectionLU[1] + 20 * Math.log10(trim);
const lu = channels => loudness(channels, rate).integratedLUFS;
function extract(key) {
  const bytes = read(key + '.f32');
  assert.equal(hash(bytes), stems[key].hash, key + ' print changed');
  // Backing includes one count-in bar. All files are planar stereo.
  const countIn = Number(key === 'backing');
  const length = (33 + countIn) * bar;
  assert.equal(bytes.length, length * 2 * 4);
  const channels = [0, 1].map(c => {
    const start = (c * length + (4 + countIn) * bar) * 4;
    return Float32Array.from({length: frames}, (_, i) => bytes.readFloatLE(start + 4 * i));
  });
  const level = lu(channels);
  assert(Math.abs(level - stems[key].sectionLU[1]) < 0.01, key + ' bar alignment changed');
  const gain = countIn ? trim : 10 ** ((target - level) / 20);
  // The first samples are already zero. Taper only the last 4 ms of tail
  // to keep the downbeat intact and the loop exactly four bars long.
  const pcm = Buffer.alloc(frames * 4);
  for (const [c, data] of channels.entries()) {
    for (let i = 0; i < frames; i++) {
      const distance = frames - 1 - i;
      const taper = distance >= 192 ? 1 : 0.5 - 0.5 * Math.cos(Math.PI * distance / 192);
      const sample = Math.round(data[i] * gain * taper * 32768);
      pcm.writeInt16LE(sample, (c * frames + i) * 2);
      data[i] = sample / 32768;
    }
    assert(data[0] === 0 && data.at(-1) === 0);
  }
  const matched = lu(channels);
  assert(Math.abs(matched - (countIn ? level + 20 * Math.log10(trim) : target)) < 0.02);
  console.log(key, matched.toFixed(2), 'LUFS');
  return {channels, part: pcm.toString('base64')};
}

const names = ['clean', 'crunch', 'heavy', 'backing'];
const clips = names.map(extract);
for (const [index, guitar] of clips.slice(0, 3).entries()) {
  const mix = guitar.channels.map((data, c) => data.map((v, i) => v + clips[3].channels[c][i]));
  const {integratedLUFS, truePeakDBTP} = measure(mix, rate);
  assert(truePeakDBTP < 0 && Math.abs(integratedLUFS - sections[1].lufs) < 0.5);
  console.log(names[index], '+ band', integratedLUFS.toFixed(2), 'LUFS', truePeakDBTP.toFixed(2), 'dBTP');
}
const bundle = {credits, rate, frames, parts: clips.map(clip => clip.part)};
mkdirSync(output, {recursive: true});
writeFileSync(new URL('clips.js', output), 'window.RigClips=' + JSON.stringify(bundle) + ';\n');
