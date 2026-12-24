// Keep the exact Session 09 band, room and master. Compare all new
// non-keyboard attacks to that score before replacing the piano take.
import assert from 'node:assert/strict';
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs';
import {session} from '../../tools/sound_audit.mjs';
import {makeChart} from '../brain/return-chart.mjs';
import {playBass,instrument} from '../tidal/players.mjs';
import {renderKit} from '../pressure/drums.mjs';
import {clean} from '../connected/studio.mjs';
import {eq} from '../pressure/amp.mjs';
import {level,mix,mono,pan,save} from '../dialogue/studio.mjs';
import {rate,lu,db} from '../pressure/common.mjs';
import {frame} from '../connected/hand.mjs';
import {record} from './recording.mjs';

const dest='dev/sound-lab/out/grand/';
mkdirSync(dest,{recursive:true});
const old=JSON.parse(readFileSync('dev/sound-lab/out/brain/print.json'));
const {band,tracks}=await session();
band.hydrateTracksV2({tracks});
const song=makeChart(band),{tempo}=song;
const a=band.mods.arranger.arrange(song,{ensemble:{memory:true},ending:true});
const frames=frame(a.length+.5);
const events=old.events.filter(e=>e.role!=='piano');
const {drums}=old;
assert.deepEqual(Array.from(a.events.filter(e=>e.inst==='drums'),e=>({
  lane:({X:'S',C:'C0'})[e.p]??e.p,frame:frame(e.t),v:e.v*(e.p==='X'?.45:1)
})),drums);
assert.deepEqual(Array.from(a.events.filter(e=>e.inst!=='keys'&&['on','pluck'].includes(e.k)),
  e=>[e.inst,frame(e.t),e.n,e.v,e.s]),events.map(e=>[e.role==='rhythm'?'gtr':'bass',e.frame,e.n,e.v,e.s]));
const keys=a.events.filter(e=>e.inst==='keys');
for(const [i,e] of keys.entries()){
  if(e.k!=='on')continue;
  const release=keys.find(x=>x.k==='off'&&x.n===e.n&&x.t0===e.t);
  events.push({id:'keys'+i,role:'piano',n:e.n,v:e.v,frame:frame(e.t),endFrame:frame(release.t)});
}
events.sort((x,y)=>x.frame-y.frame);
const changes=[...a.marks.map(m=>m.t),a.barSec*a.bars];
const pedals=changes.map((time,i)=>{
  const end=changes[i+1]??a.length;
  const nextKick=drums.find(d=>d.lane==='K'&&d.frame>frame(time+2*a.secPerBeat-.035)&&d.frame<frame(end));
  const lift=Math.min(end-.082,nextKick?nextKick.frame/rate-.04:end);
  return {id:'pedal'+i,frame:frame(time+.069),endFrame:frame(lift)};
});
const score={events,drums,pedals,frames,tempo,rate};
const {pcm:grand,log,zones}=record(score);
const piano=grand.map((ch,c)=>eq(ch.map((x,i)=>.76*x+.24*grand[1-c][i]),
  ['hp',58,.72],['peak',335,.9,-1.3],['high',4200,.74,-1]));
const trim={...old.trim};
delete trim.grand;
const bass=playBass(score).pcm;
const rhythm=eq(await clean(instrument(score,'rhythm').di),['hp',129,.73],['lp',5200,.72]);
const kit=renderKit(drums,frames).map(ch=>eq(ch,['high',5200,.75,-2.2]));
const bed=[[level(kit,0,trim,'kit'),.28],[level(mono(bass),0,trim,'bass'),.11],
  [level(pan(rhythm,-.31,[.5,.75],tempo),0,trim,'guitar'),.41]];
let pcm;
const target=old.result.master.integratedLUFS;
for(let i=0;i<4;i++){
  pcm=await mix([...bed,[level(piano,-22.4,trim,'grand'),.68]],trim);
  const delta=target-lu(pcm);
  if(Math.abs(delta)<.075||i===3)break;
  trim.grand*=db(delta*1.7);
}
assert.ok(Math.abs(lu(pcm)-target)<.2);
const result=save(dest+'Half Light',song.title,pcm);
writeFileSync(dest+'print.json',JSON.stringify({hash:a.hash,events,drums,pedals,log,zones,trim,result},null,2));
