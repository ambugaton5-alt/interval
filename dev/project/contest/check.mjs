// Check contest entries against the rules and the real arranger. No audio.
//   node dev/project/contest/check.mjs                 every entry present
//   node dev/project/contest/check.mjs astra r2        one entry
//   node dev/project/contest/check.mjs --menu          everything an entry may name
//   node dev/project/contest/check.mjs --grid funk 4/4 drum grid steps for a style and metre
import { ROUNDS, listEntries, readEntry, toSong, arrangeFacts, menu, env } from './tools/entry.mjs';

const args = process.argv.slice(2);
if (args[0] === '--menu') { console.log(JSON.stringify(await menu(), null, 2)); process.exit(0); }
if (args[0] === '--grid') {
  const { band } = await env();
  console.log(JSON.stringify(band.gridFor(args[1], args[2] || '4/4')));
  process.exit(0);
}

const PITCHED = new Set(['gtr', 'gtr2', 'keys', 'bass', 'synth']);
function backbone(song, round) {
  // Share of bars whose first chord root follows the round's progression, at the best alignment per section.
  const target = round.progression.trim().split(/\s+/).map((t) => t.split(',')[0]);
  const { band } = globalThis.__env;
  const roots = band.mods.songs.rn(round.progression).map((b) => b[0].root);
  let hit = 0, total = 0;
  for (const sec of song.sections) {
    const r = sec.chords.map((b) => (b[0] ? b[0].root : null));
    let best = 0;
    for (let off = 0; off < roots.length; off++) {
      let n = 0;
      r.forEach((x, i) => { if (x === roots[(i + off) % roots.length]) n++; });
      best = Math.max(best, n);
    }
    hit += best; total += r.length;
  }
  return { share: total ? hit / total : 0, cells: target.length };
}

function facts(L, song) {
  const atk = L.events.filter((e) => ['on', 'pluck', 'hit'].includes(e.k));
  const parts = {};
  for (const e of atk) parts[e.inst] = (parts[e.inst] || 0) + 1;
  const bad = L.events.filter((e) => !Number.isFinite(e.t) || (e.v != null && !Number.isFinite(e.v)));
  const mid = atk.filter((e) => PITCHED.has(e.inst) && e.n >= 52 && e.n <= 76).length;
  return { parts, nonfinite: bad.length, guitarRegisterPerBar: +(mid / L.bars).toFixed(1) };
}

globalThis.__env = await env();
const todo = args.length >= 2 ? [{ who: args[0], round: args[1] }] : listEntries();
if (!todo.length) console.log('No entries yet. Put them in dev/project/contest/entries/<entrant>/<round>.json');
let failed = 0;
for (const { who, round } of todo) {
  const R = ROUNDS.rounds.find((r) => r.id === round);
  const label = `${who}/${round} (${R ? R.genre : '?'})`;
  try {
    const entry = readEntry(who, round);
    const { song, prefs } = await toSong(entry, round);
    const L = await arrangeFacts(song, prefs);
    const f = facts(L, song);
    const bb = backbone(song, R);
    const errs = [];
    const { minSeconds, maxSeconds, backboneShare } = ROUNDS.limits;
    if (L.seconds < minSeconds || L.seconds > maxSeconds) errs.push(`length ${L.seconds.toFixed(0)} s, allowed ${minSeconds}–${maxSeconds} s`);
    if (bb.share < backboneShare) errs.push(`only ${(bb.share * 100).toFixed(0)}% of bars follow ${R.progression}; at least ${backboneShare * 100}% must`);
    if ((song.key.mode === 'major') !== (R.mode === 'major')) errs.push(`round is ${R.mode}, entry is ${song.key.mode}`);
    if (f.nonfinite) errs.push(f.nonfinite + ' events with invalid time or velocity');
    if (R.id === 'r3' && song.meter !== '6/8') errs.push('round r3 is in 6/8');
    const tag = errs.length ? 'FAIL' : 'ok  ';
    if (errs.length) failed++;
    console.log(`${tag} ${label} · “${entry.title}” · ${song.key.tonic} ${song.key.mode} · ${song.meter} · ${song.tempo} bpm · ${L.bars} bars · ${L.seconds.toFixed(0)} s · backbone ${(bb.share * 100).toFixed(0)}% · style ${prefs.style}${prefs.rig ? ' · rig ' + prefs.rig : ''}`);
    console.log(`     attacks ${JSON.stringify(f.parts)} · band attacks per bar in the guitar register ${f.guitarRegisterPerBar}`);
    for (const e of errs) console.log('     ✗ ' + e);
  } catch (err) {
    failed++;
    console.log(`FAIL ${label}\n     ✗ ` + String(err.message).split('\n').join('\n     ✗ '));
  }
}
process.exitCode = failed ? 1 : 0;
