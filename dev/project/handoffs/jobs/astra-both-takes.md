# Both takes

`codex/both-takes` starts at `one-neck` `85aa612`. [J1 and J2](https://github.com/ambugaton5-alt/interval/blob/228a712fbb983e181bad5ccf5742e33aaf9159d9/dev/project/audit/2026-12-astra-full/REPORT.md#10--writing-and-saving) and [J4](https://github.com/ambugaton5-alt/interval/blob/228a712fbb983e181bad5ccf5742e33aaf9159d9/dev/project/audit/2026-12-astra-full/findings.csv) reproduced with disposable data. Only [keep.js](../../../render/face/keep.js) and [write.js](../../../render/face/write.js) change application behaviour. No generation, merge or deployment.

## What changes

- **Editing.** The storage event updates the Songs list. The editor still has the chart it opened. Keep that snapshot until this window opens the song again or commits an edit. If another form is about to be lost, put the displaced form under Yours as a separate take. The active edit keeps its ID for the next change. A conflicting draft gets the same protection. The title, chord data and other fields stay in the original form. The wrapper alone carries `takeOf` and `take`.
- **Overlapping writes.** Two processes can both read the same old value. The shelf stores the revision and parent for each changed song outside its form. When the browser delivers a storage event, two edits based on that same revision can be recognised and the displaced one recovered. Newly opened older saves need no migration.
- **Restoring.** Keep the current version under its ID and the different incoming one under Yours. In this direction the incoming version is the sibling. Repeating the import skips an existing copy. `bring` reports added, skipped and unreadable work entries. It counts a malformed collection once and leaves settings outside the counts. Scale tracks retain their existing ID-based skip rule.
- **Hearing.** `write.firstDifference(a, b)` returns the first different written bar in song order, starting at 1. The two independent single-bar forms go to Stage’s existing player. A take that has already ended gives `null` on that side. A title change alone gives no differing bar. Holds, split bars, a slash bass, local key, meter, tempo and the tested arrangement settings participate. This compares chart data. It cannot detect every difference in generated performances.
- **Pasting.** A leading `%` or `-` has nothing to repeat. An empty place beside a comma drops that malformed bar from the preview and names the word in the existing warning. Valid holds can cross a section line. Add the guard below so pressing the key with unreadable text cannot save a partial preview.

## Claude’s join in stage.js

The storage and paste warnings already work on this branch. **The comparison buttons, sibling labels, precise restore caption and submission guard need Stage.** I left that file untouched. These lines refer to `85aa612`.

1. Beside `open_now` add this helper. The browser check mounted these buttons temporarily against Stage’s exported actions and real band. The screenshot shows that test. Take 1 means the version under the original ID. I chose the chord names beside the numbers so you can hear either one without opening two whole songs.

```js
function takeKeys() {
  if (!song || visit) return [];
  const mine = store.mine || [], find = id => mine.find(x => 'me:' + x.id === id);
  const source = find(song.id)?.takeOf ?? song.id, a = find(source) ?? store.drafts?.[source];
  if (!a) return [];
  return mine.filter(x => x.takeOf === source).map(x => {
    const d = write.firstDifference(a.form, x.form);
    if (!d) return el('p.q', {}, `Take ${x.take} · no bar difference found`);
    return el('div.now_', {}, el('b', {}, `First difference · bar ${d.bar}`), d.takes.map((t, i) => {
      const name = 'Take ' + (i ? x.take : 1);
      if (!t) return el('span.q', {}, name + ' ends earlier');
      return el('button.pick', { on: () => {
        open(null);
        visitSong(t, name, 0, { name: 'Back to takes', go: () => open({ id: 'songs' }) });
      } }, `Hear ${name} · ${t.chords}`);
    }));
  });
}
```

2. In the Songs panel at line 332 replace its final return with

```js
return ['Songs', [seg, open_now(), ...takeKeys(), findBox('Name, style or mood', '', show_), ul]];
```

Keep both titles intact. At line 387 include `take: x.take,` immediately after `own: true,` in the first mapper of `mineOf`. At line 331 replace the second `row(t.title,` with

```js
row(t.take ? `${t.title} · Take ${t.take}` : t.title,
```

3. In `writer` at line 408 substitute this for the existing empty-section check.

```js
if (r.bad.length || !r.sections.length) return area.focus();
```

4. In `restore` at line 443 replace the entire success template literal starting with “Brought back” with

```js
`Brought back. ${b.added} added, ${b.skipped} skipped, ${b.bad} unreadable.`
```

## Pictures

[Comparison buttons in the browser check](astra-both-takes/takes.jpg) · [First bar of one take](astra-both-takes/bar-0.jpg) · [First bar of the other](astra-both-takes/bar-1.jpg) · [Paste warning](astra-both-takes/paste.jpg)

The list still shows both original titles in the capture. The proposed suffix above belongs only to the list label.

## Evidence

Node v24.22.3. Before implementation, the first nine checks gave `ℹ pass 1` and `ℹ fail 8`. The page check stopped at `both edits after closing both tabs` with `1 !== 2`. An extra test that aligned the writes in separate renderer processes lost an edit in 20 of 20 trials before adding revision handling. Waiting for both windows to see the change was necessary in the browser test. A separate deterministic test interleaves both readers before either writes.

Commands from the repository root, with the summary lines from the final run.

```text
$ node dev/render/face/tools/takes.cjs
ℹ tests 16
ℹ suites 0
ℹ pass 16
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
$ node dev/render/face/tools/write.cjs
checks 56 failed 0
$ cd dev/render/face/tools && node -e 'const script = require("node:fs").readFileSync("safe.cjs", "utf8").split("// ---- The page ----")[0]; eval(script + "console.log(n, bad); process.exitCode=bad?1:0; })();")'
3372 0
```

That last command runs only the existing storage and writing checks. The page half copies catalogue songs, so the new browser test uses the invented four-bar audit fixture instead. In a separate terminal, from the root, the server reported

```text
$ node dev/render/face/serve.mjs 41761
The page: http://127.0.0.1:41761/stage.html
Face alone: http://127.0.0.1:41761/
The new band plays the app’s own recordings: the sample library is not where I looked.
```

```text
$ CHROME=/usr/bin/chromium SHOTS=dev/project/handoffs/jobs/astra-both-takes node dev/render/face/tools/takes-page.cjs
Aligned browser writes · 20 pairs retained
Two closed windows · C Dm Em G / Cmaj7 Dm Em F
Nonzero band output after count-in · bar 1 · C
Nonzero band output after count-in · bar 1 · Cmaj7
Earlier backup restored twice · three versions
Incomplete paste flagged · no page errors
```

### Faults

One in-memory substitution at a time. Disabling the comma check initially escaped the test because an empty string still counted as an error. I strengthened it to require the offending token, an explanation and no invented two-chord bar. All six faults now fail. To repeat, place this test preload in a disposable file such as `/workspace/plant-takes.cjs`.

```js
// Run from root. Rewrite one module in memory only.
const faults = {
  J1: ['keep', 'if (old?.form && !same(was, old.form))', 'if (false)'],
  Race: ['keep', 'other?.from === revision.from', 'false'],
  J2: ['keep', '&& keepTake(mine, id, x)', '&& false'],
  J4: ['write', "let last;", "let last = { root: 0, q: 'maj' };"],
  Comma: ['write', 'if (/^,|,,|,$/.test(w))', 'if (false)'],
  Bar: ['write', 'bar: i + 1, takes', 'bar: i, takes']
};
const [file, from, to] = faults[process.env.PLANT];
require('node:module').registerHooks({load(url, context, next) {
  const loaded = next(url, context);
  if (!url.endsWith('/dev/render/face/' + file + '.js')) return loaded;
  const source = String(loaded.source);
  if (!source.includes(from)) throw Error('Cannot plant');
  return { ...loaded, source: source.replace(from, to) };
}});
```

```text
$ for fault in J1 Race J2 J4 Comma Bar; do PLANT=$fault node --require /workspace/plant-takes.cjs dev/render/face/tools/takes.cjs > /workspace/takes-$fault; echo "$fault exit $?"; grep '^ℹ fail ' /workspace/takes-$fault; done
J1 exit 1
ℹ fail 6
Race exit 1
ℹ fail 1
J2 exit 1
ℹ fail 2
J4 exit 1
ℹ fail 1
Comma exit 1
ℹ fail 1
Bar exit 1
ℹ fail 1
```

## Still open

The browser test ran in a new headless Chromium context at 1720 × 900 with the flat day renderer. It measured nonzero Web Audio output after the count-in on each cut. Nobody listened. No microphone, private song, real backup, Windows install, physical disk failure or GPU check. The shelf still relies on browser storage and delivery of its events. If both windows close or crash before a truly simultaneous collision can be reported, recovery is unverified. Keep independent backups. The menu labels, guard and count wording above still need checking after Claude integrates them. No action for other lanes.
