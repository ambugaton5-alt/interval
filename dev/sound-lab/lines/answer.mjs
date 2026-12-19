import {path} from '../tidal/parts.mjs';
import {pc} from '../trio/chart.mjs';
import {edges} from '../dialogue/director.mjs';

// Each cue gives an entrance, a rhythm and a shape measured *from
// the last note heard*. The final number is a chart destination.
// There is no future guitar event in the search. The soloist can
// withdraw a cue by holding, or reclaim the space by interrupting.
const cues={
  pop:{
    3:[[2,5,8],[3,3,6],[2,5,2],65],
    7:[[5,7,10],[2,2,4],[3,5,7],64],
    15:[[0,4,6],[3,2,6],[1,3,5],67],
    19:[[1,4,7,9,13],[3,3,2,4,2],[3,7,5,3,2],62],
    27:[[4,7,10],[3,3,5],[4,0,-3],61],
    35:[[0,4,7,10],[4,3,2,4],[1,4,3,4],74]
  },
  soul:{
    3:[[3,6,10],[2,3,4],[1,5,0],70],
    7:[[4,5,8],[1,3,5],[2,4,0],64],
    15:[[2,6,9,11],[4,2,2,4],[3,7,3,0],68],
    19:[[1,4,7,11],[3,3,3,4],[1,4,3,-1],64],
    23:[[2,3,6,10],[1,2,4,5],[3,2,0,-3],65],
    35:[[1,4,7,10,13],[3,2,2,3,3],[0,3,2,-3,-6],62],
    39:[[2,5,8,12],[2,3,3,3],[-3,0,3,0],69]
  },
  prog:{
    3:[[3,6,10],[3,4,5],[3,7,5],69],
    7:[[0,3,6,8,10],[2,3,2,2,3],[1,5,3,1,-2],63],
    15:[[2,5,8,10],[3,3,2,4],[1,5,8,5],69],
    19:[[2,5,8,10],[3,3,2,5],[2,5,2,-3],72],
    27:[[0,3,6,8,10],[2,3,2,2,3],[4,9,7,4,0],54],
    35:[[4,7,9,12],[3,2,3,3],[2,0,-3,-7],66],
    43:[[0,3,6],[3,3,10],[2,5,2],75]
  }
};
const scale={pop:[0,2,4,5,7,9,10],soul:[0,2,4,5,7,9,10],prog:[0,2,4,6,7,9,11]};
const abs=Math.abs;
export function phrase(b,heard,transpose=0){
  const cue=cues[b.style][b.bar];
  if(!cue||heard.length<2)return [];
  const [slots,lengths,shape,goal]=cue;
  const last=heard.at(-1),start=last.n,end=goal+transpose;
  const cfg=b.style,tones=b.chord.tones;
  const approach=last.n-heard.at(-2).n;
  // Preserve a strong change of direction in the guest's contour by
  // folding the inner arc. The last step still belongs to the cadence.
  const bend=approach>=6?-1:1;
  const target=shape.map((d,i)=>start+(i>0&&i<shape.length-1?shape[0]+bend*(d-shape[0]):d));
  const pool=Array.from({length:28},(_,i)=>54+i+transpose);
  const chord=n=>tones.includes(pc(n));
  const layers=target.map((_,i)=>pool.filter(n=>chord(n)||
    (i>0&&i<shape.length-1&&lengths[i]<=2&&scale[cfg].includes(pc(n-transpose)))));
  const line=path(layers,(n,i)=>{
    const edge=i===0?start:i===shape.length-1?end:null;
    const jump=edge===null?0:abs(n-edge);
    return abs(n-target[i])+(chord(n)?0:.55)+.19*jump+5*Math.max(0,jump-5);
  },(a,n,i)=>{
    const jump=abs(n-a),ornament=!chord(n)||!chord(a);
    return .4*abs((n-a)-(target[i]-target[i-1]))+(jump===0?4:0)
      +Math.max(0,jump-5)*2+(ornament&&jump>2?40:0);
  });
  // A passing tone has to approach a stable note by step. Reject the
  // whole gesture when the available scale cannot honor the movement.
  if(line.some((n,i)=>!chord(n)&&(!chord(line[i+1])||abs(line[i+1]-n)>2||abs(line[i-1]-n)>2)))return [];
  if(abs(line[0]-start)>7||abs(line.at(-1)-end)>7)return [];
  return line.map((n,i)=>{
    const slot=slots[i],length=lengths[i];
    const v=.27+.32*last.v+.17*b.energy+(length>=4?.055:length<=2?-.103:0)-(i===0?.017:0);
    return {id:'answer/'+b.bar+'/'+slot,bar:b.bar,role:cfg==='soul'?'tines':'piano',
      phrase:last.id,kind:chord(n)?'answer':'pass',slot,n,v,d:length-(length<=2?.26:.16),
      beat:b.beat+slot/4,ms:cfg==='soul'?(slot%2?28:17):cfg==='prog'?3:10};
  });
}

// Stream attacks and releases individually. This replay uses the
// dialogue input convention so no attack reveals the length of a hold.
export function answer({bars,clock,rate,transpose=0},input){
  const active=new Map(),out=[];
  let i=0,queue=[],heard=[];
  for(const b of bars){
    for(let t=0;t<b.width;t++){
      const beat=b.beat+t/4;
      if(t===0)queue=[];
      while(i<input.length&&input[i].beat<=beat){
        const e=input[i++];
        if(e.type==='on'){
          active.set(e.id,e);
          queue=[];
        }else{
          const note=active.get(e.id);
          if(!note)throw Error('Unknown note '+e.id);
          active.delete(e.id);
          heard.push({...note,off:e.beat});
          heard=heard.slice(-12);
        }
      }
      if(!cues[b.style][b.bar])continue;
      if(t===cues[b.style][b.bar][0][0]&&!active.size){
        queue=phrase(b,heard.filter(e=>e.beat>=b.listenFrom-.08),transpose);
      }
      if(queue[0]?.slot!==t)continue;
      const e=queue.shift();
      out.push({...e,frame:clock(beat)+Math.round(e.ms*rate/1000),endFrame:clock(beat+e.d/4)});
    }
  }
  return out;
}

export function stream(notes){
  return edges(notes.map(e=>({...e,n:e.target})));
}
