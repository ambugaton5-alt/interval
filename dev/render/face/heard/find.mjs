import {sources,terms} from './sources.mjs'
import {harmony} from './harmony.js'
import {melody} from './melody.js'
import {form} from './form.js'
import {rhythm} from './rhythm.js'

const detectors={harmony,melody,form,rhythm}
const text=bar=>bar.map(c=>c.name)
const width=match=>match.chords.length
// Break ties in favour of undivided bars, moderate tempos and simple
// spellings. One place per source keeps a
// repeated chorus from crowding out other ways of hearing the same idea.
function clarity(hit){
  const divided=hit.chords.filter(b=>b.length>1).length
  const long=hit.chords.flat().some(c=>c.length>=6)
  return (hit.tempo>=66&&hit.tempo<=108?3:0)+(hit.metre==='4/4'?2:0)
    -Math.min(3,divided)-(long?1:0)
}
function compare(a,b){
  return b.rank-a.rank || clarity(b.hit)-clarity(a.hit) || width(a.hit)-width(b.hit) ||
    (a.hit.kind===b.hit.kind?0:a.hit.kind==='song'?-1:1) ||
    a.hit.song.localeCompare(b.hit.song,'en') || a.hit.songBar-b.hit.songBar
}
export function find(library=sources){
  const picks=new Map(Object.keys(terms).map(id=>[id,[]]))
  for(const s of library){
    const starts=[]
    const chart=[], numerals=[]
    for(const section of s.sections){
      starts.push(chart.length)
      chart.push(...section.bars.map(text))
      numerals.push(...section.bars.map(bar=>bar.map(c=>c.roman)))
    }
    for(const [topic,scan] of Object.entries(detectors)){
      scan(s,(id,si,bi,end,listen,rank=0,ei=si)=>{
        if(terms[id]?.c!==topic || !s.sections[si]?.bars[bi] || !s.sections[ei]?.bars[end] ||
          si>ei || starts[ei]+end<starts[si]+bi || !Number.isFinite(rank))
          throw Error('Invalid match '+[id,s.id,si,bi,ei,end])
        const hit={
          kind:s.kind,id:s.id,song:s.title,key:s.tonic,mode:s.mode,metre:s.metre,tempo:s.tempo,
          section:s.sections[si].name,sectionIndex:si,bar:bi+1,songBar:starts[si]+bi+1,
          endSection:s.sections[ei].name,endSectionIndex:ei,endBar:end+1,
          chords:chart.slice(starts[si]+bi,starts[ei]+end+1),
          numerals:numerals.slice(starts[si]+bi,starts[ei]+end+1),listen
        }
        picks.get(id).push({rank,hit})
      })
    }
  }
  const ideas=[],missing=[]
  for(const [topic] of Object.entries(detectors)){
    for(const [id,term] of Object.entries(terms)){
      if(term.c!==topic)continue
      const ranked=picks.get(id).sort(compare)
      const used=new Set(),entries=[]
      for(const e of ranked){
        if(used.has(e.hit.id)) continue
        used.add(e.hit.id)
        entries.push(e)
      }
      // With scarce material, a different, non-overlapping passage from
      // the same chart can demonstrate another way of hearing the idea.
      if(entries.length<3) for(const e of ranked){
        if(entries.length===3) break
        const a=e.hit
        if(entries.some(({hit:b})=>a.id===b.id && (a.listen===b.listen ||
          a.songBar<b.songBar+b.chords.length && b.songBar<a.songBar+a.chords.length))) continue
        entries.push(e)
      }
      entries.sort(compare)
      const name={id,idea:term.n,topic}
      if(entries.length) ideas.push({...name,examples:entries.map(e=>e.hit)})
      else missing.push(name)
    }
  }
  return {ideas,missing}
}
