// A dry, single guitar input. Time is always measured at the original
// sample rate. Attack detection runs independently from note naming.
import {Strings} from './strings.mjs';
const clamp=x=>Math.max(0,Math.min(x,1));

// A root and fifth also repeat together an octave lower than the
// root. Check for an actual low string at that candidate frequency.
function strength(x,n,period){
  const a=2*Math.cos(2*Math.PI/period);
  let u=0,v=0;
  for(let i=0;i<n;i++){
    const w=x[i]*(1-Math.cos(2*Math.PI*i/n))+a*u-v;
    v=u;u=w;
  }
  return u*u+v*v-a*u*v;
}

// Normalized autocorrelation of the first few cycles after the pick.
// Use a compact low-pass copy and prefer the first strong periodic peak.
function estimate(x,n,rate,score){
  const first=Math.floor(rate/1400),last=Math.min(Math.ceil(rate/20),Math.floor(n*.84));
  let best=0;
  for(let lag=first-1;lag<=last+1;lag++){
    let xy=0,norm=0;
    for(let i=lag;i<n;i++){
      const a=x[i],b=x[i-lag];
      xy+=a*b;norm+=a*a+b*b;
    }
    score[lag]=2*xy/(norm+1e-12);
    if(lag>=first&&lag<=last&&score[lag]>best)best=score[lag];
  }
  for(let i=first;i<=last;i++){
    const a=score[i-1],b=score[i],c=score[i+1];
    if(b<Math.max(.46,.76*best)||b<=a||b<c)continue;
    let period=i+.5*(a-c)/(a-2*b+c);
    // At the lower edge the analysis window contains barely one
    // shared cycle. Require a second peak to support octave correction.
    const ratio=rate/period<39&&score[Math.round(period/2)]>.4 ? .32 : .04;
    const doubled=strength(x,n,period)<ratio*strength(x,n,period/2);
    if(doubled)period/=2;
    if(rate/period<39)return {midi:null,confidence:0};
    const midi=Math.round(69+12*Math.log2(rate/(440*period)));
    return {midi,confidence:clamp(b),doubled};
  }
  return {midi:null,confidence:0};
}

export class Ear {
  constructor(rate=48000,{softPicks=false}={}){
    if(!Number.isFinite(rate)||rate<16000||rate>192000)throw RangeError('Sample rate');
    this.rate=rate;
    this.softPicks=softPicks;
    this.edgeScale=(48000/rate)**2;
    this.delay=Math.round(rate*.068);
    this.refractory=Math.round(rate*.073);
    this.stride=Math.round(rate/8000);
    this.fastK=1-.99**(48000/rate);
    this.slowK=1-.9994**(48000/rate);
    this.rmsK=1-Math.exp(-1/(rate*.003));
    this.lpK=1-Math.exp(-2*Math.PI*1730/rate);
    this.riseK=1-Math.exp(-1/(rate*.012));
    this.samples=new Float32Array(1+Math.ceil(this.delay/this.stride));
    this.score=new Float32Array(this.samples.length);
    this.reset();
  }
  reset(){
    this.strings=new Strings(this.rate/this.stride);
    this.overlap=false;this.ringingUntil=-1;
    this.frame=0;
    this.last=-Infinity;
    this.id=0;
    this.active=false;
    this.pending=false;
    this.fast=this.slow=this.power=this.peak=this.smoothEdge=0;
    this.floor=this.floorEdge=0;
    this.high=false;
    this.lp=this.prev=this.quiet=0;
    this.count=0;
    this.samples.fill(0);
    this.score.fill(0);
  }
  _on(events){
    this.pending=false;
    if(this.peak<.002**2)return;
    const named=estimate(this.samples,this.count,this.rate/this.stride,this.score);
    const change=this.overlap?this.strings.change():null;
    // A very strong second partial on low strings still belongs to
    // its fundamental if the periodicity test supports that octave.
    const useChange=change!=null&&change-12!==named.midi;
    const midi=useChange?change:named.midi,confidence=useChange?.85:named.confidence,doubled=named.doubled;
    // Let that string ring under a subsequent, lower note. A spurious
    // common subharmonic must not switch the detector off immediately.
    if(midi>=this.strings.minimum)this.ringingUntil=this.frame+.5*this.rate;
    this.high=midi>=50&&!doubled;
    this.active=true;
    events.push({k:'on',id:++this.id,t:this.last/this.rate,
      vel:clamp(Math.pow(this.peak,.25)*2.25),midi,confidence});
  }
  _off(events,frame=this.frame){
    if(!this.active)return;
    events.push({k:'off',id:this.id,t:frame/this.rate});
    this.active=false;
  }
  push(block){
    const events=[];
    for(let i=0;i<block.length;i++,this.frame++){
      const s=Number.isFinite(block[i])?block[i]:0;
      const edge=(s-this.prev)**2;
      this.prev=s;
      this.fast+=this.fastK*(edge-this.fast);
      this.slow+=this.slowK*(edge-this.slow);
      this.power+=this.rmsK*(s*s-this.power);
      const delta=this.lpK*(s-this.lp);
      this.lp+=delta;
      if(this.softPicks)this.smoothEdge+=this.fastK*(delta*delta-this.smoothEdge);
      const flux=this.frame%this.stride===0?this.strings.push(this.lp):0;
      // A darker picked note following a high ringing one may never
      // clear its long-term brightness. Also watch for a simultaneous
      // rise from the valley in string energy and pick noise. In the
      // low register and on fifths this can be a held chord beating.
      this.floor=Math.min(this.power,this.floor+(this.power-this.floor)*this.riseK);
      this.floorEdge=Math.min(this.fast,this.floorEdge+(this.fast-this.floorEdge)*this.riseK);
      const gate=this.fast>2.3*this.slow?2.4:4;
      const rebound=this.active&&this.high&&this.fast>gate*this.floorEdge&&this.power>gate*this.floor;
      // A quieter re-entry needs a fresh, pitched-range edge after
      // silence. Never lower the retrigger threshold on a ringing note.
      const soft=this.softPicks&&!this.active&&!this.pending&&this.power>.004**2&&
        this.fast>3.5*this.slow&&this.smoothEdge>this.edgeScale*.00032*this.power;
      const edgeOn=soft||(rebound||this.fast>3.5*this.slow)&&this.fast>Math.max(1e-6,.00052*this.power)||
          !this.active&&this.power>.017**2;
      // Require four cycles of the previous note in a short analysis
      // window. Lower notes and power chords beat across adjacent bins.
      const ringing=this.active&&this.frame<this.ringingUntil&&this.power>Math.max(.003**2,this.peak*.13);
      const extra=ringing&&flux>.17;
      const start=this.frame-(extra&&!edgeOn?64*this.stride:0);
      if(start-this.last>=this.refractory&&(edgeOn||extra)){
        this.overlap=ringing;
        this._off(events,start);
        this.last=start;
        this.pending=true;
        this.peak=this.power;
        this.count=this.quiet=0;
      }
      this.peak=Math.max(this.peak,this.power);
      if(this.pending){
        const age=this.frame-this.last;
        if(age>=this.rate*.008&&age%this.stride===0)this.samples[this.count++]=this.lp;
        if(age>=this.delay)this._on(events);
      }
      if(this.active){
        if(this.power<Math.max(.0009**2,this.peak*.001))this.quiet++;
        else this.quiet=0;
        if(this.quiet>this.rate*.012)this._off(events);
      }
    }
    return events;
  }
  flush(){
    const events=[];
    if(this.pending&&this.frame-this.last>=this.rate*.038)this._on(events);
    this.pending=false;
    this._off(events);
    return events;
  }
}
