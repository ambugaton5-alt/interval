// node --test dev/tests/exchange-brain.mjs
// The page's real client and planning worker, with an in-process message bridge.
// Drive the clock by hand. No audio, recordings, books or network.
import test from 'node:test';
import assert from 'node:assert/strict';
import { receiveMessageOnPort } from 'node:worker_threads';
import { ask } from '../src/ensemble/choices.mjs';
import { T } from '../src/ensemble/theory.mjs';

test('the exchange URL starts a written-only worker and keeps its solo across a live rekey', async t => {
  const fetched = [], changes = [], sent = [];
  let stage, brain, start;
  const globals = {
    location: new URL('http://127.0.0.1/stage.html?band=exchange'),
    async fetch(url) { fetched.push(String(url)); throw Error('Unexpected fetch ' + url); },
    onmessage: null,
    postMessage(data) { brain.onmessage({ data: structuredClone(data) }); },
    Worker: class {
      constructor(url) { brain = this; this.ready = import(url); }
      async postMessage(message, transfer) {
        const data = structuredClone(message, { transfer });
        await this.ready;
        if (data.k === 'start') start = data;
        await globalThis.onmessage({ data });
      }
    },
    AudioWorkletNode: class {
      port = { postMessage(m) { if (m.k === 'brain') stage = m.port; } };
      connect(output) { return output; }
    },
  };
  for (const [k, value] of Object.entries(globals)) {
    const old = Object.getOwnPropertyDescriptor(globalThis, k);
    t.after(() => old ? Object.defineProperty(globalThis, k, old) : delete globalThis[k]);
    globalThis[k] = value;
  }
  t.after(() => { stage?.close(); start?.port.close(); ask(null); });
  const { Band } = await import('../src/ensemble/live/client.mjs');
  const ctx = { sampleRate: 48000, audioWorklet: { addModule() {} }, createGain: () => ({ connect() {} }) };
  const b = new Band({ ctx });
  // Stub only the audio engine and its assets. Boot must still pass the URL choice to start and load.
  b.get = b.ir = b.sounds = b.stock = async () => {};
  b.addEventListener('tell', ({ detail }) => { if (detail.k === 'changed') changes.push(detail.frame); });
  const song = await b.load({ style: 'prog70s', key: 'E dorian', meter: '7/8', bpm: 122,
    text: '| Em7 | A7 | Bm7 | A7 |', tune: false, stay: true, loop: true, ending: false,
    seconds: 24, soloist: 'trade', seed: 17 });
  assert.equal(start.written, true);
  assert.equal(start.drummers, null);
  assert.equal(song.doc.taste.line, 'exchange');

  // Bypass the audio warm-up. Take the origin from the worker so no wall-clock timings matter.
  const tick = frame => start.port.onmessage({ data: { k: 'clock', frame } });
  tick(0);
  await b.ask('play');
  const [s] = b.segs;
  const at = bar => Math.round(s.zero + (s.lead + s.bars[bar].at / T * 60 / s.bpm) * ctx.sampleRate);
  let frame = s.zero;
  const advance = end => { for (; frame < end; frame += 256) tick(frame); };
  advance((at(0) + at(1)) / 2);
  const moved = await b.edit('set', { key: 'A dorian', text: '| Am7 | D7 | Em7 | D7 |', taste: null });
  assert.equal(moved.doc.taste.line, 'exchange');
  assert.equal(moved.doc.key, 'A dorian');
  advance(at(8));
  assert.deepEqual(changes, [at(1)]);
  assert.equal(b.segs.at(-1).bars[1].chords[0].sym, 'D7');
  assert.equal((await b.ask('stats')).on, true);
  await b.stop();
  assert.equal((await b.ask('stats')).on, false);
  for (let packet; (packet = receiveMessageOnPort(stage)); ) {
    if (packet.message.k === 'post') sent.push(...packet.message.list);
  }
  const lead = sent.filter(n => n.k === 'on' && n.ch === 'lead' && n.t < s.bars[8].at);
  assert.ok(lead.some(n => n.t < s.bars[1].at));
  assert.ok(lead.some(n => n.t >= s.bars[1].at));
  assert.ok(lead.every(n => n.t < s.bars[4].at), 'the player gets the next four bars');
  assert.deepEqual(b.problems, []);
  assert.deepEqual(fetched, []);
});
