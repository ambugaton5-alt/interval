import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createGuitarSelector } from './guitar.mjs';
import { routing, session } from '../tools/sound_audit.mjs';

const load = name => JSON.parse(readFileSync(new URL('../../inst/' + name + '.json', import.meta.url)));
const lead = load('lead');
const chug = load('chug');
const select = createGuitarSelector(lead);

for (const bank of [lead, chug]) {
  test(bank.name + ' resolves every original position and articulation without alternating techniques', () => {
    const lookup = createGuitarSelector(bank);
    assert.equal(bank.zones.length, bank === lead ? 275 : 128);
    for (const z of bank.zones) {
      const e = Object.freeze({ s: z.str, fr: z.fret, n: z.root, mute: z.pm ? 0.88 : 0 });
      for (let i = 0; i < 16; i++) {
        const result = lookup(e);
        assert.equal(result.ok, true);
        assert.equal(result.zone, z);
        assert.equal(result.takes, 1);
        assert.equal(result.singleTake, true);
        assert.equal(result.articulation, z.pm ? 'palm' : 'ring');
      }
    }
  });
}

test('explicit palm mute and dead scratch requests are distinct', () => {
  const e = { n: 40, s: 0 };
  assert.equal(select({ ...e, mute: 0.699 }).articulation, 'ring');
  assert.equal(select({ ...e, mute: 0.7 }).articulation, 'palm');
  assert.equal(select(e, 'palm').zone.pm, 1);
  assert.equal(select(e, 'ring').zone.pm, undefined);
  assert.equal(select({ ...e, mute: 1 }).reason, 'unsupported-articulation');
  assert.equal(select(e, 'slide').zone, null);
  assert.equal(select({ ...e, mute: NaN }).reason, 'invalid-mute');
});

test('rejects the missing lead palm mute and any neighbouring fret or string substitution', () => {
  const high = { n: 67, s: 1, fr: 22 };
  assert.equal(select(high).ok, true);
  assert.deepEqual(select(high, 'palm'), {
    ok: false, zone: null, articulation: 'palm', takes: 0, singleTake: false, reason: 'missing-articulation',
  });
  assert.equal(select({ n: 67, s: 2 }, 'palm').ok, true);
  assert.equal(select({ n: 36, s: 0 }).reason, 'missing-position');
  assert.equal(select({ n: 40, s: 0, fr: 2 }).reason, 'fret-mismatch');
  assert.equal(select({ n: 40 }).reason, 'invalid-position');
  assert.equal(createGuitarSelector(chug)({ n: 64, s: 5 }).reason, 'missing-position');
  assert.equal(select({ n: 64, s: 3, str: 5 }).zone.str, 5);
  const one = lead.zones[0];
  assert.throws(() => createGuitarSelector({ zones: [one, one] }), /Ambiguous/);
  assert.throws(() => createGuitarSelector({ zones: [{ ...one, root: 50 }] }), /Invalid/);
});

test('seed 21 clean coverage reports unsupported scratches and verifies the Motown comparison', async t => {
  const env = await session();
  const total = { tracks: 0, plucks: 0, singleTake: 0, dead: 0 };
  let motown = 0;
  for (const entry of env.tracks) {
    const song = env.band.buildTrackV2Song(entry);
    song.seed = 21;
    const route = routing(env, song);
    if (!route.model || route.voice !== 'clean') continue;
    total.tracks++;
    for (const e of env.band.mods.arranger.arrange(song).events) {
      if (e.k !== 'pluck' || !['gtr', 'gtr2'].includes(e.inst)) continue;
      const hit = select(e);
      total.plucks++;
      if (entry.id === 'v2:motown-soul') {
        assert.equal(hit.articulation, 'ring');
        motown++;
      }
      if (hit.ok) {
        assert.equal(hit.zone.str, e.str ?? e.s);
        assert.equal(hit.zone.root, e.n);
        assert.equal(hit.singleTake, true);
        total.singleTake++;
      } else {
        assert.equal(hit.articulation, 'dead', entry.id + ' ' + hit.reason);
        total.dead++;
      }
    }
  }
  assert.ok(motown > 0);
  assert.ok(total.dead > 0);
  t.diagnostic(JSON.stringify({ ...total, motown, sourceHash: env.sourceHash }));
});
