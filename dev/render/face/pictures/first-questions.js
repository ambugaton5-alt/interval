// Ask about the sound first. A number is the order in which an example plays.
// On opening the paper, lift one note at the moment the ear can hear why.
const focus = {
  cadences: 30,  // the top note at the deceptive ending
  secondary: 7, borrowed: 4, tritone: 4, guides: 4,
  bass: 26,      // the low sixth in the Andalusian descent
  pedal: 11,     // the bass under V
  minors: 7, motif: 4, target: 9, form: 6, overtones: 1
}

export function answerId(id,p) {
  return p.pieces[focus[id]].id
}

export function question(id,p) {
  const name = i => p.pieces[i].name
  switch (id) {
    case 'cadences': return 'In which two endings does the top note rise a fret?'
    case 'secondary': return p.question
    case 'borrowed': return 'Which note in '+name(3)+'m came down a fret from '+name(0)+' major?'
    case 'tritone': return 'From '+name(0)+'7 to '+name(3)+'7, which upper notes stay put?'
    case 'guides': return 'Which guide tone moves at the first change?'
    case 'bass': return 'Which two examples have the same bass line?'
    case 'pedal': return 'Which chord above the bass has no '+name(3)+'?'
    case 'minors': return p.question
    case 'motif': return 'Which repeat takes every note up two frets?'
    case 'target': return 'Which notes lead to the last high '+name(0)+', in order?'
    case 'form': return 'What form do the first four pairs of notes suggest?'
    case 'overtones': return 'Which pair of notes sounds smoother?'
  }
}

export function choices(id,p) {
  const q = p.pieces[answerId(id,p)], name = i => p.pieces[i].name
  function options(...texts) {
    const list = texts.map((text,i) => ({text,right:i===0}))
    // These two choices name moments in time. Keep them in playing order.
    if (id==='motif' || id==='overtones') return list
    const n = (q.midi+q.id)%list.length
    return [...list.slice(n),...list.slice(0,n)]
  }
  switch (id) {
    case 'cadences': return options('1 and 4','1 and 3','2 and 4')
    case 'secondary': return options(q.name,name(5),name(6))
    case 'borrowed': return options(q.name,name(3),name(5))
    case 'tritone': return options('Both','Top only','Middle only')
    case 'guides': return options('Lower','Higher','Both')
    case 'bass': return options('1 and 3','1 and 2','2 and 3')
    case 'pedal': return options(name(10)+' major',name(0)+' major',name(5)+' major')
    case 'minors': return options(q.name+' minor',name(16)+' minor')
    case 'motif': return options('First repeat','Second repeat')
    case 'target': return options(q.name+' then '+name(10),name(10)+' then '+q.name)
    case 'form': return options('AABA','AABB','ABAB')
    case 'overtones': return options('First pair','Second pair')
  }
}
