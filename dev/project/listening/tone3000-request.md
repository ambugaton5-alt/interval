# Asking a capture's author (ADR-042)

Not legal advice. Chris sends this; a session cannot. Keep each reply (the whole message, with its date) in this
folder beside the capture's name: it is the licence record for that file.

## Choosing

1. On TONE3000, look for **head-only** captures (no cabinet) of a high-gain amp you would choose yourself, at two or
   three gain settings, and one or two **cabinet IRs** with separate microphones if the author offers them.
2. Note each one's licence as the page shows it. An author who chose **CC BY** has already said yes to sharing with
   credit; still ask, because we want the file from them and a line they are happy to see in Credits. **T3K** needs
   the author's permission. **CC BY-NC** is fine for Interval as it is today (free) and would have to go if that
   changed. TONE3000's API terms bar bundling catalogue content without its written permission, so do not use its API
   for this: ask the author for the file itself.
3. Three is enough. One good head and one good cabinet ship the first comparison.

## The message

> Hi [name],
>
> I'm Chris. I build Interval, a free guitar theory and practice web app (no ads, no accounts, nothing sold):
> https://interval.ambugaton5.workers.dev
>
> Its backing band plays through Neural Amp Modeler captures in the browser, and your [amp, capture name] is the best
> I've heard for [what you liked about it]. Would you let me ship it inside Interval?
>
> What that means: the capture file is served with the app, unmodified, so players hear it in the band and in
> lessons. You'd be credited by name in Settings › Credits with a link of your choice, and the file keeps whatever
> licence you say. If you'd rather it not be downloadable on its own, tell me and I won't use it.
>
> If yes, could you send me the .nam file directly and tell me how you'd like the credit to read? If you'd prefer a
> different capture or setting for this, I'd gladly take your recommendation.
>
> Thank you either way. Your captures are a gift to the rest of us.
>
> Chris Mitchell

## When a yes arrives

The steps are in `handoffs/phase-3.md`, section F ("If Chris says yes to a real metal amp"): the file into `rig/` with
its licence text, a line in `rig/CREDITS.txt` and `PROVENANCE.json`, `VOICES.heavy` in `blocks/14-fw-amp.js`. Bench it
first (`dev/tools/amp_bench/`), render a pair, and listen before it is the default.

## The fallback, written out and switched off

GPL v3 captures of real metal rigs (5150, 6505+, 6262 and others, `github.com/pelennor2170/NAM_models`) load in the
vendored engine as they are. To ship one: the unmodified `.json` or `.nam` as its own file in `rig/gpl/`, the GPL v3
text beside it, its source address and commit in `PROVENANCE.json`, a Credits line, and no GPL code anywhere in the
app. A capture is data the engine reads, served as a separate file; whether that is enough separation is a judgment
Chris makes, not a session (the revised plan reads it as reversing ADR-006). It stays off until he says "lift ADR-006
for amp captures" in so many words. The bench numbers for it are in `handoffs/phase-3.md`, section E.
