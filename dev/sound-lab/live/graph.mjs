// Shared by the offline print, live graph and browser checks. On local-file
// handlers without worklets the same clock can fill a larger JS audio block.
export async function loadReader(ctx,source) {
  if(!ctx.audioWorklet) return false;
  // Local files can have an opaque origin. Chrome rejects blob:null worklet
  // modules there, while a self-contained data module stays loadable.
  await ctx.audioWorklet.addModule('data:text/javascript;charset=utf-8,'+encodeURIComponent(source));
  return true;
}

export function createGraph(ctx,bank,trim,worklet,start,report,onerror,amp=null) {
  const {room,clean,tab,...score}=bank;
  const acoustic=!!score.acoustic;
  const amplified=!!score.amplified;
  if(!!clean!==!!amp)throw Error('Missing guitar signal path');
  const gain=(v=1)=>{const g=ctx.createGain();g.gain.value=v;return g;};
  const bass=gain(),kit=gain(),click=gain(0),program=gain(trim),volume=gain();
  const cv=ctx.createConvolver();
  cv.normalize=false;
  const ir=ctx.createBuffer(4,room[0].length,bank.rate);
  room.forEach((x,c)=>ir.copyToChannel(x,c));
  cv.buffer=ir;
  const send=ctx.createBiquadFilter();
  send.type='highpass';send.frequency.value=160;send.Q.value=-3;
  bass.connect(gain(.105)).connect(send);
  kit.connect(gain(amplified?.27:score.electric?.41:.31)).connect(send);
  send.connect(cv).connect(program);
  bass.connect(gain(acoustic?.81:1)).connect(program);
  kit.connect(gain(acoustic?.76:1)).connect(program);
  const guitar=gain(),pickup=gain(amplified?1:.43);
  const lead=gain();
  if(acoustic){
    // Keep the two real bodies and seats distinct. All paths, including
    // the shared room, see the same input gain in live and offline use.
    function seat(input,where,hz,wet){
      const high=ctx.createBiquadFilter(),pan=ctx.createStereoPanner();
      high.type='highpass';high.frequency.value=hz;high.Q.value=-3;
      pan.pan.value=where;
      input.connect(high).connect(pan).connect(program);
      pan.connect(gain(wet)).connect(send);
    }
    seat(guitar,-.33,92,.44);
    seat(lead,.18,87,.57);
  }
  if(amplified){
    amp.node.onprocessorerror=onerror;
    amp.route(ctx,amp,pickup,guitar,send,program,gain);
  }else if(amp){
    const high=ctx.createBiquadFilter(),pan=ctx.createStereoPanner();
    high.type='highpass';high.frequency.value=84;high.Q.value=-3;
    pan.pan.value=-.12;
    amp.node.onprocessorerror=onerror;
    pickup.connect(amp.node).connect(high);
    if(score.electric){
      // Give the bridge pickup a softer edge. One low, band-limited
      // reflection across from the amp fills the short gaps in the part.
      const tone=ctx.createBiquadFilter(),wall=ctx.createBiquadFilter();
      tone.type='peaking';tone.frequency.value=2750;tone.gain.value=-2.3;tone.Q.value=.7;
      wall.type='lowpass';wall.frequency.value=2150;wall.Q.value=-3;
      pan.pan.value=-.19;
      const other=ctx.createStereoPanner(),echo=ctx.createDelay(.12);
      other.pan.value=.72;echo.delayTime.value=.081;
      high.connect(tone).connect(pan);
      tone.connect(wall).connect(echo).connect(other).connect(gain(.122)).connect(guitar);
    }else high.connect(pan);
    pan.connect(guitar);
    guitar.connect(program);
    guitar.connect(gain(score.electric?.55:.24)).connect(send);
  }
  const closure=amplified?gain(0):null;
  if(closure)program.connect(closure).connect(volume);
  else program.connect(volume);
  click.connect(volume);
  volume.connect(ctx.destination);
  let node,post,close;
  if(worklet){
    node=new AudioWorkletNode(ctx,'interval-pocket',{
      numberOfInputs:0,numberOfOutputs:acoustic||amplified?5:amp?4:3,outputChannelCount:acoustic||amplified?[1,2,1,1,1]:amp?[1,2,1,1]:[1,2,1],
      processorOptions:{score,start}
    });
    node.onprocessorerror=onerror;
    node.port.onmessage=e=>report(e.data);
    node.connect(bass,0);node.connect(kit,1);node.connect(click,2);
    if(amp)node.connect(pickup,3);
    if(closure)node.connect(closure.gain,4);
    if(acoustic){node.connect(guitar,3);node.connect(lead,4);}
    post=m=>node.port.postMessage(m);
    close=()=>{node.port.onmessage=null;node.port.postMessage({type:'stop'});node.port.close();};
  }else{
    const engine=createBand(score,ctx.sampleRate);
    if(start)engine.start(start);
    const width=acoustic||amplified?6:amp?5:4;
    node=ctx.createScriptProcessor(1024,0,width);
    const split=ctx.createChannelSplitter(width),stereo=ctx.createChannelMerger(2);
    node.connect(split);
    split.connect(bass,0);split.connect(stereo,1,0);split.connect(stereo,2,1);split.connect(click,3);
    stereo.connect(kit);
    if(amp)split.connect(pickup,4);
    if(closure)split.connect(closure.gain,5);
    if(acoustic){split.connect(guitar,4);split.connect(lead,5);}
    node.onaudioprocess=({outputBuffer:b})=>{
      engine.render(b.getChannelData(0),b.getChannelData(1),b.getChannelData(2),b.getChannelData(3),
        amp||acoustic?b.getChannelData(4):undefined,acoustic||amplified?b.getChannelData(5):undefined);
      report(engine.status);
    };
    post=m=>m.type==='start'?engine.start(m):engine.queue(m);
    close=()=>{engine.stop();node.onaudioprocess=null;};
  }
  function stop(){
    close();
    node.disconnect();
    cv.disconnect();
    volume.disconnect();
    amp?.dispose?.();
  }
  return {post,stop,kit,bass,guitar,lead,volume,click,program};
}
