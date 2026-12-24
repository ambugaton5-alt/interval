import {Ear} from './ear.mjs';
class DryInput extends AudioWorkletProcessor {
  constructor(options){
    super();
    this.ear=new Ear(sampleRate,options.processorOptions);
    this.until=0;this.peak=0;
    this.zero=new Float32Array(128);
    this.port.onmessage=()=>{this.closed=true;};
  }
  process(inputs,outputs){
    if(this.closed)return false;
    const x=inputs[0]?.[0]??this.zero;
    const events=this.ear.push(x);
    for(let i=0;i<x.length;i++)this.peak=Math.max(this.peak,Math.abs(x[i]));
    if(this.ear.frame>=this.until||events.length||this.pending!==this.ear.pending){
      this.pending=this.ear.pending;
      this.port.postMessage({t:this.ear.frame/sampleRate,wall:currentTime+x.length/sampleRate,
        events,pending:this.ear.pending,peak:this.peak});
      this.until=this.ear.frame+Math.round(sampleRate*.018);
      this.peak=0;
    }
    // Analysis only. Never monitor the connected input.
    outputs[0][0].fill(0);
    return true;
  }
}
registerProcessor('interval-dry-input',DryInput);
