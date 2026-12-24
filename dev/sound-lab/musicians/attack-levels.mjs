// Compare early note energy at a fixed input velocity. The playback
// engine multiplies by (velocity / reference)^1.35 after picking a layer.
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {spawnSync} from 'node:child_process';
const root=process.argv[2]||'.';
for(const id of ['piano','ep']){
  const bank=JSON.parse(readFileSync(resolve(root,'inst',id+'-hd.json')));
  const results={},ch=bank.channels;
  for(const [i,part] of bank.parts.entries()){
    const use=bank.zones.filter(z=>z.part===i&&z.hi>=49&&z.lo<=77);
    if(!use.length)continue;
    const {stdout:b,status}=spawnSync(process.env.FFMPEG||'ffmpeg',
      ['-v','error','-i',resolve(root,'inst',part.file),'-f','s16le','-'],
      {maxBuffer:64000000,windowsHide:true});
    if(status!==0)throw Error('Cannot decode '+part.file);
    for(const z of use){
      const energy=[];
      for(let c=0;c<ch;c++){
        let sum=0,frames=Math.round(bank.sr*.18);
        for(let j=z.start;j<z.start+frames;j++)sum+=b.readInt16LE(2*(ch*j+c))**2;
        energy.push(10*Math.log10(sum/frames/32768**2)+27*Math.log10(.5/z.v)+bank.gainDb);
      }
      (results[z.root]??=[]).push(energy.map(x=>x.toFixed(1)).join('/'));
    }
  }
  console.table(results);
}
