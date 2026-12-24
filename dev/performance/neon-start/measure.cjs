// Isolated Chrome CDP measurement harness for First Play in Jam & G chord-change drops.
// Runs in fresh disposable profiles with GPU enabled (NO --disable-gpu), 3440x1440 Night High Standard audio.
// Usage: node dev/performance/neon-start/measure.cjs [--all | --exp=A,B,C,D,E]
'use strict';

const assert = require('node:assert/strict');
const { createHash } = require('node:crypto');
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const { spawn } = require('node:child_process');

const ROOT = path.resolve(__dirname, '../../..');
const OUT_DIR = __dirname;
const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const VIEWPORT = { width: 3440, height: 1440, deviceScaleFactor: 1, mobile: false };
const SECONDS = 8.25;

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.mp3': 'audio/mpeg',
  '.wasm': 'application/wasm',
};

const sha = (rel) => createHash('sha256').update(fs.readFileSync(path.join(ROOT, rel))).digest('hex').slice(0, 12);
const round = (x) => (x == null || !Number.isFinite(x) ? null : Math.round(x * 100) / 100);

function quantileStats(ms) {
  if (!ms.length) return { count: 0, min: null, median: null, p95: null, worst: null };
  const s = ms.slice().sort((a, b) => a - b);
  const q = (p) => round(s[Math.min(s.length - 1, Math.max(0, Math.ceil(p * s.length) - 1))]);
  return { count: s.length, min: round(s[0]), median: q(0.5), p95: q(0.95), worst: round(s[s.length - 1]) };
}

function startServer() {
  const server = http.createServer((req, res) => {
    const u = new URL(req.url, 'http://127.0.0.1');
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    const p = path.join(ROOT, rel);
    if (!fs.existsSync(p) || fs.statSync(p).isDirectory()) {
      res.writeHead(404);
      res.end();
      return;
    }
    res.writeHead(200, { 'content-type': MIME[path.extname(p)] || 'application/octet-stream' });
    res.end(fs.readFileSync(p));
  });
  return new Promise((resolve) => server.listen(0, '127.0.0.1', () => resolve(server)));
}

const INIT_SCRIPT = ({ visual, audio, theme, ampMode, disableBasis = true }) => {
  localStorage.setItem('interval.tour.v1', 'done');
  localStorage.setItem('interval.prefs.v1', JSON.stringify({ theme }));
  localStorage.setItem('interval.quality.visual', visual);
  localStorage.setItem('interval.quality.audio', audio);
  if (ampMode === 'modelled') localStorage.setItem('interval.amp', 'modelled');
  else localStorage.removeItem('interval.amp');

  if (disableBasis) {
    const origGP = WebGL2RenderingContext.prototype.getParameter;
    WebGL2RenderingContext.prototype.getParameter = function (p) {
      if (p === this.MAX_DRAW_BUFFERS || p === this.MAX_COLOR_ATTACHMENTS) return 4;
      return origGP.call(this, p);
    };
  }

  const probe = (window.pc = { pulses: [], thirds: [], frames: [], events: [], peaks: [], opalStage2aBypassed: !!disableBasis });

  const origPost = MessagePort.prototype.postMessage;
  MessagePort.prototype.postMessage = function (...args) {
    const msg = args[0];
    const d = probe.data;
    if (d && d.click != null && !probe.finished && msg?.requestId != null && (msg.type === 'init' || msg.type === 'load-model')) {
      const { type, requestId } = msg;
      const entry = { type, requestId, sentMs: Math.round((performance.now() - d.click) * 100) / 100 };
      d.workletMsgs.push(entry);
      const onReply = (e) => {
        if (e.data?.requestId !== requestId) return;
        entry.eventMs = Math.round((e.timeStamp - d.click) * 100) / 100;
        entry.observedMs = Math.round((performance.now() - d.click) * 100) / 100;
        this.removeEventListener('message', onReply, true);
      };
      this.addEventListener('message', onReply, true);
    }
    return origPost.apply(this, args);
  };

  if (window.AudioContext) {
    for (const op of ['suspend', 'resume']) {
      const origFn = AudioContext.prototype[op];
      if (typeof origFn === 'function') {
        AudioContext.prototype[op] = function (...args) {
          const d = probe.data;
          const t0 = performance.now();
          const p = origFn.apply(this, args);
          if (d && d.click != null && !probe.finished) {
            const rec = { op, calledMs: Math.round((t0 - d.click) * 100) / 100, settledMs: null, err: null };
            d.ctxOps.push(rec);
            Promise.resolve(p).then(
              () => { rec.settledMs = Math.round((performance.now() - d.click) * 100) / 100; },
              (e) => { rec.settledMs = Math.round((performance.now() - d.click) * 100) / 100; rec.err = String(e?.message || e); }
            );
          }
          return p;
        };
      }
    }
  }
  function observe(s, act, canvas, trace) {
    if (!s.host.closest('.iv-jam-neck') || !s.host.isConnected) return;
    if (probe.jam && probe.jam.board !== s.host.__udf) return;
    if (!probe.gpu) {
      const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
      const ext = gl?.getExtension('WEBGL_debug_renderer_info');
      probe.gpu = ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl?.getParameter(gl.RENDERER);
    }
    probe.board = s;
    probe.observe?.(s, act, trace);
    if (!probe.active) return;
    probe.passes++;
    const target = probe.target;
    if (!target || target.light) return;
    for (const { k, I, lift } of act) {
      if (!k.chord || I <= 0 || k.el?.dataset.label !== target.label) continue;
      const t = IntervalBand.transport;
      const midi = s.pitchOf(k.id);
      const voice = s.nib?.voices.get(+k.el.dataset.s);
      const physical = voice?.drive?.id === k.id && voice.pitch === midi && Math.round(voice.at * t.sr) === target.attack;
      if (!physical && (!s.t0.has(k.id) || s.t0.get(k.id) === probe.previous.get(k.id))) continue;
      if (trace && !trace.lamps.includes(k.id)) continue;
      const b = k.shapeEl.getBoundingClientRect();
      const h = probe.jam.board.scroller.getBoundingClientRect();
      if (!b.width || b.left < Math.max(0, h.left) || b.right > Math.min(innerWidth, h.right) ||
          b.top < Math.max(0, h.top) || b.bottom > Math.min(innerHeight, h.bottom)) continue;
      target.light = { id: k.id, midi, width: b.width, intensity: I, lift, physical, mode: trace?.mode || 'standard', spp: trace?.spp, motionSpp: trace?.motionSpp, frame: t.nowFrame(), at: performance.now() };
      break;
    }
  }
  Object.defineProperty(window, 'porcelain', {
    configurable: true,
    set(value) {
      Object.defineProperty(window, 'porcelain', { configurable: true, writable: true, value });
      const frame = value.frame;
      value.frame = function (s, act) {
        const result = frame.apply(this, arguments);
        if (result && value.board === s) observe(s, act, s.under.nextElementSibling, value);
        return result;
      };
    },
  });
  Object.defineProperty(window, 'IntervalFolioLit', {
    configurable: true,
    set(value) {
      Object.defineProperty(window, 'IntervalFolioLit', { configurable: true, writable: true, value });
      const cards = value.cards;
      value.cards = function (gl, program, s, canvas, sy, night, act) {
        const result = cards.apply(this, arguments);
        if (!s.pcTrace) observe(s, act, gl.canvas);
        return result;
      };
    },
  });
  addEventListener('ivl-notes', ({ detail: d }) => {
    if (!probe.active || d.src !== 'band') return;
    const t = IntervalBand.transport;
    probe.pulses.push({ f: d.f, seen: t.nowFrame() });
    const bar = Math.round((d.f - probe.start) / (t.sr * 2));
    const pc = [null, 9, 8][bar];
    if (!pc || !d.midis.some((n) => n % 12 === pc) || probe.thirds.some((x) => x.pc === pc)) return;
    probe.target = { pc, label: pc === 9 ? 'A' : 'A♭', f: d.f, dispatch: performance.now(), attack: d.frames?.[d.midis.findIndex((n) => n % 12 === pc)] };
    probe.previous = new Map(probe.board.t0);
    probe.thirds.push(probe.target);
  }, true);
};

async function openSession(port, opts) {
  const prof = fs.mkdtempSync(path.join(os.tmpdir(), 'iv-neon-'));
  const proc = spawn(CHROME, [
    '--headless=new',
    '--remote-debugging-port=0',
    `--user-data-dir=${prof}`,
    '--force-device-scale-factor=1',
    '--window-size=3440,1440',
    '--disable-background-timer-throttling',
    '--disable-backgrounding-occluded-windows',
    '--disable-renderer-backgrounding',
    '--disable-ipc-flooding-protection',
    '--disable-hang-monitor',
    '--no-first-run',
    '--no-default-browser-check',
    '--mute-audio',
    'about:blank',
  ], { stdio: ['ignore', 'ignore', 'pipe'] });
  const wsUrl = await new Promise((res, rej) => {
    let s = '';
    proc.stderr.on('data', (d) => {
      s += d;
      const m = s.match(/DevTools listening on (ws:\/\/[^\s]+)/);
      if (m) res(m[1]);
    });
    proc.on('exit', (c) => rej(new Error('chrome exit ' + c)));
  });
  const targets = await (await fetch(wsUrl.replace(/^ws:/, 'http:').replace(/\/devtools\/browser\/.*/, '/json/list'))).json();
  const ws = new WebSocket(targets.find((t) => t.type === 'page').webSocketDebuggerUrl);
  await new Promise((r) => ws.addEventListener('open', r, { once: true }));
  let id = 0;
  const pending = new Map();
  const listeners = new Map();
  const errors = [];
  ws.addEventListener('message', (e) => {
    const m = JSON.parse(e.data);
    if (m.id && pending.has(m.id)) {
      const { res, rej } = pending.get(m.id);
      pending.delete(m.id);
      if (m.error) rej(new Error(`${m.error.code}: ${m.error.message}`));
      else res(m.result);
    } else if (m.method === 'Runtime.exceptionThrown') {
      errors.push(m.params?.exceptionDetails?.text || 'exception');
    } else if (m.method && listeners.has(m.method)) {
      for (const fn of listeners.get(m.method)) fn(m.params);
    }
  });
  const send = (method, params = {}) => new Promise((res, rej) => {
    const i = ++id;
    pending.set(i, { res, rej });
    ws.send(JSON.stringify({ id: i, method, params }));
  });
  const on = (method, fn) => {
    if (!listeners.has(method)) listeners.set(method, []);
    listeners.get(method).push(fn);
  };
  const evalPage = async (expr) => {
    const r = await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true });
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
    return r.result?.value;
  };
  const waitFor = async (fnExpr, timeout = 120000, pollMs = 100) => {
    const t0 = Date.now();
    while (Date.now() - t0 < timeout) {
      if (await evalPage(`Boolean(${fnExpr})`)) return;
      await new Promise((r) => setTimeout(r, pollMs));
    }
    throw new Error('Timeout waiting for: ' + fnExpr.slice(0, 120));
  };
  const clickPlay = async (expectStart = true) => {
    const box = await evalPage(`(() => {
      const z = window.IntervalScale?.z?.() || 1;
      const el = [...document.querySelectorAll('[data-k="jam-play"]')].find(e => {
        const b = e.getBoundingClientRect();
        return b.width > 0 && b.height > 0;
      });
      if (!el) return null;
      const b = el.getBoundingClientRect();
      return { x: (b.left + b.width / 2) * z, y: (b.top + b.height / 2) * z };
    })()`);
    assert(box && box.x > 0 && box.y > 0, 'visible jam-play button not found');
    await send('Input.dispatchMouseEvent', { type: 'mousePressed', x: box.x, y: box.y, button: 'left', clickCount: 1 });
    await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: box.x, y: box.y, button: 'left', clickCount: 1 });
    if (expectStart) {
      const clicked = await evalPage('pc.data.click != null');
      assert(clicked, 'jam-play click handler did not fire at ' + JSON.stringify(box));
    }
  };

  await send('Page.enable');
  await send('Runtime.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: 3440, height: 1440, deviceScaleFactor: 1, mobile: false, screenWidth: 3440, screenHeight: 1440 });
  await send('Page.addScriptToEvaluateOnNewDocument', {
    source: `(${INIT_SCRIPT.toString()})(${JSON.stringify(opts)})`,
  });
  await send('Page.navigate', { url: `http://127.0.0.1:${port}/index.html#/jam` });
  await waitFor('window.IVJam?.snapshot()?.song && window.pc?.board?.ready', 30000, 100);

  await evalPage(`(async () => {
    const B = IntervalBand, jam = document.querySelector('.iv-jam').__jam;
    await B.ensureRigs();
    B.setPrefs({ style: 'rock', room: 0.35, moments: 'off' });
    const id = B.newSong('loop', { bars: ['I','IV','V','I'], tempo: 120, one: true });
    const song = structuredClone(B.songs[id]);
    song.seed = 21;
    song.reverb = 'room';
    Object.assign(song.band.gtr, { on: true, part: 'strum', voice: 'crunch', vol: 0.65 });
    B.saveSong(id, song);
    jam.openSong(id, { quiet: true });
    Object.assign(jam.st, { system: 'neck', adjust: true, lead: 'tones', countIn: false, repeat: 'off' });
    if (${opts.preview === false}) jam.st.preview = false;
    else jam.st.preview = true;
    jam.render();
    B.setRig('british_crunch');
    pc.jam = jam;
    await document.fonts.ready;
    return true;
  })()`);

  if (opts.preload) {
    await evalPage(`(async () => {
      const B = IntervalBand;
      await B.ensureSounds(B.buildSong(pc.jam.song(), {}).band, 15000, 'british_crunch');
      return true;
    })()`);
  }

  // Wait for settled High path-traced neck
  await waitFor(`(() => {
    const s = pc.board, t = window.porcelain;
    if (!s?.ready || !s.host.isConnected || s.host.__udf !== pc.jam.board) return false;
    if (t?.error || t?.traceError) throw Error(t.error || t.traceError);
    if (!t?.ready || t.mode !== 'path-traced' || t.spp !== 256) return false;
    if (t.board === s) return true;
    if (!pc.requested) { pc.requested = true; s.valid = null; s.schedule(false); }
    return false;
  })()`, 120000, 150);

  if (opts.warmAmp) {
    // Attach audio context + prepare NAM amp BEFORE Play via trusted click on the Fretboard/chord or audition gesture,
    // without starting Jam playback! Clicking a chord card button creates the context and attaches IntervalAmp.
    const chordBox = await evalPage(`(() => {
      const z = window.IntervalScale?.z?.() || 1;
      const el = document.querySelector('.iv-jam-rail .iv-jam-bar button');
      if (!el) return null;
      const b = el.getBoundingClientRect();
      return { x: (b.left + b.width / 2) * z, y: (b.top + b.height / 2) * z };
    })()`);
    assert(chordBox, 'chord card not found');
    await send('Input.dispatchMouseEvent', { type: 'mousePressed', x: chordBox.x, y: chordBox.y, button: 'left', clickCount: 1 });
    await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: chordBox.x, y: chordBox.y, button: 'left', clickCount: 1 });
    await evalPage(`(async () => {
      const B = IntervalBand;
      await B.transport.ensure();
      await B.ensureSounds(B.buildSong(pc.jam.song(), {}).band, 15000, 'british_crunch');
      await IntervalAmp.prepare('crunch', 'british_crunch');
      return IntervalAmp.status().state;
    })()`);
    await waitFor(`IntervalAmp.status().state === 'on'`, 20000, 100);
    await new Promise((r) => setTimeout(r, 800));
  }

  async function runOnePlay(detailed) {
    await evalPage(`(() => {
      const seconds = ${SECONDS};
      const jam = pc.jam, t = IntervalBand.transport, s = pc.board;
      const ticks = [], queue = [], lit = [], dropouts = [], idle = [], workletMsgs = [], ctxOps = [];
      const activity = [];
      const data = pc.data = { ticks, queue, lit, dropouts, idle, activity, workletMsgs, ctxOps, opalStage2aBypassed: pc.opalStage2aBypassed, gpu: pc.gpu, dpr: devicePixelRatio, view: [innerWidth, innerHeight], canvas: [s.cw, s.ch] };
      const round = x => Math.round(x * 100) / 100;
      const underrun = () => {
        const st = t.ctx?.playbackStats || t.ctx?.playoutStats;
        return Number.isFinite(st?.underrunDuration) ? { durMs: round(st.underrunDuration * 1000), totMs: round(st.totalDuration * 1000) } : null;
      };
      const sample = () => round((t.nowFrame() - data.base) * 1000 / t.sr);
      const elapsed = () => round(performance.now() - data.click);
      const heard = new Set();
      let onset = null, step = null, draw = null, prevStamp = null, prevUnder = null;
      if (!t._origSend) t._origSend = t.send;
      if (!s._origFrame) s._origFrame = s.frame;
      pc.finished = false;
      t.send = function(msg) {
        if (t.playing && msg.type === 'events') {
          if (data.base == null) {
            data.base = t.startFrame;
            data.sr = t.sr;
            data.marks = t.arr.marks.map(m => m.name);
            data.queued = elapsed();
            data.ctxStateAtQueue = t.ctx?.state;
            data.lead = round(1000 * (t.startFrame / t.sr - t.ctx.currentTime));
            data.engine = t.diagnostics();
            data.ampAtQueue = window.IntervalAmp?.status();
            const u = underrun();
            data.beginUnderrun = u ? u.durMs : null;
            prevUnder = data.beginUnderrun;
          }
          for (const e of msg.list) if (e.inst === 'gtr' && e.k === 'pluck' && e.f - data.base < seconds * t.sr)
            queue.push([e.f - data.base, e.s, e.n]);
        }
        return t._origSend.apply(this, arguments);
      };
      s.frame = function() {
        if (data.base != null) step = sample();
        return s._origFrame.apply(this, arguments);
      };
      if (${!!detailed}) {
        const ampSteps = data.ampSteps = [];
        const wrapLog = (obj, k, tag) => {
          if (!obj || typeof obj[k] !== 'function' || obj[k]._wrapped) return;
          const orig = obj[k];
          const w = function(...args) {
            const st = performance.now();
            const when = data.base == null ? null : sample();
            const out = orig.apply(this, args);
            const dur = performance.now() - st;
            if (data.click && (dur >= 0.4 || tag.startsWith('amp') || tag === 'renderBoard' || tag === 'onChordChange')) {
              activity.push([round(st - data.click), tag, round(dur), when, tag === 'bandTick' ? jam.pos.chord : undefined]);
            }
            return out;
          };
          w._wrapped = true;
          obj[k] = w;
        };
        wrapLog(jam, 'bandTick', 'bandTick');
        wrapLog(jam, 'renderBoard', 'renderBoard');
        wrapLog(jam, 'onChordChange', 'onChordChange');
        wrapLog(jam, 'paintRail', 'paintRail');
        wrapLog(jam, 'paintChord', 'paintChord');
        wrapLog(jam, 'paintReadout', 'paintReadout');
        wrapLog(s, 'measureAll', 'ink.measureAll');
        wrapLog(s, 'frame', 'ink.frame');
        wrapLog(s, 'reink', 'ink.reink');
        wrapLog(IntervalAmp, 'attach', 'amp.attach');
        wrapLog(IntervalAmp, 'prepare', 'amp.prepare');
        wrapLog(IntervalAmp, 'prefetch', 'amp.prefetch');
      }
      pc.observe = (board, active, trace) => {
        if (data.base == null || !t.playing || !board.nib) return;
        const output = sample();
        if (data.firstLight == null) data.firstLight = { outputMs: output, elapsedMs: elapsed(), amp: IntervalAmp?.status()?.state };
        for (const a of board.nib.voices.values()) {
          if (heard.has(a)) continue;
          const attack = Math.round(a.at * t.sr) - data.base;
          const projected = a.drive && active.some(x => x.k.id === a.drive.id && x.I > 0) && (!trace || trace.lamps.includes(a.drive.id));
          if (!projected) continue;
          heard.add(a);
          if (attack < seconds * t.sr) lit.push([attack, a.s, a.pitch, step, draw, output, trace?.mode || 'standard']);
        }
      };
      if (window.porcelain) {
        if (!window.porcelain._origFrame) window.porcelain._origFrame = window.porcelain.frame;
        const pf = window.porcelain._origFrame;
        window.porcelain.frame = function(bd, act) {
          if (data.base != null && bd === s) draw = sample();
          return pf.apply(this, arguments);
        };
      }
      return (async () => {
        let p = await new Promise(requestAnimationFrame);
        for (let i = 0; i < 40; i++) {
          const x = await new Promise(requestAnimationFrame);
          idle.push(round(x - p));
          p = x;
        }
        document.addEventListener('click', function onClick(e) {
          if (!e.target.closest('[data-k="jam-play"]')) return;
          document.removeEventListener('click', onClick, true);
          data.click = performance.now();
          const u0 = underrun();
          data.clickUnderrun = u0 ? u0.durMs : null;
          data.ampAtClick = IntervalAmp?.status();
          data.hasStatsApi = !!(t.ctx?.playbackStats || t.ctx?.playoutStats || (window.AudioContext && ('playbackStats' in AudioContext.prototype || 'playoutStats' in AudioContext.prototype)));
          if (${!!detailed}) performance.mark('jam-press');
          prevStamp = document.timeline.currentTime;
          requestAnimationFrame(function frame(stamp) { try {
            const gap = round(stamp - prevStamp);
            prevStamp = stamp;
            if (data.base != null) {
              const ms = sample();
              if (data.runningElapsed == null && t.ctx?.state === 'running') data.runningElapsed = elapsed();
              const u = underrun();
              if (u && prevUnder !== u.durMs) { dropouts.push([ms, elapsed(), u.durMs, IntervalAmp?.status()?.state]); prevUnder = u.durMs; }
              if (onset == null && ms >= 0) data.firstTick = onset = elapsed();
              if (onset != null) ticks.push([ms, gap, jam.pos.chord, jam.lookahead]);
              if (ms >= seconds * 1000) {
                const uEnd = underrun();
                data.endUnderrun = uEnd ? uEnd.durMs : null;
                data.endTotalMs = uEnd ? uEnd.totMs : null;
                data.ampAtEnd = IntervalAmp?.status();
                data.peak = t.peak;
                t.send = t._origSend;
                s.frame = s._origFrame;
                if (window.porcelain?._origFrame) window.porcelain.frame = window.porcelain._origFrame;
                pc.observe = null;
                pc.finished = true;
                return;
              }
            }
            requestAnimationFrame(frame);
          } catch (err) { data.frameErr = String(err && err.stack || err); pc.finished = true; } });
        }, true);
        return true;
      })();
    })()`);

    await clickPlay(true);
    await waitFor('pc.finished === true', 20000, 100);
    const res = await evalPage('pc.data');
    const stopT0 = Date.now();
    if (await evalPage('IntervalBand.playing')) await clickPlay(false);
    // Ensure transport stops cleanly after passage
    await waitFor('!IntervalBand.playing && !pc.jam.playing', 15000, 100);
    res.stopClean = true;
    res.stopMs = Date.now() - stopT0;
    // Let Neck settle again before any repeat play
    await waitFor('window.porcelain.ready && window.porcelain.mode === "path-traced" && window.porcelain.board === pc.board', 30000, 150);
    return res;
  }

  async function runStage2ACheck() {
    await evalPage(`(() => {
      window.__s2aRafs = 0;
      requestAnimationFrame(function f() { window.__s2aRafs++; requestAnimationFrame(f); });
    })()`);
    const box = await evalPage(`(() => {
      const z = window.IntervalScale?.z?.() || 1;
      const el = [...document.querySelectorAll('[data-k="jam-play"]')].find(e => { const b = e.getBoundingClientRect(); return b.width > 0 && b.height > 0; });
      const b = el.getBoundingClientRect();
      return { x: (b.left + b.width / 2) * z, y: (b.top + b.height / 2) * z };
    })()`);
    await send('Input.dispatchMouseEvent', { type: 'mousePressed', x: box.x, y: box.y, button: 'left', clickCount: 1 });
    await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: box.x, y: box.y, button: 'left', clickCount: 1 });
    await new Promise((r) => setTimeout(r, 2000));
    const s2 = await evalPage('({ r: window.__s2aRafs, ch: pc.jam.pos.chord, bCap: window.porcelain?.basisCaptures ?? 0, bHit: window.porcelain?.basisHits ?? 0 })');
    await new Promise((r) => setTimeout(r, 2000));
    const s4 = await evalPage('({ r: window.__s2aRafs, ch: pc.jam.pos.chord, bCap: window.porcelain?.basisCaptures ?? 0, bHit: window.porcelain?.basisHits ?? 0 })');
    await new Promise((r) => setTimeout(r, 2000));
    const s6 = await evalPage('({ r: window.__s2aRafs, ch: pc.jam.pos.chord, bCap: window.porcelain?.basisCaptures ?? 0, bHit: window.porcelain?.basisHits ?? 0 })');
    if (await evalPage('IntervalBand.playing')) {
      await send('Input.dispatchMouseEvent', { type: 'mousePressed', x: box.x, y: box.y, button: 'left', clickCount: 1 });
      await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: box.x, y: box.y, button: 'left', clickCount: 1 });
      await waitFor('!IntervalBand.playing', 10000, 100);
    }
    return {
      rAt2s: s2.r,
      rAt4s: s4.r,
      rAt6s: s6.r,
      chordAt6s: s6.ch,
      basisCaptures: s6.bCap,
      basisHits: s6.bHit,
      frozen: s6.r === s4.r,
    };
  }

  async function close() {
    ws.close();
    await new Promise((r) => { proc.once('exit', r); proc.kill(); });
    try { fs.rmSync(prof, { recursive: true, force: true }); } catch {}
  }

  return { runOnePlay, runStage2ACheck, errors, send, on, evalPage, waitFor, close };
}

function summarizeRun(label, d) {
  const gaps = d.ticks.map((t) => t[1]);
  const bigGaps = d.ticks
    .filter((t) => t[1] > 16.7)
    .map(([ms, gap, chord, la]) => ({ ms, gap, chord, lookahead: la, phase: ms < 1000 ? 'opening' : ms < 6250 && (ms + 100) % 2000 < 350 ? 'changes' : 'between' }));
  const phase = (ms) => (ms < 1000 ? 'opening' : ms < 6250 && (ms + 100) % 2000 < 350 ? 'changes' : 'between');
  const byPhase = {};
  for (const k of ['opening', 'changes', 'between']) {
    byPhase[k] = quantileStats(d.ticks.filter((t) => phase(t[0]) === k).map((t) => t[1]));
  }
  const changeGaps = { F: [], G: [], C2: [] };
  const lookaheadGaps = { F: [], G: [], C2: [] };
  for (const [ms, gap] of d.ticks) {
    if (Math.abs(ms - 2000) <= 180) changeGaps.F.push(gap);
    if (Math.abs(ms - 4000) <= 180) changeGaps.G.push(gap);
    if (Math.abs(ms - 6000) <= 180) changeGaps.C2.push(gap);
    if (Math.abs(ms - 1500) <= 180) lookaheadGaps.F.push(gap);
    if (Math.abs(ms - 3500) <= 180) lookaheadGaps.G.push(gap);
    if (Math.abs(ms - 5500) <= 180) lookaheadGaps.C2.push(gap);
  }
  const underDelta = d.endUnderrun != null && d.clickUnderrun != null ? round(d.endUnderrun - d.clickUnderrun) : null;
  const underAfterQueue = d.endUnderrun != null && d.beginUnderrun != null ? round(d.endUnderrun - d.beginUnderrun) : null;
  const seen = new Set(d.lit.map((v) => v.slice(0, 3).join('/')));
  const qSet = new Set(d.queue.map((q) => q.join('/')));
  const missed = d.queue
    .filter((q) => !seen.has(q.join('/')))
    .map(([f, str, midi]) => ({ f, str, midi, ms: round((f * 1000) / (d.sr || 48000)) }));
  const invalidLit = d.lit.filter((a) => a[6] !== 'path-traced' || !qSet.has(a.slice(0, 3).join('/'))).length;
  return {
    label,
    opalStage2aBypassed: d.opalStage2aBypassed,
    gpu: d.gpu,
    sr: d.sr || 48000,
    canvas: d.canvas,
    hasStatsApi: d.hasStatsApi,
    marks: d.marks?.slice(0, 4),
    attacks: d.queue.length,
    lit: d.lit.length,
    missedCount: missed.length,
    missed: missed.slice(0, 20),
    invalidLit,
    peak: round(d.peak),
    clickToQueueMs: d.queued,
    clickToRunningMs: d.runningElapsed,
    firstLightOutputMs: d.firstLight?.outputMs ?? null,
    firstLightElapsedMs: d.firstLight?.elapsedMs ?? null,
    ampAtClick: d.ampAtClick?.state ?? null,
    ampAtQueue: d.ampAtQueue?.state ?? null,
    ampAtEnd: d.ampAtEnd?.state ?? null,
    ampRig: d.ampAtEnd?.rig ?? null,
    underrunClickToEndMs: underDelta,
    underrunQueueToEndMs: underAfterQueue,
    dropouts: d.dropouts,
    workletMsgs: d.workletMsgs,
    ctxOps: d.ctxOps,
    stopClean: !!d.stopClean,
    stopMs: d.stopMs,
    idleMs: quantileStats(d.idle),
    frameMs: quantileStats(gaps),
    over16_7ms: bigGaps.length,
    over25ms: gaps.filter((g) => g > 25).length,
    byPhase,
    changeWindowMaxGap: {
      F: changeGaps.F.length ? Math.max(...changeGaps.F) : null,
      G: changeGaps.G.length ? Math.max(...changeGaps.G) : null,
      C2: changeGaps.C2.length ? Math.max(...changeGaps.C2) : null,
    },
    lookaheadWindowMaxGap: {
      F: lookaheadGaps.F.length ? Math.max(...lookaheadGaps.F) : null,
      G: lookaheadGaps.G.length ? Math.max(...lookaheadGaps.G) : null,
      C2: lookaheadGaps.C2.length ? Math.max(...lookaheadGaps.C2) : null,
    },
    bigGaps: bigGaps.slice(0, 15),
    activity: d.activity?.length ? d.activity : undefined,
  };
}

async function runPair(port, label, opts) {
  const s = await openSession(port, opts);
  try {
    const first = summarizeRun(`${label}:first`, await s.runOnePlay(false));
    await new Promise((r) => setTimeout(r, 1200));
    const repeat = summarizeRun(`${label}:repeat`, await s.runOnePlay(false));
    assert.deepEqual(s.errors, [], 'Page errors in ' + label);
    assert.equal(first.attacks, 309, 'Expected 309 attacks');
    assert.equal(first.sr, 48000, 'Expected 48000 Hz');
    assert(first.lit > 0 && first.invalidLit === 0, 'Invalid lit observations on first: ' + first.invalidLit);
    assert.equal(repeat.attacks, 309, 'Expected 309 attacks on repeat');
    assert.equal(repeat.sr, 48000, 'Expected 48000 Hz on repeat');
    assert(repeat.lit > 0 && repeat.invalidLit === 0, 'Invalid lit observations on repeat: ' + repeat.invalidLit);
    assert.deepEqual(first.marks, ['C', 'F', 'G', 'C']);
    assert(!/SwiftShader|llvmpipe|Basic Render Driver/i.test(first.gpu || ''), 'Software GPU detected: ' + first.gpu);
    return { first, repeat };
  } finally {
    await s.close();
  }
}

async function runTraced(port) {
  const s = await openSession(port, { visual: 'high', audio: 'standard', theme: 'dark', preload: true, warmAmp: false, ampMode: 'nam', preview: true, disableBasis: true });
  try {
    const names = new Map();
    const events = [];
    let pressTs = null;
    s.on('Tracing.dataCollected', ({ value }) => {
      for (const e of value) {
        if (e.name === 'thread_name' && e.args?.name) names.set(`${e.pid}:${e.tid}`, e.args.name);
        if (e.name === 'jam-press') pressTs = e.ts;
        if (e.ph === 'X' && e.dur >= 1500) events.push({ ts: e.ts, pid: e.pid, tid: e.tid, name: e.name, cat: e.cat, durUs: e.dur });
      }
    });
    await s.send('Tracing.start', {
      categories: 'devtools.timeline,blink.user_timing,toplevel,v8,gpu,audio,webaudio.audionode,media',
      transferMode: 'ReportEvents',
    });
    const first = summarizeRun('traced:first', await s.runOnePlay(true));
    await new Promise((r) => setTimeout(r, 1200));
    const repeat = summarizeRun('traced:repeat', await s.runOnePlay(true));
    assert.deepEqual(s.errors, [], 'Page errors in traced');
    assert.equal(first.attacks, 309);
    assert.equal(first.sr, 48000);
    assert(first.lit > 0 && first.invalidLit === 0);
    assert.equal(repeat.attacks, 309);
    assert.equal(repeat.sr, 48000);
    assert(repeat.lit > 0 && repeat.invalidLit === 0);
    const completeP = new Promise((res) => s.on('Tracing.tracingComplete', res));
    await s.send('Tracing.end');
    await completeP;
    const mapped = events
      .filter((e) => pressTs && e.ts >= pressTs - 20000)
      .map((e) => ({
        atMs: round((e.ts - pressTs) / 1000),
        thread: names.get(`${e.pid}:${e.tid}`) || `${e.pid}:${e.tid}`,
        name: e.name,
        cat: e.cat,
        durMs: round(e.durUs / 1000),
      }))
      .sort((a, b) => a.atMs - b.atMs);
    const audioSpikes = mapped.filter((e) => /audio/i.test(e.thread) || /audio|worklet|webaudio/i.test(e.cat)).filter((e) => e.durMs >= 2.0);
    const mainAll = mapped.filter((e) => /CrRendererMain/i.test(e.thread) && e.durMs >= 8.0);
    const gpuSpikes = mapped.filter((e) => /CrGpuMain|VizCompositor/i.test(e.thread) && e.durMs >= 8.0);
    return {
      first,
      repeat,
      trace: {
        totalOver1_5ms: mapped.length,
        audioSpikes: audioSpikes.slice(0, 60),
        mainSpikesStartup: mainAll.filter((e) => e.atMs >= 0 && e.atMs <= 500),
        mainSpikesLookaheadG: mainAll.filter((e) => e.atMs >= 3350 && e.atMs <= 3750),
        mainSpikesChangeG: mainAll.filter((e) => e.atMs >= 3900 && e.atMs <= 4300),
        mainSpikes: mainAll.slice(0, 60),
        gpuSpikes: gpuSpikes.slice(0, 40),
      },
    };
  } finally {
    await s.close();
  }
}

(async () => {
  const exps = new Set((process.argv.find((a) => a.startsWith('--exp='))?.slice(6) || 'S2A,A,B,C,D,E').split(','));
  const server = await startServer();
  const port = server.address().port;
  const report = {
    at: new Date().toISOString(),
    node: process.version,
    opalStage2aBypassed: true,
    sha: {
      'index.html': sha('index.html'),
      'optics/folio.js': sha('optics/folio.js'),
      'rig/fx-worklet.js': sha('rig/fx-worklet.js'),
      'dev/src/page/blocks/08-iv-band-engine.js': sha('dev/src/page/blocks/08-iv-band-engine.js'),
      'dev/src/page/blocks/14-fw-amp.js': sha('dev/src/page/blocks/14-fw-amp.js'),
    },
    experiments: {},
  };
  try {
    if (exps.has('S2A')) {
      console.log('=== Exp S2A: Concurrent Opal Stage 2A basisPair check (disableBasis: false) ===');
      const s2a = await openSession(port, { visual: 'high', audio: 'standard', theme: 'dark', preload: true, warmAmp: false, ampMode: 'nam', preview: true, disableBasis: false });
      try {
        const res = await s2a.runStage2ACheck();
        console.log('Stage2A_check:', JSON.stringify(res));
        report.experiments.Stage2A_check = res;
      } finally {
        await s2a.close();
      }
    }
    if (exps.has('A')) {
      console.log('=== Exp A: 5 untraced preloaded First/Repeat pairs ===');
      report.experiments.A_preloaded = [];
      for (let i = 1; i <= 5; i++) {
        const p = await runPair(port, `A${i}`, { visual: 'high', audio: 'standard', theme: 'dark', preload: true, warmAmp: false, ampMode: 'nam', preview: true, disableBasis: true });
        console.log(`A${i} first : q=${p.first.clickToQueueMs}ms run=${p.first.clickToRunningMs}ms fl=${p.first.firstLightOutputMs}ms lit=${p.first.lit}/309 missed=${JSON.stringify(p.first.missed.map(m => m.ms))} under=${p.first.underrunClickToEndMs}ms p95=${p.first.frameMs.p95}ms worst=${p.first.frameMs.worst}ms >16.7=${p.first.over16_7ms} laG=${p.first.lookaheadWindowMaxGap.G}ms chG=${p.first.changeWindowMaxGap.G}ms amp=${p.first.ampAtClick}->${p.first.ampAtQueue}->${p.first.ampAtEnd}`);
        console.log(`A${i} repeat: q=${p.repeat.clickToQueueMs}ms run=${p.repeat.clickToRunningMs}ms fl=${p.repeat.firstLightOutputMs}ms lit=${p.repeat.lit}/309 missed=${JSON.stringify(p.repeat.missed.map(m => m.ms))} under=${p.repeat.underrunClickToEndMs}ms p95=${p.repeat.frameMs.p95}ms worst=${p.repeat.frameMs.worst}ms >16.7=${p.repeat.over16_7ms} laG=${p.repeat.lookaheadWindowMaxGap.G}ms chG=${p.repeat.changeWindowMaxGap.G}ms amp=${p.repeat.ampAtClick}->${p.repeat.ampAtQueue}->${p.repeat.ampAtEnd}`);
        report.experiments.A_preloaded.push(p);
      }
    }
    if (exps.has('B')) {
      console.log('=== Exp B: 3 untraced unpreloaded cold First/Repeat pairs ===');
      report.experiments.B_unpreloaded = [];
      for (let i = 1; i <= 3; i++) {
        const p = await runPair(port, `B${i}`, { visual: 'high', audio: 'standard', theme: 'dark', preload: false, warmAmp: false, ampMode: 'nam', preview: true, disableBasis: true });
        console.log(`B${i} first : q=${p.first.clickToQueueMs}ms run=${p.first.clickToRunningMs}ms lit=${p.first.lit}/309 under=${p.first.underrunClickToEndMs}ms p95=${p.first.frameMs.p95}ms worst=${p.first.frameMs.worst}ms G=${p.first.changeWindowMaxGap.G}ms`);
        console.log(`B${i} repeat: q=${p.repeat.clickToQueueMs}ms run=${p.repeat.clickToRunningMs}ms lit=${p.repeat.lit}/309 under=${p.repeat.underrunClickToEndMs}ms p95=${p.repeat.frameMs.p95}ms worst=${p.repeat.frameMs.worst}ms G=${p.repeat.changeWindowMaxGap.G}ms`);
        report.experiments.B_unpreloaded.push(p);
      }
    }
    if (exps.has('C')) {
      console.log('=== Exp C: Amp isolation (warmAmp vs modelled control, 2 pairs each, reversed order on pair 2) ===');
      report.experiments.C_warmAmp = [];
      report.experiments.C_modelled = [];
      const order = [
        ['warmAmp', 1], ['modelled', 1],
        ['modelled', 2], ['warmAmp', 2],
      ];
      for (const [kind, idx] of order) {
        if (kind === 'warmAmp') {
          const pw = await runPair(port, `C_warm${idx}`, { visual: 'high', audio: 'standard', theme: 'dark', preload: true, warmAmp: true, ampMode: 'nam', preview: true, disableBasis: true });
          console.log(`C_warm${idx} first : q=${pw.first.clickToQueueMs}ms fl=${pw.first.firstLightOutputMs}ms lit=${pw.first.lit}/309 under=${pw.first.underrunClickToEndMs}ms p95=${pw.first.frameMs.p95}ms worst=${pw.first.frameMs.worst}ms G=${pw.first.changeWindowMaxGap.G}ms amp=${pw.first.ampAtClick}->${pw.first.ampAtQueue}->${pw.first.ampAtEnd}`);
          console.log(`C_warm${idx} repeat: q=${pw.repeat.clickToQueueMs}ms fl=${pw.repeat.firstLightOutputMs}ms lit=${pw.repeat.lit}/309 under=${pw.repeat.underrunClickToEndMs}ms p95=${pw.repeat.frameMs.p95}ms worst=${pw.repeat.frameMs.worst}ms G=${pw.repeat.changeWindowMaxGap.G}ms`);
          report.experiments.C_warmAmp.push(pw);
        } else {
          const pm = await runPair(port, `C_mod${idx}`, { visual: 'high', audio: 'standard', theme: 'dark', preload: true, warmAmp: false, ampMode: 'modelled', preview: true, disableBasis: true });
          console.log(`C_mod${idx}  first : q=${pm.first.clickToQueueMs}ms fl=${pm.first.firstLightOutputMs}ms lit=${pm.first.lit}/309 under=${pm.first.underrunClickToEndMs}ms p95=${pm.first.frameMs.p95}ms worst=${pm.first.frameMs.worst}ms G=${pm.first.changeWindowMaxGap.G}ms amp=${pm.first.ampAtClick}->${pm.first.ampAtQueue}->${pm.first.ampAtEnd}`);
          console.log(`C_mod${idx}  repeat: q=${pm.repeat.clickToQueueMs}ms fl=${pm.repeat.firstLightOutputMs}ms lit=${pm.repeat.lit}/309 under=${pm.repeat.underrunClickToEndMs}ms p95=${pm.repeat.frameMs.p95}ms worst=${pm.repeat.frameMs.worst}ms G=${pm.repeat.changeWindowMaxGap.G}ms`);
          report.experiments.C_modelled.push(pm);
        }
      }
    }
    if (exps.has('E')) {
      console.log('=== Exp E: G-change lookahead preview=false isolation (2 pairs) ===');
      report.experiments.E_noPreview = [];
      for (let i = 1; i <= 2; i++) {
        const pe = await runPair(port, `E_noPrev${i}`, { visual: 'high', audio: 'standard', theme: 'dark', preload: true, warmAmp: false, ampMode: 'nam', preview: false, disableBasis: true });
        console.log(`E_noPrev${i} first : lit=${pe.first.lit}/309 p95=${pe.first.frameMs.p95}ms worst=${pe.first.frameMs.worst}ms >16.7=${pe.first.over16_7ms} laG=${pe.first.lookaheadWindowMaxGap.G}ms chG=${pe.first.changeWindowMaxGap.G}ms`);
        console.log(`E_noPrev${i} repeat: lit=${pe.repeat.lit}/309 p95=${pe.repeat.frameMs.p95}ms worst=${pe.repeat.frameMs.worst}ms >16.7=${pe.repeat.over16_7ms} laG=${pe.repeat.lookaheadWindowMaxGap.G}ms chG=${pe.repeat.changeWindowMaxGap.G}ms`);
        report.experiments.E_noPreview.push(pe);
      }
    }
    if (exps.has('D')) {
      console.log('=== Exp D: Traced diagnostic run (separate from outcomes) ===');
      const d = await runTraced(port);
      console.log(`D audioSpikes(>=2ms)=${d.trace.audioSpikes.length} mainStartup=${d.trace.mainSpikesStartup.length} mainLookG=${d.trace.mainSpikesLookaheadG.length} mainChangeG=${d.trace.mainSpikesChangeG.length} gpuSpikes=${d.trace.gpuSpikes.length}`);
      report.experiments.D_traced = d;
    }
    const reportPath = path.join(OUT_DIR, 'report.json');
    let merged = report;
    if (fs.existsSync(reportPath) && process.argv.some((a) => a.startsWith('--exp='))) {
      try {
        const prev = JSON.parse(fs.readFileSync(reportPath, 'utf8'));
        merged = { ...report, experiments: { ...(prev.experiments || {}), ...report.experiments } };
      } catch {}
    }
    fs.writeFileSync(reportPath, JSON.stringify(merged, null, 2));
    console.log('WROTE', reportPath);
  } finally {
    server.close();
  }
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
