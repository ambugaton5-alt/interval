import {timeline,song} from './chart.mjs';
import {voice,melody,finger,accents} from './parts.mjs';
import {pc} from '../trio/chart.mjs';
import {kit,kicks} from './kit.mjs';

export const out='dev/sound-lab/out/07B/';
const low=pc=>28+((pc-4+12)%12);
const between=(n,a,b)=>n>=a&&n<=b;
const nearest=(n,tones)=>Array.from({length:13},(_,i)=>n+i-6)
  .filter(x=>tones.includes(pc(x))).sort((a,b)=>Math.abs(a-n)-Math.abs(b-n))[0];

// In the verse, play the roots and leave the hats to subdivide. In seven,
// give the bass the hook itself. Let the verse answer occupy the rest
// before the next bar. Only one pickup is allowed before a new bass.
function foundation({bars},line){
  const bass=[],riff=[];
  for(const b of bars){
    const {bar,i,index,cells}=b;
    if(bar<3||bar===33||bar===34)continue;
    const hit=(slot,n,d,v,kind='anchor')=>{
      bass.push({bar,slot,role:'bass',beat:b.beat+slot/4,n,d,v,kind});
    };
    if(index===4){
      const [c]=cells,root=low(c.bass);
      const third=c.guide.find(n=>[3,4].includes(pc(n-c.root)));
      const colour=i%4===1?7:i===7?8:[10,7,11,7][i%4];
      const figure=[root,nearest(root+3,[third??c.guide[0]]),nearest(root+colour-12,c.tones)];
      // Let the slash bass climb into the release instead of crossing
      // below the open E. A held final D opens the next piano entrance.
      if(i===7)figure.splice(1,2,nearest(root+3,c.tones),nearest(root+8,c.tones));
      for(const [j,slot] of accents.entries()){
        const n=figure[j]<28?figure[j]+12:figure[j];
        const d=[bar===26||bar===30?3.4:4.92,3.34,bar===28?1.52:bar===32?2.35:3.6][j];
        hit(slot,n,d,[.91,.74,.84][j],'hook');
        if(i>=4)riff.push({role:'rhythm',bar,slot,beat:b.beat+slot/4,n:n+12,
          d:d*.93,v:[.93,.73,.86][j],kind:'echo',palm:j!==2});
      }
      if(bar===26||bar===30)hit(4,root,1.15,.48,'ghost');
      if(bar===28)hit(12,nearest(root+4,c.tones),1.44,.67,'turn');
      continue;
    }
    for(const [j,c] of cells.entries()){
      if(bar===16&&c.slot)continue; // The second chord is implied by the pickup.
      const n=low(c.bass),wide=c.width===16;
      const next=cells[j+1]??bars[bar]?.cells[0];
      const answer=wide&&[6,20,22,40,42].includes(bar)&&
        !line.some(e=>e.beat<b.beat+4&&e.beat+e.d/4>b.beat+3.05);
      const pick=wide&&!answer&&[4,8,14,18,22,38,42].includes(bar);
      const approach=pick?low(next.bass):null;
      const anchor=bar===48||index===0||index===5&&bar===35;
      const base=bar<13?.72:bar<16?.81:bar>=45?.88:index===5?.68:index===6?.95:.9;
      const foot=kicks(b).filter(x=>x>=c.slot&&x<c.slot+c.width);
      let slots=anchor?[c.slot]:[...new Set([c.slot,...foot.filter(x=>x<14)])];
      if(index===1&&i%2===0||bar===14||bar===43)slots=slots.filter(x=>x!==6);
      if(answer)slots=slots.filter(x=>x<10);
      if(!wide&&j===0&&bar!==16)slots=[0];
      const plucks=slots.map((s,k)=>{
        const fifth=nearest(n+6,c.tones.filter(t=>t!==pc(n)));
        const change=k&&s===10&&i%2===1&&!pick;
        return [s,change?fifth:k&&s===6&&i%2===0?n+12:n,base-(k?.1:0),'anchor'];
      });
      if(answer)plucks.push([12,nearest(n+8,c.tones),.69,'answer'],
        [14,nearest(n+4,c.tones),.58,'answer']);
      if(pick){
        const from=plucks.at(-1)[1];
        const lead=approach+(from>=approach||approach===28?1:-1);
        plucks.push([14,lead,.59,'approach']);
      }
      for(const [k,[s,pitch,v,kind]] of plucks.entries()){
        const stop=plucks[k+1]?.[0]??(bar===16?7.63:c.slot+c.width);
        const cut=bar===48?.35:anchor?.83:kind==='approach'?.24:
          index===1?1.02:s===6?1.29:.52;
        hit(s,pitch,Math.max(.82,stop-s-cut),v,kind);
      }
    }
  }
  return {bass,riff:finger(riff)};
}

function accompaniment(t,line,play){
  const {changes,bars}=t;
  const electric=voice(changes,'guitar'),keyboard=voice(changes,'piano');
  const events=[],pedals=[];
  const grips=[];
  for(const [i,c] of changes.entries()){
    const {bar,index,beat,width,slot}=c;
    const {frets,pitches}=electric[i];
    const keys=keyboard[i].pitches;
    const put=(role,offset,n,d,v,kind,props={})=>{
      events.push({bar,slot:slot+offset,beat:beat+offset/4,role,n,d,v,kind,...props});
    };
    const intro=index===0||index===5;
    const chorus=index===3||index===6;
    const space=play&&(index===6||between(bar,9,12));
    const cut=bar===16?Math.min(width,7.15-slot):width;
    if(cut<=0||between(bar,25,28))continue;
    if(intro){
      // Keep the top line distinct from the pianist's left hand.
      const top=Math.min(...line.filter(e=>e.bar===bar).map(e=>e.n));
      const bottom=nearest(40,[c.bass]);
      const lh=[bottom,nearest(bottom+7,c.tones)];
      lh.forEach((n,j)=>put('piano',0,n,cut-.92,.46-j*.065,'root',{ms:j*12}));
      const highest=Math.max(...line.filter(e=>e.bar===bar&&e.slot>=slot&&e.slot<slot+width).map(e=>e.n));
      const pad=keys.filter(n=>n<top-2&&n>lh[1]&&n>=highest-11);
      pad.slice(-2).forEach((n,j)=>put('piano',0,n,cut-1.4,.39-j*.03,'inner',{ms:17+j*7}));
      pedals.push({beat:beat+.08,until:beat+(cut-.45)/4});
    }else if(index!==4){
      // Tines leave room at the ends of the singer's sentences. Keep
      // thirds and sevenths even on the softer guest pass.
      const backing=index===1,tail=index===7;
      const playKeys=(at,len,v)=>{
        keys.forEach((n,j)=>put('tines',at,n,len,v-.034*(2-j),'voicing',{ms:[4,12,19][j]}));
      };
      const weight=backing?.48:tail?.62:chorus?.57:.53;
      const push=backing&&c.i%2&&!slot?1:0;
      playKeys(push,cut-push-(backing?3.6:1.5),weight-(space?.065:0));
      if(!space&&width===16&&!tail&&bar!==16){
        const gap=bar===8&&!line.some(e=>e.beat<beat+4&&e.beat+e.d/4>beat+3.08);
        if(gap){
          // An answering dyad resolves to the nearest note of the
          // coming harmony. Never chase a guest in their allotted gap.
          const last=keys[2]+12;
          put('tines',12,last,1.63,.59,'answer');
          put('tines',14,nearest(last-3,changes[i+1].tones),1.59,.52,'answer');
        }
      }
    }else{
      keys.forEach((n,j)=>put('tines',0,n,bar===32?8.2:12.7,.44+j*.035,'voicing',{ms:j*9}));
    }

    // Fingerpicked upper strings in the verse, wider brushed attacks
    // in the chorus. Carry ringing common tones through a split bar.
    if(index===4||bar<3||between(bar,33,35))continue;
    grips.push({bar,slot,frets,pitches});
    function string(k,at,v,held,ms,up=false){
      const n=pitches[k],s=k+2,f=frets[k];
      const d=Math.min(held,cut-at-(bar===24?1.55:.28));
      if(d<=.32)return;
      const previous=events.findLast(e=>e.role==='rhythm'&&e.s===s);
      const when=beat+at/4;
      const tie=slot>0&&at===0&&previous?.bar===bar&&previous.f===f&&
        previous.beat+previous.d/4>=when-.16;
      if(tie){previous.d=4*(when-previous.beat)+d;return}
      if(previous)previous.d=Math.min(previous.d,4*(when-previous.beat)-.25);
      put('rhythm',at,n,d,v,'grip',{s,f,ms,up,finger:!chorus&&index!==7});
    }
    if(chorus||index===7||index===2){
      const sweep=(at,v,up,len)=>{
        for(const j of [0,1,2])string(up?2-j:j,at,v-j*.044,len,1+j*(up?6:9),up);
      };
      const force=index===2?.59:index===6?.82:.75;
      sweep(0,force,false,cut);
      if(width===16&&bar!==48){
        if(chorus||index===2)sweep(6,force-.14,true,2.45);
        sweep(10,force-.045,false,5.6);
      }
    }else{
      const pattern=bar%2?[[0,0],[3,2],[6,1],[10,2],[12,0]]:[[0,0],[2,1],[6,2],[10,1]];
      for(const [pos,k] of pattern)string(k,pos,(pos===0?.56:.445)+(k===2?.047:0),
        8.76,[1,8,12][k],!!(pos%4));
    }
  }
  // Play across the bass groupings rather than tracking each accent.
  // D hangs over the next downbeat, then A lets the G major seventh
  // resolve beneath it. On the return the line sits below the guest.
  function reply(bar,rows){
    const b=bars[bar-1];
    for(const [slot,target,d,v] of rows){
      const c=b.cells.findLast(x=>x.slot<=slot);
      const n=bar===30&&slot===8?target+t.transpose:nearest(target+t.transpose,c.tones);
      const beat=b.beat+slot/4;
      const held=events.findLast(e=>e.role==='tines'&&e.n===n&&e.beat<beat&&e.beat+e.d/4>beat);
      if(held)held.d=(beat-held.beat)*4-.23;
      events.push({bar,beat:b.beat+slot/4,slot,n,d,v,role:'tines',kind:'counter'});
    }
  }
  reply(29,[[4,71,3.63,.66],[8,74,8.8,.77]]);
  reply(30,[[4,78,3.48,.69],[8,76,1.65,.53],[10,69,5.65,.72]]);
  reply(31,[[2,67,3.64,.61],[6,71,3.72,.69],[10,74,5.3,.76]]);
  reply(32,[[2,69,3.67,.67],[6,66,4.7,.59]]);
  // The higher guitar stays still over D. In the gap, the tines
  // remember the shorter answer from the verse, now leading into Em.
  reply(38,[[11,69,2.66,.53],[14,66,1.73,.48]]);
  reply(39,[[0,64,4.9,.5]]);
  reply(42,[[11,67,2.7,.51],[14,64,1.5,.46]]);
  // Bring back the piano's opening pitches after the band lets go.
  // The pitches return in reverse order under a held pedal.
  const end=bars.at(-1);
  for(const [slot,n,v] of [[0,67,.42],[6,69,.47],[10,74,.43],[15,71,.4]]){
    events.push({bar:end.bar,beat:end.beat+slot/4,slot,n:nearest(n+t.transpose,end.cells[0].tones),
      d:5,v,role:'piano',kind:'afterglow'});
  }
  pedals.push({beat:end.beat+.03,until:end.beat+5.5});
  return {events,grips,pedals};
}

export function arrange({chart=song,mode='band',rate=48000,transpose=0}={}){
  if(!['band','play'].includes(mode))throw Error('Unknown player role');
  const t=timeline(chart,{rate,transpose}),{bars,cues,frames,tempo,clock}=t;
  const line=melody(t);
  const {bass,riff}=foundation(t,line);
  const {events,grips,pedals}=accompaniment(t,line,mode==='play');
  const lead=finger(line.filter(n=>n.role==='lead'));
  events.push(...bass,...riff,...line.filter(n=>n.role==='piano'),
    ...lead.filter(n=>mode==='band'||!n.guest));
  events.sort((a,b)=>a.beat-b.beat||a.n-b.n);
  const counters={};
  for(const e of events){
    const {role,bar,slot,beat,d}=e;
    const lane=[role,bar,slot,e.s??''].join('/');
    e.id=lane+'/'+(counters[lane]=(counters[lane]??0)+1);
    const ms=e.ms??(role==='bass'?(e.kind==='hook'?1:slot===0?3:6):
      role==='lead'?(slot===0?2:slot%2?13:7):role==='piano'?6:1);
    e.frame=clock(beat)+Math.round(ms*rate/1000);
    e.endFrame=clock(beat+d/4);
    if(e.endFrame-e.frame<rate*.03||e.endFrame>frames)throw Error('Invalid length '+e.id);
  }
  const foot=kit(bars,rate,clock);
  return {title:chart.title,mode,tempo,rate,frames,cues,grips,events,
    drums:foot.map(e=>({...e,id:['kit',e.bar,e.slot,e.limb].join('/')})),
    pedals:pedals.map(({beat,until},i)=>({id:'sustain/'+i,frame:clock(beat),endFrame:clock(until)}))};
}
