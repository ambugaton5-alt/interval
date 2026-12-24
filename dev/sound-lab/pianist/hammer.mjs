// Shade the first contact on the existing recording. Finger connections
// use key-up, while a return to the same strings uses the actual damping
// time, including pedal holds. Never move a key or double a sample.
export function hammers({rate}){
  const lowpass=1-Math.exp(-2*Math.PI*1800/rate);
  return (key,index,plan)=>{
    let connected=0,ringing=0;
    for(let i=index-1;i>=0;i--){
      const previous=plan[i];
      const elapsed=(key.frame-previous.frame)/rate;
      if(elapsed>2)break;
      const distance=Math.abs(previous.n-key.n);
      if(!distance){
        const rest=Math.max(0,key.frame-previous.damp)/rate;
        ringing=Math.max(0,1-rest/.085)*Math.exp(-elapsed/1.45)*Math.min(1,previous.v/key.v);
        break;
      }
      if(elapsed<.05||elapsed>.86||distance>5)continue;
      const lift=Math.abs(previous.endFrame-key.frame)/rate;
      connected=Math.max(connected,1-lift/.045);
    }
    const quiet=Math.max(0,Math.min(1,(.76-key.v)/.46));
    const shade=.21*quiet+.08*connected+.07*ringing;
    if(shade===0)return;
    const span=Math.round(rate*(.065+.037*quiet));
    const body=[0,0];
    return {
      end:key.frame+span,
      filter(channel,frame,x){
        body[channel]+=lowpass*(x-body[channel]);
        const t=Math.max(0,frame-key.frame)/span;
        const envelope=(1-t)**2;
        const edge=x-body[channel];
        return x-envelope*(shade*edge+.085*ringing*x);
      }
    };
  };
}
