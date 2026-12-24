import {session} from '../../tools/sound_audit.mjs';
import {hammers} from '../pianist/hammer.mjs';
import {record} from '../grand/recording.mjs';
import {tines} from '../tidal/tines.mjs';
import {playBass} from '../tidal/players.mjs';
import {renderKit} from '../pressure/drums.mjs';
import {eq} from '../pressure/amp.mjs';
import {level,mix,mono} from '../dialogue/studio.mjs';
import {rate} from './clock.mjs';
import {print} from './print.mjs';
import {currents} from './currents.mjs';

const {band,tracks}=await session();
band.hydrateTracksV2({tracks});
const suite=currents(band),report=[];
const frames=suite.reduce((f,{score})=>f+score.frames,0);
const pcm=[new Float32Array(frames),new Float32Array(frames)];
let frame=0;
for(const {score,...turn} of suite) {
  const {events,drums,frames}=score,trim={};
  for(const e of events)if(!e.voice&&e.role!=='bass')e.v*=.81;
  const grand=record(score,hammers(score)).pcm.map(c=>eq(c,['hp',83,.71],['peak',305,.78,-1.3]));
  const ep=tines({...score,pedals:[]}).pcm.map((c,i)=>c.map(v=>v*(i?.92:1.08)));
  const kit=renderKit(drums,frames).map(c=>eq(c,['high',4700,.7,-2.1]));
  const mixdown=await mix([
    [level(grand,turn.voice==='piano'?-23.4:-24.1,trim,'grand'),.65],
    [level(ep,turn.voice==='ep'?-24.4:-24.1,trim,'tines'),.57],
    [level(mono(playBass(score).pcm),-26.9,trim,'bass'),.14],
    [level(kit,-28.4,trim,'drums'),.27]],trim,-20.8);
  for(const [i,c] of mixdown.entries())pcm[i].set(c,frame);
  report.push({...turn,start:frame/rate,trim});
  console.log(turn.style,frame/rate);
  frame+=frames;
}
print(pcm,3,'Three Currents',report,false);
