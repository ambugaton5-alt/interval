# The brain: one musician who can play anything, and blend

Proposal, 5 December 2026, for Chris to adopt or change. Not the roadmap until he does.

Chris, 5 Dec: "consistent expert improvisational ability across genres, and realistic playing dynamics and instrument
sound across instruments. It should also be flexible enough to know when and how to blend genres effectively. For
example, saxophone improvisation over metal would effectively become jazz metal, and not just jazz sax over metal, or
a metal guitar solo played on a saxophone."

## What exists

`partner.js` has a style grammar per persona (`P[id]`): strong and weak note pools by complexity, rhythm cells,
phrase types after the Weimar Jazz Database's mid-level units, contour habits, endings, ornaments, swing and feel,
from published research (header of `partner.js`). It has motif memory, conversation roles and a performance layer.
The band has a director, moments, riffs and one strumming hand. Instruments are flags (`bend`, `slide`, `vib`,
`hammer`, `sustain`) on recorded or synthesised voices; the alto sax is Weresax (Karoryfer, CC0).

**The limit:** a persona is one bundle: a genre's language, an instrument (`inst`), and that genre's habits on that
instrument. Choose sax over the Metal band and you get one of two things: the jazz persona's language with the
band ignored, or the metal persona's language with a sax sound. Chris named both failures.

## The idea: three layers, not one bundle

1. **Language** (genre): harmony (note pools, chromaticism, outside playing), rhythm (cells, subdivision, syncopation,
   metre), phrase types and lengths, form habits, feel (swing, push, lay back), dynamics shape.
2. **Idiom** (instrument): what that body does well and what it can't. Range and comfortable register; breath (a sax
   phrase has to breathe: about 2 to 8 seconds, then a gap); articulation (sax: tongued, slurred, ghosted, growl,
   scoops, falls, subtone, altissimo cries; lead guitar: bends, vibrato width, pinch harmonics, tapping, legato,
   tremolo picking, sweeps; keys: two hands, voicings, sustain pedal); idiomatic figures (sax: diatonic runs,
   arpeggios in thirds, side-slips; guitar: box shapes, pentatonic positions, string skipping, open-string pedals);
   and how dynamics change timbre (a sax gets brighter and edgier as it gets louder; a guitar into high gain gets
   compressed, so its dynamics are in the attack and the hand).
3. **Context**: the band's genre, the section, its energy, the moment (breakdown, build), what the player just did.

A solo is the language spoken through the idiom in the context. A blend is a choice, dimension by dimension, of
which language governs, made by a **fusion map** drawn from how real fusion genres work, not an average of two
personas (an average of jazz and metal is neither).

## Blending: the fusion map

For each pair of languages, each dimension takes a source and a weight. Jazz metal (Shining's *Blackjazz*,
Panzerballett, Ihsahn with Jørgen Munkeby's sax), as a first worked case:

| Dimension | Governed by | What that means for the sax |
|---|---|---|
| Rhythm grid and accents | Metal | 16ths and triplets locked to the riff; accents with the kick; odd groupings that resolve with the riff |
| Energy and dynamics arc | Metal | Intensity follows the section; at high energy the sax overblows, growls, screams in altissimo |
| Harmony and line building | Jazz | Chord tones and colour on the targets, chromatic approaches and enclosures; side-slipping over pedal-tone riffs (outside and back in) |
| Phrase shape | Mixed | Jazz's line types, cut to metal's phrase lengths (two and four bars, ending on the riff's turnaround) |
| Feel | Metal | Straight; no swing over a straight band |
| Idiom | Sax | Breath, sax figures and articulation, always; never guitar shapes |
| **The band answers** | Jazz, a little | Extensions in the guitars' voicings (add9, minor 11, a flat-five colour), unisons with the soloist's motif at section ends, the drummer's ride on a breakdown |

**When to blend, and how much:** blending is on when the soloist's home language differs from the band's (a sax's
home is jazz, soul, funk; a banjo's is bluegrass), or the player asks for it. Its depth follows the music: deeper in a
solo section than over a verse riff, deeper as a song goes on. Pairs with no good precedent stay closer to the host
genre. The player can set it (a "blend" control: host, mixed, guest).

**How we know it worked** (the two failures are tests):
- *Jazz sax over metal*: the soloist's onsets don't sit on the band's grid, or the solo ignores the riff's accents
  and phrase ends. Measured: onset alignment with the riff and kick, phrase ends on the turnaround.
- *A metal guitar solo on sax*: idiom violations. Measured: phrases without breaths, interval patterns of guitar
  shapes (wide skips across strings, tapped arpeggios), no sax articulation.
- *Jazz metal*: on rhythm features the solo measures close to metal; on pitch features, close to jazz.

## Expert, consistently, in every genre

The tone lesson applies here: fitting to measurements of real players beat tuning by taste. Each language is
calibrated against real solos, feature by feature (note density, interval and contour statistics, chromaticism,
syncopation, phrase length, repetition, dynamics range), like the guitar EQ against Herbst's records.

| Genre | Reference | Licence (to confirm before use) |
|---|---|---|
| Jazz | Weimar Jazz Database (456 transcribed solos; already the source of the grammar) | Open; confirm |
| Rock, funk, jazz, bossa, singer-songwriter guitar | GuitarSet's solo takes | CC BY 4.0 |
| Drums (all genres) | Groove MIDI Dataset (13 h, real drummers) | CC BY 4.0 |
| Metal, blues, country solos | No free transcribed corpus found yet; published musicology plus statistics we measure from tabs we can use | Open question |

## Realistic dynamics and sound, every instrument

The strumming hand's method, for each family: measure real players, then structured variation (habits) rather than
fresh dice per note (ADR-047).
- **Lead guitar**: a picking hand (alternate-picking accents, attack strength into the amp, bend and vibrato shapes
  measured from GuitarSet's solos); the high-gain hand for chugs and palm mutes.
- **Sax**: a breath model (phrase-level swell, where breaths fall, onsets tongued or slurred, how notes end) and
  timbre by dynamics (layers measured, ADR-048). Weresax's articulations decide how far this goes; a fuller free sax
  library is a research item.
- **Drums**: GrooVAE-style feel (Magenta, Apache 2.0) from the Groove MIDI Dataset.
- **Keys and bass**: voicing balance, touch and pedalling; fingers against pick.
- **Every recorded instrument**: layer strengths measured (ADR-048's tool), so harder always means louder.

## Order, each step heard before the next

1. **The critic.** Feature measures for solos and parts, run on real references (the table) and on the partner.
   Gate: it separates real soloists from today's partner, and says where each persona is off. **v0 done 5 Dec**
   (`research/critic-v0.md`): 79% on GuitarSet; the partner's phrases are half as long, square on the beat,
   all legato, without sixteenths or triplets.
2. **Language and idiom apart.** Split each persona into a language and an instrument idiom, behaviour unchanged
   (the arranger's and planner's outputs identical for every existing setting). Idioms first for sax, lead guitar,
   keys, bass. **Seam done 5 Dec**: every idiom the performance layer reads goes through `idiomFor(style,
   instrument, weight)`; weight 0 is identical (fingerprint of 125,751 notes, every style on every instrument,
   unchanged: `critic/fingerprint.js.txt`). `IDIOMS.wind` holds the sax's measured habits. Sources: `research/brain-sources.md`.
3. **Expert per genre.** Calibrate each language to its references with the critic. Gate: a clip per genre, Chris.
4. **Expression per instrument.** Sax breath and articulation, the lead picking hand, the high-gain hand, layers.
   Gate: clips.
5. **Fusion v1: sax over metal becomes jazz metal.** The fusion map, the band answering, the blend control. Gate:
   Chris hears jazz metal, not jazz sax over metal and not a guitar solo on a sax. Then more pairs.
6. **Learned parts.** Feel models in the browser; offline drafting for authored songs.

**Alongside, production:** the electric chain into the app (shipped capture first, ADR-049), the bass and kick
low end, quad-tracking, NAM A2, and a mix-bus pass, each with its clip.
