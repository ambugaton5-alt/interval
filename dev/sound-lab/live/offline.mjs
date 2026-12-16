// Exercise the packaged HTML from a file URL, with its actual worklet and
// stereo convolver. Return full float samples in bounded messages.
export async function offline(page,frames,coda=[],levels={},settings={}){
  await page.evaluate(async({frames,coda,levels,settings})=>{
    const context=new OfflineAudioContext(2,frames,bank.rate);
    const score=coda.length ? {...bank,bars:bank.bars.concat({name:'Em7'}),
      commands:bank.commands.concat(coda)} : bank;
    if(!await loadReader(context,source))throw Error('Worklet missing');
    let failed=false;
    const {impulse,rigKey,...changes}=settings;
    const options={revision:1,bpm:score.bpm,first:0,last:score.bars.length,...changes};
    const amp=score.clean?await prepareAmp(context,!impulse,rigKey):null;
    if(amp && !impulse && (bank.amplified ? amp.key!==rigKey||amp.mode==='Clean impulse':amp.mode!=='RiffSmith Clean'))
      throw Error('Requested capture unavailable');
    const chain=createGraph(context,score,trim,true,options,()=>{},()=>{failed=true;},amp);
    for(const [lane,value] of Object.entries(levels))chain[lane].gain.value=value;
    window.result=await context.startRendering();
    if(failed)throw Error('Audio worklet failed');
    chain.stop();
  },{frames,coda,levels,settings});
  const outputs=[];
  for(let channel=0;channel<2;channel++){
    const chunks=[];
    for(let i=0;i<frames;i+=240000){
      const chunk=await page.evaluate(({channel,i})=>{
        const raw=result.getChannelData(channel).slice(i,i+240000);
        const bytes=new Uint8Array(raw.buffer);
        let value='';
        for(let k=0;k<bytes.length;k+=8192)value+=String.fromCharCode(...bytes.subarray(k,k+8192));
        return btoa(value);
      },{channel,i});
      chunks.push(Buffer.from(chunk,'base64'));
    }
    const pcm=Buffer.concat(chunks);
    outputs.push(new Float32Array(pcm.buffer,pcm.byteOffset,frames));
  }
  return outputs;
}
