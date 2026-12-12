---
domain: example
id: u13-bells
title: Same eight notes, two routes
instrument: ukulele
tuning: ukuleleHighG
autoRegisters: false
capo: 0
bpm: 84
source: Original Interval study for u13
---
Listen to how long each note lasts, not to which note it is.

## Variant: plain | One note at a time
root: C
description: The scale runs along the strings. Every note stops before the next one starts.
events:
  - 0 | 0.85 | 3:0=C4
  - 1 | 0.85 | 3:2=D4
  - 2 | 0.85 | 2:0=E4
  - 3 | 0.85 | 2:1=F4
  - 4 | 0.85 | 2:3=G4
  - 5 | 0.85 | 1:0=A4
  - 6 | 0.85 | 1:2=B4
  - 7 | 2 | 1:3=C5

## Variant: bells | Across the strings
root: C
description: From G upward the notes take turns between string 4 and string 1, and each one rings into the next.
events:
  - 0 | 1 | 3:0=C4
  - 1 | 2 | 3:2=D4
  - 2 | 1 | 2:0=E4
  - 3 | 2 | 2:1=F4
  - 4 | 2 | 4:0=G4
  - 5 | 2 | 1:0=A4
  - 6 | 3 | 4:4=B4
  - 7 | 3 | 1:3=C5
