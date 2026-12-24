// Run from the Interval root with Node. No browser, real profile or writes.
// Audits two different chord representations. A difference is not necessarily an audible error.
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {session} from '../../../tools/sound_audit.mjs';
const json=f=>JSON.parse(readFileSync(f+'.json','utf8'));
const moduleSource=(f,a,b)=>readFileSync('dev/src/page/module/'+f+'.js','utf8').split(/\r?\n/).slice(a-1,b).join('\n');
const {examples}=json('content-text'), counts={variants:0,events:0,contacts:0,mismatches:0};
for(const ex of Object.values(examples))for(const v of ex.variants){
  counts.variants++;
  const tuning=(v.setup||ex.setup).tuning;
  for(const e of v.score){
    counts.events++; if(!e.contact)continue;
    counts.contacts++;
    const {string:s,fret:f}=e.contact;
    const start=ex.instrument==='banjo' && tuning.length===5 && s===5 ? 5:0;
    if(f<start || tuning[s-1]+f-start!==e.midi)counts.mismatches++;
  }
}
console.log('Library',counts);
// Delta between beat anchors in these four specific figures. See playScore in 02-context-audio.js.
for(const [id,variant,n] of [['b13b-blues','sevenths',5],['bs01-roots','quarters',1],['b02-shave','whole',1],['b11-bass','low-g',1]]){
  const e=examples[id],v=e.variants.find(x=>x.id===variant),bpm=v.bpm||e.bpm;
  const delta=v.score[n].at-v.score[0].at;
  console.log(id,variant,{bpm,delta,scheduledMs:delta*60000/bpm,effectiveBpm:bpm/delta});
}
const {band:B,tracks,sourceHash}=await session();
console.log('Session',sourceHash);
const readChord=vm.runInNewContext(moduleSource('01-core-dom-theory',208,227)+'\n'+moduleSource('06-fretboard-place',447,561)+'\nas');
const different=[],tracksHit=new Set(),indexHit=new Set();
let total=0,bars=0,extra=0,lost=0,ordinal=0,rooms=0;
for(const t of tracks){
  const song=B.buildTrackV2Song(t);
  if(song.room!==B.prefs.room)rooms++;
  for(const sec of song.sections){
    const tokens=B.sectionTokens(sec), f=B.ivForm({roman:tokens.join(' '),mode:song.key.mode});
    bars+=tokens.length;
    const offsets=tokens.flatMap((s,j)=>s.split(',').map(()=>j));
    for(const [i,token] of f.full.entries()){
      total++;
      if(offsets[i]!==i){ordinal++;indexHit.add(t.id)}
      const chord=B.chordOf(token),reduced=readChord(f.bars[i],B.ivTonic(song.key.tonic));
      const left=B.mods.theory.chordPcs(chord,song.key), right=reduced.tones.map(x=>x.pc);
      const more=right.some(pc=>!left.includes(pc)),less=left.some(pc=>!right.includes(pc));
      if(more||less){
        extra+=Number(more);lost+=Number(less);tracksHit.add(t.id);
        different.push({track:t.id,section:sec.name,bar:offsets[i]+1,token,reader:f.bars[i],chart:left,tones:right});
      }
    }
  }
}
console.log({tracks:tracks.length,bars,total,trackDifferences:tracksHit.size,differences:different.length,extra,lost,wrongOrdinal:ordinal,wrongOrdinalTracks:indexHit.size,roomDifferencesFromDefault:rooms});
console.log(process.argv.includes('--all')?JSON.stringify(different):different.slice(0,3));

