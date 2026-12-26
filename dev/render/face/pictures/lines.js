import {plate} from './plate.js'

function columns(p, titles) {
  for (const [i,title] of titles.entries()) {
    p.label((i+.5)/3,.09,title,'title')
    if (i) p.rule(i/3,.08,i/3,.92,'quiet')
  }
}

export function bass(key='C') {
  const p=plate(key,'Falling bass lines')
  columns(p,['Lament bass','Line cliché','Andalusian cadence'])
  const fall=['1','b7-','b6-','5-']
  const chromatic=['1','7-','b7-','6-']
  // The chord stays above the moving bass in the middle example. On the
  // right use open triads (root, fifth, tenth) to bring out the low part.
  const harmony=[['5','b10'],['4','9'],['b3','8'],['2','7']]
  for (const [i,roots] of [fall,chromatic,fall].entries()) {
    let last
    for (const [j,root] of roots.entries()) {
      const x=(i+.17+j*.22)/3, t=3.44*i+.72*j
      const drop=p.midi('1')-p.midi(root)
      const low=p.note(x,.66+drop*.026,root,t,.68,j?'change':'home')
      if (last) p.line(last,low,'change')
      last=low
      if (i===1) {
        for (const [k,degree] of ['8','5','b3'].entries())
          p.note(x,.215+.148*k,degree,t,.68,'ink')
      }
      if (i===2) {
        for (const [k,degree] of harmony[j].entries())
          p.note(x,.22+(15-(p.midi(degree)-p.midi('1')))*.024+k*.014,degree,t,.68,'ink')
      }
      const name=i===2 ? p.name(root)+(j?'':'m') : root.replace('b','♭').replace('-','')
      p.label(x,.911,name)
    }
  }
  return p.finish('Which two bass lines would sound identical if you left out the chords?',
    'The first and third. The lament bass and the Andalusian cadence share the same four low notes.',[
      `The Andalusian chords follow that descent, ending on ${p.name('5')} major, which pulls back to ${p.name('1')} minor.`,
      `In the line cliché, keep the ${p.name('1')} minor triad above the bass and listen for the low note falling by semitones.`
    ])
}

export function pedal(key='C') {
  const p=plate(key,'Pedal point')
  const home=p.name('1'), fourth=p.name('4'), fifth=p.name('5')
  const chords=[['1','3','5'],['1','4','6'],['7-','2','5'],['1','3','5']]
  const names=[home,fourth+'/'+home,fifth+'/'+home,home]
  let last, previous
  for (const [i,triad] of chords.entries()) {
    const x=.135+i*.243, t=i*1.22
    p.label(x,.087,names[i],'title')
    const row=triad.map(degree=>
      p.note(x,.67-.05*(p.midi(degree)-p.midi('1')),degree,t,1.16))
    if (previous) row.forEach((n,j)=>p.line(previous[j],n,'quiet'))
    previous=row
    const low=p.note(x,.891,'1-',t,1.16,'home')
    if (last) p.line(last,low,'home')
    last=low
  }
  return p.finish(`Where does the low ${home} stop belonging to the chord above it?`,
    `Under ${fifth} major. Its notes are ${fifth}, ${p.name('7')} and ${p.name('2')}.`,[
      `That low ${home} is the root of ${home} major and the fifth of ${fourth} major. Under ${fifth} major it rubs against ${p.name('7')}.`,
      `The chord above returns to ${home} major and the rub disappears without your bass note moving.`
    ])
}

export function minors(key='C') {
  const p=plate(key,'Relative and parallel minor')
  const major=['1','2','3','4','5','6','7','8']
  const relative=['6-','7-',...major.slice(0,6)]
  const parallel=['1','2','b3','4','5','b6','b7','8']
  const home=p.name('1'), other=p.name('6')
  let previous
  for (const [i,degrees] of [relative,major,parallel].entries()) {
    const y=.193+i*.307
    p.label(.128,y-.047,['Relative minor','Major','Parallel minor'][i],'title')
    p.label(.128,y+.061,[other+' minor',home+' major',home+' minor'][i])
    const row=degrees.map((degree,j)=>{
      // Moving the first line two places left aligns its common pitches.
      const x=.276+(j+(i===0?0:2))*.073
      const changed=degree.startsWith('b')
      const note=p.note(x,y,degree,i*3.5+j*.377,j===7?.66:.34,
        j===0||j===7?'home':changed?'change':'tone')
      const above=previous?.[j+(i===1?2:0)]
      if (above) p.line(above,note,changed?'change':'quiet')
      return note
    })
    previous=row
  }
  return p.finish(`Which minor scale keeps all the notes of ${home} major?`,
    `${other} natural minor. The sixth note of ${home} major becomes home.`,[
      `Sing the top two rows and hold their last notes to hear the change of home.`,
      `Now keep ${home} as home and lower the third, sixth and seventh by a fret each to get ${home} natural minor.`
    ])
}

export function motif(key='C') {
  const p=plate(key,'Motif, sequence and variation')
  columns(p,['Motif','Sequence','Variation'])
  const cell=['4','6','5','4']
  const phrases=[cell,cell.map(n=>String(Number(n)+1)),[...cell.slice(0,3),'8']]
  const starts=[0,1,2,4]
  for (const [i,phrase] of phrases.entries()) {
    let last
    for (const [j,degree] of phrase.entries()) {
      const x=(i+.17+.165*starts[j])/3
      const y=.825-.073*(p.midi(degree)-p.midi('4'))
      const n=p.note(x,y,degree,2.64*i+.365*starts[j],j<2?.33:.68,
        i===2&&j===3?'change':'tone')
      if (last) p.line(last,n)
      last=n
    }
  }
  return p.finish('Which repeat could you play by sliding the whole idea up two frets?',
    'The first repeat is a sequence. Every note moves up a whole step and the rhythm stays the same.',[
      `Hum the first idea and feel it come back down to ${p.name('4')}.`,
      `The variation starts the same way, then turns up to ${p.name('8')} on the last note.`
    ])
}

export function target(key='C') {
  const p=plate(key,'Target note, approach note and enclosure')
  columns(p,['Target note','Approach note','Enclosure'])
  const target=p.name('1'), above=p.name('2'), below=p.name('7')
  // The same chord arrives on beat one. Each extra lead-in takes one eighth.
  for (const [i,lead] of [[],['7'],['9','7']].entries()) {
    const landing=(i+.5+.117*i)/3
    const t=2.66*i
    let last
    for (const [j,degree] of [...lead,'8'].entries()) {
      const x=landing-(i-j)*.078
      const y=.309-.045*(p.midi(degree)-p.midi('8'))
      const n=p.note(x,y,degree,t-.41*(i-j),j===i?1.31:.37,j===i?'aim':'tone')
      if (last) p.line(last,n)
      last=n
      p.label(x,.915,['1','&','4'][i-j],j===i?'title':'quiet')
    }
    for (const [j,degree] of ['5','3','1'].entries())
      p.note(landing,.463+.154*j,degree,t,1.31,'ink')
  }
  return p.finish(`Which two notes lead into the high ${target} from opposite sides?`,
    `${above} from above and ${below} from below. Together they enclose ${target}.`,[
      `First sing the target on beat one, then try sliding up one fret from ${below}.`,
      `Add ${above} on beat four and listen for the same arrival after a longer lead-in.`
    ])
}
