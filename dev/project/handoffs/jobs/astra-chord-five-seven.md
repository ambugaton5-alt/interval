# Chord, Five, Seven

Branch `codex/chord-five-seven` from `one-neck` at 2317ba1. The original views and the original song cards are still available.

On the CAGED neck, choose a position under Where and press Chord, Five or Seven under the key name. The three buttons call the existing chord, pentatonic and scale views. The tonic triad stays put while the band changes chords. Press Show → Inside its scale to follow the band again. A shared note always takes its mark from the same full picture, including the label and finger number. The full hand also sets the camera.

| G major, C shape | 3440 × 1440 | 1720 × 900 |
|---|---|---|
| Chord | [Wide](astra-chord-five-seven/layer-3-3440x1440.png) | [Desk](astra-chord-five-seven/layer-3-1720x900.png) |
| Five | [Wide](astra-chord-five-seven/layer-5-3440x1440.png) | [Desk](astra-chord-five-seven/layer-5-1720x900.png) |
| Seven | [Wide](astra-chord-five-seven/layer-7-3440x1440.png) | [Desk](astra-chord-five-seven/layer-7-1720x900.png) |

## Mode choice

Asked Owner once. Pending a preference, the tonic chord must be major or minor and its five-note scale must fit inside the seven. Dorian, Phrygian, Lydian and Mixolydian all take Five. Harmonic and melodic minor get Chord and Seven. Scales with a different number of notes or no major or minor tonic triad keep their usual controls. The matrix below lists every scale by its source name. Memory practice stays separate.

## Evidence

From the checkout root with Playwright, two terminals, disposable Chromium contexts and muted output. Before implementation the matrix failed with `TypeError: menu.layers is not a function` and the page check failed with `Four Chords in G needs a 3 key` (0 !== 1). Each deliberate colour fault below exited 1. The failure lines are excerpted.

```text
$ node dev/render/face/serve.mjs 41762
The page: http://127.0.0.1:41762/stage.html
Face alone: http://127.0.0.1:41762/
$ export CHROME=/usr/bin/chromium PORT=41762
$ FAULT=color node dev/project/handoffs/jobs/astra-chord-five-seven/matrix.cjs
AssertionError [ERR_ASSERTION]: C major all changed a shared note at 0/0
$ node dev/project/handoffs/jobs/astra-chord-five-seven/matrix.cjs
12 roots × 31 scales. 226 major/minor positions, 2032 total including whole neck, 4969 selections.
3/5/7 major, minor, dorian, phrygian, lydian, mixolydian, dorianFlat2, lydianDominant
none locrian, majorPentatonic, minorPentatonic, blues, lydianAugmented, locrianNatural2, altered, locrianNatural6, ionianSharp5, alteredFlatFlat7, dorianFlat5, lydianAugmentedSharp2, locrianFlatFlat7
3/7 harmonicMinor, melodicMinor, phrygianDominant, mixolydianFlat6, dorianSharp4, lydianSharp2, harmonicMajor, phrygianFlat4, lydianFlat3, mixolydianFlat2
$ node dev/render/face/tools/menu.cjs
closed in C major, standard tuning: campanella (For ukulele and other re-entrant tunings)
checks 5031 failed 0 | choices 31 | old control values 339 | most options behind one choice 6
$ node dev/render/face/tools/no-quiz.cjs
checks 554 failed 0
$ PLANT=glaze node dev/project/handoffs/jobs/astra-chord-five-seven/stage.cjs
AssertionError [ERR_ASSERTION]: retained frets, coordinates, labels and colours
+     glaze: 2,
-     glaze: 1,
$ SHOT=/workspace/screens/chord-five-seven node dev/project/handoffs/jobs/astra-chord-five-seven/stage.cjs
1720 box 3 notes 8/12/17
1720 box 8 notes 8/12/17
1720 box whole notes 36/60/83
1720 all five views, Em to C, frets and clock steady, Show follows C to G
3440 box 3 notes 8/12/17
3440 box 8 notes 8/12/17
3440 box whole notes 36/60/83
3440 all five views, Em to C, frets and clock steady, Show follows G to D
```

The matrix covers the standard guitar in every listed key and eligible CAGED position. The browser checks the flat day view of Four Chords in G, two positions and the whole neck, including the band clock through an actual chord change. The chord reached when leaving the control depends on elapsed time. No hardware, Windows, traced renderer, listening, alternate tuning or exhaustive song playback check.
