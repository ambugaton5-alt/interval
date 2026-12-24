# Interval Phase 24. Research brief for Neon on adaptive musicianship

## A band that plays with you

### Neon’s assignment

Design a replacement for Interval’s musical decision-making. Can the band understand where a piece is going, hear what the player contributes and choose a part that makes the whole performance better?

### What matters most

Judge the arrangement, groove, harmonic choices, conversation and command of the genre. Use simple shared sounds that preserve timing, dynamics and articulation. A more lifelike instrument earns no extra credit in the first comparison.

### First experiment

Give two radically different arrangers the same chart. Change only the player’s phrase. Listen for what the band changes, what it wisely keeps steady and whether the result invites another chorus.

### Scope

Edition 3 supersedes both earlier briefs. Any part of the engine can be replaced. Instrument development comes later.

## Three different musical jobs

### Virtual band

Accompany a person in real time. Keep the agreed form and pulse while adjusting register, density, accents and the space between phrases. When the player takes the bass part, the other musicians should still make the harmony clear.

### Partner

Trade ideas with one musician. Recognise the shape of a call, answer it, remember it and bring it back transformed. Make the next entrance obvious. Sometimes a two-note reply or a beat of silence is the strongest answer.

### Backing tracks

Write a complete performance with an opening, a main idea, contrast and a convincing return. For practice, preserve dependable chord arrivals through repeated passes. Let small variations reward attention without disrupting a scale run.

### The difference matters

A backing track can be excellent without listening. Test that first. For interactive playing, require evidence that changing what the musician plays changes the band’s decisions in a useful way.

## The first eight bars

### Give both arrangers this original chart

Use medium swing at 120 bpm in F major. Play one chord per bar. Fix the sounds, balance and random seed. Reveal player notes only as they occur.

Bars 1 to 8: Gm9 / C13 / Fmaj9 / D7 / Gm9 / C13 / Fmaj9 / F6

### First pass

Play D, F and G over the first two bars. Land on A as Fmaj9 arrives, then leave a gap. A plausible answer recalls the rhythm in a lower register and leads toward D7. Let the band decide whether the piano or bass should speak.

### Change just the ending

Repeat the opening. Sustain A into bar four and play a busy phrase over D7. Does the earlier answer now crowd the player? Try delaying it, thinning the piano or giving the drummer a quiet cue. Keep the walk and destination clear.

### What to bring back

Render each accompaniment under both player takes. If the swapped versions feel equally appropriate, investigate what the arranger actually heard. These examples are probes. Keep the test cases out of the implementation.

## Theory that changes the music

### Read several bars ahead

In the first four bars, Gm9 and C13 lead to Fmaj9. D7 then points back to G minor. An arranger can use that temporary pull to shape the bass approach, the top voice and the timing of the next entrance.

### Test a meaningful difference

Replace D7 with Dm7. Over D7, F-sharp can lean up to G. Over Dm7, F natural offers a different route. If the player sustains F natural over D7, it can sound like a sharp ninth. Try voicing F-sharp well below it. Compare that tension with leaving the third out.

### Follow voices across the band

Trace the movement from B-flat to A over C13 to Fmaj9. Give it to the keyboard once and to the player next. Can the piano relinquish that line while the cadence still reads clearly?

### Know when the analysis changes

Repeat on a modal vamp and a pedal riff. Preserve a characteristic colour or a displaced accent when that is the organising idea. A cadence at every opportunity would spoil both.

## A. Plan a whole composition

### Hypothesis

A composer that chooses the form, thematic returns and harmonic destinations first can give the band a sense of direction over dozens of bars.

### Build independently

Represent sections, phrases, cadences, important voices and intended gaps as editable decisions. Search across several possible arrangements. Honour written chords and rests. Weigh melodic continuity, contrast, register and tension according to the style. Let local choices change while the longer intention survives.

### Research leads

The [Jazz Harmony Treebank](https://github.com/DCMLab/JazzHarmonyTreebank) illustrates hierarchical harmonic analysis. [MorpheuS](https://arxiv.org/abs/1812.04832) explores recurring patterns and tension in structured generation. Test whether those ideas can guide an entire rhythm section.

### Try to disprove it

Remove the section plan but retain the local rules. After a contrasting middle, can musicians hear which version returns to an earlier idea with purpose? Discard the extra planning if it produces textbook resolutions and predictable symmetry.

## B. Compose with a vocabulary

### Hypothesis

An arranger can learn taste from how expert musicians handle recurring situations. Store complete exchanges among instruments, including the rests, pickups and overlapping releases that give each phrase its identity.

### Build independently

Index cleared examples by musical function, incoming momentum, register, groove, role and destination. Search for compatible phrase sequences, then rewrite their pitches and voice leading for an unfamiliar chart. Preserve the relationships between parts. Test this against A first.

### Research leads

[AccoMontage](https://arxiv.org/abs/2108.11213) studies accompaniment through phrase selection and adaptation. [Somax2](https://github.com/DYCI2/Somax2) provides a precedent for interactive improvisation from musical memory. Explore phrase relationships in editable scores before investing in recorded sound.

### Try to disprove it

Withhold an entire tune and every alternate take. Change the destination chord and introduce a rest. Reject the approach if it needs the original progression, gives away its joins or routinely reproduces identifiable source phrases.

## C. Write all the parts together

### Hypothesis

A single model trained on complete arrangements could learn which notes belong together and when one instrument should leave room for another.

### Build independently

Give a multitrack model the form, style, harmony, player role and fixed passages. Generate editable performances with attack times, lengths, voicings and accents. Compare joint generation with generating each part separately, using the same sounds and development material.

### Research leads

Study the [Multitrack Music Transformer](https://arxiv.org/abs/2207.06983) for representation and Stanford’s [Anticipatory Music Transformer](https://crfm.stanford.edu/2023/06/16/anticipatory-music-transformer.html) for filling gaps around fixed parts. Check whether a candidate preserves fine timing and supports the controls the experiment needs.

### Try to disprove it

Move a bass pickup while locking the final chord and the player’s line. Regenerate the preceding two bars. Does the pianist leave the new pickup audible? Reject attractive output that repeatedly loses the form, ignores a locked part or depends on hand-selecting rare successes.

## D. Let the musicians interact

### Hypothesis

A group of independent musical decision-makers with shared knowledge of the form may handle live surprises better than one centrally written performance.

### Build independently

Give each musician a memory of the last few phrases, a view of the shared pulse and a role. Let them offer a response, support a colleague or stay quiet. Resolve competing fills before notes are due. Keep already scheduled attacks fixed and adapt the next musically safe entrance.

### Research leads

[Active Trading with Impro-Visor](https://musicalmetacreation.org/mume2016/proceedings/Kondak_Impro_Visor.pdf) explores responding to a player. [ReaLchords](https://proceedings.mlr.press/v235/wu24c.html) tackles online chord accompaniment. Interval’s harder question is whether an ensemble can respond while respecting an agreed chart.

### Try to disprove it

Compare the group with a single arranger hearing the same cues. Interrupt, hesitate and resume. Reject a group that competes for gaps, follows every hesitation or cannot recover a clear downbeat.

## Can Partner hold a conversation?

### Set up a fair turn

Start with Short replies. Feed an original two-bar call as timed notes. Try the same contour with a different rhythm, then the same rhythm with a different ending. Include silence and a false start. Reveal the call only as it unfolds.

### Give the answer a purpose

Compare a direct echo, a complementary phrase and a reply that develops a fragment from an earlier turn. Move the harmony underneath the reply. Listen for an idea that remains recognisable while landing naturally on the new chord.

### Make room for playfulness

Try a displaced echo after several predictable exchanges. Let the player interrupt it. Does Partner withdraw gracefully and remember the joke later? Reject novelty that makes it difficult to find the next entrance.

### Separate perception from choice

Retest the strongest replies with missed or ambiguous notes. Log missed cues, time to respond and a safe return to chart-led playing. With input off, preserve the player’s turn and make no claim to have heard them.

## Can it arrange a whole track?

### Write a 32-bar piece

Give each candidate one two-bar idea and a purpose for the track. Use eight bars to establish the idea, eight to develop it, eight for a contrasting section and eight to return. Let the arrangement change who owns the idea and how the band supports it.

### Test whether order matters

Move the return ahead of the contrasting section. Preserve the performances inside each section. Ask where the energy peaks, which opening idea is remembered and whether the ending now feels premature. Check that a bad edit did not reveal the answer.

### Then write a practice version

Loop the first eight bars for eight passes. Keep the pulse, changes and entry points dependable. Let the bass vary one approach, let the drummer mark a longer boundary and leave some passes alone. A player practising scales should never have to chase a fill.

### Decision

Repeat with an unfamiliar form. A composer that can only rearrange one template has yet to demonstrate control over form.

## Does the genre survive?

### Remove the easiest clues

Use the same plain instrument sounds across competing versions. Preserve note lengths, dynamics and rhythmic placement. Ask musicians familiar with each style to identify what makes the performance convincing and which part gives it away.

### Jazz

Compare comping behind a sustained line with comping behind a busy one. Let the bassist lead an approach while the drummer carries time. Listen for a rhythmic idea that develops across the changes and a cadence the player can feel.

### Funk

Build an interlocking sixteenth-note groove. Give the guitar and keys different parts of the rhythm. Remove one. Does the bass still make the pocket clear? Compare a displaced accent against a fixed backbeat and let a player choose where to enter.

### Neo-soul

Carry a top voice across the change while inner voices move. Let bass and keys choose different moments to resolve a suspension. Compare their placement against a stable drum pulse. A dense chord or a uniformly late part is a poor substitute for this conversation.

## Write metal as an ensemble

### Start with the riff

Give two writers the same tuning, drum accent pattern and stop. One develops a guitarist’s original motif through transformation and search. The other generates tablature together with bass and drums. Hear both through a plain shared guitar sound.

### Thrash

Write a low E gallop that opens into half-time without losing its identity. Compare bass sustaining beneath the short strokes with bass doubling every pick. Make the shift audible through orchestration while the tempo stays fixed.

### Progressive metal

Displace a low B figure against steady cymbals. Let the kick reinforce selected accents. Have the player extend a lead across the expected return. Can the second guitar open space and still make the band’s next unison unmistakable?

### Keep the part playable

Check fret reach, string changes, pick recovery, muting and time for a bend to settle. Keep articulation when it changes the rhythm or phrase. Defer amp comparisons, sample capture and neural guitar synthesis until the writing works with one exposed guitar.

## Evidence worth collecting

### Annotate decisions

Collect multiple original responses to the same call. Ask arrangers to mark the intended destination, the voice carrying the idea, where they held back and an alternative they rejected. Keep full sections and the relationships between instruments.

### Read existing collections carefully

The [Jazz Trio Database](https://huwcheston.github.io/Jazz-Trio-Database/installation/database-structure.html) offers estimated onsets and piano notes. [Groove MIDI](https://magenta.withgoogle.com/datasets/groove) gives performed drum timing. [Weimar](https://jazzomat.hfm-weimar.de/download/download.html) provides solo transcriptions. A solo alone cannot explain an accompanist’s decisions.

### Check rights and coverage

[JazzSAMBA](https://zenodo.org/records/22943963) includes ensemble takes and piano MIDI under a noncommercial share-alike licence. Verify permissions separately for analysis, training, playback and distribution. Record provenance and exclude material with unresolved rights from product use.

### Avoid false confidence

Keep whole tunes, players and alternate takes together when dividing development and evaluation material. Flag thin genre coverage. A jazz result cannot establish competence in metal, funk or neo-soul.

## What earns a recommendation?

### First, musical judgement

Hide the method, match levels and reverse the order. Ask players which version they would keep playing with and where it helped or crowded them. Let them reject every version. Include an independent human arrangement with the same sounds when available.

### Then, evidence of adaptation

Cross the player takes and accompaniments. Compare responses with the cue present, removed and changed. A useful response should fit the right take more often, yet leave the pulse alone when a passing note needs no answer. Report ties and counterexamples.

### Protect the player’s control

Test a new chart, a tempo change, a mute and a handover. Check recovery, deadlines and exact rests. A beautiful but unresponsive arrangement can qualify for a backing track. It cannot establish live interaction.

### Keep sound separate

Repeat the strongest comparison with richer instruments. Record any reversal and investigate what the new sound revealed. Tone cannot compensate for confused form, poor time or a partner that ignores the player.

## What Neon should return

### First comparison

Start with A and B on the eight-bar test. Both can be explored with a small original score collection and simple sounds. Save every attempt. Return a blind pair, the swapped versions, an annotated score and the strongest failure. Explain one decision by bar and beat.

### Challenge the winner

Try C on a withheld chart and D in live exchanges. Compare a hybrid only after the independent trials expose complementary strengths. Document which musical abilities each design adds and what it costs in data, compute, latency and authoring effort.

### Make three recommendations

Choose a direction for the virtual band, Partner and backing tracks separately. Say what to replace, what is worth keeping and what evidence would overturn the recommendation. Include how metal writing fared. An inconclusive result is valid.

### Boundary

Use the [shared handoff](../HANDOFF.md) and an isolated study. Keep [First Play](neon-dec17.md) separate. This proposal leaves the app unchanged. No purchases, external contact, new recordings or release are authorised here.
