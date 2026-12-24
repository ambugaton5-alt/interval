// BR10 / PR3. Read the working arranger, never the player's store or audio.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, realpathSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { session } from './sound_audit.mjs';

const hash = value => createHash('sha256').update(JSON.stringify(value)).digest('hex');

function measure(score) {
  const { events, marks, bars, secPerBeat } = score;
  // Count each string and piano note, including doubles. This is not a count of strokes.
  const attacks = events.filter(e => ['pluck', 'on', 'hit'].includes(e.k));
  const mid = attacks.filter(e => e.n >= 52 && e.n <= 76).length;
  const low = inst => attacks.filter(e => e.inst === inst && e.n < 48).length;
  const entry = marks.find(m => m.bar === 3 && m.seg === 0);
  assert.equal(entry.name, 'D');
  const verse = marks.find(m => m.bar === 4 && m.seg === 0);
  assert.equal(verse.name, 'Em');
  assert.equal(attacks.find(e => e.inst === 'drums').t, verse.t);
  const beatTwo = entry.t + secPerBeat;
  const near = attacks.filter(e => Math.abs(e.t - beatTwo) < 0.75 * secPerBeat);
  const heldKeys = events.filter(e => e.inst === 'keys' && e.k === 'off' &&
    e.t0 < beatTwo - 0.75 * secPerBeat && e.t > beatTwo + 0.75 * secPerBeat);
  const parts = Object.fromEntries([...new Set(events.map(e => e.inst))].map(inst =>
    [inst, hash(events.filter(e => e.inst === inst))]));
  return {
    bars, marks: hash(marks), events: hash(events), parts,
    mid, perBar: +(mid / bars).toFixed(1),
    lowGuitar: low('gtr'), lowDouble: low('gtr2'), lowKeys: low('keys'),
    entryAttacks: near.length, entryKeys: near.filter(e => e.inst === 'keys').length,
    heldKeys: Array.from(heldKeys, e => e.n),
  };
}

// The paired experiment predates the new arrangement. Keep the original
// 36-bar score (bc21e71), including its pulse part, fixed across both runs.
export const pilotTrack = JSON.parse(readFileSync(new URL('../tests/fixtures/four-chords-pilot.json', import.meta.url)));
export async function pilot() {
  const { band, sourceHash } = await session();
  const track = pilotTrack;
  // Observe factory variability separately. All paired trials share the same song.
  const song = band.buildTrackV2Song(track);
  assert.equal(song.band.keys.part, 'pulse');
  assert.equal(song.band.gtr.double, undefined);
  const seeds = new Set(Array.from({ length: 8 }, () => band.buildTrackV2Song(track).seed));
  song.seed = 21;
  band.saveSong('pilot', song);
  const saved = JSON.stringify(band.songs.pilot);
  const fresh = await session();
  assert.equal(sourceHash, fresh.sourceHash);
  const reopened = fresh.band.mods.songs.normalizeSong(JSON.parse(saved));
  assert.equal(reopened.seed, 21);
  const rows = [];
  for (const arc of ['flat', track.arc]) {
    band.setArc(arc);
    fresh.band.setArc(arc);
    assert.equal(band.getArc(), arc);
    const { arrange } = band.mods.arranger;
    const control = arrange(song);
    const replay = fresh.band.mods.arranger.arrange(reopened);
    assert.equal(hash(control.events), hash(replay.events), arc + ' reopened events');
    assert.equal(hash(control.marks), hash(replay.marks), arc + ' reopened chart');
    assert.notEqual(hash(control.events), hash(arrange({ ...song, seed: 22 }).events), arc + ' seed control');
    for (const double of ['auto', 'off']) {
      for (const keys of ['pulse', 'pad']) {
        const copy = structuredClone(song);
        if (double === 'off') copy.band.gtr.double = false;
        if (keys === 'pad') copy.band.keys.part = keys;
        const result = measure(double === 'auto' && keys === 'pulse' ? control : arrange(copy));
        rows.push({ arc, double, keys, ...result });
      }
    }
  }
  return { sourceHash, track: track.id, tempo: song.tempo, seed: reopened.seed,
    factorySeedsDiffer: seeds.size > 1, rows };
}

if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { rows, ...summary } = await pilot();
  if (process.argv.includes('--json')) console.log(JSON.stringify({ ...summary, rows }, null, 2));
  else {
    console.log('Score only. JSON reopen and alternate seed checked.', summary);
    console.table(rows.map(({ parts, marks, events, ...row }) => ({ ...row, events: events.slice(0, 12) })));
  }
}
