import {Ear} from './ear.mjs';
import {Rehearsal,follows} from './session.mjs';
import {catalogue} from './book.mjs';

// The only cue is audio. No title, pitch, grid or end of phrase is
// provided to either the detector or the band. Match worklet block size.
export function follow(dry,band=new Rehearsal(catalogue())){
  const ear=new Ear(48000,{softPicks:follows(band.settings.timing)}),quiet=new Float32Array(128);
  const log=[],actions=[];
  band.clear();
  for(let i=0;i<dry.length+48000*12||band.playing?.rolling&&i/48000<band.playing.end;i+=128){
    const edges=ear.push(i<dry.length?dry.subarray(i,i+128):quiet);
    log.push(...edges);
    if(band.conductor?.harmony&&edges.some(e=>e.k==='off')){
      const t=ear.frame/ear.rate;
      for(let j=actions.length-1;j>=0&&actions[j].at+.05>=t;j--){
        const a=actions[j];
        if(a.type==='groove')a.events=a.events.filter(e=>!e.midi||a.at+e.b*60/a.bpm<t);
      }
    }
    actions.push(...band.advance(ear.frame/ear.rate,edges,ear.pending));
  }
  return {log,actions};
}
