// The Library's IDs and titles. Every example is a fresh groove.js document.
// Use its own stroke alphabet, drum strengths and fractions, including for
// the blank beats where the hand keeps going.
import '../../../../groove.js'
const G = globalThis.IntervalGroove

function strum(strokes, bars = 1, meter = '4/4') {
  return G.fromStrum(strokes, meter, { bars }).lanes[0]
}

function drum(letter, s, bars = 1, meter = '4/4') {
  return G.fromBeat({ bars, steps: s.length / bars, lanes: { [letter]: { s } } }, meter).lanes[0]
}

function click(meter = '4/4', sub = 1) {
  return G.metronome({ meter, sub }).lanes[0]
}

// A miss with a hold or tie is a continuation. The previous attack rings.
function sustain(strokes, bars = 1, mark = 'hold') {
  const lane = strum(strokes, bars)
  for (const hit of lane.hits) if (hit.miss) hit.marks = [mark]
  return lane
}

function marked(lane, at, mark) {
  const hit = lane.hits.find(h => h.at === at)
  hit.marks = [...(hit.marks || []), mark]
  if (mark === 'accent') hit.v = G.STROKE.A.v
  if (mark === 'ghost') hit.v = G.VEL.g / 127
  return lane
}

function example(id, title, question, answer, lanes, { meter, bars, tempo = 84, feel } = {}) {
  const doc = G.make({ name: title, meter, bars, tempo, feel, lanes })
  return { id, title, question, answer, doc }
}

const pickup = strum('......DUD...D...', 2)
marked(pickup, '1.4', 'pickup')
marked(pickup, '1.4+1/2', 'pickup')
marked(pickup, '2.1', 'accent')

const push = sustain('D------U--D-D-D-', 2)
push.hits.find(h => h.at === '2.1').marks = ['tie']
marked(push, '1.1', 'chord:C')
for (const at of ['1.4+1/2', '2.2', '2.3', '2.4']) marked(push, at, 'chord:G')

const chords = sustain('D---D-D-', 2)
marked(chords, '1.1', 'chord:C')
marked(chords, '2.1', 'chord:G')
marked(chords, '2.3', 'chord:C')

// Three equally spaced strokes in the time of two foot taps.
const three = drum('S', 'X.x.x.', 1, '2/4')
const riff = { ...drum('S', 'Xoo', 1, '3/4'), len: '3' }

export const examples = [
  example('beat', 'Beat (pulse)',
    'Follow the clicks with your foot. Which way does the pick go as you land?',
    'Down. The clicks mark the beat. The lighter upstrokes fit between taps.',
    [strum('DuDuDuDu'), click()]),

  example('tempo', 'Tempo (BPM)',
    'At 60 beats per minute, how long is the wait from one click to the next?',
    'One second. Try 120 on the same bar. The wait shrinks to half a second.',
    [click()], { tempo: 60 }),

  example('metronome', 'Metronome',
    'Can you keep the clicks going with your foot while you clap with the snare?',
    'Tap on all four clicks and clap on 2 and 4. The metronome gives both hands and feet the same reference.',
    [click(), drum('S', '.x.x')], { tempo: 72 }),

  example('gap-click', 'Gap click',
    'Where will the next click land if you keep tapping through the quiet bar?',
    'On the next 1. Keep saying “1 2 3 4” through the silence and see where your foot meets the returning click.',
    [click()], { bars: 2, tempo: 76 }),

  example('bar', 'Bar (measure)',
    'Where would you start counting from 1 again?',
    'At the second strong stroke. Four taps make a bar here, and the bar line shows where the count starts over.',
    [strum('AdddAddd', 2)], { bars: 2 }),

  example('time-signature', 'Time signature',
    'What does each number in 3/4 tell you to count?',
    'The 3 says how many, the 4 says which kind. Three quarter notes fill this bar, or six eighth notes in pairs.',
    [strum('DuDuDu', 1, '3/4'), click('3/4')], { meter: '3/4' }),

  example('metre', 'Metre',
    'Tap just the accents. How many taps fit the snare, and how many fit the kick?',
    'Three for the snare, two for the kick. The same six eighths can feel like three pairs in 3/4 or two threes in 6/8.',
    [drum('S', 'XoXoXo', 1, '6/8'), drum('K', 'XooXoo', 1, '6/8')], { meter: '6/8', tempo: 60 }),

  example('four-four', '4/4 (common time)',
    'If the kick starts the bar, which drum finishes it?',
    'The snare on 4. Say “kick, snare, kick, snare” with it. Each word lasts one quarter note.',
    [drum('S', '.x.x'), drum('K', 'x.x.')]),

  example('three-four', '3/4 (waltz time)',
    'How many light strums come between the strong ones?',
    'Two. Let your hand drop heavily on 1 and brush the strings on 2 and 3. Then lean into 1 again.',
    [strum('Add', 1, '3/4')], { meter: '3/4', tempo: 108 }),

  example('compound-metre', 'Compound metre (6/8, 12/8)',
    'Which of these twelve strokes go with your foot?',
    'The first of each group of three. Four taps fill this bar of 12/8. Stop after two taps and you have a bar of 6/8.',
    [strum('AduAduAduAdu', 1, '12/8'), click('12/8')], { meter: '12/8', tempo: 66 }),

  example('odd-metre', 'Odd metre',
    'Where does the extra eighth note go in this bar of 7/8?',
    'In the last group. Say “one two, one two, one two three” and press a little harder on each “one”.',
    [strum('AdAdAdd', 1, '7/8')], { meter: '7/8', tempo: 72 }),

  example('downbeat', 'Downbeat',
    'Which sound tells you that the bar has begun again?',
    'The low kick on 1. The hi-hat keeps going across the bar line. The kick picks out the downbeat.',
    [drum('H', 'xxxxxxxx'), drum('K', 'X...')]),

  example('offbeat', 'Offbeat',
    'As your foot hits the floor, does the pick touch the strings?',
    'It passes straight by. Brush up on each “and” as your foot comes back up, halfway between clicks.',
    [strum('-U-U-U-U'), click()]),

  example('backbeat', 'Backbeat',
    'If you clap with the snare, which numbers get the weight?',
    '2 and 4. Keep your foot with the kick on 1 and 3. Your hands are playing the backbeat.',
    [drum('H', 'oooooooo'), drum('S', '.X.X'), drum('K', 'x.x.')]),

  example('subdivision', 'Subdivision',
    'What speeds up halfway through the bar?',
    'Your hand. The beat stays put. Fit two strokes to each of the first two clicks, then four to each of the last two.',
    [strum('D.U.D.U.DUDUDUDU'), click()], { tempo: 66 }),

  example('quarter-note', 'Quarter note',
    'If you strum once per click, how long can each chord ring?',
    'Until the next beat arrives. In 4/4 each quarter note gets one full beat.',
    [strum('DDDD'), click()], { tempo: 72 }),

  example('half-note', 'Half note and whole note',
    'What happens to your picking hand in the second bar?',
    'It only plays once. Two half notes ring for two beats each in the first bar. One whole note takes all four in the next.',
    [sustain('D-D-D---', 2)], { bars: 2 }),

  example('eighth-note', 'Eighth note',
    'Which word goes with each upstroke as you count “1 and 2 and”?',
    '“And”. A downstroke and an upstroke share each beat equally. Eight strokes fill the bar.',
    [strum('DUDUDUDU')]),

  example('sixteenth-note', 'Sixteenth note',
    'Say “1 e and a”. Which syllables catch the pick on its way up?',
    '“E” and “a”. The pick is already coming down again on “and”. Four strokes share each beat.',
    [strum('DUduDUduDUduDUdu')], { tempo: 60 }),

  example('triplet', 'Triplet',
    'If your hand keeps alternating, which way does beat 2 start?',
    'Up. Count “1 trip let” as down, up, down. Three equal strokes fit each beat, so the starting direction flips.',
    [strum('DudUduDudUdu'), click()], { tempo: 66 }),

  example('dotted-note', 'Dotted note',
    'Does the second stroke fall on 2 or just after it?',
    'On the “and” after 2. The dot adds half a beat to the quarter note, so the first chord rings for a beat and a half.',
    [sustain('D--UD--U')]),

  example('tie', 'Tie',
    'Should the pick strike the strings on 2?',
    'No. Let the upstroke just before 2 ring through the tie. Play again on the “and” after 2.',
    [sustain('DU-UDUDU', 1, 'tie')], { tempo: 72 }),

  example('rest', 'Rest',
    'Where do you bring the pick back in after the silence?',
    'On 4. Stop the strings on 3 and keep your wrist moving through the whole quarter-note rest.',
    [strum('DUDU..DU')]),

  example('syncopation', 'Syncopation',
    'Which stroke pulls your ear away from beat 3?',
    'The strong upstroke on the “a” of 2. It gets the weight a sixteenth early. Keep tapping through the silence on 3.',
    [marked(strum('D..UD..U..D.D.D.'), '1.2+3/4', 'accent'), click()], { tempo: 72 }),

  example('anticipation', 'Anticipation (push)',
    'Does G arrive before, on or after the bar line?',
    'Just before it. Change to G on the “and” of 4 and let it ring across 1. Your hand has made the change early.',
    [push], { bars: 2, tempo: 72 }),

  example('accent', 'Accent',
    'What changes in the second bar if the pick still travels at the same speed?',
    'The weight. Lean on strokes 1, 4 and 7. The middle accent falls on an upstroke, between beats 2 and 3.',
    [marked(strum('DUDUDUDUAUDUDUAU', 2), '2.2+1/2', 'accent')], { bars: 2 }),

  example('swing', 'Swing',
    'Which stroke has less time to ring before the next one?',
    'The upstroke. It comes late, so the downstroke gets about two thirds of the beat. Try saying “long, short”.',
    [strum('DUDUDUDU')], { feel: { swing: { unit: 8, amount: 1 } } }),

  example('shuffle', 'Shuffle',
    'Which part of “1 trip let” do you leave out?',
    '“Trip”. Play on “1” and “let”. The wait between them is twice as long as the wait back to the next beat.',
    [strum('D.uD.uD.uD.u')], { tempo: 92 }),

  example('straight-eighths', 'Straight eighths',
    'Where does the upstroke sit between clicks?',
    'Exactly in the middle. Listen for the same space from down to up as from up to down.',
    [strum('DUDUDUDU'), click()], { tempo: 92 }),

  example('groove', 'Groove',
    'Where does the guitar barely brush the strings?',
    'On the “and” of 2. That ghost stroke answers the snare. Try playing it as loudly as the next strum and feel the change.',
    [marked(strum('D.DUD.m.'), '1.2+1/2', 'ghost'), drum('S', '.X.X'), drum('K', 'x.x.')]),

  example('count-in', 'Count-in',
    'How long should you wait after the fourth click before you come in?',
    'One more beat, exactly the same gap as between the clicks. Your first strum takes the place of the next click.',
    [click(), strum('....Addd', 2)], { bars: 2 }),

  example('pickup', 'Pickup (anacrusis)',
    'Which stroke would you call 1 if you tapped along?',
    'The third. The first two strokes lead into it. Count them as “4 and” so the first full bar starts on your next downstroke.',
    [pickup], { bars: 2, tempo: 76 }),

  example('fill', 'Fill',
    'Which drum takes over just before the pattern starts again?',
    'The tom. Four quick strokes take the place of the last snare hit and point back to the kick on 1.',
    [drum('T', '.'.repeat(28) + 'xxxx', 2), drum('S', '.x.x.x..', 2), drum('K', 'x.x.x.x.', 2)],
    { bars: 2 }),

  example('half-time', 'Half-time and double-time',
    'When the snare moves, does the click slow down?',
    'No. The snare moves from 2 and 4 to just 3 for half-time. For double-time against the original, clap on every “and”.',
    [{ ...click(), len: '4' }, drum('S', '.X.X..X.', 2), drum('K', 'x.x.x...', 2)], { bars: 2 }),

  example('polyrhythm', 'Polyrhythm',
    'Where do the snare and kick hit together?',
    'Only at the start. Three snare strokes fit across two kicks. The second kick falls halfway between the last two snares.',
    [three, drum('K', 'Xx', 1, '2/4')], { meter: '2/4', tempo: 60 }),

  example('polymetre', 'Polymetre',
    'How long until both accents meet again?',
    'Twelve beats. The snare repeats every three beats and the kick every four. Keep tapping the same pulse underneath.',
    [riff, { ...drum('K', 'Xooo'), len: '4' }], { bars: 3 }),

  example('harmonic-rhythm', 'Harmonic rhythm',
    'In which bar do the chords change faster?',
    'The second. C gets four beats on its own, then G and C share a bar. The tempo stays put while the chords speed up.',
    [chords], { bars: 2 }),

  example('tresillo', '3-3-2 (tresillo)',
    'Which two hits sit closest together when the bar repeats?',
    'The last and the first. Count eighths from each hit to the next. The gaps go three, three, two.',
    [strum('D..U..D.'), drum('H', 'oooooooo')]),

  example('skank-beat', 'Skank beat',
    'Where does the snare land between kicks?',
    'On every “and”. The kick plays all four numbered beats, so the two drums trade evenly spaced eighth notes.',
    [drum('S', '.x.x.x.x'), drum('K', 'xxxx')], { tempo: 160 }),

  example('d-beat', 'D-beat',
    'Which kicks lean forward into the next beat?',
    'The kicks on the “and” of 2 and the “and” of 3. Keep the snare on 2 and 4 and listen for that uneven push underneath.',
    [drum('H', 'xxxxxxxx'), drum('S', '.X.X'), drum('K', 'x..x.x..')], { tempo: 132 }),

  example('blast-beat', 'Blast beat',
    'Which drum shares each hi-hat stroke?',
    'The kick. The snare fits between them. Slow it down and listen for the even sixteenths the two drums make together.',
    [drum('H', 'xxxxxxxx'), drum('S', '.x.x.x.x.x.x.x.x'), drum('K', 'xxxxxxxx')], { tempo: 168 }),

  example('double-kick', 'Double kick',
    'If your feet alternate on the kick, which foot goes with the hi-hat?',
    'Whichever starts. That foot plays eighths with the hat. The other fills the spaces to make a run of sixteenths.',
    [drum('H', 'xxxxxxxx'), drum('S', '.X.X'), drum('K', 'xxxxxxxxxxxxxxxx')], { tempo: 120 }),

  example('breakdown', 'Breakdown',
    'Which drum could stand in for the muted guitar?',
    'The kick. Every short guitar stroke lands with it. Leave room for the lone snare on 3 to give the bar its half-time weight.',
    [strum('m..m..m......mm.'), drum('S', '..X.'), drum('K', 'x..x..x......xx.')], { tempo: 96 }),
]
