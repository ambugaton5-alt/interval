// One complete 48 kHz amp + cab in each path. The final factor sets
// listening level only. All player controls are downstream of this chain.
export function voicings(){
  return {
    clean:{name:'Clean',input:.46,level:2.44,low:55,focus:0,cut:2480,notch:-1.7,top:10300,room:.71},
    edge:{name:'Breakup',input:2.72,level:.62,low:87,focus:1.6,cut:2710,notch:-2.4,top:8600,room:.68},
    crunch:{name:'Crunch',input:1.4,level:.461,low:120,focus:3.5,cut:3060,notch:-2.1,top:8100,room:.56,boost:9.2},
    heavy:{name:'Heavy',input:.066,level:.665,low:115,focus:3.7,cut:3850,notch:-2.8,top:8050,room:.41}
  };
}
export function connectRig(ctx,amp,input,guitar,send,program,gain){
  const p=voicings()[amp.key];
  const sensitive=amp.touch&&amp.key==='crunch';
  if(sensitive){
    // Reserve some range for the quieter half of the pickup.
    p.boost=6.1;
    p.level=.49;
  }
  function eq(type,hz,db=0,q=-3){
    const b=ctx.createBiquadFilter();
    b.type=type;b.frequency.value=hz;b.gain.value=db;b.Q.value=q;
    return b;
  }
  // Low cut before the input. A broad boost lets the pick reach
  // saturation before sub-bass and keeps space for the finger bass.
  let pre=input.connect(eq('highpass',p.low)).connect(eq('peaking',915,p.focus,.68));
  if(p.boost){
    const pedal=ctx.createWaveShaper(), bias=.135;
    pedal.oversample='4x';
    pedal.curve=Float32Array.from({length:16385},(_,i)=>
      .55*(Math.tanh((i/8192-1)*p.boost+bias)-Math.tanh(bias)));
    pre=pre.connect(pedal).connect(eq('highpass',32));
  }
  const cab=pre.connect(gain(p.input)).connect(amp.node);
  const near=cab.connect(eq('highpass',82)).connect(eq('peaking',276,-1.55,.85))
    .connect(eq('peaking',p.cut,p.notch,1.25)).connect(eq('lowpass',p.top)).connect(gain(p.level));
  // The overdriven capture barely changes level when the player digs
  // in. Follow the original touch at the return. A bounded rectifier
  // plus two smoothing stages keeps the carrier out of the control.
  if(amp.key==='heavy'||sensitive){
    const detect=ctx.createWaveShaper(),touch=gain(sensitive?.54:.72);
    detect.curve=Float32Array.from({length:4097},(_,i)=>
      (sensitive?.88:.56)*Math.tanh((sensitive?11:16)*Math.abs(i/2048-1)));
    input.connect(detect).connect(eq('lowpass',29)).connect(eq('lowpass',21)).connect(touch.gain);
    near.connect(touch);
    const seat=ctx.createStereoPanner();
    if(sensitive)seat.pan.value=-.065;
    touch.connect(seat).connect(guitar);
  }else{
    const seat=ctx.createStereoPanner();
    seat.pan.value=-.065;
    near.connect(seat).connect(guitar);
  }
  guitar.connect(program);
  guitar.connect(gain(p.room)).connect(send);
}
