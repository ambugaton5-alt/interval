// Sample banks for the Ensemble stage. The same packing runs in Node (decoded
// cache) and in the browser (decodeAudioData), so live and export share PCM.
export const SR = 48000;

const clamp = (x, a, b) => (x < a ? a : x > b ? b : x);

// Every bank opens with a one-sample mark. Codecs shift it by a few hundred
// samples. Put it back where the zone table expects it.
export function align(ch, mark, srcSr) {
  if (!mark) return ch;
  const want = Math.round(mark * SR / srcSr);
  let pk = 0, at = want;
  for (let i = Math.max(0, want - 3200), hi = Math.min(ch.length, want + 3200); i < hi; i++) {
    const a = Math.abs(ch[i]);
    if (a > pk) { pk = a; at = i; }
  }
  const d = at - want;
  if (pk < 0.08 || !d) return ch;
  if (d > 0) return ch.subarray(d);
  const out = new Float32Array(ch.length - d);
  out.set(ch, -d);
  return out;
}

// Trim each zone to its attack, bound its length, measure its early level and
// store 16-bit PCM. A voice then asks for a level instead of a file gain.
export function pack(meta, parts, { name = meta.name, maxSec = 4, keep = null, drums = false } = {}) {
  const src = meta.sr || 44100, r = SR / src;
  const zones = [];
  let total = 0;
  for (const z of meta.zones || []) {
    if (keep && !keep(z)) continue;
    const p = parts[z.part || 0];
    if (!p) continue;
    const L = p.L, R = p.R || null;
    const room = R ? Math.min(L.length, R.length) : L.length; // the two sides are not always cut to the same length
    let start = Math.round(z.start * r);
    let len = Math.min(Math.max(64, Math.round(z.len * r)), room - start); if (!(len >= 64)) continue;
    const scan = Math.min(len, Math.round((drums ? 0.14 : z.kind ? 0.03 : 0.08) * SR));
    let pk = 0;
    const lvl = i => R ? Math.max(Math.abs(L[start + i]), Math.abs(R[start + i])) : Math.abs(L[start + i]);
    for (let i = 0; i < scan; i++) { const a = lvl(i); if (a > pk) pk = a; }
    if (pk > 1e-4 && !z.kind) {
      const thr = pk * (z.lane === 'P' ? 0.16 : drums ? 0.06 : R ? 0.10 : 0.06);
      let on = 0;
      while (on < scan && lvl(on) < thr) on++;
      const pre = z.lane === 'P' ? 48 : drums ? 14 : 24;
      const trim = Math.max(0, on - pre);
      start += trim; len -= trim;
    }
    len = Math.min(len, Math.round((z.lane && 'RBCO'.includes(z.lane) ? 6 : maxSec) * SR));
    let sum = 0, top = 0;
    const m = Math.min(len, Math.round((drums ? 0.10 : 0.12) * SR));
    for (let i = 0; i < m; i++) {
      const l = L[start + i], q = R ? R[start + i] : l;
      sum += 0.5 * (l * l + q * q);
      top = Math.max(top, Math.abs(l), Math.abs(q));
    }
    zones.push({ ...z, src: start, part: z.part || 0, len, off: total, rms: Math.max(1e-5, Math.sqrt(sum / m)), pk: Math.max(1e-4, top) });
    total += len + 8;
  }
  const L = new Int16Array(total);
  const stereo = !!parts.find(p => p && p.R);
  const R = stereo ? new Int16Array(total) : null;
  for (const z of zones) {
    const p = parts[z.part];
    let mx = 1e-6;
    for (let i = 0; i < z.len; i++) {
      mx = Math.max(mx, Math.abs(p.L[z.src + i]), p.R ? Math.abs(p.R[z.src + i]) : 0);
    }
    const g = 32000 / mx;
    const fade = Math.min(z.len >> 2, 1200);
    for (let i = 0; i < z.len; i++) {
      const f = i > z.len - fade ? (z.len - i) / fade : 1;
      L[z.off + i] = Math.round(p.L[z.src + i] * g * f);
      if (R) R[z.off + i] = Math.round((p.R ? p.R[z.src + i] : p.L[z.src + i]) * g * f);
    }
    z.q = 1 / g;          // Int16 back to the source level
    delete z.src; delete z.part; delete z.start;
  }
  return { name, stereo, L, R, zones, license: meta.license, attribution: meta.attribution };
}

// Index zones once. Lookups happen on the audio thread.
export function index(bank) {
  const by = new Map();
  const put = (k, z) => { const a = by.get(k); if (a) a.push(z); else by.set(k, [z]); };
  for (const z of bank.zones) {
    if (z.lane) put(z.lane, z);
    else if (z.str != null && z.fret != null) put((z.kind || (z.pm ? 'pm' : 'open')) + z.str + ':' + z.fret + (z.kind === 'run' ? ':' + z.dir : ''), z);
    else for (let m = Math.max(0, z.lo ?? z.root); m <= Math.min(127, z.hi ?? z.root); m++) {
      put((z.art || (z.pm ? 'pm' : '')) + m + (z.str != null ? 's' + z.str : ''), z);
    }
  }
  bank.by = by;
  bank.rr = new Map();
  return bank;
}

// Velocity layer first, then a round robin inside it. Deterministic, so the
// same events always choose the same takes.
export function choose(bank, key, vel) {
  const list = bank.by.get(key);
  if (!list) return null;
  let best = 1e9;
  for (const z of list) {
    const d = z.vlo != null && z.vhi != null
      ? (vel >= z.vlo && vel < z.vhi ? 0 : Math.min(Math.abs(vel - z.vlo), Math.abs(vel - z.vhi)))
      : Math.abs((z.v ?? 0.7) - vel);
    if (d < best) best = d;
  }
  let n = 0;
  const ok = [];
  for (const z of list) {
    const d = z.vlo != null && z.vhi != null
      ? (vel >= z.vlo && vel < z.vhi ? 0 : Math.min(Math.abs(vel - z.vlo), Math.abs(vel - z.vhi)))
      : Math.abs((z.v ?? 0.7) - vel);
    if (d <= best + (z.lane ? 0.09 : 1e-6)) { ok.push(z); n++; }
  }
  const at = bank.rr.get(key) ?? bank.turn ?? 0; // two players with the same recordings start on different takes
  bank.rr.set(key, at + 1);
  return ok[at % n];
}

// Which banks each instrument needs. Load only what the band uses.
/** The most of each amp that any style plays through at once. */
export const AMPS = { 'riffsmith-clean': 3, 'volum-2203': 4, 'volum-slo': 2, 'volum-herbert': 2 };
export const BANKS = {
  finger: { file: 'inst/bass-hd', maxSec: 3.2, keep: z => z.root >= 23 && z.root <= 62 },
  pickbass: { file: 'inst/pick-hd', maxSec: 2.4 },
  lowpick: { file: 'inst/lowpick', maxSec: 2.4 },
  upright: { file: 'inst/upright-hd', maxSec: 3.2 },
  lead: { file: 'inst/lead', maxSec: 3.5 },
  takes: { file: 'inst/lead-takes', maxSec: 2.6 },
  chug: { file: 'inst/chug', maxSec: 1.6, keep: z => z.pm },
  lowgtr: { file: 'inst/lowgtr', maxSec: 1.5 },
  electric: { file: 'inst/electric-hd', maxSec: 4.5 },
  acoustic: { file: 'inst/acoustic-hd', maxSec: 4 },
  nylon: { file: 'inst/nylon-hd', maxSec: 4 },
  piano: { file: 'inst/piano-hd', maxSec: 5.2, keep: z => z.root >= 33 && z.root <= 100 },
  ep: { file: 'inst/ep-hd', maxSec: 6 },
  strings: { file: 'inst/strings', maxSec: 2.3 },
  sax: { file: 'inst/sax', maxSec: 3 },
  uke: { file: 'inst/uke', maxSec: 3 },
};
for (const k of ['punch', 'rock', 'tight', 'drs', 'vintage', 'virtuosity', 'jazz', 'metal', 'lofi', 'perc']) {
  BANKS['kit:' + k] = { file: 'kits/' + k, drums: true, maxSec: 2.2 };
}
// The same instruments with fewer recordings each, for phones. The notes don’t change.
for (const [k, trim] of Object.entries({ finger: 0, piano: 0, ep: 0, electric: 0, acoustic: 0, nylon: 0 })) BANKS[k].small = { ...BANKS[k], file: BANKS[k].file.replace('-hd', ''), trim };
for (const k of ['808', '909', '80s', 'chip', 'hand']) BANKS['kit:m' + k] = { made: k, drums: true };
