// This function is embedded verbatim into both the offline renderer and
// the local desk. The capture contains its cabinet. No second IR on it.
export async function signal(ctx,engine,models,voice,phrase,rooms,match,controls,onerror){
  const p=voice,sr=ctx.sampleRate;
  const db=v=>10**(v/20),clock=60/phrase.bpm;
  const drivers=[],tone=[],sources=[],oscillators=[],amps=[],feedback=[];
  const gain=(v=1)=>new GainNode(ctx,{gain:v});
  const eq=(type,frequency,level=0,Q=-3)=>new BiquadFilterNode(ctx,{type,frequency,gain:level,Q});
  const delay=seconds=>new DelayNode(ctx,{maxDelayTime:1,delayTime:seconds});
  const pan=where=>new StereoPannerNode(ctx,{pan:where});
  const output=gain(0),program=gain(),dry=gain(),wet=gain(),effects=gain(),space=gain();
  const tempo=phrase.bpm;
  function oscillator(speed,target,range){
    const wave=new OscillatorNode(ctx,{frequency:speed});
    wave.connect(gain(range)).connect(target);
    oscillators.push(wave);
  }
  function clip(amount,bias){
    return new WaveShaperNode(ctx,{oversample:'4x',curve:Float32Array.from({length:16385},(_,i)=>
      .52*(Math.tanh((i/8192-1)*amount+bias)-Math.tanh(bias)))});
  }
  function dispose(){
    for(const s of [...sources,...oscillators]){
      s.onended=null;
      try{s.stop();}catch{}
      s.disconnect();
    }
    for(const a of amps){a.disconnect();a.dispose().catch(()=>{});}
    for(const f of feedback)f.disconnect();
    output.disconnect();
  }
  try{
    for(const [side,ch] of phrase.channels.entries()){
      const amp=await engine.createNode();
      amps.push(amp);
      amp.onprocessorerror=onerror;
      const info=await amp.loadModel(p.highGain?models.hot:models.clean,{slimSize:.49});
      if(info.expectedSampleRate!==sr)throw Error('Wrong capture rate');
      const audio=new AudioBufferSourceNode(ctx,{buffer:controls.loop?ch.loop:ch.di});
      const hand=new AudioBufferSourceNode(ctx,{buffer:ch.hand});
      sources.push(audio,hand);
      const seat=phrase.channels.length>1?(side?.74:-.74):0;
      audio.connect(pan(seat)).connect(dry);
      // Feed a little more fundamental from the low string to an open
      // clean path. The metal input reserves headroom for the overtones.
      const trim=gain();
      drivers.push(trim.gain);
      let path=audio.connect(eq('highpass',p.low)).connect(eq('highshelf',2150,p.shelf)).connect(trim);
      if(p.comp){
        const snap=p.id==='glass';
        const comp=new DynamicsCompressorNode(ctx,{threshold:snap?-25:-22,knee:9,ratio:p.comp,
          attack:snap?.017:.006,release:snap?.094:.185});
        path=path.connect(comp);
      }
      if(p.highGain){
        if(p.tight){
          // A quieter parallel low shelf preserves the first few partials
          // while the boosted mid band drives the clipping stage.
          const sum=gain();
          path.connect(eq('lowpass',315)).connect(gain(.33)).connect(sum);
          path.connect(eq('highpass',235)).connect(eq('peaking',850,4.7,.7)).connect(sum);
          path=sum;
        }else path=path.connect(eq('lowshelf',440,-3.1)).connect(eq('peaking',715,2.7,.73));
      }else if(p.clip||p.id==='copper'){
        path=path.connect(eq('peaking',p.second?1120:875,p.clip?3.6:1.9,.69));
      }
      if(p.clip)path=path.connect(clip(p.clip,p.bias)).connect(eq('highpass',p.tight?118:48));
      if(p.second)path=path.connect(eq('peaking',1250,2.6,.8)).connect(clip(p.second,-.102)).connect(eq('highpass',55));
      const treble=eq('highshelf',2100);
      tone.push(treble.gain);
      path=path.connect(gain(p.amp)).connect(amp).connect(eq('highpass',p.highGain?57:65))
        .connect(eq('peaking',...p.body,.92)).connect(eq('peaking',...p.focus,.89));
      if(p.highGain){
        path=path.connect(eq('peaking',p.tight?92:116,p.tight?5.7:3.2,1.15))
          .connect(eq('highshelf',side?3290:3020,p.tight?7.5:6.7));
        if(p.tight){
          // Carry the low F# round the mid boost and nonlinear amp. Both
          // bands still close together under the player's palm.
          const blend=gain();
          path.connect(blend);
          audio.connect(eq('highpass',36)).connect(eq('lowpass',135))
            .connect(clip(5,.02)).connect(eq('lowpass',165)).connect(gain(.62)).connect(blend);
          path=blend;
        }
      }
      if(p.clip||p.highGain||p.id==='copper'){
        // The return follows the actual onset and release of the hand
        // driving this amp. All strings in a chord share one envelope.
        const base=p.highGain?0:p.second?.41:.37;
        const follow=gain(base);
        hand.connect(eq('lowpass',p.tight?211:127)).connect(gain(1-base)).connect(follow.gain);
        path=path.connect(follow);
      }
      path.connect(treble).connect(eq('lowpass',p.top)).connect(pan(seat)).connect(program);
    }

    // Filter each echo before the next pass. All feedback gains are
    // fixed below unity, independently of the amount at the output.
    if(p.fx==='tremolo'){
      const pulse=gain(-.5);
      oscillator(tempo/30,pulse.gain,.5);
      program.connect(pulse).connect(effects);
    }else{
      for(const side of [-1,1]){
        const chorus=p.fx==='chorus',echo=p.fx==='echo';
        const time=chorus?(side<0?.014:.019):echo?
          clock*(side<0?.75:p.hall&&p.second?.5:1):p.delay*.001*(side<0?1:1.15);
        const d=delay(time);
        const line=program.connect(d).connect(eq('highpass',chorus?150:220))
          .connect(eq('lowpass',echo?3720:chorus?8100:4930));
        if(chorus)oscillator(side<0?.69:.47,d.delayTime,.00194*side);
        if(echo){
          oscillator(.34,d.delayTime,.00066*side);
          const loop=line.connect(gain(p.second?.21:.34));
          loop.connect(d);
          feedback.push(loop);
        }
        line.connect(pan(.82*side)).connect(gain(chorus?.68:echo?.56:.43)).connect(effects);
      }
    }
    const near=gain();
    program.connect(near);effects.connect(near);
    const cv=new ConvolverNode(ctx,{normalize:false});
    cv.normalize=false;cv.buffer=p.hall?rooms.hall:rooms.room;
    near.connect(eq('highpass',182)).connect(cv).connect(space).connect(wet);
    near.connect(wet);
    const amplitude=gain();
    wet.connect(amplitude).connect(output);
    dry.connect(output);
    let first=true;
    function adjust(s){
      const smooth=(param,value)=>{
        if(first)param.value=value;
        else param.setTargetAtTime(value,ctx.currentTime,.013);
      };
      const delta=(s.drive-p.drive)*.222;
      for(const param of drivers)smooth(param,db(delta));
      for(const param of tone)smooth(param,(s.tone-50)*.153);
      smooth(effects.gain,s.mix*.01);
      smooth(space.gain,s.space*(p.hall?.015:.013));
      const makeup=p.highGain?.08:p.clip?.28:p.id==='copper'?.52:p.comp?.66:.87;
      smooth(amplitude.gain,match.wet*db(-delta*makeup));
      smooth(wet.gain,s.dry?0:1);
      smooth(dry.gain,s.dry?match.dry:0);
      first=false;
    }
    adjust(controls);
    return {output,adjust,dispose,
      start(at,offset,loop,done){
        sources[0].onended=done;
        for(const s of sources){
          s.loop=loop;
          s.loopEnd=phrase.period;
          s.start(at,offset);
        }
        for(const o of oscillators)o.start(at);
      }
    };
  }catch(e){dispose();throw e;}
}
