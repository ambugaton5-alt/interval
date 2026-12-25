// The film curve of show.wgsl, number for number, for whoever has to know what a light will look like without a graphics card: the plain neck, and the tests that measure how well things can be read outside the pool. film() there and film() here must stay the same; tools/lamp.cjs compares them.
const PK = 2.5, HOT = .65, KNEE = .58, NEEDA = .62, NEEDB = .86, VIVID = .7, dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], sat = v => Math.min(1, Math.max(0, v)), mix = (a, b, t) => a + (b - a) * t, smooth = (a, b, v) => { const t = sat((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const curve = x => { const k = .556; return x < .444 * PK ? mix(.538 * (Math.max(x, 0) / .538) ** 1.28, x, smooth(0, .538, x)) : PK * .444 + PK * k - PK * k * Math.exp(.444 / k) * Math.exp(-x / (k * PK)); };
const pq = v => { const y = (Math.max(v, 0) / 100) ** .1593017578125; return ((.8359375 + 18.8515625 * y) / (1 + 18.6875 * y)) ** 78.84375; }, unpq = v => { const y = Math.max(v, 0) ** (1 / 78.84375); return 100 * (Math.max(y - .8359375, 0) / (18.8515625 - 18.6875 * y)) ** (1 / .1593017578125); };
const toI = c => { const l = [[1688, 2146, 262], [683, 2951, 462], [99, 309, 3688]].map(r => pq(dot(c, r) / 4096)); return [.5 * l[0] + .5 * l[1], dot(l, [6610, -13613, 7003]) / 4096, dot(l, [17933, -17390, -543]) / 4096]; };
const fromI = c => { const l = [c[0] + .00860904 * c[1] + .11103 * c[2], c[0] - .00860904 * c[1] - .11103 * c[2], c[0] + .560031 * c[1] - .320627 * c[2]].map(unpq); return [[3.43661, -2.50645, .0698454], [-.79133, 1.9836, -.192271], [-.0259499, -.0989137, 1.12486]].map(r => Math.max(0, dot(l, r))); };
function fit(c0) {
  const y = Math.max(dot(c0, [.2126, .7152, .0722]), 0), lo = Math.min(...c0), c = lo < 0 ? c0.map(v => mix(y, v, y / Math.max(y - lo, 1e-5))) : c0, hi = Math.max(...c), rich = 1 - Math.min(...c) / Math.max(hi, 1e-5), k = mix(.98, KNEE, smooth(.45, .85, rich)); if (hi <= k) return c;
  const to = 1 - (1 - k) * Math.exp(-(hi - k) / (1 - k)), has = y * to / hi, round = y < NEEDA ? y : NEEDA + (NEEDB - NEEDA) * (1 - Math.exp(-(y - NEEDA) / (NEEDB - NEEDA))), e = (1 - smooth(.62, .74, rich)) * (round - has), lack = .5 * (e + Math.sqrt(e * e + .0004)) * smooth(k, k + .05, hi), t = sat(lack / Math.max(to - has, 1e-4)); return c.map(v => sat(mix(v * to / hi, to, t)));
}
export function film(c7, night) {
  const c709 = c7.map((v, i) => v * (night ? 1 : [.972, 1.002, 1.075][i])), c = [[.627404, .329283, .043313], [.069097, .919540, .011362], [.016391, .088013, .895595]].map(r => Math.max(0, dot(c709, r)) * 2.5), u = toI(c), s = c.map(curve), top = toI([PK, PK, PK])[0], k = mix(1 - smooth(.98, 1.16, u[0] / top), 1, VIVID), q = fromI([toI(s)[0], u[1] * k, u[2] * k]), o = s.map((v, i) => Math.min(mix(v, q[i], HOT), PK) / PK);
  return fit([[1.660491, -.587641, -.072850], [-.124550, 1.132900, -.008349], [-.018151, -.100579, 1.118730]].map(r => dot(o, r)));
}
export const EXPOSE = { night: 1.12, day: .98 };      // the same two stand in LOOK in face.js
export const lum = c => dot(c, [.2126, .7152, .0722]), contrast = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + .05) / (y + .05); };
