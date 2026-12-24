'use strict';
// Run from the checkout root with Playwright on NODE_PATH.
// All sources are local. See inst/CREDITS-guitars.txt and make_uke.py.txt.
const fs=require('node:fs'), path=require('node:path'), assert=require('node:assert/strict');
const {chromium}=require('playwright');
const root=path.join(__dirname,'../../../../inst'),sr=24000;
const variants=[['guitar','acoustic-hd',[40,45,50,55,59,64]],['uke','uke',[67,60,64,69]]];
const header='// Meta Open Sound, Meta Platforms, Inc. CC0-1.0. Steel strings and nylon strings at high-G ukulele pitches. Selected, levelled, downsampled and packed by audio/build.cjs.\n';
const kernel=Array.from({length:47},(_,i)=>{
  const d=i-23;
  return (!d ? .435 : Math.sin(Math.PI*.435*d)/(Math.PI*d))*(.42+.5*Math.cos(Math.PI*d/23)+.08*Math.cos(2*Math.PI*d/23));
});
const energy=xs=>xs.reduce((s,x)=>s+x*x,0);

// Four-bit adaptive differential PCM. Share a block predictor with pick.js.
// Preserve harmonic decay by letting its quantisation grid follow the signal.
function pack(xs) {
  let step=.00002,prev=0,older=0,error=0;
  const out=Buffer.alloc(xs.length/2);
  for(let i=0;i<xs.length;i++){
    const pred=1.66*prev-.68*older,delta=xs[i]-pred;
    const m=Math.min(7,Math.floor(Math.abs(delta)/step)),n=m+(delta<0?8:0);
    out[i>>1]|=n<<((i&1)*4);
    older=prev;
    prev=pred+(delta<0?-1:1)*(m+.5)*step;
    error+=(xs[i]-prev)**2;
    step=Math.max(1e-7,step*[.79,.86,.94,1.04,1.2,1.43,1.69,2.1][m]);
  }
  return [out.toString('base64'),10*Math.log10(energy(xs)/error)];
}
function convert(src,seconds){
  const n=Math.min(Math.floor(src.length/4)*2,sr*seconds);
  const xs=new Float32Array(n);
  for(let i=0;i<n;i++){
    let s=0;
    for(let j=0;j<kernel.length;j++)s+=(src[2*i+j-23]||0)*kernel[j];
    xs[i]=s;
  }
  const rms=Math.sqrt(energy(xs.subarray(0,5400))/5400);
  const mx=xs.reduce((s,x)=>Math.max(s,Math.abs(x)),0);
  assert(rms>.0001&&mx>rms);
  const scale=Math.min(.105/rms,.83/mx);
  for(let i=0;i<n;i++){
    xs[i]*=scale*Math.min(i/8,1)*Math.sin(Math.min(1,(n-i-1)/7000)*Math.PI/2)**2;
  }
  return pack(xs);
}

async function main(){
  const chrome=await chromium.launch({channel:'chrome',args:['--mute-audio','--disable-gpu']});
  const bank={sr};
  try{
    const p=await chrome.newPage({offline:true,permissions:[]});
    for(const [name,base,open] of variants){
      const map=require(path.join(root,base+'.json'));
      assert.equal(map.sr,sr*2);
      assert.equal(map.channels,1);
      const requests=[];
      bank[name]=open.map((note,s)=>{
        const frets=Array.from({length:name==='guitar'&&s>=3?6:5},(_,f)=>{
          const z=map.zones.find(z=>z.str===s&&z.root===note+f&&z.vlo<=.67&&z.vhi>.67);
          assert(z,name+' missing '+s+' '+f);
          requests.push(z);
          return [z.tune];
        });
        return frets;
      });
      const snr=[];
      for(const part of new Set(requests.map(z=>z.part))){
        const zones=requests.filter(z=>z.part===part);
        const mp3=fs.readFileSync(path.join(root,map.parts[part].file)).toString('base64');
        const waves=await p.evaluate(async({mp3,zones})=>{
          const ctx=new OfflineAudioContext(1,1,48000);
          const x=await ctx.decodeAudioData(Uint8Array.from(atob(mp3),c=>c.charCodeAt(0)).buffer);
          const raw=x.getChannelData(0);
          return zones.map(z=>{
            const a=new Uint8Array(raw.slice(z.start,z.start+z.len).buffer);
            let out='';
            for(let i=0;i<a.length;i+=8192)out+=String.fromCharCode(...a.subarray(i,i+8192));
            return btoa(out);
          });
        },{mp3,zones});
        zones.forEach((z,k)=>{
          const raw=Buffer.from(waves[k],'base64');
          assert.equal(raw.length,4*z.len);
          // Preserve the longer bass decay while keeping all three high strings through fret 5.
          const seconds=name==='uke'?2:z.str>=3?2.4:2.7;
          const [b,q]=convert(new Float32Array(raw.buffer,raw.byteOffset,z.len),seconds);
          bank[name][z.str][z.root-open[z.str]].push(b);
          snr.push(q);
        });
      }
      console.log(name,requests.length,'notes · SNR dB, min/mean',Math.min(...snr).toFixed(1),(snr.reduce((a,b)=>a+b)/snr.length).toFixed(1));
    }
  }finally{await chrome.close()}
  const result=header+'window.IntervalDemoBank='+JSON.stringify(bank)+';\n';
  assert(result.length<2000000);
  fs.writeFileSync(path.join(__dirname,'bank.js'),result);
  console.log('bank.js',result.length,'bytes');
}
main().catch(e=>{console.error(e);process.exitCode=1});
