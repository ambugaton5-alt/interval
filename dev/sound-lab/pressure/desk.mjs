// Shared stem desk. Both amp prints run against one clock. Live changes
// alter gains, never the source positions or the timing of the drummer.
export function mixer(ctx,data){
  const sr=48000;
  const gain=(v=1)=>new GainNode(ctx,{gain:v});
  function decode(parts){
    const channels=parts.map(({pcm,scale})=>{
      const src=Uint8Array.fromBase64?Uint8Array.fromBase64(pcm):Uint8Array.from(atob(pcm),x=>x.charCodeAt(0));
      return Float32Array.from(new Int16Array(src.buffer),x=>x*scale);
    });
    const b=ctx.createBuffer(channels.length,channels[0].length,sr);
    channels.forEach((x,i)=>b.copyToChannel(x,i));
    return b;
  }
  const tracks=data.amps.flatMap(p=>p.parts.map(x=>decode([x])));
  tracks.push(decode([data.bass]),decode(data.kit));
  const cv=new ConvolverNode(ctx,{normalize:false});
  cv.normalize=false;cv.buffer=decode(data.room);
  const level=gain(),sum=gain(),stereo=gain(),mono=gain(0);
  mono.channelCountMode='explicit';mono.channelCount=1;
  const send=new BiquadFilterNode(ctx,{type:'highpass',frequency:176,Q:-3});
  send.connect(cv).connect(sum);
  const output=gain();
  sum.connect(stereo).connect(level);
  sum.connect(mono).connect(level);
  level.connect(output);
  const voices=data.amps.map(()=>[gain(),gain()]);
  const channels=[gain(),gain(),gain(),gain()];
  voices.forEach(pair=>pair.forEach((v,i)=>v.connect(channels[i])));
  channels.forEach((ch,i)=>{
    const path=i<2?ch.connect(new StereoPannerNode(ctx,{pan:i?.8:-.8})):ch;
    path.connect(sum);
    path.connect(gain([.29,.29,.078,.33][i])).connect(send);
  });
  const inputs=[...voices.flat(),...channels.slice(2)];
  let first=true;
  function set(s){
    const update=(param,value)=>{
      if(first)param.value=value;
      else param.setTargetAtTime(value,ctx.currentTime,.009);
    };
    voices.forEach((pair,i)=>pair.forEach(v=>update(v.gain,i===s.voice?1:0)));
    const solo=s.solos.some(Boolean);
    channels.forEach((ch,i)=>update(ch.gain,s.mutes[i]||solo&&!s.solos[i]?0:s.levels[i]*.01));
    update(mono.gain,s.mono?1:0);
    update(stereo.gain,s.mono?0:1);
    update(level.gain,s.level*.01*data.trim);
    first=false;
  }
  let lastLoop=-1,slice;
  function start(time,from,loop,done){
    const j=Math.max(0,data.sections.findLastIndex(section=>section.start<=from));
    const sec=data.sections[j];
    if(loop&&lastLoop!==j){
      const a=Math.round(sec.start*sr),n=Math.round(sec.end*sr)-a;
      slice=tracks.map(b=>{
        const part=ctx.createBuffer(b.numberOfChannels,n,sr);
        for(let c=0;c<b.numberOfChannels;c++){
          const y=part.getChannelData(c);
          y.set(b.getChannelData(c).subarray(a,a+n));
          for(let i=0;i<672;i++)y[n-i-1]*=.5-.5*Math.cos(Math.PI*i/672);
          for(let i=0;i<96;i++)y[i]*=i/96;
        }
        return part;
      });
      lastLoop=j;
    }
    const offset=loop?from-sec.start:from;
    const faders=[];
    const sources=(loop?slice:tracks).map((buffer,i)=>{
      const player=new AudioBufferSourceNode(ctx,{buffer,loop});
      const f=gain();
      if(from!==0){
        f.gain.setValueAtTime(0,time);
        f.gain.linearRampToValueAtTime(1,time+.004);
      }
      faders.push(f);
      player.connect(f).connect(inputs[i]);
      player.start(time,offset);
      return player;
    });
    sources[0].onended=done;
    return {
      position(){
        const pos=offset+Math.max(0,ctx.currentTime-time);
        return loop?sec.start+pos%(sec.end-sec.start):Math.min(data.seconds,pos);
      },
      retire(at){
        sources[0].onended=null;
        faders.forEach((f,i)=>{
          f.gain.cancelAndHoldAtTime(at);
          f.gain.linearRampToValueAtTime(0,at+.004);
          sources[i].stop(at+.005);
        });
      }
    };
  }
  return {output,set,start};
}

export function createDesk(data){
  let ctx,mix,settings,path,token=0;
  function halt(){
    token++;
    if(!ctx)return;
    path?.retire(ctx.currentTime);
    path=null;
    mix?.output.gain.setTargetAtTime(0,ctx.currentTime,.004);
    const current=token;
    setTimeout(()=>{if(token===current)ctx.suspend().catch(()=>{});},650);
  }
  function jump(t){
    const at=ctx.currentTime+.024;
    const old=path;
    path=mix.start(at,Math.max(0,Math.min(t,data.seconds-.001)),settings.loop,()=>{
      halt();desk.onend?.();
    });
    old?.retire(at);
  }
  const desk={
    sections:data.sections,seconds:data.seconds,voices:data.voices,
    get output(){return mix?.output;},get ctx(){return ctx;},
    position(){return path?.position()??0;},
    set(next){
      const previous=settings;
      settings=next;
      mix?.set(next);
      if(path&&previous.loop!==next.loop)jump(path.position());
    },
    async play(from=0){
      const id=++token;
      if(!ctx)ctx=new AudioContext({sampleRate:48000,latencyHint:'interactive'});
      await ctx.resume();
      if(id!==token)return;
      if(!mix){
        mix=mixer(ctx,data);
        mix.output.connect(ctx.destination);
      }
      mix.set(settings);
      mix.output.gain.cancelScheduledValues(ctx.currentTime);
      mix.output.gain.setTargetAtTime(1,ctx.currentTime,.004);
      jump(from);
    },
    stop:halt,seek(t){if(path)jump(t);}
  };
  return desk;
}
