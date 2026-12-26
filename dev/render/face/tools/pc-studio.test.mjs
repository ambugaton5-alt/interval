import assert from 'node:assert/strict';
import { Studio } from '../../../ensemble/live/studio.mjs';
import { Transport } from '../../../src/ensemble/transport.mjs';
import { T } from '../../../src/ensemble/theory.mjs';

// The PC wire protocol and the actual transport, with no access to a studio library.
const tr = new Transport().load({ text:'| C Dm | G |', key:'C', meter:'4/4', bpm:120, style:'funk' });
const desk = { tr, run:0, f:48000, send() {}, pump() {} };
const ask = m => Studio.prototype.ask.call(desk,m);
await ask({k:'play', chart:0, seg:1});
assert.equal(tr.leg.start, 2*T);
await ask({k:'play', chart:0, win:{a:1,z:5}});
assert.equal(tr.leg.start, T);
assert.equal(tr.leg.end, 5*T);
const before = tr.leg, picture = await ask({k:'drumBars', at:0});
assert.ok(picture[0].some(x=>x.lane==='K'));
assert.equal(tr.leg,before);
assert.equal(tr.on,true);
await ask({k:'stop'});
assert.equal(tr.on,false);
console.log('Studio · split chord, exact start and end, drum picture during playback, stop');
