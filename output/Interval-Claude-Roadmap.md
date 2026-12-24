# Interval · A handover for Claude

## A reason to pick up the guitar

> Claude, take the lead. Help Owner become a better guitarist and make the next evening with his guitar something he looks forward to.

### What Interval is for

Sometimes Owner wants to find a chord and get back to a song in ten seconds. Sometimes a single note can lead to an hour of playing. Interval is his reference tool, study room, concept library and practice gym. Both kinds of evening count.

### What you can decide

Choose the questions, architecture and order of work. Build on the systems you’re developing, combine ideas or try something entirely different. Explore and test reversible local prototypes freely. Follow a surprising result. You can rewrite the roadmap if you find a better direction.

### What Owner wants most

A band that reliably creates great backing tracks and improvisations on unfamiliar music. All six examples he heard needed work. Progressive metal was the clearest failure. If a riff hits every change, what could still make it feel wrong?

### Where to begin

The live project is `C:\dev\Interval`. Follow `AGENTS.md` and run `node dev/tools/handoff.mjs` there. The goals live in `dev/project/ROADMAP.md`. The evidence lives in `dev/project/STATE.md`. This handover is a snapshot. The earlier research-only brief is retired.

## A band worth playing with

> Imagine changing a chord in the middle of a good take. Which parts of the performance should change with it? Which parts give the band its identity?

### Two different bands

The installed build, `2026-12-22.band`, repairs how the existing heavy styles follow a chart. It also includes Club answers, the lesson removals, 110 music corrections and a fix for opening a progression from a cold start. Git `147148f` alone omits those fixes.

Claude’s working system is in `C:\dev\Interval-band`. Under `dev/src/ensemble` are the writing, coordination, performance, phrase soloist and live interaction experiments. The local Jam harness in `dev/ensemble/serve.mjs` uses `?ensemble`. Its original band comes from an older checkout.

### Written, rendered and played

The tools in `dev/ensemble/judge` look for faults in the score and sound. The offline work in `dev/ensemble/replay` tries alternate takes against a written sketch. A prepared recording may sound wonderful. Whether it can survive an edit, leave room for a player or answer a new phrase is still open.

### What we know so far

All 29 Band engine tests passed. Opus reported two study failures in both Band and the frozen copy. The 40 charts that exposed earlier faults have already shaped the fixes. Unfamiliar music and a live guitarist can tell us things those scores cannot. The original comparison in `C:\dev\Interval-ensemble` remains frozen.

## Let one idea travel

> Play F, F minor and C. One voice descends from A through A flat to G. Another holds C. How little explanation would a guitarist need to hear the difference and find it again?

### A lesson with space in it

The separate Practice build puts the band inside Quick change, Major to minor and Five frets. It can leave a few bars empty. A player who finds the downbeat when the band comes back has learned something worth keeping. The same idea might work in a Jam, in a favourite song or with the chart folded.

The Practice and Fretboard copies live in `C:\dev\interval-lanes\b` and `C:\dev\interval-lanes\a` respectively. They are separate repositories outside the linked handoff reader.

### A neck that helps the ear

Owner likes the direction of Face. The experiment explores real room lighting and five views on six instruments. Can you find a moving voice at a glance? What happens to the sounding note when a grip changes? A realistic surface matters most when it helps you see where to play.

### A song that stays yours

Jam Write explores editing while the band plays. Play along puts the chart beside a real recording. Either could help a player take an idea back to a song. Imagine trying a new ending, following a link to a lesson and returning to the exact bar with both versions intact.

## At Owner’s desk

> Bring Owner the choices where his hands, eyes or ears can tell you something the software cannot. One useful comparison is enough.

### An invitation to play

The current app already offers a useful check. In FS02, open Texas Shuffle in Jam and try Improvise with the MiniFuse. Play A, C, A over A7 and release before beat four. Does the answer keep the rhythm and land on F sharp over D7? Hold the last A, interrupt an answer or listen for the idea later. In Long V Blues, bar two stays on A7. Can the player find D7 in bar five with the chart folded?

The optional card is `dev/project/PLAYING-CHECK.md`. Development can continue while that question is open. No blind listening session is due.

### Room to explore

Owner’s Windows PC, MiniFuse and RTX 4080 at 3440 × 1440 are the target. There is no installed sound-bank size cap. Use the resources that make playing better. The Play along trial is at `C:\dev\Interval-playalong`. Face and Write live under the old OneDrive Interval folder in `dev/render/face` and `dev/design/arrange`.

### What to preserve

Keep the desktop app recoverable, the frozen comparison sealed and private songs, takes and libraries local. Reconcile shared edits through `dev/project/LANES.md`. Existing player choices, including take D, stand while alternatives are being tried. Owner decides which trials become defaults. Publishing or deployment needs his explicit instruction.

*22 December 2026 · Personal Windows edition · The live roadmap takes precedence.*
