import assert from 'node:assert/strict';
import test from 'node:test';
import { report, routing, session } from '../tools/sound_audit.mjs';

test('a finite hit honours the last segment, including slash bass zero and transposition', async () => {
  const {band, tracks} = await session();
  const song = band.buildTrackV2Song(tracks[0]);
  const {arrange} = band.mods.arranger;
  song.seed = 21;
  for (const [tonic, bass, expected] of [['C', 0, 0], ['G', 4, 11], ['C', null, 7]]) {
    song.key = {tonic, mode: 'major'};
    song.sections = [{name:'Turn', bars:1, energy:3, chords:[[{root:5,q:'maj'}, {root:7,q:'maj',bass}]]}];
    const loop = arrange(song);
    const finite = arrange(song, {ending:true});
    const bassHits = a => a.events.filter(e => e.inst === 'bass' && e.k === 'on' && e.t >= loop.length);
    assert.equal(bassHits(loop).length, 0);
    const hits = bassHits(finite);
    assert.equal(hits.length, 1);
    assert.equal(hits[0].n % 12, expected, tonic + ' last bass');
    assert.ok(finite.events.some(e => e.inst === 'bass' && e.k === 'off' && e.n === hits[0].n && e.t > hits[0].t));
  }
});

test('explicit, preferred, style, missing and bypassed rigs remain distinguishable', async () => {
  const env = await session();
  const {band, tracks} = env;
  const song = band.buildTrackV2Song(tracks.find(t => t.id === 'v2:heavy-riff-pocket'));
  song.style = 'djent';
  band.setRig('british_crunch');
  assert.equal(routing(env, song).resolved, 'djent_8string');
  delete song.rigId;
  assert.equal(routing(env, song).resolved, 'british_crunch');
  band.setRig(null);
  assert.equal(routing(env, song).resolved, 'djent_8string');
  song.rigId = 'missing';
  assert.equal(routing(env, song).route, 'fallback');
  song.band.gtr.voice = 'acoustic';
  assert.equal(routing(env, song).route, 'bypass');
  song.band.gtr.on = false;
  assert.equal(routing(env, song).route, 'off');
});

test('seeded full catalogue repeats across fresh sessions with valid endings and factory references', async t => {
  const a = await report(), b = await report();
  assert.deepEqual(a, b);
  const ids = new Set(a.tracks.map(track => track.id));
  assert.equal(ids.size, a.tracks.length);
  for (const id of a.pilotIds) assert.ok(ids.has(id), id);
  const routes = {};
  for (const {id, routing:r, endingBass, loop, finite, bars, marks} of a.tracks) {
    assert.ok(marks >= bars && bars > 0, id);
    assert.ok(Object.keys(loop.parts).length && finite.seconds > loop.seconds, id);
    assert.equal(endingBass.actual, endingBass.expected, id);
    assert.ok(!r.explicit || a.factory.some(f => f.id === r.explicit), id);
    assert.notEqual(r.route, 'fallback', id);
    if (r.route === 'match' || r.route === 'review') {
      assert.ok(r.model && r.requested === r.resolved, id);
    }
    routes[r.route] = (routes[r.route] ?? 0) + 1;
  }
  t.diagnostic(a.tracks.length + ' tracks, ' + a.factory.length + ' rigs, ' + JSON.stringify(routes));
});
