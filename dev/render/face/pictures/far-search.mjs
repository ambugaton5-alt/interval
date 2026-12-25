// node dev/render/face/pictures/far-search.mjs [--all]
// Evidence in the written charts, without an arranger or an audio render.
// Bars are one-based across the source, in reading order. No invented loop seam.
import {pathToFileURL} from 'node:url'
import {sources} from '../heard/sources.mjs'

const mod = n => (n % 12 + 12) % 12
const pc = name => mod({C:0,D:2,E:4,F:5,G:7,A:9,B:11}[name[0]] +
  (/[♭b]/.test(name) ? -1 : /[♯#]/.test(name) ? 1 : 0))
const tones = c => c.tones.map(t => t.pc).concat(c.bass ? pc(c.bass) : [])
const has = (notes,root,intervals) => intervals.every(n => notes.has(mod(root+n)))

function mediants(a,b) {
  if (a.bass || b.bass || !['','m'].includes(a.q) || a.q !== b.q) return false
  const letter = c => 'CDEFGAB'.indexOf(c.name[0])
  return [2,5].includes(Math.abs(letter(a)-letter(b))) &&
    [3,4,8,9].includes(mod(a.pc-b.pc)) &&
    tones(a).filter(n => tones(b).includes(n)).length === 1
}

// A single applied dominant is too weak. Look for successive ii–V–I
// cadences in different keys, each with two complete bars on its tonic.
function cadence([ii,v,i,hold]) {
  if (!hold || ![ii,v,i,hold].every(b => b.length === 1 && !b[0].bass)) return
  const [a,b,c,d] = [ii[0],v[0],i[0],hold[0]]
  if (mod(a.pc-c.pc)!==2 || mod(b.pc-c.pc)!==7 || !['7','9','13','7b9'].includes(b.q) ||
      c.name!==d.name) return
  if ((['m7','m9'].includes(a.q) && ['','maj7','maj9'].includes(c.q)) ||
      (a.q==='m7b5' && ['m','m7','m9'].includes(c.q))) return c.pc
}

function centres(s,bars,add) {
  for (let i=0;i+8<=bars.length;i++) {
    const a=cadence(bars.slice(i,i+4)), b=cadence(bars.slice(i+4,i+8))
    if (a!==undefined && b!==undefined && a!==b) add('cadences',i,i+7)
  }
  if (s.mode!=='dorian') return
  // A modal shift needs no V. Check a complete out-and-back, not just
  // one m7 passing by a semitone.
  const runs=[]
  for (const [i,bar] of bars.entries()) {
    const c=bar[0], root=bar.length===1 && c.q==='m7' && !c.bass ? c.pc : -1
    if (runs.at(-1)?.root===root) runs.at(-1).end=i
    else runs.push({start:i,end:i,root})
  }
  for (let i=2;i<runs.length;i++) {
    const [a,b,c]=runs.slice(i-2,i+1)
    if ([a,b,c].every(r=>r.root>=0 && r.end-r.start>=3) &&
        a.root===pc(s.tonic) && a.root===c.root && [1,11].includes(mod(b.root-a.root)))
      add('modalShift',b.start,c.start)
  }
}

// Never call an unordered set a performed voicing. Test whether every
// pitch class fits one fourth stack, or a major/minor triad can sit
// above a separate dominant third and flat seventh.
function voicings(c,bar,add) {
  const notes=new Set(tones(c))
  for (const root of notes) {
    if (notes.size>=3 && (!c.bass || pc(c.bass)===root) &&
        has(notes,root,Array.from({length:notes.size},(_,i)=>5*i))) {
      add('fourthsPossible',bar)
      break
    }
  }
  if (!has(notes,c.pc,[4,10])) return
  notes.delete(mod(c.pc+4))
  notes.delete(mod(c.pc+10))
  // A 7♯9 only works by respelling the sharp ninth as a minor third
  // over the very same root. Separate this from e.g. II over a V shell.
  const fits = root => has(notes,root,[4,7]) || has(notes,root,[3,7])
  if ([...notes].some(root=>root!==c.pc && fits(root))) add('upperPossible',bar)
  else if (notes.has(c.pc) && fits(c.pc)) add('sameRoot',bar)
}

// Minimal complete windows of whole bars. No foreign pitch, including
// a written slash bass. A collection does not establish a scale run.
function collections(bars,add) {
  const sets=bars.map(b=>new Set(b.flatMap(tones)))
  for (let i=0;i<sets.length;i++) {
    const all=new Set()
    for (let j=i;j<sets.length;j++) {
      for (const n of sets[j]) all.add(n)
      if (all.size>8) break
      if (all.size!==6 && all.size!==8) continue
      const steps=all.size===6 ? [0,2,4,6,8,10] : [0,1,3,4,6,7,9,10]
      if (![...all].some(root=>has(all,root,steps))) continue
      const tail=new Set(sets.slice(i+1,j+1).flatMap(row=>[...row]))
      if (tail.size<all.size) add(all.size===6 ? 'whole' : 'diminished',i,j)
      break
    }
  }
}

// Only duet supplies two pitched lines with their own durations. The
// score.g and score.b lanes are grip/articulation and bass-root triggers.
// Follow the catalogue eligibility checks in page/band/03-arranger.js.
function line(part) {
  if (!Array.isArray(part) || part.length%2) return []
  const notes=[]
  let t=0
  for (let i=0;i<part.length;i+=2) {
    const pitch=part[i], d=part[i+1]
    if (!Number.isInteger(d) || d<1 || !Number.isInteger(pitch) ||
        (pitch!==0 && (pitch<48 || pitch>80))) return []
    if (pitch) notes.push({pitch,start:t,end:t+d})
    t+=d
  }
  return t===16 ? notes : []
}
const movesAgainstHold = (a,b) => a.some((n,i)=>i && a[i-1].end===n.start &&
  a[i-1].pitch!==n.pitch && b.some(h=>h.start<n.start && n.start<h.end))

function duet(s,section,first,add,counts) {
  const part=s.raw.parts?.gtr, sec=section.raw, pattern=s.raw.patterns?.[sec.beat]
  if (!pattern?.duet || !part?.duet || !part.on || !part.vol || sec.mute?.gtr ||
      sec.riff || pattern.steps!==16 || s.metre!=='4/4' || s.mode!=='minor' ||
      part.voice!=='heavy' || (sec.parts?.gtr || part.part)!=='power' ||
      s.raw.style!=='nwobhm' || s.raw.strum || part.strum || pattern.score ||
      ['twin-upper','twin-lower','twin-rhythm','own-guitar'].includes(s.raw.playerRole?.default)) return
  for (const [i,bar] of section.bars.entries()) {
    const d=pattern.duet[i]
    if (!d || bar.length!==1 || bar[0].q!=='5' || mod(pc(s.tonic)+d[0])!==bar[0].pc) continue
    const a=line(d[1]), b=line(d[2])
    if (!a.length || !b.length) continue
    counts.duetBars++
    if (movesAgainstHold(a,b) && movesAgainstHold(b,a)) add('counterpoint',first+i)
  }
}

// Flag a new per-section tempo, beat equivalence or ordered voicing field
// for inspection instead of silently reusing today's negative finding.
function checkSchema(value,top=true) {
  if (!value || typeof value!=='object') return
  for (const [k,v] of Object.entries(value)) {
    if (top && ['tempo','tempoRange','metre','meter'].includes(k)) continue
    if (/tempo|bpm|metre|meter|beatUnit|metric|pulseRatio|voicing|midis|shell/i.test(k))
      throw Error('Inspect chart field '+k)
    checkSchema(v,false)
  }
}

export function search(library=sources) {
  const counts={song:0,progression:0,bars:0,chords:0,duetBars:0}
  const hits={cadences:[],modalShift:[],mediants:[],fourthsPossible:[],
    diminished:[],whole:[],upperPossible:[],sameRoot:[],counterpoint:[]}
  for (const s of library) {
    checkSchema(s.raw)
    const add=(type,i,j=i)=>hits[type].push({id:s.id,from:i+1,to:j+1})
    const bars=s.sections.flatMap(section=>section.bars)
    counts[s.kind]++
    counts.bars+=bars.length
    centres(s,bars,add)
    collections(bars,add)
    let first=0,prev
    for (const section of s.sections) {
      duet(s,section,first,add,counts)
      for (const [i,bar] of section.bars.entries()) {
        for (const c of bar) {
          counts.chords++
          voicings(c,first+i,add)
          if (prev && mediants(prev.c,c)) add('mediants',prev.bar,first+i)
          prev={c,bar:first+i}
        }
      }
      first+=section.bars.length
    }
  }
  return {counts,hits}
}
if (process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href) {
  const {counts,hits}=search()
  console.log(counts)
  for (const [key,rows] of Object.entries(hits)) {
    console.log(key,rows.length,'in',new Set(rows.map(r=>r.id)).size,'sources')
    if (process.argv.includes('--all')) for (const r of rows)
      console.log(' ',r.id,r.from===r.to ? r.from : r.from+'–'+r.to)
  }
  console.log('No written beat handoff or ordered voicing. Scale matches are collections only.')
}
