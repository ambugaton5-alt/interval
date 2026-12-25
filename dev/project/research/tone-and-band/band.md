# What to keep when the band changes key

**Recommendation · opinion.** Start with a section the musicians wrote together. Keep the bass movement, the direction of the riff and the places the drummer answers it. Give Interval the jobs a fixed backing track cannot do for you. Let it move the harmony, leave your part out, wait another chorus and bring the band back in on cue. First make the **same arrangement** worth repeating in two keys. [Owner’s verdicts][heard] and [the study](#the-prog-test) justify trying this. Neither settles which sound you prefer.

## The prog test

**Measured by Pedro Sarmento, Jackson Loth and Mathieu Barthet.** In [*Between the AI and Me*, §§3.2–3.4](https://arxiv.org/html/2407.21615v1#S3.SS2), 32 prog metal fans judged 60 loudness-normalised 15-second clips, all played by Guitar Pro 7’s default instruments. In each genre (prog metal and rock) there were ten human-written pieces, ten randomly chosen model outputs and ten hand-picked outputs. The fans rated human prog higher on liking than every AI group. Hand-picked prog and human prog differed significantly on **liking alone** among the eight questions. That comparison just cleared the authors’ threshold (Q3, 0.00316 against 0.0033). Treat it as evidence about preference in this group. [Table 2](https://arxiv.org/html/2407.21615v1#S4.T2) · [Authors’ reading, §§5.1–5.5](https://arxiv.org/html/2407.21615v1#S5.SS1)

**Listening reports collected by Sarmento, Loth and Barthet.** Fans mentioned changing metre and technique when recognising prog. When explaining why a piece seemed artificial, they also mentioned arbitrary bass lines, repetitions that went nowhere and melodies missing their resolution. These are [reported associations](https://arxiv.org/html/2407.21615v1#S4.SS2). The experiment [couldn’t judge long form, touch or timbre](https://arxiv.org/html/2407.21615v1#S5.SS5), and tested neither Interval nor jazz or blues.

## What the other branch actually compares

**Source check at [c9504a3](https://github.com/ambugaton5-alt/interval/commit/c9504a33c295e928e0efeb6572a6ee04e5e479ec).** [The standalone written-piece player][written] and [the live path][call] answer different questions. With a suitable local book and a successful match, the live path selects sections, casts players and calculates [arrangement-specific faders][faders]. In a heavy arrangement flagged `loud`, the default [people on, beats off][switch] requests `own=1`. The band takes the musicians’ rhythm and **rewrites the riff notes**. Switching beats on requests `2`, which can also replace rhythms. The direct fitting path `0` is used for non-loud matches. [Riff handling][riff] · [Section choices][song] · [Fallbacks and retained bars][live]

**Opinion.** An unsuccessful heavy render there would leave the most important version untested. Compare `own=0` and `1` in an offline experiment with the **same selected section**. A switch between “old” and “new” changes [many things][switch]. Even `0` can [re-strike long notes][struck] or [move a bass arrival to the root][bassfit]. Check the resulting notes before calling it faithful.

**Measured here at [c9504a3][spoken].** After choosing a take, the rewriting paths can add the note that identifies the mode. Over A major in E Dorian, I supplied an E on both guitars and the bass on beat three. The final `spoken` pass moved **all three to C♯**. Direct fitting skips this pass. For a fair comparison, check whether both versions still express the requested mode and log which instruments moved. Keep the bass rig fixed.

### Where the stroke goes

**Measured here, no audio.** I gave [the live score converter][hands] two opposite sweeps of the same four-note C grip, each spanning 31.25 ms at 120 bpm. Both became the same ascending grip on one tick with offsets of 0, 1, 2 and 3 ms. The converter now treats short chokes and swung sixteenths separately. Neither preserves this sweep. The [later performer][feel] can vary timing, but the source direction has already gone. Separately, [fitting eight bars of 4/4 to 7/8][meter] kept 56 of 64 equally spaced test attacks. Every last eighth disappeared. This would lose a pickup on that eighth. Its frequency in real arrangements is unknown.

### Where the doubles come from

**Measured here on [one-neck bf04732][base], using zone metadata.** For each of 64 low-string palm-mute positions I requested the Strat then the bridge guitar from [the stage][string]. The probe supplied only the common mute bank and intercepted playback. All 128 calls selected [the same Ibanez bank][chug]. The built-in version selected the same recorded zone for both sides in **64/64 pairs**. With [studio neighbour selection][near], all 64 pairs used different zones, by borrowing nearby frets. This tests sample selection alone. [The host loads the shared banks for both guitars][host]. A different label or [second event schedule][copy] cannot establish an independently played double. Log the bank, string, fret and take actually used, especially when comparing the PC guitars.

**Measured again on [band-brain][twice].** The same unforced calls gave the same counts. For a loud arrangement with a right guitar playing at most 30% as many events as the left, `twice` copies left attacks missing on the right and marks them `take:2`. With that [override][forced], a fresh bank per test and left played first, **64/64 built-in and 12/64 studio** pairs shared a zone. The [selector][select] wraps the take number by the number of available choices. These counts apply to one ordering and velocity. Collision rates in songs are unknown.

### Where the low mids go

**Measured here on [one-neck][base].** The [guitar rig’s post EQ and the channel EQ][sheet] are [both applied][order] in [separate passes][post]. Below is their combined gain in dB on the first rhythm guitar, before compression. The studio rows are filter calculations with the studio switch set, without loading any PC recordings. These numbers exclude the pickup, input shaping, amp, cabinet response, fader and room.

| Style and desk | 150 Hz | 320 Hz | 650 Hz | 3.5 kHz |
|---|---:|---:|---:|---:|
| Metal, built-in | −2.73 | −6.01 | −6.88 | −7.87 |
| Odd-time rock, built-in | −2.64 | −5.59 | −6.85 | −7.71 |
| Shuffle or slow blues, built-in | −4.06 | −8.22 | −7.53 | −0.57 |
| Shuffle, studio | −4.64 | −4.24 | −2.08 | +2.82 |
| Slow blues, studio | −2.68 | −2.65 | +2.19 | −2.61 |

**Measured here.** In the same test with just the channel EQ (use `[c.eq]` below), built-in shuffle returned −6.18 dB at 320 Hz and +0.52 dB at 3.5 kHz.

**Opinion.** For the grating edge, compare the same blues print with just the channel EQ bypassed, loudness matched after the switch. If the printed band still grates, mute one source at a time before reaching for a notch. The metal row gives little reason to prescribe another blanket treble cut. Keep the bass rig and its level fixed.

<details>
<summary>Repeat the checks without rendering or fetching music</summary>

Run each block as an ES module from the repository root at the indicated revision. For Node, pipe the text of a block to `node --input-type=module`. The first uses a disposable copy of [the band branch][hands]. Run the middle block on both that copy and [one-neck][base]. The last uses one-neck. All inputs are synthetic events or local metadata.

```js
import { toTracks } from './dev/src/ensemble/people/hands.mjs'
import { remeter } from './dev/src/ensemble/people/meter.mjs'
import { spoken } from './dev/src/ensemble/people/band.mjs'
const g = {root:9,tone:{0:true,4:true,7:true}}
const riff = [['gtr',0,1,45,.8],['gtr',2,.5,52,.8],['gtrR',2,.5,52,.8],['bass',2,.5,40,.8]]
console.log(spoken(riff,{list:[{t:0,end:4,g}]},{pc:4,mode:'dorian'}))
const grip = [48, 55, 60, 64]
for (const pitches of [grip, [...grip].reverse()]) {
  const notes = pitches.map((p,i) => ['gtr', i*2/96, .5, p, .8])
  console.log(toTracks(notes).gtr.map(n => [n.t,n.m,n.off]))
}
const n = Array.from({length:64},(_,i) => [48*i,16,i,80]) // index in pitch slot
const c = [[0,0,'']]
const out = remeter({id:'probe',m:4,n:8,chords:c,anchor:c,parts:[{n}]},3.5)
const kept = new Set(out.parts[0].n.map(x => x[2]))
console.log(kept.size, n.map(x => x[2]).filter(i => !kept.has(i)))
```

```js
import fs from 'node:fs'
import { index } from './dev/src/ensemble/dsp/bank.mjs'
import { Stage } from './dev/src/ensemble/dsp/stage.mjs'
import { neighbours } from './dev/ensemble/studio.mjs'
for (const studio of [false,true]) for (const right of [undefined,2]) {
  if (right && !Stage.prototype.choose) continue
  const chug = index(JSON.parse(fs.readFileSync('inst/chug.json')))
  if (studio) neighbours(chug)
  const hits = []
  const probe = { banks:{chug}, pool:[], bends(){}, vibs(){},
    ch:{gtr:{c:{kind:'gtr',bank:'gtr:strat'}},gtrR:{c:{kind:'gtr',bank:'gtr:bridge'}}},
    choose:Stage.prototype.choose, string:Stage.prototype.string,
    voice:() => ({start:(b,z) => hits.push([b.name,z])}) }
  for (const [s,open] of [40,45,50,55].entries()) {
    for (let f=0; f<16; f++) for (const ch of ['gtr','gtrR']) {
      const e = {ch,s,m:open+f,v:.8,d:3000,art:'palm',k:'on',take:ch==='gtrR'?right:undefined}
      Stage.prototype.fire.call(probe,e,0)
    }
  }
  console.log(studio,right,hits.filter(h => h[0]==='chug').length,
    hits.filter((h,i) => i%2===0 && h[1]===hits[i+1][1]).length)
}
```

The last check passes a one-second unit impulse through the project’s [biquads][eq] at [48 kHz][rate] and evaluates the magnitude at each frequency.

```js
import { Eq } from './dev/src/ensemble/dsp/fx.mjs'
import { styleOf } from './dev/src/ensemble/styles.mjs'
import { sheetFor,desk2 } from './dev/src/ensemble/mix.mjs'
for (const studio of [false,true]) {
  desk2.studio = studio
  for (const id of ['metal','prog','shuffle','slowblues']) {
    const c = sheetFor(styleOf(id)).ch.gtr
    const x = new Float32Array(48000)
    x[0] = 1
    for (const b of [c.rig.post,c.eq]) new Eq(b).run(x,x.length)
    console.log(studio,id,[150,320,650,3500].map(f => {
      let a=0,b=0
      x.forEach((v,i) => {
        const w = 2*Math.PI*i*f/x.length
        a += v*Math.cos(w)
        b += v*Math.sin(w)
      })
      return (20*Math.log10(Math.hypot(a,b))).toFixed(2)
    }))
  }
}
```

</details>

## Five records, five decisions

**Practices reported by the named engineers in [Sound On Sound](https://www.soundonsound.com/).** Each source applies to its whole row. Album accounts describe the approach across the record. Where the engineer gave a usual setting or described alternatives, the exact setting on a specific bar is unknown. I did not audition or measure these records.

| Recording and source | Doubles and panning | Bass against guitars | Room for the kick | What ties it together |
|---|---|---|---|---|
| [Damnation’s Hammer, “Temple of the Descending Gods” / *Unseen Planets, Deadly Spheres* · Mark Mynett](https://www.soundonsound.com/techniques/making-modern-metal-part-3) | Four performances. Main pair hard L/R, quieter pair about 85% out. Multiple mics balanced first. | Low-mid bass in the scooped guitars’ space. Dynamic EQ caught 131 Hz mute bloom on the guitars. | Automated subkick up for slower figures where there was time to decay. Separate mic for attack. | Mixed into the SSL bus compressor. His usual 10 ms attack, auto release and up to 3–4 dB reduction on peaks. |
| [Johnny Lokke, “Promises & Lies” · Mike Senior](https://www.soundonsound.com/techniques/mix-rescue-mixing-metal) | Four rhythm layers. Only the quieter inner pair got 25 ms delays returned at the extremes. | A chorus boom outlasted muting the bass. He found and cut 146 Hz on the guitars. | Reduced room ring at 74 Hz, gated the kick, cut it 3 dB at 130 Hz and briefly ducked bass on hits. | Shared room for drums and guitars with less centre in the return. Short plate on solo and voice. |
| [Rush, “Anthem” / *R40 Live* · Ryan McCambridge and David Bottrill](https://www.soundonsound.com/techniques/rush-recording-mixing-r40-live) | Alex Lifeson’s stereo effects, occasional quiet re-amp of his part. No second performance documented. In “Anthem” delays reached the surrounds. | Guitar could gain weight below 200 Hz. Mono and widened bass buses blended per song, low-level distorted bass for definition. | Shaped bass below 80 and around 200–300 Hz to leave a pocket. Kick usually had medium attack and fast release. | Subgroups into Shadow Hills, typically 1–2 dB reduction at most. |
| [Deftones, “Prayers/Triangles” · Matt Hyde](https://www.soundonsound.com/techniques/inside-track-deftones-prayerstriangles) | Stephen Carpenter had L/R tracks per part, with added brightness on the left. Independent takes unconfirmed. Paul Tingen describes the intro moving right to left. | Extra sub cabinet on bass, then controlled its weight. Chino Moreno’s verse guitar used a separate effects re-amp. | Kick and bass shared a sub bus. Kick and snare also got transient emphasis. No ducking specified. | Guitar subgroup rides, drum room send and stereo SSL Quad compression. |
| [Linkin Park, “Guilty All the Same” / *The Hunting Party* · Andy Wallace](https://www.soundonsound.com/techniques/inside-track-linkin-parks-hunting-party) | For selected sections he prefers a second performance from another repeat, delay if played once, hard L/R. Which method here is unspecified. | Rode individual bass notes in context when guitars covered them or made them jump out. | Checked polarity between sample and mic. Tail shortened as needed, ambience controlled separately. | Room chosen by section. Alan Smart C2 before master rides so the rides leave compression intact. |

## What I would change first

**Opinion, ranked.** The numbers above identify things that can go wrong. Only Owner can decide whether correcting them makes practice more inviting.

1. **Keep the written relationship between the parts.** Try the [direct fit][riff] first in metal. Keep a repeating low pedal when upper voices move. In prog, prefer a native 7/8 section with the requested grouping over [cutting 4/4][meter]. In blues preserve the pickup into the turnaround, with no reply under your held bend. In jazz leave a single comping voice and keep a walking approach aimed at the next bass note. If strict scale practice would erase the approach or the chart requires a different bass note, choose a different compatible section. The [current style coverage][teachers] includes shuffle and swing, with gaps such as slow blues and djent. Verify which path actually ran.
2. **Protect the gesture and the stereo contrast.** Keep the direction and gaps of [the recorded stroke](#where-the-stroke-goes). Reserve independent L/R performances for entries that need them. Try one narrower voice under the player, then widen the return. Check the riff in mono. [Independent sources and different schedules are separate issues](#where-the-doubles-come-from).
3. **Make space locally.** Hold the bass stem fixed. Check the [blues EQ](#where-the-low-mids-go), then isolate any heavy-guitar bloom during mutes. For fast kicks audition a shorter drum tail at the same attack level. The band already has [kick-driven bass attenuation][duck]. Additional bass processing would confound the test.
4. **Ride sections before adding a compressor.** The [arrangement faders][faders] aggregate activity across roles. Ride the competing guitar just through the player’s entry and restore it on the answer. The stage already has [shared reflections and room routing][order] and [master compression, saturation and limiting][master].

**What would change my mind.** After [the pending owner tests][heard], keep the source section, metre, drum performance, seed, sounds, mix and loudness fixed. Compare fitted and rewritten notes over the same chart with the solo chair empty. Repeat on a new key another day. If Owner chooses rewritten parts twice, drop the preference for fitted writing in that style. If neither wins, check an untouched, authorised musician’s arrangement through the identical desk before blaming the source writing. Finally test the winner against Owner’s usual backing track in an actual practice session. The decision is which one Owner chooses for another chorus. A tie settles nothing. Keep all source scores and prints [outside Git][private].

[base]: https://github.com/ambugaton5-alt/interval/tree/bf047322ce61ec763258622d9883b3d959056b01
[heard]: https://github.com/ambugaton5-alt/interval/blob/c9504a33c295e928e0efeb6572a6ee04e5e479ec/dev/project/handoffs/band-brain.md#read-this-first-the-direction-changed-on-25-december
[written]: https://github.com/ambugaton5-alt/interval/blob/c9504a33c295e928e0efeb6572a6ee04e5e479ec/dev/ensemble/written/play.mjs#L10-L26
[private]: https://github.com/ambugaton5-alt/interval/blob/c9504a33c295e928e0efeb6572a6ee04e5e479ec/dev/ensemble/written/README.md
[call]: https://github.com/ambugaton5-alt/interval/blob/c9504a33c295e928e0efeb6572a6ee04e5e479ec/dev/src/ensemble/ensemble.mjs#L82-L84
[faders]: https://github.com/ambugaton5-alt/interval/blob/c9504a33c295e928e0efeb6572a6ee04e5e479ec/dev/src/ensemble/people/faders.mjs#L13-L25
[switch]: https://github.com/ambugaton5-alt/interval/blob/c9504a33c295e928e0efeb6572a6ee04e5e479ec/dev/src/ensemble/choices.mjs#L4-L16
[riff]: https://github.com/ambugaton5-alt/interval/blob/c9504a33c295e928e0efeb6572a6ee04e5e479ec/dev/src/ensemble/people/band.mjs#L40-L64
[bassfit]: https://github.com/ambugaton5-alt/interval/blob/c9504a33c295e928e0efeb6572a6ee04e5e479ec/dev/src/ensemble/people/band.mjs#L68-L75
[song]: https://github.com/ambugaton5-alt/interval/blob/c9504a33c295e928e0efeb6572a6ee04e5e479ec/dev/src/ensemble/people/song.mjs#L32-L37
[live]: https://github.com/ambugaton5-alt/interval/blob/c9504a33c295e928e0efeb6572a6ee04e5e479ec/dev/src/ensemble/people/live.mjs#L11-L36
[hands]: https://github.com/ambugaton5-alt/interval/blob/c9504a33c295e928e0efeb6572a6ee04e5e479ec/dev/src/ensemble/people/hands.mjs#L9-L30
[meter]: https://github.com/ambugaton5-alt/interval/blob/c9504a33c295e928e0efeb6572a6ee04e5e479ec/dev/src/ensemble/people/meter.mjs#L1-L10
[feel]: https://github.com/ambugaton5-alt/interval/blob/c9504a33c295e928e0efeb6572a6ee04e5e479ec/dev/src/ensemble/feel.mjs#L57-L89
[teachers]: https://github.com/ambugaton5-alt/interval/blob/c9504a33c295e928e0efeb6572a6ee04e5e479ec/dev/src/ensemble/people/pick.mjs#L3-L10
[string]: ../../../src/ensemble/dsp/stage.mjs#L235-L245
[chug]: ../../../../inst/chug.json
[near]: ../../../ensemble/studio.mjs#L33
[host]: ../../../ensemble/host.mjs#L68-L76
[copy]: ../../../src/ensemble/ensemble.mjs#L155-L162
[sheet]: ../../../src/ensemble/mix.mjs#L52-L64
[order]: ../../../src/ensemble/dsp/stage.mjs#L315-L345
[eq]: ../../../src/ensemble/dsp/fx.mjs#L7-L40
[rate]: ../../../src/ensemble/dsp/bank.mjs#L3
[duck]: ../../../src/ensemble/dsp/stage.mjs#L348-L371
[master]: ../../../src/ensemble/dsp/fx.mjs#L227-L255
[post]: ../../../src/ensemble/dsp/stage.mjs#L373-L381
[struck]: https://github.com/ambugaton5-alt/interval/blob/c9504a33c295e928e0efeb6572a6ee04e5e479ec/dev/src/ensemble/people/band.mjs#L18-L19

[spoken]: https://github.com/ambugaton5-alt/interval/blob/c9504a33c295e928e0efeb6572a6ee04e5e479ec/dev/src/ensemble/people/band.mjs#L150-L172
[twice]: https://github.com/ambugaton5-alt/interval/blob/c9504a33c295e928e0efeb6572a6ee04e5e479ec/dev/src/ensemble/people/live.mjs#L18-L19
[forced]: https://github.com/ambugaton5-alt/interval/blob/c9504a33c295e928e0efeb6572a6ee04e5e479ec/dev/src/ensemble/dsp/stage.mjs#L191-L195
[select]: https://github.com/ambugaton5-alt/interval/blob/c9504a33c295e928e0efeb6572a6ee04e5e479ec/dev/src/ensemble/dsp/bank.mjs#L102-L123
