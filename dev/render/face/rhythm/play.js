// Groove owns time, feel and the score. Pass rhythmPlan(doc, pass) straight
// to the band's playPlan callback. Only the standalone preview needs a sampler.
import '../../../../groove.js';
import { clock, heard } from '../sound.js';
import { pulseVoice } from './pulse.js';

const G = globalThis.IntervalGroove;
const has = (h, mark) => h.marks?.includes(mark);
const strings = [40, 45, 50, 55, 59, 64];

// First root in open position, then the nearest chord tone on each string.
// The two examples with harmony ask for open C and G. Songs can supply their
// own grip(hit) returning [{s, n}, ...] from thick to thin.
function openGrip(h) {
  const root = has(h, 'chord:G') ? 7 : 0;
  const triad = [0, 4, 7].map(i => (root + i) % 12), grip = [];
  strings.forEach((open, s) => {
    for (let n = open; n <= open + 3; ++n) {
      if (grip.length ? triad.includes(n % 12) : n % 12 === root) {
        grip.push({ s, n });
        break;
      }
    }
  });
  return grip;
}

function stroke(doc, plan, lane, h, i, grip) {
  const step = 1 / (doc.lanes[h.lane].div || 1);
  let end = h.beat + step, j = i + 1;
  while (j < lane.length && lane[j].beat <= end + 1e-7 && lane[j].miss &&
         (has(lane[j], 'tie') || has(lane[j], 'hold'))) {
    end = lane[j++].beat + step;
  }
  // Swing the release as well as the attack. A rest ends the sound.
  const [release] = G.timeHits(doc, [{ ...h, beat: end }], { bpm: plan.bpm });
  const t = Math.max(0, h.t), chuck = has(h, 'chuck'), palm = has(h, 'palm');
  const stop = Math.min(release.t, lane[j]?.t ?? Infinity, plan.length, t + (chuck ? .064 : palm ? .11 : Infinity));
  const notes = [...grip(h)];
  if (h.dir === 'up') notes.reverse();
  notes.forEach(({ s, n }, k) => {
    const at = t + k * Math.min(.006, (stop - t) / (2 * notes.length));
    plan.events.push(
      { t: at, inst: 'gtr', k: 'pluck', s, n, v: h.v, mute: chuck ? 1 : palm ? .7 : 0, duration: stop - at },
      { t: stop, inst: 'gtr', k: 'damp', s, t0: at, fast: true }
    );
  });
}

export function rhythmPlan(score, pass = 0, grip = openGrip) {
  const doc = G.serialize(score); // Groove caches parsed fractions on hits
  const p = G.plan(doc, { pass });
  p.pass = pass;
  // Only pulse rows change drums within a lane. Their attacks map one to
  // one in time order, including simultaneous kick and click.
  if (doc.src?.kind === 'pulse') {
    const drums = p.events.filter(e => e.inst === 'drums');
    const hits = p.hits.filter(h => !h.miss && h.voice.startsWith('drums.')).sort((a,b) => a.t - b.t);
    hits.forEach((h, i) => {
      h.voice = pulseVoice(doc, h);
      drums[i].p = h.voice.slice(6);
    });
  }
  doc.lanes.forEach((row, index) => {
    if (row.voice !== 'strum') return;
    const lane = p.hits.filter(h => h.lane === index);
    lane.forEach((h, i) => { if (!h.miss) stroke(doc, p, lane, h, i, grip); });
  });
  p.events.sort((a, b) => a.t - b.t || (b.k === 'damp') - (a.k === 'damp'));

  // Preserve the score coordinates in p.hits. Trim only transport time,
  // and only if no other part already plays before the pickup.
  const first = p.hits.find(h => !h.miss);
  const skip = first && has(first, 'pickup') ? Math.max(0, first.t) : 0;
  p.startBeat = skip / p.secPerBeat;
  if (skip > 0) {
    p.length -= skip;
    for (const e of p.events) { e.t = Math.max(0, e.t - skip); if (e.t0 != null) e.t0 -= skip; }
    for (const m of p.marks) m.t = Math.max(0, m.t - skip);
  }
  return p;
}

function mark(frame, plan, sec) {
  frame((plan.startBeat || 0) + Math.max(0, sec) / plan.secPerBeat, plan, plan.pass);
}

// For integration with IntervalBand.playPlan. Return the unsubscribe function.
export function follow(band, frame) {
  let id;
  function paint() {
    const p = band.clock.position();
    if (p?.arr && !p.inCountIn && p.arr.pass != null) mark(frame, p.arr, p.sec);
    id = requestAnimationFrame(paint);
  }
  paint();
  return () => cancelAnimationFrame(id);
}

// Standalone preview only. Read the same recorded samples as the app and
// schedule them on Face's audio clock. A timer just keeps its queue filled.
const assets = new Map();
function load(path) {
  if (!assets.has(path)) {
    const data = fetch(globalThis.stage ? path : '/' + path).then(async r => {
      if (!r.ok) throw Error('Recording unavailable');
      return path.endsWith('.json') ? r.json() : clock().decodeAudioData(await r.arrayBuffer());
    });
    assets.set(path, data);
    data.catch(() => assets.delete(path));
  }
  return assets.get(path);
}

const bank = e => e.inst === 'gtr' ? (e.mute === 1 ? 'inst/strokes' : 'inst/acoustic') : e.inst === 'click' ? 'kits/click' :
  ['Q', 'Y', 'Z'].includes(e.p) ? 'kits/perc' : 'kits/tight';

async function prepare(doc) {
  // Include voices that first sound on a later pass (chance and conditions).
  const banks = new Set();
  for (const lane of doc.lanes) {
    if (lane.voice === 'strum') {
      if (lane.hits.some(h => has(h, 'chuck'))) banks.add('inst/strokes');
      if (lane.hits.some(h => !h.miss && !has(h, 'chuck')) || doc.rules?.length) banks.add('inst/acoustic');
    } else banks.add(bank(lane.voice === 'click' ? { inst: 'click' } : { p: lane.voice.slice(6) }));
  }
  const active = new Map();
  await Promise.all([...banks].map(async path => {
    const meta = await load(path + '.json');
    const files = meta.parts?.map(p => 'inst/' + p.file) ?? [path + '.mp3'];
    const samples = await Promise.all(files.map(load));
    active.set(path, { meta, samples });
  }));
  return active;
}

function sound(active, bus, e, t) {
  const ctx = clock(), { meta, samples } = active.get(bank(e));
  const guitar = e.inst === 'gtr', lane = e.inst === 'click' ? 'W' : e.p === 'L' ? 'S' : e.p;
  // Pick noise alone on dead strings. A palm mute still has a pitch.
  const chuck = guitar && e.mute === 1;
  const fits = meta.zones.filter(z => chuck ? z.id === 'bridge-pick-' + e.s : guitar
    ? z.str === e.s && z.vlo <= .7 && z.vhi > .7
    : z.lane === lane && !!z.accent === !!e.accent);
  const diff = z => guitar ? Math.abs(e.n - z.root) : Math.abs(e.v - z.v);
  const z = fits.reduce((a, b) => diff(a) <= diff(b) ? a : b);
  const src = ctx.createBufferSource(), level = ctx.createGain();
  src.buffer = samples[z.part || 0];
  src.playbackRate.value = guitar && !chuck ? 2 ** ((e.n - z.root) / 12 + (z.tune || 0) / 1200) : 1;
  const amplitude = chuck ? 5 * e.v : guitar ? .16 * e.v : .45 * e.v / z.v * ('XRBHP'.includes(lane) ? 1.8 : 1);
  level.gain.setValueAtTime(amplitude, t);
  const span = Math.min(e.duration ?? Infinity, z.len / meta.sr / src.playbackRate.value);
  if (guitar) {
    const tail = Math.min(.026, span / 2);
    level.gain.setValueAtTime(amplitude, t + span - tail);
    level.gain.linearRampToValueAtTime(0, t + span);
  }
  src.connect(level).connect(bus);
  src.start(t, z.start / meta.sr, z.len / meta.sr);
  if (guitar) src.stop(t + span);
  return src;
}

// out is where the sound goes. A page with a desk of its own passes that, so its volume and Mute hold here too.
export function createPlayer(frame, out = () => clock().destination) {
  let generation = 0, timer, animation, bus;
  const sources = new Set();
  function stop() {
    ++generation;
    clearInterval(timer);
    cancelAnimationFrame(animation);
    if (bus) {
      const now = clock().currentTime;
      bus.gain.setTargetAtTime(0, now, .004);
      for (const src of sources) src.stop(now + .025);
      sources.clear();
      bus = null;
    }
  }
  async function play(score) {
    stop();
    const mine = generation, doc = G.serialize(score), ctx = clock();
    const [active] = await Promise.all([prepare(doc), ctx.resume()]);
    if (mine !== generation) return;
    bus = ctx.createGain();
    bus.connect(out() ?? ctx.destination);
    let start = ctx.currentTime + .06, pass = 0;
    const plans = [];
    function queue() {
      while (start < ctx.currentTime + .35) {
        const p = rhythmPlan(doc, pass++);
        plans.push({ start, p });
        // When the PC wakes, skip missed attacks instead of playing a burst.
        for (const e of p.events) if (e.k !== 'damp' && start + e.t >= ctx.currentTime) {
          const src = sound(active, bus, e, start + e.t);
          sources.add(src);
          src.onended = () => sources.delete(src);
        }
        start += p.length;
      }
    }
    function paint() {
      const now = heard();
      while (plans.length > 1 && now >= plans[1].start) plans.shift();
      if (now >= plans[0].start) mark(frame, plans[0].p, now - plans[0].start);
      animation = requestAnimationFrame(paint);
    }
    queue();
    timer = setInterval(queue, 70);
    paint();
  }
  return { play, stop };
}
