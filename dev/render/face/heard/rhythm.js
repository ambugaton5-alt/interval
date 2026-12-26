// Only use the written chart and its active parts. A style can name a feel,
// but cannot tell us which drums play on which subdivision of this bar.
const even = (line, step, shift=0) => line && [...line].every((v,i) => (v!=='.') === (i%step===shift))
const attacks = line => [...line].flatMap((c,i)=>c==='.'?[]:[i]).join()
const pulse = step => ['beat ','the “e” of ','the “and” of ','the “a” of '][step%4]+(1+Math.floor(step/4))
const active = (track,sec,part) => track.parts?.[part]?.on && track.parts[part].vol!==0 && !sec.mute?.[part]

export function rhythm(source,add) {
  const {raw,sections,metre,tempo,kind}=source
  const tonic={C:0,D:2,E:4,F:5,G:7,A:9,B:11}[source.tonic[0]]+
    (/[♯#]/.test(source.tonic)?1:/[♭b]/.test(source.tonic)?-1:0)
  const [units,unit]=metre.split('/').map(Number)
  const odd=units%2 && units>3
  const groups=raw.grouping
  const compound=unit===8 && (units===6 || units===12) && (!groups || groups.every(n=>n===3))
  const count=compound ? units/3 : units
  for (const [si,{raw:sec,bars}] of sections.entries()) {
    const pattern=raw.patterns?.[sec.beat]
    const drums=active(raw,sec,'drums')
    for (const [bi,bar] of bars.entries()) {
      const cue=(idea,text,rank=80,end=bi)=>add(idea,si,bi,end,text,rank)
      const first=bar[0].name, next=bars[bi+1], change=next && next[0].name!==bar.at(-1).name
      if (metre==='4/4' && bar.length===2 && first!==bar[1].name)
        cue('harmonic-rhythm',`Count two beats of ${first} and hear ${bar[1].name} arrive on beat 3.`,83)
      if (bar.length===1 && change) {
        const second=next[0].name
        if (next.length===2 && second!==next[1].name && metre==='4/4')
          cue('harmonic-rhythm',`Give ${first} four beats, then hear ${second} and ${next[1].name} share the next bar two beats apiece.`,96,bi+1)
        else if (next.length===1) {
          let start=bi
          while (start && bars[start-1].length===1 && bars[start-1][0].name===first) start--
          if (start<bi) add('harmonic-rhythm',si,start,bi+1,
            `Listen for ${first} lasting ${bi-start+1} full bars before the move to ${second}.`,79)
          else cue('harmonic-rhythm',`Count one bar of ${first} and hear the change to ${second} on the next downbeat.`,60,bi+1)
        }

        // Prefer a clean bar of a single chord and an audible change at its end.
        const rank=(kind==='song'?62:52)+(drums?6:0)+(pattern?7:0)+(tempo>=72&&tempo<=110?8:0)
        const unitName=unit===4?'quarter':'eighth'
        cue('time-signature',`Count ${units} ${unitName} notes over ${first} to hear the length of a ${metre} bar before ${second}.`,rank,bi+1)
        cue('bar',`Count ${units} ${unitName} notes on ${first} and start the next bar with ${second}.`,rank,bi+1)
        cue('downbeat',`Tap through ${first} and hear ${second} arrive on the first beat of the next bar.`,rank,bi+1)
        if (unit===4) {
          cue('beat',`Keep a steady tap through the ${count} beats of ${first} and let the next tap land on ${second}.`,rank,bi+1)
          cue('tempo',`Follow the quarter notes at ${tempo} beats per minute as ${first} gives way to ${second}.`,rank,bi+1)
        }
        if (metre==='4/4') {
          cue('four-four',`Listen for four equal beats under ${first} before ${second} lands on one.`,rank,bi+1)
          cue('metre',`Feel how the four beats on ${first} form a group and the count starts again on ${second}.`,rank-24,bi+1)
        }
        if (metre==='3/4') {
          cue('three-four',`Give ${first} one strong beat and two lighter ones before ${second}.`,rank+10,bi+1)
          cue('metre',`Follow the three quarter notes under ${first} and hear the weight return on ${second}.`,rank+8,bi+1)
        }
        if (compound) {
          cue('compound-metre',`Tap ${count} big beats over ${first} and hear three eighth notes inside each one.`,rank+6)
          cue('metre',`Group the ${units} eighth notes under ${first} into ${count} sets of three before ${second} arrives.`,rank+10,bi+1)
        }
        if (odd) {
          const grouped=groups?.reduce((total,n)=>total+n,0)===units
          cue('odd-metre',grouped
            ? `Count ${groups.join(' + ')} over ${first} and listen for ${second} on the first count of the next bar.`
            : `Count all ${units} ${unitName} notes over ${first} before the change to ${second}.`,rank+(grouped?12:0),bi+1)
        }
        if (['3/4','4/4'].includes(metre) && (drums || kind==='progression') &&
            ['jazz','jazzwaltz','shuffle'].includes(raw.style) && !raw.feel?.includes('Straight')) {
          cue('swing',`Tap the beat over ${first} and listen for the second eighth of a pair falling later than halfway.`,rank+(raw.style==='shuffle'?0:12))
          if (raw.style==='shuffle')
            cue('shuffle',`Listen for the long and short pulses under ${first}, with room for a missing middle triplet between them.`,rank+12)
        }
      }
      if (!pattern) continue
      const {steps,lanes}=pattern
      // Automatic fills can replace the end of a section. Skip that bar
      // unless the author explicitly kept its ending or it closes the song.
      const fill=bi===bars.length-1 && si<sections.length-1 && sec.fill!==false && sec.energy>=2
      const lane=(name,barIndex=bi)=>{
        const row=lanes[name]
        if (!row || row.mute || !drums || fill) return ''
        const period=row.len || pattern.bars*steps
        return Array.from({length:steps},(_,s)=>row.s[(barIndex*steps+s)%period]||'.').join('')
      }
      const hand=(part,name)=> {
        const cycle=pattern.hands?.[name]
        const row=active(raw,sec,part) && cycle?.[bi%cycle.length]
        return row?.length===steps ? row : ''
      }
      const guitar=hand('gtr',sec.parts?.gtr || raw.parts.gtr.part), bass=hand('bass','bass')
      const kick=lane('K'), snare=lane('S'), hat=lane('H')
      if (metre==='12/8' && steps===12 && kick && snare && attacks(guitar.slice(0,6))==='0,2,4'
          && attacks(kick.slice(0,6))==='0' && attacks(snare.slice(0,6))==='3')
        cue('polyrhythm','Hear three evenly spaced guitar notes across the first two big beats, marked by kick then snare.',99)
      if (metre!=='4/4' || steps!==16) continue
      for (const [line,part] of [[guitar,'guitar'],[bass,'bass'],[kick,'kick drum']]) {
        if (attacks(line)==='0,6,12')
          cue('tresillo',`Follow the ${part} on 1, the “and” of 2 and beat 4 to hear the 3 + 3 + 2 grouping.`,99)
      }
      if (guitar[6]==='U' && guitar[0]==='D')
        cue('offbeat','Listen for the guitar upstroke halfway between beats 2 and 3 after the opening downstroke.',99)
      if (kick && snare && drums) {
        const loud=attacks(snare.replace(/[go]/g,'.'))
        const back=loud==='4,12', half=loud==='8'
        const cymbal=[hat,lane('O'),lane('R'),lane('C')].some(l=>even(l,2))
        if (back) cue('backbeat','Clap with the snare on beats 2 and 4 while your foot keeps all four beats.',cymbal?94:82)
        if (half) {
          cue('half-time','Keep counting four and notice how the snare leaves one main stroke in the middle of the bar, on beat 3.',/half.time/i.test(sec.name)?99:80)
          if (/breakdown/i.test(sec.name+' '+sec.beat) && (sec.parts?.gtr||raw.parts.gtr.part)==='chug'
              && active(raw,sec,'gtr') && bar.length===1 && bar[0].q==='5' && attacks(kick).split(',').length>=3)
            cue('breakdown',`Hear the weight of the low ${first} guitar part against the busy kick and the single strong snare on 3.`,91)
        }
        if (back && cymbal && attacks(kick)==='0,6,10')
          cue('d-beat','Listen for the kick on 1 and on the “ands” of 2 and 3 under the snare on 2 and 4.',sec.beat==='dbeat'?100:85)
        if (even(kick,4) && even(snare,4,2))
          cue('skank-beat','Tap with the kick on the numbers and hear the snare answer every time on the “and”.',100)
        if (even(kick,2) && even(snare,2,1) && cymbal)
          cue('blast-beat','Hear the cymbal and kick land together and the snare fill every sixteenth between them.',100)
        if (/^[Xx]{4}....[Xx]{4}/.test(kick))
          cue('double-kick','Listen for the two bursts of four sixteenths on the kick, starting on beats 1 and 3.',88)
        if (/[xX]/.test(kick[6]) && kick[8]==='.')
          cue('syncopation','Feel the kick on the “and” of 2 and keep tapping into the gap it leaves on beat 3.',back?96:85)
        if (bi===bars.length-1 && si<sections.length-1 && /[xXog]{4}$/.test(snare) && snare.includes('.'))
          cue('fill','Hear the snare run through all four sixteenths of beat 4 to lead into the next section.',95)
        if (back && even(hat,2) && kick[0]!=='.')
          cue('groove','Follow the steady eighth notes on the hi-hat and hear how the kick on 1 and snare on 2 fit underneath.',95)
      }
      if (even(hat,4,2)) cue('offbeat','Keep tapping the numbers and listen for the hi-hat halfway between every pair of taps.',96)
      if (even(hat,2) && raw.feel.includes('Straight')) {
        cue('straight-eighths','Follow the hi-hat in equal pairs, one stroke on the beat and one halfway to the next.',97)
        cue('subdivision','Hear how the hi-hat divides each beat into two equal parts.',90)
      }
      if (even(hat,1)) {
        cue('sixteenth-note','Listen for the hi-hat playing four strokes inside each beat.',96)
        cue('subdivision','Count one, e, and, a with the hi-hat and keep the four syllables evenly spaced.',96)
      }
      if (/^(X[.x][xo][.x]|x\.o\.){4}$/.test(hat))
        cue('accent','Listen for the stronger hi-hat stroke on each beat and the lighter one on the “and”.',95)
      if (kick && bi+7<=bars.length && (sec.fill===false || bi+7<bars.length)) {
        const cells=Array.from({length:7},(_,i)=>lane('K',bi+i)).join('')
        if (/^X[^X]{6}/.test(cells) && cells.slice(0,7).repeat(16)===cells &&
            Array.from({length:7},(_,i)=>lane('R',bi+i)).every(line=>even(line,4)))
          cue('polymetre','Hear the kick accent repeat every seven sixteenths against the steady ride, taking seven bars to come back to beat 1.',100,bi+6)
      }
      const matches=root=>bar.length===1 && bar[0].q==='5' && bar[0].pc===(tonic+root+12)%12
      const duet=pattern.duet?.[bi]
      if (duet && matches(duet[0]) && active(raw,sec,'gtr') && raw.parts.gtr.duet &&
          (sec.parts?.gtr || raw.parts.gtr.part)==='power') {
        for (const [i,notes] of duet.slice(1).entries()) {
          if (notes.reduce((n,v,j)=>n+(j%2?v:0),0)!==steps) continue
          let at=0
          for (let j=0;j<notes.length;j+=2) {
            duration(cue,i?'lower guitar':'upper guitar',at,notes[j+1],notes[j]===0)
            at+=notes[j+1]
          }
        }
      }
      const score=pattern.score?.[bi]
      if (score && matches(score.root)) for (const [part,line] of [['gtr',score.g],['bass',score.b]]) {
        if (!active(raw,sec,part) || line?.length!==steps) continue
        for (const match of line.matchAll(/[^.\-]-*|\.+/g))
          duration(cue,part==='gtr'?'guitar':'bass',match.index,match[0].length,match[0][0]==='.')
      }
    }
  }
}

// Twin guitar durations and the heavy score's sustain marks give actual
// lengths. A blank in an ordinary drum lane only means no new attack.
function duration(cue,part,at,n,rest) {
  const values={1:['sixteenth-note','a sixteenth note'],2:['eighth-note','an eighth note'],
    3:['dotted-note','a dotted eighth note'],4:['quarter-note','a quarter note'],
    6:['dotted-note','a dotted quarter note'],8:['half-note','a half note']}
  const v=values[n]
  if (!v) return
  const rank=(at===0?94:at%4===0?89:72)+(part.includes('guitar')?3:0)
  const length={1:'a quarter of a beat',2:'half a beat',3:'three quarters of a beat',4:'one beat',6:'a beat and a half',8:'two beats'}[n]
  if (rest) cue('rest',`Count ${length} of silence in the ${part} starting on ${pulse(at)}.`,rank)
  else cue(v[0],`Listen for ${v[1]} in the ${part} on ${pulse(at)}, lasting ${length}.`,rank)
}
