// Interval beginner mock. Load after bank.js. Time arguments are AudioContext seconds.
(() => {
  'use strict';
  const bank=window.IntervalDemoBank,cache=new Map(),active=new Set(),last=new Map();
  const adjust=[.79,.86,.94,1.04,1.2,1.43,1.69,2.1];
  let ctx,bus;
  function decode(row){
    if(cache.has(row))return cache.get(row);
    const raw=atob(row[1]),b=ctx.createBuffer(1,raw.length*2,bank.sr),out=b.getChannelData(0);
    let older=0,prev=0,step=.00002;
    for(let i=0;i<out.length;i++){
      const n=(raw.charCodeAt(i>>1)>>((i&1)*4))&15,m=n&7;
      const sample=1.66*prev-.68*older+((n&8)?-1:1)*(m+.5)*step;
      older=prev;
      out[i]=prev=sample;
      step=Math.max(1e-7,step*adjust[m]);
    }
    cache.set(row,b);
    return b;
  }
  function tick(accent){
    const key=accent?'accent':'tick';
    if(cache.has(key))return cache.get(key);
    const b=ctx.createBuffer(1,2400,bank.sr),a=b.getChannelData(0);
    for(let i=0;i<a.length;i++){
      const t=i/bank.sr,p=Math.PI*2*t*(accent?1390:1000);
      a[i]=Math.min(1,i/11)*(.75*Math.sin(p)*Math.exp(-83*t)+.35*Math.sin(2.36*p)*Math.exp(-200*t));
    }
    cache.set(key,b);return b;
  }
  function mix(){
    // A little stereo space without a long room tail or a network impulse.
    const input=ctx.createGain(),output=ctx.createDynamicsCompressor();
    output.threshold.value=-8;output.knee.value=8;output.ratio.value=5;
    output.attack.value=.002;output.release.value=.135;
    input.connect(output);output.connect(ctx.destination);
    for(const [seconds,amount,side] of [[.017,.11,-.74],[.029,.074,.66],[.046,.052,-.45],[.063,.037,.42]]){
      const d=ctx.createDelay(.1),gain=ctx.createGain();
      d.delayTime.value=seconds;gain.gain.value=amount;
      input.connect(d);d.connect(gain);
      if(ctx.createStereoPanner){
        const pan=ctx.createStereoPanner();pan.pan.value=side;
        gain.connect(pan);pan.connect(output);
      }else gain.connect(output);
    }
    return {input,output};
  }
  async function unlock(){
    if(!ctx||ctx.state==='closed'){
      ctx=new (window.AudioContext||window.webkitAudioContext)({latencyHint:'interactive'});
      cache.clear();bus=null;
    }
    const resume=ctx.state==='running'?null:ctx.resume();
    if(!bus)bus=mix();
    await resume;
    return ctx.state==='running';
  }
  function mute(note,at){
    if(at>=note.end)return;
    if(note.start>=at){
      note.silent=true;
      note.src.stop(at);
      return;
    }
    // Independent kill gain leaves the contact envelope intact when notes overlap.
    note.kill.gain.cancelScheduledValues(at);
    note.kill.gain.setValueAtTime(1,at);
    note.kill.gain.linearRampToValueAtTime(0,at+.013);
    note.end=at+.014;
    note.src.stop(note.end);
  }
  function schedule(b,rate,at,seconds,level,key,pan){
    if(!bus)bus=mix();
    at=Number.isFinite(at)?Math.max(ctx.currentTime,at):ctx.currentTime;
    const duration=Math.min(seconds,b.duration/rate);
    if(!(duration>0&&level>0))return false;
    const end=at+duration;
    const src=ctx.createBufferSource(),env=ctx.createGain(),kill=ctx.createGain();
    const note={src,kill,start:at,end};
    src.buffer=b;src.playbackRate.value=rate;
    env.gain.setValueAtTime(level,at);
    env.gain.setValueAtTime(level,end-Math.min(duration*.4,.085));
    env.gain.linearRampToValueAtTime(0,end);
    src.connect(env);env.connect(kill);
    if(pan&&ctx.createStereoPanner){
      const p=ctx.createStereoPanner();
      p.pan.value=pan;kill.connect(p);p.connect(bus.input);
    }else kill.connect(bus.input);
    src.onended=()=>{
      active.delete(note);
      if(last.get(key)===note)last.delete(key);
      src.disconnect();env.disconnect();kill.disconnect();
    };
    if(key){
      const prev=last.get(key);
      if(prev&&prev.start<=at)mute(prev,at);
      last.set(key,note);
    }
    active.add(note);src.start(at);src.stop(end);
    return true;
  }
  function play(instrument,string,fret,at,seconds=1.8,velocity=.72){
    if(!ctx||!['guitar','uke'].includes(instrument))return false;
    const row=bank[instrument][string]?.[fret];
    if(!row||!Number.isInteger(fret)||!Number.isInteger(string))return false;
    const level=.82*Math.min(1,Math.max(0,velocity))**1.22;
    const pan=(string-(bank[instrument].length-1)*.5)*.055;
    return schedule(decode(row),2**(row[0]/1200),at,seconds,level,instrument+string,pan);
  }
  function click(at,accent=false){
    if(!ctx)return false;
    return schedule(tick(accent),1,at,.095,accent ? .174 : .126,null,0);
  }
  function stop(){
    if(!ctx)return;
    const t=ctx.currentTime;
    for(const note of active)mute(note,t);
    active.clear();last.clear();
    const prev=bus;
    bus=null;
    if(prev){
      // Cut the old reflections as well, without interrupting the next tap.
      prev.input.gain.setValueAtTime(1,t);
      prev.input.gain.linearRampToValueAtTime(0,t+.014);
      setTimeout(()=>{prev.input.disconnect();prev.output.disconnect()},28);
    }
  }
  window.Pick={unlock,now:()=>ctx?.currentTime??0,play,click,stop};
})();
