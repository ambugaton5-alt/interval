// The comparison keeps the low note. A change of spelling can leave
// the fret alone, so each interval needs both counts, even in a pair.
import { measure } from './spell.js'

const studies = {
  interval: ['Interval', [4,5], null, (low,high) => [
    `From ${low} up to ${high}, do you count the starting note?`,
    `For letters, yes. Count ${low} as one and ${high} is four. For half steps start at zero and count the five moves. That makes a perfect fourth.`
  ]],
  'interval-quality': ['Interval number and quality', [5,8], [6,8], (low,high,other) => [
    `Keep the same two frets. How can ${low} up to ${high} have another name?`,
    `${high} is an augmented fifth above ${low}. Write it as ${other} and you count six letters, a minor sixth. Both span eight half steps. Your ear alone can’t tell the spelling.`
  ]],
  'minor-third': ['Minor third', [3,3], [3,4], (low,high,other) => [
    `Start on ${low}. How many frets up one string will give you the third of a minor chord?`,
    `Three frets bring you to ${high}. Hold ${low} still and raise ${high} one fret to ${other}. Hear the third turn major while the letters stay the same.`
  ]],
  'major-third': ['Major third', [3,4], [3,3], (low,high,other) => [
    `Sing the middle note of the ${low} major triad. Where does it land?`,
    `${high} sits four half steps above ${low}. That’s the major third. Sing ${high} again, then let it fall one fret to ${other} and hear the chord turn minor.`
  ]],
  fifth: ['Fifth', [5,6], [5,7], (low,high,other) => [
    `Move ${other} down one fret. Can it still be a fifth above ${low}?`,
    `Yes. ${high} still lands on letter five. Six half steps make it a diminished fifth, a tritone. Lift it back to ${other} for a perfect fifth.`
  ]],
  'perfect-fifth': ['Perfect fifth', [5,7], [5,8], (low,high,other) => [
    `Which note above ${low} completes a two-note power chord?`,
    `${high} is seven half steps above ${low}, a perfect fifth. Sound them together, then try ${other} instead. The extra fret makes the fifth augmented.`
  ]],
  sixth: ['Sixth', [6,9], [6,8], (low,high,other) => [
    `Which sixth above ${low} leaves just three frets to the octave?`,
    `The major sixth, ${high}. Nine half steps up, three to go. Drop to ${other} for a minor sixth and you have four frets left.`
  ]],
  seventh: ['Seventh', [7,10], [7,11], (low,high,other) => [
    `Which seventh can you sing a whole step below the next ${low}?`,
    `${high} is the minor seventh, ten half steps up. Try ${other}, the major seventh. Listen for the last half step pulling you to ${low}.`
  ]],
  'compound-interval': ['Compound interval', [10,16], [3,4], (low,high) => [
    `Take the third of ${low} major up an octave. What number does it get now?`,
    `The high ${high} makes a major tenth. At the next ${low} you’re already on eight. Count two more letters. The octave adds seven to the number and twelve half steps.`
  ]],
  'interval-inversion': ['Inverting an interval', [6,8], null, (low,high) => [
    `Move the low ${low} up an octave, past ${high}. What distance is left?`,
    `${high} up to ${low} is a major third. The minor sixth has turned over. The numbers add to nine (6 + 3) and the half steps fill the octave (8 + 4 = 12).`
  ]],
  'melodic-interval': ['Melodic and harmonic intervals', [2,2], null, (low,high) => [
    'Play the pair in turn, then together. Does the distance change?',
    `${low} up to ${high} is a major second both ways. In turn you hear a melodic interval. Together it’s a harmonic interval. Listen for the two notes rubbing.`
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
