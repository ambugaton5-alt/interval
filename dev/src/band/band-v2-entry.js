// Browser-bundled adapter exposing VocabEngine v2 + Partner v2 as window.IntervalBandV2.
// Built to /band-v2.js (lazy-loaded by default when Band engine = 'v2') by dev/tools/build_node.mjs.
import { clamp, mod12, parsePitchClass, resolveChord, mixSeed } from './v2/ir.mjs';
import { createPocketClock } from './v2/pocket.mjs';
import { arrangeVocab } from './v2/retarget.mjs';
import { arrangeMetal } from './v2/metal.mjs';
import { createMirBus } from './v2/mir-bus.mjs';
import { PartnerV2 } from './v2/dialogue.mjs';
import { GuitarHandPlanner } from './v2/guitar-hand.mjs';
import {
  filterCurrentCycleNotes,
  filterCurrentCycleOnsets,
  extractCarryInMomentum,
  analyzeLivePlayerContext,
} from './v2/live-adapt.mjs';

const QUAL_MAP = {
  maj: 'maj', '6': '6', '69': '6/9', '6/9': '6/9', maj7: 'maj7', maj9: 'maj9',
  maj7s11: 'maj7s11', 'maj9#11': 'maj9#11', add9: 'add9',
  min: 'min', m: 'min', m6: 'm6', m7: 'm7', min7: 'm7', m9: 'm9', min9: 'm9',
  m11: 'm11', madd9: 'madd9', mmaj7: 'mmaj7',
  '7': '7', dom7: '7', '9': '9', '13': '13', '7b9': '7b9', '7#9': '7#9',
  '7b13': '7b13', '7alt': '7alt', aug: 'aug', aug7: 'aug7',
  sus4: 'sus4', sus2: 'sus2', '7sus4': '7sus4', '13sus': '13sus',
  dim: 'dim', dim7: 'dim7', m7b5: 'm7b5', hdim7: 'm7b5', '5': '5',
};

const METER_SPEC = {
  '4/4': { num: 4, den: 4, beats: 4, scale: 1 },
  '3/4': { num: 3, den: 4, beats: 3, scale: 1 },
  '2/4': { num: 2, den: 4, beats: 2, scale: 1 },
  '5/4': { num: 5, den: 4, beats: 5, scale: 1 },
  '6/8': { num: 6, den: 8, beats: 2, scale: 1.5 },
  '7/8': { num: 7, den: 8, beats: 7, scale: 0.5 },
  '9/8': { num: 9, den: 8, beats: 3, scale: 1.5 },
  '12/8': { num: 12, den: 8, beats: 4, scale: 1.5 },
};

function mapQuality(q) {
  return QUAL_MAP[q] || 'maj';
}

function classifyStyle(styleId) {
  const s = String(styleId || 'rock').toLowerCase();
  if (/metal|heavy|thrash|djent|thall|nwobhm|death|prog|punk|hardcore|stoner|doom/.test(s)) return 'metal';
  if (/bossa|samba|latin|bolero|salsa|rumba|choro|tango/.test(s)) return 'bossa';
  if (/reggae|ska|dub|onedrop|rocksteady/.test(s)) return 'reggae';
  if (/blues|shuffle|boogie|slow128/.test(s)) return 'blues';
  if (/jazz|swing|bebop|manouche|gypsy|waltz/.test(s)) return 'jazz';
  if (/neo|rnb|lofi|hiphop|ambient|chill|gospel|trap|sixeight/.test(s)) return 'neosoul';
  if (/funk|disco|afrobeat|house|gogo/.test(s)) return 'funk';
  return 'rock';
}

function meterInfo(meterStr) {
  if (METER_SPEC[meterStr]) return METER_SPEC[meterStr];
  const m = /^(\d+)\/(\d+)$/.exec(String(meterStr || '4/4'));
  if (!m) return METER_SPEC['4/4'];
  const num = +m[1], den = +m[2];
  return { num, den, beats: num, scale: den === 8 ? 0.5 : 1 };
}

/**
 * Compile Interval's live song + legacyArr.marks into a Canonical IR chart whose bar/span
 * timestamps align 1:1 with Jam's playhead, section overrides, and 1-4 chords/bar splits.
 */
function buildChartFromMarks(song, legacyArr, opts = {}) {
  const countIn = legacyArr.countIn || 0;
  const marks = Array.isArray(legacyArr.marks) ? legacyArr.marks : [];
  const defaultKey = {
    tonicPc: parsePitchClass(song?.key?.tonic ?? 'C'),
    mode: song?.key?.mode || 'major',
  };

  const byBar = new Map();
  for (const m of marks) {
    const bi = m.bar ?? 0;
    if (!byBar.has(bi)) byBar.set(bi, []);
    byBar.get(bi).push(m);
  }
  const barKeys = [...byBar.keys()].sort((a, b) => a - b);

  const timelineBars = [];
  const spans = [];
  let globalBeat = 0;

  for (let i = 0; i < barKeys.length; i++) {
    const bKey = barKeys[i];
    const barMarks = byBar.get(bKey).slice().sort((a, b) => (a.seg ?? 0) - (b.seg ?? 0));
    const first = barMarks[0];
    const sec = song?.sections?.[first.si ?? 0] || song?.sections?.[0] || {};
    const tempo = Number.isFinite(sec.tempo) ? sec.tempo : (song?.tempo || 100);
    const mInfo = meterInfo(sec.meter || song?.meter || '4/4');
    const spb = (60 / tempo) * mInfo.scale;
    const beatsPerBar = mInfo.beats;
    const thisBarSec = beatsPerBar * spb;
    const secKey = sec.key && (sec.key.tonic != null || sec.key.mode)
      ? { tonicPc: parsePitchClass(sec.key.tonic ?? defaultKey.tonicPc), mode: sec.key.mode || defaultKey.mode }
      : defaultKey;

    const tStart = Math.max(0, (first.t ?? 0) - countIn);
    const nextFirst = i + 1 < barKeys.length ? byBar.get(barKeys[i + 1])[0] : null;
    const tEnd = nextFirst ? Math.max(tStart + 0.1, (nextFirst.t ?? 0) - countIn) : (tStart + thisBarSec);
    const actualBarSec = Math.max(0.1, tEnd - tStart);
    const effSpb = actualBarSec / Math.max(1, beatsPerBar);

    const secBarCount = sec.bars || barKeys.length;
    const secBarIdx = first.bi ?? i;
    const hasCustomBeat = !!(sec.beat && song?.patterns?.[sec.beat]);

    const barSpans = barMarks.map((m, mi) => {
      const ch = m.chord || { root: 0, q: 'maj' };
      const rootPc = mod12(secKey.tonicPc + (ch.root ?? 0));
      const bassPc = ch.bass != null ? mod12(secKey.tonicPc + ch.bass) : rootPc;
      const quality = mapQuality(ch.q);
      const sStart = Math.max(tStart, (m.t ?? 0) - countIn);
      const sEnd = mi + 1 < barMarks.length
        ? Math.max(sStart + 0.05, (barMarks[mi + 1].t ?? 0) - countIn)
        : tEnd;
      const beatInBar = clamp((sStart - tStart) / effSpb, 0, Math.max(0, beatsPerBar - 0.125));
      const durBeats = Math.max(0.25, (sEnd - sStart) / effSpb);

      const resolved = resolveChord({
        symbol: m.name || '',
        rootPc,
        bassPc,
        quality,
      }, secKey);

      const span = {
        ...resolved,
        barIdx: i,
        si: first.si ?? 0,
        secName: sec.name || 'A',
        secBarIdx,
        secBarCount,
        isSectionTurn: secBarIdx === secBarCount - 1,
        isPhraseTurn: (secBarIdx % 4 === 3) || secBarIdx === secBarCount - 1,
        meter: [mInfo.num, mInfo.den],
        beatsPerBar,
        tempo,
        key: secKey,
        beatInBar,
        durBeats,
        globalBeat: globalBeat + beatInBar,
        tStart: sStart,
        tEnd: sEnd,
        spb: effSpb,
        response: m.response || null,
      };
      spans.push(span);
      return span;
    });

    timelineBars.push({
      barIdx: i,
      si: first.si ?? 0,
      secName: sec.name || 'A',
      secBarIdx,
      secBarCount,
      hasCustomBeat,
      energy: Number.isFinite(opts?.barEnergies?.[i]) ? opts.barEnergies[i] : (Number.isFinite(legacyArr?.barEnergies?.[i]) ? legacyArr.barEnergies[i] : (Number.isFinite(first.energy) ? first.energy : (sec.energy || 3))),
      mute: sec.mute || {},
      parts: Object.fromEntries(['gtr','keys','synth'].map(role =>
        [role, sec.parts?.[role] || song?.band?.[role]?.part || null])),
      meter: [mInfo.num, mInfo.den],
      meterSpec: mInfo,
      isCompound: mInfo.den === 8 && (mInfo.num === 6 || mInfo.num === 9 || mInfo.num === 12),
      beatsPerBar,
      tempo,
      spb: effSpb,
      key: secKey,
      globalBeat,
      tStart,
      tEnd,
      spans: barSpans,
      response: first.response || null,
      riff: sec.riff || null,
      transition: sec.transition || null,
    });
    globalBeat += beatsPerBar;
  }

  const totalSeconds = timelineBars.length ? timelineBars[timelineBars.length - 1].tEnd : Math.max(0.1, (legacyArr.length || 0) - countIn);
  return {
    id: song?.id || song?.title || 'live',
    title: song?.title || 'Live Jam',
    style: classifyStyle(song?.style),
    rawStyle: song?.style || 'pop',
    bars: timelineBars,
    spans,
    totalBeats: globalBeat,
    totalSeconds,
    defaultKey,
  };
}

// Persistent session Partner v2 + MIR Bus state (survives loop cycles for bidirectional Factor Oracle memory)
const liveState = {
  partner: null,
  partnerStyle: null,
  mirBus: null,
  listenUnsub: null,
  transportHooked: false,
  listenOriginSec: null,
  lastSourceT: null,
  clockTempo: 120,
  turnCounter: 0,
  mirRevision: 0,
  lastCompiledMirRevision: 0,
  lastRefreshBar: -1,
  lastRefreshCycle: -1,
  lastSongId: null,
  passPartnerCache: new Map(),
  pending: new Map(),
  lastSilenceRefreshBar: -1,
  liveBeat: null,
  lastLiveAdapt: null,
  lastPartnerLabel: null,
  lastLegacyArr: null,
  lastOpts: null,
  lastReport: null,
};

/**
 * Compute exact monotonic playback beat from IntervalBand.transport, correctly handling
 * the 0.6s loop-seam lookahead (when tr.startFrame has already advanced to the next pass
 * while speakers still play tr.prevArr).
 */
function computeCurrentTransportBeat(tr) {
  if (!tr || !tr.playing || !tr.arr || tr.sr <= 0) return null;
  const nowFrame = typeof tr.nowFrame === 'function' ? tr.nowFrame() : tr.startFrame;
  let arr = tr.arr;
  let startFrame = tr.startFrame;
  let cycleIdx = Math.max(0, tr.cycle || 0);
  if (Number.isFinite(startFrame) && nowFrame < startFrame && tr.prevArr && Number.isFinite(tr.prevStart)) {
    arr = tr.prevArr;
    startFrame = tr.prevStart;
    cycleIdx = Math.max(0, cycleIdx - 1);
  }
  if (!Number.isFinite(startFrame)) return null;
  const countIn = arr.countIn || 0;
  const secInPass = Math.max(0, (nowFrame - startFrame) / tr.sr - countIn);
  const bpb = arr.beatsPerBar || 4;
  const barSec = arr.barSec || (bpb * 60 / (liveState.clockTempo || 120));
  const spb = barSec / Math.max(1, bpb);
  const barsInPass = Math.max(1, Math.round(((arr.length || barSec) - countIn) / Math.max(0.1, barSec)));
  const cycleBeats = cycleIdx * barsInPass * bpb;
  return +(cycleBeats + secInPass / Math.max(0.05, spb)).toFixed(4);
}

/**
 * Anchor live audio input events directly to IntervalBand.transport.startFrame / arr.barSec
 * so Partner hears notes on the EXACT playing chart beat with zero wall-clock drift.
 */
function normalizeListenEvent(ev) {
  if (!ev || ev.beat != null) return ev;
  // 1. Live transport frame-accurate anchor (preferred in browser playback!)
  const tr = typeof window !== 'undefined' ? window.IntervalBand?.transport : null;
  const trBeat = computeCurrentTransportBeat(tr);
  if (trBeat != null) {
    liveState.liveBeat = trBeat;
    return { ...ev, beat: trBeat };
  }
  if (!Number.isFinite(ev.t)) return ev;
  // 2. Fallback origin anchor for offline/stopped tests
  if (
    liveState.listenOriginSec == null
    || ev.t < liveState.listenOriginSec - 1
    || (liveState.lastSourceT != null && Math.abs(ev.t - liveState.lastSourceT) > 120)
  ) {
    liveState.listenOriginSec = ev.t;
  }
  liveState.lastSourceT = ev.t;
  const beat = Math.max(0, ((ev.t - liveState.listenOriginSec) * (liveState.clockTempo || 120)) / 60);
  return { ...ev, beat: +beat.toFixed(4) };
}

function attachListenIfReady() {
  if (liveState.listenUnsub || typeof window === 'undefined' || !window.IntervalListen?.subscribe) return;
  try {
    liveState.listenUnsub = window.IntervalListen.subscribe((ev) => {
      if (!ev) return;
      // Wire live audio input energy into BandProcessor's 2-band dynamic soloist unmasking pocket
      if (typeof window !== 'undefined' && window.IntervalBand?.setSoloist) {
        try {
          if (ev.type === 'state' && !ev.active) {
            window.IntervalBand.setSoloist(0);
          } else if (ev.type === 'onset' || ev.type === 'noteOn') {
            const lvl = clamp((ev.vel ?? Math.sqrt(Math.max(0, ev.rms || 0.04)) * 1.9), 0.15, 1.0);
            window.IntervalBand.setSoloist(lvl);
          } else if (ev.type === 'frame' && Number.isFinite(ev.rms)) {
            window.IntervalBand.setSoloist(ev.rms > 0.015 ? clamp(ev.rms * 4.5, 0, 1) : 0);
          }
        } catch (_) {}
      }
      if (!liveState.mirBus) return;
      // Do not leave a phantom held note when a track ends without noteOff.
      // Keep the performed history, and re-evaluate unsent bars without input.
      if (ev.type === 'state' && ev.status === 'off') {
        liveState.mirBus.reset();
        liveState.listenOriginSec = liveState.lastSourceT = null;
        liveState.lastLiveAdapt = null;
        liveState.passPartnerCache.clear();
        liveState.mirRevision++;
        return;
      }
      if (ev.type === 'noteOn' || ev.type === 'noteOff' || ev.type === 'onset' || ev.type === 'frame') {
        liveState.mirBus.pushListenEvent(normalizeListenEvent(ev));
        if (ev.type === 'noteOn' || ev.type === 'noteOff' || ev.type === 'onset') liveState.mirRevision++;
      }
    });
  } catch (_) {}
}

function ensurePartnerSession(style, tempo, beatsPerBar, seed) {
  liveState.clockTempo = tempo || 120;
  if (!liveState.mirBus) {
    liveState.mirBus = createMirBus({ tempo: tempo || 120, beatsPerBar: beatsPerBar || 4 });
  } else {
    liveState.mirBus.setClock({ tempo: tempo || 120, beatsPerBar: beatsPerBar || 4 });
  }
  if (!liveState.partner || liveState.partnerStyle !== style) {
    liveState.pending.clear();
    liveState.passPartnerCache.clear();
    liveState.partner = new PartnerV2({ style, seed: seed || 7 });
    liveState.partnerStyle = style;
    liveState.turnCounter = 0;
  }
  attachListenIfReady();
  if (!liveState.transportHooked && typeof window !== 'undefined' && window.addEventListener) {
    liveState.transportHooked = true;
    try { window.addEventListener('iv:paint-transport', attachListenIfReady); } catch (_) {}
  }
  return { partner: liveState.partner, mirBus: liveState.mirBus };
}

// Only scheduled attacks can become memories. Symbol metadata survives
// the local event spread and stays out of the audio worker and exports.
const performance = Symbol('played Partner note');
function observeTransport(events, frame, stop = false) {
  const { partner, pending } = liveState;
  if (!partner) return;
  for (const e of events) {
    const note = e[performance];
    if (!note || note.turn.partner !== partner || !Number.isFinite(e.f)) continue;
    const { turn } = note;
    if (turn.done) continue;
    // Wait up to the last attack of this turn. On stop, remember only
    // the prefix that crossed the audible playhead.
    turn.finishFrame = e.f + Math.max(0, Math.round((turn.end - note.t) * turn.sr));
    if (!pending.has(turn)) pending.set(turn, new Map());
    pending.get(turn).set(e.f, { ...note.played, midi: e.n, vel: e.v });
  }
  for (const [turn, attacks] of pending) {
    if (!stop && frame < turn.finishFrame) continue;
    const notes = [...attacks].filter(([f]) => f <= frame).sort((a,b) => a[0]-b[0]).map(([,n]) => n);
    if (turn.partner === partner && notes.length) partner.performed(turn.decision, notes, turn.chart, liveState.turnCounter++);
    turn.done = true;
    pending.delete(turn);
  }
}

function resetPartner() {
  liveState.partner = null;
  liveState.partnerStyle = null;
  liveState.mirBus = null;
  liveState.listenOriginSec = null;
  liveState.lastSourceT = null;
  liveState.turnCounter = 0;
  liveState.mirRevision = 0;
  liveState.lastCompiledMirRevision = 0;
  liveState.lastRefreshBar = -1;
  liveState.lastRefreshCycle = -1;
  liveState.lastSilenceRefreshBar = -1;
  liveState.lastSongId = null;
  liveState.passPartnerCache.clear();
  liveState.pending.clear();
  liveState.liveBeat = null;
  liveState.lastLiveAdapt = null;
  liveState.lastPartnerLabel = null;
  liveState.lastLegacyArr = null;
  liveState.lastOpts = null;
  liveState.lastReport = null;
}

/**
 * Reset per-play refresh cursors & turn cache on fresh Transport.play() so Stop -> Play
 * never silently blocks live refreshes. Clears MIR history only when switching to a different song.
 */
function onTransportStart(song) {
  const nextId = song?.id || song?.title || null;
  if (liveState.lastSongId && nextId && liveState.lastSongId !== nextId) {
    resetPartner();
  } else {
    liveState.lastRefreshBar = -1;
    liveState.lastRefreshCycle = -1;
    liveState.lastSilenceRefreshBar = -1;
    liveState.passPartnerCache.clear();
    liveState.liveBeat = null;
  }
  liveState.lastSongId = nextId;
}

/**
 * Add light, idiomatic shell-voicing jazz guitar comping with playable 4-fret grips when Guitar is on in Jazz.
 * Now responds to liveAdapt dynamics, bar energy, and busy player space.
 */
function appendJazzGuitarComp(chart, events, seed, liveAdapt = null) {
  const pocket = createPocketClock('jazz', mixSeed(seed, 'jazz-gtr'), chart.rawStyle);
  const hand = new GuitarHandPlanner({ initialFret: 5 });
  for (let bIdx = 0; bIdx < chart.bars.length; bIdx++) {
    const bar = chart.bars[bIdx];
    const ba = liveAdapt?.barAdapt?.[bar.barIdx] || null;
    const energy = clamp(bar.energy ?? 3, 1, 5);
    const dynScale = ba?.dynVelScale ?? 1;
    const busyScale = ba?.dense ? 0.65 : (ba?.busy ? 0.80 : 1.0);
    for (const span of bar.spans) {
      const pcs = [span.thirdPc ?? span.rootPc, span.seventhPc ?? span.fifthPc ?? span.rootPc, span.rootPc];
      const beats = (span.durBeats >= 3 && energy > 1.65 && !ba?.dense) ? [span.beatInBar, span.beatInBar + 2] : [span.beatInBar];
      for (const bt of beats) {
        if (bt >= bar.beatsPerBar - 0.05) continue;
        const t = pocket.mapTime(bar, bt, 'gtr');
        if (t >= chart.totalSeconds - 0.05) continue;
        const dur = Math.min(span.spb * 0.85, chart.totalSeconds - t - 0.01);
        const grip = hand.placeChordGrip(pcs, { timeSec: t, minStr: 2, maxStr: 4, minFret: 3, maxFret: 10, maxSpan: 4 });
        const vel = clamp(0.46 * (0.78 + energy * 0.06) * dynScale * busyScale, 0.22, 0.68);
        for (let si = 0; si < grip.length; si++) {
          const g = grip[si];
          const nt = t + si * 0.008;
          events.push({ inst: 'gtr', k: 'pluck', s: g.s, n: g.midi, fr: g.fret, t: nt, v: vel, mute: 0.25 });
          events.push({ inst: 'gtr', k: 'damp', s: g.s, t: Math.min(chart.totalSeconds - 0.004, nt + dur), t0: nt, fast: true });
        }
      }
    }
  }
}

function sectionMutedAt(chart, tBody, inst) {
  const key = inst === 'gtr2' ? 'gtr' : inst;
  for (let i = chart.bars.length - 1; i >= 0; i--) {
    if (tBody >= chart.bars[i].tStart - 0.015) {
      return !!chart.bars[i].mute?.[key];
    }
  }
  return false;
}

function resolveV2PartnerInst(style, band, preserveLegacyGtr, preserveLegacyKeys) {
  if (style === 'metal' && band.gtr?.on !== false && band.gtr?.vol !== 0 && !preserveLegacyGtr) return 'gtr2';
  if (band.keys?.on !== false && band.keys?.vol !== 0 && !preserveLegacyKeys) return 'keys';
  if (band.synth?.on && band.synth?.vol !== 0) return 'synth';
  if (band.gtr?.on !== false && band.gtr?.vol !== 0 && !preserveLegacyGtr) return 'gtr';
  return null;
}

function partnerLabelFor(inst) {
  if (inst === 'gtr' || inst === 'gtr2') return 'Guitar';
  if (inst === 'synth') return 'Synth';
  return 'Keys';
}

function barIdxAtBodyTime(chart, tBody) {
  for (let i = chart.bars.length - 1; i >= 0; i--) {
    if (tBody >= chart.bars[i].tStart - 0.015) return i;
  }
  return 0;
}

function hashEvents(events) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < events.length; i++) {
    const e = events[i];
    h = Math.imul(h ^ Math.round((e.t || 0) * 1000), 16777619) >>> 0;
    h = Math.imul(h ^ (e.n ?? (e.p ? e.p.charCodeAt(0) : 0)), 16777619) >>> 0;
  }
  return h.toString(16);
}

function buildCausalForegroundTurn(humanEvents, turnStartBeat, beatsPerBar = 4) {
  if (!Array.isArray(humanEvents) || !humanEvents.length) return { userPhrase: null, liveOverride: null };
  const lookbackStart = Math.max(0, turnStartBeat - beatsPerBar * 2);
  const windowNotes = humanEvents
    .filter((ev) => ev.globalBeat < turnStartBeat - 1e-4 && (ev.globalBeat + (ev.dur || 0.4)) > lookbackStart)
    .sort((a, b) => a.globalBeat - b.globalBeat);
  if (!windowNotes.length) return { userPhrase: null, liveOverride: null };

  const playingThroughBoundary = windowNotes.some(
    (ev) => ev.globalBeat <= turnStartBeat + 0.08 && (ev.globalBeat + (ev.dur || 0.4)) >= turnStartBeat - 0.06,
  );
  const recentTailEnd = windowNotes.reduce((mx, ev) => Math.max(mx, ev.globalBeat + (ev.dur || 0.4)), 0);
  const closeTail = !playingThroughBoundary && (turnStartBeat - recentTailEnd) < 0.55;
  const startBeat = windowNotes[0].globalBeat;
  const spanBeats = Math.max(0.4, recentTailEnd - startBeat);
  const meanMidi = windowNotes.reduce((s, ev) => s + ev.midi, 0) / windowNotes.length;
  const onsetDensity = clamp(windowNotes.length / (Math.max(beatsPerBar, spanBeats) * 2.0), 0, 1);

  return {
    userPhrase: {
      id: Math.round(startBeat * 100) * 100 + windowNotes.length,
      startBeat,
      endBeat: recentTailEnd,
      spanBeats,
      registerCentroid: +meanMidi.toFixed(2),
      onsetDensity: +onsetDensity.toFixed(3),
      endedCleanly: !(playingThroughBoundary || closeTail),
      notes: windowNotes.map((ev) => ({
        midi: ev.midi,
        startBeat: ev.globalBeat,
        durBeats: ev.dur || 0.4,
        vel: ev.vel ?? 0.78,
        bendSemis: ev.bendSemis || 0,
      })),
    },
    liveOverride: {
      playerActive: playingThroughBoundary || closeTail,
      playingThroughBoundary,
      recentDensity: +onsetDensity.toFixed(3),
      recentRegisterCentroid: +meanMidi.toFixed(2),
    },
  };
}

/**
 * Main live Jam entry point called from dev/src/page/band/03-arranger.js when Band engine === 'v2'.
 * Full 57-style fidelity: preserves authored bespoke drum patterns (sec.beat), ukulele/baritone,
 * bowed strings, organ drawbar/rotary controls, synth, and finite ending hits, while upgrading
 * every style with drum-locked v2 harmony, voicing, bass, guitar, and conversational PartnerV2.
 */
function arrange(song, opts = {}, legacyArr) {
  if (!legacyArr || !Array.isArray(legacyArr.marks) || !legacyArr.marks.length) {
    return legacyArr;
  }
  const chart = buildChartFromMarks(song, legacyArr, opts);
  if (!chart.bars.length) return legacyArr;

  liveState.lastLegacyArr = legacyArr;
  liveState.lastOpts = opts;

  const countIn = legacyArr.countIn || 0;
  const band = song?.band || {};
  const barOff = opts.barOffset || 0;
  const chorusIdx = Number.isFinite(opts.chorus) ? Math.max(0, Math.floor(opts.chorus)) : 0;
  const seed = mixSeed((song?.seed || 1) + barOff * 131 + chorusIdx * 409 + ((opts.ensemble?.pass || 0) * 997), chart.rawStyle + ':' + chart.bars.length);
  const style = chart.style;

  // Detect authored drum patterns (tracks-v2.json bespoke sec.beat) & specialized instruments to preserve
  const preserveDrumBars = new Set();
  for (const bar of chart.bars) {
    if (bar.hasCustomBeat) preserveDrumBars.add(bar.barIdx);
  }
  const preserveLegacyGtr = band.gtr?.on !== false && (band.gtr?.voice === 'uke' || band.gtr?.voice === 'baritone');
  const preserveLegacyKeys = band.keys?.on !== false && band.keys?.voice === 'strings';
  const preserveOrganCtrl = band.keys?.on !== false && band.keys?.voice === 'organ';
  const bodyEndAbs = countIn + chart.totalSeconds;

  // Extract authored drum events (in body-relative time) so v2 Bass/Keys/Guitar lock to them!
  const externalDrumEvents = [];
  if (preserveDrumBars.size > 0) {
    for (const ev of legacyArr.events) {
      if (ev.inst !== 'drums') continue;
      const tBody = ev.t - countIn;
      if (tBody < -0.01 || tBody >= chart.totalSeconds - 0.015) continue;
      if (preserveDrumBars.has(barIdxAtBodyTime(chart, tBody))) {
        externalDrumEvents.push({ ...ev, t: Math.max(0, tBody) });
      }
    }
  }

  // Gather human foreground notes (from Band Response foreground or live MIR Bus)
  const { partner, mirBus } = ensurePartnerSession(style, chart.bars[0].tempo, chart.bars[0].beatsPerBar, seed);
  const humanEvents = [];
  const fg = opts.foreground || opts.rehearsalForeground;
  if (Array.isArray(fg)) {
    for (const f of fg) {
      if (f && Number.isFinite(f.midi)) {
        humanEvents.push({
          globalBeat: f.beat ?? f.startBeat ?? 0,
          dur: f.dur ?? f.durBeats ?? 0.5,
          midi: f.midi,
          vel: f.vel ?? 0.78,
        });
      }
    }
  }
  const tr = typeof window !== 'undefined' ? window.IntervalBand?.transport : null;
  const trBeatNow = computeCurrentTransportBeat(tr);
  if (trBeatNow != null) liveState.liveBeat = trBeatNow;
  const cycleNow = (tr && tr.playing && Number.isFinite(liveState.liveBeat)) ? liveState.liveBeat : null;
  // Advance silence-based phrase finalization from transport clock (essential for audio input!)
  if (cycleNow != null && mirBus.tickSilence) {
    mirBus.tickSilence(cycleNow);
  }
  const mirNotes = mirBus.getAllNotes ? mirBus.getAllNotes(true, cycleNow ?? undefined) : (mirBus.getCompletedNotes ? mirBus.getCompletedNotes() : []);
  const mirOnsets = mirBus.getRecentOnsets ? mirBus.getRecentOnsets() : [];
  const hasLiveMir = mirNotes.length > 0 || mirOnsets.length > 0;
  let cycleRelBeat = null;
  let onsetEvents = [];
  let prevTailActivity = [];
  if (hasLiveMir) {
    const curNotes = filterCurrentCycleNotes(mirNotes, cycleNow, chart.totalBeats);
    for (const n of curNotes) humanEvents.push(n);
    onsetEvents = filterCurrentCycleOnsets(mirOnsets, cycleNow, chart.totalBeats);
    prevTailActivity = extractCarryInMomentum(mirNotes, mirOnsets, cycleNow, chart.totalBeats, chart.bars[0]?.beatsPerBar || 4);
    if (cycleNow != null && chart.totalBeats > 0) {
      cycleRelBeat = cycleNow % chart.totalBeats;
    }
  }
  const mirLiveState = hasLiveMir && mirBus.getLiveState ? mirBus.getLiveState(cycleNow ?? undefined) : null;
  const isLooping = !!(tr?.opts?.loop || tr?.opts?.loopSong || opts.looping);
  const liveAdapt = analyzeLivePlayerContext(chart, humanEvents, {
    style,
    looping: isLooping,
    bassMuted: band.bass?.on === false,
    currentBeat: opts.currentBeat ?? cycleRelBeat,
    onsetEvents,
    prevTailActivity,
    recentDynVel: mirLiveState?.recentDynVel ?? null,
  });

  // Engage Partner v2 dialogue when Band Response is active (opts OR track-authored song.jamResponse!)
  const choice = opts.ensemble?.jam?.choice || song?.jamResponse?.choice || null;
  const practiceSteady = !!(opts.practiceSteady || choice?.mode === 'steady');
  const v2PartnerInst = resolveV2PartnerInst(style, band, preserveLegacyGtr, preserveLegacyKeys);
  const v2PartnerLabel = v2PartnerInst && partnerLabelFor(v2PartnerInst);
  let v2Marks = legacyArr.marks;
  if (choice && (choice.mode === 'steady' || choice.mode === 'responsive' || choice.mode === 'trade')) {
    const v2Reason = (choice.mode !== 'steady' && !v2PartnerInst) ? 'allOff' : null;
    const pass = opts.ensemble?.pass || 0;
    const span = choice.turn === 4 ? 4 : 2;
    const totalBars = chart.bars.length;
    const revision = choice.revision || 0;
    for (let b = 0; b < totalBars; b++) {
      const priorResp = chart.bars[b].response;
      const base = {
        mode: choice.mode,
        pass,
        revision,
        reason: v2Reason,
        partnerInst: v2PartnerInst,
        partnerLabel: v2PartnerLabel,
      };
      if (priorResp?.guide != null) base.guide = priorResp.guide;
      if (priorResp?.phrase) base.phrase = priorResp.phrase;
      let barResp = base;
      if (choice.mode === 'trade' && !v2Reason) {
        const barTotal = pass * totalBars + b;
        const isPlayer = (Math.floor(barTotal / span) % 2) === 1;
        const turn = isPlayer ? 'Player' : v2PartnerLabel;
        const barInTurn = barTotal % span;
        const hasNext = isLooping || (b + 1 < totalBars);
        const nextTurn = hasNext ? ((Math.floor((barTotal + 1) / span) % 2) === 1 ? 'Player' : v2PartnerLabel) : null;
        const next = (nextTurn && nextTurn !== turn) ? nextTurn : null;
        barResp = { ...base, span, turn, barInTurn, next };
      }
      chart.bars[b].response = barResp;
      for (const sp of chart.bars[b].spans) sp.response = barResp;
    }
    v2Marks = legacyArr.marks.map((m) => {
      const bResp = chart.bars[m.bar]?.response;
      if (!bResp) return m;
      const mergedResp = m.response?.guide != null ? { ...bResp, guide: m.response.guide } : bResp;
      return { ...m, response: mergedResp };
    });
  }

  // Keep the written head and its reprise when practising the composed
  // call and response. Live phrasing takes over when we hear a player.
  const chorusKeys = !hasLiveMir && choice?.mode === 'responsive' &&
    chart.bars.some(bar => bar.response?.phrase);

  // Phase 25: Cross-chorus form evolution (gentle 4-chorus breathing arc on looped jams; chorus=0 stays deterministic!)
  const chorusArc = [0, 0.35, 0.65, 0.15];
  const chorusEnergyLift = (chorusIdx > 0 && !practiceSteady && liveAdapt.dynamicLevel !== 'soft')
    ? chorusArc[chorusIdx % chorusArc.length]
    : 0;

  // Apply live dynamic energy modulation + cross-chorus arc to chart bars
  for (let i = 0; i < chart.bars.length; i++) {
    const ed = (liveAdapt.active ? (liveAdapt.barAdapt[i]?.energyDelta || 0) : 0) + chorusEnergyLift;
    if (ed !== 0) {
      chart.bars[i].energy = +clamp((chart.bars[i].energy ?? 3) + ed, 1, 5).toFixed(2);
    }
  }
  liveState.lastLiveAdapt = liveAdapt;
  liveState.lastCompiledMirRevision = liveState.mirRevision;

  const partnerReplyEvents = [];
  const partnerNotesForCoupling = [];
  let partnerReport = null;
  let activePartnerInst = null;
  const replyWindows = [];
  const cycleOffsetBeats = (hasLiveMir && cycleNow != null && chart.totalBeats > 0)
    ? Math.floor(cycleNow / chart.totalBeats) * chart.totalBeats
    : 0;
  const cacheCycle = (hasLiveMir && cycleNow != null && chart.totalBeats > 0)
    ? Math.floor(cycleNow / chart.totalBeats)
    : -1;

  if (choice && (choice.mode === 'trade' || choice.mode === 'responsive')) {
    // In responsive mode with live input, evaluate bar-by-bar so Partner can drop natural gap answers on odd bars!
    const turnBars = choice.mode === 'trade' ? (choice.turn || 2) : (hasLiveMir ? 1 : 2);
    // In Metal, route Partner lead to its own amp channel (`gtr2`) so lead melodies NEVER intermodulate
    // with `gtr` high-gain rhythm chugs (clean twin-guitar separation!)
    const partnerInst = v2PartnerInst;
    activePartnerInst = partnerInst;

    // Use a deterministic fresh PartnerV2 when no live MIR notes exist so offline renders & sound_audit stay bit-exact!
    const observed = hasLiveMir ? mirBus.getLatestPhrase?.() : null;
    if (observed) partner.hear(observed, chart, liveState.turnCounter);
    const activePartner = hasLiveMir ? partner.forecast(liveState.turnCounter) : new PartnerV2({ style, seed });
    let previewTurn = liveState.turnCounter;
    if (cacheCycle >= 0) for (const key of liveState.passPartnerCache.keys()) {
      if (!key.startsWith(cacheCycle + ':')) liveState.passPartnerCache.delete(key);
    }

    if (partnerInst) {
      const leadHand = (partnerInst === 'gtr' || partnerInst === 'gtr2') ? new GuitarHandPlanner({ initialFret: 7, initialString: 4 }) : null;
      for (let b = 0; b < chart.bars.length; b += turnBars) {
        const bar = chart.bars[b];
        const resp = bar.response;
        const turnMonoStart = cycleOffsetBeats + bar.globalBeat;
        const isPastTurn = hasLiveMir && cycleNow != null && turnMonoStart + 0.25 < cycleNow;
        const cacheKey = `${cacheCycle}:${b}`;

        // Reuse cached Partner decision for turns already sent/passed during mid-pass live refreshes
        // so sessionOracle, turnCounter, deferredMotif, and rng are NEVER re-mutated on past turns!
        if (isPastTurn && cacheCycle >= 0 && liveState.passPartnerCache.has(cacheKey)) {
          const cached = liveState.passPartnerCache.get(cacheKey);
          if (cached.report) partnerReport = cached.report;
          if (cached.window) {
            replyWindows.push(cached.window);
          }
          for (const ev of cached.events) partnerReplyEvents.push(ev);
          for (const pn of cached.notes) partnerNotesForCoupling.push(pn);
          continue;
        }

        // Never backfill a missed turn or consume a random draw for it.
        if (isPastTurn && cacheCycle >= 0) continue;
        let isPartnerTurn;
        if (choice.mode === 'trade') {
          isPartnerTurn = resp?.turn ? resp.turn !== 'Player' : ((Math.floor(b / turnBars) % 2) === 0);
        } else if (hasLiveMir && turnBars === 1) {
          // Gap-triggered free-form answer: answer on phrase turnarounds OR whenever player left a clean breathing gap after a phrase
          const latestPhr = mirBus.getLatestPhrase?.();
          const gapSinceEnd = latestPhr ? (turnMonoStart - latestPhr.endBeat) : -1;
          const barActive = !!(liveAdapt.barAdapt[b]?.busy || liveAdapt.barAdapt[b]?.dense);
          isPartnerTurn = !barActive && (
            bar.spans.some((sp) => sp.isPhraseTurn)
            || (latestPhr && latestPhr.endedCleanly && gapSinceEnd >= 0.75 && gapSinceEnd <= (bar.beatsPerBar * 2.5))
          );
        } else {
          isPartnerTurn = b + turnBars >= chart.bars.length || bar.spans.some((sp) => sp.isPhraseTurn);
        }
        if (!isPartnerTurn || (chorusKeys && resp?.phrase === 'space')) continue;

        let turnBeats = 0;
        let turnEndSec = bar.tEnd;
        for (let k = 0; k < turnBars && b + k < chart.bars.length; k++) {
          turnBeats += chart.bars[b + k].beatsPerBar;
          turnEndSec = chart.bars[b + k].tEnd;
        }

        // ONLY flush pending notes at turns we have actually reached (never teleport mirBus.lastBeat into the future!)
        if (hasLiveMir && cycleNow != null && turnMonoStart <= cycleNow + 0.35 && mirBus.getLiveState && mirBus.getLiveState(turnMonoStart).pendingNotes > 0 && mirBus.flushBoundary) {
          mirBus.flushBoundary(turnMonoStart);
        }
        const mirPhrase = hasLiveMir && mirBus.getLatestPhrase ? mirBus.getLatestPhrase() : null;
        const fgTurn = !mirPhrase ? buildCausalForegroundTurn(humanEvents, bar.globalBeat, bar.beatsPerBar) : { userPhrase: null, liveOverride: null };
        const liveOverrideForTurn = hasLiveMir && mirBus.getLiveState
          ? mirBus.getLiveState(turnMonoStart)
          : fgTurn.liveOverride;
        const avoidPlayerMidis = humanEvents
          .filter((ev) => ev.globalBeat < bar.globalBeat + turnBeats && (ev.globalBeat + (ev.dur || 0.4)) > bar.globalBeat)
          .map((ev) => ev.midi);

        const turnIdx = hasLiveMir
          ? previewTurn++
          : (Math.floor(b / Math.max(1, turnBars)) + (opts.ensemble?.pass || 0) * 16);

        // Pass pass-relative turnStartBeat to PartnerV2 when no live MIR (offline determinism),
        // or monotonic aligned phrase age when live MIR is active.
        const decision = activePartner.decideTurn({
          chart,
          mirBus,
          turnStartBeat: bar.globalBeat,
          turnBeats,
          turnIdx,
          userPhrase: mirPhrase
            ? { ...mirPhrase, startBeat: mirPhrase.startBeat - cycleOffsetBeats, endBeat: mirPhrase.endBeat - cycleOffsetBeats }
            : fgTurn.userPhrase,
          liveOverride: liveOverrideForTurn,
          avoidPlayerMidis,
          variation: choice?.variation,
        });
        const thisReport = {
          intent: decision.intent,
          reason: decision.reason,
          noteCount: decision.notes.length,
          partnerInst,
          recalledDeferred: !!decision.recalledDeferred,
          displaced: !!decision.displaced,
          oracle: activePartner.getOracleStats(),
        };
        partnerReport = thisReport;

        const turnWin = decision.notes.length ? [bar.tStart, turnEndSec] : null;
        if (turnWin) replyWindows.push(turnWin);
        const turnEvents = [];
        const turn = hasLiveMir ? { decision, partner, chart, sr: tr?.sr || 48000 } : null;
        for (const pn of decision.notes) {
          partnerNotesForCoupling.push(pn);
          const nt = pn.t;
          if (nt >= chart.totalSeconds - 0.05) continue;
          const vel = clamp(pn.vel * 0.92, 0.42, 0.92);
          const start = turnEvents.length;
          if (partnerInst === 'gtr' || partnerInst === 'gtr2') {
            const placed = leadHand.placeNote(pn.midi, {
              timeSec: nt,
              durSec: pn.durSec,
              bendSemis: pn.bendSemis || 0,
              minStr: 3,
              maxStr: 5,
              style: 'lead',
            });
            turnEvents.push({ inst: partnerInst, k: 'pluck', s: placed.s, n: placed.midi, t: nt, v: vel, mute: 0, fr: placed.fret, dir: placed.dir });
            turnEvents.push({ inst: partnerInst, k: 'damp', s: placed.s, t: Math.min(chart.totalSeconds - 0.004, nt + pn.durSec), t0: nt, fast: false, relMs: 95 });
            if (Math.abs(placed.bendSemis) >= 0.25) {
              turnEvents.push({ inst: partnerInst, k: 'bend', s: placed.s, semi: placed.bendSemis, semitones: placed.bendSemis, glide: 95, t: Math.min(chart.totalSeconds - 0.01, nt + 0.04) });
            }
          } else {
            const lv = +(vel < 0.56 ? clamp(vel * 0.88, 0.28, 0.48) : vel < 0.78 ? clamp(vel * 0.94, 0.52, 0.72) : clamp(vel, 0.76, 0.94)).toFixed(3);
            turnEvents.push({ inst: partnerInst, k: 'on', n: pn.midi, t: nt, v: vel, lv });
            turnEvents.push({ inst: partnerInst, k: 'off', n: pn.midi, t: Math.min(chart.totalSeconds - 0.004, nt + pn.durSec), t0: nt });
          }
          if (turn) {
            const note = { turn, t: nt, played: { startBeat: pn.globalBeat, durBeats: pn.durBeats, bendSemis: pn.bendSemis } };
            turnEvents[start][performance] = note;
          }
        }
        for (const ev of turnEvents) {
          ev.partner = true;
          partnerReplyEvents.push(ev);
        }
        if (turn) turn.end = turnEvents.filter(e => e[performance]).at(-1)?.t || 0;
        if (hasLiveMir && cacheCycle >= 0) {
          liveState.passPartnerCache.set(cacheKey, {
            report: thisReport,
            window: turnWin,
            events: turnEvents,
            notes: decision.notes.slice(),
          });
        }
      }
    }
  }
  liveState.lastReport = partnerReport;
  liveState.lastPartnerLabel = activePartnerInst ? partnerLabelFor(activePartnerInst) : null;

  // Arrange ensemble backing via VocabEngine v2 or Metal polymetric engine
  let coreArr;
  const riffBars = chart.bars.filter((b) => b.riff && Array.isArray(b.riff.steps) && b.riff.steps.length);
  if (style === 'metal') {
    const cycleLen = /thrash|punk/.test(chart.rawStyle) ? 5 : 7;
    coreArr = arrangeMetal(chart, {
      seed,
      substyle: chart.rawStyle,
      cycleLen,
      transposeToChartKey: true,
      playerEvents: humanEvents,
      liveAdapt,
      practiceSteady,
    });
  } else {
    const coupled = [...humanEvents];
    for (const pn of partnerNotesForCoupling) {
      coupled.push({ globalBeat: pn.globalBeat, dur: pn.durBeats, midi: pn.midi });
    }
    // Only inject Trade dummy guide notes when no player audio exists
    if (choice?.mode === 'trade' && !hasLiveMir) {
      for (const bar of chart.bars) {
        if (bar.response?.turn === 'Player') {
          coupled.push({ globalBeat: bar.globalBeat + 0.5, dur: 1.5, midi: 68 });
          coupled.push({ globalBeat: bar.globalBeat + 2.0, dur: 1.5, midi: 70 });
        }
      }
    }
    coreArr = arrangeVocab(chart, {
      seed,
      style,
      rawStyle: chart.rawStyle,
      playerEvents: coupled,
      liveAdapt,
      bassMuted: band.bass?.on === false,
      space: choice?.space,
      variation: choice?.variation,
      suppressKeysTurnWindows: activePartnerInst === 'keys' ? replyWindows : [],
      includeGuitar: band.gtr?.on !== false && !preserveLegacyGtr,
      includeKeys: band.keys?.on !== false && !preserveLegacyKeys,
      preserveDrumBars,
      externalDrumEvents,
      practiceSteady,
    });
    if (style === 'jazz' && band.gtr?.on !== false && !preserveLegacyGtr) {
      appendJazzGuitarComp(chart, coreArr.events, seed, liveAdapt);
    }
    if (riffBars.length) {
      const riffChart = { ...chart, bars: riffBars };
      const metalArr = arrangeMetal(riffChart, { seed, transposeToChartKey: true, liveAdapt, practiceSteady });
      const inRiffBar = (t) => riffBars.some((b) => t >= b.tStart - 0.01 && t < b.tEnd - 0.01);
      const replacedInsts = new Set(['drums', 'bass', 'gtr', 'gtr2']);
      const kept = coreArr.events.filter((ev) => !(replacedInsts.has(ev.inst) && inRiffBar(ev.t)));
      coreArr = { ...coreArr, events: [...kept, ...metalArr.events] };
    }
  }

  // One writer per role and bar. The existing part reader interprets
  // picking, strums, written rests and keyboard patterns. V2 owns free
  // comping, explicit metal riffs, and the independent reply voice.
  const written = (bar, role) => {
    if (!bar || (role !== 'keys' && role !== 'gtr')) return false;
    const part = bar.parts[role];
    if (part === 'none' || (role === 'keys' && chorusKeys && bar.response?.phrase)) return true;
    if (role === 'gtr' && bar.riff) return false;
    if (role === 'gtr' && (song.strum || band.gtr?.strum)) return true;
    // A fresh style preset delegates its own pattern to its idiom. A
    // track, custom figure, section or changed part takes precedence.
    const section = song.sections?.[bar.si];
    if (!song.trackV2Id && !section?.parts?.[role] && !section?.beat && opts.styleParts?.[role] === part) return false;
    return !!part && part !== 'comp';
  };
  const scoreBar = (ev, t) => chart.bars[ev[Symbol.for('interval.score.bar')] ?? barIdxAtBodyTime(chart, t)];
  const inReply = (role, t) => activePartnerInst === role &&
    partnerReplyEvents.length && replyWindows.some(([a,b]) => t >= a - 0.015 && t < b - 0.015);

  // Merge preserved legacy elements (clicks, synth, bespoke sec.beat drums, uke/strings/organ-ctrl, ending hits)
  const merged = [];
  for (const ev of legacyArr.events) {
    const role = ev.inst === 'gtr2' ? 'gtr' : ev.inst;
    const onset = (ev.t0 ?? ev.t) - countIn;
    const bar = scoreBar(ev, onset);
    if (ev.inst === 'click') {
      merged.push(ev);
    } else if (opts.ending && onset >= chart.totalSeconds - 0.02) {
      merged.push(ev);
    } else if (inReply(ev.inst, onset) && !['rot','reg','expr'].includes(ev.k)) {
      continue;
    } else if (written(bar, role)) {
      if (band[role]?.on !== false && !bar.mute[role] && bar.parts[role] !== 'none') {
        merged.push(ev);
      }
    } else if (ev.inst === 'synth' && band.synth?.on) {
      merged.push(ev);
    } else if (preserveLegacyGtr && (ev.inst === 'gtr' || ev.inst === 'gtr2')) {
      merged.push(ev);
    } else if (preserveLegacyKeys && ev.inst === 'keys') {
      merged.push(ev);
    } else if (preserveOrganCtrl && ev.inst === 'keys' && (ev.k === 'rot' || ev.k === 'reg' || ev.k === 'expr')) {
      merged.push(ev);
    } else if (preserveDrumBars.size > 0 && ev.inst === 'drums' && band.drums?.on !== false) {
      const tBody = ev.t - countIn;
      if (tBody >= -0.01 && tBody < chart.totalSeconds - 0.015 && preserveDrumBars.has(barIdxAtBodyTime(chart, tBody))) {
        merged.push(ev);
      }
    }
  }

  const gapSpec = opts.gap && opts.gap.play > 0 && opts.gap.rest > 0 ? opts.gap : null;
  const gapPeriod = gapSpec ? (gapSpec.play + gapSpec.rest) : 0;
  const inGapRest = (tBody) => {
    if (!gapSpec) return false;
    const bi = barIdxAtBodyTime(chart, tBody);
    return ((barOff + bi) % gapPeriod) >= gapSpec.play;
  };

  const pushBody = (ev) => {
    const instKey = ev.inst === 'gtr2' ? 'gtr' : ev.inst;
    if (band[instKey] && band[instKey].on === false) return;
    if (preserveLegacyGtr && instKey === 'gtr') return;
    if (preserveLegacyKeys && instKey === 'keys') return;
    if (preserveDrumBars.size > 0 && ev.inst === 'drums' && preserveDrumBars.has(barIdxAtBodyTime(chart, ev.t))) return;
    const onset = ev.t0 ?? ev.t;
    if (!ev.partner && (written(scoreBar(ev, onset), instKey) || inReply(ev.inst, onset))) return;
    if (sectionMutedAt(chart, onset, ev.inst)) return;
    if (ev.k !== 'off' && ev.k !== 'damp' && inGapRest(ev.t)) return;
    const t = ev.t + countIn;
    // Keep body note-ons cleanly before the finite ending tail so ending chord/bass pitch is unpolluted
    if (opts.ending && ev.k !== 'off' && ev.k !== 'damp' && t >= bodyEndAbs - 0.025) return;
    if (!Number.isFinite(t) || t < 0 || t > legacyArr.length + 0.02) return;
    const copy = { ...ev, t };
    if (copy.t0 != null) copy.t0 = ev.t0 + countIn;
    if (copy.v != null && !Number.isFinite(copy.v)) copy.v = 0.7;
    merged.push(copy);
  };

  for (const ev of coreArr.events) pushBody(ev);
  for (const ev of partnerReplyEvents) pushBody(ev);

  const rank = (e) => (e.k === 'off' || e.k === 'damp' ? 0 : 1);
  merged.sort((a, b) => a.t - b.t || rank(a) - rank(b));

  const brain = legacyArr.brain ? { ...legacyArr.brain } : {};
  brain.v2 = {
    engine: 'v2',
    style,
    rawStyle: chart.rawStyle,
    seed,
    bars: chart.bars.length,
    partner: partnerReport,
    partnerInst: activePartnerInst,
    partnerLabel: liveState.lastPartnerLabel,
    liveAdapt: {
      active: !!liveAdapt.active,
      playerPlaysBass: !!liveAdapt.playerPlaysBass,
      playerCentroid: liveAdapt.playerCentroid,
      playerDensity: liveAdapt.playerDensity,
      playerDynVel: liveAdapt.playerDynVel,
      dynamicLevel: liveAdapt.dynamicLevel || 'steady',
      projectedBars: liveAdapt.projectedBars || 0,
      caughtAccents: liveAdapt.caughtAccents || 0,
      chorusIdx,
      chorusEnergyLift,
    },
    formPlan: coreArr.formPlan || null,
    preservedDrums: preserveDrumBars.size,
  };

  return {
    ...legacyArr,
    marks: v2Marks,
    events: merged,
    hash: hashEvents(merged),
    brain,
    engine: 'v2',
  };
}

/**
 * Live bar-boundary Partner refresh hook called from Transport.tick().
 * When new player notes have arrived via IntervalListen / pushPlayerNote during an active
 * pass, returns a refreshed arrangement so Transport can splice future bars within 1 bar!
 */
function maybeRefreshLiveTurn(song, transportState) {
  if (!song || !transportState || !transportState.arr) return null;
  const arr = transportState.arr;
  const countIn = arr.countIn || 0;
  const barSec = arr.barSec || 2;
  const nowSec = Math.max(0, (transportState.nowSec || 0) - countIn);
  const curBar = Math.floor(nowSec / Math.max(0.1, barSec));
  if (curBar <= liveState.lastRefreshBar && transportState.cycle === liveState.lastRefreshCycle) return null;
  // Require at least 0.45 bar remaining in pass before refreshing
  if ((arr.length || 0) - (transportState.nowSec || 0) < barSec * 0.45) return null;

  const hasNewNotes = liveState.mirRevision > liveState.lastCompiledMirRevision;
  let silenceRefreshDue = false;
  if (!hasNewNotes && liveState.mirBus && liveState.lastLiveAdapt?.active && curBar !== liveState.lastSilenceRefreshBar) {
    const tr = typeof window !== 'undefined' ? window.IntervalBand?.transport : null;
    const nowBeat = computeCurrentTransportBeat(tr) ?? liveState.liveBeat;
    if (nowBeat != null) {
      const st = liveState.mirBus.getLiveState?.(nowBeat);
      if (st && st.pendingNotes > 0 && st.activeCount === 0 && (nowBeat - st.lastNoteEndBeat) >= 0.75) {
        silenceRefreshDue = true;
        liveState.lastSilenceRefreshBar = curBar;
      } else if (st && !st.playerActive && st.activeCount === 0 && (nowBeat - st.lastNoteEndBeat) >= 1.5 && (nowBeat - st.lastNoteEndBeat) <= 6.0) {
        silenceRefreshDue = true;
        liveState.lastSilenceRefreshBar = curBar;
      }
    }
  }
  if (!hasNewNotes && !silenceRefreshDue) return null;

  const baseLegacy = liveState.lastLegacyArr || arr;
  liveState.lastRefreshBar = curBar;
  liveState.lastRefreshCycle = transportState.cycle;
  try {
    return arrange(song, liveState.lastOpts || {}, baseLegacy);
  } catch (_) {
    return null;
  }
}

function attachListen() {
  if (!liveState.mirBus) {
    liveState.mirBus = createMirBus({ tempo: liveState.clockTempo || 120, beatsPerBar: 4 });
  }
  attachListenIfReady();
  return !!liveState.listenUnsub;
}

function pushPlayerNote(ev) {
  if (!liveState.mirBus) liveState.mirBus = createMirBus({ tempo: liveState.clockTempo || 120, beatsPerBar: 4 });
  const norm = normalizeListenEvent(ev);
  const res = liveState.mirBus.pushListenEvent(norm);
  liveState.mirRevision++;
  return res;
}

// Late decision for a prepared desktop performance. Read the same MIR bus
// as the arranger, on the audible clock (including the previous loop during
// lookahead). A rolling four-beat window also works at a section seam.
function sessionCue(tr) {
  const bus = liveState.mirBus;
  const now = computeCurrentTransportBeat(tr);
  if (!bus || now == null) return null;
  const recent = events => events.filter(e => e.startBeat <= now && e.startBeat > now - 4)
    .map(e => ({ ...e, globalBeat: e.startBeat - now + 4, dur: e.durBeats ?? 0.28 }));
  const notes = recent(bus.getAllNotes(true, now));
  const onsetEvents = recent(bus.getRecentOnsets());
  if (!notes.length && !onsetEvents.length) return null;
  const bars = [0, 4].map(globalBeat => ({ globalBeat, beatsPerBar: 4 }));
  return analyzeLivePlayerContext({ bars, totalBeats: 8 }, notes, {
    style: 'blues', currentBeat: 3.99999, onsetEvents,
  }).barAdapt[1];
}

const api = {
  sessionCue,
  observeTransport,
  version: '2.3',
  arrange,
  maybeRefreshLiveTurn,
  onTransportStart,
  computeCurrentTransportBeat,
  attachListen,
  classifyStyle,
  buildChartFromMarks,
  resetPartner,
  pushPlayerNote,
  status: () => ({
    ready: true,
    partnerStyle: liveState.partnerStyle,
    mirRevision: liveState.mirRevision,
    liveAdapt: {
      active: !!liveState.lastLiveAdapt?.active,
      playerPlaysBass: !!liveState.lastLiveAdapt?.playerPlaysBass,
      playerCentroid: liveState.lastLiveAdapt?.playerCentroid ?? null,
      playerDensity: liveState.lastLiveAdapt?.playerDensity ?? 0,
      playerDynVel: liveState.lastLiveAdapt?.playerDynVel ?? null,
      dynamicLevel: liveState.lastLiveAdapt?.dynamicLevel || 'steady',
      projectedBars: liveState.lastLiveAdapt?.projectedBars || 0,
      caughtAccents: liveState.lastLiveAdapt?.caughtAccents || 0,
      notesHeard: liveState.mirBus?.getAllNotes?.().length ?? 0,
      onsetsHeard: liveState.mirBus?.getRecentOnsets?.().length ?? 0,
      partnerIntent: liveState.lastReport?.intent || null,
      partnerReason: liveState.lastReport?.reason || '',
      partnerLabel: liveState.lastPartnerLabel || null,
    },
    oracle: liveState.partner?.getOracleStats?.() || null,
    mir: liveState.mirBus?.getLiveState?.() || null,
    lastReport: liveState.lastReport,
  }),
};

if (typeof window !== 'undefined') window.IntervalBandV2 = api;
if (typeof globalThis !== 'undefined') globalThis.IntervalBandV2 = api;
export default api;
