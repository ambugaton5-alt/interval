// First Play can have all the samples cached and no attached band node.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

const read = name => readFileSync(new URL('../src/page/band/' + name, import.meta.url), 'utf8');
const source = read('ORDER.txt').trim().split(/\r?\n/).map(read).join('\n');

function setup({voice='crunch', on=true, warm=false, fallback=false, preload=true}={}) {
  const w = {navigator:{}, location:{host:'localhost'}, structuredClone, performance, crypto, URL, Blob,
    addEventListener(){}, setTimeout(){}, clearTimeout(){}};
  w.window = w;
  vm.runInNewContext(source, w);
  const B = w.IntervalBand, t = B.transport;
  // This isolated fixture has no storage adapter to commit mixer edits.
  for (const part of Object.values(B.prefs.players)) part.on = false;
  Object.assign(B.prefs.players.gtr, {on, voice});
  B.mods.styles.ensureTurns = () => {};
  B.mods.styles.turnsReady = () => true;
  // Preload the samples, as the Jam timing probe does before the gesture.
  const early = [], context = {};
  t.postInst = async id => { early.push(id); };
  const song = B.mods.songs.blankSong();
  song.rigId = 'british_crunch';
  const {band} = B.buildSong(song, {});
  assert.equal(band.gtr.voice, voice);
  assert.equal(band.gtr.on, on);
  const cached = preload ? B.ensureSounds(band).then(() => { early.length = 0; }) : Promise.resolve();
  const node = Promise.withResolvers(), amp = Promise.withResolvers();
  const calls = [];
  t.unlock = () => { t.ctx = context; };
  t.ensure = () => t.ready ??= node.promise.then(() => { t.node = {}; });
  if (warm) t.node = {};
  w.IntervalAmp = {
    prefetch: (ctx, voice, rig) => { early.push([ctx === context, voice, rig]); },
    needsLoad: () => !!t.node && !warm && !fallback,
    prepare: (voice, rig) => { calls.push([voice, rig]); return amp.promise; }
  };
  t.play = async (s, opts) => { calls.push(['play', opts.alive()]); };
  return {B, node, amp, calls, early, cached, context, play: () => B.playSong({song, source:'jam'})};
}

test('only an empty first electric output can pause during model import', async () => {
  for (const mode of ['cold','pointer','reuse','active','fallback','warm','denied','cancel']) {
    const {B,context,node,amp,play,cached,calls} = setup({fallback:mode==='fallback',warm:mode==='warm'});
    await cached;
    let attempts = 0;
    Object.assign(context,{state:'running',playbackStats:{},async suspend(){
      attempts++;
      if(mode==='denied')throw Error('unsupported');
      context.state='suspended';
    }});
    if(mode==='pointer')B.transport.unlock();
    if(mode==='reuse'){B.transport.unlock();B.transport.ensure();}
    if(mode==='active')B.transport.playing=true;
    const start=play();
    node.resolve();
    await new Promise(setImmediate);
    assert.equal(attempts,Number(['cold','pointer','denied','cancel'].includes(mode)),mode);
    if(mode==='cancel')B.stop();
    amp.resolve();
    assert.equal(await start,mode!=='cancel');
    assert.equal(calls.some(([name])=>name==='play'),mode!=='cancel');
    assert.equal(B.isLoading(),false);
  }
});

test('the selected amp and uncached guitar begin loading before band attachment', async () => {
  const {B, node, amp, calls, early, play} = setup({preload:false});
  assert.deepEqual(early, []);
  const playing = play();
  await new Promise(setImmediate);
  assert.deepEqual(early, [[true, 'crunch', 'british_crunch'], 'electric', 'chug']);
  assert.deepEqual(calls, []);
  node.resolve();
  amp.resolve();
  assert.equal(await playing, true);
  assert.equal(B.isLoading(), false);
  assert.equal(early.length, 3);
});

test('cached samples do not let a cold Jam queue before the captured rig', async () => {
  const {B, node, amp, calls, cached, play} = setup();
  await cached;
  const playing = play();
  assert.deepEqual(calls, []);
  node.resolve();
  await new Promise(setImmediate);
  assert.equal(B.isLoading(), true);
  assert.deepEqual(calls, [['crunch', 'british_crunch']]);
  amp.resolve();
  assert.equal(await playing, true);
  assert.equal(B.isLoading(), false);
  assert.deepEqual(calls.at(-1), ['play', true]);
});

test('Cancel wins during band attachment and during amp preparation', async () => {
  for (const attached of [false, true]) {
    const {B, node, amp, calls, cached, play} = setup();
    await cached;
    const playing = play();
    if (attached) { node.resolve(); await new Promise(setImmediate); }
    B.stop();
    assert.equal(await playing, false);
    node.resolve();
    amp.resolve();
    await new Promise(setImmediate);
    assert.equal(B.isLoading(), false);
    assert.equal(B.current(), null);
    assert.equal(calls.length, attached ? 1 : 0);
  }
});

test('an attached rig, acoustic part or muted guitar adds no wait', async () => {
  for (const opts of [{warm:true}, {voice:'acoustic'}, {on:false}]) {
    const {calls, early, cached, play} = setup(opts);
    await cached;
    const playing = play();
    assert.deepEqual(early, []);
    assert.deepEqual(calls, [['play', true]]);
    assert.equal(await playing, true);
  }
});

// Replace only the dynamic import. No devices, requests or connected nodes.
const ampSource = readFileSync(new URL('../src/page/blocks/14-fw-amp.js', import.meta.url), 'utf8')
  .replace("import(url('index.js'))", 'loadModule()');
function assets(fail=false) {
  const requests = [], context = {audioWorklet:{}};
  const w = {
    URL, AudioWorkletNode: class {}, document:{baseURI:'https://localhost/'},
    addEventListener(){}, IntervalStore:{get(){}},
    loadModule: async () => ({NamEngine:{attach(ctx) {
      requests.push(ctx === context ? 'engine' : 'wrong context');
      if (fail) throw Error('offline');
      return {};
    }}}),
    async fetch(url) {
      requests.push(new URL(url).pathname);
      if (url.endsWith('rigs.json')) return {ok:true, json:async () => ({rigs:{lead:{namModel:'lead.json'}}})};
      return {ok:!fail, text:async () => 'selected model'};
    }
  };
  w.window = w;
  vm.runInNewContext(ampSource, w);
  return {A:w.IntervalAmp, context, requests, retry:() => { fail=false; }};
}
test('amp prefetch shares the engine and selected bytes without activating a rig', async () => {
  const {A, context, requests} = assets();
  const before = A.status();
  await A.prefetch(context, 'nylon');
  await A.prefetch({}, 'heavy');
  assert.deepEqual(requests, []);
  await Promise.all([A.prefetch(context, 'heavy', 'lead'), A.prefetch(context, 'heavy', 'lead')]);
  assert.equal(await A.offlineSpec('heavy','lead').text, 'selected model');
  assert.deepEqual(requests.sort(), ['/rig/lead.json', '/rig/rigs.json', 'engine']);
  assert.deepEqual(A.status(), before);
});

test('a failed asset request neither switches to fallback nor poisons a retry', async () => {
  const {A, context, requests, retry} = assets(true);
  await A.prefetch(context, 'clean', 'lead');
  await new Promise(setImmediate);
  assert.equal(A.status().state, 'idle');
  retry();
  await A.prefetch(context, 'clean', 'lead');
  assert.equal(await A.offlineSpec('clean', 'lead').text, 'selected model');
  assert.deepEqual(requests.sort(), ['/rig/lead.json', '/rig/lead.json', '/rig/rigs.json', 'engine', 'engine']);
});

test('modelled fallback plays without waiting for a captured model', async () => {
  const {node, calls, cached, play} = setup({fallback:true});
  await cached;
  const playing = play();
  node.resolve();
  assert.equal(await playing, true);
  assert.deepEqual(calls, [['play', true]]);
});
