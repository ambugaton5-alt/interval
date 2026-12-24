// Compile once, off the audio thread. Keep the recorded-lane calibration of
// band-engine.js (KIT_LANE_GAIN, KIT_LANE_TRIM and playKitHit). The caller
// controls the overall kit trim, compression, polyphony and hat chokes.
const laneGain = {H:.9, O:.85, P:.9, R:.8, B:.8, C:.8};
const metalDb = {H:-3.5, O:-1.5, R:-3, B:-7, C:-9};
const db = d => 10 ** (d / 20);

function index(bank) {
  const lanes = new Map();
  if (!bank || !(bank.pcm instanceof Int16Array) || !Number.isFinite(bank.sr) || bank.sr <= 0)
    throw Error('Expected a decoded stereo kit');
  for (const z of bank.zones) {
    if (!Number.isInteger(z.start) || z.start < 0 || !Number.isInteger(z.len) || z.len <= 3 ||
        2 * (z.start + z.len) > bank.pcm.length || !Number.isFinite(z.v) || z.v < 0)
      throw Error('Invalid recording in ' + bank.id + ' lane ' + z.lane);
    const key = z.lane + (z.accent ? '!' : '') + (z.side ?? '');
    if (!lanes.has(key)) lanes.set(key, []);
    lanes.get(key).push(z);
  }
  return lanes;
}

// Use the same four-point interpolation and end guard as KitVoice. Each
// recording is resampled just once, even if a score uses it many times.
function decode({pcm, sr}, {start, len}, rate) {
  const step = sr / rate;
  const frames = Math.ceil((len - 3) / step);
  function channel(c) {
    const out = new Float32Array(frames);
    for (let i=0; i<frames; i++) {
      const pos = i * step, ip = Math.floor(pos), f = pos - ip;
      const k = (start + ip) * 2 + c;
      const a = pcm[ip ? k-2 : k], b = pcm[k], d = pcm[k+2], e = pcm[k+4];
      const x = .5 * (e-a) + 1.5 * (b-d);
      const y = a - 2.5 * b + 2 * d - .5 * e;
      out[i] = (((x*f + y)*f + .5*(d-a))*f + b) / 32768;
    }
    return out;
  }
  return {left:channel(0), right:channel(1)};
}

function select(lane, v, history) {
  const distance = z => Math.abs(z.v - v);
  const ranked = lane.slice().sort((a,b) => distance(a)-distance(b) || a.v-b.v);
  // Remember a separate history for each lane, articulation and crash side.
  // A third close recording breaks up ABAB repeats without a large touch jump.
  const recent = history.get(lane) ?? [];
  const zone = ranked.find(z => !recent.includes(z) && distance(z) <= distance(ranked[0]) + .06)
    ?? ranked.find(z => z !== recent[0]) ?? ranked[0];
  history.set(lane, [zone, recent[0]]);
  return zone;
}

export function prepareKit(kit, perc, events, rate) {
  if (!Number.isInteger(rate) || rate < 1) throw Error('Invalid kit output rate');
  const main = index(kit), extras = perc ? index(perc) : new Map();
  const history = new Map(), ids = new Map(), samples = [];
  let side = 0;
  const compile = events.map(e => {
    const {p} = e;
    if (e.inst !== 'drums' || e.k !== 'hit' || !Number.isFinite(e.t) ||
        !Number.isFinite(e.v) || e.v < 0 || e.v > 1)
      throw Error('Invalid drum event');
    if (p === 'C') side = e.side ?? (side ^ 1);
    let key = p === 'C' ? 'C' + side : p;
    const borrow = !main.has(key) && !main.has(p) && extras.has(p);
    const source = borrow ? perc : kit;
    const lanes = borrow ? extras : main;
    if (((p === 'H' && e.v > .9) || (p === 'Z' && e.v > .95)) && lanes.has(p + '!'))
      key = p + '!';
    const lane = lanes.get(key) ?? lanes.get(p);
    if (!lane) throw Error('Missing recorded drum lane ' + key + ' for ' + kit.id);
    const v = Math.max(.02, e.v);
    const z = select(lane, v, history);
    if (!ids.has(z)) {
      ids.set(z, samples.length);
      samples.push({...decode(source, z, rate),lane:key,kit:source.id,offset:z.start,layer:z.v});
    }
    const balance = source.id === 'metal' ? db(metalDb[p] ?? 0) : 1;
    const trim = borrow ? db((kit.sref ?? -15.1) - (perc.sref ?? -15.1)) : 1;
    const choice = take => {
      const dynamic = Math.min(2.2, Math.max(.4, (v / Math.max(.02, take.v)) ** 1.35));
      const gain = dynamic * (laneGain[p] ?? 1) * balance * trim;
      if (!Number.isFinite(gain)) throw Error('Invalid gain for drum lane ' + p);
      return {sample:ids.get(take), gain};
    };
    // Offer other takes only from this articulation and side, already
    // resident for this score. Recalculate touch against each recording.
    return () => {
      const near = lane.filter(x=>ids.has(x) && x!==z && Math.abs(v-x.v)<=.073)
        .sort((a,b)=>Math.abs(v-a.v)-Math.abs(v-b.v)).slice(0,2);
      return {...choice(z), alternatives:near.map(choice),
        choke:p === 'H' || p === 'P' || p === 'O' ? 'hat' : null, opens:p === 'O'};
    };
  });
  return {samples, hits:compile.map(f=>f())};
}
