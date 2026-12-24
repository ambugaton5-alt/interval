// These are Interval's own written parts. No recording, tab service or
// recognition test output is used to build the reference library.
import {form} from '../living/form.mjs';
import {riff} from '../groove/score.mjs';
import {moment} from './match.mjs';

function study(id,title,style,root,bpm,meter,line){
  return moment({id,title,style,root,bpm,meter,notes:line.map(([i,n])=>({b:i/4,midi:n}))});
}
// Split Stone moves the point of arrival over a low D in 3 + 2 + 2.
// The two guitars in Low Tide alternate on this kind of hand-off.
export const studies=[
  study('stone','Split Stone','prog',50,104,3.5,[
    [0,50],[3,57],[5,50],[6,60],[8,57],[10,50],[12,53],
    [14,50],[17,57],[19,50],[20,62],[23,60],[24,57],[26,55],
    [28,50],[31,57],[33,50],[34,60],[36,57],[38,50],[40,53],
    [42,50],[44,53],[47,55],[48,57],[52,52],[54,50]]),
  study('arc','Arc Lamp','funk',52,101,4,[
    [0,52],[2,64],[3,62],[6,57],[7,59],[9,52],[12,55],[14,56],
    [16,57],[19,60],[22,59],[23,57],[26,55],[28,52]]),
  study('rain','After the Rain','jazz',53,132,3,[
    [0,65],[2,69],[5,72],[8,76],[11,74],[12,72],[16,69],[18,67],[20,64],
    [24,65],[26,67],[29,69],[32,74],[36,72],[40,67],[43,65]]),
  study('luz','Luz da Rua','bossa',53,96,4,[
    [0,57],[3,60],[6,64],[10,62],[11,60],[14,57],[16,55],[19,58],[22,62],[25,60],[28,53]]),
  study('blue','Blue Hour','soul',48,82,4,[
    [0,55],[4,62],[6,60],[7,58],[10,55],[13,53],[16,51],[18,55],[21,58],[22,60],[26,55],[28,50]]),
  study('road','County Line','rock',45,121,4,[
    [0,45],[2,52],[4,55],[6,57],[9,60],[12,57],[14,52],[16,45],[18,52],[20,55],[22,57],[24,62],[28,55]])
];
export function catalogue(){
  const loop=form(), refs=[...studies];
  for(const [bar,last,section] of [[29,48,'Weight'],[49,64,'Drift'],[65,80,'Rise'],[81,100,'Flight'],[113,132,'Fault']]){
    const notes=loop.slice(bar-1,last).flatMap(row=>row.riff.map(h=>({b:(row.bar-bar)*4+h.i/4,midi:h.n})));
    refs.push(moment({id:'water',title:'The Weight of Water',style:'prog',bar,section,notes,root:36,bpm:112,meter:4}));
  }
  const notes=Array.from({length:24},(_,i)=>riff(i+1).map(([s,n])=>({b:4*i+s/4,midi:n}))).flat();
  refs.push(moment({id:'dead',title:'Dead Stop',style:'prog',notes,root:36,bpm:108,meter:4}));
  return refs;
}
