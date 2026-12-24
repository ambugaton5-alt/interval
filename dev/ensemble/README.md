# Ensemble

A music engine for Interval that writes, plays and listens. It lives beside the current Jam band and changes nothing in it. To remove it, delete `dev/ensemble/`, `dev/src/ensemble/` and `dev/tests/ensemble.mjs`.

## Try it

From `C:\dev\Interval-ensemble`:

```powershell
node dev/ensemble/serve.mjs
```

| Open | For |
| --- | --- |
| `http://127.0.0.1:41745/dev/ensemble/player/` | Playing with the band: chart, mood, melody, groove, listening modes, export |
| `http://127.0.0.1:41745/?ensemble` | Interval itself, with the new band behind Jam's own controls. Without `?ensemble` Jam is untouched |
| `http://127.0.0.1:41745/dev/ensemble/out/listen/` | The listening page |

Add `?light` for the phone recordings on a computer, `?best` for the full ones on a phone.

## Prepare and check

```powershell
node dev/ensemble/pack.mjs
```

```powershell
node --test dev/tests/ensemble.mjs
```

`pack.mjs` is optional. It prepares the instruments once, so the first song loads in about a second instead of three to eight.

| Script | What it answers |
| --- | --- |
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
