// The Jam trial uses the board's existing notes, timestamps and page coordinates.
// Each active face gets its own intensity, even if it has no lamp slot.
const Porcelain = (() => {
  const material = /*@@MATERIAL@@*/null;
  const enabled = new URLSearchParams(location.search).get('markers') === 'porcelain';
  const key = '.iv-jam-neck';
  const exclude = '.p-b,.t-pn,.is-mini,.is-small,.is-dim,.k-ghost,.k-target,.k-chromatic,[class*="t-dg"]';
  function glaze(k) {
    if (!k.glass || !k.fill || !k.el?.__n || k.el.matches(exclude)) return null;
    const role = IntervalMarks.roleOf(k.el.__n);
    const paint = material.roles[role];
    return paint && paint.type === k.type && IntervalMarks.ROLES[role]?.shape === paint.shape ? paint : null;
  }
  function begin(s) {
    if (!enabled || s.clayFailed || !s.host.closest(key)) return null;
    const selected = new Map();
    for (const k of s.marks || []) {
      const paint = glaze(k);
      if (paint) selected.set(k, paint);
    }
    const active = new Map();
    for (const a of s.faces || []) if (selected.has(a.k)) active.set(a.k, a);
    return { selected, active };
  }
  function legend(s, shown) {
    const host = s.host.closest(key);
    if (host && shown !== host.hasAttribute('data-porcelain')) host.toggleAttribute('data-porcelain', shown);
  }
  // Pack one visibility bit per lamp into the unused green ink channel.
  // Positions are CSS pixels. Convert lifts from board units before testing.
  function visibility(s, marks, lamps, receiver, x, y, lift) {
    const {selected, active} = s.clay, pose = s.livePrev;
    let bits = 0;
    for (let j = 0; j < lamps.length; j++) {
      const src = lamps[j], k = src.k;
      if (k === receiver || !selected.has(k)) continue;
      const dx = k.x - x, dy = k.y - y, d2 = dx * dx + dy * dy;
      if (d2 < .001 || d2 > 36 * k.M * k.M) continue;
      const z0 = lift + .19 * receiver.M, z1 = src.lift / s.unit + .16 * k.M;
      let clear = true;
      for (let i = 0; i < marks.length; i++) {
        const q = marks[i], o = i * 10;
        if (q === k || q === receiver || !q.glass || !q.fill || pose[o + 5] < .1) continue;
        const u = pose[o] - x, v = pose[o + 1] - y;
        const t = (u * dx + v * dy) / d2;
        if (t <= .01 || t >= .99) continue;
        const r2 = (u - t * dx) ** 2 + (v - t * dy) ** 2;
        if (r2 > .92 * q.M * q.M) continue;
        const base = (active.get(q)?.lift || 0) / s.unit, h = z0 + t * (z1 - z0);
        const height = selected.has(q) ? .474 - .159 * r2 / (q.M * q.M) : .053;
        if (h >= base && h < base + q.M * height) {
          clear = false;
          break;
        }
      }
      if (clear) bits |= 1 << j;
    }
    return bits;
  }
  function light(s, a, j, T, C, G) {
    const paint = s.clay.selected.get(a.k);
    if (!paint) return;
    T[j * 4 + 3] = -1; // use the disk emitter for this lamp only
    const gain = material.paperGain[+!!s.night];
    for (let i = 0; i < 3; i++) {
      C[j * 3 + i] = paint.lamp[i] * gain;
      G[j * 4 + i] = paint.lamp[i];
    }
  }
  return { enabled, begin, legend, light, visibility };
})();
