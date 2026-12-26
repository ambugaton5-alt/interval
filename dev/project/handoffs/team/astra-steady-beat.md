# Astra · Steady beat · codex/steady-beat from one-neck 4cf18f2

## In progress

Reviewed the shared handoff and lane notes, source rules, Library and Play roadmap, Names, One neck, Ink, Scene, Homes and Voices, the previous timing reports and the two checks. Taking tools/over.cjs, tools/steady-beat.cjs and tools/odd-clock.cjs in Face plus the job report and possible stand-alone patch. No player-facing change or naming decision. No action for Claude, Band, Ink or the other lanes. No generated output, integration or deployment.

The Over test did not switch on Click. A 105 ms stall before alternate beats reproduced five 1.132 s polling gaps against uninterrupted 0.566 s sound. Dropping the fourth source start left the poll green and produced a measured 1.132 s hole. Replacing that assertion with score, schedule and recorded output checks. Odd metre’s Alone step deliberately hides the pick and clears events in rounds 2 and 3. Checking the clock through those bars too.

Over passed all 91,158 checks. The Odd metre recorder first mistook an accent tail for a template and counted lookahead events past Stop. Corrected both. The twelfth loaded capture stopped after 46 blocks. Its exception stays a failure and will report the frame numbers on a discontinuity. A planted timestamp correction moved the pick while the audio clock advanced. The planted missing woodblock was the only one missing in its take.

## Ready for review

[Measurements and reproduction](../jobs/astra-steady-beat.md). Over was a polling fault. Odd metre did not recur in 30 attempts, 27 complete. Two more recordings stopped in idle trials, one with a duplicate frame label. No app patch warranted. Source tests and report only, no listening, merge or deployment. Claude and Band can use the diagnostic on the PC. No other action.
