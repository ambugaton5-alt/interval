/* Interval · Lenses — demonstrations, programs and the local store
   Demonstrations run on the real board and audio engine; sound starts only on Hear/Play.
   Programs are saved sequences, never calendars. The store is local-first and versioned. */
(function (IL) {
  'use strict';
  const T = IL.T;
  const P = (s, f) => ({ s, f });
  const ev = (m, list, step = 1, dur = 1) => list.map((p, i) => ({ beat: i * step, dur, midi: T.midiAt(m.tun, p.s, p.f), pos: p }));

  // ---------------------------------------------------------------- D01-D08
  const DEMOS = [
    {
      id: 'D01', title: 'The same sound moves', question: 'Why can one pitch live in several places?', follow: 'E02',
      setup: { tonic: 'G', scale: 'major', tuning: 'standard', fg: { kind: 'compact', from: 2 } },
      steps: [
        { title: 'D string', say: 'E3 on the D string sits at fret 2.', state: { lens: { id: 'same', opts: {} }, anchor: P(2, 2) }, play: (m) => ev(m, [P(2, 2)], 1, 1.6) },
        { title: 'A string', say: 'Fret 7 on the A string sounds the same E3 as fret 2 on the D string.', state: { lens: { id: 'same', opts: {} }, anchor: P(1, 7) }, play: (m) => ev(m, [P(1, 7)], 1, 1.6) },
        { title: 'Low E string', say: 'Fret 12 on the thicker low E string gives E3 a rounder sound.', state: { lens: { id: 'same', opts: {} }, anchor: P(0, 12) }, play: (m) => ev(m, [P(0, 12)], 1, 1.6) },
        { title: 'Three unisons', say: 'E3 occurs in three places. The open G string already sounds higher than E3.', state: { lens: { id: 'same', opts: {} }, anchor: P(2, 2) }, play: (m) => ev(m, [P(2, 2), P(1, 7), P(0, 12)], 1.3, 1.2) },
        { title: 'Octaves', say: 'E2, E3 and E4 are an octave apart on either side of E3.', state: { lens: { id: 'same', opts: { octaves: true } }, anchor: P(2, 2) }, play: (m) => ev(m, [P(0, 0), P(2, 2), P(5, 0)], 1.2, 1.1) },
        { title: 'Two-note phrase', say: 'E to F♯ sounds at frets 2 and 4 on the D string and frets 7 and 9 on the A string.', state: { lens: { id: 'same', opts: {} }, anchor: P(2, 2) }, play: (m) => ev(m, [P(2, 2), P(2, 4)], 1, 1).concat(ev(m, [P(1, 7), P(1, 9)], 1, 1).map((e) => ({ ...e, beat: e.beat + 3 }))) },
      ],
    },
    {
      id: 'D02', title: 'Why the shape bends', question: 'Why does a shape change between the G and B strings?', follow: 'E04',
      setup: { tonic: 'G', scale: 'major', tuning: 'standard', fg: { kind: 'compact', from: 2 } },
      steps: [
        { title: 'D to G', say: 'Open D to open G: a perfect fourth, five semitones.', state: { lens: { id: 'seam', opts: { shape: 'P4' } }, anchor: P(2, 0) }, play: (m) => ev(m, [P(2, 0), P(3, 0)], 1.2, 1.2) },
        { title: 'G to B', say: 'Open G to open B: only four semitones. A major third.', state: { lens: { id: 'seam', opts: { shape: 'P4' } }, anchor: P(3, 0) }, play: (m) => ev(m, [P(3, 0), P(4, 0)], 1.2, 1.2) },
        { title: 'G to C', say: 'C4 at fret 1 on the B string is a perfect fourth above open G. The G and B strings are one semitone closer than the other pairs.', state: { lens: { id: 'seam', opts: { shape: 'P4' } }, anchor: P(3, 0) }, play: (m) => ev(m, [P(3, 0), P(4, 1)], 1.2, 1.4) },
        { title: 'Fourths', say: 'A chain of fourths from the low E string stays on the same fret until it crosses G to B, then moves up one fret.', state: { lens: { id: 'seam', opts: { shape: 'P4' } }, anchor: P(0, 3) }, play: (m) => { const out = []; let p = P(0, 3); out.push(p); for (let s = 1; s < 6; s++) { const mm = T.midiAt(m.tun, p.s, p.f) + 5; p = P(s, mm - m.tun.open[s]); out.push(p); } return ev(m, out, 0.8, 0.8); } },
        { title: 'Octaves', say: 'An octave spans two strings and two frets. Across G to B it spans three frets.', state: { lens: { id: 'seam', opts: { shape: 'P8' } }, anchor: P(1, 3) }, play: (m) => ev(m, [P(1, 3), P(3, 5), P(5, 8)], 1, 1) },
        { title: 'All fourths tuning', say: 'In all-fourths tuning there is no seam, and the chain never bends. Standard tuning trades that for easier chords.', state: { tuning: 'allFourths', lens: { id: 'seam', opts: { shape: 'P4' } }, anchor: P(0, 3) }, play: (m) => ev(m, [0, 1, 2, 3, 4, 5].map((s) => P(s, 3)), 0.8, 0.8) },
      ],
    },
    {
      id: 'D03', title: 'Build it before boxing it', question: 'Where do the notes of G major come from?', follow: 'E09',
      setup: { tonic: 'G', scale: 'major', tuning: 'standard', fg: { kind: 'compact', from: 2 } },
      steps: [
        { title: 'G string', say: 'The G major scale climbs from open G in whole, whole, half, whole, whole, whole and half steps.', state: { lens: { id: 'string', opts: { string: 3 } } }, play: (m) => ev(m, [0, 2, 4, 5, 7, 9, 11, 12].map((f) => P(3, f)), 0.8, 0.8) },
        { title: 'Half steps', say: 'G major has two half steps. B to C spans frets 4 and 5, and F♯ to G spans frets 11 and 12.', state: { lens: { id: 'string', opts: { string: 3 } } }, play: (m) => ev(m, [P(3, 4), P(3, 5)], 1, 1.2) },
        { title: 'Across strings', say: 'G major fits across three strings in one hand position. The pitches match the scale on the G string.', state: { lens: { id: 'string', opts: { string: 3, fold: true } } }, play: (m) => ev(m, [P(3, 0), P(3, 2), P(3, 4), P(3, 5), P(4, 3), P(4, 5), P(5, 2), P(5, 3)], 0.8, 0.8) },
        { title: 'Low E string', say: 'The low E string holds the same G major scale. G falls at fret 3.', state: { lens: { id: 'string', opts: { string: 0 } } } },
      ],
    },
    {
      id: 'D04', title: 'One fingering opens into another', question: 'How does one box lead to the next?', follow: 'E07',
      setup: { tonic: 'G', scale: 'major', tuning: 'standard', fg: { kind: 'compact', from: 2 } },
      steps: [
        { title: 'Frets 2–5', say: 'G major at frets 2 to 5.', state: { scope: 'fingering', lens: null }, play: (m) => IL.Lenses.routeEvents(m, m.fg, 'up').slice(1, 7).map((e, i) => ({ ...e, beat: i })) },
        { title: 'Frets 5–8', say: 'The next position toward the bridge spans frets 5 to 8. Both positions share the notes at fret 5.', state: { scope: 'neighbour', dir: 1, lens: null } },
        { title: 'High E string', say: 'The phrase crosses both positions on the high E string at frets 3, 5, 7, 8, 7, 5 and 3.', state: { scope: 'bridge', bridgeKind: 'horizontal', dir: 1, lens: null }, play: (m) => (m.br.horizontal ? m.br.horizontal.events.map((e, i) => ({ beat: i, dur: 1, midi: e.midi, pos: { s: e.s, f: e.f } })) : []) },
        { title: 'G and B strings', say: 'Frets 4, 5 and 7 on the G string and 5, 7 and 8 on the B string carry the phrase from degree 3 up to the root.', state: { scope: 'bridge', bridgeKind: 'cross', dir: 1, lens: null }, play: (m) => (m.br.cross ? m.br.cross.events.map((e, i) => ({ beat: i, dur: i === 5 ? 2 : 1, midi: e.midi, pos: { s: e.s, f: e.f } })) : []) },
        { title: 'Whole neck', say: 'The same G major notes extend across the whole neck.', state: { scope: 'neck', lens: null } },
      ],
    },
    {
      id: 'D05', title: 'A chord grows into a scale', question: 'How does a chord turn into a scale?', follow: 'E12',
      setup: { tonic: 'C', scale: 'major', tuning: 'standard', fg: { kind: 'compact', from: 7 } },
      steps: [
        { title: 'C major triad', say: 'A C major triad: C, E, G. Three landing notes.', state: { lens: { id: 'grow', opts: { stage: '1' } } }, play: 'hear:grip' },
        { title: 'Pentatonic', say: 'Add D and A, and the chord becomes C major pentatonic. Mostly chord, two passing notes.', state: { lens: { id: 'grow', opts: { stage: '2' } } }, play: (m) => IL.Lenses.routeEvents(m, m.fg, 'up').filter((e) => [0, 2, 4, 7, 9].includes(T.mod(e.midi - 0, 12))).slice(0, 8).map((e, i) => ({ ...e, beat: i * 0.7, dur: 0.7 })) },
        { title: 'C major scale', say: 'Add F and B: the full C major scale. The chord tones never moved.', state: { lens: { id: 'grow', opts: { stage: '3' } } }, play: (m) => IL.Lenses.routeEvents(m, m.fg, 'up').slice(0, 8).map((e, i) => ({ ...e, beat: i * 0.7, dur: 0.7 })) },
        { title: 'Chord tones', say: 'The chord gives you landing notes. The scale gives you ways to travel between them. The shape outline is a group, not a picking order.', state: { lens: { id: 'grow', opts: { stage: '3' } } } },
      ],
    },
    {
      id: 'D06', title: 'Two stay and one moves', question: 'What changes when C becomes Am?', follow: 'E13',
      setup: { tonic: 'C', scale: 'major', tuning: 'standard', fg: { kind: 'compact', from: 2 } },
      steps: [
        { title: 'C major', say: 'C major on three strings: G string fret 5 is C4, B string fret 5 is E4, high E fret 3 is G4.', state: { lens: { id: 'common', opts: { voicing: [P(3, 5), P(4, 5), P(5, 3)], to: 5 } } }, play: (m) => ev(m, [P(3, 5), P(4, 5), P(5, 3)], 0.05, 2.2) },
        { title: 'Moving note', say: 'As C becomes Am, G moves two frets up the high E string to A4. C4 and E4 stay in place.', state: { lens: { id: 'common', opts: { voicing: [P(3, 5), P(4, 5), P(5, 3)], to: 5 } } }, play: 'hear:change' },
        { title: 'Am/C', say: 'Hear C become Am with C in the bass, Am/C. It’s an inversion, not the usual root-position Am grip.', state: { lens: { id: 'common', opts: { voicing: [P(3, 5), P(4, 5), P(5, 3)], to: 5 } } }, play: 'hear:change' },
      ],
    },
    {
      id: 'D07', title: 'Same collection, different home', question: 'How can the same notes feel like two keys?', follow: 'E15',
      setup: { tonic: 'G', scale: 'major', tuning: 'standard', fg: { kind: 'compact', from: 2 } },
      steps: [
        { title: 'G major', say: 'This phrase over a held G. Listen for where it wants to rest.', state: { lens: { id: 'home', opts: { kind: 'relative' } } }, play: 'hear:home' },
        { title: 'E minor', say: 'The very same notes over a held E. Now it’s E minor. The harmony underneath changed on purpose; that’s the experiment.', state: { lens: { id: 'home', opts: { kind: 'relative', flip: true } } }, play: 'hear:home' },
        { title: 'Degrees', say: 'Look at the board: the squares (home) moved and the degree numbers changed. Not one note moved.', state: { labels: 'degrees', lens: { id: 'home', opts: { kind: 'relative', flip: true } } } },
        { title: 'E Dorian', say: 'E stays home. Listen for C becoming C♯, one note a semitone higher, everything else where it was. That’s the ♭6 of E Aeolian turning into the 6 of E Dorian.', state: { key: { tonic: 'E', scale: 'minor' }, labels: 'notes', lens: { id: 'home', opts: { kind: 'parallel', flip: true } } }, play: 'hear:home' },
      ],
    },
    {
      id: 'D08', title: 'A line follows the chords', question: 'How do you make a line that follows the changes?', follow: 'E14',
      setup: { tonic: 'G', scale: 'major', tuning: 'standard', fg: { kind: 'compact', from: 2 } },
      steps: [
        { title: 'Melody', say: 'Two chords, G then C, one bar each. One target per change: B over G, C over C. Hear the target line alone.', state: { lens: { id: 'follow', opts: { next: true } }, chord: 'G', nextChord: 'C' }, play: (m) => ev(m, [P(3, 4), P(3, 5), P(3, 4), P(3, 5)], 4, 3.6) },
        { title: 'With chords', say: 'The same line with the harmony underneath. Notice how each target is part of its chord.', state: { lens: { id: 'follow', opts: { next: true } }, chord: 'C', nextChord: 'G' }, play: (m) => [{ beat: 0, dur: 4, chord: [55, 59, 62] }, { beat: 4, dur: 4, chord: [55, 60, 64] }, { beat: 8, dur: 4, chord: [55, 59, 62] }, { beat: 12, dur: 4, chord: [55, 60, 64] }].concat(ev(m, [P(3, 4), P(3, 5), P(3, 4), P(3, 5)], 4, 3.6)) },
        { title: 'G chord tones', say: 'The G major chord contains G, B and D. G is also in the C major chord.', state: { lens: { id: 'follow', opts: {} }, chord: 'G', nextChord: 'C' } },
      ],
    },
  ];

  // ---------------------------------------------------------------- P01-P05
  const PROGRAMS = [
    {
      id: 'P01', title: 'Know the neck', outcome: 'Find any note from landmarks you already know. No counting up from the nut.',
      sessions: [
        { t: 'One string makes sense', demo: 'D03', ex: 'E09' },
        { t: 'Same pitch, or an octave?', demo: 'D01', ex: 'E02' },
        { t: 'How the strings overlap', demo: 'D02', ex: 'E04' },
        { t: 'Find notes with fewer labels', ex: 'E01', support: 2 },
        { t: 'Octaves without counting', ex: 'E03', support: 1 },
      ],
    },
    {
      id: 'P02', title: 'Connect a scale', outcome: 'Start in one box, then follow a phrase right out of it.', first: true,
      sessions: [
        { t: 'Know this place', note: 'Hear the roots, play a short route, make a three-note phrase inside the box.', ex: 'E05', support: 0, setup: { scope: 'fingering' } },
        { t: 'Find one exit', note: 'Reveal the neighbour; play the single-string bridge, then the cross-string one.', demo: 'D04', ex: 'E06', setup: { scope: 'bridge' } },
        { t: 'Return another way', note: 'Start on degree 3 in the home fingering. Reach the named target in the neighbour, come back by at least one position you didn’t use on the way out, and finish on a root in the home fingering.', ex: 'E07', vary: 1, support: 1, setup: { scope: 'neighbour' } },
        { t: 'Find chord tones in the loop', note: 'In each bar, tap a note that belongs to the chord shown. Your score counts the bars where you found one. Then on your instrument: join notes into a phrase across both regions, aiming for a chord tone as each chord arrives.', ex: 'E14', support: 1, setup: { scope: 'neighbour' } },
        { t: 'Change the conditions', note: 'Same idea transposed up a fourth into another movable key and position. Transfer attempts are kept separate from rehearsal.', ex: 'E07', support: 2, setup: { shift: 5, scope: 'neighbour' }, transfer: true },
        { t: 'Find the doorway with less help', note: 'The note hints are hidden. Tap a note the two fingerings share on the named string, then check. Replay the bridge or bring the hints back any time, then try that bridge on your instrument.', ex: 'E06', support: 3, setup: { scope: 'neighbour' }, recall: true },
      ],
    },
    {
      id: 'P03', title: 'Build around chords', outcome: 'Find the chord inside the scale, and hear the difference between a grip, its arpeggio and the notes around it.',
      sessions: [
        { t: 'Hear the chord roles', ex: 'E11' },
        { t: 'Grow it into a scale', demo: 'D05', ex: 'E12' },
        { t: 'Keep what stays', demo: 'D06', ex: 'E13' },
        { t: 'Land with the changes', demo: 'D08', ex: 'E14' },
      ],
    },
    {
      id: 'P04', title: 'Hear the home', outcome: 'Same notes, different home. Learn to hear which note the music is leaning on.',
      sessions: [
        { t: 'Same notes, two homes', demo: 'D07', ex: 'E15' },
        { t: 'Hear the home again', note: 'Listen to the phrase and the held bass under it. Which note feels like home? Pick one, or choose Not sure yet and listen again.', ex: 'E15', vary: 1, setup: { tonic: 'E', scale: 'minor' } },
        { t: 'An unfamiliar example', ex: 'E15', vary: 2, setup: { tonic: 'D', scale: 'major' }, transfer: true },
      ],
    },
    {
      id: 'P05', title: 'Change tuning', outcome: 'Retune a string and watch your shapes move. The music stays where it was; only the map changes.',
      sessions: [
        { t: 'Predict what changes', demo: 'D02', ex: 'E04' },
        { t: 'Recover the old pitches', ex: 'E16' },
        { t: 'Rebuild a small route', ex: 'E09', vary: 1, setup: { tuning: 'dropD' } },
        { t: 'Same pitch, new tuning', ex: 'E02', setup: { tuning: 'dropD' } },
      ],
    },
  ];

  // ---------------------------------------------------------------- store: local-first, versioned
  const KEY = 'interval.lenses.v1';
  const fresh = () => ({ v: 1, studies: [], attempts: [], review: [], programs: {}, reviewed: {}, prefs: {}, last: null });
  let mem = null, revision;
  const stored = () => typeof IntervalStore !== 'undefined' ? IntervalStore.get(KEY) : localStorage.getItem(KEY);
  function migrate(raw) {
    if (!raw || typeof raw !== 'object') return fresh();
    const d = Object.assign(fresh(), raw);
    if (!d.v) d.v = 1;
    // future versions: keep unknown study fields, mark studies whose fixtures disappeared as recoverable
    d.studies = (d.studies || []).map((s) => Object.assign({ v: 1 }, s));
    return d;
  }
  function load() {
    try {
      const raw = stored();
      if (mem && raw === revision) return mem;
      revision = raw;
      mem = migrate(JSON.parse(raw || 'null'));
    } catch (e) { mem ||= fresh(); }
    return mem;
  }
  function save() {
    try {
      // A retained tool view can be older than a review added in another tab.
      // Merge fields that this view left untouched against that newer revision.
      const raw = stored();
      if (raw !== revision && revision !== undefined) {
        const base = migrate(JSON.parse(revision || 'null')), latest = migrate(JSON.parse(raw || 'null'));
        for (const k of Object.keys(latest)) {
          if (JSON.stringify(mem[k]) === JSON.stringify(base[k])) mem[k] = latest[k];
        }
      }
      const data = JSON.stringify(mem);
      if ((typeof IntervalStore !== 'undefined' ? IntervalStore.set(KEY,data) : localStorage.setItem(KEY,data)) === false) return false;
      revision = data;
      return true;
    } catch { return false; }
  }
  const uid = (p) => p + Math.random().toString(36).slice(2, 9);
  const Store = {
    load, save,
    get data() { return load(); },
    prefs(p) { const d = load(); if (p) { d.prefs = Object.assign({}, d.prefs, p); save(); } return d.prefs; },
    remember(last) { const d = load(); d.last = last; save(); },
    addStudy(study) { const d = load(); const s = Object.assign({ id: uid('st'), v: 1, created: Date.now() }, study, { updated: Date.now() }); d.studies.unshift(s); save(); return s; },
    updateStudy(id, patch) { const d = load(); const s = d.studies.find((x) => x.id === id); if (s) { Object.assign(s, patch, { updated: Date.now() }); save(); } return s; },
    removeStudy(id) { const d = load(); d.studies = d.studies.filter((x) => x.id !== id); save(); },
    addAttempt(a) {
      const d = load();
      const rec = Object.assign({ id: uid('at'), at: Date.now() }, a);
      d.attempts.unshift(rec);
      d.attempts = d.attempts.slice(0, 400);
      // offer a small delayed-recall task next visit; the player controls it
      if (a.independent && !a.review && !a.hosted) {
        const ex = d.review.find((r) => r.exId === a.exId && JSON.stringify(r.conditions) === JSON.stringify(a.conditions));
        const step = ex ? Math.min(3, ex.step + 1) : 0;
        const gaps = [8, 48, 6 * 24, 14 * 24]; // hours: next visit, two days, about a week, two weeks
        const due = Date.now() + gaps[step] * 3600e3;
        const prompt = {step,due,last:rec.id,seed:a.seed,vary:a.vary,support:a.support,context:a.context};
        if (ex) Object.assign(ex, prompt); else d.review.push({ id: uid('rv'), exId: a.exId, conditions: a.conditions, ...prompt, title: a.title });
      }
      save();
      return rec;
    },
    due(now = Date.now()) { return load().review.filter((r) => r.due <= now && !r.snoozed); },
    snooze(id, hours = 24) { const d = load(); const r = d.review.find((x) => x.id === id); if (r) { r.due = Date.now() + hours * 3600e3; save(); } },
    dropReview(id) { const d = load(); d.review = d.review.filter((x) => x.id !== id); save(); },
    markSession(pid, idx, done = true) { const d = load(); const p = (d.programs[pid] = d.programs[pid] || { done: [] }); p.done = done ? [...new Set(p.done.concat(idx))] : p.done.filter((x) => x !== idx); save(); },
    review(fgId, note) { const d = load(); if (note === null) delete d.reviewed[fgId]; else d.reviewed[fgId] = { at: Date.now(), by: 'you', note: note || '' }; save(); },
    reset() { revision = undefined; mem = fresh(); save(); },
  };

  IL.Content = { DEMOS, PROGRAMS, demo: (id) => DEMOS.find((d) => d.id === id), program: (id) => PROGRAMS.find((p) => p.id === id) };
  IL.Store = Store;
})(IL);

  const CSS = "/* =====================================================================\n   Interval · Lenses — Fretboard view, reading figures, Connected practice\n   Built from the app's own tokens and components (iv-tool, iv-seg, iv-chip, iv-btn, iv-fig).\n   New neck marks follow the doctrine: position = pitch, hue = family, lightness = salience,\n   shape = function, glow = sounding only. Rings added here: lane, shared, held, next, picked, wrong.\n   ===================================================================== */\n.iv-ln { display: grid; gap: 14px; }\n.iv-ln .iv-tool-head { margin-bottom: 0; }\n.iv-ln-ladder { display: flex; flex-wrap: wrap; align-items: flex-end; gap: 10px 18px; }\n.iv-ln-field { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 8px; min-width: 0; }\n.iv-ln-field > .iv-label { flex: 0 0 100%; margin: 0; }\n.iv-ln-stepper { gap: 2px; padding: 2px; border-radius: 999px; background: var(--iv-sunken, var(--iv-surface)); }\n.iv-ln-stepper-v { min-width: 9.5em; text-align: center; font-size: 14px; font-weight: 600; color: var(--iv-ink); font-variant-numeric: tabular-nums; }\n.iv-ln-lenses { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px 18px; }\n.iv-ln-group { min-width: 0; }\n.iv-ln-group > .iv-label { margin: 0 0 6px; }\n.iv-ln-chips { display: flex; flex-wrap: wrap; gap: 6px; }\n.iv-ln-chip { min-height: 36px; padding: 0 12px; font-size: 13.5px; font-weight: 560; color: var(--iv-ink-2); transition: background var(--iv-fast, .12s), color var(--iv-fast, .12s), border-color var(--iv-fast, .12s); }\n.iv-ln-chip.is-on { color: var(--iv-paper); }\n.iv-ln-chip.is-off:not(.is-on) { color: var(--iv-ink-3); border-style: dashed; background: transparent; }\n@media (pointer: coarse) { .iv-ln-chip { min-height: var(--iv-target, 44px); } }\n.iv-ln-field .iv-seg { max-width: 100%; overflow-x: auto; scrollbar-width: none; }\n.iv-ln-field .iv-seg::-webkit-scrollbar { display: none; }\n.iv-ln-field .iv-seg button { white-space: nowrap; }\n/* phones and narrow windows: the neck comes straight after the controls that move it */\n@media (max-width: 899px) {\n  .iv-ln > .iv-ln-neck { order: 3; }\n  .iv-ln > .iv-ln-lenses { order: 4; }\n  .iv-ln > .iv-ln-card { order: 5; }\n  .iv-ln > .iv-ln-ladder { order: 2; }\n  .iv-ln .iv-tool-links .iv-textlink + .iv-textlink { display: none; }\n}\n@media (max-width: 599px) {\n  .iv-ln .iv-tool-lead { display: none; }\n  .iv-ln { gap: 12px; }\n  .iv-ln-ladder { gap: 8px 12px; }\n  .iv-ln-field > .iv-label { display: none; }\n  .iv-ln-stepper-v { min-width: 7.5em; }\n}\n@media (max-width: 899px) {\n  .iv-ln-lenses { grid-template-columns: minmax(0, 1fr); gap: 8px; }\n  .iv-ln-chips { flex-wrap: nowrap; overflow-x: auto; scrollbar-width: none; padding: 1px 1px 3px; margin: 0 -2px; scroll-snap-type: x proximity; }\n  .iv-ln-chips::-webkit-scrollbar { display: none; }\n  .iv-ln-chip { flex: none; white-space: nowrap; scroll-snap-align: start; }\n}\n\n/* the neck */\n.iv-ln-neck { border-radius: var(--iv-radius); background: var(--iv-surface); border: 1px solid var(--iv-rule); overflow: hidden; min-height: 0; }\n.iv-ln-neck.is-fig { margin: 10px 0 0; }\n.udf-n.r-lane .udf-n-ring > * { stroke: var(--udf-ink3); stroke-width: 1.3; stroke-dasharray: 2.2 2.4; }\n.udf-n.r-shared .udf-n-ring > * { stroke: var(--udf-ink2); stroke-width: 1.5; }\n.udf-n.r-held .udf-n-ring > * { stroke: var(--udf-a-edge, var(--udf-a)); stroke-width: 2.4; }\n.udf-n.r-next .udf-n-ring > * { stroke: var(--udf-b); stroke-width: 1.8; stroke-dasharray: 3.4 2.6; }\n.udf-n.r-picked .udf-n-ring > * { stroke: var(--udf-ink); stroke-width: 2.6; }\n.udf-n.r-wrong .udf-n-ring > * { stroke: var(--udf-ink3); stroke-width: 1.6; stroke-dasharray: 1.6 2.4; }\n.udf-n.r-wrong .udf-n-shape { fill: var(--udf-paper); stroke: var(--udf-ink3); }\n.udf-hull.t-bend { stroke: var(--udf-a); stroke-opacity: .3; }\n.udf-hull.t-nb { stroke: var(--udf-b); stroke-opacity: .22; }\n.udf-anno.t-route { font-size: 11px; font-weight: 650; letter-spacing: .06em; text-transform: uppercase; fill: var(--udf-route, var(--udf-ink2)); }\n\n/* the lens card */\n.iv-ln-card { display: grid; gap: 10px; padding: 14px 16px 16px; border: 1px solid var(--iv-rule); border-radius: var(--iv-radius); background: var(--iv-surface); }\n.iv-ln-card-head { display: flex; flex-wrap: wrap; align-items: baseline; gap: 4px 12px; }\n.iv-ln-card-title { margin: 0; font-size: 18px; }\n.iv-ln-blurb { margin: 0; color: var(--iv-ink-2); font-size: 14.5px; }\n.iv-ln-caption { margin: 0; font-size: 15.5px; line-height: 1.5; color: var(--iv-ink); max-width: 68ch; }\n.iv-ln-caption.is-quiet { font-size: 14px; color: var(--iv-ink-2); }\n.iv-ln-controls, .iv-ln-hear, .iv-ln-links { gap: 8px 10px; flex-wrap: wrap; }\n.iv-ln-links { padding-top: 8px; border-top: 1px solid var(--iv-rule); }\n.iv-ln-hint { margin: 0; }\n.iv-ln-ivseg { flex-wrap: wrap; }\n.iv-ln-legend { display: flex; flex-wrap: wrap; gap: 4px 16px; margin: 0; padding: 0; list-style: none; font-size: 13px; color: var(--iv-ink-2); }\n.iv-ln-legend li { display: inline-flex; align-items: center; gap: 7px; }\n.iv-ln-sw { flex: none; width: 13px; height: 13px; border-radius: 50%; background: var(--udf-marker, var(--udf-ink)); box-sizing: border-box; }\n.iv-ln-sw.is-sq { border-radius: 3px; background: var(--udf-tonic); }\n.iv-ln-sw.is-dia { border-radius: 2px; transform: rotate(45deg) scale(.86); background: var(--udf-ink); }\n.iv-ln-sw.is-hex { border-radius: 0; background: var(--udf-b); clip-path: polygon(25% 4%, 75% 4%, 100% 50%, 75% 96%, 25% 96%, 0 50%); }\n.iv-ln-sw.is-dim { opacity: .35; }\n.iv-ln-sw.is-dot { width: 9px; height: 9px; }\n.iv-ln-sw.is-nb { border-radius: 0; background: var(--udf-b); clip-path: polygon(25% 4%, 75% 4%, 100% 50%, 75% 96%, 25% 96%, 0 50%); }\n.iv-ln-sw.is-shared { background: linear-gradient(90deg, var(--udf-a) 50%, var(--udf-b) 50%); }\n.iv-ln-sw.is-unison, .iv-ln-sw.is-held { background: none; border: 2px solid var(--udf-ink); }\n.iv-ln-sw.is-held { border-color: var(--udf-a-edge, var(--udf-a)); }\n.iv-ln-sw.is-octave, .iv-ln-sw.is-lane, .iv-ln-sw.is-next { background: none; border: 1.6px dashed var(--udf-ink2); }\n.iv-ln-sw.is-next { border-color: var(--udf-b); }\n.iv-ln-sw.is-route, .iv-ln-sw.is-spine, .iv-ln-sw.is-seam, .iv-ln-sw.is-steps { width: 18px; height: 3px; border-radius: 2px; background: var(--udf-route, var(--udf-ink2)); }\n.iv-ln-sw.is-spine { opacity: .5; }\n.iv-ln-sw.is-hull { width: 18px; height: 9px; border-radius: 5px; background: var(--udf-b); opacity: .3; }\n.iv-ln-sw.is-fing { background: none; border-radius: 0; width: auto; height: auto; font: 650 11px/1 var(--iv-sans); color: var(--iv-ink-2); }\n.iv-ln-sw.is-fing::before { content: '1 2 3 4'; }\n\n/* demonstrations */\n.iv-ln-demo { display: grid; gap: 10px; padding: 14px 16px 16px; border: 1px solid var(--iv-rule); border-left: 3px solid var(--fw-live, var(--iv-accent)); border-radius: var(--iv-radius); background: var(--iv-surface); }\n.iv-ln-demo.is-embedded { border-left-width: 1px; padding: 12px 14px 14px; }\n.iv-ln-demo-head { display: flex; align-items: center; gap: 12px; }\n.iv-ln-demo-head > .iv-btn { margin-left: auto; }\n.iv-ln-steps { display: flex; gap: 5px; margin: 0; padding: 0; list-style: none; }\n.iv-ln-steps li { width: 18px; height: 4px; border-radius: 2px; background: var(--iv-rule); transition: background var(--iv-med, .2s); }\n.iv-ln-steps li.is-done { background: var(--iv-ink-3); }\n.iv-ln-steps li.is-now { background: var(--iv-ink); }\n.iv-ln-q { margin: 0; font-family: var(--iv-serif); font-size: 17px; font-style: italic; color: var(--iv-ink-2); }\n.iv-ln-say { margin: 0; font-size: 16px; line-height: 1.5; color: var(--iv-ink); max-width: 64ch; }\n.iv-ln-predict { display: grid; gap: 8px; padding: 10px 12px; border-radius: calc(var(--iv-radius) - 4px); background: var(--iv-sunken, var(--iv-paper)); }\n.iv-ln-predict-q { margin: 0; font-size: 13px; font-weight: 650; letter-spacing: .06em; text-transform: uppercase; color: var(--iv-ink-3); }\n.iv-ln-choices { display: flex; flex-wrap: wrap; gap: 8px; }\n.iv-ln-choice.is-picked, .iv-ln-choice[aria-pressed=\"true\"] { background: var(--iv-ink); color: var(--iv-paper); border-color: var(--iv-ink); }\n.iv-ln-verdict { margin: 0; padding: 10px 12px; border-radius: calc(var(--iv-radius) - 4px); font-size: 15px; line-height: 1.5; background: var(--iv-sunken, var(--iv-paper)); border-left: 3px solid var(--iv-ink-3); }\n.iv-ln-verdict.is-ok { border-left-color: var(--iv-ok, var(--udf-tonic)); }\n.iv-ln-demo-bar { gap: 8px; }\n.iv-ln-demo-bar [data-k=\"demo-next\"], .iv-ln-demo-bar [data-k=\"demo-try\"], .iv-ln-demo-bar [data-k=\"demo-done\"] { margin-left: auto; }\n\n/* reading figures */\n.iv-ln-fig .iv-fig-title strong { font-family: var(--iv-serif); font-size: 19px; font-weight: 500; }\n.iv-ln-fig-lead { margin: 10px 0 0; font-size: 15px; line-height: 1.5; color: var(--iv-ink-2); max-width: 66ch; }\n.iv-ln-fig-panel { display: grid; gap: 10px; margin-top: 12px; }\n.iv-ln-fig-predict { margin: 10px 0 0; padding: 10px 14px; border: 1px solid var(--iv-rule); border-left: 3px solid var(--fw-live, var(--iv-a)); border-radius: 10px; background: var(--iv-surface); }\n.iv-ln-fig-predict p { margin: 0; font-size: 15px; line-height: 1.45; color: var(--iv-ink); }\n.iv-ln-fig-predict .iv-kicker { display: block; margin-bottom: 2px; }\n.iv-ln-fig-predict summary { display: inline-flex; align-items: center; gap: 6px; min-height: 40px; margin-top: 4px; font-size: 14px; font-weight: 600; color: var(--iv-b); cursor: pointer; }\n.iv-ln-fig-predict details[open] summary { color: var(--iv-ink-3); }\n.iv-ln-reveal { margin-top: 2px; font-size: 14.5px; line-height: 1.5; color: var(--iv-ink-2); }\n.iv-ln-fig-foot { gap: 8px 18px; margin-top: 12px; padding-top: 10px; border-top: 1px solid var(--iv-rule); font-size: 14px; }\n.iv-ln-alt { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }\n\n/* Connected practice */\n.iv-ln-practice { display: grid; gap: 14px; margin: 26px 0 8px; padding-top: 18px; border-top: 1px solid var(--iv-rule); }\n.iv-ln-pr-head .iv-h { margin: 0 0 4px; }\n.iv-ln-due { padding: 12px 14px; border: 1px solid var(--iv-rule); border-left: 3px solid var(--udf-tonic); border-radius: var(--iv-radius); background: var(--iv-surface); }\n.iv-ln-due ul { margin: 6px 0 0; padding-left: 1.1em; }\n.iv-ln-due li { margin: 4px 0; }\n.iv-ln-sessions { display: grid; gap: 8px; margin: 6px 0 14px; padding: 0; list-style: none; }\n.iv-ln-session { display: grid; grid-template-columns: 30px minmax(0, 1fr) auto; gap: 12px; align-items: center; padding: 12px 14px; border: 1px solid var(--iv-rule); border-radius: var(--iv-radius); background: var(--iv-surface); color: inherit; text-decoration: none; }\n.iv-ln-session-n { display: grid; place-items: center; width: 28px; height: 28px; border-radius: 7px; border: 1.5px solid var(--iv-ink-3); font-weight: 650; font-size: 13px; color: var(--iv-ink-2); }\n.is-done > .iv-ln-session .iv-ln-session-n { background: var(--udf-tonic); border-color: var(--udf-tonic); color: var(--iv-paper); }\n.iv-ln-session-t { display: grid; gap: 2px; }\n.iv-ln-session-t span { font-size: 13.5px; color: var(--iv-ink-2); }\n.iv-ln-session-t small { font-size: 12.5px; color: var(--iv-ink-3); }\n.iv-ln-prompt { margin: 2px 0 10px; font-size: 17px; line-height: 1.45; color: var(--iv-ink); max-width: 62ch; }\n.iv-ln-help { gap: 8px 12px; margin-bottom: 12px; flex-wrap: wrap; align-items: center; }\n.iv-ln-help > .iv-label { margin: 0; }\n.iv-ln-response { display: grid; gap: 10px; margin-top: 12px; }\n.iv-ln-result { margin: 0; padding: 10px 12px; border-radius: calc(var(--iv-radius) - 4px); font-size: 15.5px; background: var(--iv-surface); border: 1px solid var(--iv-rule); border-left: 3px solid var(--iv-ink-3); }\n.iv-ln-result.is-ok { border-left-color: var(--iv-ok, var(--udf-tonic)); }\n.iv-ln-next { gap: 8px; flex-wrap: wrap; }\n.iv-ln-jamnow { margin: 0; font-size: 16px; font-weight: 600; font-variant-numeric: tabular-nums; }\n.iv-ln-score { font-weight: 500; color: var(--iv-ink-2); }\n@media (prefers-reduced-motion: reduce) { .iv-ln-chip, .iv-ln-steps li { transition: none; } }\n\n/* paled home notes stay legible: tonic ink on the tint, never paper on paper */\n.iv .iv-ln-neck .udf-board .udf-n.k-tonic.is-dim .udf-n-label,\n.iv .iv-ln-neck .udf-board .udf-n.s-sq.is-dim .udf-n-label { fill: color-mix(in srgb, var(--udf-tonic) 82%, var(--udf-ink)); stroke: none; }\n.iv .iv-ln-neck .udf-board .udf-n.k-tonic.is-dim .udf-n-shape { fill: color-mix(in srgb, var(--udf-tonic) 10%, var(--udf-surface, var(--udf-paper))); stroke: var(--udf-tonic); stroke-width: 1.3; }\n.iv-ln-neck .udf-ribbon.t-route .udf-ribbon-bar { fill: var(--udf-route, var(--udf-ink2)); opacity: .85; }\n.iv-ln-neck .udf-ribbon.t-route .udf-ribbon-label { fill: var(--udf-paper); font-size: 10.5px; font-weight: 650; }\n.iv-ln-neck .udf-ribbon.t-route:not(.is-chip) .udf-ribbon-bar { opacity: .5; }\n.iv-ln-neck .udf-ribbon { pointer-events: none; }\n";
  // neck first v2: the lens views' page order (One string, Repeating patterns, Other fingerings, Common tones, Guide
  // tones): neck, toolbar, question, card, position; the same order as the Neck. It was in blocks/62-iv-neck-v5.css.
  const CSS_ORDER = `
.iv-place-fretboard .iv-tool.iv-ln[data-tool=lenses] > .iv-ln-headwrap { display: contents; }
.iv-place-fretboard .iv-tool.iv-ln[data-tool=lenses] > .iv-ln-neck { order: 1; margin: 0; }
.iv-place-fretboard .iv-tool.iv-ln[data-tool=lenses] > .iv-ln-headwrap > .iv-neckbar { order: 2; margin: 0; }
.iv-place-fretboard .iv-tool.iv-ln[data-tool=lenses] > .iv-ln-headwrap > .iv-th { order: 3; margin: 6px 0 0; }
.iv-place-fretboard .iv-tool.iv-ln[data-tool=lenses] > .iv-ln-card { order: 4; }
.iv-place-fretboard .iv-tool.iv-ln[data-tool=lenses] > .iv-ln-ladder { order: 5; }
.iv-place-fretboard .iv-tool.iv-ln[data-tool=lenses] > .iv-ln-lenses { order: 6; }
`;
  window.IVLENS = function (h) {
    if (!document.getElementById('iv-lenses-style')) {
      const st = document.createElement('style');
      st.id = 'iv-lenses-style';
      st.textContent = '@layer components{' + CSS + '}@layer theme.chrome{' + CSS_ORDER + '}';
      document.head.appendChild(st);
    }
