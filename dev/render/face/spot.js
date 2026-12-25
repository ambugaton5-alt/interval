// The study light: one soft lamp over the place that matters, while the rest of the room goes quieter. Both necks use it, so the plain one and the traced one light the same place. All in millimetres on the paper.
// area is [x0, y0, x1, y1], or null for an even light. Nothing over the line `open` is shaded. The light walks to its new place, and opens and closes softly.
export const REST = { day: .48, night: .24, gain: 1.10, soft: 26 };      // what is left of the room outside the light, how much stronger it is within, and how far its edge runs
export function lantern() {
  const now = { x: 0, y: 0, w: 60, h: 40, k: 0 }; let to = { ...now };
  return {
    now, open: -1e9, get on() { return now.k > .002; },
    aim(area, open) { this.open = open ?? -1e9; const was = to; to = area ? { x: (area[0] + area[2]) / 2, y: (area[1] + area[3]) / 2, w: Math.abs(area[2] - area[0]) / 2, h: Math.abs(area[3] - area[1]) / 2, k: 1 } : { ...to, k: 0 }; if (now.k < .02 && to.k) Object.assign(now, to, { k: now.k }); return JSON.stringify(was) !== JSON.stringify(to); },
    step(dt, still) { let moving = false; const a = still ? 1 : 1 - Math.exp(-dt / 120); for (const k in now) { const d = to[k] - now[k]; if (!d) continue; if (Math.abs(d) < (k === 'k' ? .003 : .05)) now[k] = to[k]; else { now[k] += d * a; moving = true; } } return moving; }
  };
}
