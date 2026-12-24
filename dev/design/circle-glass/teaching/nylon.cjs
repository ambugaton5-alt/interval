// Run from the checkout root with Node and Playwright. Source recordings are
// Meta Open Sound nylon, CC0, as credited in inst/nylon-hd.json.
// Bake the soft layer at concert pitch, one 1.6 s slot per anchor note.
// A single mono PCM file keeps the offsets sample-accurate across decoders.
const {chromium}=require('playwright');
const fs=require('node:fs');
const meta=JSON.parse(fs.readFileSync('inst/nylon-hd.json'));
const rate=24000, duration=1.6;
const anchors=[[43,0],[45,1],[48,1],[50,2],[52,2],[55,3],[57,3],[59,4],
  [60,4],[62,4],[64,5],[65,5],[66,5],[67,5],[69,5],[72,5],[75,5],[78,5],[81,5]];
async function render() {
  const b=await chromium.launch({channel:'chrome',args:['--mute-audio']});
  try {
    const p=await b.newPage();
    const slots=anchors.map(([root,str])=>{
      const zone=meta.zones.find(z=>z.root===root && z.str===str && z.vlo===0);
      if(!zone)throw Error('Missing note '+root);
      return zone;
    });
    const frames=rate*duration;
    const wav=Buffer.alloc(44+frames*slots.length*2);
    wav.write('RIFF');wav.writeUInt32LE(wav.length-8,4);wav.write('WAVEfmt ',8);
    wav.writeUInt32LE(16,16);wav.writeUInt16LE(1,20);wav.writeUInt16LE(1,22);
    wav.writeUInt32LE(rate,24);wav.writeUInt32LE(rate*2,28);
    wav.writeUInt16LE(2,32);wav.writeUInt16LE(16,34);wav.write('data',36);wav.writeUInt32LE(wav.length-44,40);
    for(const part of new Set(slots.map(z=>z.part))){
      const data=fs.readFileSync('inst/'+meta.parts[part].file).toString('base64');
      const rendered=await p.evaluate(async({part,data,slots,rate,frames,sr})=>{
        const dc=new OfflineAudioContext(1,sr,sr);
        const recording=await dc.decodeAudioData(Uint8Array.from(atob(data),c=>c.charCodeAt(0)).buffer);
        const result=[];
        for(const [i,z] of slots.entries()){
          if(z.part!==part)continue;
          const ctx=new OfflineAudioContext(1,frames,rate);
          const note=ctx.createBufferSource(),tone=ctx.createBiquadFilter();
          tone.frequency.value=3750;tone.Q.value=-3;
          note.buffer=recording;note.detune.value=-z.tune;
          note.connect(tone).connect(ctx.destination);note.start(0,z.start/sr);
          const x=(await ctx.startRendering()).getChannelData(0);
          const rms=Math.sqrt(x.slice(0,rate*.3).reduce((a,v)=>a+v*v,0)/(rate*.3));
          const scale=Math.min(.105/rms,.93/x.reduce((m,v)=>Math.max(m,Math.abs(v)),0));
          const pcm=Int16Array.from(x,(v,j)=>Math.round(32767*v*scale*Math.min(1,j/120,(frames-j-1)/2100)));
          const bytes=new Uint8Array(pcm.buffer);
          let out='';
          for(let k=0;k<bytes.length;k+=8192)out+=String.fromCharCode(...bytes.subarray(k,k+8192));
          result.push([i,btoa(out)]);
        }
        return result;
      },{part,data,slots,rate,frames,sr:meta.sr});
      for(const [i,s] of rendered)Buffer.from(s,'base64').copy(wav,44+i*frames*2);
    }
    fs.writeFileSync('inst/circle-nylon-v1.wav',wav);
    console.log(slots.map(z=>z.root),wav.length);
  } finally {await b.close()}
}
render().catch(e=>{console.error(e);process.exitCode=1});
