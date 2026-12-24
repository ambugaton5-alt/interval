// A quarter-note clock in input seconds. A timestamp belongs to the pick,
// even if its pitch became available several audio blocks later.
const clamp=(x,lo,hi)=>Math.min(hi,Math.max(lo,x));
const median=xs=>xs.sort((a,b)=>a-b)[Math.floor(xs.length/2)];
const fraction=b=>b-Math.floor(b);
const limit=step=>clamp(step,60/190,60/55);

export class Pulse {
  constructor(bpm=112,mode='follow'){
    if(!Number.isFinite(bpm)||bpm<=0||!['follow','chase','steady'].includes(mode))
      throw RangeError('Invalid pulse');
    this.mode=mode;
    this.period=limit(60/bpm);
    this.beat=0;
    this.anchor=null;
    this.history=[];
    this.swing=.5;
    this.offbeats=[];
  }
  get bpm(){return 60/this.period;}
  position(t){return this.beat+(t-this.anchor)/this.period;}
  at(beat){return this.anchor+(beat-this.beat)*this.period;}
  next(floor,unit=1){return this.at(Math.ceil(this.position(floor)/unit)*unit);}
  observe(t,initialBeat=0){
    const h=this.history,last=h.at(-1);
    if(!Number.isFinite(t)||t<0||last&&t<=last.t)throw RangeError('Unordered attack');
    if(!last){
      this.anchor=t;
      this.beat=initialBeat;
    }else{
      const dt=t-last.t;
      const pos=this.position(t);
      // Prefer the eighth pair when the second pick is consistently late.
      // Wait for the following quarter before measuring how late it was.
      const part=fraction(pos);
      const swung=part>=.42&&part<.698&&Number.isInteger(last.b);
      const b=Math.max(last.b+.25,swung?Math.floor(pos)+.5:Math.round(pos*4)/4);
      const before=h.at(-2);
      if(before&&Number.isInteger(b)&&last.b===b-.5&&before.b===b-1){
        const ratio=(last.t-before.t)/(t-before.t);
        if(ratio>.39&&ratio<.71){
          this.offbeats.push(ratio);
          if(this.offbeats.length>6)this.offbeats.shift();
          if(this.offbeats.length>=2)this.swing=clamp(median(this.offbeats.slice()),.48,.68);
        }
      }
      const predicted=this.at(b);
      if(this.mode==='chase'){
        // Experimental control. Refit both speed and phase on every pick.
        this.period=limit(dt/(b-last.b));
        this.anchor=t;
      }else if(this.mode==='follow'){
        const off=fraction(b)===.5;
        const error=t-predicted-(off?this.swing-.5:0)*this.period;
        // Compare like subdivisions over a few beats to reject jitter.
        // Don't turn a single displaced pick or a long rest into a new tempo.
        const samples=[];
        for(const old of h){
          const span=b-old.b;
          if(span<1||span>3.5||!Number.isInteger(span))continue;
          const value=(t-old.t)/span;
          if(Math.abs(value-this.period)<.14*this.period)samples.push(value);
        }
        const weight=off?.12:Number.isInteger(b)?.62:.34;
        const target=samples.length?median(samples):this.period+error*.17;
        const change=clamp((target-this.period)*weight,-.035*this.period,.035*this.period);
        this.period=limit(this.period+change);
        this.anchor=predicted+weight*clamp(error,-.1*this.period,.1*this.period);
      }else this.anchor=predicted;
      this.beat=b;
    }
    h.push({b:this.beat,t});
    if(h.length>20)h.shift();
  }
}
