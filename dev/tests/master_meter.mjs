import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

// Assemble the same sources as buildBandEngine, even before shared generation.
const audio = name => readFileSync(new URL('../src/audio/' + name, import.meta.url), 'utf8');
const context = {window: {}};
vm.runInNewContext(audio('band-engine.js').replace('/*@@ROOM_DSP@@*/', audio('room-dsp.js').trimEnd()), context);

for (const rate of [44100, 48000]) {
  const Processor = context.window.__makeBandProcessor(rate);
  for (const pan of [-1, 1]) test('reported peak follows actual stereo samples at pan ' + pan + ', ' + rate, () => {
    const engine = new Processor();
    engine.onMessage({type:'config', voices:{bass:'finger'}, mix:{bass:{vol:0.9, pan, rev:0}, room:0}});
    engine.onMessage({type:'events', gen:0, list:[{f:64, inst:'bass', k:'on', n:40, v:0.9}]});
    const out = [new Float32Array(128), new Float32Array(128)];
    const reports = [];
    engine.port.postMessage = m => { if (m.type === 'pos') reports.push(m); };
    for (let window = 0; window < 4; window++) {
      const peaks = [0, 0];
      for (let b = 0; b < 6; b++) {
        engine.process([], [out]);
        for (const ch of [0, 1]) for (const v of out[ch]) peaks[ch] = Math.max(peaks[ch], Math.abs(v));
      }
      assert.equal(reports.length, window + 1);
      assert.ok(Math.max(...peaks) > 0.01);
      assert.ok(peaks[pan === 1 ? 0 : 1] < 1e-6);
      assert.equal(reports[window].peak, Math.max(...peaks));
    }
  });
}

test('meter holds both extrema across all six blocks and clears them after reporting', () => {
  const Processor = context.window.__makeBandProcessor(48000);
  const engine = new Processor();
  const reports = [];
  engine.port.postMessage = m => { if (m.type === 'pos') reports.push([m.peak, m.gr]); };
  const out = [new Float32Array(128), new Float32Array(128)];
  // Inject known post-limiter samples so no envelope or room can obscure a reset.
  for (let block = 0; block < 18; block++) {
    engine.limiter.process = (l, r) => {
      l.fill(0); r.fill(0);
      if (block === 0) { l[127] = -0.75; engine.limiter.minG = 0.5; }
      if (block === 11) { r[0] = -0.25; engine.limiter.minG = 0.875; }
    };
    engine.process([], [out]);
  }
  assert.deepEqual(reports, [[0.75, 0.5], [0.25, 0.875], [0, 1]]);
});
