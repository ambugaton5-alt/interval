---
domain: reading
id: BTS-CREEP
title: "Creep: the note that creeps up a fret at a time"
slug: creep-inside-the-four-chords
kind: song
topic: "Chords & Harmony"
instrument: guitar
kicker: Behind the Song · Radiohead · 13 min
minutes: 13
chapters: 5
edition: BTS-CREEP.3
fresh: true
summary: Two of its four chords aren’t in the key, and both are there to move one note a single fret. Follow that note up string 2 and back down, hear why the outsiders sound right, then steal the trick for a song of your own.
related: [BTS-MIAB, BTS-EVERLONG, E09, E07, E19, N02]
keywords:
  - creep
  - radiohead
  - four chords
  - behind the song
  - borrowed chord
  - minor iv
  - chromatic mediant
  - secondary dominant
  - voice leading
  - chromatic line
  - enharmonic
  - power chords
  - barre chords
asks:
  - why are B major and C minor in Creep
  - how do the chords of Creep work
  - what key is Creep by Radiohead in
  - why is D sharp the same fret as E flat in Creep
  - how to solo over Creep chord changes
tools:
  - "Inspect in Chord X-Ray | #/fretboard/chords?key=G&scale=major&from=library | chord-xray"
  - "Compare parallel G minor on Mode Rule | #/fretboard/modes?tonic=G&view=parallel&from=library | mode-rule"
  - "Keep the loop going in Fade & Carry | #/practice/fade-carry?level=1&from=library | fade-carry"
  - "Jam I – III – IV – iv | #/jam?key=G&mode=major&bars=I%20III%20IV%20iv&tempo=92&meter=4/4&style=rock&ret=BTS-CREEP%23creep-jam&from=library | jam"
sources:
  - "Open Music Theory — Puff & I–III–IV–iv harmonic schemas | https://viva.pressbooks.pub/openmusictheory/chapter/puff-schemas/"
  - "Music Theory Online (Aziz, 2022) — Raised fifth and lowered sixth in Creep | https://www.mtosmt.org/issues/mto.22.28.2/mto.22.28.2.aziz.html"
  - "Multimodal Musicianship — Parallel mode mixture & borrowed minor iv | https://pressbooks.macalester.digital/multimodalmusicianship/chapter/mode-mixture/"
---

Tap these two chords. Same shape, one finger different. One of them belongs to the key of G and one doesn’t. Which one sounds like it’s going somewhere?

[[tool chords id=creep-open-pair title="Two chords on B" chords="Bm:x24432,B:x24442" name=no under=strings lead="Tap each chart and listen to the top of the chord. One settles. The other leans."]]

The second one leans, and it’s the one **Creep** chooses. B major isn’t in the key of G: its D♯ sits in the gap between D and E, a fret G major never uses. Neither is the C minor two bars later. Two chords out of four from outside the key, and both are there for the same reason: to move one note by a single fret.

You can find that note in grips you may already play. Hold G, B, C and Cm as barre chords and watch string 2: fret 3, fret 4, fret 5, fret 4, then home to 3. The note creeps up a fret at a time and slinks back down. The song took its title from somewhere else, but the harmony earns it too.

```iv-tool
{
  "tool": "play",
  "id": "creep-jam",
  "name": "Creep’s four chords · G, B, C, Cm",
  "key": "G",
  "mode": "major",
  "bars": "I III IV iv",
  "tempo": 92,
  "meter": "4/4",
  "style": "indie",
  "grips": "G:355433,B:x24442,C:x35553,Cm:x35543",
  "practice": 2,
  "set": "G,B,C,Cm",
  "keep": {
    "label": "Keep study arrangement"
  },
  "lead": "Press **Play along** and follow the top of each chord. Tap a chart to hear its strings one at a time."
}
```

```iv-video
id: creep-video
youtube: XFkzRNyygfk
title: Official recording · Radiohead — Creep (1992)
lead: Keep the recording close. Each chapter sends you back to one moment in it.
credit: Official Radiohead upload via YouTube privacy-enhanced player (youtube-nocookie.com).
checkpoints:
  - 0:00 | The loop on its own | 0:00 — Can you follow the top note through all four chords?
  - 0:19 | C to C minor | 0:19 — One note sinks a fret. Listen for the chord going dark.
  - 0:58 | The chorus | 0:58 — Distortion everywhere. Is the change to C minor still there?
```

> **Teaching reduction notice:** This study reduces the song to its four chords and the one line that runs through them. Everything you play below is an original Interval study arrangement, never a tablature, score or lyric transcription of the recording.

## 1. Put the key back {#creep-outside}

*“If the song is in G major, why are B major and C minor here?”*

Start from what the key would give you. Build a chord on B from G major’s notes and you get B minor. Build one on C and you get C major. A well-behaved song in G would go G, Bm, C, C. Creep changes one note in each outsider: D rises to D♯ and turns Bm into B, and E sinks to E♭ and turns the second C into Cm.

Switch each one back below. The loop keeps time while you swap, so you can hear one change at a time, then both.

```iv-lab
{
  "kind": "neck",
  "id": "creep-ch2-combinator",
  "kicker": "Chapter 1 · Put the key back",
  "title": "Swap each outsider for the chord the key would give you",
  "tonic": "G",
  "scale": "major",
  "tuning": "standard",
  "neck": {
    "from": 1,
    "to": 7
  },
  "exact": true,
  "bpm": 88,
  "play": "seq",
  "playLabel": "Play the loop",
  "matrix": {
    "autoPlay": true,
    "a": {
      "label": "Bar 2",
      "options": [
        {
          "id": "Bm",
          "label": "Bm (D♮)"
        },
        {
          "id": "B",
          "label": "B (D♯)"
        }
      ]
    },
    "b": {
      "label": "Bar 4",
      "options": [
        {
          "id": "C",
          "label": "C (E♮)"
        },
        {
          "id": "Cm",
          "label": "Cm (E♭)"
        }
      ]
    }
  },
  "keep": {
    "label": "Keep chosen harmonic variant"
  },
  "states": [
    {
      "id": "Bm_C",
      "label": "G – Bm – C – C",
      "contacts": [
        [
          4,
          5
        ],
        [
          3,
          4
        ],
        [
          2,
          3
        ],
        [
          4,
          4
        ],
        [
          2,
          5
        ],
        [
          3,
          5
        ]
      ],
      "refs": [
        [
          "Chords",
          "G – Bm – C – C"
        ],
        [
          "Outside the key",
          "Nothing"
        ]
      ],
      "seq": [
        {
          "contacts": [
            [
              4,
              5
            ],
            [
              3,
              4
            ],
            [
              2,
              3
            ]
          ],
          "bass": "G2",
          "at": 0,
          "len": 2.1
        },
        {
          "contacts": [
            [
              4,
              4
            ],
            [
              3,
              4
            ],
            [
              2,
              3
            ]
          ],
          "bass": "B2",
          "at": 2.2,
          "len": 2.1
        },
        {
          "contacts": [
            [
              4,
              5
            ],
            [
              3,
              5
            ],
            [
              2,
              5
            ]
          ],
          "bass": "C3",
          "at": 4.4,
          "len": 2.1
        },
        {
          "contacts": [
            [
              4,
              5
            ],
            [
              3,
              5
            ],
            [
              2,
              5
            ]
          ],
          "bass": "C3",
          "at": 6.6,
          "len": 2.4
        }
      ],
      "beats": 9.4,
      "listen": "Everything from G major. The top note sits on D for two bars, steps up to E and stays there. Nothing creeps."
    },
    {
      "id": "B_C",
      "label": "G – B – C – C",
      "contacts": [
        [
          4,
          5
        ],
        [
          3,
          4
        ],
        [
          2,
          3
        ],
        [
          4,
          4
        ],
        [
          2,
          4
        ],
        [
          2,
          5
        ],
        [
          3,
          5
        ]
      ],
      "emph": [
        "♯5"
      ],
      "refs": [
        [
          "Chords",
          "G – B – C – C"
        ],
        [
          "Changed",
          "Bar 2: D → D♯"
        ]
      ],
      "seq": [
        {
          "contacts": [
            [
              4,
              5
            ],
            [
              3,
              4
            ],
            [
              2,
              3
            ]
          ],
          "bass": "G2",
          "at": 0,
          "len": 2.1
        },
        {
          "contacts": [
            [
              4,
              4
            ],
            [
              3,
              4
            ],
            [
              2,
              4
            ]
          ],
          "bass": "B2",
          "at": 2.2,
          "len": 2.1
        },
        {
          "contacts": [
            [
              4,
              5
            ],
            [
              3,
              5
            ],
            [
              2,
              5
            ]
          ],
          "bass": "C3",
          "at": 4.4,
          "len": 2.1
        },
        {
          "contacts": [
            [
              4,
              5
            ],
            [
              3,
              5
            ],
            [
              2,
              5
            ]
          ],
          "bass": "C3",
          "at": 6.6,
          "len": 2.4
        }
      ],
      "beats": 9.4,
      "listen": "D rises to D♯ in bar 2 and keeps rising into C’s E. Then the line stops climbing and sits."
    },
    {
      "id": "Bm_Cm",
      "label": "G – Bm – C – Cm",
      "contacts": [
        [
          4,
          5
        ],
        [
          3,
          4
        ],
        [
          2,
          3
        ],
        [
          4,
          4
        ],
        [
          3,
          5
        ],
        [
          2,
          5
        ],
        [
          2,
          4
        ]
      ],
      "emph": [
        "♭6"
      ],
      "refs": [
        [
          "Chords",
          "G – Bm – C – Cm"
        ],
        [
          "Changed",
          "Bar 4: E → E♭"
        ]
      ],
      "seq": [
        {
          "contacts": [
            [
              4,
              5
            ],
            [
              3,
              4
            ],
            [
              2,
              3
            ]
          ],
          "bass": "G2",
          "at": 0,
          "len": 2.1
        },
        {
          "contacts": [
            [
              4,
              4
            ],
            [
              3,
              4
            ],
            [
              2,
              3
            ]
          ],
          "bass": "B2",
          "at": 2.2,
          "len": 2.1
        },
        {
          "contacts": [
            [
              4,
              5
            ],
            [
              3,
              5
            ],
            [
              2,
              5
            ]
          ],
          "bass": "C3",
          "at": 4.4,
          "len": 2.1
        },
        {
          "contacts": [
            [
              4,
              5
            ],
            [
              3,
              5
            ],
            [
              2,
              4
            ]
          ],
          "bass": "C3",
          "at": 6.6,
          "len": 2.4
        }
      ],
      "beats": 9.4,
      "listen": "Bar 2 stays inside the key. The surprise waits for bar 4, where E sinks a fret to E♭ and leans back down to D."
    },
    {
      "id": "B_Cm",
      "label": "G – B – C – Cm",
      "contacts": [
        [
          4,
          5
        ],
        [
          3,
          4
        ],
        [
          2,
          3
        ],
        [
          4,
          4
        ],
        [
          2,
          4
        ],
        [
          3,
          5
        ],
        [
          2,
          5
        ]
      ],
      "emph": [
        "♯5",
        "♭6"
      ],
      "refs": [
        [
          "Chords",
          "G – B – C – Cm"
        ],
        [
          "Changed",
          "D → D♯ in bar 2, E → E♭ in bar 4"
        ]
      ],
      "seq": [
        {
          "contacts": [
            [
              4,
              5
            ],
            [
              3,
              4
            ],
            [
              2,
              3
            ]
          ],
          "bass": "G2",
          "at": 0,
          "len": 2.1
        },
        {
          "contacts": [
            [
              4,
              4
            ],
            [
              3,
              4
            ],
            [
              2,
              4
            ]
          ],
          "bass": "B2",
          "at": 2.2,
          "len": 2.1
        },
        {
          "contacts": [
            [
              4,
              5
            ],
            [
              3,
              5
            ],
            [
              2,
              5
            ]
          ],
          "bass": "C3",
          "at": 4.4,
          "len": 2.1
        },
        {
          "contacts": [
            [
              4,
              5
            ],
            [
              3,
              5
            ],
            [
              2,
              4
            ]
          ],
          "bass": "C3",
          "at": 6.6,
          "len": 2.4
        }
      ],
      "beats": 9.4,
      "listen": "Both changes: D, D♯, E, then E♭ and home to D. Up a fret at a time, back a fret at a time. That’s Creep."
    }
  ]
}
```

Which change jumped out first? A chord going dark tends to be louder news than one getting brighter, so if it was the C minor, your ears are in good company. Either way, each outsider differs from the key’s chord by one note, and both of those notes sit on string 2.

[[checkpoint id=creep-cp-ch2 youtube=XFkzRNyygfk at=0:19 title="C to C minor (0:19)" listen="Listen for the chord going dark. One note sinks a fret, E to E♭, then everything settles back on G. Can you hum the note that moved?"]]

## 2. One note, one fret at a time {#creep-line}

*“The chord names jump all over the neck. How far does your hand have to move?”*

Barely. Pull the parts apart and listen to each one alone. The bass leaps from G up to B, steps to C and drops back down. String 2 plays frets 3, 4, 5, 4, 3, and that’s all it ever does.

```iv-lab
{
  "kind": "neck",
  "id": "creep-ch3-isolator",
  "kicker": "Chapter 2 · Pull the parts apart",
  "title": "The bass leaps, the line creeps",
  "tonic": "G",
  "scale": "major",
  "tuning": "standard",
  "neck": {
    "from": 1,
    "to": 7
  },
  "exact": true,
  "bpm": 84,
  "play": "seq",
  "stateLabel": "Layer",
  "keep": {
    "label": "Keep D/G/B close-voice route"
  },
  "states": [
    {
      "id": "bass-only",
      "label": "1 · The bass alone",
      "contacts": [
        [
          6,
          3
        ],
        [
          5,
          2
        ],
        [
          5,
          3
        ]
      ],
      "playLabel": "Play the bass",
      "refs": [
        [
          "Bass",
          "G2 → B2 → C3 → C3 → G2"
        ]
      ],
      "seq": [
        [
          6,
          3,
          0,
          1.9,
          0.82
        ],
        [
          5,
          2,
          2,
          1.9,
          0.82
        ],
        [
          5,
          3,
          4,
          1.9,
          0.82
        ],
        [
          5,
          3,
          6,
          1.9,
          0.82
        ],
        [
          6,
          3,
          8,
          2.4,
          0.85
        ]
      ],
      "beats": 10.6,
      "listen": "The roots jump: G up to B, a step to C, then a drop back down to G. The bass covers ground."
    },
    {
      "id": "upper-only",
      "label": "2 · String 2 alone",
      "contacts": [
        [
          2,
          3
        ],
        [
          2,
          4
        ],
        [
          2,
          5
        ]
      ],
      "playLabel": "Play string 2",
      "refs": [
        [
          "String 2",
          "D4 → D♯4 → E4 → E♭4 → D4"
        ]
      ],
      "seq": [
        [
          2,
          3,
          0,
          1.9,
          0.86
        ],
        [
          2,
          4,
          2,
          1.9,
          0.86
        ],
        [
          2,
          5,
          4,
          1.9,
          0.86
        ],
        [
          2,
          4,
          6,
          1.9,
          0.86
        ],
        [
          2,
          3,
          8,
          2.4,
          0.88
        ]
      ],
      "beats": 10.6,
      "listen": "Frets 3, 4, 5, 4, 3. Two frets up and two frets back, and that’s the whole tune of the harmony."
    },
    {
      "id": "triads-nobass",
      "label": "3 · The chords without the bass",
      "contacts": [
        [
          4,
          5
        ],
        [
          3,
          4
        ],
        [
          2,
          3
        ],
        [
          4,
          4
        ],
        [
          2,
          4
        ],
        [
          3,
          5
        ],
        [
          2,
          5
        ]
      ],
      "playLabel": "Play the chords",
      "refs": [
        [
          "Grips",
          "G · B/F♯ · C/G · Cm/G"
        ]
      ],
      "seq": [
        {
          "contacts": [
            [
              4,
              5
            ],
            [
              3,
              4
            ],
            [
              2,
              3
            ]
          ],
          "at": 0,
          "len": 1.9
        },
        {
          "contacts": [
            [
              4,
              4
            ],
            [
              3,
              4
            ],
            [
              2,
              4
            ]
          ],
          "at": 2,
          "len": 1.9
        },
        {
          "contacts": [
            [
              4,
              5
            ],
            [
              3,
              5
            ],
            [
              2,
              5
            ]
          ],
          "at": 4,
          "len": 1.9
        },
        {
          "contacts": [
            [
              4,
              5
            ],
            [
              3,
              5
            ],
            [
              2,
              4
            ]
          ],
          "at": 6,
          "len": 1.9
        },
        {
          "contacts": [
            [
              4,
              5
            ],
            [
              3,
              4
            ],
            [
              2,
              3
            ]
          ],
          "at": 8,
          "len": 2.4
        }
      ],
      "beats": 10.6,
      "listen": "The three upper notes move so little that the chords seem to slide rather than change. With the bass gone, F♯ and G end up at the bottom, so the grips become inversions: B/F♯, C/G and Cm/G."
    },
    {
      "id": "full-ensemble",
      "label": "4 · Everything together",
      "contacts": [
        [
          6,
          3
        ],
        [
          5,
          2
        ],
        [
          5,
          3
        ],
        [
          4,
          5
        ],
        [
          3,
          4
        ],
        [
          2,
          3
        ],
        [
          4,
          4
        ],
        [
          2,
          4
        ],
        [
          3,
          5
        ],
        [
          2,
          5
        ]
      ],
      "playLabel": "Play everything",
      "refs": [
        [
          "Grips",
          "5-4-3 → 4-4-4 → 5-5-5 → 5-5-4"
        ],
        [
          "Chords",
          "G → B → C → Cm"
        ]
      ],
      "seq": [
        {
          "contacts": [
            [
              4,
              5
            ],
            [
              3,
              4
            ],
            [
              2,
              3
            ]
          ],
          "bass": "G2",
          "at": 0,
          "len": 1.9
        },
        {
          "contacts": [
            [
              4,
              4
            ],
            [
              3,
              4
            ],
            [
              2,
              4
            ]
          ],
          "bass": "B2",
          "at": 2,
          "len": 1.9
        },
        {
          "contacts": [
            [
              4,
              5
            ],
            [
              3,
              5
            ],
            [
              2,
              5
            ]
          ],
          "bass": "C3",
          "at": 4,
          "len": 1.9
        },
        {
          "contacts": [
            [
              4,
              5
            ],
            [
              3,
              5
            ],
            [
              2,
              4
            ]
          ],
          "bass": "C3",
          "at": 6,
          "len": 1.9
        },
        {
          "contacts": [
            [
              4,
              5
            ],
            [
              3,
              4
            ],
            [
              2,
              3
            ]
          ],
          "bass": "G2",
          "at": 8,
          "len": 2.4
        }
      ],
      "beats": 10.6,
      "listen": "Bass back in. The roots leap and the top creeps, at the same time, in the same four bars."
    }
  ]
}
```

That’s the whole trick in one sentence: the chord names travel, and the notes inside them hardly move. Now step through it bar by bar and watch which fingers stay where they are.

```iv-lab
{
  "kind": "neck",
  "id": "creep-thread",
  "kicker": "Chapter 2 · Bar by bar",
  "title": "What moves, what stays, and one fret with two names",
  "tonic": "G",
  "scale": "major",
  "tuning": "standard",
  "neck": {
    "from": 1,
    "to": 7
  },
  "compare": "prev",
  "shared": "prev",
  "exact": true,
  "through": true,
  "throughLabel": "Play all 4 bars",
  "bpm": 86,
  "play": "chord",
  "predict": {
    "q": "Bar 2 and bar 4 put your finger on the same fret: string 2, fret 4. It’s called <strong>D♯</strong> in one bar and <strong>E♭</strong> in the other. Same sound, so why two names?",
    "cta": "I’ve guessed. Show me.",
    "a": "The name follows the chord, not the fret. Over <strong>B</strong> (B, D♯, F♯) the note is B’s third, and thirds are counted in letters: B, C, D, so it has to be a kind of D. Over <strong>Cm</strong> (C, E♭, G) it’s C’s third: C, D, E, so it has to be a kind of E. One sound, two jobs, and the job decides the spelling. The name also tells you where the note is heading: D♯ wants to rise to E and E♭ wants to sink to D, which is exactly what Creep makes each one do.",
    "state": "cm-iv"
  },
  "states": [
    {
      "id": "g-home",
      "label": "Bar 1 · G",
      "root": "G",
      "contacts": [
        [
          6,
          3,
          "bass"
        ],
        [
          4,
          5,
          "mid1"
        ],
        [
          3,
          4,
          "mid2"
        ],
        [
          2,
          3,
          "thread"
        ]
      ],
      "refs": [
        [
          "Grip",
          "5–4–3"
        ],
        [
          "String 2",
          "D4, the fifth of G"
        ]
      ],
      "listen": "Home. G, B and D on frets 5, 4 and 3, over a low G."
    },
    {
      "id": "b-sec-dom",
      "label": "Bar 2 · B",
      "root": "B",
      "voiceFromPrev": true,
      "contacts": [
        [
          5,
          2,
          "bass"
        ],
        [
          4,
          4,
          "mid1"
        ],
        [
          3,
          4,
          "mid2"
        ],
        [
          2,
          4,
          "thread"
        ]
      ],
      "refs": [
        [
          "Grip",
          "4–4–4"
        ],
        [
          "String 2",
          "D♯4, the third of B"
        ]
      ],
      "changed": "G slips down a fret to F♯, and D climbs a fret to D♯.",
      "stayed": "B, on string 3 at fret 4. It was G’s third; now it’s B’s root.",
      "listen": "Two notes move a fret in opposite directions around one that stays put. On string 2, fret 4 is D♯ here, the third of B, and it wants to keep climbing."
    },
    {
      "id": "c-subdom",
      "label": "Bar 3 · C",
      "root": "C",
      "voiceFromPrev": true,
      "contacts": [
        [
          5,
          3,
          "bass"
        ],
        [
          4,
          5,
          "mid1"
        ],
        [
          3,
          5,
          "mid2"
        ],
        [
          2,
          5,
          "thread"
        ]
      ],
      "refs": [
        [
          "Grip",
          "5–5–5"
        ],
        [
          "String 2",
          "E4, the third of C"
        ]
      ],
      "changed": "All three notes climb one fret together.",
      "stayed": "The shape: still a straight line across three strings.",
      "listen": "F♯ to G, B to C, D♯ to E. The climb finishes on E, the third of C."
    },
    {
      "id": "cm-iv",
      "label": "Bar 4 · Cm",
      "root": "C",
      "frameScale": "minor",
      "voiceFromPrev": true,
      "contacts": [
        [
          5,
          3,
          "bass"
        ],
        [
          4,
          5,
          "mid1"
        ],
        [
          3,
          5,
          "mid2"
        ],
        [
          2,
          4,
          "thread"
        ]
      ],
      "refs": [
        [
          "Grip",
          "5–5–4"
        ],
        [
          "String 2",
          "E♭4, the minor third of C"
        ]
      ],
      "changed": "Only string 2 moves, back down a fret to E♭. Then C falls to B, E♭ falls to D, and G holds still into bar 1.",
      "stayed": "G and C on fret 5.",
      "listen": "Your finger is back on string 2, fret 4. Last time it was D♯. Now it’s E♭, the minor third of C, and it sinks home to D."
    }
  ]
}
```

## 3. Why the outsiders sound right {#creep-why}

*“D♯ isn’t in G major. So why doesn’t it sound wrong?”*

Because a note doesn’t answer to the key alone. It answers to whatever chord is sounding under it. Hold one note, change the chord, and listen for which pairs settle and which rub.

```iv-lab
{
  "kind": "neck",
  "id": "creep-ch6-job",
  "kicker": "Chapter 3 · One note, two chords",
  "title": "Hold D or D♯ and switch the chord underneath",
  "tonic": "G",
  "scale": "major",
  "tuning": "standard",
  "neck": {
    "from": 1,
    "to": 6
  },
  "exact": true,
  "bpm": 78,
  "versions": [
    {
      "id": "matrix-test",
      "label": "Switch note and chord",
      "matrix": {
        "autoPlay": true,
        "a": {
          "label": "Your note",
          "options": [
            {
              "id": "D",
              "label": "D (fret 3)"
            },
            {
              "id": "Ds",
              "label": "D♯ (fret 4)"
            }
          ]
        },
        "b": {
          "label": "The chord",
          "options": [
            {
              "id": "G",
              "label": "G"
            },
            {
              "id": "B",
              "label": "B"
            }
          ]
        }
      },
      "states": [
        {
          "id": "D_G",
          "label": "D over G major",
          "root": "G",
          "play": "held",
          "chord": {
            "contacts": [
              [
                6,
                3
              ],
              [
                4,
                5
              ],
              [
                3,
                4
              ]
            ]
          },
          "held": [
            2,
            3
          ],
          "role": "5 of G",
          "refs": [
            [
              "Chord",
              "G"
            ],
            [
              "D is",
              "the fifth"
            ]
          ],
          "listen": "D is G’s fifth. In the key and in the chord: as settled as a note gets."
        },
        {
          "id": "D_B",
          "label": "D over B major",
          "root": "B",
          "play": "held",
          "chord": {
            "contacts": [
              [
                5,
                2
              ],
              [
                4,
                4
              ],
              [
                3,
                4
              ]
            ]
          },
          "held": [
            2,
            3
          ],
          "role": "♭3 / ♯9 rub against B",
          "refs": [
            [
              "Chord",
              "B"
            ],
            [
              "D is",
              "a clash with D♯"
            ]
          ],
          "listen": "Same fret, new chord, and now D rubs against B’s own third, D♯, one fret above it."
        },
        {
          "id": "Ds_G",
          "label": "D♯ over G major",
          "root": "G",
          "play": "held",
          "chord": {
            "contacts": [
              [
                6,
                3
              ],
              [
                4,
                5
              ],
              [
                3,
                4
              ]
            ]
          },
          "held": [
            2,
            4
          ],
          "role": "♯5 tension over G",
          "refs": [
            [
              "Chord",
              "G"
            ],
            [
              "D♯ is",
              "outside the chord"
            ]
          ],
          "listen": "Over G, D♯ sounds restless. It isn’t in the chord, and it pushes up toward E."
        },
        {
          "id": "Ds_B",
          "label": "D♯ over B major",
          "root": "B",
          "play": "held",
          "chord": {
            "contacts": [
              [
                5,
                2
              ],
              [
                4,
                4
              ],
              [
                3,
                4
              ]
            ]
          },
          "held": [
            2,
            4
          ],
          "role": "Major 3rd of B",
          "refs": [
            [
              "Chord",
              "B"
            ],
            [
              "D♯ is",
              "the third"
            ]
          ],
          "listen": "Over B, the outsider is home. D♯ isn’t in G major, but it’s B’s third, and while B is sounding the chord wins."
        }
      ]
    },
    {
      "id": "resolve-tension",
      "label": "Lean, then resolve",
      "states": [
        {
          "id": "d-lean-ds",
          "label": "Lean on D, then rise to D♯",
          "root": "B",
          "play": "seq",
          "playLabel": "Hear D → D♯ resolution",
          "contacts": [
            [
              5,
              2
            ],
            [
              4,
              4
            ],
            [
              3,
              4
            ],
            [
              2,
              3
            ],
            [
              2,
              4
            ]
          ],
          "refs": [
            [
              "Chord",
              "B"
            ],
            [
              "Move",
              "D → D♯"
            ]
          ],
          "seq": [
            {
              "contacts": [
                [
                  5,
                  2
                ],
                [
                  4,
                  4
                ],
                [
                  3,
                  4
                ]
              ],
              "at": 0,
              "len": 3.8
            },
            [
              2,
              3,
              0.5,
              1.1,
              0.85
            ],
            [
              2,
              4,
              1.7,
              2.1,
              0.9
            ]
          ],
          "beats": 4.2,
          "listen": "Play D over B on purpose, then let it rise a fret into D♯. The rub turns into a lean, and the fret you move is the creep itself."
        }
      ]
    }
  ]
}
```

So the B chord is there to make D♯ sound right. And D♯ has a direction: one fret up is E. Normally B major delivers that E with E minor, the chord the key of G expects next. Creep delivers it with C major instead.

```iv-lab
{
  "kind": "neck",
  "id": "creep-ch7-applied",
  "kicker": "Chapter 3 · Two places to land",
  "title": "B promises E, and Creep keeps the promise under a different chord",
  "tonic": "G",
  "scale": "major",
  "tuning": "standard",
  "neck": {
    "from": 2,
    "to": 7
  },
  "exact": true,
  "bpm": 82,
  "play": "seq",
  "states": [
    {
      "id": "b-to-em",
      "label": "1 · What the key expects: B to Em",
      "contacts": [
        [
          4,
          4
        ],
        [
          3,
          4
        ],
        [
          2,
          4
        ],
        [
          4,
          5
        ],
        [
          2,
          5
        ]
      ],
      "playLabel": "Play B → Em",
      "refs": [
        [
          "Expected",
          "B → Em"
        ],
        [
          "Middle note",
          "B stays"
        ]
      ],
      "seq": [
        {
          "contacts": [
            [
              4,
              4
            ],
            [
              3,
              4
            ],
            [
              2,
              4
            ]
          ],
          "bass": "B2",
          "at": 0,
          "len": 2.1
        },
        {
          "contacts": [
            [
              4,
              5
            ],
            [
              3,
              4
            ],
            [
              2,
              5
            ]
          ],
          "bass": "E2",
          "at": 2.2,
          "len": 2.6
        }
      ],
      "beats": 5,
      "listen": "D♯ rises to E, F♯ rises to G, and the middle note, B, stays. A tidy landing on E minor."
    },
    {
      "id": "b-to-c",
      "label": "2 · What Creep does: B to C",
      "contacts": [
        [
          4,
          4
        ],
        [
          3,
          4
        ],
        [
          2,
          4
        ],
        [
          4,
          5
        ],
        [
          3,
          5
        ],
        [
          2,
          5
        ]
      ],
      "playLabel": "Play B → C",
      "refs": [
        [
          "Creep",
          "B → C"
        ],
        [
          "Middle note",
          "B rises to C"
        ]
      ],
      "seq": [
        {
          "contacts": [
            [
              4,
              4
            ],
            [
              3,
              4
            ],
            [
              2,
              4
            ]
          ],
          "bass": "B2",
          "at": 0,
          "len": 2.1
        },
        {
          "contacts": [
            [
              4,
              5
            ],
            [
              3,
              5
            ],
            [
              2,
              5
            ]
          ],
          "bass": "C3",
          "at": 2.2,
          "len": 2.6
        }
      ],
      "beats": 5,
      "listen": "The same top note arrives, E, and F♯ still rises to G. This time the middle note moves too, B up to C, and the landing turns out major. Promise kept, chord swapped."
    },
    {
      "id": "chrom-mediant",
      "label": "3 · The jump before it: G to B",
      "contacts": [
        [
          4,
          5
        ],
        [
          3,
          4
        ],
        [
          2,
          3
        ],
        [
          4,
          4
        ],
        [
          2,
          4
        ]
      ],
      "playLabel": "Play G → B",
      "refs": [
        [
          "Shared note",
          "B"
        ],
        [
          "The others",
          "one fret each"
        ]
      ],
      "seq": [
        {
          "contacts": [
            [
              4,
              5
            ],
            [
              3,
              4
            ],
            [
              2,
              3
            ]
          ],
          "bass": "G2",
          "at": 0,
          "len": 2.1
        },
        {
          "contacts": [
            [
              4,
              4
            ],
            [
              3,
              4
            ],
            [
              2,
              4
            ]
          ],
          "bass": "B2",
          "at": 2.2,
          "len": 2.6
        }
      ],
      "beats": 5,
      "listen": "Two major chords with roots four frets apart, sharing one note, B. The other two notes each move a single fret."
    }
  ]
}
```

The names come last, because now they name sounds you’ve already played. C minor is **borrowed** from G minor, the key with the same home note and a darker scale, where C minor lives naturally. G to B, two major chords whose roots sit a major third apart and share one note, is a **chromatic mediant**. And B heading for E minor but landing on C is a **deceptive** move. Three names for one note creeping a fret at a time, which is theory being thorough.

## 4. Take the thirds away {#creep-thirds}

*“What happens to the song if the guitar plays only power chords?”*

Every note that creeps is a third: D♯ is B’s, E is C’s, E♭ is C minor’s. Power chords keep only roots and fifths. Guess what happens to bars 3 and 4 before you press Play.

```iv-lab
{
  "kind": "neck",
  "id": "creep-ch5-power",
  "kicker": "Chapter 4 · No thirds",
  "title": "Power chords only, then the line back on top",
  "tonic": "G",
  "scale": "major",
  "tuning": "standard",
  "neck": {
    "from": 1,
    "to": 7
  },
  "exact": true,
  "bpm": 88,
  "play": "seq",
  "keep": {
    "label": "Keep split-part power chord + upper line"
  },
  "states": [
    {
      "id": "power-only",
      "label": "1 · Power chords only",
      "contacts": [
        [
          6,
          3
        ],
        [
          5,
          5
        ],
        [
          4,
          5
        ],
        [
          5,
          2
        ],
        [
          4,
          4
        ],
        [
          3,
          4
        ],
        [
          5,
          3
        ],
        [
          3,
          5
        ]
      ],
      "playLabel": "Play power chords",
      "refs": [
        [
          "Chords",
          "G5 – B5 – C5 – C5"
        ],
        [
          "String 2 line",
          "Gone"
        ]
      ],
      "seq": [
        {
          "contacts": [
            [
              6,
              3
            ],
            [
              5,
              5
            ],
            [
              4,
              5
            ]
          ],
          "at": 0,
          "len": 1.9
        },
        {
          "contacts": [
            [
              5,
              2
            ],
            [
              4,
              4
            ],
            [
              3,
              4
            ]
          ],
          "at": 2,
          "len": 1.9
        },
        {
          "contacts": [
            [
              5,
              3
            ],
            [
              4,
              5
            ],
            [
              3,
              5
            ]
          ],
          "at": 4,
          "len": 1.9
        },
        {
          "contacts": [
            [
              5,
              3
            ],
            [
              4,
              5
            ],
            [
              3,
              5
            ]
          ],
          "at": 6,
          "len": 2.2
        }
      ],
      "beats": 8.5,
      "listen": "Bars 3 and 4 are now the same chord, C5 and C5. The change from C to C minor has vanished, because the note that made it is gone."
    },
    {
      "id": "power-plus-line",
      "label": "2 · Put the line on top",
      "contacts": [
        [
          6,
          3
        ],
        [
          5,
          5
        ],
        [
          5,
          2
        ],
        [
          4,
          4
        ],
        [
          5,
          3
        ],
        [
          4,
          5
        ],
        [
          2,
          3
        ],
        [
          2,
          4
        ],
        [
          2,
          5
        ]
      ],
      "playLabel": "Play with the line",
      "refs": [
        [
          "Lower part",
          "G5 – B5 – C5 – C5"
        ],
        [
          "Line",
          "D → D♯ → E → E♭"
        ]
      ],
      "seq": [
        {
          "contacts": [
            [
              6,
              3
            ],
            [
              5,
              5
            ],
            [
              2,
              3
            ]
          ],
          "at": 0,
          "len": 1.9
        },
        {
          "contacts": [
            [
              5,
              2
            ],
            [
              4,
              4
            ],
            [
              2,
              4
            ]
          ],
          "at": 2,
          "len": 1.9
        },
        {
          "contacts": [
            [
              5,
              3
            ],
            [
              4,
              5
            ],
            [
              2,
              5
            ]
          ],
          "at": 4,
          "len": 1.9
        },
        {
          "contacts": [
            [
              5,
              3
            ],
            [
              4,
              5
            ],
            [
              2,
              4
            ]
          ],
          "at": 6,
          "len": 2.2
        }
      ],
      "beats": 8.5,
      "listen": "Put D, D♯, E and E♭ back above the power chords and the whole progression returns: one line is carrying the harmony. Over G5 the line plays D, the fifth, so G is still neither major nor minor until it gets its B."
    },
    {
      "id": "power-full-qualities",
      "label": "3 · Give G its third",
      "contacts": [
        [
          6,
          3
        ],
        [
          5,
          5
        ],
        [
          3,
          4
        ],
        [
          2,
          3
        ],
        [
          5,
          2
        ],
        [
          4,
          4
        ],
        [
          2,
          4
        ],
        [
          5,
          3
        ],
        [
          4,
          5
        ],
        [
          2,
          5
        ]
      ],
      "playLabel": "Play it complete",
      "refs": [
        [
          "Takeaway",
          "A third can live in any part"
        ]
      ],
      "seq": [
        {
          "contacts": [
            [
              6,
              3
            ],
            [
              5,
              5
            ],
            [
              3,
              4
            ],
            [
              2,
              3
            ]
          ],
          "at": 0,
          "len": 1.9
        },
        {
          "contacts": [
            [
              5,
              2
            ],
            [
              4,
              4
            ],
            [
              3,
              4
            ],
            [
              2,
              4
            ]
          ],
          "at": 2,
          "len": 1.9
        },
        {
          "contacts": [
            [
              5,
              3
            ],
            [
              4,
              5
            ],
            [
              3,
              5
            ],
            [
              2,
              5
            ]
          ],
          "at": 4,
          "len": 1.9
        },
        {
          "contacts": [
            [
              5,
              3
            ],
            [
              4,
              5
            ],
            [
              3,
              5
            ],
            [
              2,
              4
            ]
          ],
          "at": 6,
          "len": 2.2
        }
      ],
      "beats": 8.5,
      "listen": "Add B over the G and every chord is whole again. Two parts, the power chords and the line, now add up to all four chords."
    }
  ]
}
```

The guitar doesn’t have to play the thirds itself. As long as some part plays the creeping line, the harmony survives.

[[checkpoint id=creep-cp-ch5 youtube=XFkzRNyygfk at=0:58 title="The chorus (0:58)" listen="The guitar gets loud and distorted here. Listen past the noise: is the chord still changing from C to C minor? If you can hear it go dark, some part is still playing the third."]]

> The chord names leap around the neck. The note that matters moves one fret at a time, and two chords from outside the key are there to carry it.

## 5. Play it, then steal it {#creep-play}

Get the changes under your fingers first. Between each pair, one finger stays put or slides a single fret, and finding it makes the change easier.

[[tool changes id=creep-ch4-changes set=G,B,C,Cm mode=prep title="What stays between G, B, C and Cm" lead="Find the finger that stays, or slides one fret, between each pair before you put the changes on the clock."]]

Now play them with a band. The three bands below keep the same chords and change everything else. Pick one, mute its guitar, and carry the four grips yourself, or only the line on string 2.

```iv-tool
{
  "tool": "play",
  "id": "creep-ch5-arrangements",
  "name": "Same four chords, three bands",
  "key": "G",
  "mode": "major",
  "bars": "I III IV iv",
  "tempo": 92,
  "meter": "4/4",
  "style": "indie",
  "grips": "no",
  "carryGuitar": true,
  "keep": {
    "label": "Keep chosen band arrangement"
  },
  "vars": [
    {
      "id": "restrained",
      "label": "Close and restrained",
      "style": "ballad",
      "tempo": 88,
      "bars": "I III IV iv",
      "gtrVoice": "clean",
      "keysOn": false,
      "note": "Sparse clean picking and a light pulse, with room around every note."
    },
    {
      "id": "ringing",
      "label": "Open and ringing",
      "style": "indie",
      "tempo": 92,
      "bars": "I III IV iv",
      "gtrVoice": "clean",
      "keysOn": true,
      "note": "Notes ring into each other over a steady groove and a warm bass."
    },
    {
      "id": "fullband",
      "label": "Full band",
      "style": "rock",
      "tempo": 92,
      "bars": "I III IV iv",
      "gtrVoice": "electric",
      "keysOn": true,
      "note": "Driven electric guitar and a heavy backbeat. Listen for whether the line survives."
    }
  ],
  "lead": "Press **Play along**, pick a band, then mute its guitar and take over."
}
```

**Steal the trick.** Pick a note, creep it a fret at a time, and choose chords to carry it. Start from G, Em, C, Cm below, which keeps only the sinking half of the creep, and see whether you miss the climbing half. Then try the whole trick in A, where string 2 runs E, E♯, F♯, F and back to E on frets 5, 6, 7, 6, 5.

```iv-tool
{
  "tool": "play",
  "id": "creep-ch8-create",
  "name": "Your own version",
  "key": "G",
  "mode": "major",
  "bars": "I vi IV iv",
  "tempo": 88,
  "meter": "4/4",
  "style": "indie",
  "carryGuitar": true,
  "keep": {
    "label": "Keep my variation on Stand"
  },
  "vars": [
    {
      "id": "g-em-c-cm",
      "label": "G – Em – C – Cm",
      "key": "G",
      "style": "indie",
      "tempo": 88,
      "bars": "I vi IV iv",
      "note": "The key’s own Em in bar 2, so only the sinking half of the creep is left."
    },
    {
      "id": "a-f#m-d-dm",
      "label": "Up two frets: A – F♯m – D – Dm",
      "key": "A",
      "style": "folk",
      "tempo": 92,
      "bars": "I vi IV iv",
      "note": "The same thing in A. D’s F♯ sinks to F under Dm."
    },
    {
      "id": "a-full",
      "label": "The whole trick in A: A – C♯ – D – Dm",
      "key": "A",
      "style": "rock",
      "tempo": 94,
      "bars": "I III IV iv",
      "note": "The full creep, two frets higher: E, E♯, F♯ and F on string 2."
    }
  ],
  "lead": "Play the starting version, mute the guitar to try a line of your own, or press **Open in Jam** to turn it into a whole song."
}
```

**Try it on another song.** Take any song in a major key that goes from IV back to I. Just before it gets home, make the IV minor for a bar by lowering its third one fret. If the change sounds like a sigh, you’ve borrowed Creep’s second half.

[[tool practice id=creep-ch8-fc-prac ex=fade-carry level=1 title="Keep the loop going when the band fades" lead="Pick the Creep loop (I–III–IV–iv) in Fade & Carry and keep playing while the band drops out, one stage at a time."]]

[[checkpoint id=creep-cp-ch8 youtube=XFkzRNyygfk at=0:00 title="Back to the start (0:00)" listen="Listen from the top and follow one note through all four chords. Does the song sound different now that you know where it creeps?"]]

Next, [Everlong](#/library/BTS-EVERLONG) turns the trick around: two fingers stay perfectly still, and the bass changes what they mean.
