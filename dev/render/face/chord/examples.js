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
      `The root gives a chord its name. Play ${E} minor and raise just the high ${B} to ${C}. Listen for ${E} holding steady in the bass. The chord is ${C} major now, with its root right at the top.`,
      side('First chord', 4, [52,55,59]), side('Same bass', 0, [52,55,60]), 2, `${B} up to ${C}`)
    case 'major-chord': return pair('Major chord',
      `Keep ${C} and ${G} ringing. Which note would make the chord major?`,
      `Play ${C} and ${G} together, then tuck ${E} in the middle. Listen for the lift it gives the chord. ${E} sits four frets above ${C}, a major third. With the root ${C} and the fifth ${G}, that makes a major chord.`,
      side('Fifth', 0, [48,55]), side('Three notes', 0, [48,52,55]), 1, 'Add the third')
    case 'power-chord': return pair('Power chord',
      'Turn this power chord over. What do you hear now, and why does it stay clear under high gain?',
      `A power chord needs just the root and fifth. Play ${C} with ${G} above it, then drop ${G} an octave. Hear the gap narrow from a fifth to a fourth. Try High gain to hear the extra rub when the third comes in.`,
      side('Root below', 0, [48,55], 'adjacent'), side('Root above', 0, [43,48], 'adjacent'), 0, `${G} down an octave`)
    case 'dyad': return pair('Dyad',
      'How many notes do you need to hear the distance of a third all at once?',
      `Play ${C} alone, then let ${E} ring with it. Two notes sounding together make a dyad. This pair is a major third apart. Keep ${E} and raise ${C} a fret to hear the third turn minor.`,
      side('Alone', 0, [60]), side('Together', 0, [60,64]), 1, `Add ${E}`)
    case 'add9': return pair('Added ninth',
      `Put ${D} on top of a ${C} major triad. What would still be missing for ${C}9?`,
      `Play ${C} major and add a high ${D}. Listen for that new note ringing above the chord. It’s the ninth, the second step an octave up. Write ${C}add9, because a plain ${C}9 brings a flat seventh along too.`,
      side('Triad', 0, [48,52,55]), side('One more note', 0, [48,52,55,62]), 3, 'Add the ninth')
    case 'sixth-chord': return pair('Sixth chord',
      'Keep the top four notes. Why might the chord get a new name?',
      `Play ${C} major with ${A}, the sixth step of the scale, on top. That’s ${C}6. Keep singing the high ${A} and swap the bass between ${A} and ${C}. The very same tune can sit over ${A}m7 or ${C}6.`,
      side(`${A} below`, 9, [45,55,60,64,69]), side(`${C} below`, 0, [48,55,60,64,69]), 0, 'Change the bass')
    case 'major-seventh-chord': return pair('Major seventh chord',
      'How far does the high root have to fall to give you a major seventh?',
      `Play ${C} major with ${C} at both ends. Slip the high ${C} down one fret to ${B}. Now a major seventh stretches between the two outside notes. Listen for that gentle rub in ${C}maj7.`,
      side('Doubled root', 0, [48,52,55,60]), side('New top note', 0, [48,52,55,59]), 3, `${C} down to ${B}`)
    case 'minor-seventh-chord': return pair('Minor seventh chord',
      `Hold ${F} on top. Can you turn ${D} minor into a minor seventh chord underneath it?`,
      `Play ${D} minor and let the high ${F} ring. Lower the ${D} just below it two frets to ${C}. That adds a minor seventh above the low ${D}, giving you ${D}m7. Listen for the change tucked inside the chord.`,
      side('Minor triad', 2, [50,57,62,65]), side('Same tune', 2, [50,57,60,65]), 2, `${D} down to ${C}`)

    // Which voice is lowest? How far apart are they?
    case 'bass-note': return pair('Bass note',
      'Sing the lowest sound each time. Did the chord get a new root?',
      `The bass note is the lowest sound in the chord. Play ${A} minor, then slip a low ${E} underneath. Sing the bottom line, ${A} down to ${E}. You can move the whole floor without touching the four notes above it.`,
      side('Four notes', 9, [45,52,57,60]), side('Below them', 9, [40,45,52,57,60]), 0, `Add a low ${E}`)
    case 'root-position': return pair('Root position',
      `Where could you move ${C} to let ${F} settle at the bottom?`,
      `A chord is in root position when the note it’s named for is the lowest. Play ${C}, ${F} and ${A} together. Take the low ${C} up an octave and listen for ${F}, the root, taking over the bass.`,
      side('Fifth below', 5, [48,53,57]), side('New bass', 5, [53,57,60]), 0, `${C} up an octave`)
    case 'inversion': return pair('Chord inversion',
      `Take the bottom note of ${D} minor to the top. Which inversion do you hear?`,
      `Play ${D} minor and take the low ${D} up an octave. Listen for the third, ${F}, taking over the bass. That’s first inversion. Lift ${F} an octave too and the fifth, ${A}, takes the bass for second inversion.`,
      side('Root below', 2, [50,53,57]), side('Turned over', 2, [53,57,62]), 0, `${D} up an octave`)
    case 'slash-chord': return pair('Slash chord',
      'How would you tell a bass player to follow the low note while the upper chord stays put?',
      `Read ${G}/${B} as “${G} over ${B}”. The slash puts the chord first and its bass note last. Play ${G} major and move just the low ${G} up to ${B}. Listen for that ${B} leaning up a fret towards ${C}.`,
      side('Low root', 7, [43,50,55,59]), side('Bass moves', 7, [47,50,55,59]), 0, `${G} up to ${B}`)
    case 'voicing': return pair('Voicing',
      'One note becomes the melody. Does that change the chord’s name?',
      `Play ${C}, ${E} and ${G} together. Now take the middle note, ${E}, up an octave. Listen for it taking over the tune. The chord is still ${C} major. How you arrange its notes from low to high is the voicing.`,
      side('Third inside', 0, [48,52,55]), side('Third above', 0, [48,55,64]), 2, `${E} up an octave`)
    case 'close-voicing': return pair('Close and open voicings',
      'Which voice can fill the gap and bring all three notes inside one octave?',
      `Play ${A} minor spread out, with ${C} high above ${E}. Bring ${C} down an octave and listen to the gap between ${A} and ${E} fill in. When there’s no room for another chord tone between neighbours, that’s a close voicing.`,
      side('Spread out', 9, [57,64,72]), side('Tucked in', 9, [57,60,64]), 1, `${C} down an octave`)
    case 'drop-2': return pair('Drop 2 and drop 3',
      'Count down from the melody. Where does the second voice land if it falls an octave?',
      `Play ${C}maj7 with the notes close together. Drop 2 means taking the second note from the top, ${C}, down an octave. Hear the bass change under that high ${E}. Drop 3 would lower ${B} instead.`,
      side('Close', 0, [55,59,60,64]), side('Spread out', 0, [48,55,59,64], 'fretted'), 0, `${C} down an octave`)
    case 'shell-voicing': return pair('Shell voicing',
      `How little of ${G}7 can you play and still hear its pull towards ${C}?`,
      `Play ${G}7 and leave out the fifth, ${D}. The root ${G}, third ${B} and seventh ${F} make a shell voicing. Listen for the pull that survives. Even on their own, ${B} and ${F} draw you towards ${C} and ${E}.`,
      side('Full chord', 7, [43,50,53,59]), side('Shell', 7, [43,53,59]), 1, 'Leave out the fifth')

    // A grip and its attack can change independently of the sounding pitches.
    case 'chord-shape': return pair('Chord shape',
      'Slide a fretted grip two frets higher. What can your fingers keep?',
      `A chord shape is the pattern your fingers make on the strings. Play this ${C} major grip and slide the whole hand up two frets. Listen for every note climbing together. Same shape, new chord, ${D} major.`,
      side('First grip', 0, [55,60,64,67], 'fretted'), side('Two frets up', 2, [57,62,66,69], 'fretted'), 1, 'Slide two frets')
    case 'open-chord': return pair('Open chord',
      'Could you let the nut hold one of these pitches for you?',
      `An open chord lets at least one string ring without a finger on it. Play both versions of ${C} major here and follow the high ${E}. The pitches match all the way up. Your tuning decides which strings can ring open.`,
      side('All fretted', 0, [48,52,55,60,64], 'fretted'), side('Open strings', 0, [48,52,55,60,64], 'open'), 2, 'Keep every pitch')
    case 'barre-chord': return pair('Barre chord',
      'When the whole shape climbs one fret, what can take the place of the nut?',
      `Lay one finger across several strings at the same fret. That’s a barre. Play ${E} major, then move the whole shape up a fret to ${F} major. Listen for the outside strings climbing too. Your finger does the nut’s job.`,
      side('Lower grip', 4, [40,47,52,56,59,64], shift ? 'barre' : 'open'),
      side('One fret up', 5, [41,48,53,57,60,65], 'barre'), 0, 'Slide one fret')
    case 'double-stop': return pair('Double stop',
      'Can you give this little melody a harmony without adding another note?',
      `Pick ${E} and then ${G} on neighbouring strings. Now strike both at once. Playing two strings together gives you a double stop. Listen for the same little climb squeezed into one sound.`,
      side('In turn', 4, [64,67], 'adjacent', true), side('Together', 4, [64,67], 'adjacent'), 1, 'Strike both strings')
    case 'arpeggio': return pair('Arpeggio',
      'Can you make a tune without moving your fretting hand?',
      `Strum ${A} minor, then keep the grip and pick from low to high. Playing the notes of a chord one at a time makes an arpeggio. Listen for ${A} coming back an octave higher, then try coming down.`,
      side('Together', 9, [45,52,57,60,64]), side('One by one', 9, [45,52,57,60,64], 'any', true), 2, 'Change the attack')
    default: throw new RangeError('Unknown chord example ' + term)
  }
}
