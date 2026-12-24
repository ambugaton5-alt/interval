// Verify the arranged loop and first bar of the return in muted Chrome.
// Wrap only the disposable audio worklet. Preserve the installed processor,
// its events and the tempo. No clock synchronization via wall time.
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const { once } = require('node:events');
const path = require('node:path');
const { chromium } = require('playwright');
const { prepare } = require('../../tools/master_controls.cjs');

function processorProbe(owners) {
  const p = globalThis.__BandProcessor.prototype;
  const receive = p.onMessage, trigger = p.trigger;
  const log = [], arrivals = new WeakMap(), conflicts = [];
  let event, reused = 0, detaches = 0;
  // Optional diagnostic on recorded samples only. Follow object identity,
  // so a second strike of the same key cannot retire its own new voice.
  if (owners) {
    const alloc = p.alloc, seen = new WeakSet();
    p.alloc = function(pool) {
      const v = alloc.call(this, pool);
      if (pool !== this.instVoices) return v;
      if (seen.has(v)) reused++;
      else {
        seen.add(v);
        for (const op of ['kill', 'release']) {
          const fn = v[op];
          v[op] = function(...args) {
            const from = event?.inst, to = v.target === 'sy' ? 'synth' : v.target;
            const wrong = from && v.active && from !== to;
            const rel = v.rel, step = v.fadeStep;
            const result = fn.apply(this, args);
            if (wrong) conflicts.push({ f: event.f, from, to, op, changed: rel !== v.rel || step !== v.fadeStep });
            return result;
          };
        }
      }
      if (owners === 'detach') {
        const slots = this.slots[v.target], s = slots?.indexOf(v);
        if (s >= 0) { slots[s] = null; detaches++; }
        if (this.bassVoice === v) { this.bassVoice = null; detaches++; }
        for (const map of [this.keysNotes, this.synNotes]) {
          for (const [key, held] of map) if (held === v) { map.delete(key); detaches++; }
        }
      }
      return v;
    };
  }
  p.onMessage = function(m) {
    if (m.type === 'brainClock') {
      this.port.postMessage({ type: 'brainReport', sr: sampleRate, log, reused, detaches, conflicts });
      return;
    }
    if (m.type === 'events') for (const e of m.list) arrivals.set(e, currentFrame);
    return receive.call(this, m);
  };
  p.trigger = function(e) {
    if (Number.isFinite(e.t)) log.push([e.f, currentFrame, arrivals.get(e), e.gen]);
    event = e;
    try { return trigger.call(this, e); } finally { event = null; }
  };
}

function observe(source) {
  localStorage.setItem('interval.quality.audio', 'studio');
  localStorage.setItem('interval.tour.v1', 'done');
  window.Blob = class extends Blob {
    constructor(parts, opts) {
      if (window.__ENGINE_SRC && parts?.[0] === window.__ENGINE_SRC) parts = [...parts, source];
      super(parts, opts);
    }
  };
  const post = MessagePort.prototype.postMessage;
  window.posted = [];
  MessagePort.prototype.postMessage = function(m, ...args) {
    if (m?.type !== 'events') return post.call(this, m, ...args);
    const c = IntervalBand.clock.ctx;
    const frame = Math.round(c.currentTime * c.sampleRate);
    const result = post.call(this, m, ...args);
    window.jamPort = this;
    for (const e of m.list) if (Number.isFinite(e.t)) posted.push({ e, frame, gen: m.gen });
    return result;
  };
}

async function measure(loadMs) {
  const B = IntervalBand, spec = { song: chart, ensemble: true, preview: true, loopSong: true };
  const score = B.mods.arranger.arrange(B.buildSong(chart, spec), { ending: false });
  if (!score.brain?.ensemble || !score.brain.loop) throw Error('Ensemble loop missing');
  posted.length = 0;
  if (!await B.playSong(spec)) throw Error('Start failed');
  const ctx = B.clock.ctx, sr = ctx.sampleRate;
  const now = () => Math.round(ctx.currentTime * sr);
  const deadline = performance.now() + 45000 + score.length * 1200;
  const wait = async () => {
    if (performance.now() > deadline) throw Error('Audio clock stalled');
    await new Promise(r => setTimeout(r, 25));
  };
  let timer, stalls = 0;
  try {
    while (!posted.length) await wait();
    const first = posted[0].e;
    const start = first.f - Math.round(first.t * sr), seam = start + Math.round(score.length * sr);
    const stop = seam + Math.round(score.barSec * sr);
    if (loadMs) timer = setInterval(() => {
      const until = performance.now() + loadMs;
      while (performance.now() < until) { /* bounded main-thread delay */ }
      stalls++;
    }, 331);
    while (now() < stop + Math.ceil(.15 * sr)) await wait();
    clearInterval(timer);
    const report = await new Promise((resolve, reject) => {
      const timeout = setTimeout(() => reject(Error('AudioWorklet probe missing')), 4000);
      const listener = ev => {
        if (ev.data?.type !== 'brainReport') return;
        clearTimeout(timeout);
        jamPort.removeEventListener('message', listener);
        resolve(ev.data);
      };
      jamPort.addEventListener('message', listener);
      jamPort.postMessage({ type: 'brainClock' });
    });
    const expected = [start, seam].flatMap(origin => score.events.map(e =>
      ({ ...e, f: origin + Math.round(e.t * sr) }))).filter(e => e.f < stop);
    const sent = posted.filter(x => x.e.f < stop);
    if (JSON.stringify(expected) !== JSON.stringify(sent.map(x => x.e))) throw Error('Posted plan changed');
    const done = report.log.filter(([f]) => f < stop);
    const frames = expected.map(e => e.f).sort((a, b) => a - b);
    if (sr !== report.sr || done.length !== frames.length || !frames.every((f,i) => f === done[i][0]))
      throw Error('Worklet coverage ' + done.length + '/' + frames.length);
    if (done.some(row => !Number.isFinite(row[2]) || row[3] !== sent[0].gen)
        || sent.some(x => x.gen !== sent[0].gen)) throw Error('Missing receipt or mixed generations');
    const lead = done.map(([f,,r]) => f - r);
    const late = done.map(([f,b]) => Math.max(0, b - f));
    const ms = n => Math.round(n * 100000 / sr) / 100;
    const conflicts = report.conflicts.filter(x => x.f < stop);
    return { sr, loadMs, stalls, events: done.length, afterSeam: done.filter(([f]) => f >= seam).length,
      reused: report.reused, detaches: report.detaches, conflicts: conflicts.length,
      changed: conflicts.filter(x => x.changed).length, first: conflicts.find(x => x.changed),
      postMs: ms(Math.min(...sent.map(x => x.e.f - x.frame))), receiptMs: ms(Math.min(...lead)),
      seamMs: ms(Math.min(...done.filter(([f]) => f >= seam).map(([f,,r]) => f - r))),
      late: late.filter(Boolean).length, worstFrames: Math.max(...late) };
  } finally {
    clearInterval(timer);
    B.stop();
  }
}

async function main() {
  const cwd = path.resolve(process.argv[2] || '.');
  const server = spawn(process.execPath, ['dev/tools/serve.mjs', '0'], { cwd, windowsHide: true });
  let browser;
  try {
    const [message] = await once(server.stdout, 'data');
    const base = message.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0];
    browser = await chromium.launch({ channel: 'chrome', args: ['--mute-audio'] });
    console.log('Chrome', browser.version());
    const track = process.argv[3];
    const trials = track ? [[80, 'observe'], [80, 'detach']] : [[0, null], [80, null]];
    for (const [delay, mode] of trials) {
      const page = await browser.newPage({ serviceWorkers: 'block' });
      try {
        await page.route('**/*', r => r.request().url().startsWith(base) ? r.continue() : r.abort());
        await page.addInitScript(observe, '\n;(' + processorProbe.toString() + ')(' + JSON.stringify(mode) + ');');
        await page.goto(base + '#/jam', { waitUntil: 'domcontentloaded' });
        await page.waitForFunction(() => window.IVJam?.snapshot()?.song);
        const id = 'v2:' + (track || 'jazz-standard');
        await page.evaluate(prepare, { id });
        if (track) await page.evaluate(id => {
          const B = IntervalBand;
          chart.sections = B.buildTrackV2Song(B.resolveTrack(id).track).sections;
        }, id);
        const result = await page.evaluate(measure, delay);
        console.log(id, mode, result);
        assert.ok(result.afterSeam && (!delay || result.stalls > 5));
        if (mode) assert.ok(result.reused > 0);
        if (mode === 'detach') assert.equal(result.conflicts, 0);
        assert.equal(result.late, 0);
      } finally { await page.close(); }
    }
  } finally {
    await browser?.close();
    server.kill();
  }
}
main().catch(e => { console.error(e); process.exitCode = 1; });
