// Twelve written bars so where() can distinguish the three turns even when
// every bar has the same chord. One open section keeps the song at twelve.
import { make, roads } from '../over.js'
import { homeChord } from '../../../src/ensemble/modes.mjs'
import { parseKey } from '../../../src/ensemble/theory.mjs'

export function makeBacking(tonic, scale, change = false) {
  const style = 'funk', rich = scale === 'majorPentatonic' ? 0 : 1
  const { key } = roads(tonic, scale, style, { rich }).find(c => c.moving === 'one').items[0]
  if (change && key !== 'D dorian') throw new RangeError('The change is in D Dorian.')
  // Let the player add the colour. The band's usual Dorian vamp already plays the sixth.
  const home = homeChord(parseKey(key), rich)
  const bars = Array.from({ length: 12 }, (_, i) => change && i % 4 >= 2 ? 'G7' : home)
  const road = { style, key, meter: '4/4', seed: 11, text: '| ' + bars.join(' | ') + ' |',
    moving: change ? 'two' : 'one', road: change ? [1, 4] : [1] }
  // A steady trio. Transport drops new attacks in the gap but doesn't cut
  // notes already ringing. This take releases the pitched parts before bar 9.
  return structuredClone(make({ tonic, scale, style, road, tempo: 84, from: {
    form: ['open'], cast: { keys: false, gtr2: false },
    controls: { space: .7, variation: 0, energy: .5 },
  } }))
}

// One repeat is a whole trip through all twelve bars.
export const plan = (faster = false) => ({ gaps: '12,4', every: 1, faster: faster ? 2 : 0, top: 96 })
