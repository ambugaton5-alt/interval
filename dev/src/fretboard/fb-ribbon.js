/* Interval · Slice FB3: Formula Ribbon, Dual-Layer Chord X-Ray, Voicing Families,
 * AUG Chord-Quality Morph Stepper & Live Progression X-Ray Strip (10 Dec 2026)
 * Strictly lazy-loaded on Fretboard demand (zero first-load bytes per ADR-029).
 * Persists strictly through window.IntervalFretboardState / window.IntervalStore (zero raw localStorage).
 */
(() => {
  'use strict';
  if (typeof window !== 'undefined' && window.IVFbRibbon) return;

  const mod12 = (n) => ((n % 12) + 12) % 12;
  const SIMPLE_DEGS = ['1', '♭2', '2', '♭3', '3', '4', '♭5', '5', '♭6', '6', '♭7', '7'];
  const COMPOUND_DEGS = ['1', '♭9', '9', '♭3', '3', '11', '♯11', '5', '♭13', '13', '♭7', '7'];
  const TRIAD_MORPH = ['maj', 'min', 'dim', 'aug'];
  const SEVENTH_MORPH = ['maj7', '7', 'm7', 'm7b5', 'dim7'];
  const MORPH_LABEL = {
    maj: 'Maj', min: 'Min', dim: 'Dim', aug: 'Aug',
    maj7: 'Maj7', '7': '7', m7: 'm7', m7b5: 'm7♭5', dim7: 'dim7',
  };
  const QUAL_SEMIS = {
    maj: [0, 4, 7],
    min: [0, 3, 7],
    dim: [0, 3, 6],
    aug: [0, 4, 8],
    maj7: [0, 4, 7, 11],
    '7': [0, 4, 7, 10],
    m7: [0, 3, 7, 10],
    m7b5: [0, 3, 6, 10],
    dim7: [0, 3, 6, 9],
    power: [0, 7],
  };

  // 6 Canonical Starter Vamps + active Jam sync
  const STARTER_VAMPS = {
    'ii-V-I': {
      id: 'ii-V-I', label: 'ii–V–I', barsRoman: 'ii7 V7 Imaj7 Imaj7',
      bars: [{ root: 2, q: 'm7', rom: 'ii7' }, { root: 7, q: '7', rom: 'V7' }, { root: 0, q: 'maj7', rom: 'Imaj7' }, { root: 0, q: 'maj7', rom: 'Imaj7' }],
    },
    'I-V-vi-IV': {
      id: 'I-V-vi-IV', label: 'I–V–vi–IV', barsRoman: 'I V vi IV',
      bars: [{ root: 0, q: 'maj', rom: 'I' }, { root: 7, q: 'maj', rom: 'V' }, { root: 9, q: 'min', rom: 'vi' }, { root: 5, q: 'maj', rom: 'IV' }],
    },
    blues12: {
      id: 'blues12', label: '12-bar Blues', barsRoman: 'I7 IV7 I7 I7 IV7 IV7 I7 I7 V7 IV7 I7 V7',
      bars: [
        { root: 0, q: '7', rom: 'I7' }, { root: 5, q: '7', rom: 'IV7' }, { root: 0, q: '7', rom: 'I7' }, { root: 0, q: '7', rom: 'I7' },
        { root: 5, q: '7', rom: 'IV7' }, { root: 5, q: '7', rom: 'IV7' }, { root: 0, q: '7', rom: 'I7' }, { root: 0, q: '7', rom: 'I7' },
        { root: 7, q: '7', rom: 'V7' }, { root: 5, q: '7', rom: 'IV7' }, { root: 0, q: '7', rom: 'I7' }, { root: 7, q: '7', rom: 'V7' },
      ],
    },
    andalusian: {
      id: 'andalusian', label: 'i–♭VII–♭VI–V', barsRoman: 'i bVII bVI V7',
      bars: [{ root: 0, q: 'min', rom: 'i' }, { root: 10, q: 'maj', rom: '♭VII' }, { root: 8, q: 'maj', rom: '♭VI' }, { root: 7, q: '7', rom: 'V7' }],
    },
    dorian: {
      id: 'dorian', label: 'Dorian vamp', barsRoman: 'i7 IV7 i7 IV7',
      bars: [{ root: 0, q: 'm7', rom: 'im7' }, { root: 5, q: '7', rom: 'IV7' }, { root: 0, q: 'm7', rom: 'im7' }, { root: 5, q: '7', rom: 'IV7' }],
    },
    rhythm: {
      id: 'rhythm', label: 'Rhythm Changes', barsRoman: 'Imaj7 vi7 ii7 V7',
      bars: [{ root: 0, q: 'maj7', rom: 'Imaj7' }, { root: 9, q: 'm7', rom: 'vi7' }, { root: 2, q: 'm7', rom: 'ii7' }, { root: 7, q: '7', rom: 'V7' }],
    },
    creep: {
      id: 'creep', label: 'Creep (I–III–IV–iv)', barsRoman: 'I III IV iv',
      bars: [{ root: 0, q: 'maj', rom: 'I' }, { root: 4, q: 'maj', rom: 'III' }, { root: 5, q: 'maj', rom: 'IV' }, { root: 5, q: 'min', rom: 'iv' }],
    },
  };

  const SCALE_STEPS = {
    major: [0, 2, 4, 5, 7, 9, 11],
    ionian: [0, 2, 4, 5, 7, 9, 11],
    dorian: [0, 2, 3, 5, 7, 9, 10],
    phrygian: [0, 1, 3, 5, 7, 8, 10],
    lydian: [0, 2, 4, 6, 7, 9, 11],
    mixolydian: [0, 2, 4, 5, 7, 9, 10],
    minor: [0, 2, 3, 5, 7, 8, 10],
    aeolian: [0, 2, 3, 5, 7, 8, 10],
    locrian: [0, 1, 3, 5, 6, 8, 10],
    harmonicMinor: [0, 2, 3, 5, 7, 8, 11],
    melodicMinor: [0, 2, 3, 5, 7, 9, 11],
    phrygianDominant: [0, 1, 4, 5, 7, 8, 10],
    majorPentatonic: [0, 2, 4, 7, 9],
    minorPentatonic: [0, 3, 5, 7, 10],
  };

  function pcNames(preferFlat) {
    const P = (typeof window !== 'undefined' && window.IntervalPitch) || null;
    if (P) return preferFlat ? P.FLATS : P.SHARPS;
    return preferFlat
      ? ['C', 'D♭', 'D', 'E♭', 'E', 'F', 'G♭', 'G', 'A♭', 'A', 'B♭', 'B']
      : ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'];
  }

  function tonicPcOf(ctx) {
    if (!ctx || !ctx.tonic) return 0;
    if (typeof ctx.tonic === 'number') return mod12(ctx.tonic);
    const NAT = [0, 2, 4, 5, 7, 9, 11];
    if (typeof ctx.tonic === 'object' && ctx.tonic.letter != null) {
      return mod12(NAT[mod12(ctx.tonic.letter) % 7] + (ctx.tonic.acc || 0));
    }
    return 0;
  }

  /**
   * Solve playable chord voicings by family ('triads' | 'shell' | 'drop2' | 'power')
   * and inversion ('all' | 'root' | '1st' | '2nd') on any 4..8-string tuning.
   */
  function solveVoicingFamily(rootPc, quality = 'maj', family = 'triads', inversion = 'all', inst = null) {
    const open = (inst && (inst.midi || inst.open || inst.tuning)) || [40, 45, 50, 55, 59, 64];
    const starts = (inst && Array.isArray(inst.starts) && inst.starts.length === open.length) ? inst.starts : open.map(() => 0);
    const frets = (inst && inst.frets) || 15;
    const minFret = (inst && (inst.capo || inst.minFret)) || 0;
    const n = open.length;
    const baseSemis = QUAL_SEMIS[quality] || QUAL_SEMIS.maj;

    let wantSemis;
    if (family === 'power') wantSemis = [0, 7];
    else if (family === 'shell') {
      const s3 = baseSemis[1] != null ? baseSemis[1] : 4;
      const s7 = baseSemis[3] != null ? baseSemis[3] : (quality === 'min' ? 10 : 11);
      wantSemis = [0, s3, s7];
    } else if (family === 'drop2') {
      const s3 = baseSemis[1] != null ? baseSemis[1] : 4;
      const s5 = baseSemis[2] != null ? baseSemis[2] : 7;
      const s7 = baseSemis[3] != null ? baseSemis[3] : (quality === 'min' ? 10 : 11);
      wantSemis = [0, s3, s5, s7];
    } else {
      wantSemis = baseSemis.slice(0, 3);
    }

    const wantPcs = wantSemis.map((st) => mod12(rootPc + st));
    const roleMap = new Map(wantPcs.map((pc, idx) => [pc, idx === 0 ? 'R' : family === 'power' ? '5' : idx === 1 ? '3' : (family === 'shell' ? '7' : idx === 2 ? '5' : '7')]));
    const needLen = Math.min(n, wantPcs.length);
    const results = [];

    for (let s0 = 0; s0 <= n - needLen; s0++) {
      const strIdxs = Array.from({ length: needLen }, (_, k) => s0 + k);
      const cands = strIdxs.map((s) => {
        const list = [];
        const fStart = Math.max(minFret, starts[s] || 0);
        for (let f = fStart; f <= Math.min(frets, 14); f++) {
          const m = open[s] + f, pc = mod12(m);
          if (roleMap.has(pc)) list.push({ s, f, midi: m, pc, role: roleMap.get(pc), open: f === (starts[s] || 0) });
        }
        return list;
      });
      const walk = (k, acc) => {
        if (k === needLen) {
          if (new Set(acc.map((x) => x.pc)).size !== needLen) return;
          const fretted = acc.filter((x) => !x.open).map((x) => x.f);
          const lo = fretted.length ? Math.min(...fretted) : Math.min(...acc.map((x) => x.f));
          const hi = fretted.length ? Math.max(...fretted) : Math.max(...acc.map((x) => x.f));
          if (hi - lo > 4) return;
          const bassNote = acc.slice().sort((a, b) => a.midi - b.midi)[0];
          const inv = bassNote.role === 'R' ? 'root' : bassNote.role === '3' ? '1st' : bassNote.role === '5' ? '2nd' : '3rd';
          if (inversion && inversion !== 'all' && inv !== inversion) return;
          results.push({ family, inversion: inv, stringSet: strIdxs.map((s) => n - s).join('-'), lo, hi, notes: acc });
          return;
        }
        for (const c of cands[k]) {
          if (acc.some((x) => x.pc === c.pc)) continue;
          const nextAcc = acc.concat(c);
          const fretted = nextAcc.filter((x) => !x.open).map((x) => x.f);
          if (fretted.length > 1 && Math.max(...fretted) - Math.min(...fretted) > 4) continue;
          walk(k + 1, nextAcc);
        }
      };
      walk(0, []);
    }
    return results.sort((a, b) => a.lo - b.lo || a.hi - b.hi);
  }

  /**
   * AUG Single-Variable Chord-Quality Morph Stepper:
   * Computes exact single-voice movement between two qualities on the same root
   * (e.g. Maj -> Min moves 3 -> b3 by -1 semitone; Min -> Dim moves 5 -> b5 by -1 semitone).
   */
  function computeChordMorph(rootPc, fromQual, toQual, preferFlat = false) {
    const a = QUAL_SEMIS[fromQual] || QUAL_SEMIS.maj;
    const b = QUAL_SEMIS[toQual] || QUAL_SEMIS.min;
    const names = pcNames(preferFlat);
    const len = Math.min(a.length, b.length);
    const moves = [], fixed = [];
    for (let i = 0; i < len; i++) {
      const pcA = mod12(rootPc + a[i]), pcB = mod12(rootPc + b[i]);
      if (a[i] !== b[i]) {
        moves.push({
          voiceIndex: i,
          fromSemi: a[i],
          toSemi: b[i],
          delta: b[i] - a[i],
          fromPc: pcA,
          toPc: pcB,
          fromName: names[pcA],
          toName: names[pcB],
        });
      } else {
        fixed.push({ voiceIndex: i, semi: a[i], pc: pcA, name: names[pcA] });
      }
    }
    return {
      rootPc: mod12(rootPc),
      rootName: names[mod12(rootPc)],
      fromQual,
      toQual,
      fromSymbol: names[mod12(rootPc)] + (fromQual === 'maj' ? '' : fromQual === 'min' ? 'm' : fromQual === 'dim' ? '°' : fromQual === 'aug' ? '+' : MORPH_LABEL[fromQual] || fromQual),
      toSymbol: names[mod12(rootPc)] + (toQual === 'maj' ? '' : toQual === 'min' ? 'm' : toQual === 'dim' ? '°' : toQual === 'aug' ? '+' : MORPH_LABEL[toQual] || toQual),
      moves,
      fixed,
      fromMidis: a.map((s) => 60 + mod12(rootPc) + s),
      toMidis: b.map((s) => 60 + mod12(rootPc) + s),
    };
  }

  /**
   * Computes guide-tone threads using IntervalBrain.guideToneThreads when loaded,
   * with a deterministic identical fallback before music-brain.js arrives.
   */
  function computeGuideThreads(vampBars, tonicPc = 0) {
    const formatted = (vampBars || []).map((b) => ({ segs: [{ root: b.root || 0, q: b.q || 'maj' }] }));
    if (typeof window !== 'undefined' && window.IntervalBrain && window.IntervalBrain.guideToneThreads) {
      return window.IntervalBrain.guideToneThreads(formatted, { tonic: tonicPc });
    }
    return formatted.map((bar, idx) => {
      const ch = bar.segs[0];
      const rPc = mod12(tonicPc + (ch.root || 0));
      const q = String(ch.q || 'maj');
      const thirdIv = /min|dim|m7|\bm\b/.test(q) ? 3 : 4;
      const seventhIv = /maj7/.test(q) ? 11 : /dim7/.test(q) ? 9 : /7/.test(q) ? 10 : 7;
      const m3 = 60 + mod12(rPc + thirdIv), m7 = 60 + mod12(rPc + seventhIv);
      return { bar: idx, chordRoot: rPc, q, guidePcs: [mod12(m3), mod12(m7)], guideMidis: [m3, m7], resolutions: [] };
    });
  }

  function injectCss() {
    if (typeof document === 'undefined' || document.getElementById('iv-fb-ribbon-css')) return;
    const s = document.createElement('style');
    s.id = 'iv-fb-ribbon-css';
    s.textContent = `@layer components {
.iv-fbr-wrap{display:grid;gap:6px;padding:4px var(--iv-pad,14px) 6px;min-width:0}
@media (min-width: 900px) {.iv-fbr-wrap{padding-left:28px;padding-right:28px}}
.iv-fbr-bar{display:flex;flex-wrap:wrap;align-items:center;gap:6px;padding:6px 10px;border-radius:var(--iv-radius,12px);background:var(--iv-surface);border:1px solid var(--iv-rule)}
.iv-fbr-head{display:flex;align-items:center;gap:6px;margin-right:4px;font-size:var(--iv-t-xs,.75rem);font-weight:650;color:var(--iv-ink-2);text-transform:uppercase;letter-spacing:.06em}
.iv-fbr-head svg{width:16px;height:16px}
.iv-fbr-strip{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));gap:3px;flex:1 1 460px;min-width:0}
@media (max-width: 640px) {.iv-fbr-strip{grid-template-columns:repeat(6,minmax(0,1fr))}}
.iv-fbr-pill{min-height:44px;padding:2px 2px;border:1px solid var(--iv-line);border-radius:8px;background:var(--iv-paper);color:var(--iv-ink-2);display:grid;place-items:center;cursor:pointer;font-family:var(--fw-mono,var(--iv-sans));line-height:1.1;touch-action:manipulation}
.iv-fbr-pill b{font-size:var(--iv-t-s,.82rem);font-weight:700}
.iv-fbr-pill small{font-size:var(--iv-t-xs,.7rem);color:var(--iv-ink-3)}
.iv-fbr-pill[aria-pressed="true"]{background:var(--iv-ink);color:var(--iv-paper);border-color:var(--iv-ink)}
.iv-fbr-pill[aria-pressed="true"] small{color:var(--iv-paper);opacity:.82}
.iv-fbr-pill.is-tonic[aria-pressed="true"]{background:var(--iv-accent);border-color:var(--iv-accent);color:var(--iv-accent-ink)}
.iv-fbx-panel{display:grid;gap:6px;padding:8px 10px;border-radius:var(--iv-radius,12px);background:var(--iv-surface);border:1px solid var(--iv-rule)}
.iv-fbx-row{display:flex;flex-wrap:wrap;align-items:center;gap:6px 10px}
.iv-fbx-lbl{font-size:var(--iv-t-xs,.75rem);font-weight:650;color:var(--iv-ink-3);text-transform:uppercase;letter-spacing:.05em}
.iv-fbx-badge{margin-left:auto;padding:3px 9px;border-radius:999px;background:var(--fb-wash-secondary);color:var(--iv-b);font-size:var(--iv-t-xs,.75rem);font-weight:650}
.iv-fbx-prog{display:flex;flex-wrap:wrap;align-items:center;gap:6px;padding-top:4px;border-top:1px solid var(--iv-rule)}
.iv-fbx-bars{display:flex;flex-wrap:wrap;gap:4px;flex:1 1 auto}
.iv-fbx-bar{min-height:38px;padding:4px 10px;border-radius:8px;border:1px solid var(--iv-line);background:var(--iv-paper);color:var(--iv-ink);font-size:var(--iv-t-s,.82rem);font-weight:650;display:inline-flex;align-items:center;gap:5px;cursor:pointer}
.iv-fbx-bar.is-now{background:var(--iv-raised);border-color:var(--iv-accent);box-shadow:inset 0 -2.5px 0 var(--iv-accent)}
.iv-fbx-bar small{font-weight:500;color:var(--iv-ink-3);font-family:var(--iv-serif);font-style:italic}
.iv-fbx-note{margin:0;font-size:var(--iv-t-s,.82rem);color:var(--iv-ink-2)}

}`;
    document.head.appendChild(s);
  }

  let activeTimer = 0;
  let playingProg = false;
  let dualRoleEl = null;
  let currentChordRootPc = null;

  function stopProg(api) {
    if (!playingProg && !activeTimer) return;
    playingProg = false;
    clearInterval(activeTimer);
    activeTimer = 0;
    try { api && api.audio && api.audio.stopAll(); } catch (e) {}
  }

  function ensureBrain() {
    if (typeof window === 'undefined' || window.IntervalBrain || window.__ivBrainLoading) return;
    window.__ivBrainLoading = true;
    const sc = document.createElement('script');
    sc.src = 'music-brain.js';
    sc.async = true;
    document.head.appendChild(sc);
  }

  function getActiveVamp(st) {
    if (st.progId === 'jam' && typeof window !== 'undefined' && window.IntervalStore) {
      try {
        const jam = window.IntervalStore.getJSON('interval.jam.v1', null);
        const rawBars = Array.isArray(jam && jam.bars) ? jam.bars
          : Array.isArray(jam && jam.custom && jam.custom.bars) ? jam.custom.bars
          : Array.isArray(jam && jam.custom) ? jam.custom : null;
        if (rawBars && rawBars.length) {
          const ROM_SEMI = { I: 0, II: 2, III: 4, IV: 5, V: 7, VI: 9, VII: 11 };
          return {
            id: 'jam',
            label: 'Jam chart',
            barsRoman: rawBars.join(' '),
            bars: rawBars.slice(0, 8).map((r) => {
              const s = String(r || 'I').trim();
              const acc = /^[b♭]/.test(s) ? -1 : /^[#♯]/.test(s) ? 1 : 0;
              const core = s.replace(/^[b♭#♯]/, '').replace(/[^IViv]/g, '').toUpperCase() || 'I';
              const isMin = /^[iv]/.test(s.replace(/^[b♭#♯]/, '')) && !/maj/i.test(s);
              const q = /maj7/i.test(s) ? 'maj7' : /m7b5|ø/.test(s) ? 'm7b5' : /dim|°/.test(s) ? 'dim' : /7/.test(s) ? (isMin ? 'm7' : '7') : isMin ? 'min' : 'maj';
              return { root: mod12((ROM_SEMI[core] || 0) + acc), q, rom: s };
            }),
          };
        }
      } catch (e) {}
    }
    return STARTER_VAMPS[st.progId] || STARTER_VAMPS['ii-V-I'];
  }

  function ico(id) {
    const all = typeof window !== 'undefined' && window.IntervalIcons && window.IntervalIcons.all;
    return (all && all[id]) || '';
  }

  function mountRibbon(container, api) {
    if (!container || typeof document === 'undefined') return;
    injectCss();
    const st = window.IntervalFretboardState ? window.IntervalFretboardState.get() : null;
    if (!st || !st.ribbon) {
      container.hidden = true;
      container.replaceChildren();
      return;
    }
    container.hidden = false;
    const ctx = api && api.context ? api.context.get() : {};
    const tpc = tonicPcOf(ctx);
    const scaleSteps = SCALE_STEPS[ctx.scale] || SCALE_STEPS.major;
    const activeSteps = new Set(Array.isArray(st.customDegrees) && st.customDegrees.length ? st.customDegrees : scaleSteps);
    const preferFlat = !!(ctx.tonic && ctx.tonic.acc < 0);
    const names = pcNames(preferFlat);
    const degLabels = st.compoundLabels ? COMPOUND_DEGS : SIMPLE_DEGS;

    const bar = document.createElement('section');
    bar.className = 'iv-fbr-bar';
    bar.setAttribute('aria-label', 'Formula Ribbon');

    const head = document.createElement('div');
    head.className = 'iv-fbr-head';
    head.innerHTML = `${ico('formula-ribbon')}<span>Formula Ribbon</span>`;
    bar.appendChild(head);

    const strip = document.createElement('div');
    strip.className = 'iv-fbr-strip';
    for (let semi = 0; semi < 12; semi++) {
      const pc = mod12(tpc + semi);
      const on = activeSteps.has(semi);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'iv-fbr-pill' + (semi === 0 ? ' is-tonic' : '');
      btn.dataset.k = `fbr-deg-${semi}`;
      btn.setAttribute('aria-pressed', String(on));
      btn.innerHTML = `<b>${degLabels[semi]}</b><small>${names[pc]}</small>`;
      btn.onclick = () => {
        try { api && api.audio && api.audio.audition(60 + pc); } catch (e) {}
        if (semi === 0) return; // keep tonic anchored
        const next = new Set(activeSteps);
        if (next.has(semi)) next.delete(semi); else next.add(semi);
        window.IntervalFretboardState && window.IntervalFretboardState.set({ customDegrees: [...next].sort((a, b) => a - b) });
        mountRibbon(container, api);
      };
      strip.appendChild(btn);
    }
    bar.appendChild(strip);

    const cmpBtn = document.createElement('button');
    cmpBtn.type = 'button';
    cmpBtn.className = 'iv-btn is-quiet is-small';
    cmpBtn.dataset.k = 'fbr-compound';
    cmpBtn.setAttribute('aria-pressed', String(!!st.compoundLabels));
    cmpBtn.textContent = st.compoundLabels ? '9 · 11 · 13' : '2 · 4 · 6';
    cmpBtn.title = 'Toggle compound extensions (2/9 · 4/11 · 6/13)';
    cmpBtn.onclick = () => {
      window.IntervalFretboardState && window.IntervalFretboardState.set({ compoundLabels: !st.compoundLabels });
      mountRibbon(container, api);
    };
    bar.appendChild(cmpBtn);

    const libLink = document.createElement('a');
    libLink.className = 'iv-btn is-quiet is-small';
    libLink.dataset.k = 'fbr-lib';
    const snap = window.IntervalFretboardState && window.IntervalFretboardState.encode ? window.IntervalFretboardState.encode() : '';
    const rid = /\/common|\/guide/.test(location.hash || '') ? 'E09' : /\/chords/.test(location.hash || '') ? 'E03' : 'LX-SHAPES';
    libLink.href = `#/library/${rid}?from=fretboard${snap ? '&fb=' + encodeURIComponent(snap) : ''}`;
    libLink.textContent = 'Concept lab';
    libLink.title = 'Open companion reading in the Library';
    bar.appendChild(libLink);

    if (Array.isArray(st.customDegrees)) {
      const rst = document.createElement('button');
      rst.type = 'button';
      rst.className = 'iv-btn is-quiet is-small';
      rst.dataset.k = 'fbr-reset';
      rst.textContent = 'Reset';
      rst.onclick = () => {
        window.IntervalFretboardState && window.IntervalFretboardState.set({ customDegrees: null });
        mountRibbon(container, api);
      };
      bar.appendChild(rst);
    }

    container.replaceChildren(bar);
  }

  function mountChordXray(container, api, opts = {}) {
    if (!container || typeof document === 'undefined') return;
    injectCss();
    ensureBrain();
    const st = window.IntervalFretboardState ? window.IntervalFretboardState.get() : {};
    const ctx = api && api.context ? api.context.get() : {};
    const tpc = tonicPcOf(ctx);
    const preferFlat = !!(ctx.tonic && ctx.tonic.acc < 0);
    const names = pcNames(preferFlat);
    const chordRootPc = opts.chordRootPc != null ? mod12(opts.chordRootPc) : tpc;
    currentChordRootPc = chordRootPc;
    const isSeventh = !!(opts.sevenths || st.voicingFamily === 'shell' || st.voicingFamily === 'drop2');
    const baseQual = opts.quality || (ctx.scale === 'minor' ? 'min' : 'maj');
    const curInst = window.IntervalInstruments && window.IntervalInstruments.current ? window.IntervalInstruments.current() : null;

    const panel = document.createElement('section');
    panel.className = 'iv-fbx-panel';
    panel.setAttribute('aria-label', 'Chord controls');

    // Row 1: Ghost Scale + Show Triads Inside This Box + Voicing Family + Inversion + Dual-Role Badge
    const row1 = document.createElement('div');
    row1.className = 'iv-fbx-row';

    const mkToggle = (k, label, on, patchFn) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'iv-btn is-quiet is-small' + (on ? ' is-on' : '');
      b.dataset.k = k;
      b.setAttribute('aria-pressed', String(!!on));
      b.textContent = label;
      b.onclick = () => {
        patchFn();
        mountChordXray(container, api, opts);
      };
      return b;
    };

    row1.appendChild(mkToggle('fbx-ghost', 'Scale behind the chord', st.ghostScale, () => {
      const next = !st.ghostScale;
      window.IntervalFretboardState && window.IntervalFretboardState.set({ ghostScale: next });
      opts.onGhostToggle && opts.onGhostToggle(next);
    }));

    row1.appendChild(mkToggle('fbx-triads-box', 'Triads in this box', st.triadsInBox, () => {
      window.IntervalFretboardState && window.IntervalFretboardState.set({ triadsInBox: !st.triadsInBox });
    }));

    // Voicing family pills
    const famWrap = document.createElement('div');
    famWrap.className = 'iv-seg is-small';
    famWrap.setAttribute('role', 'radiogroup');
    famWrap.setAttribute('aria-label', 'Voicing family');
    for (const [val, lab] of [['triads', 'Triads'], ['shell', 'Shell 1-3-7'], ['drop2', 'Drop-2'], ['power', 'Power']]) {
      const b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('role', 'radio');
      const on = (st.voicingFamily || 'triads') === val;
      b.setAttribute('aria-checked', String(on));
      b.className = on ? 'is-on' : '';
      b.dataset.k = `fbx-fam-${val}`;
      b.textContent = lab;
      b.onclick = () => {
        window.IntervalFretboardState && window.IntervalFretboardState.set({ voicingFamily: val });
        const vs = solveVoicingFamily(chordRootPc, st.morphQual || baseQual, val, st.inversion || 'all', curInst);
        if (vs[0]) {
          try { api && api.audio && api.audio.audition(vs[0].notes.map((n) => n.midi)); } catch (e) {}
        }
        mountChordXray(container, api, opts);
      };
      famWrap.appendChild(b);
    }
    row1.appendChild(famWrap);

    // Inversion filter pills
    const invWrap = document.createElement('div');
    invWrap.className = 'iv-seg is-small';
    invWrap.setAttribute('role', 'radiogroup');
    invWrap.setAttribute('aria-label', 'Inversion filter');
    for (const [val, lab] of [['all', 'All'], ['root', 'Root'], ['1st', '1st'], ['2nd', '2nd']]) {
      const b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('role', 'radio');
      const on = (st.inversion || 'all') === val;
      b.setAttribute('aria-checked', String(on));
      b.className = on ? 'is-on' : '';
      b.dataset.k = `fbx-inv-${val}`;
      b.textContent = lab;
      b.onclick = () => {
        window.IntervalFretboardState && window.IntervalFretboardState.set({ inversion: val });
        const vs = solveVoicingFamily(chordRootPc, st.morphQual || baseQual, st.voicingFamily || 'triads', val, curInst);
        if (vs[0]) {
          try { api && api.audio && api.audio.audition(vs[0].notes.map((n) => n.midi)); } catch (e) {}
        }
        mountChordXray(container, api, opts);
      };
      invWrap.appendChild(b);
    }
    row1.appendChild(invWrap);

    dualRoleEl = document.createElement('span');
    dualRoleEl.className = 'iv-fbx-badge';
    dualRoleEl.dataset.k = 'fbx-dualrole';
    const sampleThirdPc = mod12(chordRootPc + (baseQual === 'min' ? 3 : 4));
    dualRoleEl.textContent = window.IntervalFretboardLayers && window.IntervalFretboardLayers.computeDualRoleBadge
      ? window.IntervalFretboardLayers.computeDualRoleBadge(60 + sampleThirdPc, tpc, chordRootPc, preferFlat)
      : `${names[sampleThirdPc]} · 3 of ${names[chordRootPc]}`;
    row1.appendChild(dualRoleEl);
    panel.appendChild(row1);

    // Row 2: AUG Chord-Quality Morph Stepper + Live Progression X-Ray toggle
    const row2 = document.createElement('div');
    row2.className = 'iv-fbx-row';
    const morphLbl = document.createElement('span');
    morphLbl.className = 'iv-fbx-lbl';
    morphLbl.textContent = 'Morph';
    row2.appendChild(morphLbl);

    const ladder = isSeventh ? SEVENTH_MORPH : TRIAD_MORPH;
    const curMorph = ladder.includes(st.morphQual) ? st.morphQual : (isSeventh ? (baseQual === 'min' ? 'm7' : 'maj7') : (ladder.includes(baseQual) ? baseQual : 'maj'));
    const morphSeg = document.createElement('div');
    morphSeg.className = 'iv-seg is-small';
    morphSeg.setAttribute('role', 'radiogroup');
    morphSeg.setAttribute('aria-label', 'Chord quality morph');
    let morphReadout = '';
    for (const q of ladder) {
      const b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('role', 'radio');
      const on = curMorph === q;
      b.setAttribute('aria-checked', String(on));
      b.className = on ? 'is-on' : '';
      b.dataset.k = `fbx-morph-${q}`;
      b.textContent = MORPH_LABEL[q];
      b.onclick = () => {
        const diff = computeChordMorph(chordRootPc, curMorph, q, preferFlat);
        window.IntervalFretboardState && window.IntervalFretboardState.set({ morphQual: q });
        // E1a equal-velocity studio-strummed A/B audition
        try {
          if (api && api.audio && api.audio.playScore) {
            const ev = [
              { midis: diff.fromMidis, at: 0, len: 1.15, vel: 0.74 },
              { midis: diff.toMidis, at: 1.25, len: 1.4, vel: 0.74 },
            ];
            api.audio.playScore(ev, { tempo: 60, owner: 'Chord X-Ray', label: `${diff.fromSymbol} → ${diff.toSymbol}`, place: 'fretboard', href: location.hash, exact: true });
          }
        } catch (e) {}
        mountChordXray(container, api, Object.assign({}, opts, { lastMorph: diff }));
      };
      morphSeg.appendChild(b);
    }
    row2.appendChild(morphSeg);

    if (opts.lastMorph && opts.lastMorph.moves && opts.lastMorph.moves.length) {
      const mv = opts.lastMorph.moves.map((m) => `${m.fromName} → ${m.toName} (${m.delta > 0 ? '+' : ''}${m.delta})`).join(', ');
      morphReadout = `${opts.lastMorph.fromSymbol} → ${opts.lastMorph.toSymbol}: ${mv}`;
      const mSpan = document.createElement('span');
      mSpan.className = 'iv-fbx-note';
      mSpan.dataset.k = 'fbx-morph-diff';
      mSpan.textContent = morphReadout;
      row2.appendChild(mSpan);
    }

    row2.appendChild(mkToggle('fbx-prog-toggle', 'Follow a progression', st.progXray, () => {
      if (st.progXray) stopProg(api);
      window.IntervalFretboardState && window.IntervalFretboardState.set({ progXray: !st.progXray, ghostScale: true });
      opts.onGhostToggle && opts.onGhostToggle(true);
    }));
    panel.appendChild(row2);

    // Row 3: Live Progression X-Ray Strip (synced to Jam or 6 starter vamps)
    if (st.progXray) {
      const progRow = document.createElement('div');
      progRow.className = 'iv-fbx-prog';
      const vamp = getActiveVamp(st);
      const threads = computeGuideThreads(vamp.bars, tpc);

      const picker = document.createElement('div');
      picker.className = 'iv-seg is-small';
      const vampOpts = [['ii-V-I', 'ii–V–I'], ['I-V-vi-IV', 'I–V–vi–IV'], ['creep', 'Creep'], ['blues12', 'Blues'], ['andalusian', 'i–♭VII–♭VI–V'], ['dorian', 'Dorian'], ['rhythm', 'Rhythm'], ['jam', 'Jam']];
      for (const [vid, vlab] of vampOpts) {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = (st.progId || 'ii-V-I') === vid ? 'is-on' : '';
        b.dataset.k = `fbx-vamp-${vid}`;
        b.textContent = vlab;
        b.onclick = () => {
          stopProg(api);
          window.IntervalFretboardState && window.IntervalFretboardState.set({ progId: vid });
          mountChordXray(container, api, opts);
        };
        picker.appendChild(b);
      }
      progRow.appendChild(picker);

      const barsBox = document.createElement('div');
      barsBox.className = 'iv-fbx-bars';
      vamp.bars.forEach((bar, idx) => {
        const cRoot = mod12(tpc + (bar.root || 0));
        const sym = names[cRoot] + (bar.q === 'maj' ? '' : bar.q === 'min' ? 'm' : bar.q);
        const th = threads[idx];
        const resHint = th && th.resolutions && th.resolutions[0] ? th.resolutions[0].label : '';
        const chip = document.createElement('button');
        chip.type = 'button';
        chip.className = 'iv-fbx-bar' + (idx === (opts.activeBar || 0) ? ' is-now' : '');
        chip.dataset.k = `fbx-bar-${idx}`;
        chip.title = resHint ? `${sym}: guide tone ${resHint}` : sym;
        chip.innerHTML = `<span>${sym}</span><small>${bar.rom}</small>`;
        chip.onclick = () => {
          const semis = QUAL_SEMIS[bar.q] || QUAL_SEMIS.maj;
          try { api && api.audio && api.audio.audition(semis.map((s) => 52 + cRoot + s)); } catch (e) {}
          opts.onSelectRoot && opts.onSelectRoot(cRoot);
          mountChordXray(container, api, Object.assign({}, opts, { activeBar: idx, chordRootPc: cRoot }));
        };
        barsBox.appendChild(chip);
      });
      progRow.appendChild(barsBox);

      const playBtn = document.createElement('button');
      playBtn.type = 'button';
      playBtn.className = 'iv-btn is-primary is-small';
      playBtn.dataset.k = 'fbx-prog-play';
      playBtn.textContent = playingProg ? 'Stop' : 'Play';
      playBtn.onclick = () => {
        if (playingProg) {
          stopProg(api);
          mountChordXray(container, api, opts);
          return;
        }
        playingProg = true;
        let step = 0;
        const tickBar = () => {
          if (!playingProg || !container.isConnected) { stopProg(api); return; }
          const b = vamp.bars[step % vamp.bars.length];
          const cRoot = mod12(tpc + (b.root || 0));
          const semis = QUAL_SEMIS[b.q] || QUAL_SEMIS.maj;
          try { api && api.audio && api.audio.audition(semis.map((s) => 52 + cRoot + s)); } catch (e) {}
          const activeIdx = step % vamp.bars.length;
          opts.onSelectRoot && opts.onSelectRoot(cRoot);
          step++;
          if (step >= vamp.bars.length * 2) {
            stopProg(api);
            mountChordXray(container, api, Object.assign({}, opts, { activeBar: activeIdx, chordRootPc: cRoot }));
          } else {
            mountChordXray(container, api, Object.assign({}, opts, { activeBar: activeIdx, chordRootPc: cRoot }));
          }
        };
        tickBar();
        activeTimer = setInterval(tickBar, 1400);
      };
      progRow.appendChild(playBtn);

      const sendJam = document.createElement('a');
      sendJam.className = 'iv-btn is-quiet is-small';
      sendJam.dataset.k = 'fbx-send-jam';
      sendJam.href = `#/jam?key=${encodeURIComponent(names[tpc].replace('♯', '#').replace('♭', 'b'))}&scale=${encodeURIComponent(ctx.scale || 'major')}&bars=${encodeURIComponent(vamp.barsRoman)}&from=fretboard`;
      sendJam.textContent = 'Send to Jam';
      progRow.appendChild(sendJam);

      panel.appendChild(progRow);
    }

    container.replaceChildren(panel);
  }

  function showDualRole(midi) {
    if (!dualRoleEl || !dualRoleEl.isConnected || typeof window === 'undefined') return;
    const ctx = window.interval && window.interval.context ? window.interval.context.get() : {};
    const tpc = tonicPcOf(ctx);
    const preferFlat = !!(ctx.tonic && ctx.tonic.acc < 0);
    if (window.IntervalFretboardLayers && window.IntervalFretboardLayers.computeDualRoleBadge) {
      dualRoleEl.textContent = window.IntervalFretboardLayers.computeDualRoleBadge(midi, tpc, currentChordRootPc, preferFlat);
    }
  }

  const API = {
    VERSION: 'fb3.1',
    SIMPLE_DEGS,
    COMPOUND_DEGS,
    STARTER_VAMPS,
    solveVoicingFamily,
    computeChordMorph,
    computeGuideThreads,
    mountRibbon,
    mountChordXray,
    showDualRole,
    stopProg,
  };

  if (typeof window !== 'undefined') window.IVFbRibbon = API;
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
})();
