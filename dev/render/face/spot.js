// The study light, held in someone's hand: one lamp over the place that matters, while the room behind it is taken down. Both necks use it, so the plain one and the traced one light the same place at the same moment. Millimetres on the sheet, milliseconds, and nothing here knows what a note is: point.js works out what to light, lamp.wgsl what the light does.
// A pool is { x, y, w, h, turn }: its middle, half its size, and the angle it lies at.
export const LAMP = {
  radius: 20, spread: .5, corner: 12,      // the disc, how far each millimetre of it softens the edge of the pool, and the corners of the shade's opening
  height: 175, grow: 1.7, tall: 580,       // how high it hangs over a small pool, how much higher for every millimetre a pool is wider than a hand, and never higher than this
  from: [.52, -.854], slope: 1.0,           // which way it stands from the pool, along the neck and up the page, and how steeply its light comes down (height over distance)
  tint: [1.045, 1, .90] };                  // a warm lamp beside a window
// What the room and the eye do while it is up, by day and by night: what is left of the room, how far the eye closes, and how strong the lamp is beside the room's own light on the paper.
export const ROOM = { day: { left: .68, eye: .86, power: .72, falls: 3.86 }, night: { left: .52, eye: .88, power: .74, falls: 3.61 } };      // falls: the light that reaches the middle of the neck from the traced room, measured with truth() in face.js
export const EDGE = LAMP.radius * LAMP.spread;      // half the width of the soft edge
const smooth = t => t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t), KEYS = ['x', 'y', 'w', 'h', 'turn'];

// ---- Where the lamp hangs for a pool ----
// The light that reaches a level spot from a level disc over it, as in study.wgsl.
export const falls = (dx, dy, z, r = LAMP.radius) => { const a2 = dx * dx + dy * dy, r2 = r * r, q = a2 + z * z + r2; return .5 * Math.PI * (1 - (a2 + z * z - r2) / Math.sqrt(q * q - 4 * r2 * a2)); };
export function hang(p, night, { power, falls: room } = night ? ROOM.night : ROOM.day) {
  const z = Math.min(LAMP.tall, LAMP.height + LAMP.grow * Math.max(0, Math.max(p.w, p.h * 1.6) - 42)), d = z / LAMP.slope, dx = LAMP.from[0] * d, dy = LAMP.from[1] * d, k = power * room / falls(dx, dy, z), c = Math.min(LAMP.corner, p.w, p.h);
  return [p.x + dx, p.y + dy, z, LAMP.radius, p.x, p.y, p.w, p.h, c, LAMP.spread, Math.cos(p.turn || 0), Math.sin(p.turn || 0), ...LAMP.tint.map(v => v * k), 1];
}
// How much of the lamp a spot on the paper sees, 0 to 1: the same sum as part() in study.wgsl, in eight strips across what the opening leaves of the disc.
export function share(p, x, y) {
  const k = Math.min(LAMP.corner, p.w, p.h), C = Math.cos(p.turn || 0), S = Math.sin(p.turn || 0), dx = x - p.x, dy = y - p.y, u = dx * C + dy * S, v = dy * C - dx * S, a = Math.abs(u) - p.w + k, b = Math.abs(v) - p.h + k, m = Math.hypot(Math.max(a, 0), Math.max(b, 0)) + Math.min(Math.max(a, b), 0) - k; if (m <= -EDGE) return 1; if (m >= EDGE) return 0; const r = EDGE, turn = q => Math.asin(Math.max(-1, Math.min(1, q / r))), t0 = turn(-p.w - u), wide = (turn(p.w - u) - t0) / 8; let sum = 0;
  for (let i = 0; i < 8; i++) { const t = t0 + (i + .5) * wide, c = Math.cos(t), over = Math.max(Math.abs(u + r * Math.sin(t)) - p.w + k, 0), top = p.h - k + Math.sqrt(Math.max(k * k - over * over, 0)), reach = r * c; sum += Math.max(Math.min(v + reach, top) - Math.max(v - reach, -top), 0) * c; } return sum * wide / (Math.PI * r);
}

// ---- How a hand moves it ----
// Near, it glides: the path an arm takes, which starts and ends without a jerk (Flash and Hogan 1985), and which can be turned at any moment, because it is always begun from where the lamp is, how fast it is going and how its speed is changing. Far, it is dimmed, moved in the dark and opened again, as a stage lamp is.
class Way { constructor(p) { this.p = p; this.v = this.a = 0; this.c = null; } to(q, T) { const { p, v, a } = this, d = q - p - v * T - a * T * T / 2, dv = -v - a * T, da = -a; this.q = q; this.t = 0; this.T = T; this.c = [p, v, a / 2, (20 * d - 8 * dv * T + da * T * T) / (2 * T ** 3), (-30 * d + 14 * dv * T - 2 * da * T * T) / (2 * T ** 4), (12 * d - 6 * dv * T + da * T * T) / (2 * T ** 5)]; } set(q) { this.p = this.q = q; this.v = this.a = 0; this.c = null; }
  go(dt) { if (!this.c) return false; const t = this.t += dt, [a, b, c, d, e, f] = this.c; if (t >= this.T) { this.set(this.q); return true; } this.p = a + t * (b + t * (c + t * (d + t * (e + t * f)))); this.v = b + t * (2 * c + t * (3 * d + t * (4 * e + t * 5 * f))); this.a = 2 * c + t * (6 * d + t * (12 * e + t * 20 * f)); return true; } }
export const PACE = { dim: 130, dark: 30, open: 250, douse: 300, near: 210, far: 150, early: 90 };
export const near = (a, b) => Math.abs(a.x - b.x) < (a.w + b.w) * .95 && Math.abs(a.y - b.y) < (a.h + b.h) * .95;
// How long a glide takes: longer for a longer way, shorter towards a larger pool, as hands do (Fitts 1954).
export const glideTime = (a, b) => { const d = Math.hypot(a.x - b.x, a.y - b.y) + .5 * Math.hypot(a.w - b.w, a.h - b.h), W = Math.min(b.w, b.h * 1.5); return PACE.near + PACE.far * Math.log2(1 + d / W); };
// A follow spot that opened wide enough stays where it is while the singer sways. If all that is meant now is in the light already, and the light is not much too wide for it, the lamp is left alone.
const area = p => (p.w - EDGE * .3) * (p.h - EDGE * .3), holds = (a, b) => !!a && !!b?.on?.length && area(a) < area(b) * 1.8 && b.on.every(q => share(a, q.p[0], q.p[1]) > .93);

// clock() is the moment now leaving the speaker, in seconds. style is for looking at other ways of moving: hand, sweep or cut.
export function lantern(clock = () => 0) {
  const way = Object.fromEntries(KEYS.map(k => [k, new Way(0)])), up = new Way(0), now = { x: 0, y: 0, w: 60, h: 40, turn: 0, up: 0, room: 0, eye: 0, moving: false }; let to = null, plan = [], dark = 0, stage = 'rest', hurry = 1;
  const at = () => Object.fromEntries(KEYS.map(k => [k, way[k].p])), place = p => KEYS.forEach(k => way[k].set(p[k] || 0)), like = (a, b) => a === b || !!a && !!b && KEYS.every(k => Math.abs((a[k] || 0) - (b[k] || 0)) < .05);
  // How long it takes from here until the new place is lit.
  const time = p => !p ? PACE.douse : me.style === 'cut' ? 0 : up.p < .03 ? PACE.open * .7 : near(at(), p) || me.style === 'sweep' ? glideTime(at(), p) : PACE.dim + PACE.dark + PACE.open * .7;
  function go(p, h = 1) {
    if (like(to, p) || to && p && stage !== 'douse' && holds(to, p)) return false; to = p; hurry = h; if (!p) { stage = 'douse'; up.to(0, PACE.douse); return true; } if (me.style === 'cut') { place(p); up.set(1); stage = 'rest'; return true; }
    if (stage === 'dark') return true; if (up.p < .03) { place(p); stage = 'open'; up.to(1, PACE.open * h); return true; }
    if (stage !== 'dim' && near(at(), p) || me.style === 'sweep') { for (const k of KEYS) way[k].to(p[k] || 0, glideTime(at(), p) * h); if (up.q !== 1 || up.p < 1) up.to(1, PACE.open * h); stage = 'glide'; return true; }
    if (stage !== 'dim') { stage = 'dim'; for (const k of KEYS) way[k].to(way[k].p + way[k].v * PACE.dim * .4, PACE.dim * h); up.to(0, PACE.dim * h); } return true;
  }
  // Of what is planned, the last thing whose time has come. The lamp leaves early enough to be there a moment before it is heard.
  function due() { let i = 0; while (i + 1 < plan.length && plan[i + 1].due - clock() <= (time(plan[i + 1].pool) + PACE.early) / 1000) i++; if (!plan.length) return false; const q = plan[i], left = q.due == null || !i ? 1e9 : (q.due - clock()) * 1000 - 20; plan = plan.slice(i); return go(q.pool, Math.max(.35, Math.min(1, left / Math.max(1, time(q.pool))))); }
  const me = {
    now, open: -1e9, style: 'hand', get stage() { return stage; }, get to() { return to; }, get pending() { return plan.length > 1; }, get on() { return now.up > .002 || now.room > .002 || now.eye > .002; }, get lit() { return now.up > .002; },
    // pool: where it should be now, or null for no lamp. then: what comes after it, [{ pool, due }], due on the sound clock. open: the line over which the room keeps its light.
    aim(pool, o) { const { open, then = [] } = o ?? {}, line = open ?? -1e9; if (!(pool?.w > 0 && pool.h > 0)) pool = null; /* anything that is not a pool is no lamp, and never a stopped page */ const moved = line !== me.open; me.open = line; plan = [{ pool, due: null }, ...then]; return due() || moved || plan.length > 1; },
    step(dt, still) {
      if (plan.length > 1) due(); const was = JSON.stringify(now);
      if (still) { if (to) place(to); up.set(to ? 1 : 0); stage = 'rest'; Object.assign(now, at(), { up: up.p, room: up.p, eye: up.p, moving: false }); return was !== JSON.stringify(now); }
      let moving = up.go(dt); for (const k of KEYS) if (way[k].go(dt)) moving = true;
      if (stage === 'dim' && !up.c) { stage = 'dark'; dark = PACE.dark; moving = true; } else if (stage === 'dark') { moving = true; dark -= dt; if (dark <= 0) { place(to); stage = 'open'; up.to(1, PACE.open * hurry); } } else if (!moving) stage = 'rest';
      Object.assign(now, at(), { up: Math.max(0, Math.min(1, up.p)) }); const travels = moving;
      // The room goes down a little behind the lamp and comes back slowly. The eye closes quickly on a new light and opens slowly after it.
      const want = to ? 1 : 0; for (const [k, shut, wide] of [['room', 170, 420], ['eye', 90, 520]]) { const d = want - now[k]; if (!d) continue; if (Math.abs(d) < .002) now[k] = want; else now[k] += d * (1 - Math.exp(-dt / (d > 0 ? shut : wide))); moving = true; } now.moving = travels; return moving;
    }
  };
  return me;
}
