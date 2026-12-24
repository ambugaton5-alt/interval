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

  const spoken = name => name.replace(/♯/g, ' sharp').replace(/♭/g, ' flat');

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
        { role: 'IV',  symbol: spellInKey(I,iv.pc), pc: iv.pc, idx: iv.idx },
        { role: 'I',   symbol: I.maj,  pc: I.pc,  idx: I.idx },
        { role: 'V',   symbol: spellInKey(I,V.pc),  pc: V.pc,  idx: V.idx },
      ],
      middle: [
        { role: 'ii',  symbol: spellInKey(I,ii.pc)+'m', pc: ii.pc, idx: iv.idx },
        { role: 'vi',  symbol: spellInKey(I,vi.pc)+'m', pc: vi.pc, idx: I.idx },
        { role: 'iii', symbol: spellInKey(I,iii.pc)+'m', pc: iii.pc, idx: V.idx },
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
    // Anchor the lower pitch. This keeps B4 and C5 adjacent in either direction.
    const lower = 60 + (step > 0 ? departingPc : enteringPc);
    return {
      dir: step,
      midis: step > 0 ? [lower, lower + 1] : [lower + 1, lower],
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

  // A single playable string for the actual audition, including re-entrant
  // tunings and the short fifth string. Use physical frets as on the neck.
  function stepPosition(instrument, midis) {
    if (!instrument) return '';
    let choice;
    for (let s = instrument.strings - 1; s >= 0; s--) {
      const frets = midis.map(m => m - instrument.midi[s]);
      if (!frets.every(f => instrument.playable(s, f))) continue;
      if (!choice || frets[0] < choice.frets[0]) choice = { string: instrument.strings - s, frets };
    }
    return choice ? ` · String ${choice.string} · Frets ${choice.frets.join(' → ')}` : '';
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
    const name = spellInKey(FIFTHS[mod(k,12)],home.pc);
    return {
      keyIdx: mod(k, 12),
      slot: b.slot,
      modeId: b.id,
      modeName: b.name,
      roman: b.roman,
      tonicPc: home.pc,
      tonicName: name,
      tonicSp: {letter:'CDEFGAB'.indexOf(name[0]),acc:name.includes('♯')?1:name.includes('♭')?-1:0},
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
    const symbol = (spellInKey(kh.key,pc) || rootF.maj) + (quality === 'min' ? 'm' : quality === 'dim' ? '°' : '') + (sfx.replace(/°|ø/g, '') || '');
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
/* CF2 · Jam Circle Popover */
.ivj-cfpop-barpick { display: flex; flex-wrap: wrap; align-items: center; gap: 5px; margin-top: 8px; }
.ivj-cfpop-cand { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; margin-top: 8px; padding-top: 10px; border-top: 1px solid var(--c-rule, var(--iv-rule)); }
.ivj-cfpop-apply { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px; padding: 8px 10px; margin-top: 8px; border-radius: 9px; background: color-mix(in srgb, var(--iv-b) 9%, var(--c-surface, var(--iv-surface))); border-left: 3px solid var(--iv-b); }
.iv-cf{display:grid;gap:16px;max-width:1080px;margin:0 auto;padding:10px 0 36px;font-family:var(--iv-sans)}
.iv-cf.is-embed{padding:6px 0 2px;max-width:none;gap:10px}
.iv-cf-embed-drawer{margin-top:4px;border:1px solid var(--c-line,var(--iv-line));border-radius:10px;background:var(--c-surface,var(--iv-surface));padding:0 12px}
.iv-cf-embed-sum{list-style:none;cursor:pointer;display:flex;align-items:center;justify-content:space-between;gap:8px;min-height:40px;font-size:var(--iv-t-s,13px);font-weight:600;color:var(--c-ink-2,var(--iv-ink-2))}
.iv-cf-embed-sum::-webkit-details-marker{display:none}
.iv-cf-embed-sum::after{content:"+";font-weight:600;color:var(--c-ink-3,var(--iv-ink-3))}
.iv-cf-embed-drawer[open] .iv-cf-embed-sum::after{content:"–"}
.iv-cf-embed-body{display:grid;gap:12px;padding:6px 0 12px;border-top:1px solid var(--c-line,var(--iv-line))}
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
.iv-cf:not(.is-embed) .iv-cf-more-pop{left:auto;right:0}
.iv-cf:not(.is-embed) .iv-cf-diff{background:none;border:0;padding:0;margin-top:3px;font-size:var(--iv-t-k,14.5px)}
.iv-cf-speech{position:absolute;clip-path:inset(50%);width:1px;height:1px;overflow:hidden;white-space:nowrap}
.iv .iv-cf [data-cf-step]{min-width:60px;min-height:44px}
.iv .iv-cf:not(.is-embed) .iv-cf-more>summary{min-width:44px;min-height:44px}
@media(min-width:900px) and (min-height:501px){
  .iv-cf:not(.is-embed){grid-template-columns:minmax(320px,460px) minmax(300px,1fr);column-gap:28px}
  .iv-cf:not(.is-embed) .iv-cf-head{grid-column:1/-1}
  .iv-cf:not(.is-embed) .iv-cf-stage{display:contents}
  .iv .iv-cf:not(.is-embed) .iv-cf-paper.udf-board{grid-area:2/1/4/2;max-width:clamp(268px,calc(100dvh - 348px),460px);margin:0 auto}
}
@media(min-width:1280px) and (min-height:501px){
  .iv-cf:not(.is-embed){max-width:min(100%,1520px);grid-template-columns:minmax(360px,470px) minmax(0,1fr);column-gap:34px}
  .iv .iv-cf:not(.is-embed) .iv-cf-paper.udf-board{max-width:clamp(268px,calc(100dvh - 348px),470px)}
  .iv .iv-cf:not(.is-embed) .iv-cf-chords{grid-template-columns:repeat(7,minmax(0,1fr));gap:10px 8px}
  .iv .iv-cf:not(.is-embed) .iv-cf-grip .fw-chart{padding:4px}
  :root[data-short] .iv-cf:not(.is-embed){gap:8px;padding:2px 0 14px}
  :root[data-short] .iv .iv-cf:not(.is-embed) .iv-cf-sub{margin-top:1px}
  :root[data-short] .iv .iv-cf:not(.is-embed) .iv-cf-card{gap:8px}
  :root[data-short] .iv .iv-cf:not(.is-embed) .iv-cf-sec-l{margin-bottom:3px}
  :root[data-short] .iv .iv-cf:not(.is-embed) .iv-cf-fnkey{margin-bottom:4px}
  :root[data-short] .iv .iv-cf:not(.is-embed) .iv-cf-grip .fw-chart-svg{max-height:100px}
  :root[data-short] .iv .iv-cf:not(.is-embed) .iv-cf-ch{min-height:36px}
}
@media(max-width:899px){
  .iv-cf:not(.is-embed){gap:8px;padding-top:4px}
  .iv-cf:not(.is-embed) .iv-cf-head{gap:6px;align-items:center}
  /* The preview dock can appear while a finger is still on the wheel.
     Keep every wedge above it, with the mode switch immediately below. */
  .iv-cf:not(.is-embed) .iv-cf-stage{display:contents}
  .iv-cf:not(.is-embed) .iv-cf-bar2>.iv-seg{min-width:0;max-width:calc(100% - 52px)}
  .iv .iv-cf:not(.is-embed) .iv-cf-bar2 [data-cf-lock]{padding-inline:8px;white-space:normal;line-height:1.2}
  .iv .iv-cf:not(.is-embed) .iv-cf-actions .iv-btn{padding-inline:9px}
  .iv .iv-cf:not(.is-embed) .iv-cf-paper.udf-board{grid-row:2;max-width:clamp(196px,calc(100dvh - 408px),460px)}
}
@media(min-width:670px) and (max-height:500px){
  /* Use the space beside Modes / Circle on short landscape screens. */
  .iv .iv-place-fretboard:has(.iv-tools:not([hidden]) .iv-cf:not(.is-embed)) .iv-fb-subwrap{padding-top:4px}
  .iv-cf:not(.is-embed){grid-template-columns:minmax(0,1fr) clamp(196px,calc(100dvh - 130px),360px);gap:4px 22px;padding-top:0}
  .iv-cf:not(.is-embed) .iv-cf-stage{display:contents}
  .iv .iv-cf:not(.is-embed) .iv-cf-paper.udf-board{grid-area:1/2/3/3;align-self:start;margin-top:-60px;max-width:100%}
  .iv-cf:not(.is-embed) .iv-cf-card{grid-column:1/-1}
  .iv-cf:not(.is-embed) .iv-cf-head{align-content:start;gap:4px}
  .iv-cf:not(.is-embed) .iv-cf-bar2{align-self:start}
  .iv-cf:not(.is-embed) .iv-cf-more-pop{grid-template-columns:1fr 1fr;min-width:310px;top:auto;bottom:calc(100% + 4px)}
}
.iv-cf-stage{display:grid;grid-template-columns:minmax(320px,460px) minmax(300px,1fr);gap:28px;align-items:center}
.iv-cf.is-embed .iv-cf-stage{grid-template-columns:minmax(220px,290px) minmax(220px,1fr);gap:14px;align-items:start}
@media (max-width: 899px) {.iv-cf-stage,.iv-cf.is-embed .iv-cf-stage{grid-template-columns:1fr}}
.iv-cf-wheel{width:100%;max-width:460px;margin:0 auto;display:block;touch-action:none;user-select:none}
.iv .iv-cf-paper.is-grabbable .iv-cf-wheel,.iv .iv-cf-paper.is-grabbable .iv-cf-wedge{cursor:grab}
.iv .iv-cf-paper.is-dragging .iv-cf-wheel,.iv .iv-cf-paper.is-dragging .iv-cf-wedge{cursor:grabbing}
.iv-cf.is-embed .iv-cf-wheel{max-width:290px}
.iv .iv-cf .iv-cf-paper.udf-board{display:block;position:relative;min-width:0;width:100%;max-width:460px;height:auto;margin:auto;aspect-ratio:1}
.iv .iv-cf.is-embed .iv-cf-paper.udf-board{max-width:290px}
.iv .iv-cf-paper .udf-scroller,.iv .iv-cf-paper svg.iv-cf-wheel{display:block;width:100%;height:100%;min-width:0;overflow:hidden;touch-action:none}
.iv .iv-cf-paper .udf-l-annos{pointer-events:auto}
.iv .iv-cf-paper{
  --cf-blue:var(--udf-b,var(--iv-b));--cf-red:var(--udf-tonic,var(--iv-accent));--cf-green:var(--c-sap,#106246);
  --cf-rule:color-mix(in srgb,var(--iv-ink) 49%,transparent)
}
.iv .iv-cf-lens{position:absolute;aspect-ratio:1;pointer-events:none;z-index:calc(var(--z-base,0) + 3)}
.iv .iv-cf-lens canvas{position:absolute;display:block;inset:-45%;width:190%;height:190%;pointer-events:none;backdrop-filter:url(#iv-cf-optics);image-rendering:auto}
@media print,(forced-colors:active){.iv .iv-cf-lens{display:none}}
.iv .iv-cf-paper .iv-cf-wedge{fill:transparent;pointer-events:all;cursor:pointer;stroke:none}
.iv .iv-cf-paper .iv-cf-wedge.is-capo-open{fill:color-mix(in srgb,var(--cf-red) 10%,transparent)}
.iv .iv-cf-paper .iv-cf-rules{fill:none;stroke:var(--cf-rule);stroke-width:.73;pointer-events:none}
.iv .iv-cf-paper .iv-cf-hub{fill:none;stroke:var(--cf-rule);stroke-width:.82}
.iv .iv-cf-paper .iv-cf-keyhole{fill:var(--cf-blue);fill-opacity:.055;stroke:var(--cf-blue);stroke-width:1.85;stroke-linejoin:round;pointer-events:none}
.iv .iv-cf-paper text{font-family:var(--iv-sans);text-anchor:middle;dominant-baseline:central;pointer-events:none}
.iv .iv-cf-paper .iv-cf-lbl{font-family:var(--iv-title);font-size:17px;font-weight:620;fill:var(--iv-ink)}
.iv-cf-lbl-min{font-size:12px;font-weight:560;fill:var(--iv-ink-2)}
.iv-cf-lbl-dim{font-size:10px;font-weight:500;fill:var(--iv-ink-2)}
.iv .iv-cf-paper .is-tonic{fill:var(--cf-blue);font-weight:710}
.iv .iv-cf-paper .iv-cf-previous{fill-opacity:.54}
@supports not (backdrop-filter:url(#iv-cf-optics)){
  .iv .iv-cf-paper .is-tonic{transform-box:fill-box;transform-origin:center;transform:scale(1.07)}
}
.iv[data-theme=dark] .iv-cf-paper .is-tonic{fill:color-mix(in srgb,var(--cf-blue) 40%,var(--iv-ink))}
.iv .iv-cf-paper .iv-cf-centre{font-family:var(--iv-title);font-size:26px;font-weight:590;fill:var(--iv-ink)}
.iv .iv-cf-paper .iv-cf-sig{font-size:12px;font-weight:540;fill:var(--iv-ink-2)}
.iv .iv-cf-paper .iv-cf-shared{fill:var(--cf-green);pointer-events:none}
.iv .iv-cf-paper .iv-cf-arrival,.iv .iv-cf-paper .iv-cf-playing{fill:none;stroke:var(--cf-red);stroke-linecap:round;stroke-width:2.35;pointer-events:none}
.iv .iv-cf-paper .iv-cf-depart{fill:none;stroke:var(--iv-ink-2);stroke-linecap:round;stroke-width:2;pointer-events:none;opacity:0}
@keyframes iv-cf-fade{from{opacity:.8}to{opacity:0}}
@media(prefers-reduced-motion:no-preference){
  .iv:not([data-motion=reduce]) .iv-cf-paper .iv-cf-depart{animation:iv-cf-fade .5s steps(6) both}
}
.iv-cf-diff .iv-cf-in{color:var(--udf-tonic,var(--iv-accent))}
.iv-cf-diff .iv-cf-out{color:var(--iv-ink-2)}
.iv-cf-capo-ring{fill:none;stroke:var(--c-line,var(--iv-line));stroke-width:1;stroke-dasharray:2 2;pointer-events:none}
.iv-cf-capo-lbl{font-family:var(--fw-mono,monospace);font-size:8.5px;font-weight:650;fill:var(--iv-b,#2E5BAA);text-anchor:middle;dominant-baseline:central;pointer-events:none}
.iv-cf-route{fill:none;stroke:var(--udf-route,var(--c-ink,#1a1a1a));stroke-width:1.95;stroke-linecap:round;stroke-opacity:.86;pointer-events:none}
.iv-cf-route.is-fifth{stroke:var(--cf-red,var(--iv-accent,#C8402A));stroke-width:2.25;stroke-opacity:.94}
.iv-cf-route.is-tritone{stroke:var(--cf-blue,var(--iv-b,#2E5BAA));stroke-dasharray:4.5 3;stroke-width:1.9;stroke-opacity:.88}
.iv-cf-route.is-borrowed{stroke:var(--cf-blue,var(--iv-b,#2E5BAA));stroke-width:2.05;stroke-opacity:.9}
.iv-cf-step{pointer-events:none}
.iv-cf-step circle,.iv-cf-step rect{fill:var(--press-stock,var(--c-paper,#e7e4df));stroke:var(--iv-ink,#25221f);stroke-width:1.25}
.iv-cf-step.is-fifth circle,.iv-cf-step.is-fifth rect{stroke:var(--cf-red,var(--iv-accent,#C8402A))}
.iv-cf-step.is-borrowed circle,.iv-cf-step.is-borrowed rect{stroke:var(--cf-blue,var(--iv-b,#2E5BAA))}
.iv-cf-step.is-start circle,.iv-cf-step.is-start rect{fill:var(--cf-blue,var(--iv-b,#2E5BAA));stroke:var(--press-stock,var(--c-paper,#e7e4df));stroke-width:1.1}
.iv-cf-step text{font-family:var(--fw-glyph,var(--iv-sans));font-size:8.2px;font-weight:760;fill:var(--iv-ink,#25221f);text-anchor:middle;dominant-baseline:central;font-variant-numeric:tabular-nums}
.iv-cf-step.is-fifth text{fill:var(--cf-red,var(--iv-accent,#C8402A))}
.iv-cf-step.is-borrowed text{fill:var(--cf-blue,var(--iv-b,#2E5BAA))}
.iv-cf-step.is-start text{fill:var(--mark-letter,#fffefa)}
.iv[data-theme=dark] .iv-cf-step circle,.iv[data-theme=dark] .iv-cf-step rect{fill:#E7E1D6;stroke:#181715;stroke-width:1.15}
.iv[data-theme=dark] .iv-cf-step text{fill:#181715}
.iv[data-theme=dark] .iv-cf-step.is-fifth circle,.iv[data-theme=dark] .iv-cf-step.is-fifth rect{fill:var(--cf-red,#E05A40);stroke:#181715;stroke-width:1.15}
.iv[data-theme=dark] .iv-cf-step.is-fifth text{fill:#FFFDF8}
.iv[data-theme=dark] .iv-cf-step.is-borrowed circle,.iv[data-theme=dark] .iv-cf-step.is-borrowed rect{fill:var(--cf-blue,#6C98E8);stroke:#181715;stroke-width:1.15}
.iv[data-theme=dark] .iv-cf-step.is-borrowed text{fill:#12151C}
.iv[data-theme=dark] .iv-cf-step.is-start circle,.iv[data-theme=dark] .iv-cf-step.is-start rect{fill:var(--cf-blue,#6C98E8);stroke:#181715;stroke-width:1.15}
.iv[data-theme=dark] .iv-cf-step.is-start text{fill:#12151C}
.iv-cf-presets{display:flex;flex-wrap:wrap;align-items:center;gap:5px;width:100%}
.iv-cf-preset{min-height:30px;padding:0 9px;border-radius:999px;border:1px solid var(--c-line,var(--iv-line));background:var(--c-surface,var(--iv-surface));color:var(--c-ink,var(--iv-ink));font:600 var(--iv-t-xs,12px)/1 var(--iv-sans);cursor:pointer;transition:background-color .12s,border-color .12s}
.iv-cf-preset:hover{border-color:var(--c-ink-2,var(--iv-ink-2));background:color-mix(in srgb,var(--c-ink,var(--iv-ink)) 6%,var(--c-surface,var(--iv-surface)))}
.iv-cf-chip[data-step]::before{content:attr(data-step);display:inline-grid;place-items:center;min-width:15px;height:15px;padding:0 3px;border-radius:999px;background:color-mix(in srgb,var(--c-ink,var(--iv-ink)) 12%,transparent);font-size:10px;font-weight:750;font-variant-numeric:tabular-nums}
.iv-cf-chip.is-start[data-step]::before{background:var(--cf-blue,var(--iv-b,#2E5BAA));color:var(--mark-letter,#fffefa)}
.iv-cf-rkey{display:flex;flex-wrap:wrap;align-items:center;gap:4px 12px;width:100%;font-size:11px;color:var(--c-ink-2,var(--iv-ink-2))}
.iv-cf-rkey span{display:inline-flex;align-items:center;gap:5px}
.iv-cf-rkey i{display:inline-block;width:14px;height:2px;border-radius:1px;background:var(--c-ink,var(--iv-ink))}
.iv-cf-rkey i.is-fifth{background:var(--udf-tonic,var(--iv-accent,#C8402A))}
.iv-cf-rkey i.is-borrowed{background:var(--iv-b,#2E5BAA)}
.iv-cf-pull{fill:none;stroke:var(--iv-b,#2E5BAA);stroke-width:1.5;opacity:.75;stroke-dasharray:3 2;pointer-events:none}
.iv-cf-pull.is-spark{stroke:var(--udf-tonic,var(--iv-accent,#C8402A));stroke-width:1.8;opacity:.9;stroke-dasharray:none}
.iv-cf-guide{stroke:var(--iv-b,#2E5BAA);stroke-width:1.6;stroke-dasharray:4 4;opacity:.8;pointer-events:none}
.iv-cf-card{display:grid;gap:14px;padding:18px 20px;border-radius:14px;border:1px solid var(--c-line,var(--iv-line));background:var(--c-surface,var(--iv-surface));box-shadow:var(--iv-shadow-sm,0 2px 10px rgb(0 0 0 / .05))}
.iv-cf-diff{font-family:var(--iv-sans);font-size:var(--iv-t-s,13px);line-height:1.45;color:var(--c-ink,var(--iv-ink));padding:8px 10px;border-radius:8px;background:var(--fb-wash-secondary,color-mix(in srgb,var(--iv-b,#2E5BAA) 8%,transparent));border-left:3px solid var(--iv-b,#2E5BAA)}
.iv-cf-sec-l{font-family:var(--iv-sans);font-size:var(--iv-t-xs,11px);font-weight:650;letter-spacing:.08em;text-transform:uppercase;color:var(--c-ink-3,var(--iv-ink-3));margin:0 0 6px}
.iv-cf-fnkey{display:flex;flex-wrap:wrap;align-items:center;gap:6px 12px;margin:0 0 8px;font-family:var(--iv-sans);font-size:var(--iv-t-xs,11.5px);color:var(--c-ink-2,var(--iv-ink-2))}
.iv-cf-fnkey span{display:inline-flex;align-items:center;gap:5px}
.iv-cf-fnkey i{display:inline-block;width:11px;height:11px;border-radius:3px;border:1px solid var(--c-line,var(--iv-line))}
.iv-cf-fnkey i.is-home{background:var(--c-fn-home,var(--c-paper))}
.iv-cf-fnkey i.is-away{background:var(--c-fn-away,var(--c-paper))}
.iv-cf-fnkey i.is-tension{background:var(--c-fn-tension,var(--c-paper))}
.iv-cf-fnkey i.is-home-sq{width:9px;height:9px;border-radius:2px;border:0;background:var(--mark-home,var(--press-blue,#264e94))}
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
.iv .iv-cf.is-practice .iv-cf-head{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:10px}
.iv .iv-cf.is-practice select.iv-btn{appearance:auto;min-width:0;min-height:42px;padding:5px 9px;cursor:pointer}
.iv .iv-cf.is-practice [data-cf-study]{font-size:16px;text-align:left}
.iv .iv-cf.is-practice .iv-cf-more{display:none}
.iv .iv-cf.is-practice .iv-cf-bar2>.iv-seg{max-width:100%}
.iv .cf-study{display:grid;gap:10px;color:var(--iv-ink);font:15px/1.45 var(--iv-sans);min-width:0}
.iv .cf-study p{margin:0;font:inherit;color:inherit}
.iv .cf-study small,.iv .cf-caption span,.iv .cf-status,.iv .cf-study .cf-hint{font:13px/1.4 var(--iv-sans);color:var(--iv-ink-2)}
.iv .cf-caption,.iv .cf-pair,.iv .cf-play{display:flex;align-items:center;justify-content:space-between;gap:8px}
.iv .cf-caption strong,.iv .cf-five{font:600 22px/1.1 var(--iv-serif,serif);color:var(--iv-b)}
.iv .cf-score{border-top:1px solid var(--iv-line)}
.iv .cf-line{display:flex;align-items:stretch;border-bottom:1px solid var(--iv-line)}
.iv .cf-line button,.iv .cf-pair [data-cf-pair]{cursor:pointer;min-width:0;flex:1;border:0;background:none;color:inherit;font:inherit;display:grid;justify-items:center;align-content:center;gap:1px;min-height:52px;padding:4px 0}
.iv .cf-line button+button{border-left:1px solid var(--iv-line)}
.iv .cf-strings{display:grid;align-content:end;gap:1px;padding:4px 8px;color:var(--iv-ink-2)}
.iv .cf-line b,.iv .cf-pair span{font:600 15px/1.35 var(--iv-mono,monospace)}
.iv .cf-line.is-home [data-cf-line],.iv .cf-status{color:var(--iv-b)}
.iv .cf-study .is-third b,.iv .cf-study span.is-third{color:var(--iv-r,#ab3a25);text-decoration:underline;text-underline-offset:2px}
.iv .cf-study .cf-line button.is-playing{background:color-mix(in srgb,var(--iv-b) 12%,transparent);box-shadow:inset 0 -3px var(--iv-b)}
.iv .cf-line button:hover,.iv .cf-pair button:hover{background:color-mix(in srgb,currentColor 6%,transparent)}
.iv .cf-pair button,.iv .cf-play button{flex:1}
.iv .cf-play .iv-btn,.iv .cf-pair .iv-btn{min-height:44px;padding-inline:6px}
.iv .cf-pair [data-cf-pair]{grid-template-columns:2fr repeat(4,1fr);border-block:1px solid var(--iv-line);align-items:center;min-height:44px}
.iv .cf-status:empty{display:none}
@media(min-width:900px) and (min-height:501px){
  .iv .iv-cf.is-practice .iv-cf-head{grid-column:1;grid-template-columns:auto auto;justify-content:center}
  .iv .iv-cf.is-practice .iv-cf-bar2{grid-area:1/2}
  .iv .iv-cf.is-practice .iv-cf-card{grid-area:2/2}
}
@media(max-width:899px) and (min-height:501px){
  .iv .iv-cf.is-practice:not(.is-embed) .iv-cf-paper.udf-board{max-width:clamp(204px,calc(100dvh - 540px),320px)}
  .iv .cf-study{gap:7px}
}
.iv .cf-play{scroll-margin-bottom:76px}
@media(max-width:350px){
  .iv .iv-cf.is-practice .iv-cf-head .iv-mbtn{padding-inline:8px}
}
@media(min-width:670px) and (max-height:500px){
  .iv .iv-cf.is-practice .iv-cf-card{grid-column:1}
  .iv .iv-cf.is-practice .iv-cf-paper.udf-board{grid-row:1/4;position:sticky;top:6px}
}

@media (prefers-reduced-motion: reduce) {.iv-cf-wedge,.iv-cf-ch{transition:none}.iv-cf-ch:hover{transform:none}}
`;

  // A low plano-convex lens in units of the base radius. Camera and lamp
  // rays both see the same cap, bevels, cylindrical wall and rounded foot.
  function glassOptics() {
    // The clear aperture meets a flat, annular land through a short
    // polished bevel. The second cut breaks the outer edge of the glass.
    const H=.54, R=3.45, foot=.044, ior=1.70;
    const aperture=.815, land=.872, edge=.964;
    const slope=1.32, cutScale=1/Math.sqrt(1+slope*slope);
    const cap=H-R+Math.sqrt(R*R-aperture*aperture);
    const seat=cap-(land-aperture)*slope;
    const sat=x=>Math.max(0,Math.min(1,x));
    function distance(x,y,z) {
      const r=Math.sqrt(x*x+y*y);
      const top=Math.sqrt(r*r+(z-H+R)**2)-R;
      const cut=((r-land)*slope+z-seat)*cutScale;
      const bevel=(r-edge+z-seat)*Math.SQRT1_2;
      const body=z<foot && r>1-foot ? Math.sqrt((r-1+foot)**2+(z-foot)**2)-foot : Math.max(r-1,-z);
      return Math.max(body,bevel,Math.min(z-seat,Math.max(top,cut)));
    }
    // Follow the transmitted ray and the internal reflections separately.
    // Fresnel weights include total internal reflection at the cut edge.
    function trace(px,py,sx,sy,record) {
      const norm=1/Math.sqrt(1+sx*sx+sy*sy);
      let x=px+H*sx,y=py+H*sy,z=H;
      let u=-sx*norm,v=-sy*norm,w=-norm, power=1, length=0;
      for (let k=0;k<8 && power>.009;k++) {
        const sign=k?-1:1;
        let d;
        for(let i=0;i<35;i++) {
          d=sign*distance(x,y,z);
          if(d<.00008) break;
          x+=d*u; y+=d*v; z+=d*w;
          if(z<-.0002) return k>0;
          length+=k?d:0;
        }
        if(d>.001) return k>0;
        // Gradient of the same surface used by the light and camera rays.
        const e=.00005;
        let nx=distance(x+e,y,z)-distance(x-e,y,z);
        let ny=distance(x,y+e,z)-distance(x,y-e,z);
        let nz=distance(x,y,z+e)-distance(x,y,z-e);
        const a=sign/Math.max(.000001,Math.sqrt(nx*nx+ny*ny+nz*nz));
        nx*=a;ny*=a;nz*=a;
        const cos=sat(-(nx*u+ny*v+nz*w));
        const eta=k?ior:1/ior;
        const next=Math.sqrt(Math.max(0,1-eta*eta*(1-cos*cos)));
        const f=next ? .5*(((eta*cos-next)/(eta*cos+next))**2+((cos-eta*next)/(cos+eta*next))**2) : 1;
        const m=eta*cos-next;
        const tx=eta*u+m*nx,ty=eta*v+m*ny,tz=eta*w+m*nz;
        const rx=u+2*cos*nx,ry=v+2*cos*ny,rz=w+2*cos*nz;
        if (!k) {
          record(x,y,z,rx,ry,rz,f,0);
          u=tx;v=ty;w=tz;power=1-f;
        } else {
          if(f<1) record(x,y,z,tx,ty,tz,power*(1-f),length);
          u=rx;v=ry;w=rz;power*=f;
        }
        x+=.001*u; y+=.001*v; z+=.001*w;
      }
      return true;
    }

    // Send light back through the same solid to the paper. Each ray
    // removes its direct illumination and deposits the flux where it lands.
    // Axial symmetry lets one field turn with the lamp.
    const extent=1.9, scale=44, n=256;
    const light=new Float32Array(n*n).fill(1);
    const deposit=(x,y,flux)=>{
      const ix=Math.round(x*scale+n/2), iy=Math.round(y*scale+n/2);
      if(ix>=0 && ix<n && iy>=0 && iy<n) light[iy*n+ix]+=flux;
    };
    const spill=(x,y,z,u,v,w,p,l)=>{
      if(w<-.01) deposit(x-z*u/w,y-z*v/w,p*Math.exp(-.075*l));
    };
    for(let i=-46;i<=46;i++) for(let j=-46;j<101;j++) {
      const x=i/scale, y=j/scale;
      if(trace(x,y,0,-1.10,spill)) deposit(x,y,-1);
    }
    // Finite source and diffuse stock soften the penumbra and caustic.
    const temp=new Float32Array(n*n).fill(1);
    for (let pass=0;pass<12;pass++) {
      const src=pass%2?temp:light, dst=pass%2?light:temp, step=pass%2?n:1;
      for (let i=4*n;i<src.length-4*n;i++)
        dst[i]=(src[i]*4+3*(src[i-step]+src[i+step])+2*(src[i-2*step]+src[i+2*step])+src[i-3*step]+src[i+3*step])/16;
    }
    // The underlay uses the page itself as the refracted texture. Keep
    // the dominant paper ray, plus the reflected room rays for relighting.
    const size=256, half=size/2, pitch=extent/half;
    const map=document.createElement('canvas');
    map.width=map.height=size;
    const ctx=map.getContext('2d');
    if(!ctx) return null;
    const offset=ctx.createImageData(size,size);
    const paper=new Float32Array(size*size*4), sky=[];
    let p=0, best, coverage;
    const receive=(x,y,z,u,v,w,weight,length)=>{
      if(w<-.015) {
        const qx=x-z*u/w,qy=y-z*v/w;
        if(weight>best) {
          best=weight; paper[p]=qx;paper[p+1]=qy;paper[p+2]=length;
        }
        paper[p+3]+=weight*coverage;
      } else if(weight>.006) {
        sky.push(p/4,u,v,w,coverage*weight*Math.exp(-.1*length));
      }
    };
    function sample(x,y) {
      if(!trace(x,y,.065,.32,receive)) receive(x,y,0,0,0,-1,1,0);
    }
    for(let j=0;j<size;j++) for(let i=0;i<size;i++,p+=4) {
      const x=(i+.5-half)*pitch,y=(j+.5-half)*pitch;
      // Resolve partial coverage of the two cuts once, using a rotated
      // four-point grid. The clear centre retains its single sharp ray.
      const rr=x*x+y*y;
      best=0;
      if (rr>.66**2 && rr<1.14**2) {
        const a=pitch/8,b=3*a;
        coverage=.25;
        sample(x-a,y-b); sample(x+b,y-a);
        sample(x+a,y+b); sample(x-b,y+a);
      } else { coverage=1; sample(x,y); }
      offset.data[p]=127.5+255*(paper[p]-x)/(extent*2*.94);
      offset.data[p+1]=127.5+255*(paper[p+1]-y)/(extent*2*.94);
      offset.data[p+3]=255;
    }
    ctx.putImageData(offset,0,0);
    const defs=document.createElementNS('http://www.w3.org/2000/svg','svg');
    defs.setAttribute('width','0');
    defs.setAttribute('height','0');
    defs.setAttribute('aria-hidden','true');
    defs.style.position='absolute';
    defs.innerHTML=`<defs><filter id="iv-cf-optics" primitiveUnits="objectBoundingBox"
        x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">
      <feImage x="0" y="0" width="100%" height="100%" preserveAspectRatio="none" href="${map.toDataURL()}" result="ray"/>
      <feDisplacementMap in="SourceGraphic" in2="ray" scale=".94" xChannelSelector="R" yChannelSelector="G"/>
    </filter></defs>`;
    document.body.appendChild(defs);
    const rgb=new Float32Array(size*size*3);
    const coat=ctx.createImageData(size,size);
    const paths=Float32Array.from(sky);
    function render(layer,night,lx,ly,lz,viewX,viewY) {
      const side=window.porcelain?.side===1?1:-1;
      if(!night){lx=.692*side;ly=-.855;lz=1}
      const len=Math.sqrt(lx*lx+ly*ly+lz*lz), horiz=Math.max(.001,Math.sqrt(lx*lx+ly*ly));
      const ax=lx/horiz,ay=ly/horiz;
      const kx=lx/len,ky=ly/len,kz=lz/len;
      const lampRadius=.466*kz;
      const ex=1/Math.sqrt(1+(lx/lz)**2),ez=-ex*lx/lz;
      rgb.fill(0);
      for(let i=0;i<paths.length;i+=5){
        // First-order change in the viewing direction across the sheet.
        // The sky moves in the polished face even under the distant day light.
        const j=paths[i]*3, power=paths[i+4];
        const dx=paths[i+1]-viewX,dy=paths[i+2]-viewY,dz=paths[i+3];
        const inv=1/Math.sqrt(dx*dx+dy*dy+dz*dz);
        const u=dx*inv,v=dy*inv,w=dz*inv;
        // Folio's divided window, lamp and overhead strip. Directions use
        // the same x-right, y-down, z-up frame as the existing room.
        let lamp=0;
        const front=u*kx+v*ky+w*kz;
        if(front>.60){
          const a=(ex*u+ez*w)/front,b=(ky*ez*u+(kz*ex-kx*ez)*v-ky*ex*w)/front;
          lamp=night ? sat((lampRadius-Math.sqrt(a*a+b*b))*40+.5) :
            sat((.294-Math.abs(a))*65)*sat((.186-Math.abs(b))*65)*sat((Math.abs(a+.067)-.015)*85);
        }
        const a=-.665*u-.747*side*v,b=-.426*side*u+.38*v+.822*w;
        const strip=(side*u-.89*v+.93*w>1.21) ? sat((.47-Math.abs(a))*36)*sat((.134-Math.abs(b))*50)*
           (.12+.88*sat((Math.abs(a-.19)-.012)*100))*(.23+.77*sat((Math.abs(a+.17)-.012)*100)) : 0;
        const flag=side*u<-.1 ? sat((.044-Math.abs(w-.219))*40)*sat((.46-Math.abs(v+.22))*6) : 0;
        // Near the horizon, the opposite wall and the open side of the room
        // return light into the lower bevel by total internal reflection.
        const wall=(.085+.31*(1-w*w)**3) * (1+2*sat((-u*side*.82+v*.57-.915)*13));
        rgb[j]+=power*(wall*(night?.19:1)+1.8*flag+strip*(night?11.5:16.2)+lamp*(night?19:8.46));
        rgb[j+1]+=power*(wall*(night?.26:.92)+2.1*flag+strip*(night?10.2:16)+lamp*(night?15.1:8.7));
        rgb[j+2]+=power*(wall*(night?.39:.86)+2.55*flag+strip*(night?9:15.5)+lamp*(night?10.4:9));
      }
      const out=coat.data;
      for(let j=0,p=0;j<size*size;j++,p+=4) {
        const x=paper[p],y=paper[p+1],l=paper[p+2],thru=paper[p+3];
        const r=Math.sqrt(x*x+y*y);
        const sx=Math.round((ay*x-ax*y)*scale+n/2);
        const sy=Math.round(-(ax*x+ay*y)*scale+n/2);
        const field=sy*n+sx;
        let flux=1;
        if(sx>10 && sy>10 && sx<n-11 && sy<n-11){
          const indirect=(light[field-8]+light[field+8]+light[field-8*n]+light[field+8*n])*.25;
          const fade=sat((extent-Math.max(Math.abs(x),Math.abs(y)))*4);
          flux=1+fade*(light[field]*.59+indirect*.41-1);
        }
        const contact=sat(1-Math.abs(r-.954)*13);
        const edge=sat((r-.63)*4);
        const visibility=(1-(.16+.34*edge)*(1-Math.min(1,flux)))*(1-.71*contact);
        // A narrow return at the rounded heel sits inside the wider penumbra.
        const away=sat(-(ax*x+ay*y)/Math.max(.01,r));
        const heel=r>.95 && r<1.5 ? away**3*Math.exp(-(((r-1.014-.085*away)/.048)**2)) : 0;
        const caustic=sat((flux-1)*.26+heel*.65);
        const base=Math.sqrt(thru*visibility);
        const r0=rgb[j*3],g0=rgb[j*3+1],b0=rgb[j*3+2];
        const spec=Math.min(.96,1.76*g0/(1+1.66*g0));
        const transmission=base*(1-spec)*(1-.22*caustic);
        const alpha=1-transmission*Math.exp(-.102*l);
        out[p+3]=255*alpha;
        if(alpha<.001)continue;
        // Put only the reflected radiance and edge tint over the live
        // transmission. Long paths through the sides absorb red first.
        const energy=255/alpha, tint=transmission*l*(night?.23:1);
        const gain=night?.73:1;
        out[p]=energy*(1.76*r0/(1+1.80*r0)+caustic*.60*gain+tint*.009);
        out[p+1]=energy*(1.84*g0/(1+1.83*g0)+caustic*.53*gain+tint*.069);
        out[p+2]=energy*(1.89*b0/(1+1.86*b0)+caustic*.39*gain+tint*.065);
      }
      if(layer.width!==size)layer.width=layer.height=size;
      layer.getContext('2d').putImageData(coat,0,0);
    }
    return render;
  }

  let illuminate;

  function placeLens(glass, angle, radius, diameter, pose) {
    const [x, y] = polar(180, 180, radius, angle);
    pose.last = { angle, radius, diameter };
    pose.aim?.();
    glass.style.left = (x - diameter / 2) / 3.6 + '%';
    glass.style.top = (y - diameter / 2) / 3.6 + '%';
    glass.style.width = diameter / 3.6 + '%';
  }

  function moveLens(paper, slot, chord, pose, live) {
    const glass = paper.querySelector('.iv-cf-lens');
    const turn = chord.idx * 30;
    const ring = slot < 3 ? 'outer' : slot < 6 ? 'middle' : 'inner';
    const radius = ringRadius(ring), diameter = lensDiameter(ring);
    glass.dataset.home = chord.symbol;
    const previous = pose.last || {angle:turn, radius, diameter};
    const delta = mod(turn-previous.angle+180,360)-180;
    const start = performance.now();
    const distance = Math.hypot((previous.radius+radius)*delta*Math.PI/360,radius-previous.radius);
    const duration = distance > .01 ? 320 + Math.min(200,distance*1.2) : 0;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)');
    const still = () => !duration || !paper.isConnected || reduce.matches || !!paper.closest('[data-motion="reduce"]');
    const moving = !live && !still();
    // Give the existing four ink exposures a later start. Changing the
    // path once lets the paper do the printing, including in flat mode.
    const arrival = moving && delta && paper.querySelector('.iv-cf-arrival');
    const stroke = arrival && arrival.getAttribute('d');
    if (stroke) arrival.setAttribute('d','');
    if (!pose.layer) {
      pose.layer = glass.querySelector('canvas');
      illuminate ??= glassOptics();
      pose.measure = () => {
        const page = paper.closest('.iv')?.getBoundingClientRect();
        const box = paper.getBoundingClientRect();
        if (!page || !box.width) return;
        pose.box = box;
        pose.light = [page.left+page.width*.24-box.left,page.top+page.height*.16-box.top];
        pose.aim();
      };
      pose.aim = () => {
        if (!pose.light || !pose.last || !illuminate) return;
        const [x,y] = polar(180,180,pose.last.radius,pose.last.angle);
        const dark = !!glass.closest('[data-theme="dark"]');
        const lx = pose.light[0]-pose.box.width*x/360, ly=pose.light[1]-pose.box.height*y/360;
        const key = Number(dark)+':'+Math.round(lx/6)+','+Math.round(ly/6);
        if (pose.lightKey === key) return;
        pose.lightKey = key;
        illuminate(pose.layer,dark,lx,ly,150,(180-x)/666,(180-y)/666);
      };
      if(window.ResizeObserver){
        pose.resize = new ResizeObserver(pose.measure);
        pose.resize.observe(paper);
      }
    }
    requestAnimationFrame(pose.measure);
    cancelAnimationFrame(pose.frame);
    if (live) {
      placeLens(glass, live.angle, live.radius, live.diameter, pose);
      return 0;
    }
    let waiting = !!stroke;
    const draw = now => {
      const t = still() ? 1 : Math.max(0,Math.min(1,(now-start)/duration));
      if (waiting && t*duration >= duration-215) {
        arrival.setAttribute('d',stroke);
        waiting = false;
      }
      // Integrate a velocity proportional to t²(1-t)³. The long, quiet
      // deceleration never overshoots the selected letter.
      const progress = t*t*t*(20+t*(-45+t*(36-10*t)));
      const angle = previous.angle + delta*progress;
      const r = previous.radius + (radius-previous.radius)*progress;
      const d = previous.diameter + (diameter-previous.diameter)*progress;
      placeLens(glass, angle, r, d, pose);
      if (t < 1) pose.frame = requestAnimationFrame(draw);
    };
    draw(start);
    return moving ? start+duration*.91 : 0;
  }

  // A dry paper rub gives way to two very short, inharmonic glass modes.
  // The score's buffer slot shares the original note, volume and Stop bus.
  // Nothing is started by a paint, a resize or an initial route.
  function glassContact(settleAt, api) {
    const prefs=api.context?.prefs?.();
    const ctx=window.IntervalBand?.transport?.ctx;
    if (!ctx || prefs?.sound===false || prefs?.volume===0) return;
    const rate=ctx.sampleRate;
    // playScore leads by 80 ms. Keep the impact aligned to the last
    // fraction of travel and skip it if the device is already too late.
    const lead=(settleAt-performance.now())/1000-.08-(window.IntervalFeel?.audioLatency?.(ctx)||0);
    if (lead<.03) return;
    const contact=Math.round(lead*rate);
    const cue=ctx.createBuffer(1,contact+Math.ceil(.054*rate),rate);
    const samples=cue.getChannelData(0);
    let seed=179, fast=0, slow=0;
    const high=1-Math.exp(-2*Math.PI*3200/rate), low=1-Math.exp(-2*Math.PI*620/rate);
    for (let i=contact-Math.floor(.026*rate); i<samples.length; i++) {
      seed=Math.imul(seed,1664525)+1013904223|0;
      fast+=high*(seed/2147483648-fast);
      slow+=low*(fast-slow);
      const t=(i-contact)/rate;
      const rub=(fast-slow)*(t<0?(1+t/.026)**2:Math.exp(-t*180));
      const phase=2*Math.PI*t;
      const touch=t<0?0:Math.exp(-t*130)*(.35*Math.sin(phase*1870)+.14*Math.sin(phase*3263))
        +.52*Math.exp(-t*270)*Math.sin(phase*355);
      samples[i]=.009*(rub+touch);
    }
    return cue;
  }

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

  const chordRing = q => q === 'maj' ? 'outer' : q === 'min' ? 'middle' : 'inner';
  const lensDiameter = ring => ring === 'outer' ? 50 : ring === 'middle' ? 44 : 37;
  const markRadius = ring => ring === 'outer' ? 144 : ring === 'middle' ? 103 : 69;
  // Leave the lower side of the rim clear. The projected top of the glass
  // extends up the page, so prefer the corner farther from that reflection.
  function pitchMark(chord, arriving, home, pinRing) {
    const ring=chordRing(chord.q), mid=chord.idx*30;
    const same=home===chord.idx, under=same && ring===pinRing;
    const side=Math.sin((mid+12)*Math.PI/180)>=0 ? 1 : -1;
    let r=markRadius(ring);
    // An inner spoke is narrower than the glass. Use its hub-side margin.
    if (ring==='inner' && same && pinRing!=='outer') r=under?36:49;
    if (arriving) {
      if (under && ring==='outer') {
        // A counterclockwise turn in Lydian brings in home itself.
        const at=d=>polar(180,180,d,mid+side*13).map(n=>n.toFixed(2)).join(' ');
        return `<path class="iv-cf-arrival" d="M${at(122)} L${at(138)}"/>`;
      }
      return arcMark('arrival',chord.idx,ring,r);
    }
    if (under && ring==='middle') r=104.5;
    // Minimum angular separation for the actual radii of dot and lens.
    const radius=ringRadius(pinRing), gap=lensDiameter(pinRing)/2+5;
    const cos=(radius*radius+r*r-gap*gap)/(2*radius*r);
    const shift=same && cos<1 ? Math.min(13.25,Math.acos(cos)*180/Math.PI) : 0;
    // Long names on horizontal spokes need a little space after the type.
    const beside=Math.abs(Math.sin(mid*Math.PI/180))>.8 && !under;
    const offset=Math.max(shift,beside ? 7 : 0);
    const [x,y]=polar(180,180,r,mid+side*offset);
    return `<circle class="iv-cf-shared" cx="${x.toFixed(2)}" cy="${y.toFixed(2)}" r="1.95"/>`;
  }
  function arcMark(kind, idx, ring, r=markRadius(ring)) {
    const mid = idx*30, span = 470/r;
    const at = deg => polar(180,180,r,deg).map(n=>n.toFixed(2)).join(' ');
    return `<path class="iv-cf-${kind}" d="M${at(mid-span)} A${r} ${r} 0 0 1 ${at(mid+span)}"/>`;
  }

  function curvedArrowPath(cx, cy, fromIdx, fromRing, toIdx, toRing, bend = 0.28, lane = 0) {
    const [x1, y1] = polar(cx, cy, ringRadius(fromRing), fromIdx * 30);
    const [x2, y2] = polar(cx, cy, ringRadius(toRing), toIdx * 30);
    const span = Math.hypot(x2 - x1, y2 - y1);
    if (span < 2) return '';
    // Pull control point slightly toward wheel center; separate opposing edges cleanly into a calligraphic ribbon
    const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
    const px = -(y2 - y1) / span, py = (x2 - x1) / span;
    const qx = mx + (cx - mx) * bend + px * lane * 12;
    const qy = my + (cy - my) * bend + py * lane * 12;
    // Clear chord typography cleanly at BOTH start and destination along the curve tangents
    const sClear = fromRing === 'inner' ? 10.5 : fromRing === 'middle' ? 12.5 : 14.5;
    const eClear = toRing === 'inner' ? 11.5 : toRing === 'middle' ? 13.5 : 15.5;
    const sdx = qx - x1, sdy = qy - y1, sd = Math.hypot(sdx, sdy) || 1;
    const edx = x2 - qx, edy = y2 - qy, ed = Math.hypot(edx, edy) || 1;
    const sx = x1 + (sdx / sd) * Math.min(sClear, span * 0.36);
    const sy = y1 + (sdy / sd) * Math.min(sClear, span * 0.36);
    const ex = x2 - (edx / ed) * Math.min(eClear, span * 0.40);
    const ey = y2 - (edy / ed) * Math.min(eClear, span * 0.40);
    return `M ${sx.toFixed(1)} ${sy.toFixed(1)} Q ${qx.toFixed(1)} ${qy.toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}`;
  }

  function routePresetsFor(pinSlot) {
    const q = BRIGHTNESS_ORDER[mod(pinSlot, 7)].quality;
    if (q === 'min') {
      return [
        { label: 'i – ♭VI – ♭III – ♭VII', tokens: ['i', 'bVI', 'bIII', 'bVII'] },
        { label: 'i – iv – v – i', tokens: ['i', 'iv', 'v', 'i'] },
        { label: 'i – ♭VII – ♭VI – ♭VII', tokens: ['i', 'bVII', 'bVI', 'bVII'] },
      ];
    }
    return [
      { label: 'ii – V – I', tokens: ['ii', 'V', 'I'] },
      { label: 'I – V – vi – IV', tokens: ['I', 'V', 'vi', 'IV'] },
      { label: 'I – IV – V – I', tokens: ['I', 'IV', 'V', 'I'] },
    ];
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

  // Soft Meta Open Sound notes. See design/circle-glass/teaching/nylon.cjs.
  // One on-demand bank, independent of the instrument used for chord sketches.
  const anchors = [43,45,48,50,52,55,57,59,60,62,64,65,66,67,69,72,75,78,81];
  const sampleRate = 24000, slotSize = 38400;
  let nylon, loading;
  function loadNylon() {
    if (!loading) {
      loading = fetch('inst/circle-nylon-v1.wav').then(async res => {
        if (!res.ok) throw Error('Nylon unavailable');
        const data = await res.arrayBuffer();
        if (data.byteLength !== 44 + anchors.length*slotSize*2) throw Error('Incomplete nylon bank');
        nylon = new Int16Array(data,44);
      }).catch(() => { loading=null; }); // The usual instrument works offline too.
    }
    return loading;
  }

  function pluck(notes, seconds, melody=0) {
    if (!nylon || typeof AudioBuffer === 'undefined') return;
    const length = Math.ceil(seconds*sampleRate);
    const buffer = new AudioBuffer({numberOfChannels:1,length,sampleRate});
    const out = buffer.getChannelData(0);
    notes.forEach((m,i) => {
      const root = anchors.reduce((a,b)=>Math.abs(b-m)<Math.abs(a-m)?b:a);
      const start = anchors.indexOf(root)*slotSize;
      const rate = 2**((m-root)/12);
      const offset = Math.round(i*.012*sampleRate);
      const gain = (notes.length===1 ? .61 : i>=notes.length-melody ? .55 : i===0 ? .38 : .245)/32768;
      const end = Math.min(length,offset+Math.floor((slotSize-1)/rate));
      for (let j=offset;j<end;j++) {
        const f=(j-offset)*rate, k=Math.floor(f), a=nylon[start+k];
        const value=a+(nylon[start+k+1]-a)*(f-k);
        out[j]+=value*gain*Math.min(1,(end-j)/Math.min(length*.25,3600));
      }
    });
    return buffer;
  }

  const studyNames = ['One note changes','What feels like home?','The pull of a chord'];
  // All shapes move together from C. Keep concert pitches and the frets on
  // standard guitar strings in the same record, including at the enharmonic seam.
  function circleStudy(base,kind) {
    const k=keyholeChords(base), next=keyholeChords(base+1);
    const shift=k.key.pc, I=k.outer[1], V=k.outer[2], vi=k.middle[1], ii=k.middle[0];
    const diff=stepDiff(base,1);
    const name=n=>spellInKey(k.key,mod(n+shift,12));
    const transpose=ns=>ns.map(n=>n+shift);
    function beat(chord, backing, high, bString, seventh=false) {
      const guide=bString==null?[high]:[bString,high];
      return {symbol:chord.symbol+(seventh?'7':''),idx:chord.idx,ring:chordRing(chord.quality || (chord.symbol.endsWith('m')?'min':'maj')),
        backing:transpose(backing),part:transpose(guide),frets:guide.map((n,i)=>n+shift-(guide.length===2 && !i?59:64))};
    }
    const tonic=()=>beat(I,[48,55,60],64);
    const dominant=()=>beat(V,[43,55,59],67);
    const row=(home,idx,slot,beats)=>({home,idx,slot,beats});
    if (kind===0) {
      const major=next.outer[2];
      return {
        caption:diff.departingName+' → '+diff.enteringName,
        lines:[row(I.symbol,base,1,[tonic(),beat(ii,[50,57,62],65),dominant(),tonic()]),
          row(next.key.maj,next.key.idx,1,[beat(next.outer[0],[48,55,60],64),beat(major,[50,57,62],66),
            beat(next.outer[1],[43,55,59],67),beat(next.outer[1],[43,55,59],67)])],
        detail:`Keep the three lower notes of ${ii.symbol} ringing. Move one fret up the high E string, from ${diff.departingName} to ${diff.enteringName}, to make ${major.symbol}. Hear how ${V.symbol} leads back to ${I.symbol} in the first line. In the second, ${next.key.maj} feels like home.${base===6?' Here C♯ and D♭ name the same chord.':''}`,
        pair:[ii.symbol,major.symbol], diff
      };
    }
    if (kind===1) {
      const minor=()=>beat(vi,[45,52,60],64);
      const five=[0,2,4,7,9].map(name).join(' · ');
      return {
        caption:I.symbol+' ↔ '+vi.symbol,
        lines:[row(I.symbol,base,1,[tonic(),beat(vi,[45,52,60],69),dominant(),tonic()]),
          row(vi.symbol,base,4,[minor(),beat(ii,[50,53,62],69),beat(k.middle[2],[52,55,59],67),minor()])],
        detail:`Play the same line twice. The last note, ${name(4)}, is the third of ${I.symbol} and the fifth of ${vi.symbol}. Let the bass change the way it feels. Then improvise over both endings with these five notes.`,
        five
      };
    }
    const voices=[[59,60],[65,64]];
    return {
      caption:V.symbol+'7 → '+I.symbol,
      lines:[row(I.symbol,base,1,[beat(V,[43,50],65,59,true),beat(I,[48,55],64,60)])],
      detail:`Hear ${name(11)} rise to ${name(0)} while ${name(5)} falls to ${name(4)}. Play each line on its own, then pluck the two strings together. Both fingers move just one fret.`,
      voices:voices.map(pair=>({notes:transpose(pair),label:pair.map(name).join(' → ')}))
    };
  }

  function studyScore(study,part,passes,only) {
    const score=[];
    let at=0;
    for(let pass=0;pass<passes;pass++) study.lines.forEach((line,row)=>{
      if (only!=null && only!==row) return;
      line.beats.forEach((beat,col)=>{
        const midis=part?beat.backing:beat.backing.concat(beat.part);
        const last=col===line.beats.length-1;
        score.push({midis,at,len:last?2.55:1.96,vel:.44,row,col,melody:part?0:beat.part.length});
        at+=last?4:2;
      });
    });
    return score;
  }

  function studyPanel(study,selected,passes) {
    const guide=!!study.voices;
    const lines=study.lines.map((line,row)=>{
      const cells=line.beats.map((beat,col)=>{
        const frets=beat.frets.slice().reverse().map(n=>`<b>${n}</b>`).join('');
        return `<button data-cf-cell="${row}-${col}" class="${study.pair && col===1?'is-third':''}"
          aria-label="Hear ${beat.symbol}, ${guide?'high E and B frets':'high E fret'} ${beat.frets.slice().reverse().join(' and ')}">
          <strong>${beat.symbol}</strong>${frets}</button>`;
      }).join('');
      return `<div class="cf-line ${selected===row?'is-home':''}">
        <button data-cf-line="${row}" aria-label="Hear the line in ${line.home}"><small>Home</small><strong>${line.home}</strong></button>
        ${guide?'<span class="cf-strings"><b>E</b><b>B</b></span>':''}${cells}</div>`;
    }).join('');
    const pairs=study.pair?.map((symbol,i)=>{
      const f=study.lines[i].beats[1].frets[0]-1-i;
      const shape=[0,2,3,1+i].map((v,j)=>`<span class="${j===3?'is-third':''}">${f+v}</span>`).join('');
      return `<button data-cf-pair="${i}" aria-label="Hear ${symbol}"><strong>${symbol}</strong>${shape}</button>`;
    }).join('');
    const voices=study.voices?.map((voice,i)=>`<button class="iv-btn is-quiet" data-cf-voice="${i}">${i?'High E':'B'} · ${voice.label}</button>`).join('');
    return `<div class="cf-study">
      <div class="cf-caption"><strong>${study.caption}</strong><span>${guide?'High E & B':'High E'} · frets</span></div>
      <div class="cf-score">${lines}</div>
      <div class="cf-play">
        <button class="iv-btn is-ink" data-cf-play="listen">Listen</button>
        <button class="iv-btn" data-cf-play="along">Play along</button>
        <select class="iv-btn" aria-label="Passes" data-cf-passes="1">${[1,2,4].map(n=>`<option value="${n}" ${n===passes?'selected':''}>${n}×</option>`).join('')}</select>
      </div>
      <div class="cf-status" role="status"></div>
      <p>${study.detail}</p>
      ${pairs?`<small>Strings 4 to 1 · D G B E</small><div class="cf-pair">${pairs}</div>`:''}
      ${voices?`<div class="cf-pair">${voices}</div>`:''}
      ${study.five?`<div class="cf-five">${study.five}</div>`:''}
      <p class="cf-hint">Standard guitar tuning. Zero means an open string. Play along gives you two clicks, then leaves ${guide?'the top two strings':'the high E string'} to you. Tap a key on the outer ring to transpose.</p>
    </div>`;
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

    // The practice wheel owns a temporary musical context. The user's key,
    // sketches and instrument survive every comparison and return unchanged.
    const work=state;
    let practice=null, kind=0, passes=1, player=null;
    const allowSound=()=>api?.context?.prefs?.().sound!==false && api?.context?.prefs?.().volume!==0;
    if (!isEmbed && allowSound()) loadNylon();

    function stopStudy() {
      const previous=player;
      player=null;
      if (previous?.started && api.audio.current()?.owner==='Circle practice') api.audio.stopAll();
      if (practice) paintStudy();
    }
    function selectStudy(base,which=kind) {
      stopStudy();
      kind=which;
      practice={base,study:circleStudy(base,kind),row:0};
      state={...work,keyIdx:base,pinSlot:1,lastDiff:null,guideAxis:false,capoRing:false,pulls:false,lockNotes:false,sketch:[]};
      if (allowSound()) loadNylon();
      render();
    }
    function chooseLine(row) {
      if (practice.row===row) return;
      const line=practice.study.lines[row];
      practice.row=row;
      state.keyIdx=line.idx;
      state.pinSlot=line.slot;
      state.lastDiff=row ? practice.study.diff : null;
      render();
    }
    function paintStudy(hit) {
      el.querySelectorAll('[data-cf-play]').forEach(b=>{
        const mode=b.dataset.cfPlay;
        b.textContent=player?.mode===mode?'Stop':mode==='listen'?'Listen':'Play along';
      });
      const label=el.querySelector('.cf-status');
      if (label) label.textContent=player?.message || '';
      el.querySelectorAll('[data-cf-cell]').forEach(b=>b.classList.toggle('is-playing',!!hit && b.dataset.cfCell===hit.row+'-'+hit.col));
      const marks=paper.querySelector('.iv-cf-audition');
      const chord=hit && practice.study.lines[hit.row]?.beats[hit.col];
      if(marks) marks.innerHTML=chord?arcMark('playing',chord.idx,chord.ring):'';
    }
    async function playStudy(mode,score) {
      const toggle=player?.mode===mode && (mode==='along'||mode==='listen');
      stopStudy();
      if(toggle)return;
      if(!allowSound()) {
        el.querySelector('.cf-status').textContent='Sound is off. Turn it on in Settings to hear the example.';
        return;
      }
      api.audio.unlock?.();
      const turn=player={mode,started:false};
      const lead=mode==='along';
      const tempo=96;
      if (!nylon) {
        turn.message='Loading nylon…';
        paintStudy();
        await Promise.race([loadNylon(),new Promise(done=>setTimeout(done,1200))]);
        if (player!==turn) return;
        if (!allowSound() || !el.isConnected || !el.getClientRects().length) return stopStudy();
      }
      const soft=!!nylon;
      score.forEach(note=>{
        note.recording=pluck(note.midis,note.len*60/tempo,note.melody);
      });
      turn.message=lead?'Two clicks · 96 bpm':'';
      if (!soft) turn.message='Nylon unavailable. Playing with your instrument.';
      paintStudy();
      if (lead || mode==='listen') el.querySelector('.cf-play').scrollIntoView({block:'nearest'});
      turn.started=true;
      api.audio.playScore(score,{
        tempo,countIn:lead?2:0,exact:true,owner:'Circle practice',place:'fretboard',
        label:studyNames[kind],href:location.hash,
        onStep:hit=>{
          if(player!==turn || !practice || !el.isConnected)return;
          if(hit.row!=null)chooseLine(hit.row);
          if(lead && soft)turn.message='Your part · '+(kind===2?'high E and B':'high E');
          paintStudy(hit);
        },
        onDone:()=>{
          if(player!==turn)return;
          player=null;
          if(practice)paintStudy();
        }
      });
    }
    function bindStudy() {
      const {study,base}=practice;
      el.querySelector('[data-cf-study]').onchange=e=>selectStudy(base,+e.target.value);
      el.querySelector('[data-cf-base]').onchange=e=>selectStudy(+e.target.value);
      el.querySelector('[data-cf-passes]').onchange=e=>{passes=+e.target.value;stopStudy()};
      el.querySelectorAll('[data-cf-play]').forEach(b=>b.onclick=()=>{
        const mode=b.dataset.cfPlay;
        playStudy(mode,studyScore(study,mode==='along',passes));
      });
      el.querySelectorAll('[data-cf-line]').forEach(b=>b.onclick=()=>{
        const row=+b.dataset.cfLine;
        playStudy('line',studyScore(study,false,passes,row));
      });
      function hearCell(row,col) {
        const hit=studyScore(study,false,1,row)[col];
        playStudy('cell',[{...hit,at:0,len:2}]);
      }
      el.querySelectorAll('[data-cf-cell]').forEach(b=>b.onclick=()=>hearCell(...b.dataset.cfCell.split('-').map(Number)));
      el.querySelectorAll('[data-cf-pair]').forEach(b=>b.onclick=()=>hearCell(+b.dataset.cfPair,1));
      el.querySelectorAll('[data-cf-voice]').forEach(b=>b.onclick=()=>{
        const voice=study.voices[+b.dataset.cfVoice];
        playStudy('voice',voice.notes.map((m,col)=>({midis:[m],at:col*1.5,len:1.42,vel:.42,row:0,col})));
      });
      paintStudy();
    }

    function leavePractice() {
      stopStudy();
      practice=null;
      state=work;
    }

    function syncFromContext() {
      if (practice) leavePractice();
      if (isEmbed && !hasJamChart) return;
      try {
        const c = api && api.context && api.context.get ? api.context.get() : null;
        if (!c || !c.tonic) return;
        const NAT = [0, 2, 4, 5, 7, 9, 11];
        const tpc = mod(NAT[c.tonic.letter] + (c.tonic.acc || 0), 12);
        const scaleAlias = { minor: 'aeolian', minorPentatonic: 'aeolian', harmonicMinor: 'aeolian', melodicMinor: 'aeolian', blues: 'aeolian', phrygianDominant: 'phrygian', major: 'ionian', majorPentatonic: 'ionian' }[c.scale] || c.scale;
        const bm = BRIGHTNESS_ORDER.find((b) => b.id === scaleAlias || b.name.toLowerCase() === scaleAlias) || BRIGHTNESS_ORDER[1];
        state.pinSlot = bm.slot;
        state.keyIdx = mod(idxOfPc(tpc) - bm.offset, 12);
        if (state.lastDiff?.toIdx !== state.keyIdx) state.lastDiff = null;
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

    // The score clock already accounts for the audio buffer and Stop.
    // Capture this impression, so a late callback cannot mark a new key.
    function followChords() {
      const surface = paper.querySelector('.iv-cf-audition');
      return {
        onStep: ({wedgeIdx,ring}) => {
          if (surface.isConnected) surface.innerHTML = arcMark('playing',wedgeIdx,ring);
        },
        onDone: () => surface.replaceChildren()
      };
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
            ? [{ midis, at: 0, len: dur, vel, ...opts.position }]
            : midis.map((m, i) => ({ midi: m, at: i * gap, len: dur, vel }));
          if (!isEmbed && opts.nylon && allowSound()) {
            if (!nylon) loadNylon();
            for (const note of score) {
              note.recording=pluck(note.midis || [note.midi],dur*60/90);
              note.vel=.44;
            }
          }
          if (opts.settleAt) {
            // A missing audio-buffer implementation must never cost a note.
            try {
              const cue=glassContact(opts.settleAt,api);
              if (cue) score[0].speech=cue;
            } catch {}
          }
          api.audio.playScore(score, { tempo: 90, owner: 'Circle', label: opts.label || 'Circle of Fifths', place: isEmbed ? 'library' : 'fretboard', href: location.hash, exact, ...(opts.position ? followChords() : {}) });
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
        const score = routes.nodes.map((n, i) => ({ midis: triadMidis(n.pc, n.quality), at: i * 1.4, len: 1.25, vel: 0.78, wedgeIdx:n.wedgeIdx, ring:n.ring }));
        api.audio.playScore(score, { tempo: 100, owner: 'Circle', label: 'Circle sketch', place: isEmbed ? 'jam' : 'fretboard', href: location.hash, ...followChords() });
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
      auditionNotes([60 + info.tonicPc, 60 + pcs[0], 60 + pcs[2], 60 + info.tonicPc], { exact: true, nylon:true });
    }

    function stepKey(dir) {
      if (embedOpts && embedOpts.lockKeyhole) return;
      const diff = stepDiff(state.keyIdx, dir);
      state.keyIdx = diff.toIdx;
      state.lastDiff = diff;
      pushToContext(false);
      const settleAt=render();
      auditionNotes(diff.midis, { settleAt, nylon:true, exact: true, dur: 0.75, vel: 0.85, label: `${diff.departingName} → ${diff.enteringName}` });
      const next = modeAtPin(diff.toIdx,state.pinSlot);
      api?.announce?.(`${spoken(next.tonicName)} ${next.modeId}. ${spoken(diff.departingName)} to ${spoken(diff.enteringName)}`);
    }

    function handleWedgeTap(idx, ring = 'outer') {
      if (practice) { selectStudy(idx); return; }
      // Jam Circle popover candidate callback
      if (hasJamChart && embedOpts && typeof embedOpts.onCandidate === 'function') {
        const tok = tokenForWedge(idx, ring, state.keyIdx, state.pinSlot);
        const picked = parseRomanToken(tok,state.keyIdx,state.pinSlot);
        embedOpts.onCandidate({ token: tok, label: tok.replace(/b/g, '♭').replace(/#/g, '♯'), hint: `Picked ${picked.symbol} from wheel` });
        return;
      }
      // Lock notes mode: tap wedges to sketch chord progression
      if (state.lockNotes) {
        const tok = tokenForWedge(idx, ring, state.keyIdx, state.pinSlot);
        if (state.sketch.length < 12) state.sketch.push(tok);
        const parsed = parseRomanToken(tok, state.keyIdx, state.pinSlot);
        render();
        auditionNotes(triadMidis(parsed.pc, parsed.quality), { chord: true, dur: 0.9, vel: 0.78, position:{wedgeIdx:idx,ring} });
        return;
      }
      selectWedge(idx,ring);
    }

    function selectWedge(idx,ring='outer') {
      if (embedOpts && embedOpts.lockKeyhole) return;
      const prev = state.keyIdx;
      const d = mod(idx - prev, 12);
      state.lastDiff = d === 1 ? stepDiff(prev, 1) : d === 11 ? stepDiff(prev, -1) : null;
      state.keyIdx = mod(idx, 12);
      pushToContext(false);
      const settleAt=render();
      const token = tokenForWedge(idx,ring,state.keyIdx,state.pinSlot);
      const chord = parseRomanToken(token,state.keyIdx,state.pinSlot);
      auditionNotes(triadMidis(chord.pc,chord.quality), { nylon:!!d, settleAt:d?settleAt:0, chord: true, dur: 1.0, vel: 0.78, position:{wedgeIdx:idx,ring} });
    }

    function selectPin(slot) {
      if (embedOpts && embedOpts.lockPin) return;
      const previous=state.pinSlot;
      state.pinSlot = mod(slot, 7);
      pushToContext(false);
      const settleAt=render();
      const info = modeAtPin(state.keyIdx, state.pinSlot);
      auditionNotes([60 + info.tonicPc, 60 + info.tonicPc + 7], { nylon:true, settleAt:previous!==state.pinSlot?settleAt:0, exact: true, dur: 0.7, vel: 0.82 });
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
    let paper, liveDrag = null, reattaching = false, dragPtrId = null, recapturedAt = 0;
    const pose = {};
    function render() {
      const focused = el.contains(document.activeElement) && document.activeElement;
      const control = focused && focused.getAttributeNames().find(k => k.startsWith('data-cf-'));
      const wasInMore = focused && !!focused.closest('.iv-cf-more');
      const kh = keyholeChords(state.keyIdx);
      const info = modeAtPin(state.keyIdx, state.pinSlot);
      const cx = 180, cy = 180;
      // The blue contour contains exactly three major, three minor and
      // one diminished triad. One continuous path gives the pen a start.
      const angle = state.keyIdx * 30;
      const at = (r,a) => polar(cx,cy,r,a).map(n=>n.toFixed(2)).join(' ');
      const khPath = `M${at(74,angle-45)} L${at(150,angle-45)} A150 150 0 0 1 ${at(150,angle+45)}
        L${at(74,angle+45)} A74 74 0 0 0 ${at(74,angle+15)} L${at(45,angle+15)}
        A45 45 0 0 0 ${at(45,angle-15)} L${at(74,angle-15)} A74 74 0 0 0 ${at(74,angle-45)} Z`;
      const rules = [45,74,108,150,154].map(r =>
        `<circle class="iv-cf-rules" cx="180" cy="180" r="${r}"/>`).join('') +
        FIFTHS.map(({idx}) => {
          const a=idx*30;
          return `<path class="iv-cf-rules" d="M${at(45,a-15)}L${at(150,a-15)} M${at(150,a)}L${at(154,a)}"/>`;
        }).join('');
      const pinRing = state.pinSlot < 3 ? 'outer' : state.pinSlot < 6 ? 'middle' : 'inner';
      const pinWedgeIdx = [...kh.outer,...kh.middle,...kh.inner][state.pinSlot].idx;
      const diff = state.lastDiff;
      const departing = diff && (diff.dir > 0 ? {idx:mod(diff.fromIdx-1,12),ring:'outer'} : {idx:diff.fromIdx,ring:'inner'});
      const labelClass = (idx,ring) => {
        if (idx === pinWedgeIdx && ring === pinRing) return ' is-tonic';
        return idx === departing?.idx && ring === departing.ring ? ' iv-cf-previous' : '';
      };
      const capos = capoTranspositions(state.keyIdx);
      const capoByIdx = new Map(capos.map((c) => [c.shapeIdx, c]));

      const wedges = FIFTHS.map((f) => {
        const a0 = f.idx * 30 - 15, a1 = f.idx * 30 + 15, mid = f.idx * 30;
        const isCapoOpen = state.capoRing && capoByIdx.has(f.idx);
        const cls = 'iv-cf-wedge' + (isCapoOpen ? ' is-capo-open' : '');
        const [mx, my] = polar(cx, cy, 128, mid);
        const [nx, ny] = polar(cx, cy, 92, mid);
        const [dx, dy] = polar(cx, cy, 60, mid);
        const capoItem = state.capoRing ? capoByIdx.get(f.idx) : null;
        const [cxp, cyp] = polar(cx, cy, 162, mid);
        return `
          <path class="${cls}" data-cf-idx="${f.idx}" data-cf-ring="outer" d="${arcWedge(cx, cy, 108, 150, a0, a1)}" />
          <path class="${cls}" data-cf-idx="${f.idx}" data-cf-ring="middle" d="${arcWedge(cx, cy, 74, 108, a0, a1)}" />
          <path class="${cls}" data-cf-idx="${f.idx}" data-cf-ring="inner" d="${arcWedge(cx, cy, 45, 74, a0, a1)}" />
          <text class="iv-cf-lbl${labelClass(f.idx,'outer')}" x="${mx.toFixed(1)}" y="${(my+1.2).toFixed(1)}">${kh.outer.find(c=>c.idx===f.idx)?.symbol || f.maj}</text>
          <text class="iv-cf-lbl-min${labelClass(f.idx,'middle')}" x="${nx.toFixed(1)}" y="${ny.toFixed(1)}">${kh.middle.find(c=>c.idx===f.idx)?.symbol || f.min}</text>
          <text class="iv-cf-lbl-dim${labelClass(f.idx,'inner')}" x="${dx.toFixed(1)}" y="${dy.toFixed(1)}">${f.dim}</text>
          ${capoItem ? `<text class="iv-cf-capo-lbl" x="${cxp.toFixed(1)}" y="${cyp.toFixed(1)}">C${capoItem.capo}</text>` : ''}
        `;
      }).join('');

      // CF2: Progression route arrows (CCW fifth-gravity, 180° tritone subs, borrowed chords) + numbered vertex beads
      const routes = state.sketch.length ? progressionRoutes(state.sketch, state.keyIdx, state.pinSlot) : { nodes: [], edges: [] };
      const pairCounts = new Map();
      const edgeKey = (a, b) => {
        const k1 = `${a.wedgeIdx}:${a.ring}`, k2 = `${b.wedgeIdx}:${b.ring}`;
        return k1 < k2 ? `${k1}|${k2}` : `${k2}|${k1}`;
      };
      routes.edges.forEach((ed) => {
        if (ed.from.wedgeIdx === ed.to.wedgeIdx && ed.from.ring === ed.to.ring) return;
        const k = edgeKey(ed.from, ed.to);
        pairCounts.set(k, (pairCounts.get(k) || 0) + 1);
      });
      const pairSeen = new Map();
      const routeSvg = routes.edges.map((ed) => {
        if (ed.from.wedgeIdx === ed.to.wedgeIdx && ed.from.ring === ed.to.ring) return '';
        const k = edgeKey(ed.from, ed.to);
        const total = pairCounts.get(k) || 1;
        const seen = pairSeen.get(k) || 0;
        pairSeen.set(k, seen + 1);
        const lane = total > 1 ? (seen % 2 === 0 ? 1 : -1) * (0.85 + Math.floor(seen / 2) * 0.6) : 0;
        const d = curvedArrowPath(cx, cy, ed.from.wedgeIdx, ed.from.ring, ed.to.wedgeIdx, ed.to.ring, ed.kind === 'tritone' ? 0.08 : 0.30, lane);
        if (!d) return '';
        const marker = ed.kind === 'fifth' ? 'url(#iv-cf-arr-red)' : (ed.kind === 'tritone' || ed.kind === 'borrowed') ? 'url(#iv-cf-arr-blue)' : 'url(#iv-cf-arr-ink)';
        return `<path class="iv-cf-route is-${ed.kind}" d="${d}" marker-end="${marker}" />`;
      }).join('');
      const stepBuckets = new Map();
      routes.nodes.forEach((nd, i) => {
        const k = `${nd.wedgeIdx}:${nd.ring}`;
        if (!stepBuckets.has(k)) stepBuckets.set(k, { nd, nums: [], fifthIn: false });
        const b = stepBuckets.get(k);
        b.nums.push(i + 1);
        if (i > 0 && routes.edges[i - 1]?.kind === 'fifth') b.fifthIn = true;
      });
      const stepBadgesSvg = [...stepBuckets.values()].map(({ nd, nums, fifthIn }) => {
        const mid = nd.wedgeIdx * 30;
        const under = nd.wedgeIdx === pinWedgeIdx && nd.ring === pinRing;
        const side = Math.sin((mid + 12) * Math.PI / 180) >= 0 ? -1 : 1;
        const rBead = under
          ? (nd.ring === 'outer' ? 146 : nd.ring === 'middle' ? 104.5 : 40.5)
          : (nd.ring === 'outer' ? 142.5 : nd.ring === 'middle' ? 102 : 68.5);
        const angBead = mid + side * (under ? 12.2 : 10.6);
        const [bx, by] = polar(cx, cy, rBead, angBead);
        const text = nums.length > 2 ? `${nums[0]}–${nums[nums.length - 1]}` : nums.join('·');
        const cls = 'iv-cf-step' + (nums[0] === 1 ? ' is-start' : fifthIn ? ' is-fifth' : '') + (nd.borrowed ? ' is-borrowed' : '');
        const pill = text.length > 1
          ? `<rect x="${(bx - (text.length * 2.8 + 4.4)).toFixed(1)}" y="${(by - 6.1).toFixed(1)}" width="${(text.length * 5.6 + 8.8).toFixed(1)}" height="12.2" rx="6.1" />`
          : `<circle cx="${bx.toFixed(1)}" cy="${by.toFixed(1)}" r="6.2" />`;
        return `<g class="${cls}">${pill}<text x="${bx.toFixed(1)}" y="${(by + 0.3).toFixed(1)}">${text}</text></g>`;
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

      const ROLE_FN = { I: 'home', vi: 'home', iii: 'home', IV: 'away', ii: 'away', V: 'tension', 'vii°': 'tension' };
      const allChords = [
        ...kh.outer.map((c) => ({ ...c, q: 'maj', fn: ROLE_FN[c.role] || 'home' })),
        ...kh.middle.map((c) => ({ ...c, q: 'min', fn: ROLE_FN[c.role] || 'home' })),
        ...kh.inner.map((c) => ({ ...c, q: 'dim', fn: ROLE_FN[c.role] || 'tension' })),
      ];
      // Match individual scale degrees, not whole spokes. For C → G the
      // incoming F sharp belongs to the diminished ring. G → C restores F.
      let accents = '';
      if (diff) {
        for (const chord of allChords) {
          accents += pitchMark(chord,chord.pc===diff.enteringPc,pinWedgeIdx,pinRing);
        }
      }
      const position = diff && !isEmbed ? stepPosition(window.IntervalInstruments?.current(api?.context?.get?.()), diff.midis) : '';
      const prompt = state.lockNotes ? 'Tap chords to sketch. Reload clears it.' : 'Arrows play the change. Tap for a chord.';
      const diffHtml = diff
        ? `<div class="iv-cf-diff"><strong aria-hidden="true"><span class="iv-cf-out">${diff.departingName}</span> → <span class="iv-cf-in">${diff.enteringName}</span></strong><span class="iv-cf-speech">${spoken(diff.enteringName)} replaces ${spoken(diff.departingName)}</span>${position}</div>`
        : !isEmbed ? `<div class="iv-cf-diff">${prompt}</div>`
        : `<div class="iv-cf-diff">Key · <strong>${kh.key.maj} major</strong> (${kh.key.sig}) · Home · <strong>${info.tonicName} ${info.modeName}</strong> (${info.roman})</div>`;
      const stepButton = dir => {
        const turn = stepDiff(state.keyIdx,dir);
        const next = modeAtPin(turn.toIdx,state.pinSlot);
        const name = next.tonicName;
        const label = `${spoken(name)} ${next.modeId}. Hear ${spoken(turn.departingName)} to ${spoken(turn.enteringName)}`;
        return `<button type="button" class="iv-btn is-small" data-cf-step="${dir}" aria-label="${label}" title="${label}">${dir < 0 ? window.IntervalIcons.render("prev",14) + name : name + window.IntervalIcons.render("next",14)}</button>`;
      };
      const showStep = !(embedOpts && embedOpts.lockKeyhole);
      const showModes = !(embedOpts && embedOpts.lockPin) && !hasJamChart;
      const hidePrompt = !!(embedOpts && embedOpts.hidePrompt);
      const compassSvg = (typeof window !== 'undefined' && window.IntervalIcons && window.IntervalIcons.all && window.IntervalIcons.all['fifths-compass']) || '';
      const compassIco = compassSvg ? `<span class="iv-cf-ico" aria-hidden="true">${compassSvg}</span>` : '';
      const sceneTitle = embedOpts && embedOpts.title ? embedOpts.title : `Circle of Fifths · ${info.tonicName} ${info.modeName === 'Ionian' ? 'major' : info.modeName}`;
      const sceneSub = embedOpts && embedOpts.prompt ? embedOpts.prompt : 'Each step around the circle changes one note in the key.';
      const hearLabel = (embedOpts && embedOpts.hearLabel) || 'Hear';

      const capoReadout = state.capoRing && capos.length
        ? `<div class="iv-cf-capo-note"><strong>${kh.key.maj} Capo shapes:</strong> ${capos.slice(0, 4).map((c) => `Capo ${c.capo} → ${c.shape}`).join(' · ')}</div>`
        : '';

      const presets = !hasJamChart ? routePresetsFor(state.pinSlot) : [];
      const hasFifthEdge = routes.edges.some((ed) => ed.kind === 'fifth');
      const hasStepEdge = routes.edges.some((ed) => ed.kind === 'step');
      const hasBorrowedEdge = routes.edges.some((ed) => ed.kind === 'borrowed' || ed.kind === 'tritone');
      const routeKeyHtml = routes.edges.length
        ? `<div class="iv-cf-rkey" aria-hidden="true">${hasFifthEdge ? '<span><i class="is-fifth"></i>Fifth pull</span>' : ''}${hasStepEdge ? '<span><i></i>Progression</span>' : ''}${hasBorrowedEdge ? '<span><i class="is-borrowed"></i>Borrowed</span>' : ''}</div>`
        : '';
      const sketchHtml = !isEmbed || hasJamChart
        ? `<div>
             <div class="iv-cf-sec-l">${hasJamChart ? 'Live Jam progression geometry' : 'Progression sketch'}</div>
             <div class="iv-cf-sketch">
               ${routes.nodes.length
                 ? routes.nodes.map((n, i) => `<button type="button" class="iv-cf-chip${i === 0 ? ' is-start' : ''}${n.borrowed ? ' is-borrowed' : ''}" data-cf-sk-idx="${i}" data-step="${i + 1}" title="${hasJamChart ? 'Tap to audition' : 'Tap to remove'}">${n.symbol} <small>${n.token.replace(/b/g, '♭').replace(/#/g, '♯')}</small></button>`).join('')
                 : `${presets.length ? `<div class="iv-cf-presets" role="group" aria-label="Sample progressions">${presets.map((pr, pi) => `<button type="button" class="iv-cf-preset" data-cf-preset="${pi}">${pr.label}</button>`).join('')}</div>` : ''}<span class="iv-cf-capo-note">The diagrams play each grip. In <strong>Write</strong>, tap chords on the wheel to build your own.</span>`}
               ${routes.nodes.length && !hasJamChart ? `<button type="button" class="iv-btn is-small is-ink" data-cf-send-jam="1">Send to Jam</button><button type="button" class="iv-btn is-small is-quiet" data-cf-hear-sk="1">Hear</button><button type="button" class="iv-btn is-small is-quiet" data-cf-clear-sk="1">Clear</button>
                 ${routeKeyHtml}
                 <span class="iv-cf-capo-note">Reload clears this sketch. Send to Jam, then choose <strong>Keep as new</strong> to save a song.</span>` : ''}
             </div>
           </div>`
        : '';

      el.classList.toggle('is-practice',!!practice);
      reattaching = !!paper;
      // turning the wheel redraws the card: keep the chord list open if the reader opened it
      const listOpen = !!el.querySelector('.iv-cf-embed-drawer')?.open;
      el.innerHTML = `
        <div class="iv-cf-head">
          ${practice ? `
            <select class="iv-btn" aria-label="Study" data-cf-study="1">${studyNames.map((name,i)=>`<option value="${i}" ${kind===i?'selected':''}>${name}</option>`).join('')}</select>
            <select class="iv-btn" aria-label="First key" data-cf-base="1">${FIFTHS.map(k=>`<option value="${k.idx}" ${practice.base===k.idx?'selected':''}>${k.maj}</option>`).join('')}</select>
          ` : `
          ${isEmbed && hidePrompt ? '' : `<div>${isEmbed ? `<p class="iv-cf-sub">${sceneSub}</p>` : `<h2 class="iv-cf-title">${compassIco}${sceneTitle}</h2>${diffHtml}`}</div>`}
          <div class="iv-cf-actions">
            ${showStep ? stepButton(-1) + stepButton(1) : ''}
            <button type="button" class="iv-btn is-ink is-small" data-cf-hear="1">${hearLabel}</button>
            ${!hasJamChart ? `<button type="button" class="iv-btn is-quiet is-small" data-cf-neck="1">Open on Neck</button>` : ''}
            ${isEmbed && !hidePrompt ? `<button type="button" class="iv-btn is-quiet is-small" data-cf-harmony="1">Keep exploring in Harmony →</button>` : ''}
          </div>
          `}
        </div>
        ${!isEmbed || hasJamChart ? `
        <div class="iv-cf-bar2">
          ${!hasJamChart ? `
          <div class="iv-seg is-small" role="radiogroup" aria-label="Circle mode">
            <button type="button" role="radio" class="${!practice && !state.lockNotes ? 'is-on' : ''}" aria-checked="${!practice && !state.lockNotes}" data-cf-lock="0" title="Tap a key to transpose">Explore</button>
            <button type="button" role="radio" class="${practice?'is-on':''}" aria-checked="${!!practice}" data-cf-practice="1">Practice</button>
            <button type="button" role="radio" class="${state.lockNotes ? 'is-on' : ''}" aria-checked="${state.lockNotes}" data-cf-lock="1" title="Keep this key locked and tap chords to sketch a progression">Write</button>
          </div>
          <details class="iv-cf-more" data-cf-more="1">
            <summary aria-label="More Circle of Fifths tools">${window.IntervalIcons.render("more",20)}</summary>
            <div class="iv-cf-more-pop">` : ''}
          <button type="button" class="iv-btn is-small" aria-pressed="${state.pulls}" data-cf-pulls="1" title="Show secondary dominant pull arrows (V/ii, V/V, V/vi) & harmonic minor spark">Tension arrows</button>
          ${!hasJamChart ? `
              <button type="button" class="iv-btn is-small is-quiet" aria-pressed="${state.capoRing}" data-cf-capo="1">Capo ring</button>
              <button type="button" class="iv-btn is-small is-quiet" aria-pressed="${state.guideAxis}" data-cf-guide="1">Guide-tone axis (3↔7)</button>
              <button type="button" class="iv-btn is-small is-quiet" data-cf-tour="1">Circle of Fifths guide</button>
            </div>
          </details>` : `
          <button type="button" class="iv-btn is-small is-quiet" aria-pressed="${state.guideAxis}" data-cf-guide="1">Guide tones</button>
          <button type="button" class="iv-btn is-small is-quiet" aria-pressed="${state.capoRing}" data-cf-capo="1">Capo</button>`}
        </div>` : ''}
        <div class="iv-cf-stage">
          <div class="udf-board iv-cf-paper" data-diagram="fifths"><div class="udf-scroller">
          <svg class="udf-neck iv-cf-wheel" viewBox="0 0 360 360" role="img" aria-label="Circle of Fifths in ${spoken(info.tonicName)} ${info.modeId}. Home on ${allChords[state.pinSlot].symbol}.${diff ? ' '+spoken(diff.enteringName)+' replaces '+spoken(diff.departingName)+'.' : ''}">
            <defs>
              <marker id="iv-cf-arr-ink" viewBox="0 0 8 8" refX="6.2" refY="4" markerWidth="5.2" markerHeight="5.2" orient="auto"><path d="M0.6 1.3 L7.1 4 L0.6 6.7 L2.3 4 z" fill="currentColor" /></marker>
              <marker id="iv-cf-arr-red" viewBox="0 0 8 8" refX="6.2" refY="4" markerWidth="5.4" markerHeight="5.4" orient="auto"><path d="M0.6 1.3 L7.1 4 L0.6 6.7 L2.3 4 z" fill="var(--cf-red, var(--udf-tonic, #C8402A))" /></marker>
              <marker id="iv-cf-arr-blue" viewBox="0 0 8 8" refX="6.2" refY="4" markerWidth="5.2" markerHeight="5.2" orient="auto"><path d="M0.6 1.3 L7.1 4 L0.6 6.7 L2.3 4 z" fill="var(--cf-blue, var(--iv-b, #2E5BAA))" /></marker>
            </defs>
            <g class="udf-l-annos">
            ${rules}
            ${capoRingSvg}
            <path class="iv-cf-keyhole" d="${khPath}"${liveDrag?.keyDelta ? ` transform="rotate(${liveDrag.keyDelta.toFixed(2)} 180 180)"` : ''} />
            ${wedges}
            ${guideSvg}
            ${pullsSvg}
            ${routeSvg}
            ${stepBadgesSvg}
            ${accents}
            <g class="iv-cf-audition"></g>
            <text class="iv-cf-centre" x="${cx}" y="${cy - 7}">${info.tonicName}</text>
            <text class="iv-cf-sig" x="${cx}" y="${cy + 15}">${kh.key.sig === '0' ? '♮' : kh.key.sig}</text>
            </g>
            ${departing ? arcMark('depart',departing.idx,departing.ring) : ''}
          </svg></div><div class="iv-cf-lens" aria-hidden="true"><canvas></canvas></div></div>
          <div class="iv-cf-card">
            ${practice ? studyPanel(practice.study,practice.row,passes) : `
            ${isEmbed ? diffHtml : ''}
            ${capoReadout}
            ${state.guideAxis ? `<div class="iv-cf-capo-note" data-cf-guide-note>In ${kh.key.maj} major, <strong>${FIFTHS[mod(state.keyIdx + 1, 12)].maj}7</strong> pulls toward ${kh.key.maj}. Its tritone substitute is <strong>${tritoneOpposite(state.keyIdx + 1).maj}7</strong>, directly opposite it on the wheel.</div>` : ''}
            ${sketchHtml}
            ${isEmbed && !hasJamChart ? `<details class="iv-cf-embed-drawer"${listOpen ? ' open' : ''}><summary class="iv-cf-embed-sum">Chords &amp; modes in ${kh.key.maj} major</summary><div class="iv-cf-embed-body">` : ''}
            ${showModes ? `<div>
              <div class="iv-cf-sec-l">Home · brightness order</div>
              <div class="iv-cf-modes">
                ${BRIGHTNESS_ORDER.map((b) => `<button type="button" class="iv-btn is-small${b.slot === state.pinSlot ? ' is-ink' : ' is-quiet'}" aria-pressed="${b.slot === state.pinSlot}" data-cf-pin="${b.slot}">${b.name}</button>`).join('')}
              </div>
            </div>` : ''}
            <div>
              <div class="iv-cf-sec-l">Chords in ${kh.key.maj} major</div>
              <div class="iv-cf-fnkey" aria-label="Chord function colours">
                <span><i class="is-home" aria-hidden="true"></i>Home</span>
                <span><i class="is-away" aria-hidden="true"></i>Away</span>
                <span><i class="is-tension" aria-hidden="true"></i>Tension</span>
                <span><i class="is-home-sq" aria-hidden="true"></i>${kh.key.maj}, home</span>
              </div>
              <div class="iv-cf-chords">
                ${allChords.map((c, i) => `<button type="button" class="iv-cf-ch${i === state.pinSlot ? ' is-home' : ''}" data-fn="${c.fn}" data-cf-ch="${c.pc}" data-cf-q="${c.q}" data-cf-role="${c.role}"><span>${c.symbol}</span><small>${c.role}</small></button>`).join('')}
              </div>
            </div>
            ${isEmbed && !hasJamChart ? `</div></details>` : ''}
            `}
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
        if (dragPtrId != null) {
          recapturedAt = performance.now();
          try { svg.setPointerCapture(dragPtrId); } catch {}
        }
      } else paper = next;
      reattaching = false;
      const settleAt=moveLens(paper, state.pinSlot, allChords[state.pinSlot], pose, liveDrag);
      paper.classList.toggle('is-grabbable', !practice && !state.lockNotes && !hasJamChart && !(embedOpts && embedOpts.lockKeyhole));
      if (practice) bindStudy();
      el.querySelectorAll('[data-cf-idx]').forEach((n) => n.addEventListener('click', () => handleWedgeTap(+n.dataset.cfIdx, n.dataset.cfRing || 'outer')));
      el.querySelectorAll('[data-cf-step]').forEach(n => {
        n.addEventListener('click', () => stepKey(+n.dataset.cfStep));
        n.addEventListener('keydown', e => {
          if (e.altKey || e.ctrlKey || e.metaKey || !['ArrowLeft','ArrowRight'].includes(e.key)) return;
          e.preventDefault();
          const dir = e.key === 'ArrowLeft' ? -1 : 1;
          el.querySelector(`[data-cf-step="${dir}"]`).focus({preventScroll:true});
          stepKey(dir);
        });
      });
      el.querySelectorAll('[data-cf-pin]').forEach((n) => n.addEventListener('click', () => selectPin(+n.dataset.cfPin)));
      el.querySelectorAll('[data-cf-lock]').forEach((n) => n.addEventListener('click', () => {
        if (practice) leavePractice();
        else state.lastDiff=null;
        state.lockNotes=n.dataset.cfLock==='1';
        render();
      }));
      el.querySelector('[data-cf-practice]')?.addEventListener('click',()=>{
        if (!practice) selectStudy(work.lastDiff?.dir===1 ? work.lastDiff.fromIdx : work.keyIdx);
      });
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
        const chord = allChords.find(c => c.pc === pc);
        const grip = n.closest('.iv-cf-grip')?.querySelector('.fw-chart');
        if (grip) grip.click();
        else auditionNotes(triadMidis(pc, q), { chord: true, dur: 1.0, vel: 0.78 });
        if (!hasJamChart && state.lockNotes && state.sketch.length < 12) {
          state.sketch.push(tokenForWedge(chord.idx,chordRing(q),state.keyIdx,state.pinSlot));
          render();
        }
      }));
      el.querySelectorAll('[data-cf-preset]').forEach((n) => n.addEventListener('click', () => {
        const pr = presets[+n.dataset.cfPreset];
        if (!pr) return;
        state.sketch = pr.tokens.slice();
        render();
        hearSketch();
      }));
      el.querySelectorAll('[data-cf-sk-idx]').forEach((n) => n.addEventListener('click', () => {
        const i = +n.dataset.cfSkIdx;
        if (hasJamChart) {
          const nd = routes.nodes[i];
          if (nd) auditionNotes(triadMidis(nd.pc, nd.quality), { chord: true, dur: 0.9, vel: 0.78, position:{wedgeIdx:nd.wedgeIdx,ring:nd.ring} });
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
      if (wasInMore) el.querySelector('.iv-cf-more summary')?.focus({preventScroll:true});
      else if (control) {
        const nextFocus = el.querySelector(`[${control}="${window.CSS.escape(focused.getAttribute(control))}"]`) || el.querySelector('[data-cf-lock="1"]');
        nextFocus?.focus({preventScroll:true});
      }

      // Drag keyhole rotation or radial mode-pin glide smoothly on pointer drag around wheel center
      const svg = el.querySelector('svg.iv-cf-wheel');
      if (svg && !hasJamChart && !reuse) {
        let dragging = false, start, pinOffDeg = 0, grabOffDeg = 0;
        const wedgeOffDeg = (slot) => (slot === 6 ? 0 : (mod(slot, 3) - 1)) * 30;
        const finishDrag = () => {
          if (!dragging) return;
          const wasMoved = !start;
          dragging = false;
          start = null;
          dragPtrId = null;
          liveDrag = null;
          paper.classList.remove('is-dragging');
          const khEl = paper.querySelector('.iv-cf-keyhole');
          if (khEl) khEl.removeAttribute('transform');
          if (wasMoved) {
            const khNow = keyholeChords(state.keyIdx);
            const chordsNow = [...khNow.outer, ...khNow.middle, ...khNow.inner];
            moveLens(paper, state.pinSlot, chordsNow[state.pinSlot], pose);
          }
        };
        svg.addEventListener('pointerdown', (ev) => {
          if (practice || state.lockNotes || !ev.isPrimary || ev.button !== 0) return;
          start = ev;
          dragging = 'keyhole';
          pinOffDeg = wedgeOffDeg(state.pinSlot);
          grabOffDeg = 0;
        });
        svg.addEventListener('pointermove', (ev) => {
          if (!dragging || !ev.isPrimary) return;
          const r = svg.getBoundingClientRect();
          const dx = ev.clientX - (r.left + r.width / 2), dy = ev.clientY - (r.top + r.height / 2);
          // Capturing on pointerdown redirects a plain mouse click away from its wedge.
          if (start) {
            if (Math.hypot(start.clientX - ev.clientX, start.clientY - ev.clientY) < 4) return;
            // A radial pull on the glass selects another mode. A sweep,
            // including one that starts on home, turns the key smoothly.
            const lens = paper.querySelector('.iv-cf-lens').getBoundingClientRect();
            const x = start.clientX - (r.left + r.width/2), y = start.clientY - (r.top + r.height/2);
            const onGlass = Math.hypot(start.clientX-lens.left-lens.width/2,start.clientY-lens.top-lens.height/2) <= lens.width/2;
            grabOffDeg = onGlass ? pinOffDeg : 0;
            if (onGlass && !embedOpts?.lockPin && Math.abs((dx-x)*x+(dy-y)*y) > Math.abs(dx*y-dy*x)) dragging = 'pin';
            start = null;
            dragPtrId = ev.pointerId;
            paper.classList.add('is-dragging');
            svg.setPointerCapture(ev.pointerId);
          }
          const ang = Math.atan2(dy, dx) * 180 / Math.PI + 90;
          const glass = paper.querySelector('.iv-cf-lens');
          const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches || !!paper.closest('[data-motion="reduce"]');
          if (dragging === 'keyhole') {
            const keyAng = ang - grabOffDeg;
            const idx = mod(Math.round(keyAng / 30), 12);
            if (!reduceMotion && glass) {
              // Subtle magnetic resistance near each 30° spoke so the glass feels detented
              const nearest = Math.round(keyAng / 30) * 30;
              const rem = keyAng - nearest;
              const softRem = rem * (0.74 + 0.26 * (rem / 15) * (rem / 15));
              const smoothKey = nearest + softRem;
              const curRing = state.pinSlot < 3 ? 'outer' : state.pinSlot < 6 ? 'middle' : 'inner';
              const curR = ringRadius(curRing), curD = lensDiameter(curRing);
              const glassAng = smoothKey + pinOffDeg;
              const deltaKey = mod(smoothKey - idx * 30 + 180, 360) - 180;
              liveDrag = { angle: glassAng, radius: curR, diameter: curD, keyDelta: deltaKey };
              cancelAnimationFrame(pose.frame);
              placeLens(glass, glassAng, curR, curD, pose);
              const khEl = paper.querySelector('.iv-cf-keyhole');
              if (khEl) {
                const liveDelta = mod(smoothKey - state.keyIdx * 30 + 180, 360) - 180;
                khEl.setAttribute('transform', `rotate(${liveDelta.toFixed(2)} 180 180)`);
              }
            }
            if (idx !== state.keyIdx) {
              window.IntervalFeel?.haptic?.('detent', 0.65);
              selectWedge(idx);
            }
          } else if (dragging === 'pin') {
            const vbDist = Math.hypot(dx, dy) * (360 / Math.max(1, r.width));
            const idx = mod(Math.round(ang / 30), 12);
            const rel = mod(idx - state.keyIdx + 1, 12); // 0 = CCW(IV/ii), 1 = center(I/vi/vii°), 2 = CW(V/iii)
            if (!reduceMotion && glass && vbDist >= 45 && vbDist <= 150) {
              const rLive = Math.max(58, Math.min(132, vbDist));
              const dLive = rLive < 92 ? 37 + (44 - 37) * Math.max(0, (rLive - 60) / 32) : 44 + (50 - 44) * Math.min(1, (rLive - 92) / 36);
              const curAng = pose.last ? pose.last.angle : (state.keyIdx * 30 + pinOffDeg);
              liveDrag = { angle: curAng, radius: rLive, diameter: dLive, keyDelta: 0 };
              cancelAnimationFrame(pose.frame);
              placeLens(glass, curAng, rLive, dLive, pose);
            }
            let slot = -1;
            if (vbDist < 45 || vbDist > 150) return;
            if (vbDist < 74) slot = rel === 1 ? 6 : -1;
            else if (rel <= 2) slot = (vbDist < 108 ? 3 : 0) + rel;
            if (slot >= 0 && slot < 7 && slot !== state.pinSlot) {
              window.IntervalFeel?.haptic?.('detent', 0.65);
              pinOffDeg = wedgeOffDeg(slot);
              selectPin(slot);
            }
          }
        });
        svg.addEventListener('pointerup', finishDrag);
        svg.addEventListener('pointercancel', finishDrag);
        svg.addEventListener('lostpointercapture', () => {
          if (reattaching || (dragPtrId != null && (svg.hasPointerCapture?.(dragPtrId) || performance.now() - recapturedAt < 80))) return;
          finishDrag();
        });
      }
      return settleAt;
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
    injectCss();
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
    circleStudy,
    studyScore,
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
