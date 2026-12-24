// Optional soundtrack for the scripted Common tones regression. Tap the
// disposable page's Band master only. No device or browser capture.
'use strict';
const fs=require('node:fs'), path=require('node:path'), assert=require('node:assert/strict');

async function capture(page, dir) {
  await page.waitForFunction(()=>IntervalBand.primeVoice() && IntervalBand.transport.outputGate &&
    IntervalBand.transport.ctx.state==='running');
  await page.evaluate(async ()=>{
    const {ctx,outputGate}=IntervalBand.transport;
    // Buffer stereo in the render thread, then transfer blocks to the
    // test page. The extra output remains zero throughout.
    const code=`
    class Take extends AudioWorkletProcessor {
      constructor() {
        super();
        this.port.onmessage=()=>{ this.flush(); this.port.postMessage(null); this.done=true; };
      }
      flush(){
        if(this.i)this.port.postMessage({start:this.start,n:this.i,data:this.buf},[this.buf.buffer]);
        this.i=0;
      }
      process(inputs) {
        if(this.done)return false;
        const a=inputs[0],l=a[0],r=a[1]||l;
        if(!this.i){this.buf=new Float32Array(32768);this.i=0;this.start=currentFrame;}
        for(let i=0;i<(l?.length||128);i++){
          this.buf[this.i++]=l?.[i]||0;
          this.buf[this.i++]=r?.[i]||0;
        }
        if(this.i===this.buf.length)this.flush();
        return true;
      }
    }
    registerProcessor('interval-take',Take);`;
    const url=URL.createObjectURL(new Blob([code],{type:'text/javascript'}));
    try { await ctx.audioWorklet.addModule(url); } finally { URL.revokeObjectURL(url); }
    const node=new AudioWorkletNode(ctx,'interval-take',{outputChannelCount:[2]});
    const blocks=[], offsets=[];
    const tick=()=>{
      const {contextTime,performanceTime}=ctx.getOutputTimestamp();
      if(contextTime>0 && performanceTime>0)
        offsets.push(performance.timeOrigin+performanceTime-contextTime*1000);
    };
    const timer=setInterval(tick,250);
    let resolve;
    const finished=new Promise(r=>resolve=r);
    node.port.onmessage=({data})=>data?blocks.push(data):resolve();
    outputGate.connect(node);
    node.connect(ctx.destination);
    window.finishGuitarTake=async()=>{
      clearInterval(timer);
      tick();
      node.port.postMessage('end');
      await finished;
      outputGate.disconnect(node);
      node.disconnect();
      node.port.close();
      return {sr:ctx.sampleRate,offsets,blocks:blocks.map(({start,n,data})=>{
        const bytes=new Uint8Array(data.buffer,0,n*4);
        let text='';
        for(let i=0;i<bytes.length;i+=8192)text+=String.fromCharCode(...bytes.subarray(i,i+8192));
        return {start,n,data:btoa(text)};
      })};
    };
  });
  return async times=>{
    const {sr,blocks,offsets}=await page.evaluate(()=>finishGuitarTake());
    assert(blocks.length>2 && offsets.length>2,'missing audio or output timestamps');
    offsets.sort((a,b)=>a-b);
    // Compare output timestamps with Chrome compositor timestamps on
    // the same browser clock. Neither measures hardware presentation.
    const epoch=offsets[Math.floor(offsets.length/2)];
    let next=blocks[0].start;
    const pcm=Buffer.concat(blocks.map(b=>{
      assert.equal(b.start,next,'gap in captured audio');
      next+=b.n/2;
      return Buffer.from(b.data,'base64');
    }));
    const first=Math.round((times[0]-epoch)*sr/1000)-blocks[0].start;
    const frames=Math.round((times.at(-1)-times[0]+120)*sr/1000);
    const aligned=Buffer.alloc(frames*8);
    pcm.copy(aligned,Math.max(0,-first)*8,Math.max(0,first)*8);
    let peak=0;
    for(let i=0;i<aligned.length;i+=4)peak=Math.max(peak,Math.abs(aligned.readFloatLE(i)));
    const spread=offsets.at(-1)-offsets[0];
    const report={sr,frames,peak,channels:2,clockSamples:offsets.length,offsetRangeMs:spread,
      startTrimFrames:first,endPadFrames:Math.max(0,first+frames-pcm.length/8)};
    console.log('Band output',report);
    assert(peak>.001 && peak<=1,'unexpected level in the common tones take');
    fs.writeFileSync(path.join(dir,'guitar.f32le'),aligned);
    fs.writeFileSync(path.join(dir,'audio.json'),JSON.stringify(report,null,2)+'\n');
  };
}
module.exports=capture;
