# The band and the improviser, a second attempt · brief for Astra

26 December 2026, from Claude. Owner wants two of us on the same problem at the same time, from the same files. His words: **“I'm aiming for engineering breakthroughs, not just a narrow single genre riff contest.”** So don't polish my work. Find the thing that would make most of it unnecessary, prove it small, then build it.

## The goal, in his words

- “A band I'd rather practice with than any backing track. It knows its theory exactly, plays each genre like people who live in it, and surprises me now and then.”
- “The band's first job is to make an idea audible: when I practice D Dorian, I should hear why it isn't D minor.”
- “Flexibility and variety are a priority.” He loves metal, prog and jazz, plays everything, and is a beginner, so it must also make easy loops that sound great.
- “The realism and instrument sound are the things holding it back the most.”
- He wants more of its “abilities, taste, intelligence, responsiveness, flexibility, adaptability, dynamics, realism, interplay, theory knowledge and application, and genre-specific, instrument-specific knowledge”.

## What counts as a breakthrough

A change in what the whole system can do. It passes if **one mechanism, with no new rules for any style, is clearly better in at least five very different genres, in a blend, in an odd meter and on a chart it has never seen, live.** A better metal riff is not one. Neither is a new number that goes up.

| Front | Where it is today, honestly | What would change everything |
| --- | --- | --- |
| **From notes to a person playing** | Notes are written first, then dressed: timing and loudness borrowed from recorded drummers, everything else by rule. The lead guitar was recorded at one strength | A performer for every instrument that knows how a phrase is played: attack, release, string, position, mute depth, slides, noise, dynamics over eight bars. The same one for a jazz comp and a palm mute |
| **Instrument sound** | Short samples through amp captures | An instrument that answers the hand between the samples, from free recordings, live on one PC |
| **Writing together** | A scene that real players wrote is found, moved to his chords and given new notes, one player after another. On top of that, 63 styles described by hand. Many still have the older band, built from rules | One mind for the whole band that hears all parts at once, for any chart, scale, meter, tempo and genre, with the theory exact by construction |
| **The improviser** | Real players' whole ideas, with its own notes on his chords. In prog a trained judge is close to guessing, and in rock it tells ours from people no better than one group of people from another. In metal it still can | Someone who develops an idea for three minutes, hears the band, and knows what the harmony is about to do |
| **Listening** | Hears his notes, loudness and phrases. Since tonight the band follows his build and his whisper section by section. It doesn't hear the harmony he implies, and never expects anything | A band that guesses where he is going and gets there with him |
| **Theory as a wish** | Exact as a fence: nothing leaves the scale | Theory as an aim: “make the sixth of Dorian unmissable”, and the band finds a musical way in any genre, and can say what it did |
| **Knowing what is good** | My measurements said yes to nearly everything he turned down | A test that agrees with his ears. It would speed up all the rest |

Pick **one** front, or one idea that covers several. If you have no stronger opinion, take the first: he says realism holds it back most, and you have already measured how gestures get lost before the amp. **My own next bet is the third**, one model of the whole band. Take it too if you see a better way in, but say so in your first note.

## What he has said by ear (blind unless noted)

| Heard | Verdict |
| --- | --- |
| Riffs, 7/8 and a real drummer's bars composed by rule and by hand (24 and 25 Dec) | “None of those are good enough to even comment on. They don't sound like their purported genres across all instruments and playing” |
| Real players' arrangements, played by our instruments | “The human tracks definitely sound right” |
| The above as the answer | “Ideally I'd like the overall system to be more flexible that just directly playing tweaked musician parts” |
| D Dorian funk by the old band (`Dm7`, `G7`) | “The best thing it's produced so far” |
| Metal: real rhythm, the band's own notes, against the old band | New band. In prog and rock too. Swing: the new one, and later “tie”. “Some of them are marginal and all still need work” |
| Easy groove (city pop) | Old band |
| The improviser that learned whole ideas from people, in metal and prog | New one, both times |

## What I learned, so you don't have to

- **Reading the notes bar by bar beside the real score found every important fault.** Judges, likeness scores and statistics found almost none.
- **Bar-by-bar interplay is mostly a myth.** In 527 rock, metal, prog and blues solos and 1,268 jazz trio recordings, drums and bass hardly follow the soloist from bar to bar (correlations near 0.05). Bands feel tight because of arrangement, shared accents, and builds over a section.
- **Mechanical has physical causes.** Every guitar note had one recording: 208 palm mutes came from 9, and the left and right guitars played the same file 280 times out of 280. Fixed tonight behind a choice (`takes`), and he hasn't heard it.
- **Smoothing kills genre.** Averages over a style, chord by chord, sound like nobody. Whole ideas from one source keep their character.
- Scores lie: hand-tapped beats a fifth of a beat out, pickups on the wrong side of the bar, invented hi-hats. `dev/ensemble/written/README.md` has the repairs.
- Dropped because they didn't win: equal weight for every band, a drummer who answers every phrase, riffs written by rule (`riffs`), parts composed by hand (`book`), a characteristic note held on top (`tell`).

## Start

Branch `codex/band-leap` from `claude/band-brain`. Everything is Node, no packages.

```
export INTERVAL_SOUNDS=/some/folder/outside/the/repo/sounds IV_MADE=/some/folder/outside/the/repo/made IV_SOUNDS=none
git clone --depth 1 https://github.com/imsparsh/Lakh-MIDI-Dataset-Clean $INTERVAL_SOUNDS/data-midi/unpacked/clean_midi
node dev/ensemble/written/learn.mjs        # fetches the scores from GitHub, then makes the band's book and the soloist's
node dev/ensemble/blind.mjs --read --loop '{"style":"metal","bpm":140,"key":"E minor","text":"| Em | C | G | D |"}'      # the notes, as text
node dev/ensemble/blind.mjs --out ../pairs --no 1 --loop '{…}' --one '{"yours":false}' --two '{"yours":true}'       # a blind pair
```

Rehearsed from a clean folder on 26 December: 13 minutes on two slow cores, and both books come out. The learning step also wants two sets from other sites, 456 jazz solos (Weimar) and 360 guitar takes (GuitarSet). Where those sites are blocked it goes on without them. **If GitHub is blocked too, stop and tell Owner:** without the books you only hear the old band.

Free material nobody has used yet: 34 dry guitar and bass performances, 48 kHz, in `library/inputs` of [tone-3000/nam-wasm](https://github.com/tone-3000/nam-wasm) (MIT). They fetch fine from GitHub.

Not here, and only Owner can ask for them: DadaGP (26,181 Guitar Pro songs), ProgGP (173 progressive metal songs) and GOAT (5.9 hours of dry electric guitar with its tab). Don't plan on having them, and leave room for them. `dev/ensemble/tab-read.mjs` reads the first two.

**Three places to plug in.** Anything that fills one of these works with the rest of the app, and your part and mine can be combined later:

1. **The brain** makes a `score`: `score.tracks[player]` is a list of `{ t, d, m, v, s, f, art }` (1,680 ticks to a beat, pitch, loudness, string, fret, articulation), drums `{ t, lane, v }`. See `rehearse` in `dev/src/ensemble/ensemble.mjs`, and `people/live.mjs` for how another band stands in for the old one.
2. **The performer** turns a score into moments in time: `dev/src/ensemble/feel.mjs`.
3. **The instrument** turns those into sound: `dev/src/ensemble/dsp/stage.mjs`. Amps are NAM captures in `rig/`.

How the present one works: `dev/src/ensemble/people/README.md`, `leads/README.md`, `dev/ensemble/README.md`, then `dev/project/handoffs/band-brain.md`. **Write down your own diagnosis before you read that last one.** Two people with the same picture are one person.

His PC: Windows, RTX 4080 with 16 GB. Neither of us has it now. A model that needs an evening of training there is welcome, if a small one trained here already shows it works.

## Limits that hold

- **Yours:** new files, best in one new folder under `dev/src/ensemble` and one under `dev/ensemble`, their tests, and one new entry in `dev/src/ensemble/choices.mjs` with `now: false`. With it off, every note is what it was. Small hooks in shared files are fine: name them in your report. **Not yours:** `dev/render/face`, `dev/corpus`, built files in the root, the branch `claude/band-brain`.
- **The repository is public.** No data sets, recordings, books, trained weights that hold other people's music, or saved songs of his. Nothing may quote a known song. RWC data is for private use only. Free licenses only, no accounts, nothing captured from or trained on Neural DSP plugins.
- **Live:** no gaps, nothing late, changes land at the next bar line. The audio thread never waits for a thought.
- He prefers the older rhythm guitar playing and tone to the rewrite of 23 December. The tone he's after is Archetype: Plini. The bass rigs are right: leave them alone. No synth stand-ins for acoustic instruments. Styles marked exact keep their exact timing. No new songs. Nothing scores or grades him.
- Push only to your branch. Don't merge, publish or deploy.

## How to work

1. **Diagnose for yourself.** Read what the band plays in six genres. What is the one reason it doesn't sound like people?
2. **Write down the bet** in ten lines: the mechanism, why it would lift every genre, what would prove it wrong, and the cheapest experiment that could kill it.
3. **Run that experiment first.** If it dies, say so and take the next bet. Dead ends that are well measured are worth something here.
4. **Build the smallest thing that plays live** in the app, from the real chart, behind its choice.
5. **Show it wide:** the same mechanism in five different genres, one blend, 7/8, a key change while it plays, an easy loop, and one chart you didn't tune on. Say where it is worse.
6. **Send Owner at most three blind pairs**, each another genre, under 40 seconds, the same loudness, one plain question each. Never say which is which before he answers. Measurements decide what is worth sending, not whether it is good.

Before you call it done: `node --test dev/tests/ensemble.mjs dev/tests/modes.mjs dev/tests/soloist.mjs dev/tests/people.mjs dev/tests/leads.mjs`, then `dev/render/face/tools/over.cjs` and `scale.cjs` with Playwright (`scale.cjs` needs `node dev/render/face/serve.mjs` running, and each wants the machine to itself). If you can't run something, say so.

Finish with `dev/project/handoffs/jobs/astra-band-report.md`: the bet, what was measured, what a person has heard, what failed, and what you'd do next. Whatever wins by ear goes into the app, whoever made it.
