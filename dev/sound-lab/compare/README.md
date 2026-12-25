# Compare

A fair way to hear two or three renders of the same music.

```text
node compare.mjs <folder>            hidden names, shuffled letters
node compare.mjs <folder> --named    names showing, for everyday listening
```

Give each tune its own subfolder with two or three WAV files of the same bars at the same tempo. The page is written into the folder as `compare.html`.

```text
my-test/classic-rock/old bass.wav
my-test/classic-rock/new bass.wav
```

## Why it exists

On 22 December the Band lane found that Owner had picked the second clip almost every time, whatever it was. Two versions one after the other in a single file can't be judged fairly.

- **Space** plays. **1, 2, 3** switch at the same place in the music, so nothing has to come last.
- The letters are shuffled for each tune, and a random one is selected first.
- Loudness is matched by BS.1770, using [loudness.mjs](../../tools/loudness.mjs).
- It remembers which version was heard last before each vote. If at least four votes nearly all went to the last one heard, the result is called undecided.
- It says when a vote came before every version had been heard.

## Limits

It can't tell why you liked something. Four votes are a hint and not proof. [ADR-113](../../project/DECISIONS.md) still decides when a hidden comparison is worth your time, so use `--named` for ordinary work.

`writePage()` also takes a list of bar times for each version, so performances that breathe differently still switch at the same bar. [studio-takes](../studio-takes/README.md) uses that.
