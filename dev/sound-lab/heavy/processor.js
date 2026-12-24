class Pair extends AudioWorkletProcessor {
  constructor({processorOptions:{score,start}}){
    super();
    this.band=createBand(score,sampleRate);
    this.elapsed=0;
    this.closed=false;
    if(start&&!this.band.start(start))throw Error('Invalid start');
    this.port.onmessage=({data})=>{
      if(data.type==='stop'){this.band.stop();this.closed=true;}
      else if(data.type==='start')this.band.start(data);
      else if(data.type==='change')this.band.queue(data);
    };
  }
  process(inputs,out){
    if(this.closed)return false;
    const state=this.band.status;
    const revision=state.revision,playing=state.playing;
    this.band.render(out[0][0],out[1][0],out[1][1],out[2][0],out[3][0],
      out[4][0],out[5][0],out[6][0],out[7][0]);
    this.elapsed+=out[0][0].length;
    if(this.elapsed>=1536||revision!==state.revision||playing!==state.playing){
      this.port.postMessage(state);
      this.elapsed=0;
    }
    return true;
  }
}
registerProcessor('interval-pair',Pair);
