// Context-independent source data. Decode once per context, outside playback.
export async function prepare(ctx,data,cache){
  if(!ctx.audioWorklet||ctx.sampleRate!==48000)throw Error('Requires 48 kHz AudioWorklet');
  if(!cache.has(ctx))cache.set(ctx,(async()=>{
    const {engine,wasm,worklet,models,bank}=data;
    const {NamEngine}=await import('data:text/javascript;base64,'+engine);
    await ctx.audioWorklet.addModule('data:text/javascript;base64,'+worklet);
    const bytes=b64=>Uint8Array.from(atob(b64),c=>c.charCodeAt(0));
    const processor=new NamEngine(ctx,bytes(wasm).buffer);
    function decode(channel){
      const x=new Int16Array(bytes(channel.data).buffer);
      return Float32Array.from(x,v=>v*channel.scale);
    }
    const buffer=channels=>{
      const b=ctx.createBuffer(channels.length,channels[0].length,48000);
      channels.forEach((x,c)=>b.copyToChannel(x,c));
      return b;
    };
    const rooms=Object.fromEntries(Object.entries(bank.impulses).map(([k,v])=>[k,buffer(v.map(decode))]));
    const phrases=bank.phrases.map(p=>({...p,period:p.seconds-2,channels:p.channels.map(ch=>{
      const x=decode(ch),control=bytes(ch.control);
      const hand=Float32Array.from({length:x.length},(_,i)=>{
        const j=Math.floor(i/48);
        return (control[j]+((control[j+1]??0)-control[j])*(i%48)/48)/155;
      });
      // Only the looped input closes before the next downbeat. The amp,
      // delay lines and room keep ringing across that boundary.
      const loop=x.slice(0,x.length-96000);
      for(let i=0;i<1200;i++)loop[loop.length-1-i]*=.5-.5*Math.cos(Math.PI*i/1200);
      return {di:buffer([x]),loop:buffer([loop]),hand:buffer([hand])};
    })}));
    return {processor,models,rooms,phrases};
  })());
  return cache.get(ctx);
}

export function ceiling(ctx){
  // Transparent through the working range. Reserve the top of the
  // monitor for sudden combinations of bright tone and input boost.
  const curve=Float32Array.from({length:16385},(_,i)=>{
    const x=i/8192-1;
    return Math.abs(x)<.69?x:Math.sign(x)*(.69+.133*Math.tanh((Math.abs(x)-.69)/.133));
  });
  return new WaveShaperNode(ctx,{oversample:'2x',curve});
}

export function createDesk(data){
  const {voices,bank,matches}=data;
  const phrases=bank.phrases.map(({channels,...p})=>({...p,period:p.seconds-2}));
  const cache=new WeakMap();
  let ctx,active,settings,running=false,revision=0,level;
  function position(){
    if(!active)return 0;
    const t=Math.max(0,ctx.currentTime-active.startedAt);
    return active.loop?t%(phrases[active.phrase].seconds-2):t;
  }
  function retire(path){
    if(!path)return;
    path.output.gain.cancelScheduledValues(ctx.currentTime);
    path.output.gain.setTargetAtTime(0,ctx.currentTime,.008);
    setTimeout(()=>path.dispose(),85);
  }
  function stop(){
    revision++;running=false;
    retire(active);active=null;
    setTimeout(()=>{if(ctx&&!running)ctx.suspend().catch(()=>{});},120);
  }
  function fail(error){
    stop();
    desk.onerror?.(error);
  }
  async function select(token){
    const {processor,models,rooms,phrases:parts}=await prepare(ctx,data,cache);
    if(token!==revision)return;
    const {phrase:i,voice:j}=settings;
    const part=parts[i];
    const path=await signal(ctx,processor,models,voices[j],part,rooms,matches[j][i],settings,
      e=>{if(token===revision)fail(e);});
    if(token!==revision){path.dispose();return;}
    path.adjust(settings);
    path.output.connect(level);
    // The network's load fade runs against zeros. Start each new
    // audition on an audio frame shared with the outgoing source.
    const at=Math.ceil((ctx.currentTime+.056)*48000)/48000;
    const old=active;
    let offset=old?.phrase===i?Math.max(0,at-old.startedAt):0;
    if(old?.loop||settings.loop)offset%=part.period;
    if(offset>=part.seconds)offset=0;
    Object.assign(path,{phrase:i,loop:settings.loop,startedAt:at-offset});
    path.start(at,offset,settings.loop,()=>{
      if(active===path&&token===revision){stop();desk.onend?.();}
    });
    active=path;
    path.output.gain.setTargetAtTime(1,at,.006);
    if(old){
      old.output.gain.setTargetAtTime(0,at,.006);
      setTimeout(()=>old.dispose(),160);
    }
  }
  const desk={voices,phrases,stop,position,
    get ctx(){return ctx;},
    get output(){return desk.monitor;},
    set(next){
      const prev=settings;
      settings={...next};
      if(!running)return;
      level.gain.setTargetAtTime(next.level*.01,ctx.currentTime,.01);
      if(next.voice!==prev.voice||next.phrase!==prev.phrase||next.loop!==prev.loop){
        const token=++revision;
        select(token).catch(e=>{if(token===revision)fail(e);});
      }else active?.adjust(next);
    },
    async play(){
      if(!ctx){
        ctx=new AudioContext({sampleRate:48000,latencyHint:'interactive'});
        level=ctx.createGain();
        desk.monitor=level.connect(ceiling(ctx));
        desk.monitor.connect(ctx.destination);
      }
      running=true;
      const token=++revision;
      level.gain.value=settings.level*.01;
      await ctx.resume();
      if(token!==revision)return;
      try{await select(token);}catch(e){if(token===revision){stop();throw e;}}
    }
  };
  return desk;
}
