import assert from 'node:assert/strict';
import test from 'node:test';
import vm from 'node:vm';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';

const bytes = file => readFileSync(new URL('../../' + file, import.meta.url));
const source = file => bytes(file).toString();

test('a refused preset restore rolls back songs, preserves the original bank and rejects unrelated keys', () => {
  const rigs = 'iv.userRigs.v1';
  const original = { 'interval.jam.v1': '{"title":"Evening loop"}', [rigs]:'{}' };
  const data = new Map(Object.entries(original));
  const localStorage = {
    get length() { return data.size; }, key:i=>[...data.keys()][i],
    getItem:k=>data.get(k) ?? null, removeItem:k=>data.delete(k),
    setItem(k,v) { if (k === rigs) throw new Error('storage refused'); data.set(k,v); }
  };
  function boot() {
    const window = {localStorage};
    vm.runInNewContext(source('dev/src/page/blocks/00-iv-store.js'),{window,location:{host:'localhost'}});
    return window.IntervalStore;
  }
  const store = boot();
  const read = keys => store.read(JSON.stringify({app:'interval',format:1,keys}));
  assert.equal(read({'iv.other':'{}'}).ok,false);
  assert.equal(read({[rigs]:'{"bad":42}'}).ok,false);
  const preset = JSON.parse(source('rig/rigs.json')).rigs.british_crunch;
  const incoming = read({'interval.jam.v1':'{"title":"Other"}',
    [rigs]:JSON.stringify({user_test:{...preset,userPreset:true}})});
  assert.equal(incoming.ok,true);
  assert.equal(store.stage(incoming.backup),true);
  const after = boot();
  assert.equal(after.result().ok,false);
  assert.deepEqual({...after.exportAll().keys},original);
  assert.equal(after.undoInfo(),null);
});

test('exact score chords use the playing context clock', () => {
  const delays = [];
  class AudioContext {
    currentTime = 37;
    createGain() { return { gain: {}, connect: node => node }; }
    createDynamicsCompressor() { return { threshold: {}, ratio: {}, connect() {} }; }
  }
  const window = { IntervalBand: {
    unlock() {}, strum(notes, delay) { delays.push(delay); return true; }
  } };
  const player = vm.runInNewContext(source('dev/src/page/module/02-context-audio.js') +
    '\nTo({prefs: () => ({sound:true,volume:1})})', { AudioContext, window, setTimeout() {} });
  player.playScore([{ at: 0, midis: [60, 64] }, { at: 2, midis: [62, 65] }], { exact: true, tempo: 120 });
  assert.deepEqual(delays.map(d => Math.round(d * 1000)), [80, 1080]);
});

test('invalid frames cannot block later worklet events', () => {
  const engine = source('dev/src/audio/band-engine.js')
    .replace('/*@@ROOM_DSP@@*/', source('dev/src/audio/room-dsp.js'));
  const Processor = vm.runInNewContext(engine + '\nwindow.__makeBandProcessor(48000)', { window: {} });
  const band = new Processor();
  const fired = [];
  band.trigger = e => fired.push(e.f);
  const frames = [0, 32, 64, 96, 128, 160, 192, 224];
  for (const batch of [[NaN, Infinity, -Infinity, undefined], frames.toReversed()]) {
    band.onMessage({ type: 'events', gen: 0, list: batch.map(f => ({ f })) });
  }
  for (let i = 0; i < 2; i++) band.process([], [[new Float32Array(128), new Float32Array(128)]]);
  assert.deepEqual(fired, frames);
});

test('worker registration defaults off on loopback and on for secure sites', () => {
  const boot = source('dev/src/page/module/08-jam-boot.js');
  const registration = boot.slice(boot.indexOf('/* F-004: Selective-Cache'));
  for (const [url, expected] of [
    ['http://127.0.0.1/', 0], ['https://localhost/', 0], ['http://[::1]/', 0],
    ['https://test.localhost/', 0], ['http://localhost/?sw=1', 1],
    ['https://interval.example/', 1], ['http://interval.example/', 0]
  ]) {
    let count = 0;
    const serviceWorker = { addEventListener() {}, async register() { count++; } };
    vm.runInNewContext(registration, {
      navigator: { serviceWorker }, location: new URL(url), URLSearchParams, URL,
      window: {}, document: { readyState: 'complete' }, addEventListener() {}, setTimeout(fn) { fn(); }
    });
    assert.equal(count, expected, url);
  }
});

test('every precached file contributes its bytes to the built cache version', () => {
  const sw = source('sw.js');
  const urls = JSON.parse(sw.match(/SHELL_URLS=(\[.*?\])/)[1]);
  assert.ok(urls.includes('./music-brain.js') && urls.includes('./release.json'));
  for (const dead of ['./practice.js', './play.js', './partner.js', './stretch.js']) {
    assert.ok(!urls.includes(dead), dead + ' should not be precached');
  }
  assert.deepEqual(urls, [...new Set(urls)].sort());
  const digest = createHash('sha256').update(JSON.stringify(urls));
  for (const url of urls) digest.update(createHash('sha256').update(bytes(url)).digest());
  assert.equal(sw.match(/interval-shell-([0-9a-f]+)/)[1], digest.digest('hex').slice(0, 10));
});

test('private attachments stay outside the site and Git', () => {
  for (const file of ['.assetsignore', '.gitignore']) assert.match(source(file), /^\.codex-attachments\/$/m);
});
