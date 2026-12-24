// Offline reference voice for the editable study. No guitar phrase PCM.
export const sampleRate=48000;
export const releaseCurve=Float32Array.from({length:129},(_,i)=>.5+.5*Math.cos(Math.PI*i/128));

// The pack starts at a threshold crossing that can be pick noise, well
// ahead of the pitched attack. Find the first 3 ms with sustained energy.
// Preserve a short lead-in and the full natural tail of each selected take.
export function prepareNote(pcm) {
  const window=144;
  let power=0, onset=0;
  for(let i=0;i<Math.min(pcm.length,2880);i++) {
    power+=pcm[i]**2;
    if(i>=window) power-=pcm[i-window]**2;
    if(i>=window-1 && power>window*(.115*32768)**2) { onset=i-window+1; break; }
  }
  const skip=Math.max(0,onset-288);
  const data=Float32Array.from(pcm.subarray(skip),v=>v/32768);
  for(let i=0;i<Math.min(192,data.length);i++) data[i]*=.5-.5*Math.cos(Math.PI*i/192);
  return {skip,data};
}

export function voiceEvents(events) {
  const slots=new Map(), notes=[];
  for(const e of events) {
    if(e.k==='damp') {
      const held=slots.get(e.s);
      if(held) held.release={time:e.t,seconds:e.relMs/1000};
      slots.delete(e.s);
    } else if(e.k==='pluck') {
      if(slots.has(e.s)) throw Error('Missing string release');
      const note={event:e};
      slots.set(e.s,note);
      notes.push(note);
    } else throw Error('Expected an editable string event');
  }
  return notes;
}

export async function bounce(options,bank,room) {
  const sr=sampleRate;
  const {editableStudy,performance:compile,coverage}=bank.planner;
  const loop=!options.ending;
  const score=editableStudy(options);
  const plans=Array.from({length:loop?3:1},(_,cycle)=>compile(score,{cycle,sr}));
  const length=Math.round(plans[0].length*sr);
  const ctx=new OfflineAudioContext(2,length*plans.length,sr);
  const bus=ctx.createBiquadFilter();
  bus.type='highpass'; bus.frequency.value=65; bus.Q.value=-3;
  bus.connect(ctx.destination);
  const send=ctx.createGain(), cv=ctx.createConvolver();
  send.gain.value=.16;
  cv.normalize=false; cv.buffer=room;
  bus.connect(send).connect(cv).connect(ctx.destination);
  // A stationary filter per string avoids changing the colour during a note.
  const input=Array.from({length:6},(_,s)=>{
    const lp=ctx.createBiquadFilter();
    lp.type='lowpass'; lp.frequency.value=[10500,10000,9500,8700,7400,6800][s];
    lp.Q.value=-3; lp.connect(bus); return lp;
  });
  const events=plans.flatMap((p,i)=>p.events.map(e=>({...e,t:e.t+i*length/sr})));
  const selection=coverage({events},{gtr:bank});
  if(!selection.ready) throw Error('Missing recording for this grip');
  const voices=voiceEvents(events);
  for(const [i,{event:e,release}] of voices.entries()) {
    const zone=bank.zones[selection.notes[i].zone];
    const src=ctx.createBufferSource(), amp=ctx.createGain(), touch=ctx.createGain();
    src.buffer=zone.buffer;
    src.playbackRate.value=2**(zone.tune/1200);
    // Fixed calibration for both the editable loop and full-length study.
    amp.gain.value=.265*(e.v/zone.v)**1.35;
    src.connect(amp).connect(touch).connect(input[e.s]);
    if(release) {
      touch.gain.setValueCurveAtTime(releaseCurve,release.time,release.seconds);
    }
    src.start(e.t);
    if(release) src.stop(release.time+release.seconds);
  }
  const audio=await ctx.startRendering();
  const start=loop?length:0;
  const clip=new AudioBuffer({length,sampleRate:sr,numberOfChannels:2});
  let peak=0,energy=0,seam=0,tail=0;
  for(let c=0;c<2;c++) {
    const x=audio.getChannelData(c).subarray(start,start+length);
    for(let i=0;i<x.length;i++) {
      peak=Math.max(peak,Math.abs(x[i]));
      if(i>=length-sr/4) tail=Math.max(tail,Math.abs(x[i]));
      energy+=x[i]*x[i];
    }
    seam=Math.max(seam,Math.abs(x[0]-x.at(-1)));
    clip.copyToChannel(x,c);
  }
  if(!(peak>.005 && peak<1)) throw Error('Invalid audio level '+peak);
  return {clip,stats:{frames:length,peak,seam,tail,rmsDb:10*Math.log10(energy/(length*2)),notes:voices.length/plans.length}};
}
