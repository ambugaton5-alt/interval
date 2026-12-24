// The listener supplies completed notes in seconds. The three players
// answer in beats from a fresh downbeat, using only the heard material.
const clip=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
const pc=n=>(n%12+12)%12;
const near=(n,around)=>around+pc(n-around+6)-6;
const pitched=n=>Number.isInteger(n)&&n>=0&&n<=127;

function read(raw,rate) {
  const taps=[];
  for(const e of raw??[]){
    if(!Number.isFinite(e?.t))continue;
    taps.push({t:e.t*rate,n:pitched(e.midi)?e.midi:null,
      v:Number.isFinite(e.vel)?clip(e.vel,.05,1):.65,
      d:Number.isFinite(e.d)?clip(e.d*rate,.06,4):.35});
  }
  taps.sort((a,b)=>a.t-b.t);
  return taps;
}

// Find the most supported bass centre, giving weight to length, a strong
// initial attack and the last note. Unpitched contacts still carry time.
function centre(taps){
  const weight=new Map();
  for(const [i,e] of taps.entries()){
    if(e.n===null)continue;
    const key=pc(e.n);
    weight.set(key,(weight.get(key)??0)+e.v*(1+Math.min(1,e.d))+
      (i===0?.9:i===taps.length-1?.55:0));
  }
  return [...weight].sort((a,b)=>b[1]-a[1])[0]?.[0]??null;
}

// Carry a short group across the bar line if the player did. A recurring
// head in 15 sixteenths, for example, shifts one sixteenth on the repeat.
function findCycle(line,meter,grid) {
  for(let j=2;j<=Math.min(10,line.length/2);j++){
    const span=Math.round((line[j].t-line[0].t)*grid)/grid;
    if(span<meter*.6||span>meter*1.2)continue;
    if(line.slice(0,j).every((e,k)=>{
      const f=line[k+j];
      return Math.abs(f.t-e.t-span)<.35/grid&&
        (e.n===null||f.n===null||pc(e.n)===pc(f.n));
    }))return span;
  }
  return meter;
}

// Unfinished notes have the same provisional weight as a new attack.
export function currentCentre(notes,period){
  return centre(read(notes,1/period).slice(-40));
}

export function reply({notes,bpm=112,meter=4,style='prog',turn=0,root=null,previous=[]}={}){
  if(!Number.isFinite(bpm)||bpm<20||bpm>360||
    (!Number.isInteger(meter)&&meter!==3.5)||meter<2||meter>16)
    throw RangeError('Check tempo and metre');
  const rate=bpm/60,span=2*meter;
  const line=read(notes,rate).slice(-40);
  if(!line.length)return {events:[],description:'Listening for the next phrase.'};
  const old=read(previous,rate).filter(e=>e.n!==null).slice(-6);
  const heard=line.filter(e=>e.n!==null),last=heard.at(-1);
  const home=pitched(root)?pc(root):centre(line);
  const prog=style==='prog',rock=style==='rock',funk=style==='funk';
  const jazz=style==='jazz',bossa=style==='bossa',soul=style==='soul';
  const grid=jazz?6:4;
  const light=jazz||bossa;
  const waltz=jazz&&meter===3;
  const push=turn%2===1;
  const cycle=findCycle(line,meter,grid);
  const shift=cycle-meter;
  const energy=line.reduce((a,e)=>a+e.v,0)/line.length;
  const colour=heard.map(e=>pc(e.n-home));
  const pedal=colour.length>=3&&colour.filter(n=>n===0).length>=.42*colour.length;
  const minor=colour.includes(3)||(!colour.includes(4)&&(prog||colour.includes(8)));
  const third=minor?3:4;
  const ninth=prog&&colour.includes(1)?1:2;
  const seventh=colour.includes(10)||minor||funk||rock?10:11;
  const floor=meter-Math.min(.6,meter/4);
  const split=span-1;
  const events=[];
  const scaled=v=>clip(v*(.75+.35*energy),.1,.98);
  const ms=n=>n*rate/1000;

  // Keep the last cell intact. If the call ended on an isolated hit,
  // carry across the preceding gap instead of collapsing it to one note.
  const tail=line.at(-1).t;
  const cell=line.filter(e=>tail-e.t<cycle-.06);
  const onset=cell[0].t;
  const taps=cell.map(e=>{
    const q=Math.round((e.t-onset)*grid)/grid;
    return {...e,b:q+clip(e.t-onset-q,-.06,.06)*.35};
  }).filter((e,i,a)=>!i||e.b-a[i-1].b>.08);
  const gaps=taps.map((e,i)=>({at:e.b,end:taps[i+1]?.b??meter}))
    .sort((x,y)=>(y.end-y.at)-(x.end-x.at));
  const space=gaps[0];
  const answerAt=clip(Math.round((space.at+.55*(space.end-space.at))*grid)/grid,
    .25,meter-.45);
  const strongest=taps.slice(1).sort((a,b)=>b.v-a.v)[0]??taps[0];

  // Allocate the limbs independently. The right hand keeps time, while
  // the kick can follow the returning accent across a stable backbeat.
  const limbs={};
  function drum(lane,b,v){
    if(b<0||b>=span-.04)return;
    const limb=lane==='K'?'foot':lane==='S'||lane==='T'||lane==='F'?'left':'right';
    const hits=limbs[limb]??=[];
    if(hits.some(t=>Math.abs(t-b)<ms(105)))return;
    hits.push(b);
    events.push({part:'drums',lane,b,d:Math.min(span-b,.16),vel:scaled(v)});
  }
  function foot(b,v){
    if(b<=span-.3)drum('K',b,v);
  }
  for(let bar=0;bar<2;bar++){
    const first=bar*meter;
    if(!bar||!shift)foot(first,light?.5:.91);
    const half=prog&&(pedal||meter%2===1);
    const pulse=meter===3.5?[0,1.5,2.5]:Array.from({length:meter},(_,j)=>j);
    for(const [j,position] of pulse.entries()){
      const beat=first+position;
      const force=(light?.59:.75)*(j%2?.81:1);
      const accent=half?j===Math.floor(meter/2):j%2===1;
      if(accent)drum('S',beat+ms(light?11:soul?19:7),light?.43:.87);
      if(bar===1&&j===pulse.length-1)continue;
      const cymbal=prog||jazz?'R':'H';
      drum(!bar&&!j&&prog&&energy>.7?'C0':cymbal,beat+ms(j%2?3:0),force);
      if(meter!==3.5&&(jazz?j%2:!half))
        drum(cymbal,beat+(jazz?.655:soul?.55:.5)+ms(j%2?7:1),force*.66);
    }
    if(bossa)foot(first+meter/2,.48);
    if(jazz)drum('S',first+answerAt,.34);
    if(bar&&prog)drum('F',split-.48,.62);
    if(!bar&&funk)drum('S',answerAt,.29);
  }
  for(const [j,e] of taps.entries()){
    if(j&&e.v>=energy*.95&&!light)foot(e.b,.44+.44*e.v);
    if(e.b+cycle<split&&(e===strongest||j===0||prog&&pedal&&e.v>energy))
      foot(e.b+cycle,light?.49:.47+.44*e.v);
  }
  foot(split,.74);

  if(home===null)return {events:events.sort((a,b)=>a.b-b.b),
    description:'The drummer follows the accents while the harmony stays open.'};
  const bass=near(home,prog?29:35);
  const oldMove=old.length>1?old.at(-1).n-old.at(-2).n:0;
  const tailMove=heard.length>1?last.n-heard.at(-2).n:0;
  const bend=oldMove||tailMove;
  const dynamic=.72+.15*(last?.v??energy);
  const bassNotes=[];
  function low(b,n,v,hold){
    if(b<0||b>span-ms(112)||bassNotes.some(e=>Math.abs(b-e.b)<ms(130)))return;
    bassNotes.push({part:'bass',b,d:hold,midi:n<23?n+12:n,vel:scaled(v)});
  }
  // Reserve the landing before fitting any pickups. The bassist answers
  // the departing figure in contrary motion or stays under a pedal.
  low(0,bass+(waltz?2:0),dynamic,light?.83:pedal?1.22:.76);
  low(split+ms(3),bass,dynamic-.06,.81);
  const replyBeat=clip(cycle+ms(soul?14:5),meter-.75,split-.5);
  const away=pedal?0:bend>0?-5:7;
  low(replyBeat,bass+(waltz?-5:away),.78,soul?1.24:.79);
  if(waltz){
    low(1+ms(9),bass+5,.56,.83);
    low(2+ms(4),bass+(minor?8:9),.66,.85);
    low(4+ms(14),bass-1,.58,.92);
  }else low(split-(light?.5:push?.75:.5),bass+(bend>0?ninth:seventh-12),.58,.43);
  if(light&&!waltz){
    for(let j=1;j<split;j+=(bossa?2:1)){
      const n=j%meter;
      if(!n)continue;
      if(bossa)low(j+.48,bass+(j>meter?7:-5),.6,.41);
      else low(j+ms(8),bass+(j>=meter?[7,5,ninth]:[third,7,5])[(j-1)%3],.6,.89);
    }
  }else if(!waltz){
    const fragment=taps.filter((e,j)=>j&&e.b<floor&&
      (e===strongest||e.v>=energy*.96||e.n!==null&&pc(e.n)!==home)&&
      !(pedal&&e.n!==null&&pc(e.n)===home&&pc(taps[j-1].n)===home));
    for(const [i,e] of fragment.entries()){
      const raw=e.n===null?0:pc(e.n-home);
      const degree=raw>7?raw-12:raw;
      low(e.b+ms(soul?18:4),bass+degree,.3+.56*e.v,
        clip(e.d*(pedal?1.3:.94),.23,1.15));
      if(e.b+cycle<split-.45&&(i%2===0||e===strongest))
        low(e.b+cycle+ms(6),bass+(pedal?0:degree===0?7:degree),.35+.42*e.v,.48);
    }
    if(!fragment.length||funk)low(answerAt+ms(4),bass+(funk?12:7),.63,.37);
  }
  bassNotes.sort((a,b)=>a.b-b.b);
  for(const [j,e] of bassNotes.entries()){
    const gap=(bassNotes[j+1]?.b??span)-e.b-ms(8);
    e.d=clip(e.d,ms(107),Math.min(gap,ms(2950)));
    events.push(e);
  }

  // The previous interval influences the arrival. Move the top voice
  // alone while the lower hand keeps a common note under the change.
  const key=near(home,59);
  const voiced=light||soul||funk;
  const tonic=voiced?[third,seventh,12+ninth]:[0,7,12+ninth];
  const suspended=voiced?[5,seventh,12+ninth]:[2,7,12];
  const inner=voiced?third:7;
  const cadence=voiced?[third,seventh,12]:[0,7,12];
  const gestures=[];
  function keys(b,ns,d,v){
    if(b<0||b>span-.15||gestures.some(t=>Math.abs(t-b)<ms(132)))return;
    gestures.push(b);
    for(const [i,n] of ns.entries()){
      const onset=b+ms(i*(bossa?4:8)+((i+turn)%3));
      const top=i===ns.length-1;
      events.push({part:'piano',b:onset,midi:key+n,
        vel:scaled(v*(top?1.13:i?.83:.91)),d:Math.min(d*(top?1.05:.93),span-onset-.015)});
    }
  }
  const closing=split+ms(soul?19:9);
  const arrival=replyBeat+(bossa?.5:prog?.25:0);
  const high=bend>=5?19:bend>0?12+third:bend<=-5?12:12+ninth;
  const distance=old.length>=2?old.at(-1).t-old.at(-2).t:strongest.b*.5;
  const leadTime=Math.min(arrival+clip(distance,.42,1.13),split-.31);
  const spaceForLead=leadTime>arrival+.34;
  const seven=prog&&meter===3.5&&heard.length>=4;
  const flatSecond=prog&&pedal&&ninth===1&&meter===4;
  if(seven){
    // The player has supplied three accents. On the repeat, take the
    // nearest fretted pitches up to the right hand and change the bass.
    const pitchedTaps=taps.filter(e=>e.n!==null);
    const echo=t=>near((pitchedTaps.reduce((best,e)=>!best||Math.abs(e.b-t)<Math.abs(best.b-t)?e:best,null)??last).n,key+12)-key;
    keys(answerAt+ms(8),[0,7,12+ninth],1.13,.48);
    keys(2.51,[echo(2.5)],.34,.38);
    keys(3.5+ms(6),[2,echo(0)],.68,.59);
    keys(4.25+ms(4),[echo(.75)],.44,.44);
    keys(5+ms(9),[echo(1.5)],.52,.55);
    keys(closing,[0,7,bend>0?12+third:12+ninth],.54,.46);
  }else if(flatSecond){
    // Hold the fifth above the low string. Move the top voice a
    // semitone late and leave the last attack to the low instruments.
    keys(answerAt+ms(12),[7,13],1.62,.49);
    keys(3.76,[12],.43,.43);
    keys(4.76,[3,7,15],1.17,.59);
    keys(push?5.75:6,[bend>0?13:10],.57,.51);
  }else if(waltz){
    // The seventh of ii falls a semitone to the third of V.
    // Leave the ninth ringing at the end of the cadence.
    keys(Math.min(answerAt,1.5)+ms(14),[5,12,minor?15:16],1.07,.46);
    keys(2+ms(10),[bend>0?14:12],.53,.39);
    keys(2.66+ms(7),minor?[5,8,11]:[5,11,16],.85,.54);
    keys(3.67+ms(13),[minor?15:17],.37,.44);
    keys(4+ms(4),[12+third],.73,.49);
    keys(closing,[third,minor?10:9,14],.84,.41);
  }else{
    keys(closing-(funk?.25:0),cadence,funk?.24:.71,.48);
    keys(answerAt+ms(soul?21:6),tonic,prog?1.35:funk?.22:.69,.48+.11*energy);
    if(bossa||funk||soul)keys(push?.48:.75,[inner,seventh,12],funk?.19:.37,.44);
    keys(arrival,[suspended[0],suspended[1],high],
      spaceForLead?Math.min(prog?1.09:.56, (leadTime-arrival)*.78):.4,.59);
    if(spaceForLead)keys(leadTime,[bend>=5?12+third:bend>0?12+ninth:12+third],.39,.56);
    if(!funk&&leadTime<split-.83)keys(split-(jazz?.34:.49),[bend>0?12+ninth:seventh],.32,.51);
  }

  events.sort((a,b)=>a.b-b.b);
  const release=new Map();
  for(let j=events.length-1;j>=0;j--){
    const e=events[j];
    if(e.part!=='piano')continue;
    const next=release.get(e.midi)??span;
    e.d=Math.min(e.d,next-e.b-ms(12),ms(2700));
    release.set(e.midi,e.b);
  }
  const description=shift? 'The kick follows the shifting accent while the cymbal keeps steady time.':
    seven?'The piano picks up your accents while the drummer counts three, two, two.':
    waltz?'The bass walks through a ii–V–I. The piano leaves the ninth ringing.':
    pedal?'The bass returns to your repeated note while the piano changes the harmony.':
    oldMove?'The piano answers your previous ending above a moving bass line.':
    'The piano enters in a gap and the bass leads back home.';
  return {events,description};
}
