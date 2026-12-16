import brain from '../../../music-brain.js';
import {pc} from './chart.mjs';

export function nearest(pcs,target,lo,hi){
  let best=null;
  for(let k=lo;k<=hi;k++)if(pcs.includes(pc(k))&&(best===null||Math.abs(k-target)<Math.abs(best-target)))best=k;
  if(best===null)throw Error('No note in register');
  return best;
}

function grips(segment,ceiling){
  const list=[];
  for(let n=47;n<=ceiling;n++){
    if(!segment.guide.includes(pc(n)))continue;
    const notes=segment.guide.map(p=>n+pc(p-n)).sort((a,b)=>a-b);
    if(notes[2]>ceiling)continue;
    const centre=notes.reduce((s,v)=>s+v,0)/3;
    const crowded=notes[1]-notes[0]===1?11:notes[2]-notes[1]===1?4:0;
    list.push({notes,cost:Math.abs(centre-56)*.49+crowded+Math.max(0,51-n)*.8});
  }
  if(!list.length)throw Error('No playable voicing for '+segment.name);
  return list;
}

// Minimise movement over the complete phrase, including the last resolution.
// Keeping all three guide tones is a constraint, not a post-solve slice.
export function voicings(changes,melody){
  const layers=[];
  for(const [i,s] of changes.entries()){
    const active=melody.filter(e=>e.beat<s.beat+s.beats&&e.beat+e.duration>s.beat);
    const ceiling=Math.min(66,...active.map(e=>e.n-2));
    const choices=grips(s,ceiling);
    for(const v of choices){
      if(!i)continue;
      let best=Infinity;
      for(const p of layers[i-1]){
        const cost=p.cost+brain.voiceLeadingCost(p.notes,v.notes,{lo:48,hi:65});
        if(cost<best){best=cost;v.prev=p;}
      }
      v.cost+=best;
    }
    layers.push(choices);
  }
  const line=[];
  let winner=layers.at(-1).reduce((a,b)=>a.cost<=b.cost?a:b);
  while(winner){line.push(winner.notes);winner=winner.prev;}
  return line.reverse();
}

// A written theme has a fixed rhythm and selected passing tones. The
// destination notes can move when a chord is edited. Prefer a chord tone
// already present in the tune over changing the phrase's contour.
export function tune(changes,transpose=0){
  const notes=[];
  function sing(bar,i,n,duration,v,passing=false){
    const beat=4*bar+i;
    const s=changes.findLast(c=>c.beat<=beat);
    const desired=n+transpose;
    const target=nearest(passing?[pc(desired)]:s.tones,desired,65,89);
    notes.push({bar,beat,n:target,duration,v,passing});
  }
  // Reach up from two short notes and hold the high one over beat three.
  function call(b,a,high,land,answer,velocity){
    sing(b,0,a,.48,velocity*.88);
    sing(b,.6,a+2,.7,velocity*.81,true);
    sing(b,1.6,high,1.22,velocity);
    sing(b,3,land,.82,velocity*.85);
    sing(b+1,0,answer,.49,velocity*.83);
    sing(b+1,.6,answer-(answer===74?3:1),.93,velocity*.76);
  }
  for(const b of [1,9,25]){
    call(b,67,76,74,72,b===25?.68:.74);
    if(b===9){
      // Answer the leap with a running line, then stop on the same B
      // before the bass reply. Keep the two accents of the question.
      sing(11,0,69,.5,.65);
      sing(11,.6,72,.34,.53);
      sing(11,1,76,.42,.58);
      sing(11,1.6,77,.83,.75);
      sing(11,2.6,76,.32,.61);
      sing(11,3,74,.49,.57);
      sing(11,3.6,72,.37,.52);
      sing(12,0,71,1.36,.64);
    }else call(b+2,69,77,76,74,b===25?.62:.71);
    // The F to F minor move changes one sustained colour, A to A flat.
    sing(b+4,0,67,.51,.62);
    sing(b+4,.6,69,.64,.55,true);
    sing(b+4,1.6,76,1.28,.76);
    sing(b+4,3,79,.95,.72);
    sing(b+5,0,81,1.76,.78);
    sing(b+5,2,b===1?79:81,1.16,.65);
    if(b===25){
      sing(31,0,77,.64,.65);
      sing(31,1,76,.81,.59);
      sing(31,2,74,.52,.64);
      sing(31,2.6,71,.97,.55);
      sing(32,0,74,.85,.54);
      sing(32,1,72,2.64,.59);
    }else{
      sing(b+6,0,79,.74,.69);
      sing(b+6,1,76,.78,.63);
      sing(b+6,2,73,.42,.68);
      sing(b+6,2.6,70,1.25,.6);
      sing(b+7,0,69,.8,.57);
    }
  }
  // The bridge stretches the opening rhythm across changing bass notes.
  const bridge=[
    [[0,72,.5,.68],[.6,74,.75,.57,true],[1.6,81,1.32,.8],[3,79,.84,.66]],
    [[0,76,1.43,.68],[1.6,74,.37,.53,true],[2,73,1.4,.65]],
    [[0,74,.43,.62],[.6,76,.77,.61],[1.6,81,1.23,.76],[3,84,1.41,.83]],
    [[.6,83,.88,.68]],
    [[0,79,.49,.71],[.6,81,.78,.61,true],[1.6,86,1.29,.85],[3,83,.86,.73]],
    [[0,81,.85,.69],[1,79,.47,.63],[1.6,76,1.1,.66],[3,72,.66,.56]],
    [[0,74,.48,.66],[.6,76,.73,.61],[1.6,77,1.21,.72],[3,76,.78,.62]],
    [[0,74,.83,.61],[1,71,.61,.59],[2,68,.82,.51]]
  ];
  bridge.forEach((line,i)=>line.forEach(row=>sing(17+i,...row)));
  return notes.sort((a,b)=>a.beat-b.beat);
}
