// The incumbent's live exchange, measured. Texas Shuffle, "Short replies" with Full band, a synthetic A-C-A into the real
// listener worklet, and a synthetic re-entry while the reply sounds. No microphone, no speaker output, no saved profile.
//
//   node dev/ensemble/incumbent/live-check.mjs                  prepared trio (reads the pack in C:/dev/Interval, read only)
//   node dev/ensemble/incumbent/live-check.mjs --no-pack        what a checkout without the pack plays (Band v2)
//   node dev/ensemble/incumbent/live-check.mjs --exe            the same through this worktree's Interval.exe --check-band
//   options: --trials 12  --tempo 114  --name live-prepared
//
// Writes out/<name>.json and out/<name>.wav (left: everything leaving the app; right: the synthetic player).
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { chrome, pull, serve, sleep, here, root } from './harness.mjs';

const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i < 0 ? d : process.argv[i + 1]?.startsWith('--') || process.argv[i + 1] === undefined ? true : process.argv[i + 1]; };
const PACK = process.env.INTERVAL_PACK || 'C:/dev/Interval/dev/sound-lab/out/';

// ── in the page ──
async function play({ trials, tempo }) {
  const wait = async (fn, ms = 20000) => { const end = performance.now() + ms; while (!fn()) { if (performance.now() > end) throw Error('Timed out: ' + fn); await new Promise((r) => setTimeout(r, 5)); } };
  const warnings = [], warn = console.warn;
  console.warn = (...a) => { warnings.push(a.map((x) => x?.message || String(x)).join(' ')); warn(...a); };
  const B = window.IntervalBand, tr = B.transport;
  await Promise.all([B.ensureRigs(), B.ensureTracksV2(), window.IntervalRhythm?.feelReady]);
  // open the track as Jam does
  const entry = B.resolveTrack('v2:blues-shuffle').track;
  const id = B.newSong('v2:blues-shuffle', { roleId: entry.playerRole?.default });
  B.setRig(entry.rigId); B.setArc(entry.arc); B.setBleed?.(entry.mixChain.bleed);
  B.useSong(id); B.applyStyle(entry.style); B.usePlayers(B.songs[id].band);
  const song = B.songs[id];
  // the listener, exactly as the response sheet loads it
  await new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'listen-worklet.js'; s.onload = ok; s.onerror = no; document.head.append(s); });
  await B.ensureBandV2();
  window.IntervalBandV2.attachListen?.();
  const L = window.IntervalListen;
  await tr.ensure();
  const ctx = tr.ctx, sr = ctx.sampleRate;
  const player = ctx.createMediaStreamDestination();
  Object.defineProperty(navigator.mediaDevices, 'getUserMedia', { configurable: true, value: async () => player.stream });

  // three sample-accurate taps: 0 the player, 1 the listener's own input, 2 the app's engine (replies, click), 3 everything heard
  const code = `registerProcessor('tap', class extends AudioWorkletProcessor {
    constructor() { super(); this.b = [0,1,2,3].map(() => new Float32Array(12800)); this.n = 0; this.on = true; this.port.onmessage = () => { this.on = false; }; }
    process(inputs) { if (!this.n) this.first = currentFrame;
      for (let c = 0; c < 4; c++) { const i = inputs[c], o = this.b[c]; for (let s = 0; s < 128; s++) { let x = 0; for (const ch of i) x += ch[s]; o[this.n + s] = i.length ? x / i.length : 0; } }
      this.n += 128; if (this.n === 12800) { this.port.postMessage({ frame: this.first, at: currentFrame, b: this.b }); this.n = 0; }
      else if (this.n % 640 === 0) this.port.postMessage({ at: currentFrame });
      return this.on; } });`;
  const url = URL.createObjectURL(new Blob([code], { type: 'text/javascript' }));
  await ctx.audioWorklet.addModule(url);
  const tap = new AudioWorkletNode(ctx, 'tap', { numberOfInputs: 4, numberOfOutputs: 1 });
  const chunks = [];
  let clock = Infinity; // performance.now() minus render time, at the quickest recent message
  const tapLag = [];
  tap.port.onmessage = ({ data }) => { const d = performance.now() - data.at / sr * 1000; tapLag.push([performance.now(), d]); clock = Math.min(...tapLag.slice(-300).map((x) => x[1])); if (data.b) chunks.push(data); };
  tap.connect(ctx.destination); // silent: it writes no output
  const source = ctx.createMediaStreamSource.bind(ctx);
  ctx.createMediaStreamSource = (s) => { const n = source(s); n.connect(tap, 0, 1); return n; };
  const heard = [], frameLag = [];
  const listening = await L.startMic(ctx, (e) => {
    const now = performance.now();
    if (e.type === 'frame') frameLag.push([now, e.t]); else heard.push({ type: e.type, midi: e.midi, vel: e.vel, t: e.t, now });
  });
  if (!listening) throw Error('The synthetic input was refused: ' + L.getDiagnostics().error);
  tr.node.connect(tap, 0, 2); tr.outputGate.connect(tap, 0, 3);

  const posted = [], yields = [], ducks = [], plans = new Map();
  const post = tr.post.bind(tr), spbNow = () => tr.arr.barSec / 4;
  tr.post = (m, ...rest) => {
    const now = performance.now();
    if (m.type === 'yieldReply') yields.push({ now, owner: m.owner });
    if (m.type === 'rhythm') ducks.push({ now, gain: m.gain });
    if (m.type === 'events') for (const e of m.list) if (e.partner || e.owner != null) {
      // the whole planned answer travels, unseen, on each of its notes
      for (const y of Object.getOwnPropertySymbols(e)) { const d = e[y]?.turn?.decision; if (d && !plans.has(e.owner)) plans.set(e.owner, { intent: d.intent, reason: d.reason, notes: d.notes.map((n) => ({ midi: n.n ?? n.midi, beat: +((n.t - (tr.arr.countIn || 0) * 0) / spbNow()).toFixed(3), dur: +(n.durSec / spbNow()).toFixed(3) })) }); }
      posted.push({ now, f: e.f, k: e.k, n: e.n, v: e.v, inst: e.inst, owner: e.owner }); }
    return post(m, ...rest);
  };
  await B.playSong({ song, tonic: { letter: 5, acc: 0 }, tempo, scale: 'major', from: 0, source: 'jam', loopSong: true,
    responseState: { fullBand: true, choice: { mode: 'responsive', space: 1, variation: 2, turn: 2 } } });
  const session = tr.session && { track: tr.session.track, pc: tr.session.pc, tempo: tr.session.tempo, stems: tr.session.buffers?.length };
  if (tr.session?.makeRoom) { const room = tr.session.makeRoom.bind(tr.session); tr.session.makeRoom = (gain, beat) => { ducks.push({ now: performance.now(), gain }); return room(gain, beat); }; }
  const down = tr.startFrame / sr + tr.arr.countIn, spb = tr.arr.barSec / 4, log = [];
  const tone = (at, midi, sec, level) => {
    const o = ctx.createOscillator(), a = ctx.createGain();
    o.frequency.value = 440 * 2 ** ((midi - 69) / 12);
    a.gain.setValueAtTime(0, at); a.gain.linearRampToValueAtTime(level, at + 0.006);
    a.gain.exponentialRampToValueAtTime(level * 0.42, at + sec - 0.01); a.gain.linearRampToValueAtTime(0, at + sec);
    o.connect(a).connect(player); a.connect(tap, 0, 0); o.start(at); o.stop(at + sec);
  };
  const score = () => tr.arr.scheduledReplies || [];
  // Four bars each: A-C-A in the first bar, then the band's gap. Trial 0 lets the reply finish. Later ones play E over it.
  for (let i = 0; i < trials; i++) {
    const at = down + i * 16 * spb, mark = posted.length;
    await wait(() => ctx.currentTime > at - 0.5 * spb, 60000);
    for (const [b, n, d, v] of [[0.32, 57, 0.4, 0.26], [1.03, 60, 0.26, 0.15], [1.68, 57, 0.56, 0.21]]) tone(at + b * spb, n, d * spb, v);
    const row = { trial: i, call: 'A3 C4 A3', callBeat: i * 16 };
    const attacks = () => posted.slice(mark).filter((e) => e.k === 'pluck' || e.k === 'on');
    while (!attacks().length && ctx.currentTime < at + 13 * spb) await new Promise((r) => setTimeout(r, 4));
    const first = attacks()[0];
    if (first) {
      row.planned = plans.get(first.owner) ?? null;
      row.reportWhenSent = window.IntervalBandV2.status?.().lastReport ?? null;
      row.replyBeat = +((first.f / sr - down) / spb).toFixed(3);
      row.sentAhead = Math.round(first.f / sr * 1000 - (first.now - clock));
      if (i) {
        const offset = [0.35, 0.6, 0.85, 1.1, 0.2, 0.5, 0.95, 1.45, 0.3, 0.75, 1.25][(i - 1) % 11];
        const t0 = Math.max(first.f / sr + offset * spb, ctx.currentTime + 0.03);
        tone(t0, 64, 0.28 * spb, 0.28);
        row.reentry = t0; row.reentryIntoReply = +((t0 - first.f / sr) / spb).toFixed(3);
        await wait(() => ctx.currentTime > t0 + 0.6);
      } else await wait(() => ctx.currentTime > at + 9 * spb);
      row.sent = attacks().map((e) => ({ midi: e.n, inst: e.inst, beat: +((e.f / sr - down) / spb).toFixed(3), vel: +e.v.toFixed(3) }));
      row.kept = score().filter((n) => (n.t - tr.arr.countIn) / spb >= (i % 6) * 16).map((n) => ({ midi: n.n, intent: n.intent, beat: +((n.t - tr.arr.countIn) / spb).toFixed(3), endBeat: +((n.end - tr.arr.countIn) / spb).toFixed(3), reference: n.reference?.notes?.map((x) => x.midi) }));
    }
    log.push(row);
  }
  await wait(() => ctx.currentTime > down + trials * 16 * spb, 60000);
  const position = B.position();
  const latency = { base: ctx.baseLatency, output: ctx.outputLatency };
  B.stop(); L.stop(); tap.port.postMessage(0);
  // the listener's sample clock against the page's audio clock, at the quickest of all its messages
  // An output buffer that fills or underruns moves render time against the page's clock, so each moment uses the quickest message within a second of it.
  const clockAt = (now) => Math.min(...tapLag.filter(([n]) => Math.abs(n - now) < 1000).map((x) => x[1]));
  const clocks = new Map(), local = (now) => { const k = Math.round(now / 250); if (!clocks.has(k)) clocks.set(k, clockAt(k * 250)); return clocks.get(k); };
  const lags = frameLag.map(([now, t]) => [now, (now - local(now)) / 1000 - t]).filter((x) => Number.isFinite(x[1]));
  const lagAt = (now) => Math.min(...lags.filter(([n]) => Math.abs(n - now) < 1500).map((x) => x[1]));
  const firstFrame = chunks[0].frame, n = chunks.length * 12800, wav = new Int16Array(n * 4);
  chunks.forEach((c, j) => { for (let k = 0; k < 4; k++) for (let s = 0; s < 12800; s++) wav[(j * 12800 + s) * 4 + k] = Math.max(-1, Math.min(1, c.b[k][s])) * 32767; });
  window.__tap = new Uint8Array(wav.buffer);
  const spread = (v) => { const x = v.slice().sort((a, b) => a - b), q = (p) => +x[Math.min(x.length - 1, Math.floor(p * x.length))].toFixed(1); return { n: x.length, min: q(0), median: q(.5), p95: q(.95), max: q(1) }; };
  const delivery = { listenerToPage: spread(lags.map(([now, l]) => (l - lagAt(now)) * 1000)), anyWorkletToPage: spread(tapLag.map(([now, d]) => d - clockAt(now))) };
  const ms = (now) => (now - clockAt(now)) / 1000; // main-thread moment as audio-clock seconds
  return { session, engine: tr.arr?.engine || null, warnings, sampleRate: sr, tempo, spb, down, firstFrame, delivery, latency, ticker: 90,
    heard: heard.map((h) => ({ ...h, now: ms(h.now), t: h.t + lagAt(h.now) })), yields: yields.map((y) => ({ ...y, now: ms(y.now) })), ducks: ducks.map((y) => ({ ...y, now: ms(y.now) })),
    posted: posted.map((p) => ({ ...p, now: ms(p.now), f: p.f / sr })), log, position };
}

// ── run ──
const trials = +arg('trials', 12), tempo = +arg('tempo', 114), exe = !!arg('exe', false), pack = !exe && !arg('no-pack', false);
const name = arg('name', exe ? 'live-exe' : pack ? 'live-prepared' : 'live-no-pack');
let server, child, base;
if (exe) {
  child = spawn(path.join(root, 'Interval.exe'), ['--check-band'], { cwd: root, windowsHide: true });
  const got = await Promise.race([once(child.stdout, 'data'), once(child, 'exit').then(([c]) => { throw Error('Interval.exe ended with ' + c); }), sleep(20000).then(() => { throw Error('Interval.exe gave no address'); })]);
  base = got[0].toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0];
} else { server = await serve({ dev: true, overlay: pack ? { '/dev/sound-lab/out/': PACK } : {} }); base = server.base; }
const browser = await chrome();
try {
  const page = await browser.page(base + '?desktop=1#/jam', "try{localStorage.setItem('interval.quality.audio','studio');localStorage.setItem('interval.tour.v1','done')}catch(e){}");
  for (let i = 0; ; i++) { await sleep(100); if (await page.eval('!!(window.IntervalBand?.playSong && document.querySelector("[data-k=jam-play]"))').catch(() => false)) break; if (i > 300) throw Error('Jam did not load'); }
  const r = await page.eval(`(${play})(${JSON.stringify({ trials, tempo })})`, { userGesture: true });
  const raw = await pull(page, '__tap'), pcm = new Int16Array(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.length)), sr = r.sampleRate;
  const frames = pcm.length / 4, ch = (c, t) => { const i = Math.round(t * sr) - r.firstFrame; return i >= 0 && i < frames ? pcm[i * 4 + c] / 32767 : 0; };
  const rms = (c, a, b) => { let s = 0, n = 0; for (let t = Math.round(a * sr); t < b * sr; t++, n++) s += ch(c, t / sr) ** 2; return Math.sqrt(s / Math.max(1, n)); };
  const reach = (c, from, level) => { for (let i = Math.round(from * sr); i < (from + 0.2) * sr; i++) if (Math.abs(ch(c, i / sr)) > level) return i / sr; return null; };
  const msec = (a, b) => (a == null || b == null ? null : +((b - a) * 1000).toFixed(1));
  // The same detector, off line, on the same tone at every hop phase: its own delay with no browser in the way.
  const { ListenDSP } = createRequire(import.meta.url)(path.join(root, 'listen-worklet.js'));
  const alone = [];
  for (let phase = 0; phase < 512; phase += 8) {
    const d = new ListenDSP(sr), n = Math.round(sr * 0.9), x = new Float32Array(n), start = Math.round(sr * 0.6) + phase, dur = 0.28 * r.spb;
    for (let i = start; i < n; i++) { const t = (i - start) / sr; if (t < dur) x[i] = Math.sin(2 * Math.PI * 440 * 2 ** (-5 / 12) * t) * (t < 0.006 ? 0.28 * t / 0.006 : 0.28 * 0.42 ** ((t - 0.006) / (dur - 0.016))); }
    let hit; for (let i = 0; i + 128 <= n && hit == null; i += 128) for (const e of d.pushBlock(x.subarray(i, i + 128))) if (e.type === 'onset') { hit = (i + 128 - start) / sr * 1000; break; }
    if (hit != null) alone.push(hit);
  }
  const stat = (v) => { const s = v.filter((x) => x != null).sort((a, b) => a - b); return s.length ? { n: s.length, min: s[0], median: s[s.length >> 1], max: s.at(-1) } : { n: 0 }; };
  for (const row of r.log) if (row.reentry != null) {
    const t0 = row.reentry, onset = r.heard.find((h) => h.type === 'onset' && h.now > t0), cut = r.yields.find((y) => y.now > t0 && y.now < t0 + 0.4), duck = r.ducks.find((y) => y.now > t0 && y.now < t0 + 0.4);
    const before = rms(2, t0 - 0.02, t0);
    let quiet = null; // 10 ms windows, first one 20 dB under the reply's level that stays there for 60 ms
    for (let t = t0; t < t0 + 0.5 && quiet == null; t += 0.002) if ([0, 0.01, 0.02, 0.03, 0.04, 0.05].every((d) => rms(2, t + d, t + d + 0.01) < before / 10)) quiet = t;
    // Only the prepared trio leaves the reply alone on this tap. There, wait for a note well above the noise floor so its fall can be read.
    const sounding = r.session ? before > 0.02 : null;
    row.ms = { inputArrives: msec(t0, reach(1, t0, 0.01)), detectorDecides: msec(t0, onset?.t), pageHearsOnset: msec(t0, onset?.now), cutPosted: msec(t0, cut?.now), bandDucks: msec(t0, duck?.now), replyDown20dB: sounding && cut ? msec(t0, quiet) : null };
    row.replyWasSounding = sounding; row.replyLevel = +before.toFixed(4);
    row.cancelledBeforeAttack = r.posted.filter((p) => (p.k === 'pluck' || p.k === 'on') && cut && p.now < cut.now && p.f > cut.now && p.f < cut.now + 4).map((p) => p.n);
  }
  const cuts = r.log.filter((x) => x.ms?.cutPosted != null);
  const summary = { trials, replies: r.log.filter((x) => x.sent?.length).length, cut: cuts.length };
  for (const k of ['inputArrives', 'detectorDecides', 'pageHearsOnset', 'cutPosted', 'bandDucks', 'replyDown20dB']) summary[k] = stat(cuts.map((x) => x.ms[k]));
  const leg = (a, b) => stat(cuts.map((x) => (x.ms[a] == null || x.ms[b] == null ? null : +(x.ms[b] - x.ms[a]).toFixed(1))));
  summary.legs = { syntheticLoopback: summary.inputArrives, detector: leg('inputArrives', 'detectorDecides'), messageToPage: leg('detectorDecides', 'pageHearsOnset'), pageToCut: leg('pageHearsOnset', 'cutPosted'), engineFadeTo20dB: leg('cutPosted', 'replyDown20dB') };
  summary.detectorAlone = stat(alone.map((x) => +x.toFixed(1)));
  summary.replySentAhead = stat(r.log.map((x) => x.sentAhead));
  mkdirSync(path.join(here, 'out'), { recursive: true });
  const two = Buffer.alloc(44 + frames * 4);
  two.write('RIFF', 0); two.writeUInt32LE(36 + frames * 4, 4); two.write('WAVEfmt ', 8); two.writeUInt32LE(16, 16); two.writeUInt16LE(1, 20); two.writeUInt16LE(2, 22); two.writeUInt32LE(sr, 24); two.writeUInt32LE(sr * 4, 28); two.writeUInt16LE(4, 32); two.writeUInt16LE(16, 34); two.write('data', 36); two.writeUInt32LE(frames * 4, 40);
  for (let i = 0; i < frames; i++) { two.writeInt16LE(pcm[i * 4 + 3], 44 + i * 4); two.writeInt16LE(pcm[i * 4], 46 + i * 4); }
  writeFileSync(path.join(here, 'out', name + '.wav'), two);
  const requested = [...new Set((server ? server.log.map((q) => [q.url, q.code]) : page.requests.map((q) => [new URL(q.url).pathname, q.status ?? q.failed ?? ''])).filter(([u]) => /sound-lab|desktop-shuffle|shuffle-worker/.test(u)).map((x) => x.join(' ')))];
  const out = { server: exe ? 'Interval.exe --check-band' : pack ? 'worktree + prepared pack from ' + PACK : 'worktree, no pack', chrome: browser.version, session: r.session, engine: r.engine, warnings: r.warnings, console: page.console, requested,
    audioLatency: r.latency, sampleRate: sr, deliveryMs: r.delivery, summaryMs: summary, trials: r.log, heard: r.heard.filter((h) => h.type !== 'state'), yields: r.yields, posted: r.posted };
  writeFileSync(path.join(here, 'out', name + '.json'), JSON.stringify(out, null, 1));
  console.log(JSON.stringify({ server: out.server, session: out.session, engine: out.engine, warnings: out.warnings, requested, audioLatency: r.latency, delivery: r.delivery, summary, replies: r.log.map((x) => `${x.trial} ${x.planned?.intent} planned ${x.planned?.notes.map((n) => n.midi).join('-')} sent ${x.sent?.map((n) => n.midi).join('-')} recalled before attack ${x.cancelledBeforeAttack?.join('-') || 'none'}`) }));
  await page.shut();
} finally { await browser.close(); if (server) await server.close(); if (child) { child.stdin.end('\n'); await Promise.race([once(child, 'exit'), sleep(3000)]); if (child.exitCode == null) child.kill(); } }
