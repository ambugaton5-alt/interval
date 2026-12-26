// The two performances of each example share one register. Moving the bass,
// doubling a note and changing the attack must survive the move to another key.
// The reference pitches below are sounding MIDI on a guitar in the key of C.
import { makeKey, nameOf } from '../kit.js'

export const words = [
  'root', 'major-chord', 'power-chord', 'dyad', 'add9', 'sixth-chord',
  'major-seventh-chord', 'minor-seventh-chord',
  'bass-note', 'root-position', 'inversion', 'slash-chord', 'voicing',
  'close-voicing', 'drop-2', 'shell-voicing',
  'chord-shape', 'open-chord', 'barre-chord', 'double-stop', 'arpeggio'
]

export function example(term, tonic = 'C') {
  const key = makeKey(tonic, 'major'), shift = key.tpc
  const [C, D, E, F, G, A, B] = key.degrees.map(n => nameOf(key, n.pc))
  const side = (caption, root, notes, style = 'any', roll = false) => ({
    caption, root: (root + shift) % 12, notes: notes.map(m => m + shift), style, roll
  })
  const pair = (title, question, answer, a, b, focus, change) => ({title, question, answer, a, b, focus, change})

  switch (term) {
    // Which notes belong?
    case 'root': return pair('Root',
      `Keep ${E} at the bottom. Which note gives the second chord its name?`,
      `${C} is the root. Stack the notes in thirds and you get ${C}, ${E}, ${G}. The bass can stay on ${E} while the root changes above it.`,
      side('First chord', 4, [52,55,59]), side('Same bass', 0, [52,55,60]), 2, `${B} up to ${C}`)
    case 'major-chord': return pair('Major chord',
      `Keep ${C} and ${G} ringing. Which note would make the chord major?`,
      `Sing ${E} between them. It sits four frets above ${C}, a major third. With the perfect fifth ${G} you have a major triad.`,
      side('Fifth', 0, [48,55]), side('Three notes', 0, [48,52,55]), 1, 'Add the third')
    case 'power-chord': return pair('Power chord',
      'Turn this power chord over. What do you hear now, and why does it stay clear under high gain?',
      `${G} up to ${C} is a fourth. Either way the overtones line up closely. High gain mixes pitches and makes new tones. Add a third and more of those tones rub together.`,
      side('Root below', 0, [48,55], 'adjacent'), side('Root above', 0, [43,48], 'adjacent'), 0, `${G} down an octave`)
    case 'dyad': return pair('Dyad',
      'How many notes do you need to hear the distance of a third all at once?',
      `Two. Play ${C} with ${E} and you hear a major third. Any pair sounded together makes a dyad. Try the same low note with a different partner.`,
      side('Alone', 0, [60]), side('Together', 0, [60,64]), 1, `Add ${E}`)
    case 'add9': return pair('Added ninth',
      `Put ${D} on top of a ${C} major triad. What would still be missing for ${C}9?`,
      `${C}9 needs a flat seventh too. Here ${D} is the second an octave higher. The third ${E} stays in the chord, so the name is ${C}add9.`,
      side('Triad', 0, [48,52,55]), side('One more note', 0, [48,52,55,62]), 3, 'Add the ninth')
    case 'sixth-chord': return pair('Sixth chord',
      'Keep the top four notes. Why might the chord get a new name?',
      `Over ${A}, the notes spell ${A}m7. Over ${C}, hear ${C} major with ${A} as its sixth, ${C}6. The bass suggests a root. The chords around it help you decide.`,
      side(`${A} below`, 9, [45,55,60,64,69]), side(`${C} below`, 0, [48,55,60,64,69]), 0, 'Change the bass')
    case 'major-seventh-chord': return pair('Major seventh chord',
      'How far does the high root have to fall to give you a major seventh?',
      `One fret. The low ${C} stays put while the high ${C} slips to ${B}. That narrow gap to the octave gives ${C}maj7 its gentle tension.`,
      side('Doubled root', 0, [48,52,55,60]), side('New top note', 0, [48,52,55,59]), 3, `${C} down to ${B}`)
    case 'minor-seventh-chord': return pair('Minor seventh chord',
      `Hold ${F} on top. Can you turn ${D} minor into a minor seventh chord underneath it?`,
      `Lower the upper ${D} two frets to ${C}. That gives you the minor seventh. Listen for ${F}, the minor third, still singing above it.`,
      side('Minor triad', 2, [50,57,62,65]), side('Same tune', 2, [50,57,60,65]), 2, `${D} down to ${C}`)

    // Which voice is lowest? How far apart are they?
    case 'bass-note': return pair('Bass note',
      'Sing the lowest sound each time. Did the chord get a new root?',
      `The bass moves from ${A} down to ${E}. It’s whichever pitch sounds lowest. The four notes above that low ${E} still spell ${A} minor.`,
      side('Four notes', 9, [45,52,57,60]), side('Below them', 9, [40,45,52,57,60]), 0, `Add a low ${E}`)
    case 'root-position': return pair('Root position',
      `Where could you move ${C} to let ${F} settle at the bottom?`,
      `Take ${C} up an octave. Now the lowest note is ${F}, the root. Try moving the upper notes around. As long as ${F} stays lowest, it’s root position.`,
      side('Fifth below', 5, [48,53,57]), side('New bass', 5, [53,57,60]), 0, `${C} up an octave`)
    case 'inversion': return pair('Chord inversion',
      `Take the bottom note of ${D} minor to the top. Which inversion do you hear?`,
      `${F}, the third, is now lowest. That makes first inversion. Move ${F} to the top as well and the fifth, ${A}, takes the bass for second inversion.`,
      side('Root below', 2, [50,53,57]), side('Turned over', 2, [53,57,62]), 0, `${D} up an octave`)
    case 'slash-chord': return pair('Slash chord',
      'How would you tell a bass player to follow the low note while the upper chord stays put?',
      `Write ${G}/${B}. Play ${G} major above the slash and put ${B} in the bass. Try following that low ${B} up a fret to ${C}.`,
      side('Low root', 7, [43,50,55,59]), side('Bass moves', 7, [47,50,55,59]), 0, `${G} up to ${B}`)
    case 'voicing': return pair('Voicing',
      'One note becomes the melody. Does that change the chord’s name?',
      `${E} rises an octave. Both chords still have ${C} in the bass and the same three note names. The way you place those notes is the voicing.`,
      side('Third inside', 0, [48,52,55]), side('Third above', 0, [48,55,64]), 2, `${E} up an octave`)
    case 'close-voicing': return pair('Close and open voicings',
      'Which voice can fill the gap and bring all three notes inside one octave?',
      `Bring the high ${C} down an octave between ${A} and ${E}. Now no chord tone fits between neighbours. That’s a close voicing.`,
      side('Spread out', 9, [57,64,72]), side('Tucked in', 9, [57,60,64]), 1, `${C} down an octave`)
    case 'drop-2': return pair('Drop 2 and drop 3',
      'Count down from the melody. Where does the second voice land if it falls an octave?',
      `${E} stays on top. ${C}, second from the top, drops into the bass. That’s drop 2. Start again and lower ${B}, third from the top, for drop 3.`,
      side('Close', 0, [55,59,60,64]), side('Spread out', 0, [48,55,59,64], 'fretted'), 0, `${C} down an octave`)
    case 'shell-voicing': return pair('Shell voicing',
      `How little of ${G}7 can you play and still hear its pull towards ${C}?`,
      `Leave out the fifth, ${D}. Keep ${G} with its third ${B} and seventh ${F}. With a bass player on ${G}, try just ${B} and ${F}. Hear them pull to ${C} and ${E}.`,
      side('Full chord', 7, [43,50,53,59]), side('Shell', 7, [43,53,59]), 1, 'Leave out the fifth')

    // A grip and its attack can change independently of the sounding pitches.
    case 'chord-shape': return pair('Chord shape',
      'Slide a fretted grip two frets higher. What can your fingers keep?',
      `Keep the gaps between your fingers. Every note rises a whole step, so the same major shape takes you from ${C} to ${D}.`,
      side('First grip', 0, [55,60,64,67], 'fretted'), side('Two frets up', 2, [57,62,66,69], 'fretted'), 1, 'Slide two frets')
    case 'open-chord': return pair('Open chord',
      'Could you let the nut hold one of these pitches for you?',
      'An open chord lets at least one string ring without a finger on it. Which pitches can ring that way depends on the tuning and capo.',
      side('All fretted', 0, [48,52,55,60,64], 'fretted'), side('Open strings', 0, [48,52,55,60,64], 'open'), 2, 'Keep every pitch')
    case 'barre-chord': return pair('Barre chord',
      'When the whole shape climbs one fret, what can take the place of the nut?',
      'Lay one finger across several strings at the same fret. On a standard guitar that barre lets the open E shape travel up the neck.',
      side('Lower grip', 4, [40,47,52,56,59,64], shift ? 'barre' : 'open'),
      side('One fret up', 5, [41,48,53,57,60,65], 'barre'), 0, 'Slide one fret')
    case 'double-stop': return pair('Double stop',
      'Can you give this little melody a harmony without adding another note?',
      `Strike ${E} and ${G} together on two strings. You’ve turned two steps of a line into a double stop. Try sliding the pair up two frets.`,
      side('In turn', 4, [64,67], 'adjacent', true), side('Together', 4, [64,67], 'adjacent'), 1, 'Strike both strings')
    case 'arpeggio': return pair('Arpeggio',
      'Can you make a tune without moving your fretting hand?',
      `Keep the ${A} minor grip. Pick one string at a time and you hear an arpeggio. Listen for ${A} coming back an octave higher, then try coming down.`,
      side('Together', 9, [45,52,57,60,64]), side('One by one', 9, [45,52,57,60,64], 'any', true), 2, 'Change the attack')
    default: throw new RangeError('Unknown chord example ' + term)
  }
}
