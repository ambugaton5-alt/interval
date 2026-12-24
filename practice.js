/* =====================================================================================================================
   Interval · Practice v3 (1 Dec 2026; canon dev/design/NAVIGATION.md, Practice; this file is its own source)
   Loaded by the Practice place when an exercise opens. The shell (blocks/16-module.js) owns the menu: PX3 (the
   thirteen exercises, their sections and level names), the redirects from old drill addresses, and the home. This file
   owns everything inside an exercise:
     - the page: back, section, title, the level ladder, the level's one line, how you answer, Today's bar, the foot
     - the round runner for the screen exercises (the old quick checks, generalised): choose, find a set, play a
       sequence, find one, against the clock
     - Arpeggios (practice next v1, 6 Dec 2026): one chord in one position, looped on the shared clock (Arp, below)
     - after a miss in an ear round: Hear both (yours beside the answer, from the same note) and Play it (find the
       note that decided it on the neck); Your set (the two or more answers you mix up) and the summary's offer of it
     - hosting the drills that live elsewhere: play.js (Chord changes, Strumming, Keep the time, Hear the rhythm,
       Call and answer) and
       lenses.js (Shape memory, Land on the chord), with their own heads hidden
     - Listen: answering by playing, through the tuner's pitch core (the browser refuses the microphone inside
       Claude's frame; the page says so once and stays on tap)
     - the record (interval.practice.v3) and Today
   Late scripts reach it through window.IVPR3(host) like play.js does through IVPX.
   ===================================================================================================================== */
(function initPracticeRoutines() {
  const FIFTHS = ['C', 'G', 'D', 'A', 'E', 'B', 'F#', 'Db', 'Ab', 'Eb', 'Bb', 'F'];
  const FIFTHS_LABEL = { 'F#': 'F♯', Db: 'D♭', Ab: 'A♭', Eb: 'E♭', Bb: 'B♭' };
  const VAR_STRINGS = ['Strings 1–2–3 (top set)', 'Strings 2–3–4 (middle set)', 'Strings 3–4–5 (warm set)', 'Strings 1–2 only (horizontal)', 'Single string end-to-end'];
  const VAR_RHYTHMS = ['Start every phrase on beat 2', 'Quarter notes + 2 beats of rest', 'Backbeat accents (2 & 4)', 'Call-and-answer: 2 bars play, 2 bars silent', 'Anticipate bar 1 on the "and" of 4'];
  const ROUTINES = {
    'interleaved-20': {
      id: 'interleaved-20',
      title: '20-Min Interleaved Daily Core',
      minutes: 20,
      source: 'Make It Stick interleaving · JustinGuitar modular blocks',
      why: 'Switch tasks every 4–6 minutes instead of grinding one scale for half an hour. Mixing retrieval builds retention that lasts until tomorrow.',
      steps: [
        { min: 4, title: 'Cross-string note landmarks', tool: 'Note Finder · Lv 3', cue: 'Find every copy of one pitch across all strings without counting from the nut.', href: '#/practice/find-note?level=3' },
        { min: 5, title: '5-fret triad voice leading', tool: 'Triad Chains · Lv 2', cue: 'Play a 4-chord loop inside one 4–5 fret window. Keep shared fingers down!', href: '#/practice/triads?level=2' },
        { min: 5, title: 'Backbeat 2 & 4 pocket', tool: 'Gap Click · Lv 2', cue: 'Let the click be the snare on 2 and 4 while you hold beat 1 steady.', href: '#/practice/keep-time?level=2' },
        { min: 6, title: 'Target the 3rd (no clock)', tool: 'Target the Chord · Wait Mode', cue: 'Zero timer pressure: hit the incoming 3rd and hear the band resolve underneath you.', href: '#/practice/land?level=3&wait=1' },
      ],
    },
    'fretscience-4drills': {
      id: 'fretscience-4drills',
      title: 'Fret Science 4-Drill Neck Internalization',
      minutes: 16,
      source: 'Keith Martin · 4 core memorization & geometry drills',
      why: 'Four focused passes anchor the neck around roots, triads, vertical 4ths/5ths, and diagonal octaves—no 5-box rote memorization.',
      steps: [
        { min: 4, title: 'Drill 1 · Single-note anchor + shape', tool: 'Note Finder · Lv 3', cue: 'Pick one note name, locate every copy, and picture the Stack or Rectangle attached to it.', href: '#/practice/find-note?level=3' },
        { min: 4, title: 'Drill 2 · Constrained triad voice leading', tool: 'Triad Chains · Lv 1', cue: 'Stay inside one hand window and predict which note holds still vs. moves 1–2 frets.', href: '#/practice/triads?level=1' },
        { min: 4, title: 'Drill 3 · Single-string steps & leaps', tool: 'Formula Builder · Lv 2', cue: 'Build the scale along one string so whole- and half-step gaps sit in your fingers.', href: '#/practice/build?level=2' },
        { min: 4, title: 'Drill 4 · Octave triangles', tool: 'Note Finder · Lv 5', cue: 'Jump an octave up from any root without looking at fret markers first.', href: '#/practice/find-note?level=5' },
      ],
    },
    'cappelletto-12day': {
      id: 'cappelletto-12day',
      title: '12-Day Cycle-of-Fifths Spiral Routine',
      minutes: 15,
      source: 'Robb Cappelletto spiral method · Fret Science',
      why: 'Advance one key clockwise around the Circle of Fifths each day. Twelve days covers every key without getting stuck in A minor forever.',
      cycleKeys: FIFTHS,
      steps: [
        { min: 3, title: 'Anchor today’s key', tool: 'Fifths Compass', cue: 'Check its relative minor and IV/V neighbours before touching a scale.', href: '#/fretboard/circle?key={KEY}' },
        { min: 4, title: 'Map Rectangle, Stack & warp', tool: 'Box Atlas', cue: 'Trace the home shape and its neighbour across the G–B major-third seam.', href: '#/fretboard/boxes?key={KEY}' },
        { min: 4, title: 'Rebuild the shape from memory', tool: 'Scale Shapes · Lv 2', cue: 'Look once, cover the dots, and rebuild around the root pegs.', href: '#/practice/shapes?level=2&key={KEY}' },
        { min: 4, title: 'Outline chord tones inside it', tool: 'Arpeggio Outlines · Lv 2', cue: 'Play maj7, 7, and m7 arpeggios in the same fret window.', href: '#/practice/arpeggios?level=2&key={KEY}' },
      ],
    },
    'aug-ear-modes': {
      id: 'aug-ear-modes',
      title: 'AUG Slide-Rule Modes & Functional Ear Lab',
      minutes: 15,
      source: 'Scotty West 4 Ways & 7-Step Ear Ladder · Max Benbassat Tonal Gravity · Tom Quayle Wait Mode',
      why: 'Think, hear, and speak every mode over one fixed tonic drone instead of counting relative starting frets. One flipped note flips the whole mood!',
      steps: [
        { min: 4, title: 'Find the Nucleus (1–5–8 + gravity)', tool: 'Tonal Gravity · Lv 1', cue: 'Lock onto the tonic (1) and hear 1–5–8 in your head before tapping or fretting your answer.', href: '#/practice/hear-degree?level=1' },
        { min: 4, title: 'Scrub brightness on one drone', tool: 'Mode Rule', cue: 'Hold one tonic drone, flip one note brighter or darker, and hear the shift before playing that degree on the neck.', href: '#/fretboard/modes' },
        { min: 3, title: 'Hear the 3rd & 7th quality', tool: 'Chord Ear · Lv 1', cue: 'Listen for 1–3–5 vs. 1–♭3–5 inside each strummed chord to lock major vs. minor colour.', href: '#/practice/hear-chords?level=1' },
        { min: 4, title: 'Speak it on the neck (no clock)', tool: 'Target the Chord · Wait Mode', cue: 'Turn ear into hands: play the target chord tone with zero timer pressure and hear the band resolve.', href: '#/practice/land?level=3&wait=1' },
      ],
    },
    'triad-changes-15': {
      id: 'triad-changes-15',
      title: '15-Min Triad Voice Leading & Changes',
      minutes: 15,
      source: 'Fret Science 5-fret triads · Pickup Music · Solo Wait Mode',
      why: 'Move between chords by 1–2 frets on three adjacent strings, then carry the progression after the chart fades away.',
      steps: [
        { min: 4, title: '3-string triad shapes', tool: 'Triad Chains · Lv 1', cue: 'Spot which voice holds steady and which voice steps by one or two frets.', href: '#/practice/triads?level=1' },
        { min: 4, title: 'Voice-led 4-chord loop', tool: 'Triad Chains · Lv 2', cue: 'Play all four chords inside four frets without jumping back to open position.', href: '#/practice/triads?level=2' },
        { min: 3, title: 'Common-tone thread', tool: 'Target the Chord · Lv 4', cue: 'Bridge two changing chords with the single shared note they have in common.', href: '#/practice/land?level=4' },
        { min: 4, title: 'Fade the chart away', tool: 'Fade & Carry · Lv 3', cue: 'Hold the exact bar changes after the chord boxes vanish.', href: '#/practice/fade-carry?level=3' },
      ],
    },
    'spaced-review-15': {
      id: 'spaced-review-15',
      title: '15-Min Spaced Retrieval & Scaffolding Fade',
      minutes: 15,
      source: 'SM-2 spaced repetition · Kahneman System 2 → System 1',
      why: 'Trade visual crutches for real recall. Every masked pass moves a concept from slow rule-lookup into automatic ear-led playing.',
      steps: [
        { min: 4, title: 'Clear due SM-2 reviews', tool: 'Stand · Today’s Set', cue: 'Start with the skills your scheduler flags as due before learning anything new.', href: '#/stand' },
        { min: 4, title: 'Chart-hidden memory pass', tool: 'Fade & Carry · Lv 3', cue: 'Track bar 1–4 with the chart masked so your ear carries the form.', href: '#/practice/fade-carry?level=3' },
        { min: 3, title: 'Zero-dot shape recall', tool: 'Scale Shapes · Lv 3', cue: 'Play the whole shape on a blank neck without peaking at guide dots.', href: '#/practice/shapes?level=3' },
        { min: 4, title: 'Ear-only call & answer', tool: 'Call & Answer · Lv 2', cue: 'Answer a two-note rhythmic motif by ear with no diagram on screen.', href: '#/practice/call-answer?level=2' },
      ],
    },
  };

  const STORE_KEY = 'interval.routines.v1';
  const dayKey = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
  function readState() {
    try {
      const raw = (typeof IntervalStore !== 'undefined' && IntervalStore.get) ? IntervalStore.get(STORE_KEY) : localStorage.getItem(STORE_KEY);
      const s = JSON.parse(raw || '{}') || {};
      return { day: s.day || dayKey(), done: s.done || {}, cycleIdx: Number.isInteger(s.cycleIdx) ? s.cycleIdx : 0, varIdx: Number.isInteger(s.varIdx) ? s.varIdx : 0 };
    } catch (e) { return { day: dayKey(), done: {}, cycleIdx: 0, varIdx: 0 }; }
  }
  function writeState(st) {
    try {
      const txt = JSON.stringify(st);
      if (typeof IntervalStore !== 'undefined' && IntervalStore.set) IntervalStore.set(STORE_KEY, txt);
      else localStorage.setItem(STORE_KEY, txt);
    } catch (e) {}
  }
  function currentDone(st) {
    if (st.day !== dayKey()) { st.day = dayKey(); st.done = {}; }
    return st.done;
  }
  function ensureCss() {
    if (typeof document === 'undefined' || document.getElementById('iv-rt-css')) return;
    const st = document.createElement('style');
    st.id = 'iv-rt-css';
    st.textContent = '@layer views { .iv .iv-rt-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 14px; } '
      + '.iv .iv-rt-card { display: grid; gap: 10px; padding: 16px; border-radius: 14px; border: 1px solid var(--iv-line); background: var(--iv-surface); box-shadow: 0 2px 0 var(--iv-rule); align-content: start; } '
      + '.iv .iv-rt-head { display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: 4px 12px; } '
      + '.iv .iv-rt-head h3 { margin: 0; font-size: var(--iv-t-h3); color: var(--iv-ink); } '
      + '.iv .iv-rt-meta { font-size: var(--iv-t-xs); color: var(--iv-ink-3); font-family: var(--fw-mono); } '
      + '.iv .iv-rt-why { margin: 0; font-size: var(--iv-t-s); line-height: 1.45; color: var(--iv-ink-2); } '
      + '.iv .iv-rt-list { list-style: none; margin: 0; padding: 0; display: grid; gap: 6px; } '
      + '.iv .iv-rt-step { display: grid; grid-template-columns: auto minmax(0, 1fr) auto; align-items: center; gap: 8px 10px; padding: 8px 10px; border-radius: 10px; border: 1px solid var(--iv-rule); background: var(--iv-paper); } '
      + '.iv .iv-rt-step.is-done { opacity: 0.72; } '
      + '.iv .iv-rt-check { width: 24px; height: 24px; border-radius: 6px; border: 1px solid var(--iv-line); background: var(--iv-surface); color: var(--iv-ink); display: inline-flex; align-items: center; justify-content: center; cursor: pointer; font-weight: 700; padding: 0; } '
      + '.iv .iv-rt-check.is-done { background: var(--iv-ink); color: var(--iv-paper); border-color: var(--iv-ink); } '
      + '.iv .iv-rt-body { min-width: 0; display: grid; gap: 1px; } '
      + '.iv .iv-rt-body strong { font-size: var(--iv-t-s); color: var(--iv-ink); } '
      + '.iv .iv-rt-body span { font-size: var(--iv-t-xs); color: var(--iv-ink-2); line-height: 1.35; } '
      + '.iv .iv-rt-bar { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px 12px; padding: 10px 12px; border-radius: 10px; border: 1px solid var(--iv-rule); background: var(--iv-paper); margin-bottom: 12px; } '
      + '.iv .iv-rt-cycle { display: inline-flex; align-items: center; gap: 6px; font-family: var(--fw-mono); font-size: var(--iv-t-xs); color: var(--iv-ink); } }';
    document.head.appendChild(st);
  }
  function comboOf(idx) {
    const k = FIFTHS[((idx % FIFTHS.length) + FIFTHS.length) % FIFTHS.length];
    const kl = FIFTHS_LABEL[k] || k;
    const s = VAR_STRINGS[((idx * 3 + 1) % VAR_STRINGS.length + VAR_STRINGS.length) % VAR_STRINGS.length];
    const r = VAR_RHYTHMS[((idx * 2 + 1) % VAR_RHYTHMS.length + VAR_RHYTHMS.length) % VAR_RHYTHMS.length];
    return `Today’s permutation: Key of ${kl} · ${s} · ${r}`;
  }
  function renderInto(host, h) {
    ensureCss();
    const { el, button } = h;
    const paint = () => {
      const st = readState();
      const done = currentDone(st);
      const comboBar = el('div', { class: 'iv-rt-bar' },
        el('span', { class: 'iv-note' }, comboOf(st.varIdx)),
        button({
          k: 'rt-shuffle',
          label: 'Shuffle constraint',
          icon: 'loop',
          kind: 'is-small',
          onClick: () => { st.varIdx = (st.varIdx + 1) % 60; writeState(st); paint(); },
        }));
      const grid = el('div', { class: 'iv-rt-grid', 'aria-label': 'Preset practice and review routines' },
        Object.values(ROUTINES).map((rt) => {
          const rDone = done[rt.id] || [];
          const cycleKey = rt.cycleKeys ? rt.cycleKeys[((st.cycleIdx % rt.cycleKeys.length) + rt.cycleKeys.length) % rt.cycleKeys.length] : null;
          const cycleLabel = cycleKey ? (FIFTHS_LABEL[cycleKey] || cycleKey) : null;
          const cycleRow = rt.cycleKeys ? el('div', { class: 'iv-rt-cycle' },
            button({ k: `rt-prev-${rt.id}`, label: '‹', kind: 'is-small is-quiet', title: 'Previous key in cycle', onClick: () => { st.cycleIdx = (st.cycleIdx + 11) % 12; writeState(st); paint(); } }),
            el('span', null, `Day ${(st.cycleIdx % 12) + 1}/12 · Key of ${cycleLabel}`),
            button({ k: `rt-next-${rt.id}`, label: '›', kind: 'is-small is-quiet', title: 'Next key in cycle', onClick: () => { st.cycleIdx = (st.cycleIdx + 1) % 12; writeState(st); paint(); } })) : null;
          return el('article', { class: 'iv-rt-card', 'data-k': `rt-card-${rt.id}` },
            el('div', { class: 'iv-rt-head' },
              el('h3', null, rt.title),
              el('span', { class: 'iv-rt-meta' }, `${rt.minutes} min · ${rDone.length}/${rt.steps.length} today`)),
            el('p', { class: 'iv-rt-meta' }, rt.source),
            el('p', { class: 'iv-rt-why' }, rt.why),
            cycleRow,
            el('ol', { class: 'iv-rt-list' },
              rt.steps.map((s, idx) => {
                const isDone = rDone.includes(idx);
                const href = cycleKey ? s.href.replace('{KEY}', encodeURIComponent(cycleKey)) : s.href;
                return el('li', { class: `iv-rt-step${isDone ? ' is-done' : ''}` },
                  el('button', {
                    type: 'button',
                    class: `iv-rt-check${isDone ? ' is-done' : ''}`,
                    'aria-label': isDone ? `Mark ${s.title} incomplete` : `Mark ${s.title} done`,
                    'aria-pressed': String(isDone),
                    onclick: () => {
                      const cur = readState();
                      const d = currentDone(cur);
                      const arr = Array.isArray(d[rt.id]) ? d[rt.id].slice() : [];
                      const at = arr.indexOf(idx);
                      if (at >= 0) arr.splice(at, 1); else arr.push(idx);
                      d[rt.id] = arr;
                      writeState(cur);
                      paint();
                    },
                  }, isDone ? '✓' : ''),
                  el('div', { class: 'iv-rt-body' },
                    el('strong', null, `${s.min} min · ${s.title}`),
                    el('span', null, `${s.tool} — ${s.cue}`)),
                  button({ k: `rt-go-${rt.id}-${idx}`, label: 'Open →', kind: 'is-small is-quiet', href }));
              })));
        }));
      host.replaceChildren(comboBar, grid);
    };
    paint();
  }
  window.IVPracticeRoutines = ROUTINES;
  window.IVPracticeRoutinesUI = { renderInto, comboOf, FIFTHS, FIFTHS_LABEL };
})();

window.IVPR3 = function (h) {
  'use strict';
  const { el: l, setChildren: be, button: W, segmented: Ne, icon: Be, neck: tt, scale: fe, tuningOf: Ut, describeContext: et, spell: F } = h;
  const { api, place, REG, B, Je, ivLens, ivLate, handoff: HO } = h;
  const mod = (a, n) => ((a % n) + n) % n;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const rnd = (seed) => { let e = seed >>> 0 || 1; return () => (e = (e * 1664525 + 1013904223) >>> 0) / 4294967296; };
  const pick = (r, a) => a[Math.floor(r() * a.length)];
  const shuffle = (r, a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const ord = (n) => `${n}${n === 1 ? 'st' : n === 2 ? 'nd' : n === 3 ? 'rd' : 'th'}`;
  const words = (n) => ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'][n] || String(n);
  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.dataset.motion === 'reduce';
  const feel = (k, v) => { try { window.IntervalFeel && window.IntervalFeel.haptic(k, v); } catch (e) {} };
  const say = (t) => { try { api.announce && api.announce(t); } catch (e) {} };
  const emit = (d) => { try { dispatchEvent(new CustomEvent('iv-practice-result', { detail: d })); } catch (e) {} };
  // practice next v1: the rules for Hear both, your own set and Arpeggios arrive with this file, not with the page
  // (the page's first load is held to a ceiling per place: dev/tests/budget_bytes)
  if (!document.getElementById('iv-pr3-css')) { const st = document.createElement('style'); st.id = 'iv-pr3-css'; st.textContent = '@layer views { .iv .iv-x3-both { display: grid; gap: 8px; margin: 10px 0 0; padding: 12px 14px; border-left: 3px solid var(--iv-ink); background: var(--iv-surface); border-radius: 0 10px 10px 0; } .iv .iv-x3-both .iv-note { margin: 0; } .iv .iv-x3-both .iv-row { gap: 8px; flex-wrap: wrap; } .iv .iv-x3-setrow { display: flex; flex-wrap: wrap; gap: 4px 14px; margin: 6px 0 0; } .iv .iv-x3-setpick { display: grid; gap: 10px; margin: 10px 0 0; padding: 12px 14px; border: 1px solid var(--iv-line); border-radius: 12px; background: var(--iv-surface); } .iv .iv-x3-setpick .iv-note { margin: 0; } .iv .iv-x3-chips { display: flex; flex-wrap: wrap; gap: 6px; } .iv .iv-x3-setpick .iv-row { gap: 8px; flex-wrap: wrap; } .iv .iv-x3-arp { display: grid; grid-template-columns: minmax(0, 1fr); gap: 12px; } .iv .iv-x3-arp > * { min-width: 0; } .iv .iv-x3-arpbar { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 14px; } .iv .iv-x3-arpbar > :last-child { margin-left: auto; min-width: 7.5em; } .iv .iv-x3-tempo { display: inline-flex; align-items: center; gap: 2px; } .iv .iv-x3-tempo .iv-num { min-width: 2.2em; text-align: center; font-size: var(--iv-t-l); } .iv .iv-x3-tempo small { color: var(--iv-ink-3); margin-right: 4px; } .iv .iv-x3-arpset { display: grid; grid-template-columns: auto minmax(0, 1fr); align-items: center; gap: 10px 14px; padding: 12px 14px; border: 1px solid var(--iv-line); border-radius: 12px; background: var(--iv-surface); } .iv .iv-x3-arpset .iv-kicker { margin: 0; } @media (max-width: 559px) { .iv .iv-x3-arpset { grid-template-columns: minmax(0, 1fr); gap: 6px; } .iv .iv-x3-arpset .iv-x3-chips, .iv .iv-x3-arpset .iv-seg { margin-bottom: 6px; } } .iv .iv-x3-arp .iv-pr-prompt { margin: 0; } .iv .iv-x3-cagkey { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 14px; margin: 0; color: var(--iv-ink-2); } .iv .iv-x3-cagkey .iv-seg { margin-left: auto; } .iv .iv-x3-cagfoot { display: flex; flex-wrap: wrap; align-items: flex-start; gap: 6px 18px; } .iv .iv-x3-cagfoot .iv-at-key { flex-direction: column; gap: 7px; padding-top: 14px; } .iv .iv-x3-cagcard { flex: none; display: flex; gap: 14px; } .iv .iv-x3-cagcard[hidden] { display: none; } .iv .iv-x3-cagkeys .iv-btn b { font-size: var(--iv-t-l); margin-right: 2px; } .iv .iv-x3-cagkeys .iv-btn { border-bottom: 3px solid var(--bx-x, var(--iv-line)); } .iv .iv-x3-cag-C { --bx-x: var(--bx-C); } .iv .iv-x3-cag-A { --bx-x: var(--bx-A); } .iv .iv-x3-cag-G { --bx-x: var(--bx-G); } .iv .iv-x3-cag-E { --bx-x: var(--bx-E); } .iv .iv-x3-cag-D { --bx-x: var(--bx-D); } .iv .iv-x3-cag-F { --bx-x: var(--bx-E); } '
    + '.iv .iv-x4-hub { display: grid; gap: 18px; padding-top: 4px; } '
    + '.iv .iv-x4-hero { display: grid; gap: 12px; padding: 16px 18px; border-radius: 14px; border: 1px solid var(--iv-line); background: var(--iv-surface); box-shadow: 0 2px 0 var(--iv-rule); } '
    + '.iv .iv-x4-hero-h { display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: 6px 14px; } '
    + '.iv .iv-x4-hero-h .iv-h { margin: 0; font-size: var(--iv-t-h2); } '
    + '.iv .iv-x4-hero .iv-note { margin: 0; max-width: 68ch; } '
    + '.iv .iv-x4-track { display: flex; flex-wrap: wrap; gap: 6px; } '
    + '.iv .iv-x4-stepbtn { min-width: 38px; min-height: 36px; padding: 0 10px; border-radius: 9px; border: 1px solid var(--iv-line); background: var(--iv-paper); color: var(--iv-ink); font: 600 var(--iv-t-s)/1 var(--fw-mono); cursor: pointer; display: inline-flex; align-items: center; justify-content: center; gap: 4px; } '
    + '.iv .iv-x4-stepbtn.is-done { background: var(--iv-ink); color: var(--iv-paper); border-color: var(--iv-ink); } '
    + '.iv .iv-x4-stepbtn.is-now { border-color: var(--iv-accent); box-shadow: inset 0 0 0 1.5px var(--iv-accent); } '
    + '.iv .iv-x4-stepbox { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px 16px; padding: 10px 12px; border-radius: 10px; background: var(--iv-paper); border: 1px solid var(--iv-rule); } '
    + '.iv .iv-x4-stepbox-t { display: grid; gap: 2px; min-width: 0; flex: 1 1 240px; } '
    + '.iv .iv-x4-stepbox-t strong { font-size: var(--iv-t-m); color: var(--iv-ink); } '
    + '.iv .iv-x4-stepbox-t span { font-size: var(--iv-t-s); color: var(--iv-ink-2); } '
    + '.iv .iv-x4-hub-list { list-style: none; margin: 0; padding: 0; } '
    + '.iv .iv-x4-cbanner { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px 14px; margin: 10px 0 0; padding: 8px 12px; border-radius: 10px; background: var(--iv-surface); border: 1px solid var(--iv-rule); border-left: 3px solid var(--iv-accent); font-size: var(--iv-t-s); } '
    + '.iv .iv-x4-cbanner-t { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 8px; color: var(--iv-ink-2); } '
    + '.iv .iv-x4-cbanner-t strong { color: var(--iv-ink); } '
    + '.iv .iv-fc-bars { display: grid; grid-template-columns: repeat(auto-fit, minmax(110px, 1fr)); gap: 10px; margin: 6px 0; } '
    + '.iv .iv-fc-bar { display: grid; place-items: center; gap: 4px; min-height: 78px; padding: 10px 12px; border-radius: 12px; border: 1px solid var(--iv-line); background: var(--iv-surface); text-align: center; transition: border-color .12s, background-color .12s; } '
    + '.iv .iv-fc-bar.is-now { border-color: var(--iv-accent); box-shadow: inset 0 0 0 2px var(--iv-accent); background: var(--iv-raised); } '
    + '.iv .iv-fc-bar b { font-size: var(--iv-t-h3); font-family: var(--iv-serif); color: var(--iv-ink); } '
    + '.iv .iv-fc-bar small { font-size: var(--iv-t-xs); color: var(--iv-ink-3); font-family: var(--fw-mono); } '
    + '.iv .iv-pk-slots { display: flex; gap: 8px; flex-wrap: wrap; margin: 4px 0; } '
    + '.iv .iv-pk-slot { min-width: 58px; padding: 8px 10px; border-radius: 10px; border: 1px solid var(--iv-line); background: var(--iv-surface); text-align: center; font-family: var(--fw-mono); } '
    + '.iv .iv-pk-slot.is-hit { border-color: var(--iv-ink); background: var(--iv-paper); font-weight: 700; } '
    + '.iv .iv-pk-slot.is-now { border-color: var(--iv-accent); box-shadow: inset 0 0 0 2px var(--iv-accent); } }';
  document.head.appendChild(st); }

  // ==================================================================================================== the record
  // interval.practice.v3 = { x: { [exercise]: { lv, at, L: { [level]: { n, last: [got, of], best, at } } } },
  //                          today: { d, q: [{ ex, lv, done }] }, listen: { on, lat } }
  // The shell's home reads the same key for its status lines (PX3 in 16-module.js), so keep the shape.
  const KEY = 'interval.practice.v3';
  let mem = (() => { try { const m = JSON.parse(IntervalStore.get(KEY) || '{}') || {}; m.x = m.x || {}; m.listen = m.listen || {}; m.courses = m.courses || {}; return m; } catch (e) { return { x: {}, listen: {}, courses: {} }; } })();
  if (mem.listen.on == null) mem.listen.on = false;
  const save = () => { try { IntervalStore.set(KEY, JSON.stringify(mem)); } catch (e) {} };
  if (!(mem.v >= 2)) {
    const r = mem.x.shapes;
    if (r) { const L = {}; Object.keys(r.L || {}).forEach((k) => { L[+k + 1] = r.L[k]; }); r.L = L; if (r.lv) r.lv++; }
    if (mem.today && mem.today.q) mem.today.q.forEach((b) => { if (b.ex === 'shapes' && b.lv) b.lv++; });
    mem.v = 2; save();
  }
  if (!(mem.v >= 3)) {
    const hd = mem.x['hear-degree'];
    if (hd) { const L = {}; Object.keys(hd.L || {}).forEach((k) => { L[+k + 1] = hd.L[k]; }); hd.L = L; if (hd.lv) hd.lv++; }
    if (mem.today && mem.today.q) mem.today.q.forEach((b) => { if (b.ex === 'hear-degree' && b.lv) b.lv++; });
    mem.v = 3; save();
  }

  // ==================================================================================================== Practice v4: 6 Guided Courses
  const COURSES = {
    geo: {
      id: 'geo', title: 'The Unmapped Neck → Instant Landmarks',
      why: 'Stop counting from the nut. Anchor natural landmarks, trace one string end to end, then jump across unisons and octaves anywhere.',
      steps: [
        { ex: 'find-note', lv: 1, title: 'Open & natural landmarks', cue: 'Name notes from open strings and fret-5/7/12 anchors.' },
        { ex: 'find-note', lv: 2, title: 'One string, end to end', cue: 'Find every copy of a note along a single string.' },
        { ex: 'find-note', lv: 3, title: 'Every copy across the neck', cue: 'Connect the same pitch class across all strings.' },
        { ex: 'find-note', lv: 4, title: 'Unison twins', cue: 'Play the identical pitch on an adjacent string.' },
        { ex: 'find-note', lv: 5, title: 'Octave triangles', cue: 'Jump an octave up from any fretted root without looking.' },
        { ex: 'build', lv: 1, title: 'Spell scales & triads', cue: 'Know which notes belong before your fingers move.' },
        { ex: 'build', lv: 2, title: 'Formula along one string', cue: 'Hear the whole- and half-step gaps physically under one finger.' },
        { ex: 'find-note', lv: 6, title: 'Instant recall against the clock', cue: 'Sixty seconds of reflexive note finding across the neck.' },
      ],
    },
    scales: {
      id: 'scales', title: 'Breaking Out of Box 1',
      why: 'Grow from a single memorised box to five connected shapes, chord skeletons inside every box, and smooth doorways up the neck.',
      steps: [
        { ex: 'shapes', lv: 1, title: 'Groove inside one box', cue: 'Play the home shape in steady time with the shared pulse.' },
        { ex: 'shapes', lv: 2, title: 'Rebuild the box from memory', cue: 'Study the shape, cover it, and reconstruct it around its roots.' },
        { ex: 'shapes', lv: 3, title: 'Recall with zero dots', cue: 'Play the complete box from memory on a blank neck.' },
        { ex: 'caged', lv: 1, title: 'Five movable chord frames', cue: 'Hear and pick the key’s tonic grip in five positions up the neck.' },
        { ex: 'caged', lv: 2, title: 'Hang every shape on its roots', cue: 'Identify which shape wraps around any root pair.' },
        { ex: 'caged', lv: 3, title: 'Grow the scale from the chord', cue: 'Layer chord tones → pentatonic → full 7-note scale in one grip.' },
        { ex: 'shapes', lv: 4, title: 'Step through the doorway', cue: 'Find the shared fret doorway into the neighbouring box.' },
        { ex: 'caged', lv: 4, title: 'Shared-tone pivots', cue: 'Tap the exact pivot tone two neighbouring shapes share.' },
        { ex: 'arpeggios', lv: 2, title: 'Arpeggio colour tones in box', cue: 'Outline maj7, 7, and m7 arpeggios without shifting position.' },
        { ex: 'shapes', lv: 5, title: 'Out and back across two boxes', cue: 'Ascend in one box, shift smoothly, and descend through the neighbour.' },
      ],
    },
    chords: {
      id: 'chords', title: 'Open Grips to Effortless Voice Leading',
      why: 'Clean up every open grip, unlock movable 3-string triads with common-tone voice leading, and internalise whole charts by ear.',
      steps: [
        { ex: 'changes', lv: 1, title: 'String-by-string grip check', cue: 'Pick each string cleanly so zero neighbours buzz or mute.' },
        { ex: 'changes', lv: 2, title: 'Anchor & guide fingers', cue: 'Spot the finger that stays planted between two chords.' },
        { ex: 'changes', lv: 3, title: 'One-minute clean switches', cue: 'Build effortless muscle memory before adding strict bar lines.' },
        { ex: 'triads', lv: 1, title: '3-String Triad Unlock', cue: 'Predict which voices stay and which move by one or two frets.' },
        { ex: 'triads', lv: 2, title: 'Voice-led triad chains in time', cue: 'Play a four-chord loop on three strings within four frets.' },
        { ex: 'triads', lv: 3, title: 'Common tones held, moving voices found', cue: 'Keep the shared finger down and find the moving voices around it.' },
        { ex: 'fade-carry', lv: 1, title: 'Play with the full chart', cue: 'Lock into the harmonic loop with bars and voicings visible.' },
        { ex: 'fade-carry', lv: 2, title: 'Chord names & numerals only', cue: 'Read the bar flow without diagram crutches.' },
        { ex: 'fade-carry', lv: 3, title: 'Chart hidden (memory pass)', cue: 'Keep your place through all bars with the chart masked.' },
        { ex: 'fade-carry', lv: 4, title: 'You carry the harmony', cue: 'Harmony drops out on pass two while you hold the changes.' },
      ],
    },
    rhythm: {
      id: 'rhythm', title: 'Internalizing the Pocket',
      why: 'Stop relying on every beat being spoon-fed. Feel 2 & 4 in your body, clean up right-hand picking sync, and survive four-bar gaps.',
      steps: [
        { ex: 'keep-time', lv: 1, title: 'Lock to the quarter-note pulse', cue: 'Bury the click until it vanishes under your strum.' },
        { ex: 'keep-time', lv: 2, title: 'Backbeat 2 & 4 pocket', cue: 'Let the click play 2 & 4 like a snare while you supply beat 1.' },
        { ex: 'strum', lv: 1, title: 'Down-up pendulum motor', cue: 'Keep your strumming wrist swinging steadily on eighths.' },
        { ex: 'strum', lv: 2, title: 'Ghost swings & Old Faithful', cue: 'Miss strings intentionally without breaking wrist momentum.' },
        { ex: 'picking', lv: 1, title: 'Clean alternate string crossing', cue: 'Cross adjacent strings without snagging the inside edge.' },
        { ex: 'picking', lv: 2, title: 'Two-hand synchronisation', cue: 'Land pick attack and fretting finger at the exact same instant.' },
        { ex: 'keep-time', lv: 3, title: 'One-bar silent gap', cue: 'Carry the groove across one bar of silence and land beat 1.' },
        { ex: 'picking', lv: 3, title: 'Forward & reverse gallop', cue: 'Contrast 8th+two-16ths against two-16ths+8th cleanly.' },
        { ex: 'keep-time', lv: 4, title: 'Two-bar silent gap', cue: 'Own the tempo internally across two full bars of silence.' },
      ],
    },
    ears: {
      id: 'ears', title: 'From Guessing to Hearing Home',
      why: 'Replace isolated interval guessing with Max Benbassat functional tonal gravity: hear every note by how it wants to resolve home to 1.',
      steps: [
        { ex: 'hear-degree', lv: 1, title: '1–2–3 tonal gravity', cue: 'After a cadence, feel 1 at rest, 2 pulling to 1, and 3 walking 3→2→1.' },
        { ex: 'hear-degree', lv: 2, title: 'Where is tonal home?', cue: 'Hear how the bass note re-colours the exact same melody.' },
        { ex: 'hear-degree', lv: 3, title: 'Tonic triad pillars (1, 3, 5)', cue: 'Distinguish home, the colour third, and the stable fifth.' },
        { ex: 'hear-chords', lv: 1, title: 'Major vs minor third colour', cue: 'Spot the bright vs dark third inside a single strummed triad.' },
        { ex: 'hear-interval', lv: 1, title: 'Four melodic landmarks', cue: 'Anchor m3, M3, P5, and octave from a shared starting pitch.' },
        { ex: 'play-back', lv: 1, title: 'Two-note echo on the neck', cue: 'Hear two notes and put them straight onto your strings.' },
        { ex: 'hear-rhythm', lv: 1, title: 'Quarter & eighth dictation', cue: 'Match a one-bar strummed rhythm to its written grid.' },
        { ex: 'hear-degree', lv: 4, title: 'Full diatonic gravity (4→3, 7→1)', cue: 'Recognise all seven scale degrees by their tendency home.' },
        { ex: 'hear-chords', lv: 3, title: 'Seventh chord personalities', cue: 'Tell maj7, dominant 7, and m7 apart by their top tension.' },
        { ex: 'hear-chords', lv: 5, title: 'Hear four-chord progressions', cue: 'Call out whole harmonic loops by Roman numeral.' },
      ],
    },
    improv: {
      id: 'improv', title: 'Playing the Changes Like a Musician',
      why: 'Stop running scales up and down over changes. Land chord tones on bar 1, phrase with rhythm first, and hold musical conversations.',
      steps: [
        { ex: 'land', lv: 1, title: 'Land a lit chord tone on beat 1', cue: 'Hear each chord arrive by hitting one of its tones on the change.' },
        { ex: 'call-answer', lv: 2, title: 'Two-note rhythmic answers', cue: 'Make rhythm do 80% of the talking before adding pitches.' },
        { ex: 'land', lv: 3, wait: true, title: 'Aim straight for the 3rd (Wait mode)', cue: 'No clock: play the 3rd on your instrument and hear the live backing chord resolve underneath.' },
        { ex: 'call-answer', lv: 3, title: 'Keep the rhythm, invent the melody', cue: 'Mirror the partner’s rhythmic motif with your own notes.' },
        { ex: 'land', lv: 4, title: 'Common-tone thread', cue: 'Find the note that bridges two chords without moving.' },
        { ex: 'arpeggios', lv: 5, title: 'Spot the deciding 7th by ear', cue: 'Hear whether the backing played maj7 or 7 and answer on the neck.' },
        { ex: 'land', lv: 2, title: 'Target changes on an unlit neck', cue: 'Navigate the progression from pure fretboard & ear memory.' },
        { ex: 'call-answer', lv: 4, title: 'Resolve every phrase to the root', cue: 'Trade four-bar solos and punctuate every cadence cleanly.' },
      ],
    },
  };
  function courseRec(aid) {
    mem.courses = mem.courses || {};
    const c = (mem.courses[aid] = mem.courses[aid] || { step: 1, done: [] });
    if (!Array.isArray(c.done)) c.done = [];
    return c;
  }
  function completeCourseStep(aid, stepNum, fromStandalone) {
    const C = COURSES[aid];
    if (!C) return;
    const rec = courseRec(aid), k = clamp(+stepNum || 1, 1, C.steps.length);
    if (!rec.done.includes(k)) rec.done.push(k);
    let nxt = k < C.steps.length ? k + 1 : k;
    for (let i = 1; i <= C.steps.length; i++) {
      const cand = ((k - 1 + i) % C.steps.length) + 1;
      if (!rec.done.includes(cand)) { nxt = cand; break; }
    }
    rec.step = nxt;
    const stp = C.steps[k - 1];
    if (stp && !fromStandalone) {
      const r = exRec(stp.ex), L = (r.L[stp.lv] = r.L[stp.lv] || { n: 0, last: null, best: null, at: 0 });
      if (!L.n) { L.n = 1; L.last = [1, 1]; L.best = 1; L.at = Date.now(); r.at = L.at; r.lv = Math.max(r.lv || 0, stp.lv); }
      try {
        if (typeof window !== 'undefined' && window.IVSRS && window.IVSRS.recordOutcome) {
          window.IVSRS.recordOutcome('practice:' + stp.ex, stp.lv, 1, { source: 'course', course: aid });
        }
      } catch (e) {}
    }
    save();
  }
  function courseHref(aid, stepNum) {
    const C = COURSES[aid], stp = C && C.steps[stepNum - 1];
    if (!stp) return `#/practice/area/${aid}`;
    return `#/practice/${stp.ex}?level=${stp.lv}&course=${aid}&step=${stepNum}${stp.wait ? '&wait=1' : ''}`;
  }

  // ==================================================================================================== No-Clock Wait Mode (Conv 08 · FB4)
  const WAIT_TOOLS = new Set(['find-note', 'triads', 'arpeggios', 'hear-degree', 'land']);
  function waitModeOn() {
    return !!(WAIT_TOOLS.has(S.id) && (mem.listen.wait || (S.q && S.q.wait === '1')));
  }
  function setWaitMode(v) {
    mem.listen.wait = !!v;
    if (S.q && !v && S.q.wait) delete S.q.wait;
    if (typeof window !== 'undefined') window.__ivWaitMode = !!v;
    save();
  }
  function fireWaitResolutionChord(targetMidi, explicitMidis) {
    let midis = Array.isArray(explicitMidis) && explicitMidis.length ? explicitMidis.slice() : null;
    if (!midis) {
      try {
        const ctx = api.context.get(), K = fe(ctx.tonic, ctx.scale);
        const root = 48 + mod(K.tonicPc, 12);
        const isMin = /minor|dorian|phrygian|aeolian|locrian/i.test(ctx.scale || '');
        midis = [root, root + (isMin ? 3 : 4), root + 7, root + 12];
        if (typeof targetMidi === 'number' && targetMidi > 0 && !midis.includes(targetMidi)) midis.push(targetMidi);
        midis.sort((a, b) => a - b);
      } catch (e) {
        midis = typeof targetMidi === 'number' && targetMidi > 0 ? [targetMidi - 12, targetMidi - 5, targetMidi] : [48, 52, 55, 60];
      }
    }
    try {
      if (typeof window !== 'undefined' && window.IntervalBand && typeof window.IntervalBand.strum === 'function') {
        if (window.IntervalBand.unlock) window.IntervalBand.unlock();
        if (window.IntervalBand.strum(midis, 0, { dur: 1.85, vel: 0.72 })) return midis;
      }
    } catch (e) {}
    try { api.audio.playScore([{ midis, at: 0, len: 1.8, vel: 0.7 }], { tempo: 90, owner: 'Practice', label: 'Wait resolution' }); } catch (e) {}
    return midis;
  }
  if (typeof window !== 'undefined') {
    window.__ivWaitMode = !!mem.listen.wait;
    window.IVWaitMode = { isOn: () => !!mem.listen.wait, set: setWaitMode, fireResolutionChord: fireWaitResolutionChord };
  }
  function activeCourseInfo() {
    const aid = S.q && S.q.course, stepNum = S.q && +S.q.step;
    const C = aid && COURSES[aid];
    if (!C || !stepNum || !C.steps[stepNum - 1]) return null;
    const sec = REG.secs.find((s) => s.id === aid);
    const cur = C.steps[stepNum - 1];
    const nextNum = stepNum < C.steps.length ? stepNum + 1 : null;
    const nextStep = nextNum ? C.steps[nextNum - 1] : null;
    return { aid, sec, C, stepNum, cur, nextNum, nextStep };
  }
  function courseNextCta() {
    const info = activeCourseInfo();
    if (!info) return null;
    if (info.nextStep) {
      return W({
        k: 'x3-course-next',
        label: `Next in ${info.sec ? info.sec.title : 'Course'}: ${info.nextStep.title}`,
        icon: 'next',
        kind: 'is-primary',
        href: courseHref(info.aid, info.nextNum),
      });
    }
    return W({
      k: 'x3-course-next',
      label: `Course complete · Back to ${info.sec ? info.sec.title : 'Area'}`,
      icon: 'check',
      kind: 'is-primary',
      href: `#/practice/area/${info.aid}`,
    });
  }
  function courseBanner() {
    const info = activeCourseInfo();
    if (!info) return null;
    return l('div', { class: 'iv-x4-cbanner', 'data-k': 'x3-course-banner' },
      l('div', { class: 'iv-x4-cbanner-t' },
        info.sec ? Be(info.sec.icon) : null,
        l('strong', null, `${info.C.title}`),
        l('span', null, `· Step ${info.stepNum} of ${info.C.steps.length}: ${info.cur.title}`)),
      l('div', { class: 'iv-row' },
        W({ k: 'x3-course-hub', label: 'All steps', kind: 'is-quiet is-small', href: `#/practice/area/${info.aid}` }),
        info.nextStep
          ? W({ k: 'x3-course-banner-next', label: `Step ${info.nextNum} →`, kind: 'is-small', onClick: () => { location.hash = courseHref(info.aid, info.nextNum).slice(1); } })
          : W({ k: 'x3-course-banner-done', label: 'Back to course', kind: 'is-quiet is-small', href: `#/practice/area/${info.aid}` })));
  }
  function openArea(view, aid, q = {}) {
    stopEngine(); Listen.stop();
    S.view = view; S.id = 'area:' + aid; S.q = Object.assign({}, q);
    view.classList.add('iv-x3');
    const sec = REG.secs.find((s) => s.id === aid) || REG.secs[0];
    const C = COURSES[sec.id];
    const rec = courseRec(sec.id);
    const doneSet = new Set(rec.done);
    let selStep = clamp(+q.step || rec.step || 1, 1, C.steps.length);
    const paint = () => {
      const stp = C.steps[selStep - 1], ex = REG.byId[stp.ex];
      const allDone = doneSet.size >= C.steps.length;
      const ctaLabel = allDone ? `Replay Step ${selStep}: ${stp.title}` : doneSet.size === 0 && selStep === 1 ? `Start Course: ${stp.title}` : `Continue Step ${selStep}: ${stp.title}`;
      const head = l('header', { class: 'iv-x3-head' },
        W({ k: 'pr-back', label: 'Practice', icon: 'back', kind: 'is-quiet is-small', href: '#/practice' }),
        l('div', { class: 'iv-x3-title' },
          l('span', { class: 'iv-kicker' }, `Skill Area · ${doneSet.size} of ${C.steps.length} steps complete`),
          l('h2', { class: 'iv-h' }, sec.title)),
        window.IVHost && window.IVHost.pinButton ? window.IVHost.pinButton() : null);
      const hero = l('section', { class: 'iv-x4-hero', 'data-k': `area-hero-${sec.id}`, 'aria-label': 'Guided Course' },
        l('div', { class: 'iv-x4-hero-h' },
          l('div', null, l('span', { class: 'iv-kicker' }, 'Guided Course'), l('h3', { class: 'iv-h' }, C.title)),
          l('span', { class: 'iv-kicker' }, `${doneSet.size} / ${C.steps.length} done`)),
        l('p', { class: 'iv-note' }, C.why),
        l('div', { class: 'iv-x4-track', role: 'group', 'aria-label': 'Course steps' },
          C.steps.map((s, idx) => {
            const n = idx + 1, isDone = doneSet.has(n), isNow = n === selStep;
            return l('button', {
              type: 'button',
              class: `iv-x4-stepbtn${isDone ? ' is-done' : ''}${isNow ? ' is-now' : ''}`,
              'aria-pressed': String(isNow),
              'data-k': `course-step-${n}`,
              title: `Step ${n}: ${s.title}`,
              onclick: () => { selStep = n; paint(); },
            }, isDone ? `✓ ${n}` : String(n));
          })),
        l('div', { class: 'iv-x4-stepbox' },
          l('div', { class: 'iv-x4-stepbox-t' },
            l('strong', null, `Step ${selStep}: ${stp.title}`),
            l('span', null, `${stp.cue}${ex ? ` · ${ex.title} (Level ${stp.lv})` : ''}`)),
          W({ k: 'course-start', label: ctaLabel, icon: 'play', kind: 'is-primary', href: courseHref(sec.id, selStep) })));
      const exs = REG.list.filter((x) => x.sec === sec.id);
      const toolRows = l('section', { class: 'iv-pr-sec', 'aria-label': `${sec.title} tools` },
        l('header', { class: 'iv-pr-sec-head' }, l('h3', { class: 'iv-h' }, 'Tools in this area'), l('p', { class: 'iv-note' }, 'Every tool and level is unlocked — jump straight to any skill.')),
        l('ul', { class: 'iv-x4-hub-list' }, exs.map((x) => {
          const r = exRec(x.id), L = r.lv ? (r.L || {})[r.lv] : null;
          const line = !r.lv ? `${x.lv.length} levels · starts at ${x.lv[0]}` : `Level ${r.lv} of ${x.lv.length} · ${x.lv[r.lv - 1]}${L && L.last ? ` · last time ${L.last[0]} of ${L.last[1]}` : ''}`;
          return place.prRow(`#/practice/${x.id}`, `hub-${x.id}`, x.icon, x.title, x.purpose, line);
        })));
      const comps = [];
      (sec.bridges || []).forEach(([bl, bh]) => comps.push(W({ k: `hub-br-${bl.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`, label: bl, icon: 'arrow', kind: 'is-quiet is-small', href: `${bh}${bh.includes('?') ? '&' : '?'}from=practice` })));
      exs.forEach((x) => {
        const rd = x.read && api.content && api.content.readings && api.content.readings.find((r) => r.id === x.read);
        if (rd && !comps.some((c) => c.getAttribute && c.getAttribute('href') === `#/library/${rd.id}`)) {
          comps.push(W({ k: `hub-rd-${rd.id}`, label: `Read: ${rd.title}`, kind: 'is-quiet is-small', href: `#/library/${rd.id}` }));
        }
      });
      const compSec = comps.length ? l('div', { class: 'iv-row', style: 'flex-wrap:wrap;gap:8px' }, l('span', { class: 'iv-kicker', style: 'margin-right:4px' }, 'Companions'), ...comps) : null;
      const remedy = typeof window !== 'undefined' && window.ivRenderRemediationRow
        ? window.ivRenderRemediationRow({ k: `area-remedy-${sec.id}`, area: sec.id, onUpdate: () => S.id === 'area:' + aid && paint() })
        : null;
      be(view, l('div', { class: 'iv-x4-hub' }, head, remedy, hero, toolRows, compSec));
    };
    paint();
    const m = document.getElementById('iv-main'); if (m) m.scrollTop = 0;
    return true;
  }
  const exRec = (id) => (mem.x[id] = mem.x[id] || { lv: 0, at: 0, L: {} });
  const ratio = (L) => (L && L.last && L.last[1] ? L.last[0] / L.last[1] : null);
  /** The level to open by default: the last one played, or the next once it went well (85% or better). */
  function suggested(id) {
    const ex = REG.byId[id], r = exRec(id);
    let lv = r.lv || 1;
    const L = r.L[lv];
    if (L && ratio(L) >= 0.85 && lv < ex.lv.length && LV[id][lv] && !LV[id][lv].solo) lv++;
    return clamp(lv, 1, ex.lv.length);
  }
  function record(id, lv, got, of, extra = {}) {
    const r = exRec(id), L = (r.L[lv] = r.L[lv] || { n: 0, last: null, best: null, at: 0 });
    L.n++; L.at = Date.now(); r.at = L.at; r.lv = lv;
    const hasCount = typeof of === 'number' && of > 0;
    const zeroAttempt = of === 0;
    if (hasCount) L.last = [got, of];
    if (extra.best != null) L.best = Math.max(L.best == null ? -Infinity : L.best, extra.best);
    else if (hasCount) L.best = Math.max(L.best == null ? 0 : L.best, got / of);
    // A03: never manufacture 100% accuracy on 0/0 (interrupted/empty) attempts; unify pass threshold with IVSRS.PASS_RATIO (0.75)
    const passThreshold = (typeof window !== 'undefined' && window.IVSRS && window.IVSRS.PASS_RATIO) || 0.75;
    const sc = hasCount ? Math.max(0, Math.min(1, got / of)) : null;
    const isSoloSelfDone = of == null && !zeroAttempt;
    const passed = hasCount ? sc >= passThreshold : isSoloSelfDone;
    try {
      if (typeof window !== 'undefined' && window.IVSRS && window.IVSRS.recordOutcome) {
        if (hasCount) {
          window.IVSRS.recordOutcome('practice:' + id, lv, sc, {
            source: S.q && S.q.course ? 'course' : 'practice',
            of,
            kind: extra.kind || 'verified',
            attemptId: extra.attemptId || null,
          });
        } else if (isSoloSelfDone) {
          window.IVSRS.recordOutcome('practice:' + id, lv, null, {
            source: S.q && S.q.course ? 'course' : 'practice',
            kind: 'opened',
          });
        }
      }
      if (S.q && S.q.from && /^library\/([A-Za-z0-9_.-]+)$/.test(S.q.from) && hasCount && sc >= passThreshold && typeof window !== 'undefined' && window.IVSRS && window.IVSRS.recordReadingCheck) {
        window.IVSRS.recordReadingCheck(S.q.from.slice(8), true);
      }
    } catch (e) {}
    if (S.q && S.q.course && S.q.step && passed) completeCourseStep(S.q.course, +S.q.step, true);
    if (passed) {
      for (const aid of Object.keys(COURSES)) {
        const C = COURSES[aid];
        C.steps.forEach((stp, idx) => {
          if (stp.ex === id && stp.lv === lv) completeCourseStep(aid, idx + 1, true);
        });
      }
    }
    save();
    if (passed) todayDone(id, lv);
    S.view && S.id === id && paintToday();
    try { window.IVStand && window.IVStand.checkpoint && window.IVStand.checkpoint(); } catch (e) {}
  }
  // Stand v2 (Slice S2): lightweight post-round "Anything for next time?" cue, never shown on arrival
  function cueSlot(ex) {
    const slot = l('div', { class: 'iv-pr-cueslot' });
    const mount = (ST) => {
      if (!slot.isConnected || !ST || !ST.cuePrompt) return;
      slot.replaceChildren(ST.cuePrompt({ href: hrefOf(S.id, S.lv), title: ex ? ex.title : S.id }));
    };
    if (window.IVStand && window.IVStand.cuePrompt) mount(window.IVStand);
    else if (window.ivStandLoad) window.ivStandLoad().then(mount, () => {});
    return slot;
  }

  // ==================================================================================================== Today
  // Three blocks a day: one for the hands and neck, one for the ears or time, one that ends on music. Each block
  // is one round of an exercise at its suggested level. Due first (not played for a while, or last time went badly),
  // then whatever has been played least.
  const TODAY_A = ['find-note', 'build', 'shapes', 'arpeggios', 'caged', 'changes', 'triads', 'fade-carry'];
  const TODAY_B = ['hear-degree', 'hear-interval', 'hear-chords', 'play-back', 'strum', 'keep-time', 'picking', 'hear-rhythm'];
  const TODAY_C = ['land', 'call-answer'];
  const dayKey = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
  // B3 (F-081) + Conv 08 Unified SRS (F-013): delegate to shared IVSRS scheduler when available
  function need(id) {
    const lv = suggested(id), r = exRec(id);
    if (typeof window !== 'undefined' && window.IVSRS && window.IVSRS.needScore) {
      return window.IVSRS.needScore(id, lv, r);
    }
    const L = r.L[lv], sc = L ? ratio(L) : null;
    const age = r.at ? Math.min((Date.now() - r.at) / 864e5, 7) : 4.5;
    const miss = sc != null ? (1 - sc) * 8 : 2.5;
    return age + miss;
  }
  function needReason(id, isMusic) {
    if (isMusic) return 'Musical finish';
    const lv = suggested(id), r = exRec(id);
    if (typeof window !== 'undefined' && window.IVSRS && window.IVSRS.needReason) {
      return window.IVSRS.needReason(id, lv, r, false);
    }
    const L = r.L[lv], sc = L ? ratio(L) : null;
    if (!r.at) return 'Not tried yet';
    if (sc != null && sc < 0.75) return 'Weakest recent score (' + Math.round(sc * 100) + '%)';
    const days = Math.floor((Date.now() - r.at) / 864e5);
    return days >= 2 ? 'Due · ' + days + ' days since last' : 'Next up in rotation';
  }
  function buildToday() {
    const best = (ids) => ids.slice().sort((a, b) => need(b) - need(a))[0];
    const d = new Date().getDate();
    const picks = [best(TODAY_A), best(TODAY_B), TODAY_C[d % 2]];
    return { d: dayKey(), q: picks.map((ex, i) => ({ ex, lv: suggested(ex), done: false, why: needReason(ex, i === 2) })) };
  }
  function todayPreview() {
    if (mem.today && mem.today.d === dayKey() && mem.today.q.every((b) => REG.byId[b.ex])) return mem.today;
    return buildToday();
  }
  function todayPlan(fresh) {
    // a plan saved before an exercise was retired (Echo, 1 Dec 2026) is made again
    if (!fresh && mem.today && mem.today.d === dayKey() && mem.today.q.every((b) => REG.byId[b.ex])) return mem.today;
    mem.today = buildToday();
    save();
    return mem.today;
  }
  function todayDone(id, lv) {
    const T = mem.today;
    if (!T || T.d !== dayKey() || !S.today) return;
    const b = T.q.find((x) => x.ex === id && !x.done);
    if (b) { b.done = true; b.lv = lv; save(); }
  }
  const todayNext = () => { const T = mem.today; return T && T.d === dayKey() ? T.q.find((x) => !x.done) || null : null; };
  const hrefOf = (ex, lv, extra = '') => `#/practice/${ex}?level=${lv}${extra}`;
  function openToday() {
    const T = todayPlan(false), n = T.q.find((x) => !x.done) || T.q[0];
    location.replace(hrefOf(n.ex, n.lv, '&today=1'));
  }

  // ==================================================================================================== Listen
  // Answering by playing. The tuner's core (tuner.js) finds the pitch; this finds the onsets, waits out the
  // pluck's sharp attack, and reports one note per onset (or a new steady pitch without one, for slurs).
  // Times are on the audio clock of the context it listens on, less the measured input delay.
  const Listen = (() => {
    const L = { state: 'off', subs: new Set(), heard: null, note: '' };
    let A = null, timer = 0, gen = 0, core = null, plan = null, raw = null, ob = null, floorDb = -70, lastOn = -1, pend = null, lastNote = null, stable = [], prevE = null;
    const inFrame = () => { try { return window.self !== window.top; } catch (e) { return true; } };
    const set = (s, note = '') => { L.state = s; L.note = note; L.subs.forEach((f) => { try { f({ type: 'state', state: s }); } catch (e) {} }); };
    const out = (ev) => L.subs.forEach((f) => { try { f(ev); } catch (e) {} });
    function blocked() {
      try { if (document.featurePolicy && document.featurePolicy.allowsFeature && !document.featurePolicy.allowsFeature('microphone')) return true; } catch (e) {}
      return false;
    }
    async function start() {
      if (L.state === 'live' || L.state === 'starting') return L.state;
      if (blocked()) return (set('blocked'), 'blocked');
      const md = navigator.mediaDevices;
      if (!md || !md.getUserMedia) return (set('unsupported'), 'unsupported');
      const my = ++gen;
      set('starting');
      try { await ivLate('tuner.js', () => !!window.IntervalTunerCore); } catch (e) { return my !== gen ? L.state : (set('error'), 'error'); }
      if (my !== gen) return L.state;
      core = window.IntervalTunerCore;
      let stream;
      try { stream = await md.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } }); }
      catch (e) { if (my !== gen) return L.state; set(e.name === 'NotAllowedError' || e.name === 'SecurityError' ? (inFrame() ? 'blocked' : 'denied') : e.name === 'NotFoundError' ? 'nomic' : 'error'); return L.state; }
      if (my !== gen) { try { stream.getTracks().forEach((t) => t.stop()); } catch (e) {} return L.state; }
      let ctx = null;
      try { window.IntervalBand && window.IntervalBand.unlock(); ctx = window.IntervalBand && window.IntervalBand.transport && window.IntervalBand.transport.ctx; } catch (e) {}
      if (!ctx) { const K = window.AudioContext || window.webkitAudioContext; ctx = window.IntervalQuality ? window.IntervalQuality.newContext(K) : new K({ latencyHint: 'interactive' }); }
      try { if (ctx.state !== 'running') await ctx.resume(); } catch (e) {}
      if (my !== gen) { try { stream.getTracks().forEach((t) => t.stop()); } catch (e) {} return L.state; }
      const src = ctx.createMediaStreamSource(stream);
      const I = Ut(api.context.get());
      plan = core.plan(I.tuning.concat(I.tuning.map((m) => m + 12)), { mode: 'chromatic', sr: ctx.sampleRate });
      const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = Math.max(15, plan.fmin * 0.5);
      const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = plan.lp;
      const an = ctx.createAnalyser(); an.fftSize = Math.min(32768, plan.raw); an.smoothingTimeConstant = 0;
      const on = ctx.createAnalyser(); on.fftSize = 1024; on.smoothingTimeConstant = 0;
      src.connect(hp).connect(lp).connect(an); src.connect(on);
      raw = new Float32Array(an.fftSize); ob = new Float32Array(on.fftSize);
      A = { ctx, stream, src, an, on, nodes: [hp, lp, an, on] };
      floorDb = -70; lastOn = -1; pend = null; lastNote = null; stable = []; prevE = null;
      timer = setInterval(tick, 10);
      set('live');
      return 'live';
    }
    function stop() {
      gen++;
      clearInterval(timer); timer = 0;
      if (A) { try { A.stream.getTracks().forEach((t) => t.stop()); } catch (e) {} try { A.src.disconnect(); A.nodes.forEach((n) => n.disconnect()); } catch (e) {} }
      A = null;
      L.state !== 'off' && set('off');
    }
    // onsets: energy in 128-sample hops over the last 1024 samples; a jump of 9 dB over the hop before and 14 dB
    // over the floor is an onset, timed to its hop. Repeats inside 70 ms are the same pluck.
    function onsets(now) {
      A.on.getFloatTimeDomainData(ob);
      const hop = 128, n = ob.length / hop, sr = A.ctx.sampleRate, E = [];
      for (let k = 0; k < n; k++) { let s = 0; for (let i = k * hop; i < (k + 1) * hop; i++) s += ob[i] * ob[i]; E.push(10 * Math.log10(s / hop + 1e-12)); }
      for (let k = 1; k < n; k++) {
        const t = now - (ob.length - k * hop) / sr;
        if (t <= lastOn + 0.07) continue;
        if (E[k] - E[k - 1] > 9 && E[k] > floorDb + 14 && E[k] > -55) {
          lastOn = t; pend = { t, at: now }; stable = [];
          out({ type: 'onset', t: t - (mem.listen.lat || 0), db: E[k] });
        }
      }
      const q = E.slice().sort((a, b) => a - b)[2];
      floorDb += (Math.min(q, floorDb + 20) - floorDb) * (q < floorDb ? 0.2 : 0.004);
    }
    function tick() {
      if (!A) return;
      const now = A.ctx.currentTime;
      onsets(now);
      if (prevE && now - prevE < 0.02) return;
      prevE = now;
      A.an.getFloatTimeDomainData(raw);
      const a = core.analyze(raw, plan);
      const voiced = a.est && a.est.conf > 0.85 && a.rmsDb > floorDb + 10;
      if (!voiced) { stable = []; return; }
      const mf = core.midiFloat(a.est.f), m = Math.round(mf);
      if (Math.abs(mf - m) > 0.4) return;
      stable.push(m); if (stable.length > 3) stable.shift();
      const steady = stable.length >= 2 && stable.every((x) => x === m);
      if (!steady) return;
      if (pend && now - pend.t >= 0.06) { emit(m, pend.t, mf); pend = null; return; }
      // a slur: a new steady pitch with no pluck
      if (!pend && lastNote && lastNote.m !== m && stable.length >= 3) emit(m, now - 0.04, mf);
    }
    function emit(m, t, mf) {
      lastNote = { m, t };
      L.heard = m;
      out({ type: 'note', midi: m, mf, t: t - (mem.listen.lat || 0) });
    }
    L.start = start; L.stop = stop; L.on = (f) => (L.subs.add(f), () => L.subs.delete(f));
    L.now = () => (A ? A.ctx.currentTime : 0);
    return L;
  })();
  window.IVListen = Listen;
  const LISTEN_SAY = {
    blocked: 'The microphone isn’t available inside Claude: the browser keeps it from apps in a frame. On its own page, Interval can listen. Tap your answers here.',
    denied: 'The microphone was refused. Allow it for this page in the browser’s settings, then try Play again.',
    nomic: 'No microphone found.',
    unsupported: 'This browser can’t listen.',
    error: 'The microphone didn’t start. Try again, or tap your answers.',
  };

  // ==================================================================================================== levels
  // Each level names its engine: qc (a round here), px (play.js), lens (lenses.js). `ear: true` means the answer
  // can be played. `d` is the one line under the ladder.
  const QL = 8;
  const LV = {
    'find-note': [
      { d: 'A natural note is marked at a landmark fret on one of the two lowest strings. Name it.', qc: 'name', o: { low: true, nat: true }, ear: true },
      { d: 'Find every place one natural note lives on a single string, through its first octave.', qc: 'all', o: { one: true, nat: true }, ear: true },
      { d: 'Find every place one note lives, every string, nut to fret 12.', qc: 'all', ear: true },
      { d: 'A note is marked. Find exactly the same pitch on another string.', qc: 'unison', ear: true },
      { d: 'A note is marked. Find the octave above it, on a higher string.', qc: 'octave', ear: true },
      { d: 'One minute. A note and a string: find it, then the next. Beat your best.', qc: 'clock', ear: true, solo: true },
    ],
    build: [
      { d: 'Choose the notes that belong. No neck, no counting on fingers.', qc: 'spell' },
      { d: 'Up one string from the root to the octave, in order.', qc: 'line', ear: true },
      { d: 'Up through one position, from its lowest root. Only the root is shown.', qc: 'pos', ear: true },
      { d: 'Start on the marked note, go to the top of the position, then come back to it.', qc: 'posrand', ear: true },
      { d: 'Every place one degree of the key lives, nut to fret 12.', qc: 'degall', ear: true },
      { d: 'From a root on string 5 or 4: up the position and back, with nothing shown.', qc: 'anywhere', ear: true },
    ],
    shapes: [
      // practice next v1, phase 1 (6 Dec 2026): Play along, the box at your tempo (lenses: atAlong). The levels after it
      // moved up one; records, links and readings moved with them (mem.v 2, below; CHANGELOG).
      { d: 'One of the Neck’s boxes at your tempo: each note ringed on its beat, up and back, in sequences, or up the neck a box at a time. Nothing is graded.', al: true },
      { d: 'Rebuild each scale shape from memory, a few at a time. Shapes you know come back less often.', lens: 'lens.atlas' },
      { d: 'Play the hand position up from memory. Only the start is shown; your taps are checked in order.', lens: 'lens.E05', q: { support: 2 } },
      { d: 'Find the note two neighbouring shapes share: the doorway between them.', lens: 'lens.E06', q: { support: 2 } },
      { d: 'Go out into the next shape to a target, and come home a different way. Roots and the target are shown.', lens: 'lens.E07', q: { support: 1 } },
      { d: 'Out and back again, with nothing shown but the start.', lens: 'lens.E07', q: { support: 2, vary: 1 } },
      { d: 'The same journey transposed up a fourth into another key and position.', lens: 'lens.E07', q: { support: 2, setup: 'shift:5' } },
    ],
    // practice next v1 (6 Dec 2026): each level takes help away; the chord, its pair and the tempo are settings (Arp)
    arpeggios: [
      { d: 'Two passes play while each note lights on its beat, then it’s your turn to play along. Nothing is graded.', arp: 'hear' },
      { d: 'Every note is shown and ringed on its beat. Play the loop four times; each clean pass counts.', arp: 'route', ear: true, ans: ['You judge', 'Listen'] },
      { d: 'Only the roots are shown. Before each pass, name the note that decides the chord.', arp: 'marks', ear: true, ans: ['Tap', 'Listen'] },
      { d: 'Only the first note is shown, and each pass starts at the top. The chord changes between passes.', arp: 'memory', ear: true },
      { d: 'One of the pair sounds, unnamed. Your arpeggio is the answer: play the note that decides it.', arp: 'ear', ear: true },
      { d: 'The pair somewhere new: another position, then another key. Only the root is shown.', arp: 'carry', ear: true },
    ],
    triads: [
      { d: 'Before each change, say which strings move. Then hear it: a held note is a finger that stays.', tri: 'predict' },
      { d: 'Every grip shown, the due note ringed. Pick each chord low to high, one bar a chord: one pass to hear, two of yours.', tri: 'route', ear: true, ans: ['You judge', 'Listen'] },
      { d: 'Only the notes that stay are shown. Find the ones that move.', tri: 'held', ear: true },
      { d: 'Chord names only: each grip from memory.', tri: 'memory', ear: true },
      { d: 'A loop you haven’t played, on the same strings, names only.', tri: 'loop', ear: true },
      { d: 'The first loop on the next string set, names only.', tri: 'strings', ear: true },
    ],
    // practice next v1, phase 2 (6 Dec 2026): CAGED connections (Cag)
    caged: [
      { d: 'The key’s chord in all five shapes, up the neck in order. Strum each, then pick it low to high. The map on the neck shows where you are.', cag: 'map', ear: true, ans: ['You judge', 'Listen'] },
      { d: 'Only the roots are lit. Name the shape that hangs on them.', cag: 'roots' },
      { d: 'In one shape: the grip, then its chord tones, then the pentatonic, then the whole scale, each with the click.', cag: 'grow' },
      { d: 'Two neighbouring shapes. Tap a note they share: the door between them.', cag: 'join' },
      { d: 'Any chord, any key: a grip appears. Name its shape.', cag: 'name' },
      { d: 'A four-chord loop without leaving four frets: name the shape for each chord, then play the loop with the click.', cag: 'area' },
    ],
    changes: [
      { d: 'Fret the first chord and pick it one string at a time. Every string should ring as its note.', px: 'play.changes', q: { mode: 'grip' }, ear: true },
      { d: 'See which fingers stay, which slide and which lift before you change.', px: 'play.changes', q: { mode: 'prep' } },
      { d: 'Change back and forth for a minute and count the clean changes. Beat your best.', px: 'play.changes', q: { mode: 'omc' } },
      { d: 'Strum along to a pulse. The tempo rises when the changes are clean.', px: 'play.changes', q: { mode: 'pulse' } },
      { d: 'A loop of four chords from your key, strummed along.', px: 'play.changes', q: { mode: 'pulse', loop: 1 } },
      { d: 'The loop again, with the next chord hidden: you remember it.', px: 'play.changes', q: { mode: 'pulse', loop: 1, hide: 1 } },
    ],
    'from-memory': [
      { d: 'Four notes light up in order. Look, then play them back with nothing shown.', qc: 'memory', o: { n: 4, look: 4000 }, ear: true },
      { d: 'Six notes.', qc: 'memory', o: { n: 6, look: 5000 }, ear: true },
      { d: 'Eight notes.', qc: 'memory', o: { n: 8, look: 6000 }, ear: true },
      { d: 'Eight notes, and a short look.', qc: 'memory', o: { n: 8, look: 2500 }, ear: true },
      { d: 'Eight notes that cross into the next position.', qc: 'memory', o: { n: 8, look: 6000, wide: true }, ear: true },
    ],
    // practice fixes v1 (1 Dec 2026): time is played on the guitar and judged by the player, or heard and picked.
    // Echo (tap a bar back on the screen) is retired; its old addresses land on Strumming.
    strum: [
      { d: 'Quarters, then eighths: down on the beat, up between. Four bars with the band strumming, four on your own over the drums.', px: 'play.strum', q: { level: 0 } },
      { d: 'Old faithful and its cousins: the hand keeps swinging and misses the strings on purpose.', px: 'play.strum', q: { level: 1 } },
      { d: 'Pushes: the next chord lands on the “and” before the beat, and the beat itself is left ringing.', px: 'play.strum', q: { level: 2 } },
      { d: 'Sixteenths: four swings a beat, from the wrist.', px: 'play.strum', q: { level: 3 } },
      { d: 'The shuffle: long-short eighths, the blues’ walking pace.', px: 'play.strum', q: { level: 4 } },
      { d: 'Gears: one, two, three, then four strums a beat, a bar each, round and round.', px: 'play.strum', q: { level: 5 } },
      { d: 'Ukulele strokes: Island chunk, Formby split, triplet fan, and T-I-M-A fingerpicking.', px: 'play.strum', q: { level: 6 } },
    ],
    'keep-time': [
      { d: 'Strum on every beat with the click for eight bars. When you’re right on it, the click disappears.', px: 'play.time', q: { level: 0 }, ear: true, ans: ['You judge', 'Listen'] },
      { d: 'The click plays only 2 and 4. You strum all four.', px: 'play.time', q: { level: 1 }, ear: true, ans: ['You judge', 'Listen'] },
      { d: 'Three bars of click, one of silence. Keep strumming; when it comes back, say where you were.', px: 'play.time', q: { level: 2 }, ear: true, ans: ['You judge', 'Listen'] },
      { d: 'Two bars on, two silent.', px: 'play.time', q: { level: 3 }, ear: true, ans: ['You judge', 'Listen'] },
      { d: 'Four bars on, four silent.', px: 'play.time', q: { level: 4 }, ear: true, ans: ['You judge', 'Listen'] },
      { d: 'Four bars on, eight silent.', px: 'play.time', q: { level: 5 }, ear: true, ans: ['You judge', 'Listen'] },
    ],
    'hear-rhythm': [
      { d: 'A bar is strummed after a bar of clicks. Pick it from three: quarters and eighths.', px: 'play.hear', q: { level: 0 } },
      { d: 'Now with rests: beats with no strum, and strums only on the “and”.', px: 'play.hear', q: { level: 1 } },
      { d: 'Sixteenths: “1 e & a” and the shapes inside it.', px: 'play.hear', q: { level: 2 } },
      { d: 'Off the beat: strums that land between beats and leave the beat empty.', px: 'play.hear', q: { level: 3 } },
      { d: 'Triplets: three to a beat, and the long-short shuffle inside them.', px: 'play.hear', q: { level: 4 } },
      { d: 'Two bars at once, everything so far.', px: 'play.hear', q: { level: 5 } },
    ],
    'fade-carry': [
      { d: 'Two passes with the full chord chart and backing harmony. Lock into the bar form and changes.', fc: 'full' },
      { d: 'Voicing hints hide; clean chord symbols or Roman numerals guide the loop.', fc: 'names' },
      { d: 'After bar 1, the chart masks itself. Keep your place from harmonic memory (or tap Peek if lost).', fc: 'hidden' },
      { d: 'Pass 1 plays full harmony; on Pass 2 the chords fade out while bass and pulse stay — you carry the progression.', fc: 'carry' },
    ],
    picking: [
      { d: 'Alternate-picking string crossing across adjacent strings: first with reference notes, then against the click alone.', pk: 'cross' },
      { d: 'Two-hand synchronisation along one string (1–2–3–4 & 1–3–2–4): land pick attack and fretting finger together.', pk: 'sync' },
      { d: 'Gallop (8th + two 16ths: 1 · & a) versus Reverse Gallop (two 16ths + 8th: 1 e & ·) on the beat grid.', pk: 'gallop' },
      { d: 'Clean fretting & barre diagnostic: pick a movable grip one string at a time so every note rings without buzz.', pk: 'barre' },
    ],
    'hear-degree': [
      { d: 'A cadence sets home, then degree 1, 2 or 3 sounds and resolves stepwise home to 1. Feel the tonal gravity.', qc: 'deg', o: { letters: [0, 1, 2], benbassat: true }, ear: true },
      { d: 'The same notes over two different bass notes. Which one is home?', qc: 'home' },
      { d: 'A cadence sets the key, then one note: the root, the third or the fifth?', qc: 'deg', o: { letters: [0, 2, 4] }, ear: true },
      { d: 'Any note of the scale, with its resolution pull back home.', qc: 'deg', o: { resolve: true }, ear: true },
      { d: 'Any note at all, in the key or out of it.', qc: 'deg', o: { chroma: true }, ear: true },
      { d: 'Two notes after the cadence. Name both, in order.', qc: 'deg2', ear: true },
    ],
    'hear-interval': [
      { d: 'The four landmarks: minor third, major third, fifth, octave.', qc: 'iv', o: { set: [3, 4, 7, 12] }, ear: true },
      { d: 'Thirds and sixths.', qc: 'iv', o: { set: [3, 4, 8, 9] }, ear: true },
      { d: 'Every interval up to the octave, going up.', qc: 'iv', o: { set: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] }, ear: true },
      { d: 'Every interval, going up or down.', qc: 'iv', o: { set: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], down: true }, ear: true },
      { d: 'Both notes at once.', qc: 'iv', o: { set: [3, 4, 5, 7, 8, 9, 12], together: true } },
    ],
    'hear-chords': [
      { d: 'Major or minor? Listen to the third.', qc: 'qual', o: { set: ['maj', 'min'] } },
      { d: 'Major, minor, diminished or augmented.', qc: 'qual', o: { set: ['maj', 'min', 'dim', 'aug'] } },
      { d: 'The three sevenths: seventh, major seventh, minor seventh.', qc: 'qual', o: { set: ['dom7', 'maj7', 'm7'] } },
      { d: 'Any of the eight.', qc: 'qual', o: { set: ['maj', 'min', 'dim', 'aug', 'sus4', 'dom7', 'maj7', 'm7'] } },
      { d: 'Four chords go by. Which numbers were they?', qc: 'changes' },
    ],
    'play-back': [
      { d: 'Two notes from the key. Find them and play them back. The first is shown.', qc: 'back', o: { n: 2, first: true }, ear: true },
      { d: 'Three notes. The first is shown.', qc: 'back', o: { n: 3, first: true }, ear: true },
      { d: 'Three notes. Only the key is given.', qc: 'back', o: { n: 3 }, ear: true },
      { d: 'Four notes.', qc: 'back', o: { n: 4 }, ear: true },
      { d: 'Five notes.', qc: 'back', o: { n: 5 }, ear: true },
    ],
    land: [
      { d: 'A loop plays. At each change, play a note of the new chord. Its notes are lit.', lens: 'lens.E14', q: { support: 0 } },
      { d: 'The same, with nothing lit.', lens: 'lens.E14', q: { support: 3 } },
      { d: 'Aim for the third of each chord.', lens: 'lens.E14', q: { support: 2, vary: 1 } },
      { d: 'Before the chord changes, find the notes that stay.', lens: 'lens.E13', q: { support: 1 } },
    ],
    'call-answer': [
      { d: 'The partner plays a phrase; answer it in the space after it. Finish whenever you’ve traded a few turns.', px: 'play.answer', q: { goalMode: 'free' } },
      { d: 'Answer every call with two notes only. Rhythm does the talking.', px: 'play.answer', q: { goalMode: 'two' } },
      { d: 'Answer with the call’s rhythm, but your own notes.', px: 'play.answer', q: { goalMode: 'rhythm' } },
      { d: 'End every answer on the home note of the key.', px: 'play.answer', q: { goalMode: 'home' } },
    ],
  };
  /** A link's own parameters choose the level: only=, set=, target=. */
  function levelFromQ(id, q) {
    if (id === 'hear-chords' && q.only) { const s = String(q.only).split(',').sort().join(); const i = LV[id].findIndex((x) => x.o && x.o.set && x.o.set.slice().sort().join() === s); return i >= 0 ? i + 1 : 0; }
    if (id === 'hear-interval' && q.only) { const s = String(q.only).split(',').map(Number).sort((a, b) => a - b).join(); const i = LV[id].findIndex((x) => x.o && !x.o.down && !x.o.together && x.o.set.slice().sort((a, b) => a - b).join() === s); return i >= 0 ? i + 1 : 0; }
    return 0;
  }

  // ==================================================================================================== the page
  const S = { view: null, id: null, lv: 1, q: {}, today: false, stage: null, run: null, offListen: null, answer: 'tap' };
  function open(view, id, q = {}) {
    const same = S.id === id && S.view === view;
    stopEngine();
    S.view = view; S.id = id; S.q = Object.assign({}, q);
    if (q.wait === '1' && !mem.listen.wait) setWaitMode(true);
    if (typeof window !== 'undefined') window.__ivWaitMode = waitModeOn();
    S.today = !!q.today || (same && S.today);
    if (S.today && (!mem.today || mem.today.d !== dayKey())) todayPlan(false);
    const ex = REG.byId[id];
    let lv = +q.level || levelFromQ(id, q) || suggested(id);
    S.lv = clamp(lv, 1, ex.lv.length);
    S.custom = levelFromQ(id, q) === 0 && q.only ? String(q.only) : null;
    // practice next v1: a set of your own runs on the first level that asks that kind of question
    if (S.custom && CUSTOM[id]) S.lv = customLevel(id);
    view.classList.add('iv-x3');
    render();
    const m = document.getElementById('iv-main'); if (m && !same) m.scrollTop = 0;
    return true;
  }
  function close() { stopEngine(); Listen.stop(); S.view && S.view.classList.remove('iv-x3'); S.id = null; }
  function setLevel(lv) {
    if (lv === S.lv && !S.custom) return;
    S.lv = lv; S.custom = null;
    const keep = ['set', 'target', 'from', 'chord', 'pair', 'bpm', 'loop', 'strings', 'fam', 'sys'].filter((k) => S.q[k] != null).map((k) => `&${k}=${encodeURIComponent(S.q[k])}`).join('');
    history.replaceState(null, '', hrefOf(S.id, lv, `${keep}${S.today ? '&today=1' : ''}`));
    S.q = Object.assign({}, S.q, { level: lv }); delete S.q.only;
    stopEngine(); render();
    feel('snap', 0.4);
  }
  function stopEngine() {
    const r = S.run; S.run = null;
    if (r && r.stop) try { r.stop(); } catch (e) {}
    try { place.pxStop && place.pxStop(); } catch (e) {}
    try { window.IVLENS && window.IVLENS.__i && window.IVLENS.__i.stop(api); } catch (e) {}
    try { api.audio.stopAll(); } catch (e) {}
    S.onNote = null; S.onOnset = null;
    if (S.board) { S.board = null; }
  }
  const spec = () => LV[S.id][S.lv - 1];
  // trust v1: a level's description says "nut to fret 12"; with a capo on, the exercise runs from the capo, an octave up
  // trust 2: "string 5 or 4" is a guitar's second and third strings up from the bottom; name the ones this instrument uses
  const spanWords = (d) => {
    try {
      const ctx = api.context.get(), c = +ctx.capo || 0;
      if (c) d = d.replace('nut to fret 12', `capo to fret ${Math.min(12 + c, Ut(ctx).frets)}`);
      if (d.includes('string 5 or 4')) { const M = model(ctx); d = d.replace('string 5 or 4', `string ${M.sn(M.anyRoots[0])} or ${M.sn(M.anyRoots[1])}`); }
      return d;
    } catch (e) { return d; }
  };
  function render() {
    const ex = REG.byId[S.id], sp = spec(), sec = REG.secs.find((s) => s.id === ex.sec);
    const r = exRec(S.id), L = r.L[S.lv];
    const levels = l('ol', { class: 'iv-x3-levels', 'aria-label': 'Levels' }, ex.lv.map((name, i) => {
      const n = i + 1, on = n === S.lv && !S.custom, Li = r.L[n], done = Li && ratio(Li) >= 0.85;
      return l('li', null, l('button', { type: 'button', class: `iv-chip iv-x3-lv${on ? ' is-on' : ''}${done ? ' is-done' : ''}`, 'aria-pressed': String(on), 'data-k': `x3-lv-${n}`, title: spanWords(LV[S.id][i].d), onclick: () => setLevel(n) },
        l('b', null, String(n)), l('span', null, name)));
    }));
    const backHref = S.q && S.q.course && COURSES[S.q.course] ? `#/practice/area/${S.q.course}` : '#/practice';
    const backLabel = S.q && S.q.course && sec ? sec.title : 'Practice';
    const head = l('header', { class: 'iv-x3-head' },
      W({ k: 'pr-back', label: backLabel, icon: 'back', kind: 'is-quiet is-small', href: backHref }),
      l('div', { class: 'iv-x3-title' },
        l('span', { class: 'iv-kicker' }, `${sec ? sec.title : 'Practice'} · ${S.custom ? 'your set' : `level ${S.lv} of ${ex.lv.length}`}`),
        l('h2', { class: 'iv-h' }, ex.title)),
      window.IVHost && window.IVHost.pinButton ? window.IVHost.pinButton() : null);
    const line = l('div', { class: 'iv-x3-line' },
      l('p', { class: 'iv-x3-d' }, S.custom ? customWords() : spanWords(sp.d),
        L && L.last ? l('small', null, ` Last time ${L.last[0]} of ${L.last[1]}${L.best != null && S.lv === 6 && S.id === 'find-note' ? `, best ${L.best}` : ''}.`) : null),
      buildTarget(),
      setPicker(),
      sp.ear ? answerSwitch() : (WAIT_TOOLS.has(S.id) ? waitTogglePill() : null));
    // the microphone runs only while an exercise that can hear you is open
    if (sp.ear && mem.listen.on && Listen.state === 'off') Listen.start().then((st) => { if (st !== 'live') { mem.listen.on = false; save(); S.listenMsg = LISTEN_SAY[st] || null; render(); } });
    if (!sp.ear && Listen.state !== 'off') Listen.stop();
    S.todayEl = l('div', { class: 'iv-x3-todaybar', hidden: true });
    S.stage = l('div', { class: 'iv-x3-stage' });
    be(S.view, head, courseBanner(), levels, line, S.todayEl, S.stage, foot(ex));
    paintToday();
    scrollLevelIntoView();
    startEngine();
  }
  function scrollLevelIntoView() {
    requestAnimationFrame(() => { const b = S.view && S.view.querySelector('.iv-x3-lv.is-on'); const o = b && b.closest('ol'); if (b && o) { const br = b.getBoundingClientRect(), or = o.getBoundingClientRect(); o.scrollLeft += br.left + br.width / 2 - (or.left + or.width / 2); } });
  }
  function buildTarget() {
    if (S.id !== 'build') return null;
    let M = null; try { M = model(api.context.get()); } catch (e) {}
    const can = M ? targetsFor(M) : ['scale', 'pent', 'triad', 'seventh'];
    const t = M ? targetFor(M, S.q.target || mem.buildTarget || 'scale') : S.q.target || mem.buildTarget || 'scale';
    const LAB = { scale: 'Scale', pent: 'Pentatonic', triad: 'Triad', seventh: 'Seventh' };
    return Ne({ k: 'x3-target', label: 'Build', size: 'is-small', value: t, options: can.map((v) => ({ value: v, label: LAB[v] })),
      onChange: (v) => { mem.buildTarget = v; save(); S.q.target = v; stopEngine(); render(); } });
  }
  function waitTogglePill() {
    if (!WAIT_TOOLS.has(S.id)) return null;
    const wOn = waitModeOn();
    return W({
      k: 'x3-wait-mode',
      label: wOn ? 'Wait · No clock' : 'Wait',
      icon: 'hold',
      kind: `is-quiet is-small iv-x3-waitbtn${wOn ? ' is-on' : ''}`,
      pressed: wOn,
      title: 'No-Clock Wait Mode: wait without time pressure for your real note, then strum the live backing chord resolution',
      onClick: () => {
        setWaitMode(!wOn);
        stopEngine();
        render();
      },
    });
  }
  function answerSwitch() {
    // inside Claude's frame the browser refuses the microphone: say so once on this device, then stay out of the way
    const frameBlocked = (() => { try { return document.featurePolicy && document.featurePolicy.allowsFeature && !document.featurePolicy.allowsFeature('microphone'); } catch (e) { return false; } })();
    if (frameBlocked) {
      if (mem.listen.told) return null;
      mem.listen.told = 1; save();
      return l('p', { class: 'iv-x3-listen is-note' }, 'Answering by playing needs the microphone, and Claude’s frame keeps it from apps. On its own page Interval listens; here, tap.');
    }
    const on = mem.listen.on && Listen.state !== 'blocked';
    const st = l('small', { class: 'iv-x3-listen', 'aria-live': 'polite' }, listenLine());
    S.listenEl = st;
    return l('div', { class: 'iv-x3-answer' },
      Ne({ k: 'x3-answer', label: 'Answer', size: 'is-small', value: on ? 'play' : 'tap', options: [{ value: 'tap', label: (spec().ans || ['Tap'])[0] }, { value: 'play', label: (spec().ans || [0, 'Play'])[1] }],
        onChange: async (v) => {
          mem.listen.on = v === 'play'; save();
          S.listenMsg = null;
          if (v === 'play') { const s = await Listen.start(); if (s !== 'live') { mem.listen.on = false; save(); S.listenMsg = LISTEN_SAY[s] || null; } }
          else Listen.stop();
          render();
        } }),
      waitTogglePill(),
      st);
  }
  function listenLine() {
    if (waitModeOn() && !mem.listen.on) return 'Wait mode · no clock. Tap or play to hear the chord resolve.';
    if (!mem.listen.on) return S.listenMsg || '';
    if (LISTEN_SAY[Listen.state]) return LISTEN_SAY[Listen.state];
    if (Listen.state === 'starting') return 'Starting the microphone…';
    if (waitModeOn()) return Listen.heard != null ? `Wait mode · heard ${noteName(Listen.heard)}` : 'Wait mode · take your time, play to hear the chord resolve.';
    return Listen.heard != null ? `Listening · heard ${noteName(Listen.heard)}` : 'Listening. Play, don’t tap.';
  }
  const noteName = (m) => { try { const ctx = api.context.get(); return `${F(fe(ctx.tonic, ctx.scale).spell(m).sp)}${Math.floor(m / 12) - 1}`; } catch (e) { return String(m); } };
  Listen.on((ev) => {
    if (ev.type === 'note') { S.onNote && S.onNote(ev); if (S.listenEl && S.listenEl.isConnected) S.listenEl.textContent = listenLine(); }
    else if (ev.type === 'onset') { S.onOnset && S.onOnset(ev); try { place.pxOnset && place.pxOnset(ev.t, ev.db); } catch (e) {} }
    else if (ev.type === 'state' && S.listenEl && S.listenEl.isConnected) S.listenEl.textContent = listenLine();
  });
  if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
    window.addEventListener('iv:listen', (e) => {
      const ev = e && e.detail;
      if (!ev || !S.id || !S.onNote) return;
      // Forward Web MIDI or Transport Listen noteOn when Practice's internal tuner mic isn't simultaneously firing
      if (ev.type === 'noteOn' && (ev.source === 'midi' || Listen.state !== 'live')) {
        S.onNote({ type: 'note', midi: ev.midi, mf: ev.exactMidi || ev.midi, t: ev.t || (performance.now() / 1000), bright: ev.bright, source: ev.source });
      }
    });
  }
  function paintToday() {
    const el = S.todayEl;
    if (!el) return;
    const T = mem.today;
    if (!S.today || !T || T.d !== dayKey()) { el.hidden = true; return; }
    const i = T.q.findIndex((x) => x.ex === S.id), nx = todayNext(), done = T.q.filter((x) => x.done).length;
    el.hidden = false;
    be(el,
      l('span', { class: 'iv-kicker' }, `Today · ${done} of ${T.q.length} done`),
      l('ol', null, T.q.map((x, k) => l('li', { class: `${x.done ? 'is-done' : ''}${k === i ? ' is-now' : ''}` }, REG.byId[x.ex].title))),
      nx && nx.ex !== S.id ? W({ k: 'x3-today-next', label: `Next: ${REG.byId[nx.ex].title}`, icon: 'next', kind: T.q[i] && T.q[i].done ? 'is-primary is-small' : 'is-quiet is-small', href: hrefOf(nx.ex, nx.lv, '&today=1') })
        : !nx ? l('span', { class: 'iv-x3-today-done' }, 'That’s today. Well played.') : null);
  }
  function foot(ex) {
    const read = ex.read && api.content.readings.find((r) => r.id === ex.read);
    return HO ? l('div', { class: 'iv-x3-foot' }, HO({ k: 'x3-ho', see: ex.see ? { href: `${ex.see[1]}${ex.see[1].includes('?') ? '&' : '?'}from=practice`, label: ex.see[0] } : null, read: read ? { href: `#/library/${read.id}`, label: read.title } : null, jam: ex.jam ? { href: ex.jam[1], label: ex.jam[0] } : null })) : null;
  }

  // ==================================================================================================== hosting
  function waitFor(test, ms = 12000) {
    return new Promise((res) => { const t0 = performance.now(); const go = () => (test() ? res(true) : performance.now() - t0 > ms ? res(false) : setTimeout(go, 80)); go(); });
  }
  function opening(text = 'Opening…') { be(S.stage, l('p', { class: 'iv-note iv-pr-wait', role: 'status' }, text)); }
  function failed() {
    be(S.stage, l('p', { class: 'iv-note iv-pr-wait', role: 'status' }, 'This didn’t load. Check the connection and try again.'),
      l('div', { class: 'iv-row' }, W({ k: 'x3-retry', label: 'Try again', kind: 'is-primary', onClick: () => { stopEngine(); render(); } })));
  }
  function startEngine() {
    const sp = spec(), id = S.id, lv = S.lv, stage = S.stage;
    if (sp.qc) return startRound();
    if (sp.arp) return Arp.start(stage);
    if (sp.tri) return Tri.start(stage);
    if (sp.al) return Along.start(stage);
    if (sp.cag) return Cag.start(stage);
    if (sp.fc) return FadeCarry.start(stage);
    if (sp.pk) return Picking.start(stage);
    if (sp.px) {
      opening();
      place.pxOn || (place.pxBoot && place.pxBoot());
      waitFor(() => place.pxOn).then((ok) => {
        if (S.id !== id || S.lv !== lv || S.stage !== stage) return;
        if (!ok) return failed();
        const q = Object.assign({ hosted: 1 }, sp.q || {}, S.q.set ? { set: S.q.set } : {});
        if (sp.goal) stage.before(goalCard(sp.goal));
        stage.classList.add('is-px');
        place.pxRoute(stage, sp.px, q);
        S.run = { stop: () => { try { place.pxStop(); } catch (e) {} } };
      });
      return;
    }
    if (sp.lens) {
      opening();
      stage.classList.add('is-lens');
      const sub = id === 'shapes' && lv === 2 && S.q.sub === 'go' ? 'lens.atlas.go' : sp.lens;
      const q = Object.assign({ fresh: 1, hosted: 1, back: hrefOf(id, lv) }, sp.q || {}, S.q.from ? { from: S.q.from } : {},
        sub === 'lens.atlas.go' && S.q.fam ? { fam: S.q.fam, sys: S.q.sys } : {}); // Test me: one box and its neighbours
      ivLens((i) => { if (S.id === id && S.lv === lv && S.stage === stage) { i.route(stage, sub, q, api); S.run = { stop: () => { try { i.stop(api); } catch (e) {} } }; } }, () => { if (S.stage === stage) failed(); });
    }
  }
  function goalCard(goal) {
    return l('div', { class: 'iv-x3-goal' }, l('span', { class: 'iv-kicker' }, 'Your rule for this round'), l('p', null, goal));
  }
  // play.js and lenses.js tell the page how a round went (iv-practice-result); the open level takes the credit
  addEventListener('iv-practice-result', (ev) => {
    const d = ev.detail || {};
    if (!S.id || d.engine === 'qc') return;
    const sp = spec();
    if (d.engine === 'px' && sp.px && (d.id === sp.px)) {
      record(S.id, S.lv, d.got || 0, d.of || 0, d.best != null ? { best: d.best } : {});
      if (S.stage && !S.stage.querySelector('.iv-pr-cueslot')) {
        S.stage.appendChild(cueSlot(REG.byId[S.id]));
        const nc = courseNextCta(); if (nc) S.stage.appendChild(l('div', { class: 'iv-row' }, nc));
      }
    }
    if (d.engine === 'lens' && sp.lens) {
      record(S.id, S.lv, d.got || 0, d.of || 0);
      if (S.stage && !S.stage.querySelector('.iv-pr-cueslot')) {
        S.stage.appendChild(cueSlot(REG.byId[S.id]));
        const nc = courseNextCta(); if (nc) S.stage.appendChild(l('div', { class: 'iv-row' }, nc));
      }
    }
  });

  // ==================================================================================================== the round runner
  // One round = QL questions (or one, for the clock). A question is one of five kinds:
  //   choose  buttons (one answer, several in any order, or two in order)
  //   set     every place of a note on the neck, in any order ("I've found them all")
  //   seq     notes in order; a wrong note is marked and counted, the sequence waits for the right one
  //   one     a single place
  //   clock   one-place questions back to back for a minute
  const IV_QUAL = {
    maj: { name: 'Major', semis: [0, 4, 7], say: 'Major: the middle note sits four semitones above the root — bright and settled.' },
    min: { name: 'Minor', semis: [0, 3, 7], say: 'Minor: the middle note sits three semitones above the root — the same fifth, a darker colour.' },
    dim: { name: 'Diminished', semis: [0, 3, 6], say: 'Diminished: a minor third, and the fifth a semitone low as well. Tense, and keen to move.' },
    aug: { name: 'Augmented', semis: [0, 4, 8], say: 'Augmented: a major third, and the fifth a semitone high. Bright and unsettled.' },
    sus4: { name: 'Sus4', semis: [0, 5, 7], say: 'Sus4: the fourth stands where the third would be, so it is neither major nor minor until it resolves.' },
    dom7: { name: 'Seventh', semis: [0, 4, 7, 10], say: 'Seventh: a major chord with the note two frets below the root added. It leans.' },
    maj7: { name: 'Major seventh', semis: [0, 4, 7, 11], say: 'Major seventh: a major chord with the note one fret below the root added. Soft, and in no hurry.' },
    m7: { name: 'Minor seventh', semis: [0, 3, 7, 10], say: 'Minor seventh: a minor chord with the note two frets below the root added. Mellow.' },
  };
  const IV_CHANGES = [
    { n: 'I · IV · V · I', c: [[0, 'maj'], [5, 'maj'], [7, 'maj'], [0, 'maj']] },
    { n: 'I · V · vi · IV', c: [[0, 'maj'], [7, 'maj'], [9, 'min'], [5, 'maj']] },
    { n: 'I · vi · IV · V', c: [[0, 'maj'], [9, 'min'], [5, 'maj'], [7, 'maj']] },
    { n: 'vi · IV · I · V', c: [[9, 'min'], [5, 'maj'], [0, 'maj'], [7, 'maj']] },
    { n: 'I · IV · I · V', c: [[0, 'maj'], [5, 'maj'], [0, 'maj'], [7, 'maj']] },
    { n: 'I · V · IV · I', c: [[0, 'maj'], [7, 'maj'], [5, 'maj'], [0, 'maj']] },
    { n: 'ii · V · I · I', c: [[2, 'min'], [7, 'maj'], [0, 'maj'], [0, 'maj']] },
    { n: 'I · ♭VII · IV · I', c: [[0, 'maj'], [10, 'maj'], [5, 'maj'], [0, 'maj']] },
  ];
  const IV_CHANGES_MINOR = [
    { n: 'i · ♭VI · ♭III · ♭VII', c: [[0, 'min'], [8, 'maj'], [3, 'maj'], [10, 'maj']] },
    { n: 'i · iv · V · i', c: [[0, 'min'], [5, 'min'], [7, 'maj'], [0, 'min']] },
    { n: 'i · ♭VII · ♭VI · V', c: [[0, 'min'], [10, 'maj'], [8, 'maj'], [7, 'maj']] },
    { n: 'i · ♭VI · iv · V', c: [[0, 'min'], [8, 'maj'], [5, 'min'], [7, 'maj']] },
    { n: 'i · iv · ♭VII · ♭III', c: [[0, 'min'], [5, 'min'], [10, 'maj'], [3, 'maj']] },
    { n: 'i · ♭VII · iv · i', c: [[0, 'min'], [10, 'maj'], [5, 'min'], [0, 'min']] },
  ];
  const IV_CHANGE_KEYS = [[48, 'C', 1], [49, 'D♭', 1], [50, 'D', 0], [51, 'E♭', 1], [52, 'E', 0], [53, 'F', 1], [54, 'F♯', 0], [55, 'G', 0], [56, 'A♭', 1], [57, 'A', 0], [58, 'B♭', 1], [59, 'B', 0]];
  const IV_NAMES = { 1: 'minor 2nd', 2: 'major 2nd', 3: 'minor 3rd', 4: 'major 3rd', 5: 'perfect 4th', 6: 'tritone', 7: 'perfect 5th', 8: 'minor 6th', 9: 'major 6th', 10: 'minor 7th', 11: 'major 7th', 12: 'octave' };
  const IV_SONG = { 3: 'The opening of “Greensleeves”.', 4: 'The first two notes of “Oh When the Saints”.', 5: 'The start of “Here Comes the Bride”.', 7: 'The first two notes of “Twinkle, Twinkle”.', 12: 'The leap at the start of “Somewhere Over the Rainbow”.' };
  const _IVP = (typeof window !== 'undefined' && window.IntervalPitch) || null;
  const SHARPS = _IVP ? _IVP.SHARPS : ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'], FLATS = _IVP ? _IVP.FLATS : ['C', 'D♭', 'D', 'E♭', 'E', 'F', 'G♭', 'G', 'A♭', 'A', 'B♭', 'B'];
  function changeChords(q) {
    const e = IV_CHANGE_KEYS.find((o) => o[0] === q.root) || [q.root, '', 0], n = q.preferFlat != null ? (q.preferFlat ? FLATS : SHARPS) : (e[2] ? FLATS : SHARPS);
    return { key: q.keyLabel || e[1], chords: q.prog.c.map(([o, s]) => n[(q.root + o) % 12] + (s === 'min' ? 'm' : '')) };
  }
  // ---------------------------------------------------------------- the neck's arithmetic
  function model(ctx) {
    const I = Ut(ctx), K = fe(ctx.tonic, ctx.scale), top = Math.min(12 + (I.minFret || 0), I.frets);   // trust v1: a capo moves the octave with it (capo 2: frets 2 to 14)
    // trust 2 (ADR-056): where a string starts is the instrument's rule (capo, or the banjo's short string at 5)
    const lo = (s) => I.lowFret(s);
    const at = (s, f) => I.midiAt(s, f);
    // a string's own first octave (the short string: 5 to 17), and the strings from the lowest-sounding up
    const octTop = (s) => Math.min(lo(s) + 12, I.frets);
    const byPitch = Array.from({ length: I.strings }, (_, s) => s).sort((a, b) => at(a, lo(a)) - at(b, lo(b)) || a - b);
    const rank = (s) => byPitch.indexOf(s);
    // "from a root on string 5 or 4": a guitar's second and third strings up. Four or five strings leave too little
    // above those for a position, so there the roots are on the lowest two.
    const anyRoots = I.strings >= 6 ? byPitch.slice(1, 3) : byPitch.slice(0, 2);
    const places = (test, from = I.minFret, to = top) => { const o = []; for (let s = 0; s < I.strings; s++) for (let f = Math.max(from, lo(s)); f <= to; f++) if (test(at(s, f), s, f)) o.push({ s, f, midi: at(s, f) }); return o; };
    const nm = (m) => F(K.spell(m).sp);
    const third = K.notes.some((n) => mod(n.pc - K.tonicPc, 12) === 3) ? 'min' : 'maj';
    // trust v1: the words for the range come from the range (capo 2: "from the capo to fret 14")
    const span = `${I.minFret ? 'the capo' : 'the nut'} to fret ${top}`;
    return { ctx, I, K, top, span, lo, at, octTop, byPitch, rank, anyRoots, places, nm, third, sn: (s) => I.strings - s };
  }
  /** One position of the target: the notes in a five-fret window from a root on string `s` (pentatonic: four). */
  function position(M, pcs, rootPc, s, opts = {}) {
    const I = M.I;
    let f0 = null;
    for (let f = Math.max(M.lo(s), opts.minRoot || 1); f <= Math.min(I.frets - 4, opts.maxRoot || 9); f++) if (mod(M.at(s, f), 12) === rootPc) { f0 = f; break; }
    if (f0 == null) for (let f = M.lo(s); f <= Math.min(I.frets - 4, 12); f++) if (mod(M.at(s, f), 12) === rootPc) { f0 = f; break; }
    if (f0 == null) return null;
    const w = opts.width || (pcs.length <= 5 ? 3 : 4), from = Math.max(I.minFret, f0 - (pcs.length <= 5 ? 0 : 1)), to = from + w;
    const ns = [];
    // trust 2: the strings above the root in pitch (by index, a high-G uke's G and a banjo's short string were left out)
    for (const k of M.byPitch.slice(M.rank(s))) for (let f = Math.max(from, M.lo(k)); f <= to; f++) { const m = M.at(k, f); if (pcs.includes(mod(m, 12)) && !ns.some((x) => x.midi === m)) ns.push({ s: k, f, midi: m }); }
    ns.sort((a, b) => a.midi - b.midi);
    const root = ns.findIndex((x) => x.s === s && x.f === f0);
    return { from, to, notes: ns.slice(Math.max(0, root)), root: ns[root] };
  }
  // trust v1: the tonic triad is degrees 1, 3 and 5 of the scale on screen, so every note of it is in that scale.
  // (It was major or minor by the third alone: C Locrian got C E♭ G, and G is not in C Locrian. Audit, 4 Dec 2026.)
  function triadOf(M) {
    const K = M.K, tp = K.tonicPc;
    const by = (off) => K.notes.find((n) => n.letterOffset === off);
    const d1 = by(0), d3 = by(2), d5 = by(4);
    if (!d1 || !d3 || !d5) { const semis = M.third === 'min' ? [0, 3, 7] : [0, 4, 7]; return { pcs: semis.map((x) => mod(tp + x, 12)), quality: M.third === 'min' ? 'minor' : 'major' }; }
    const t3 = mod(d3.pc - tp, 12), t5 = mod(d5.pc - tp, 12);
    const quality = { '4:7': 'major', '3:7': 'minor', '3:6': 'diminished', '4:8': 'augmented' }[`${t3}:${t5}`] || 'tonic';
    return { pcs: [d1.pc, d3.pc, d5.pc], quality };
  }
  // trust v1: the pentatonic is fitted to the scale on screen, the way players use one over a mode. Start from the
  // major or minor pentatonic (by the scale's third) and, where one of its notes is not in the scale, take the scale's
  // note on the same letter: C Locrian gets C E♭ F G♭ B♭, C harmonic minor C E♭ F G B. Where nothing had to move it is
  // the plain major or minor pentatonic, named as before; where something did, it is named for the scale.
  function pentOf(M) {
    const K = M.K, tp = K.tonicPc, minor = M.third === 'min';
    const plain = `${F(K.tonic)} ${minor ? 'minor' : 'major'} pentatonic`;
    if (K.notes.length <= 5) return { pcs: K.notes.map((n) => n.pc), name: K.name() };
    const semis = minor ? [0, 3, 5, 7, 10] : [0, 2, 4, 7, 9], letters = minor ? [0, 2, 3, 4, 6] : [0, 1, 2, 4, 5];
    let moved = false;
    const pcs = semis.map((x, i) => {
      const pc = mod(tp + x, 12);
      if (K.notes.some((n) => n.pc === pc)) return pc;
      const same = K.notes.find((n) => n.letterOffset === letters[i]);
      if (!same) return pc;
      moved = true; return same.pc;
    });
    return { pcs, name: moved ? `${K.name()} pentatonic` : plain };
  }
  // trust 2 (5 Dec 2026, roadmap F-059): a chord is the notes on the collection's 1st, 3rd, 5th (and 7th) letters. Over
  // C major pentatonic (C D E G A) there is no 7th letter, so there is no seventh chord to build: it was C E A D,
  // indexed as if the five notes were seven. Such a target is not offered.
  const chordOf = (M, offs) => { const ns = offs.map((o) => M.K.notes.find((n) => n.letterOffset === o)); return ns.every(Boolean) ? ns : null; };
  const SEV = { '4:7:11': ['maj7', 'major seventh'], '4:7:10': ['7', 'dominant seventh'], '3:7:10': ['m7', 'minor seventh'], '3:6:10': ['m7♭5', 'half-diminished seventh'], '3:6:9': ['dim7', 'diminished seventh'], '3:7:11': ['m(maj7)', 'minor-major seventh'], '4:8:11': ['maj7♯5', 'augmented major seventh'] };
  function seventhOf(M) {
    const ns = chordOf(M, [0, 2, 4, 6]);
    if (!ns) return null;
    const q = SEV[ns.slice(1).map((n) => mod(n.pc - M.K.tonicPc, 12)).join(':')] || ['7', 'seventh chord'];
    return { pcs: ns.map((n) => n.pc), sym: `${F(M.K.tonic)}${q[0]}`, name: q[1] };
  }
  const targetsFor = (M) => ['scale', 'pent', 'triad', 'seventh'].filter((t) => (t === 'triad' ? !!chordOf(M, [0, 2, 4]) : t === 'seventh' ? !!seventhOf(M) : true));
  const targetFor = (M, t) => (targetsFor(M).includes(t) ? t : 'scale');
  function targetPcs(M, t) {
    const K = M.K;
    if (t === 'pent') return pentOf(M).pcs;
    if (t === 'triad') return triadOf(M).pcs;
    if (t === 'seventh') return seventhOf(M).pcs;
    return K.notes.map((n) => n.pc);
  }
  function targetName(M, t) {
    if (t === 'pent') return pentOf(M).name;
    if (t === 'triad') return `${F(M.K.tonic)} ${triadOf(M).quality} triad`;
    if (t === 'seventh') { const v = seventhOf(M); return `${v.sym}, the ${v.name} on ${F(M.K.tonic)}`; }
    return M.K.name();
  }

  // ---------------------------------------------------------------- questions
  function makeRound(opt = {}) {
    const id = opt.id || S.id, sp = opt.spec || spec(), ctx = structuredClone(opt.ctx || api.context.get());
    const seed = opt.seed != null ? opt.seed >>> 0 : Date.now() >>> 0, r = rnd(seed), M = model(ctx), o = Object.assign({}, sp.o || {});
    const custom = 'custom' in opt ? opt.custom : S.custom;
    if (custom) {
      if (id === 'hear-interval') o.set = custom.split(',').map(Number).filter((x) => x >= 1 && x <= 12);
      if (id === 'hear-chords') o.set = custom.split(',').filter((x) => IV_QUAL[x]);
      if (id === 'hear-degree') { o.semis = custom.split(',').map(Number).filter((x) => x >= 0 && x < 12); delete o.letters; delete o.chroma; }
    }
    const kind = sp.qc, target = id === 'build' ? targetFor(M, opt.target || S.q.target || mem.buildTarget || 'scale') : null;
    const n = kind === 'clock' ? 1 : ['pos', 'posrand', 'anywhere'].includes(kind) ? 4 : kind === 'memory' || kind === 'line' ? 6 : QL;
    const qs = [];
    // trust 2 (F-057): a question with nothing to find is never asked, so it can never be passed by finding nothing
    for (let i = 0; i < n; i++) { const q = make(kind, M, r, o, target, qs); q && askable(q) && qs.push(q); }
    return { kind, M, ctx, seed, o, target, qs, i: 0, answers: [], st: fresh(), at: Date.now() };
  }
  const askable = (q) => ((q.t === 'set' || q.t === 'one') ? !!(q.targets && q.targets.length) : q.t === 'seq' ? !!(q.seq && q.seq.length >= 2) : true);
  const fresh = () => ({ found: [], k: 0, errs: 0, picks: [], marks: [], shown: false, done: false });
  function make(kind, M, r, o, target, prev) {
    const { I, K, top, nm } = M;
    const strs = Array.from({ length: I.strings }, (_, s) => s);
    if (kind === 'name') {
      const ss = o.low ? M.byPitch.slice(0, Math.min(2, I.strings)) : strs;   // trust 2: by pitch (a banjo's short string is its highest)
      const NAT_PCS = new Set([0, 2, 4, 5, 7, 9, 11]);
      for (let t = 0; t < 48; t++) {
        const s = pick(r, ss), f = M.lo(s) + Math.floor(r() * (top - M.lo(s) + 1)), m = M.at(s, f);
        if (o.nat && !NAT_PCS.has(mod(m, 12)) && t < 36) continue;
        if (prev.some((p) => p.s === s && p.f === f)) continue;
        return { t: 'choose', hint: 'or play it', s, f, midi: m, pc: mod(m, 12), prompt: `What note is this? String ${M.sn(s)}, ${f === 0 ? 'open' : `fret ${f}`}.`, notes: true, listen: { pc: mod(m, 12) } };
      }
    }
    if (kind === 'all') {
      // trust 2 (F-057): a note and a string are chosen together from the pairs that have something to find. One string
      // means that string's own first octave: the banjo's short string runs 5 to 17, so its E is at 14 (it asked for an
      // E between 5 and 12, where there is none, and "found them all" with nothing chosen passed).
      const pcs = o.nat ? K.notes.filter((n) => n.sp.acc === 0).map((n) => n.pc) : K.notes.map((n) => n.pc);
      const cands = [];
      for (const pc of pcs.length ? pcs : [0]) for (const s of o.one ? strs : [null]) {
        const targets = s == null ? M.places((m) => mod(m, 12) === pc) : M.places((m, ss) => ss === s && mod(m, 12) === pc, M.lo(s), M.octTop(s));
        if (targets.length) cands.push({ pc, s, targets });
      }
      const unseen = cands.filter((c) => !prev.some((p) => p.pc === c.pc && p.one === c.s)), pool = unseen.length ? unseen : cands;
      if (!pool.length) return null;
      const { pc, s, targets } = pick(r, pool);
      const view = s != null && M.octTop(s) > top ? { from: 0, to: M.octTop(s) } : undefined;
      return { t: 'set', pc, one: s, targets, view, prompt: `Every ${nm(pc + 60)}${s == null ? ` from ${M.span} (${targets.length} places)` : ` on string ${M.sn(s)}`}.`, midis: [...new Set(targets.map((x) => x.midi))] };
    }
    if (kind === 'unison' || kind === 'octave') {
      for (let t = 0; t < 40; t++) {
        const s = pick(r, M.byPitch.slice(0, I.strings - 1)), f = M.lo(s) + Math.floor(r() * Math.max(1, Math.min(top, 10) - M.lo(s) + 1)), m = M.at(s, f), want = kind === 'octave' ? m + 12 : m;
        const ok = M.places((x, ss) => x === want && ss !== s && (kind === 'unison' || M.rank(ss) > M.rank(s)));   // trust 2: higher in pitch
        if (!ok.length || prev.some((p) => p.s === s && p.f === f)) continue;
        return { t: 'one', s, f, midi: m, want, targets: ok, prompt: kind === 'octave' ? `The octave above ${nm(m)} (string ${M.sn(s)}, ${f ? `fret ${f}` : 'open'}), on a higher string.` : `The same ${nm(m)} as string ${M.sn(s)}, ${f ? `fret ${f}` : 'open'}, on another string.`, listen: { midi: want } };
      }
    }
    if (kind === 'clock') return { t: 'clock', dur: 60 };
    if (kind === 'spell') {
      const t = target || 'scale';
      const ALL_ROOTS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
      if (t === 'triad' || t === 'seventh') {
        const q = !prev.length ? (t === 'triad' ? (M.third === 'min' ? 'min' : 'maj') : (M.third === 'min' ? 'm7' : M.ctx.scale === 'mixolydian' ? 'dom7' : 'maj7')) : pick(r, t === 'triad' ? ['maj', 'min'] : ['dom7', 'maj7', 'm7']);
        const root = !prev.length ? M.K.tonicPc : pick(r, ALL_ROOTS);
        const scaleId = q === 'min' || q === 'm7' ? 'minor' : q === 'dom7' ? 'mixolydian' : 'major';
        const sc = fe(Je(root, scaleId), scaleId), want = (t === 'triad' ? [0, 2, 4] : [0, 2, 4, 6]).map((i) => sc.notes[i].pc);
        const label = `${F(sc.tonic)}${{ maj: ' major', min: ' minor', dom7: '7', maj7: 'maj7', m7: 'm7' }[q]}`;
        return { t: 'choose', multi: want.length, want, sc, prompt: `Choose the ${words(want.length)} notes of ${label}.`, say: `${want.map((p) => F(sc.spell(p + 60).sp)).join(', ')}.` };
      }
      const sid = t === 'pent' ? (M.third === 'min' ? 'minorPentatonic' : 'majorPentatonic') : M.ctx.scale;
      for (let k = 0; k < 24; k++) {
        const root = !prev.length && k === 0 ? M.K.tonicPc : pick(r, ALL_ROOTS);
        let sc; try { sc = fe(Je(root, sid), sid); } catch (e) { sc = fe(Je(root, 'major'), 'major'); }
        if (prev.some((p) => p.sc && p.sc.tonicPc === sc.tonicPc)) continue;
        const want = sc.notes.map((n) => n.pc);
        return { t: 'choose', multi: want.length, want, sc, prompt: `Choose the ${words(want.length)} notes of ${sc.name()}.`, say: `${sc.notes.map((n) => F(n.sp)).join(', ')}.` };
      }
    }
    if (kind === 'line') {
      // trust 2 (F-060): every string whose first octave holds the root with an octave's room above it can carry the
      // line. The lower strings near their start come first, as before; others when those have none (a high-G uke in
      // E major: only the open E string has E to E). It looked at the lower strings only, up to fret 7 only.
      const pcs = targetPcs(M, target || 'scale'), tp = M.K.tonicPc;
      const cands = [];
      for (const s of strs) for (let f = M.lo(s); f <= M.lo(s) + 11; f++) if (mod(M.at(s, f), 12) === tp) { if (f + 12 <= I.frets) cands.push({ s, f0: f }); break; }
      const first = cands.filter((c) => M.rank(c.s) < Math.max(1, I.strings - 2) && c.f0 <= M.lo(c.s) + 7);
      const unused = (a) => a.filter((c) => !prev.some((p) => p.s === c.s));   // one question a string, as before
      const pool = [unused(first), unused(cands)].find((a) => a.length);
      if (pool) {
        const { s, f0 } = pick(r, pool);
        const seq = []; for (let f = f0; f <= f0 + 12; f++) if (pcs.includes(mod(M.at(s, f), 12))) seq.push({ s, f, midi: M.at(s, f) });
        return { t: 'seq', seq, s, show: 'start', view: { from: Math.max(0, f0 - 1), to: Math.min(I.frets, f0 + 13) }, onString: s, prompt: `${targetName(M, target)}, up string ${M.sn(s)} from the root at ${f0 ? `fret ${f0}` : 'the open string'} to the octave.` };
      }
      return null;
    }
    if (kind === 'pos' || kind === 'posrand' || kind === 'anywhere') {
      const pcs = targetPcs(M, target || 'scale'), tp = M.K.tonicPc;
      const roots = kind === 'anywhere' ? M.anyRoots : M.byPitch.slice(0, 2);   // trust 2: by pitch
      for (let k = 0; k < 30; k++) {
        const s = pick(r, roots.length ? roots : [0]), P = position(M, pcs, tp, s, { minRoot: kind === 'anywhere' ? 2 : 1 });
        // trust 2: a position needs root to octave (a triad: four notes), not five notes whatever the chord
        if (!P || P.notes.length < Math.min(5, pcs.length + 1) || prev.some((p) => p.P && p.P.root && p.P.root.s === s && p.P.root.f === P.root.f && p.kind === kind)) continue;
        let seq = P.notes, start = P.root;
        if (kind === 'posrand') {
          const i0 = 1 + Math.floor(r() * Math.max(1, P.notes.length - 3)); start = P.notes[i0];
          const up = P.notes.slice(i0), down = up.slice(0, -1).reverse();
          seq = up.concat(down);
        } else if (kind === 'anywhere') seq = P.notes.concat(P.notes.slice(0, -1).reverse());
        const where = `string ${M.sn(start.s)}, ${start.f ? `fret ${start.f}` : 'open'}`;
        return {
          t: 'seq', kind, P, seq, show: kind === 'anywhere' ? 'none' : 'start', view: { from: Math.max(0, P.from - 1), to: Math.min(I.frets, P.to + 1) }, win: P,
          prompt: kind === 'pos' ? `${targetName(M, target)}, up through this position from the root on ${where}, ${words(P.notes.length)} notes.`
            : kind === 'posrand' ? `${targetName(M, target)}: start on the marked ${nm(start.midi)} (${where}), go to the top of the position, then back down to it.`
              : `${targetName(M, target)} from the root on ${where}: up the position and back down, nothing shown.`,
        };
      }
    }
    if (kind === 'degall') {
      const ns = M.K.notes;
      for (let k = 0; k < 20; k++) {
        const d = 1 + Math.floor(r() * (ns.length - 1)), pc = ns[d].pc;
        if (prev.some((p) => p.pc === pc)) continue;
        const targets = M.places((m) => mod(m, 12) === pc);
        return { t: 'set', pc, targets, deg: ns[d].degree, prompt: `Every ${ns[d].degree} of ${M.K.name()} (${F(ns[d].sp)}), ${M.span}.`, midis: [...new Set(targets.map((x) => x.midi))] };
      }
    }
    if (kind === 'memory') {
      const pcs = targetPcs(M, 'scale');
      for (let k = 0; k < 30; k++) {
        const s = pick(r, M.byPitch.slice(0, 2)), P = position(M, pcs, M.K.tonicPc, s, { minRoot: 2, maxRoot: 8, width: o.wide ? 7 : undefined });
        if (!P || P.notes.length < Math.min(o.n + 1, 7)) continue;   // trust 2: an octave of the scale is room enough to walk
        let i = Math.floor(r() * Math.max(1, P.notes.length - 4)); const seq = [P.notes[i]];
        while (seq.length < o.n) { const step = pick(r, [1, 1, 1, 2, -1, -1, 2, -2]); i = clamp(i + step, 0, P.notes.length - 1); if (P.notes[i] !== seq[seq.length - 1]) seq.push(P.notes[i]); }
        return { t: 'seq', kind, seq, show: 'look', look: o.look, view: { from: Math.max(0, P.from - 1), to: Math.min(I.frets, P.to + 1) }, win: P, prompt: `Watch the ${words(o.n)} notes, then play them back in order.` };
      }
    }
    if (kind === 'back') {
      const pcs = targetPcs(M, 'scale');
      for (let k = 0; k < 30; k++) {
        const s = pick(r, M.byPitch.slice(0, 2)), P = position(M, pcs, M.K.tonicPc, s, { minRoot: 1, maxRoot: 9 });
        if (!P || P.notes.length < Math.max(4, o.n + 1)) continue;   // trust 2: room for the notes asked, not six on every neck
        let i = Math.floor(r() * (P.notes.length - 2)); const seq = [P.notes[i]];
        while (seq.length < o.n) { const step = pick(r, [1, 1, -1, -1, 2, -2, 3]); i = clamp(i + step, 0, P.notes.length - 1); if (P.notes[i] !== seq[seq.length - 1]) seq.push(P.notes[i]); }
        return { t: 'seq', kind, seq, show: o.first ? 'start' : 'none', any: true, view: { from: 0, to: top }, prompt: `Listen, then play the ${words(o.n)} notes back${o.first ? '. The first is marked.' : `, in ${M.K.name()}.`}`, play: seq.map((x, j) => ({ midi: x.midi, at: j * 0.75, len: 0.7 })) };
      }
    }
    if (kind === 'home') {
      const major = M.third !== 'min', tp = M.K.tonicPc, rel = mod(tp + (major ? 9 : 3), 12);
      const home = r() < 0.5 ? tp : rel, other = home === tp ? rel : tp;
      const pool = M.K.notes.map((n) => n.pc), phrase = [];
      let last = null; for (let j = 0; j < 7; j++) { let p; do { p = pick(r, pool); } while (p === last || (j === 6 && (p === home || p === other))); phrase.push(p); last = p; }
      const nameOf = (pc) => nm(pc + 60);
      return { t: 'choose', kp: 'h', home, choices: shuffle(r, [home, other]).map((pc) => ({ id: pc, label: nameOf(pc) })), want: home,
        prompt: 'Listen: which note is home?', say: `${nameOf(home)}. The bass under the phrase decides it; the notes above never changed.`,
        play: [{ midis: [36 + home, 48 + home], at: 0, len: 7.5, vel: 0.5 }].concat(phrase.map((pc, j) => ({ midi: 60 + mod(pc - 0, 12), at: 0.5 + j * 0.9, len: 0.85 }))) };
    }
    if (kind === 'deg' || kind === 'deg2') {
      // Promote 5-note pentatonic to its 7-note parent scale so degrees 1..7 (especially 1, 2, 3) are always well-formed
      const degK = M.K.notes.length >= 7 ? M.K : fe(M.ctx.tonic, M.third === 'min' ? 'minor' : 'major');
      const degM = degK === M.K ? M : Object.assign({}, M, { K: degK, nm: (mm) => F(degK.spell(mm).sp) });
      const ns = degK.notes, tp = degK.tonicPc, set = o.set || ns.map((_, i) => i);
      const lab = (pc) => { const sp = degK.spell(pc + 60); return sp.degree; };
      const pool = o.semis && o.semis.length >= 2 ? o.semis.map((x) => mod(tp + x, 12)) : o.chroma ? Array.from({ length: 12 }, (_, i) => mod(tp + i, 12))
        : o.letters ? o.letters.map((x) => ns.find((n) => n.letterOffset === x) || ns[x]).filter(Boolean).map((n) => n.pc)
          : set.map((i) => ns[i % ns.length].pc);
      const cad = cadence(degM);
      if (kind === 'deg2') {
        const a = pick(r, pool); let b; do { b = pick(r, pool); } while (b === a);
        const ma = 60 + mod(a - tp, 12) + (tp > 5 ? tp - 12 : tp), mb = 60 + mod(b - tp, 12) + (tp > 5 ? tp - 12 : tp);
        return { t: 'choose', kp: 'd', hint: 'or play both notes, in order', seq2: [a, b], choices: pool.map((pc) => ({ id: pc, label: lab(pc) })), prompt: 'Listen: which two degrees, in order?', say: `${lab(a)} then ${lab(b)}: ${degM.nm(a + 60)}, ${degM.nm(b + 60)}.`, play: cad.concat([{ midi: ma, at: 6.5, len: 0.9 }, { midi: mb, at: 7.5, len: 1.2 }]), listen: { seq: [a, b] } };
      }
      const pc = pick(r, pool), m = 60 + mod(pc - tp, 12) + (tp > 5 ? tp - 12 : tp);
      let pullTxt = '', resolveEv = null;
      if (o.benbassat || o.resolve) {
        const semi = mod(pc - tp, 12), base = 60 + (tp > 5 ? tp - 12 : tp);
        const idx = ns.findIndex((n) => n.pc === pc);
        let walkIdxs = [0];
        if (idx === 0) walkIdxs = [0];
        else if (idx > 0 && idx <= 3) { walkIdxs = []; for (let k = idx; k >= 0; k--) walkIdxs.push(k); }
        else if (idx === 4) walkIdxs = [4, 0];
        else if (idx > 4) { walkIdxs = []; for (let k = idx; k <= ns.length; k++) walkIdxs.push(k); }
        const walkLabs = walkIdxs.map((k) => (k === ns.length ? '1' : lab(ns[k].pc)));
        pullTxt = idx === 0 ? ' Rests at home (1).' : ` Pulls home ${walkLabs.join(' → ')}.`;
        resolveEv = walkIdxs.map((k, j) => ({ midi: k === ns.length ? base + 12 : base + mod(ns[k].pc - tp, 12), at: j * 0.55, len: j === walkIdxs.length - 1 ? 1.3 : 0.5 }));
        void semi;
      }
      return { t: 'choose', kp: 'd', hint: 'or play the last note', want: pc, choices: pool.map((p) => ({ id: p, label: lab(p) })), prompt: o.benbassat ? `Listen: after the cadence in ${degK.name()}, is that ${pool.map(lab).slice(0, -1).join(', ')} or ${lab(pool[pool.length - 1])}?` : 'Listen: which degree is the last note?', say: `${lab(pc)}: ${degM.nm(pc + 60)} in ${degK.name()}.${pullTxt}`, play: cad.concat([{ midi: m, at: 6.5, len: 1.4 }]), resolveEv, listen: { pc } };
    }
    if (kind === 'iv') {
      const set = (o.set && o.set.length ? o.set : [3, 4, 7, 12]), semis = pick(r, set), down = !!(o.down && r() < 0.5), low = 52 + Math.floor(r() * 10);
      const a = down ? low + semis : low, b = down ? low : low + semis;
      return { t: 'choose', kp: 'iv', hint: o.together ? '' : 'or play the second note', semis, want: semis, a, b, down, together: !!o.together, choices: set.slice().sort((x, y) => x - y).map((x) => ({ id: x, label: IV_NAMES[x] })), prompt: o.together ? 'Listen: which interval sounds?' : `Listen: which interval is this${o.down ? ', up or down' : ''}?`,
        say: `${IV_NAMES[semis]} — ${semis} semitone${semis > 1 ? 's' : ''}${down ? ', going down' : ''}. ${IV_SONG[semis] && !down ? IV_SONG[semis] : ''}`.trim(),
        play: o.together ? [{ midis: [a, b], at: 0, len: 2 }] : [{ midi: a, at: 0, len: 0.9 }, { midi: b, at: 1, len: 1.2 }], listen: o.together ? null : { midi: b } };
    }
    if (kind === 'qual') {
      const set = (o.set && o.set.length >= 2 ? o.set : ['maj', 'min']), q = pick(r, set), root = 48 + Math.floor(r() * 12);
      return { t: 'choose', kp: 'q', want: q, choices: set.map((x) => ({ id: x, label: IV_QUAL[x].name })), prompt: set.length === 2 && set.includes('maj') && set.includes('min') ? 'Listen: major or minor?' : 'Listen: which chord is it?', say: IV_QUAL[q].say, play: [{ midis: IV_QUAL[q].semis.map((x) => root + x), at: 0, len: 2 }] };
    }
    if (kind === 'changes') {
      const isMin = M.third === 'min';
      const bank = isMin ? IV_CHANGES_MINOR : IV_CHANGES;
      const prog = pick(r, bank), others = shuffle(r, bank.filter((x) => x !== prog)).slice(0, 2);
      const root = !prev.length ? (48 + M.K.tonicPc) : pick(r, IV_CHANGE_KEYS)[0];
      const preferFlat = !prev.length ? (M.ctx.tonic.acc < 0 || (!isMin && M.K.tonicPc === 5) || (isMin && [0, 2, 5, 7, 10].includes(M.K.tonicPc))) : null;
      const keyLabel = !prev.length ? M.K.name() : ((IV_CHANGE_KEYS.find((o2) => o2[0] === root) || [root, 'C'])[1] + (isMin ? ' minor' : ' major'));
      const choices = shuffle(r, [prog, ...others]).map((p) => ({ id: p.n, label: p.n }));
      const q = { t: 'choose', kp: 'ch', want: prog.n, prog, root, preferFlat, keyLabel, choices, prompt: 'Listen: which numbers were those four chords?' };
      const cc = changeChords(q);
      q.say = `${prog.n}. In ${cc.key} that is ${cc.chords.join(', ')}.`;
      q.play = prog.c.map(([e, n], i) => { const s = root + (e > 7 ? e - 12 : e); return { midis: [...IV_QUAL[n].semis.map((x) => s + x), s + 12], at: i * 2, len: 1.9 }; });
      return q;
    }
    return null;
  }
  /** Mode-preserving tonic-establishing cadence, voiced near middle C. */
  function cadence(M) {
    const tp = M.K.tonicPc, base = 48 + (tp > 5 ? tp - 12 : tp), mi = M.third === 'min', sc = String((M.ctx && M.ctx.scale) || '');
    const ch = (root, q) => [base + root, ...q.map((x) => base + root + x + 12)];
    const MAJ = [0, 4, 7], MIN = [0, 3, 7];
    if (sc === 'dorian') return [{ midis: ch(0, MIN), at: 0, len: 1.4 }, { midis: ch(5, MAJ), at: 1.5, len: 1.4 }, { midis: ch(10, MAJ), at: 3, len: 1.4 }, { midis: ch(0, MIN), at: 4.5, len: 1.6 }];
    if (sc === 'phrygian') return [{ midis: ch(0, MIN), at: 0, len: 1.4 }, { midis: ch(8, MAJ), at: 1.5, len: 1.4 }, { midis: ch(1, MAJ), at: 3, len: 1.4 }, { midis: ch(0, MIN), at: 4.5, len: 1.6 }];
    if (sc === 'lydian') return [{ midis: ch(0, MAJ), at: 0, len: 1.4 }, { midis: ch(2, MAJ), at: 1.5, len: 1.4 }, { midis: ch(7, MAJ), at: 3, len: 1.4 }, { midis: ch(0, MAJ), at: 4.5, len: 1.6 }];
    if (sc === 'mixolydian') return [{ midis: ch(0, MAJ), at: 0, len: 1.4 }, { midis: ch(10, MAJ), at: 1.5, len: 1.4 }, { midis: ch(5, MAJ), at: 3, len: 1.4 }, { midis: ch(0, MAJ), at: 4.5, len: 1.6 }];
    if (mi && sc !== 'harmonicMinor' && sc !== 'melodicMinor') return [{ midis: ch(0, MIN), at: 0, len: 1.4 }, { midis: ch(8, MAJ), at: 1.5, len: 1.4 }, { midis: ch(10, MAJ), at: 3, len: 1.4 }, { midis: ch(0, MIN), at: 4.5, len: 1.6 }];
    const I = mi ? MIN : MAJ, IV = mi ? MIN : MAJ, V = MAJ;
    return [{ midis: ch(0, I), at: 0, len: 1.4 }, { midis: ch(5, IV), at: 1.5, len: 1.4 }, { midis: ch(7, V), at: 3, len: 1.4 }, { midis: ch(0, I), at: 4.5, len: 1.6 }];
  }

  // ---------------------------------------------------------------- running a round
  function startRound() {
    let R;
    try { R = makeRound(); } catch (e) { console.warn('Practice: round failed', e); }
    if (!R || !R.qs.length) {
      // trust 2: say what is missing and offer the nearest key where this level has something, rather than a dead end
      const near = nearestKey();
      be(S.stage, l('p', { class: 'iv-note' }, near ? `This level has nothing to practise in this key on this neck. It does in ${near.name}.` : 'This level has nothing to practise on this neck in any key. Try another level, or change the instrument or the capo.'),
        l('div', { class: 'iv-row' },
          near ? W({ k: 'x3-near', label: `Try ${near.name}`, kind: 'is-primary', onClick: () => api.context.set({ tonic: near.tonic }) }) : null,
          W({ k: 'x3-ctx', label: 'Change key or instrument', kind: 'is-quiet', onClick: () => api.openContext() })));
      return;
    }
    S.R = R; S.fb = null; S.playIt = null;
    S.run = { stop: () => { clearInterval(S.clockT); S.clockT = 0; clearTimeout(S.lookT); } };
    S.onNote = (ev) => heard(ev.midi, ev);
    drawQ();
  }
  /** The closest key round the circle of fifths in which this level makes a round, or null. */
  function nearestKey() {
    try {
      const ctx = api.context.get(), tp = fe(ctx.tonic, ctx.scale).tonicPc;
      for (const step of [7, 5, 2, 10, 9, 3, 4, 8, 11, 1, 6]) {
        const pc = mod(tp + step, 12), tonic = Je(pc, ctx.scale), c2 = Object.assign({}, ctx, { tonic });
        if (makeRound({ ctx: c2, seed: 1 }).qs.length) return { tonic, name: fe(tonic, ctx.scale).name() };
      }
    } catch (e) {}
    return null;
  }
  const Q = () => S.R && S.R.qs[S.R.i];
  const listening = () => mem.listen.on && Listen.state === 'live' && spec().ear;
  function drawQ() {
    const R = S.R;
    if (!R || !S.stage) return;
    if (R.i >= R.qs.length) return be(S.stage, summary());
    const q = Q(), st = R.st, a = S.fb && S.fb.i === R.i;
    if (S.playIt && S.playIt.R === R && S.playIt.i === R.i) return drawPlayIt();
    const pips = R.qs.length > 1 ? l('div', { class: 'iv-pr-progress', role: 'progressbar', 'aria-valuemin': 0, 'aria-valuemax': R.qs.length, 'aria-valuenow': R.i, 'aria-label': 'Progress' },
      R.qs.map((_, k) => l('span', { class: `iv-pr-pip${k < R.answers.length ? (R.answers[k].ok ? ' is-ok' : ' is-miss') : ''}${k === R.i ? ' is-now' : ''}` }))) : null;
    let body = null, board = false, prompt = q.prompt;
    if (q.t === 'choose') body = chooser(q, a);
    // app audit v1: a question about a marked note shows the neck with the mark ("Name the note" said "a note is
    // marked" and drew no neck; drawBoard already knew how to draw it)
    if (q.t === 'choose' && q.s != null) board = true;
    if (q.t === 'set') { board = true; prompt = `${q.prompt} ${st.found.length ? `${st.found.length} of ${q.targets.length} found.` : ''}`; body = a ? null : l('div', { class: 'iv-row' }, W({ k: 'pr-done', label: 'I’ve found them all', icon: 'check', onClick: () => { const ok = q.targets.length > 0 && st.found.length === q.targets.length; answer(ok, ok ? `All ${q.targets.length}. Notice the octave shapes that join them.` : `${st.found.length} of ${q.targets.length}. The ones you missed are ringed.`); } })); }
    if (q.t === 'one') board = true;
    if (q.t === 'seq') {
      board = true;
      const looking = q.show === 'look' && !st.shown;
      if (looking && !st.lookStarted) { st.lookStarted = true; clearTimeout(S.lookT); S.lookT = setTimeout(() => { st.shown = true; drawQ(); }, q.look || 4000); setTimeout(() => playSeq(q, true), 300); }
      prompt = looking ? `${q.prompt} Look now…` : `${q.prompt}${st.k ? ` ${st.k} of ${q.seq.length}.` : ''}`;
      body = a ? null : l('div', { class: 'iv-row' },
        q.play ? W({ k: 'pr-hear', label: 'Hear it again', icon: 'ear', onClick: () => playSeq(q) }) : null,
        q.show === 'look' && st.shown ? null : null,
        W({ k: 'pr-showme', label: 'Show me', kind: 'is-quiet', onClick: () => answer(false, `Here it is. Play it once more with the marks, then try the next one without.`, { reveal: true }) }));
      if (q.play && !st.heard) { st.heard = true; setTimeout(() => playSeq(q), 300); }
    }
    if (q.t === 'clock') return drawClock();
    if (q.play && q.t === 'choose' && !st.heard && !a) { st.heard = true; setTimeout(() => playQ(q), 250); }
    const fbx = a ? l('div', { class: `iv-pr-fb ${S.fb.ok ? 'is-ok' : 'is-miss'}`, role: 'status' }, Be(S.fb.ok ? 'check' : 'close'), l('p', null, l('strong', null, S.fb.ok ? 'Yes. ' : 'Not quite. '), S.fb.text)) : null;
    // practice next v1: a miss plays your answer beside the right one, from the same note, then asks you to find it
    const cx = a && !S.fb.ok ? contrastOf(R, q, S.fb.pick) : null;
    const both = cx ? l('div', { class: 'iv-x3-both' },
      l('p', { class: 'iv-note' }, cx.say),
      l('div', { class: 'iv-row' },
        W({ k: 'pr-yours', label: `Yours: ${cx.yoursLabel}`, icon: 'ear', kind: 'is-small', onClick: () => playEv(cx.yours) }),
        W({ k: 'pr-answer', label: `The answer: ${cx.rightLabel}`, icon: 'ear', kind: 'is-small is-ink', onClick: () => playEv(cx.right) }),
        cx.find ? W({ k: 'pr-playit', label: 'Play it', icon: 'play', kind: 'is-small', onClick: () => startPlayIt(R, cx.find) }) : null)) : null;
    const pullRow = a && q.resolveEv ? l('div', { class: 'iv-row', style: 'margin-top:6px' },
      W({ k: 'pr-hear-pull', label: 'Hear pull home', icon: 'ear', kind: 'is-small', onClick: () => playEv(q.resolveEv) }),
      W({ k: 'pr-playit-deg', label: 'Play it on neck', icon: 'play', kind: 'is-small is-quiet', onClick: () => { const tp = R.M.K.tonicPc, at = (p) => 60 + mod(p - tp, 12) + (tp > 5 ? tp - 12 : tp); startPlayIt(R, { from: at(tp), want: at(q.want), prompt: `Home is ${R.M.nm(at(tp))}. Play ${R.M.K.spell(q.want + 60).degree} (${R.M.nm(at(q.want))}) near it.`, ok: `There is ${R.M.K.spell(q.want + 60).degree} in ${R.M.K.name()}.` }); } })) : null;
    const next = a ? W({ k: 'pr-next', label: R.i === R.qs.length - 1 ? 'See how it went' : 'Next', icon: 'next', kind: 'is-primary', onClick: () => { R.i++; R.st = fresh(); S.fb = null; drawQ(); } }) : null;
    S.boardHost = S.boardHost && S.boardHost.isConnected ? S.boardHost : l('div', { class: 'iv-pr-neck' });
    const ph = listening() && !a ? (q.t === 'choose' ? (q.hint ? `Tap the answer, ${q.hint}.` : null) : 'Play it: the app is listening.') : null;
    const keepX = S.board && S.board.host === S.boardHost && S.board.scroller ? S.board.scroller.scrollLeft : null;
    be(S.stage, l('section', { class: 'iv-pr-q', 'aria-live': 'polite' }, pips, l('p', { class: 'iv-pr-prompt' }, prompt), ph ? l('p', { class: 'iv-x3-playhint' }, ph) : null, board ? S.boardHost : null, body, fbx, pullRow, both, l('div', { class: 'iv-row iv-pr-foot' }, next)));
    if (keepX != null && board && S.board.scroller.isConnected) S.board.scroller.scrollLeft = keepX;
    board && requestAnimationFrame(() => drawBoard(q, a));
    a && S.stage.querySelector('[data-k="pr-next"]')?.focus({ preventScroll: true });
  }
  function chooser(q, a) {
    const st = S.R.st;
    // practice fixes v1 (1 Dec 2026): once answered, the right key turns to ink stock (is-on, "what is chosen") and the
    // others stay in place, dimmed by .is-answered. They were disabled, and the cut-paper :disabled rule faded the right
    // answer to half and drew its label in its own background colour, so the answer vanished.
    if (q.notes) return l('div', { class: `iv-pr-notes${a ? ' is-answered' : ''}`, role: 'group', 'aria-label': 'Note names' }, Array.from({ length: 12 }, (_, m) => {
      const right = a && m === q.pc, wrong = a && m === S.fb.pick && !S.fb.ok;
      return l('button', { type: 'button', class: `iv-pr-note${right ? ' is-right is-on' : ''}${wrong ? ' is-wrong' : ''}`, 'aria-disabled': a ? 'true' : null, 'data-k': `pr-note-${m}`, onclick: () => a || answer(m === q.pc, `${S.R.M.nm(q.pc + 60)}. ${hintFor(q)}`, { pick: m }) }, S.R.M.nm(m + 60));
    }));
    if (q.multi) {
      const set = new Set(st.picks), sc = q.sc;
      return l('div', null,
        l('div', { class: `iv-pr-notes${a ? ' is-answered' : ''}` }, Array.from({ length: 12 }, (_, v) => {
          const on = set.has(v);
          return l('button', { type: 'button', 'aria-pressed': String(on), class: `iv-pr-note${on && !a ? ' is-on' : ''}${a && q.want.includes(v) ? ' is-right is-on' : ''}${a && on && !q.want.includes(v) ? ' is-wrong' : ''}`, 'aria-disabled': a ? 'true' : null, 'data-k': `pr-tri-${v}`, onclick: () => { if (a) return; on ? set.delete(v) : set.add(v); st.picks = [...set]; drawQ(); } }, F(sc.spell(v + 60).sp));
        })),
        a ? null : l('div', { class: 'iv-row' }, W({ k: 'pr-check', label: 'Check', icon: 'check', kind: 'is-ink', disabled: set.size !== q.multi, onClick: () => { const ok = q.want.every((x) => set.has(x)) && set.size === q.multi; answer(ok, q.say, { play: [q.want.map((p, i) => 48 + mod(p - q.want[0], 12) + q.want[0] % 12)] }); } })));
    }
    if (q.seq2) {
      return l('div', null,
        l('div', { class: 'iv-row' }, W({ k: 'pr-hear', label: 'Hear it again', icon: 'ear', onClick: () => playQ(q) })),
        l('p', { class: 'iv-note' }, st.picks.length ? `First: ${q.choices.find((c) => c.id === st.picks[0]).label}. Now the second.` : 'Pick the first, then the second.'),
        l('div', { class: `iv-pr-choices${a ? ' is-answered' : ''}` }, q.choices.map((c) => l('button', { type: 'button', class: `iv-btn${a && q.seq2.includes(c.id) ? ' is-right is-ink' : ''}`, 'aria-disabled': a ? 'true' : null, 'data-k': `pr-d-${c.id}`, onclick: () => {
          if (a) return;
          st.picks.push(c.id);
          if (st.picks.length < 2) return drawQ();
          answer(st.picks[0] === q.seq2[0] && st.picks[1] === q.seq2[1], q.say);
        } }, c.label))));
    }
    return l('div', null,
      q.play ? l('div', { class: 'iv-row' }, W({ k: 'pr-hear', label: 'Hear it again', icon: 'ear', onClick: () => playQ(q) })) : null,
      l('div', { class: `iv-pr-choices${a ? ' is-answered' : ''}` }, q.choices.map((c, ci) => l('button', { type: 'button', class: `iv-btn${a && c.id === q.want ? ' is-right is-ink' : ''}${a && c.id === S.fb.pick && !S.fb.ok ? ' is-wrong' : ''}`, 'aria-disabled': a ? 'true' : null, 'data-k': `pr-${q.kp || 'c'}-${q.kp === 'ch' ? ci : String(c.id).replace(/[^a-z0-9]/gi, '')}`, onclick: () => answer(c.id === q.want, q.say, { pick: c.id }) }, c.label))));
  }
  const hintFor = (q) => hintText(S.R.M, q.s, q.f);
  // trust 2 (F-058): count from where the string starts, and name its octave there. The banjo's short string starts at
  // fret 5 (its open G), so fret 10 is five up and its octave is fret 17; with a capo, a string starts at the capo.
  // It counted from the nut on every string: "ten frets from the open G" for fret 10.
  function hintText(M, s, f) {
    const I = M.I, st = M.lo(s), d = f - st, oct = st + 12, n0 = M.nm(M.at(s, st));
    const from = st === 0 ? `the open ${n0}` : st === I.minFret && !((I.starts && I.starts[s]) > I.minFret) ? `the capo (${n0}, fret ${st})` : `the open ${n0} at fret ${st}, where this string starts`;
    if (d === 0) return st === 0 ? 'Open strings are the landmarks everything else is counted from.' : `This string starts here, at fret ${st}: the landmark everything on it is counted from.`;
    if (f === oct) return st === 0 ? 'Fret 12 is the open string an octave higher.' : `Fret ${oct} is this string’s first note an octave higher.`;
    return `Count up ${d} fret${d > 1 ? 's' : ''} from ${from}${d >= 5 && f < oct ? `, or down ${oct - f} from fret ${oct}` : ''}.`;
  }
  function playQ(q) { try { api.audio.playScore(q.play, { tempo: ['deg', 'deg2', 'home'].includes(S.R.kind) ? 96 : 80, owner: 'Practice', label: 'Listen' }); } catch (e) {} }
  function playSeq(q, look) {
    const ev = (q.play || q.seq.map((x, j) => ({ midi: x.midi, at: j * 0.6, len: 0.55 }))).map((x, j) => Object.assign({}, x, { id: q.seq[j] ? `${q.seq[j].s}:${q.seq[j].f}` : null }));
    try {
      api.audio.playScore(ev, { tempo: 80, owner: 'Practice', label: look ? 'Watch' : 'Listen', onStep: look ? (e) => { S.lit = e.id; drawBoard(Q(), false); setTimeout(() => { S.lit = null; S.R && drawBoard(Q(), false); }, 360); } : null });
    } catch (e) {}
  }
  function answer(ok, text, { pick: p, play, reveal } = {}) {
    const R = S.R;
    if (!R || (S.fb && S.fb.i === R.i)) return;
    R.answers[R.i] = { ok, pick: p };
    S.fb = { i: R.i, ok, pick: p, text, reveal: reveal || !ok };
    if (play) try { api.audio.audition(play[0] || play); } catch (e) {}
    ok ? feel('snap', 0.6) : null;
    if (R.i === R.qs.length - 1) finish();
    drawQ();
  }
  function finish() {
    const R = S.R, got = R.answers.filter((x) => x && x.ok).length;
    if (R.again) return;
    // practice next v1: a round of your own set is kept beside the ladder, not on it (it would pass a level it didn't ask)
    if (S.custom) { mem.custom = mem.custom || {}; mem.custom[S.id] = { set: S.custom, last: [got, R.qs.length], at: Date.now() }; save(); emit({ engine: 'qc', id: S.id, level: 0, got, of: R.qs.length }); return; }
    record(S.id, S.lv, got, R.qs.length);
    emit({ engine: 'qc', id: S.id, level: S.lv, got, of: R.qs.length });
  }
  // a tap on the neck
  function tap(s, f) {
    const R = S.R, q = Q();
    if (!R || !q) return;
    const m = R.M.at(s, f);
    try { api.audio.audition(m); } catch (e) {}
    if (S.playIt && S.playIt.R === R && S.playIt.i === R.i) return playItTake({ s, f, midi: m });
    if (S.fb && S.fb.i === R.i) return;
    take(q, { s, f, midi: m });
  }
  /**
   * F-045 Same-String & Multi-Unison Pitch-Check Guard:
   * 1. Prevents one heard pitch in `set` rounds from crediting multiple unison strings on a single attack.
   * 2. Guards `one` unison rounds ("same note on another string") against crediting the marked prompt string itself
   *    when string channel (`ev.string`) or open-vs-fretted harmonic brightness (`ev.bright`) identifies the prompt string.
   */
  function checkSameStringGuard(q, ev, st = {}) {
    if (!q || !ev) return { blocked: false };
    const midi = ev.midi;
    const nowMs = ev.nowMs != null ? ev.nowMs : (ev.t != null ? ev.t * 1000 : Date.now());
    if (q.t === 'set') {
      const unfound = (q.targets || []).filter((x) => x.midi === midi && !(st.found || []).includes(`${x.s}:${x.f}`));
      if (!unfound.length) return { blocked: false, target: null };
      if (st.lastHeardMidi === midi && st.lastHeardAt && (nowMs - st.lastHeardAt) < 260) {
        return { blocked: true, reason: 'unison-sustain', say: 'Pluck the next unison string cleanly.' };
      }
      const refFret = typeof st.lastFret === 'number' ? st.lastFret : 3;
      const chosen = unfound.slice().sort((a, b) => Math.abs((a.f || 0) - refFret) - Math.abs((b.f || 0) - refFret))[0];
      return { blocked: false, target: chosen, nowMs };
    }
    if (q.t === 'one' && q.s != null && q.midi === q.want && midi === q.want) {
      const evStr = typeof ev.string === 'number' ? ev.string : (typeof ev.channel === 'number' ? ev.channel : null);
      if (evStr !== null && evStr === q.s) {
        return { blocked: true, reason: 'same-string', say: 'That’s the marked string. Play the same pitch on another string.' };
      }
      if (typeof ev.bright === 'number' && !st.unisonWarned && Array.isArray(q.targets) && q.targets.length) {
        const minTargetF = Math.min(...q.targets.map((t) => t.f || 0));
        const maxTargetF = Math.max(...q.targets.map((t) => t.f || 0));
        if ((q.f || 0) <= 1 && minTargetF >= (q.f || 0) + 4 && ev.bright >= 0.42) {
          return { blocked: true, warnOnce: true, reason: 'open-timbre-on-marked', say: 'That sounds like the marked open/low string — fret the unison on a neighbouring thicker string.' };
        }
        if ((q.f || 0) >= 5 && maxTargetF <= 1 && ev.bright <= 0.14) {
          return { blocked: true, warnOnce: true, reason: 'fretted-timbre-on-marked', say: 'That sounds like the marked fretted string — play the open/low unison string.' };
        }
      }
    }
    return { blocked: false };
  }

  // a note heard (Listen): find the place it most likely came from (with F-045 guard & Wait Mode chord resolution)
  function heard(midi, meta = null) {
    const R = S.R, q = Q();
    const ev = meta && typeof meta === 'object' ? meta : { midi };
    if (S.playIt && R && S.playIt.R === R && S.playIt.i === R.i) return playItTake({ s: -1, f: -1, midi });
    if (!R || !q || (S.fb && S.fb.i === R.i)) return;
    if (q.t === 'choose') {
      if (q.listen && q.listen.pc != null) {
        const ok = mod(midi, 12) === q.listen.pc;
        if (ok && waitModeOn()) fireWaitResolutionChord(midi);
        return answer(ok, q.notes ? `${R.M.nm(q.pc + 60)}. ${hintFor(q)}` : q.say, { pick: q.notes || q.kp === 'd' ? mod(midi, 12) : null });
      }
      // practice next v1: what you played becomes your answer, so Hear both can play it beside the right one
      if (q.listen && q.listen.midi != null) { const d = Math.abs(midi - q.a), p = q.kp === 'iv' && d >= 1 && d <= 12 ? d : null; return answer(midi === q.listen.midi, `${q.say}${midi !== q.listen.midi ? ` You played ${noteName(midi)}.` : ''}`, { pick: p }); }
      if (q.listen && q.listen.seq) { const st = R.st; st.picks.push(mod(midi, 12)); if (st.picks.length < 2) return drawQ(); return answer(st.picks[0] === q.listen.seq[0] && st.picks[1] === q.listen.seq[1], q.say); }
      return;
    }
    if (q.t === 'set') {
      const hit = q.targets.filter((x) => x.midi === midi);
      if (!hit.length) return missAt(null, `That’s ${R.M.nm(midi)}.`);
      const g = checkSameStringGuard(q, ev, R.st);
      if (g.blocked) return;
      const target = g.target || hit.find((x) => !R.st.found.includes(`${x.s}:${x.f}`));
      if (!target) return;
      R.st.lastHeardMidi = midi;
      R.st.lastHeardAt = g.nowMs || Date.now();
      R.st.lastFret = target.f;
      R.st.found.push(`${target.s}:${target.f}`);
      if (waitModeOn()) fireWaitResolutionChord(midi);
      const allFound = q.targets.every((x) => R.st.found.includes(`${x.s}:${x.f}`));
      if (allFound) return answer(true, `Every ${R.M.nm(q.pc + 60)}, ${words(q.targets.length)} places found.`);
      feel('tick', 0.4);
      return drawQ();
    }
    if (q.t === 'one') {
      const g = checkSameStringGuard(q, ev, R.st);
      if (g.blocked) {
        if (g.warnOnce) R.st.unisonWarned = true;
        return missAt({ s: q.s, f: q.f }, g.say);
      }
      const t = q.targets.find((x) => x.midi === midi);
      if (t && waitModeOn()) fireWaitResolutionChord(midi);
      return t ? take(q, t, true) : missAt(null, `That’s ${noteName(midi)}.`);
    }
    if (q.t === 'seq') { const want = q.seq[R.st.k]; const t = want && want.midi === midi ? want : { s: -1, f: -1, midi }; return take(q, t, true); }
    if (q.t === 'clock' && S.clock) { const c = S.clock.cur; if (c && c.targets.some((x) => x.midi === midi)) { if (waitModeOn()) fireWaitResolutionChord(midi); return clockHit(); } }
  }
  function take(q, p, byEar) {
    const R = S.R, st = R.st, key = `${p.s}:${p.f}`;
    if (q.t === 'set') {
      if (mod(p.midi, 12) === q.pc && (q.one == null || p.s === q.one) && !st.found.includes(key)) { st.found.push(key); feel('tick', 0.4); drawQ(); }
      else if (mod(p.midi, 12) !== q.pc) missAt(p, `That’s ${R.M.nm(p.midi)}.`);
      else if (q.one != null && p.s !== q.one) missAt(p, `Stay on string ${R.M.sn(q.one)}.`);
      return;
    }
    if (q.t === 'one') {
      const ok = q.targets.some((x) => x.s === p.s && x.f === p.f) || (byEar && q.want === p.midi);
      if (ok) { if (!byEar && waitModeOn()) fireWaitResolutionChord(p.midi); st.found = [key]; return answer(true, `${R.M.nm(q.want)}${p.s >= 0 ? ` at string ${R.M.sn(p.s)}, ${p.f ? `fret ${p.f}` : 'open'}` : ''}.${q.want !== q.midi ? ' Same letter, twelve frets apart in sound.' : ''}`); }
      if (p.s === q.s && p.f === q.f) return missAt(p, 'That’s the marked one. Find another.');
      return answer(false, `That’s ${noteName(p.midi)}. ${q.targets.length > 1 ? 'The places are' : 'The place is'} ringed.`);
    }
    if (q.t === 'seq') {
      const want = q.seq[st.k];
      const ok = want && (byEar ? want.midi === p.midi : q.any ? want.midi === p.midi : (want.s === p.s && want.f === p.f) || (want.midi === p.midi && (!q.win || (p.f >= q.win.from - 1 && p.f <= q.win.to + 1))));
      if (ok) {
        st.found.push(p.s >= 0 ? key : `${want.s}:${want.f}`); st.k++; feel('tick', 0.3);
        if (st.k >= q.seq.length) return answer(st.errs === 0, st.errs === 0 ? (q.kind === 'memory' ? 'Every note, in order, from memory.' : q.kind === 'back' ? 'Every note, by ear.' : 'Clean, in order.') : `In order, with ${words(st.errs)} wrong note${st.errs > 1 ? 's' : ''} on the way. Again, slower, until it’s clean.`);
        return drawQ();
      }
      st.errs++;
      return missAt(p.s >= 0 ? p : null, `That’s ${noteName(p.midi)}. ${q.kind === 'posrand' || q.kind === 'anywhere' ? 'Keep to the position.' : 'Try again.'}`);
    }
  }
  function missAt(p, text) {
    const R = S.R;
    R.st.marks = p ? [{ s: p.s, f: p.f }] : [];
    say(text); feel('miss', 0.3);
    S.flash = text; drawQ();
    setTimeout(() => { if (S.R === R) { R.st.marks = []; S.flash = null; drawQ(); } }, 800);
  }
  function drawBoard(q, a) {
    const R = S.R;
    if (!R || !q || !S.boardHost || !S.boardHost.isConnected) return;
    const M = R.M, I = M.I, st = R.st, prefs = api.context.prefs(), notes = [];
    const lab = (m) => (prefs.labels === 'blank' ? '' : M.nm(m));
    const view = q.view || { from: 0, to: M.top };
    if (q.t === 'choose' && q.s != null) notes.push({ id: `${q.s}:${q.f}`, s: q.s, f: q.f, kind: 'note', ring: 'selected', label: a ? M.nm(q.midi) : '?' });
    if (q.t === 'one') notes.push({ id: `${q.s}:${q.f}`, s: q.s, f: q.f, kind: 'tonic', ring: 'selected', label: M.nm(q.midi) });
    if (q.t === 'seq') {
      const looking = q.show === 'look' && !st.shown;
      const show = a && S.fb.reveal ? q.seq : looking ? q.seq : q.show === 'start' ? [q.seq[0]] : [];
      show.forEach((x, j) => notes.push({ id: `${x.s}:${x.f}`, s: x.s, f: x.f, kind: j === 0 ? 'tonic' : 'note', ring: looking && S.lit === `${x.s}:${x.f}` ? 'selected' : undefined, label: looking || (a && S.fb.reveal) ? String(j + 1) : q.show === 'start' && j === 0 ? M.nm(x.midi) : '' }));
    }
    for (const k of st.found) { if (notes.some((n) => n.id === k)) continue; const [s, f] = k.split(':').map(Number); if (s < 0) continue; notes.push({ id: k, s, f, kind: 'note', label: lab(M.at(s, f)) }); }
    if (a && (q.t === 'set' || q.t === 'one')) for (const x of q.targets) if (!st.found.includes(`${x.s}:${x.f}`)) notes.push({ id: `${x.s}:${x.f}`, s: x.s, f: x.f, kind: 'note', ring: 'octave', label: lab(x.midi) });
    const marks = (st.marks || []).map((p) => ({ id: `m${p.s}:${p.f}`, s: p.s, f: p.f, kind: 'miss' }));
    const compact = q.t === 'choose' && innerHeight < 1000 && innerHeight > innerWidth;
    S.boardHost.style.minHeight = compact ? '0' : '';
    const scene = {
      label: 'Practice board', inst: { strings: I.strings, tuning: I.tuning, frets: Math.min(I.frets, Math.max(view.to, 12)), capo: I.capo }, neck: { from: view.from, to: view.to },
      orientation: 'h', leftHanded: R.ctx.hand === 'left', fretNumbers: 'physical', stringNames: I.openSpellings.map((p) => F(p)), notes, regions: q.onString != null ? [{ id: 'lane', s: q.onString, from: view.from, to: view.to, tone: 'cur' }] : q.one != null ? [{ id: 'lane', s: q.one, from: 0, to: M.top, tone: 'cur' }] : [],
      links: [], steps: [], ribbons: [], badges: [], marks, annotations: [], rail: null, isolate: null, activeString: q.onString != null ? q.onString : q.one != null ? q.one : null,
      // app audit v1: naming a marked note keeps the neck compact on a phone, so both rows of answers stay in view
      stringSpacing: innerHeight < 480 && innerWidth > innerHeight ? Math.max(24, Math.min(32, Math.floor((innerHeight - 200) / 6))) : compact ? 30 : undefined,
      describe: (s, f) => `String ${I.strings - s}, ${f ? `fret ${f}` : 'open'}`,
    };
    if (!S.board || S.board.host !== S.boardHost) { S.board = tt(S.boardHost, { onCell: (s, f) => tap(s, f) }); S.board.host = S.boardHost; }
    S.board.update(scene);
    if (!S.board.view || S.board.view.from !== view.from || S.board.view.to !== view.to) { S.board.fitRange(view); S.board.view = view; }
    // app audit v1: the marked note is on screen when the question opens (a phone shows about six of the twelve frets)
    const mk = (q.t === 'choose' || q.t === 'one') && q.s != null ? `${R.i}:${q.s}:${q.f}` : null;
    if (mk && S.board.mark !== mk) {
      const sw = S.board.scroller && S.board.scroller.clientWidth, fw = S.board.fw;
      // sizes not known yet (the board was just attached): try again next frame rather than giving up on this question
      if (!sw || !fw) return void requestAnimationFrame(() => S.R === R && Q() === q && drawBoard(q, a));
      S.board.mark = mk;
      if ((view.to - view.from + 1) * fw > sw) S.board.fitRange(view, { center: Math.max(0, q.f - 0.5), animate: false });
    }
  }
  // ---------------------------------------------------------------- hear both, play it, your set (practice next v1)
  // After a miss: your answer and the right one, from the same note, so the only difference is the one that matters.
  // Then Play it: the neck shows where to start and you find the note that decided it (tap, or play with Listen on).
  const DEC = { 1: 'minor second', 2: 'second', 3: 'minor third', 4: 'major third', 5: 'fourth', 6: 'flat fifth', 8: 'sharp fifth', 9: 'sixth', 10: 'flat seventh', 11: 'major seventh' };
  function contrastOf(R, q, p) {
    if (p == null || !q || q.t !== 'choose' || q.seq2) return null;
    if (q.kp === 'iv' && IV_NAMES[p]) {
      const second = q.down ? q.a - p : q.a + p;
      const yours = q.together ? [{ midis: [q.a, second], at: 0, len: 2 }] : [{ midi: q.a, at: 0, len: 0.9 }, { midi: second, at: 1, len: 1.2 }];
      const d = Math.abs(q.semis - p);
      return { yours, right: q.play, yoursLabel: IV_NAMES[p], rightLabel: IV_NAMES[q.semis],
        say: `Both start on ${R.M.nm(q.a)}. Yours is ${words(d)} fret${d > 1 ? 's' : ''} ${p > q.semis ? 'wider' : 'narrower'}: listen for the gap.`,
        find: { from: q.a, want: q.b, prompt: `Start on ${R.M.nm(q.a)} and find the ${IV_NAMES[q.semis]} ${q.down ? 'below' : 'above'} it.`, ok: `That’s the ${IV_NAMES[q.semis]}.` } };
    }
    if (q.kp === 'q' && IV_QUAL[p]) {
      const root = q.play[0].midis[0], want = IV_QUAL[q.want].semis, mine = IV_QUAL[p].semis, x = want.find((v) => !mine.includes(v));
      return { yours: [{ midis: mine.map((v) => root + v), at: 0, len: 2 }], right: q.play, yoursLabel: IV_QUAL[p].name, rightLabel: IV_QUAL[q.want].name,
        say: x != null ? `Same root, ${R.M.nm(root)}. One note tells them apart: the ${DEC[x] || 'note'} above it.` : `Same root, ${R.M.nm(root)}. Listen to the top of the chord.`,
        find: x != null ? { from: root, want: root + x, prompt: `Start on ${R.M.nm(root)}, the root. Find the ${DEC[x]} that made it ${IV_QUAL[q.want].name.toLowerCase()}.`, ok: `That note is what made it ${IV_QUAL[q.want].name.toLowerCase()}.` } : null };
    }
    if (q.kp === 'd' && q.want != null && q.play) {
      const tp = R.M.K.tonicPc, at = (pc) => 60 + mod(pc - tp, 12) + (tp > 5 ? tp - 12 : tp);
      const head = q.play.slice(0, -1), last = q.play[q.play.length - 1];
      const lab = (pc) => R.M.K.spell(pc + 60).degree;
      return { yours: head.concat([Object.assign({}, last, { midi: at(p) })]), right: q.play, yoursLabel: lab(p), rightLabel: lab(q.want),
        say: `The same cadence, then ${lab(p)} and ${lab(q.want)}: ${R.M.nm(at(p))} against ${R.M.nm(at(q.want))}.`,
        find: { from: at(tp), want: at(q.want), prompt: `Home is ${R.M.nm(at(tp))}. Find ${lab(q.want)} (${R.M.nm(at(q.want))}) near it.`, ok: `${lab(q.want)}: that’s where it sits from home.` } };
    }
    return null;
  }
  function playEv(ev) { try { api.audio.playScore(ev, { tempo: S.R && ['deg', 'home'].includes(S.R.kind) ? 96 : 80, owner: 'Practice', label: 'Listen' }); } catch (e) {} }
  // a start place and the places to find, an octave moved if the instrument can't reach them (a bass, a uke)
  function findPlaces(M, from, want) {
    for (const sh of [0, -12, 12, -24, 24]) {
      const st = M.places((m) => m === from + sh), tg = M.places((m) => m === want + sh);
      if (!st.length || !tg.length) continue;
      let best = null;
      for (const a of st) for (const b of tg) { const d = Math.abs(a.f - b.f) + (b.s === a.s ? 0 : 0.5) + a.f * 0.02; if (!best || d < best.d) best = { d, a }; }
      const near = tg.filter((b) => Math.abs(b.f - best.a.f) <= 5);
      return { start: best.a, targets: near.length ? near : tg, want: want + sh };
    }
    return null;
  }
  function startPlayIt(R, find) {
    const P = findPlaces(R.M, find.from, find.want);
    if (!P) return;
    S.playIt = Object.assign({ R, i: R.i, done: false, marks: [] }, find, P);
    drawQ();
  }
  function playItTake(p) {
    const P = S.playIt;
    if (!P || P.done) return;
    const ok = P.targets.some((x) => x.s === p.s && x.f === p.f) || (p.s < 0 && p.midi === P.want);
    if (ok) {
      P.done = true; P.hit = p.s >= 0 ? p : P.targets[0]; feel('snap', 0.6);
      if (waitModeOn()) fireWaitResolutionChord(P.want);
      else { try { api.audio.audition([P.start.midi, P.want]); } catch (e) {} }
      drawQ(); return;
    }
    P.marks = p.s >= 0 ? [p] : []; P.flash = `That’s ${noteName(p.midi)}.`; feel('miss', 0.3); drawQ();
    setTimeout(() => { if (S.playIt === P) { P.marks = []; P.flash = null; drawQ(); } }, 800);
  }
  function drawPlayIt() {
    const P = S.playIt, R = P.R, M = R.M, I = M.I;
    S.boardHost = S.boardHost && S.boardHost.isConnected ? S.boardHost : l('div', { class: 'iv-pr-neck' });
    const back = () => { S.playIt = null; drawQ(); };
    be(S.stage, l('section', { class: 'iv-pr-q', 'aria-live': 'polite' },
      l('p', { class: 'iv-pr-prompt' }, P.done ? P.ok : P.flash || P.prompt),
      listening() && !P.done ? l('p', { class: 'iv-x3-playhint' }, 'Play it: the app is listening.') : null,
      S.boardHost,
      l('div', { class: 'iv-row iv-pr-foot' },
        P.done ? null : W({ k: 'pr-playit-show', label: 'Show me', kind: 'is-quiet', onClick: () => { P.done = true; P.shown = true; P.ok = `There it is. Play the two notes once more before you go on.`; drawQ(); } }),
        W({ k: 'pr-playit-back', label: P.done ? 'Back to the question' : 'Back', icon: 'back', kind: P.done ? '' : 'is-quiet', onClick: back }),
        P.done ? W({ k: 'pr-next', label: R.i === R.qs.length - 1 ? 'See how it went' : 'Next', icon: 'next', kind: 'is-primary', onClick: () => { S.playIt = null; R.i++; R.st = fresh(); S.fb = null; drawQ(); } }) : null)));
    requestAnimationFrame(() => {
      if (!S.boardHost.isConnected || S.playIt !== P) return;
      const lo = Math.min(P.start.f, ...P.targets.map((x) => x.f)), hi = Math.max(P.start.f, ...P.targets.map((x) => x.f)), view = { from: Math.max(0, lo - 2), to: Math.min(I.frets, Math.max(hi + 2, lo + 6)) };
      const notes = [{ id: `${P.start.s}:${P.start.f}`, s: P.start.s, f: P.start.f, kind: 'tonic', label: M.nm(P.start.midi) }];
      if (P.done) for (const x of P.shown ? P.targets : [P.hit]) notes.push({ id: `${x.s}:${x.f}`, s: x.s, f: x.f, kind: 'note', ring: 'selected', label: M.nm(x.midi) });
      const scene = { label: 'Practice board', inst: { strings: I.strings, tuning: I.tuning, frets: Math.min(I.frets, Math.max(view.to, 12)), capo: I.capo }, neck: view, orientation: 'h', leftHanded: R.ctx.hand === 'left', fretNumbers: 'physical', stringNames: I.openSpellings.map((p) => F(p)),
        notes, regions: [], links: [], steps: [], ribbons: [], badges: [], marks: P.marks.map((p) => ({ id: `m${p.s}:${p.f}`, s: p.s, f: p.f, kind: 'miss' })), annotations: [], rail: null, isolate: null, activeString: null,
        describe: (s, f) => `String ${I.strings - s}, ${f ? `fret ${f}` : 'open'}` };
      if (!S.board || S.board.host !== S.boardHost) { S.board = tt(S.boardHost, { onCell: (s, f) => tap(s, f) }); S.board.host = S.boardHost; }
      S.board.update(scene);
      if (!S.board.view || S.board.view.from !== view.from || S.board.view.to !== view.to) { S.board.fitRange(view); S.board.view = view; }
    });
  }
  // Your set: the answers you mix up, as rounds of their own. A link's only= carries it (a teacher can send one).
  const CUSTOM = {
    'hear-interval': { qc: 'iv', all: () => [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((x) => ({ id: String(x), label: IV_NAMES[x] })) },
    'hear-chords': { qc: 'qual', all: () => Object.keys(IV_QUAL).map((x) => ({ id: x, label: IV_QUAL[x].name })) },
    'hear-degree': { qc: 'deg', all: () => { const M = model(api.context.get()); return Array.from({ length: 12 }, (_, x) => ({ id: String(x), label: `${M.K.spell(mod(M.K.tonicPc + x, 12) + 60).degree} · ${M.nm(mod(M.K.tonicPc + x, 12) + 60)}` })); } },
  };
  const customLevel = (id) => { const i = LV[id].findIndex((x) => x.qc === CUSTOM[id].qc && !(x.o && (x.o.down || x.o.together || x.o.letters))); return i >= 0 ? i + 1 : 1; };
  function customWords() {
    const C = CUSTOM[S.id], ids = String(S.custom).split(','), all = C ? C.all() : [];
    const names = ids.map((x) => (all.find((o) => o.id === x) || { label: x }).label);
    return `Your set: ${names.join(', ')}. Eight rounds from only these.`;
  }
  function useCustom(ids) {
    if (!CUSTOM[S.id] || ids.length < 2) return;
    S.custom = ids.join(','); S.lv = customLevel(S.id); S.picking = false;
    history.replaceState(null, '', `#/practice/${S.id}?only=${S.custom}${S.today ? '&today=1' : ''}`);
    S.q = Object.assign({}, S.q, { only: S.custom }); delete S.q.level;
    stopEngine(); render(); feel('snap', 0.4);
  }
  function setPicker() {
    const C = CUSTOM[S.id];
    if (!C) return null;
    if (!S.picking) return l('div', { class: 'iv-x3-setrow' },
      W({ k: 'x3-set', label: S.custom ? 'Change your set' : 'Choose your own set', icon: 'sliders', kind: 'is-link is-small', onClick: () => { S.picking = true; S.pick = S.custom ? String(S.custom).split(',') : []; render(); } }),
      S.custom ? W({ k: 'x3-set-off', label: 'Back to the ladder', kind: 'is-link is-small', onClick: () => { S.custom = null; S.q = Object.assign({}, S.q); delete S.q.only; history.replaceState(null, '', hrefOf(S.id, S.lv, S.today ? '&today=1' : '')); stopEngine(); render(); } }) : null);
    const pick = new Set(S.pick || []);
    return l('div', { class: 'iv-x3-setpick', role: 'group', 'aria-label': 'Your set' },
      l('p', { class: 'iv-note' }, 'Pick the ones you mix up, two or more.'),
      l('div', { class: 'iv-x3-chips' }, C.all().map((o) => l('button', { type: 'button', class: `iv-chip${pick.has(o.id) ? ' is-on' : ''}`, 'aria-pressed': String(pick.has(o.id)), 'data-k': `x3-set-${o.id}`, onclick: () => { pick.has(o.id) ? pick.delete(o.id) : pick.add(o.id); S.pick = [...pick]; render(); } }, o.label))),
      l('div', { class: 'iv-row' },
        W({ k: 'x3-set-use', label: pick.size >= 2 ? `Use these ${words(pick.size)}` : 'Pick two or more', kind: 'is-primary is-small', disabled: pick.size < 2, onClick: () => useCustom(C.all().map((o) => o.id).filter((x) => pick.has(x))) }),
        W({ k: 'x3-set-cancel', label: 'Cancel', kind: 'is-quiet is-small', onClick: () => { S.picking = false; render(); } })));
  }
  function confusedPair(R) {
    if (!CUSTOM[S.id]) return null;
    const n = {};
    const id = (v) => (S.id === 'hear-degree' ? String(mod(v - R.M.K.tonicPc, 12)) : String(v));
    R.qs.forEach((q, i) => { const a = R.answers[i]; if (!a || a.ok || a.pick == null || q.want == null || q.seq2) return; const k = [id(q.want), id(a.pick)].sort().join(','); n[k] = (n[k] || 0) + 1; });
    const top = Object.entries(n).sort((a, b) => b[1] - a[1])[0];
    if (!top || top[1] < 2) return null;
    const ids = top[0].split(','), all = CUSTOM[S.id].all();
    return { ids, words: ids.map((x) => (all.find((o) => o.id === x) || { label: x }).label).join(' and ') };
  }
  // ---------------------------------------------------------------- against the clock
  function drawClock() {
    const R = S.R, M = R.M;
    const C = S.clock = S.clock && S.clock.R === R ? S.clock : { R, n: 0, miss: 0, left: 60, running: false, cur: null, r: rnd(Date.now()) };
    const best = (exRec(S.id).L[S.lv] || {}).best;
    const nextQ = () => {
      for (let t = 0; t < 30; t++) {
        const s = Math.floor(C.r() * M.I.strings), pcs = M.K.notes.map((n) => n.pc), pc = pick(C.r, pcs);
        const targets = M.places((m, ss) => ss === s && mod(m, 12) === pc);
        if (targets.length && !(C.cur && C.cur.pc === pc && C.cur.s === s)) return { s, pc, targets };
      }
      return C.cur;
    };
    if (C.running && !C.cur) C.cur = nextQ();
    S.boardHost = S.boardHost && S.boardHost.isConnected ? S.boardHost : l('div', { class: 'iv-pr-neck' });
    const wClock = waitModeOn();
    const head = l('div', { class: 'iv-x3-clock' }, l('span', { class: 'iv-num' }, wClock ? '∞' : String(Math.ceil(C.left))), l('small', null, wClock ? 'Wait mode' : 's'), l('span', { class: 'iv-x3-clock-n' }, `${C.n} found`), best != null ? l('small', { class: 'iv-x3-clock-b' }, `best ${best}`) : null);
    const prompt = C.running ? `${M.nm(C.cur.pc + 60)} on string ${M.sn(C.cur.s)}${wClock ? ' · take your time, chord resolves on hit' : ''}` : C.left <= 0 ? `${C.n} in a minute${best != null && C.n > best ? ': a new best' : ''}.` : wClock ? 'Wait mode · no clock. Find each note and hear it resolve into the key chord.' : 'A note and a string: find it, as many as you can in a minute.';
    const finishWaitBtn = wClock && C.running ? W({ k: 'x3-clock-done', label: 'Finish Wait session', kind: 'is-quiet', onClick: () => { clearInterval(S.clockT); C.running = false; record(S.id, S.lv, C.n, Math.max(1, C.n)); drawClock(); } }) : null;
    const go = C.running ? null : W({ k: 'x3-clock-go', label: C.left <= 0 ? 'Again' : 'Start', icon: 'play', kind: 'is-primary', onClick: () => { S.clock = null; const c2 = { R, n: 0, miss: 0, left: 60, running: true, cur: null, r: rnd(Date.now()) }; S.clock = c2; c2.cur = nextQ(); clearInterval(S.clockT); if (!wClock) { const t0 = performance.now(); S.clockT = setInterval(() => { c2.left = 60 - (performance.now() - t0) / 1000; if (c2.left <= 0) { clearInterval(S.clockT); c2.running = false; c2.left = 0; record(S.id, S.lv, c2.n, 0, { best: c2.n }); emit({ engine: 'qc', id: S.id, level: S.lv, got: c2.n, of: 0 }); } const n = S.stage && S.stage.querySelector('.iv-x3-clock .iv-num'); n && (n.textContent = String(Math.ceil(c2.left))); if (!c2.running) drawClock(); }, 200); } drawClock(); } });
    const keepX = S.board && S.board.host === S.boardHost && S.board.scroller ? S.board.scroller.scrollLeft : null;
    be(S.stage, l('section', { class: 'iv-pr-q iv-x3-clockq', 'aria-live': 'polite' }, head, l('p', { class: 'iv-pr-prompt' }, prompt), S.boardHost, l('div', { class: 'iv-row' }, go, finishWaitBtn)));
    S.clockTap = (s, f) => { if (!C.running) return; const m = M.at(s, f); try { api.audio.audition(m); } catch (e) {} if (C.cur && s === C.cur.s && mod(m, 12) === C.cur.pc) { if (wClock) fireWaitResolutionChord(m); clockHit(); } else { C.miss++; R.st.marks = [{ s, f }]; drawClockBoard(); setTimeout(() => { R.st.marks = []; drawClockBoard(); }, 500); } };
    if (keepX != null && S.board.scroller.isConnected) S.board.scroller.scrollLeft = keepX;
    requestAnimationFrame(drawClockBoard);
  }
  function clockHit() { const C = S.clock; if (!C || !C.running) return; C.n++; feel('tick', 0.4); C.cur = null; drawClock(); }
  function drawClockBoard() {
    const R = S.R, C = S.clock;
    if (!R || !C || !S.boardHost || !S.boardHost.isConnected) return;
    const M = R.M, I = M.I;
    const scene = { label: 'Practice board', inst: { strings: I.strings, tuning: I.tuning, frets: M.top, capo: I.capo }, neck: { from: 0, to: M.top }, orientation: 'h', leftHanded: R.ctx.hand === 'left', fretNumbers: 'physical', stringNames: I.openSpellings.map((p) => F(p)),
      notes: [], regions: C.cur ? [{ id: 'lane', s: C.cur.s, from: 0, to: M.top, tone: 'cur' }] : [], links: [], steps: [], ribbons: [], badges: [], marks: (R.st.marks || []).map((p) => ({ id: `m${p.s}:${p.f}`, s: p.s, f: p.f, kind: 'miss' })), annotations: [], rail: null, isolate: null, activeString: C.cur ? C.cur.s : null,
      describe: (s, f) => `String ${I.strings - s}, ${f ? `fret ${f}` : 'open'}` };
    if (!S.board || S.board.host !== S.boardHost) { S.board = tt(S.boardHost, { onCell: (s, f) => (S.clockTap ? S.clockTap(s, f) : null) }); S.board.host = S.boardHost; S.board.fitRange({ from: 0, to: M.top }); }
    S.board.update(scene);
  }
  // ---------------------------------------------------------------- the end of a round
  function summary() {
    const R = S.R, ex = REG.byId[S.id], got = R.answers.filter((x) => x && x.ok).length, misses = R.qs.map((q, i) => ({ q, i })).filter(({ i }) => !(R.answers[i] && R.answers[i].ok));
    const nextLv = !S.custom && got / R.qs.length >= 0.85 && S.lv < ex.lv.length ? S.lv + 1 : null;
    // practice next v1: two answers mixed up twice or more in this round are offered as a round of their own
    const mix = confusedPair(R);
    return l('section', { class: 'iv-pr-summary' },
      l('p', { class: 'iv-pr-score' }, l('span', { class: 'iv-num' }, String(got)), l('small', null, ` of ${R.qs.length}`)),
      l('p', { class: 'iv-note' }, got === R.qs.length ? (nextLv ? `Every one. Level ${nextLv}, ${ex.lv[nextLv - 1]}, is ready when you are.` : 'Every one. Next time, change the key or the instrument at the top: the same level, new ground.')
        : misses.length === 1 ? 'One to look at again. Going straight back over a miss is the quickest way to fix it.' : `${words(misses.length)[0].toUpperCase()}${words(misses.length).slice(1)} to look at again. Going straight back over the misses is the quickest way to fix them.`),
      l('div', { class: 'iv-row' },
        courseNextCta(),
        mix ? W({ k: 'x3-pair', label: `Practise this pair: ${mix.words}`, icon: 'loop', kind: courseNextCta() ? '' : 'is-primary', onClick: () => useCustom(mix.ids) }) : null,
        nextLv ? W({ k: 'x3-next-lv', label: `Level ${nextLv}: ${ex.lv[nextLv - 1]}`, icon: 'next', kind: mix || courseNextCta() ? '' : 'is-primary', onClick: () => setLevel(nextLv) }) : null,
        misses.length ? W({ k: 'pr-misses', label: 'Go over the misses', icon: 'loop', kind: nextLv || mix ? '' : 'is-primary', onClick: () => { const R2 = Object.assign({}, R, { qs: misses.map((x) => x.q), i: 0, answers: [], st: fresh(), again: true }); S.R = R2; S.fb = null; drawQ(); } }) : null,
        W({ k: 'pr-again', label: 'Again', icon: 'loop', kind: misses.length || nextLv ? 'is-quiet' : 'is-primary', onClick: () => { stopEngine(); render(); } })),
      cueSlot(ex));
  }

  // ==================================================================================================== Arpeggios
  // practice next v1 (6 Dec 2026; design: "Interval Practice: the new exercises and the menu", canon NAVIGATION.md,
  // Practice). One chord in one position, up and back, so every bar starts on its root: R 3 5 7 | 8 7 5 3 (a triad
  // climbs to the tenth: R 3 5 8 | 10 8 5 3). Its pair differs by one note (Gmaj7 and G7: F♯ or F), and the ladder only
  // takes help away: hear it, the route, landmarks, from memory, by ear, somewhere new. The route is worked out for the
  // neck in hand (the tuning model's at, lo and byPitch), never written down, so Drop D finds its G at fret 5.
  // Settings (chord, pair, tempo, rhythm, labels) live in interval.practice.v3's `arp` and in the address (chord=,
  // pair=, bpm=), so a Stand pin opens exactly what was played. Grading is pitch in order: the microphone (Listen) or,
  // where tapping tests something (from memory), taps on the neck; the route level without a microphone asks you.
  const Arp = (() => {
    const QS = {
      maj: { sym: '', name: 'major', semis: [0, 4, 7], scale: 'major' },
      m: { sym: 'm', name: 'minor', semis: [0, 3, 7], scale: 'minor' },
      maj7: { sym: 'maj7', name: 'major seventh', semis: [0, 4, 7, 11], scale: 'major' },
      7: { sym: '7', name: 'seventh', semis: [0, 4, 7, 10], scale: 'mixolydian' },
      m7: { sym: 'm7', name: 'minor seventh', semis: [0, 3, 7, 10], scale: 'dorian' },
    };
    const ORDER = ['maj', 'm', 'maj7', '7', 'm7'];
    const PAIR = { maj: ['m'], m: ['maj'], maj7: ['7'], 7: ['maj7', 'm7'], m7: ['7'] };
    const DEG = { 0: 'R', 3: '♭3', 4: '3', 7: '5', 10: '♭7', 11: '7' };
    const ROLE = { 3: 'third', 4: 'third', 10: 'seventh', 11: 'seventh' };
    const LET = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
    let A = null;
    // ---------------------------------------------------------------- settings
    function parseChord(t) {
      const m = /^([A-Ga-g])([#b♯♭]?)(maj7|m7|7|m)?$/.exec(String(t || '').trim());
      if (!m) return null;
      return { root: mod(LET[m[1].toUpperCase()] + (/[#♯]/.test(m[2]) ? 1 : /[b♭]/.test(m[2]) ? -1 : 0), 12), q: m[3] || 'maj' };
    }
    function cfg() {
      const ctx = api.context.get(), K0 = fe(ctx.tonic, ctx.scale);
      const defQ = /minor|dorian|phrygian|aeolian|blues/i.test(ctx.scale || '') ? 'm7' : ctx.scale === 'mixolydian' ? '7' : 'maj7';
      const ctxKey = `${K0.tonicPc}:${defQ}`;
      const saved = mem.arp || {};
      const useSaved = saved.ctxKey === ctxKey;
      const c = Object.assign({ root: K0.tonicPc, q: defQ, pair: PAIR[defQ][0], bpm: saved.bpm || 60, sub: saved.sub || 1, labels: saved.labels || 'notes', ctxKey }, useSaved ? saved : {});
      const a = parseChord(S.q.chord), b = parseChord(S.q.pair);
      if (a) { c.root = a.root; c.q = a.q; }
      if (b && b.root === c.root && b.q !== c.q) c.pair = b.q;
      if (+S.q.bpm) c.bpm = clamp(Math.round(+S.q.bpm), 40, 200);
      if (!PAIR[c.q].includes(c.pair)) c.pair = PAIR[c.q][0];
      return c;
    }
    function keep(c) {
      const ctx = api.context.get(), K0 = fe(ctx.tonic, ctx.scale);
      const defQ = /minor|dorian|phrygian|aeolian|blues/i.test(ctx.scale || '') ? 'm7' : ctx.scale === 'mixolydian' ? '7' : 'maj7';
      mem.arp = { root: c.root, q: c.q, pair: c.pair, bpm: c.bpm, sub: c.sub, labels: c.labels, ctxKey: `${K0.tonicPc}:${defQ}` }; save();
      S.q = Object.assign({}, S.q, { chord: name(c.root, c.q, true), pair: name(c.root, c.pair, true), bpm: c.bpm });
      history.replaceState(null, '', hrefOf(S.id, S.lv, `&chord=${encodeURIComponent(S.q.chord)}&pair=${encodeURIComponent(S.q.pair)}&bpm=${c.bpm}${S.today ? '&today=1' : ''}`));
    }
    const keyOf = (root, q) => fe(Je(root, QS[q].scale), QS[q].scale);
    function name(root, q, ascii) { const n = `${F(keyOf(root, q).tonic)}${QS[q].sym}`; return ascii ? n.replace('♯', '#').replace('♭', 'b') : n; }
    // the note that tells a chord from its pair (Gmaj7 from G7: the seventh)
    function decider(c, a, b) {
      const sa = QS[a].semis, sb = QS[b].semis, i = sa.findIndex((x, j) => x !== sb[j]);
      return i < 0 ? null : { role: ROLE[sa[i]] || 'note', a: mod(c.root + sa[i], 12), b: mod(c.root + sb[i], 12), da: sa[i], db: sb[i] };
    }
    // ---------------------------------------------------------------- the route
    function modelFor(root, q) { const sc = QS[q].scale; return model(Object.assign({}, api.context.get(), { tonic: Je(root, sc), scale: sc })); }
    /** One octave of the chord from a root on the string `rank` up from the lowest, its fret within lo..hi: one note a
     *  pitch, strings never going back down, the hand inside four frets (five if it must), nearest the root. */
    function route(root, q, rank, lo, hi) {
      const M = modelFor(root, q), I = M.I, sem = QS[q].semis;
      const steps = sem.length === 3 ? [0, sem[1], sem[2], 12, 12 + sem[1]] : [0, sem[1], sem[2], sem[3], 12];
      const s0 = M.byPitch[rank];
      if (s0 == null) return null;
      let f0 = null;
      const topRootFret = I.frets - (I.family === 'ukulele' ? 2 : 4);
      for (let f = Math.max(lo, M.lo(s0)); f <= Math.min(hi, topRootFret); f++) if (mod(M.at(s0, f), 12) === root) { f0 = f; break; }
      if (f0 == null) return null;
      const base = M.at(s0, f0);
      const cands = steps.map((d, i) => {
        if (!i) return [{ s: s0, f: f0, midi: base, d: 0 }];
        const o = [];
        for (let s = 0; s < I.strings; s++) for (let f = M.lo(s); f <= I.frets; f++) if (M.at(s, f) === base + d && Math.abs(f - f0) <= 5 && (f > 0 || f0 <= 2)) o.push({ s, f, midi: base + d, d });   // open strings only at the nut: the shape should move
        return o;
      });
      let best = null;
      for (const lim of [3, 4]) {
        const walk = (i, acc) => {
          if (i === steps.length) {
            const fr = acc.filter((x) => x.f > 0).map((x) => x.f);
            const span = fr.length ? Math.max(...fr) - Math.min(...fr) : 0;
            let cost = span * 3 + acc.reduce((t, x) => t + Math.abs(x.f - f0) * 0.3 + (x.f === 0 ? 4 : 0), 0);
            for (let j = 1; j < acc.length; j++) if (M.rank(acc[j].s) - M.rank(acc[j - 1].s) > 1) cost += 2;
            if (!best || cost < best.cost) best = { cost, notes: acc };
            return;
          }
          for (const c of cands[i]) {
            if (i && M.rank(c.s) < M.rank(acc[i - 1].s)) continue;
            const fr = acc.concat(c).filter((x) => x.f > 0).map((x) => x.f);
            if (fr.length && Math.max(...fr) - Math.min(...fr) > lim) continue;
            walk(i + 1, acc.concat(c));
          }
        };
        walk(0, []);
        if (best) break;
      }
      if (!best) return null;
      const up = best.notes, fr = up.filter((x) => x.f > 0).map((x) => x.f), lo2 = fr.length ? Math.min(...fr) : 0, span = fr.length ? Math.max(...fr) - lo2 : 0;
      up.forEach((n) => { n.finger = n.f === 0 ? 0 : span >= 4 && n.f === lo2 + span ? 4 : clamp(n.f - lo2 + 1, 1, 4); n.id = `${n.s}:${n.f}`; });
      return { root, q, M, up, sym: name(root, q), from: Math.min(...up.map((n) => n.f)), to: Math.max(...up.map((n) => n.f)) };
    }
    const upPass = (R) => [0, 1, 2, 3, 4, 3, 2, 1].map((i) => R.up[i]);
    const downPass = (R) => [4, 3, 2, 1, 0, 1, 2, 3].map((i) => R.up[i]);
    const where = (R) => { const n = R.up[0]; return `string ${R.M.sn(n.s)}, ${n.f ? `fret ${n.f}` : 'open'}`; };
    // ---------------------------------------------------------------- a round
    function plan(c, kind) {
      const main = (q) => route(c.root, q, 0, 1, 8) || route(c.root, q, 1, 1, 8) || route(c.root, q, 0, 0, 12) || route(c.root, q, 1, 0, 12) || route(c.root, q, 2, 0, 12);
      const a = main(c.q), b = main(c.pair);
      if (!a || !b) return null;
      const P = [], push = (o) => P.push(Object.assign({ idx: P.length, dir: 'up', show: 'all', app: null, graded: true, group: 0 }, o));
      if (kind === 'hear') { push({ R: a, app: 'loud', graded: false }); push({ R: a, app: 'loud', graded: false }); push({ R: a, app: 'quiet', graded: false }); push({ R: a, app: 'quiet', graded: false }); }
      if (kind === 'route') { push({ R: a, app: 'loud', graded: false }); for (let i = 0; i < 4; i++) push({ R: a }); }
      if (kind === 'marks') [a, a, b, b].forEach((R, i) => push({ R, show: 'roots', group: i + 1, ask: 'decide' }));
      if (kind === 'memory') { const r = rnd(Date.now()); shuffle(r, [a, a, b, b]).forEach((R, i) => push({ R, dir: 'down', show: 'start', group: i + 1 })); }
      if (kind === 'ear') { const r = rnd(Date.now()), n = listeningArp() ? 4 : 6; for (let i = 0; i < n; i++) push({ R: r() < 0.5 ? a : b, show: 'roots', group: i + 1, ask: 'which' }); }
      if (kind === 'carry') {
        const sA = (q) => route(c.root, q, 1, 7, 12) || route(c.root, q, 1, 3, 14) || route(c.root, q, 0, 3, 13) || main(q), k4 = mod(c.root + 5, 12), sB = (q) => route(k4, q, 0, 1, 10) || route(k4, q, 0, 0, 12) || route(k4, q, 1, 0, 12);
        [sA(c.q), sA(c.pair), sB(c.q), sB(c.pair)].forEach((R, i) => R && push({ R, show: 'start', group: i + 1 }));
      }
      P.forEach((p) => { p.seq = p.dir === 'down' ? downPass(p.R) : upPass(p.R); });
      return { a, b, passes: P, dec: decider(c, c.q, c.pair) };
    }
    const listeningArp = () => mem.listen.on && Listen.state === 'live';
    const tapsCount = () => !listeningArp() && ['memory', 'carry'].includes(spec().arp);
    function start(stage) {
      const I = Ut(api.context.get());
      if (I.family === 'banjo') {
        be(stage, l('p', { class: 'iv-note' }, 'Arpeggios works on guitar, bass and ukulele so far. A banjo’s short fifth string changes which note is lowest, and its routes need their own rules before Interval shows you one.'),
          l('div', { class: 'iv-row' }, W({ k: 'x3-ctx', label: 'Change instrument', kind: 'is-quiet', onClick: () => api.openContext() })));
        return;
      }
      const c = cfg();
      keep(c);
      A = { token: (A ? A.token : 0) + 1, c, kind: spec().arp, stage, i: 0, res: [], cur: null, due: null, setOpen: A && A.setOpen, msg: '', state: 'ready' };
      A.plan = plan(c, A.kind);
      S.run = { stop };
      S.onNote = (ev) => heardNote(ev.midi);
      draw();
    }
    function stop() {
      if (!A) return;
      A.token++; A.state = 'ready'; A.cur = null; A.due = null;
      try { api.audio.stopAll(); } catch (e) {}
    }
    function go() {
      if (!A || !A.plan) return;
      stop();
      A.token++; A.i = 0; A.res = []; A.state = 'run'; A.msg = ''; A.answer = null; A.verdict = null;
      next();
    }
    function next() {
      const tk = A.token, P = A.plan.passes[A.i];
      if (!P) return finish();
      A.cur = null; A.due = null; A.answer = null; A.hit = new Set();
      // By ear with the microphone needs no keys: the arpeggio you play is the answer
      if (P.ask && A.asked !== P.idx && !(P.ask === 'which' && listeningArp())) { A.state = 'ask'; A.asked = P.idx; draw(); if (P.ask === 'which') chordOnly(P); return; }
      if (waitModeOn() && P.graded) {
        A.state = 'tap';
        A.cur = { p: P.idx, k: 0, wrong: 0, seq: P.seq, heard: new Set(), wait: true };
        A.msg = `Wait mode · ${P.R.sym}${P.dir === 'down' ? ', from the top' : ''}: play or tap each arpeggio tone at your own pace to hear ${P.R.sym} resolve.`;
        draw();
        return;
      }
      if (tapsCount() && P.show === 'start') { A.state = 'tap'; A.cur = { p: P.idx, k: 0, wrong: 0, seq: P.seq }; A.msg = `${P.R.sym}${P.dir === 'down' ? ', from the top' : ''}: tap the route in order, from memory.`; draw(); return; }
      // the passes that run together (the same group) play as one score: a bar of count-in, then bar after bar
      const grp = []; for (let j = A.i; j < A.plan.passes.length && A.plan.passes[j].group === P.group && (!grp.length || P.group === 0); j++) grp.push(A.plan.passes[j]);
      A.state = 'play'; A.msg = A.kind === 'ear' ? 'Listen to the chord, then play its arpeggio.' : `${P.R.sym}, ${P.dir === 'down' ? 'from the top' : 'from the root'} on ${where(P.R)}.`;
      draw();
      play(grp, () => { if (A && A.token === tk) { A.i += grp.length; A.asked = null; setTimeout(() => A && A.token === tk && next(), A.kind === 'hear' || A.kind === 'route' ? 0 : 900); } });
    }
    function play(grp, done) {
      const c = A.c, bpn = c.sub === 2 ? 0.5 : 1, ev = [], tk = A.token, first = grp[0];
      const chord = (R) => R.up.slice(0, 4).map((n) => n.midi);
      ev.push({ midis: chord(first.R), at: 0, len: 3.6, vel: 0.5 });
      for (let b = 0; b < 4; b++) ev.push({ drum: b ? 'click' : 'accent', at: b, vel: 0.75, count: 4 - b });
      let t = 4;
      for (const P of grp) {
        const len = P.seq.length * bpn;
        for (let b = 0; b < len; b++) ev.push({ drum: b % 4 ? 'click' : 'accent', at: t + b, vel: P.app ? 0.4 : 0.6 });
        P.seq.forEach((n, k) => {
          ev.push({ at: t + k * bpn, cue: { p: P.idx, k } });
          if (P.app) ev.push({ midi: n.midi, str: n.s, at: t + k * bpn, len: bpn * 0.92, vel: P.app === 'quiet' ? 0.36 : 0.78 });
        });
        t += len;
      }
      // the loop lands home: the band's downbeat and the chord, after the last pass closes
      ev.push({ at: t, cue: { p: -1, k: 0 } });
      ev.push({ drum: 'accent', at: t, vel: 0.7 });
      ev.push({ midis: chord(grp[grp.length - 1].R).concat([grp[grp.length - 1].R.up[4].midi]), at: t + 0.02, len: 3, vel: 0.62 });
      try {
        api.audio.playScore(ev, { tempo: c.bpm, owner: 'Practice', label: 'Arpeggios',
          onStep: (J) => { if (!A || A.token !== tk || !J.cue) return; cue(J.cue); },
          onDone: () => { if (A && A.token === tk) done(); } });
      } catch (e) { done(); }
    }
    function cue({ p, k }) {
      if (k === 0 && A.cur && A.cur.p !== p) close(A.cur);
      if (p < 0) { A.cur = null; A.due = null; draw(); return; }
      if (!A.cur || A.cur.p !== p) { const P = A.plan.passes[p]; A.cur = { p, k: A.carry || 0, wrong: 0, seq: P.seq, heard: new Set() }; A.carry = 0; A.hit = new Set(); }
      A.due = k;
      draw();
    }
    // a pass is clean when its eight notes came in order with nothing else between them
    function close(cur) {
      const P = A.plan.passes[cur.p];
      if (!P || !P.graded || A.res[cur.p]) return;
      const r = { clean: cur.k >= cur.seq.length && cur.wrong === 0, k: cur.k, wrong: cur.wrong };
      if (A.kind === 'ear' && A.plan.dec) { const d = A.plan.dec, ha = cur.heard.has(d.a), hb = cur.heard.has(d.b), want = P.R.q === A.c.q ? d.a : d.b; r.named = ha !== hb ? (ha ? d.a : d.b) : null; r.ok = r.named === want; }
      else if (A.kind === 'marks') r.ok = A.answers && A.answers[cur.p] && (!listeningArp() || r.clean);
      else r.ok = listeningArp() ? r.clean : null;
      A.res[cur.p] = r;
      A.msg = A.kind === 'ear' ? (r.named == null ? 'I couldn’t hear the deciding note. Was it there?' : `${r.ok ? 'Yes' : 'Not this time'}: that was ${P.R.sym}.`)
        : r.clean ? 'Clean pass.' : `${r.k} of ${cur.seq.length} in order${r.wrong ? `, ${words(r.wrong)} stray note${r.wrong > 1 ? 's' : ''}` : ''}.`;
      feel(r.clean || r.ok ? 'snap' : 'miss', 0.4);
    }
    const near = (m, e) => m === e || Math.abs(m - e) === 12;
    function heardNote(midi) {
      if (!A || !A.cur || !['play', 'tap'].includes(A.state)) return;
      const P = A.plan.passes[A.cur.p];
      const lo = Math.min(...P.R.up.map((n) => n.midi)) - 13, hi = Math.max(...P.R.up.map((n) => n.midi)) + 13;
      if (midi < lo || midi > hi) return;   // the click's pitch, or a string ringing on from the last chord
      if (!P.graded) return;
      const cur = A.cur;
      cur.heard && cur.heard.add(mod(midi, 12));
      const want = cur.seq[cur.k];
      if (want && near(midi, want.midi)) {
        A.hit.add(want.id); cur.k++; lightNote(want.midi);
        if (cur.wait && cur.k >= cur.seq.length) {
          A.res[cur.p] = { clean: cur.wrong === 0, ok: cur.wrong === 0, k: cur.k, wrong: cur.wrong };
          A.msg = `${P.R.sym} resolved.`;
          A.state = 'between';
          fireWaitResolutionChord(want.midi, P.R.up.slice(0, 4).map((n) => n.midi));
          draw();
          const tk = A.token;
          setTimeout(() => { if (A && A.token === tk) { A.i++; next(); } }, 1100);
          return;
        }
      }
      else if (!want && A.plan.passes[cur.p + 1] && near(midi, A.plan.passes[cur.p + 1].seq[0].midi) && A.plan.passes[cur.p + 1].group === P.group) A.carry = 1;
      else if (!(A.kind === 'ear')) { cur.wrong++; A.msg = `That’s ${noteName(midi)}.`; }
      draw();
    }
    function lightNote(m) { try { dispatchEvent(new CustomEvent('ivl-notes', { detail: { midis: [m], vel: 0.7, dur: 0.6, src: 'listen' } })); } catch (e) {} }
    // taps, where tapping is a real answer (from memory, somewhere new): the route in order, on the neck
    function tapNote(s, f) {
      if (!A) return;
      const P = A.plan && A.plan.passes[A.i], M = P ? P.R.M : modelFor(A.c.root, A.c.q), m = M.at(s, f);
      try { api.audio.audition(m); } catch (e) {}
      if (A.state !== 'tap' || !A.cur) return;
      const cur = A.cur, want = cur.seq[cur.k];
      if (want && ((want.s === s && want.f === f) || (want.midi === m && f >= P.R.from - 1 && f <= P.R.to + 1))) { cur.k++; A.hit.add(want.id); A.msg = ''; feel('tick', 0.3); }
      else { cur.wrong++; A.msg = `That’s ${noteName(m)}. Keep to the position.`; A.miss = { s, f }; feel('miss', 0.3); setTimeout(() => { if (A) { A.miss = null; draw(); } }, 700); }
      if (cur.k >= cur.seq.length) {
        A.res[cur.p] = { clean: cur.wrong === 0, ok: cur.wrong === 0, k: cur.k, wrong: cur.wrong };
        A.msg = cur.wrong ? `In order, with ${words(cur.wrong)} wrong note${cur.wrong > 1 ? 's' : ''} on the way.` : 'Every note, in order, from memory.';
        A.state = 'between'; draw();
        const tk = A.token;
        if (cur.wait) {
          fireWaitResolutionChord(m, P.R.up.slice(0, 4).map((n) => n.midi));
          setTimeout(() => { if (A && A.token === tk) { A.i++; next(); } }, 1100);
          return;
        }
        // the reward: the route you just found, played back in time
        try { api.audio.playScore(P.seq.map((n, k) => ({ midi: n.midi, str: n.s, at: k * 0.5, len: 0.46 })).concat([{ midis: P.R.up.map((n) => n.midi), at: 4.05, len: 2, vel: 0.55 }]), { tempo: A.c.bpm * 1.2, owner: 'Practice', label: 'Arpeggios' }); } catch (e) {}
        setTimeout(() => { if (A && A.token === tk) { A.i++; next(); } }, 2400);
        return;
      }
      draw();
    }
    // By ear without the microphone: the chord alone, then two keys
    function chordOnly(P) { try { api.audio.playScore([{ midis: P.R.up.slice(0, 4).map((n) => n.midi).concat([P.R.up[4].midi]), at: 0, len: 3, vel: 0.62 }], { tempo: 80, owner: 'Practice', label: 'Listen' }); } catch (e) {} }
    function answer(choice) {
      const P = A.plan.passes[A.i], d = A.plan.dec;
      if (P.ask === 'decide') {
        const want = P.R.q === A.c.q ? d.a : d.b, ok = choice === want;
        A.answers = A.answers || {}; A.answers[P.idx] = ok;
        A.reveal = P.idx;
        A.msg = `${ok ? 'Yes' : 'Not quite'}: ${P.R.sym} has ${P.R.M.nm(want + 60)} as its ${d.role}.${listeningArp() ? ' Now play it.' : ' Play it with the click.'}`;
        feel(ok ? 'snap' : 'miss', 0.4);
        if (!listeningArp()) A.res[P.idx] = { ok, clean: ok };
        next();
        return;
      }
      if (P.ask === 'which') {
        const ok = choice === P.R.q;
        A.res[P.idx] = { ok, named: choice };
        A.answer = { ok, choice };
        A.msg = `${ok ? 'Yes' : 'Not quite'}: that was ${P.R.sym}.`;
        A.state = 'between'; feel(ok ? 'snap' : 'miss', 0.4); draw();
        try { api.audio.playScore(upPass(P.R).map((n, k) => ({ midi: n.midi, str: n.s, at: 0.2 + k * 0.5, len: 0.46 })), { tempo: 90, owner: 'Practice', label: 'Arpeggios' }); } catch (e) {}
      }
    }
    function hearBoth(q) { const R = q === A.c.q ? A.plan.a : A.plan.b; try { api.audio.playScore([{ midis: R.up.slice(0, 4).map((n) => n.midi), at: 0, len: 1.6, vel: 0.55 }].concat(upPass(R).slice(0, 5).map((n, k) => ({ midi: n.midi, str: n.s, at: 2 + k * 0.5, len: 0.46 }))), { tempo: 90, owner: 'Practice', label: R.sym }); } catch (e) {} }
    function finish() {
      A.state = 'done'; A.cur = null; A.due = null;
      const P = A.plan.passes, graded = P.filter((p) => p.graded);
      if (A.kind === 'hear') { record(S.id, S.lv, 1, 1); emit({ engine: 'qc', id: S.id, level: S.lv, got: 1, of: 1 }); draw(); return; }
      if (A.kind === 'route' && !listeningArp()) { draw(); return; }   // the player says how it went (verdict)
      const got = graded.filter((p) => A.res[p.idx] && A.res[p.idx].ok).length;
      A.score = [got, graded.length];
      record(S.id, S.lv, got, graded.length);
      emit({ engine: 'qc', id: S.id, level: S.lv, got, of: graded.length });
      draw();
    }
    function verdict(got) {
      A.score = [got, 4]; A.verdict = got;
      record(S.id, S.lv, got, 4); emit({ engine: 'qc', id: S.id, level: S.lv, got, of: 4 });
      draw();
    }
    // ---------------------------------------------------------------- the page
    function setC(ch) { stop(); const c = Object.assign({}, A.c, ch); if (!PAIR[c.q].includes(c.pair)) c.pair = PAIR[c.q][0]; keep(c); A.c = c; A.plan = plan(c, A.kind); A.state = 'ready'; A.msg = ''; A.score = null; A.verdict = null; draw(); }
    function label(n, R) {
      const L = A.c.labels;
      if (L === 'degrees') return DEG[n.d % 12] || '';
      if (L === 'fingers') return n.finger ? String(n.finger) : 'o';
      return R.M.nm(n.midi);
    }
    function draw() {
      if (!A || !A.stage || !A.stage.isConnected) return;
      const c = A.c, P = A.plan && A.plan.passes[Math.min(A.i, A.plan.passes.length - 1)], d = A.plan && A.plan.dec, running = ['play', 'ask', 'tap', 'between'].includes(A.state);
      if (!A.plan) {
        be(A.stage, settingsBar(), A.setOpen ? settings() : null, l('p', { class: 'iv-note' }, `There’s no playable route for ${name(c.root, c.q)} and ${name(c.root, c.pair)} low on this neck. Try another root or another tuning.`));
        return;
      }
      const graded = A.plan.passes.filter((p) => p.graded);
      const pips = graded.length > 1 ? l('div', { class: 'iv-pr-progress', 'aria-hidden': 'true' }, graded.map((p) => { const r = A.res[p.idx], now = A.cur && A.cur.p === p.idx; return l('span', { class: `iv-pr-pip${r ? (r.ok || r.clean ? ' is-ok' : ' is-miss') : ''}${now ? ' is-now' : ''}` }); })) : null;
      let body = null, prompt = A.msg;
      if (A.state === 'ready') prompt = A.kind === 'hear' ? `${A.plan.a.sym} from ${where(A.plan.a)}. Listen once. Every bar starts on ${A.plan.a.M.nm(A.plan.a.up[0].midi)}.`
        : A.kind === 'marks' && d ? `${A.plan.a.sym} and ${A.plan.b.sym} differ by one note: the ${d.role}. Name it before each pass, then play.`
          : A.kind === 'ear' ? `One of ${A.plan.a.sym} and ${A.plan.b.sym} sounds. ${listeningArp() ? 'Play its arpeggio: the note on beat 4 decides it.' : 'Name it, then hear its arpeggio.'}`
            : A.kind === 'carry' ? `${A.plan.a.sym} and ${A.plan.b.sym} in a new position, then the same pair a fourth higher. Only the root is shown.`
              : A.kind === 'memory' ? `${A.plan.a.sym} or ${A.plan.b.sym}, from the top, from memory. ${listeningArp() ? 'The chord sounds in the count-in.' : 'Tap the route in order.'}`
                : `${A.plan.a.sym} from ${where(A.plan.a)}. One pass to hear, then four of yours.${listeningArp() ? '' : ' You’ll say how they went.'}`;
      if (A.state === 'ask' && P) {
        if (P.ask === 'decide' && d) {
          const opts = [d.a, d.b].sort((x, y) => x - y);
          prompt = `${P.R.sym}: which ${d.role}?`;
          body = l('div', { class: 'iv-pr-choices' }, opts.map((pc) => l('button', { type: 'button', class: 'iv-btn', 'data-k': `arp-dec-${pc}`, onclick: () => answer(pc) }, P.R.M.nm(pc + 60))));
        }
        if (P.ask === 'which') {
          prompt = 'Which chord was that?';
          body = l('div', null, l('div', { class: 'iv-row' }, W({ k: 'arp-again', label: 'Hear it again', icon: 'ear', onClick: () => chordOnly(P) })),
            l('div', { class: 'iv-pr-choices' }, [A.c.q, A.c.pair].map((q) => l('button', { type: 'button', class: 'iv-btn', 'data-k': `arp-which-${q}`, onclick: () => answer(q) }, name(A.c.root, q)))));
        }
      }
      if (A.state === 'between' && A.answer && P) {
        const wrong = !A.answer.ok;
        body = l('div', { class: 'iv-row' },
          wrong ? W({ k: 'arp-yours', label: `Yours: ${name(A.c.root, A.answer.choice)}`, icon: 'ear', kind: 'is-small', onClick: () => hearBoth(A.answer.choice) }) : null,
          wrong ? W({ k: 'arp-answer', label: `The answer: ${P.R.sym}`, icon: 'ear', kind: 'is-small is-ink', onClick: () => hearBoth(P.R.q) }) : null,
          W({ k: 'arp-next', label: A.i >= A.plan.passes.length - 1 ? 'See how it went' : 'Next', icon: 'next', kind: 'is-primary', onClick: () => { A.i++; A.asked = null; A.answer = null; next(); } }));
      }
      if (A.state === 'done') body = summary();
      const go1 = W({ k: 'arp-go', label: running ? 'Stop' : A.state === 'done' ? 'Again' : 'Play', icon: running ? 'stop' : A.state === 'done' ? 'loop' : 'play', kind: running ? '' : 'is-primary', onClick: () => (running ? (stop(), A.state = 'ready', A.msg = '', draw()) : go()) });
      A.host = A.host && A.host.isConnected ? A.host : l('div', { class: 'iv-pr-neck' });
      be(A.stage, l('section', { class: 'iv-x3-arp', 'aria-live': 'polite' },
        settingsBar(go1), A.setOpen && !running ? settings() : null,
        pips, A.state === 'done' ? null : l('p', { class: 'iv-pr-prompt' }, prompt || ''), body, A.host));
      requestAnimationFrame(board);
    }
    function settingsBar(go1) {
      const c = A.c;
      return l('div', { class: 'iv-x3-arpbar' },
        W({ k: 'arp-chord', label: `${name(c.root, c.q)} · vs ${name(c.root, c.pair)}`, icon: 'sliders', kind: `is-small${A.setOpen ? ' is-on' : ''}`, pressed: !!A.setOpen, onClick: () => { A.setOpen = !A.setOpen; draw(); } }),
        l('div', { class: 'iv-x3-tempo', role: 'group', 'aria-label': 'Tempo' },
          W({ k: 'arp-slower', title: 'Slower', icon: 'minus', kind: 'is-small is-quiet', onClick: () => setC({ bpm: clamp(c.bpm - 4, 40, 200) }) }),
          l('span', { class: 'iv-num' }, String(c.bpm)), l('small', null, ' bpm'),
          W({ k: 'arp-faster', title: 'Faster', icon: 'plus', kind: 'is-small is-quiet', onClick: () => setC({ bpm: clamp(c.bpm + 4, 40, 200) }) })),
        go1 || null);
    }
    function settings() {
      const c = A.c;
      const chips = (k, val, opts, on) => l('div', { class: 'iv-x3-chips', role: 'group', 'aria-label': k }, opts.map((o) => l('button', { type: 'button', class: `iv-chip${o.v === val ? ' is-on' : ''}`, 'aria-pressed': String(o.v === val), 'data-k': `arp-${k.toLowerCase()}-${o.v}`, onclick: () => on(o.v) }, o.t)));
      return l('div', { class: 'iv-x3-arpset' },
        l('span', { class: 'iv-kicker' }, 'Root'), chips('Root', c.root, Array.from({ length: 12 }, (_, pc) => ({ v: pc, t: F(keyOf(pc, c.q).tonic) })), (v) => setC({ root: v })),
        l('span', { class: 'iv-kicker' }, 'Chord'), chips('Chord', c.q, ORDER.map((q) => ({ v: q, t: name(c.root, q) })), (v) => setC({ q: v })),
        l('span', { class: 'iv-kicker' }, 'Against'), chips('Pair', c.pair, PAIR[c.q].map((q) => ({ v: q, t: name(c.root, q) })), (v) => setC({ pair: v })),
        l('span', { class: 'iv-kicker' }, 'Rhythm'), Ne({ k: 'arp-sub', label: 'Rhythm', size: 'is-small', value: c.sub, options: [{ value: 1, label: 'Quarters' }, { value: 2, label: 'Eighths' }], onChange: (v) => setC({ sub: v }) }),
        l('span', { class: 'iv-kicker' }, 'On the notes'), Ne({ k: 'arp-lab', label: 'Labels', size: 'is-small', value: c.labels, options: [{ value: 'notes', label: 'Notes' }, { value: 'degrees', label: 'Degrees' }, { value: 'fingers', label: 'Fingers' }], onChange: (v) => setC({ labels: v }) }));
    }
    function summary() {
      const ex = REG.byId[S.id];
      if (A.kind === 'route' && !listeningArp() && A.verdict == null)
        return l('section', { class: 'iv-pr-summary' }, l('p', { class: 'iv-note' }, 'How did your four passes go?'),
          l('div', { class: 'iv-row' },
            W({ k: 'arp-v-clean', label: 'All four clean', icon: 'check', kind: 'is-primary', onClick: () => verdict(4) }),
            W({ k: 'arp-v-some', label: 'A slip or two', onClick: () => verdict(2) }),
            W({ k: 'arp-v-again', label: 'It fell apart', kind: 'is-quiet', onClick: () => verdict(0) })));
      const [got, of] = A.score || [1, 1], all = got === of, nextLv = got / of >= 0.85 && S.lv < ex.lv.length ? S.lv + 1 : null;
      // the miss decides the advice: a note named wrong is not a tempo problem
      const d = A.plan.dec, named = ['marks', 'ear'].includes(A.kind), tempoKeys = ['route', 'memory', 'carry'].includes(A.kind);
      const tip = d ? `The ${d.role} is the whole difference: ${A.plan.a.sym} has ${A.plan.a.M.nm(d.a + 60)}, ${A.plan.b.sym} has ${A.plan.b.M.nm(d.b + 60)}.` : '';
      return l('section', { class: 'iv-pr-summary' },
        A.kind === 'hear' ? null : l('p', { class: 'iv-pr-score' }, l('span', { class: 'iv-num' }, String(got)), l('small', null, ` of ${of}`)),
        l('p', { class: 'iv-note' }, A.kind === 'hear' ? `That’s the route. Next, play it yourself with every note shown.`
          : named ? (all ? `Every one.${nextLv ? ` Level ${nextLv}, ${ex.lv[nextLv - 1]}, is ready when you are.` : ''} ${tip}` : `${tip} ${A.kind === 'ear' ? 'Listen to the top of the chord, then go again.' : 'Say it before you play it, then go again.'}`)
            : all ? (nextLv ? `Locked in at ${A.c.bpm}. Level ${nextLv}, ${ex.lv[nextLv - 1]}, is ready, or take this one 4 bpm faster.` : `Locked in at ${A.c.bpm}. Next time, another root or chord in Change: the same level, new ground.`)
              : `Slower is faster here: take 8 bpm off and go again until every pass is clean.`),
        l('div', { class: 'iv-row' },
          courseNextCta(),
          nextLv ? W({ k: 'x3-next-lv', label: `Level ${nextLv}: ${ex.lv[nextLv - 1]}`, icon: 'next', kind: courseNextCta() ? '' : 'is-primary', onClick: () => setLevel(nextLv) }) : null,
          tempoKeys && all ? W({ k: 'arp-faster-again', label: `Again at ${clamp(A.c.bpm + 4, 40, 200)}`, icon: 'loop', kind: nextLv ? '' : 'is-primary', onClick: () => { setC({ bpm: clamp(A.c.bpm + 4, 40, 200) }); go(); } }) : null,
          tempoKeys && !all ? W({ k: 'arp-slower-again', label: `Again at ${clamp(A.c.bpm - 8, 40, 200)}`, icon: 'loop', kind: 'is-primary', onClick: () => { setC({ bpm: clamp(A.c.bpm - 8, 40, 200) }); go(); } }) : null,
          W({ k: 'arp-again', label: 'Again', icon: 'loop', kind: tempoKeys || nextLv ? 'is-quiet' : 'is-primary', onClick: () => go() })),
        cueSlot(ex));
    }
    function board() {
      if (!A || !A.host || !A.host.isConnected || !A.plan) return;
      const P = A.plan.passes[Math.min(A.i, A.plan.passes.length - 1)], R = P.R, M = R.M, I = M.I, ctx = api.context.get();
      const showAll = P.show === 'all' || A.state === 'done' || (A.state === 'between' && A.answer) || (A.state === 'ready' && ['hear', 'route'].includes(A.kind));
      const cur = A.cur, dueId = cur && A.due != null && cur.seq[A.due] ? cur.seq[A.due].id : null;
      const notes = [];
      for (const n of R.up) {
        const root = n.d % 12 === 0, isDec = A.plan.dec && mod(n.midi, 12) === (R.q === A.c.q ? A.plan.dec.a : A.plan.dec.b);
        const shown = showAll || (A.hit && A.hit.has(n.id)) || (P.show === 'roots' && root) || (P.show === 'start' && n.id === P.seq[0].id) || (A.reveal === P.idx && isDec && ['play', 'between'].includes(A.state));
        if (!shown) continue;
        notes.push({ id: n.id, s: n.s, f: n.f, kind: root ? 'tonic' : 'note', ring: n.id === dueId && (P.show === 'all' || P.app) ? 'selected' : undefined, label: label(n, R) });
      }
      const ups = [A.plan.a, A.plan.b].filter((x) => x.up[0].s === R.up[0].s && x.up[0].f === R.up[0].f).concat([R]);
      const lo = Math.min(...ups.map((x) => x.from)), hi = Math.max(...ups.map((x) => x.to)), view = { from: Math.max(0, lo - 1), to: Math.min(I.frets, Math.max(hi + 1, lo + 5)) };
      const scene = { label: 'Arpeggio board', inst: { strings: I.strings, tuning: I.tuning, frets: Math.min(I.frets, Math.max(view.to, 12)), capo: I.capo }, neck: view, orientation: 'h', leftHanded: ctx.hand === 'left', fretNumbers: 'physical', stringNames: I.openSpellings.map((p) => F(p)),
        notes, regions: [], links: [], steps: [], ribbons: [], badges: [], marks: A.miss ? [{ id: `m${A.miss.s}:${A.miss.f}`, s: A.miss.s, f: A.miss.f, kind: 'miss' }] : [], annotations: [], rail: null, isolate: null, activeString: null,
        describe: (s, f) => `String ${I.strings - s}, ${f ? `fret ${f}` : 'open'}` };
      if (!A.bd || A.bd.host !== A.host) { A.bd = tt(A.host, { onCell: (s, f) => tapNote(s, f) }); A.bd.host = A.host; }
      A.bd.update(scene);
      if (!A.bd.view || A.bd.view.from !== view.from || A.bd.view.to !== view.to) { A.bd.fitRange(view); A.bd.view = view; }
    }
    return { start, stop, test: { route, plan, cfg, parseChord, name, decider, upPass, downPass, state: () => A, heardNote, tapNote, answer, verdict, go } };
  })();

  // ==================================================================================================== Triads
  // practice next v1 (6 Dec 2026; the design doc's second exercise): play the changes on three strings, moving as
  // little as you can. A loop of four chords, each a three-note grip on one string set; the grips are chosen as a
  // chain, each the nearest to the last (least voice motion in semitones, the loop's way home counted), so most
  // changes hold one or two notes and step the rest. Grips are worked out from the tuning model (`at`, `lo`, the
  // strings ranked by pitch), never written down, and start at the capo, so a capo can't make them lie (F-044).
  // Each chord is picked low to high (three notes the microphone can check, and the voices heard apart), then the
  // ladder takes help away: predict the moving voice, the grips shown, only the held notes, names only, a new loop,
  // a new string set. Settings (loop, strings, tempo, labels) live in interval.practice.v3 `tri` and the address.
  const Tri = (() => {
    const LET = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
    const STATIC_LOOPS = [
      { id: 'emcgd', name: 'Em–C–G–D', c: ['Em', 'C', 'G', 'D'] },
      { id: 'camfg', name: 'C–Am–F–G', c: ['C', 'Am', 'F', 'G'] },
      { id: 'amfcg', name: 'Am–F–C–G', c: ['Am', 'F', 'C', 'G'] },
      { id: 'gdemc', name: 'G–D–Em–C', c: ['G', 'D', 'Em', 'C'] },
      { id: 'dmgc', name: 'Dm–G–C–Am', c: ['Dm', 'G', 'C', 'Am'] },
    ];
    function dynKeyLoop() {
      try {
        const ctx = api.context.get();
        const isMin = /minor|dorian|phrygian|aeolian|blues/i.test(ctx.scale || '');
        const K0 = fe(ctx.tonic, isMin ? 'minor' : 'major');
        const tpc = K0.tonicPc, flat = ctx.tonic.acc < 0 || (!isMin && tpc === 5) || (isMin && [0, 2, 5, 7, 10].includes(tpc));
        const N = flat ? ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'] : ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
        const P = flat ? FLATS : SHARPS;
        const steps = isMin ? [[0, 'm'], [8, ''], [3, ''], [10, '']] : [[0, ''], [7, ''], [9, 'm'], [5, '']];
        const c = steps.map(([st, q]) => N[mod(tpc + st, 12)] + q);
        const disp = steps.map(([st, q]) => P[mod(tpc + st, 12)] + q).join('–');
        return { id: 'key', name: `${disp} (key)`, c };
      } catch (e) {
        return { id: 'key', name: 'G–D–Em–C (key)', c: ['G', 'D', 'Em', 'C'] };
      }
    }
    const getLoops = () => [dynKeyLoop(), ...STATIC_LOOPS];
    // QC:T01 + Ukulele U1: derive adjacent string triples from the active instrument's string count
    // (on ukulele 4-string necks, strings 3-2-1 [1,2,3] and 4-3-2 [0,1,2] use physical string indices so High-G re-entrant octave folding works cleanly)
    const SET_IDS = ['top', 'mid', 'low', 'bass', 'sub', 'sub2'];
    function setsFor(n, inst) {
      if (inst && inst.family === 'ukulele' && +n === 4) {
        return [
          { id: 'top', strings: [1, 2, 3], ranks: [1, 2, 3], name: '3-2-1' },
          { id: 'mid', strings: [0, 1, 2], ranks: [0, 1, 2], name: '4-3-2' },
        ];
      }
      const k = Math.max(3, +n || 6), out = [];
      for (let i = 0; i <= k - 3; i++) {
        const r0 = k - 3 - i;
        out.push({ id: SET_IDS[i] || `s${i}`, ranks: [r0, r0 + 1, r0 + 2], name: `${k - r0}-${k - (r0 + 1)}-${k - (r0 + 2)}` });
      }
      return out;
    }
    const curSets = () => { const I = Ut(api.context.get()); return setsFor(I.strings, I); };
    const SETS = setsFor(6);
    let T = null;
    const parse = (t) => { const m = /^([A-G])([#b♯♭]?)(m?)$/.exec(t); return m ? { root: mod(LET[m[1]] + (/[#♯]/.test(m[2]) ? 1 : /[b♭]/.test(m[2]) ? -1 : 0), 12), minor: !!m[3], name: t } : null; };
    const hearing = () => mem.listen.on && Listen.state === 'live';
    function cfg() {
      const loops = getLoops();
      const c = Object.assign({ loop: 'key', set: 'top', bpm: 70, near: 4, labels: 'notes' }, mem.tri || {});
      if (S.q.loop && loops.some((x) => x.id === S.q.loop)) c.loop = S.q.loop;
      if (!loops.some((x) => x.id === c.loop)) c.loop = 'key';
      const ss = curSets();
      if (S.q.strings && ss.some((x) => x.id === S.q.strings)) c.set = S.q.strings;
      if (!ss.some((x) => x.id === c.set)) c.set = ss[0].id;
      if (+S.q.bpm) c.bpm = clamp(Math.round(+S.q.bpm), 40, 160);
      return c;
    }
    function keep(c) {
      mem.tri = { loop: c.loop, set: c.set, bpm: c.bpm, near: c.near, labels: c.labels }; save();
      S.q = Object.assign({}, S.q, { loop: c.loop, strings: c.set, bpm: c.bpm });
      history.replaceState(null, '', hrefOf(S.id, S.lv, `&loop=${c.loop}&strings=${c.set}&bpm=${c.bpm}${S.today ? '&today=1' : ''}`));
    }
    // every three-note grip of a chord on a string set: root, third and fifth once each, inside four frets
    function grips(M, ch, ranksOrSet) {
      const pcs = [ch.root, mod(ch.root + (ch.minor ? 3 : 4), 12), mod(ch.root + 7, 12)];
      const ss = Array.isArray(ranksOrSet) ? ranksOrSet.map((r) => M.byPitch[r]) : (ranksOrSet.strings || ranksOrSet.ranks.map((r) => M.byPitch[r]));
      if (ss.some((s) => s == null)) return [];
      const out = [], top = Math.min(M.I.frets, M.lo(ss[0]) + 15);
      const opts = ss.map((s) => { const o = []; for (let f = M.lo(s); f <= Math.min(M.I.frets, top); f++) if (pcs.includes(mod(M.at(s, f), 12))) o.push(f); return o; });
      for (const a of opts[0]) for (const b of opts[1]) for (const d of opts[2]) {
        const fs = [a, b, d], ns = fs.map((f, i) => M.at(ss[i], f));
        if (new Set(ns.map((m) => mod(m, 12))).size !== 3) continue;
        const fr = fs.filter((f, i) => f > M.lo(ss[i]));
        if (fr.length && Math.max(...fr) - Math.min(...fr) > 3) continue;
        // a fretted note above an open string is fine near the nut only
        if (fs.some((f, i) => f === M.lo(ss[i])) && Math.max(...fs) > M.lo(ss[0]) + 4) continue;
        out.push({ notes: fs.map((f, i) => ({ s: ss[i], f, midi: ns[i], d: mod(ns[i] - ch.root, 12), id: `${ss[i]}:${f}` })), lo: Math.min(...fs), hi: Math.max(...fs) });
      }
      return out;
    }
    const motion = (g, h) => g.notes.reduce((t, n, i) => t + Math.abs(n.midi - h.notes[i].midi), 0);
    /** The chain: one grip per chord, the loop's total voice motion least (counting the way home), near `near`. */
    function chain(M, chords, ranks, near) {
      const G = chords.map((ch) => grips(M, ch, ranks));
      if (G.some((g) => !g.length)) return null;
      let best = null;
      for (const g0 of G[0]) {
        // dynamic programme from this first grip round the loop and home again
        let row = [{ cost: Math.abs((g0.lo + g0.hi) / 2 - near) * 0.6, path: [g0] }];
        for (let i = 1; i < G.length; i++) row = G[i].map((g) => { let b = null; for (const p of row) { const c = p.cost + motion(p.path[p.path.length - 1], g) + Math.abs((g.lo + g.hi) / 2 - near) * 0.15; if (!b || c < b.cost) b = { cost: c, path: p.path.concat([g]) }; } return b; });
        for (const p of row) { const c = p.cost + motion(p.path[p.path.length - 1], g0); if (!best || c < best.cost - 1e-9) best = { cost: c, path: p.path }; }
      }
      return best && best.path.map((g, i) => Object.assign({ ch: chords[i] }, g));
    }
    function loopOf(c, id) { const ls = getLoops(); return ls.find((x) => x.id === (id || c.loop)) || ls[0]; }
    function build(c, loopId, setId) {
      const L = loopOf(c, loopId), ss = curSets(), set = ss.find((x) => x.id === (setId || c.set)) || ss[0];
      const chords = L.c.map(parse), M = model(Object.assign({}, api.context.get(), { tonic: Je(chords[0].root, chords[0].minor ? 'minor' : 'major'), scale: chords[0].minor ? 'minor' : 'major' }));
      const ch = chain(M, chords, set.strings ? set : set.ranks, c.near);
      return ch ? { L, set, M, grips: ch } : null;
    }
    const held = (a, b) => b.notes.filter((n, i) => n.midi === a.notes[i].midi).map((n) => n.id);
    const strName = (M, s) => `string ${M.sn(s)}`;
    function plan(c, kind) {
      const main = build(c);
      if (!main) return null;
      const P = [], push = (o) => P.push(Object.assign({ idx: P.length, show: 'all', app: null, graded: true, group: 0 }, o));
      const bars = (B, show, extra = {}) => B.grips.map((g, i) => ({ B, g, i, prev: B.grips[(i + B.grips.length - 1) % B.grips.length], show, ...extra }));
      if (kind === 'predict') main.grips.forEach((g, i) => push({ B: main, g, i, prev: main.grips[(i + 3) % 4], ask: 'moves', group: i + 1 }));
      if (kind === 'route') { bars(main, 'all', { app: 'loud', graded: false }).forEach(push); for (let k = 0; k < 2; k++) bars(main, 'all').forEach(push); }
      if (kind === 'held') for (let k = 0; k < 2; k++) bars(main, 'held', { group: k + 1 }).forEach(push);
      if (kind === 'memory') for (let k = 0; k < 2; k++) bars(main, 'name', { group: k + 1 }).forEach(push);
      if (kind === 'loop') { const ls = getLoops(), nl = ls[(ls.findIndex((x) => x.id === c.loop) + 1) % ls.length], B = build(c, nl.id); if (!B) return null; for (let k = 0; k < 2; k++) bars(B, 'name', { group: k + 1 }).forEach(push); }
      if (kind === 'strings') { const ss = curSets(), ns = ss[(Math.max(0, ss.findIndex((x) => x.id === c.set)) + 1) % ss.length], B = build(c, null, ns.id); if (!B) return null; for (let k = 0; k < 2; k++) bars(B, 'name', { group: k + 1 }).forEach(push); }
      // tapping is an answer only where the grip isn't on screen; a pass of four bars is one group there
      return { main, passes: P };
    }
    function start(stage) {
      const I = Ut(api.context.get());
      if (I.family === 'banjo') {
        be(stage, l('p', { class: 'iv-note' }, 'Triads works on guitar, bass and ukulele so far. A banjo’s short fifth string puts the voices out of string order, and its chains need their own rule before Interval shows you one.'),
          l('div', { class: 'iv-row' }, W({ k: 'x3-ctx', label: 'Change instrument', kind: 'is-quiet', onClick: () => api.openContext() })));
        return;
      }
      const c = cfg(); keep(c);
      T = { token: (T ? T.token : 0) + 1, c, kind: spec().tri, stage, i: 0, res: [], cur: null, due: null, setOpen: T && T.setOpen, msg: '', state: 'ready' };
      T.plan = plan(c, T.kind);
      S.run = { stop };
      S.onNote = (ev) => heardNote(ev.midi);
      draw();
    }
    function stop() { if (!T) return; T.token++; T.state = 'ready'; T.cur = null; T.due = null; try { api.audio.stopAll(); } catch (e) {} }
    function go() { if (!T || !T.plan) return; stop(); T.token++; T.i = 0; T.res = []; T.state = 'run'; T.msg = ''; T.verdict = null; T.score = null; T.asked = null; next(); }
    const tapping = () => !hearing() && ['held', 'memory', 'loop', 'strings'].includes(T.kind);
    function next() {
      const tk = T.token, P = T.plan.passes[T.i];
      if (!P) return finish();
      T.cur = null; T.due = null; T.hit = new Set(); T.pick = new Set();
      if (P.ask && T.asked !== P.idx) { T.state = 'ask'; T.asked = P.idx; draw(); return; }
      if (waitModeOn() && P.graded) {
        T.state = 'tap';
        T.cur = { p: P.idx, k: 0, wrong: 0, seq: P.g.notes, wait: true };
        T.msg = `Wait mode · ${P.g.ch.name}: play or tap its three notes low to high at your own pace to hear ${P.g.ch.name} resolve.`;
        draw();
        return;
      }
      if (tapping()) { T.state = 'tap'; T.cur = { p: P.idx, k: 0, wrong: 0, seq: P.g.notes }; T.msg = `${P.g.ch.name}: tap its three notes, low to high.`; draw(); return; }
      const grp = []; for (let j = T.i; j < T.plan.passes.length && T.plan.passes[j].group === P.group && !T.plan.passes[j].ask; j++) grp.push(T.plan.passes[j]);
      if (!grp.length) grp.push(P);
      T.state = 'play'; T.msg = P.app ? 'Listen: each chord picked low to high, then the next.' : 'Your turn: pick each chord low to high as it comes round.';
      draw();
      const i0 = T.i;
      play(grp, () => { if (T && T.token === tk) { T.i = i0 + grp.length; setTimeout(() => T && T.token === tk && next(), 400); } });
    }
    function play(grp, done) {
      const c = T.c, ev = [], tk = T.token, first = grp[0];
      ev.push({ midis: first.g.notes.map((n) => n.midi), at: 0, len: 3.5, vel: 0.5 });
      for (let b = 0; b < 4; b++) ev.push({ drum: b ? 'click' : 'accent', at: b, vel: 0.75 });
      let t = 4;
      for (const P of grp) {
        for (let b = 0; b < 4; b++) ev.push({ drum: b ? 'click' : 'accent', at: t + b, vel: P.app ? 0.4 : 0.6 });
        P.g.notes.forEach((n, k) => { ev.push({ at: t + k, cue: { p: P.idx, k } }); if (P.app) ev.push({ midi: n.midi, str: n.s, at: t + k, len: (3 - k) + 0.9, vel: 0.72 }); });
        // the bass under the change: the chord's root, low, on the downbeat (the band's job in the doc's loop)
        ev.push({ midi: 36 + mod(P.g.ch.root - 0, 12) + (P.g.ch.root > 7 ? -12 : 0), at: t, len: 3.6, vel: 0.42 });
        t += 4;
      }
      ev.push({ at: t, cue: { p: -1, k: 0 } });
      ev.push({ midis: grp[0].g.notes.map((n) => n.midi), at: t, len: 2.5, vel: 0.55 }, { drum: 'accent', at: t, vel: 0.7 });
      try { api.audio.playScore(ev, { tempo: c.bpm, owner: 'Practice', label: 'Triads', onStep: (J) => { if (T && T.token === tk && J.cue) cue(J.cue); }, onDone: () => { if (T && T.token === tk) done(); } }); } catch (e) { done(); }
    }
    function cue({ p, k }) {
      if (k === 0 && T.cur && T.cur.p !== p) close(T.cur);
      if (p < 0) { T.cur = null; T.due = null; draw(); return; }
      if (!T.cur || T.cur.p !== p) { const P = T.plan.passes[p]; T.cur = { p, k: 0, wrong: 0, seq: P.g.notes }; T.hit = new Set(); T.i = p; }
      T.due = k; draw();
    }
    function close(cur) {
      const P = T.plan.passes[cur.p];
      if (!P || !P.graded || T.res[cur.p]) return;
      const r = { clean: cur.k >= 3 && cur.wrong === 0, k: cur.k, wrong: cur.wrong };
      r.ok = hearing() ? r.clean : null;
      T.res[cur.p] = r;
      if (hearing()) T.msg = r.clean ? `${P.g.ch.name}: clean.` : `${P.g.ch.name}: ${r.k} of 3 in order${r.wrong ? `, ${words(r.wrong)} stray` : ''}.`;
    }
    const near = (m, e) => m === e || Math.abs(m - e) === 12;
    function heardNote(midi) {
      if (!T || !T.cur || (T.state !== 'play' && !(T.state === 'tap' && T.cur.wait))) return;
      const P = T.plan.passes[T.cur.p];
      if (!P || !P.graded) return;
      const lo = Math.min(...P.g.notes.map((n) => n.midi)) - 13, hi = Math.max(...P.g.notes.map((n) => n.midi)) + 13;
      if (midi < lo || midi > hi) return;
      const want = T.cur.seq[T.cur.k];
      if (want && near(midi, want.midi)) {
        T.hit.add(want.id); T.cur.k++;
        if (T.cur.wait && T.cur.k >= 3) {
          T.res[T.cur.p] = { clean: T.cur.wrong === 0, ok: T.cur.wrong === 0, wrong: T.cur.wrong };
          T.msg = `${P.g.ch.name} resolved.`;
          T.state = 'between';
          fireWaitResolutionChord(want.midi, P.g.notes.map((n) => n.midi));
          draw();
          const tk = T.token;
          setTimeout(() => { if (T && T.token === tk) { T.i++; next(); } }, 1100);
          return;
        }
      }
      else if (want) { T.cur.wrong++; T.msg = `That’s ${noteName(midi)}.`; }
      draw();
    }
    function tapNote(s, f) {
      if (!T) return;
      const P = T.plan && T.plan.passes[T.i], M = P ? P.B.M : null;
      if (!M) return;
      const m = M.at(s, f);
      try { api.audio.audition(m); } catch (e) {}
      if (T.state !== 'tap' || !T.cur) return;
      const cur = T.cur, want = cur.seq[cur.k];
      if (want && want.s === s && want.f === f) { cur.k++; T.hit.add(want.id); T.msg = ''; feel('tick', 0.3); }
      else { cur.wrong++; T.miss = { s, f }; T.msg = `That’s ${noteName(m)}${P.show === 'held' ? '. The held notes are where they were' : ''}.`; feel('miss', 0.3); setTimeout(() => { if (T) { T.miss = null; draw(); } }, 700); }
      if (cur.k >= 3) {
        T.res[cur.p] = { clean: cur.wrong === 0, ok: cur.wrong === 0, wrong: cur.wrong };
        T.msg = cur.wrong ? `${P.g.ch.name}, with ${words(cur.wrong)} wrong note${cur.wrong > 1 ? 's' : ''} on the way.` : `${P.g.ch.name}. ${held(P.prev, P.g).length ? `${words(held(P.prev, P.g).length)[0].toUpperCase()}${words(held(P.prev, P.g).length).slice(1)} held from ${P.prev.ch.name}.` : `Nothing held from ${P.prev.ch.name}: every voice stepped.`}`;
        T.state = 'between'; draw();
        const tk = T.token;
        if (cur.wait) {
          fireWaitResolutionChord(m, P.g.notes.map((n) => n.midi));
          setTimeout(() => { if (T && T.token === tk) { T.i++; next(); } }, 1100);
          return;
        }
        try { api.audio.playScore(P.prev.notes.map((n, k) => ({ midi: n.midi, str: n.s, at: k * 0.02, len: 1.2, vel: 0.5 })).concat(P.g.notes.map((n, k) => ({ midi: n.midi, str: n.s, at: 1.5 + k * 0.02, len: 1.6, vel: 0.62 }))), { tempo: 90, owner: 'Practice', label: 'Triads' }); } catch (e) {}
        setTimeout(() => { if (T && T.token === tk) { T.i++; next(); } }, 2200);
        return;
      }
      draw();
    }
    // Hear it: which strings move from the last chord? Then hear the change.
    function answerMoves() {
      const P = T.plan.passes[T.i], want = new Set(P.g.notes.filter((n, i) => n.midi !== P.prev.notes[i].midi).map((n) => n.s));
      const ok = want.size === T.pick.size && [...want].every((s) => T.pick.has(s));
      T.res[P.idx] = { ok, clean: ok };
      const hs = held(P.prev, P.g).length;
      T.msg = `${ok ? 'Yes' : 'Not quite'}: ${[...want].sort((a, b) => b - a).map((s) => P.B.M.sn(s)).join(' and ') || 'nothing'} move${want.size === 1 ? 's' : ''}${hs ? `, ${words(hs)} note${hs > 1 ? 's' : ''} held` : ''}.`;
      T.state = 'between'; T.reveal = P.idx; feel(ok ? 'snap' : 'miss', 0.4); draw();
      try { api.audio.playScore(P.prev.notes.map((n, k) => ({ midi: n.midi, str: n.s, at: k * 0.5, len: 2.4 - k * 0.5, vel: 0.6 })).concat(P.g.notes.map((n, k) => ({ midi: n.midi, str: n.s, at: 2.5 + k * 0.5, len: 2.6 - k * 0.5, vel: 0.68 }))), { tempo: 90, owner: 'Practice', label: 'Triads' }); } catch (e) {}
    }
    function finish() {
      T.state = 'done'; T.cur = null; T.due = null;
      const graded = T.plan.passes.filter((p) => p.graded);
      if (T.kind === 'route' && !hearing()) { draw(); return; }
      const got = graded.filter((p) => T.res[p.idx] && T.res[p.idx].ok).length;
      T.score = [got, graded.length];
      record(S.id, S.lv, got, graded.length); emit({ engine: 'qc', id: S.id, level: S.lv, got, of: graded.length });
      draw();
    }
    function verdict(got, of) { T.score = [got, of]; T.verdict = got; record(S.id, S.lv, got, of); emit({ engine: 'qc', id: S.id, level: S.lv, got, of }); draw(); }
    function setC(ch) { stop(); const c = Object.assign({}, T.c, ch); keep(c); T.c = c; T.plan = plan(c, T.kind); T.state = 'ready'; T.msg = ''; T.score = null; T.verdict = null; draw(); }
    function label(n) { const L = T.c.labels; if (L === 'degrees') return { 0: 'R', 3: '♭3', 4: '3', 7: '5' }[n.d] || ''; return T.plan.main.M.nm(n.midi); }
    function draw() {
      if (!T || !T.stage || !T.stage.isConnected) return;
      const c = T.c, running = ['play', 'ask', 'tap', 'between'].includes(T.state);
      const bar = l('div', { class: 'iv-x3-arpbar' },
        W({ k: 'tri-loop', label: `${loopOf(c).name} · strings ${(curSets().find((x) => x.id === c.set) || curSets()[0]).name}`, icon: 'sliders', kind: `is-small${T.setOpen ? ' is-on' : ''}`, pressed: !!T.setOpen, onClick: () => { T.setOpen = !T.setOpen; draw(); } }),
        l('div', { class: 'iv-x3-tempo', role: 'group', 'aria-label': 'Tempo' },
          W({ k: 'tri-slower', title: 'Slower', icon: 'minus', kind: 'is-small is-quiet', onClick: () => setC({ bpm: clamp(c.bpm - 4, 40, 160) }) }),
          l('span', { class: 'iv-num' }, String(c.bpm)), l('small', null, ' bpm'),
          W({ k: 'tri-faster', title: 'Faster', icon: 'plus', kind: 'is-small is-quiet', onClick: () => setC({ bpm: clamp(c.bpm + 4, 40, 160) }) })),
        T.plan && T.kind !== 'predict' ? W({ k: 'tri-go', label: running ? 'Stop' : T.state === 'done' ? 'Again' : 'Play', icon: running ? 'stop' : T.state === 'done' ? 'loop' : 'play', kind: running ? '' : 'is-primary', onClick: () => (running ? (stop(), T.state = 'ready', T.msg = '', draw()) : go()) })
          : T.plan ? W({ k: 'tri-go', label: T.state === 'ready' || T.state === 'done' ? 'Start' : 'Start again', icon: 'play', kind: T.state === 'ready' || T.state === 'done' ? 'is-primary' : '', onClick: () => go() }) : null);
      const set = T.setOpen && !running ? l('div', { class: 'iv-x3-arpset' },
        l('span', { class: 'iv-kicker' }, 'Loop'), l('div', { class: 'iv-x3-chips' }, getLoops().map((L) => l('button', { type: 'button', class: `iv-chip${L.id === c.loop ? ' is-on' : ''}`, 'aria-pressed': String(L.id === c.loop), 'data-k': `tri-loop-${L.id}`, onclick: () => setC({ loop: L.id }) }, L.name))),
        l('span', { class: 'iv-kicker' }, 'Strings'), Ne({ k: 'tri-set', label: 'Strings', size: 'is-small', value: c.set, options: curSets().map((x) => ({ value: x.id, label: x.name })), onChange: (v) => setC({ set: v }) }),
        l('span', { class: 'iv-kicker' }, 'Start near'), Ne({ k: 'tri-near', label: 'Start near', size: 'is-small', value: c.near, options: [1, 4, 7, 10].map((v) => ({ value: v, label: `fret ${v}` })), onChange: (v) => setC({ near: v }) }),
        l('span', { class: 'iv-kicker' }, 'On the notes'), Ne({ k: 'tri-lab', label: 'Labels', size: 'is-small', value: c.labels, options: [{ value: 'notes', label: 'Notes' }, { value: 'degrees', label: 'Degrees' }], onChange: (v) => setC({ labels: v }) })) : null;
      if (!T.plan) { be(T.stage, l('section', { class: 'iv-x3-arp' }, bar, set, l('p', { class: 'iv-note' }, 'There’s no chain of three-string grips for this loop on these strings here. Try other strings or another loop.'))); return; }
      const P = T.plan.passes[Math.min(T.i, T.plan.passes.length - 1)];
      const graded = T.plan.passes.filter((p) => p.graded);
      const pips = l('div', { class: 'iv-pr-progress', 'aria-hidden': 'true' }, graded.map((p) => { const r = T.res[p.idx], now = (T.cur && T.cur.p === p.idx) || (T.state === 'ask' && T.i === p.idx); return l('span', { class: `iv-pr-pip${r ? (r.ok || r.clean ? ' is-ok' : ' is-miss') : ''}${now ? ' is-now' : ''}` }); }));
      let prompt = T.msg, body = null;
      if (T.state === 'ready') prompt = {
        predict: `${T.plan.main.L.name} on strings ${T.plan.main.set.name}. Before each change, say which strings move.`,
        route: `${T.plan.main.L.name}: one pass to hear, then two of yours. Pick each grip low to high, one bar a chord.${hearing() ? '' : ' You’ll say how it went.'}`,
        held: `Only the notes that stay are shown. Find the ones that move.${hearing() ? '' : ' Tap each grip low to high.'}`,
        memory: `Chord names only.${hearing() ? ' Pick each grip as it comes round.' : ' Tap each grip low to high.'}`,
        loop: `A loop you haven’t played: ${(T.plan.passes[0] || {}).B ? T.plan.passes[0].B.L.name : ''}, names only.`,
        strings: (() => { const I = Ut(api.context.get()), bMove = I.family === 'guitar' && I.tuningId !== 'allFourths'; return `The loop on strings ${(T.plan.passes[0] || {}).B ? T.plan.passes[0].B.set.name : ''}, names only.${bMove ? ' The B string moves every shape.' : ' Same loop, next string set.'}`; })(),
      }[T.kind];
      if (T.state === 'ask' && P) {
        prompt = `${P.prev.ch.name} to ${P.g.ch.name}: which strings move?`;
        body = l('div', null,
          l('div', { class: 'iv-x3-chips' }, P.g.notes.slice().reverse().map((n) => l('button', { type: 'button', class: `iv-chip${T.pick.has(n.s) ? ' is-on' : ''}`, 'aria-pressed': String(T.pick.has(n.s)), 'data-k': `tri-str-${P.B.M.sn(n.s)}`, onclick: () => { T.pick.has(n.s) ? T.pick.delete(n.s) : T.pick.add(n.s); draw(); } }, `String ${P.B.M.sn(n.s)}`))),
          l('div', { class: 'iv-row' }, W({ k: 'tri-check', label: T.pick.size ? 'Check' : 'Nothing moves', icon: 'check', kind: 'is-primary', onClick: () => answerMoves() })));
      }
      if (T.state === 'between' && T.kind === 'predict') body = l('div', { class: 'iv-row' }, W({ k: 'tri-next', label: T.i >= T.plan.passes.length - 1 ? 'See how it went' : 'Next change', icon: 'next', kind: 'is-primary', onClick: () => { T.i++; next(); } }));
      if (T.state === 'done') body = summary();
      T.host = T.host && T.host.isConnected ? T.host : l('div', { class: 'iv-pr-neck' });
      be(T.stage, l('section', { class: 'iv-x3-arp', 'aria-live': 'polite' }, bar, set, pips, T.state === 'done' ? null : l('p', { class: 'iv-pr-prompt' }, prompt || ''), body, T.host));
      requestAnimationFrame(board);
    }
    function summary() {
      const ex = REG.byId[S.id];
      if (T.kind === 'route' && !hearing() && T.verdict == null) {
        const n = T.plan.passes.filter((p) => p.graded).length;
        return l('section', { class: 'iv-pr-summary' }, l('p', { class: 'iv-note' }, 'How did your two passes go?'),
          l('div', { class: 'iv-row' },
            W({ k: 'tri-v-clean', label: 'Every change clean', icon: 'check', kind: 'is-primary', onClick: () => verdict(n, n) }),
            W({ k: 'tri-v-some', label: 'A change or two', onClick: () => verdict(Math.round(n / 2), n) }),
            W({ k: 'tri-v-again', label: 'It fell apart', kind: 'is-quiet', onClick: () => verdict(0, n) })));
      }
      const [got, of] = T.score || [0, 1], all = got === of, nextLv = got / of >= 0.85 && S.lv < ex.lv.length ? S.lv + 1 : null;
      return l('section', { class: 'iv-pr-summary' },
        l('p', { class: 'iv-pr-score' }, l('span', { class: 'iv-num' }, String(got)), l('small', null, ` of ${of}`)),
        l('p', { class: 'iv-note' }, T.kind === 'predict' ? (all ? 'Every change heard before it happened. Now play them.' : 'Look for the notes that stay: a held note is a finger that doesn’t move.')
          : all ? `Every change clean at ${T.c.bpm}.${nextLv ? ` Level ${nextLv}, ${ex.lv[nextLv - 1]}, is ready.` : ' Try another loop or string set in Change.'}` : 'Find the held notes first, then move only the fingers that must.'),
        l('div', { class: 'iv-row' },
          courseNextCta(),
          nextLv ? W({ k: 'x3-next-lv', label: `Level ${nextLv}: ${ex.lv[nextLv - 1]}`, icon: 'next', kind: courseNextCta() ? '' : 'is-primary', onClick: () => setLevel(nextLv) }) : null,
          T.kind !== 'predict' && all ? W({ k: 'tri-faster-again', label: `Again at ${clamp(T.c.bpm + 4, 40, 160)}`, icon: 'loop', onClick: () => { setC({ bpm: clamp(T.c.bpm + 4, 40, 160) }); go(); } }) : null,
          W({ k: 'tri-again', label: 'Again', icon: 'loop', kind: nextLv ? 'is-quiet' : 'is-primary', onClick: () => go() })),
        cueSlot(ex));
    }
    function board() {
      if (!T || !T.host || !T.host.isConnected || !T.plan) return;
      const P = T.plan.passes[Math.min(T.i, T.plan.passes.length - 1)], B = P.B, M = B.M, I = M.I, ctx = api.context.get(), g = P.g;
      const hs = new Set(held(P.prev, g));
      const showAll = P.show === 'all' || T.state === 'done' || (T.state === 'between') || (T.kind === 'predict' && T.state !== 'ask');
      const notes = [];
      // in Hear it, the last chord stays faint under the question so the eye can compare
      if (T.kind === 'predict' && T.state === 'ask') for (const n of P.prev.notes) notes.push({ id: n.id, s: n.s, f: n.f, kind: 'note', ring: 'octave', label: label(n) });
      const cur = T.cur, dueId = cur && T.due != null && cur.seq[T.due] ? cur.seq[T.due].id : null;
      for (const n of g.notes) {
        const show = showAll || (T.hit && T.hit.has(n.id)) || (P.show === 'held' && hs.has(n.id));
        if (!show) continue;
        const was = notes.findIndex((x) => x.id === n.id); if (was >= 0) notes.splice(was, 1);
        notes.push({ id: n.id, s: n.s, f: n.f, kind: n.d === 0 ? 'tonic' : 'note', ring: n.id === dueId && P.show === 'all' ? 'selected' : hs.has(n.id) && (T.kind === 'predict' || P.show === 'held') && T.state !== 'ask' ? 'octave' : undefined, label: label(n) });
      }
      const all = B.grips.flatMap((x) => x.notes.map((n) => n.f)), lo = Math.min(...all), hi = Math.max(...all), view = { from: Math.max(0, lo - 1), to: Math.min(I.frets, Math.max(hi + 1, lo + 5)) };
      const scene = { label: 'Triads board', inst: { strings: I.strings, tuning: I.tuning, frets: Math.min(I.frets, Math.max(view.to, 12)), capo: I.capo }, neck: view, orientation: 'h', leftHanded: ctx.hand === 'left', fretNumbers: 'physical', stringNames: I.openSpellings.map((p) => F(p)),
        notes, regions: g.notes.map((n) => ({ id: `lane${n.s}`, s: n.s, from: view.from, to: view.to, tone: 'cur' })), links: [], steps: [], ribbons: [], badges: [], marks: T.miss ? [{ id: `m${T.miss.s}:${T.miss.f}`, s: T.miss.s, f: T.miss.f, kind: 'miss' }] : [], annotations: [], rail: null, isolate: null, activeString: null,
        describe: (s, f) => `String ${I.strings - s}, ${f ? `fret ${f}` : 'open'}` };
      if (!T.bd || T.bd.host !== T.host) { T.bd = tt(T.host, { onCell: (s, f) => tapNote(s, f) }); T.bd.host = T.host; }
      T.bd.update(scene);
      if (!T.bd.view || T.bd.view.from !== view.from || T.bd.view.to !== view.to) { T.bd.fitRange(view); T.bd.view = view; }
    }
    return { start, stop, test: { grips, chain, build, plan, cfg, state: () => T, heardNote, tapNote, answerMoves, verdict, go, LOOPS: STATIC_LOOPS, getLoops, SETS, setsFor } };
  })();

  // ==================================================================================================== Play along
  // practice next v1, phase 1 (6 Dec 2026; design doc "Interval: Scale shapes play-along and the CAGED connections
  // trainer", https://claude.ai/artifact/KSoddyzCoDMKPKmtdWy5CZ). Scale shapes, level 1: one of the Neck's own boxes at
  // your tempo, in the orders scale practice uses, or up the neck a box a pass and back. The boxes, their routes and the
  // key's roles come from the lenses (`along` on the lens instance: atAlongData), so they are the Neck's; the page and
  // the sound are here, where the Fretboard's first load doesn't pay for them. The due note wears a ring (a cue); a card
  // lights only when it sounds: the guide's notes, or yours when Listen hears them. Ungraded: a round counts as played.
  const Along = (() => {
    const ORDERS = [
      { value: 'updown', label: 'Up and back' }, { value: 'downup', label: 'Down and up' }, { value: 'threes', label: 'In threes' },
      { value: 'fours', label: 'In fours' }, { value: 'thirds', label: 'In thirds' }, { value: 'chord', label: 'Chord tones' }, { value: 'pass', label: 'With passing notes' },
    ];
    let G = null;
    const prefs = () => (mem.along = Object.assign({ order: 'updown', bpm: 72, sub: 1, cycle: 'stay', guide: 'notes', labels: 'fingers' }, mem.along || {}));
    const isChord = (D, n) => ['root', 'croot', 'chord'].includes(D.role(n.midi));
    /** One pass through a box in the chosen order. A pass that comes back stops one short of where it began, so the
     *  next pass starts on its first note again. */
    function seq(D, x, order) {
      const up = x.up, dn = up.slice().reverse();
      const run = (a, n) => { const o = []; for (let i = 0; i + n <= a.length; i++) o.push(...a.slice(i, i + n)); return o; };
      if (order === 'downup') return dn.concat(up.slice(1, -1));
      if (order === 'threes') return run(up, 3).concat(run(dn, 3));
      if (order === 'fours') return run(up, 4).concat(run(dn, 4));
      if (order === 'thirds') { const o = []; for (let i = 0; i + 2 < up.length; i++) o.push(up[i], up[i + 2]); for (let i = 0; i + 2 < dn.length; i++) o.push(dn[i], dn[i + 2]); return o; }
      if (order === 'chord' || order === 'pass') {
        const cu = up.filter((n) => isChord(D, n));
        let a = cu;
        // with passing notes: the scale step between the third and the fifth on the way up (in G: G B C D), the note that
        // leans and wants to land
        if (order === 'pass') { a = []; cu.forEach((n, k) => { a.push(n); const nx = cu[k + 1], d = D.deg(n.midi); if (nx && d && d.family === 2) { const mid = up.find((q) => q.midi > n.midi && q.midi < nx.midi); if (mid) a.push(mid); } }); }
        return a.concat(cu.slice().reverse().slice(1, -1));
      }
      return up.concat(dn.slice(1, -1));
    }
    function label(D, x, n, how) {
      if (how === 'fingers') { const f = (x.notes.find((q) => q.s === n.s && q.f === n.f) || n).finger; return f == null ? '' : f === 0 ? 'o' : String(f); }
      if (how === 'degrees') { const d = D.deg(n.midi); return d ? d.label : ''; }
      return D.name(n.midi);
    }
    function start(stage) {
      const st0 = G && G.stage === stage ? G : null;
      G = { stage, tk: (G ? G.tk : 0) + 1, fam: S.q.fam || (st0 && st0.fam) || null, sys: S.q.sys || null, open: st0 ? st0.open : false, playing: false, due: null, pass: -1, cur: null, done: 0, msg: '' };
      S.run = { stop };
      be(stage, l('p', { class: 'iv-note iv-pr-wait', role: 'status' }, 'Opening…'));
      ivLens((i) => { if (G && G.stage === stage) { G.lens = i; load(); } }, () => be(stage, l('p', { class: 'iv-note' }, 'The Neck’s boxes didn’t load. Check the connection and try again.')));
    }
    function load() {
      try { G.D = G.lens.along(api, { sys: G.sys, fam: G.fam, from: G.from }); } catch (e) { console.warn('Play along', e); G.D = null; }
      if (!G.D) { be(G.stage, l('p', { class: 'iv-note' }, 'Play along uses the Neck’s boxes, which are worked out for six-string guitar in standard tuning. Switch instrument or tuning in the key panel.'), l('div', { class: 'iv-row' }, W({ k: 'x3-ctx', label: 'Change instrument', kind: 'is-quiet', onClick: () => api.openContext() }))); return; }
      G.k0 = G.D.i; G.fam = G.D.shapes[G.k0].fam;
      draw();
    }
    function stop() { if (!G) return; G.tk++; G.playing = false; G.due = null; G.pass = -1; G.cur = null; try { api.audio.stopAll(); } catch (e) {} }
    function keep(ch) { Object.assign(prefs(), ch); save(); stop(); draw(); }
    function play() {
      stop();
      const P = prefs(), D = G.D, tk = ++G.tk, ks = P.cycle === 'up' ? (() => { const a = []; for (let k = G.k0; k < Math.min(D.shapes.length, G.k0 + 5); k++) a.push(k); return a.concat(a.slice(0, -1).reverse()); })() : [G.k0, G.k0, G.k0, G.k0];
      const ev = [], passes = [], sub = P.sub;
      for (let b = 0; b < 4; b++) ev.push({ drum: b ? 'click' : 'accent', at: b, vel: 0.75 });
      let t = 4;
      ks.forEach((k, p) => {
        const x = D.shapes[k], sq = seq(D, x, P.order), beats = Math.ceil(sq.length / sub / 4) * 4;
        passes.push({ k, sq });
        for (let b = 0; b < beats; b++) ev.push({ drum: b % 4 ? 'click' : 'accent', at: t + b, vel: P.guide === 'notes' ? 0.38 : 0.6 });
        sq.forEach((n, j) => { ev.push({ at: t + j / sub, cue: { p, j } }); if (P.guide === 'notes') ev.push({ midi: n.midi, str: n.s, at: t + j / sub, len: 0.9 / sub, vel: p === 0 ? 0.62 : 0.4 }); });
        t += beats;
      });
      // the round lands home: the key's chord on the downbeat
      const r = 48 + mod(D.tonicPc, 12), third = D.minor ? 3 : 4;
      ev.push({ at: t, cue: { p: -1, j: 0 } }, { drum: 'accent', at: t, vel: 0.7 }, { midis: [r, r + third, r + 7, r + 12], at: t + 0.02, len: 3, vel: 0.5 });
      G.playing = true; G.passes = passes; G.msg = ''; G.cycled = ks.length > 4;
      S.onNote = (e) => { if (G && G.playing) try { dispatchEvent(new CustomEvent('ivl-notes', { detail: { midis: [e.midi], vel: 0.7, dur: 0.6, src: 'listen' } })); } catch (err) {} };
      try {
        api.audio.playScore(ev, { tempo: P.bpm, owner: 'Practice', label: 'Play along',
          onStep: (e) => { if (!G || G.tk !== tk || !e.cue) return; if (e.cue.p < 0) { G.due = null; board(); return; } if (e.cue.p !== G.pass) { G.pass = e.cue.p; G.cur = passes[e.cue.p].k; draw(); } G.due = passes[e.cue.p].sq[e.cue.j]; board(); },
          onDone: () => {
            if (!G || G.tk !== tk) return;
            G.playing = false; G.due = null; G.pass = -1; G.cur = null; G.done++;
            G.msg = G.cycled ? 'Up the neck and back, one tempo all the way.' : 'Four passes. Take it 4 bpm faster, or try another order.';
            record(S.id, S.lv, 1, 1); emit({ engine: 'qc', id: S.id, level: S.lv, got: 1, of: 1 });
            draw();
          } });
      } catch (e) { G.playing = false; }
      draw();
    }
    function draw() {
      if (!G || !G.D || !G.stage.isConnected) return;
      const P = prefs(), D = G.D, x = D.shapes[G.cur != null ? G.cur : G.k0], sys = D.sys;
      const name = sys === 'nps' ? `Pattern from ${x.short}` : `${x.fam} shape`;
      const chips = (k, val, opts, on) => l('div', { class: 'iv-x3-chips', role: 'group', 'aria-label': k }, opts.map((o) => l('button', { type: 'button', class: `iv-chip${o.value === val ? ' is-on' : ''}`, 'aria-pressed': String(o.value === val), 'data-k': `al-${k.toLowerCase()}-${o.value}`, onclick: () => on(o.value) }, o.label)));
      const bar = l('div', { class: 'iv-x3-arpbar' },
        W({ k: 'al-box', label: `${name} · ${(ORDERS.find((o) => o.value === P.order) || ORDERS[0]).label.toLowerCase()}`, icon: 'sliders', kind: `is-small${G.open ? ' is-on' : ''}`, pressed: !!G.open, onClick: () => { G.open = !G.open; draw(); } }),
        l('div', { class: 'iv-x3-tempo', role: 'group', 'aria-label': 'Tempo' },
          W({ k: 'al-slower', title: 'Slower', icon: 'minus', kind: 'is-small is-quiet', onClick: () => keep({ bpm: Math.max(40, P.bpm - 4) }) }),
          l('span', { class: 'iv-num' }, String(P.bpm)), l('small', null, ' bpm'),
          W({ k: 'al-faster', title: 'Faster', icon: 'plus', kind: 'is-small is-quiet', onClick: () => keep({ bpm: Math.min(200, P.bpm + 4) }) })),
        W({ k: 'al-go', label: G.playing ? 'Stop' : 'Play', icon: G.playing ? 'stop' : 'play', kind: G.playing ? '' : 'is-primary', onClick: () => (G.playing ? (stop(), draw()) : play()) }));
      const uniq = D.shapes.map((y, k) => ({ value: y.fam, label: `${y.short} · ${y.from}`, k })).filter((o, i, a) => a.findIndex((z) => z.value === o.value) === i);
      const set = G.open && !G.playing ? l('div', { class: 'iv-x3-arpset' },
        l('span', { class: 'iv-kicker' }, sys === 'nps' ? 'Pattern' : 'Box'), chips('Box', x.fam, uniq, (v) => { G.fam = v; G.from = (D.shapes.find((y) => y.fam === v) || x).from; stop(); load(); }),
        l('span', { class: 'iv-kicker' }, 'Order'), chips('Order', P.order, ORDERS, (v) => keep({ order: v })),
        l('span', { class: 'iv-kicker' }, 'Rhythm'), Ne({ k: 'al-sub', label: 'Rhythm', size: 'is-small', value: P.sub, options: [{ value: 1, label: 'Quarters' }, { value: 2, label: 'Eighths' }, { value: 3, label: 'Triplets' }, { value: 4, label: 'Sixteenths' }], onChange: (v) => keep({ sub: v }) }),
        l('span', { class: 'iv-kicker' }, 'Cycle'), Ne({ k: 'al-cycle', label: 'Cycle', size: 'is-small', value: P.cycle, options: [{ value: 'stay', label: 'This box' }, { value: 'up', label: 'Up the neck and back' }], onChange: (v) => keep({ cycle: v }) }),
        l('span', { class: 'iv-kicker' }, 'Guide'), Ne({ k: 'al-guide', label: 'Guide', size: 'is-small', value: P.guide, options: [{ value: 'notes', label: 'Notes and click' }, { value: 'click', label: 'Click only' }], onChange: (v) => keep({ guide: v }) }),
        l('span', { class: 'iv-kicker' }, 'On the notes'), Ne({ k: 'al-lab', label: 'Labels', size: 'is-small', value: P.labels, options: [{ value: 'fingers', label: 'Fingers' }, { value: 'degrees', label: 'Degrees' }, { value: 'notes', label: 'Notes' }], onChange: (v) => keep({ labels: v }) }),
        l('span', { class: 'iv-kicker' }, 'System'), Ne({ k: 'al-sys', label: 'System', size: 'is-small', value: sys, options: [{ value: 'caged', label: 'CAGED' }, { value: 'nps', label: '3 per string' }], onChange: (v) => { D.setSys(v); G.sys = v; G.fam = null; G.from = null; stop(); load(); } })) : null;
      const where = `${name}, ${x.span}`;
      const prompt = G.playing ? (G.cycled ? `${where}. Ringed notes are shared with the next box: your way in.` : `${where}. Follow the ring; the cards light as notes sound.`)
        : G.msg || `${where} in ${D.key}. ${P.guide === 'notes' ? 'The first pass plays with you, softly after that.' : 'Just the click: the box is yours.'}`;
      G.host = G.host && G.host.isConnected ? G.host : l('div', { class: 'iv-pr-neck' });
      be(G.stage, l('section', { class: 'iv-x3-arp', 'aria-live': 'polite' }, bar, set, l('p', { class: 'iv-pr-prompt' }, prompt),
        G.done && !G.playing ? l('div', { class: 'iv-row' },
          W({ k: 'al-faster-again', label: `Again at ${Math.min(200, P.bpm + 4)}`, icon: 'loop', kind: 'is-primary', onClick: () => { Object.assign(P, { bpm: Math.min(200, P.bpm + 4) }); save(); play(); } }),
          P.cycle === 'stay' ? W({ k: 'al-cycle-go', label: 'Up the neck and back', icon: 'next', onClick: () => { Object.assign(P, { cycle: 'up' }); save(); play(); } }) : null) : null,
        G.host));
      requestAnimationFrame(board);
    }
    function board() {
      if (!G || !G.D || !G.host || !G.host.isConnected) return;
      const P = prefs(), D = G.D, x = D.shapes[G.cur != null ? G.cur : G.k0], I = Ut(api.context.get()), ctx = api.context.get();
      const nx = G.playing && G.cycled && G.passes[G.pass + 1] ? D.shapes[G.passes[G.pass + 1].k] : null;
      const shared = new Set(nx && nx !== x ? nx.notes.map((n) => `${n.s}:${n.f}`) : []);
      const notes = x.notes.map((n) => { const id = `${n.s}:${n.f}`, due = G.due && G.due.s === n.s && G.due.f === n.f; return { id, s: n.s, f: n.f, kind: D.role(n.midi) === 'root' ? 'tonic' : 'note', ring: due ? 'selected' : shared.has(id) ? 'octave' : undefined, label: label(D, x, n, P.labels) }; });
      const lo = Math.min(...x.notes.map((n) => n.f)), hi = Math.max(...x.notes.map((n) => n.f)), view = { from: Math.max(0, lo - 1), to: Math.min(I.frets, Math.max(hi + 1, lo + 5)) };
      const scene = { label: 'Play along', inst: { strings: I.strings, tuning: I.tuning, frets: Math.min(I.frets, Math.max(view.to, 12)), capo: I.capo }, neck: view, orientation: 'h', leftHanded: ctx.hand === 'left', fretNumbers: 'physical', stringNames: I.openSpellings.map((p) => F(p)),
        notes, regions: [], links: [], steps: [], ribbons: [], badges: [], marks: [], annotations: [], rail: null, isolate: null, activeString: null, describe: (s, f) => `String ${I.strings - s}, ${f ? `fret ${f}` : 'open'}` };
      if (!G.bd || G.bd.host !== G.host) { G.bd = tt(G.host, { onCell: (s, f) => { try { api.audio.audition(I.midiAt(s, f)); } catch (e) {} } }); G.bd.host = G.host; }
      G.bd.update(scene);
      if (!G.bd.view || G.bd.view.from !== view.from || G.bd.view.to !== view.to) { G.bd.fitRange(view, { animate: !reduced() }); G.bd.view = view; }
    }
    return { start, stop, test: { state: () => G, seq } };
  })();

  // ==================================================================================================== CAGED connections
  // practice next v1, phase 2 (6 Dec 2026; plan: https://claude.ai/artifact/KSoddyzCoDMKPKmtdWy5CZ). The key's chord in
  // its five CAGED shapes, the scale grown out of each, and moving between them. The diagrams speak the Neck's language
  // (lenses atStyle: --bx-C ... --bx-D): every shape keeps one colour everywhere, as a tile across the neck, a letter
  // chip above it and the colour of its chord tones; the root is the red square; pentatonic notes are open rings and
  // the scale's colour notes hexagons, as on the Neck. A map of all five sits over every level (the classic CAGED chart),
  // the shape in hand strong, its neighbours faint, so the player always sees where on the neck they are. The grip
  // itself is a vertical chord chart beside it (Owner's rule: horizontal neck, vertical chord charts). Minor keys use the
  // minor chord's own five forms on the minor tonic, like the Neck's boxes. Backing is the click alone (Owner, 6 Dec).
  const Cag = (() => {
    const ORDER = ['C', 'A', 'G', 'E', 'D'];
    const orderOf = () => (K && K.D && Array.isArray(K.D.shapeOrder) ? K.D.shapeOrder : ORDER);
    const sysName = () => (K && K.D && K.D.shapeSystemLabel) || 'CAGED';
    const bxOf = (fm) => (fm === 'F' ? 'E' : fm);
    let K = null;
    const hearing = () => mem.listen.on && Listen.state === 'live';
    const prefs = () => (mem.caged = Object.assign({ labels: 'degrees', bpm: 72 }, mem.caged || {}));
    const midiOf = (I, p) => I.midiAt(p.s, p.f);
    function start(stage) {
      K = { stage, tk: (K ? K.tk : 0) + 1, kind: spec().cag, i: 0, res: [], state: 'load', msg: '' };
      S.run = { stop };
      S.onNote = (e) => heard(e.midi);
      be(stage, l('p', { class: 'iv-note iv-pr-wait', role: 'status' }, 'Opening…'));
      ivLens((i) => { if (K && K.stage === stage) { K.lens = i; load(); } }, () => be(stage, l('p', { class: 'iv-note' }, 'The shapes didn’t load. Check the connection and try again.')));
    }
    function load() {
      try { K.D = K.lens.caged(api, {}); } catch (e) { console.warn('CAGED connections', e); K.D = null; }
      K.I = Ut(api.context.get());
      const minHome = K.I && K.I.minFret ? 3 : 5;
      if (!K.D || K.D.home.length < minHome) { be(K.stage, l('p', { class: 'iv-note' }, 'CAGED shapes are worked out for guitar and ukulele tunings with room on the neck. Switch instrument, tuning or capo in the key panel.'), l('div', { class: 'iv-row' }, W({ k: 'x3-ctx', label: 'Change key or instrument', kind: 'is-quiet', onClick: () => api.openContext() }))); return; }
      const maxFret = Math.min(K.I.frets, 15 + (K.I.minFret || 0));
      K.forms = K.D.home.filter((f) => f.frame.to <= maxFret);
      K.qs = plan(K.kind);
      K.i = 0; K.res = []; K.state = 'ready'; K.answer = null; K.layer = 0;
      draw();
    }
    const rnd0 = rnd(Date.now());
    function plan(kind) {
      const F5 = K.forms.slice(0, 6), D = K.D;
      if (kind === 'map') return F5.map((f) => ({ f }));
      if (kind === 'roots') return shuffle(rnd0, K.forms.concat(K.forms)).slice(0, 8).map((f) => ({ f, ask: 'which' }));
      if (kind === 'grow') { const f = F5.find((x) => x.form === (mem.caged && mem.caged.grow) ) || F5.find((x) => x.form === 'E') || F5[0]; return [0, 1, 2, 3].map((layer) => ({ f, layer })); }
      if (kind === 'join') { const o = []; for (let k = 0; k + 1 < F5.length && o.length < 5; k++) { const a = F5[k], b = F5[k + 1], sh = shared(a, b); if (sh.length) o.push({ f: a, g: b, shared: sh, ask: 'tap' }); } return o; }
      if (kind === 'name') {
        const o = [], maxNameFret = Math.min(K.I.frets, 14 + (K.I.minFret || 0));
        for (let t = 0; o.length < 8 && t < 80; t++) {
          const root = Math.floor(rnd0() * 12), q = rnd0() < 0.6 ? 'maj' : 'min', fs = D.forms(root, q).filter((f) => f.frame.to <= maxNameFret);
          if (!fs.length) continue;
          const f = pick(rnd0, fs);
          if (o.some((x) => x.f.form === f.form && x.root === root)) continue;
          o.push({ f, root, q, ask: 'which' });
        }
        return o;
      }
      if (kind === 'area') {
        const tp = D.tonicPc, prog = D.minor ? [[0, 'min'], [8, 'maj'], [3, 'maj'], [10, 'maj']] : [[0, 'maj'], [9, 'min'], [5, 'maj'], [7, 'maj']];
        // the four frets where every chord of the loop has a shape: nearest fret 5, then any
        for (const lo of [5, 4, 6, 3, 7, 2, 8, 1, 9]) {
          const pickF = prog.map(([iv, q]) => { const fs = D.forms(mod(tp + iv, 12), q).filter((f) => f.frame.from >= lo && f.frame.to <= lo + 3); return fs[0] ? Object.assign({}, fs[0], { root: mod(tp + iv, 12), q }) : null; });
          if (pickF.every(Boolean)) return pickF.map((f) => ({ f, root: f.root, q: f.q, area: [lo, lo + 3], ask: 'which' })).concat([{ loop: pickF, area: [lo, lo + 3] }]);
        }
        return [];
      }
      return [];
    }
    function shared(a, b) { const ids = new Set(b.positions.map((p) => `${p.s}:${p.f}`)); return a.positions.filter((p) => ids.has(`${p.s}:${p.f}`)); }
    function stop() { if (!K) return; K.tk++; try { api.audio.stopAll(); } catch (e) {} K.playing = false; }
    // ---------------------------------------------------------------- sound: strum the grip, then pick it low to high
    function hear(f, { pickAfter = true, then = null } = {}) {
      const ns = f.positions.slice().sort((a, b) => a.midi - b.midi), tk = ++K.tk, ev = [];
      ns.forEach((n, j) => ev.push({ midi: n.midi, str: n.s, at: j * 0.02, len: 2.2, vel: 0.62 }));
      if (pickAfter) ns.forEach((n, j) => ev.push({ midi: n.midi, str: n.s, at: 2.5 + j * 0.5, len: 0.5, vel: 0.6 }));
      try { api.audio.playScore(ev, { tempo: prefs().bpm, owner: 'Practice', label: 'CAGED', onDone: () => { if (K && K.tk === tk && then) then(); } }); } catch (e) {}
    }
    function playLayer(f, box, layer) {
      const tk = ++K.tk, P = prefs(), ev = [], notes = layerNotes(f, box, layer).slice().sort((a, b) => a.midi - b.midi);
      for (let b = 0; b < 4; b++) ev.push({ drum: b ? 'click' : 'accent', at: b, vel: 0.75 });
      let t = 4;
      if (layer === 0) { for (let b = 0; b < 4; b++) { ev.push({ drum: b ? 'click' : 'accent', at: t + b, vel: 0.5 }); f.positions.forEach((n, j) => ev.push({ midi: n.midi, str: n.s, at: t + b + j * 0.012, len: 0.9, vel: b ? 0.4 : 0.6 })); } t += 4; }
      else { const seq = notes.concat(notes.slice(0, -1).reverse()); const beats = Math.ceil(seq.length / 2 / 4) * 4; for (let b = 0; b < beats; b++) ev.push({ drum: b % 4 ? 'click' : 'accent', at: t + b, vel: 0.5 }); seq.forEach((n, j) => ev.push({ midi: n.midi, str: n.s, at: t + j * 0.5, len: 0.45, vel: 0.5 })); t += beats; }
      K.playing = true; draw();
      try { api.audio.playScore(ev, { tempo: P.bpm, owner: 'Practice', label: 'CAGED', onDone: () => { if (K && K.tk === tk) { K.playing = false; draw(); } } }); } catch (e) { K.playing = false; }
    }
    function playLoop(forms) {
      const tk = ++K.tk, ev = [];
      for (let b = 0; b < 4; b++) ev.push({ drum: b ? 'click' : 'accent', at: b, vel: 0.75 });
      // twice round: the grips heard on beat 1 the first time, then the click alone: your turn
      for (let r = 0; r < 2; r++) forms.forEach((f, k) => { const t = 4 + (r * forms.length + k) * 4; for (let b = 0; b < 4; b++) ev.push({ drum: b ? 'click' : 'accent', at: t + b, vel: 0.55 }); if (!r) f.positions.forEach((n, j) => ev.push({ midi: n.midi, str: n.s, at: t + j * 0.012, len: 3.5, vel: 0.55 })); ev.push({ at: t, cue: k }); });
      K.playing = true; draw();
      try { api.audio.playScore(ev, { tempo: prefs().bpm, owner: 'Practice', label: 'CAGED', onStep: (e) => { if (K && K.tk === tk && e.cue != null) { K.loopAt = e.cue; board(); } }, onDone: () => { if (K && K.tk === tk) { K.playing = false; K.loopAt = null; K.state = 'verdict'; draw(); } } }); } catch (e) { K.playing = false; }
    }
    // ---------------------------------------------------------------- answers
    function answer(form) {
      const Q = K.qs[K.i]; if (!Q || K.answer) return;
      const ok = form === Q.f.form;
      K.answer = { ok, form }; K.res[K.i] = { ok };
      const who = Q.root != null ? `${K.D.name(Q.root + 60)}${Q.q === 'min' ? 'm' : ''}` : K.D.chord;
      K.msg = `${ok ? 'Yes' : 'Not quite'}: ${who} in the ${Q.f.form} shape${Q.area ? `, inside frets ${Q.area[0]} to ${Q.area[1]}` : ''}.${ok ? '' : ` ${hintFor(Q.f)}`}`;
      feel(ok ? 'snap' : 'miss', 0.4);
      hear(Q.f, { pickAfter: false });
      draw();
    }
    // the tell of each shape, the way teachers name it: where its root sits and what wraps it
    function hintFor(f) {
      const roots = f.positions.filter((p) => p.role === 'R').map((p) => K.I.strings - p.s);
      return { C: `The C shape's roots are on strings ${roots.join(' and ')}, the higher one a fret or two back toward the nut.`, A: `The A shape's roots are on strings ${roots.join(' and ')}, the higher one two frets up: the barre A.`,
        G: `The G shape has roots on strings ${roots.join(' and ')}, with the 3rd on top or under the low root.`, E: `The E shape is the barre E: roots on both E strings and string 4, two frets up.`,
        F: `The F shape's root sits on string 2, framed by its 3rds on strings 4 and 1.`,
        D: `The D shape's root sits on string ${roots[0] || 4}: a compact three-string cluster.` }[f.form] || '';
    }
    function tap(s, f) {
      const p = { s, f }, m = K.I.midiAt(s, f);
      try { api.audio.audition(m); } catch (e) {}
      const Q = K.qs[K.i];
      if (!Q || Q.ask !== 'tap' || K.answer) return;
      const ok = Q.shared.some((x) => x.s === s && x.f === f);
      if (!ok) { K.miss = p; K.msg = `That’s ${K.D.name(m)}, not a note the two shapes share.`; feel('miss', 0.3); draw(); setTimeout(() => { if (K) { K.miss = null; draw(); } }, 700); K.res[K.i] = { ok: false }; return; }
      K.answer = { ok: !K.res[K.i] || K.res[K.i].ok !== false }; K.res[K.i] = { ok: K.answer.ok };
      K.msg = `${K.answer.ok ? 'Yes' : 'There it is'}: the ${Q.f.form} and ${Q.g.form} shapes share ${Q.shared.map((x) => `${K.D.name(x.midi)} (string ${K.I.strings - x.s}, fret ${x.f})`).join(' and ')}. That’s the door between them.`;
      feel('snap', 0.5);
      hear(Q.f, { pickAfter: false, then: () => hear(Q.g, { pickAfter: false }) });
      draw();
    }
    // Five places: with Listen, the grip picked low to high is heard in order
    function heard(midi) {
      const Q = K && K.qs && K.qs[K.i];
      if (!Q || K.kind !== 'map' || K.state !== 'listen') return;
      const ns = Q.f.positions.slice().sort((a, b) => a.midi - b.midi), want = ns[K.k];
      if (want && (want.midi === midi || Math.abs(want.midi - midi) === 12)) { K.k++; K.hit.add(`${want.s}:${want.f}`); if (K.k >= ns.length) { K.res[K.i] = { ok: K.wrong === 0 }; K.state = 'ready'; K.answer = { ok: K.wrong === 0 }; K.msg = K.wrong ? `Every note, with ${words(K.wrong)} stray on the way.` : 'Every note in order.'; feel('snap', 0.5); } }
      else if (want && midi >= ns[0].midi - 13 && midi <= ns[ns.length - 1].midi + 13) { K.wrong++; K.msg = `That’s ${K.D.name(midi)}.`; }
      draw();
    }
    function verdict(ok) { K.res[K.i] = { ok }; K.answer = { ok }; next(); }
    function next() {
      K.i++; K.answer = null; K.msg = ''; K.hit = new Set(); K.k = 0; K.wrong = 0; K.state = 'ready'; stop();
      if (K.i >= K.qs.length) return finish();
      const Q = K.qs[K.i];
      if (K.kind === 'map') hear(Q.f);
      draw();
    }
    function finish() {
      K.state = 'done';
      const graded = K.qs.filter((q) => !q.loop), got = graded.filter((q, i) => K.res[K.qs.indexOf(q)] && K.res[K.qs.indexOf(q)].ok).length;
      K.score = [got, graded.length];
      record(S.id, S.lv, got, graded.length); emit({ engine: 'qc', id: S.id, level: S.lv, got, of: graded.length });
      draw();
    }
    // ---------------------------------------------------------------- the diagrams
    function layerNotes(f, box, layer) {
      if (layer === 0 || !box) return f.positions;
      const want = layer === 1 ? ['root', 'croot', 'chord'] : layer === 2 ? ['root', 'croot', 'chord', 'penta'] : ['root', 'croot', 'chord', 'penta', 'scale'];
      return box.notes.filter((n) => want.includes(K.D.role(n.midi)));
    }
    const boxFor = (f) => K.D.boxes.filter((b) => b.fam === f.form).sort((a, b) => Math.abs(a.from - f.frame.from) - Math.abs(b.from - f.frame.from))[0] || null;
    const degOf = (n, f) => n.role || ((d) => (d ? d.label : ''))(K.D.deg(n.midi));
    function tok(n, form, o = {}) {
      const role = n.role ? (n.role === 'R' ? 'root' : 'chord') : K.D.role(n.midi), lab = prefs().labels === 'notes' ? K.D.name(n.midi) : degOf(n, form);
      const t = { id: `${n.s}:${n.f}`, s: n.s, f: n.f, kind: role === 'root' || role === 'croot' || n.role === 'R' ? 'tonic' : 'note', label: o.blank ? '' : lab };
      if (t.kind !== 'tonic') { if (role === 'penta') t.tone = 'pn'; else if (role === 'scale') t.shape = 'hex'; if (form) t.cls = `is-bx bx1-${bxOf(form)}${role === 'penta' ? ' t-pn' : ''}`; }
      return Object.assign(t, o.extra || {});
    }
    // the map over every level: all five shapes as tiles in their colours, letters above, the one in hand strong
    function mapLayer(hot, o = {}) {
      const regions = [], ribbons = [];
      K.forms.forEach((f, k) => {
        if (o.hide) return;
        const b = bxOf(f.form);
        const tone = hot == null ? `tile-${b}` : f === hot || (Array.isArray(hot) && hot.includes(f)) ? `tilef-${b}` : `tiled-${b}`;
        regions.push({ id: `cg${k}`, from: f.frame.from, to: f.frame.to, s: 0, s2: K.I.strings - 1, tone, flush: true });
        ribbons.push({ id: `cr${k}`, from: f.frame.from, to: f.frame.to, label: f.form, title: `${f.form} shape, frets ${f.frame.from} to ${f.frame.to}`, tone: `bx-${b}`, active: f === hot || (Array.isArray(hot) && hot.includes(f)), row: k % 2, chip: true });
      });
      return { regions, ribbons };
    }
    function scene(view, notes, extra = {}) {
      const I = K.I, ctx = api.context.get();
      return Object.assign({ label: 'CAGED', inst: { strings: I.strings, tuning: I.tuning, frets: Math.min(I.frets, Math.max(view.to, 15)), capo: I.capo }, neck: view, orientation: 'h', leftHanded: ctx.hand === 'left', fretNumbers: 'physical', stringNames: I.openSpellings.map((p) => F(p)),
        notes, regions: [], links: [], steps: [], ribbons: [], badges: [], marks: K.miss ? [{ id: `m${K.miss.s}:${K.miss.f}`, s: K.miss.s, f: K.miss.f, kind: 'miss' }] : [], annotations: [], rail: null, isolate: null, activeString: null,
        describe: (s, f) => `String ${I.strings - s}, ${f ? `fret ${f}` : 'open'}` }, extra);
    }
    // the root's octave shape: a dashed line between the roots of one grip (the pattern teachers draw first)
    const octaves = (f) => { const rs = f.positions.filter((p) => p.role === 'R').sort((a, b) => a.midi - b.midi), o = []; for (let k = 0; k + 1 < rs.length; k++) if (rs[k + 1].midi - rs[k].midi === 12) o.push({ id: `o${k}`, kind: 'octave', points: [{ s: rs[k].s, f: rs[k].f }, { s: rs[k + 1].s, f: rs[k + 1].f }] }); return o; };
    function board() {
      if (!K || !K.host || !K.host.isConnected) return;
      const Q = K.qs[Math.min(K.i, K.qs.length - 1)] || {}, A = K.answer, full = { from: 0, to: 15 };
      let notes = [], view = full, ex = {};
      const k = K.kind;
      if (k === 'map') {
        const f = Q.f, M = mapLayer(f);
        notes = f.positions.map((n) => tok(n, f.form, { extra: K.hit && K.hit.size && !K.hit.has(`${n.s}:${n.f}`) && K.state === 'listen' ? { ring: undefined } : {} }));
        // the neighbours' roots stay on the map, small, in their own colours: where the next grip hangs
        K.forms.filter((g) => g !== f).forEach((g) => g.positions.filter((p) => p.role === 'R').forEach((p) => { if (!notes.some((x) => x.id === `${p.s}:${p.f}`)) notes.push({ id: `${p.s}:${p.f}`, s: p.s, f: p.f, kind: 'note', label: prefs().labels === 'notes' ? K.D.name(p.midi) : 'R', cls: `is-bx bx1-${bxOf(g.form)} t-pn` }); }));
        ex = { regions: M.regions, ribbons: M.ribbons, links: octaves(f) };
        view = { from: Math.max(0, f.frame.from - 2), to: Math.min(K.I.frets, f.frame.to + 3) };
      }
      if (k === 'roots' || k === 'name') {
        const f = Q.f, shown = A ? f.positions : f.positions.filter((p) => p.role === 'R');
        view = { from: Math.max(0, f.frame.from - 3), to: Math.min(K.I.frets, f.frame.to + 3) };
        notes = shown.map((n) => tok(n, A ? f.form : null, { blank: !A && k === 'name' ? false : false }));
        if (k === 'name' && !A) notes = f.positions.map((n) => ({ id: `${n.s}:${n.f}`, s: n.s, f: n.f, kind: n.role === 'R' ? 'tonic' : 'note', label: n.role }));
        ex = A ? { regions: [{ id: 'cgq', from: f.frame.from, to: f.frame.to, s: 0, s2: K.I.strings - 1, tone: `tilef-${bxOf(f.form)}`, flush: true }], links: octaves(f) } : { links: k === 'roots' ? octaves(f) : [] };
        if (k === 'name' && A) notes = f.positions.map((n) => tok(n, f.form));
      }
      if (k === 'grow') {
        const f = Q.f, box = boxFor(f), M = mapLayer(f), layer = A ? Q.layer : Q.layer;
        notes = layerNotes(f, box, layer).map((n) => tok(n, f.form));
        view = { from: Math.max(0, Math.min(f.frame.from, box ? box.from : 99) - 1), to: Math.max(f.frame.to, box ? box.to : 0) + 1 };
        ex = { regions: M.regions.filter((r) => r.tone.startsWith('tilef')), links: octaves(f) };
      }
      if (k === 'join') {
        const a = Q.f, b = Q.g, M = mapLayer([a, b]);
        notes = a.positions.map((n) => tok(n, a.form)).concat(b.positions.filter((n) => !a.positions.some((x) => x.s === n.s && x.f === n.f)).map((n) => tok(n, b.form)));
        if (A) notes = notes.map((t) => (Q.shared.some((x) => `${x.s}:${x.f}` === t.id) ? Object.assign({}, t, { cls: `is-bx bx1-${bxOf(a.form)} bx2-${bxOf(b.form)} t-ab`, ring: 'selected' }) : t));
        view = { from: Math.max(0, a.frame.from - 1), to: Math.min(K.I.frets, b.frame.to + 1) };
        ex = { regions: M.regions.filter((r) => !r.tone.startsWith('tiled')), ribbons: M.ribbons.filter((r) => r.active) };
      }
      if (k === 'area') {
        const area = (Q.area || [5, 8]);
        view = { from: Math.max(0, area[0] - 2), to: Math.min(K.I.frets, area[1] + 2) };
        if (Q.loop) { const at = K.loopAt != null ? Q.loop[K.loopAt] : null; notes = (at || Q.loop[0]).positions.map((n) => tok(n, (at || Q.loop[0]).form)); ex = { regions: [{ id: 'cga', from: area[0], to: area[1], s: 0, s2: K.I.strings - 1, tone: `tilef-${bxOf((at || Q.loop[0]).form)}`, flush: true }] }; }
        else { notes = (A ? Q.f.positions.map((n) => tok(n, Q.f.form)) : Q.f.positions.filter((p) => p.role === 'R').map((n) => tok(n, null))); ex = { regions: [{ id: 'cga', from: area[0], to: area[1], s: 0, s2: K.I.strings - 1, tone: A ? `tilef-${bxOf(Q.f.form)}` : 'cur', flush: true }] }; }
      }
      const sc = scene(view, notes, ex);
      if (!K.bd || K.bd.host !== K.host) { K.bd = tt(K.host, { onCell: (s, f) => tap(s, f), onRibbon: (id) => { const m = /^cr(\d+)$/.exec(id || ''); if (m && K.kind === 'map') { K.i = +m[1]; K.answer = null; K.msg = ''; hear(K.qs[K.i].f); draw(); } } }); K.bd.host = K.host; }
      K.bd.update(sc);
      if (!K.bd.view || K.bd.view.from !== view.from || K.bd.view.to !== view.to) { K.bd.fitRange(view, { animate: !reduced() }); K.bd.view = view; }
      // the grip as a vertical chord chart, the way chord books print it: nut or fret number, x and o over the strings,
      // the root a red square, the shape's other notes in its colour, R 3 5 printed on them
      const G = K.card;
      if (G && G.isConnected) {
        const f = k === 'area' && Q.loop ? (K.loopAt != null ? Q.loop[K.loopAt] : Q.loop[0]) : Q.f;
        const show = f && (k === 'map' || k === 'grow' || A || (k === 'area' && Q.loop));
        G.hidden = !show;
        // a join, answered: both grips, the door ringed on each
        if (show) G.innerHTML = k === 'join' && A ? chart(Q.f, Q.shared) + chart(Q.g, Q.shared) : chart(f);
      }
    }
    // the grip as a chord chart: the Neck's own drawing (lenses, atChart), so a grip looks the same in both places
    const chart = (f, ring) => K.lens.chart(Object.assign({ n: K.I.strings }, f), { ring, left: api.context.get().hand === 'left', lab: (p) => (prefs().labels === 'notes' ? K.D.name(p.midi) : p.role) });
    function draw() {
      if (!K || !K.stage || !K.stage.isConnected || !K.D) return;
      const Q = K.qs[Math.min(K.i, K.qs.length - 1)] || {}, A = K.answer, k = K.kind, P = prefs();
      const pips = l('div', { class: 'iv-pr-progress', 'aria-hidden': 'true' }, K.qs.filter((q) => !q.loop).map((q, i) => { const r = K.res[i]; return l('span', { class: `iv-pr-pip${r ? (r.ok ? ' is-ok' : ' is-miss') : ''}${i === K.i ? ' is-now' : ''}` }); }));
      let prompt = K.msg, body = null;
      const letters = (on) => l('div', { class: 'iv-pr-choices iv-x3-cagkeys' }, orderOf().map((x) => l('button', { type: 'button', class: `iv-btn iv-x3-cag-${x}${A && x === Q.f.form ? ' is-right is-ink' : ''}${A && A.form === x && !A.ok ? ' is-wrong' : ''}`, 'data-k': `cag-${x}`, 'aria-disabled': A ? 'true' : null, onclick: () => on(x) }, l('b', null, x), ' shape')));
      const nextKey = () => W({ k: 'cag-next', label: K.i >= K.qs.filter((q) => !q.loop).length - 1 && !K.qs.some((q) => q.loop) ? 'See how it went' : 'Next', icon: 'next', kind: 'is-primary', onClick: () => next() });
      if (K.state === 'done') {
        const [got, of] = K.score, ex = REG.byId[S.id], nextLv = got / of >= 0.85 && S.lv < ex.lv.length ? S.lv + 1 : null;
        body = l('section', { class: 'iv-pr-summary' }, l('p', { class: 'iv-pr-score' }, l('span', { class: 'iv-num' }, String(got)), l('small', null, ` of ${of}`)),
          l('p', { class: 'iv-note' }, got === of ? `Every one.${nextLv ? ` Level ${nextLv}, ${ex.lv[nextLv - 1]}, is ready.` : ' Try it in another key: the shapes move, the map stays.'}` : 'Find the roots first: every shape hangs on them, and neighbours share one.'),
          l('div', { class: 'iv-row' }, courseNextCta(), nextLv ? W({ k: 'x3-next-lv', label: `Level ${nextLv}: ${ex.lv[nextLv - 1]}`, icon: 'next', kind: courseNextCta() ? '' : 'is-primary', onClick: () => setLevel(nextLv) }) : null,
            W({ k: 'cag-again', label: 'Again', icon: 'loop', kind: nextLv ? 'is-quiet' : 'is-primary', onClick: () => load() }),
            W({ k: 'x3-ctx', label: 'Another key', kind: 'is-quiet', onClick: () => api.openContext() })));
      } else if (k === 'map') {
        prompt = prompt || `${K.D.chord} in the ${Q.f.form} shape, frets ${Q.f.frame.from} to ${Q.f.frame.to}. Strum it, then pick it low to high.`;
        body = l('div', { class: 'iv-row' }, W({ k: 'cag-hear', label: 'Hear it', icon: 'ear', kind: 'is-small', onClick: () => hear(Q.f) }),
          hearing() ? (K.state === 'listen' ? l('span', { class: 'iv-x3-playhint' }, 'Listening: pick it low to high.') : A ? nextKey() : W({ k: 'cag-turn', label: 'Your turn', icon: 'play', kind: 'is-primary', onClick: () => { K.state = 'listen'; K.k = 0; K.wrong = 0; K.hit = new Set(); K.msg = ''; draw(); } }))
            : [W({ k: 'cag-clean', label: 'Clean', icon: 'check', kind: 'is-primary', onClick: () => verdict(true) }), W({ k: 'cag-again1', label: 'Not yet', kind: 'is-quiet', onClick: () => verdict(false) })]);
      } else if (k === 'roots') {
        prompt = A ? prompt : `These are ${K.D.chord}’s roots. Which shape hangs on them?`;
        body = A ? l('div', { class: 'iv-row' }, nextKey()) : letters(answer);
      } else if (k === 'name') {
        const who = `${K.D.name(Q.root + 60)}${Q.q === 'min' ? 'm' : ''}`;
        prompt = A ? prompt : `${who}, frets ${Q.f.frame.from} to ${Q.f.frame.to}. Which ${sysName()} shape is this grip?`;
        body = A ? l('div', { class: 'iv-row' }, nextKey()) : letters(answer);
      } else if (k === 'join') {
        prompt = A ? prompt : (prompt || `The ${Q.f.form} shape meets the ${Q.g.form} shape. Tap a note they share: the door between them.`);
        body = A ? l('div', { class: 'iv-row' }, nextKey()) : l('div', { class: 'iv-row' }, W({ k: 'cag-show', label: 'Show me', kind: 'is-quiet', onClick: () => { K.res[K.i] = { ok: false }; const x = Q.shared[0]; tap(x.s, x.f); } }));
      } else if (k === 'grow') {
        const L = ['the grip, strummed', 'the chord tones (1, 3, 5)', 'the pentatonic (add 2 and 6)', 'the whole scale (add 4 and 7)'][Q.layer];
        const Lm = K.D.minor ? ['the grip, strummed', 'the chord tones (1, ♭3, 5)', 'the pentatonic (add 4 and ♭7)', 'the whole scale (add 2 and ♭6)'][Q.layer] : L;
        prompt = prompt || `${K.D.chord}, ${Q.f.form} shape, step ${Q.layer + 1} of 4: ${Lm}. Play it with the click.`;
        body = l('div', { class: 'iv-row' },
          W({ k: 'cag-play', label: K.playing ? 'Stop' : 'Play', icon: K.playing ? 'stop' : 'play', kind: K.playing ? '' : 'is-primary', onClick: () => (K.playing ? (stop(), draw()) : playLayer(Q.f, boxFor(Q.f), Q.layer)) }),
          K.playing ? null : W({ k: 'cag-clean', label: Q.layer === 3 ? 'Played it clean' : 'Got it: next layer', icon: 'check', onClick: () => verdict(true) }),
          K.playing ? null : W({ k: 'cag-again1', label: 'Not yet', kind: 'is-quiet', onClick: () => verdict(false) }));
      } else if (k === 'area') {
        if (Q.loop) {
          prompt = K.state === 'verdict' ? 'How did the changes go?' : K.playing ? `Round once with the grips, then the click alone: ${Q.loop.map((f) => `${K.D.name(f.root + 60)}${f.q === 'min' ? 'm' : ''} (${f.form})`).join(' · ')}.` : `All four inside frets ${Q.area[0]} to ${Q.area[1]}. Play the loop: once with the grips, once with only the click.`;
          body = K.state === 'verdict' ? l('div', { class: 'iv-row' }, W({ k: 'cag-clean', label: 'Clean changes', icon: 'check', kind: 'is-primary', onClick: () => { K.i = K.qs.length; finish(); } }), W({ k: 'cag-loop', label: 'Again', icon: 'loop', kind: 'is-quiet', onClick: () => playLoop(Q.loop) }))
            : W({ k: 'cag-loop', label: K.playing ? 'Stop' : 'Play the loop', icon: K.playing ? 'stop' : 'play', kind: K.playing ? '' : 'is-primary', onClick: () => (K.playing ? (stop(), K.state = 'ready', draw()) : playLoop(Q.loop)) });
        } else {
          const who = `${K.D.name(Q.root + 60)}${Q.q === 'min' ? 'm' : ''}`;
          prompt = A ? prompt : `Stay inside frets ${Q.area[0]} to ${Q.area[1]}. ${who}’s roots are lit: which shape holds ${who} here?`;
          body = A ? l('div', { class: 'iv-row' }, nextKey()) : letters(answer);
        }
      }
      const labels = Ne({ k: 'cag-lab', label: 'On the notes', size: 'is-small', value: P.labels, options: [{ value: 'degrees', label: 'Degrees' }, { value: 'notes', label: 'Notes' }], onChange: (v) => { P.labels = v; save(); draw(); } });
      const keyLine = l('p', { class: 'iv-x3-cagkey' }, l('span', null, `${K.D.chord} · ${K.D.key}`), W({ k: 'cag-key', label: 'Change key', kind: 'is-link is-small', onClick: () => api.openContext() }), labels);
      K.host = K.host && K.host.isConnected ? K.host : l('div', { class: 'iv-pr-neck iv-at-neck iv-x3-cagneck' });
      K.card = K.card && K.card.isConnected ? K.card : l('div', { class: 'iv-x3-cagcard' });
      be(K.stage, l('section', { class: 'iv-x3-arp iv-x3-cag', 'aria-live': 'polite' }, keyLine, pips, K.state === 'done' ? null : l('p', { class: 'iv-pr-prompt' }, prompt), body,
        K.host, l('div', { class: 'iv-x3-cagfoot iv-at' }, K.card, legend())));
      requestAnimationFrame(board);
    }
    // the key to the marks: only what's on the screen, in the Neck's own marks (lenses, atLegend)
    function legend() {
      const k = K.kind, Q = K.qs[Math.min(K.i, K.qs.length - 1)] || {}, A = K.answer;
      const items = [{ k: 'sq', text: `${K.D.chord.replace(/m$/, '')}, the root` }];
      if (k === 'map' || k === 'grow' || k === 'join' || A || Q.loop) items.push({ k: 'bxs', text: 'Chord tones: the shape’s colour' });
      else if (k === 'name') items.push({ k: 'dot', text: 'Chord tone' });
      if (k === 'grow' && Q.layer >= 2) items.push({ k: 'pn', text: 'Pentatonic' });
      if (k === 'grow' && Q.layer >= 3) items.push({ k: 'hex', text: K.D.minor ? '2 and ♭6' : '4 and 7' });
      if (k === 'map') items.push({ k: 'ring', text: 'Neighbours’ roots' });
      if (k === 'map' || k === 'roots' || k === 'grow') items.push({ k: 'oct', text: 'Root to root: an octave' });
      return K.lens.legend(items);
    }
    return { start, stop, test: { state: () => K, answer, tap, verdict, next, heard, plan } };
  })();

  // ==================================================================================================== Fade & Carry (Learn This Progression)
  const FadeCarry = (() => {
    const LOOPS = [
      { id: 'pop', label: 'I–V–vi–IV', bars: [{ semi: 0, q: 'maj', rom: 'I' }, { semi: 7, q: 'maj', rom: 'V' }, { semi: 9, q: 'min', rom: 'vi' }, { semi: 5, q: 'maj', rom: 'IV' }] },
      { id: 'minpop', label: 'i–♭VI–♭III–♭VII', bars: [{ semi: 0, q: 'min', rom: 'i' }, { semi: 8, q: 'maj', rom: '♭VI' }, { semi: 3, q: 'maj', rom: '♭III' }, { semi: 10, q: 'maj', rom: '♭VII' }] },
      { id: '251', label: 'ii–V–I', bars: [{ semi: 2, q: 'm7', rom: 'ii7' }, { semi: 7, q: '7', rom: 'V7' }, { semi: 0, q: 'maj7', rom: 'Imaj7' }, { semi: 0, q: 'maj7', rom: 'Imaj7' }] },
      { id: '50s', label: 'I–vi–IV–V', bars: [{ semi: 0, q: 'maj', rom: 'I' }, { semi: 9, q: 'min', rom: 'vi' }, { semi: 5, q: 'maj', rom: 'IV' }, { semi: 7, q: 'maj', rom: 'V' }] },
      { id: 'and', label: 'i–♭VII–♭VI–V', bars: [{ semi: 0, q: 'min', rom: 'i' }, { semi: 10, q: 'maj', rom: '♭VII' }, { semi: 8, q: 'maj', rom: '♭VI' }, { semi: 7, q: '7', rom: 'V7' }] },
      { id: 'm251', label: 'ii–v–i', bars: [{ semi: 2, q: 'min', rom: 'ii' }, { semi: 7, q: 'm7', rom: 'v7' }, { semi: 0, q: 'm7', rom: 'im7' }, { semi: 0, q: 'm7', rom: 'im7' }] },
      { id: 'creep', label: 'I–III–IV–iv (Creep)', bars: [{ semi: 0, q: 'maj', rom: 'I' }, { semi: 4, q: 'maj', rom: 'III' }, { semi: 5, q: 'maj', rom: 'IV' }, { semi: 5, q: 'min', rom: 'iv' }] },
    ];
    const QSEMIS = { maj: [0, 4, 7], min: [0, 3, 7], maj7: [0, 4, 7, 11], '7': [0, 4, 7, 10], m7: [0, 3, 7, 10] };
    const QSYM = { maj: '', min: 'm', maj7: 'maj7', '7': '7', m7: 'm7' };
    let FC = null;
    const isMinorCtx = () => { try { return /minor|dorian|phrygian|aeolian|blues/i.test(api.context.get().scale || ''); } catch (e) { return false; } };
    const prefs = () => {
      const minor = isMinorCtx(), defLoop = minor ? 'minpop' : 'pop';
      const p = (mem.fc = Object.assign({ loop: defLoop, bpm: 84, notation: 'names', ctxMinor: minor }, mem.fc || {}));
      if (p.ctxMinor !== minor) {
        if ((minor && p.loop === 'pop') || (!minor && p.loop === 'minpop')) p.loop = defLoop;
        p.ctxMinor = minor;
      }
      return p;
    };
    function jamLoop() {
      try {
        const j = JSON.parse(IntervalStore.get('interval.jam.v1') || '{}');
        const raw = Array.isArray(j && j.custom && j.custom.bars) ? j.custom.bars : Array.isArray(j && j.custom) ? j.custom : null;
        if (raw && raw.length >= 2) {
          const ROM_SEMI = { I: 0, II: 2, III: 4, IV: 5, V: 7, VI: 9, VII: 11 };
          const bars = raw.slice(0, 8).map((r) => {
            const s = String(r || 'I').trim();
            const flat = /^[b♭]/.test(s) ? -1 : /^[#♯]/.test(s) ? 1 : 0;
            const core = s.replace(/^[b♭#♯]/, '').replace(/[^IViv]/g, '').toUpperCase() || 'I';
            const isMin = /^[iv]/.test(s.replace(/^[b♭#♯]/, '')) && !/maj/i.test(s);
            const q = /maj7/i.test(s) ? 'maj7' : /7/.test(s) ? (isMin ? 'm7' : '7') : isMin ? 'min' : 'maj';
            return { semi: mod((ROM_SEMI[core] || 0) + flat, 12), q, rom: s };
          });
          return { id: 'jam', label: 'From Jam chart', bars };
        }
      } catch (e) {}
      return null;
    }
    function allLoops() { const jl = jamLoop(); return jl ? [jl, ...LOOPS] : LOOPS; }
    function curLoop() { const P = prefs(), all = allLoops(); return all.find((x) => x.id === P.loop) || all[0]; }
    function start(stage) {
      FC = { stage, tk: (FC ? FC.tk : 0) + 1, kind: spec().fc, playing: false, pass: 0, bar: -1, peeked: false, state: 'ready', score: null };
      S.run = { stop };
      draw();
    }
    function stop() {
      if (!FC) return;
      FC.tk++; FC.playing = false;
      try { api.audio.stopAll(); } catch (e) {}
    }
    function chordName(M, semi, q) { return M.nm(60 + mod(M.K.tonicPc + semi, 12)) + (QSYM[q] || ''); }
    function chordNotesText(M, semi, q) { return (QSEMIS[q] || QSEMIS.maj).map((s) => M.nm(60 + mod(M.K.tonicPc + semi + s, 12))).join('–'); }
    function play() {
      const tk = ++FC.tk, P = prefs(), L = curLoop(), M = model(api.context.get()), tp = M.K.tonicPc;
      const base = 48 + (tp > 6 ? tp - 12 : tp), ev = [];
      for (let b = 0; b < 4; b++) ev.push({ drum: b ? 'click' : 'accent', at: b, vel: 0.75 });
      for (let pass = 0; pass < 2; pass++) {
        const dropHarmony = FC.kind === 'carry' && pass === 1;
        L.bars.forEach((bar, bi) => {
          const t0 = 4 + (pass * L.bars.length + bi) * 4;
          const root = base + bar.semi, semis = QSEMIS[bar.q] || QSEMIS.maj;
          ev.push({ at: t0, fcPass: pass, fcBar: bi });
          for (let b = 0; b < 4; b++) {
            ev.push({ drum: b ? 'click' : 'accent', at: t0 + b, vel: 0.58 });
            if (b === 0 || b === 2) ev.push({ midi: root - 12 + (b === 2 ? 7 : 0), at: t0 + b, len: 1.5, vel: 0.52 });
          }
          if (!dropHarmony) {
            const chordNotes = semis.map((s) => root + s).concat(semis.length < 4 ? [root + 12] : []);
            ev.push({ midis: chordNotes, at: t0, len: 2.1, vel: 0.68, down: true });
            ev.push({ midis: chordNotes, at: t0 + 2, len: 1.8, vel: 0.52, down: true });
          }
        });
      }
      FC.playing = true; FC.pass = 0; FC.bar = -1; FC.peeked = false; FC.peekNow = false; FC.state = 'play';
      draw();
      try {
        api.audio.playScore(ev, {
          tempo: P.bpm, owner: 'Practice', label: `Fade & Carry · ${L.label}`,
          onStep: (e) => {
            if (!FC || FC.tk !== tk) return;
            if (e.fcBar != null) { FC.pass = e.fcPass; FC.bar = e.fcBar; FC.peekNow = false; draw(); }
          },
          onDone: () => {
            if (!FC || FC.tk !== tk) return;
            FC.playing = false; FC.state = 'verdict'; draw();
          },
        });
      } catch (e) { FC.playing = false; draw(); }
    }
    function verdict(got) {
      const clean = FC.peeked && got === 2 ? 1 : got;
      FC.score = [clean, 2]; FC.state = 'done';
      record(S.id, S.lv, clean, 2); emit({ engine: 'fc', id: S.id, level: S.lv, got: clean, of: 2 });
      draw();
    }
    function draw() {
      if (!FC || !FC.stage || !FC.stage.isConnected) return;
      const P = prefs(), L = curLoop(), M = model(api.context.get()), ex = REG.byId[S.id];
      const maskBars = (FC.kind === 'hidden' && FC.playing && (FC.pass > 0 || FC.bar > 0) && !FC.peekNow)
        || (FC.kind === 'carry' && FC.playing && FC.pass === 1 && !FC.peekNow);
      const topBar = l('div', { class: 'iv-x3-arpbar' },
        l('div', { class: 'iv-x3-chips', role: 'group', 'aria-label': 'Progression' },
          allLoops().map((lp) => l('button', { type: 'button', class: `iv-chip${lp.id === L.id ? ' is-on' : ''}`, 'aria-pressed': String(lp.id === L.id), 'data-k': `fc-loop-${lp.id}`, onclick: () => { stop(); P.loop = lp.id; save(); FC.state = 'ready'; draw(); } }, lp.label))),
        Ne({ k: 'fc-not', label: 'Notation', size: 'is-small', value: P.notation, options: [{ value: 'names', label: 'Names' }, { value: 'numerals', label: 'Numerals' }], onChange: (v) => { P.notation = v; save(); draw(); } }),
        l('div', { class: 'iv-x3-tempo', role: 'group', 'aria-label': 'Tempo' },
          W({ k: 'fc-slower', title: 'Slower', icon: 'minus', kind: 'is-small is-quiet', onClick: () => { P.bpm = Math.max(52, P.bpm - 4); save(); draw(); } }),
          l('span', { class: 'iv-num' }, String(P.bpm)), l('small', null, ' bpm'),
          W({ k: 'fc-faster', title: 'Faster', icon: 'plus', kind: 'is-small is-quiet', onClick: () => { P.bpm = Math.min(148, P.bpm + 4); save(); draw(); } })),
        W({ k: 'fc-go', label: FC.playing ? 'Stop' : 'Play 2 passes', icon: FC.playing ? 'stop' : 'play', kind: FC.playing ? '' : 'is-primary', onClick: () => (FC.playing ? (stop(), FC.state = 'ready', draw()) : play()) }));
      const barsGrid = l('div', { class: 'iv-fc-bars', role: 'list', 'aria-label': 'Chord chart' },
        L.bars.map((bar, idx) => {
          const isNow = FC.playing && FC.bar === idx;
          const sym = chordName(M, bar.semi, bar.q);
          const mainTxt = maskBars ? '?' : (P.notation === 'numerals' ? bar.rom : sym);
          const subTxt = maskBars ? `Bar ${idx + 1}` : FC.kind === 'full' ? `${P.notation === 'numerals' ? sym : bar.rom} · ${chordNotesText(M, bar.semi, bar.q)}` : (P.notation === 'numerals' ? sym : bar.rom);
          return l('div', { class: `iv-fc-bar${isNow ? ' is-now' : ''}`, role: 'listitem', 'data-k': `fc-bar-${idx}` },
            l('b', null, mainTxt), l('small', null, subTxt));
        }));
      let body = null;
      if (FC.state === 'done') {
        const [got, of] = FC.score, nextLv = got / of >= 0.85 && S.lv < ex.lv.length ? S.lv + 1 : null;
        body = l('section', { class: 'iv-pr-summary' },
          l('p', { class: 'iv-pr-score' }, l('span', { class: 'iv-num' }, String(got)), l('small', null, ` of ${of} passes`)),
          l('p', { class: 'iv-note' }, got === of ? (nextLv ? `Solid chart memory. Level ${nextLv}, ${ex.lv[nextLv - 1]}, removes the next layer of scaffolding.` : `You carried the entire progression in ${M.K.name()} without harmony support.`) : 'Run the same loop once more — hear the bass root ahead of each bar line.'),
          l('div', { class: 'iv-row' },
            courseNextCta(),
            nextLv ? W({ k: 'x3-next-lv', label: `Level ${nextLv}: ${ex.lv[nextLv - 1]}`, icon: 'next', kind: courseNextCta() ? '' : 'is-primary', onClick: () => setLevel(nextLv) }) : null,
            W({ k: 'fc-again', label: 'Again', icon: 'loop', kind: nextLv || courseNextCta() ? 'is-quiet' : 'is-primary', onClick: () => { FC.state = 'ready'; draw(); } })),
          cueSlot(ex));
      } else if (FC.state === 'verdict') {
        body = l('section', { class: 'iv-pr-summary' },
          l('p', { class: 'iv-note' }, FC.kind === 'carry' ? 'Harmony dropped out on Pass 2. Did you hold your place through all four bars?' : 'How did the two passes go?'),
          l('div', { class: 'iv-row' },
            W({ k: 'fc-ok', label: 'Made it through', icon: 'check', kind: 'is-primary', onClick: () => verdict(2) }),
            W({ k: 'fc-slip', label: 'Lost my place', onClick: () => verdict(1) }),
            W({ k: 'fc-retry', label: 'Replay loop', icon: 'loop', kind: 'is-quiet', onClick: () => play() })));
      } else {
        const statusTxt = FC.playing
          ? `Pass ${FC.pass + 1} of 2 · Bar ${Math.max(1, FC.bar + 1)} of ${L.bars.length}${FC.kind === 'carry' && FC.pass === 1 ? ' — harmony out: you carry it!' : ''}`
          : `${L.label} in ${M.K.name()}. Press Play 2 passes (1-bar count-in, then two cycles).`;
        body = l('div', { class: 'iv-row', style: 'align-items:center;justify-content:space-between' },
          l('p', { class: 'iv-pr-prompt', style: 'margin:0' }, statusTxt),
          maskBars ? W({ k: 'fc-peek', label: 'Peek', kind: 'is-small is-quiet', onClick: () => { FC.peeked = true; FC.peekNow = true; draw(); } }) : null);
      }
      be(FC.stage, l('section', { class: 'iv-x3-arp iv-fc-wrap', 'aria-live': 'polite' }, topBar, barsGrid, body));
    }
    return { start, stop, test: { state: () => FC, verdict, play } };
  })();

  // ==================================================================================================== Clean Picking (4 Diagnostic Levels)
  const Picking = (() => {
    let PK = null;
    const prefs = () => (mem.pk = Object.assign({ bpm: 76, gallop: 'fwd' }, mem.pk || {}));
    function patternFor(kind, M, galMode) {
      const I = M.I, topStr = I.strings - 1, adjStr = Math.max(0, topStr - 1);
      const baseF = Math.max(I.minFret || 0, 2) + (I.frets >= 12 ? 3 : 1);
      if (kind === 'cross') {
        // Inside/outside string-crossing pedal across top two strings
        return {
          title: 'Alternate string crossing (↓ ↑ ↓ ↑)',
          tip: 'Keep pick excursion tight between the two strings — avoid hopping high above the string plane.',
          notes: [
            { s: adjStr, f: baseF, pick: '↓', slot: 0 },
            { s: topStr, f: baseF, pick: '↑', slot: 0.5 },
            { s: adjStr, f: baseF + 2, pick: '↓', slot: 1 },
            { s: topStr, f: baseF + 3, pick: '↑', slot: 1.5 },
            { s: adjStr, f: baseF + 3, pick: '↓', slot: 2 },
            { s: topStr, f: baseF + 2, pick: '↑', slot: 2.5 },
            { s: adjStr, f: baseF + 2, pick: '↓', slot: 3 },
            { s: topStr, f: baseF, pick: '↑', slot: 3.5 },
          ],
        };
      }
      if (kind === 'sync') {
        return {
          title: '1–3–2–4 two-hand sync spider',
          tip: 'If a note scrapes, the pick arrived early; if it thuds, the fretting finger lifted early.',
          notes: [0, 2, 1, 3, 3, 1, 2, 0].map((off, k) => ({
            s: adjStr, f: baseF + off, pick: k % 2 ? '↑' : '↓', slot: k * 0.5,
          })),
        };
      }
      if (kind === 'gallop') {
        const isRev = galMode === 'rev';
        // Forward gallop: 1 (0), & (0.5), a (0.75) => ↓ · ↓ ↑ | Reverse gallop: 1 (0), e (0.25), & (0.5) => ↓ ↑ ↓ ·
        const cell = isRev ? [[0, '↓'], [0.25, '↑'], [0.5, '↓']] : [[0, '↓'], [0.5, '↓'], [0.75, '↑']];
        const lowS = M.byPitch[0] != null ? M.byPitch[0] : 0;
        const f0 = Math.max(I.minFret || 0, (I.starts && I.starts[lowS]) || 0);
        const notes = [];
        for (let beat = 0; beat < 4; beat++) cell.forEach(([off, pk]) => notes.push({ s: lowS, f: beat === 3 ? f0 + 3 : f0, pick: pk, slot: beat + off }));
        return {
          title: isRev ? 'Reverse Gallop (1 e & · = two 16ths + 8th)' : 'Forward Gallop (1 · & a = 8th + two 16ths)',
          tip: 'Your wrist keeps a steady 16th-note down-up motor; skipping one 16th creates the gallop.',
          slots: isRev
            ? [['1', '↓', true], ['e', '↑', true], ['&', '↓', true], ['a', '·', false]]
            : [['1', '↓', true], ['e', '·', false], ['&', '↓', true], ['a', '↑', true]],
          notes,
        };
      }
      // barre / clean fretting check across all strings (low-to-high pitch order, shifting up 2 frets on odd bars)
      const order = Array.isArray(M.byPitch) && M.byPitch.length === I.strings ? M.byPitch : Array.from({ length: I.strings }, (_, k) => k);
      const notes = order.map((s, k) => {
        const shapeOff = I.strings === 4 ? (s === 0 ? 5 : 3) : (s === 1 || s === 2 ? 5 : s === 3 ? 4 : 3);
        const f = Math.max(I.minFret || 0, (I.starts && I.starts[s]) || 0) + shapeOff;
        return { s, f: Math.min(I.frets, f), pick: '↓', slot: k };
      });
      return {
        title: 'Barre & clean-ring string check',
        tip: 'Roll your index finger slightly onto its bony side and let every string ring into the next; bars 2 & 4 shift up two frets.',
        notes,
      };
    }
    function start(stage) {
      PK = { stage, tk: (PK ? PK.tk : 0) + 1, kind: spec().pk, playing: false, state: 'ready', dueIdx: -1, score: null };
      S.run = { stop };
      draw();
    }
    function stop() {
      if (!PK) return;
      PK.tk++; PK.playing = false;
      try { api.audio.stopAll(); } catch (e) {}
    }
    function play() {
      const tk = ++PK.tk, P = prefs(), M = model(api.context.get()), pat = patternFor(PK.kind, M, P.gallop);
      const ev = [], barBeats = PK.kind === 'barre' ? Math.max(4, M.I.strings) : 4;
      for (let b = 0; b < 4; b++) ev.push({ drum: b ? 'click' : 'accent', at: b, vel: 0.75 });
      for (let bar = 0; bar < 4; bar++) {
        const t0 = 4 + bar * barBeats, refOn = bar < 2;
        for (let b = 0; b < barBeats; b++) ev.push({ drum: b ? 'click' : 'accent', at: t0 + b, vel: 0.55 });
        pat.notes.forEach((n, idx) => {
          const fPlay = PK.kind === 'barre' && bar % 2 === 1 ? Math.min(M.I.frets, n.f + 2) : n.f;
          ev.push({ at: t0 + n.slot, pkIdx: idx, pkBar: bar });
          if (refOn) ev.push({ midi: M.at(n.s, fPlay), str: n.s, at: t0 + n.slot, len: PK.kind === 'barre' ? 1.8 : 0.35, vel: 0.62 });
        });
      }
      PK.playing = true; PK.state = 'play'; PK.dueIdx = -1;
      draw();
      try {
        api.audio.playScore(ev, {
          tempo: P.bpm, owner: 'Practice', label: `Clean Picking · ${pat.title}`,
          onStep: (e) => {
            if (!PK || PK.tk !== tk) return;
            if (e.pkIdx != null) { PK.dueIdx = e.pkIdx; PK.bar = e.pkBar; board(); }
          },
          onDone: () => {
            if (!PK || PK.tk !== tk) return;
            PK.playing = false; PK.dueIdx = -1; PK.state = 'verdict'; draw();
          },
        });
      } catch (e) { PK.playing = false; draw(); }
    }
    function verdict(got) {
      PK.score = [got, 4]; PK.state = 'done';
      record(S.id, S.lv, got, 4); emit({ engine: 'pk', id: S.id, level: S.lv, got, of: 4 });
      draw();
    }
    function board() {
      if (!PK || !PK.host || !PK.host.isConnected) return;
      const M = model(api.context.get()), I = M.I, ctx = api.context.get(), pat = patternFor(PK.kind, M, prefs().gallop);
      const shift = PK.playing && PK.kind === 'barre' && PK.bar % 2 === 1 ? 2 : 0;
      const uniq = new Map();
      pat.notes.forEach((n, idx) => {
        const f = Math.min(I.frets, n.f + shift), id = `${n.s}:${f}`;
        const due = PK.dueIdx === idx;
        if (!uniq.has(id) || due) uniq.set(id, { id, s: n.s, f, kind: idx === 0 ? 'tonic' : 'note', ring: due ? 'selected' : undefined, label: `${n.pick}${M.nm(M.at(n.s, f))}` });
      });
      const fs = pat.notes.map((n) => Math.min(I.frets, n.f + (PK.kind === 'barre' ? 2 : 0)).valueOf()).concat(pat.notes.map((n) => n.f)), lo = Math.max(0, Math.min(...fs) - 1), hi = Math.min(I.frets, Math.max(Math.max(...fs) + 2, lo + 5));
      const scene = {
        label: pat.title, inst: { strings: I.strings, tuning: I.tuning, frets: Math.min(I.frets, Math.max(hi, 12)), capo: I.capo },
        neck: { from: lo, to: hi }, orientation: 'h', leftHanded: ctx.hand === 'left', fretNumbers: 'physical',
        stringNames: I.openSpellings.map((p) => F(p)), notes: [...uniq.values()],
        regions: [], links: [], steps: [], ribbons: [], badges: [], marks: [], annotations: [], rail: null, isolate: null, activeString: null,
        describe: (s, f) => `String ${I.strings - s}, ${f ? `fret ${f}` : 'open'}`,
      };
      const fitKey = `${lo}:${hi}:${I.tuning}:${I.capo}`;
      if (!PK.bd || PK.bd.host !== PK.host) { PK.bd = tt(PK.host, { onCell: (s, f) => { try { api.audio.audition(M.at(s, f)); } catch (e) {} } }); PK.bd.host = PK.host; PK.fitKey = ''; }
      PK.bd.update(scene);
      if (PK.fitKey !== fitKey) { PK.fitKey = fitKey; PK.bd.fitRange({ from: lo, to: hi }, { animate: false }); }
    }
    function draw() {
      if (!PK || !PK.stage || !PK.stage.isConnected) return;
      const P = prefs(), M = model(api.context.get()), pat = patternFor(PK.kind, M, P.gallop), ex = REG.byId[S.id];
      const topBar = l('div', { class: 'iv-x3-arpbar' },
        PK.kind === 'gallop' ? Ne({ k: 'pk-gal', label: 'Gallop shape', size: 'is-small', value: P.gallop, options: [{ value: 'fwd', label: 'Gallop (1 · & a)' }, { value: 'rev', label: 'Reverse (1 e & ·)' }], onChange: (v) => { stop(); P.gallop = v; save(); PK.state = 'ready'; draw(); } }) : l('strong', null, pat.title),
        l('div', { class: 'iv-x3-tempo', role: 'group', 'aria-label': 'Tempo' },
          W({ k: 'pk-slower', title: 'Slower', icon: 'minus', kind: 'is-small is-quiet', onClick: () => { P.bpm = Math.max(48, P.bpm - 4); save(); draw(); } }),
          l('span', { class: 'iv-num' }, String(P.bpm)), l('small', null, ' bpm'),
          W({ k: 'pk-faster', title: 'Faster', icon: 'plus', kind: 'is-small is-quiet', onClick: () => { P.bpm = Math.min(168, P.bpm + 4); save(); draw(); } })),
        W({ k: 'pk-go', label: PK.playing ? 'Stop' : 'Play 4 bars', icon: PK.playing ? 'stop' : 'play', kind: PK.playing ? '' : 'is-primary', onClick: () => (PK.playing ? (stop(), PK.state = 'ready', draw()) : play()) }));
      const slotGrid = pat.slots ? l('div', { class: 'iv-pk-slots', 'aria-label': 'Sixteenth-note subdivision grid' },
        pat.slots.map(([sub, stroke, hit]) => l('div', { class: `iv-pk-slot${hit ? ' is-hit' : ''}` }, l('div', null, sub), l('small', null, stroke)))) : null;
      let body = null;
      if (PK.state === 'done') {
        const [got, of] = PK.score, nextLv = got / of >= 0.85 && S.lv < ex.lv.length ? S.lv + 1 : null;
        body = l('section', { class: 'iv-pr-summary' },
          l('p', { class: 'iv-pr-score' }, l('span', { class: 'iv-num' }, String(got)), l('small', null, ` of ${of} bars clean`)),
          l('p', { class: 'iv-note' }, got === of ? `Clean articulation at ${P.bpm} bpm. ${nextLv ? `Level ${nextLv}, ${ex.lv[nextLv - 1]}, is ready, or nudge tempo up 4 bpm.` : pat.tip}` : pat.tip),
          l('div', { class: 'iv-row' },
            courseNextCta(),
            nextLv ? W({ k: 'x3-next-lv', label: `Level ${nextLv}: ${ex.lv[nextLv - 1]}`, icon: 'next', kind: courseNextCta() ? '' : 'is-primary', onClick: () => setLevel(nextLv) }) : null,
            got === of ? W({ k: 'pk-faster-again', label: `Again at ${Math.min(168, P.bpm + 4)} bpm`, icon: 'loop', onClick: () => { P.bpm = Math.min(168, P.bpm + 4); save(); play(); } }) : null,
            W({ k: 'pk-again', label: 'Again', icon: 'loop', kind: nextLv || courseNextCta() ? 'is-quiet' : 'is-primary', onClick: () => { PK.state = 'ready'; draw(); } })),
          cueSlot(ex));
      } else if (PK.state === 'verdict') {
        body = l('section', { class: 'iv-pr-summary' },
          l('p', { class: 'iv-note' }, PK.kind === 'barre' ? 'Did every string ring clear with zero buzz or dead neighbours?' : 'How clean were your two solo bars against the click?'),
          l('div', { class: 'iv-row' },
            W({ k: 'pk-clean', label: 'Every note clean', icon: 'check', kind: 'is-primary', onClick: () => verdict(4) }),
            W({ k: 'pk-buzz', label: 'A buzz or scrape', onClick: () => verdict(2) }),
            W({ k: 'pk-retry', label: 'Drop 4 bpm & retry', icon: 'loop', kind: 'is-quiet', onClick: () => { P.bpm = Math.max(48, P.bpm - 4); save(); play(); } })));
      } else {
        body = l('p', { class: 'iv-pr-prompt' }, PK.playing ? 'Bars 1–2 play with you; Bars 3–4 are click alone — listen for clean, even attacks.' : `${pat.tip} Press Play 4 bars.`);
      }
      PK.host = PK.host && PK.host.isConnected ? PK.host : l('div', { class: 'iv-pr-neck' });
      be(PK.stage, l('section', { class: 'iv-x3-arp iv-pk-wrap', 'aria-live': 'polite' }, topBar, slotGrid, body, PK.host));
      requestAnimationFrame(board);
    }
    return { start, stop, test: { state: () => PK, verdict, play, patternFor } };
  })();

  // ==================================================================================================== out
  // what the tests read (dev/tests/practice_home, part two): the answer in hand, the level's spec, play.js's helpers
  window.IVPR3T = {
    // trust 2: a name-the-note question's keys are pr-note-<pc> (it returned pr-c-undefined for them)
    want: () => { const q = Q(); return q && q.t === 'choose' && q.notes ? `pr-note-${q.pc}` : q && q.t === 'choose' && q.kp !== 'ch' ? `pr-${q.kp || 'c'}-${String(q.want).replace(/[^a-z0-9]/gi, '')}` : null; },
    spec: () => (S.id && !S.id.startsWith('area:') ? spec() : null), record: (got, of) => S.id && !S.id.startsWith('area:') && record(S.id, S.lv, got, of), px: () => place.pxTest,
    // trust 2: a round for any context and seed, the hint for a place, and the build targets on offer (dev/tests/trust2)
    gen: (id, lv, ctx, seed, target) => { const sp = LV[id] && LV[id][lv - 1]; return sp && sp.qc ? makeRound({ id, spec: sp, ctx: Object.assign({}, api.context.get(), ctx), seed, target, custom: null }) : null; },
    hint: (ctx, s, f) => hintText(model(Object.assign({}, api.context.get(), ctx)), s, f),
    targets: (ctx) => targetsFor(model(Object.assign({}, api.context.get(), ctx))),
    // practice next v1 + v4: Arpeggios, Triads, Along, CAGED, FadeCarry, Picking & Guided Courses
    arp: () => Arp.test, tri: () => Tri.test, along: () => Along.test, cag: () => Cag.test, fc: () => FadeCarry.test, pk: () => Picking.test, courses: () => COURSES, contrast: (q, p) => S.R && contrastOf(S.R, q || Q(), p), q: () => Q(), S: () => S,
  };
  return {
    open, openArea, close, COURSES,
    context() { if (!S.id) return; if (S.id.startsWith('area:')) { openArea(S.view, S.id.slice(5), S.q); return; } const sp = spec(); if (sp.arp || sp.tri || sp.al || sp.cag || sp.fc || sp.pk || sp.lens || sp.qc) { stopEngine(); render(); return; } if (sp.px) { try { place.pxContext && place.pxContext(); } catch (e) {} } },
    today: openToday, todayPlan, suggested, Listen, LV,
    test: { mem: () => mem, make, model, position, targetPcs, cadence, IV_QUAL, IV_CHANGES, record, S, heard, checkSameStringGuard, waitModeOn, setWaitMode, fireWaitResolutionChord, Arp: Arp.test, FadeCarry: FadeCarry.test, Picking: Picking.test, COURSES, contrastOf },
  };
};
