
/* =====================================================================
   Interval · instruments and tunings — the one source of truth.
   Every part of Interval that needs to know what is in the player's hands reads it from here:
   the fretboard (strings, frets, short strings, inlays, gauges), the chord charts, the touch layer,
   the lighting layer, the sound (which voice, which register) and the gates that keep guitar-only
   systems (CAGED, guitar grips, guitar lessons) from leaking onto other instruments.
   Notes are written low string → high string in the order the strings sit on the neck, so a
   re-entrant string (high-G ukulele, the banjo's fifth string) sits where it really is.
   ===================================================================== */
(function (root) {
  'use strict';
  const LET = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  const midiOf = (n) => {
    const m = /^([A-G])(♯|♭|#|b)?(-?\d)$/.exec(n);
    if (!m) throw new Error('bad note ' + n);
    const acc = m[2] === '♯' || m[2] === '#' ? 1 : m[2] === '♭' || m[2] === 'b' ? -1 : 0;
    return 12 * (+m[3] + 1) + LET[m[1]] + acc;
  };
  const T = (id, name, notes, extra) => Object.assign({ id, name, notes }, extra || {});

  // ------------------------------------------------------------------ tunings
  const TUNINGS = [
    // six-string guitar
    T('standard', 'Standard', ['E2', 'A2', 'D3', 'G3', 'B3', 'E4'], { blurb: 'E A D G B E — what almost every book and song assumes.' }),
    T('dropD', 'Drop D', ['D2', 'A2', 'D3', 'G3', 'B3', 'E4'], { blurb: 'Low string down a tone: one-finger power chords, a low D drone.' }),
    T('halfDown', 'Half step down', ['E♭2', 'A♭2', 'D♭3', 'G♭3', 'B♭3', 'E♭4'], { blurb: 'Standard shapes, a semitone lower — Hendrix, SRV, Van Halen.' }),
    T('wholeDown', 'D standard', ['D2', 'G2', 'C3', 'F3', 'A3', 'D4'], { blurb: 'Standard shapes a whole tone lower: heavier, darker.' }),
    T('dropC', 'Drop C', ['C2', 'G2', 'C3', 'F3', 'A3', 'D4'], { blurb: 'D standard with the low string dropped again.' }),
    T('dadgad', 'DADGAD', ['D2', 'A2', 'D3', 'G3', 'A3', 'D4'], { blurb: 'Modal and open: Celtic and folk ringing strings.' }),
    T('openG', 'Open G', ['D2', 'G2', 'D3', 'G3', 'B3', 'D4'], { blurb: 'Strum open and it is a G chord: slide and Keith Richards.' }),
    T('openD', 'Open D', ['D2', 'A2', 'D3', 'F♯3', 'A3', 'D4'], { blurb: 'Open strings ring a D chord: slide, folk, fingerstyle.' }),
    T('openE', 'Open E', ['E2', 'B2', 'E3', 'G♯3', 'B3', 'E4'], { blurb: 'Open D a tone up: bright slide tuning.' }),
    T('openC', 'Open C', ['C2', 'G2', 'C3', 'G3', 'C4', 'E4'], { blurb: 'Wide and deep: an open C chord across six strings.' }),
    T('allFourths', 'All fourths', ['E2', 'A2', 'D3', 'G3', 'C4', 'F4'], { blurb: 'Every string a fourth apart: every shape moves without a kink.' }),
    // seven-string
    T('sevenString', 'B standard', ['B1', 'E2', 'A2', 'D3', 'G3', 'B3', 'E4'], { blurb: 'Standard guitar plus a low B — the usual seven-string.' }),
    T('sevenDropA', 'Drop A', ['A1', 'E2', 'A2', 'D3', 'G3', 'B3', 'E4'], { blurb: 'Low B dropped to A: a fifth under the low E.' }),
    T('sevenAStd', 'A standard', ['A1', 'D2', 'G2', 'C3', 'F3', 'A3', 'D4'], { blurb: 'Every string a tone below B standard.' }),
    // eight-string
    T('eightString', 'F♯ standard', ['F♯1', 'B1', 'E2', 'A2', 'D3', 'G3', 'B3', 'E4'], { blurb: 'Seven-string plus a low F♯ — the usual eight-string.' }),
    T('eightDropE', 'Drop E', ['E1', 'B1', 'E2', 'A2', 'D3', 'G3', 'B3', 'E4'], { blurb: 'Low F♯ dropped to E: an octave under the guitar’s low E.' }),
    T('eightEStd', 'E standard', ['E1', 'A1', 'D2', 'G2', 'C3', 'F3', 'A3', 'D4'], { blurb: 'Every string a tone below F♯ standard.' }),
    // bass
    T('bassStandard', '4-string · E A D G', ['E1', 'A1', 'D2', 'G2'], { group: '4-string', blurb: 'The bass: the guitar’s low four strings, an octave down.' }),
    T('bassDropD', '4-string · Drop D', ['D1', 'A1', 'D2', 'G2'], { group: '4-string', blurb: 'Low string down a tone for a low D.' }),
    T('bassHalfDown', '4-string · Half step down', ['E♭1', 'A♭1', 'D♭2', 'G♭2'], { group: '4-string', blurb: 'Matches guitars tuned down a semitone.' }),
    T('bassDStd', '4-string · D standard', ['D1', 'G1', 'C2', 'F2'], { group: '4-string', blurb: 'Matches guitars in D standard.' }),
    T('bass5', '5-string · B E A D G', ['B0', 'E1', 'A1', 'D2', 'G2'], { group: '5-string', blurb: 'A low B under the four: the modern five-string.' }),
    T('bass5HighC', '5-string · E A D G C', ['E1', 'A1', 'D2', 'G2', 'C3'], { group: '5-string', blurb: 'A high C on top instead: more room for melody.' }),
    T('bass6', '6-string · B E A D G C', ['B0', 'E1', 'A1', 'D2', 'G2', 'C3'], { group: '6-string', blurb: 'Low B and high C: the extended-range bass.' }),
    // ukulele (soprano, concert and tenor share GCEA; the baritone is the guitar's top four)
    T('ukuleleHighG', 'High G · G C E A', ['G4', 'C4', 'E4', 'A4'], { reentrant: true, blurb: 'The classic re-entrant tuning: the 4th string sits above the 3rd.' }),
    T('ukuleleLowG', 'Low G · G C E A', ['G3', 'C4', 'E4', 'A4'], { blurb: 'A low G gives the uke a bass note and a five-note range down.' }),
    T('ukuleleBaritone', 'Baritone · D G B E', ['D3', 'G3', 'B3', 'E4'], { blurb: 'The guitar’s top four strings: guitar shapes, uke size.' }),
    T('ukuleleD', 'D tuning · A D F♯ B', ['A4', 'D4', 'F♯4', 'B4'], { reentrant: true, blurb: 'The old soprano tuning, a tone above GCEA.' }),
    // five-string banjo: the 5th string is short and starts at the 5th fret
    T('banjoOpenG', 'Open G · g D G B D', ['G4', 'D3', 'G3', 'B3', 'D4'], { starts: [5, 0, 0, 0, 0], reentrant: true, blurb: 'Bluegrass and Scruggs: the strings ring a G chord.' }),
    T('banjoDoubleC', 'Double C · g C G C D', ['G4', 'C3', 'G3', 'C4', 'D4'], { starts: [5, 0, 0, 0, 0], reentrant: true, blurb: 'Old-time clawhammer in C and F.' }),
    T('banjoOpenD', 'Open D · f♯ D F♯ A D', ['F♯4', 'D3', 'F♯3', 'A3', 'D4'], { starts: [5, 0, 0, 0, 0], reentrant: true, blurb: 'Open G with three strings let down to ring D: tunes in D, no capo.' }),
    T('banjoGModal', 'G modal · g D G C D', ['G4', 'D3', 'G3', 'C4', 'D4'], { starts: [5, 0, 0, 0, 0], reentrant: true, blurb: '“Sawmill”: neither major nor minor, haunting old-time modal tunes.' }),
  ];

  // ------------------------------------------------------------------ instruments
  const GUITAR_INLAYS = { single: [3, 5, 7, 9, 15, 17, 19, 21], double: [12, 24] };
  const INSTRUMENTS = [
    { meta: '6 strings', id: 'guitar', name: 'Guitar', noun: 'guitar', family: 'guitar', frets: 22, scaleMM: 648, inlays: GUITAR_INLAYS, gauge: { hi: 0.75, k: 0.85, max: 2.6 }, voice: 'gtr',
      tunings: ['standard', 'dropD', 'halfDown', 'wholeDown', 'dropC', 'dadgad', 'openG', 'openD', 'openE', 'openC', 'allFourths'],
      blurb: 'Six strings, the home of every lesson in Interval.', lowest: 'string 6', highest: 'string 1' },
    { meta: '7 strings', id: 'guitar7', name: 'Seven-string guitar', short: '7-string', noun: 'seven-string', family: 'guitar', frets: 24, scaleMM: 673, inlays: GUITAR_INLAYS, gauge: { hi: 0.75, k: 0.8, max: 2.9 }, voice: 'gtr',
      tunings: ['sevenString', 'sevenDropA', 'sevenAStd'],
      blurb: 'A low string under standard guitar: same shapes on the top six, a fourth more depth.' },
    { meta: '8 strings', id: 'guitar8', name: 'Eight-string guitar', short: '8-string', noun: 'eight-string', family: 'guitar', frets: 24, scaleMM: 699, inlays: GUITAR_INLAYS, gauge: { hi: 0.75, k: 0.75, max: 3.2 }, voice: 'gtr',
      tunings: ['eightString', 'eightDropE', 'eightEStd'],
      blurb: 'Two low strings under standard guitar: the range of a bass and a guitar in one neck.' },
    { meta: '4, 5 or 6 strings', id: 'bass', name: 'Bass', noun: 'bass', family: 'bass', frets: 21, scaleMM: 864, inlays: GUITAR_INLAYS, gauge: { hi: 1.3, k: 0.75, max: 3.8 }, voice: 'bass',
      tunings: ['bassStandard', 'bassDropD', 'bassHalfDown', 'bassDStd', 'bass5', 'bass5HighC', 'bass6'],
      blurb: 'An octave below the guitar: roots, grooves and the bottom of every chord.' },
    { meta: '4 strings · nylon', id: 'ukulele', name: 'Ukulele', noun: 'ukulele', family: 'ukulele', frets: 15, scaleMM: 381, inlays: { single: [5, 7, 10, 15], double: [12] }, gauge: { hi: 1.05, k: 0.45, max: 1.8 }, voice: 'gtr', nylon: true,
      tunings: ['ukuleleHighG', 'ukuleleLowG', 'ukuleleBaritone', 'ukuleleD'],
      blurb: 'Four nylon strings, usually re-entrant: chords sit close and bright.' },
    { meta: '5 strings · short 5th', id: 'banjo', name: 'Banjo', noun: 'banjo', family: 'banjo', frets: 22, scaleMM: 667, inlays: { single: [3, 5, 7, 10, 15, 17, 19, 22], double: [12] }, gauge: { hi: 0.7, k: 0.7, max: 1.6 }, voice: 'gtr', bright: true,
      tunings: ['banjoOpenG', 'banjoDoubleC', 'banjoOpenD', 'banjoGModal'],
      blurb: 'Five strings, the fifth one short: a high drone that starts at the 5th fret.' },
  ];

  // ------------------------------------------------------------------ derived
  const byT = Object.fromEntries(TUNINGS.map((t) => [t.id, t]));
  const byI = Object.fromEntries(INSTRUMENTS.map((i) => [i.id, i]));
  const homeOf = {};
  for (const i of INSTRUMENTS) for (const t of i.tunings) homeOf[t] = i.id;
  for (const t of TUNINGS) {
    t.open = t.notes.map(midiOf);                           // the pitch each string sounds open
    t.starts = t.starts || t.notes.map(() => 0);           // the fret each string starts at (banjo 5th: 5)
    t.midi = t.open.map((m, s) => m - t.starts[s]);         // a full-length string that would sound the same
    t.strings = t.notes.length;
    t.instrument = homeOf[t.id];
    t.family = byI[t.instrument] ? byI[t.instrument].family : 'guitar';
    if (!t.reentrant) for (let s = 1; s < t.midi.length; s++) if (t.midi[s] <= t.midi[s - 1]) t.reentrant = true;
    const gaps = t.midi.slice(1).map((m, s) => m - t.midi[s]).join(',');
    t.gaps = gaps;
    // the top six strings of a guitar-family tuning, if they are E A D G B E: guitar shapes work there unchanged
    t.std6 = t.family === 'guitar' && t.midi.length >= 6 && t.midi.slice(-6).join(',') === '40,45,50,55,59,64';
    t.caged = t.std6 || (t.family === 'guitar' && t.midi.length === 6 && t.gaps === '5,5,5,4,5'); // CAGED needs 5-5-5-4-5
    t.rising = !t.reentrant;                                // position systems that assume rising strings
  }

  const ctxOf = () => { try { return JSON.parse((typeof IntervalStore!=="undefined"?IntervalStore.get('interval.context.v1'):localStorage.getItem('interval.context.v1')) || '{}') || {}; } catch (e) { return {}; } };
  function resolve(ctx) {
    ctx = ctx || ctxOf();
    let inst = byI[ctx.instrument];
    let tun = byT[ctx.tuning];
    if (!inst && tun) inst = byI[tun.instrument];
    if (!inst) inst = byI.guitar;
    if (!tun || !inst.tunings.includes(tun.id)) {
      // an old context that kept the seven-string as a guitar tuning moves to the seven-string instrument
      if (tun && byI[tun.instrument]) inst = byI[tun.instrument]; else tun = byT[inst.tunings[0]];
    }
    return { inst, tun, capo: +ctx.capo || 0 };
  }
  // the instrument and tuning in the player's hands right now
  let memoKey = null, memoVal = null;
  function current(ctx) {
    if (!ctx) { let raw = ''; try { raw = (typeof IntervalStore!=="undefined"?IntervalStore.get('interval.context.v1'):localStorage.getItem('interval.context.v1')) || ''; } catch (e) {} if (raw === memoKey && memoVal) return memoVal; memoKey = raw; memoVal = null; const v = current(ctxOf()); memoVal = v; return v; }
    const { inst, tun, capo } = resolve(ctx);
    return {
      id: inst.id, instrument: inst, tuning: tun, family: inst.family, strings: tun.strings, frets: inst.frets, capo,
      midi: tun.midi.slice(), open: tun.open.slice(), starts: tun.starts.slice(), std6: tun.std6, reentrant: !!tun.reentrant,
      inlays: inst.inlays, gauge: inst.gauge, voice: inst.voice, widths: widthsOf(inst.gauge, tun.open),
      exists: (s, f) => s >= 0 && s < tun.strings && f >= tun.starts[s] && f <= inst.frets,
      playable: (s, f) => s >= 0 && s < tun.strings && f >= Math.max(capo, tun.starts[s]) && f <= inst.frets,
      pitch: (s, f) => (s >= 0 && s < tun.strings && f >= tun.starts[s] ? tun.midi[s] + f : null),
    };
  }
  // how thick each string draws. A real set's diameters run roughly as 1/frequency at equal tension (about 4.6x
  // across a guitar's two octaves); k < 1 goes only part of the way, so the high strings stay visible and the low
  // ones never turn into bars. The thinnest string of the tuning draws at hi; a re-entrant string a little thinner.
  function widthsOf(g, open) {
    const hiM = Math.max(...open);
    return open.map((m) => Math.max(g.hi * 0.85, Math.min(g.max, g.hi * Math.pow(2, (g.k * (hiM - m)) / 12))));
  }
  // the module's own shapes (kept so the app's existing code reads them unchanged)
  const forModule = {
    tunings: () => TUNINGS.map((t) => ({ id: t.id, name: t.name, notes: t.midi.map((m, s) => (t.starts[s] ? null : t.notes[s])).map((n, s) => n || virtNote(t, s)), family: t.family, reentrant: !!t.reentrant, starts: t.starts.slice(), openNotes: t.notes.slice(), group: t.group || null, blurb: t.blurb || '' })),
    instruments: () => INSTRUMENTS.map((i) => ({ id: i.id, name: i.name, short: i.short || i.name, tunings: i.tunings.slice(), frets: i.frets, family: i.family, blurb: i.blurb, meta: i.meta })),
  };
  // C1 (F-074): single canonical pitch-name core shared across instruments, band, charts, chords, practice, partner, and tuner
  const PITCH = {
    SHARPS: ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'],
    FLATS: ['C', 'D♭', 'D', 'E♭', 'E', 'F', 'G♭', 'G', 'A♭', 'A', 'B♭', 'B'],
    MIXED: ['C', 'C♯', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'A♭', 'A', 'B♭', 'B'],
    TONICS: ['C', 'D♭', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'A♭', 'A', 'B♭', 'B'],
    ROOT_MAJ: ['C', 'Db', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'],
    ROOT_MIN: ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'G#', 'A', 'Bb', 'B'],
    LETTERS: ['C', 'D', 'E', 'F', 'G', 'A', 'B'],
    pcName(pc, prefer) {
      const i = ((pc % 12) + 12) % 12;
      return (prefer === 'sharp' ? this.SHARPS : prefer === 'flat' ? this.FLATS : this.MIXED)[i];
    },
  };
  window.IntervalPitch = PITCH;
  const NAMES = PITCH.MIXED;
  function virtNote(t, s) { const m = t.midi[s]; return NAMES[((m % 12) + 12) % 12] + (Math.floor(m / 12) - 1); }

  root.IntervalInstruments = {
    TUNINGS, INSTRUMENTS, tuning: (id) => byT[id] || null, instrument: (id) => byI[id] || null,
    current, resolve, midiOf, forModule,
    inlays: () => current().inlays,
    // a tuning table by id (MIDI of a full-length string per string), for code that only knows tuning ids
    table: (id) => (byT[id] ? byT[id].midi.slice() : null),
  };
})(typeof window !== 'undefined' ? window : globalThis);

