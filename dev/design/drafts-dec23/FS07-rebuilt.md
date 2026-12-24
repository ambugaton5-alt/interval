---
domain: reading
id: FS07
title: "The Same Solo, Four Notes Better"
kicker: "Improvisation · 30 min · Fret Science"
kind: lesson
topic: Improvisation
instrument: guitar
minutes: 30
fresh: true
summary: "Two takes of one solo, 24 notes each, and only four of them differ. Find the four, steal them, then play a take that nobody has heard yet."
related: [FS04, FS02, N16, LX-PENTA]
keywords:
  - pentatonic
  - soloing over chord changes
  - power chords
  - gear shift
  - follow the chords
  - improvisation
  - lead guitar
asks:
  - how to solo over chord changes with the pentatonic scale
  - which notes to land on over power chords
  - why does the minor pentatonic sound wrong over some chords
---

**Two guitarists play the same solo.** Same A minor box at fret 5, same rhythm, same band. One of them is listening to that band, and the other might as well be playing in the next room with the door shut. Press **Play** on both takes. Which is which?

```iv-lab
{
  "kind": "neck",
  "id": "fs07-takes",
  "kicker": "One solo · Two takes",
  "title": "Who is listening to the band?",
  "alt": "Guitar in standard tuning, frets 3 to 9. One eight-bar solo in the A minor pentatonic box at fret 5, over Am, F, C and G twice, played in two takes with the same rhythm.",
  "tonic": "A",
  "scale": "minor",
  "tuning": "standard",
  "neck": {
    "from": 3,
    "to": 9
  },
  "exact": true,
  "labels": "notes",
  "degrees": "plain",
  "legend": false,
  "play": "seq",
  "bpm": 84,
  "stateLabel": "Take",
  "states": [
    {"id":"one","label":"Take 1","contacts":[[4,7],[3,5],[3,7],[2,5],[2,8],[1,5],[1,8]],"seq":[{"note":"A2","at":1,"len":3.8,"vel":0.36},{"note":"E3","at":1,"len":3.8,"vel":0.36},{"note":"A3","at":1,"len":3.8,"vel":0.36},{"note":"C4","at":1,"len":3.8,"vel":0.36},{"note":"F2","at":5,"len":3.8,"vel":0.36},{"note":"C3","at":5,"len":3.8,"vel":0.36},{"note":"F3","at":5,"len":3.8,"vel":0.36},{"note":"A3","at":5,"len":3.8,"vel":0.36},{"note":"C3","at":9,"len":3.8,"vel":0.36},{"note":"G3","at":9,"len":3.8,"vel":0.36},{"note":"C4","at":9,"len":3.8,"vel":0.36},{"note":"E4","at":9,"len":3.8,"vel":0.36},{"note":"G2","at":13,"len":3.8,"vel":0.36},{"note":"D3","at":13,"len":3.8,"vel":0.36},{"note":"G3","at":13,"len":3.8,"vel":0.36},{"note":"B3","at":13,"len":3.8,"vel":0.36},{"note":"A2","at":17,"len":3.8,"vel":0.36},{"note":"E3","at":17,"len":3.8,"vel":0.36},{"note":"A3","at":17,"len":3.8,"vel":0.36},{"note":"C4","at":17,"len":3.8,"vel":0.36},{"note":"F2","at":21,"len":3.8,"vel":0.36},{"note":"C3","at":21,"len":3.8,"vel":0.36},{"note":"F3","at":21,"len":3.8,"vel":0.36},{"note":"A3","at":21,"len":3.8,"vel":0.36},{"note":"C3","at":25,"len":3.8,"vel":0.36},{"note":"G3","at":25,"len":3.8,"vel":0.36},{"note":"C4","at":25,"len":3.8,"vel":0.36},{"note":"E4","at":25,"len":3.8,"vel":0.36},{"note":"G2","at":29,"len":3.8,"vel":0.36},{"note":"D3","at":29,"len":3.8,"vel":0.36},{"note":"G3","at":29,"len":3.8,"vel":0.36},{"note":"B3","at":29,"len":3.8,"vel":0.36},{"note":"A2","at":33,"len":3.8,"vel":0.36},{"note":"E3","at":33,"len":3.8,"vel":0.36},{"note":"A3","at":33,"len":3.8,"vel":0.36},{"note":"C4","at":33,"len":3.8,"vel":0.36},[4,7,2.5,0.5,0.78],[3,5,3,0.5,0.8],[3,7,3.5,0.5,0.82],[2,5,4,0.95,0.86],[2,5,5,2.6,0.92],[2,8,10.5,0.5,0.82],[2,5,11,0.5,0.8],[3,7,11.5,0.5,0.8],[3,5,12,0.95,0.84],[3,5,13,2.6,0.9],[1,5,17,1.45,0.92],[2,8,18.5,0.5,0.8],[2,5,19,0.5,0.8],[3,7,19.5,0.5,0.78],[2,5,20,0.95,0.86],[2,5,21,2.1,0.92],[2,5,25,0.5,0.8],[2,8,25.5,0.5,0.84],[1,5,26,1.4,0.9],[2,8,27.5,0.5,0.82],[1,8,28,0.95,0.94],[1,8,29,2.6,0.95],[2,8,32,0.95,0.8],[1,5,33,3,0.92]]},
    {"id":"two","label":"Take 2","contacts":[[4,7],[3,4],[3,5],[3,7],[2,5],[2,6],[2,8],[1,5],[1,7],[1,8]],"seq":[{"note":"A2","at":1,"len":3.8,"vel":0.36},{"note":"E3","at":1,"len":3.8,"vel":0.36},{"note":"A3","at":1,"len":3.8,"vel":0.36},{"note":"C4","at":1,"len":3.8,"vel":0.36},{"note":"F2","at":5,"len":3.8,"vel":0.36},{"note":"C3","at":5,"len":3.8,"vel":0.36},{"note":"F3","at":5,"len":3.8,"vel":0.36},{"note":"A3","at":5,"len":3.8,"vel":0.36},{"note":"C3","at":9,"len":3.8,"vel":0.36},{"note":"G3","at":9,"len":3.8,"vel":0.36},{"note":"C4","at":9,"len":3.8,"vel":0.36},{"note":"E4","at":9,"len":3.8,"vel":0.36},{"note":"G2","at":13,"len":3.8,"vel":0.36},{"note":"D3","at":13,"len":3.8,"vel":0.36},{"note":"G3","at":13,"len":3.8,"vel":0.36},{"note":"B3","at":13,"len":3.8,"vel":0.36},{"note":"A2","at":17,"len":3.8,"vel":0.36},{"note":"E3","at":17,"len":3.8,"vel":0.36},{"note":"A3","at":17,"len":3.8,"vel":0.36},{"note":"C4","at":17,"len":3.8,"vel":0.36},{"note":"F2","at":21,"len":3.8,"vel":0.36},{"note":"C3","at":21,"len":3.8,"vel":0.36},{"note":"F3","at":21,"len":3.8,"vel":0.36},{"note":"A3","at":21,"len":3.8,"vel":0.36},{"note":"C3","at":25,"len":3.8,"vel":0.36},{"note":"G3","at":25,"len":3.8,"vel":0.36},{"note":"C4","at":25,"len":3.8,"vel":0.36},{"note":"E4","at":25,"len":3.8,"vel":0.36},{"note":"G2","at":29,"len":3.8,"vel":0.36},{"note":"D3","at":29,"len":3.8,"vel":0.36},{"note":"G3","at":29,"len":3.8,"vel":0.36},{"note":"B3","at":29,"len":3.8,"vel":0.36},{"note":"A2","at":33,"len":3.8,"vel":0.36},{"note":"E3","at":33,"len":3.8,"vel":0.36},{"note":"A3","at":33,"len":3.8,"vel":0.36},{"note":"C4","at":33,"len":3.8,"vel":0.36},[4,7,2.5,0.5,0.78],[3,5,3,0.5,0.8],[3,7,3.5,0.5,0.82],[2,5,4,0.95,0.86],[2,6,5,2.6,0.92],[2,8,10.5,0.5,0.82],[2,5,11,0.5,0.8],[3,7,11.5,0.5,0.8],[3,5,12,0.95,0.84],[3,4,13,2.6,0.9],[1,5,17,1.45,0.92],[2,8,18.5,0.5,0.8],[2,5,19,0.5,0.8],[3,7,19.5,0.5,0.78],[2,5,20,0.95,0.86],[2,6,21,2.1,0.92],[2,5,25,0.5,0.8],[2,8,25.5,0.5,0.84],[1,5,26,1.4,0.9],[2,8,27.5,0.5,0.82],[1,8,28,0.95,0.94],[1,7,29,2.6,0.95],[2,8,32,0.95,0.8],[1,5,33,3,0.92]]}
  ]
}
```

Play Take 2 again and watch the chords go by. Four notes have changed. When do they turn up?

?? On beat 1, every time the band reaches F or G. Four landings, and each one sits a single fret from the note Take 1 played!

Now you. Pick up the guitar and put your first finger on **string 2, fret 5**. That’s E, and it’s the only note you need. Start the band and let the E ring over Am. When the F lands, push up one fret. When Am comes back, drop down again.

[[tool play id="fs07-one" name="One finger" key=A mode=minor bars="i i bVI bVI" tempo=84 meter="4/4" style=metal grips=no lead="Two bars of Am: hold E. Two bars of F: **push up to fret 6**. Round and round."]]

That’s one of the four, and it’s yours now.

## 1. Which one would you forgive? {#landings}

Here are the landings on their own, with the chord that catches them. **E over F** and **C over G** are Take 1. Play all four. One of Take 1’s landings I could live with. Which one would you let go?

```iv-lab
{
  "kind": "neck",
  "id": "fs07-land",
  "kicker": "The scene, slowed down",
  "title": "Four landings",
  "alt": "Guitar in standard tuning, frets 3 to 9. Four landings, each with the two notes before it. Over the F chord: E at string 2 fret 5, then F at string 2 fret 6. Over the G chord: C at string 3 fret 5, then B at string 3 fret 4.",
  "tonic": "A",
  "scale": "minor",
  "tuning": "standard",
  "neck": {
    "from": 3,
    "to": 9
  },
  "exact": true,
  "labels": "notes",
  "degrees": "plain",
  "legend": false,
  "play": "seq",
  "bpm": 72,
  "stateLabel": "Landing",
  "states": [
    {"id":"fe","label":"E over F","contacts":[[3,7],[2,5]],"seq":[{"note":"F2","at":2.5,"len":3.8,"vel":0.36},{"note":"C3","at":2.5,"len":3.8,"vel":0.36},{"note":"F3","at":2.5,"len":3.8,"vel":0.36},{"note":"A3","at":2.5,"len":3.8,"vel":0.36},[3,7,1,0.5,0.82],[2,5,1.5,0.95,0.86],[2,5,2.5,3.4,0.92]]},
    {"id":"ff","label":"F over F","contacts":[[3,7],[2,5],[2,6]],"seq":[{"note":"F2","at":2.5,"len":3.8,"vel":0.36},{"note":"C3","at":2.5,"len":3.8,"vel":0.36},{"note":"F3","at":2.5,"len":3.8,"vel":0.36},{"note":"A3","at":2.5,"len":3.8,"vel":0.36},[3,7,1,0.5,0.82],[2,5,1.5,0.95,0.86],[2,6,2.5,3.4,0.92]]},
    {"id":"gc","label":"C over G","contacts":[[3,5],[3,7]],"seq":[{"note":"G2","at":2.5,"len":3.8,"vel":0.36},{"note":"D3","at":2.5,"len":3.8,"vel":0.36},{"note":"G3","at":2.5,"len":3.8,"vel":0.36},{"note":"B3","at":2.5,"len":3.8,"vel":0.36},[3,7,1,0.5,0.8],[3,5,1.5,0.95,0.84],[3,5,2.5,3.4,0.9]]},
    {"id":"gb","label":"B over G","contacts":[[3,4],[3,5],[3,7]],"seq":[{"note":"G2","at":2.5,"len":3.8,"vel":0.36},{"note":"D3","at":2.5,"len":3.8,"vel":0.36},{"note":"G3","at":2.5,"len":3.8,"vel":0.36},{"note":"B3","at":2.5,"len":3.8,"vel":0.36},[3,7,1,0.5,0.8],[3,5,1.5,0.95,0.84],[3,4,2.5,3.4,0.9]]}
  ]
}
```

?? I’d let the E go. Over a strummed F it sounds wistful, and plenty of good songs live on that sound. The C is harder to excuse. There’s a B inside the G chord, one fret below, and the two of them grind until somebody moves.

There isn’t a wrong note in Take 1, which is what’s so annoying about it. It’s only short of two. Your box is A, C, D, E and G. An F chord is F, A and C, and a G chord is G, B and D. Which two?

?? F and B. When those chords come round, Take 1 stands on the nearest thing it owns and hopes nobody asks.

So move. When the F chord arrives, **E goes up to F**. When the G chord arrives, **C goes down to B**. When the chord leaves, put them back.

## 2. Ten notes, two landings {#climb}

This is the first half of Take 2. It climbs four notes and lands, then it falls four notes and lands.

```iv-lab
{
  "kind": "neck",
  "id": "fs07-climb",
  "kicker": "Take 2 · Bars 1 to 4",
  "title": "Four up and land, four down and land",
  "alt": "Guitar in standard tuning, frets 3 to 9. The climb: A on string 4 fret 7, C and D on string 3 frets 5 and 7, E on string 2 fret 5, landing on F at string 2 fret 6. The fall: G and E on string 2 frets 8 and 5, D and C on string 3 frets 7 and 5, landing on B at string 3 fret 4.",
  "tonic": "A",
  "scale": "minor",
  "tuning": "standard",
  "neck": {
    "from": 3,
    "to": 9
  },
  "exact": true,
  "labels": "notes",
  "degrees": "plain",
  "legend": false,
  "play": "seq",
  "bpm": 66,
  "stateLabel": "Half",
  "states": [
    {"id":"climb","label":"The climb","contacts":[[4,7],[3,5],[3,7],[2,5],[2,6]],"seq":[{"note":"A2","at":1,"len":3.8,"vel":0.36},{"note":"E3","at":1,"len":3.8,"vel":0.36},{"note":"A3","at":1,"len":3.8,"vel":0.36},{"note":"C4","at":1,"len":3.8,"vel":0.36},{"note":"F2","at":5,"len":3.8,"vel":0.36},{"note":"C3","at":5,"len":3.8,"vel":0.36},{"note":"F3","at":5,"len":3.8,"vel":0.36},{"note":"A3","at":5,"len":3.8,"vel":0.36},[4,7,2.5,0.5,0.78],[3,5,3,0.5,0.8],[3,7,3.5,0.5,0.82],[2,5,4,0.95,0.86],[2,6,5,2.6,0.92]],"refs":[["Am","string 4: 7 · string 3: 5 7 · string 2: 5"],["F","string 2: 6"]]},
    {"id":"fall","label":"The fall","contacts":[[3,4],[3,5],[3,7],[2,5],[2,8]],"seq":[{"note":"C3","at":1,"len":3.8,"vel":0.36},{"note":"G3","at":1,"len":3.8,"vel":0.36},{"note":"C4","at":1,"len":3.8,"vel":0.36},{"note":"E4","at":1,"len":3.8,"vel":0.36},{"note":"G2","at":5,"len":3.8,"vel":0.36},{"note":"D3","at":5,"len":3.8,"vel":0.36},{"note":"G3","at":5,"len":3.8,"vel":0.36},{"note":"B3","at":5,"len":3.8,"vel":0.36},[2,8,2.5,0.5,0.82],[2,5,3,0.5,0.8],[3,7,3.5,0.5,0.8],[3,5,4,0.95,0.84],[3,4,5,2.6,0.9]],"refs":[["C","string 2: 8 5 · string 3: 7 5"],["G","string 3: 4"]]}
  ]
}
```

The F is right under your second finger. The B is a reach: first finger back one fret, thumb staying put so the hand can find its way home.

Now bring in the band: Am, F, C, G, a bar each. Let it go round once and only count. Next time say “one, two” and come in on the “and”. Three quick notes, then E for a whole beat, and F arrives with its chord. If you’re there early, you rushed the E. Two bars later, fall onto B the same way.

[[tool play id="fs07-first" name="Climb and fall" key=A mode=minor bars="i bVI bIII bVII" tempo=66 meter="4/4" style=pop grips=no lead="Climb over Am, land on F, fall over C, land on G."]]

Got it twice in a row? Now sabotage it. Play one round with Take 1’s landings, E and C, held as if you meant them. Then play one with F and B. Nothing sells a right note like a nearly right one.

## 3. Five minutes, fifty-six seconds {#page}

Put on Led Zeppelin’s **Stairway to Heaven**, the album version, and skip to **5:56**, where the solo starts. It begins on the notes of your box, and the first phrase lasts about two seconds. Stop the record on its last note and hum that note, because you’re going to find it before I name it. Play **string 2, fret 5**, then go up a fret at a time until the string agrees with you. If the record sounds higher or lower than your string, never mind. You’re matching the letter, not Jimmy Page’s altitude.

?? **Fret 6.** It’s an F, one fret outside the box, and it lands as the band reaches the F chord. Page needed two seconds to make the trip you’ve just made.

He has said he’d worked out how to come in, and made up the rest on the spot. His way in ends on that F. So if you prepare one thing, prepare a first phrase, and know where it lands.

Now get on the record. From 5:56 the band goes round a two-bar loop, about ten times: Am and G share the first bar, and F has the second to itself. Start the solo again and play one F each time the F chord comes round. That’s one note every two bars, and you’re sitting in with Led Zeppelin! If every one sounds sour, check your tuning, because the record isn’t going to retune for you.

Now something heavier: Alex Skolnick’s solo in Testament’s **The Pale King**. He starts in B minor pentatonic, and then the chord underneath him drops one fret. Don’t try to catch the notes, because he’s quick. Listen for the floor moving, then guess. Does he drag the whole lick down with it, or only part of it?

?? Only part of it. He keeps the notes that still fit and moves the others. It’s your trick at thrash speed.

## 4. The high road {#high}

Here’s the half of Take 2 that makes people look up. It starts on string 1, drops to F for a second time, then climbs to the highest note in the box, C on fret 8. The G chord arrives, and that C has to go somewhere.

```iv-lab
{
  "kind": "neck",
  "id": "fs07-high",
  "kicker": "Take 2 · Bars 5 to 9",
  "title": "The high road",
  "alt": "Guitar in standard tuning, frets 3 to 9. Bars 5 and 6: A on string 1 fret 5, G and E on string 2 frets 8 and 5, D on string 3 fret 7, E on string 2 fret 5, landing on F at string 2 fret 6. Bars 7 to 9: E and G on string 2 frets 5 and 8, A on string 1 fret 5, G on string 2 fret 8, C on string 1 fret 8, landing on B at string 1 fret 7, then G on string 2 fret 8 and A on string 1 fret 5.",
  "tonic": "A",
  "scale": "minor",
  "tuning": "standard",
  "neck": {
    "from": 3,
    "to": 9
  },
  "exact": true,
  "labels": "notes",
  "degrees": "plain",
  "legend": false,
  "play": "seq",
  "bpm": 66,
  "stateLabel": "Half",
  "states": [
    {"id":"down","label":"Down to F","contacts":[[3,7],[2,5],[2,6],[2,8],[1,5]],"seq":[{"note":"A2","at":1,"len":3.8,"vel":0.36},{"note":"E3","at":1,"len":3.8,"vel":0.36},{"note":"A3","at":1,"len":3.8,"vel":0.36},{"note":"C4","at":1,"len":3.8,"vel":0.36},{"note":"F2","at":5,"len":3.8,"vel":0.36},{"note":"C3","at":5,"len":3.8,"vel":0.36},{"note":"F3","at":5,"len":3.8,"vel":0.36},{"note":"A3","at":5,"len":3.8,"vel":0.36},[1,5,1,1.45,0.92],[2,8,2.5,0.5,0.8],[2,5,3,0.5,0.8],[3,7,3.5,0.5,0.78],[2,5,4,0.95,0.86],[2,6,5,2.1,0.92]],"refs":[["Am","string 1: 5 · string 2: 8 5 · string 3: 7 · string 2: 5"],["F","string 2: 6"]]},
    {"id":"up","label":"Up to B","contacts":[[2,5],[2,8],[1,5],[1,7],[1,8]],"seq":[{"note":"C3","at":1,"len":3.8,"vel":0.36},{"note":"G3","at":1,"len":3.8,"vel":0.36},{"note":"C4","at":1,"len":3.8,"vel":0.36},{"note":"E4","at":1,"len":3.8,"vel":0.36},{"note":"G2","at":5,"len":3.8,"vel":0.36},{"note":"D3","at":5,"len":3.8,"vel":0.36},{"note":"G3","at":5,"len":3.8,"vel":0.36},{"note":"B3","at":5,"len":3.8,"vel":0.36},{"note":"A2","at":9,"len":3.8,"vel":0.36},{"note":"E3","at":9,"len":3.8,"vel":0.36},{"note":"A3","at":9,"len":3.8,"vel":0.36},{"note":"C4","at":9,"len":3.8,"vel":0.36},[2,5,1,0.5,0.8],[2,8,1.5,0.5,0.84],[1,5,2,1.4,0.9],[2,8,3.5,0.5,0.82],[1,8,4,0.95,0.94],[1,7,5,2.6,0.95],[2,8,8,0.95,0.8],[1,5,9,3,0.92]],"refs":[["C","string 2: 5 8 · string 1: 5 · string 2: 8 · string 1: 8"],["G","string 1: 7 · string 2: 8"],["Am","string 1: 5"]]}
  ]
}
```

You know where, and your third finger is already sitting on it. Hold that B for three beats, touch G on beat 4, then finish on A as the loop comes round.

Join the halves and play the lot. It’s 24 notes, and you know ten of them already. One thing changes: the first half waits for that “and”, but the high road comes in on beat 1, both on its opening A and on the E that starts the climb.

[[tool play id="fs07-whole" name="Take 2, played by you" key=A mode=minor bars="i bVI bIII bVII" tempo=72 meter="4/4" style=pop grips=no lead="Twice round the loop is one solo. The take you heard runs at 84, when you’re ready for it."]]

## 5. Turn it up {#power}

Those were polite chords. Heavy guitars mostly play power chords, which are two notes, a root and a fifth. The note in the middle, the one that makes a chord major or minor, gets left out, because distortion turns it to gravel. So a **G5** doesn’t say which kind of G it is.

Here’s one G5, twice. The band plays exactly the same thing both times. What changes, and who changed it?

```iv-lab
{
  "kind": "neck",
  "id": "fs07-power",
  "kicker": "One power chord · Two landings",
  "title": "Which G is it?",
  "alt": "Guitar in standard tuning, frets 2 to 8. Over the same G5 power chord, D and C on string 3 lead to a landing: first B at fret 4, then B flat at fret 3.",
  "tonic": "A",
  "scale": "minor",
  "tuning": "standard",
  "neck": {
    "from": 2,
    "to": 8
  },
  "exact": true,
  "labels": "notes",
  "degrees": "plain",
  "legend": false,
  "play": "seq",
  "bpm": 84,
  "stateLabel": "Landing",
  "states": [
    {"id":"b","label":"Land on B","root":"G","contacts":[[3,4],[3,5],[3,7]],"seq":[{"note":"G2","at":1,"len":3.8,"vel":0.42},{"note":"D3","at":1,"len":3.8,"vel":0.42},{"note":"G3","at":1,"len":3.8,"vel":0.42},{"note":"G2","at":5,"len":3.8,"vel":0.42},{"note":"D3","at":5,"len":3.8,"vel":0.42},{"note":"G3","at":5,"len":3.8,"vel":0.42},[3,7,4,0.5,0.8],[3,5,4.5,0.5,0.8],[3,4,5,3.4,0.92]]},
    {"id":"bb","label":"Land on B♭","root":"G","contacts":[[3,3],[3,5],[3,7]],"seq":[{"note":"G2","at":1,"len":3.8,"vel":0.42},{"note":"D3","at":1,"len":3.8,"vel":0.42},{"note":"G3","at":1,"len":3.8,"vel":0.42},{"note":"G2","at":5,"len":3.8,"vel":0.42},{"note":"D3","at":5,"len":3.8,"vel":0.42},{"note":"G3","at":5,"len":3.8,"vel":0.42},[3,7,4,0.5,0.8],[3,5,4.5,0.5,0.8],[3,3,5,3.4,0.92]]}
  ]
}
```

?? You did. B makes it G major. B♭, one fret lower, makes it G minor. One finger, and a wall of guitars has to go along with it.

The rhythm guitar says G. **You say which G.** That B is worth more over a heavy band than over a strummed one, because nobody else on stage is playing it. B belongs in this key. B♭ is for when you’d like the room to turn round.

Your F hits differently. It’s the root of its chord, so when you land there the whole band is standing on it with you.

## 6. One riff, three strings {#next-string}

One of these frets is lying to you. It’s the same riff three times: over Am, then one string thinner for Dm, then one string thicker than the first for Em. Same tune, same frets, except one. Play all three and catch it.

```iv-lab
{
  "kind": "neck",
  "id": "fs07-phrase",
  "kicker": "Fret Science · Gear shift",
  "title": "One riff, three strings",
  "alt": "Guitar in standard tuning, frets 3 to 9. A phrase over A minor uses string 3 fret 5 and string 4 frets 7 and 5. Over D minor it moves one string thinner: string 2 fret 6, string 3 frets 7 and 5. Over E minor it moves one string thicker than A minor: string 4 fret 5, string 5 frets 7 and 5.",
  "tonic": "A",
  "scale": "minor",
  "tuning": "standard",
  "neck": {
    "from": 3,
    "to": 9
  },
  "exact": true,
  "bpm": 80,
  "labels": "notes",
  "degrees": "plain",
  "legend": false,
  "stateLabel": "Chord",
  "play": "seq",
  "states": [
    {
      "id": "am",
      "label": "Am",
      "root": "A",
      "bed": {
        "kind": "drone",
        "notes": ["A1", "E2"]
      },
      "contacts": [
        [3, 5],
        [4, 7],
        [4, 5]
      ],
      "seq": [
        [3, 5, 1, 0.5],
        [4, 7, 1.5, 0.5],
        [4, 5, 2, 0.5],
        [4, 7, 2.5, 2]
      ]
    },
    {
      "id": "dm",
      "label": "Dm",
      "root": "D",
      "bed": {
        "kind": "drone",
        "notes": ["D2", "A2"]
      },
      "contacts": [
        [2, 6],
        [3, 7],
        [3, 5]
      ],
      "seq": [
        [2, 6, 1, 0.5],
        [3, 7, 1.5, 0.5],
        [3, 5, 2, 0.5],
        [3, 7, 2.5, 2]
      ]
    },
    {
      "id": "em",
      "label": "Em",
      "root": "E",
      "bed": {
        "kind": "drone",
        "notes": ["E2", "B2"]
      },
      "contacts": [
        [4, 5],
        [5, 7],
        [5, 5]
      ],
      "seq": [
        [4, 5, 1, 0.5],
        [5, 7, 1.5, 0.5],
        [5, 5, 2, 0.5],
        [5, 7, 2.5, 2]
      ]
    }
  ]
}
```

?? The first note over Dm, which has gone up from 5 to 6. Blame string 2. It’s tuned a fret flat of the pattern, so anything that crosses onto it goes up one to make amends. Guitars have had that dent in them since the 1500s, so it isn’t getting fixed now.

Cream’s **Sunshine of Your Love** is built on this move. When the riff lifts for the G chord, it’s the same shape starting one string over, and when it comes home, so does your hand. (Keith Martin of Fret Science calls the shift across strings a **gear shift**, if you’d like a name to shout.)

Play the riff in the first bar of each chord and leave the second bar empty, because the gap is your time to find the next string.

[[tool play id="fs07-riff" name="Shift the riff" key=A mode=minor bars="i i iv iv i i v v" tempo=84 meter="4/4" style=metal grips=no lead="Am, strings 3 and 4. Dm, one string thinner. Am. Em, one string thicker."]]

When the empty bars start to bother you, land something in them. Dm has an F in it and Em has a B, so your two moves already work there.

## 7. Take 3 {#take-three}

Same loop, louder band, and nobody has written this one. Think of the four landings as appointments: F, B, F, B, each on beat 1. How you get there is your business. Being on time isn’t.

1. **Landings only.** Play four notes in eight bars and leave everything else empty. It takes some nerve.
2. **One step before each.** Put any box note on beat 4, so the landing has something to land from.
3. **Now talk.** Fill what you like with the box. Borrow the rhythm of the climb and change its notes, because an idea that comes back sounds as if you meant it the first time.

[[tool play id="fs07-three" name="Take 3" key=A mode=minor bars="i bVI bIII bVII" tempo=84 meter="4/4" style=metal grips=no lead="Land on F in bar 2 and B in bar 4. The rest is up to you."]]

Marty Friedman, who played Megadeth’s Tornado of Souls solo, has said, “I think in terms of phrases and melodies.” Climb, land, fall, land is a melody. You could hum it.

Out of ideas? Play nothing for two beats, then land. Next round, fill the same gap with the fastest five notes you’ve got, then land. Which landing hit harder?

> F in the chord, push E up a fret. B in the chord, pull C down one. Neither, and the box is fine as it is.

## 8. The dare {#dare}

Take 2 again, in D minor. The box is at fret 10, your fingers do exactly what they did before, and you’re not allowed to work out a single note name first. Go.

[[tool play id="fs07-dare" name="Take 2, five frets up" key=D mode=minor bars="i bVI bIII bVII" keys=D,A tempo=72 meter="4/4" style=metal grips=no lead="Begin **In D**, box at fret 10. The first landing is **string 2, fret 11**."]]

If that worked, you don’t know a solo in A minor any more. You know one that goes anywhere the box goes, which is everywhere.

Tomorrow, before you do anything sensible, play Take 2 once from cold. If it falls over, it’ll be at a landing, so that’s where to start.
