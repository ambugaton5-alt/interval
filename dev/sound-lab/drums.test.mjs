import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFileSync} from 'node:fs';
import {session} from '../tools/sound_audit.mjs';
import {engine} from '../tools/sound_trace.cjs';
import {renderDrums} from './drums.mjs';

const sr = 48000;
const Processor = new Function('globalThis', 'sampleRate',
  engine() + '\nreturn globalThis.__BandProcessor;')({}, sr);
const {band, tracks} = await session();
function opening(id) {
  const song = band.buildTrackV2Song(tracks.find(t => t.id === 'v2:' + id));
  song.sections = song.sections.slice(0, 1);
  song.seed = 21;
  const score = band.mods.arranger.arrange(song);
  return {
    config:band.mods.transport.configMessage(song),
    events:score.events.filter(e => e.inst === 'drums'),
    frames:Math.round(score.length * sr)
  };
}

// Use the shipped lane maps and selector. Short stereo impulses replace MP3
// decoding here. The lab renderer exercises the real recordings in Chrome.
function bank(id) {
  const meta = JSON.parse(readFileSync(new URL('../../kits/' + id + '.json', import.meta.url)));
  const pcm = new Int16Array(256);
  pcm[16] = 24000;
  pcm[17] = 15000;
  return {id, type:'kit', sr:meta.sr, rev:meta.rev, sref:meta.sref, pcm,
    zones:meta.zones.map(z => ({...z, start:0, len:pcm.length/2}))};
}

test('opening sections use recorded lanes for every drum event', () => {
  for (const [id,kit,count] of [
    ['funk-pocket','tight',221], ['modern-pop','tight',106],
    ['motown-soul','vintage',138], ['soul-68','vintage',64]
  ]) {
    const {config, events, frames} = opening(id);
    assert.equal(config.voices.kit, kit);
    const result = renderDrums(Processor, config, [bank(kit),bank('perc')], events, frames, sr);
    assert.equal(result.hits, count);
    for (const ch of result.channels) {
      assert.equal(ch.length, frames);
      assert.ok(ch.every(Number.isFinite));
      assert.ok(ch.some(x => Math.abs(x) > 0.001));
    }
  }
});

test('missing kit, main lane or borrowed percussion cannot silently become a synth', () => {
  const {config, events, frames} = opening('motown-soul');
  const play = kits => renderDrums(Processor, config, kits, events, frames, sr);
  assert.throws(() => play([bank('tight')]), /kit vintage/);
  assert.throws(() => play([bank('vintage')]), /lane Q/);
  const kit = bank('vintage');
  kit.zones = kit.zones.filter(z => z.lane !== 'K');
  assert.throws(() => play([kit,bank('perc')]), /lane K/);
  kit.pcm = kit.pcm.subarray(0, 40);
  assert.throws(() => play([kit]), /Invalid stereo recording/);
});

test('stereo tails wrap across the seam and ignore downstream faders', () => {
  const {config, events} = opening('funk-pocket');
  const frames = sr + 7;
  const kits = [bank('tight')];
  const loop = t => renderDrums(Processor, config, kits, [{...events[0], t}], frames, sr);
  const {channels} = loop((frames-2)/sr);
  assert.ok(channels[0].subarray(0, 20).some(s => Math.abs(s) > 0.001));
  assert.notDeepEqual(channels[0], channels[1]);
  config.mix.drums.vol = 0;
  config.mix.master = 0;
  assert.deepEqual(loop(-2/sr).channels, channels);
});
