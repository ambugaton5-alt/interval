class IntervalPocket extends AudioWorkletProcessor {
  constructor({processorOptions:{score,start}}) {
    super();
    this.band=createBand(score,sampleRate);
    this.elapsed=0;
    this.closed=false;
    if(start) this.band.start(start);
    this.port.onmessage=({data})=>{
      if(data.type==='stop'){
        this.band.stop();
        this.closed=true;
      }else if(data.type==='start') this.band.start(data);
      else if(data.type==='change') this.band.queue(data);
    };
  }
  process(inputs,output) {
    if(this.closed) return false;
    const [bass,kit,click,guitar,lead]=output;
    const state=this.band.status;
    const revision=state.revision;
    const wasPlaying=state.playing;
    this.band.render(bass[0],kit[0],kit[1],click[0],guitar?.[0],lead?.[0]);
    this.elapsed+=bass[0].length;
    if(this.elapsed>=2048 || state.revision!==revision || wasPlaying!==state.playing) {
      this.port.postMessage(state);
      this.elapsed=0;
    }
    return true;
  }
}
registerProcessor('interval-pocket',IntervalPocket);
