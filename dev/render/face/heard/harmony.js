// Start with Face's printed chords and the book's own spellings. A bass
// specified by a slash takes precedence over the root for every bass test.
const mod = n => (n % 12 + 12) % 12
const pc = note => mod({C:0,D:2,E:4,F:5,G:7,A:9,B:11}[note[0]] +
  [...note.slice(1)].reduce((n, a) => n + ('♯#s'.includes(a) ? 1 : -1), 0))
const note = (c, role) => c.tones.find(n => n.role === role)
const third = c => note(c, '3') || note(c, '♭3')
const seventh = c => note(c, '7') || note(c, '♭7')
const dom = c => !!(note(c, '3') && note(c, '♭7'))
const fifth = (a, b) => mod(b.pc - a.pc) === 5
const names = row => row.map(c => c.name).join('–')
const roots = row => row.map(c => c.degree).join(' ')
const roman = row => row.map(c => c.roman).join(' ')
const plain = row => row.every(c => !c.bass && (c.q === '' || c.q === 'm'))
const asChord = (c, bar, tonic) => {
  const low = c.bass ? c.bass.replace('b','♭').replace('#','♯') : note(c, 'R').name
  const degree = c.roman.match(/^[♭♯]?[ivIV]+/)[0]
  return { ...c, bar, degree, low, bassStep: mod(pc(low) - tonic) }
}

export function harmony(source, add) {
  const major = source.mode === 'major'
  const minor = ['minor','harmonicMinor','melodicMinor'].includes(source.mode)
  const loop = source.kind === 'progression'
  const gospel = source.raw.style === 'gospel' || source.raw.genres?.includes('Gospel')
  const tonic = pc(source.tonic)
  source.sections.forEach(({ bars }, si) => {
    const bass = loop || (source.raw.parts?.bass?.on && source.raw.parts.bass.vol !== 0 &&
      !source.sections[si].raw.mute?.bass)
    const raw = bars.flatMap((row, i) => row.map(c => asChord(c, i, tonic)))
    // Use literal bars for forms and repeated figures. For voice leading and
    // cadences, a chord sustained across a bar line is still one harmony.
    const flow = raw.filter((c, i) => c.name !== raw[i - 1]?.name)
    const found = (id, row, words, rank) =>
      add(id, si, row[0].bar, row.at(-1).bar, words, rank)

    if (flow.length >= 2) {
      const opening = flow.slice(0, 4)
      found('chord-progression', opening,
        'Sing the roots through ' + names(opening) + ' and listen for the first move away from ' + opening[0].name + '.',
        new Set(opening.map(h => h.pc)).size === 4 && plain(opening) && !opening[0].bassStep ? 94 : 60)
    }
    // The numeral and Nashville examples use only unaltered major-key triads
    // in root position. A slash bass or an added seventh would change the
    // number a player needs to write.
    const numbers = { I:'1', ii:'2m', iii:'3m', IV:'4', V:'5', vi:'6m' }
    for (let i = 0; i < flow.length; i++) {
      const row = flow.slice(i), [a, b, c, d] = row
      const pair = row.slice(0, 2), trio = row.slice(0, 3), four = row.slice(0, 4)
      const strong = plain(four) ? 96 : 84
      if (major && four.length === 4 && four.every(h => numbers[h.roman])) {
        const rank = a.degree === 'I' && four.some(h => h.q === 'm') ? 99 : 80
        found('roman-numerals', four,
          'Follow ' + names(four) + ' as ' + four.map(h => h.roman).join('–') +
          (four.some(h => h.q === 'm') ? ' and listen for a minor chord wherever the letters are lower-case' : ' and sing the roots against the home note') + '.', rank)
        found('nashville', four,
          'Call out ' + four.map(h => numbers[h.roman]).join('–') + ' over ' + names(four) +
          ' and hear each root in relation to ' + source.tonic + '.', rank)
      }
      const triads = four.every(h => third(h) && note(h, '5'))
      if (major && triads && roots(four) === 'I IV V I')
        found('chord-function', four, 'Hear ' + a.name + ' as home, ' + b.name + ' as the step away and ' + c.name + ' as the pull back to ' + d.name + '.', strong)
      if (major && roots(trio) === 'I IV V' && trio.every(h => note(h, '3')))
        found('three-chord-trick', trio, 'Sing the roots of ' + names(trio) + ' as one, four, five and listen for the urge to return to ' + a.name + '.', plain(trio) ? 98 : 78)
      if (major && triads && roots(four) === 'I V vi IV')
        found('four-chord-loop', four, 'Hear the turn to ' + c.name + ' after ' + b.name + ' and how ' + d.name + ' rounds off the four chords.', strong)
      if (major && triads && roots(four) === 'I vi IV V')
        found('doo-wop', four, 'Hear ' + b.name + ' soften the move from ' + a.name + ' before ' + c.name + ' and ' + d.name + ' build the pull home.', strong)
      if (major && roman(row.slice(0, 8)) === 'I V vi iii IV I IV V')
        found('pachelbel', row.slice(0, 8), 'Follow the first three pairs of roots down a fourth, then listen for the last two stepping up from ' + row[6].low + ' to ' + row[7].low + '.', 100)
      if (minor && triads && roots(four) === 'i ♭VII ♭VI V')
        found('andalusian', four, 'Sing the four falling roots of ' + names(four) + ' and listen for the major third ' + third(d).name + ' in the last chord.', strong)

      if (!b) continue
      const moves = a.tones.filter(t => !b.tones.some(u => u.pc === t.pc))
      const stays = a.tones.filter(t => b.tones.some(u => u.pc === t.pc))
      if (a.pc !== b.pc && stays.length) {
        const keep = stays.find(t => t.role === 'R') || stays[0]
        found('common-tone', pair, 'Hum ' + keep.name + ' through ' + a.name + ' and ' + b.name + ' and hear how it fits both chords.', plain(pair) && stays.length === 2 ? 99 : 72)
      }
      if (moves.length === 1 && stays.length >= 2 && a.tones.length === b.tones.length) {
        const to = b.tones.find(t => !a.tones.some(u => t.pc === u.pc))
        const distance = mod(to.pc - moves[0].pc + 6) - 6
        if (Math.abs(distance) <= 2)
          found('voice-leading', pair, 'Keep ' + stays.map(t => t.name).join(' and ') + ' still and sing ' + moves[0].name +
            (distance > 0 ? ' up to ' : ' down to ') + to.name + ' as ' + b.name + ' arrives.', Math.abs(distance) === 1 && plain(pair) ? 100 : 85)
      }

      // The introduced third must actually lead up to the local target.
      // A dominant quality alone, especially over a blues, proves nothing.
      if (major && dom(a) && fifth(a,b) && ['ii','iii','V','vi','IV'].includes(b.degree) &&
          third(b) && mod(b.pc - third(a).pc) === 1 &&
          (b.degree !== 'IV' || (i && flow[i-1].degree === 'I' && !dom(flow[i-1]) && !dom(b)))) {
        const rank = dom(b) ? 79 : a.q === '7' && !a.bass && !b.bass ? 96 : 86
        found('secondary-dominant', pair, 'Sing ' + third(a).name + ', the third of ' + a.name + ', up one fret to ' + note(b,'R').name + ' as ' + b.name + ' lands.', rank)
        if (c && !dom(b) && numbers[c.degree] && c.degree !== b.degree)
          found('tonicisation', trio, 'Hear how ' + a.name + ' makes ' + b.name + ' sound briefly like home before the move to ' + c.name + '.', rank)
      }
      if (bass && major && a.degree === '♭II' && dom(a) && b.degree === 'I' && note(b,'3') && !a.bass && !b.bass)
        found('tritone-substitution', pair, 'Follow the half-step from ' + a.low + ' to ' + b.low + ' in the bass as the third of ' + a.name + ' slips down to ' + third(b).name + '.', a.q === '7' ? 100 : 87)
      if (major && a.degree === 'iv' && third(a) && b.degree === 'I' && note(b,'5')) {
        const withMajor = flow[i-1]?.degree === 'IV' && !!third(flow[i-1])
        const line = withMajor
          ? 'Hear ' + third(flow[i-1]).name + ' fall to ' + third(a).name + ' in the borrowed ' + a.name +
             ' and settle on ' + note(b,'5').name + ' in ' + b.name + '.'
          : 'Sing ' + third(a).name + ' down to ' + note(b,'5').name + ' as the borrowed ' + a.name + ' gives way to ' + b.name + '.'
        found('borrowed-chord', withMajor ? [flow[i-1],a,b] : pair, line, withMajor && plain(pair) ? 100 : 90)
      } else if (major && ['♭III','♭VI','♭VII'].includes(a.degree) && note(a,'3') && !dom(a) && ['I','IV','V'].includes(b.degree))
        found('borrowed-chord', pair, 'Listen for ' + a.name + ' from the parallel minor just before ' + b.name + ' brings back a chord of ' + source.tonic + ' major.', 72)

      const home = major && b.degree === 'I' && note(b,'3') && !dom(b) || minor && b.degree === 'i' && note(b,'♭3')
      const V = a.degree === 'V' && note(a,'3')
      if (V && home)
        found('resolution', pair, 'Sing ' + third(a).name + ' up one fret to ' + note(b,'R').name + ' as ' + a.name + ' settles on ' + b.name + '.', dom(a) && !b.bass ? 97 : 83)
      // Require a written ending, allowing the final chord to keep ringing.
      if (i === flow.length - 2 && !b.bass) {
        const ending = [a, raw.at(-1)]
        const cadence = (id, words, rank) => {
          found(id, ending, words, rank)
          found('cadence', ending, words, id === 'perfect-cadence' ? 100 : rank - 8)
        }
        if (V && home && !a.bass)
          cadence('perfect-cadence', 'Listen for ' + third(a).name + ' climbing into ' + b.low + ' as ' + a.name + ' gives way to the home chord ' + b.name + '.', plain(pair) ? 99 : 91)
        if (major && !a.bass && a.degree === 'IV' && note(a,'3') && home)
          cadence('plagal-cadence', 'Hold ' + b.low + ' in your voice through ' + a.name + ' and ' + b.name + ' to hear the gentler way home.', plain(pair) ? 98 : 85)
        if (major && V && !a.bass && b.degree === 'vi' && note(b,'♭3'))
          cadence('deceptive-cadence', 'After ' + a.name + ', listen for the expected ' + source.tonic + ' landing as the third of ' + b.name + ' instead of the root.', 100)
        if ((major || minor) && b.degree === 'V' && note(b,'3') &&
            ['I','i','IV','iv','ii','iiø'].includes(a.degree) && bars.length < 12 && !dom(a))
          cadence('half-cadence', 'Pause on ' + b.name + ' after ' + a.name + ' and listen for the pull towards ' + source.tonic + '.', a.bassStep === 8 ? 100 : b.q === '' ? 94 : 76)
      }

      if (!c) continue
      if ((major && roots(trio) === 'ii V I' && note(a,'♭3') && note(c,'3') && !dom(c) ||
           minor && roots(trio) === 'ii V i' && a.q === 'm7b5' && note(c,'♭3')) && note(b,'3')) {
        const rank = roman(trio) === 'ii7 V7 Imaj7' ? 100 : 83
        found('ii-v-i', trio, 'Follow the roots of ' + names(trio) + ' down two fifths to the home chord.', rank)
        if (seventh(a) && seventh(b) && seventh(c) && mod(seventh(a).pc - third(b).pc) === 1 && mod(seventh(b).pc - third(c).pc) === 1)
          found('guide-tones', trio, 'Follow ' + seventh(a).name + ' down to ' + third(b).name + ' on ' + b.name + ', then ' + seventh(b).name + ' down to ' + third(c).name + ' on ' + c.name + '.', rank)
      }
      if (major && roots(trio) === 'iv ♭VII I' && seventh(a) && dom(b) && note(c,'3'))
        found('backdoor', trio, 'Hear ' + a.name + ' set up ' + b.name + ', then sing the whole step from ' + note(b,'R').name + ' up to ' + note(c,'R').name + ' as home returns.', roman(trio) === 'iv7 ♭VII7 Imaj7' ? 100 : 90)
      if (bass && trio.every(h => h.bassStep === a.bassStep) && trio.some(h => h.bass) && new Set(trio.map(h => h.pc)).size > 1)
        found('pedal-point', trio, 'Stay with the low ' + a.low + ' under ' + names(trio) + ' and listen for the upper chords moving against it.', new Set(trio.map(h => h.pc)).size === 3 ? 100 : 78)
      if (bass && b.q === 'dim7' && mod(b.bassStep - a.bassStep) === 1 && mod(c.bassStep - b.bassStep) === 1) {
        const cue = 'Trace the bass through ' + a.low + ', ' + b.low + ' and ' + c.low + ' as ' + b.name + ' fills the gap by half steps.'
        found('passing-chord', trio, cue, a.degree === 'I' ? 100 : 92)
        if (gospel) found('gospel', trio, cue, 98)
      }
      if (gospel && major && roots(trio) === 'IV iv I')
        found('gospel', trio, 'Listen for ' + third(a).name + ' sinking to ' + third(b).name + ' before ' + c.name + ' brings the phrase home.', 97)
      if (!d) continue
      if (gospel && roman(four) === 'I/3 IV V I')
        found('gospel', four, 'Follow the bass stepping up from ' + a.low + ' through ' + b.low + ' to ' + c.low + ' before the church-like close on ' + d.name + '.', 94)
      const six = row.slice(0,6)
      if (bass && minor && a.degree === 'i' && six.map(h => h.bassStep).join() === '0,11,10,9,8,7' && six.at(-1).degree === 'V')
        found('lament-bass', six, 'Sing the chromatic descent ' + six.map(h => h.low).join('–') + ' and hear the bass take the long way down to the dominant.', 98)
      if (bass && minor && a.degree === 'i' && note(a,'♭3') && four.map(h => h.bassStep).join() === '0,10,8,7' && d.degree === 'V' && note(d,'3'))
        found('lament-bass', four, 'Follow the bass down ' + four.map(h => h.low).join('–') + ' and hear the last step narrow to one fret.', b.bass ? 100 : 89)
      if (roman(four) === 'i imaj7 i7 i6' || roman(four) === 'I I+ I6 I7') {
        const down = a.q === 'm'
        const line = (down ? ['R','7','♭7','6'] : ['5','♯5','6','♭7']).map((r,j) => note(four[j], r).name)
        found('line-cliche', four, 'Sing ' + line.join('–') + ' in half steps while the root ' + a.low + ' stays put.', down ? 100 : 93)
      }
      const circle = row.slice(0,8)
      const diatonic = ['I IV viiø iii vi ii V I','i iv ♭VII ♭III ♭VI iiø V7 i','i iv ♭VII ♭III ♭VI ii° V i'].includes(roman(circle))
      if (diatonic || four.slice(1).every((h,j) => fifth(four[j],h))) {
        const run = diatonic ? circle : four
        found('circle-progression', run, 'Follow the roots from ' + a.name + ' through ' + b.name + ' to ' + run.at(-1).name + (diatonic ? ' as they make a full circuit inside the key.' : ' as each chord points a fifth down to the next.'), diatonic ? 100 : 77)
      }
    }

    const next = loop ? raw[0] : source.sections[si + 1]?.bars[0][0]
    const last = raw.at(-1)
    if (next && last.degree === 'V' && note(last,'3') && last.pc !== next.pc && fifth(last,next)) {
      found('turnaround', raw.slice(-1), 'Listen for ' + last.name + ' at the end pulling back to ' + next.name + (loop ? ' when the loop starts again.' : ' at the next section.'), dom(last) ? 95 : 80)
    }
    if (bars.length === 12 && raw.length === 12 &&
        /^(I7 (I7|IV7) I7 I7 IV7 IV7 I7 I7 V7 (IV7|V7) I7 V7|i7 (i7|iv7) i7 i7 iv7 iv7 i7 i7 ♭VI7 V7 i7 V7)$/.test(roman(raw)))
      found('twelve-bar-blues', raw, 'Count four bars to the long stay on ' + raw[4].name + ' and listen for ' + last.name + ' sending the twelfth bar back round.', raw[1].degree === 'I' && raw[9].degree === 'IV' ? 100 : 93)
    if (loop && bars.length === 8 && (
        source.raw.aka?.includes('ground') && /^(I IV I V I IV I V I|(i|♭III) ♭VII i V ♭III ♭VII i V i)$/.test(roman(raw)) ||
        source.raw.aka?.includes('folia') && roman(raw) === 'i V i ♭VII ♭III ♭VII i V'))
      found('ground', raw, 'Sing the opening bass notes ' + raw.slice(0,4).map(h => h.low).join('–') + ' and hear the same foundation return each time the eight bars repeat.', 96)
    if (loop && bars.length === 8 && bars.slice(0,4).every(b => b.length === 2) &&
        roman(raw.slice(0,8)) === 'I vi7 ii7 V7 I vi7 ii7 V7' && /rhythm changes/i.test(source.title))
      found('rhythm-changes', raw, 'Follow the two quick trips through ' + names(raw.slice(0,4)) + ' at the opening of this A section.', 95)

    const words = bars.map(b => names(b))
    for (let width = 1; width <= 4 && width * 2 <= words.length; width++) {
      const repeated = times => words.slice(0,width*times).length === width*times &&
        words.slice(0,width*times).every((w,i) => w === words[i%width])
      const block = raw.filter(h => h.bar < width)
      if (repeated(3) && new Set(block.map(h => h.name)).size >= 2) {
        found('ostinato', raw.filter(h => h.bar < width*3), 'Listen for the repeating chord pattern ' + names(block) + ' coming round three times without changing.', width === 2 ? 96 : 82)
        break
      }
    }
    if (new Set(raw.map(h => h.name)).size <= 2 && (loop || bars.length >= 4 && flow.length >= 3)) {
      const text = flow.length === 1 ? 'the colour of ' + flow[0].name + ' on each return' : 'the movement between ' + flow[0].name + ' and ' + flow[1].name
      found('vamp', raw, 'Listen to ' + text + ' and try one short phrase over it.', loop && bars.length <= 4 ? 98 : 85)
    }
  })
}
