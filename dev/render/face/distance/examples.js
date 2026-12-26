// The comparison keeps the low note. A change of spelling can leave
// the fret alone, so each interval needs both counts, even in a pair.
import { measure } from './spell.js'

const studies = {
  interval: ['Interval', [4,5], null, (low,high) => [
    `From ${low} up to ${high}, do you count the starting note?`,
    `Play ${low}, then ${high}. The distance you hear is an interval. Count ${low} as letter one and ${high} is four. On one string it takes five frets to get there. That leap is a perfect fourth.`
  ]],
  'interval-quality': ['Interval number and quality', [5,8], [6,8], (low,high,other) => [
    `Keep the same two frets. How can ${low} up to ${high} have another name?`,
    `Play ${low} and ${high}. The letters give you a fifth. Eight half steps give it its quality, an augmented fifth. Spell ${high} as ${other} for a minor sixth. Same fret, same sound.`
  ]],
  'minor-third': ['Minor third', [3,3], [3,4], (low,high,other) => [
    `Start on ${low}. How many frets up one string will give you the third of a minor chord?`,
    `Play ${low}, then climb three frets on that string to ${high}. That little leap is a minor third. Try ${other} instead and listen for the brighter major third, just one fret away.`
  ]],
  'major-third': ['Major third', [3,4], [3,3], (low,high,other) => [
    `Sing the middle note of the ${low} major triad. Where does it land?`,
    `Play ${low} and sing up to ${high}. Four half steps make a major third. Keep ${low} ringing and lower ${high} one fret to ${other}. Listen for the third turning minor.`
  ]],
  fifth: ['Fifth', [5,6], [5,7], (low,high,other) => [
    `Move ${other} down one fret. Can it still be a fifth above ${low}?`,
    `Play ${low} and ${high} together. It’s a fifth because the two names span five letters. Hear the bite of this diminished fifth ease as ${high} climbs one fret to ${other}.`
  ]],
  'perfect-fifth': ['Perfect fifth', [5,7], [5,8], (low,high,other) => [
    `Which note above ${low} completes a two-note power chord?`,
    `Play ${low} and ${high} together. Seven half steps apart, they make a perfect fifth, the heart of a power chord. Raise ${high} to ${other} and listen for the extra bite.`
  ]],
  sixth: ['Sixth', [6,9], [6,8], (low,high,other) => [
    `Which sixth above ${low} leaves just three frets to the octave?`,
    `Play ${low} up to ${high}, a major sixth. Sing on up to the next ${low}. There are just three frets left to climb. Try the minor sixth, ${other}, and listen for the wider gap at the end.`
  ]],
  seventh: ['Seventh', [7,10], [7,11], (low,high,other) => [
    `Which seventh can you sing a whole step below the next ${low}?`,
    `Play ${low} up to ${high}, a minor seventh. Sing the whole step up to the next ${low}. Try ${other}, the major seventh, and listen for the pull of that last half step.`
  ]],
  'compound-interval': ['Compound interval', [10,16], [3,4], (low,high) => [
    `Take the third of ${low} major up an octave. What number does it get now?`,
    `Play ${low} up to the high ${high}. An interval wider than an octave is compound. Bring ${high} down an octave and listen for the major third tucked inside that major tenth.`
  ]],
  'interval-inversion': ['Inverting an interval', [6,8], null, (low,high) => [
    `Move the low ${low} up an octave, past ${high}. What distance is left?`,
    `Play ${high} up to ${low}, a major third. Turn it back and hear the minor sixth, ${low} up to ${high}. Moving the lower note up an octave swaps the two notes round. That’s inversion.`
  ]],
  'melodic-interval': ['Melodic and harmonic intervals', [2,2], null, (low,high) => [
    'Play the pair in turn, then together. Does the distance change?',
    `Play ${low} and ${high} in turn for a melodic interval. Play them together for a harmonic interval. Listen for the rub when they ring together. The distance stays a major second.`
  ]]
}

export const words = Object.keys(studies)

export function lesson(word, first = 'C') {
  if (!Object.hasOwn(studies,word)) throw new RangeError('Unknown interval study ' + word)
  const [title, pair, comparison, explain] = studies[word]
  const main = measure(first,...pair)
  const alt = comparison && measure(first,...comparison)
  if (!main || (comparison && !alt)) throw new RangeError('Cannot spell ' + word + ' from ' + first)
  const [question,answer] = explain(first,main.last,alt?.last)
  const other = alt && { number:alt.number, steps:alt.steps }
  return { title, question, answer, number:main.number, steps:main.steps, other, together:false }
}

// The second pair should make sense on its own while the first is out of sight.
export function compare(word,low,high) {
  switch (word) {
    case 'minor-third': return `Play ${low} up to ${high}. Four frets on one string make a major third. Listen for the third turning minor as you bring ${high} down one fret.`
    case 'major-third': return `Play ${low} up to ${high}. The minor third fits into three frets. Raise ${high} one fret and listen for the brighter major third.`
    case 'fifth': return `Play ${low} and ${high} together. Listen for the open sound of a perfect fifth. The letters span a fifth and the pitches sit seven half steps apart.`
    case 'perfect-fifth': return `Play ${low} with ${high}. Eight half steps make this an augmented fifth. Lower ${high} a fret to hear it settle into a perfect fifth.`
    case 'sixth': return `Play ${low} up to ${high}, a minor sixth. Sing from ${high} up to the next ${low}. The four frets left over make a major third.`
    case 'seventh': return `Play ${low} up to ${high}, a major seventh. Listen for the rub. One more fret takes ${high} up to the next ${low}.`
    case 'compound-interval': return `Play ${low} up to ${high}, a major third. Take ${high} up an octave and sing along. The leap grows by seven letter names, from a third to a tenth.`
  }
}
