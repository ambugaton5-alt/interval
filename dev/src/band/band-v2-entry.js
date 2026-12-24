// Browser-bundled adapter exposing VocabEngine v2 + Partner v2 as window.IntervalBandV2.
// Built to /band-v2.js (lazy-loaded by default when Band engine = 'v2') by dev/tools/build_node.mjs.
import { clamp, mod12, parsePitchClass, resolveChord, mixSeed } from './v2/ir.mjs';
import { createPocketClock } from './v2/pocket.mjs';
import { arrangeVocab } from './v2/retarget.mjs';
import { arrangeMetal, planStopReply } from './v2/metal.mjs';
import { createMirBus } from './v2/mir-bus.mjs';
import { phraseEntry, planGapReply, planBluesReply, planTradeReply } from './v2/blues-reply.mjs';
import { tideBacking, tideReply } from './v2/low-tide.mjs';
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
  '6/8': { num: 6, den: 8, beats: 2, scale: 1 },
  '7/8': { num: 7, den: 8, beats: 7, scale: 0.5 },
  '9/8': { num: 9, den: 8, beats: 9, scale: 0.5 },
  '12/8': { num: 12, den: 8, beats: 4, scale: 1 },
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

// Only substitute a generated rhythm section when its vocabulary actually
// covers the requested style. A related family is enough for solo phrasing,
// but a disco, gospel or two-step drummer must keep the style's own score.
const pocketStyles = new Set(['pop','rock','funk','neosoul','shuffle','reggae','bossa','jazz','jazzwaltz']);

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

  const family = classifyStyle(song?.style);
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
    // The gallop is written in the style, including on a plain changes
    // loop. A generic metal beat here used to erase its two short pickups.
    const rhythmPart = !sec.riff && ['chug','power'].includes(sec.parts?.gtr || song.band?.gtr?.part);
    const gallop = rhythmPart && song.style === 'nwobhm' && mInfo.num===4 && mInfo.den===4;
    const hasCustomBeat = !!(sec.beat && song?.patterns?.[sec.beat]);
    const hands = first[Symbol.for('interval.score.hands')];
    const native = !!hands?.groove && !sec.riff && family !== 'metal' &&
      (!pocketStyles.has(song.style) || hands.grouped);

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
      hasCustomBeat: hasCustomBeat || gallop,
      native, writtenGuitar: !!hands?.guitar,
      gallop, funk: hands?.funk, slow: hands?.slow, guitarLead: hands?.lead,
      writtenKeys: !!hands?.keys,
      writtenPocket: native || gallop || !!hands?.bass || (rhythmPart && hasCustomBeat && song.trackV2Id==='v2:heavy-riff-pocket' && song.style==='djent'),
      cut: !!first[Symbol.for('interval.score.cut')],
      recall: !!first[Symbol.for('interval.score.recall')],
      energy: Number.isFinite(opts?.barEnergies?.[i]) ? opts.barEnergies[i] : (Number.isFinite(legacyArr?.barEnergies?.[i]) ? legacyArr.barEnergies[i] : (Number.isFinite(first.energy) ? first.energy : (sec.energy || 3))),
      mute: sec.mute || {},
      parts: Object.fromEntries(['gtr','keys','synth'].map(role =>
        [role, sec.parts?.[role] || song?.band?.[role]?.part || null])),
      meter: [mInfo.num, mInfo.den],
      meterSpec: mInfo,
      isCompound: mInfo.den === 8 && (mInfo.num === 6 || mInfo.num === 12),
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
    style: family,
    rawStyle: song?.style || 'pop',
    twins: song?.style === 'nwobhm' && !!song.band?.gtr?.duet,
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
  listening: false,
  reply: null,
  lastCall: null,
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

const inputStrength = ev => clamp(ev.vel ?? Math.sqrt(Math.max(0, ev.rms ?? .04)) * 1.9, .15, 1);

function attachListenIfReady() {
  if (liveState.listenUnsub || typeof window === 'undefined' || !window.IntervalListen?.subscribe) return;
  try {
    liveState.listening = !!window.IntervalListen.getDiagnostics?.().active;
    liveState.listenUnsub = window.IntervalListen.subscribe((ev) => {
      if (!ev) return;
      // Wire live audio input energy into BandProcessor's 2-band dynamic soloist unmasking pocket
      if (typeof window !== 'undefined' && window.IntervalBand?.setSoloist) {
        try {
          if (ev.type === 'state' && !ev.active) {
            window.IntervalBand.setSoloist(0);
          } else if (ev.type === 'onset' || ev.type === 'noteOn') {
            window.IntervalBand.setSoloist(inputStrength(ev));
          } else if (ev.type === 'frame' && Number.isFinite(ev.rms)) {
            window.IntervalBand.setSoloist(ev.rms > 0.015 ? clamp(ev.rms * 4.5, 0, 1) : 0);
          }
        } catch (_) {}
      }
      if (ev.type === 'state') {
        if (liveState.listening === !!ev.active && ev.status !== 'off') return;
        liveState.listening = !!ev.active;
        if (!ev.active) {
          withdrawReply(window.IntervalBand?.transport);
          liveState.mirBus?.reset();
          liveState.listenOriginSec = liveState.lastSourceT = null;
          liveState.lastLiveAdapt = liveState.lastReport = null;
          // A different input must not inherit motifs from the last one.
          if (liveState.partner) startConversation(liveState.partnerStyle, liveState.partner.seed);
        }
        liveState.lastRefreshBar = -1;
        liveState.mirRevision++;
        return;
      }
      if (!liveState.mirBus) return;
      if (ev.type === 'noteOn' || ev.type === 'noteOff' || ev.type === 'onset' || ev.type === 'frame') {
        pushPlayerNote(ev);
      }
    });
  } catch (_) {}
}

function startConversation(style, seed) {
  liveState.pending.clear();
  liveState.passPartnerCache.clear();
  liveState.reply = liveState.lastCall = null;
  liveState.partner = new PartnerV2({ style, seed: seed || 7 });
  liveState.partnerStyle = style;
  liveState.turnCounter = 0;
}

function ensurePartnerSession(style, tempo, beatsPerBar, seed) {
  liveState.clockTempo = tempo || 120;
  if (!liveState.mirBus) {
    liveState.mirBus = createMirBus({ tempo: tempo || 120, beatsPerBar: beatsPerBar || 4 });
  } else {
    liveState.mirBus.setClock({ tempo: tempo || 120, beatsPerBar: beatsPerBar || 4 });
  }
  if (!liveState.partner || liveState.partnerStyle !== style) startConversation(style, seed);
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
// The gap to the next pick distinguishes a clipped note from a fast
// connected pair. Let a held or bent string ring through its own gate.
function guitarTouch(note, next, bend) {
  const length = next ? note.dur / (next.beat - note.beat) : note.dur;
  const clipped = !bend && note.dur < .36 && length < .48;
  const ghost = clipped && note.v < .48;
  return {
    mute: ghost ? .57 : clipped ? .34 : 0,
    fast: clipped,
    relMs: ghost ? 32 : clipped ? 48 : Math.round(70 + 64 * Math.min(1, length)),
  };
}

function renderReply(decision, chart, partnerInst, leadHand, partner, sr = 48000, { expressive = false, duet = false } = {}) {
  const turnEvents = [];
  const lowB = expressive && chart.rawStyle === 'djent';
  const slow = !duet && partnerInst === 'gtr2' && chart.bars[0].slow;
  let previous = null;
  const turn = partner ? { decision, partner, chart, sr } : null;
  for (const [i, pn] of decision.notes.entries()) {
    const nt = pn.t;
    if (nt >= chart.totalSeconds - 0.05) continue;
    const vel = decision.pianoTouch ? pn.vel : duet && partnerInst === 'keys'
      ? clamp(.52 + .39 * pn.vel, .52, .92)
      : clamp(pn.vel * 0.92, expressive ? 0.28 : 0.42, 0.92);
    const end = Math.min(chart.totalSeconds - 0.004, nt + pn.durSec);
    let bend = 0;
    const start = turnEvents.length;
    if (partnerInst === 'gtr' || partnerInst === 'gtr2') {
      // Work inside the recorded fret ranges without changing the
      // player's contour or the arrival pitch chosen by the planner.
      const reach = (chart.twins || slow) && leadHand.tuning.flatMap((n,s) =>
        pn.midi-n>=8 && pn.midi-n<=15 ? [s] : []);
      const placed = leadHand.placeNote(pn.midi, {
        timeSec: nt,
        durSec: pn.durSec,
        bendSemis: pn.bendSemis || 0,
        minStr: reach?.length ? reach[0] : lowB ? 1 : pn.midi < 55 ? 2 : 3,
        maxStr: reach?.length ? reach.at(-1) : lowB ? 3 : 5,
        style: 'lead',
      });
      bend = placed.bendSemis;
      const source = decision.reference?.notes;
      const touch = expressive ? guitarTouch(source[i], source[i+1], bend) : null;
      turnEvents.push({ inst: partnerInst, k: 'pluck', s: placed.s, n: placed.midi, t: nt, v: vel,
        fr: placed.fret, dir: placed.dir,
        // Play the warm DI take throughout the slide, even on an accent.
        ...(lowB ? { mute: .34, lv: .42 } : { mute: pn.chop ? (vel<.5 ? .34 : .12) : touch?.mute ?? 0 }),
        ...(pn.slide ? {preBendSemi:pn.slide, bendMs:Math.min(slow ? 235 : 85, pn.durSec*480), swellMs:14} : {}) });
      if (reach?.length) {
        const hit = turnEvents[start];
        const connected = previous && nt-previous.end < .075;
        const interval = connected ? hit.n-previous.n : 0;
        const same = connected && previous.s===hit.s;
        hit.lead = {dir:Math.sign(interval), same:same?1:0, duration:end-nt};
        if (slow && pn.slide) hit.lead.move = -pn.slide;
        else if (same && interval && Math.abs(interval)<=2 && !pn.slide) {
          hit.swellMs = 9;
          // Let a long final note sing. Keep short replies picked and
          // never put a second bend on top of a written one.
          if (!bend && i===decision.notes.length-1 && end-nt>=.29) hit.lead.move=interval;
        }
        previous = {end,n:placed.midi,s:placed.s};
      } else previous = null;
      turnEvents.push({ inst: partnerInst, k: 'damp', s: placed.s, t: end, t0: nt,
        fast: pn.chop || touch?.fast || false, relMs: pn.chop ? 31 : lowB ? Math.min(64, pn.durSec*400) : touch?.relMs ?? 95 });
      if (Math.abs(bend) >= 0.25) {
        const delay = expressive ? clamp(pn.durSec * .19, .026, .075) : .04;
        const glide = expressive ? Math.round(clamp(pn.durSec * 430, 55, 155)) : 95;
        turnEvents.push({ inst: partnerInst, k: 'bend', s: placed.s, semi: bend, semitones: bend, glide, t: Math.min(chart.totalSeconds - 0.01, nt + delay) });
      }
    } else {
      const lv = +(vel < 0.56 ? clamp(vel * 0.88, 0.28, 0.48) : vel < 0.78 ? clamp(vel * 0.94, 0.52, 0.72) : clamp(vel, 0.76, 0.94)).toFixed(3);
      turnEvents.push({ inst: partnerInst, k: 'on', n: pn.midi, t: nt, v: vel, lv });
      turnEvents.push({ inst: partnerInst, k: 'off', n: pn.midi, t: end, t0: nt });
    }
    if (turn) {
      turn.end = expressive ? end : nt;
      turnEvents[start][performance] = { turn, t: nt, played: {
        startBeat: pn.globalBeat, durBeats: pn.durBeats, bendSemis: bend,
      } };
    }
  }
  for (const ev of turnEvents) ev.partner = true;
  return turnEvents;
}

// The trio needs the full transport horizon. A reply can wait until just
// before its next attack. Never send an attack without its own release.
const responseScore = Symbol('live reply');
const listeningReport = inst => ({ intent: 'listen', reason: '', noteCount: 0, partnerInst: inst });

let replySerial = 0;

function withdrawReply(tr) {
  const reply = liveState.reply;
  if (!reply) return;
  const submitted = liveState.pending.get(reply.turn);
  if (tr && reply.owner && reply.sent.length) {
    if (tr.nowFrame() < reply.endFrame) reply.turn.decision.interrupted = true;
    // The renderer can be ahead of the speakers. Retract only the suffix
    // it can still cancel. A new loop may already own tr.arr.
    const at = tr.ctx ? Math.round(tr.ctx.currentTime * tr.sr) : tr.nowFrame();
    tr.post?.({ type: 'yieldReply', gen: tr.gen, owner: reply.owner });
    for (const { f, note, score, bendFrame } of reply.sent.reverse()) {
      if (f >= at) {
        if (score.at(-1) === note) score.pop();
        submitted?.delete(f);
      } else {
        const held = (at - f) / tr.sr;
        note.end = Math.min(note.end, note.t + held);
        if (bendFrame >= at) note.bend = 0;
        const played = submitted?.get(f);
        if (played) {
          played.durBeats = Math.min(played.durBeats, held / reply.spb);
          played.bendSemis = note.bend;
        }
      }
    }
  }
  if (submitted?.size) reply.turn.finishFrame = Math.max(...submitted.keys());
  else if (submitted) liveState.pending.delete(reply.turn);
  liveState.lastReport = listeningReport(reply.inst);
  liveState.reply = null;
}

function scheduleReplies(tr, events) {
  const score = tr.arr?.[responseScore];
  const { partner, mirBus } = liveState;
  if (!score || !partner || !mirBus || !tr.playing) return events;
  const now = computeCurrentTransportBeat(tr);
  if (now == null) return events;
  const { chart, inst, space, inGapRest, texas, lowB, duet } = score;
  mirBus.tickSilence(now);
  const call = mirBus.getLatestPhrase();
  const origin = (tr.cycle || 0) * chart.totalBeats;
  // Revisit once at the written return, even when the last phrase ended
  // several bars ago. An occupied window is spent, never postponed.
  const since = score.reprise && !score.revisited ? now - origin - score.reprise.globalBeat : -1;
  const recall = since >= 0 && since < .75 ? score.reprise : null;
  if (recall) score.revisited = true;
  if (!liveState.reply && (!call || call.id === liveState.lastCall && !recall)) return events;
  const state = mirBus.getLiveState(now);
  if (state.playerActive || state.playingThroughBoundary || state.pendingNotes || state.activeCount) {
    withdrawReply(tr);
    return events;
  }
  const { sr, startFrame } = tr;
  const safe = tr.scheduleFrame();
  const body = startFrame + Math.round((tr.arr.countIn || 0) * sr);
  if (call && call.endBeat <= now && (call.id !== liveState.lastCall || recall)) {
    // Don't spend a call before the pass that owns its first answer.
    const earliest = origin + (safe - body) / (sr * chart.bars[0].spb);
    const end = origin + chart.totalBeats;
    const plan = score.tide ? tideReply : lowB ? planStopReply :
      !duet && chart.rawStyle === 'shuffle' ? planBluesReply : planGapReply;
    let start;
    if (plan === planGapReply) {
      start = phraseEntry(chart, Math.max(origin, earliest));
      if (start >= end) return events;
    } else if (score.tide ? (safe - body) / sr >= chart.totalSeconds - .25 :
        call.notes.at(-1).startBeat >= end - chart.bars.at(-1).beatsPerBar) return events;
    liveState.lastCall = call.id;
    // A muted strum can close a gap without yielding a new pitch.
    if (state.lastOnsetBeat > call.endBeat + .08) return events;
    const decision = plan(chart, call, { origin, start, earliest, inst, space, recall, duet, variation: score.variation,
      motif: partner.motif, turn: liveState.turnCounter, history: partner.history,
      phrases: plan === planGapReply || (texas && call.notes.length === 2) ? mirBus.getPhrases() : null });
    if (!decision || inGapRest(decision.notes[0].t)) return events;
    partner.hear(call, chart, liveState.turnCounter);
    const hand = inst === 'gtr' || inst === 'gtr2' ? new GuitarHandPlanner({ initialFret: 7, initialString: 4 }) : null;
    // Keep the written rhythm part on its own strings on the light path.
    // Prepared guitar lives on stems, so its lead keeps the centred amp.
    const voice = texas && !duet && inst === 'gtr' && !tr.session ? 'gtr2' : inst;
    const rows = renderReply(decision, chart, voice, hand, partner, sr, { expressive: texas || lowB, duet });
    const owner = 'reply-' + ++replySerial;
    const groups = [];
    for (const e of rows) {
      const f = body + Math.round(e.t * sr);
      if (e[performance]) groups.push({ f, events: [] });
      e.f = f;
      if (owner) e.owner = owner;
      groups.at(-1).events.push(e);
    }
    if (groups.length) {
      const last = decision.notes.at(-1);
      // The loop can advance startFrame before the final note releases.
      // Pin the release to the sample clock of the original attack.
      liveState.reply = { groups, inst, owner, sent: [], spb: chart.bars[0].spb, turn: rows[0][performance].turn,
        endFrame: body + Math.round((last.t + last.durSec) * sr) };
    }
  }
  const reply = liveState.reply;
  if (!reply) return events;
  if (tr.nowFrame() >= reply.endFrame) {
    withdrawReply();
    return events;
  }
  // The score already reserves the lead voice. Keep the written
  // accompaniment and its releases intact, even at the loop seam.
  // Transport ticks every 90 ms. Keep one tick plus a small jitter margin.
  while (reply.groups.length && reply.groups[0].f <= safe + 0.115 * sr) {
    const group = reply.groups.shift();
    if (group.f < safe - 0.02 * sr) { withdrawReply(); break; }
    events.push(...group.events);
    // Live answers bypass arr.events. Keep only submitted notes for
    // the visible score, timed against this pass, including its count-in.
    const [attack, release, bend] = group.events;
    const { intent, reason, recalledDeferred, reference } = reply.turn.decision;
    const note = { t: (attack.f - startFrame) / sr, end: (release.f - startFrame) / sr,
      n: attack.n, v: attack.v, bend: bend?.semi || 0, intent, reference };
    // Display only. Share the scheduled gesture, never the audio event
    // or a second clock. Keep it out of the exported phrase.
    if (attack.preBendSemi || bend || attack.mute) {
      Object.defineProperty(note, Symbol.for('interval.visual.touch'), { value: {
        slide: attack.preBendSemi, slideTime: (attack.bendMs || 85) * .001, mute: attack.mute,
        delay: bend ? (bend.f - attack.f) / sr : 0, glide: (bend?.glide ?? 95) * .001,
      } });
    }
    tr.arr.scheduledReplies.push(note);
    if (reply.owner) reply.sent.push({ f: attack.f, note, score: tr.arr.scheduledReplies, bendFrame: bend?.f });
    liveState.lastReport = { intent, reason, recalledDeferred, partnerInst: inst,
      noteCount: reply.turn.decision.notes.length - reply.groups.length };
  }
  return events;
}

function observeTransport(events, frame, stop = false) {
  if (stop) withdrawReply();
  const { partner, pending } = liveState;
  if (!partner) return;
  for (const e of events) {
    const note = e[performance];
    if (!note || note.turn.partner !== partner || !Number.isFinite(e.f)) continue;
    const { turn } = note;
    if (turn.done) continue;
    // Re-entry can shorten even the last note. On stop, remember only
    // the prefix that crossed the audible playhead.
    turn.finishFrame = e.f + Math.max(0, Math.round((turn.end - note.t) * turn.sr));
    if (!pending.has(turn)) pending.set(turn, new Map());
    pending.get(turn).set(e.f, { ...note.played, midi: e.n, vel: e.v });
  }
  for (const [turn, attacks] of pending) {
    if (!stop && frame < turn.finishFrame) continue;
    const notes = [...attacks].filter(([f]) => f <= frame).sort((a,b) => a[0]-b[0]).map(([,n]) => n);
    if (turn.partner === partner && notes.length) {
      const decision = turn.decision;
      // An interrupted callback still owes the player its ending.
      const heard = decision.recalledDeferred && notes.length < decision.notes.length
        ? { ...decision, recalledDeferred: false } : decision;
      partner.performed(heard, notes, turn.chart, liveState.turnCounter++);
    }
    turn.done = true;
    pending.delete(turn);
  }
}

function resetPartner() {
  liveState.reply = liveState.lastCall = null;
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
 * cannot revive an old call. A loop rebuild does not call this hook.
 */
function onTransportStart(song) {
  const nextId = song?.id || song?.title || null;
  if (liveState.listening || song?.style === 'shuffle' || liveState.lastSongId && nextId && liveState.lastSongId !== nextId) {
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

// Work on the notes that actually survived the merge. Scoring the piano
// against a discarded guitar pattern used to leave both hands in unison.
function finishBacking(events, chart, countIn, rank) {
  const cuts = new Map(), ends = new Map();
  const cut = e => cuts.get(e.t0 ?? e.t)?.has(e.n);
  let moved = false, nextBass;
  for (let i = events.length - 1; i >= 0; i--) {
    const e = events[i];
    if (e.partner) continue;
    if (e.inst === 'bass') {
      if (e.k === 'off') {
        if (e.t0 != null) ends.set(e.t0, i);
        if (e.n === -1) nextBass = null;
      } else if (e.k === 'on') {
        // A late release of a repeated pitch silences its successor in
        // the monophonic sampler. Keep deliberate synth slides intact.
        const idx = ends.get(e.t), off = events[idx];
        ends.delete(e.t);
        if (off && nextBass && !nextBass.slide && off.t >= nextBass.t && nextBass.t - e.t > .012) {
          events[idx] = { ...off, t: nextBass.t - .006 };
          moved = true;
        }
        nextBass = e;
      }
    }
    if (e.inst !== 'keys' || e.k !== 'on' || e.art || e.tie) continue;
    const bar = chart.bars[e[Symbol.for('interval.score.bar')] ?? barIdxAtBodyTime(chart, e.t - countIn)];
    if (!bar || bar.writtenKeys || bar.parts.keys !== 'comp' || bar.response?.phrase) continue;
    // Reduce only a rolled chord. Keep at least a two-note shell. The
    // guitar is already sounding the omitted tone. Match by time AND
    // pitch because all the keys of a block chord share one timestamp.
    let first = i, voices = 0, doubled = false;
    while (first && events[first - 1].t >= e.t - .035) first--;
    for (let j = first; j < events.length && events[j].t <= e.t + .035; j++) {
      const u = events[j];
      if (u.partner) continue;
      if (u.inst === 'keys' && u.k === 'on' && !cut(u)) voices++;
      if (u.inst === 'gtr' && u.k === 'pluck' && !u.mute && u.n === e.n) doubled = true;
    }
    if (doubled && voices > 2) {
      if (!cuts.has(e.t)) cuts.set(e.t, new Set());
      cuts.get(e.t).add(e.n);
    }
  }
  if (cuts.size) events = events.filter(e => e.inst !== 'keys' || e.partner ||
    (e.k !== 'on' && e.k !== 'off') || !cut(e));
  if (moved) events.sort((a,b) => a.t - b.t || rank(a) - rank(b));
  return events;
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
  const scoreBar = (ev, t) => chart.bars[ev[Symbol.for('interval.score.bar')] ?? barIdxAtBodyTime(chart, t)];
  const preserveDrumBars = new Set();
  for (const bar of chart.bars) {
    if (bar.hasCustomBeat || bar.native) preserveDrumBars.add(bar.barIdx);
  }
  const preserveLegacyGtr = band.gtr?.on !== false && (band.gtr?.voice === 'uke' || band.gtr?.voice === 'baritone');
  const preserveLegacyKeys = band.keys?.on !== false && band.keys?.voice === 'strings';
  const bodyEndAbs = countIn + chart.totalSeconds;

  // Extract authored drum events (in body-relative time) so v2 Bass/Keys/Guitar lock to them!
  const externalDrumEvents = [];
  if (preserveDrumBars.size > 0) {
    for (const ev of legacyArr.events) {
      if (ev.inst !== 'drums') continue;
      const tBody = ev.t - countIn;
      if (tBody < -0.01 || tBody >= chart.totalSeconds - 0.015) continue;
      if (preserveDrumBars.has(scoreBar(ev, tBody)?.barIdx)) {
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
  // The scheduler builds pass N+1 up to 600 ms before we hear its first
  // beat. Plan against the destination pass, but never age an input note
  // or close a phrase with that future clock.
  const planBeat = cycleNow == null || !opts.realtime ? cycleNow :
    Math.max(cycleNow, (opts.ensemble?.cycle ?? tr.cycle ?? 0) * chart.totalBeats);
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
    const curNotes = filterCurrentCycleNotes(mirNotes, planBeat, chart.totalBeats);
    for (const n of curNotes) humanEvents.push(n);
    onsetEvents = filterCurrentCycleOnsets(mirOnsets, planBeat, chart.totalBeats);
    prevTailActivity = extractCarryInMomentum(mirNotes, mirOnsets, planBeat, chart.totalBeats, chart.bars[0]?.beatsPerBar || 4);
    if (planBeat != null && chart.totalBeats > 0) {
      cycleRelBeat = planBeat % chart.totalBeats;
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
  const jamChoice = opts.ensemble?.jam?.choice;
  const tide = song.trackV2Id === 'v2:low-tide' && chart.bars.every(b => b.meter[0] === 6 && b.meter[1] === 8);
  const choice = tide && opts.ensemble?.jam ? jamChoice : jamChoice || song?.jamResponse?.choice || null;
  // Written stops and section mutes belong to the accompaniment. In a
  // duet, listen for the player's own gaps throughout the chart.
  const duet = !!opts.ensemble?.duet;
  const lowB = !duet && song.trackV2Id === 'v2:heavy-riff-pocket' && chart.rawStyle === 'djent' &&
    song.patterns?.cut?.performance?.cut === 1 && choice?.mode === 'responsive';
  const reprise = lowB && chart.bars.find(b => b.recall && b.writtenPocket);
  const liveGaps = opts.realtime && choice?.mode === 'responsive' &&
    (tide || duet || lowB || liveState.listening || hasLiveMir) &&
    chart.bars.every(b => b.beatsPerBar === chart.bars[0].beatsPerBar);
  const practiceSteady = !!(opts.practiceSteady || choice?.mode === 'steady');
  // Preserve the comping hand on these two guitar-led charts. A duet
  // or a muted guitar still uses the player's normal voice selection.
  const guitarLead = !duet && !opts.ensemble?.jam?.voice && chart.bars[0].guitarLead;
  const candidate = guitarLead ? 'gtr2' : resolveV2PartnerInst(style, band, preserveLegacyGtr, preserveLegacyKeys);
  const v2PartnerInst = lowB && candidate !== 'gtr2' ? null : candidate;
  const v2PartnerLabel = tide && v2PartnerInst === 'keys' ? 'Piano' : v2PartnerInst && partnerLabelFor(v2PartnerInst);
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
      const spans = chart.bars[m.bar].spans;
      const chord = (spans[m.seg || 0] || spans[0])?.chordPcs;
      return { ...m, response: mergedResp, [Symbol.for('interval.visual.chord')]: chord };
    });
  }

  // Keep the written head and its reprise when practising the composed
  // call and response. Live phrasing takes over when we hear a player.
  const chorusKeys = !liveGaps && !hasLiveMir && choice?.mode === 'responsive' &&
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
  const liveTrade = choice?.mode === 'trade' && opts.realtime && liveState.listening;
  // Cache the opening call before the first player note can trigger a
  // refresh. Its remaining beats still belong to that same performance.
  const cacheCycle = ((hasLiveMir || liveTrade) && planBeat != null && chart.totalBeats > 0)
    ? Math.floor(planBeat / chart.totalBeats)
    : liveTrade ? opts.ensemble?.cycle ?? chorusIdx : -1;
  const cycleOffsetBeats = Math.max(0,cacheCycle) * chart.totalBeats;

  if (liveGaps || lowB || (tide && choice?.mode === 'responsive')) {
    activePartnerInst = v2PartnerInst;
    partnerReport = liveState.reply ? liveState.lastReport : listeningReport(v2PartnerInst);
  } else if (choice && (choice.mode === 'trade' || choice.mode === 'responsive')) {
    // In responsive mode with live input, evaluate bar-by-bar so Partner can drop natural gap answers on odd bars!
    const turnBars = choice.mode === 'trade' ? (choice.turn || 2) : (hasLiveMir ? 1 : 2);
    // In Metal, route Partner lead to its own amp channel (`gtr2`) so lead melodies NEVER intermodulate
    // with `gtr` high-gain rhythm chugs (clean twin-guitar separation!)
    const partnerInst = v2PartnerInst;
    activePartnerInst = partnerInst;

    // Use a deterministic fresh PartnerV2 when no live MIR notes exist so offline renders & sound_audit stay bit-exact!
    const observed = hasLiveMir ? mirBus.getLatestPhrase?.() : null;
    if (observed) partner.hear(observed, chart, liveState.turnCounter);
    const remember = hasLiveMir || liveTrade;
    const activePartner = remember ? partner.forecast(liveState.turnCounter) : new PartnerV2({ style, seed });
    let previewTurn = liveState.turnCounter;
    if (cacheCycle >= 0) for (const key of liveState.passPartnerCache.keys()) {
      if (!key.startsWith(cacheCycle + ':')) liveState.passPartnerCache.delete(key);
    }

    if (partnerInst) {
      const leadHand = (partnerInst === 'gtr' || partnerInst === 'gtr2') ? new GuitarHandPlanner({ initialFret: 7, initialString: 4 }) : null;
      for (let b = 0; b < chart.bars.length; b++) {
        const bar = chart.bars[b];
        const resp = bar.response;
        // On a short or odd-length loop the new pass may start halfway
        // through either turn. Only start a phrase at a real boundary.
        if ((resp?.barInTurn ?? (b % turnBars)) !== 0) continue;
        const turnMonoStart = cycleOffsetBeats + bar.globalBeat;
        const isPastTurn = remember && cycleNow != null && turnMonoStart + 0.25 < cycleNow;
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

        const turnIdx = remember
          ? previewTurn++
          : (Math.floor(b / Math.max(1, turnBars)) + (opts.ensemble?.pass || 0) * 16);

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
          space: choice.space,
          variation: choice?.variation,
        });
        if (liveTrade && decision.intent !== 'listen') {
          const quote = planTradeReply(bar, mirPhrase, {
            barBeat: turnMonoStart, span: turnBars, inst: partnerInst,
            space: choice.space, variation: choice.variation, history: partner.history,
          });
          // Keep the breath and the second half of a long trade. Only
          // replace the opening with the actual rhythm we just heard.
          if (quote) {
            const tail = decision.notes.filter(n => turnBeats >= 6 && n.globalBeat >= bar.globalBeat + turnBeats / 2);
            Object.assign(decision, quote, { notes: quote.notes.concat(tail), displaced: false });
          }
        }
        // The pocket may push an attack slightly ahead of a downbeat.
        // At a handoff the player still owns every sample up to the line.
        if (choice.mode === 'trade') {
          decision.notes = decision.notes.filter(n => n.t < turnEndSec - .05);
          for (const note of decision.notes) {
            if (tide && partnerInst === 'keys' && note.midi < 62)
              note.midi += 12 * Math.ceil((62 - note.midi) / 12);
            note.t = Math.max(bar.tStart, note.t);
            note.durSec = Math.min(note.durSec, turnEndSec - note.t);
          }
        }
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
        partnerNotesForCoupling.push(...decision.notes);
        const turnEvents = renderReply(decision, chart, partnerInst, leadHand, remember ? partner : null, tr?.sr, { duet });
        partnerReplyEvents.push(...turnEvents);
        if (remember && cacheCycle >= 0) {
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

  // One writer per role and bar. The existing part reader interprets
  // picking, strums, written rests and keyboard patterns. V2 owns free
  // comping, explicit metal riffs, and the independent reply voice.
  const written = (bar, role) => {
    if (role === 'bass') return !!bar?.writtenPocket;
    if (!bar || (role !== 'keys' && role !== 'gtr')) return false;
    const part = bar.parts[role];
    if (part === 'none' || (role === 'keys' && chorusKeys && bar.response?.phrase)) return true;
    if (role === 'keys' && bar.writtenKeys && part === 'comp') return true;
    if (role === 'gtr' && (bar.gallop || bar.writtenGuitar)) return true;
    if (role === 'gtr' && bar.riff) return false;
    if (role === 'gtr' && (song.strum || band.gtr?.strum)) return true;
    // A fresh style preset delegates its own pattern to its idiom. A
    // track, custom figure, section or changed part takes precedence.
    const section = song.sections?.[bar.si];
    if (!bar.native && !song.trackV2Id && !section?.parts?.[role] && !section?.beat && opts.styleParts?.[role] === part) return false;
    return !!part && part !== 'comp';
  };
  const free = role => band[role]?.on !== false && chart.bars.some(b => !b.mute[role] && !written(b, role));
  const includeGuitar = !preserveLegacyGtr && free('gtr');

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
      // Low B opens on its own riff, as approved, while its chords sit over
      // that pedal. An edited copy follows its own chart.
      fixedRiff: song.trackV2Id === 'v2:heavy-riff-pocket' && song.style === 'djent',
      finished: !!song.trackV2Id,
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
      responsePass: jamChoice && !practiceSteady ? opts.ensemble?.pass ?? chorusIdx : null,
      suppressKeysTurnWindows: activePartnerInst === 'keys' ? replyWindows : [],
      includeGuitar,
      includeKeys: !preserveLegacyKeys && free('keys'),
      preserveDrumBars,
      externalDrumEvents,
      practiceSteady,
    });
    if (style === 'jazz' && includeGuitar) {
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

  // Reserve the solo voice throughout an active exchange, including rests.
  // Tracks with a written response still have an editable accompaniment
  // when played from the catalogue without an explicit Jam choice.
  const solo = liveGaps || jamChoice?.mode === 'trade' ||
    (jamChoice?.mode === 'responsive' && (hasLiveMir || chart.rawStyle === 'pop'));
  const texas = liveGaps && song.trackV2Id === 'v2:blues-shuffle';
  const inReply = (role, t) => !lowB && activePartnerInst === role && !(texas && role === 'gtr') &&
    (solo || replyWindows.some(([a,b]) => t >= a - 0.015 && t < b - 0.015));

  // Merge preserved legacy elements (clicks, synth, bespoke sec.beat drums, uke/strings/organ-ctrl, ending hits)
  const tideKeys = tide && !preserveLegacyKeys && band.keys?.on && band.keys.vol !== 0;
  let merged = [];
  for (const ev of legacyArr.events) {
    const role = ev.inst === 'gtr2' || ev.inst === 'rhythm' ? 'gtr' : ev.inst;
    const onset = (ev.t0 ?? ev.t) - countIn;
    const bar = scoreBar(ev, onset);
    if (ev.inst === 'click') {
      merged.push(ev);
    } else if (opts.ending && onset >= chart.totalSeconds - 0.02) {
      merged.push(ev);
    } else if (tideKeys && ev.inst === 'keys' && bar?.parts.keys === 'ballad') {
      // The two hands here are voiced together below.
      continue;
    } else if (reprise && bar === reprise && ev.inst === 'gtr2' && onset > bar.tStart + .75*bar.spb) {
      // Keep the second guitarist's A5 and its release. The first guitarist
      // carries the rhythm under a possible return of the player's phrase.
      continue;
    } else if (solo && chart.twins && ev.lead?.backed) {
      // The written duet demonstrates the tune. In Improvise give that
      // register to the player and Partner. The pedal keeps going.
      continue;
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
    } else if (ev.inst === 'keys' && band.keys?.on && !bar?.mute.keys && (ev.k === 'rot' || ev.k === 'reg' || ev.k === 'expr')) {
      merged.push(ev);
    } else if (preserveDrumBars.size > 0 && ev.inst === 'drums' && band.drums?.on !== false) {
      const tBody = ev.t - countIn;
      if (tBody >= -0.01 && tBody < chart.totalSeconds - 0.015 && preserveDrumBars.has(bar?.barIdx)) {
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

  const pushBody = (ev, accompaniment = false) => {
    const instKey = ev.inst === 'gtr2' ? 'gtr' : ev.inst;
    if (band[instKey] && band[instKey].on === false) return;
    if (preserveLegacyGtr && instKey === 'gtr') return;
    if (preserveLegacyKeys && instKey === 'keys') return;
    if (preserveDrumBars.size > 0 && ev.inst === 'drums' && preserveDrumBars.has(barIdxAtBodyTime(chart, ev.t))) return;
    const onset = ev.t0 ?? ev.t;
    if (!accompaniment && !ev.partner && (written(scoreBar(ev, onset), instKey) || inReply(ev.inst, onset))) return;
    if (!(duet && ev.partner) && sectionMutedAt(chart, onset, ev.inst)) return;
    // A grace note before the barline goes with the chord it leads into.
    if ((ev.chordAt != null || ev.k !== 'off' && ev.k !== 'damp') && inGapRest(ev.chordAt ?? ev.t)) return;
    const t = ev.t + countIn;
    // Keep body note-ons cleanly before the finite ending tail so ending chord/bass pitch is unpolluted
    if (opts.ending && ev.k !== 'off' && ev.k !== 'damp' && t >= bodyEndAbs - 0.025) return;
    if (!Number.isFinite(t) || t < 0 || t > legacyArr.length + 0.02) return;
    const copy = { ...ev, t };
    delete copy.chordAt;
    if (copy.t0 != null) copy.t0 = ev.t0 + countIn;
    if (copy.v != null && !Number.isFinite(copy.v)) copy.v = 0.7;
    merged.push(copy);
  };

  if (tideKeys && !duet) tideBacking(chart, ev => pushBody(ev, true));
  for (const ev of coreArr.events) pushBody(ev);
  for (const ev of partnerReplyEvents) pushBody(ev);

  const rank = (e) => (e.k === 'off' || e.k === 'damp' ? 0 : 1);
  merged.sort((a, b) => a.t - b.t || rank(a) - rank(b));
  merged = finishBacking(merged, chart, countIn, rank);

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
    styleBars: chart.bars.filter(b => b.native).length,
  };

  return {
    ...legacyArr,
    ...(liveGaps && activePartnerInst ? { scheduledReplies: [], [responseScore]: {
      chart, inst: activePartnerInst, space: choice.space, variation: choice.variation, inGapRest,
      texas, lowB, reprise, duet, tide: tide && activePartnerInst === 'keys',
    } } : {}),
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
  // The prepared trio reads sessionCue directly and the live lead has
  // its own short queue. Nothing else needs another whole score per bar.
  if (arr[responseScore]?.duet || arr[responseScore]?.lowB || arr[responseScore]?.tide) return null;
  if (transportState.prepared && arr[responseScore] && liveState.listening &&
      song.band?.keys?.on === false && !song.band?.synth?.on) return null;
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
    const refreshed = arrange(song, liveState.lastOpts || {}, baseLegacy);
    if (arr.scheduledReplies && refreshed.scheduledReplies) refreshed.scheduledReplies = arr.scheduledReplies;
    return refreshed;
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
  if (ev?.type === 'onset' || ev?.type === 'noteOn') {
    const tr = typeof window !== 'undefined' ? window.IntervalBand?.transport : null;
    const score = tr?.arr?.[responseScore];
    // Yield a live answer on the pick, before the pitch is known.
    if (tr?.playing && score) withdrawReply(tr);
    if (tr?.playing && (score?.texas || score?.lowB)) {
      const now = tr.nowFrame() / tr.sr;
      if (score.lastEntry == null || now - score.lastEntry >= .06) {
        score.lastEntry = now;
        const gain = .88 - inputStrength(ev) * .18;
        const beat = score.chart.bars[0].spb;
        if (tr.session) tr.session.makeRoom?.(gain, beat);
        else tr.post?.({ type: 'rhythm', gen: tr.gen, gain, beat });
      }
    }
  }
  if (ev?.type !== 'frame') liveState.mirRevision++;
  return liveState.mirBus.pushListenEvent(normalizeListenEvent(ev));
}

// Align accents to the bar about to sound, even if the scheduler has
// already queued the next loop. Never count a future input as heard.
const cueChart = { bars: [0, 4].map(globalBeat => ({ globalBeat, beatsPerBar: 4 })), totalBeats: 8 };
function sessionCue(tr, nextDownbeat) {
  const bus = liveState.mirBus;
  const now = computeCurrentTransportBeat(tr);
  if (!bus || now == null) return null;
  const end = nextDownbeat ?? now;
  const start = end - 4;
  const recent = events => events.filter(e => e.startBeat <= now && e.startBeat < end &&
    e.startBeat + (e.durBeats ?? 0.28) > start).map(e => {
      const offset = Math.max(0, e.startBeat - start);
      const release = Math.min(now, e.startBeat + (e.durBeats ?? 0.28));
      return { globalBeat: offset, dur: Math.max(.08, release - start - offset),
        vel: e.vel, midi: e.midi };
    });
  const notes = recent(bus.getWindowNotes(start, now));
  const onsetEvents = recent(bus.getRecentOnsets());
  if (!notes.length && !onsetEvents.length) {
    if (tr.arr?.[responseScore]) liveState.lastLiveAdapt = null;
    return null;
  }
  const context = analyzeLivePlayerContext(cueChart, notes, {
    style: 'blues', currentBeat: clamp(now - start, 0, 3.99999), onsetEvents,
  });
  if (tr.arr?.[responseScore]) liveState.lastLiveAdapt = context;
  // The next bar has no input of its own yet. Protect the register
  // actually heard in the call when choosing a bass part.
  return { ...context.barAdapt[1], playsBass: context.playerPlaysBass };
}

const api = {
  sessionCue,
  scheduleReplies,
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
  status() {
    const mir = liveState.mirBus?.getLiveState() ?? null;
    return {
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
        notesHeard: mir?.noteCount ?? 0,
        onsetsHeard: mir?.onsetCount ?? 0,
        partnerIntent: liveState.lastReport?.intent || null,
        partnerReason: liveState.lastReport?.reason || '',
        partnerLabel: liveState.lastPartnerLabel || null,
      },
      oracle: liveState.partner?.getOracleStats?.() || null,
      mir,
      lastReport: liveState.lastReport,
    };
  },
};

if (typeof window !== 'undefined') window.IntervalBandV2 = api;
if (typeof globalThis !== 'undefined') globalThis.IntervalBandV2 = api;
export default api;
