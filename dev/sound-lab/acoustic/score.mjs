import {melody,tab} from './melody.mjs';
import {steel} from './steel.mjs';
import {rhythm} from './rhythm.mjs';

const grips={
  C:'x32010',G:'320003',Am:'x02210',F:'xx3211',Fm:'xx3111',
  Am7:'x02010',Em7:'020000',Fmaj7:'xx3210','C/E':'032010',
  Dm7:'xx0211','Am/C':'x32210',Bbmaj7:'x13231',G7:'320001',
  'G/B':'x20003','C/G':'332010',Cadd9:'x32033'
};
const form=[
  ['Theme','C G Am F'],
  ['Chorus','C G Am F'],
  ['Turn','F Fm C G'],
  ['Crossing','Am7 Em7 Fmaj7 C/E Dm7 Am/C Bbmaj7 G7'],
  ['Return','C G/B Am7 Fmaj7 C/E G Am7 F'],
  ['Quiet','F Fm C/G G7'],
  ['Home','Fmaj7 Fm C/G Cadd9']
];
export function song(variant=0,pass=0){
  const sections=[],bars=[];
  let edit=0;
  for(const [section,chords] of form){
    const first=bars.length;
    for(const c of chords.split(' ')){
      const name=c==='Fm'&&variant?'F':c;
      bars.push({section,name,shape:grips[name],
        ...(c==='Fm'?{edit:edit++,alternate:'F',alternateShape:grips.F}:{})});
    }
    sections.push({first,last:bars.length,name:section});
  }
  return {bpm:76,variant,bars,sections,events:rhythm(variant,pass)};
}
export function strings({bars,variant},pass){
  const steelPart=steel(bars,pass);
  const last=new Map();
  for(const e of steelPart){
    e.art='steel';e.inst='guitar';
    if(e.stroke)e.v*=e.beat>=16&&e.beat<32||e.beat>=80&&e.beat<112?.76:.88;
    const prev=last.get(e.str);
    if(!e.loop && e.tie){
      if(!prev?.carry||prev.n!==e.n||prev.layer!==e.layer)throw Error('Broken tie '+e.id);
      prev.extend=e.duration;
    }else if(prev && e.beat-prev.beat-prev.duration<.25){
      if(e.n===prev.n)prev.repick=true;
      else prev.move=Math.abs(e.fr-prev.fr);
    }
    if(e.beat>=140)e.duration=Math.min(e.duration,143.72-e.beat);
    last.set(e.str,e);
  }
  return {events:[...steelPart,...melody(variant,pass)]};
}
export const tabs=[tab(0),tab(1)];
