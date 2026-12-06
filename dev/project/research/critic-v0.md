# The critic v0: the partner against real soloists (brain plan, step 1)

5 December 2026. Tools: `dev/tools/critic/` (`gs_solos.py.txt` takes GuitarSet's 180 solo takes, CC BY 4.0, to note
lists in beats; `partner_solos.js.txt` asks each persona for ten consecutive turns over progressions that suit it, at
GuitarSet's tempi, complexity 2 and 4, four seeds, keeping performed timing: swing warp and feel; `critic.py.txt`
measures both the same way, phrase by phrase). Report: `report-v0.json`.

**Gate (passed):** a plain logistic regression on 19 phrase measures tells real phrases from the partner's at 79%
balanced accuracy (5-fold; 50% would mean it can't). The measures it leans on: phrase length, legato, density.

What gives the partner away, in every style GuitarSet covers (jazz, rock, funk, bossa against latin, singer-
songwriter against folk); dev = (partner - real) / the real players' spread:

| Finding | Real players | Partner | Worst dev |
|---|---|---|---|
| Phrases are half as long | 10-11 beats, 16-20 notes | 4-5 beats, 6-8 notes | -0.6 |
| Too many notes on the beat | 32-40% of onsets | 55-63% | +2.4 (folk) |
| Almost no sixteenths or triplets | 14-31% off the 8th grid | 2-7% | -1.5 (folk) |
| Everything legato, little length contrast | legato 0.85-0.90; duration CV 0.67 (folk) | 0.97-0.99; 0.41 | +1.3 |
| Too few syncopations (rock, folk, bossa) | 16-27% | 4-16% | -0.9 |
| ...but too many in jazz | 29% | 42% | +0.7 |
| Narrow range (funk, rock) | 12 semitones | 7-7.6 | -0.8 |
| Too many leaps (bossa, folk) | 6-7% of intervals | 16-18% | +1.1 |
| Jazz swings less than GuitarSet's jazz players | 1.80 | 1.44 | -0.7 |
| Funk is too diatonic | 17% chromatic | 4% | -0.8 |

**Cautions.** Six players in one lab, over fixed progressions; the partner trades two-bar turns, so some of the
phrase-length gap is its role (a continuous solo over a band is a different job, and the brain plan's step 2
separates it). GuitarSet's note ends come from its annotation and may run short, which flatters the legato gap.
No free reference yet for metal, blues, country or sax; the Weimar Jazz Database (jazz, many horn solos) is next.

## Sax: the partner against 271 real saxophonists (5 Dec)

`wjd_solos.py.txt` takes the Weimar Jazz Database's saxophone solos (80 alto, 157 tenor, 23 soprano, 11 baritone;
bebop to fusion) with each note's loudness; `idiom.py.txt` measures horn idiom phrase by phrase (8,012 real phrases)
against the partner played on its alto sax in four styles. Medians; in brackets, real players' spreads away:

| Measure | Real saxophonists | Partner (jazz / metal / rock / blues on sax) |
|---|---|---|
| Phrase length | 2.25 s | 2.0-2.5 s (fine) |
| Breath between phrases | 0.6 s | 1.0-2.0 s (+0.6 to +2.2: trading turns, not a solo) |
| On the beat | 23% | 40-57% (+1.2 to +2.4) |
| Off the 8th grid (runs, triplets) | 44% | 0-25% (-0.9 to -2.2) |
| Articulation (length over spacing) | 0.84 | 1.0-1.07 (+2 to +2.9: no tonguing) |
| Chromatic | 25% | 0% except blues (-1.3) |
| Register, range per phrase | MIDI 64.5, 12 semitones | 67-68, 7-10 |
| Louder when higher (correlation) | 0.33 | 0.23-0.58 (fine) |

The partner on sax is a guitarist's phrasing on a horn, which is the failure Chris named. The measured body habits
(articulation, phrase and breath in seconds, register) are now in `IDIOMS.wind` in `partner.js`, unused until step 4.
