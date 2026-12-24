# Jam `why` rewrite · notes (12 December 2026)

Patch: `dev/corpus/polish/patches/jam-why.json`, 56 entries over 169 rows of `dev/src/band/progressions.json`. Only `why` values change. Dry run: `56 ok, 0 refused, in 1 files`. Each entry carries a `check` field with the chord spelling (C major or A minor) that the claims were worked from. `numbers: true` is set only where a digit is added (degree numbers, chord-symbol 7s and 9s, bar numbers in `slow128`).

## Method

Rewritten: every `why` that gave only a name, a genre, an era or a mood, or that was too thin for a reader to learn anything they could hear. Left alone: rows that already name a move (common tones, bass motion, a resolving note), even if they are short. Each rewrite names the move, what it does to the ear and, where there is one, the odd thing, within 20 to 48 words. Songs, styles, people and places are kept only where the old text already had them. No note names appear in the new text (degrees and roman numerals only), because Jam transposes.

## Corrections to existing claims

- **stepdown** (`I V/7 vi IV`): the old text called 1, 7, 6, 4 a stepwise walk. 6 to 4 is a third. The new text says the bass steps 1, 7, 6 and then drops a third to 4.
- **gospelwalk** (`I I7/3 IV #iv°7 I/5 V7 I I`): the old text said the bass climbs by half steps from 1. 1 to 3 is a leap; only 3, 4, ♯4, 5 are half steps. Fixed.
- **porMedio** (`I bII bIII bII`, phrygianDominant): the id says *por medio* (the A-position home), the text named *por arriba* and spelled E–F–G–F (the E position). The new text drops both the position name and the note spelling and describes the bass motion only. Whoever owns the row should decide whether the id or the name is meant; I did not add either.
- **ascend** (`I iii IV V`): the old text said each chord steps up; I to iii is a third. Fixed (1 to 3, then 4, 5).
- **sixeight** (`I iii IV V IV iii ii V`): the old text said stepwise; 1 to 3 and 2 to 5 skip. Fixed.
- **descbass** (`I V/7 vi I/5 IV I/3 ii V`): the old text said one step per bar throughout; the last move, 2 to 5, leaps. Fixed.
- **minormajor** (`imaj7 imaj7 i7 IV7`): the old text said the leading tone never settles. It sinks a half step to ♭7 in bar 3 and on to IV7’s third. Rewritten around that falling line.
- **bIIIaug** (`i bIII+ bVI V7`): the old text called it a descent; the roots go 1, ♭3, ♭6, 5, not down. The audible line is one voice rocking between the root and the leading tone. “Descent” replaced with “rocking”.
- **bossa** (`Imaj7 II7 ii7 V7`): the old text called II7 borrowed; it is the dominant of V (a secondary dominant). The word is dropped.
- **creep** (`I III IV iv`): the old text called both III and iv borrowed. iv is borrowed from minor; III is the dominant of vi. Now “two colours from outside the key”.
- **deceptive**: “The V promises home” broke the canon (chords do not promise). Now “V leans hard toward home”.

## Rows left alone that are borderline

Short but with a hearable move, so kept: `plagal`, `heavy`, `twominor`, `reggae`, `gospel1645`, `emoprog`, `descseven`, `secdom`, `cadencer`, `terrace`, `sevenrock`, `hungarian`, `lydiandom`, `passmoderno`, `gregorywalker`. A second pass could give `hungarian` a chord-level fact (its raised fourth sits in the scale, not in any of its chords) and `sevenrock` one sentence on the chords.

## Rows worth a second look by a player

`folia` (half cadence on V stated as the stopping point), `porMedio` (see above), `tritonemetal` (“as far from home as a root can get”, true by pitch class), `lofiminor` (♯9 described as a minor third held against the major third).
