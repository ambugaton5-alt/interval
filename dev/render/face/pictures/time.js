import { plate } from './plate.js'

// The first step opens two different paths. At the end the voices approach
// the octave by step from opposite sides. The score reads in seconds.
export function counterpoint(key = 'C') {
  const p = plate(key, 'Counterpoint')
  const parts = [['5','4','5','7','8'], ['1','2','3','2','1']]
  for (const [i,part] of parts.entries()) {
    let last
    for (const [j,degree] of part.entries()) {
      const y = .82 - (p.midi(degree) - p.midi('1')) * .052
      const q = p.note(.18 + .18 * j, y, degree, j * .8, j === 4 ? 1.25 : .77, i ? 'change' : 'home')
      if (last) p.line(last,q,i ? 'change' : 'home')
      last = q
    }
  }
  p.label(.081,.456,'High','text')
  p.label(.081,.82,'Low','text')
  p.label(.27,.13,'Contrary motion', 'title')
  return p.finish('At the first step, do the two lines move the same way?',
    'The high line comes down. The low one climbs.',
    ['Sing the high line and play the low one. Swap parts. Each has a tune of its own.',
     'Follow the last two notes of each line. They move apart by step and arrive on two ' + p.name('1') + 's, an octave apart.'])
}

// Three quarters at 90 take two seconds. Each group of three old sixteenths
// lasts half a second. Drop the old quarter and let the group become the beat.
export function metric(key = 'C') {
  const p = plate(key, 'Metric modulation'), x = t => .055 + t * .16
  p.label(.17,.116,'Low at 90 bpm','title')
  p.label(.5,.116,'Three against four','title')
  p.label(.82,.116,'High at 120 bpm','title')
  for (const t of [2,4]) p.rule(x(t)-.033,.215,x(t)-.033,.803,'quiet')
  let last
  for (let i=0;i<6;i++) {
    const t = i * 2/3
    const q = p.note(x(t),.69,'1-',t,.26,'home')
    if (i%3) p.line(last,q,'home')
    last = q
  }
  for (let i=0;i<8;i++) {
    const t = 2 + .5 * i
    const q = p.note(x(t),.34,'1',t,.22,'change')
    if (i) p.line(last,q,'change')
    last = q
  }
  p.label(.17,.34,'Count three','quiet')
  p.label(.82,.69,'Count four','quiet')
  p.label(.502,.51,'Dotted eighths','text')
  p.label(.815,.51,'Quarter notes','text')
  return p.finish('Which pulse keeps its speed as the beat changes?',
    'Keep tapping the high note. It takes over as the beat.',
    ['First count three low notes. In the same span, four high notes fit. Each high note comes three sixteenths after the last.',
     'Keep that spacing when the low notes stop. A dotted eighth at 90 becomes a quarter at 120.'])
}
