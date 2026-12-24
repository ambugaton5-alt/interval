// Disposable desktop worker. Only one key is read at a time. Check the
// manifest and the actual audio before forwarding each rendered stem.
import { stretch } from './shuffle-time.mjs';
import { predict } from './shuffle-pcm.mjs';
const base='/dev/sound-lab/out/stage1a/';
async function get(path){
  const response=await fetch(base+path,{cache:'no-store'});
  if(!response.ok) throw Error('Session voices unavailable');
  return response;
}

async function render(pc,tempo,track){
  if(!Number.isInteger(pc)||pc<0||pc>11) throw Error('Unknown key');
  const file=track==='v2:long-v-blues'?'longv-'+pc+'.json':pc===9?'desktop.json':'desktop-'+pc+'.json';
  const m=await (await get(file)).json();
  if(m.version!==1||(m.pc??9)!==pc||m.track!==track||m.tempo!==114||m.sr!==48000||
      !/^voices-[a-zA-Z0-9_-]+$/.test(m.folder)||m.renders.length!==2)
    throw Error('Incompatible session');
  for(const [i,r] of m.renders.entries()){
    if(r.frames!==2699116||r.files.length!==3||!(Math.abs(r.lu+16)<=0.2&&r.peak<=-1&&r.error<0.00005))
      throw Error('Unverified session');
    const tracks=await Promise.all(r.files.map(async(f,k)=>{
      const name=(i?'space-':'full-')+['drums','bass','guitar'][k]+'.wav';
      if(f.name!==name||f.size!==44+4*r.frames) throw Error('Wrong voice');
      const response=await get(m.folder+'/'+name+(f.packed?'.z':''));
      let data;
      if(f.packed){
        const reader=response.body.pipeThrough(new DecompressionStream('deflate')).getReader();
        const bytes=new Uint8Array(f.size);
        let offset=0;
        for(;;){
          const {value,done}=await reader.read();
          if(done) break;
          bytes.set(value,offset);
          offset+=value.length;
        }
        if(offset!==f.size) throw Error('Incomplete voice');
        data=predict(bytes,true).buffer;
      }else data=await response.arrayBuffer();
      const hash=await crypto.subtle.digest('SHA-256',data);
      const hex=Array.from(new Uint8Array(hash),x=>x.toString(16).padStart(2,'0')).join('');
      if(data.byteLength!==f.size||hex!==f.sha256) throw Error('Session voice mismatch');
      const header=new DataView(data);
      if(header.getUint16(20,true)!==1||header.getUint16(22,true)!==2||
         header.getUint32(24,true)!==48000||header.getUint16(34,true)!==16||
         header.getUint32(40,true)!==r.frames*4) throw Error('Unexpected session format');
      const pcm=new Int16Array(data,44);
      const left=new Float32Array(r.frames),right=new Float32Array(r.frames);
      for(let j=0;j<r.frames;j++){
        left[j]=pcm[2*j]/32768;
        right[j]=pcm[2*j+1]/32768;
      }
      if(tempo!==114&&r.onsets?.[k]?.length!==r.attacks[k]) throw Error('Missing attack map');
      return [left,right];
    }));
    const stems=stretch(tracks.flat(),r.onsets?.flat().sort((a,b)=>a-b),tempo);
    for(let k=0;k<3;k++){
      const channels=stems.slice(k*2,k*2+2);
      self.postMessage({index:3*i+k,channels},channels.map(c=>c.buffer));
    }
  }
}
self.onmessage=({data})=>{
  render(data.pc,data.tempo,data.track).catch(err=>self.postMessage({error:err.message}));
};
