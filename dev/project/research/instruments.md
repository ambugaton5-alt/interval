# The rest of the band: what plays today, the open libraries, and the plan

Research record, 6 December 2026. Chris: "the other instruments need as much work as possible. The organ for
example, string instruments, woodwind, brass, you name it. It should either at the very least match the quality,
realism, dynamics, and production value of the drums and guitar, or it shouldn't be there. Please look into open
source libraries."

## What plays today

| Part | Today | Against the bar |
|---|---|---|
| Grand piano | Salamander V3, 6 of 16 dynamics, stereo (CC BY 3.0) | Recorded; meets it |
| Electric piano | jRhodes3d, 5 dynamics (CC BY 4.0) | Recorded; meets it |
| Organs (Tonewheel, Gospel, Rock, Soft, Reggae, Combo): 13 styles, the partner's Organ | IVSynth's organ: nine sine partials per note, a key click, a rotary | **Fails.** A real tonewheel organ shares 91 wheels across the keys (so chords beat and lock), folds back at the top and bottom, leaks neighbouring wheels, clicks per contact, has a scanner vibrato and a tube preamp |
| String section: 5 styles, the partner's Strings | VSCO-2-CE sections, 32 zones, 3 dynamics, one articulation | Recorded but thin: no staccato, pizzicato, tremolo or vibrato choice, few zones |
| Brass: Poly brass, Brass hits (keys), Synth brass (partner) | Synth patches | **Fails** as brass; fine as named synths |
| Mallets: FM mallets (keys and partner), FM bell | FM | **Fails** as vibes and marimba |
| FM clavinet | FM | **Fails** |
| Alto sax (partner) | Weresax, 2 dynamics (CC0) | Recorded; the thinnest of the recorded sets |
| Woodwinds, harmonica, choir | None | Absent |

## The open libraries (redistributable, reachable)

| Library | Licence | What it gives | Reach |
|---|---|---|---|
| VSCO 2 Community Edition (Versilian) | CC0 | Violin, viola, cello sections (sustain with and without vibrato, spiccato, pizzicato, tremolo), solo violin and contrabass, harp; trumpet (sustain, vibrato, staccato, harmon and straight mutes), horn, tenor trombone, old trombone, tuba; flute, piccolo, oboe, clarinet, bassoon; a pipe organ | github.com/sgossner/VSCO-2-CE (no LFS: fetchable here) |
| VCSL (Versilian) | CC0 | Vibraphone, marimba, xylophone, glockenspiel, tubular bells; harmonicas (Hohner Special 20 in C and F, Super 64); tenor sax, saxello; recorders; pipe organ, Renaissance organ; concert and folk harp | github.com/sgossner/VCSL |
| MTG Solo Saxophones (UPF's MTG, SFZ by kinwie) | CC BY 4.0 | Soprano, alto, tenor, baritone; 24-bit 48 kHz, looped, breath and key noise layers | github.com/sfzinstruments/MTG.SoloSax |
| University of Iowa MIS | Free "for any projects, without restrictions" | Every note of flute, alto and bass flute, oboe, three clarinets, bassoon, soprano and alto sax, horn, trumpet, tenor and bass trombone, tuba, violin, viola, cello, bass, at three dynamics, anechoic (so our rooms place them) | theremin.music.uiowa.edu: **not reachable from a session**; needs the relay |
| Karoryfer (cello, War Tuba, Bear Sax) | CC0 | Solo cello; a tuba; a second sax | github.com/sfzinstruments |
| setBfree (Beatrix's tonewheel engine) | GPL v2 | The reference open tonewheel model: per-wheel generation, crosstalk, key click, percussion, scanner vibrato, overdrive, Leslie | Code; GPL keeps it out of the app (ADR-006); usable as an offline reference only |
| Free Hammond samples (HamOrg Lite, hedsound B3, Orchestral Tools' Clutch) | Freeware or registration-locked, not redistributable | | Not usable |

No open, redistributable sampled Hammond, clavinet or choir was found. A Hammond is electromechanical: a model done
properly is how Nord, Hammond's own clones and setBfree make one, so Interval's organ is rebuilt as a model.

## The plan, in the order it pays

Organ v2 (item 1's model) was built on 6 December 2026 on branch `organ-v2` with an organist in the arranger: see
`handoffs/organ.md` and ADR-076. The setBfree bench comparison and the pipe organ are still to do.
Strings v2 (item 2) was built the same day on branch `strings-v2`: see `handoffs/strings.md` and ADR-077.
Horns v1 (item 3, trumpet and trombone; the tenor sax still to add) on branch `horns-v1`: `handoffs/horns.md`, ADR-081.

1. **Organ v2** (13 styles and the partner): Interval's own tonewheel model from published descriptions (91 shared
   wheels with their real ratios and slight detuning, foldback, leakage, per-contact key click, single-trigger
   percussion, scanner vibrato and chorus, the preamp's overdrive), a new Leslie (horn and drum on their own
   rotors with inertia, Doppler and amplitude, the cabinet's filtering, two microphones), measured offline against
   setBfree renders as a bench reference. A pipe organ from VSCO and VCSL for gospel and hymns.
2. **Strings v2**: VSCO-2-CE in full: sustain (vibrato and not), spiccato, pizzicato, tremolo per section, every
   recorded zone and dynamic; the arranger picks the articulation by part (pads sustain, comping spiccato,
   pizzicato in its styles); a section played as a section (a slower attack on soft notes, crossfaded dynamics).
3. **Horns**: a soul and funk section (trumpet, tenor sax, trombone) from VSCO brass and MTG's saxes, each part
   its own player with its own timing and tuning, stabs, sustains and falls; for soul, funk, ska, Latin and
   big-band styles, and the partner.
4. **Saxes**: MTG's alto, tenor and baritone for the partner, against Weresax blind.
5. **Mallets**: VCSL vibraphone and marimba replace FM mallets in the band and the partner.
6. **Woodwinds and harmonica**: flute and clarinet for the partner and the jazz and bossa bands; the Hohner
   Special 20 for the blues partner.
7. **What goes**: until its replacement passes Chris's ear, the FM clavinet and anything named for an acoustic
   instrument but synthesized (FM mallets, Poly brass and Brass hits outside synth styles, Synth brass in the
   partner) is hidden; named synths stay.

Each step: built by an adapter in `make_hd_set.py`, levelled against what it replaces, a test, then blind clips.
