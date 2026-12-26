// Run in Node with Face's own chord book. This is the only reading of the
// two catalogues. Keep printed names, including enharmonic bass spellings.
import {readFileSync} from 'node:fs'
import engines from '../tools/engines.cjs'
const {songs,loops,'view-chords':book}=await engines.load('songs','loops','view-chords')
const data=name=>JSON.parse(readFileSync(new URL('../../../../'+name+'.json',import.meta.url)))
export const terms=Object.fromEntries(Object.entries(data('terms').t).filter(([,v])=>
  ['harmony','melody','form','rhythm'].includes(v.c)))

function enrich(c){
  if(!c) throw Error('Unrecognised numeral')
  const v=book.read(c.symbol)
  if(!v) throw Error('Unrecognised chord '+c.symbol)
  // songs.chord's lookup symbol simplifies maj7#11 to maj7. The printed
  // extension in the chart still matters when comparing chord tones.
  const tones=v.tones.filter(n=>!n.guest)
  if(c.name.includes('maj7♯11')){
    const pc=(v.pc+6)%12
    const name=songs.chord('#IV',v.tones[0].name).name
    tones.push({pc,name,role:'♯11'})
  }
  return {...c,pc:v.pc,q:v.q.id,tones}
}
function track(raw){
  const {sections,id,title,metre,tempo}=songs.read(raw)
  return {kind:'song',id,title,metre,tempo,raw,tonic:raw.key.tonic,mode:raw.key.mode,
    sections:sections.map(({name,bars},i)=>({name,raw:raw.sections[i],bars:bars.map(b=>b.map(enrich))}))}
}
function progression(raw){
  const {id,title,tonic,scale:mode,bars,meter:metre,tempo}=loops.progression(raw)
  const cells=bars.map(b=>b.split(',').map(n=>enrich(songs.chord(n,tonic))))
  return {kind:'progression',id,title,tonic,mode,metre,tempo,raw,
    sections:[{name:'Progression',bars:cells,raw}]}
}
export const sources=[
  ...data('tracks-v2').tracks.map(track),
  ...data('band-catalogue').progressions.map(progression)
]
