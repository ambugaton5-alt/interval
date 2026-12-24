// Shared by the live worklet and the offline renderer. The only time base is
// the number of frames actually written. Program changes replace a single
// pending edit. Tails keep their original release and never own future notes.
export function createBand(bank, rate, trace=null) {
  const {commands,samples,groups,bars,beats}=bank;
  const count=bars.length;
  const electric=!!bank.electric,acoustic=!!bank.acoustic;
  const amplified=!!bank.amplified;
  const paired=!!bank.paired;
  if(paired&&(!amplified||!electric||acoustic))throw Error('Invalid guitar pair');
  const stringHistory=new Int32Array(paired?12:6);
  let linked=false;
  if (![44100,48000].includes(rate) || bank.rate!==48000 || !(beats>0) || !count)
    throw Error('Unsupported clock');
  const ratio=bank.rate/rate;
  // Additional arrangements are stored end to end. Only the command window
  // changes on a downbeat. Sample memory and take history remain shared.
  const versions=bank.versions??1, total=count*versions;
  if(versions!==1 && versions!==4 && !(amplified&&versions===2))throw Error('Unsupported arrangements');
  const cuts=new Uint32Array(total+1);
  const kitLanes=new Map();
  const kitIndices=new Uint32Array(commands.length);
  const hitTurns=new Uint32Array(commands.length);
  const gestures=new Array(commands.length);
  let next=0;
  for(let b=0;b<total;b++) {
    cuts[b]=next;
    while(next<commands.length && commands[next].beat<(b+1)*beats){
      const e=commands[next++];
      if(!(e.beat>=b*beats) || (next>1 && commands[next-2].beat>e.beat)) throw Error('Unordered score');
      if(e.lane==='guitar'){
        if(!Number.isInteger(e.str)||e.str<0||e.str>5||!(e.duration>0 && e.velocity>0 && e.velocity<=1)||
          !(e.offsetMs>=0 && e.offsetMs<(acoustic?81:60)) || !e.takes?.length ||
          !e.takes.every(i=>samples[i]?.str===e.str && samples[i].root===e.n &&
            samples[i].art===e.art && (!(electric||acoustic) || samples[i].fret===e.fr) && samples[i].trim>0 && samples[i].left?.length>1))
          throw Error('Invalid guitar contact');
        const palm=e.art==='palm';
        if(paired&&(!(e.returnGain>0&&e.returnGain<=2)||!(e.opening>=0&&e.opening<=1)||
          e.lead||e.takes.some(i=>samples[i].player!==e.player)||
          (e.player!==0&&e.player!==1)))throw Error('Invalid guitar owner');
        const travel=e.move??0;
        const reach=travel?.012+Math.min(.014,travel*.002):palm?.002:e.fr===0?.004:.008;
        const fall=palm?.022:travel?.027:e.fr===0?.107:e.duration<.5?.049:.097;
        if(acoustic && e.art!==(e.lead?'nylon':'steel'))throw Error('Wrong acoustic part');
        gestures[next-1]=paired?{
          bright:pole(14800),body:pole(palm?(e.dir==='up'?1.18:1)*(3550+5200*e.opening):4200+6700*e.velocity**2),
          dark:pole(palm?370:860),reach:Math.round(rate*(palm?.023:.024)),
          damping:time(palm?.007:.005),tail:Math.round(rate*(palm?(e.duration<.2?.024:.05):e.duration>=1?.035:.023))
        }:acoustic?{
          bright:pole(e.lead?3900+e.velocity*5400:2200+e.velocity*9100),
          dark:pole(e.repick?680:e.fr===0?1720:1070),
          reach:e.carry?0:Math.round(rate*(e.repick?.024:e.lead?.008:.014)),
          damping:time(e.repick?.004:.007),
          tail:Math.round(rate*(e.repick?.02:e.move?.042:e.lead?.061:e.fr===0?.124:.081))
        }:amplified?{
          bright:pole((e.dir==='up'?1.14:1)*(palm?1100+21000*e.duration**2:1950+9200*e.velocity**2)),
          dark:pole(palm?330:690),reach:Math.round(rate*(palm?.008:.015)),
          damping:time(palm?.002:.004),tail:Math.round(rate*(palm?.017:e.duration>=1?.035:.023))
        }:electric?{
          bright:pole((e.laid?.85:1)*(e.dir==='up'?1.08:1)*(1700+8600*e.velocity**2)),
          dark:pole(palm?590:travel?810:e.fr===0?1690:1080),
          reach:e.carry?0:Math.round(rate*reach),damping:time(palm?.002:.005),
          tail:Math.round(rate*(fall+.0025*(5-e.str)))
        }:{
          bright:pole((e.laid?.82:1)*(2400+8800*e.velocity*e.velocity)),
          dark:pole(e.art==='palm'?720:1440),damping:time(.004),
          tail:Math.round(rate*(e.art==='palm'?.026:e.duration<.5?.045:.098))
        };
      }else if(e.lane==='bass'){
        const pool=groups[e.group];
        if(!pool?.length || !pool.every(i=>samples[i]?.root===e.n && samples[i].trim>0 &&
           (!e.technique || (samples[i].art??'regular')===e.technique) &&
           samples[i].layer>0 && samples[i].contact>=0 && samples[i].left?.length>1) ||
           !(e.velocity>0 && e.velocity<=1 && e.duration>0)) throw Error('Invalid bass command');
        if(e.lifts && (e.technique!=='regular'||!e.lifts.length||
          !e.lifts.every(i=>samples[i]?.root===e.n && samples[i].art==='rel' &&
            samples[i].trim>0 && samples[i].left?.length>1)))throw Error('Invalid bass release');
      } else {
        const key=samples[e.sample]?.lane ?? e.lane;
        for(const take of [e,...(e.alternatives??[])]){
          const s=samples[take.sample];
          if(!s?.right || (s.lane??e.lane)!==key || !Number.isFinite(take.gain))
            throw Error('Invalid drum command');
        }
        if(!kitLanes.has(key)) kitLanes.set(key,kitLanes.size);
        kitIndices[next-1]=kitLanes.get(key);
      }
    }
  }
  if(next!==commands.length) throw Error('Event outside chart');
  cuts[total]=next;
  let maxEvents=0;
  for(let i=0;i<total;i++)maxEvents=Math.max(maxEvents,cuts[i+1]-cuts[i]);
  const order=new Uint32Array(maxEvents),schedule=new Float64Array(maxEvents);
  let scheduled=0;
  // Amplified arrangements own a mono control output after the room.
  // Schedule closures on this same frame clock, including on a seek.
  let rests,rest=0,cut=Infinity,resume=Infinity,opened=-Infinity;
  const fadeOut=Math.round(rate*.019),fadeIn=Math.round(rate*.0015);
  function nextRest(){
    if(rest<rests.length){
      cut=Math.round(barStart+rests[rest][0]*beatFrames);
      resume=Math.round(barStart+rests[rest][1]*beatFrames);
      rest++;
    }else cut=resume=Infinity;
  }
  const turns=new Uint32Array(groups.length);
  const recent=new Int32Array(kitLanes.size);
  const previous=new Int32Array(commands.length),finger=new Int32Array(groups.length);
  const lastUse=new Int32Array(samples.length);
  let serial=0;
  const voices=Array.from({length:48},()=>({}));
  let active=0, cursor=0, barStart=0, beatFrames=0, boundary=0;
  let first=0, last=count, pending=null, epoch=0, windowBar=0, variant=0, once=false;
  const status={frame:0,bar:0,beat:0,bpm:bank.bpm,revision:0,playing:false,
    bass:0,drums:0,guitar:0,overruns:0,passes:0,variant:0,done:false};
  function pole(hz){return 1-Math.exp(-2*Math.PI*hz/rate);}
  function time(sec){return 1-Math.exp(-1/(sec*rate));}
  // Work backwards so the player knows the space until the next touch.
  // Never borrow a note across an editable bar line. Release seconds stay
  // physical when the beat is stretched. The written gate remains in beats.
  let following=Infinity,nextPitch=-1;
  for(let i=commands.length-1;i>=0;i--){
    const e=commands[i];
    if(e.lane!=='bass')continue;
    const space=Math.min(following,(Math.floor(e.beat/beats)+1)*beats)-e.beat-e.duration;
    const joined=space<.105;
    const held=e.duration>=.7;
    const short=!joined && e.duration<=.32;
    const touch=e.velocity;
    const tail=e.technique==='ghost' ? .049 : e.ghost ? .017+.016*(50-e.n)/22 :
      joined ? .057 : held ? .084+.025*(1-touch) : short ? .032 : .051+.026*(1-touch);
    // For the song, distinguish a same-pitch catch from a move to a
    // different fret. Close the bright band a little before the hand stops
    // the fundamental. The next note still owns its own attack.
    const catchNote=versions>1 && !e.ghost && following-e.beat<.57 &&
      Math.floor(following/beats)===Math.floor(e.beat/beats);
    const repeat=catchNote && nextPitch===e.n;
    const reach=versions===1 || e.ghost ? 0 : repeat?.012:catchNote?.005:held?.025:.014;
    gestures[i]={
      reach:Math.round(rate*reach),
      tail:Math.round(rate*(repeat?.025:tail)),lift:!!e.lifts && space>.145,
      bright:pole((held ? .8 : 1)*(2450+8100*touch)),
      dark:pole(e.ghost ? 610+touch*740 : repeat ? 460 : joined ? 2600 : held ? 1290 : 810),
      damping:time(e.ghost ? .0018 : short ? .003 : .007)
    };
    following=e.beat;
    nextPitch=e.n;
  }
  const dc=pole(24), split=pole(155), colour=pole(3300);
  const pickTime=Math.round(rate*.012),settle=time(.009);
  const bias=Math.tanh(.18);
  const attack=time(.014), release=time(.115), recover=time(.057);
  const kitAttack=time(.011),kitRelease=time(.085);
  let bottom=0,body=0,edge=0,power=0,kick=0,kitPower=0,dcL=0,dcR=0;
  const kitDC=pole(18);
  function valid(p) {
    return Number.isInteger(p.first) && Number.isInteger(p.last) &&
      p.first>=0 && p.last<=count && p.last>p.first &&
      (p.seek===undefined || (Number.isInteger(p.seek) && p.seek>=p.first && p.seek<p.last)) &&
      (p.edits===undefined || (electric && Number.isInteger(p.edits) && p.edits>=0 && p.edits<16)) &&
      (p.variant===undefined || p.variant===0 || (versions===4 && p.variant===1)) &&
      Number.isFinite(p.bpm) && p.bpm>=(acoustic?68:76) && p.bpm<=(acoustic?104:124) &&
      Number.isSafeInteger(p.revision) && p.revision>epoch;
  }
  function apply(p) {
    first=p.first; last=p.last;
    variant=p.variant??0; once=!!p.once;
    if(acoustic)status.trade=!!p.trade;
    if(electric)status.edits=p.edits??(variant?15:0);
    status.bpm=p.bpm;
    status.revision=p.revision;
    beatFrames=60*rate/p.bpm;
  }
  function enter(bar,jump=false) {
    // Once the pickup has begun its resolution is committed. An edit in
    // that bar cannot retroactively change the approach that just sounded.
    linked=(acoustic||electric)&&!jump;
    if(electric && bars[bar].edit!==undefined)status.variant=(status.edits>>bars[bar].edit)&1;
    else if(jump || bar!==bank.resolution)status.variant=variant;
    status.bar=bar;
    windowBar=bar+(versions===1?0:count*(status.variant*2+(status.passes%2)));
    // Preserve fractional samples between bars even at non-integral tempos.
    boundary=Math.round(barStart+beats*beatFrames);
    if(amplified){
      rests=bars[bar].stops;
      rest=0;
      if(jump||resume===Math.round(barStart))opened=Math.round(barStart);
      nextRest();
    }
    // The pick sweeps in physical time, the drummer plays in beats. A later
    // string must never hold up a snare that falls in the middle of a stroke.
    cursor=scheduled=0;
    for(let i=cuts[windowBar];i<cuts[windowBar+1];i++){
      const e=commands[i];
      if(e.loop && !linked)continue;
      if(status.trade && status.passes%2 && e.lead)continue;
      const offset=linked&&e.tie?0:e.offsetMs??0;
      const frame=Math.round(barStart+(e.beat-windowBar*beats)*beatFrames+offset*rate/1000);
      let j=scheduled++;
      while(j>0 && schedule[j-1]>frame){
        schedule[j]=schedule[j-1];order[j]=order[j-1];j--;
      }
      schedule[j]=frame;order[j]=i;
    }
  }
  function stop() {
    active=0; pending=null; status.playing=false;
    bottom=body=edge=power=kick=kitPower=dcL=dcR=0;
    turns.fill(0); hitTurns.fill(0); recent.fill(-1);stringHistory.fill(-1);
    previous.fill(-1);finger.fill(-1);lastUse.fill(0);serial=0;
  }
  function start(p) {
    if(!valid(p)) return false;
    stop();
    epoch=p.revision;
    apply(p);
    barStart=status.frame=status.beat=status.bass=status.drums=status.guitar=status.overruns=status.passes=0;
    status.done=false;
    // Offline NAM has a 1024-frame model swap fade. Prime it from zero
    // before the first scheduled contact and discard the same frame count.
    if(amplified && Number.isSafeInteger(p.preroll) && p.preroll>0)barStart=p.preroll;
    enter(p.seek??first,true);
    status.playing=true;
    return true;
  }
  function queue(p) {
    if(!status.playing || !valid(p)) return false;
    pending={...p};
    epoch=p.revision;
    return true;
  }
  function advance(){
    let bar=status.bar+1,jump=false;
    barStart+=beats*beatFrames;
    if(pending){
      const restart=acoustic&&(!!pending.trade!==status.trade ||
        pending.first!==first || pending.last!==last);
      if(restart)status.passes=0;
      jump=restart || pending.first!==first || pending.last!==last || pending.seek!==undefined;
      apply(pending);
      if(jump)bar=pending.seek??first;
      pending=null;
    }
    if(bar>=last){
      if(once){status.done=true;stop();return;}
      // The twelve-bar study walks B into C over a still-ringing open
      // G. A seek to the same opening has no such predecessor.
      const connected=acoustic&&!jump&&last===12&&first===0;
      bar=first; status.passes++;jump=!connected;
    }
    if(jump)for(let j=0;j<active;j++){
      const v=voices[j];
      if(v.bass || v.guitar)shorten(v,.025);
    }
    enter(bar,jump);
  }
  function shorten(v,seconds){
    const span=Math.round(rate*seconds);
    if(v.end-v.age>span){
      if(v.lift && v.age<=v.liftAt)v.lift=null;
      v.level*=v.age<=v.hold ? 1 : .5+.5*Math.cos(Math.PI*(v.age-v.hold)/(v.end-v.hold));
      v.hold=v.age;
      v.end=v.age+span;
    }
  }
  // The closest recorded layer is chosen during preparation. Within that
  // set avoid both the last contact and last pass at the same written ID.
  // With just two takes immediate repeats would otherwise be unavoidable
  // when changing phase, so move phase only after an intervening pitch.
  function choose(e,pool,options,avoid,rotation){
    let pick=0,score=Infinity;
    for(let k=0;k<options;k++){
      const i=(rotation+k)%options;
      const id=pool?pool[i]:i?e.alternatives[i-1].sample:e.sample;
      const cost=(id===avoid?4:0)+(id===previous[e.key]?2:0)+lastUse[id]/(serial+1);
      if(cost<score){pick=i;score=cost;}
    }
    const id=pool?pool[pick]:pick?e.alternatives[pick-1].sample:e.sample;
    previous[e.key]=id;
    lastUse[id]=++serial;
    return pick;
  }
  function trigger(e,index) {
    const bass=e.lane==='bass',guitar=e.lane==='guitar';
    if (bass || guitar || e.hat) for(let j=0;j<active;j++){
      const v=voices[j];
      if(bass && v.bass) shorten(v,.017);
      if(e.hat && v.open) shorten(v,.021);
      if(guitar && v.guitar && v.str===e.str && v.lead===!!e.lead && v.player===e.player){
        // Across a continuous edit keep the same sample, phase, filter and
        // level. A direct start or seek here needs a fresh quiet stroke.
        if(linked && e.tie && v.carry && v.s.root===e.n){
          const shape=gestures[index];
          v.carry=false;
          v.hold=v.age+Math.round(e.duration*beatFrames);
          v.end=v.hold+shape.tail;
          v.damp=v.hold-shape.reach;
          v.dark=shape.dark;v.damping=shape.damping;
          if(trace)trace(e,status.frame,v.s,v.hold-v.age,status.passes,null,true);
          return;
        }
        v.carry=false;
        shorten(v,.011);
      }
    }
    if(active===voices.length){status.overruns++;return;}
    const v=voices[active++];
    v.bass=bass;
    v.guitar=guitar;v.str=e.str;v.lead=!!e.lead;v.player=e.player;
    v.open=!!e.open;
    v.age=0; v.filter=0;v.lift=null;
    if(guitar){
      const string=paired?e.str+6*e.player:e.str;
      const selected=e.takes[choose(e,e.takes,e.takes.length,electric?stringHistory[string]:-1,0)];
      stringHistory[string]=selected;
      const sample=samples[selected];
      const shape=gestures[index];
      v.s=sample;
      // Broader phrase dynamics on successive passes. Do not vary time
      // independently on each string of the same chord.
      const breath=(electric||acoustic) && status.passes?
        Math.sin((Math.floor(status.bar/2)+status.passes*1.39)*1.73):0;
      v.level=sample.trim*e.velocity**1.17*(1+breath*.065);
      if(paired){
        v.body=shape.body;
        v.returnGain=e.returnGain*(1+breath*.04);
        v.palm=e.art==='palm';
      }
      v.carry=!!e.carry;
      if(v.lead){
        // Model a small, delayed left-hand vibrato on longer fretted
        // notes. The attack and the end position remain sample-aligned.
        v.motion=e.fr && e.duration>.8 ? 4.2+2.5*e.velocity:0;
        v.speed=2*Math.PI*(4.55+.15*(e.fr%5))/rate;
        v.level*=e.n>=79?.75:e.n>=76?.93:1;
      }
      v.hold=Math.max(1,Math.round(e.duration*beatFrames-rate*e.offsetMs/1000));
      v.end=v.hold+shape.tail;
      if(amplified && e.duration>5){
        // Ring into the empty last bar. Use only the available recording,
        // rolling off gradually before the source or the bar runs out.
        v.end=Math.min(v.hold,Math.floor((sample.left.length-2)/ratio));
        v.hold=v.end-Math.round(.82*rate);
      }
      v.damp=Math.max(0,v.hold-(shape.reach??0));
      v.bright=shape.bright;v.dark=shape.dark;v.damping=shape.damping;
      status.guitar++;
    }else if(bass){
      const pool=groups[e.group];
      const turn=turns[e.group]++;
      const selected=versions===1?turn%pool.length:choose(e,pool,pool.length,finger[e.group],turn);
      const sample=samples[pool[selected]];
      finger[e.group]=pool[selected];
      v.s=sample;
      v.level=sample.trim*(e.velocity/sample.layer)**1.18;
      // Shape the entire four-bar answer together. Keep the first statement
      // and the written downbeats fixed. No per-hit random time offsets.
      const lean=versions===1 || !status.passes || e.beat%beats===0 ? 0 :
        Math.sin((Math.floor(status.bar/4)+status.passes*1.75)*1.71);
      v.level*=1+lean*.034;
      const contact=sample.contact/ratio;
      const hold=e.technique==='ghost'?contact+rate*(.033+.018*e.velocity):
        e.ghost ? contact+rate*(.006+.013*e.velocity) : e.duration*beatFrames*(1-lean*.056);
      const shape=gestures[index];
      v.hold=Math.round(hold);
      v.end=v.hold+shape.tail;
      // Keep the first finger contact. Lose upper partials before the
      // fundamental as the hand returns to a ringing string.
      v.damp=e.technique==='ghost'?v.hold:
        e.ghost ? Math.round(contact+rate*.007) : Math.max(0,v.hold-shape.reach);
      if(shape.lift){
        // A release is bound to the pluck's private age. A seek or early
        // restrike cancels it without keeping a delayed slot reference.
        v.lift=samples[e.lifts[hitTurns[e.key]++%e.lifts.length]];
        v.liftAt=v.hold;
        v.liftLevel=v.lift.trim*e.velocity;
      }
      v.bright=shape.bright;
      v.dark=shape.dark;
      v.damping=shape.damping;
      status.bass++;
    }else{
      const lane=kitIndices[index];
      const options=1+(e.alternatives?.length??0);
      let selection=versions===1?hitTurns[index]++%options:choose(e,null,options,recent[lane],0);
      let take=selection ? e.alternatives[selection-1] : e;
      if(options>1 && recent[lane]===take.sample){
        selection=(selection+1)%options;
        take=selection ? e.alternatives[selection-1] : e;
      }
      recent[lane]=take.sample;
      v.s=samples[take.sample];v.level=take.gain;
      v.hold=Infinity;v.end=Infinity;
      status.drums++;
      if(e.lane==='K') kick=1;
    }
    v.length=Math.floor((v.s.left.length-1)/ratio);
    if(trace)trace(e,status.frame,v.s,v.hold,status.passes,v.lift);
  }

  // Write the programme before monitor, click or faders. User volume cannot
  // alter the amp input, the kit compressor, or take selection.
  function render(bass, left, right, click, guitar, lead, other, touchL, touchR) {
    for (let i=0;i<bass.length;i++,status.frame++){
      if(status.playing && status.frame>=boundary) advance();
      if(!status.playing){
        bass.fill(0,i);left.fill(0,i);right.fill(0,i);
        if(click)click.fill(0,i);
        if(guitar)guitar.fill(0,i);
        if(lead)lead.fill(0,i);
        if(paired){other.fill(0,i);touchL.fill(0,i);touchR.fill(0,i);}
        return;
      }
      let gate=1;
      if(amplified){
        if(status.frame>=resume){opened=resume;nextRest();}
        if(status.frame<opened||status.frame>=cut){
          if(status.frame===cut){
            active=0;
            bottom=body=edge=power=kick=kitPower=dcL=dcR=0;
          }
          gate=0;
        }else if(cut-status.frame<fadeOut)gate=.5-.5*Math.cos(Math.PI*(cut-status.frame)/fadeOut);
        else if(status.frame-opened<fadeIn)gate=.5-.5*Math.cos(Math.PI*(status.frame-opened)/fadeIn);
      }
      while(cursor<scheduled && schedule[cursor]<=status.frame){
        const index=order[cursor++];
        trigger(commands[index],index);
      }
      let mono=0, l=0, r=0, strings=0, nylon=0, second=0, levelL=0,levelR=0;
      for(let j=0;j<active;){
        const v=voices[j];
        if(v.age>=v.length || v.age>=v.end){
          voices[j]=voices[--active]; voices[active]=v;
          continue;
        }
        const a=v.age++;
        let pos=a*ratio;
        if(v.lead && v.motion && a>rate*.18){
          const ramp=Math.min(1,(a-rate*.18)/(rate*.19),Math.max(0,(v.hold-a)/(rate*.084)));
          pos+=v.motion*ramp*Math.sin((a-rate*.18)*v.speed);
        }
        const k=Math.floor(pos),t=pos-k;
        const gl=v.s.left, gr=v.s.right;
        const x=gl[k]+(gl[k+1]-gl[k])*t;
        let gain=v.level;
        if(a>v.hold) gain*=.5+.5*Math.cos(Math.PI*(a-v.hold)/(v.end-v.hold));
        if(v.bass || v.guitar){
          if(a>=v.damp)v.bright+=v.damping*(v.dark-v.bright);
          else if(paired&&v.guitar&&a>pickTime)v.bright+=settle*(v.body-v.bright);
          v.filter+=(x-v.filter)*v.bright;
          if(paired&&v.guitar){
            // A single return envelope per stroke, owned by that player's
            // ringing strings. A chord must never sum three control gains.
            const progress=Math.min(1,a/v.hold);
            const attack=1+.34*Math.max(0,1-a/(4*pickTime))**2;
            const decay=v.palm?1-.48*progress:1-.26*progress;
            const level=v.returnGain*attack*decay*(gain/v.level);
            if(v.player===1){second+=gain*v.filter;levelR=Math.max(levelR,level);}
            else{strings+=gain*v.filter;levelL=Math.max(levelL,level);}
          }else if(v.lead)nylon+=gain*v.filter;
          else if(v.guitar)strings+=gain*v.filter;
          else{
            mono+=gain*v.filter;
            if(v.lift && a>=v.liftAt){
              const p=(a-v.liftAt)*ratio,k=Math.floor(p),pcm=v.lift.left;
              if(k+1<pcm.length){
                const fade=Math.min(1,(v.end-a)/(rate*.018));
                mono+=v.liftLevel*fade*(pcm[k]+(pcm[k+1]-pcm[k])*(p-k));
              }
            }
          }
        }else{
          l+=gain*x;
          r+=gain*(gr[k]+(gr[k+1]-gr[k])*t);
        }
        j++;
      }
      if(guitar)guitar[i]=strings;
      if(lead)lead[i]=amplified?gate:nylon;
      if(paired){other[i]=second;touchL[i]=levelL;touchR[i]=levelR;}
      bottom+=dc*(mono-bottom);
      const clean=mono-bottom;
      body+=split*(clean-body);
      const mid=clean-body;
      // Parallel asymmetric drive retains a centre fundamental and adds
      // upper partials without sending sub-bass through a full-band clipper.
      const drive=mid+.23*body;
      edge+=colour*((Math.tanh(7*drive+.18)-bias)/7-edge);
      const y=body*(.91-.085*kick)+.70*mid+.63*edge;
      kick*=1-recover;
      power+=(y*y-power)*(y*y>power?attack:release);
      bass[i]=y/Math.sqrt(Math.sqrt(1+power/.008));

      dcL+=kitDC*(l-dcL);dcR+=kitDC*(r-dcR);
      l-=dcL;r-=dcR;
      const d=.5*(l*l+r*r);
      kitPower+=(d-kitPower)*(d>kitPower?kitAttack:kitRelease);
      const g=1/Math.sqrt(Math.sqrt(1+kitPower/.024));
      left[i]=l*g;right[i]=r*g;
      if(click){
        const beat=Math.floor((status.frame+.5-barStart)/beatFrames);
        const t=(status.frame-Math.round(barStart+beat*beatFrames))/rate;
        click[i]=t>=0 && t<.035 ? .045*Math.sin(2*Math.PI*(beat?1150:1650)*t)*Math.exp(-180*t) : 0;
      }
    }
    status.beat=(status.frame-barStart)/beatFrames;
  }
  return {start,queue,stop,render,status};
}
