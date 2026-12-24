// The playable cue (12 Dec 2026): what a hand does to get from one chord to the next, in a player's words.
// "F and C stay put. A sinks to A♭, and the chord darkens." (the voice canon, 12 Dec 2026). Common tones stay; each note that leaves goes to the nearest note that arrives.
// Pure and dependency-free so dev/tests/harmony_cues.mjs can run it in Node against dev/tests/fixtures/harmony-cues.json.
// A tone is { pc: 0..11, sp: "the name to print" }, root first. The caller chooses the spelling.
function ivChangeCue(from, to) {
  const mod = (n) => ((n % 12) + 12) % 12;
  const step = (a, b) => mod(b - a + 6) - 6; // -6..5: the short way round, a tritone falls
  const fromPcs = new Set(from.map((t) => t.pc));
  const toPcs = new Set(to.map((t) => t.pc));
  const keep = from.filter((t) => toPcs.has(t.pc));
  const leave = from.filter((t) => !toPcs.has(t.pc));
  const arrive = to.filter((t) => !fromPcs.has(t.pc));
  // Pair the smaller group into the larger: least total travel, then the smallest largest step, then the first found.
  const swap = leave.length > arrive.length;
  const small = swap ? arrive : leave;
  const large = swap ? leave : arrive;
  let best = null;
  const used = new Array(large.length).fill(false);
  const pick = [];
  const walk = (i) => {
    if (i === small.length) {
      let sum = 0;
      let max = 0;
      for (let k = 0; k < small.length; k++) {
        const a = swap ? large[pick[k]] : small[k];
        const b = swap ? small[k] : large[pick[k]];
        const d = Math.abs(step(a.pc, b.pc));
        sum += d;
        if (d > max) max = d;
      }
      if (!best || sum < best.sum || (sum === best.sum && max < best.max)) best = { sum, max, pick: pick.slice() };
      return;
    }
    for (let j = 0; j < large.length; j++) {
      if (used[j]) continue;
      used[j] = true;
      pick[i] = j;
      walk(i + 1);
      used[j] = false;
    }
  };
  walk(0);
  const moves = [];
  const taken = new Set();
  if (best)
    for (let k = 0; k < small.length; k++) {
      const a = swap ? large[best.pick[k]] : small[k];
      const b = swap ? small[k] : large[best.pick[k]];
      taken.add(best.pick[k]);
      moves.push({ from: a, to: b, semis: step(a.pc, b.pc) });
    }
  moves.sort((x, y) => from.indexOf(x.from) - from.indexOf(y.from));
  const spare = large.filter((_, j) => !taken.has(j));
  const third = (c) => mod(c[1].pc - c[0].pc);
  const flip =
    from.length === 3 && to.length === 3 && from[0].pc === to[0].pc && from[2].pc === to[2].pc && moves.length === 1 && moves[0].from === from[1] && ((third(from) === 4 && third(to) === 3) || (third(from) === 3 && third(to) === 4))
      ? moves[0].semis
      : 0;
  return { keep, moves, add: swap ? [] : spare, drop: swap ? spare : [], flip };
}

// The cue as sentences. Notes are printed through `show` (the app passes its accidental formatter).
function ivChangeCueText(cue, show = (s) => s) {
  const list = (a) => (a.length < 2 ? a.join("") : `${a.slice(0, -1).join(", ")} and ${a[a.length - 1]}`);
  const name = (t) => show(t.sp);
  const size = ["", "a half step", "a whole step", "a minor third", "a major third", "a fourth", "a tritone"];
  const out = [];
  const { keep, moves, add, drop } = cue;
  if (keep.length) out.push(`${list(keep.map(name))} ${keep.length > 1 ? "stay" : "stays"} put.`);
  const together = !keep.length && !add.length && !drop.length && moves.length > 1 && moves.every((m) => m.semis === moves[0].semis);
  // Same root, the third moving one fret: major to minor darkens, minor to major brightens. Triads only.
  const flip = cue.flip ? (cue.flip < 0 ? ", and the chord darkens" : ", and the chord brightens") : "";
  if (together) out.push(`Every note ${moves[0].semis < 0 ? "sinks" : "climbs"} ${size[Math.abs(moves[0].semis)]}.`);
  // Several notes going the same way share one verb: "C and E sink to B and D."
  else if (moves.length > 1 && moves.every((m) => m.semis < 0 === moves[0].semis < 0))
    out.push(`${list(moves.map((m) => name(m.from)))} ${moves[0].semis < 0 ? "sink" : "climb"} to ${list(moves.map((m) => name(m.to)))}.`);
  else if (moves.length) out.push(`${list(moves.map((m) => `${name(m.from)} ${m.semis < 0 ? "sinks" : "climbs"} to ${name(m.to)}`))}${flip}.`);
  if (add.length) out.push(`Add ${list(add.map(name))}.`);
  if (!moves.length && !add.length && drop.length) out.push(`Let ${list(drop.map(name))} go.`);
  return out.join(" ");
}
