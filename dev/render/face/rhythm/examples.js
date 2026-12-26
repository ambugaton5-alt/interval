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

export function tempoCue(bpm, asking) {
  if (asking) return `At ${bpm} beats per minute, how long is the wait from one click to the next?`
  const gap = bpm === 60 ? 'one second' : bpm === 120 ? 'half a second'
    : bpm === 30 ? 'two seconds' : `${6000 % bpm ? 'about ' : ''}${Math.round(6000 / bpm) / 100} seconds`
  const compare = bpm < 90 ? 'Try 120 and hear it shrink to half a second.' : 'Try 60 and hear it grow to one second.'
  return `Tap with the click. At ${bpm} beats per minute the gap is ${gap}. ${compare}`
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
    'Tap your foot with the four clicks. Play a downstroke on each tap and a lighter upstroke between taps.',
    [strum('DuDuDuDu'), click()]),

  example('tempo', 'Tempo (BPM)',
    tempoCue(60, true), tempoCue(60, false),
    [click()], { tempo: 60 }),

  example('metronome', 'Metronome',
    'Can you keep the clicks going with your foot while you clap with the snare?',
    'Keep your foot on all four clicks and clap with the snare on 2 and 4. Both hands and feet follow the metronome.',
    [click(), drum('S', '.x.x')], { tempo: 72 }),

  example('gap-click', 'Gap click',
    'Where will the next click land if you keep tapping through the quiet bar?',
    'Tap once on each of the four clicks. Keep tapping all four beats of the quiet bar. Listen for the click coming back on 1.',
    [click()], { bars: 2, tempo: 76 }),

  example('bar', 'Bar (measure)',
    'Where would you start counting from 1 again?',
    'Strum four times to a bar. Start counting from 1 again at the bar line. Hear how the strong stroke marks each new bar.',
    [strum('AdddAddd', 2)], { bars: 2 }),

  example('time-signature', 'Time signature',
    'What does each number in 3/4 tell you to count?',
    'Count three clicks to a bar and strum twice per click. In 3/4 the 3 tells you how many beats. The 4 makes each one a quarter note.',
    [strum('DuDuDu', 1, '3/4'), click('3/4')], { meter: '3/4' }),

  example('metre', 'Metre',
    'How many accents can you hear on the snare, and how many on the kick?',
    'Tap all six snare strokes. Hear them in three pairs, then follow the kick accents to feel the same six in two groups of three.',
    [drum('S', 'XoXoXo', 1, '6/8'), drum('K', 'XooXoo', 1, '6/8')], { meter: '6/8', tempo: 60 }),

  example('four-four', '4/4 (common time)',
    'If the kick starts the bar, which drum finishes it?',
    'Say “kick, snare, kick, snare” and tap with the snare on 2 and 4. Each word takes one quarter note.',
    [drum('S', '.x.x'), drum('K', 'x.x.')]),

  example('three-four', '3/4 (waltz time)',
    'How many light strums come between the strong ones?',
    'Lean into the downstroke on 1. Brush the strings lightly on 2 and 3, then lean into 1 again.',
    [strum('Add', 1, '3/4')], { meter: '3/4', tempo: 108 }),

  example('compound-metre', 'Compound metre (6/8, 12/8)',
    'Which of these twelve strokes go with your foot?',
    'Play three strums per foot tap. Lean on the first of each three. Four taps fill this bar of 12/8. Two would fill a bar of 6/8.',
    [strum('AduAduAduAdu', 1, '12/8'), click('12/8')], { meter: '12/8', tempo: 66 }),

  example('odd-metre', 'Odd metre',
    'Where does the extra eighth note go in this bar of 7/8?',
    'Play seven downstrokes in 7/8. Lean on 1, 3 and 5. Count “one two, one two, one two three”.',
    [strum('AdAdAdd', 1, '7/8')], { meter: '7/8', tempo: 72 }),

  example('downbeat', 'Downbeat',
    'Which sound tells you that the bar has begun again?',
    'Tap just once per bar with the low kick on 1. The hi-hat keeps going across the bar line. The kick picks out the downbeat.',
    [drum('H', 'xxxxxxxx'), drum('K', 'X...')]),

  example('offbeat', 'Offbeat',
    'As your foot hits the floor, does the pick touch the strings?',
    'Let the pick miss the strings on each click. Brush up on each “and” as your foot comes back up, halfway between clicks.',
    [strum('-U-U-U-U'), click()]),

  example('backbeat', 'Backbeat',
    'If you clap with the snare, which numbers get the weight?',
    'Clap with the snare on 2 and 4. Keep your foot with the kick on 1 and 3. Your hands are playing the backbeat.',
    [drum('H', 'oooooooo'), drum('S', '.X.X'), drum('K', 'x.x.')]),

  example('subdivision', 'Subdivision',
    'What speeds up halfway through the bar?',
    'Fit two strokes to each of the first two clicks, then four to each of the last two. Your hand speeds up. The beat stays put.',
    [strum('D.U.D.U.DUDUDUDU'), click()], { tempo: 66 }),

  example('quarter-note', 'Quarter note',
    'If you strum once per click, how long can each chord ring?',
    'Strum down on each click. Let the chord ring until the next click. In 4/4 each quarter note gets one full beat.',
    [strum('DDDD'), click()], { tempo: 72 }),

  example('half-note', 'Half note and whole note',
    'What happens to your picking hand in the second bar?',
    'Strum on 1 and 3 in the first bar. Each half note rings for two beats. In the next bar, strum once and let the whole note ring for four.',
    [sustain('D-D-D---', 2)], { bars: 2 }),

  example('eighth-note', 'Eighth note',
    'Which word goes with each upstroke as you count “1 and 2 and”?',
    'Count “1 and 2 and”. Strum down on each number and up on each “and”. Two eighth notes share each beat equally.',
    [strum('DUDUDUDU')]),

  example('sixteenth-note', 'Sixteenth note',
    'Say “1 e and a”. Which syllables catch the pick on its way up?',
    'Play four strokes to a beat. Say “1 e and a” as you go down, up, down, up. The upstrokes land on “e” and “a”.',
    [strum('DUduDUduDUduDUdu')], { tempo: 60 }),

  example('triplet', 'Triplet',
    'If your hand keeps alternating, which way does beat 2 start?',
    'Play “1 trip let” as down, up, down. Keep alternating. Three equal strokes fit each beat, so beat 2 starts on an upstroke.',
    [strum('DudUduDudUdu'), click()], { tempo: 66 }),

  example('dotted-note', 'Dotted note',
    'Does the second stroke fall on 2 or just after it?',
    'Strum on 1, then on the “and” of 2. The dot adds half a beat to the quarter note, so the first chord rings for a beat and a half.',
    [sustain('D--UD--U')]),

  example('tie', 'Tie',
    'Should the pick strike the strings on 2?',
    'Let the upstroke just before 2 ring through the tie. Miss the strings on 2 and play again on the “and” after 2.',
    [sustain('DU-UDUDU', 1, 'tie')], { tempo: 72 }),

  example('rest', 'Rest',
    'Where do you bring the pick back in after the silence?',
    'Stop the strings on 3. Keep your wrist moving through the whole quarter-note rest and come back in on 4.',
    [strum('DUDU..DU')]),

  example('syncopation', 'Syncopation',
    'Which stroke pulls your ear away from beat 3?',
    'Count “2 e and a” and lean on the upstroke on “a”. It takes the weight a sixteenth early. Keep your foot tapping through the silence on 3.',
    [marked(strum('D..UD..U..D.D.D.'), '1.2+3/4', 'accent'), click()], { tempo: 72 }),

  example('anticipation', 'Anticipation (push)',
    'Does G arrive before, on or after the bar line?',
    'Strum C on 1. Change to G on the “and” of 4 and let it ring across the bar line. Your hand has made the change early.',
    [push], { bars: 2, tempo: 72 }),

  example('accent', 'Accent',
    'What changes in the second bar if the pick still travels at the same speed?',
    'Strum evenly for a bar. In the next, lean on strokes 1, 4 and 7. The middle accent falls on an upstroke between beats 2 and 3.',
    [marked(strum('DUDUDUDUAUDUDUAU', 2), '2.2+1/2', 'accent')], { bars: 2 }),

  example('swing', 'Swing',
    'Which stroke has less time to ring before the next one?',
    'Say “long, short” as you strum down and up. The late upstroke leaves the downstroke about two thirds of the beat. Try Straight to hear it move.',
    [strum('DUDUDUDU')], { feel: { swing: { unit: 8, amount: 1 } } }),

  example('shuffle', 'Shuffle',
    'Which part of “1 trip let” do you leave out?',
    'Count “1 trip let”. Strum down on 1, leave “trip” empty and brush up on “let”. The gap back to the next beat is half as long.',
    [strum('D.uD.uD.uD.u')], { tempo: 92 }),

  example('straight-eighths', 'Straight eighths',
    'Where does the upstroke sit between clicks?',
    'Put a downstroke on each click and an upstroke exactly halfway between clicks. Listen for equal gaps. Try Swung to hear the difference.',
    [strum('DUDUDUDU'), click()], { tempo: 92 }),

  example('groove', 'Groove',
    'Where does the guitar barely brush the strings?',
    'Brush the strings very lightly on the “and” of 2. That ghost stroke answers the snare. Try it as loudly as the next strum.',
    [marked(strum('D.DUD.m.'), '1.2+1/2', 'ghost'), drum('S', '.X.X'), drum('K', 'x.x.')]),

  example('count-in', 'Count-in',
    'How long should you wait after the fourth click before you come in?',
    'Count four clicks. Wait one more beat after the fourth, then strum where the next click would fall. Keep that pace for all four strums.',
    [click(), strum('....Addd', 2)], { bars: 2 }),

  example('pickup', 'Pickup (anacrusis)',
    'Which stroke would you call 1 if you tapped along?',
    'Play the first two strokes as “4 and”. They lead into the first full bar. Lean on the third stroke as you count 1.',
    [pickup], { bars: 2, tempo: 76 }),

  example('fill', 'Fill',
    'Which drum takes over just before the pattern starts again?',
    'Tap with the snare on 2 and 4, then only on 2 in the second bar. Hear four quick tom hits take its place on 4.',
    [drum('T', '.'.repeat(28) + 'xxxx', 2), drum('S', '.x.x.x..', 2), drum('K', 'x.x.x.x.', 2)],
    { bars: 2 }),

  example('half-time', 'Half-time and double-time',
    'When the snare moves, does the click slow down?',
    'Keep your foot with the click. Tap the snare on 2 and 4 in bar one, then only on 3 in bar two. That’s half-time. Double-time would put the snare on every “and”.',
    [{ ...click(), len: '4' }, drum('S', '.X.X..X.', 2), drum('K', 'x.x.x...', 2)], { bars: 2 }),

  example('polyrhythm', 'Polyrhythm',
    'Where do the snare and kick hit together?',
    'Tap three even snare strokes across two kicks. They meet on the first hit. The second kick falls halfway between the last two snares.',
    [three, drum('K', 'Xx', 1, '2/4')], { meter: '2/4', tempo: 60 }),

  example('polymetre', 'Polymetre',
    'How long until both accents meet again?',
    'Tap the steady pulse. Listen for the stronger snare every three beats and the stronger kick every four. The accents meet again after twelve beats.',
    [riff, { ...drum('K', 'Xooo'), len: '4' }], { bars: 3 }),

  example('harmonic-rhythm', 'Harmonic rhythm',
    'In which bar do the chords change faster?',
    'Strum C and let it ring for four beats. In the second bar play G for two beats and C for two. The chords change faster at the same tempo.',
    [chords], { bars: 2 }),

  example('tresillo', '3-3-2 (tresillo)',
    'Which two hits sit closest together when the bar repeats?',
    'Count eight hi-hat strokes. Strum on 1, 4 and 7. The gaps go three, three, two, with the shortest gap across the bar line.',
    [strum('D..U..D.'), drum('H', 'oooooooo')]),

  example('skank-beat', 'Skank beat',
    'Where does the snare land between kicks?',
    'Count “1 and 2 and”. Tap with the snare on each “and”. The kick takes the numbers, so the two drums trade even eighth notes.',
    [drum('S', '.x.x.x.x'), drum('K', 'xxxx')], { tempo: 160 }),

  example('d-beat', 'D-beat',
    'Which kicks lean forward into the next beat?',
    'Tap with the snare on 2 and 4. Listen for the kick on 1, then on the “and” of 2 and the “and” of 3. Those two kicks give the beat its push.',
    [drum('H', 'xxxxxxxx'), drum('S', '.X.X'), drum('K', 'x..x.x..')], { tempo: 132 }),

  example('blast-beat', 'Blast beat',
    'Which drum shares each hi-hat stroke?',
    'Slow it down. Listen for the kick with each hi-hat stroke. Tap the snare hits in the gaps. The two drums make even sixteenths together.',
    [drum('H', 'xxxxxxxx'), drum('S', '.x.x.x.x.x.x.x.x'), drum('K', 'xxxxxxxx')], { tempo: 168 }),

  example('double-kick', 'Double kick',
    'If your feet alternate on the kick, which foot goes with the hi-hat?',
    'Tap with the snare on 2 and 4. Hear two kicks for every hi-hat stroke. If your feet alternate, the foot that starts lands with the hat.',
    [drum('H', 'xxxxxxxx'), drum('S', '.X.X'), drum('K', 'xxxxxxxxxxxxxxxx')], { tempo: 120 }),

  example('breakdown', 'Breakdown',
    'Which drum could stand in for the muted guitar?',
    'Mute the strings and play a short stroke with each kick. Leave room for the lone snare on 3 to give the bar its half-time weight.',
    [strum('m..m..m......mm.'), drum('S', '..X.'), drum('K', 'x..x..x......xx.')], { tempo: 96 }),
]
