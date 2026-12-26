# Lesson words 2

## Doubts first

No musician has tried these instructions or listened to the examples here. A count below describes the schedule. A player may let a note decay sooner. Some control names and chord lists have changed since the lesson audit.

## In progress

Astra on `codex/lesson-words-2` from `97a2038` on one-neck. Read AGENTS, the shared and linked handoffs, One neck, the ideas notes, Names, the roadmap and the earlier lesson reports. This card holds the lane record so the other changes can stay within the sentences and their builds. Taking the 56 changes from Lesson beats and rechecking the nine rows of counts in readings and examples. The figure changes stay on their own branch. No action for other lanes.

## Before changing a sentence

I compared the written time and length with the neck player for every score event on every example card, including repeated appearances and 14 accompaniment events. Of 14,958, 14,942 match exactly and 16 use the 120 ms minimum. All 200 clicks in 21 versions remain. The same sweep after the build gave identical counts, starts and holds.

I rechecked the twelve groups under Lengths in Lesson beats. E04 gives 1, 1½, 1. E15 and E16 give 3.95, 0.5 and 0.25 beats in the relevant versions. In HLS-RIFF the connected starts have 1½, 1, 1 and ½ beats of sound. At 80 the last three beats of LX-POLY now request 2.25 seconds. E02 has its whole final beat. E13 ends with 1.9 beats. The short opening examples still include 0.35, and B02 and u02 let D cross into the rest. The B07–10 endings and the four-second G have their written lengths again. The latest strings of the three B05 and B05F upstrokes begin damping at beat offsets 1.95, 1.94 and 1.96. B13 still holds for 1.6 beats. The first two bass lessons use 3.8, 0.45 and 1.7 beats. N13 requests 0.2 beats on each of the 72 contacts. These are observations. I left that section’s sentences alone.

## What changed

All 56 decisions from the table, keeping 20, 25, 26, 27, 54, 56 and 63. The current song button says Grips and may already be on. In E08 I used the stopped full wheel and the arrows that take C from I to IV to V. The running band can hide the smaller wheel’s action. In LX-FIFTHS the embedded figure now supplies the whole line from G. The learner can move it to another fret on their own instrument. The mixed lists in B05A, B09S, B13S, u03, u11 and u11S now work. I kept the comparisons on their own cards. In FS02 the learner plays the answer. Adjacent claims outside the marked sentences, including the cadence button on the next line of E08 and the printed roles in N10, still deserve a separate pass.

| Count | What the schedule shows |
| --- | --- |
| bj03 | 32 picked notes and one five-string brush. Four rolls. |
| B03 and u03 | Five groups of six and a final strum. All three ukulele tunings return to the first chord. The band exercise still has four bars. |
| B05W | Two bars apiece on G, C, D and back on G. The two lab states keep 192 cells a minute. The two guitar examples have 192 and 264 eighths a minute. |
| B13B | Four bars with eight pairs each. The last is A. |
| B12 | 22 strokes at 104. The slower and ringing versions each play 11. |
| u11 | Six strokes in each of four bars. All three versions stop there. |
| N14 | Eight pairs up and seven down. C5 and E5 sound together once at the top. |
| bs04 | The kicks at 1, 2-and and 4 remain. The bass holds 1.4, 1.4 and 0.9 beats, then 0.45 each in the short version. The G on 4 and E on the next 1 are intact. |
| bj02 and bj04 | Half a beat between notes of the roll. The four extra high Gs in bj04 all arrive while a melody note is sounding. The fourth comes 0.3 seconds into the last A. |

## Checking the change

The toolkit compiled 162 staged files. I used its Markdown export and validation for the six examples and bj03 that still live in the older pack. Only their compiled text fields went back into the existing pack and layer. Checking out whole new copies would also add metadata and duplicate the music. Running the older Python rebuild on the entire pack stalled at the unknown E06 figure articulation. It is not needed to rebuild the edited corpus. The live comparison found 75 changed text fields in 40 readings and eight examples. The two layers account for 67 and eight respectively. No score, diagram, kick, timing, path order or reading metadata changed. Only the two cache references changed in index.html and sw.js.

The default npm cache failed on the first preservation run. With esbuild 0.25.12 in the workspace the unedited tree passed all five tests. The initial scratch build needed the live terms and root assets too. With those present I compared an unedited build against the edited build. Both generated the same unrelated change in co-composer.js. As on Wording changes, I kept that file at its original bytes. The service worker was generated using buildSw with the retained file. The full build check reports differences before and after the work. The live check reports 139 readings, 134 examples, four advisories and PASS. The staging advisories still concern N08, N15 and bs07.

From the root, `node dev/corpus/cli.mjs lint`, `node dev/corpus/cli.mjs build --dry-run` and the toolkit build passed in the complete scratch copy. On the delivered files `node dev/tests/corpus_preservation.mjs` passed five of five, `node dev/render/face/tools/addresses.cjs` passed 789 checks for 412 addresses and `node dev/render/face/tools/figures.cjs` passed 26,300 checks on 983 views.

### Repeat the sentence test

Run this Python 3 block at the checkout root with the starting commit available. The digest fixes the reviewed paths and replacement strings, so the test also rejects an unrelated correction. Each missing change and an extra change fail independently. The kick test reads the actual times and moves beat 4 onto beat 3 in each of six bars.

```python
import json, hashlib, subprocess
from pathlib import Path
def changes(a,b,path=()):
    if a==b: return
    assert type(a)==type(b)
    if type(a)==dict:
        assert a.keys()==b.keys()
        for k in a: yield from changes(a[k],b[k],path+(k,))
    elif type(a)==list:
        assert len(a)==len(b)
        for i in range(len(a)): yield from changes(a[i],b[i],path+(i,))
    else:
        assert type(a)==str
        yield path,b
f='content-text.json'
before=json.loads(subprocess.check_output(['git','show','97a2038:'+f]))
now=json.loads(Path(f).read_bytes())
delta=list(changes(before,now))
def approved(rows):
    blob=json.dumps(sorted(rows),ensure_ascii=False).encode()
    return hashlib.sha256(blob).hexdigest()=='56eaa3e006603dee03e24f7ddd2ae3b4ea9f0e5ece09e619a82696a352f72a06'
assert approved(delta)
for i in range(len(delta)):
    assert not approved(delta[:i]+delta[i+1:])
assert not approved(delta+[(('bodies','bs04','blocks',7,'title'),'on 3')])
assert now['bodies']['bs04']['blocks'][7]==before['bodies']['bs04']['blocks'][7]
for s in now['bodies']['bs04']['blocks'][11]['states']:
    times=[e['at'] for e in s['seq'] if isinstance(e,dict) and e.get('drum')=='kick']
    right=lambda v:v==[0,1.5,3,4,5.5,7]
    assert right(times)
    for i in (2,5):
        wrong=times.copy()
        wrong[i]-=1
        assert not right(wrong)
print(len(delta),'changes,',len(delta)+7,'faults caught')
```

## Ready for review

The test printed 75 changes and 82 faults caught. A separate replay of the exact source replacements matched all 41 edited staged files byte for byte. The final dry run passed. The first reader check sampled only the summaries before the text arrived. Waiting for the lesson body gave 139 complete readings and 11 checked phrases per pass at 1720 × 900 and 3440 × 1440, day and night. Across 556 opens, no page errors or horizontal panel overflow. These muted checks do not establish how the songs sound or how the changes feel in the hand. Next, try the four rolls, final brush and two ballad endings on real strings. No action needed from any other lane. No integration or deployment.
