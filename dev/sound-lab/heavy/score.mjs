// Two independent sets of recordings. Only the original low E on each
// instrument supplies that guitar's mute and the sound of the palm lifting.
import {second} from '../amplified/second.mjs';

export function shapeMute(palm,ring,player,index){
  const opening=index/15;
  // Keep enough headroom for interpolation through the pitch excursion.
  const y=new Float32Array(13440);
  const w=.035+.43*opening;
  // Match the fundamental phase at the front of the two recordings.
  // The bridge DI from the Ibanez sits slightly sharp when damped.
  const start=player?0:29,rate=player?1:1.00625;
  const delay=11+(index*7+player*11)%27;
  const pressure=(player?1:-1)*.0019+.017*(1-opening);
  const at=(x,p)=>{
    const k=Math.floor(p);
    return x[k]+(p-k)*(x[k+1]-x[k]);
  };
  let energy=0,lp=0,body=0;
  for(let i=0;i<y.length;i++){
    const pos=i+pressure*1400*(1-Math.exp(-i/1400));
    const a=at(palm.left,pos)*palm.trim;
    const b=at(ring.left,start+pos*rate)*ring.trim*(.072/.105);
    const mix=w*Math.min(1,i/48,Math.max(0,(7200-i)/2880));
    const value=a+(b-a)*mix;
    // A damped low string has little pick edge in either source. Let
    // the high partials from the same open E through just as the pick
    // releases the string, then shut them down as the palm lands.
    lp+=.115*(b-lp);
    body+=.084*(value-body);
    const lift=Math.min(1,i/42)*Math.exp(-i/(900+opening*1160));
    const bite=(b-lp)*(player?2.25:4.8)*lift*(.65+.83*delay/37);
    // Pick position colours the first few cycles. Keep the recorded
    // contact and vary the balance of its upper partials with the hand.
    const pick=(.16+.28*opening)*Math.max(0,1-i/2600);
    y[i]=value+.67*(value-body)+bite+pick*(value-(i>=delay?y[i-delay]:0));
    if(i<4800)energy+=y[i]*y[i];
  }
  return {root:40,str:0,fret:0,art:'palm',player,derived:true,opening,
    bank:palm.bank,parents:[palm.id??palm.start,ring.id??ring.start],
    contact:palm.contact,left:y,trim:.078/Math.sqrt(energy/4800)};
}

export function arrange(base,sg){
  const samples=[],groups=[],commands=[],keyMap=new Map(),map=new Map(),bass=new Map();
  const store=s=>samples.push(s)-1;
  const original=i=>{
    if(!map.has(i)){
      const s=base.samples[i];
      map.set(i,store(s.bank?{...s,player:0}:s));
    }
    return map.get(i);
  };
  const palettes=[base.samples,sg].map((pool,player)=>{
    const get=art=>pool.find(s=>s.bank&&s.str===0&&s.root===40&&s.art===art);
    const palm=get('palm'),ring=get('ring');
    return Array.from({length:16},(_,i)=>store(shapeMute(palm,ring,player,i)));
  });
  const positions=sg.map(s=>s.art==='ring'?store({...s,player:1}):null);
  function add(e){
    if(!keyMap.has(e.id))keyMap.set(e.id,keyMap.size);
    commands.push({...e,key:keyMap.get(e.id)});
  }
  function guitar(e,player,pass){
    const at=e.beat-36*pass;
    const palm=e.art==='palm',run=at>=26&&at<28;
    const strength=e.velocity;
    const opening=palm?run?.08+.115*(at-26)*4:
      .38+.27*Math.sin(at*4.53+player*2.4+pass*1.94)+(strength-.75)*.8:1;
    const first=run?(at-26)*8:Math.max(0,Math.min(12,Math.round(opening*15)-1));
    const takes=palm?palettes[player].slice(first,first+(run?2:4)):e.takes;
    // Eight sixteenths, progressively less palm pressure. Keep the
    // release of even the last one inside a sixteenth at 124 bpm.
    if(palm)e.duration=run?.107+(at-26)*.044+player*.003:Math.min(.29,e.duration+.07);
    // Two hands, each leaning into a different part of the bar.
    // Keep the sweep of each chord intact.
    const push=.5+.5*Math.cos(at*1.74+pass*1.3+player*Math.PI);
    e.offsetMs+=(player?.85:.35)+push*(run?2.35:4.9);
    const db=palm?.95+13*(strength-.78)+(run?1.1:0):1.65+8*(strength-.75);
    add({...e,takes,opening,player,returnGain:10**(db/20)});
  }
  for(let pass=0;pass<2;pass++){
    const start=96+132*pass;
    for(const src of base.commands){
      if(src.beat<start||src.beat>=start+36)continue;
      const e={...src,beat:src.beat-start+36*pass};
      if(e.lane==='guitar'){
        if(e.art!=='palm')e.takes=e.takes.map(original);
        guitar(e,0,pass);
      }else if(e.lane==='bass'){
        if(!bass.has(e.group))bass.set(e.group,groups.push(base.groups[e.group].map(original))-1);
        add({...e,group:bass.get(e.group),lifts:e.lifts?.map(original)});
      }else{
        // Leave room for the fast upstrokes under the snare build.
        const level=e.lane==='S'&&e.beat%36>=26&&e.beat%36<28?.78:
          ['H','O','C'].includes(e.lane)?1.34:1;
        add({...e,sample:original(e.sample),gain:e.gain*level,
          alternatives:e.alternatives?.map(a=>({...a,sample:original(a.sample),gain:a.gain*level}))});
      }
    }
    for(const e of second(pass)){
      const pos=sg.findIndex(s=>s.str===e.str&&s.fret===e.fr&&s.root===e.n&&s.art===e.art);
      if(pos<0)throw Error('Missing right hand sample '+e.id);
      guitar({...e,beat:e.beat-96+36*pass,lane:'guitar',velocity:e.v,takes:[positions[pos]]},1,pass);
    }
  }
  commands.sort((a,b)=>a.beat-b.beat);
  const tab=base.tab.slice(24).map((row,i)=>row.map(note=>{
    const stroke=commands.find(e=>e.player===0&&e.beat===4*i+note.at&&e.str===note.str);
    return {...note,duration:stroke.duration};
  }));
  return {rate:48000,bpm:100,beats:4,bars:base.bars.slice(24),tab,
    versions:2,electric:true,amplified:true,paired:true,samples,groups,commands,room:base.room};
}
