---
domain: example
id: triangle-d
title: Two ways to play D
instrument: guitar
tuning: standard
bpm: 80
source: Original study for LX-TRIANGLE
---

## Variant: line | The line
description: Listen for three notes, then all three together.
events:
  - 0 | 1.9 | 4:7=A3
  - 1 | 1.9 | 3:7=D4
  - 2 | 1.7 | 2:7=F#4
  - 4 | 2.65 | 4:7=A3 3:7=D4 2:7=F#4

## Variant: triangle | The triangle
description: Which pitch changed?
events:
  - 0 | 1.9 | 3:2=A3
  - 1 | 1.9 | 2:3=D4
  - 2 | 1.7 | 1:2=F#4
  - 4 | 2.65 | 3:2=A3 2:3=D4 1:2=F#4

## Variant: pairs | Side by side
description: Compare the two low notes, then the middle pair and the high pair.
events:
  - 0 | 0.93 | 4:7=A3
  - 1 | 0.93 | 3:2=A3
  - 2 | 0.93 | 3:7=D4
  - 3 | 0.93 | 2:3=D4
  - 4 | 0.93 | 2:7=F#4
  - 5 | 0.93 | 1:2=F#4
