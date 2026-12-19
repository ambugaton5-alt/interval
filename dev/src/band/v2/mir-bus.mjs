// Live MIR Bus & Beat-Aligned Phrase Segmenter for Partner v2
// Consumes ListenDSP events (AudioWorklet or Node) AND normalized polyphonic Web MIDI / touch events.
// Pure isomorphic ES module: zero static Node-only imports so live.html in Chrome loads it directly.
import { clamp, mod12 } from './ir.mjs';

export function createMirBus(opts = {}) {
  let tempo = opts.tempo || 120;
  let beatsPerBar = opts.beatsPerBar || 4;
  const onsetRms = opts.onsetRms || 0.014;
  const phraseGapBeats = opts.phraseGapBeats ?? 0.75;
  const overrideWindowBeats = opts.overrideWindowBeats ?? 0.55;
  const beatOriginSec = opts.beatOriginSec || 0;

  // Polyphonic active notes map (midi -> note state) so MIDI chords preserve exact durations
  const activeNotes = new Map();
  let currentNotes = [];
  let phraseCounter = 0;
  const phrases = [];
  const allCompletedNotes = [];
  const allOnsets = [];
  const phraseListeners = new Set();

  let lastSec = 0;
  let lastBeat = 0;
  let lastRms = 0;
  let lastSilenceSec = 99;
  let lastNoteEndBeat = -99;
  let lastOnsetBeat = -99;
  let lastMidi = -1;
  let lastConf = 0;
  let lastBright = 0.25;
  let lastPoly = false;
  let chromaMean = new Array(12).fill(0);
  let activeChromaSamples = 0;
  let currentPhrasePolyCount = 0;
  let currentPhraseFrameCount = 0;

  // Exponentially smoothed rolling live player profile (last ~2 bars)
  let recentDensity = 0;
  let recentRegisterCentroid = null;
  let recentEnergy = 0;
  let recentDynVel = null;

  function secToBeat(tSec) {
    return Math.max(0, ((tSec - beatOriginSec) * tempo) / 60);
  }

  function beatDurationSec(beats) {
    return (beats * 60) / tempo;
  }

  function setClock({ tempo: nextTempo, beatsPerBar: nextBpb } = {}) {
    if (nextTempo && nextTempo > 20) tempo = nextTempo;
    if (nextBpb && nextBpb > 0) beatsPerBar = nextBpb;
  }

  function finalizePhrase(endBeat, endedCleanly = true) {
    if (!currentNotes.length) return null;
    const notes = currentNotes.slice().sort((a, b) => a.startBeat - b.startBeat);
    const startBeat = notes[0].startBeat;
    const tailBeat = notes.reduce((mx, n) => Math.max(mx, n.startBeat + n.durBeats), startBeat);
    // Do NOT inflate spanBeats with the silence timeout endBeat (preserves accurate false-start detection!)
    const finalEnd = tailBeat;
    const spanBeats = Math.max(0.12, finalEnd - startBeat);

    const pitches = notes.map((n) => n.midi);
    const iois = [];
    for (let i = 1; i < notes.length; i++) {
      iois.push(Math.max(0.05, +(notes[i].startBeat - notes[i - 1].startBeat).toFixed(4)));
    }
    const durations = notes.map((n) => +n.durBeats.toFixed(4));
    const contour = [];
    for (let i = 1; i < pitches.length; i++) contour.push(pitches[i] - pitches[i - 1]);

    const registerCentroid = pitches.reduce((a, b) => a + b, 0) / pitches.length;
    // Normalize onsetDensity to [0, 1] relative to an 8th-note stream (2 notes/beat across at least 1 bar = 1.0)
    const onsetDensity = clamp(notes.length / (Math.max(beatsPerBar, spanBeats) * 2.0), 0, 1);
    const meanVel = notes.reduce((a, n) => a + (n.vel ?? 0.72), 0) / notes.length;
    const maxBend = notes.reduce((mx, n) => Math.max(mx, Math.abs(n.bendSemis || 0)), 0);
    const hasVibrato = notes.some((n) => (n.vibHz || 0) >= 3.2);
    const polyRatio = currentPhraseFrameCount > 0 ? currentPhrasePolyCount / currentPhraseFrameCount : 0;

    // Normalize chromaMean
    const cNorm = chromaMean.slice();
    if (activeChromaSamples > 0) {
      let mx = 0;
      for (let i = 0; i < 12; i++) {
        cNorm[i] /= activeChromaSamples;
        if (cNorm[i] > mx) mx = cNorm[i];
      }
      if (mx > 1e-6) for (let i = 0; i < 12; i++) cNorm[i] = +(cNorm[i] / mx).toFixed(3);
    }

    const phrase = {
      id: ++phraseCounter,
      startBeat: +startBeat.toFixed(4),
      endBeat: +finalEnd.toFixed(4),
      spanBeats: +spanBeats.toFixed(4),
      notes,
      pitches,
      iois,
      durations,
      contour,
      registerCentroid: +registerCentroid.toFixed(2),
      onsetDensity: +onsetDensity.toFixed(3),
      meanVel: +meanVel.toFixed(3),
      maxBend: +maxBend.toFixed(2),
      hasVibrato,
      polyRatio: +polyRatio.toFixed(3),
      chromaMean: cNorm,
      endedCleanly,
    };

    phrases.push(phrase);
    currentNotes = [];
    chromaMean.fill(0);
    activeChromaSamples = 0;
    currentPhrasePolyCount = 0;
    currentPhraseFrameCount = 0;

    recentDensity = recentDensity * 0.45 + clamp(onsetDensity / 1.25, 0, 1) * 0.55;
    recentRegisterCentroid = recentRegisterCentroid == null
      ? registerCentroid
      : recentRegisterCentroid * 0.45 + registerCentroid * 0.55;

    for (const fn of phraseListeners) {
      try { fn(phrase); } catch (_) {}
    }
    return phrase;
  }

  function closeActiveNote(key, beat, ev = {}, tSec = lastSec) {
    const active = activeNotes.get(key);
    activeNotes.delete(key);
    const startBeat = active ? active.startBeat : Math.max(0, beat - (ev.dur != null ? (ev.dur * tempo) / 60 : 0.25));
    const durBeats = ev.dur != null ? Math.max(0.06, (ev.dur * tempo) / 60) : Math.max(0.06, beat - startBeat);
    const completed = {
      midi: ev.midi ?? active?.midi ?? lastMidi,
      exactMidi: active?.exactMidi ?? ev.midi,
      startBeat,
      durBeats,
      vel: ev.vel ?? active?.vel ?? 0.72,
      bendSemis: ev.bendSemis || 0,
      vibHz: ev.vibHz || 0,
      bright: ev.bright ?? active?.bright ?? lastBright,
      t: tSec,
    };
    if (completed.midi > 0) {
      currentNotes.push(completed);
      allCompletedNotes.push(completed);
      lastNoteEndBeat = Math.max(lastNoteEndBeat, startBeat + durBeats);
      recentRegisterCentroid = recentRegisterCentroid == null
        ? completed.midi
        : recentRegisterCentroid * 0.75 + completed.midi * 0.25;
    }
    return completed;
  }

  function pushListenEvent(ev) {
    if (!ev || !ev.type) return null;
    const tSec = ev.t != null ? ev.t : lastSec;
    const beat = ev.beat != null ? ev.beat : secToBeat(tSec);
    lastSec = Math.max(lastSec, tSec);
    lastBeat = Math.max(lastBeat, beat);

    if (ev.type === 'noteOn') {
      const m = ev.midi;
      if (ev.source !== 'midi') {
        // Monophonic audio stream: close any prior non-MIDI active pitch cleanly
        for (const [k, an] of [...activeNotes.entries()]) {
          if (an.source !== 'midi') {
            closeActiveNote(k, beat, { midi: an.midi, vel: an.vel, bright: an.bright }, tSec);
          }
        }
      } else if (activeNotes.has(m)) {
        // Same MIDI key re-struck without explicit noteOff
        closeActiveNote(m, beat, { midi: m }, tSec);
      }
      activeNotes.set(m, {
        midi: m,
        exactMidi: ev.exactMidi ?? m,
        cents: ev.cents || 0,
        bright: ev.bright ?? 0.25,
        vel: ev.vel ?? 0.72,
        startBeat: beat,
        source: ev.source || 'audio',
        t: tSec,
      });
      lastMidi = m;
      lastSilenceSec = 0;
      const nVel = clamp(ev.vel ?? 0.72, 0.08, 1);
      recentDynVel = recentDynVel == null ? nVel : recentDynVel * 0.68 + nVel * 0.32;
      recentEnergy = recentEnergy * 0.78 + nVel * 0.22;
      return null;
    }

    if (ev.type === 'noteOff') {
      closeActiveNote(ev.midi, beat, ev, tSec);
      return null;
    }

    if (ev.type === 'onset') {
      const oVel = clamp(ev.vel ?? Math.sqrt(Math.max(0.001, ev.rms || 0.02)) * 1.9, 0.1, 1);
      allOnsets.push({
        startBeat: beat,
        vel: +oVel.toFixed(3),
        rms: ev.rms ?? 0,
        poly: !!ev.poly,
        pitched: (ev.midi ?? -1) > 0,
        midi: (ev.midi ?? -1) > 0 ? ev.midi : null,
      });
      if (allOnsets.length > 96) allOnsets.shift();
      lastOnsetBeat = beat;
      lastSilenceSec = 0;
      if (Number.isFinite(ev.rms)) lastRms = ev.rms;
      if (ev.poly != null) lastPoly = !!ev.poly;
      recentDynVel = recentDynVel == null ? oVel : recentDynVel * 0.65 + oVel * 0.35;
      recentEnergy = recentEnergy * 0.72 + oVel * 0.28;
      return null;
    }

    if (ev.type === 'frame') {
      lastRms = ev.rms ?? lastRms;
      lastSilenceSec = ev.silenceSec ?? (lastRms < onsetRms * 0.5 ? lastSilenceSec + 0.012 : 0);
      lastConf = ev.conf ?? lastConf;
      lastBright = ev.bright ?? lastBright;
      lastPoly = !!ev.poly;
      if (ev.midi > 0 && lastConf >= 0.65) lastMidi = ev.midi;
      recentEnergy = recentEnergy * 0.88 + clamp(lastRms * 5, 0, 1) * 0.12;

      if (lastRms >= onsetRms * 0.5 || activeNotes.size > 0) {
        currentPhraseFrameCount++;
        if (lastPoly) currentPhrasePolyCount++;
        if (Array.isArray(ev.chroma) && ev.chroma.length === 12) {
          for (let i = 0; i < 12; i++) chromaMean[i] += ev.chroma[i] || 0;
          activeChromaSamples++;
        }
      }

      if (activeNotes.size === 0 && currentNotes.length > 0 && lastSilenceSec >= beatDurationSec(phraseGapBeats)) {
        return finalizePhrase(beat, true);
      }
      return null;
    }

    return null;
  }

  /**
   * Advance silence-based phrase finalization from the live transport clock (essential for Web MIDI,
   * which never emits audio silence `frame` events).
   */
  function tickSilence(nowBeat) {
    if (!Number.isFinite(nowBeat)) return null;
    if (activeNotes.size === 0 && currentNotes.length > 0 && (nowBeat - lastNoteEndBeat) >= phraseGapBeats) {
      lastSilenceSec = Math.max(lastSilenceSec, beatDurationSec(nowBeat - lastNoteEndBeat));
      return finalizePhrase(lastNoteEndBeat, true);
    }
    return null;
  }

  /**
   * Direct normalized note ingestion helper for Web MIDI, touch keyboard, and unit tests.
   */
  function ingestNoteEvent({ midi, startBeat, durBeats = 0.4, vel = 0.75, bendSemis = 0, vibHz = 0, bright = 0.28, source = 'midi' }) {
    const startSec = beatOriginSec + (startBeat * 60) / tempo;
    const midSec = beatOriginSec + ((startBeat + durBeats * 0.5) * 60) / tempo;
    const endSec = beatOriginSec + ((startBeat + durBeats) * 60) / tempo;
    const pc = mod12(midi);
    const chroma = new Array(12).fill(0);
    chroma[pc] = vel;
    pushListenEvent({ type: 'noteOn', midi, exactMidi: midi, vel, bright, source, t: startSec, beat: startBeat });
    pushListenEvent({ type: 'frame', rms: Math.max(0.02, vel * 0.08), midi, conf: 0.92, bright, chroma, silenceSec: 0, t: midSec, beat: startBeat + durBeats * 0.5 });
    pushListenEvent({ type: 'noteOff', midi, vel, bendSemis, vibHz, dur: (durBeats * 60) / tempo, source, t: endSec, beat: startBeat + durBeats });
    return pushListenEvent({ type: 'frame', rms: 0.002, midi: -1, conf: 0, bright, chroma, silenceSec: 0.01, t: endSec, beat: startBeat + durBeats });
  }

  /**
   * Flush/segment any pending notes at a turn boundary without losing continuity info.
   * endedCleanly is true if the note finished cleanly before the boundary with a breath gap.
   */
  function flushBoundary(boundaryBeat) {
    lastBeat = Math.max(lastBeat, boundaryBeat);
    let activeCrossing = false;
    for (const an of activeNotes.values()) {
      if (an.startBeat < boundaryBeat) { activeCrossing = true; break; }
    }
    const heldAcross = currentNotes.some((n) => n.startBeat < boundaryBeat && (n.startBeat + n.durBeats) >= boundaryBeat - 0.06);
    const closeTail = !heldAcross && currentNotes.length > 0 && (boundaryBeat - lastNoteEndBeat) < overrideWindowBeats;
    const endedCleanly = !(activeCrossing || heldAcross || closeTail);

    if (currentNotes.length > 0) {
      return finalizePhrase(boundaryBeat, endedCleanly);
    }
    return null;
  }

  /**
   * Query whether the human player is actively playing through `boundaryBeat`.
   */
  function isPlayingThroughBoundary(boundaryBeat) {
    for (const an of activeNotes.values()) {
      if (an.startBeat <= boundaryBeat + 0.08) return true;
    }
    const heldAcross = allCompletedNotes.some(
      (n) => n.startBeat <= boundaryBeat + 0.08 && (n.startBeat + n.durBeats) >= boundaryBeat - 0.06,
    );
    if (heldAcross) return true;
    const tailOverlap = (boundaryBeat - lastNoteEndBeat) >= -0.08 && (boundaryBeat - lastNoteEndBeat) < overrideWindowBeats;
    if (tailOverlap) return true;
    const effectiveSilenceSec = activeNotes.size > 0 ? 0 : lastSilenceSec + beatDurationSec(Math.max(0, boundaryBeat - lastBeat));
    if (lastBeat >= boundaryBeat - 0.12 && lastRms >= onsetRms && effectiveSilenceSec < 0.22) return true;
    return false;
  }

  function getLiveState(nowBeat = lastBeat) {
    const effectiveSilenceSec = activeNotes.size > 0 ? 0 : lastSilenceSec + beatDurationSec(Math.max(0, nowBeat - lastBeat));
    const activeNow = activeNotes.size > 0
      || (lastRms >= onsetRms && effectiveSilenceSec < 0.22)
      || (nowBeat - lastNoteEndBeat >= 0 && nowBeat - lastNoteEndBeat < overrideWindowBeats)
      || (nowBeat - lastOnsetBeat >= 0 && nowBeat - lastOnsetBeat < overrideWindowBeats);
    return {
      tempo,
      beatsPerBar,
      nowBeat,
      playerActive: activeNow,
      playingThroughBoundary: isPlayingThroughBoundary(nowBeat),
      rms: lastRms,
      silenceSec: +effectiveSilenceSec.toFixed(3),
      lastMidi,
      lastBright,
      isPoly: lastPoly,
      recentDensity: +recentDensity.toFixed(3),
      recentRegisterCentroid: recentRegisterCentroid != null ? +recentRegisterCentroid.toFixed(2) : null,
      recentEnergy: +recentEnergy.toFixed(3),
      recentDynVel: recentDynVel != null ? +recentDynVel.toFixed(3) : null,
      onsetCount: allOnsets.length,
      phraseCount: phrases.length,
      pendingNotes: currentNotes.length,
      activeCount: activeNotes.size,
      lastNoteEndBeat,
    };
  }

  function getWindowNotes(startBeat, endBeat) {
    const out = allCompletedNotes.filter((n) => n.startBeat < endBeat && (n.startBeat + n.durBeats) > startBeat);
    for (const an of activeNotes.values()) {
      if (an.startBeat < endBeat) {
        out.push({
          midi: an.midi,
          startBeat: an.startBeat,
          durBeats: Math.max(0.25, endBeat - an.startBeat),
          vel: an.vel,
          bendSemis: 0,
        });
      }
    }
    return out;
  }

  function getAllNotes(includeActive = false, nowBeat = lastBeat) {
    if (!includeActive || activeNotes.size === 0) return allCompletedNotes.slice();
    const out = allCompletedNotes.slice();
    for (const an of activeNotes.values()) {
      out.push({
        midi: an.midi,
        exactMidi: an.exactMidi,
        startBeat: an.startBeat,
        durBeats: Math.max(0.2, nowBeat - an.startBeat),
        vel: an.vel,
        bendSemis: 0,
        vibHz: 0,
        bright: an.bright,
        active: true,
        t: an.t,
      });
    }
    return out.sort((a, b) => a.startBeat - b.startBeat);
  }

  function reset() {
    activeNotes.clear();
    currentNotes = [];
    phrases.length = 0;
    allCompletedNotes.length = 0;
    allOnsets.length = 0;
    lastSec = 0;
    lastBeat = 0;
    lastRms = 0;
    lastSilenceSec = 99;
    lastNoteEndBeat = -99;
    lastOnsetBeat = -99;
    lastMidi = -1;
    lastConf = 0;
    recentDensity = 0;
    recentRegisterCentroid = null;
    recentEnergy = 0;
    recentDynVel = null;
    chromaMean.fill(0);
    activeChromaSamples = 0;
    currentPhrasePolyCount = 0;
    currentPhraseFrameCount = 0;
  }

  return {
    setClock,
    pushListenEvent,
    ingestNoteEvent,
    tickSilence,
    flushBoundary,
    finalizePhrase,
    isPlayingThroughBoundary,
    getLiveState,
    getWindowNotes,
    getPhrases: () => phrases.slice(),
    getLatestPhrase: () => phrases[phrases.length - 1] || null,
    getAllNotes,
    getCompletedNotes: () => allCompletedNotes.slice(),
    getRecentOnsets: () => allOnsets.slice(),
    onPhrase: (fn) => { phraseListeners.add(fn); return () => phraseListeners.delete(fn); },
    reset,
  };
}
