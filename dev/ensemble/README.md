# Ensemble

A music engine for Interval that writes, plays and listens. It lives beside the current Jam band and changes nothing in it. To remove it, delete `dev/ensemble/`, `dev/src/ensemble/` and its tests: `ensemble.mjs`, `modes.mjs`, `soloist.mjs`, `band_brain.mjs`, `pairs.mjs`, `riffs.mjs`, `talk.mjs`, `tunes.mjs`, `blends.mjs`, `easier.mjs`, `idiom.mjs`, `surprise.mjs`, `studio_live.mjs`, `conduct.mjs`, `own.mjs`, `line.mjs`, `starts.mjs`, `practice_page.cjs` and `tab_read.mjs` in `dev/tests/`.

## Try it

From the root of this checkout:

```powershell
node dev/ensemble/serve.mjs --open
```

It opens the backing tracks. Leave out `--open` to only start it.

| Open | For |
| --- | --- |
| `http://127.0.0.1:41745/dev/ensemble/practice/` | Backing tracks to practice scales and modes over. Every chord, bar, part, sound and level can be changed while it plays |
| `http://127.0.0.1:41745/dev/ensemble/player/` | Playing with the band: chart, mood, melody, groove, listening modes, export |
| `http://127.0.0.1:41745/?ensemble` | Interval itself, with the new band behind Jam's own controls. Without `?ensemble` Jam is untouched |
| `http://127.0.0.1:41745/dev/ensemble/out/listen/` | The listening page |

**The band room** is a page of its own: `node dev/ensemble/room/serve.mjs`, then `http://127.0.0.1:41762/`. You push the players around a stage, arrange the song as cards and see the notes as ink. [What it is and why](room/DESIGN.md).

Add `?light` for the phone recordings on a computer, `?best` for the full ones on a phone.

## Backing tracks to practice over

You choose a home note, one of 14 scales, one of 63 styles and a length. It offers three progressions at a time.

- **The chords belong to the scale.** They are stacked from it (`modes.mjs`), then checked: nothing outside the scale, the note that makes the mode is really heard, and no other chord starts to feel like home. Loops that songs of that genre use come first. The counts in `roads.mjs` come from 680,000 chord sheets (`mine-roads.mjs`).
- **So does the band.** With `stay` on, nobody leaves the scale: no walk-ups, passing notes or grace chords from outside. Turn it off for the usual ones.
- **Sounds.** If the recordings in `G:/interval-sounds` are there, the band plays live through them with the same amps and mix as a finished track (`live/`). Every player has a processor thread of their own and works about half a second ahead. Changes to the music land at the next bar line. Mutes and levels answer at once.
- **Disk space.** The first time a sound is used it is prepared and kept in `G:/interval-band/cache`. All styles together need roughly 1.5 to 3 GB.
- **Loudness.** The first time a style is played, the whole band is eased to -16 LUFS, the level of a finished track. It starts there from then on.

### Made easier

Any of it can be made easier, in any style: slower, home and one other chord for two bars each, and a band that says every chord where it arrives. The other chord is the one with the note that makes the scale. A metal riff becomes one you could play yourself (`gentle.mjs`).

### Now and then

Two or three times in three minutes the band does something together that you didn't expect: it stops and leaves you the bar, arrives half a beat early, drops to bass and drums, or plays one line in unison. The page says what it was. “Changes as it goes” says how often, and at nothing it never happens (`surprise.mjs`).

### A soloist to trade with

Under “Push yourself”, a soloist can trade four bars with you or play all the way through. They are off until you choose one.

- **They keep to your scale** while “Every player keeps to the scale” is on, and they play something else each time round.
- **Every style has its own kind of player**: how fast, how much silence, which bends, how far behind the beat (`fluent/story.mjs`).
- **When they play all the way through, the band follows.** It starts back, moves to the ride cymbal and grows toward the highest note (`fluent/support.mjs`).
- **They think while the band plays**, a few milliseconds at a time. After a change of key they may join a few bars later.

How they learned: `brain/README.md`.

Song counts: Chordonomicon by Kantarelis and others, 2024, CC BY-NC 4.0. Only the counts are kept, for private use.

## Learned from people

In 25 styles the band plays what it learned from 336 pieces by real writers and players: their drums and their way of fitting parts together, on your chords, in your scale. In metal and prog the riffs and basses are its own. It needs a book that is made on your computer, once, in a few minutes:

```
node dev/ensemble/written/learn.mjs
```

Without it the band plays as it did before. How it works: `dev/src/ensemble/people/README.md`. What it reads: `written/README.md`.

## Old and new

Changes that nobody has judged by ear yet can each be put back. They are listed in `choices.mjs`. Add `?band=old` to the page's address to hear the band as it was on 24 December 2026, or `?band=new` for everything since. What each one is, and what was measured: `dev/project/handoffs/band-brain.md`.

## Prepare and check

```powershell
node dev/ensemble/pack.mjs
```

```powershell
node --test dev/tests/ensemble.mjs dev/tests/modes.mjs dev/tests/soloist.mjs dev/tests/studio_live.mjs dev/tests/practice_page.cjs
```

The last one drives the page in Chrome. The one before it needs the decoded recordings and skips itself without them.

`pack.mjs` is optional. It prepares the instruments once, so the first song loads in about a second instead of three to eight.

| Script | What it answers |
| --- | --- |
| `live/check.mjs [styles] [seconds] [--same]` | Can this PC play the studio band live? `--same` also compares it with the finished track |
| `live/soak.mjs [minutes] [seed] [MB] [--steady]` | Does it hold while everything is changed at random moments? |
| `mine-roads.mjs chordonomicon_v2.csv` | Counts the progressions each genre uses in each mode |
| `proof/a.mjs [groups]` | Renders every backing track, loop, neutral version, MIDI file and score |
| `proof/b.mjs --render`, `c.mjs --render`, `e.mjs` | One changed fact, the conversation, landing with the player |
| `proof/d.mjs` | Every key, tempo, meter, loop, edit and mute; live against export; 400 simulated minutes |
| `proof/versus.mjs` | Today's band and this one on ten charts with no parts written for them |
| `proof/sound.mjs`, `dry.mjs`, `levels.mjs` | Tone, wash and level steps against take D |
| `proof/page.mjs` | Builds the listening page |
| `test/soak.mjs 31` | Half an hour of real playback in Chrome with edits |
| `test/first.mjs` | Dropouts in the first seconds after Play, and through a change of style |
| `test/cut.mjs` | How fast your next note stops a reply, through the whole browser |
| `test/phone.mjs` | The light path: load time and size |
| `proof/changes.mjs`, `cost.mjs` | Thousands of edits at random moments; what the sound costs the processor |
| `proof/freeze.mjs --check` | Names any engine file that has changed since the freeze |
| `calibrate.mjs all` | Sets every fader from measured parts |

## How it works

`dev/src/ensemble/` holds the engine. One score drives the speakers, the exports, the fretboard and the explanations.

1. **Plan.** `form.mjs` chooses a form, `idea.mjs` writes a hook, `chart.mjs` knows what each chord asks for.
2. **Agree.** Every two bars each player offers several parts (`players.mjs`) and the group picks the set that works best together (`agree.mjs`). Bass can claim a pickup, drums can keep its accent, keys can decline the fill.
3. **Commit.** Live notes leave about 150 ms ahead (`transport.mjs`), so nearly everything can still change.
4. **React.** A returning attack cancels the band's reply before its pitch is known (`session.mjs`, `partner.mjs`).

`hands.mjs` keeps parts playable. `dsp/` makes the sound, with the same code in Chrome and in Node, so an export is the performance you heard.
