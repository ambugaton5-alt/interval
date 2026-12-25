// Checks the two interception points INTEGRATION.md recommends, on the unmodified app.
import { chrome, serve, sleep } from './harness.mjs';
const server = await serve(), b = await chrome();
try {
  const p = await b.page(server.base + 'index.html#/jam');
  for (let i = 0; i < 400; i++) { await sleep(100); if (await p.eval('!!(window.IntervalBand?.songId && document.querySelector(".iv-jam-play"))').catch(() => 0)) break; }
  const out = await p.eval(`(async () => {
    const B = IntervalBand, wait = ms => new Promise(r => setTimeout(r, ms)), out = {}, calls = [];
    // Point 1: replace the arrangement only.
    const V2 = await B.ensureBandV2(), real = V2.arrange;
    out.writable = Object.getOwnPropertyDescriptor(V2, 'arrange')?.writable;
    V2.arrange = (song, opts, arr) => {
      calls.push({ chorus: opts.chorus, only: opts.only, realtime: !!opts.realtime, ending: opts.ending, countIn: opts.countIn, tempo: song.tempo, key: song.key.tonic });
      const events = arr.events.filter(e => e.inst === 'click');
      for (const m of arr.marks) events.push({ t: m.t, inst: 'bass', k: 'on', n: 36 + ((m.chord.root + 12) % 12), v: .8 }, { t: m.t + arr.barSec * .9, t0: m.t, inst: 'bass', k: 'off', n: 36 + ((m.chord.root + 12) % 12) });
      events.sort((a, b) => a.t - b.t);
      return { ...arr, events, engine: 'mine' };
    };
    const btn = () => document.querySelector('.iv-jam-play'); btn().click();
    for (let i = 0; i < 300 && !B.position()?.mark; i++) await wait(100);
    out.one = { engine: B.transport.arr.engine, insts: [...new Set(B.transport.arr.events.map(e => e.inst + ':' + e.k))], songPlaying: B.songPlaying };
    const seen = []; out.follow = []; for (let i = 0; i < 40; i++) { await wait(100); const on = [...document.querySelectorAll('.iv-jam-bar')].findIndex(x => x.classList.contains('is-now')) + 1; if (out.follow.at(-1) !== on) out.follow.push(on); const q = B.position(); if (q?.mark && seen.at(-1) !== q.mark.name) seen.push(q.mark.name); }
    out.chart = seen; out.lit = document.querySelector('.iv-jam-bar.is-on, .iv-jam-bar .is-on, .iv-jam-bar[aria-current]')?.outerHTML.slice(0, 90) || null;
    const before = calls.length; B.updateLoop({ tempo: 200 }); await wait(100);
    out.afterTempo = { arrangedAgain: calls.length - before, tempo: B.position()?.tempo, engine: B.transport.arr.engine };
    B.updateLoop({ tonic: { letter: 1, acc: 0 } }); await wait(100); out.afterKey = [B.current().song.key.tonic, B.soundingMarks()?.map(m => m.name)];
    await wait(5500); out.calls = calls; btn().click(); await wait(300); out.stopped = [B.playing, B.position()]; V2.arrange = real;
    // Point 2: own the audio. Jam reads these members of the public object.
    out.members = Object.fromEntries(['playSong', 'stop', 'updateLoop', 'position', 'songPlaying', 'playing', 'soundingMarks', 'isLoading', 'release'].map(k => { const d = Object.getOwnPropertyDescriptor(B, k); return [k, d.get ? 'getter, configurable ' + d.configurable : 'value, writable ' + d.writable]; }));
    let mine = null; const t0 = performance.now(), song = B.buildSong(B.jamSpec().song, B.jamSpec()), bars = B.mods.arranger.soundingBars(song, {}).bars;
    const keep = { playSong: B.playSong, stop: B.stop, position: B.position, soundingMarks: B.soundingMarks };
    const spb = 60 / song.tempo; let start = 0;
    const marks = bars.map((x, i) => ({ t: i * 4 * spb, bar: i, si: x.si, bi: x.bi, seg: 0, chord: x.segs[0], name: B.mods.theory.chordName(x.segs[0], song.key) }));
    B.playSong = async spec => { keep.stop.call(B); start = performance.now(); mine = spec; return true; };
    B.stop = () => { mine = null; return keep.stop.call(B); };
    B.soundingMarks = () => mine ? marks : keep.soundingMarks.call(B);
    out.asked = 0; out.errors = []; addEventListener('error', e => out.errors.push(e.message)); addEventListener('unhandledrejection', e => out.errors.push(String(e.reason?.stack || e.reason).slice(0, 300))); B.position = () => { out.asked++; if (!mine) return keep.position.call(B); const sec = ((performance.now() - start) / 1000) % (marks.length * 4 * spb), m = marks.findLast(x => x.t <= sec), beat = (sec - m.t) / spb;
      return { counting: false, section: m.si, bar: m.bi, loopBar: m.bi, half: 0, change: m.bi, inBar: beat / 4, beat: Math.floor(beat), beats: 4, steps: 16, step: Math.floor(beat * 4), tempo: song.tempo }; };
    for (const k of ['songPlaying', 'playing', 'looping']) Object.defineProperty(B, k, { configurable: true, enumerable: true, get: () => !!mine || (k === 'playing' ? B.transport.playing : false) });
    btn().click(); await wait(600);
    const pick = () => ({ button: btn()?.textContent, playing: document.querySelector('.is-playing') != null, now: [...document.querySelectorAll('.iv-jam-bar')].map(x => x.className + '|' + x.textContent.trim().slice(0, 8)) });
    out.raf = 0; const rf = () => { out.raf++; mine && requestAnimationFrame(rf); }; rf(); out.own = [pick()]; out.ownFollow = []; out.sample = B.position(); for (let i = 0; i < 60; i++) { await wait(100); const on = [...document.querySelectorAll('.iv-jam-bar')].findIndex(x => x.classList.contains('is-now')) + 1; if (out.ownFollow.at(-1) !== on) out.ownFollow.push(on); } out.own.push(pick()); btn().click(); await wait(300); out.own.push({ button: btn()?.textContent, mine: !!mine });
    return out; })()`);
  console.log(JSON.stringify(out, null, 1).slice(0, 7000));
} finally { await b.close(); await server.close(); }
