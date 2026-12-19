// Three strings, recorded at the frets in the score. No synthesis or external requests.
const guitar=(()=>{
  let ctx,output,analysing,loading,voices=new Set(),index=new Map();
  const notes=[[60],[64,65],[67,68,69]];
  async function prepare(){
    const get=async file=>{
      const response=await fetch('/inst/nylon-hd'+file);
      if(!response.ok)throw Error('Missing local instrument');
      return response;
    };
    const meta=await (await get('.json')).json();
    for(const [string,keys] of notes.entries()){
      const zone=m=>meta.zones.find(z=>z.root===m&&z.str===string+3&&z.vlo<.6&&z.vhi>=.6);
      const part=zone(keys[0]).part;
      const audio=await ctx.decodeAudioData(await (await get('-'+part+'.mp3')).arrayBuffer());
      const channel=audio.getChannelData(0);
      let peak=0, shift=0;
      for(let i=meta.mark-3000;i<meta.mark+3000;i++){
        if(Math.abs(channel[i])>peak){peak=Math.abs(channel[i]);shift=i-meta.mark}
      }
      for(const midi of keys){
        const z=zone(midi);
        if(z.part!==part)throw Error('Sample map changed');
        const buf=ctx.createBuffer(1,z.len,meta.sr);
        buf.copyToChannel(channel.subarray(z.start+shift,z.start+shift+z.len),0);
        index.set(midi,{buf,tune:z.tune||0});
      }
    }
  }
  async function ready(){
    if(!ctx){
      ctx=new AudioContext({sampleRate:48000});
      output=ctx.createGain();output.gain.value=.28;
      analysing=ctx.createAnalyser();output.connect(analysing).connect(ctx.destination);
    }
    await ctx.resume();
    if(!loading)loading=prepare().catch(e=>{loading=null;throw e});
    return loading;
  }
  function pluck(midi,t,dur){
    const {buf,tune}=index.get(midi);
    const source=ctx.createBufferSource(),envelope=ctx.createGain();
    source.buffer=buf;source.detune.value=tune;
    const amp=envelope.gain;
    amp.setValueAtTime(0,t);amp.linearRampToValueAtTime(1,t+.002);
    amp.setValueAtTime(1,t+dur);amp.exponentialRampToValueAtTime(.001,t+dur+.14);
    source.connect(envelope).connect(output);
    const voice={source,amp};
    source.onended=()=>voices.delete(voice);
    voices.add(voice);source.start(t);source.stop(t+dur+.15);
  }
  function mute(){
    if(!ctx)return;
    for(const {source,amp} of voices){
      const t=ctx.currentTime;
      amp.cancelScheduledValues(t);amp.setTargetAtTime(0,t,.008);source.stop(t+.05);
    }
    voices.clear();
  }
  function chord(notes,time,duration){notes.forEach((m,i)=>pluck(m,time+i*.021,duration))}
  function peak(){
    if(!ctx)return 0;
    const data=new Float32Array(analysing.fftSize);analysing.getFloatTimeDomainData(data);
    return Math.max(...data.map(Math.abs));
  }
  return {ready,mute,chord,peak,now:()=>ctx?.currentTime||0};
})();
