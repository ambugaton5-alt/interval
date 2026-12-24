// Offline note compiler. A note owns its end frame, independent of the
// sample voice that eventually plays it. No mutable slot survives reuse.
export function planNotes(events, role, frames, rate, select) {
  const notes = [], active = new Map(), down = new Map();
  let last = -1;
  const bass = role === 'bass';
  if (!bass && role !== 'gtr') throw Error('Unknown player');
  function end(slot, frame, release) {
    const note = active.get(slot);
    if (!note) return;
    note.end = frame;
    note.release = Math.max(1, Math.round(rate * release / 1000));
    active.delete(slot);
  }
  for (const e of events) {
    if (e.inst !== role) continue;
    const frame = Math.round(e.t * rate);
    if (!Number.isSafeInteger(frame) || frame < 0 || frame < last || frame >= frames)
      throw Error('Event outside ordered loop');
    last = frame;
    const slot = bass ? 0 : e.str ?? e.s;
    if (bass && e.k === 'off') {
      // Matching note-offs are FIFO. A passing note can end after the next
      // downbeat, including when both attacks have the same pitch.
      const released = down.get(e.n)?.shift();
      if (e.n === -1) down.clear();
      if (e.n === -1 || released === active.get(slot)) end(slot, frame, 64);
      continue;
    }
    if (!bass && e.k === 'damp') {
      if (slot === -1 || slot == null) {
        for (const s of active.keys()) end(s, frame, e.relMs ?? 65);
      } else end(slot, frame, e.relMs ?? (e.fast ? 32 : 95));
      continue;
    }
    if (e.k !== (bass ? 'on' : 'pluck')) throw Error('Unhandled gesture ' + e.k);
    if (!(e.v > 0 && e.v <= 1) || !Number.isInteger(e.n)) throw Error('Invalid touch or pitch');
    const hit = select(e);
    if (!hit.ok) throw Error(role + ' ' + e.n + ' at ' + e.t + 's: ' + hit.reason);
    const ghost = e.art === 'ghost';
    end(slot, frame, bass ? 19 : 12);
    const note = {id:notes.length, frame, slot, n:e.n, v:e.v, ghost,
      articulation:hit.articulation, takes:hit.takes, zone:hit.zone};
    notes.push(note);
    active.set(slot, note);
    if (bass) {
      if (!down.has(e.n)) down.set(e.n, []);
      down.get(e.n).push(note);
    }
  }
  // Continue across the seam until the next contact on that string.
  for (const slot of active.keys()) {
    const first = events.find(e => e.inst === role && (bass ? e.k === 'on' :
      [slot,-1].includes(e.str ?? e.s) && ['pluck','damp'].includes(e.k)));
    end(slot, frames + Math.round((first?.t ?? 0)*rate), bass ? 24 : 18);
  }
  if (!notes.length) throw Error('Empty part ' + role);
  return notes;
}

export function fingerBass(bank, seed = 21) {
  const previous = new Map();
  return e => {
    if (e.art && !['ghost','pluck'].includes(e.art)) return {ok:false, reason:'unsupported bass articulation'};
    const choices = bank.zones.filter(z => z.root === e.n && e.v >= z.vlo && e.v < z.vhi);
    if (!choices.length) return {ok:false, reason:'missing pitch or layer'};
    const key = e.n + '/' + choices[0].vlo;
    const index = previous.get(key) ?? (seed + 13 * e.n) % choices.length;
    previous.set(key, (index + 1) % choices.length);
    return {ok:true, zone:choices[index], takes:choices.length,
      articulation:e.art === 'ghost' ? 'ghost' : 'finger'};
  };
}

// Bound note-to-note level scatter while leaving the attack, crest and decay
// intact. Cache once for the recording, ahead of the rendering loop.
function bodyLevel(bank, z) {
  let power = 0;
  const n = Math.min(z.len, Math.round(bank.sr * .145));
  for (let i = 0; i < n; i++) power += (bank.pcm[z.start + i] / 32768) ** 2;
  if (!(power > 1e-9)) throw Error('Missing attack at ' + z.start);
  return Math.sqrt(power / n);
}

export function preparePart(bank, notes, frames, sr) {
  if (bank.ch !== 1 || !bank.pcm || !bank.sr) throw Error('Expected decoded mono recordings');
  if (!Number.isSafeInteger(frames) || frames < 1 || ![48000,44100].includes(sr)) throw Error('Invalid clock');
  const pcm = bank.pcm, levels = new Map();
  for (const {zone:z} of notes) {
    if (!Number.isInteger(z.start) || z.start < 0 || !Number.isInteger(z.len) || z.len < 8 || z.start + z.len > pcm.length)
      throw Error('Zone extends beyond decoded recording');
    if (!levels.has(z.start)) levels.set(z.start, bodyLevel(bank,z));
  }
  let last = -1;
  const commands = notes.map(({zone:z, n, frame, end, release, v, ghost, articulation}) => {
    if (z.root !== n) throw Error('Expected native pitch');
    if (!Number.isInteger(frame) || frame < 0 || frame < last || frame >= frames ||
        !Number.isInteger(end) || end < frame || !Number.isInteger(release) || release <= 0)
      throw Error('Invalid note timing');
    last = frame;
    const step = bank.sr / sr * 2 ** ((z.tune || 0) / 1200);
    const length = Math.floor((z.len - 3) / step);
    const held = Math.min(end - frame, ghost ? Math.round(.026 * sr) : length);
    const tail = Math.min(release, ghost ? Math.round(.036 * sr) : length);
    const count = Math.min(length, held + tail);
    // Independently recorded bass layers carry the timbre. Calibrate their
    // body before applying one continuous touch curve, including quiet ghosts.
    const target = .115 * v ** 1.17 * (ghost ? .69 : 1);
    const gain = Math.min(8, target / levels.get(z.start)) / 32768;
    const fade = Math.round(.001 * sr), natural = Math.round(.024 * sr);
    const cutoff = ghost ? 1150 : articulation === 'finger' ? 2800 + 5600*v : 2600 + 10000*v*v;
    const a = 1 - Math.exp(-2*Math.PI*cutoff/sr);
    if (!(count>0 && frame+count<=2*frames) || !Number.isFinite(gain+a+step))
      throw Error('Unsupported note length or gain');
    return {frame,start:z.start,step,length,held,tail,count,gain,fade,natural,a};
  });
  return {pcm,commands,frames};
}

// Two reusable passes let the previous tails ring into the new downbeat.
// Each attack has its own cursor. Rendering allocates no arrays or voices.
function pass({commands,pcm}) {
  const active = new Int32Array(commands.length);
  const low = new Float64Array(commands.length);
  let next=0, live=0;
  function add(out, offset, at, size) {
    const stop = at+size;
    while (next < commands.length && commands[next].frame < stop) {
      low[next] = 0;
      active[live++] = next++;
    }
    let retained = 0;
    for (let voice=0; voice<live; voice++) {
      const id = active[voice];
      const {frame,start,step,length,held,tail,count,gain,fade,natural,a} = commands[id];
      let y = low[id];
      const end = Math.min(count,stop-frame);
      for (let i=Math.max(0,at-frame); i<end; i++) {
        const pos = step*i, k = Math.floor(pos), j = start+k, t = pos-k;
        const x0 = pcm[k ? j-1 : j], x1 = pcm[j], x2 = pcm[j+1], x3 = pcm[j+2];
        const x = x1 + .5*t*(x2-x0 + t*(2*x0-5*x1+4*x2-x3 + t*(3*(x1-x2)+x3-x0)));
        y += a*(x-y);
        const env = Math.min(1,i/fade,(length-i)/natural) *
          (i < held ? 1 : .5 + .5*Math.cos(Math.PI*(i-held)/tail));
        out[offset+frame+i-at] += y * gain * env;
      }
      low[id]=y;
      if (end<count) active[retained++]=id;
    }
    live=retained;
  }
  return {add,reset(){next=live=0;}};
}

export function createReader(plan) {
  const {frames}=plan;
  const lanes=[pass(plan),pass(plan)];
  let at=0, lane=0, warm=false;
  return {
    reset() {
      at=lane=0;
      warm=false;
      lanes[0].reset();
      lanes[1].reset();
    },
    read(out) {
      out.fill(0);
      for (let offset=0;offset<out.length;) {
        const n=Math.min(frames-at,out.length-offset);
        lanes[lane].add(out,offset,at,n);
        if (warm) lanes[lane^1].add(out,offset,at+frames,n);
        offset+=n;
        at+=n;
        if (at===frames) {
          at=0;
          warm=true;
          lane^=1;
          lanes[lane].reset();
        }
      }
    }
  };
}

// Process two periods and keep the second, so filter and detector history
// continue through the downbeat. One clean low band, parallel midrange drive.
export function bassChannel(dry, sr) {
  const out = new Float32Array(dry.length);
  const pole = hz => 1 - Math.exp(-2*Math.PI*hz/sr);
  const sub = pole(28), split = pole(165), top = pole(3900);
  const attack = 1 - Math.exp(-1/(sr*.016)), recovery = 1 - Math.exp(-1/(sr*.13));
  let dc=0, low=0, edge=0, power=0;
  for (let i=0; i<2*dry.length; i++) {
    const j = i % dry.length;
    dc += sub*(dry[j]-dc);
    const x = dry[j]-dc;
    low += split*(x-low);
    const mids = x-low;
    edge += top*(Math.tanh(6*mids)/6-edge);
    const y = low + .66*mids + .68*edge;
    power += (y*y-power)*(y*y>power ? attack : recovery);
    out[j] = y / Math.pow(1+power/.008, .25);
  }
  return out;
}
