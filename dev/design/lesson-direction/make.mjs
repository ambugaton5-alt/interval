// Bundle only the local review. Run check.cjs first to capture the app's output.
import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
process.chdir(fileURLToPath(new URL('.',import.meta.url)));
function wav(id){
  const rate=Number(fs.readFileSync('proof/'+id+'.rate','utf8'));
  const x=fs.readFileSync('proof/'+id+'.pcm');
  const raw=new Int16Array(x.buffer,x.byteOffset,x.length/2);
  const first=raw.findIndex(s=>Math.abs(s)>15);
  const band=id.startsWith('band');
  if(first<0||!rate)throw Error('Empty take '+id);
  // Preserve the band's four clicks. All excerpts have 60 ms of lead-in.
  const start=Math.max(0,first-Math.round(.06*rate));
  const end=band?first+Math.round(rate*(20*60/64-.012)):raw.length;
  if(raw.length<end)throw Error('Short take '+id);
  const len=end-start, b=Buffer.alloc(44+len*2);
  b.write('RIFF');b.writeUInt32LE(b.length-8,4);b.write('WAVEfmt ',8);
  b.writeUInt32LE(16,16);b.writeUInt16LE(1,20);b.writeUInt16LE(1,22);
  b.writeUInt32LE(rate,24);b.writeUInt32LE(rate*2,28);b.writeUInt16LE(2,32);
  b.writeUInt16LE(16,34);b.write('data',36);b.writeUInt32LE(len*2,40);
  for(let i=0;i<len;i++){
    const gain=(band ? .71 : 1.9)*Math.min(1,(len-1-i)/(rate*(band ? .22 : .04)));
    const sample=Math.round(gain*raw[start+i]);
    if(Math.abs(sample)>32767)throw Error('Peak '+id);
    b.writeInt16LE(sample,44+i*2);
  }
  return 'data:audio/wav;base64,'+b.toString('base64');
}
const clips={},boards={};
for(const id of ['both','lower','upper','home','away','c','d','band-0','band-1']){
  clips[id]=wav(id);
  if(!id.startsWith('band')){
    const file=id+(['home','away'].includes(id)?'-wide':'-neck')+'.png';
    boards[id]='data:image/png;base64,'+fs.readFileSync('proof/'+file).toString('base64');
  }
}
const page=fs.readFileSync('reader.html','utf8').replace('/*MEDIA*/{}',()=>JSON.stringify({clips,boards}));
fs.writeFileSync('Interval.html',page);
console.log('Interval.html',Buffer.byteLength(page),'bytes');
