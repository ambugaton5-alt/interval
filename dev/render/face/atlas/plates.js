// A second example on the same paper. Keep the studio score, fretting,
// hit areas, ink, playback and neck in the original pictures' hands.
import { plate } from '../pictures/plate.js'

export const plateWords = {
  pedal: ['drone'],
  target: ['passing-tone', 'neighbour-note', 'non-chord-tone'],
  motif: ['contour', 'steps-and-leaps'],
  form: ['bridge', 'twelve-bar-blues', 'turnaround']
}

export const listenFor = {
  drone: 'Hum the first sound and keep humming as the higher notes come in.',
  'passing-tone': 'Hear the chord, then three single notes. Compare the last note of each line.',
  'neighbour-note': 'Sing the first note of each line. Listen for it again after the next step.',
  'non-chord-tone': 'You’ll hear the same three notes after two different chords. Listen for the middle note.',
  contour: 'Draw each phrase in the air as you hear it. Follow the rises and falls.',
  'steps-and-leaps': 'Hear the same starting note three times. Follow the first move each time.',
  bridge: 'Each pair of notes stands for a section. You’ll hear two lines of four pairs each.',
  'twelve-bar-blues': 'Each pulse stands for a bar. Listen to the bass at the start of each group of four.',
  turnaround: 'Listen to two versions of the last four bars of a blues. One goes round again.'
}

export function example(term, key) {
  const p = plate(key, term)
  const n = p.name
  function finish(note, question, alternatives, answer, ...sentences) {
    const options = alternatives.map((text,i) => ({text, right:i===0}))
    const shift = note.midi % options.length
    return {...p.finish(question, answer, sentences), focus:note.id,
      options:[...options.slice(shift), ...options.slice(0,shift)]}
  }
  // The relative heights are real pitch differences. The space left after
  // each short line is also there in the sound.
  function line(degrees, x, y, dx, dy, t, dt, changed = -1) {
    let previous
    return degrees.map((degree,i) => {
      const note = p.note(x+dx*i, y-dy*(p.midi(degree)-p.midi('1')), degree,
        t+dt*i, dt*(i===degrees.length-1 ? 1.55 : .94),
        i===changed ? 'change' : degree==='1' ? 'home' : 'tone')
      if (previous) p.line(previous, note)
      previous = note
      return note
    })
  }
  if (term==='drone') {
    p.label(.5,.09,'One pluck below a moving line','title')
    const held = p.note(.1,.78,'1-',0,3.75,'home')
    p.rule(held.x,held.y,.915,held.y,'home')
    p.label(.5,.93,'Let it ring')
    line(['1','2','3','2','1'],.18,.51,.17,.062,.43,.57)
    return finish(held, 'What does the low note do as the tune climbs?',
      ['It stays put','It rises','It falls'],
      'The low '+key+' rings under all five notes. That steady sound is the drone.',
      'Hum along with the low note. When the tune reaches '+n('3')+', you supply the bottom of a major third, an octave down.',
      'Try D on a standard guitar. Leave string 4 open and play 3, 5, 7, 5, 3 on string 2.')
  }
  if (plateWords.target.includes(term)) {
    const passing = term==='passing-tone', outside = term==='non-chord-tone'
    // Sound the chord, then leave its three notes on paper while the
    // melody takes the long way or doubles back.
    const path = passing ? ['1','2','3'] : ['3','4','3']
    const compare = outside ? path : passing ? ['1','2','1'] : ['3','4','5']
    const middle = n(path[1])
    let focus
    for (const [i,steps] of [path,compare].entries()) {
      const x = .5*i, t = 2.85*i, fourth = outside && i===1
      const chord = fourth ? ['4-','1','6'] : ['1-','5-','3']
      const label = fourth ? 'Chord tone' : i ? passing ? 'Back' : 'Through' : passing ? 'Through' : outside ? 'Outside' : 'Back'
      p.label(x+.25,.09,label,'title')
      p.label(x+.25,.9,n(chord[0])+' major')
      chord.forEach((d,j)=>p.note(x+.07,.71-j*.171,d,t,.63,j ? 'ink' : 'aim'))
      const notes = line(steps,x+.178,.72,.129,.06,t+.72,.47,fourth ? -1 : 1)
      if (!i) focus=notes[1]
    }
    p.rule(.5,.07,.5,.93,'quiet')
    if (outside) return finish(focus, 'Which chord leaves '+middle+' outside the triad?',
      [key+' major',n('4')+' major','Both'],
      key+' major holds '+key+', '+n('3')+' and '+n('5')+'. The melody can still visit '+middle+'.',
      'Hear that same three-note turn after '+n('4')+' major. Now '+middle+' is the root. The chord decides which notes belong.')
    if (passing) return finish(focus, 'Which line walks through '+middle+' to a different chord tone?',
      ['First','Second','Both'],
      'The first. '+middle+' is a passing tone between '+key+' and '+n('3')+'.',
      'The second starts with the same step. It turns back to '+key+', so the very same '+middle+' is a neighbour.')
    return finish(focus, 'Which line steps away from '+n('3')+' and comes straight back?',
      ['First','Second','Both'],
      'The first. '+middle+' is an upper neighbour. One step up from '+n('3')+', one step back.',
      'In the second line the next step takes you on to '+n('5')+'. That turns '+middle+' into a passing tone.')
  }
  if (plateWords.motif.includes(term)) {
    const arch = term==='contour'
    const motifs = arch ? [['1','2','3','2','1'],['1','3','5','3','1'],['5','3','1','3','5']] :
      [['1','2','3','4'],['1','6','5','4'],['1','2','3','4']]
    let focus
    for (const [i,degrees] of motifs.entries()) {
      const left=i/3, titles=arch ? ['Arch','Wider arch','Valley'] : ['Steps','Leap and return','Steps again']
      p.label(left+1/6,.1,titles[i],'title')
      if (i) p.rule(left,.07,left,.93,'quiet')
      const notes=line(degrees,left+.044,.82,.246/(degrees.length-1),arch ? .072 : .06,2.49*i,.37,
        i===1 ? arch ? 2 : 1 : -1)
      if (i===1) focus=notes[arch?2:1]
    }
    if (arch) return finish(focus, 'Which two phrases trace the same shape?',
      ['1 and 2','1 and 3','2 and 3'],
      'The first two climb twice and fall twice. Trace that arch with a finger as you listen.',
      'The second climbs as high as '+n('5')+' instead of '+n('3')+'. The distances change while the contour stays the same.')
    return finish(focus, 'Which phrase skips scale notes on its first move?',
      ['Second','First','Third'],
      'The second leaps from '+key+' to '+n('6')+', then walks back down to '+n('4')+'.',
      'All three start and end alike. Sing the first line slowly. Each move takes you to the next note in the scale.')
  }
  if (term==='bridge') {
    let focus
    for (const [i,sequence] of ['AAAA','AABA'].entries()) {
      const y=.39+.48*i
      p.label(.1,y-.08,i?'AABA':'AAAA','title')
      for (const [j,part] of [...sequence].entries()) {
        const x=.26+.195*j, b=part==='B'
        p.label(x+.04,y-.285,b?'B · Bridge':'A')
        const notes=line(b?['5','2']:['1','3'],x,y,.08,.023,4.55*i+1.02*j,.33,b?0:-1)
        if (b) focus=notes[0]
      }
    }
    p.rule(.045,.5,.955,.5,'quiet')
    return finish(focus,'In the second line, which section breaks the pattern?',
      ['Third','Second','Fourth'],
      'The third section is the bridge. The rising '+key+'–'+n('3')+' gives way to a falling '+n('5')+'–'+n('2')+'.',
      'A pair of notes stands for a whole section. Compare the two endings. How does the last A feel after the detour through B?')
  }
  // One pulse stands for a bar. Strike root, seventh and third together
  // at each change. Only the root repeats while the same chord continues.
  const shells = {I:['1-','b7-','3'], IV:['4-','b3','6'], V:['5-','4','7']}
  const blues = term==='twelve-bar-blues'
  const rows = blues ? [['I','I','I','I'],['IV','IV','I','I'],['V','IV','I','V']] :
    [['V','IV','I','I'],['V','IV','I','V','I']]
  let focus, t=0, prev
  for (const [i,row] of rows.entries()) {
    const y=(i+.5)/rows.length
    if (i) p.rule(.035,i/rows.length,.965,i/rows.length,'quiet')
    if (!blues) p.label(.08,y,i?'Return':'Stop','title')
    for (const [j,symbol] of row.entries()) {
      const x=blues ? .13+.246*j : .226+.164*j
      const [root,seventh,third]=shells[symbol]
      const number = blues ? i*4+j+1 : j===4 ? 1 : j+9
      const chord = n(root)+'7'
      p.label(x,y-(blues ? .093 : .152),number+' · '+chord,'title')
      const bass=p.note(x,y+.082,root,t,.71,'aim')
      if (symbol!==prev) {
        p.note(x-.052,y+.027,seventh,t,.71,'tone')
        p.note(x+.052,y+.027,third,t,.71,'tone')
      }
      if (blues ? number===9 : i===1 && number===12) focus=bass
      prev=symbol
      t+=.76
    }
    if (!blues) { prev=null; t+=.72 }
  }
  if (blues) return finish(focus,'Which four-bar line starts on the V chord?',
    ['Third','First','Second'],
    'Bar 9 starts the last line on '+n('5')+'7. The three lines start on I, IV and V in turn.',
    'Each pulse stands for a bar. You hear the third and seventh when the chord changes, then just the root until the next change.',
    'Follow '+n('5')+'7 to '+n('4')+'7 and home to '+key+'7. One last '+n('5')+'7 sends you round again.')
  return finish(focus,'Which ending sends you back to bar one?',
    ['Second','First'],
    'The second puts '+n('5')+'7 in bar 12. Hear it pull towards '+key+'7 when bar one comes round again.',
    'Each pulse stands for one bar of blues. The first version stays home for two bars. The second spends that last bar setting up another chorus. That’s a turnaround.')
}
