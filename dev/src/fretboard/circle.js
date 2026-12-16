/* Interval · Interactive Circle of Fifths (Slices CF1 + CF2 · 10 Dec 2026)
 * Lazy-loaded via ivLate under Fretboard > Harmony (Modes | Circle), reusable in Library E07,
 * and projected live inside Jam's contextual Circle popover.
 * Zero direct localStorage calls (persists via window.IntervalFretboardState / IntervalStore).
 */
(() => {
  'use strict';
  if (typeof window !== 'undefined' && window.IVCircle && window.IVCircle.VERSION === 'cf.2') return;

  const mod = (a, n) => ((a % n) + n) % n;

  // 12 keys in clockwise circle-of-fifths order (0 = C, 1 = G, ..., 11 = F)
  const FIFTHS = [
    { idx: 0,  pc: 0,  maj: 'C',  min: 'Am',  dim: 'B°',  sig: '0',  sp: { letter: 0, acc: 0 },  minSp: { letter: 5, acc: 0 } },
    { idx: 1,  pc: 7,  maj: 'G',  min: 'Em',  dim: 'F♯°', sig: '1♯', sp: { letter: 4, acc: 0 },  minSp: { letter: 2, acc: 0 } },
    { idx: 2,  pc: 2,  maj: 'D',  min: 'Bm',  dim: 'C♯°', sig: '2♯', sp: { letter: 1, acc: 0 },  minSp: { letter: 6, acc: 0 } },
    { idx: 3,  pc: 9,  maj: 'A',  min: 'F♯m', dim: 'G♯°', sig: '3♯', sp: { letter: 5, acc: 0 },  minSp: { letter: 3, acc: 1 } },
    { idx: 4,  pc: 4,  maj: 'E',  min: 'C♯m', dim: 'D♯°', sig: '4♯', sp: { letter: 2, acc: 0 },  minSp: { letter: 0, acc: 1 } },
    { idx: 5,  pc: 11, maj: 'B',  min: 'G♯m', dim: 'A♯°', sig: '5♯', sp: { letter: 6, acc: 0 },  minSp: { letter: 4, acc: 1 } },
    { idx: 6,  pc: 6,  maj: 'F♯', min: 'D♯m', dim: 'E♯°', sig: '6♯', sp: { letter: 3, acc: 1 },  minSp: { letter: 1, acc: 1 }, alt: 'G♭' },
    { idx: 7,  pc: 1,  maj: 'D♭', min: 'B♭m', dim: 'C°',  sig: '5♭', sp: { letter: 1, acc: -1 }, minSp: { letter: 6, acc: -1 } },
    { idx: 8,  pc: 8,  maj: 'A♭', min: 'Fm',  dim: 'G°',  sig: '4♭', sp: { letter: 5, acc: -1 }, minSp: { letter: 3, acc: 0 } },
    { idx: 9,  pc: 3,  maj: 'E♭', min: 'Cm',  dim: 'D°',  sig: '3♭', sp: { letter: 2, acc: -1 }, minSp: { letter: 0, acc: 0 } },
    { idx: 10, pc: 10, maj: 'B♭', min: 'Gm',  dim: 'A°',  sig: '2♭', sp: { letter: 6, acc: -1 }, minSp: { letter: 4, acc: 0 } },
    { idx: 11, pc: 5,  maj: 'F',  min: 'Dm',  dim: 'E°',  sig: '1♭', sp: { letter: 3, acc: 0 },  minSp: { letter: 1, acc: 0 } },
  ];

  // Exact brightness order inside a locked 7-wedge Vellum Keyhole (brightest -> darkest)
  const BRIGHTNESS_ORDER = [
    { slot: 0, offset: -1, id: 'lydian',     name: 'Lydian',     roman: 'IV',   quality: 'maj' },
    { slot: 1, offset:  0, id: 'major',      name: 'Ionian',     roman: 'I',    quality: 'maj' },
    { slot: 2, offset:  1, id: 'mixolydian', name: 'Mixolydian', roman: 'V',    quality: 'maj' },
    { slot: 3, offset:  2, id: 'dorian',     name: 'Dorian',     roman: 'ii',   quality: 'min' },
    { slot: 4, offset:  3, id: 'minor',      name: 'Aeolian',    roman: 'vi',   quality: 'min' },
    { slot: 5, offset:  4, id: 'phrygian',   name: 'Phrygian',   roman: 'iii',  quality: 'min' },
    { slot: 6, offset:  5, id: 'locrian',    name: 'Locrian',    roman: 'vii°', quality: 'dim' },
  ];

  const OPEN_SHAPES = [
    { name: 'C', pc: 0 },
    { name: 'A', pc: 9 },
    { name: 'G', pc: 7 },
    { name: 'E', pc: 4 },
    { name: 'D', pc: 2 },
  ];

  const RN_SEMI = { I: 0, II: 2, III: 4, IV: 5, V: 7, VI: 9, VII: 11 };

  const idxOfPc = (pc) => {
    const p = mod(pc, 12);
    const f = FIFTHS.find((x) => x.pc === p);
    return f ? f.idx : 0;
  };

  /** Returns the 7 diatonic pitch classes & chords inside the Vellum Keyhole for major key at fifths index k. */
  function keyholeChords(k) {
    const base = mod(k, 12);
    const iv = FIFTHS[mod(base - 1, 12)];
    const I  = FIFTHS[base];
    const V  = FIFTHS[mod(base + 1, 12)];
    const ii = FIFTHS[mod(base + 2, 12)];
    const vi = FIFTHS[mod(base + 3, 12)];
    const iii = FIFTHS[mod(base + 4, 12)];
    const vii = FIFTHS[mod(base + 5, 12)];
    const notes = [iv, I, V, ii, vi, iii, vii];
    return {
      keyIdx: base,
      key: I,
      outer: [
        { role: 'IV',  symbol: iv.maj, pc: iv.pc, idx: iv.idx },
        { role: 'I',   symbol: I.maj,  pc: I.pc,  idx: I.idx },
        { role: 'V',   symbol: V.maj,  pc: V.pc,  idx: V.idx },
      ],
      middle: [
        { role: 'ii',  symbol: iv.min, pc: ii.pc, idx: iv.idx },
        { role: 'vi',  symbol: I.min,  pc: vi.pc, idx: I.idx },
        { role: 'iii', symbol: V.min,  pc: iii.pc, idx: V.idx },
      ],
      inner: [
        { role: 'vii°', symbol: I.dim, pc: vii.pc, idx: I.idx },
      ],
      pcs: notes.map((n) => n.pc),
      wedgeIndices: [iv.idx, I.idx, V.idx],
      noteIndices: notes.map((n) => n.idx),
    };
  }

  /** Computes the exact 1-note pitch-class difference when stepping CW (+1) or CCW (-1) from fifths index k. */
  // Spell a pitch class as the key writes it (F♯ major's leading note is E♯, D♭ major's fourth is G♭), not by the wedge it sits in.
  function spellInKey(key, pc) {
    const MAJ = [0, 2, 4, 5, 7, 9, 11], L = 'CDEFGAB';
    for (let i = 0; i < 7; i++) if (mod(key.pc + MAJ[i], 12) === pc) {
      const li = (key.sp.letter + i) % 7, acc = mod(pc - MAJ[li] + 6, 12) - 6;
      return L[li] + (acc > 0 ? '♯'.repeat(acc) : acc < 0 ? '♭'.repeat(-acc) : '');
    }
    return null;
  }
  function stepDiff(k, dir) {
    const fromIdx = mod(k, 12);
    const step = dir >= 0 ? 1 : -1;
    const toIdx = mod(fromIdx + step, 12);
    const fromPcs = new Set(keyholeChords(fromIdx).pcs);
    const toPcs = new Set(keyholeChords(toIdx).pcs);
    const enteringPc = [...toPcs].find((p) => !fromPcs.has(p));
    const departingPc = [...fromPcs].find((p) => !toPcs.has(p));
    const entering = FIFTHS[idxOfPc(enteringPc)];
    const departing = FIFTHS[idxOfPc(departingPc)];
    return {
      dir: step,
      fromIdx,
      toIdx,
      enteringPc,
      departingPc,
      enteringName: entering ? (spellInKey(FIFTHS[toIdx], enteringPc) || entering.maj) : '',
      departingName: departing ? (spellInKey(FIFTHS[fromIdx], departingPc) || departing.maj) : '',
      enteringIdx: entering ? entering.idx : 0,
      departingIdx: departing ? departing.idx : 0,
    };
  }

  /** 180-degree tritone opposite on the Circle of Fifths (always 6 semitones / 6 fifth-steps away). */
  function tritoneOpposite(k) {
    const opp = FIFTHS[mod(k + 6, 12)];
    return { idx: opp.idx, pc: opp.pc, maj: opp.maj, min: opp.min };
  }

  /** Given a keyhole major index k and Home pin slot (0..6), returns active tonic + mode metadata. */
  function modeAtPin(k, slot) {
    const b = BRIGHTNESS_ORDER[mod(slot, 7)];
    const home = FIFTHS[mod(k + b.offset, 12)];
    return {
      keyIdx: mod(k, 12),
      slot: b.slot,
      modeId: b.id,
      modeName: b.name,
      roman: b.roman,
      tonicPc: home.pc,
      tonicName: home.maj,
      tonicSp: home.sp,
    };
  }

  /** CF2: Parse a Roman numeral token relative to keyIdx/pinSlot into wheel geometry coordinates. */
  function parseRomanToken(token, keyIdx = 0, pinSlot = 1) {
    const raw = String(token || 'I').trim();
    const m = /^([b#♭♯]?)([IViv]+)(.*)$/.exec(raw);
    const info = modeAtPin(keyIdx, pinSlot);
    const kh = keyholeChords(keyIdx);
    if (!m) {
      return { token: raw, pc: info.tonicPc, quality: 'maj', wedgeIdx: idxOfPc(info.tonicPc), ring: 'outer', borrowed: false, symbol: FIFTHS[idxOfPc(info.tonicPc)].maj };
    }
    const acc = m[1] === 'b' || m[1] === '♭' ? -1 : m[1] === '#' || m[1] === '♯' ? 1 : 0;
    const rn = m[2];
    const sfx = (m[3] || '').replace(/\/.*$/, '');
    const semi = RN_SEMI[rn.toUpperCase()] ?? 0;
    const pc = mod(info.tonicPc + semi + acc, 12);
    const isDim = /°|ø|dim|m7b5/i.test(sfx);
    const isMin = !isDim && rn === rn.toLowerCase();
    const quality = isDim ? 'dim' : isMin ? 'min' : 'maj';
    // Wheel wedge placement: major chords live on their own root wedge (outer); minor chords sit on their relative major wedge (middle); dim sits on inner ring
    const rootIdx = idxOfPc(pc);
    const wedgeIdx = quality === 'min' ? mod(rootIdx - 3, 12) : quality === 'dim' ? mod(rootIdx - 5, 12) : rootIdx;
    const ring = quality === 'dim' ? 'inner' : quality === 'min' ? 'middle' : 'outer';
    const rootF = FIFTHS[rootIdx];
    const symbol = (rootF ? rootF.maj : '') + (quality === 'min' ? 'm' : quality === 'dim' ? '°' : '') + (sfx.replace(/°|ø/g, '') || '');
    const inKeyhole = kh.wedgeIndices.includes(wedgeIdx) && !(quality === 'maj' && !kh.outer.some((c) => c.pc === pc));
    return { token: raw, pc, quality, rootIdx, wedgeIdx, ring, borrowed: !inKeyhole, symbol };
  }

  /** CF2: Compute Folio route progression arrows for a chord sequence on the wheel. */
  function progressionRoutes(tokens, keyIdx = 0, pinSlot = 1) {
    const list = Array.isArray(tokens) ? tokens : [];
    const nodes = list.map((t, i) => ({ index: i, ...parseRomanToken(t, keyIdx, pinSlot) }));
    const edges = [];
    for (let i = 0; i < nodes.length - 1; i++) {
      const a = nodes[i], b = nodes[i + 1];
      const deltaRoot = mod(b.rootIdx - a.rootIdx, 12);
      let kind = 'step';
      if (deltaRoot === 6) kind = 'tritone';
      else if (deltaRoot === 11) kind = 'fifth'; // CCW fifth-gravity (e.g. V -> I, ii -> V)
      else if (b.borrowed) kind = 'borrowed';
      edges.push({ from: a, to: b, kind, deltaRoot });
    }
    return { nodes, edges };
  }

  /** CF2: Secondary dominant pull arrows (V/ii, V/V, V/vi, V/iii) + Harmonic Minor leading-tone spark (V7 -> i). */
  function secondaryDominants(keyIdx = 0) {
    const base = mod(keyIdx, 12);
    const makePull = (label, srcOffset, dstWedgeOffset, dstRing, kind = 'secdom') => {
      const srcIdx = mod(base + srcOffset, 12);
      const dstIdx = mod(base + dstWedgeOffset, 12);
      return {
        label,
        kind,
        fromIdx: srcIdx,
        fromRing: 'outer',
        fromSymbol: FIFTHS[srcIdx].maj + '7',
        fromPc: FIFTHS[srcIdx].pc,
        toIdx: dstIdx,
        toRing: dstRing,
      };
    };
    return [
      makePull('V/V', 2, 1, 'outer', 'secdom'),
      makePull('V/ii', 3, -1, 'middle', 'secdom'),
      makePull('V/vi', 4, 0, 'middle', 'harmonic-spark'), // Harmonic minor leading-tone spark: E7 -> Am in C!
      makePull('V/iii', 5, 1, 'middle', 'secdom'),
    ];
  }

  /** CF2: Practical open-shape Capo transpositions for the sounding major key at keyIdx. */
  function capoTranspositions(keyIdx = 0) {
    const soundPc = FIFTHS[mod(keyIdx, 12)].pc;
    return OPEN_SHAPES
      .map((s) => ({ capo: mod(soundPc - s.pc, 12), shape: s.name, shapeIdx: idxOfPc(s.pc) }))
      .filter((x) => x.capo > 0 && x.capo <= 10)
      .sort((a, b) => a.capo - b.capo);
  }

  /** CF2: Build canonical jamHref URL for a Circle of Fifths chord sketch. */
  function buildJamHref(tokens, keyIdx = 0, pinSlot = 1) {
    const info = modeAtPin(keyIdx, pinSlot);
    const tonicStr = info.tonicName.replace(/♯/g, '#').replace(/♭/g, 'b');
    const bars = (tokens || []).map((t) => String(t).replace(/♭/g, 'b').replace(/♯/g, '#')).filter(Boolean).join(' ');
    const q = new URLSearchParams();
    q.set('key', tonicStr);
    q.set('scale', info.modeId);
    if (bars) q.set('bars', bars);
    q.set('from', 'circle');
    return `#/jam?${q.toString().replace(/\+/g, '%20')}`;
  }

  // ------------------------------------------------------------------ Interactive Folio SVG Widget
  const CSS = `
.iv-cf{display:grid;gap:16px;max-width:1080px;margin:0 auto;padding:10px 0 36px;font-family:var(--iv-sans)}
.iv-cf.is-embed{padding:6px 0 2px;max-width:none;gap:10px}
.iv-cf-head{display:flex;flex-wrap:wrap;align-items:flex-end;justify-content:space-between;gap:12px 18px}
.iv-cf-title{display:inline-flex;align-items:center;gap:8px;font-family:var(--iv-title);font-weight:var(--iv-title-w,560);letter-spacing:var(--iv-title-ls,-.012em);font-size:clamp(1.25rem,2.2vw,1.55rem);line-height:1.2;color:var(--c-ink,var(--iv-ink));margin:0}
.iv-cf-title .iv-cf-ico{display:inline-grid;width:20px;height:20px;flex:none;color:var(--c-ink,var(--iv-ink));--ico-accent:var(--udf-tonic,var(--iv-accent,#C8402A))}
.iv-cf-title .iv-cf-ico svg{width:20px;height:20px;display:block}
.iv-cf-sub{font-family:var(--iv-read,var(--iv-sans));font-size:var(--iv-t-k,14.5px);line-height:1.45;color:var(--c-ink-2,var(--iv-ink-2));margin:4px 0 0}
.iv-cf-actions{display:flex;flex-wrap:wrap;gap:6px;align-items:center}
.iv-cf-bar2{display:flex;flex-wrap:wrap;align-items:center;gap:6px}
.iv-cf-more{position:relative}
.iv-cf-more>summary{list-style:none;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;min-width:38px;min-height:36px;padding:0 10px;border-radius:10px;border:1px solid var(--c-line,var(--iv-line));background:var(--c-surface,var(--iv-surface));color:var(--c-ink,var(--iv-ink));font-weight:700;letter-spacing:.08em}
.iv-cf-more>summary::-webkit-details-marker{display:none}
.iv-cf-more-pop{position:absolute;left:0;top:calc(100% + 6px);z-index: var(--z-popover);min-width:210px;display:grid;gap:4px;padding:8px;border-radius:10px;border:1px solid var(--c-line,var(--iv-line));background:var(--c-surface,var(--iv-surface));box-shadow:var(--iv-shadow-lg,0 10px 28px rgb(0 0 0 / .16))}
.iv-cf-more-pop .iv-btn{justify-content:flex-start;width:100%}
.iv-cf-hub{fill:var(--c-paper,var(--iv-paper));stroke:var(--c-line,var(--iv-line));stroke-width:1;pointer-events:none}
.iv-cf-stage{display:grid;grid-template-columns:minmax(320px,460px) minmax(300px,1fr);gap:28px;align-items:center}
.iv-cf.is-embed .iv-cf-stage{grid-template-columns:minmax(220px,290px) minmax(220px,1fr);gap:14px;align-items:start}
@media (max-width: 899px) {.iv-cf-stage,.iv-cf.is-embed .iv-cf-stage{grid-template-columns:1fr}}
.iv-cf-wheel{width:100%;max-width:460px;margin:0 auto;display:block;touch-action:none;user-select:none}
.iv-cf.is-embed .iv-cf-wheel{max-width:290px}
.iv .iv-cf .iv-cf-paper.udf-board{display:block;position:relative;min-width:0;width:100%;max-width:460px;height:auto;margin:auto;aspect-ratio:1}
.iv .iv-cf.is-embed .iv-cf-paper.udf-board{max-width:290px}
.iv .iv-cf-paper .udf-scroller,.iv .iv-cf-paper svg.iv-cf-wheel{display:block;width:100%;height:100%;min-width:0;overflow:hidden;touch-action:none}
.iv .iv-cf-paper .udf-l-annos{pointer-events:auto}
.iv .iv-cf-paper .iv-cf-wedge{fill:transparent;pointer-events:all;stroke:var(--iv-ink-3);stroke-width:.7}
.iv .iv-cf-paper .iv-cf-wedge.is-enter{stroke:var(--iv-b);stroke-width:1.65}
.iv .iv-cf-paper .iv-cf-wedge.is-capo-open{fill:color-mix(in srgb,var(--iv-accent) 10%,transparent)}
.iv .iv-cf-paper .iv-cf-keyhole{stroke:var(--iv-accent);stroke-width:2;fill:color-mix(in srgb,var(--iv-accent) 10%,transparent)}
.iv .iv-cf-paper .iv-cf-hub{fill:transparent}
.iv .iv-cf-paper .iv-cf-home-pin{pointer-events:all}
.iv .iv-cf-paper .iv-cf-lbl-dim{fill:var(--iv-ink-2)}
.iv-cf-wedge{fill:var(--c-surface,var(--iv-surface));stroke:var(--c-line,var(--iv-line));stroke-width:1;cursor:pointer;transition:fill .15s}
.iv-cf-wedge:hover{fill:var(--fb-wash-whisper,color-mix(in srgb,var(--c-ink,var(--iv-ink)) 7%,var(--c-surface,var(--iv-surface))))}
.iv-cf-keyhole{fill:var(--fb-wash-primary,color-mix(in srgb,var(--c-ink,var(--iv-ink)) 8%,transparent));stroke:var(--c-ink,var(--iv-ink));stroke-width:1.6;pointer-events:none}
.iv-cf-wedge.is-enter{fill:var(--fb-wash-secondary,color-mix(in srgb,var(--iv-b,#2E5BAA) 14%,transparent));stroke:var(--iv-b,#2E5BAA);stroke-width:1.5}
.iv-cf-wedge.is-depart{fill:none;stroke:var(--c-ink-3,var(--iv-ink-3));stroke-dasharray:4 3;stroke-width:1.3}
.iv-cf-wedge.is-capo-open{fill:color-mix(in srgb,var(--udf-tonic,#C8402A) 8%,transparent)}
.iv-cf-lbl{font-family:var(--iv-sans);font-size:13px;font-weight:700;fill:var(--c-ink,var(--iv-ink));text-anchor:middle;dominant-baseline:central;pointer-events:none}
.iv-cf-lbl-min{font-family:var(--iv-sans);font-size:10.5px;font-weight:600;fill:var(--c-ink-2,var(--iv-ink-2));text-anchor:middle;dominant-baseline:central;pointer-events:none}
.iv-cf-lbl-dim{font-family:var(--iv-sans);font-size:9px;font-weight:550;fill:var(--c-ink-3,var(--iv-ink-3));text-anchor:middle;dominant-baseline:central;pointer-events:none}
.iv-cf-capo-ring{fill:none;stroke:var(--c-line,var(--iv-line));stroke-width:1;stroke-dasharray:2 2;pointer-events:none}
.iv-cf-capo-lbl{font-family:var(--fw-mono,monospace);font-size:8.5px;font-weight:650;fill:var(--iv-b,#2E5BAA);text-anchor:middle;dominant-baseline:central;pointer-events:none}
.iv-cf-route{fill:none;stroke:var(--udf-route,var(--c-ink,#1a1a1a));stroke-width:2.1;stroke-linecap:round;pointer-events:none}
.iv-cf-route.is-fifth{stroke:var(--udf-tonic,var(--iv-accent,#C8402A));stroke-width:2.3}
.iv-cf-route.is-tritone{stroke:var(--iv-b,#2E5BAA);stroke-dasharray:5 3;stroke-width:2}
.iv-cf-route.is-borrowed{stroke:var(--iv-b,#2E5BAA);stroke-width:2.1}
.iv-cf-pull{fill:none;stroke:var(--iv-b,#2E5BAA);stroke-width:1.5;opacity:.75;stroke-dasharray:3 2;pointer-events:none}
.iv-cf-pull.is-spark{stroke:var(--udf-tonic,var(--iv-accent,#C8402A));stroke-width:1.8;opacity:.9;stroke-dasharray:none}
.iv-cf-guide{stroke:var(--iv-b,#2E5BAA);stroke-width:1.6;stroke-dasharray:4 4;opacity:.8;pointer-events:none}
.iv-cf-home-pin{fill:var(--udf-tonic,var(--iv-accent,#C8402A));stroke:var(--c-paper,var(--iv-paper));stroke-width:2;cursor:grab}
.iv-cf-card{display:grid;gap:14px;padding:18px 20px;border-radius:14px;border:1px solid var(--c-line,var(--iv-line));background:var(--c-surface,var(--iv-surface));box-shadow:var(--iv-shadow-sm,0 2px 10px rgb(0 0 0 / .05))}
.iv-cf-diff{font-family:var(--iv-sans);font-size:var(--iv-t-s,13px);line-height:1.45;color:var(--c-ink,var(--iv-ink));padding:8px 10px;border-radius:8px;background:var(--fb-wash-secondary,color-mix(in srgb,var(--iv-b,#2E5BAA) 8%,transparent));border-left:3px solid var(--iv-b,#2E5BAA)}
.iv-cf-sec-l{font-family:var(--iv-sans);font-size:var(--iv-t-xs,11px);font-weight:650;letter-spacing:.08em;text-transform:uppercase;color:var(--c-ink-3,var(--iv-ink-3));margin:0 0 6px}
.iv-cf-modes{display:flex;flex-wrap:wrap;gap:4px}
.iv-cf-modes .iv-btn{min-height:34px;padding:0 9px;font-size:var(--iv-t-xs,12px)}
.iv-cf-chords{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,90px),1fr));gap:12px 6px;align-items:end}
.iv-cf-grip{min-width:0;display:grid;grid-template-columns:minmax(0,1fr);gap:4px;justify-items:center}
.iv .iv-cf-grip .fw-chart{box-sizing:border-box;width:min(100%,128px);min-width:0;margin:0;padding:5px;cursor:pointer}
.iv .iv-cf-grip .fw-chart-svg{width:100%;min-width:0;max-width:118px;max-height:128px;display:block}
.iv .iv-cf-card{background:none;box-shadow:none;border:0;border-radius:0;padding:0;min-width:0}
.iv .iv-cf-stage{align-items:start}
.iv .iv-cf-chords{grid-template-columns:repeat(4,minmax(0,1fr));gap:14px 8px}
@media(max-width:500px){.iv .iv-cf-chords{grid-template-columns:repeat(3,minmax(0,1fr))}}
.iv .iv-cf-grip .fw-chart:focus-visible{outline:2px solid var(--iv-accent);outline-offset:2px}
.iv-cf-grip .iv-cf-ch{width:100%;flex-direction:row;gap:6px}
.iv-cf-ch{min-height:46px;border-radius:8px;border:1px solid var(--c-line,var(--iv-line));background:var(--c-paper,var(--iv-paper));display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;padding:4px 2px;cursor:pointer;font-family:var(--iv-sans);font-size:var(--iv-t-s,12.5px);font-weight:650;line-height:1.1;color:var(--c-ink,var(--iv-ink));transition:transform .12s,box-shadow .12s}
.iv-cf-ch[data-fn=home]{background:var(--c-fn-home,var(--c-paper))}
.iv-cf-ch[data-fn=away]{background:var(--c-fn-away,var(--c-paper))}
.iv-cf-ch[data-fn=tension]{background:var(--c-fn-tension,var(--c-paper))}
.iv-cf-ch small{font-size:var(--iv-t-xs,10.5px);font-weight:500;color:var(--c-ink-2,var(--iv-ink-2))}
.iv-cf-ch.is-home{box-shadow:inset 0 3px 0 var(--c-ink,var(--iv-ink)),0 0 0 1px var(--c-ink,var(--iv-ink))}
.iv-cf-ch:hover{transform:translateY(-1px)}
.iv-cf-sketch{display:flex;flex-wrap:wrap;align-items:center;gap:6px;padding:8px 10px;border-radius:8px;background:var(--c-paper,var(--iv-paper));border:1px solid var(--c-line,var(--iv-line))}
.iv-cf-chip{display:inline-flex;align-items:center;gap:4px;min-height:30px;padding:0 9px;border-radius:999px;border:1px solid var(--c-line,var(--iv-line));background:var(--c-surface,var(--iv-surface));font-size:var(--iv-t-xs,12px);font-weight:600;color:var(--c-ink,var(--iv-ink));cursor:pointer}
.iv-cf-chip.is-borrowed{border-color:var(--iv-b,#2E5BAA);color:var(--iv-b,#2E5BAA)}
.iv-cf-capo-note{font-size:var(--iv-t-xs,12px);color:var(--c-ink-2,var(--iv-ink-2));line-height:1.4}
@media (prefers-reduced-motion: reduce) {.iv-cf-wedge,.iv-cf-ch{transition:none}.iv-cf-ch:hover{transform:none}}
`;

  function injectCss() {
    if (typeof document === 'undefined' || document.getElementById('iv-cf-css')) return;
    const s = document.createElement('style');
    s.id = 'iv-cf-css';
    s.textContent = '@layer components{' + CSS + '}';
    document.head.appendChild(s);
  }

  function polar(cx, cy, r, deg) {
    const rad = (deg - 90) * Math.PI / 180;
    return [cx + r * Math.cos(rad), cy + r * Math.sin(rad)];
  }

  function arcWedge(cx, cy, rIn, rOut, a0, a1) {
    const [x1, y1] = polar(cx, cy, rOut, a0);
    const [x2, y2] = polar(cx, cy, rOut, a1);
    const [x3, y3] = polar(cx, cy, rIn, a1);
    const [x4, y4] = polar(cx, cy, rIn, a0);
    const large = (a1 - a0) > 180 ? 1 : 0;
    return `M ${x1.toFixed(1)} ${y1.toFixed(1)} A ${rOut} ${rOut} 0 ${large} 1 ${x2.toFixed(1)} ${y2.toFixed(1)} L ${x3.toFixed(1)} ${y3.toFixed(1)} A ${rIn} ${rIn} 0 ${large} 0 ${x4.toFixed(1)} ${y4.toFixed(1)} Z`;
  }

  function ringRadius(ring) {
    return ring === 'inner' ? 60 : ring === 'middle' ? 92 : 128;
  }

  function curvedArrowPath(cx, cy, fromIdx, fromRing, toIdx, toRing, bend = 0.28) {
    const [x1, y1] = polar(cx, cy, ringRadius(fromRing), fromIdx * 30);
    const [x2, y2] = polar(cx, cy, ringRadius(toRing), toIdx * 30);
    // Pull control point slightly toward wheel center so arrows read as crisp Folio chords/arcs
    const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
    const qx = mx + (cx - mx) * bend;
    const qy = my + (cy - my) * bend;
    // Shorten endpoints slightly so arrowheads sit cleanly next to text labels
    const dx = x2 - qx, dy = y2 - qy, d = Math.hypot(dx, dy) || 1;
    const ex = x2 - (dx / d) * 11, ey = y2 - (dy / d) * 11;
    return `M ${x1.toFixed(1)} ${y1.toFixed(1)} Q ${qx.toFixed(1)} ${qy.toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}`;
  }

  const KEY_TO_IDX = { C: 0, G: 1, D: 2, A: 3, E: 4, B: 5, 'F#': 6, 'F♯': 6, Gb: 6, 'G♭': 6, Db: 7, 'D♭': 7, 'C#': 7, Ab: 8, 'A♭': 8, Eb: 9, 'E♭': 9, Bb: 10, 'B♭': 10, F: 11 };

  function triadMidis(pc, quality) {
    const ivs = quality === 'dim' ? [0, 3, 6] : quality === 'min' ? [0, 3, 7] : [0, 4, 7];
    return ivs.map((iv) => 60 + mod(pc + iv, 12));
  }

  function tokenForWedge(wedgeIdx, ring, keyIdx, pinSlot) {
    const f = FIFTHS[mod(wedgeIdx, 12)];
    const info = modeAtPin(keyIdx, pinSlot);
    const targetPc = ring === 'middle' ? FIFTHS[mod(wedgeIdx + 3, 12)].pc : ring === 'inner' ? FIFTHS[mod(wedgeIdx + 5, 12)].pc : f.pc;
    const semi = mod(targetPc - info.tonicPc, 12);
    const MAP_MAJ = { 0: 'I', 1: 'bII', 2: 'II', 3: 'bIII', 4: 'III', 5: 'IV', 6: '#IV', 7: 'V', 8: 'bVI', 9: 'VI', 10: 'bVII', 11: 'VII' };
    const MAP_MIN = { 0: 'i', 1: 'bii', 2: 'ii', 3: 'biii', 4: 'iii', 5: 'iv', 6: '#iv', 7: 'v', 8: 'bvi', 9: 'vi', 10: 'bvii', 11: 'vii' };
    if (ring === 'inner') return (MAP_MIN[semi] || 'vii') + '°';
    return ring === 'middle' ? (MAP_MIN[semi] || 'vi') : (MAP_MAJ[semi] || 'I');
  }

  function tool(api, embedOpts) {
    injectCss();
    const isEmbed = !!(embedOpts && embedOpts.embed);
    const hasJamChart = !!(embedOpts && Array.isArray(embedOpts.jamChart) && embedOpts.jamChart.length);
    const el = document.createElement('div');
    el.className = 'iv-cf' + (isEmbed ? ' is-embed' : '');
    el.dataset.tool = 'circle';
    if (isEmbed && embedOpts.scene) el.dataset.cfScene = String(embedOpts.scene);

    let state = {
      keyIdx: 0,
      pinSlot: 1,
      lastDiff: null,
      harmonicMinor: !!(embedOpts && embedOpts.harmonicMinor),
      lockNotes: hasJamChart ? true : false, // false = Move key, true = Lock notes (sketch / explore)
      pulls: false,
      capoRing: false,
      guideAxis: false,
      sketch: hasJamChart ? embedOpts.jamChart.slice() : [],
    };
    if (embedOpts && embedOpts.key && KEY_TO_IDX[embedOpts.key] != null) state.keyIdx = KEY_TO_IDX[embedOpts.key];
    if (embedOpts && embedOpts.mode) {
      const bm = BRIGHTNESS_ORDER.find((b) => b.id === embedOpts.mode || b.name.toLowerCase() === String(embedOpts.mode).toLowerCase());
      if (bm) state.pinSlot = bm.slot;
    }

    function syncFromContext() {
      if (isEmbed && !hasJamChart) return;
      try {
        const c = api && api.context && api.context.get ? api.context.get() : null;
        if (!c || !c.tonic) return;
        const NAT = [0, 2, 4, 5, 7, 9, 11];
        const tpc = mod(NAT[c.tonic.letter] + (c.tonic.acc || 0), 12);
        const scaleAlias = { minor: 'aeolian', minorPentatonic: 'aeolian', harmonicMinor: 'aeolian', melodicMinor: 'aeolian', blues: 'aeolian', phrygianDominant: 'phrygian', major: 'ionian', majorPentatonic: 'ionian' }[c.scale] || c.scale;
        const bm = BRIGHTNESS_ORDER.find((b) => b.id === scaleAlias || b.id === c.scale) || BRIGHTNESS_ORDER[1];
        state.pinSlot = bm.slot;
        state.keyIdx = mod(idxOfPc(tpc) - bm.offset, 12);
      } catch (e) {}
    }

    function pushToContext(force) {
      if (isEmbed && !force) return;
      try {
        const info = modeAtPin(state.keyIdx, state.pinSlot);
        if (api && api.context && api.context.set) {
          api.context.set({ tonic: info.tonicSp, scale: info.modeId }, { silent: true });
        }
        if (window.IntervalFretboardState) {
          window.IntervalFretboardState.set({ harmonySub: 'circle' });
        }
      } catch (e) {}
    }

    function auditionNotes(midis, opts = {}) {
      try {
        if (api && api.audio && api.audio.playScore) {
          api.audio.unlock && api.audio.unlock();
          const exact = !!opts.exact;
          const dur = opts.dur || (exact ? 0.75 : 0.55);
          const vel = opts.vel || (exact ? 0.85 : 0.72);
          const gap = opts.gap || (exact ? 0.9 : 0.42);
          const score = opts.chord
            ? [{ midis, at: 0, len: dur, vel }]
            : midis.map((m, i) => ({ midi: m, at: i * gap, len: dur, vel }));
          api.audio.playScore(score, { tempo: 90, owner: 'Circle', label: opts.label || 'Circle of Fifths', place: isEmbed ? 'library' : 'fretboard', href: location.hash, exact });
        } else if (api && api.audio && api.audio.audition) {
          api.audio.audition(midis[0]);
        }
      } catch (e) {}
    }

    function hearSketch() {
      if (!state.sketch.length) return playSceneDemo();
      const routes = progressionRoutes(state.sketch, state.keyIdx, state.pinSlot);
      if (api && api.audio && api.audio.playScore) {
        api.audio.unlock && api.audio.unlock();
        const score = routes.nodes.map((n, i) => ({ midis: triadMidis(n.pc, n.quality), at: i * 1.4, len: 1.25, vel: 0.78 }));
        api.audio.playScore(score, { tempo: 100, owner: 'Circle', label: 'Circle sketch', place: isEmbed ? 'jam' : 'fretboard', href: location.hash });
      }
    }

    function playSceneDemo() {
      const kh = keyholeChords(state.keyIdx);
      const info = modeAtPin(state.keyIdx, state.pinSlot);
      const sc = embedOpts && Number(embedOpts.scene);
      if (sc === 1) {
        const vPc = kh.outer[2].pc, iPc = kh.outer[1].pc;
        if (api && api.audio && api.audio.playScore) {
          api.audio.playScore([
            { midis: triadMidis(vPc, 'maj'), at: 0, len: 1.4, vel: 0.78 },
            { midis: triadMidis(iPc, 'maj'), at: 1.6, len: 2.0, vel: 0.82 },
          ], { tempo: 90, owner: 'Circle', label: 'V → I arrival', place: 'library', href: location.hash, exact: true });
        }
        return;
      }
      if (sc === 5) {
        const root = kh.key.pc;
        const m7 = 60 + mod(root + 11, 12), m1 = 60 + mod(root + 12, 12);
        const m4 = 60 + mod(root + 5, 12), m3 = 60 + mod(root + 4, 12);
        if (api && api.audio && api.audio.playScore) {
          api.audio.playScore([
            { midis: [m4, m7], at: 0, len: 1.6, vel: 0.85 },
            { midis: [m3, m1], at: 1.8, len: 2.0, vel: 0.85 },
          ], { tempo: 90, owner: 'Circle', label: 'Guide tones 7→1 & 4→3', place: 'library', href: location.hash, exact: true });
        }
        return;
      }
      if (sc === 8) {
        const minPc = kh.middle[1].pc;
        const vMinPc = mod(minPc + 7, 12);
        if (api && api.audio && api.audio.playScore) {
          api.audio.playScore([
            { midis: triadMidis(vMinPc, 'min'), at: 0, len: 1.2, vel: 0.82 },
            { midis: triadMidis(minPc, 'min'), at: 1.4, len: 1.4, vel: 0.82 },
            { midis: triadMidis(vMinPc, 'maj'), at: 3.2, len: 1.2, vel: 0.82 },
            { midis: triadMidis(minPc, 'min'), at: 4.6, len: 1.8, vel: 0.82 },
          ], { tempo: 90, owner: 'Circle', label: 'Natural v → i vs. Harmonic V → i', place: 'library', href: location.hash, exact: true });
        }
        return;
      }
      const pcs = kh.pcs;
      auditionNotes([60 + info.tonicPc, 60 + pcs[0], 60 + pcs[2], 60 + info.tonicPc], { exact: true });
    }

    function stepKey(dir) {
      if (embedOpts && embedOpts.lockKeyhole) return;
      const diff = stepDiff(state.keyIdx, dir);
      state.keyIdx = diff.toIdx;
      state.lastDiff = diff;
      pushToContext(false);
      render();
      auditionNotes([60 + diff.departingPc, 60 + diff.enteringPc], { exact: true, dur: 0.75, vel: 0.85, label: `${diff.departingName} → ${diff.enteringName}` });
    }

    function handleWedgeTap(idx, ring = 'outer') {
      // Jam Circle popover candidate callback
      if (hasJamChart && embedOpts && typeof embedOpts.onCandidate === 'function') {
        const tok = tokenForWedge(idx, ring, state.keyIdx, state.pinSlot);
        const f = FIFTHS[mod(idx, 12)];
        embedOpts.onCandidate({ token: tok, label: tok.replace(/b/g, '♭').replace(/#/g, '♯'), hint: `Picked ${f.maj} from wheel` });
        return;
      }
      // Lock notes mode: tap wedges to sketch chord progression
      if (state.lockNotes) {
        const tok = tokenForWedge(idx, ring, state.keyIdx, state.pinSlot);
        if (state.sketch.length < 12) state.sketch.push(tok);
        const parsed = parseRomanToken(tok, state.keyIdx, state.pinSlot);
        auditionNotes(triadMidis(parsed.pc, parsed.quality), { chord: true, dur: 0.9, vel: 0.78 });
        render();
        return;
      }
      selectWedge(idx);
    }

    function selectWedge(idx) {
      if (embedOpts && embedOpts.lockKeyhole) return;
      const prev = state.keyIdx;
      const d = mod(idx - prev, 12);
      state.lastDiff = d === 1 ? stepDiff(prev, 1) : d === 11 ? stepDiff(prev, -1) : null;
      state.keyIdx = mod(idx, 12);
      pushToContext(false);
      render();
      const ch = keyholeChords(state.keyIdx);
      auditionNotes(triadMidis(ch.key.pc, 'maj'), { chord: true, dur: 1.0, vel: 0.78 });
    }

    function selectPin(slot) {
      if (embedOpts && embedOpts.lockPin) return;
      state.pinSlot = mod(slot, 7);
      pushToContext(false);
      render();
      const info = modeAtPin(state.keyIdx, state.pinSlot);
      auditionNotes([60 + info.tonicPc, 60 + info.tonicPc + 7], { exact: true, dur: 0.7, vel: 0.82 });
    }

    function openOnNeck() {
      pushToContext(true);
      if (window.IntervalFretboardState) {
        window.IntervalFretboardState.set({ harmonySub: 'circle', compareMode: false });
      }
      if (typeof location !== 'undefined') location.hash = '/fretboard/shapes';
    }

    function openInHarmony() {
      pushToContext(true);
      if (window.IntervalFretboardState) {
        window.IntervalFretboardState.set({ harmonySub: 'circle' });
      }
      if (typeof location !== 'undefined') location.hash = '/fretboard/keys';
    }

    function sendToJam() {
      const href = buildJamHref(state.sketch, state.keyIdx, state.pinSlot);
      if (typeof location !== 'undefined') location.hash = href.replace(/^#/, '');
    }

    // Keep one paper surface through key changes. The outer SVG owns drag
    // events. A fresh impression replaces only the marks and hit regions.
    let paper;
    function render() {
      const kh = keyholeChords(state.keyIdx);
      const info = modeAtPin(state.keyIdx, state.pinSlot);
      const cx = 180, cy = 180;
      const khStart = (state.keyIdx - 1) * 30 - 15;
      const khEnd = (state.keyIdx + 1) * 30 + 15;
      const khPath = arcWedge(cx, cy, 46, 148, khStart, khEnd);
      const capos = capoTranspositions(state.keyIdx);
      const capoByIdx = new Map(capos.map((c) => [c.shapeIdx, c]));

      const wedges = FIFTHS.map((f) => {
        const a0 = f.idx * 30 - 15, a1 = f.idx * 30 + 15, mid = f.idx * 30;
        const isEnter = state.lastDiff && state.lastDiff.enteringIdx === f.idx;
        const isDepart = state.lastDiff && state.lastDiff.departingIdx === f.idx;
        const isCapoOpen = state.capoRing && capoByIdx.has(f.idx);
        const cls = 'iv-cf-wedge' + (isEnter ? ' is-enter' : isDepart ? ' is-depart' : '') + (isCapoOpen ? ' is-capo-open' : '');
        const [mx, my] = polar(cx, cy, 128, mid);
        const [nx, ny] = polar(cx, cy, 92, mid);
        const [dx, dy] = polar(cx, cy, 60, mid);
        const capoItem = state.capoRing ? capoByIdx.get(f.idx) : null;
        const [cxp, cyp] = polar(cx, cy, 162, mid);
        return `
          <path class="${cls}" data-cf-idx="${f.idx}" data-cf-ring="outer" d="${arcWedge(cx, cy, 108, 148, a0, a1)}" />
          <path class="${cls}" data-cf-idx="${f.idx}" data-cf-ring="middle" d="${arcWedge(cx, cy, 74, 108, a0, a1)}" />
          <path class="${cls}" data-cf-idx="${f.idx}" data-cf-ring="inner" d="${arcWedge(cx, cy, 46, 74, a0, a1)}" />
          <text class="iv-cf-lbl" x="${mx.toFixed(1)}" y="${my.toFixed(1)}">${f.maj}</text>
          <text class="iv-cf-lbl-min" x="${nx.toFixed(1)}" y="${ny.toFixed(1)}">${f.min}</text>
          <text class="iv-cf-lbl-dim" x="${dx.toFixed(1)}" y="${dy.toFixed(1)}">${f.dim}</text>
          ${capoItem ? `<text class="iv-cf-capo-lbl" x="${cxp.toFixed(1)}" y="${cyp.toFixed(1)}">C${capoItem.capo}</text>` : ''}
        `;
      }).join('');

      // CF2: Progression route arrows (CCW fifth-gravity, 180° tritone subs, borrowed chords)
      const routes = state.sketch.length ? progressionRoutes(state.sketch, state.keyIdx, state.pinSlot) : { nodes: [], edges: [] };
      const routeSvg = routes.edges.map((ed) => {
        const d = curvedArrowPath(cx, cy, ed.from.wedgeIdx, ed.from.ring, ed.to.wedgeIdx, ed.to.ring, ed.kind === 'tritone' ? 0.08 : 0.34);
        const marker = ed.kind === 'fifth' ? 'url(#iv-cf-arr-red)' : (ed.kind === 'tritone' || ed.kind === 'borrowed') ? 'url(#iv-cf-arr-blue)' : 'url(#iv-cf-arr-ink)';
        return `<path class="iv-cf-route is-${ed.kind}" d="${d}" marker-end="${marker}" />`;
      }).join('');

      // CF2: Pulls overlay (secondary dominants + harmonic minor spark)
      const pullsSvg = state.pulls
        ? secondaryDominants(state.keyIdx).map((pl) => {
            const d = curvedArrowPath(cx, cy, pl.fromIdx, pl.fromRing, pl.toIdx, pl.toRing, 0.22);
            const isSpark = pl.kind === 'harmonic-spark';
            return `<path class="iv-cf-pull${isSpark ? ' is-spark' : ''}" d="${d}" marker-end="${isSpark ? 'url(#iv-cf-arr-red)' : 'url(#iv-cf-arr-blue)'}" />`;
          }).join('')
        : '';

      // CF2: Guide-tone axis (3 <-> 7 tritone axis of V7 -> I)
      let guideSvg = '';
      if (state.guideAxis) {
        const f4Idx = mod(state.keyIdx - 1, 12); // scale degree 4 (IV)
        const f7Idx = mod(state.keyIdx + 5, 12); // scale degree 7 (tritone opposite of 4!)
        const [gx1, gy1] = polar(cx, cy, 146, f4Idx * 30);
        const [gx2, gy2] = polar(cx, cy, 146, f7Idx * 30);
        guideSvg = `<line class="iv-cf-guide" x1="${gx1.toFixed(1)}" y1="${gy1.toFixed(1)}" x2="${gx2.toFixed(1)}" y2="${gy2.toFixed(1)}" />`;
      }

      const capoRingSvg = state.capoRing ? `<circle class="iv-cf-capo-ring" cx="${cx}" cy="${cy}" r="162" />` : '';

      // Vermilion Home pin positioned on the active mode's wedge & ring
      const pinMeta = BRIGHTNESS_ORDER[state.pinSlot];
      const pinWedgeIdx = pinMeta.slot <= 2 ? mod(state.keyIdx + pinMeta.offset, 12)
        : pinMeta.slot <= 5 ? mod(state.keyIdx + (pinMeta.slot - 4), 12)
        : state.keyIdx;
      const pinR = pinMeta.slot <= 2 ? 142 : pinMeta.slot <= 5 ? 102 : 68;
      const [px, py] = polar(cx, cy, pinR, pinWedgeIdx * 30);

      const ROLE_FN = { I: 'home', vi: 'home', iii: 'home', IV: 'away', ii: 'away', V: 'tension', 'vii°': 'tension' };
      const allChords = [
        ...kh.outer.map((c) => ({ ...c, q: 'maj', fn: ROLE_FN[c.role] || 'home' })),
        ...kh.middle.map((c) => ({ ...c, q: 'min', fn: ROLE_FN[c.role] || 'home' })),
        ...kh.inner.map((c) => ({ ...c, q: 'dim', fn: ROLE_FN[c.role] || 'tension' })),
      ];
      const diffHtml = state.lastDiff
        ? `<div class="iv-cf-diff">1-note shift (${state.lastDiff.dir > 0 ? 'one step clockwise' : 'one step counter-clockwise'}): <strong>+${state.lastDiff.enteringName}</strong> replaces <span style="text-decoration:line-through;opacity:.7">${state.lastDiff.departingName}</span></div>`
        : `<div class="iv-cf-diff">Keyhole: <strong>${kh.key.maj} major</strong> (${kh.key.sig}) · Home pin: <strong>${info.tonicName} ${info.modeName}</strong> (${info.roman})</div>`;
      const showStep = !(embedOpts && embedOpts.lockKeyhole);
      const showModes = !(embedOpts && embedOpts.lockPin) && !hasJamChart;
      const hidePrompt = !!(embedOpts && embedOpts.hidePrompt);
      const compassSvg = (typeof window !== 'undefined' && window.IntervalIcons && window.IntervalIcons.all && window.IntervalIcons.all['fifths-compass']) || '';
      const compassIco = compassSvg ? `<span class="iv-cf-ico" aria-hidden="true">${compassSvg}</span>` : '';
      const sceneTitle = embedOpts && embedOpts.title ? embedOpts.title : `Fifths Compass · ${info.tonicName} ${info.modeName}`;
      const sceneSub = embedOpts && embedOpts.prompt ? embedOpts.prompt : 'Each step around the circle changes one note in the key.';
      const hearLabel = (embedOpts && embedOpts.hearLabel) || 'Hear';

      const capoReadout = state.capoRing && capos.length
        ? `<div class="iv-cf-capo-note"><strong>${kh.key.maj} Capo shapes:</strong> ${capos.slice(0, 4).map((c) => `Capo ${c.capo} → ${c.shape}`).join(' · ')}</div>`
        : '';

      const sketchHtml = !isEmbed || hasJamChart
        ? `<div>
             <div class="iv-cf-sec-l">${hasJamChart ? 'Live Jam progression geometry' : 'Progression sketch'}</div>
             <div class="iv-cf-sketch">
               ${routes.nodes.length
                 ? routes.nodes.map((n, i) => `<button type="button" class="iv-cf-chip${n.borrowed ? ' is-borrowed' : ''}" data-cf-sk-idx="${i}" title="${hasJamChart ? 'Tap to audition' : 'Tap to remove'}">${n.symbol} <small>${n.token.replace(/b/g, '♭').replace(/#/g, '♯')}</small></button>`).join('')
                 : '<span class="iv-cf-capo-note">The diagrams play each grip. In <strong>Sketch progression</strong>, the chord names add them to the wheel.</span>'}
               ${routes.nodes.length && !hasJamChart ? `<button type="button" class="iv-btn is-small is-ink" data-cf-send-jam="1">Send to Jam</button><button type="button" class="iv-btn is-small is-quiet" data-cf-hear-sk="1">Hear</button><button type="button" class="iv-btn is-small is-quiet" data-cf-clear-sk="1">Clear</button>` : ''}
             </div>
           </div>`
        : '';

      el.innerHTML = `
        <div class="iv-cf-head">
          ${isEmbed && hidePrompt ? '' : `<div>${isEmbed ? `<p class="iv-cf-sub">${sceneSub}</p>` : `<h2 class="iv-cf-title">${compassIco}${sceneTitle}</h2><p class="iv-cf-sub">${sceneSub}</p>`}</div>`}
          <div class="iv-cf-actions">
            ${showStep ? `<button type="button" class="iv-btn is-small" data-cf-step="-1" title="Step counter-clockwise (add 1 flat)">‹ ♭ Flat</button><button type="button" class="iv-btn is-small" data-cf-step="1" title="Step clockwise (add 1 sharp)">Sharp ♯ ›</button>` : ''}
            <button type="button" class="iv-btn is-ink is-small" data-cf-hear="1">${hearLabel}</button>
            ${!hasJamChart ? `<button type="button" class="iv-btn is-quiet is-small" data-cf-neck="1">Open on Neck</button>` : ''}
            ${isEmbed && !hidePrompt ? `<button type="button" class="iv-btn is-quiet is-small" data-cf-harmony="1">Keep exploring in Harmony →</button>` : ''}
          </div>
        </div>
        ${!isEmbed || hasJamChart ? `
        <div class="iv-cf-bar2">
          ${!hasJamChart ? `
          <div class="iv-seg is-small" role="radiogroup" aria-label="Wheel tap mode">
            <button type="button" role="radio" class="${!state.lockNotes ? 'is-on' : ''}" aria-checked="${!state.lockNotes}" data-cf-lock="0" title="Tapping any key wedge transposes the keyhole to that key">Transpose key</button>
            <button type="button" role="radio" class="${state.lockNotes ? 'is-on' : ''}" aria-checked="${state.lockNotes}" data-cf-lock="1" title="Keep this key locked and tap chords to sketch a progression">Sketch progression</button>
          </div>` : ''}
          <button type="button" class="iv-btn is-small" aria-pressed="${state.pulls}" data-cf-pulls="1" title="Show secondary dominant pull arrows (V/ii, V/V, V/vi) & harmonic minor spark">Tension arrows</button>
          ${!hasJamChart ? `
          <details class="iv-cf-more" data-cf-more="1">
            <summary aria-label="More Circle of Fifths tools">⋯</summary>
            <div class="iv-cf-more-pop">
              <button type="button" class="iv-btn is-small is-quiet" aria-pressed="${state.capoRing}" data-cf-capo="1">Capo ring</button>
              <button type="button" class="iv-btn is-small is-quiet" aria-pressed="${state.guideAxis}" data-cf-guide="1">Guide-tone axis (3↔7)</button>
              <button type="button" class="iv-btn is-small is-quiet" data-cf-tour="1">Circle of fifths guide</button>
            </div>
          </details>` : `
          <button type="button" class="iv-btn is-small is-quiet" aria-pressed="${state.guideAxis}" data-cf-guide="1">Guide tones</button>
          <button type="button" class="iv-btn is-small is-quiet" aria-pressed="${state.capoRing}" data-cf-capo="1">Capo</button>`}
        </div>` : ''}
        <div class="iv-cf-stage">
          <div class="udf-board iv-cf-paper" data-diagram="fifths"><div class="udf-scroller">
          <svg class="udf-neck iv-cf-wheel" viewBox="0 0 360 360" role="img" aria-label="Circle of fifths in ${kh.key.maj} major">
            <defs>
              <marker id="iv-cf-arr-ink" viewBox="0 0 8 8" refX="6" refY="4" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 1 L7 4 L0 7 z" fill="currentColor" /></marker>
              <marker id="iv-cf-arr-red" viewBox="0 0 8 8" refX="6" refY="4" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 1 L7 4 L0 7 z" fill="var(--udf-tonic, #C8402A)" /></marker>
              <marker id="iv-cf-arr-blue" viewBox="0 0 8 8" refX="6" refY="4" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 1 L7 4 L0 7 z" fill="var(--iv-b, #2E5BAA)" /></marker>
            </defs>
            <g class="udf-l-annos">
            ${capoRingSvg}
            <path class="iv-cf-keyhole" d="${khPath}" />
            ${wedges}
            ${guideSvg}
            ${pullsSvg}
            ${routeSvg}
            <circle class="iv-cf-hub" cx="${cx}" cy="${cy}" r="45" />
            <circle class="iv-cf-home-pin" cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="7" />
            <text class="iv-cf-lbl" x="${cx}" y="${cy - 6}">${kh.key.maj}</text>
            <text class="iv-cf-lbl-min" x="${cx}" y="${cy + 10}">${kh.key.sig}</text>
            </g>
          </svg></div></div>
          <div class="iv-cf-card">
            ${diffHtml}
            ${capoReadout}
            ${state.guideAxis ? `<div class="iv-cf-capo-note" data-cf-guide-note>In ${kh.key.maj} major, <strong>${FIFTHS[mod(state.keyIdx + 1, 12)].maj}7</strong> pulls toward ${kh.key.maj}. Its tritone substitute is <strong>${tritoneOpposite(state.keyIdx + 1).maj}7</strong>, directly opposite it on the wheel.</div>` : ''}
            ${sketchHtml}
            ${showModes ? `<div>
              <div class="iv-cf-sec-l">Home pin · brightness order</div>
              <div class="iv-cf-modes">
                ${BRIGHTNESS_ORDER.map((b) => `<button type="button" class="iv-btn is-small${b.slot === state.pinSlot ? ' is-ink' : ' is-quiet'}" aria-pressed="${b.slot === state.pinSlot}" data-cf-pin="${b.slot}">${b.name}</button>`).join('')}
              </div>
            </div>` : ''}
            <div>
              <div class="iv-cf-sec-l">Chords in ${kh.key.maj} major</div>
              <div class="iv-cf-chords">
                ${allChords.map((c, i) => `<button type="button" class="iv-cf-ch${i === state.pinSlot ? ' is-home' : ''}" data-fn="${c.fn}" data-cf-ch="${c.pc}" data-cf-q="${c.q}" data-cf-role="${c.role}"><span>${c.symbol}</span><small>${c.role}</small></button>`).join('')}
              </div>
            </div>
          </div>
        </div>
      `;

      const next = el.querySelector('.iv-cf-paper');
      const reuse = !!paper;
      if (reuse) {
        const svg = paper.querySelector('svg.iv-cf-wheel'), incoming = next.querySelector('svg.iv-cf-wheel');
        svg.setAttribute('aria-label', incoming.getAttribute('aria-label'));
        svg.replaceChildren(...incoming.childNodes);
        next.replaceWith(paper);
      } else paper = next;
      el.querySelectorAll('[data-cf-idx]').forEach((n) => n.addEventListener('click', () => handleWedgeTap(+n.dataset.cfIdx, n.dataset.cfRing || 'outer')));
      el.querySelectorAll('[data-cf-step]').forEach((n) => n.addEventListener('click', () => stepKey(+n.dataset.cfStep)));
      el.querySelectorAll('[data-cf-pin]').forEach((n) => n.addEventListener('click', () => selectPin(+n.dataset.cfPin)));
      el.querySelectorAll('[data-cf-lock]').forEach((n) => n.addEventListener('click', () => { state.lockNotes = n.dataset.cfLock === '1'; render(); }));
      const grid = el.querySelector('.iv-cf-chords');
      const drawGrips = () => {
        if (!grid || !el.contains(grid) || !window.IVTools?.grip) return;
        grid.querySelectorAll('[data-cf-ch]').forEach((button,i) => {
          const chord = allChords[i];
          const box = document.createElement('div');
          box.className = 'iv-cf-grip';
          button.replaceWith(box);
          const grip = window.IVTools.grip(chord.symbol, info.tonicPc);
          if (grip) box.append(grip);
          box.append(button);
          button.title = (state.lockNotes && !hasJamChart ? 'Add ' : 'Hear ') + chord.symbol;
        });
      };
      if (window.IntervalChords && window.interval) drawGrips();
      else if (grid) window.IVChordsLoad?.().then(drawGrips, () => {});
      el.querySelectorAll('[data-cf-ch]').forEach((n) => n.addEventListener('click', () => {
        const pc = +n.dataset.cfCh;
        const q = n.dataset.cfQ || 'maj';
        const role = n.dataset.cfRole || 'I';
        const grip = n.closest('.iv-cf-grip')?.querySelector('.fw-chart');
        if (grip) grip.click();
        else auditionNotes(triadMidis(pc, q), { chord: true, dur: 1.0, vel: 0.78 });
        if (!hasJamChart && state.lockNotes && state.sketch.length < 12) {
          state.sketch.push(role);
          render();
        }
      }));
      el.querySelectorAll('[data-cf-sk-idx]').forEach((n) => n.addEventListener('click', () => {
        const i = +n.dataset.cfSkIdx;
        if (hasJamChart) {
          const nd = routes.nodes[i];
          if (nd) auditionNotes(triadMidis(nd.pc, nd.quality), { chord: true, dur: 0.9, vel: 0.78 });
        } else {
          state.sketch.splice(i, 1);
          render();
        }
      }));
      const pullsBtn = el.querySelector('[data-cf-pulls]');
      if (pullsBtn) pullsBtn.addEventListener('click', () => { state.pulls = !state.pulls; render(); });
      const capoBtn = el.querySelector('[data-cf-capo]');
      if (capoBtn) capoBtn.addEventListener('click', () => { state.capoRing = !state.capoRing; render(); });
      const guideBtn = el.querySelector('[data-cf-guide]');
      if (guideBtn) guideBtn.addEventListener('click', () => { state.guideAxis = !state.guideAxis; render(); });
      const tourBtn = el.querySelector('[data-cf-tour]');
      if (tourBtn) tourBtn.addEventListener('click', () => { if (typeof location !== 'undefined') location.hash = '/library/E07'; });
      const sendBtn = el.querySelector('[data-cf-send-jam]');
      if (sendBtn) sendBtn.addEventListener('click', sendToJam);
      const hearSkBtn = el.querySelector('[data-cf-hear-sk]');
      if (hearSkBtn) hearSkBtn.addEventListener('click', hearSketch);
      const clearSkBtn = el.querySelector('[data-cf-clear-sk]');
      if (clearSkBtn) clearSkBtn.addEventListener('click', () => { state.sketch = []; render(); });
      const hearBtn = el.querySelector('[data-cf-hear]');
      if (hearBtn) hearBtn.addEventListener('click', playSceneDemo);
      const neckBtn = el.querySelector('[data-cf-neck]');
      if (neckBtn) neckBtn.addEventListener('click', openOnNeck);
      const harmBtn = el.querySelector('[data-cf-harmony]');
      if (harmBtn) harmBtn.addEventListener('click', openInHarmony);

      // Drag keyhole rotation on pointer drag around wheel center
      const svg = el.querySelector('svg.iv-cf-wheel');
      if (svg && !hasJamChart && !reuse) {
        let dragging = false;
        svg.addEventListener('pointerdown', (ev) => {
          if (ev.target && ev.target.classList && ev.target.classList.contains('iv-cf-home-pin')) {
            dragging = 'pin';
          } else if (!state.lockNotes) {
            dragging = 'keyhole';
          }
          if (dragging && svg.setPointerCapture) svg.setPointerCapture(ev.pointerId);
        });
        svg.addEventListener('pointermove', (ev) => {
          if (!dragging) return;
          const r = svg.getBoundingClientRect();
          const dx = ev.clientX - (r.left + r.width / 2), dy = ev.clientY - (r.top + r.height / 2);
          const ang = Math.atan2(dy, dx) * 180 / Math.PI + 90;
          const idx = mod(Math.round(ang / 30), 12);
          if (dragging === 'keyhole' && idx !== state.keyIdx) {
            selectWedge(idx);
          } else if (dragging === 'pin') {
            const vbDist = Math.hypot(dx, dy) * (340 / Math.max(1, r.width));
            const rel = mod(idx - state.keyIdx + 1, 12); // 0 = CCW(IV/ii), 1 = center(I/vi/vii°), 2 = CW(V/iii)
            let slot = -1;
            if (vbDist < 84 && rel === 1) slot = 6; // Locrian (inner vii°)
            else if (vbDist < 122 && rel <= 2) slot = 3 + rel; // Dorian(3), Aeolian(4), Phrygian(5)
            else if (rel <= 2) slot = rel; // Lydian(0), Ionian(1), Mixolydian(2)
            if (slot >= 0 && slot < 7 && slot !== state.pinSlot) selectPin(slot);
          }
        });
        svg.addEventListener('pointerup', () => { dragging = false; });
        svg.addEventListener('pointercancel', () => { dragging = false; });
        svg.addEventListener('lostpointercapture', () => { dragging = false; });
      }
    }

    syncFromContext();
    render();
    return {
      el,
      route() { syncFromContext(); render(); },
      render,
      resetFromContext() { syncFromContext(); render(); },
      setScene(opts) {
        if (opts && opts.key && KEY_TO_IDX[opts.key] != null) state.keyIdx = KEY_TO_IDX[opts.key];
        if (opts && opts.mode) {
          const bm = BRIGHTNESS_ORDER.find((b) => b.id === opts.mode || b.name.toLowerCase() === String(opts.mode).toLowerCase());
          if (bm) state.pinSlot = bm.slot;
        }
        state.lastDiff = null;
        render();
      },
    };
  }

  /** Inline embed of the exact same Circle of Fifths widget for Library E07 (zero widget duplication). */
  function embed(host, opts, appApi) {
    const inst = tool(appApi, Object.assign({ embed: true }, opts || {}));
    if (host && host.replaceChildren) host.replaceChildren(inst.el);
    return inst;
  }

  // Jam uses the same lazy wheel as Tools. Keep its editor off the Play path.
  function jamPopover(sh, { be, l, W, normJamRoman }) {
    let body = sh.body;
    if (!sh.el.open) return;
    let C = window.IVCircle,
      B = window.IntervalBand,
      S = this.songMode() ? this.song() : null,
      ctx = this.api.context.get(),
      o = this.form(),
      tokens = o.full || o.bars || [];
    if (!C) {
      be(body, l("p", { class: "iv-note" }, "Circle of Fifths didn’t load."));
      return;
    }
    const section = this.secIdx(), songId = B?.songId;
    const targets = S ? this.cells() : tokens.map((_, bar) => ({ bar, half: 0 }));
    const label = ({ bar, half }) => String(bar + 1) +
      (S?.sections[section].chords[bar]?.length > 1 ? (half ? "b" : "a") : "");
    let target = this.songCell ? this.cellIndex() : this.pos.chord;
    if (!targets[target]) target = 0;
    let barPinned = !!this.songCell;
    let domBarIdx = tokens.findIndex((tk) => /^V(7|9|13|sus)?\b/.test(String(tk).trim()));
    let candidate = null;
    let wrap = l("div", { class: "ivj-cfpop" });
    let wheelHost = l("div", { class: "ivj-cfpop-wheel" });
    let barHost = l("div", { class: "ivj-cfpop-barpick" });
    let applySlot = l("div", { class: "ivj-cfpop-slot" });
    let modeIsMin = /minor|dorian|phrygian|locrian/i.test(ctx.scale || "");
    let subs = modeIsMin
      ? [
          { token: "bII7", label: "♭II7", hint: "Tritone sub for V7" },
          { token: "V7", label: "V7", hint: "Harmonic minor dominant pull" },
          { token: "IV", label: "IV", hint: "Dorian bright major IV" },
          { token: "bVI", label: "♭VI", hint: "Warm relative-major lift" },
          { token: "I", label: "I", hint: "Picardy major arrival" },
        ]
      : [
          { token: "bII7", label: "♭II7", hint: "180° tritone sub for V7" },
          { token: "iv", label: "iv", hint: "Borrowed minor subdominant" },
          { token: "bVI", label: "♭VI", hint: "CCW borrowed mediant" },
          { token: "bVII", label: "♭VII", hint: "CCW Mixolydian flat-seven" },
          { token: "bIII", label: "♭III", hint: "CCW chromatic mediant" },
          { token: "III7", label: "III7", hint: "Secondary dominant V7/vi" },
        ];
    let renderBars = () => {
      be(
        barHost,
        l("span", { class: "iv-label" }, "Target bar:"),
        targets.map((cell, bi) =>
          W({
            k: `jam-cf-bar-${cell.bar}${cell.half ? "-1" : ""}`,
            label: `${label(cell)}${tokens[bi] ? ` · ${String(tokens[bi]).replace(/b/g, "♭").replace(/#/g, "♯")}` : ""}`,
            pressed: bi === target,
            kind: "is-small is-quiet",
            onClick: () => {
              target = bi;
              barPinned = !0;
              renderBars();
              barHost.querySelector('[aria-pressed="true"]')?.focus();
              renderApply();
            },
          }),
        ),
      );
    };
    let renderApply = () => {
      if (!candidate) return be(applySlot);
      let cname = "";
      try { cname = B?.changeNames?.([candidate.token], ctx.tonic, ctx.scale)?.[0] || candidate.token; } catch { cname = candidate.token; }
      be(
        applySlot,
        l(
          "div",
          { class: "ivj-cfpop-apply" },
          l("span", null, l("strong", null, `${cname} (${candidate.label})`), ` → Bar ${label(targets[target])} · ${candidate.hint}`),
          l(
            "div",
            { class: "iv-row" },
            W({
              k: "jam-circle-apply",
              label: "Apply",
              kind: "is-small is-primary",
              onClick: () => {
                const { bar: targetBar, half } = targets[target];
                if (S && B?.chordOf) {
                  if (songId !== B.songId || JSON.stringify(S.sections[section]) !== JSON.stringify(this.song()?.sections[section])) {
                    sh.close();
                    return this.api.receipt({ text: "The chart changed. Choose the bar again." });
                  }
                  this.editSong((s) => {
                    let chs = s.sections[section].chords;
                    while (chs.length <= targetBar) chs.push([null]);
                    chs[targetBar][half] = B.chordOf(candidate.token);
                  }, `Bar ${label(targets[target])}: ${cname} (${candidate.label})`);
                } else if (tokens.length) {
                  let nextBars = tokens.map((tk) => normJamRoman(tk) || "I");
                  while (nextBars.length <= targetBar) nextBars.push(nextBars[nextBars.length - 1] || "I");
                  nextBars[targetBar] = normJamRoman(candidate.token) || "I";
                  this.st.custom = { id: "custom", name: o.name || "Your progression", mode: modeIsMin ? "minor" : "major", bars: nextBars };
                  this.st.form = "custom";
                  this.save();
                  this.bandOn() && B?.updateLoop?.({ bars: nextBars });
                  this.api.announce(`Bar ${targetBar + 1}: ${cname} (${candidate.label})`);
                }
                candidate = null;
                sh.close();
                this.render();
              },
            }),
            W({ k: "jam-circle-cancel", label: "Cancel", kind: "is-small is-quiet", onClick: () => { candidate = null; renderApply(); } }),
          ),
        ),
      );
    };
    let inst = C.tool(this.api, {
      embed: !0,
      hidePrompt: !0,
      jamChart: tokens,
      onCandidate: (cand) => {
        candidate = cand;
        this.hearToken(cand.token);
        renderApply();
      },
    });
    wheelHost.replaceChildren(inst.el);
    renderBars();
    be(
      wrap,
      wheelHost,
      barHost,
      l(
        "div",
        { class: "ivj-cfpop-cand" },
        l("span", { class: "iv-label" }, "Audition:"),
        subs.map((sb) =>
          W({
            k: `jam-cf-sub-${sb.token}`,
            label: sb.label,
            kind: "is-small is-quiet",
            title: `${sb.hint} — tap to Hear, then Apply`,
            onClick: () => {
              if (!barPinned && sb.token === "bII7" && domBarIdx >= 0) {
                target = domBarIdx;
                renderBars();
              }
              candidate = sb;
              this.hearToken(sb.token);
              renderApply();
            },
          }),
        ),
      ),
      applySlot,
    );
    be(body, wrap);
  }

  const api = {
    jamPopover,
    VERSION: 'cf.2',
    FIFTHS,
    BRIGHTNESS_ORDER,
    idxOfPc,
    keyholeChords,
    stepDiff,
    tritoneOpposite,
    modeAtPin,
    triadMidis,
    parseRomanToken,
    progressionRoutes,
    secondaryDominants,
    capoTranspositions,
    buildJamHref,
    tool,
    embed,
  };

  if (typeof window !== 'undefined') window.IVCircle = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})();
