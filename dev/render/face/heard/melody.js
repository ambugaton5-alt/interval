// Evidence in a chart can be a named passage, a written bass or a scored
// line. A suggested solo, a style name or an empty lead part proves no notes.
const pc=name=>({C:0,D:2,E:4,F:5,G:7,A:9,B:11}[name[0]]+
  (/[♯#]/.test(name)?1:/[♭b]/.test(name)?-1:0)+12)%12
const root=c=>c.name.match(/^[A-G][♭♯]?/)[0]
const low=c=>c.bass?.replace('b','♭').replace('#','♯')||root(c)
const tone=(c,m)=>c.tones.some(n=>n.pc===m%12)
const step=n=>Math.abs(n)>0&&Math.abs(n)<=2
const number=['one','two','three','four']
const sign=n=>n>0?'up':'down'

// Durations are in sixteenths. The notes of the two parts are independent.
// Compare only the written figures, never pitches inferred from a genre.
function readLine(part,bar,shift){
  let offset=0
  const notes=[]
  for(let j=0;j<part.length;j+=2){
    const d=part[j+1], pitch=part[j]
    if(!Number.isInteger(pitch)||!Number.isInteger(d)||d<=0) return []
    if(pitch) notes.push({m:pitch+shift,start:offset+16*bar,d,bar})
    offset+=d
  }
  return offset===16?notes:[]
}
const touches=(a,b)=>a.start+a.d===b.start
function scored(source,sec,index,pattern,add){
  const g=source.raw.parts?.gtr
  if(!pattern?.duet || !g?.duet || !g.on || sec.raw.mute?.gtr ||
     pattern.steps!==16 || source.mode!=='minor' || source.raw.style!=='nwobhm' ||
     g.voice!=='heavy' || (sec.raw.parts?.gtr||g.part)!=='power') return
  const tonic=pc(source.tonic),shift=(tonic-4+18)%12-6
  const lines=[[],[]]
  for(const [bar,cell] of sec.bars.entries()){
    const duo=pattern.duet[bar]
    if(!duo || cell.length!==1 || cell[0].q!=='5' || (tonic+duo[0])%12!==cell[0].pc) continue
    const upper=readLine(duo[1],bar,shift),lower=readLine(duo[2],bar,shift)
    if(!upper.length||!lower.length) continue
    lines[0].push(...upper)
    lines[1].push(...lower)
    const joins=upper.map(a=>[a,lower.find(b=>a.start===b.start)]).filter(([,b])=>b)
    const parallel=joins.filter(([a,b])=>[3,4,8,9].includes(Math.abs(a.m-b.m)%12))
    if(parallel.some(([a,b],j)=>j&&touches(parallel[j-1][0],a)&&touches(parallel[j-1][1],b)&&
       Math.sign(a.m-parallel[j-1][0].m)===Math.sign(b.m-parallel[j-1][1].m)&&a.m!==parallel[j-1][0].m))
      add('harmonising',index,bar,bar,'Listen for both guitars changing pitch together, keeping a third or a sixth between their lines.',95)
    if(lower[0].start>upper[0].start && upper[1] && lower[1] &&
       upper[1].m>upper[0].m && lower[1].m<lower[0].m)
      add('call-and-response',index,bar,bar,'The higher guitar climbs first and the lower guitar answers with a fall before the first line has finished.',100)
    if(upper.some(a=>a.d>=4&&lower.some(b=>b.start>a.start&&b.start<a.start+a.d)))
      add('counter-melody',index,bar,bar,'Follow the lower guitar as it moves while the upper guitar holds a note.',bar===0?100:90)
  }
  for(const [i,line] of lines.entries()){
    const part=i?'lower':'upper',voice='the '+part+' guitar'
    for(const [j,a] of line.entries()){
      const b=line[j+1],c=line[j+2],d=line[j+3],chord=sec.bars[a.bar][0]
      if(!b || !touches(a,b)) continue
      const delta=b.m-a.m, next=sec.bars[b.bar][0]
      if(step(delta)&&tone(next,b.m)&&b.start%4===0 && !tone(chord,a.m)){
        const name=next.tones.find(n=>n.pc===b.m%12).name
        const strength=(a.bar!==b.bar?96:85)+(Math.abs(delta)===1?2:0)+(next.pc===tonic?2:0)
        add('target-note',index,a.bar,b.bar,'Follow '+voice+' into '+name+' on beat '+number[b.start%16/4]+', where it lands inside '+next.name+'.',strength)
        add('approach-note',index,a.bar,b.bar,'Listen to '+voice+' move '+sign(delta)+' by '+(Math.abs(delta)===1?'a semitone':'a whole step')+' into '+name+' over '+next.name+'.',strength)
      }
      if(!c||!touches(b,c)) continue
      const move=c.m-b.m
      if(a.bar===c.bar){
        if(step(delta)&&step(move)&&tone(chord,a.m)&&!tone(chord,b.m)&&tone(chord,c.m)){
          if(delta*move>0&&b.start%4!==0)
            add('passing-tone',index,a.bar,c.bar,'Hear '+voice+' slip through a note outside '+chord.name+' between two chord tones on the same climb or descent.',96)
          if(a.m===c.m)
            add('neighbour-note',index,a.bar,c.bar,'Listen to '+voice+' step '+sign(delta)+' from a chord tone and turn straight back to it.',98)
          add('non-chord-tone',index,a.bar,c.bar,'Listen to '+voice+' leave the notes of '+chord.name+' for one step and come back into the chord.',97)
        }
        if(step(delta)&&Math.abs(move)>2)
          add('steps-and-leaps',index,a.bar,c.bar,'Follow a small step in '+voice+' and the wider jump that comes straight after it.',94)
        if(delta*move<0)
          add('contour',index,a.bar,c.bar,'Trace '+voice+' with a finger as it turns from '+(delta>0?'rising to falling':'falling to rising')+'.',90)
        if(d&&touches(c,d)&&d.bar===a.bar&&new Set([a.m,b.m,c.m,d.m]).size>=3){
          add('melody',index,a.bar,a.bar,'Sing along with '+voice+' over '+chord.name+' and let the other guitar fade into the background.',100-i)
          if(d.start+d.d<16*(a.bar+1)&&(!line[j+4]||!touches(d,line[j+4])))
            add('phrase',index,a.bar,a.bar,'Listen for the space '+voice+' leaves at the end of its line before the bar turns.',95)
        }
      }
      if((a.m-c.m)*(b.m-c.m)<0 && step(a.m-c.m)&&step(b.m-c.m)&&c.start%4===0&&tone(sec.bars[c.bar][0],c.m))
        add('enclosure',index,a.bar,c.bar,'Follow '+voice+' to '+sec.bars[c.bar][0].tones.find(n=>n.pc===c.m%12).name+' on beat '+number[c.start%16/4]+' by way of the notes on either side of it.',c.m%12===tonic?100:95)
      const group=line.slice(j,j+6)
      if(group.length===6 && group.every((n,k)=>!k||touches(group[k-1],n)) &&
         delta&&move&&d.m!==a.m&&group.slice(3).every((n,k)=>n.m-group[k].m===d.m-a.m&&n.d===group[k].d))
        add('sequence',index,a.bar,group[5].bar,'Listen for the same three-note shape repeated '+(d.m>a.m?'higher':'lower')+' by '+voice+'.',97)
    }
  }
}

function bassLine(source,sec,i,add){
  if(sec.raw.mute?.bass||source.raw.parts?.bass?.on===false) return
  for(let j=0;j+2<sec.bars.length;j++){
    const cells=sec.bars.slice(j,j+3)
    if(!cells.every(b=>b.length===1)) continue
    const chords=cells.flat(),[a,b,c]=chords.map(low)
    if(!chords[1].bass) continue
    const delta=(x,y)=>(pc(y)-pc(x)+18)%12-6
    const first=delta(a,b),last=delta(b,c)
    if(step(first)&&step(last)&&first*last>0 && chords[0].pc!==chords[1].pc){
      const rank=/bass|walk/i.test(source.title)?96:83
      add('contour',i,j,j+2,'Hear the bass '+(last>0?'rise':'fall')+' in two steps even as the chord roots take a different route.',rank)
      if(chords[2].pc===pc(c))
        add('approach-note',i,j+1,j+2,'The bass under '+chords[1].name+' leads '+sign(last)+' by '+(Math.abs(last)===1?'a semitone':'a whole step')+' to the root of '+chords[2].name+'.',rank)
    }
    if(!tone(chords[1],pc(b))&&a===b&&b===c&&tone(chords[0],pc(a))&&tone(chords[2],pc(c)))
      add('non-chord-tone',i,j,j+2,'The bass stays on '+b+' as the middle chord leaves it out and the next chord takes it back in.',83)
  }
}

export function melody(source,add){
  for(const [i,sec] of source.sections.entries()){
    bassLine(source,sec,i,add)
    if(source.kind!=='song') continue
    const pattern=source.raw.patterns?.[sec.raw.beat]
    scored(source,sec,i,pattern,add)
    const {bars,name}=sec
    const last=Math.min(bars.length-1,3)
    const opening=bars.slice(0,last+1).map(b=>b.map(c=>c.symbol).join(',')).join(' ')
    const repeats=source.sections.some((t,k)=>k>i&&t.bars.slice(0,last+1).map(b=>b.map(c=>c.symbol).join(',')).join(' ')===opening)
    if(/\briff\b/i.test(name) && !sec.raw.mute?.gtr && repeats)
      add('riff',i,0,last,'Pick out the riff over '+bars[0][0].name+' and listen for the same opening changes later in the song.',/alone/i.test(name)?100:87)
    if(/\bmotif\b/i.test(name) && !sec.raw.mute?.gtr && source.raw.parts?.gtr?.on)
      add('motif',i,0,Math.min(last,1),'Follow the opening guitar figure over '+bars[0][0].name+' and listen for the part of its shape that comes back.',sec.raw.mute?.drums?96:80)
    if(/\bhook\b/i.test(name)&&/hook/i.test(source.raw.subtitle)&&bars.length>=8&&
        bars.slice(0,3).every((b,j)=>b.map(c=>c.name).join()===bars[j+4].map(c=>c.name).join()) &&
        bars[3][0].name!==bars[7][0].name)
      add('hook',i,0,7,'Listen for the first three chords of the chorus coming round again with a different ending.',86)
    if(i&&/^(?:bass |piano )?(?:answer|reply)$/i.test(name)){
      const before=source.sections[i-1]
      const lastBar=before.bars.length-1
      add('call-and-response',i-1,lastBar,Math.min(1,last),'Listen across the change of section for the reply that begins over '+bars[0][0].name+'.',/bass|piano/i.test(name)?86:74,i)
    }
    // A rhythmically exact return of the guitar figure with one altered
    // attack. Compare the authored part, never a player invitation.
    if(pattern?.score && !sec.raw.mute?.gtr && source.raw.parts.gtr.on){
      for(const [j,a] of pattern.score.entries()){
        const b=pattern.score[j+2]
        if(!b||j+2>=bars.length||a.root!==b.root||a.g.length!==b.g.length) continue
        if(![j,j+2].every(k=>bars[k].length===1 && bars[k][0].q==='5' &&
          bars[k][0].pc===(pc(source.tonic)+a.root)%12)) continue
        const edits=[...a.g].filter((ch,k)=>ch!==b.g[k]).length
        if(edits===1 && [...a.g].some((ch,k)=>k>=a.g.length/2&&ch!==b.g[k]&&/\d/.test(ch)&&/\d/.test(b.g[k])))
          add('variation',i,j,j+2,'Listen to the guitar in the second half of the bar and hear how one note changes when the figure returns two bars later.',92)
      }
    }
  }
}
