// Taking things away and putting them back. Pure.
// Good players who hit a wall don't repeat it. They make it slower, or shorter, until it goes, and then add back what they took, one thing at a time. So there are three moves and a memory of what was taken.
const FLOOR = 40, clean = v => Math.round(v * 1000) / 1000;
/** a, z: the stretch that was chosen, in beats. bpm: its speed. n: beats in a bar. least: the smallest stretch worth playing, two beats, or three where a beat is an eighth. */
export function ease({ a, z, bpm, n, now = null, least = 2, saved = null }) {
  let win = { a, z }, speed = now ? Math.min(bpm, now) : bpm; const taken = []; if (speed < bpm) taken.push({ kind: 'speed', was: bpm });
  // Keep the original bars behind the saved beats so Put it back still works.
  if (saved && Number.isInteger(saved.a) && Number.isInteger(saved.z) &&
      saved.a >= a && saved.z <= z && saved.z - saved.a >= least && (saved.a !== a || saved.z !== z)) {
    taken.push({ kind: 'size', was: win });
    win = { a: saved.a, z: saved.z };
  }
  const me = {
    get win() { return win; }, get bpm() { return speed; }, full: { a, z, bpm }, get whole() { return win.a === a && win.z === z; }, get left() { return taken.length; }, get last() { return taken.at(-1)?.kind ?? null; },
    /** A fifth slower. */
    slower() { const to = Math.max(FLOOR, Math.round(speed * .8)); if (to >= speed) return false; if (taken.at(-1)?.kind !== 'speed') taken.push({ kind: 'speed', was: speed }); speed = to; return true; },
    /** First half of it, around the hard moment, then two beats around the moment itself. It lands on the beat it was heading for. */
    smaller(at) { const long = win.z - win.a; if (long <= least + .01) return false; const next = long > n + .01 ? Math.max(least, Math.min(n, Math.ceil(long / 2))) : least, mid = Math.min(win.z, Math.max(win.a, at)); let x = Math.floor(mid - next / 2 + 1e-6); x = Math.max(win.a, Math.min(win.z - next, x)); taken.push({ kind: 'size', was: win }); win = { a: clean(x), z: clean(x + next) }; return true; },
    /** The last thing first. Speed comes back in smaller steps than it went. */
    back() { const t = taken.at(-1); if (!t) return false; if (t.kind === 'size') { win = t.was; taken.pop(); return 'size'; } const to = Math.max(speed + 3, Math.round(speed * 1.08)); if (to >= t.was - 1) { speed = t.was; taken.pop(); } else speed = to; return 'speed'; }
  };
  return me;
}
/** The bars that go round: yours, and enough after them to land and breathe. Never less than a beat before the next time. */
export function loop(win, n) { const from = Math.floor(win.a / n + 1e-6) * n, to = Math.ceil((win.z + 1) / n - 1e-6) * n; return { from, to: to - win.z < 1 - 1e-6 ? to + n : to, get rest() { return this.to - win.z; }, lead: win.a - from }; }
