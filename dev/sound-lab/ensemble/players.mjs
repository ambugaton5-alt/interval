// One quartet, one sixteenth at a time. The chart tells everyone WHERE
// they are. What each player does depends on earlier sounding gestures.
// Times in beats, placement in ms. All instruments read the same snapshot.
const pc=n=>(n%12+12)%12;
const clamp=(n,lo,hi)=>Math.min(hi,Math.max(lo,n));
const within=(n,low)=>low+pc(n-low);
const parts=['bass','drums','piano','guitar'];

// The major third of IV becomes the minor third of iv. The dominant
// borrows that D as a suspension before C sharp leads it home.
export function changes(key,third){
  const i=third===3?'i9':'Imaj9';
  const seventh=third===3?10:11;
  return [
    {name:i,root:key,tones:[third,7,seventh,14]},
    {name:'IV13',root:key+5,tones:[3,7,9,14]},
    {name:'iv9',root:key+5,tones:[3,7,8,12]},
    {name:'V7sus4',root:key+7,tones:[2,5,7,12]},
    {name:'V7',root:key+7,tones:[2,5,7,11]},
    {name:i,root:key,tones:[third,7,seventh,14]}
  ];
}

// Choose a compact inversion by the motion of the fingers. Prefer a
// retained key to a neighbouring note and stay below a busy soloist.
export function voice(tones,prior,low,limit=69){
  const options=tones.map(n=>within(n,low-4)).sort((a,b)=>a-b);
  const choices=[];
  for(let i=0;i<tones.length;i++)for(const shift of [0,-12]){
    const chord=options.map((_,j)=>options[(i+j)%options.length]+(i+j>=options.length?12:0)+shift);
    if(chord[0]<45||chord.at(-1)>limit||chord.at(-1)-chord[0]>14||chord[1]-chord[0]<2)continue;
    const cost=chord.reduce((s,n,j)=>s+(prior.includes(n)?0:1+Math.abs(n-(prior[j]??low+j*3))),0);
    choices.push({chord,cost});
  }
  return choices.sort((a,b)=>a.cost-b.cost)[0]?.chord??options;
}

export class Exchange {
  constructor({key,third,bpm,level=.56,phase=0,resolve=true,lead=null,history=[],players,score}){
    if(!Number.isInteger(key)||![3,4].includes(third)||!(bpm>=55&&bpm<=190))throw RangeError('Incomplete changes');
    this.key=key;
    this.bpm=bpm;
    this.phase=phase;
    this.step=60/bpm;
    this.low=within(key,46);
    this.resolve=resolve;
    this.changes=changes(key,third);
    this.lead=lead;
    this.players=players;
    this.score=score;
    this.history=history.map(e=>({...e,slot:e.slot??Math.round(e.b*4)}));
    this.level=clamp(level,.32,.76);
    this.prior=[];
    this.length=resolve?17:16;
    this.trace=[];
    this.cursor=0;
  }
  position(s){
    if(this.players)return s/4;
    // Pull the odd sixteenths back slightly. Keep the quarters fixed.
    return s/4+(s%2?Math.min(s%16===15?.022:.032,.017/this.step):0);
  }
  play(s,heardAt=this.position(s),muted=[]){
    if(!Number.isInteger(s)||s<this.cursor||s>=64)throw RangeError('Invalid or repeated slot');
    this.cursor=s+1;
    const b=this.position(s),bar=s>>4,t=s%16;
    const cutoff=Math.min(heardAt,b);
    this.history=this.history.filter(e=>e.b>b-12||e.b+e.d>b);
    const past=this.history.filter(e=>e.b<cutoff&&e.b<b);
    const hear=part=>past.filter(e=>e.part===part);
    const [bass,kit,keys,guitar]=parts.map(hear);
    const latest=guitar.at(-1);
    const solo=latest&&latest.b+latest.d>cutoff-.35;
    const heardHead=bass.filter(e=>e.slot>=s-t&&e.slot<s-t+8&&e.art!=='ghost');
    const head=bass.filter(e=>e.slot>=s-t-16&&e.slot<s-t-8&&e.art!=='ghost');
    const pushed=head.length===3&&head[0].slot%16===0&&[2,3].includes(head[1].slot%16)&&
      head[2].slot%16===6&&head[2].vel>head[1].vel&&!head.some(e=>e.reply);
    const lastKey=keys.at(-1);
    const high=lastKey&&lastKey.midi>=this.low+17&&lastKey.b+lastKey.d>b-.5;
    const snare=kit.findLast(e=>e.lane==='S'&&e.vel>.26);
    const kick=kit.findLast(e=>e.lane==='K');
    const final=this.resolve&&s>=60;
    const chord=this.changes[final?5:s>=55?4:bar];
    const v=this.level*(final?.66:[.91,1.04,1.08,.85][bar]);
    const out=[],log=(part,choice,from=[])=>{
      if(!muted.includes(part))this.trace.push({s,part,choice,heardAt:cutoff,
        from:from.map(e=>({part:e.part,slot:e.slot,b:e.b,midi:e.midi,lane:e.lane}))});
    };
    const put=(part,delay,d,vel,fields)=>{
      if(muted.includes(part))return;
      const at=b+delay/1000/this.step;
      // A written melody can carry over the four-bar rehearsal boundary.
      const end=part==='guitar'&&this.score?at+d:Math.min(this.length-.025,at+d);
      if(end-at<.04)return;
      out.push({part,b:at,d:end-at,vel:clamp(vel,.09,.91),...fields});
    };
    if(this.players){
      this.players.perform({group:this,score:this.score?.(s),s,b,bar,t,final,cutoff,chord,
        voice,bass,kit,keys,guitar,solo,high,head,heardHead,pushed,log,put,muted});
      out.sort((x,y)=>x.b-y.b);
      this.history.push(...out.map(e=>({...e,slot:s})));
      return out;
    }

    // Bass. Start a figure across beat two. The return is shorter after
    // a strong backbeat, or one sixteenth earlier under a piano line.
    const root=within(chord.root,29);
    const fifth=within(root+7,34);
    const pluck=(midi,len,weight,fields={})=>{
      if(this.history.some(e=>e.part==='bass'&&e.b+e.d>b-.022))return false;
      put('bass',3,len,weight*(.6+v*.65),{midi,...fields});
      return true;
    };
    if(!t||final&&t===12)pluck(root,final?1.74:bar===0?.39:bar===1?.42:1.32,.72);
    // A previous bass suspension can still be ringing across our first beat.
    if(!bar&&t===2&&!heardHead.length)pluck(root,.53,.64);
    if(bar<2){
      const pianoLead=bar===1&&keys.findLast(e=>e.slot>=12&&e.slot<16&&e.midi>=this.low+14);
      const guitarLead=guitar.findLast(e=>e.slot>=s-t-16&&e.slot<s-t&&e.vel>=.5&&Math.abs(e.slot%4)===2);
      const early=pianoLead||guitarLead;
      if(t===(early?2:3)&&heardHead.length===1){
        pluck(fifth,.53,.51);
        if(early)log('bass',pianoLead?'move under the piano':'pick up the guitar offbeat',[early]);
        else log('bass','offer the pickup');
      }
      if(t===6)pluck(within(this.key+(bar?9:chord.tones[0]),bar?34:36),.87,.68);
    }else if(!final){
      if(t===6)pluck(fifth,.41,.53);
      if(t===8)pluck(bar===2?within(this.key+8,33):root,.92,.61);
    }
    if(t===10&&bar<2&&snare&&s-snare.slot<=6&&snare.vel>.39&&!high){
      if(pluck(fifth,.54,.47,{reply:true}))log('bass','answer the backbeat',[snare]);
    }
    if(t===11&&bar===2&&!solo&&[28,30,31,33,35].includes(root))pluck(root,.18,.32,{art:'ghost'});
    if(t===13&&!final&&!high&&kick&&s-kick.slot<=4){
      if(pluck(root,.37,.48,{reply:true}))log('bass','lock with the foot',[kick]);
    }
    if(t===15&&!final){
      const next=bar===3?this.key:this.changes[bar+1].root;
      pluck(within(next-1,29),.196,.45);
    }

    // Kit. Only quote an original bass idea once. Keep the backbeat
    // in the phase heard on entry even when the answer starts on three.
    const phase=(s+4*this.phase)%16;
    const hit=(lane,vel,ms=0,fields={})=>put('drums',ms,.12,vel, {lane,...fields});
    if(!final||t===12){
      if(!t){
        const lift=guitar.findLast(e=>e.slot>=s-16&&e.vel>=.61&&e.midi>=this.low+15);
        this.ride=!!lift||bar===2&&this.resolve;
        if(lift)log('drums','open the ride for the guitar',[lift]);
      }
      const hand=this.ride?'R':'H';
      if(t%2===0)hit(hand,(t%4?.19:.39)+v*(t%4?.22:.37)+(solo?-.045:0),t%4?9:2);
      if(phase===4||phase===12)hit('S',.23+.48*v,21-12*v);
      if(!t||t===10&&!high||final&&t===12)hit('K',(!t?.38:.26)+v*.49);
      if(pushed&&head.slice(1).some(e=>e.slot%16===t)){
        hit('K',.18+v*.56,4,{reply:true});
        log('drums','carry the bass rhythm',head);
      }else if(!pushed&&t===6&&bar!==3)hit('K',.21+v*.4,3);
      if(t===9&&high&&this.bpm<=135){
        hit('S',.16,11,{reply:true});log('drums','ghost below the high voice',[lastKey]);
      }
      if(!this.resolve&&bar===3&&t===14&&!solo&&!high){
        // The right hand moves off the hat for the floor tom.
        const i=out.findIndex(e=>e.lane==='H');
        if(i>=0)out.splice(i,1);
        hit('F',.4,8);
      }
    }

    // Piano. Hear the bass before entering, answer a displaced kick,
    // then take the lower register if the guitar has come back.
    const room=solo||high;
    const compact=voice(chord.tones.map(n=>n+this.key),this.prior,this.low+3,solo?65:69);
    const key=(midi,d,vel,ms=14)=>{
      if(this.history.some(e=>e.part==='piano'&&e.midi===midi&&e.b+e.d>b-.04))return;
      put('piano',ms,d,vel,{midi});
    };
    const comp=(len,weight,shell=false)=>{
      this.prior=compact;
      const notes=shell?compact.slice(0,2):compact;
      notes.forEach((n,j)=>{
        const carry=s===26&&[3,7].includes(pc(n-this.key));
        key(n,(carry?2.45:len)-j*.022,weight*(j===notes.length-1?1:.76),10+7*j);
      });
    };
    const singing=(offset,d,w)=>key(this.low+offset,d,w,16);
    const resolving=keys.some(e=>e.b<0&&e.b+e.d>0);
    if(!s&&resolving)singing(12,.91,.44);
    if(t===4&&!bar){
      if(heardHead.length>=2||solo)log('piano','leave the figure open',solo?[latest]:heardHead);
      else {comp(.78,.42);log('piano','cover the gap');}
    }
    if(t===9&&!bar){
      comp(1.23,.48,solo);
      log('piano',solo?'stay below the guitar':'answer the bass',solo?[latest]:heardHead);
    }
    if(!bar&&!solo){
      const fall=guitar.slice(-3);
      const repeat=fall.length===3&&fall.every((e,i)=>pc(e.midi-this.key)===[7,chord.tones[0],0][i]);
      if(repeat&&t===12)log('piano','recall the falling triad',fall);
      if(t===12)singing(19,.38,.48);
      if(t===14)singing(repeat?12+chord.tones[0]:17,.34,.39);
      if(t===15)singing(repeat?12:14,.58,.46);
    }
    if(bar===1&&t===1)comp(1.45,.42,solo);
    if(bar===1&&t===7){
      if(kick?.reply&&s-kick.slot<=2&&!solo){
        singing(21,.51,.51);log('piano','lift the kick accent',[kick]);
      }else if(solo)log('piano','leave the high line',[latest]);
    }
    if(bar===1&&t===10)comp(1.47,.43,room);
    if(bar===1&&!solo&&t===13)singing(19,.6,.45);
    if(bar===2){
      if(t===0)comp(1.83,.47,solo);
      if(!solo&&t===3)singing(17,.54,.5);
      if(!solo&&t===6)singing(14,.44,.41);
      if(t===9)comp(.63,.4,solo);
      if(!solo&&t===11)singing(12,.79,.44);
    }
    if(bar===3){
      if(!t)comp(1.58,.42,solo);
      if(t===7)comp(this.resolve?.91:1.42,.46,solo);
      if(t===12&&final)comp(1.97,.41);
    }

    // The studio guitarist has a small vocabulary. Human input owns
    // this chair in the rehearsal, so no computer guitar is sent there.
    this.lead?.({s,bar,t,b,keys,bass,kit,guitar,high,put,log,step:this.step,position:n=>this.position(n)});
    this.history.push(...out.map(e=>({...e,slot:s})));
    return out.sort((x,y)=>x.b-y.b);
  }
}
