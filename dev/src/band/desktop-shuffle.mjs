// Desktop-only, requested on Play. No synchronous decoding, downloads or
// analysis of raw input on the audio thread. The catalogue is authoritative.
const parts=['drums','bass','gtr'];
const trims=[0.8,0.84,0.68];
const charts=new Map([
  ['v2:blues-shuffle',{part:'boogie',roots:[0,5,0,0,5,5,0,0,7,5,0,7]}],
  ['v2:long-v-blues',{part:'comp',roots:[0,0,0,0,5,5,0,0,7,7,0,7]}]
]);
const tonics=['C','Db','D','Eb','E','F','F#','G','Ab','A','Bb','B'];
function pitchClass(key){
  const name=key.tonic.replace('♭','b').replace('♯','#');
  return tonics.indexOf(({'C#':'Db','D#':'Eb','Gb':'F#','G#':'Ab','A#':'Bb'})[name]||name);
}

export function matches(song,opts){
  const b=song.band;
  const chart=charts.get(song.trackV2Id);
  return !!chart&&pitchClass(song.key)>=0&&song.key.mode==='major'&&
    Number.isFinite(song.tempo)&&song.tempo>=84&&song.tempo<=144&&song.meter==='4/4'&&song.style==='shuffle'&&
    !song.swing&&song.feel==='natural'&&!opts.plan&&!opts.gap&&!song.practice?.gaps&&!song.practice?.speed&&
    b.gtr.part===chart.part&&b.gtr.voice==='crunch'&&b.bass.voice==='finger'&&b.drums.kit==='vintage'&&
    parts.every(p=>!b[p].busy&&!b[p].tone&&!b[p].pack)&&
    song.rigId==='texas_sr_overdrive'&&song.sections.length===2&&song.sections.every((sec,i)=>
      sec.bars===12&&sec.chords.length===12&&sec.energy===(i?5:3)&&
      !sec.parts&&!sec.beat&&!sec.riff&&!sec.neural&&!sec.transition&&sec.fill==null&&
      !Object.values(sec.mute||{}).some(Boolean)&&sec.chords.every((cell,j)=>
        cell.length===1&&cell[0].root===chart.roots[j]&&cell[0].q==='7'&&cell[0].bass==null));
}

// Retain one prepared key/tempo. Superseded requests must not replace a
// more recent selection or keep decoding large files while a slider moves.
let cache;
function voices(ctx,pc,tempo,track){
  if(cache?.pc===pc&&cache.tempo===tempo&&cache.track===track) return cache.pending;
  cache?.cancel();
  const worker=new Worker(new URL('./shuffle-worker.mjs',import.meta.url),{type:'module'});
  const job={pc,tempo,track};
  job.pending=new Promise((resolve,reject)=>{
    const buffers=[];
    let count=0;
    function finish(error){
      clearTimeout(timer);
      worker.terminate();
      job.cancel=()=>{};
      if(error){
        if(cache===job) cache=null;
        reject(error);
      }else resolve(buffers);
    }
    const timer=setTimeout(()=>finish(Error('Session preparation timed out')),12000);
    job.cancel=()=>finish(Error('Selection changed'));
    worker.onerror=e=>finish(Error(e.message||'Session worker failed'));
    worker.onmessage=({data})=>{
      if(data.error) return finish(Error(data.error));
      try{
        const {index,channels}=data;
        const n=Math.ceil((25*240/tempo+3.6)*48000);
        if(channels.length!==2||channels.some(x=>x.length!==n)) throw Error('Truncated session');
        const audio=ctx.createBuffer(2,n,48000);
        channels.forEach((x,i)=>audio.copyToChannel(x,i));
        buffers[index]=audio;
        if(++count===6) finish();
      }catch(e){finish(e)}
    };
    worker.postMessage({pc,tempo,track});
  });
  cache=job;
  return job.pending;
}

export async function prepare(tr,song,opts){
  if(!matches(song,opts)||!tr.ctx) return null;
  const pc=pitchClass(song.key),tempo=song.tempo;
  const track=song.trackV2Id;
  const buffers=await voices(tr.ctx,pc,tempo,track);
  return ()=>new Session(tr,buffers,pc,tempo,track);
}

// Choose between the two performances of the same written bar. Keep
// the opening stable and change the amount of comping in musical pairs.
export function openBacking(choice,mark,cycle,cue){
  if(!choice) return !!cue?.dense;
  const {mode,space=1,variation=1}=choice;
  if(mode==='steady') return space===2;
  if(cue?.dense || (cue?.busy && space>0)) return true;
  const pair=Math.floor(mark.bi/2);
  const chorus=cycle*2+mark.si;
  const player=mark.response?.turn==='Player';
  if(variation===0) return player || (space===2 && pair!==5);
  if(player && space>0) return true;
  // Move the pickup and the breath between the I, IV and turnaround
  // on successive choruses. The final V brings the full trio back in.
  if(mark.bi===11) return false;
  const phase=variation===2 ? mark.bi+2*chorus : pair+chorus;
  return phase%6 >= [5,4,2][space];
}

// Both takes share the bar clock. The sparse guitar drops upstrokes,
// the bass drops ornaments and the drummer plays fills more softly.
export function backingParts(choice,mark,cycle,cue,texas){
  const space=openBacking(choice,mark,cycle,cue);
  if(!texas || !cue || (choice && choice.mode!=='responsive')) return [space,space,space];
  const leaveRoom=cue.busy || cue.dense;
  const pickup=mark.bi===3 || mark.bi===7 || mark.bi===11;
  const bass=cue.playsBass || (space && !pickup && cue.caughtAccentBeat==null);
  return [cue.quietDrumCue || space,bass,leaveRoom || space];
}

class Session{
  constructor(tr,buffers,pc,tempo,track){
    this.track=track;
    this.tr=tr;
    this.buffers=buffers;
    this.pc=pc;
    this.tempo=tempo;
    this.passes=new Set();
    this.mix=tr.ctx.createGain();
    this.monitor=tr.ctx.createGain();
    this.monitor.gain.value=(tr.volume??0.8)/0.8;
    this.mix.connect(this.monitor).connect(tr.outputGate);
    // Both rhythm takes share a performance envelope, independent of
    // the player's fader, mute and the bar-to-bar choice of takes.
    this.rhythm=tr.ctx.createGain();
    this.rhythm.connect(this.mix);
    this.faders=parts.map(part=>{
      const g=tr.ctx.createGain();
      g.connect(part==='gtr'?this.rhythm:this.mix);
      return g;
    });
  }
  makeRoom(gain,beat){
    const at=this.tr.ctx.currentTime,param=this.rhythm.gain;
    param.cancelAndHoldAtTime(at);
    param.setTargetAtTime(gain,at,.015);
    param.setTargetAtTime(1,at+.55*beat,.24*beat);
  }
  setVolume(volume){
    this.monitor.gain.setTargetAtTime(volume/0.8,this.tr.ctx.currentTime,0.004);
  }
  setMix(song){
    for(const [k,p] of parts.entries()){
      const player=song.band[p];
      const vol=player.on?Math.max(0,Math.min(1.22,player.vol/trims[k])):0;
      if(!this.pass) this.faders[k].gain.value=vol;
      else this.faders[k].gain.setTargetAtTime(vol,this.tr.ctx.currentTime,0.008);
    }
  }
  accepts(arr,song,opts){
    const {roots}=charts.get(this.track);
    return arr.engine==='v2'&&song.trackV2Id===this.track&&matches(song,opts)&&pitchClass(song.key)===this.pc&&
      song.tempo===this.tempo&&Math.abs(arr.barSec-240/this.tempo)<1e-6&&
      arr.marks.length===(opts.loop?12:24)&&arr.marks.every((m,i)=>
        m.bi===i%12&&m.si===(opts.loop?(opts.from||0):Math.floor(i/12))&&
        m.chord?.root===roots[i%12]&&m.chord?.q==='7'&&
        Math.abs(m.t-(arr.countIn+i*arr.barSec))<1e-5);
  }
  // A user edit is distinct from an automatic live cue. Keep playing the
  // old pass while its replacement is prepared. Commit to the normal
  // transport edit path only when all six voices share a new clock.
  defer(song){
    const tr=this.tr;
    clearTimeout(this.editTimer);
    this.requested=null;
    if(!matches(song,tr.opts)) return false;
    const pc=pitchClass(song.key),tempo=song.tempo;
    if(this.pc===pc&&this.tempo===tempo&&song.trackV2Id===this.track) return false;
    this.requested=song;
    this.setMix(song);
    this.editTimer=setTimeout(async()=>{
      const current=()=>tr.session===this&&tr.playing&&this.requested===song;
      let buffers;
      try{buffers=await voices(tr.ctx,pc,tempo,song.trackV2Id)}
      catch(error){
        if(!current()) return;
        console.warn('Session change unavailable. Using Band v2.',error);
        tr.stopSession(25);
        tr.update(song);
        return;
      }
      if(!current()) return;
      this.buffers=buffers;
      this.track=song.trackV2Id;
      this.pc=pc;
      this.tempo=tempo;
      this.restarting=true;
      tr.update(song);
      tr.tick();
    },85);
    return true;
  }
  start(){
    const tr=this.tr,{arr,ctx,cycle,sr}=tr;
    const origin=tr.startFrame/sr;
    const start=Math.max(arr.countIn,cycle===0?tr.offsetSec:0);
    const at=Math.max(origin+start,ctx.currentTime+(this.restarting?0.032:0.003));
    const end=origin+arr.length;
    if(end-at<0.04) return;
    const fade=this.restarting?0.025:0.002;
    if(this.restarting){
      for(const old of this.passes) for(const {src,edge} of old.nodes){
        edge.gain.cancelAndHoldAtTime(at);
        edge.gain.linearRampToValueAtTime(0,at+fade);
        src.stop(at+fade);
      }
      this.restarting=false;
    }
    const offset=arr.marks[0].si*12*arr.barSec+at-origin-arr.countIn;
    const next=Math.max(0,Math.floor((at-origin-arr.countIn)/arr.barSec+1e-6));
    const pass={cycle,nodes:[],ended:0,next,origin};
    this.passes.add(pass);
    this.pass=pass;
    this.setMix(tr.song);
    for(const [i,buffer] of this.buffers.entries()){
      const src=ctx.createBufferSource(),level=ctx.createGain(),edge=ctx.createGain();
      src.buffer=buffer;
      src.connect(level).connect(edge).connect(this.faders[i%3]);
      level.gain.value=i<3?1:0;
      edge.gain.setValueAtTime(0,at);
      edge.gain.linearRampToValueAtTime(1,at+fade);
      edge.gain.setValueAtTime(1,Math.max(at+fade,end-0.018));
      edge.gain.linearRampToValueAtTime(0,end);
      pass.nodes.push({src,level,edge});
      src.onended=()=>{
        src.disconnect();level.disconnect();edge.disconnect();
        if(++pass.ended===6) this.passes.delete(pass);
      };
      src.start(at,Math.max(0,offset),end-at);
    }
  }
  schedule(until,v2){
    const {tr}=this,{arr}=tr;
    if(this.restarting||this.pass?.cycle!==tr.cycle) this.start();
    const p=this.pass;
    if(p?.cycle!==tr.cycle) return;
    // All stems already run in sync. Delay the gain choice until one
    // transport tick plus margin before the pickup to hear beat four.
    const horizon=Math.min(until,tr.ctx.currentTime-p.origin+0.16);
    while(p.next<arr.marks.length){
      const bar=p.next;
      const boundary=arr.marks[bar].t-0.075;
      if(boundary>horizon) break;
      p.next++;
      const choice=tr.opts.response?.jam?.choice;
      const steady=tr.opts.response ? choice?.mode==='steady' : tr.opts.steadySession;
      const cue=steady?null:v2.sessionCue(tr,4*(p.cycle*arr.marks.length+bar));
      const scale=Math.min(1.12,cue?.dynVelScale??1);
      const sparse=backingParts(choice,arr.marks[bar],p.cycle,cue,this.track==='v2:blues-shuffle');
      const t=Math.max(p.origin+boundary,tr.ctx.currentTime+0.002);
      const response=arr.marks[bar].response;
      const guitarTurn=response?.partnerInst==='gtr' && response.mode==='trade';
      const rhythm=guitarTurn && response.turn==='Player' ? 0 : scale*(cue?.velScale??1);
      const gains=[scale*(cue?.quietDrumCue?0.94:1),scale,rhythm];
      for(const [i,node] of p.nodes.entries()){
        const target=(i>=3)===sparse[i%3]?gains[i%3]:0;
        node.level.gain.setTargetAtTime(target,t,0.009);
      }
      this.last={cycle:p.cycle,bar,space:sparse[2],sparse,gains,at:t,dynamic:cue?.dynamicLevel||'steady'};
    }
  }
  stop(ms){
    clearTimeout(this.editTimer);
    this.requested=null;
    const t=this.tr.ctx.currentTime;
    const end=t+Math.max(0.004,ms/1000);
    this.mix.gain.setValueAtTime(1,t);
    this.mix.gain.linearRampToValueAtTime(0,end);
    for(const pass of this.passes) for(const {src} of pass.nodes) src.stop(end);
    this.passes.clear();
    setTimeout(()=>{this.mix.disconnect();this.monitor.disconnect()},ms+100);
  }
}
