// Somax2-Style Factor Oracle Automaton & Harmonic Retargeter for Partner v2
// Pure isomorphic ES module: Allauzen, Crochemore & Raffinot (1999) incremental Factor Oracle.
import { clamp, mod12, mulberry32 } from './ir.mjs';
import { spanAtBeat } from './idioms.mjs';

function quantizeContour(deltaSemi) {
  if (deltaSemi == null) return 0;
  return clamp(Math.round(deltaSemi / 2), -4, 4);
}

function classifyDur(durBeats) {
  if (durBeats < 0.35) return 'S';
  if (durBeats < 0.85) return 'M';
  return 'L';
}

function classifyHarmonicRole(midi, span) {
  if (!span) return 'pass';
  const pc = mod12(midi);
  if (span.guideTones?.includes(pc)) return 'guide';
  if (span.chordPcs?.includes(pc)) return 'chord';
  if (span.tensionPcs?.includes(pc)) return 'tens';
  return 'pass';
}

function nextSpanAtBeat(chart, span) {
  const spans = chart?.spans || [];
  if (!spans.length || !span) return null;
  const idx = spans.indexOf(span);
  if (idx < 0) return null;
  return spans[(idx + 1) % spans.length] || null;
}

export class FactorOracle {
  constructor() {
    this.states = [{ id: 0, symbol: null, payload: null }];
    this.delta = [Object.create(null)]; // delta[state][symbol] = nextState
    this.suffix = [-1];
    this.revSuffix = [new Set()];
    this.phraseSignatures = [];
    this.phraseCount = 0;
  }

  /**
   * Append one symbolic token + payload incrementally in O(1) amortized time.
   */
  addToken(symbol, payload) {
    const m = this.states.length;
    this.states.push({ id: m, symbol, payload });
    this.delta.push(Object.create(null));
    this.revSuffix.push(new Set());

    this.delta[m - 1][symbol] = m;
    let k = this.suffix[m - 1];
    while (k !== -1 && this.delta[k][symbol] == null) {
      this.delta[k][symbol] = m;
      k = this.suffix[k];
    }
    const s = k === -1 ? 0 : this.delta[k][symbol];
    this.suffix[m] = s;
    if (s >= 0 && this.revSuffix[s]) this.revSuffix[s].add(m);
    return m;
  }

  /**
   * Decompose a phrase into chord-relative tokens + payloads and add to the oracle.
   */
  ingestPhrase(phrase, chart, owner = 'user', turnIdx = 0) {
    if (!phrase || !Array.isArray(phrase.notes) || !phrase.notes.length) return [];
    // Rebuild suffix links on a recent, whole-phrase window. A long
    // rehearsal must not retain an ever-growing graph of every note.
    const notes = phrase.notes.slice(-128);
    if (this.states.length + notes.length > 1025) {
      const tail = this.states.slice(-512);
      while (tail.length && tail[0].payload.noteIdx !== 0) tail.shift();
      const signatures = this.phraseSignatures;
      const count = this.phraseCount;
      Object.assign(this, new FactorOracle());
      this.phraseSignatures = signatures;
      this.phraseCount = count;
      for (const { symbol, payload } of tail) this.addToken(symbol, payload);
    }
    const baseBeat = notes[0].startBeat || 0;
    const ingestedStates = [];

    for (let i = 0; i < notes.length; i++) {
      const n = notes[i];
      const span = spanAtBeat(chart, n.startBeat);
      const prevMidi = i > 0 ? notes[i - 1].midi : n.midi;
      const contourQ = i === 0 ? 0 : quantizeContour(n.midi - prevMidi);
      const durQ = classifyDur(n.durBeats || 0.4);
      const role = classifyHarmonicRole(n.midi, span);
      const symbol = `${contourQ}:${durQ}:${role}`;

      const relIntervalFromRoot = span ? mod12(n.midi - span.rootPc) : mod12(n.midi);
      const payload = {
        owner,
        phraseId: phrase.id || this.phraseCount + 1,
        turnIdx,
        noteIdx: i,
        midi: n.midi,
        relIntervalFromRoot,
        deltaFromPrev: i > 0 ? n.midi - prevMidi : 0,
        role,
        beatOffset: Math.max(0, (n.startBeat || 0) - baseBeat),
        ioiFromPrev: i > 0 ? Math.max(0.08, (n.startBeat || 0) - (notes[i - 1].startBeat || 0)) : 0,
        durBeats: clamp(n.durBeats || 0.4, 0.14, 2.5),
        vel: clamp(n.vel || 0.75, 0.3, 0.96),
        bendSemis: n.bendSemis || 0,
        chordQuality: span?.quality || 'maj',
      };
      const sid = this.addToken(symbol, payload);
      ingestedStates.push(sid);
    }

    if (owner === 'user') {
      const contourKey = notes.slice(1).map((n, idx) => quantizeContour(n.midi - notes[idx].midi)).join(',');
      const pcKey = notes.map((n) => mod12(n.midi)).join(',');
      this.phraseSignatures.push({ phraseId: phrase.id || this.phraseCount + 1, turnIdx, contourKey, pcKey });
      if (this.phraseSignatures.length > 24) this.phraseSignatures.shift();
    }
    this.phraseCount++;
    return ingestedStates;
  }

  /**
   * Detect whether the user is repeating the exact same contour/pitches (stagnation score 0..1).
   */
  computeRepetitionScore(phrase) {
    if (!phrase || !phrase.notes || phrase.notes.length < 2 || this.phraseSignatures.length < 2) return 0;
    const notes = phrase.notes;
    const contourKey = notes.slice(1).map((n, idx) => quantizeContour(n.midi - notes[idx].midi)).join(',');
    const pcKey = notes.map((n) => mod12(n.midi)).join(',');
    const recent = this.phraseSignatures.slice(-5, -1); // exclude just-ingested self if present, or compare against prior
    let maxScore = 0;
    for (const sig of recent) {
      if (sig.pcKey === pcKey && sig.contourKey === contourKey) maxScore = Math.max(maxScore, 0.96);
      else if (sig.contourKey === contourKey && contourKey.length > 0) maxScore = Math.max(maxScore, 0.76);
    }
    return maxScore;
  }

  /**
   * Traverse forward transitions and suffix/reverse-suffix links from a matching seed motif
   * using chart-scored beam selection (harmonic role + melodic phrase arch + anti-loop novelty).
   */
  queryContinuation(seedPhrase, chart, opts = {}) {
    const {
      targetNotes = 5,
      maxBeats = 3.5,
      pJump = 0.58,
      rng = mulberry32(1),
      preferEarlierHistory = true,
      turnStartBeat = 0,
      targetCentroid = 65,
      avoidPlayerMidis = [],
    } = opts;

    if (this.states.length < 4) return [];

    // Locate starting state by matching suffix link of seedPhrase's last note(s)
    let curState = 0;
    if (seedPhrase && Array.isArray(seedPhrase.notes) && seedPhrase.notes.length >= 2) {
      const nLast = seedPhrase.notes[seedPhrase.notes.length - 1];
      const nPrev = seedPhrase.notes[seedPhrase.notes.length - 2];
      const span = spanAtBeat(chart, nLast.startBeat);
      const qSym = `${quantizeContour(nLast.midi - nPrev.midi)}:${classifyDur(nLast.durBeats || 0.4)}:${classifyHarmonicRole(nLast.midi, span)}`;

      const candidates = [];
      for (let st = 1; st < this.states.length - 1; st++) {
        if (this.states[st].symbol === qSym) {
          const isOld = preferEarlierHistory ? (st < this.states.length - seedPhrase.notes.length) : true;
          candidates.push({ st, weight: isOld ? 3 : 1 });
        }
      }
      if (candidates.length) {
        // True weighted selection honoring earlier-history preference (weight 3 vs 1)
        const totalW = candidates.reduce((s, c) => s + (c.weight || 1), 0);
        let r = rng() * totalW;
        let picked = candidates[candidates.length - 1];
        for (const c of candidates) {
          r -= (c.weight || 1);
          if (r <= 0) { picked = c; break; }
        }
        curState = picked.st;
      } else {
        let k = this.states.length - 1;
        while (k > 0 && this.suffix[k] > 0 && k > this.states.length - 4) k = this.suffix[k];
        curState = k > 0 ? k : 1;
      }
    } else {
      curState = 1 + Math.floor(rng() * Math.max(1, this.states.length - 2));
    }

    const out = [];
    const visited = new Set([curState]);
    let curBeat = 0.5;
    let prevOutMidi = seedPhrase?.notes?.length ? seedPhrase.notes[seedPhrase.notes.length - 1].midi : targetCentroid;
    let guard = 0;

    while (out.length < targetNotes && curBeat < maxBeats && guard++ < targetNotes * 4) {
      const candidateIds = new Set();
      if (curState + 1 < this.states.length) candidateIds.add(curState + 1);
      for (const nxt of Object.values(this.delta[curState] || {})) {
        if (nxt > 0 && nxt < this.states.length) candidateIds.add(nxt);
      }
      if (rng() < pJump) {
        const s = this.suffix[curState];
        if (s > 0 && s + 1 < this.states.length) {
          candidateIds.add(s);
          candidateIds.add(s + 1);
        }
        for (const r of (this.revSuffix[curState] || [])) {
          if (r > 0 && r < this.states.length) candidateIds.add(r);
          if (r + 1 < this.states.length) candidateIds.add(r + 1);
        }
      }

      if (!candidateIds.size) {
        candidateIds.add(1 + Math.floor(rng() * Math.max(1, this.states.length - 2)));
      }

      const span = spanAtBeat(chart, turnStartBeat + curBeat);
      const frac = curBeat - Math.floor(curBeat + 1e-4);
      const isStrong = frac < 0.2 || frac > 0.7;
      const archProgress = out.length / Math.max(1, targetNotes - 1);

      let bestState = null;
      let bestStateMidi = null;
      let bestScore = Infinity;

      for (const st of candidateIds) {
        const p = this.states[st]?.payload;
        if (!p) continue;
        let score = rng() * 0.65;
        if (visited.has(st)) score += 6.0;

        // Harmonic fit scoring against live chord span using transposed target pitch (candMidi)
        const candPc = span ? mod12(span.rootPc + (p.relIntervalFromRoot || 0)) : mod12(p.midi);
        let candMidi = prevOutMidi + mod12(candPc - mod12(prevOutMidi));
        if (candMidi - prevOutMidi > 6) candMidi -= 12;
        if (candMidi < targetCentroid - 12) candMidi += 12;
        if (candMidi > targetCentroid + 12) candMidi -= 12;

        const isGuide = !!(span?.guideTones?.includes(candPc));
        const isChord = !!(span?.chordPcs?.includes(candPc));
        if (isStrong) {
          if (isGuide) score -= 2.4;
          else if (isChord) score -= 1.0;
          else score += 1.6;
        } else if (isGuide || isChord) {
          score -= 0.5;
        }

        // Phrase arch (climb gently early, settle stepwise near phrase tail)
        const dir = p.deltaFromPrev || 0;
        if (archProgress < 0.6 && dir > 0 && dir <= 7) score -= 0.45;
        if (archProgress >= 0.6 && dir <= 0 && Math.abs(dir) <= 5) score -= 0.55;

        // Avoid direct minor-2nd clash against active player pitches (using transposed candMidi!)
        if (avoidPlayerMidis.length) {
          for (const pm of avoidPlayerMidis) {
            const dist = Math.abs(candMidi - pm);
            if (dist <= 2) score += 2.5;
          }
        }

        // Mild register proximity bonus to prevent jarring skips (using transposed candMidi!)
        if (Math.abs(candMidi - prevOutMidi) > 10) score += 2.0;

        if (score < bestScore) {
          bestScore = score;
          bestState = st;
          bestStateMidi = candMidi;
        }
      }

      if (bestState == null) break;
      visited.add(bestState);
      const payload = this.states[bestState]?.payload;
      if (payload) {
        const ioi = out.length === 0 ? 0 : clamp(payload.ioiFromPrev || payload.durBeats || 0.45, 0.25, 1.0);
        if (out.length > 0) curBeat += ioi;
        if (curBeat >= maxBeats) break;
        const outMidi = Number.isFinite(bestStateMidi) ? bestStateMidi : payload.midi;
        prevOutMidi = outMidi;
        out.push({
          beatOffset: +curBeat.toFixed(4),
          durBeats: clamp(payload.durBeats, 0.20, Math.max(0.25, maxBeats - curBeat + 0.25)),
          relIntervalFromRoot: payload.relIntervalFromRoot,
          deltaFromPrev: payload.deltaFromPrev,
          role: payload.role,
          midiHint: outMidi,
          vel: payload.vel,
          bendSemis: payload.bendSemis || 0,
        });
      }
      curState = bestState;
    }

    return out;
  }

  getStats() {
    let suffixLinkCount = 0;
    let revSuffixNodes = 0;
    for (let i = 1; i < this.suffix.length; i++) {
      if (this.suffix[i] > 0) suffixLinkCount++;
    }
    for (let i = 0; i < this.revSuffix.length; i++) {
      if (this.revSuffix[i] && this.revSuffix[i].size > 0) revSuffixNodes++;
    }
    return {
      stateCount: this.states.length,
      suffixLinkCount,
      revSuffixNodes,
      phraseCount: this.phraseCount,
    };
  }
}


/**
 * Retarget relative or contour-based motif notes onto concrete MIDI pitches
 * against an arbitrary multi-chord chart, preserving guide tones & preventing avoid clashes.
 */
export function retargetNotesToChart(rawNotes, chart, startBeat, opts = {}) {
  const {
    targetRange = [52, 81],
    targetCentroid = 65,
    preserveContour = true,
    isCadence = false,
    avoidPlayerMidis = [],
  } = opts;

  if (!Array.isArray(rawNotes) || !rawNotes.length) return [];

  const result = [];
  let prevOutMidi = null;
  let prevInMidi = null;
  let prevSpan = null;

  for (let i = 0; i < rawNotes.length; i++) {
    const item = rawNotes[i];
    const beatOffset = item.beatOffset ?? 0;
    const gb = startBeat + beatOffset;
    const span = spanAtBeat(chart, gb);
    const nextSpan = nextSpanAtBeat(chart, span);
    const barStartBeat = span && span.beatInBar != null ? (span.globalBeat - span.beatInBar) : (Math.floor(gb / (span?.beatsPerBar || 4)) * (span?.beatsPerBar || 4));
    const beatInBar = Math.max(0, gb - barStartBeat);
    const frac = beatInBar - Math.floor(beatInBar + 1e-4);
    const isStrong = frac < 0.16 || frac > 0.62 || (isCadence && i === rawNotes.length - 1);

    // Check next-span anticipatory guide-tone resolution (e.g. Bb->A across C13->Fmaj9, F#->G across D7->Gm9)
    const spanEndBeat = span ? span.globalBeat + (span.durBeats || 4) : gb + 4;
    const isApproachingNextSpan = !!(span && nextSpan && nextSpan !== span && (gb + (item.durBeats ?? 0.4) >= spanEndBeat - 0.75 || gb >= spanEndBeat - 1.1));
    const resolvingPcs = new Set();
    if (isApproachingNextSpan && span?.guideTones?.length && nextSpan?.guideTones?.length) {
      for (const cg of span.guideTones) {
        for (const ng of nextSpan.guideTones) {
          const d = mod12(ng - cg);
          if (d === 1 || d === 11) resolvingPcs.add(cg);
        }
        if (nextSpan.rootPc != null) {
          const dr = mod12(nextSpan.rootPc - cg);
          if (dr === 1 || dr === 11) resolvingPcs.add(cg);
        }
      }
    }

    // Build candidate pool of valid pitch classes for this beat/chord span
    let allowedPcs;
    if (isStrong && span) {
      allowedPcs = span.guideTones?.length ? [...span.guideTones] : [...span.chordPcs];
      if (!isCadence && i < rawNotes.length - 1) {
        for (const cp of (span.chordPcs || [])) if (!allowedPcs.includes(cp)) allowedPcs.push(cp);
      }
    } else if (span) {
      allowedPcs = [...(span.scalePcs || span.chordPcs || [0, 2, 4, 5, 7, 9, 11])];
      if (span.avoidPc != null) allowedPcs = allowedPcs.filter((p) => p !== span.avoidPc);
    } else {
      allowedPcs = [0, 2, 4, 5, 7, 9, 11];
    }

    if (span && span.thirdPc != null && !item.allowChromaticEnclosure) {
      const minor3rd = mod12(span.rootPc + 3);
      const major3rd = mod12(span.rootPc + 4);
      const conflictingThird = span.thirdPc === major3rd ? minor3rd : span.thirdPc === minor3rd ? major3rd : null;
      if (conflictingThird != null) {
        allowedPcs = allowedPcs.filter((p) => p !== conflictingThird);
      }
    }
    if (!allowedPcs.length && span) allowedPcs = span.chordPcs?.length ? [...span.chordPcs] : [span.rootPc];

    // Determine desired target MIDI before snapping
    let desiredMidi;
    const inRef = item.midiHint ?? (span ? targetCentroid - (targetCentroid % 12) + (item.relIntervalFromRoot || 0) : targetCentroid);
    if (preserveContour && prevOutMidi != null && prevInMidi != null) {
      desiredMidi = prevOutMidi + (inRef - prevInMidi);
    } else if (preserveContour && prevOutMidi != null && item.deltaFromPrev != null) {
      desiredMidi = prevOutMidi + item.deltaFromPrev;
    } else if (item.relIntervalFromRoot != null && span) {
      const rawPc = mod12(span.rootPc + item.relIntervalFromRoot);
      desiredMidi = targetCentroid + (mod12(rawPc - mod12(targetCentroid)) > 6
        ? mod12(rawPc - mod12(targetCentroid)) - 12
        : mod12(rawPc - mod12(targetCentroid)));
    } else {
      desiredMidi = inRef;
    }
    desiredMidi = clamp(desiredMidi, targetRange[0], targetRange[1]);

    // Pick concrete MIDI in allowedPcs with guide-tone anticipation, boundary resolution, & player unmasking
    let bestMidi = clamp(Math.round(desiredMidi), targetRange[0], targetRange[1]);
    let bestScore = Infinity;

    for (const pc of allowedPcs) {
      let base = targetRange[0] + mod12(pc - mod12(targetRange[0]));
      for (let m = base; m <= targetRange[1]; m += 12) {
        let score = Math.abs(m - desiredMidi) * 1.15 + Math.abs(m - targetCentroid) * 0.25;
        if (isStrong && span?.guideTones?.includes(pc)) score -= 2.8;
        if (span?.thirdPc === pc) score -= 1.2;
        if (resolvingPcs.has(pc)) score -= 2.6;
        if (prevOutMidi != null && prevSpan && span && prevSpan !== span && Math.abs(m - prevOutMidi) === 1 && span.guideTones?.includes(pc)) {
          score -= 3.6;
        }
        if (avoidPlayerMidis.length) {
          for (const pm of avoidPlayerMidis) {
            const diff = Math.abs(m - pm);
            if (diff === 1) score += 7.5;
            else if (diff <= 2) score += 5.0;
          }
        }
        if (prevOutMidi != null && Math.abs(m - prevOutMidi) === 0 && i > 0) score += 2.2;
        if (prevOutMidi != null && Math.abs(m - prevOutMidi) > 9) score += 3.5;
        if (score < bestScore) {
          bestScore = score;
          bestMidi = m;
        }
      }
    }

    prevOutMidi = bestMidi;
    prevInMidi = inRef;
    prevSpan = span;

    result.push({
      beatOffset,
      durBeats: item.durBeats ?? 0.4,
      midi: clamp(bestMidi, targetRange[0], targetRange[1]),
      vel: clamp(item.vel ?? 0.76, 0.35, 0.96),
      bendSemis: item.bendSemis || 0,
      role: item.role || (span?.guideTones?.includes(mod12(bestMidi)) ? 'guide' : 'scale'),
    });
  }

  return result;
}
