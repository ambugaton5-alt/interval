
/* Interval · Fieldwork pen icons — one set for the whole app
   Grid 24, live area 20 (2 px margin), 1.75 stroke, round caps and joins, drawn in currentColor.
   One rule borrowed from the neck: where an icon has a solid part, it is one of the app's own marks —
   the root square, the note circle, the chord-root diamond — and it carries var(--ico-accent), which
   is ink everywhere except where a place is current (the nav lights it in the accent).
   Metaphors: gear = the app's settings; sliders = options for the view in front of you.
   Back is an arrow (leave this view), prev/next are chevrons (step within it). */
(() => {
  const A = 'style="fill:var(--ico-accent,currentColor)"';
  const svg = (d, sw = 1.75) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const fill = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
  // an 8-tooth gear with rounded teeth, drawn once
  const gear = (() => {
    const cx = 12, cy = 12, R = 9, r = 6.9, n = 8, pts = [];
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 - Math.PI / 2, w = 0.2;
      for (const [ang, rad] of [[a - w * 1.35, r], [a - w, R], [a + w, R], [a + w * 1.35, r]]) pts.push([cx + rad * Math.cos(ang), cy + rad * Math.sin(ang)]);
    }
    return 'M' + pts.map((p) => p.map((v) => v.toFixed(2)).join(' ')).join('L') + 'Z';
  })();
  const I = {
    // ---- the four places + the app's settings (nav)
    fretboard: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2.6" y="4.2" width="2.4" height="15.6" rx="1.2" fill="currentColor"/><rect x="4" y="6.4" width="17.4" height="1.5" rx=".75" fill="currentColor"/><rect x="4" y="11.25" width="17.4" height="1.5" rx=".75" fill="currentColor"/><rect x="4" y="16.1" width="17.4" height="1.5" rx=".75" fill="currentColor"/><circle cx="14.2" cy="12" r="3.6" style="fill:var(--ico-accent,currentColor)"/></svg>',
    library: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.6" y="5.2" width="4.3" height="14.4" rx="1" fill="currentColor"/><rect x="9.1" y="3.4" width="4.3" height="16.2" rx="1" style="fill:var(--ico-accent,currentColor)"/><rect x="14.6" y="5.9" width="3.9" height="13.9" rx="1" transform="rotate(12 14.6 19.8)" fill="currentColor"/><rect x="2.6" y="20.1" width="18.8" height="1.5" rx=".75" fill="currentColor"/></svg>',
    practice: '<svg class="iv-ico-practice" viewBox="0 0 24 24" aria-hidden="true"><rect x="4.9" y="3.4" width="3.7" height="17.2" rx="1" fill="currentColor"/><rect x="10.4" y="3.4" width="1.8" height="17.2" rx=".9" fill="currentColor"/><circle class="iv-rep-dot" cx="16.9" cy="9" r="2.35" fill="currentColor"/><circle class="iv-rep-dot" cx="16.9" cy="15" r="2.35" fill="currentColor"/></svg>',
    jam: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="M12 21.6c-1.15 0-7.05-7.9-7.75-12.4C3.66 5.4 7.6 2.6 12 2.6s8.34 2.8 7.75 6.6c-.7 4.5-6.6 12.4-7.75 12.4zm0-2.3c.72-.52 5.3-7.02 5.82-10.35.42-2.66-2.55-4.55-5.82-4.55s-6.24 1.89-5.82 4.55c.52 3.33 5.1 9.83 5.82 10.35z"/><circle cx="12" cy="10.1" r="2.55" style="fill:var(--ico-accent,currentColor)"/></svg>',
    gear: svg(`<path d="${gear}"/><circle cx="12" cy="12" r="2.6"/>`, 1.6),
    home: svg(`<path d="M2.5 11.3 12 3l9.5 8.3M5 10v10h5v-6h4v6h5V10"/>`, 1.9),
    stand: svg(`<path class="iv-stand-desk" d="M5 3.8h14l-1.3 8.4H6.3z"/><path class="iv-stand-lines" d="M8.6 6.9h6.8M8.9 9.3h6.2" stroke-width="1.35"/><path d="M5.6 12.2h12.8"/><path d="M12 12.2v6.4"/><path d="M12 18.6l-4.3 2.4M12 18.6l4.3 2.4M12 18.6v2.6"/>`, 1.75),
    pin: svg(`<path d="M9 4h6l-.8 5 2.8 3.2H7L9.8 9z"/><path d="M12 12.2V20"/>`, 1.75),
    sliders: svg(`<path d="M4 8h8.5M17.5 8H20M4 16h2.5M11.5 16H20"/><circle cx="15" cy="8" r="2.4"/><circle cx="9" cy="16" r="2.4" stroke="none" ${A}/>`),
    search: svg(`<circle cx="10.5" cy="10.5" r="6.2"/><path d="M15.2 15.2L20 20"/>`),
    // ---- transport
    play: fill(`<path d="M7.5 5.4v13.2a.9.9 0 0 0 1.37.77l10.5-6.6a.9.9 0 0 0 0-1.54L8.87 4.63A.9.9 0 0 0 7.5 5.4z" fill="currentColor"/>`),
    pause: fill(`<rect x="6.5" y="5" width="3.8" height="14" rx="1.1" fill="currentColor"/><rect x="13.7" y="5" width="3.8" height="14" rx="1.1" fill="currentColor"/>`),
    stop: fill(`<rect x="6" y="6" width="12" height="12" rx="2.2" fill="currentColor"/>`),
    loop: svg(`<path d="M16.5 3l3 3-3 3"/><path d="M4.5 11.5V10A4 4 0 0 1 8.5 6h11"/><path d="M7.5 21l-3-3 3-3"/><path d="M19.5 12.5V14a4 4 0 0 1-4 4h-11"/>`),
    hold: svg(`<path d="M4.5 16a7.5 7.5 0 0 1 15 0"/><circle cx="12" cy="15.6" r="1.8" stroke="none" ${A}/>`),
    metronome: '<svg class="iv-ico-metro" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="M9.6 3h4.8c.46 0 .86.31.97.76l4.2 16.24a.8.8 0 0 1-.77 1H5.2a.8.8 0 0 1-.77-1L8.63 3.76A1 1 0 0 1 9.6 3zm.95 2.1L7.35 17.6h9.3L13.45 5.1zM6.7 18.8h10.6v1.1H6.7z"/><g class="iv-metro-arm" transform="rotate(14 12 17.6)"><rect x="11.32" y="5.6" width="1.36" height="12.1" rx=".68" fill="currentColor"/><rect class="iv-metro-tip" x="10.35" y="8.6" width="3.3" height="2.3" rx=".6" fill="currentColor"/></g></svg>',
    tuner: svg(`<path d="M8.6 2.8v7.4a3.4 3.4 0 0 0 6.8 0V2.8"/><path d="M12 13.6v4.4"/><circle cx="12" cy="20.2" r="2" stroke="none" ${A}/>`),
    sound: svg(`<path d="M4 9.5h3.4L12 5.6v12.8l-4.6-3.9H4z"/><path d="M15.6 9.2a4 4 0 0 1 0 5.6M18.2 6.6a7.6 7.6 0 0 1 0 10.8"/>`),
    mute: svg(`<path d="M4 9.5h3.4L12 5.6v12.8l-4.6-3.9H4z"/><path d="M16 9.5l5 5M21 9.5l-5 5"/>`),
    // ---- moving about
    back: svg(`<path d="M19 12H5.5M11 6l-6 6 6 6"/>`),
    arrow: svg(`<path d="M5 12h13.5M13 6l6 6-6 6"/>`),
    prev: svg(`<path d="M14.5 5.5L8 12l6.5 6.5"/>`),
    next: svg(`<path d="M9.5 5.5L16 12l-6.5 6.5"/>`),
    down: svg(`<path d="M5.5 9.5L12 16l6.5-6.5"/>`),
    close: svg(`<path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/>`),
    carry: svg(`<path d="M4 8h13.5M14 4.5L17.5 8 14 11.5"/><path d="M20 16H6.5M10 12.5L6.5 16l3.5 3.5"/>`),
    // ---- edits and states
    undo: svg(`<path d="M9 13.5L4.5 9 9 4.5"/><path d="M4.5 9H15a5 5 0 0 1 0 10h-4"/>`),
    reset: svg(`<path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3L4.5 9"/><path d="M4.5 4.5V9H9"/>`),
    check: svg(`<path d="M5 12.6l4.4 4.4L19 7.4"/>`),
    plus: svg(`<path d="M12 5v14M5 12h14"/>`),
    minus: svg(`<path d="M5 12h14"/>`),
    fit: svg(`<path d="M4 9V5.6A1.6 1.6 0 0 1 5.6 4H9M15 4h3.4A1.6 1.6 0 0 1 20 5.6V9M20 15v3.4a1.6 1.6 0 0 1-1.6 1.6H15M9 20H5.6A1.6 1.6 0 0 1 4 18.4V15"/>`),
    download: svg(`<path d="M12 4v10.5M7.5 10l4.5 4.5 4.5-4.5M5 19.5h14"/>`),
    present: svg(`<rect x="3" y="4" width="18" height="12.5" rx="1.8"/><path d="M12 16.5V20M8.5 20.5h7"/>`),
    eye: svg(`<path d="M2.8 12s3.4-6.3 9.2-6.3 9.2 6.3 9.2 6.3-3.4 6.3-9.2 6.3S2.8 12 2.8 12z"/><circle cx="12" cy="12" r="2.6" stroke="none" ${A}/>`),
    // ---- reading and listening
    read: svg(`<path d="M5 6h14M5 10h14M5 14h14M5 18h8.5"/>`),
    info: svg(`<circle cx="12" cy="12" r="8.6"/><path d="M12 11v5.5"/><circle cx="12" cy="7.8" r="1.1" fill="currentColor" stroke="none"/>`),
    ear: svg(`<path d="M7.6 9.4a4.9 4.9 0 1 1 9.3 2.2c-.9 1.6-2.3 2.3-2.8 4-.5 1.7-1.5 3.1-3.3 3.1-1.4 0-2.3-.8-2.7-1.9"/><path d="M10.4 10.3a2.3 2.3 0 1 1 3.9 1.7"/>`),
    // key = tonality: the sharp sign, the mark a key signature is made of
    key: svg(`<path d="M10 4.5v15M14.5 4.5v15M6.5 10l11-2.3M6.5 16.3l11-2.3"/>`),
    // ---- Practice's own (29 Nov 2026): a session never wears a place's icon
    // changes: back and forth between two grips
    changes: svg(`<path d="M4.5 8.5h13"/><path d="M15 5.5l3 3-3 3"/><path d="M19.5 15.5h-13"/><path d="M9 12.5l-3 3 3 3"/>`),
    // echo: a bar of four beats, and the way back to its start
    // strum: down, then up
    strum: svg(`<path d="M8 4.2v14.6"/><path d="M4.9 15.7 8 18.8l3.1-3.1"/><path d="M16 19.8V5.2"/><path d="M12.9 8.3 16 5.2l3.1 3.1"/>`),
    echo: svg(`<circle cx="5" cy="7.6" r="1.7" stroke="none" ${A}/><circle cx="9.7" cy="7.6" r="1.7" stroke="none" fill="currentColor"/><circle cx="14.3" cy="7.6" r="1.7" stroke="none" fill="currentColor"/><circle cx="19" cy="7.6" r="1.7" stroke="none" fill="currentColor"/><path d="M19.2 12.6v1.4a3.6 3.6 0 0 1-3.6 3.6H6.4"/><path d="M8.8 15.1l-2.5 2.5 2.5 2.5"/>`),
    // answer: a phrase, and one back
    answer: svg(`<path d="M5.2 3.6h7.6a2 2 0 0 1 2 2v3.2a2 2 0 0 1-2 2H8.4l-3 2.6v-2.6h-.2a2 2 0 0 1-2-2V5.6a2 2 0 0 1 2-2z"/><path d="M18.8 11.8h-7.6a2 2 0 0 0-2 2V17a2 2 0 0 0 2 2h4.4l3 2.4V19h.2a2 2 0 0 0 2-2v-3.2a2 2 0 0 0-2-2z"/><circle cx="15" cy="15.4" r="1.7" stroke="none" ${A}/>`),
    // spot: a note found on a string (the Fretboard drills; the Fretboard place keeps its own icon)
    spot: svg(`<path d="M2.8 12h4M17.2 12h4"/><circle cx="12" cy="12" r="5.6"/><circle cx="12" cy="12" r="2.3" stroke="none" ${A}/>`),
    // ---- practice v3 (1 Dec 2026): one per exercise
    // build: a scale climbed note by note from its root
    build: svg(`<path d="M7.8 15.6l2.4-2.1M13.8 10.6l2.4-2.1"/><circle cx="6" cy="17.2" r="2.3" stroke="none" ${A}/><circle cx="12" cy="12" r="2.3"/><circle cx="18" cy="6.8" r="2.3"/>`),
    // arpeggio (practice next v1): a chord taken one note at a time, up and back: the root (the app's root square),
    // two notes climbing and one coming down, joined by the hand's arc
    arpeggio: svg(`<path d="M7.4 14.6C9 10.2 11.6 7.4 14.2 7.2c2.4-.2 4.2 1.6 5 4"/><rect x="3.6" y="15.2" width="4.4" height="4.4" rx="1" stroke="none" ${A}/><circle cx="10.4" cy="11" r="1.9" stroke="none" fill="currentColor"/><circle cx="15" cy="7.2" r="1.9" stroke="none" fill="currentColor"/><circle cx="19.6" cy="13.2" r="1.9"/>`),
    // triad (practice next v1): three notes on three neighbouring strings, the root the app's root square
    triad: svg(`<path d="M3 7h18M3 12h18M3 17h18" stroke-width="1.2"/><rect x="5.6" y="14.8" width="4.4" height="4.4" rx="1" stroke="none" ${A}/><circle cx="12" cy="12" r="2.1" stroke="none" fill="currentColor"/><circle cx="17.4" cy="7" r="2.1" stroke="none" fill="currentColor"/>`),
    // caged (practice next v1): three of the five shapes overlapping along the neck, the one in hand solid
    caged: svg(`<rect x="2.6" y="6.4" width="8.2" height="11.2" rx="2"/><rect x="13.2" y="6.4" width="8.2" height="11.2" rx="2"/><rect x="7.9" y="5" width="8.2" height="14" rx="2" stroke="none" ${A}/>`),
    // shape: a hand position, its root square low in the box
    shape: svg(`<rect x="3.4" y="4.2" width="17.2" height="15.6" rx="2.2"/><circle cx="12" cy="9" r="1.5" stroke="none" fill="currentColor"/><circle cx="16.4" cy="9" r="1.5" stroke="none" fill="currentColor"/><circle cx="12" cy="15" r="1.5" stroke="none" fill="currentColor"/><circle cx="16.4" cy="15" r="1.5" stroke="none" fill="currentColor"/><rect x="6.1" y="13.4" width="3.2" height="3.2" rx=".5" stroke="none" ${A}/>`),
    // interval: two notes and the leap between them
    interval: svg(`<path d="M7.2 13.2C7.6 8.6 10.6 6.4 14.4 6.6"/><path d="M12.6 4.4l2.2 2.2-2.2 2.2"/><circle cx="7" cy="17.4" r="2.4" stroke="none" ${A}/><circle cx="18" cy="6.8" r="2.4"/>`),
    // chords: a triad stacked on its root
    chords: svg(`<circle cx="12" cy="5.8" r="2.4"/><circle cx="12" cy="12" r="2.4"/><circle cx="12" cy="18.2" r="2.4" stroke="none" ${A}/>`),
    // phrase: a short line of notes, heard and played back
    phrase: svg(`<path d="M4.6 15.4l5-6.2 5 3.8 4.8-6"/><circle cx="4.6" cy="15.4" r="1.9" stroke="none" fill="currentColor"/><circle cx="9.6" cy="9.2" r="1.9" stroke="none" fill="currentColor"/><circle cx="14.6" cy="13" r="1.9" stroke="none" fill="currentColor"/><circle cx="19.4" cy="7" r="2.2" stroke="none" ${A}/>`),
    // target: a line that lands on the chord (the chord-root diamond)
    target: svg(`<path d="M3.6 4.6l6.2 6.2"/><path d="M9.8 6.2v4.6H5.2"/><path d="M15 9.6l4.6 4.6-4.6 4.6-4.6-4.6z" stroke="none" ${A}/>`),
    // ---- Lexicon & Icon System Phase 1 (Conv 06 · N2/N3): Jam & Harmony Studio branded tools (zero shared glyphs)
    'tone-rack': svg(`<rect x="2.8" y="5.2" width="18.4" height="13.6" rx="2.2"/><path d="M2.8 9.8h18.4"/><circle cx="7.2" cy="14.3" r="1.8"/><circle cx="12" cy="14.3" r="1.8"/><circle cx="16.8" cy="14.3" r="1.8"/><circle cx="17.6" cy="7.5" r="1.35" stroke="none" ${A}/>`),
    'spice-dial': svg(`<circle cx="12" cy="13.2" r="6.6"/><path d="M3.4 13.2h1.6M12 3.8v1.7M19 13.2h1.6"/><path d="M12 13.2l3.4-3.4"/><circle cx="15.6" cy="9.6" r="1.7" stroke="none" ${A}/>`),
    'band-arc': svg(`<path d="M3.5 17.6C8.2 17.2 12.2 13.8 16.4 8.2L19.4 6"/><path d="M3.5 19.4h16.2"/><path d="M9.5 19.4v-2.4M14.5 19.4v-6.2"/><path d="M19.4 3.4l2.4 2.6-2.4 2.6-2.4-2.6z" stroke="none" ${A}/>`),
    'pocket-grid': svg(`<rect x="3.4" y="3.4" width="17.2" height="17.2" rx="2.2"/><path d="M9.1 3.4v17.2M14.9 3.4v17.2M3.4 9.1h17.2M3.4 14.9h17.2" stroke-width="1.35"/><rect x="4.5" y="4.5" width="3.6" height="3.6" rx=".7" stroke="none" ${A}/>`),
    'fifths-compass': svg(`<circle cx="12" cy="12" r="8.4" stroke-width="1.35"/><circle cx="12" cy="12" r="3.8" stroke-width="1.35"/><path d="M5.6 6.6A8.4 8.4 0 1 1 16.2 19.3" stroke-width="2.1"/><path d="M12 2.3v1.3M21.7 12h-1.3M12 21.7v-1.3M2.3 12h1.3"/><circle cx="12" cy="3.6" r="1.9" stroke="none" ${A}/>`),
    // ---- Lexicon & Icon System Phase 2 (Conv 07 · N2/N3): Practice v4 Area Emblems, FB3/SR2/U1 Tools & Behind the Song
    'area-geo': svg(`<circle cx="12" cy="12" r="7.8" stroke-width="1.4"/><path d="M12 2.8v3.4M12 17.8v3.4M2.8 12h3.4M17.8 12h3.4"/><rect x="9.7" y="9.7" width="4.6" height="4.6" rx="1" stroke="none" ${A}/>`),
    'area-scales': svg(`<rect x="3.2" y="13.8" width="6.2" height="6.2" rx="1.4"/><rect x="8.9" y="8.9" width="6.2" height="6.2" rx="1.4"/><rect x="14.6" y="4" width="6.2" height="6.2" rx="1.4" stroke="none" ${A}/>`),
    'area-chords': svg(`<circle cx="6.2" cy="6.4" r="1.8"/><circle cx="6.2" cy="12" r="1.8"/><circle cx="6.2" cy="17.6" r="1.8"/><path d="M8.4 6.4c3.4 0 3.8 2.2 7.2 2.2M8.4 12h7.2M8.4 17.6c3.4 0 3.8-2.2 7.2-2.2"/><path d="M18 6.4l2.3 2.2-2.3 2.2-2.3-2.2z" stroke="none" ${A}/><circle cx="18" cy="12" r="1.8"/><circle cx="18" cy="15.4" r="1.8"/>`),
    'area-rhythm': svg(`<path d="M4.6 17V7.4l14.4-2V15"/><path d="M9.4 16.4V6.8M14.2 15.7V6.1"/><circle cx="4.6" cy="17.4" r="1.8"/><circle cx="9.4" cy="16.8" r="2.1" stroke="none" ${A}/><circle cx="14.2" cy="16.1" r="1.8"/><circle cx="19" cy="15.4" r="1.8"/>`),
    'area-ears': svg(`<path d="M4.2 8.4a6.4 6.4 0 0 1 0 7.2M7.6 10.1a3.4 3.4 0 0 1 0 3.8"/><path d="M10.8 12h4.2"/><rect x="15.6" y="9.5" width="5" height="5" rx="1.1" stroke="none" ${A}/>`),
    'area-improv': svg(`<path d="M3.6 16.8c2.2-6.8 6.2-9.6 11.4-6.2"/><path d="M13.2 7.6l2.4 3.2-3.6.8"/><path d="M18.2 12.6l3 3-3 3-3-3z" stroke="none" ${A}/>`),
    'chord-xray': svg(`<circle cx="12" cy="12" r="8.2" stroke-dasharray="2.4 2.6"/><path d="M12 6.6l5.4 5.4-5.4 5.4-5.4-5.4z" stroke="none" ${A}/>`),
    'mode-rule': svg(`<rect x="2.8" y="6.2" width="18.4" height="11.6" rx="2"/><path d="M2.8 10.6h18.4M6.5 10.6v7.2M10.2 10.6v7.2M13.8 10.6v7.2M17.5 10.6v7.2" stroke-width="1.35"/><rect x="4.4" y="7.5" width="3.2" height="2" rx=".5" stroke="none" ${A}/>`),
    'formula-ribbon': svg(`<rect x="2.6" y="8" width="18.8" height="8" rx="1.8"/><path d="M7.4 8v8M11 8v8M14.6 8v8M18.2 8v8" stroke-width="1.3"/><rect x="3.8" y="9.7" width="2.6" height="4.6" rx=".6" stroke="none" ${A}/>`),
    'fade-carry': svg(`<rect x="3" y="6.4" width="3.6" height="11.2" rx=".9" stroke="none" ${A}/><rect x="8.1" y="6.4" width="3.6" height="11.2" rx=".9"/><rect x="13.2" y="6.4" width="3.6" height="11.2" rx=".9" stroke-dasharray="2 2.2"/><path d="M18.5 7.4v9.2" stroke-dasharray="1.6 2.6"/>`),
    picking: svg(`<path d="M3.2 12h17.6" stroke-width="1.3"/><path d="M8.4 4.6v10.2M5.9 12.3l2.5 2.5 2.5-2.5"/><path d="M15.6 19.4V9.2M13.1 11.7l2.5-2.5 2.5 2.5"/><circle cx="8.4" cy="4.6" r="1.7" stroke="none" ${A}/>`),
    gravity: svg(`<circle cx="7.4" cy="6.2" r="2.1"/><path d="M8.6 8.2c1.4 3.4 3.2 5.4 5.6 6.6"/><path d="M12.2 15.8l2.5-.7-.8-2.5"/><rect x="15.8" y="14.6" width="4.8" height="4.8" rx="1" stroke="none" ${A}/>`),
    campanella: svg(`<path d="M3.4 7h17.2M3.4 11h17.2M3.4 15h17.2M3.4 19h17.2" stroke-width="1.15"/><path d="M6.2 19c2.2-5.4 5.2-8 9-8M9.4 15c2.2-4.8 5-8 8.4-8"/><circle cx="6.2" cy="19" r="1.9" stroke="none" ${A}/><circle cx="15.2" cy="11" r="1.7" stroke="none" fill="currentColor"/><circle cx="17.8" cy="7" r="1.7" stroke="none" fill="currentColor"/>`),
    'behind-song': svg(`<path d="M3.2 7.2h12.4M3.2 11h10.2M3.2 14.8h10.8" stroke-width="1.35"/><circle cx="15.4" cy="13.6" r="4.4"/><path d="M18.6 16.8l2.4 2.4"/><circle cx="15.4" cy="13.6" r="1.7" stroke="none" ${A}/>`),
    unfold: svg(`<path d="M4 7.2h11.5a2.4 2.4 0 0 1 0 4.8H8.5a2.4 2.4 0 0 0 0 4.8H20"/><rect x="3.2" y="5.1" width="4.2" height="4.2" rx=".9" stroke="none" ${A}/>`),
    'prog-xray': svg(`<rect x="2.8" y="7.4" width="18.4" height="9.2" rx="1.8"/><path d="M7.4 7.4v9.2M12 7.4v9.2M16.6 7.4v9.2" stroke-width="1.3"/><path d="M9.7 10l2 2-2 2-2-2z" stroke="none" ${A}/>`),
    // ---- Lexicon & Icon System Phase 3 (Conv 08 · FB4): Interval Calliper & Live Listen mic/MIDI badges
    calliper: svg(`<circle cx="12" cy="5.2" r="1.9"/><path d="M10.8 6.8L6.2 17.2M13.2 6.8l4.6 10.4"/><path d="M8.4 12.2a6.2 6.2 0 0 0 7.2 0" stroke-width="1.35"/><circle cx="5.8" cy="18.6" r="2.1" stroke="none" ${A}/><circle cx="18.2" cy="18.6" r="2.1"/>`),
    listen: svg(`<rect x="9.2" y="3.4" width="5.6" height="9.4" rx="2.8"/><path d="M6.2 10.4a5.8 5.8 0 0 0 11.6 0M12 16.2v4.2M8.8 20.4h6.4"/><circle cx="12" cy="8.1" r="1.75" stroke="none" ${A}/>`),
    'listen-midi': svg(`<circle cx="12" cy="12" r="8.6"/><circle cx="8.2" cy="13.2" r="1.25" stroke="none" fill="currentColor"/><circle cx="9.6" cy="9.4" r="1.25" stroke="none" fill="currentColor"/><circle cx="14.4" cy="9.4" r="1.25" stroke="none" fill="currentColor"/><circle cx="15.8" cy="13.2" r="1.25" stroke="none" fill="currentColor"/><circle cx="12" cy="7.8" r="1.55" stroke="none" ${A}/><path d="M9.6 17.4h4.8" stroke-width="1.5"/>`),
  };
  I.settings = I.sliders;
  I.chevron = I.down;
  // the module's names (app), the fretboard component's names (udf), the rail's routes
  const app = { ...I, gear: I.gear, settings: I.sliders };
  const udf = { play: I.play, pause: I.pause, stop: I.stop, prev: I.prev, next: I.next, reset: I.reset, sound: I.sound, mute: I.mute, gear: I.sliders, plus: I.plus, minus: I.minus, fit: I.fit, close: I.close, chevron: I.down, download: I.download, present: I.present, eye: I.eye };
  const rail = { '#/stand': I.home, '#/fretboard': I.fretboard, '#/library': I.library, '#/practice': I.practice, '#/jam': I.jam, settings: I.gear };
  window.IntervalIcons = { all: I, app, udf, rail };
})();

