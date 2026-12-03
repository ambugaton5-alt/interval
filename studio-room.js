/* Interval · quality v5 (1 Dec 2026): recorded rooms for Studio sound (Settings › Quality › Sound = Studio).

   The band's room and hall are the band engine's own reverb, an 8-line feedback delay network (blocks/08-iv-band-engine.js,
   Fdn). In Studio sound they are real places instead, measured with a Soundfield microphone and published by the OpenAIR
   library (Audiolab, University of York, CC BY 4.0):

     room  The Dixon Studio Theatre, University of York (Ben Lavin, Darren Robinson, Ya-Hsin Chou), about 1.1 s
     hall  The Jack Lyons Concert Hall, University of York (Alex Duffell, Aishwarya Sridhar, Zhong Li), about 2 s

   dev/tools/make_rooms.py.txt turns each into rooms/<type>.wav: four channels for a "true stereo" convolution (left in
   to left and right out, right in to left and right out), the two inputs heard from two different seats, the direct
   sound taken out (the dry band is the direct sound), the engine's own send filters applied, the measurement noise
   faded off. The plate stays the engine's: a plate is a machine, and the engine's is a good one.

   The graph, live and in a saved song alike:

     band engine output 3 (the room send) -> ConvolverNode -> one block of delay -> band engine input 2

   so the room returns into the mix where the engine's own room would (before the bus compressor, tone and limiter).
   The room amount shortens or lengthens the recording's decay (an exponential envelope; no more than 15% longer than
   the room is, past which the measurement's noise would show), and rooms/rooms.json holds, per amount, the gain that
   makes it as loud as the engine's room at that amount (K-weighted energy, the loudness measure; tests/rooms_level.py).
   A new amount gets a new convolver and the old one rings out, so moving the slider never cuts a tail.

   Loaded only in Studio sound (blocks/09-iv-band.js, roomHook), so it costs Standard nothing. Anything that fails
   (no ConvolverNode, a file that will not load, another sample rate) leaves the engine's room playing. */

const BASE = 'rooms/';
const TYPES = ['room', 'hall'];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/** The decay target for an amount: the type's span, the room's own length inside it (spec.t60 from the build). */
export function target(spec, amount) {
  const a = clamp(+amount || 0, 0, 1);
  return spec.t60[0] + (spec.t60[1] - spec.t60[0]) * a;
}

/** The gain (dB) for an amount: rooms.json's table, linear between its points. */
export function gainDb(spec, amount) {
  const g = spec.gains || [0], a = clamp(+amount || 0, 0, 1) * (g.length - 1), i = Math.min(g.length - 2, Math.floor(a));
  return g.length < 2 ? g[0] || 0 : g[i] + (g[i + 1] - g[i]) * (a - i);
}

/** The impulse for an amount: `ch` the recording's four channels at `sr`, shaped to the amount's decay and gain.
 *  Pure, so the build (Node) and the page shape it the same way. Returns { ch: Float32Array[4], n, t60, gain }. */
export function shape(ch, sr, spec, amount) {
  const T = target(spec, amount), k = 6.907755 * (1 / T - 1 / spec.native); // > 0 shortens, < 0 lengthens
  const full = ch[0].length;
  // shorter than the room: stop where the envelope has taken the tail 70 dB down (it was most of the way there)
  const n = k > 0 ? Math.min(full, Math.ceil((Math.log(10 ** 3.5) / k + 0.05) * sr), Math.ceil((T * 1.25 + 0.08) * sr)) : full;
  const gain = Math.pow(10, gainDb(spec, amount) / 20), fade = Math.min(n, Math.round(0.03 * sr));
  const out = ch.map(() => new Float32Array(n));
  const step = Math.exp(-k / sr);
  for (let c = 0; c < ch.length; c++) {
    const src = ch[c], dst = out[c];
    let e = gain;
    for (let i = 0; i < n; i++) { dst[i] = src[i] * e; e *= step; }
    if (n < full) for (let i = 0; i < fade; i++) dst[n - 1 - i] *= i / fade;
  }
  return { ch: out, n, t60: T, gain };
}

// ---------------------------------------------------------------- live

let tr = null, node = null, ctx = null, specs = null, sum = null, delay = null, conv = null, cur = null;
let want = { type: 'room', amount: 0.35 }, timer = 0, lastSet = 0, gen = 0;
const raw = new Map(); // type -> Promise<{ ch, sr }>

function loadSpecs() {
  if (!specs) {
    specs = fetch(new URL(BASE + 'rooms.json', document.baseURI).href).then((r) => { if (!r.ok) throw new Error('rooms ' + r.status); return r.json(); });
    specs.catch(() => { specs = null; });
  }
  return specs;
}
function loadRaw(c, type) {
  const key = type + '@' + c.sampleRate;
  if (!raw.has(key)) {
    const p = (async () => {
      const S = await loadSpecs(), spec = S[type];
      const bytes = await fetch(new URL(BASE + spec.file, document.baseURI).href).then((r) => { if (!r.ok) throw new Error(spec.file + ' ' + r.status); return r.arrayBuffer(); });
      const b = await new Promise((res, rej) => { const q = c.decodeAudioData(bytes, res, rej); if (q && q.then) q.then(res, rej); });
      if (b.numberOfChannels !== 4) throw new Error(spec.file + ': ' + b.numberOfChannels + ' channels');
      return { ch: [0, 1, 2, 3].map((i) => b.getChannelData(i).slice()), sr: b.sampleRate, spec };
    })();
    raw.set(key, p); p.then((R) => { p.done = R; }, () => raw.delete(key));
  }
  return raw.get(key);
}
/** A ConvolverNode holding the room for an amount, on context `c` (normalisation off: the gain is the table's). */
function makeConv(c, R, amount) {
  const s = shape(R.ch, R.sr, R.spec, amount), b = c.createBuffer(4, s.n, R.sr);
  for (let i = 0; i < 4; i++) b.copyToChannel ? b.copyToChannel(s.ch[i], i) : b.getChannelData(i).set(s.ch[i]);
  const cv = c.createConvolver(); cv.normalize = false; cv.buffer = b;
  return cv;
}
const send = (types) => { if (tr) tr.post({ type: 'config', extRev: types }); };

function teardown() {
  clearTimeout(timer); timer = 0; gen++;
  for (const x of [conv, sum, delay]) { try { x && x.disconnect(); } catch (e) {} }
  try { if (node && conv) node.disconnect(conv); } catch (e) {}
  conv = sum = delay = null; cur = null;
}

/** Put the room for (type, amount) in the graph; the convolver it replaces rings out. */
async function apply() {
  if (!node || !TYPES.includes(want.type)) return;
  const my = ++gen, w = { ...want };
  let R;
  try { R = await loadRaw(ctx, w.type); } catch (e) { warn(e); return; }
  if (my !== gen || !node) return;
  if (R.sr !== ctx.sampleRate) return; // decodeAudioData decodes at the context's rate; anything else stays the engine's
  if (cur && cur.type === w.type && Math.abs(cur.amount - w.amount) < 0.005) { send([w.type]); return; }
  if (!sum) {
    sum = ctx.createGain(); delay = ctx.createDelay(0.05);
    delay.delayTime.value = 128 / ctx.sampleRate; // a cycle in the graph needs one block of delay
    sum.connect(delay); delay.connect(node, 0, 1);
  }
  const cv = makeConv(ctx, R, w.amount), old = conv;
  node.connect(cv, 2); cv.connect(sum);
  if (old) {
    try { node.disconnect(old); } catch (e) {}
    const ring = (old.buffer ? old.buffer.duration : 4) + 0.3;
    setTimeout(() => { try { old.disconnect(); } catch (e) {} }, ring * 1000);
  }
  conv = cv; cur = w; lastSet = performance.now();
  send([w.type]);
}
function warn(e) { try { console.warn('[interval] recorded room unavailable; the engine\'s room plays:', e && e.message); } catch (x) {} }

/** The transport's config messages pass through here (blocks/09-iv-band.js, post): a new type or amount. The message
 *  is told which types the engine may hand to the convolver (only one already holding that type's room). */
export function config(msg) {
  const type = msg.reverb || want.type, amount = msg.room != null ? +msg.room : want.amount;
  const typeChanged = type !== want.type;
  want = { type, amount };
  if (!node) return;
  if (!TYPES.includes(type)) { msg.extRev = []; return; }
  if (typeChanged || !cur || cur.type !== type) { msg.extRev = []; clearTimeout(timer); timer = 0; apply(); return; }
  // the same room, a new amount: at most a few new convolvers a second while a slider moves
  clearTimeout(timer);
  const wait = Math.max(0, 140 - (performance.now() - lastSet));
  timer = setTimeout(() => { timer = 0; apply(); }, wait);
}

export function attach(t, n) {
  if (node !== n) teardown();
  tr = t; node = n; ctx = t.ctx;
  if (typeof ctx.createConvolver !== 'function') { node = null; return; }
  window.IntervalRoom = api;
  send([]);
  apply();
}
export function detach() {
  if (node) send([]);
  teardown(); node = null;
}

/** The partner's lead (partner.js, setRoom) in the same room: two channels (left in to left and right out), shaped and
 *  levelled for the amount, less the engine's wet gain, which the partner applies itself (roomWet). Null until loaded. */
function partnerIR(c, type, amount) {
  if (!TYPES.includes(type)) return null;
  const p = raw.get(type + '@' + c.sampleRate);
  if (!p || !p.done) return null;
  const R = p.done, s = shape(R.ch, R.sr, R.spec, amount), wet = 0.45 + clamp(amount, 0, 1) * 0.8, b = c.createBuffer(2, s.n, R.sr);
  for (let i = 0; i < 2; i++) { const d = b.getChannelData(i), x = s.ch[i]; for (let j = 0; j < s.n; j++) d[j] = x[j] / wet; }
  return b;
}
const api = { partnerIR, status: () => ({ type: cur && cur.type, amount: cur && cur.amount, live: !!conv }) };

/** A saved song (studio-export.js): the same room on an OfflineAudioContext. Returns the types the engine may hand to
 *  the convolver there ([] where the room is not available, and the engine's room is saved). */
export async function offline(octx, n, type, amount) {
  if (!TYPES.includes(type) || typeof octx.createConvolver !== 'function') return [];
  let R;
  try { R = await loadRaw(octx, type); } catch (e) { warn(e); return []; }
  if (R.sr !== octx.sampleRate) return [];
  const cv = makeConv(octx, R, amount), d = octx.createDelay(0.05);
  d.delayTime.value = 128 / octx.sampleRate;
  n.connect(cv, 2); cv.connect(d); d.connect(n, 0, 1);
  return [type];
}
