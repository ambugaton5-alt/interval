// Use the Jam score as the performance. The private mix can change mic,
// amp and balance without drawing another set of notes or quantising them.
import assert from 'node:assert/strict';
import { mkdirSync, writeFileSync } from 'node:fs';
import { session } from '../../tools/sound_audit.mjs';
import { makeChart } from './return-chart.mjs';
import { piano } from '../trio/piano.mjs';
import { playBass, instrument } from '../tidal/players.mjs';
import { renderKit } from '../pressure/drums.mjs';
import { clean } from '../connected/studio.mjs';
import { eq } from '../pressure/amp.mjs';
import { level, mix, mono, pan, save } from '../dialogue/studio.mjs';
import { rate } from '../pressure/common.mjs';
import { open, frame } from '../connected/hand.mjs';

const { band, tracks } = await session();
band.hydrateTracksV2({ tracks });
const song = makeChart(band);
const a = band.mods.arranger.arrange(song, { ensemble: { memory: true }, ending: true });
const frames = frame(a.length + .5), events = [], drums = [], pedals = [];
const { tempo } = song;
const score = { events, drums, pedals, frames, tempo, rate };
const dest = 'dev/sound-lab/out/brain/';
mkdirSync(dest, { recursive: true });
const bridge = a.marks.find(m => m.si === 2).t;
for (const [i,e] of a.events.entries()) {
  const id = e.inst + i, start = frame(e.t);
  if (e.inst === 'drums') {
    // Quieter centre hits cover the cross-stick positions on the DRS kit.
    const lane = ({ X:'S', C:'C0' })[e.p] ?? e.p;
    drums.push({ lane, frame: start, v: e.v * (e.p === 'X' ? .45 : 1) });
    continue;
  }
  if (e.k !== 'on' && e.k !== 'pluck') continue;
  const next = a.events.slice(i + 1);
  const base = { id, frame:start, n:e.n, v:e.v, bar:1 + Math.floor((e.t + .01)/a.barSec) };
  if (e.inst === 'keys') {
    const release = next.find(x => x.inst === 'keys' && x.n === e.n && x.k === 'off' && x.t0 === e.t);
    events.push({ ...base, role:'piano', endFrame:frame(release.t) });
  } else if (e.inst === 'bass') {
    const release = next.find(x => x.inst === 'bass' && x.n === e.n && x.k === 'off');
    const strike = next.find(x => x.inst === 'bass' && x.k === 'on');
    // The sampled player has a 96 ms minimum. Stop the old note at a
    // restrike, including the occasional early pickup.
    const end = Math.min(frame(strike?.t ?? a.length), Math.max(start + 4608, frame(release.t)));
    events.push({ ...base, role:'bass', endFrame:end });
  } else if (e.inst === 'gtr') {
    const stop = next.find(x => x.inst === 'gtr' && (x.s === e.s || x.s === -1));
    const end = Math.min(e.t + .59, stop?.t ?? bridge, bridge - .035);
    events.push({ ...base, role:'rhythm', s:e.s, f:e.n - open[e.s], endFrame:frame(end) });
  } else throw Error('Unexpected player');
}
assert.equal(events.length + drums.length, a.events.filter(e => ['on','hit','pluck'].includes(e.k)).length);
assert.ok(a.brain.ensemble.memory.some(x => x.distance >= 12));
console.log('Jam',a.hash,a.events.length,'events',events.length + drums.length,'attacks');
const trim = {};
const grand = piano(score).pcm;
const keys = grand.map((ch,c) => eq(ch.map((x,i) => .76*x + .24*grand[1-c][i]),
  ['hp',58,.72], ['peak',335,.9,-1.3], ['high',4200,.74,-1]));
const bass = playBass(score).pcm;
const rhythm = eq(await clean(instrument(score,'rhythm').di), ['hp',129,.73], ['lp',5200,.72]);
const kit = renderKit(drums,frames).map(ch => eq(ch, ['high',5200,.75,-2.2]));
const pcm = await mix([
  [level(kit,-27.7,trim,'kit'),.28],
  [level(mono(bass),-26.9,trim,'bass'),.11],
  [level(pan(rhythm,-.31,[.5,.75],tempo),-30,trim,'guitar'),.41],
  [level(keys,-22.4,trim,'grand'),.68]
],trim,-19.9);
const result = save(dest+'Half Light', song.title, pcm);
writeFileSync(dest+'print.json', JSON.stringify({ hash:a.hash, events, drums, trim, result },null,2));
