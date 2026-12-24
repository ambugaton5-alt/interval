// Pressure, 112 bpm. A right-handed drummer, one stereo close kit.
// Kicks are [sixteenth, touch], pulse strokes are eighths (zero rests),
// other hits are [sixteenth, lane, touch, optional limb].
import {input,beat,frames,rate} from './common.mjs';
import {decode} from '../live/decode.mjs';

// Push the entries, lay back across the interlude. The offbeat moves
// later as the hats relax, then tightens back up at the returning hook.
const lean=[0,-1.1,.4,-1.6, -.8,-.2,.8,-1, 2.1,2.5,1.4,-.7, -1.1,.2,.9,-1.4, 0,.8,1.6,.1];
const pocket=[0,2.7,-.8,1.9, .3,3.1,-1.1,1.6, -.3,2.2,.4,1.4, .7,2.3,-1.2,.6];
export function drumScore(){
  const notes=[];
  function bar(number,kicks,pulse,hands,cymbal='H'){
    const interlude=number>8&&number<=12;
    function hit(s,lane,touch,limb){
      const slot=16*(number-1)+s;
      const hold=lane==='K'?0:lane==='S'?(touch<40?-1.5:interlude?11:number>=17?8:5.5)
        :lane==='P'?-1.7:interlude?5:1.8;
      const push=lean[number-1]+pocket[s]*(interlude?1.8:.72);
      const ms=(slot===0?hold:hold+push)+(limb==='LH'?-1.25:0);
      const frame=Math.round(slot*beat/4+ms*rate/1000);
      const player=limb??({K:'RF',P:'LF',S:'LH'}[lane]??'RH');
      notes.push({slot,lane,limb:player,v:touch/100,ms,frame});
    }
    for(const [s,v] of kicks)hit(s,'K',v);
    pulse.forEach((v,j)=>{if(v)hit(j*2,cymbal,v);});
    for(const row of hands)hit(...row);
  }

  // Start on the floor tom. Keep the three on a broad snare while
  // the right hand spells out the second half of the hook.
  bar(1,[[0,99],[3,78],[6,92],[8,96],[11,85],[14,91]],
    [],[[0,'C0',89,'LH'],[0,'F',84],[3,'F',67],[6,'F',77],[7,'S',26],
        [8,'S',97],[8,'H',70],[10,'H',41],[12,'H',65],[14,'O',64],[15,'P',48]]);
  bar(2,[[0,97],[3,81],[6,89],[9,89],[12,94]],
    [71,45,62,56,77,43,66,51],[[4,'S',25],[8,'S',98],[11,'S',31],[15,'S',38]]);
  bar(3,[[0,96],[3,83],[6,88],[8,95],[11,84],[14,89]],
    [0,47,64,53,72,49,65],[[0,'C1',81],[4,'S',91],[7,'S',31],[12,'S',97],[14,'O',67]]);
  bar(4,[[0,93],[3,81],[6,96],[8,91],[12,96]],
    [72,54,65,52],[[4,'S',89],[8,'S',94],[8,'F',79],[10,'T',74],[11,'S',49],
        [12,'M',76],[13,'T',65,'LH'],[14,'F',87],[15,'S',93]]);

  // Below Zero. Tight hats against the pickups. On the third bar
  // take one backbeat out, then join the three chord stabs in unison.
  bar(5,[[0,98],[3,79],[5,71],[6,91],[8,96],[10,73],[11,84],[13,99],[15,75]],
    [0,48,69,53,72,46,68,49],
    [[0,'C1',92],[4,'S',93],[9,'S',24],[12,'S',97]]);
  bar(6,[[0,91],[2,73],[3,95],[7,74],[8,92],[11,86],[13,83],[14,76]],
    [69,44,66,48,73,47,62],
    [[2,'S',27],[4,'S',91],[10,'S',29],[12,'S',94],[14,'O',62],[15,'P',54]]);
  bar(7,[[0,98],[3,85],[5,70],[6,89],[8,90],[10,84],[12,83],[14,96]],
    [0,41,68,52,74,49],
    [[0,'C0',84],[5,'S',28],[8,'S',99],[12,'T',74],[13,'T',57,'LH'],[14,'M',78],[15,'F',85,'LH']]);
  bar(8,[[0,97],[3,91],[6,90],[8,95]],
    [],[[0,'S',94],[3,'S',87],[6,'S',90],[8,'C1',82]]);

  // Back the sticks off. The foot keeps two and four through the
  // interlude. The first snare is almost a ghost. A ride bell cues the
  // build from the high rack tom down to the floor.
  bar(9,[[0,53],[10,45]], [39,0,31,24,36,0,32],
    [[4,'P',42],[8,'S',37],[12,'P',46]],'R');
  bar(10,[[0,61],[6,43],[11,51]], [42,26,34,27,44,0,38,28],
    [[4,'P',44],[7,'S',23],[8,'S',51],[12,'P',43]],'R');
  bar(11,[[0,66],[6,51],[10,58],[14,48]], [0,27,40,29,48,31,42,34],
    [[0,'B',42],[4,'P',45],[5,'S',27],[8,'S',57],[12,'P',49],[15,'S',28]],'R');
  bar(12,[[0,69],[6,59],[8,72],[12,78]], [48,29,43,35],
    [[4,'P',51],[7,'S',31],[8,'B',59],[8,'S',73],[10,'T',58],[11,'S',45],
        [12,'M',68],[13,'T',62,'LH'],[14,'F',80],[15,'S',84]],'R');

  // Let the cymbals carry the longer chords on the return. The tom
  // figure from bar one comes back under the ride, then takes both hands.
  bar(13,[[0,99],[3,83],[6,89],[8,92],[12,88]],
    [0,46,65,44,68,42,62,45],[[0,'C0',96],[4,'S',95],[10,'S',24],[12,'S',92]],'R');
  bar(14,[[0,92],[6,89],[9,71],[12,96]],
    [0,45,61,48,68,49,0,52],[[0,'B',64],[4,'S',89],[7,'S',26],[12,'C0',79],[12,'S',96]],'R');
  bar(15,[[0,94],[3,78],[6,92],[8,93],[14,87]],
    [60,45,66,41,0,43,66,45],[[3,'T',62,'LH'],[4,'S',91],[8,'B',63],[11,'S',28],[12,'S',93]],'R');
  bar(16,[[0,98],[3,84],[6,91],[8,96],[12,99]],
    [],[[0,'C1',87],[3,'F',73],[4,'S',88],[6,'F',81],[7,'S',49],
        [8,'T',78],[9,'S',53],[10,'M',80],[11,'T',72,'LH'],[12,'F',92],[12,'S',98]]);

  // Drop to one snare per bar. Leave the space around the low notes,
  // then bring both crashes in over the very last chord.
  bar(17,[[0,100],[3,87],[6,95],[11,87],[12,95]],
    [],[[0,'C0',98],[4,'B',60],[8,'S',100],[8,'C1',82],[12,'B',62]]);
  bar(18,[[0,97],[6,94],[10,79],[12,98]],
    [],[[0,'C1',95],[4,'B',57],[7,'S',27],[8,'S',96],[8,'R',68],[12,'B',64]]);
  bar(19,[[0,97],[3,83],[6,98],[8,93],[14,87]],
    [],[[0,'C0',88],[3,'F',75],[6,'F',86],[8,'S',99],[8,'C1',91],[12,'T',72],[13,'S',52],[14,'F',84]]);
  bar(20,[[0,97],[3,95],[6,94],[8,100]],
    [],[[0,'S',96],[2,'T',71],[3,'S',94],[4,'M',78],[5,'T',64,'LH'],
        [6,'S',98],[7,'F',84],[8,'C0',100,'LH'],[8,'C1',96]]);
  return notes.sort((a,b)=>a.frame-b.frame);
}

// A single balance for both microphones. Matching one side of a tom or
// cymbal alone would exaggerate the level of its louder microphone.
const faders={K:1,S:1.04,T:.81,M:.84,F:.89,H:.154,O:.21,P:.092,R:.172,B:.185,C0:.232,C1:.261};
function reference({left,right}){
  let power=0;
  for(let i=0;i<4800;i++)power+=left[i]*left[i]+right[i]*right[i];
  return Math.sqrt(power/9600);
}

function strikes(notes){
  const bank=JSON.parse(input('dev/sound-lab/out/06/bank.json'));
  if(bank.rate!==rate)throw Error('Expected the 48 kHz kit');
  const {samples}=decode({room:[],samples:bank.samples.filter(s=>s.kit==='tight'&&s.lane)});
  const recent=new Map();
  const layers=new Map();
  for(const sample of samples){
    const {lane}=sample;
    if(!layers.has(lane))layers.set(lane,[]);
    sample.rms=reference(sample);
    layers.get(lane).push(sample);
  }
  return notes.map(note=>{
    const {lane,v}=note;
    const takes=layers.get(lane);
    if(!takes?.length)throw Error('Missing DRSKit lane '+lane);
    const last=recent.get(lane)??[];
    const distance=s=>Math.abs(s.layer-v);
    // Keep the last two strokes out where the layer spacing allows it.
    const order=takes.slice().sort((a,b)=>distance(a)-distance(b));
    const sample=order.find(s=>!last.includes(s)&&distance(s)<distance(order[0])+.105)
      ??order.find(s=>s!==last[0])??order[0];
    recent.set(lane,[sample,last[0]]);
    const gain=.09*faders[lane]*v**1.12/sample.rms;
    return {...note,sample,gain};
  });
}

// The source already has its stereo perspective. Leave the shared room,
// loudness trim and final monitor path to the band mix.
export function drums(trace){
  return renderKit(drumScore(),frames,trace);
}

export function renderKit(notes,frames,trace){
  const kit=strikes(notes);
  const output=[new Float32Array(frames),new Float32Array(frames)];
  for(const [i,e] of kit.entries()){
    const {sample,lane,frame,gain}=e;
    const count=Math.min(sample.left.length,frames-frame);
    let length=count,fade=480;
    if(lane==='O'){
      const close=kit.find((x,j)=>j>i&&(x.lane==='P'||x.lane==='H'));
      if(!close)throw Error('Open hat without closure');
      fade=1008;
      length=Math.min(count,close.frame-frame+fade);
    }else if(lane==='K'){
      // The next beater damps the same head. Keep its short overlap
      // so a run of low notes does not stack several ringing kicks.
      const next=kit.find((x,j)=>j>i&&x.lane==='K');
      fade=1440;
      if(next)length=Math.min(count,next.frame-frame+fade);
    }
    trace?.({...e,sample:sample.offset,layer:sample.layer,length});
    for(const [c,pcm] of [sample.left,sample.right].entries()){
      for(let j=0;j<length;j++){
        const end=length-1-j;
        const envelope=end<fade?.5-.5*Math.cos(Math.PI*end/fade):1;
        output[c][frame+j]+=pcm[j]*gain*envelope*Math.min(1,j/6);
      }
    }
  }
  // Half-cosine on the last 220 ms of the last crash only.
  const tail=Math.round(.22*rate);
  for(let i=0;i<tail;i++){
    const f=.5-.5*Math.cos(Math.PI*i/tail);
    for(const ch of output)ch[frames-1-i]*=f;
  }
  return output;
}
