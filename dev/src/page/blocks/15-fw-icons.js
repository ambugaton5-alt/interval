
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
    // Practice (ADR-071, bar v1): the start-repeat sign, "do it again": heavy bar, light bar, two dots (the accent)
    practice: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4.9" y="3.4" width="3.7" height="17.2" rx="1" fill="currentColor"/><rect x="10.4" y="3.4" width="1.8" height="17.2" rx=".9" fill="currentColor"/><circle cx="16.9" cy="9" r="2.35" style="fill:var(--ico-accent,currentColor)"/><circle cx="16.9" cy="15" r="2.35" style="fill:var(--ico-accent,currentColor)"/></svg>',
    // the metronome Practice wore until bar v1 (6 Dec 2026); it moves to the tempo chip (ROADMAP, M)
    metronome: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="M9.86 3h4.28c.46 0 .86.31.97.75l4.34 16.27a.8.8 0 0 1-.77 1H5.32a.8.8 0 0 1-.77-1L8.89 3.75C9 3.31 9.4 3 9.86 3zM11.32 17.33l1.36.34 2.6-10.3-1.36-.34z M6.9 18.2h10.2l.32 1.25H6.58z"/><rect x="12.15" y="9.55" width="3.3" height="2.3" rx=".6" transform="rotate(14.2 13.8 10.7)" style="fill:var(--ico-accent,currentColor)"/></svg>',
    jam: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21.6c-1.15 0-7.05-7.9-7.75-12.4C3.66 5.4 7.6 2.6 12 2.6s8.34 2.8 7.75 6.6c-.7 4.5-6.6 12.4-7.75 12.4z" style="fill:var(--ico-accent,currentColor)"/></svg>',
    gear: svg(`<path d="${gear}"/><circle cx="12" cy="12" r="2.6"/>`, 1.6),
    // the Stand (bar v1, 6 Dec 2026): a music stand cut from the same paper as the other places: the desk with its lip,
    // the sheet on it, cut out so the bar shows through, its lines the accent; the mast and three feet
    stand: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="M4.1 3.2h15.8a.8.8 0 0 1 .79.92l-1.2 7.7a.8.8 0 0 1-.79.68H5.3a.8.8 0 0 1-.79-.68l-1.2-7.7a.8.8 0 0 1 .79-.92zM7.9 5.1h8.2a.5.5 0 0 1 .5.5v4.3a.5.5 0 0 1-.5.5H7.9a.5.5 0 0 1-.5-.5V5.6a.5.5 0 0 1 .5-.5z"/><rect x="8.9" y="6.5" width="6.2" height=".9" rx=".45" style="fill:var(--ico-accent,currentColor)"/><rect x="8.9" y="8.3" width="4.4" height=".9" rx=".45" style="fill:var(--ico-accent,currentColor)"/><rect x="3.6" y="12.1" width="16.8" height="1.6" rx=".8" fill="currentColor"/><rect x="11.15" y="13" width="1.7" height="6.4" rx=".8" fill="currentColor"/><path fill="currentColor" d="M11.5 18.6l-4.9 2.5a.85.85 0 0 0 .78 1.5L12 20.3l4.62 2.3a.85.85 0 0 0 .78-1.5l-4.9-2.5z"/></svg>',
    sliders: svg(`<path d="M4 8h8.5M17.5 8H20M4 16h2.5M11.5 16H20"/><circle cx="15" cy="8" r="2.4"/><circle cx="9" cy="16" r="2.4" stroke="none" ${A}/>`),
    search: svg(`<circle cx="10.5" cy="10.5" r="6.2"/><path d="M15.2 15.2L20 20"/>`),
    // ---- transport
    play: fill(`<path d="M7.5 5.4v13.2a.9.9 0 0 0 1.37.77l10.5-6.6a.9.9 0 0 0 0-1.54L8.87 4.63A.9.9 0 0 0 7.5 5.4z" fill="currentColor"/>`),
    pause: fill(`<rect x="6.5" y="5" width="3.8" height="14" rx="1.1" fill="currentColor"/><rect x="13.7" y="5" width="3.8" height="14" rx="1.1" fill="currentColor"/>`),
    stop: fill(`<rect x="6" y="6" width="12" height="12" rx="2.2" fill="currentColor"/>`),
    loop: svg(`<path d="M16.5 3l3 3-3 3"/><path d="M4.5 11.5V10A4 4 0 0 1 8.5 6h11"/><path d="M7.5 21l-3-3 3-3"/><path d="M19.5 12.5V14a4 4 0 0 1-4 4h-11"/>`),
    hold: svg(`<path d="M4.5 16a7.5 7.5 0 0 1 15 0"/><circle cx="12" cy="15.6" r="1.8" stroke="none" ${A}/>`),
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
  };
  I.settings = I.sliders;
  I.chevron = I.down;
  // the module's names (app), the fretboard component's names (udf), the rail's routes
  const app = { ...I, gear: I.gear, settings: I.sliders };
  const udf = { play: I.play, pause: I.pause, stop: I.stop, prev: I.prev, next: I.next, reset: I.reset, sound: I.sound, mute: I.mute, gear: I.sliders, plus: I.plus, minus: I.minus, fit: I.fit, close: I.close, chevron: I.down, download: I.download, present: I.present, eye: I.eye };
  const rail = { '#/fretboard': I.fretboard, '#/library': I.library, '#/practice': I.practice, '#/jam': I.jam, settings: I.gear };
  window.IntervalIcons = { all: I, app, udf, rail };
})();

