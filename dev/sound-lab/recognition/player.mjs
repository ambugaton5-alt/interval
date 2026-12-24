// The recognition host owns the context. Only local, pre-recorded banks
// enter this graph. Every response has a separate gain for interruption.
const kitLevel={K:.46,S:.41,T:.42,M:.41,F:.38,H:.48,R:.48,C:.62,P:.46,B:.37,X:.54};
const clamp=(n,lo,hi)=>Math.max(lo,Math.min(n,hi));
async function get(path){
  const res=await fetch(path);
  if(!res.ok)throw Error('Cannot load '+path+' ('+res.status+')');
  return res;
}

// Decode MP3 as a single strip. Different decoders can leave different
// amounts of leading silence. Align the reference impulse before locating
// any note, even when decodeAudioData resamples to the device rate.
function align(buffer,bank){
  const ratio=buffer.sampleRate/bank.sr;
  const probe=new Float32Array(Math.ceil((bank.mark+1750)*ratio));
  buffer.copyFromChannel(probe,0);
  let peak=0;
  for(let i=1;i<probe.length;i++)if(Math.abs(probe[i])>Math.abs(probe[peak]))peak=i;
  if(Math.abs(probe[peak])<.12||Math.abs(peak-bank.mark*ratio)>1600*ratio)
    throw Error('Missing alignment marker in '+bank.name);
  return peak/buffer.sampleRate-bank.mark/bank.sr;
}
async function loadBank(ctx,path){
  const bank=await (await get('/'+path+'.json')).json();
  const folder='/'+path.split('/')[0]+'/';
  const parts=bank.parts??[{file:'drs.mp3'}];
  const buffers=await Promise.all(parts.map(async({file})=>{
    const raw=await (await get(folder+file)).arrayBuffer();
    const buffer=await ctx.decodeAudioData(raw);
    return {buffer,shift:align(buffer,bank)};
  }));
  for(const z of bank.zones){
    const {buffer,shift}=buffers[z.part??0];
    z.offset=z.start/bank.sr+shift;
    z.duration=z.len/bank.sr;
    if(z.offset<0||z.offset+z.duration>buffer.duration+.002)
      throw Error('Short recording in '+bank.name);
    z.buffer=buffer;
  }
  return bank;
}

function choose(bank,e,previous){
  let choices;
  if(e.part==='drums'){
    const [lane,side]=e.lane;
    choices=bank.zones.filter(z=>z.lane===lane&&
      (lane!=='C'||z.side===Number(side))&&
      (lane!=='H'||!!z.accent===(e.vel>.89)));
  }else{
    choices=bank.zones.filter(z=>e.midi>=z.lo&&e.midi<=z.hi);
  }
  if(!choices.length)throw RangeError('No recorded zone for '+(e.lane??e.midi));
  const distance=z=>Math.abs(z.v-e.vel);
  choices.sort((a,b)=>distance(a)-distance(b));
  const key=e.part==='drums'?e.lane:e.part+e.midi;
  let take=choices[0];
  if(previous.get(key)===take&&choices[1]&&distance(choices[1])<distance(take)+.105)
    take=choices[1];
  previous.set(key,take);
  return take;
}

function plan(banks,events,bpm,at,previous){
  if(!Number.isFinite(bpm)||bpm<=0||!Number.isFinite(at))throw RangeError('Invalid playback clock');
  const beat=60/bpm;
  return events.filter(e=>e.vel!==0).slice().sort((a,b)=>a.b-b.b).map(e=>{
    const {part,b,vel,midi,lane,d}=e,kit=part==='drums';
    if(!Object.hasOwn(banks,part)||!Number.isFinite(b)||!Number.isFinite(vel)||vel<=0||vel>1||
      (kit?!/^(?:[KSTMFHRPBX]|C[01])$/.test(lane):!Number.isInteger(midi)||!Number.isFinite(d)||d<=0))
      throw RangeError('Invalid answer event');
    const bank=banks[part],z=choose(bank,e,previous);
    const speed=kit?1:2**((midi-z.root+(z.tune||0)/100)/12);
    const level=kit?kitLevel[z.lane]:part==='piano'?.26:.35;
    const gain=level*Math.min(2.2,(vel/Math.max(.02,z.v))**1.35);
    const start=at+Math.max(0,b)*beat;
    const available=(z.duration-.002)/speed;
    const attack=kit?.0004:.002;
    // Leave the cymbal's natural ring. Key and string endings carry a
    // register-dependent tail, bounded by the end of this recorded zone.
    const tail=kit?.048:bank.rel[0]+(bank.rel[1]-bank.rel[0])*clamp((midi-36)/60,0,1);
    const span=kit?Math.min(available,2.4):Math.min(available,d*beat+tail);
    const release=start+Math.max(attack,span-tail);
    return {start,end:start+span,speed,gain,attack,release,z};
  });
}

export async function loadPlayer(ctx){
  const [piano,bass,drums]=await Promise.all(['inst/piano','inst/bass','kits/drs'].map(p=>loadBank(ctx,p)));
  const banks={piano,bass,drums};
  const credits=Object.values(banks).map(({attribution,source,license})=>({attribution,source,license}));
  const groups=new Set();
  const grooveTakes=new Map();
  let disposed=false;

  function stop(when=ctx.currentTime,supportOnly=false){
    if(!Number.isFinite(when))throw RangeError('Invalid stop time');
    if(!supportOnly)grooveTakes.clear();
    const at=Math.max(ctx.currentTime,when);
    for(const g of groups){
      if(supportOnly&&!g.support)continue;
      if(g.cut<=at)continue;
      g.cut=at;
      const end=at+.014;
      g.bus.gain.cancelScheduledValues(at);
      g.bus.gain.setValueAtTime(1,at);
      g.bus.gain.linearRampToValueAtTime(0,end);
      for(const voice of g.voices){
        // Do not let a queued stroke slip into the fade. Replacing an
        // earlier scheduled stop must never extend the previous note.
        const until=voice.start>=at?at:end;
        if(voice.end>until){
          voice.src.stop(until);
          voice.end=until;
        }
      }
    }
  }
  function play(events,bpm,startTime=ctx.currentTime,{append=false,support=false}={}){
    if(disposed)throw Error('Player disposed');
    const at=Math.max(startTime,ctx.currentTime);
    const notes=plan(banks,events,bpm,at,append?grooveTakes:new Map());
    if(!append)stop(at);
    if(!notes.length)return at;
    const g={bus:ctx.createGain(),voices:new Set(),cut:Infinity,support};
    g.bus.connect(ctx.destination);
    groups.add(g);
    let last=at;
    for(const {start,end,speed,gain,attack,release,z} of notes){
      const src=ctx.createBufferSource(),env=ctx.createGain();
      src.buffer=z.buffer;
      src.playbackRate.value=speed;
      env.gain.setValueAtTime(0,start);
      env.gain.linearRampToValueAtTime(gain,start+attack);
      env.gain.setValueAtTime(gain,release);
      env.gain.exponentialRampToValueAtTime(gain*.001,end);
      src.connect(env);
      env.connect(g.bus);
      const voice={src,start,end};
      g.voices.add(voice);
      src.onended=()=>{
        src.disconnect();
        env.disconnect();
        g.voices.delete(voice);
        if(!g.voices.size){
          g.bus.disconnect();
          groups.delete(g);
        }
      };
      src.start(start,z.offset);
      src.stop(end);
      last=Math.max(last,end);
    }
    return last;
  }
  function dispose(){
    if(disposed)return;
    disposed=true;
    stop();
    for(const part of Object.keys(banks))delete banks[part];
  }
  const withdraw=()=>stop(ctx.currentTime,true);
  function cancelQueued(){
    const now=ctx.currentTime;
    for(const g of groups)if(g.support)for(const voice of g.voices){
      if(voice.start<now||voice.end<=now)continue;
      voice.src.stop(now);
      voice.end=now;
    }
  }
  return {play,stop,withdraw,cancelQueued,dispose,credits};
}
