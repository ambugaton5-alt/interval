import assert from 'node:assert/strict';
import {bank,read} from '../pressure/pickup.mjs';
import {eq,filter} from '../pressure/amp.mjs';
import {frame,frames,slotOf,step,rate} from './clock.mjs';

// The pocket is behind the hands until the pickup into the last eight.
// Lengths leave room for the left hand to come off the previous note.
export function bassScore(){
  const notes=[];
  function bar(number,...line){
    for(const [i,n,d,v,ms=7] of line){
      const slot=slotOf(number,i);
      notes.push({bar:number,slot,start:frame(slot,ms),n,v,length:Math.round(d*step*rate)});
    }
  }
  bar(5,[0,31,9.14,.65],[10,38,3.52,.52],[14,31,1.61,.48]);
  bar(6,[0,30,5.1,.64],[6,33,4.6,.52],[12,38,1.77,.59],[14,35,1.6,.52]);
  bar(7,[0,36,6.32,.69],[7,31,1.95,.47],[10,40,3.45,.61],[14,36,1.44,.48]);
  bar(8,[0,35,2.23,.73],[3,30,2.24,.58],[6,35,3.77,.82,1]);
  // Hold E under the first two calls. On the second half, take the
  // actual contour down an octave with the guitar.
  bar(9,[0,28,3.81,.97,1],[5,28,1.2,.69],[7,35,2.49,.84],[10,28,2.55,.95],[13,28,2.56,.74]);
  bar(10,[0,31,2.48,.92],[3,30,1.7,.77],[6,28,4.72,.98,0],[12,38,2.53,.84],[15,30,.72,.58]);
  bar(11,[0,28,3.52,.93],[4,28,1.46,.74],[7,30,2.32,.82],[10,28,3.74,.91],[15,28,.81,.73]);
  bar(12,[0,33,3.6,.91],[4,28,1.42,.66],[6,35,1.42,.9],[8,35,.98,.93,2]);
  for(const b of [13,15]){
    bar(b,[0,36,1.66,.96,0],[2,35,1.52,.84],[4,28,1.86,.82],[7,42,2.26,.8],
      [10,40,2.67,.88],[13,28,b===15?2.5:1.82,.79]);
    if(b===13)bar(14,[0,36,2.41,.87],[3,38,2.52,.82],[6,40,3.5,.94],[10,28,1.72,.88],[12,31,1.74,.71],[14,30,1.61,.61]);
  }
  bar(16,[0,31,2.22,.94],[3,30,1.73,.81],[6,28,1.89,1,0]);
  // One answer in the bass register. The open A of the guitar stays
  // put while the bass sings the B, F sharp and E.
  bar(17,[0,36,1.74,.72,15],[2,35,4.46,.67,25],[7,42,2.59,.78,4],[10,40,5.31,.72,22]);
  bar(18,[0,36,5.43,.69],[6,31,3.35,.54],[10,33,1.58,.62],[12,35,1.56,.64],[14,36,1.58,.68]);
  bar(19,[0,38,5.4,.77],[6,30,3.35,.61],[10,33,3.27,.72],[14,36,1.72,.64]);
  bar(20,[0,35,2.43,.79],[3,30,2.42,.6],[6,35,1.61,.8],[8,35,2.93,.81],[12,30,1.61,.64],[14,35,1.51,.72]);
  bar(21,[0,36,5.72,.98,0],[6,31,3.31,.77],[10,36,3.37,.88],[14,38,1.64,.74]);
  bar(22,[0,35,2.59,.91],[3,31,2.3,.73],[6,35,1.53,.81],[8,38,2.41,.82],[11,35,2.51,.71],[14,30,1.8,.69]);
  bar(23,[0,28,1.6,.99],[2,28,4.1,.83],[7,35,2.39,.72],[10,40,3.59,.86],[14,31,1.83,.68]);
  bar(24,[0,30,5.69,.88],[6,33,1.72,.69],[8,38,3.09,.83],[12,33,1.72,.64],[14,35,1.77,.73,-4]);
  bar(25,[0,36,5.46,.97,-3],[6,31,1.34,.81],[8,36,1.56,.88],[10,40,3.59,.89],[14,38,1.59,.77]);
  bar(26,[0,35,2.53,.91],[3,38,2.21,.79],[6,43,3.37,.85],[10,38,2.52,.83],[13,35,2.34,.77]);
  bar(27,[0,33,1.59,.95],[2,33,3.44,.8],[6,34,1.66,.62],[8,35,3.55,.96],[12,35,1.47,.82],[14,30,1.62,.77]);
  bar(28,[0,28,5.8,1,3]);
  return notes;
}

export function playBass(){
  const notes=bassScore(),pcm=new Float32Array(frames),counters=new Map();
  const body=filter('lp',296,.72);
  for(const [i,e] of notes.entries()){
    const {n,start,length,v}=e;
    assert.ok(start+length<=(notes[i+1]?.start??frames));
    const layer=v<.53?.4589:v<.76?.6431:v<.92?.925:1;
    const zones=bank('bass-hd').zones.filter(z=>z.root===n&&z.v===layer);
    const turn=counters.get(n)??0,z=zones[turn%zones.length];
    assert.ok(z,'Missing bass '+n);
    counters.set(n,turn+1);
    e.part=z.part;
    e.source=z.start;
    const src=read('bass-hd',z,n,length,0,.003*v);
    const fade=Math.min(.41*length,(v<.75?.096:.054)*rate);
    const spotlight=e.bar===17?1.69:e.bar===18?1.21:1;
    const bite=e.bar===17?.169:.119;
    for(let j=0;j<length;j++){
      const low=body(src[j]);
      const top=src[j]-low;
      const weight=1-(.15+.12*v)*Math.exp(-j/1150);
      const tail=.5-.5*Math.cos(Math.PI*Math.min(1,(length-1-j)/fade));
      pcm[start+j]=(low+bite*Math.tanh((6+v*4)*top))*tail*weight*v*spotlight*Math.min(1,j/76);
    }
  }
  return {notes,pcm:eq(pcm,['hp',34,.72],['peak',130,.84,-2],['peak',860,1.2,2],['lp',4700,.74])};
}
