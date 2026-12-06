# Ukulele: what the teaching and the instrument ask of Interval (research notes, 6 Dec 2026)

For the PC and ukulele pass (`../handoffs/pc-uke.md`). What was read, what it changes in the app. Claims are the
sources'; the "for Interval" lines are proposals, not decisions.

## The uke's own shape system (in place of the CAGED dead end)

- Guitar's CAGED maps onto GCEA as **C A G F D** (also written FDCAG): the uke's top four strings are the guitar's
  top four a fourth up, so the guitar's E shape becomes the uke's A-family grip and so on. Uke teachers use the five
  open grips C, A, G, F and D, moved up the neck, to play one chord in five places and to map scales around them
  (Rock Class 101, "Understanding and Applying the CAGED Method on Ukulele";
  https://rockclass101.com/?p=3768; Spencer Gay, "GCEA Ukulele FDCAG",
  https://spencer-gay-n6ts.squarespace.com/s/FDCAG-3-12-21A-cln7.pdf; Daniel Ward, Ukulele magazine, winter 2023,
  "Learn to Play Ukulele Chords Up the Neck and in Any Key", https://ukulelemagazine.com/?p=37877, walks one C chord
  through five shapes).
- Craig Chee (ArtistWorks) teaches four movable major shapes cycling up the neck
  (https://my.artistworks.com/blog/ukulele-lesson-movable-chord-shapes).
- For Interval: Fretboard › Chords on a GCEA uke offers the C A G F D shapes instead of "CAGED needs six strings";
  low G keeps the same grips (the re-entrant string changes which note is lowest, not the shapes); baritone (DGBE) is
  the guitar's top four and can use the guitar's shape names on four strings; D tuning is GCEA a tone up.

## Re-entrant tuning, and what only it makes possible

- Re-entrant: string 4 (G4) sits above string 3 (C4); the low-G string is an octave lower and linear
  (Wikipedia, "Reentrant tuning"; Got A Ukulele, "What is re-entrant").
- **Campanella** ("little bells"): play a melody so consecutive notes fall on different strings and ring over each
  other; it relies on the re-entrant G. From Baroque guitar practice, brought to the uke by John King (Ukulele Hunt,
  "Campanella – Putting the Melody First", https://ukulelehunt.com/2015/04/29/campanella-putting-the-melody-first;
  Samantha Muir, Ukulele magazine, summer 2022, Sor etude, https://ukulelemagazine.com/?p=35993; Dummies, "Classical
  masterpieces for ukulele").
- James Hill's *The Ukulele Way* prints every lesson twice, a re-entrant and a linear edition
  (https://www.uketropolis.com/the-ukulele-way-preface): precedent for Interval's content following the tuning
  switch rather than assuming one.
- For Interval: (1) unisons and octaves shown and heard (done in step 1 for charts); (2) a campanella scale and
  melody view on the neck (the next note on a different string, the strings still ringing drawn as still lit);
  (3) lessons that say which tuning they mean, and change when it changes.

## Strumming vocabulary beyond the island strum

- Basics: down strums on the beat, down-up eighths, then patterns; the **chunk** (a muted strum, usually on 2 and 4)
  gives a backbeat without a drummer (Ukulele magazine, "10 Essential Ukulele Strumming Rhythms",
  https://ukulelemagazine.com/?p=37528).
- George Formby's school: the **split stroke** (syncopated, in 2/2), the **triple** or triplet stroke (down, thumb
  down, index up; or a thumb roll), the **fan** stroke; the "shake" is a fast split
  (Wikipedia, "Split stroke"; Ukulele magazine, summer 2021, Formby's triple strokes,
  https://ukulelemagazine.com/?p=33347; Alfred's chord-melody method contents).
- Jake Shimabukuro starts strumming from the index finger's up stroke (MasterClass, "Strumming Techniques").
- For Interval: the strum hand (`hand.py`, ADR-046) and the rhythm engine already model strokes; the uke needs its
  own stroke set (index down and up, thumb, chunk, triplet, split, fan, roll) and a uke recording to play them on.

## Teaching order

- Doane's classroom method and James Hill's *Ukulele in the Classroom* (2008): performance first, "fun from day one",
  music literacy alongside (https://www.uketropolis.com/classroom-about; https://ukuleleintheclassroom.com/our-story;
  W. Wallace, *A History of the Doane Ukulele Method 1961–1989*, UVic thesis).
- Interval's path (u00 to u12) follows the same arc for a beginner. Missing past it: strum vocabulary, the shape
  system, fingerpicking and campanella, chord melody (Hill's "melody, harmony and rhythm at the same time"), low-G
  and D-tuning material, repertoire.

## Sound: a recorded ukulele (F-006)

Candidates, none verified for licence or quality yet:
- Freesound, Sadiquecat's pack 40584: a soprano uke (two string sets), individual notes, chords, glides and hammers,
  24-bit 48 kHz, two Rode NT5 plus a Zoom H5 XY, unprocessed (https://freesound.org/people/Sadiquecat/packs/40584/).
  The pack page shows no licence; each sound's page does. Freesound downloads need an account, so Chris would fetch it.
- PatchArena "FLukelele": 26 finger-plucked samples, free 16-bit SFZ (Bedroom Producers Blog, 2014); licence terms to
  read.
- Pianobook "Lunar Ukulele"; Decent Samples "Banjo Ukulele" (a banjo-uke: a voice for later, not the main one).

## The voice, round 1 (6 Dec 2026): five candidates, blind

Found on GitHub, both CC0: NeoSoundFonts' Mahalo Hano soprano (nine notes C4 to A5, one dynamic, a phone recording in a
living room) and thgrund's samples-ukulele (an Ortega Lizard recorded dry through an interface: C4 and C5 only, soft
and hard, plus palm mutes, dead notes, slides, vibrato and a harmonic). Neither is a playable multisample on its own.
`dev/tools/make_uke.py.txt` builds a set two ways: `real` (Mahalo, nearest note retuned) and `body` (the studio nylon
set's every-fret, three-dynamic recordings at the uke's pitches, string by string, through the Ortega's body measured
against the nylon on C4 and C5: about +9 dB at 800 Hz and -12 dB above 3 kHz, minimum phase; `UKE_BODY` scales it).
Found on the way: a uke's notes never loaded a recorded set at all (the guitar warmed was always the steel acoustic and
a first voice change never fetched), so the uke has been the modelled string. Blind page, levels matched:
https://claude.ai/artifact/1wfXYzZ13aYLuLJBWevPSp ; the key is `uke-voice-key.json` (1 today's modelled string,
2 Mahalo, 3 plain nylon, 4 full body, 5 half body). Verdict (Chris, 6 Dec): "best 3, second 4, most like a real uke 3, never ship 2, 5". 3 shipped as
`2026-12-06.pc-uke-4`.
