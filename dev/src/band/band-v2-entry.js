// Browser-bundled adapter exposing VocabEngine v2 + Partner v2 as window.IntervalBandV2.
// Built to /band-v2.js (lazy-loaded only when Band engine = 'v2') by dev/tools/build_node.mjs.
import { clamp, mod12, parsePitchClass, resolveChord, mixSeed } from './v2/ir.mjs';
import { createPocketClock } from './v2/pocket.mjs';
import { arrangeVocab } from './v2/retarget.mjs';
import { arrangeMetal } from './v2/metal.mjs';
import { createMirBus } from './v2/mir-bus.mjs';
import { PartnerV2 } from './v2/dialogue.mjs';

const QUAL_MAP = {
  maj: 'maj', '6': '6', '69': '6/9', '6/9': '6/9', maj7: 'maj7', maj9: 'maj9',
  maj7s11: 'maj9#11', 'maj9#11': 'maj9#11', add9: 'add9',
  min: 'min', m: 'min', m6: 'm6', m7: 'm7', min7: 'm7', m9: 'm9', min9: 'm9',
  m11: 'm11', madd9: 'm9', mmaj7: 'm7',
  '7': '7', dom7: '7', '9': '9', '13': '13', '7b9': '7b9', '7#9': '7#9',
  '7b13': '7b13', '7alt': '7alt', aug: '7#5#9', aug7: '7#5#9',
  sus4: 'sus4', sus2: 'sus2', '7sus4': '13sus', '13sus': '13sus',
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
  if (/bossa|samba|latin|bolero|salsa|rumba|choro/.test(s)) return 'bossa';
  if (/reggae|ska|dub|onedrop|rocksteady/.test(s)) return 'reggae';
  if (/blues|shuffle|boogie/.test(s)) return 'blues';
  if (/jazz|swing|bebop|manouche|gypsy|waltz/.test(s)) return 'jazz';
  if (/neo|rnb|lofi|hiphop|ambient|chill|gospel|trap/.test(s)) return 'neosoul';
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

  // Group marks by bar index in chronological order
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
      energy: Number.isFinite(opts?.barEnergies?.[i]) ? opts.barEnergies[i] : (Number.isFinite(legacyArr?.barEnergies?.[i]) ? legacyArr.barEnergies[i] : (Number.isFinite(first.energy) ? first.energy : (sec.energy || 3))),
      mute: sec.mute || {},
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
  lastReport: null,
};

function normalizeListenEvent(ev) {
  if (!ev || ev.beat != null) return ev;
  if (!Number.isFinite(ev.t)) return ev;
  // Anchor disparate hardware/clock origins (AudioWorklet sample time vs performance.now() MIDI time) onto transport beats
  if (
    liveState.listenOriginSec == null
    || ev.t < liveState.listenOriginSec - 1
    || (liveState.lastSourceT != null && Math.abs(ev.t - liveState.lastSourceT) > 120)
  ) {
    liveState.listenOriginSec = ev.t;
  }
  liveState.lastSourceT = ev.t;
  const beat = Math.max(0, ((ev.t - liveState.listenOriginSec) * (liveState.clockTempo || 120)) / 60);
  return { ...ev, beat };
}

function attachListenIfReady() {
  if (liveState.listenUnsub || typeof window === 'undefined' || !window.IntervalListen?.subscribe) return;
  try {
    liveState.listenUnsub = window.IntervalListen.subscribe((ev) => {
      if (!ev || !liveState.mirBus) return;
      if (ev.type === 'noteOn' || ev.type === 'noteOff' || ev.type === 'frame') {
        liveState.mirBus.pushListenEvent(normalizeListenEvent(ev));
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
    liveState.partner = new PartnerV2({ style, seed: seed || 7 });
    liveState.partnerStyle = style;
    liveState.turnCounter = 0;
  }
  // Attach passive subscription to IntervalListen immediately or lazily when Listen wakes on transport paint
  attachListenIfReady();
  if (!liveState.transportHooked && typeof window !== 'undefined' && window.addEventListener) {
    liveState.transportHooked = true;
    try { window.addEventListener('iv:paint-transport', attachListenIfReady); } catch (_) {}
  }
  return { partner: liveState.partner, mirBus: liveState.mirBus };
}

function resetPartner() {
  liveState.partner = null;
  liveState.partnerStyle = null;
  liveState.mirBus = null;
  liveState.listenOriginSec = null;
  liveState.lastSourceT = null;
  liveState.turnCounter = 0;
  liveState.lastReport = null;
}

/**
 * Add light, idiomatic shell-voicing jazz guitar comping when user enables Guitar in a Jazz style.
 */
function appendJazzGuitarComp(chart, events, seed) {
  const pocket = createPocketClock('jazz', mixSeed(seed, 'jazz-gtr'));
  const open = [50, 55, 59]; // D3, G3, B3 (slots 2, 3, 4) — warm middle register
  for (const bar of chart.bars) {
    for (const span of bar.spans) {
      const pcs = [span.thirdPc ?? span.rootPc, span.seventhPc ?? span.fifthPc ?? span.rootPc, span.rootPc];
      const beats = span.durBeats >= 3 ? [span.beatInBar, span.beatInBar + 2] : [span.beatInBar];
      for (const bt of beats) {
        if (bt >= bar.beatsPerBar - 0.05) continue;
        const t = pocket.mapTime(bar, bt, 'gtr');
        if (t >= chart.totalSeconds - 0.05) continue;
        const dur = Math.min(span.spb * 0.85, chart.totalSeconds - t - 0.01);
        for (let si = 0; si < 3; si++) {
          const strIdx = 2 + si;
          let fret = mod12(pcs[si] - mod12(open[si])) + 3;
          if (fret > 10) fret -= 12;
          const midi = open[si] + Math.max(0, fret);
          const nt = t + si * 0.008;
          events.push({ inst: 'gtr', k: 'pluck', s: strIdx, n: midi, t: nt, v: 0.46, mute: 0.25 });
          events.push({ inst: 'gtr', k: 'damp', s: strIdx, t: Math.min(chart.totalSeconds - 0.004, nt + dur), fast: true });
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

function mapGuitarLeadString(midi) {
  const open = [55, 59, 64]; // G3, B3, E4 (slots 3, 4, 5)
  let best = { s: 4, fret: 5 };
  let bestDist = Infinity;
  for (let i = 0; i < open.length; i++) {
    const fret = midi - open[i];
    if (fret >= 0 && fret <= 19) {
      const dist = Math.abs(fret - 7);
      if (dist < bestDist) {
        bestDist = dist;
        best = { s: 3 + i, fret };
      }
    }
  }
  if (bestDist === Infinity) {
    best = midi < 55 ? { s: 3, fret: 0 } : { s: 5, fret: clamp(midi - 64, 0, 22) };
  }
  return best;
}

/**
 * Main live Jam entry point called from dev/src/page/band/03-arranger.js when Band engine === 'v2'.
 */
function arrange(song, opts = {}, legacyArr) {
  if (!legacyArr || !Array.isArray(legacyArr.marks) || !legacyArr.marks.length) {
    return legacyArr;
  }
  const chart = buildChartFromMarks(song, legacyArr, opts);
  if (!chart.bars.length) return legacyArr;

  const countIn = legacyArr.countIn || 0;
  const band = song?.band || {};
  const barOff = opts.barOffset || 0;
  const seed = mixSeed((song?.seed || 1) + barOff * 131 + ((opts.ensemble?.pass || 0) * 997), chart.rawStyle + ':' + chart.bars.length);
  const style = chart.style;

  // Gather any human foreground notes (from Band Response foreground or live MIR Bus)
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
  const mirNotes = mirBus.getAllNotes ? mirBus.getAllNotes() : (mirBus.getCompletedNotes ? mirBus.getCompletedNotes() : []);
  if (mirNotes.length) {
    const recent = mirNotes.slice(-16);
    for (const n of recent) {
      humanEvents.push({
        globalBeat: n.startBeat % Math.max(1, chart.totalBeats),
        dur: n.durBeats || 0.4,
        midi: n.midi,
        vel: n.vel ?? 0.76,
      });
    }
  }

  // Run Partner v2 dialogue when Band Response is active (trade / responsive)
  const choice = opts.ensemble?.jam?.choice || null;
  const practiceSteady = !!(opts.practiceSteady || choice?.mode === 'steady');
  const partnerReplyEvents = [];
  const partnerNotesForCoupling = [];
  let partnerReport = null;
  let activePartnerInst = null;

  if (choice && (choice.mode === 'trade' || choice.mode === 'responsive')) {
    const turnBars = choice.mode === 'trade' ? (choice.turn || 2) : 2;
    const partnerInst = (style === 'metal' && band.gtr?.on !== false)
      ? 'gtr'
      : (band.keys?.on !== false ? 'keys' : (band.synth?.on ? 'synth' : (band.gtr?.on !== false ? 'gtr' : null)));
    activePartnerInst = partnerInst;

    if (partnerInst) {
      for (let b = 0; b < chart.bars.length; b += turnBars) {
        const bar = chart.bars[b];
        const resp = bar.response;
        const isPartnerTurn = choice.mode === 'trade'
          ? (resp?.turn ? resp.turn !== 'Player' : ((Math.floor(b / turnBars) % 2) === 0))
          : (b + turnBars >= chart.bars.length || bar.spans.some((sp) => sp.isPhraseTurn));
        if (!isPartnerTurn) continue;

        let turnBeats = 0;
        for (let k = 0; k < turnBars && b + k < chart.bars.length; k++) turnBeats += chart.bars[b + k].beatsPerBar;

        // Flush pending live MIR notes crossing this turn boundary before querying latest phrase
        if (mirBus.getLiveState && mirBus.getLiveState(bar.globalBeat).pendingNotes > 0 && mirBus.flushBoundary) {
          mirBus.flushBoundary(bar.globalBeat);
        }
        const mirPhrase = mirBus.getLatestPhrase ? mirBus.getLatestPhrase() : null;
        const fgTurn = !mirPhrase ? buildCausalForegroundTurn(humanEvents, bar.globalBeat, bar.beatsPerBar) : { userPhrase: null, liveOverride: null };
        const avoidPlayerMidis = humanEvents
          .filter((ev) => ev.globalBeat < bar.globalBeat + turnBeats && (ev.globalBeat + (ev.dur || 0.4)) > bar.globalBeat)
          .map((ev) => ev.midi);

        const decision = partner.decideTurn({
          chart,
          mirBus,
          turnStartBeat: bar.globalBeat,
          turnBeats,
          turnIdx: liveState.turnCounter++,
          userPhrase: mirPhrase || fgTurn.userPhrase,
          liveOverride: !mirPhrase ? fgTurn.liveOverride : null,
          avoidPlayerMidis,
        });
        partnerReport = {
          intent: decision.intent,
          reason: decision.reason,
          noteCount: decision.notes.length,
          partnerInst,
          recalledDeferred: !!decision.recalledDeferred,
          displaced: !!decision.displaced,
          oracle: partner.getOracleStats(),
        };
        for (const pn of decision.notes) {
          partnerNotesForCoupling.push(pn);
          const nt = pn.t;
          if (nt >= chart.totalSeconds - 0.05) continue;
          const vel = clamp(pn.vel * 0.92, 0.42, 0.92);
          if (partnerInst === 'gtr') {
            const { s, fret } = mapGuitarLeadString(pn.midi);
            partnerReplyEvents.push({ inst: 'gtr', k: 'pluck', s, n: pn.midi, t: nt, v: vel, mute: 0, fr: fret });
            partnerReplyEvents.push({ inst: 'gtr', k: 'damp', s, t: Math.min(chart.totalSeconds - 0.004, nt + pn.durSec), fast: false, relMs: 95 });
            if (Math.abs(pn.bendSemis || 0) >= 0.25) {
              partnerReplyEvents.push({ inst: 'gtr', k: 'bend', s, semitones: pn.bendSemis, t: Math.min(chart.totalSeconds - 0.01, nt + 0.04) });
            }
          } else {
            partnerReplyEvents.push({ inst: partnerInst, k: 'on', n: pn.midi, t: nt, v: vel });
            partnerReplyEvents.push({ inst: partnerInst, k: 'off', n: pn.midi, t: Math.min(chart.totalSeconds - 0.004, nt + pn.durSec), t0: nt });
          }
        }
      }
    }
  }
  liveState.lastReport = partnerReport;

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
      practiceSteady,
    });
  } else {
    const coupled = [...humanEvents];
    for (const pn of partnerNotesForCoupling) {
      coupled.push({ globalBeat: pn.globalBeat, dur: pn.durBeats, midi: pn.midi });
    }
    // In Trade mode on Player's turn, signal high player activity so keys comping opens extra space
    if (choice?.mode === 'trade') {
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
      playerEvents: coupled,
      includeGuitar: band.gtr?.on !== false,
      practiceSteady,
    });
    if (style === 'jazz' && band.gtr?.on !== false) {
      appendJazzGuitarComp(chart, coreArr.events, seed);
    }
    // Per-section custom polymetric riff grid override inside any non-metal song
    if (riffBars.length) {
      const riffChart = { ...chart, bars: riffBars };
      const metalArr = arrangeMetal(riffChart, { seed, transposeToChartKey: true, practiceSteady });
      const inRiffBar = (t) => riffBars.some((b) => t >= b.tStart - 0.01 && t < b.tEnd - 0.01);
      const replacedInsts = new Set(['drums', 'bass', 'gtr', 'gtr2']);
      const kept = coreArr.events.filter((ev) => !(replacedInsts.has(ev.inst) && inRiffBar(ev.t)));
      coreArr = { ...coreArr, events: [...kept, ...metalArr.events] };
    }
  }

  // Merge count-in clicks, active synth track, optional ending tail, v2 core events, and Partner v2 replies
  const merged = [];
  const bodyEndAbs = countIn + chart.totalSeconds;

  for (const ev of legacyArr.events) {
    if (ev.inst === 'click') {
      merged.push(ev);
    } else if (ev.inst === 'synth' && band.synth?.on) {
      merged.push(ev);
    } else if (opts.ending && ev.t >= bodyEndAbs - 0.02) {
      merged.push(ev);
    }
  }

  const gapSpec = opts.gap && opts.gap.play > 0 && opts.gap.rest > 0 ? opts.gap : null;
  const gapPeriod = gapSpec ? (gapSpec.play + gapSpec.rest) : 0;
  const inGapRest = (tBody) => {
    if (!gapSpec) return false;
    let bi = 0;
    for (let i = chart.bars.length - 1; i >= 0; i--) {
      if (tBody >= chart.bars[i].tStart - 0.015) { bi = i; break; }
    }
    return ((barOff + bi) % gapPeriod) >= gapSpec.play;
  };

  const pushBody = (ev) => {
    const instKey = ev.inst === 'gtr2' ? 'gtr' : ev.inst;
    if (band[instKey] && band[instKey].on === false) return;
    if (sectionMutedAt(chart, ev.t, ev.inst)) return;
    if (ev.k !== 'off' && ev.k !== 'damp' && inGapRest(ev.t)) return;
    const t = ev.t + countIn;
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
    seed,
    bars: chart.bars.length,
    partner: partnerReport,
    partnerInst: activePartnerInst,
    formPlan: coreArr.formPlan || null,
  };

  return {
    ...legacyArr,
    events: merged,
    hash: hashEvents(merged),
    brain,
    engine: 'v2',
  };
}

function pushPlayerNote(ev) {
  if (!liveState.mirBus) liveState.mirBus = createMirBus({ tempo: liveState.clockTempo || 120, beatsPerBar: 4 });
  return liveState.mirBus.pushListenEvent(normalizeListenEvent(ev));
}

const api = {
  version: '2.0',
  arrange,
  classifyStyle,
  buildChartFromMarks,
  resetPartner,
  pushPlayerNote,
  status: () => ({
    ready: true,
    partnerStyle: liveState.partnerStyle,
    oracle: liveState.partner?.getOracleStats?.() || null,
    mir: liveState.mirBus?.getLiveState?.() || null,
    lastReport: liveState.lastReport,
  }),
};

if (typeof window !== 'undefined') window.IntervalBandV2 = api;
if (typeof globalThis !== 'undefined') globalThis.IntervalBandV2 = api;
export default api;
