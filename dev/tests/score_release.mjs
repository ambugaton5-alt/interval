// Run the real BandProcessor queue without a browser, microphone or sound bank.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const read = name => readFileSync(new URL('../src/audio/' + name, import.meta.url), 'utf8');
const engine = read('band-engine.js').replace('/*@@ROOM_DSP@@*/', read('room-dsp.js'));
const pluck = (f, scoreAttack, n = 57) => ({inst:'gtr', k:'pluck', s:3, n, v:.7, f,
  ...(scoreAttack == null ? {} : {scoreAttack})});
const damp = (f, scoreAttack) => ({inst:'gtr', k:'damp', s:3, f,
  ...(scoreAttack == null ? {} : {scoreAttack})});
const post = (p, ...list) => p.onMessage({type:'events', gen:p.gen, list});
function loadRecording(p, sr, id, root, len) {
  p.onMessage({type:'inst', id, sr, pcm:new Int16Array(len).fill(500),
    zones:[{root, start:0, len, lo:root, hi:root, v:.7}]});
}
function advance(p, until) {
  const out = [[new Float32Array(128), new Float32Array(128)]];
  while (p.frame < until) p.process([], out);
}

for (const sr of [44100, 48000]) {
  const Processor = vm.runInNewContext(engine + '\nwindow.__makeBandProcessor(' + sr + ')', {window:{}});
  for (const [name, replacement] of [
    ['same pitch', pluck(512, 2)],
    ['new pitch', pluck(512, 2, 56)],
    ['untagged note', pluck(512)]
  ]) test(`old score end leaves a replacement sounding (${name}, ${sr} Hz)`, () => {
    const p = new Processor();
    // The old end arrives first. The second post inserts the new pluck before it.
    post(p, pluck(0, 1), damp(1024, 1));
    post(p, {...replacement}, damp(2048, replacement.scoreAttack));
    advance(p, 1024);
    const held = p.slots.gtr[3];
    assert.equal(held.damping, false);
    advance(p, 2048);
    assert.equal(held.damping, false, 'stale release reached the new string');
    assert.equal(p.slots.gtr[3], held);
    advance(p, 2176);
    assert.equal(held.damping, true, 'current release enters the modelled decay');
    assert.equal(p.slots.gtr[3], null);
    advance(p, sr / 2);
    assert.equal(held.active, false, 'the damped string stopped ringing');
  });

  test(`matching score end releases a guitar recording mid-block (${sr} Hz)`, () => {
    const p = new Processor();
    loadRecording(p, sr, 'acoustic', 57, 8192);
    post(p, pluck(0, 11), damp(2080, 11));
    advance(p, 2048);
    const voice = p.slots.gtr[3];
    assert.equal(voice.env, 1);
    assert.equal(voice.rel, false);
    advance(p, 2176);
    assert.equal(voice.rel, true);
    assert.ok(Math.abs(voice.env - voice.relMul ** 96) < 1e-10, '96 samples of release');
    assert.equal(p.slots.gtr[3], null);
  });

  test(`expired guitar recording recycled by a piano ignores the old damp (${sr} Hz)`, () => {
    const p = new Processor();
    p.onMessage({type:'config', voices:{gtr:'acoustic', keys:'piano'}});
    // Force an early sample end followed by reuse of exactly the same object.
    loadRecording(p, sr, 'acoustic', 57, 100);
    loadRecording(p, sr, 'piano', 69, 8192);
    post(p, pluck(0, 21), {inst:'keys', k:'on', n:69, v:.7, f:256}, damp(512, 21),
      {inst:'keys', k:'off', n:69, f:4096});
    advance(p, 128);
    const voice = p.instVoices[0];
    assert.equal(voice.active, false);
    advance(p, 512);
    assert.equal(p.slots.gtr[3], null, 'recycling unlinks the old string');
    assert.equal(p.keysNotes.get(69), voice);
    assert.equal(voice.rel, false);
    advance(p, 1024);
    assert.equal(voice.rel, false, 'a retired guitar attack cannot release a piano');
    advance(p, 4224);
    assert.equal(voice.rel, true);
  });

  test(`manual damp and Stop override named holds (${sr} Hz)`, () => {
    const p = new Processor();
    post(p, pluck(0, 31), damp(512), pluck(768, 32), damp(2048, 31), damp(3072, 32));
    advance(p, 512);
    const old = p.slots.gtr[3];
    advance(p, 640);
    assert.equal(old.damping, true);
    assert.equal(p.slots.gtr[3], null);
    advance(p, 1024);
    assert.ok(p.slots.gtr[3]?.active);
    p.onMessage({type:'retire', gen:1});
    assert.equal(p.slots.gtr[3], null);
    assert.equal(p.queue.length, 0);
    post(p, pluck(1280, 33));
    advance(p, 4096);
    assert.equal(p.slots.gtr[3]?.damping, false);
  });
}
