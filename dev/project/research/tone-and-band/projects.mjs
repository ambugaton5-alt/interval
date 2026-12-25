// Stagger each DI on its own part's track so both performances share one FX instance.
import {SR,SLOT,pieces} from './audio.mjs';
const item=(file,at,len)=>`    <ITEM
      POSITION ${at}
      LENGTH ${len}
      LOOP 0
      FADEIN 1 0 0 1 0 0
      FADEOUT 1 0 0 1 0 0
      NAME "${file}"
      <SOURCE WAVE
        FILE "${file}.wav"
      >
    >`;
const project=(tracks,len)=>`<REAPER_PROJECT 0.1 "7.0" 0
  SAMPLERATE 48000 1 0
  TEMPO 90 4 4
  PANLAW 1
  SELECTION 0 ${len}
  SELECTION2 0 ${len}
${tracks.map(([name,items])=>`  <TRACK
    NAME "${name}"
    VOLPAN 1 0 -1 -1 1
    PANLAW 1
    NCHAN 2
${items.join('\n')}
  >`).join('\n')}
>
`;
export function comparisons(sources=['A','C']) {
  return project(pieces.map((p,i)=>[
    ['01  Rhythm','02  Breakup','03  Lead'][i],
    sources.map((s,j)=>item(p+'-'+s+'-dry',(i*sources.length+j)*SLOT/SR,SLOT/SR))
  ]),3*sources.length*SLOT/SR);
}
export const hand=project([['Touch',[item('touch-dry',0,14.4)]]],14.4);
