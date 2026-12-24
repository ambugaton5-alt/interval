// One clock and two independent complete amp/cab captures.
// The chosen input is a DI, and every monitor control follows the amps.
export async function makeRig(ctx,bank,trim,onstate,onerror,options={}){
  if(!ctx.audioWorklet||ctx.sampleRate!==48000)throw Error('Requires a 48 kHz AudioWorklet');
  if(!engines.has(ctx))engines.set(ctx,(async()=>{
    const {NamEngine}=await import('data:text/javascript;base64,'+rig.engine);
    await ctx.audioWorklet.addModule('data:text/javascript;base64,'+rig.worklet);
    await ctx.audioWorklet.addModule('data:text/javascript;charset=utf-8,'+encodeURIComponent(source));
    return new NamEngine(ctx,Uint8Array.from(atob(rig.wasm),c=>c.charCodeAt(0)).buffer);
  })());
  const engine=await engines.get(ctx);
  const amps=[];
  const gain=(value=1)=>{
    const g=ctx.createGain();g.gain.value=value;return g;
  };
  const eq=(type,hz,db=0,q=-3)=>{
    const f=ctx.createBiquadFilter();
    f.type=type;f.frequency.value=hz;f.Q.value=q;f.gain.value=db;return f;
  };
  function drive(slope,bias){
    const shaper=ctx.createWaveShaper();
    shaper.oversample='4x';
    shaper.curve=Float32Array.from({length:16385},(_,i)=>
      .55*(Math.tanh(slope*(i/8192-1)+bias)-Math.tanh(bias)));
    return shaper;
  }
  const {room,tab,...score}=bank;
  const left=gain(),right=gain(),bass=gain(),kit=gain(),click=gain(0),volume=gain();
  const mix=gain(trim),gate=gain(0);
  const mono=gain(0),stereo=gain(1);
  const ir=ctx.createBuffer(4,room[0].length,48000);
  room.forEach((x,c)=>ir.copyToChannel(x,c));
  const send=eq('highpass',190),cv=ctx.createConvolver();
  cv.normalize=false;cv.buffer=ir;
  send.connect(cv).connect(mix);
  let node;
  const stop=()=>{
    if(node){
      node.port.onmessage=null;node.port.postMessage({type:'stop'});node.port.close();
      node.disconnect();node=null;
    }
    cv.disconnect();volume.disconnect();
    for(const amp of amps){amp.disconnect();amp.dispose().catch(()=>{});}
    amps.length=0;
  };
  try{
    const settings=options.paths??['boost','hot'];
    for(const key of settings){
      const amp=await engine.createNode();
      amps.push(amp);
      const json=key==='drive'?rig.clean:rig.distorted;
      if(JSON.parse(json).metadata.gear_type!=='amp_cab')throw Error('Expected full amp and cab');
      const info=await amp.loadModel(json,{slimSize:options.size??.49});
      if(info.expectedSampleRate!==48000)throw Error('Invalid rate');
      amp.onprocessorerror=onerror;
    }
    // Let each context finish its initial fade while transport is idle.
    if(ctx instanceof AudioContext){
      const silence=ctx.createConstantSource();
      silence.offset.value=0;
      const prime=gain(0);
      for(const amp of amps)silence.connect(amp).connect(prime);
      prime.connect(ctx.destination);silence.start();
      await new Promise(resolve=>setTimeout(resolve,65));
      silence.stop();silence.disconnect();prime.disconnect();
      for(const amp of amps)amp.disconnect();
    }
    node=new AudioWorkletNode(ctx,'interval-pair',{
      numberOfInputs:0,numberOfOutputs:8,outputChannelCount:[1,2,1,1,1,1,1,1],
      processorOptions:{score,start:options.start}
    });
    node.onprocessorerror=onerror;
    node.port.onmessage=e=>onstate(e.data);
    node.connect(bass,0);node.connect(kit,1);node.connect(click,2);node.connect(gate.gain,4);
    bass.connect(gain(1.02)).connect(mix);bass.connect(gain(.082)).connect(send);
    kit.connect(mix);kit.connect(gain(.245)).connect(send);
    for(const [side,amp] of amps.entries()){
      const key=settings[side];
      const pickup=gain(),post=gain(0),lane=side?right:left;
      node.connect(pickup,side?5:3);
      // Follow the strings through the release instead of clipping off
      // an already compressed signal when the pick leaves the string.
      const smooth=eq('lowpass',185);
      node.connect(smooth,6+side);
      smooth.connect(post.gain);
      const pre=pickup.connect(eq('highpass',side?102:124))
        .connect(eq('lowshelf',500,-5)).connect(eq('peaking',1050,4.25,.68))
        .connect(eq('highshelf',1700,5));
      if(key==='hot'){
        pre.connect(gain(.043)).connect(amp);
      }else if(key==='boost'){
        pre.connect(eq('peaking',660,3.2,.92)).connect(drive(15,.125))
          .connect(eq('highpass',170)).connect(gain(.013)).connect(amp);
      }else{
        pre.connect(drive(side?31:36,.15)).connect(eq('highpass',90))
          .connect(eq('peaking',1510,2.2,.82)).connect(drive(side?6.2:6.7,-.14))
          .connect(eq('highpass',58)).connect(gain(.66)).connect(amp);
      }
      const color=amp.connect(eq('highpass',76))
        .connect(eq('peaking',97,5.8,1.3)).connect(eq('peaking',side?385:330,-4.3,.98))
        .connect(eq('peaking',side?960:820,-1.6,.95))
        .connect(eq('highshelf',3050,key==='hot'?8.5:9))
        .connect(eq('lowpass',side?8200:7700));
      color.connect(gain(key==='drive'?.36:side?.46:.494)).connect(post).connect(lane);
      const seat=ctx.createStereoPanner();seat.pan.value=side?.79:-.79;
      lane.connect(seat).connect(mix);
      seat.connect(gain(.49)).connect(send);
    }
    mix.connect(gate);
    // Downmix using an explicit mono bus. The monitor button crossfades
    // the difference between that bus and the unchanged programme.
    gate.connect(stereo);click.connect(stereo);
    const folded=gain();
    folded.channelCountMode='explicit';folded.channelCount=1;
    stereo.connect(folded).connect(mono);
    stereo.connect(gain(-1)).connect(mono);
    stereo.connect(volume);mono.connect(volume);volume.connect(ctx.destination);
    return {left,right,bass,kit,click,volume,mono,stop,post:m=>node.port.postMessage(m)};
  }catch(e){stop();throw e;}
}
