// Source-length preflight for bars 9–10 of the twelve-bar study. Use a
// local ffmpeg binary as the first argument to inspect decay as well.
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';

const grips=['x32010','320003','x02210','xx3211','xx3111'];
const open=[40,45,50,55,59,64];
const positions=new Map();
for(const shape of grips)Array.from(shape).forEach((x,str)=>{
  if(x!=='x')positions.set(str+'/'+x,{str,root:open[str]+Number(x)});
});
const [f,fm]=grips.slice(-2);
const held=Array.from(f,(x,i)=>x!=='x'&&fm[i]===x?i+'/'+x:null).filter(Boolean);
assert.deepEqual(held,['2/3','4/1','5/1']);
function inspect(name){
  const instrument=JSON.parse(readFileSync('inst/'+name+'.json'));
  const {sr,parts,mark}=instrument,rows=[],files=new Map(),offsets={};
  function pcm(part){
    if(files.has(part))return files.get(part);
    const {file,frames}=parts[part];
    assert.match(file,/^(acoustic|nylon)-hd-\d+\.mp3$/);
    const bytes=execFileSync(process.argv[2],['-nostdin','-v','error','-i','inst/'+file,
      '-f','f32le','-ar',String(sr),'-ac','1','pipe:1'],{maxBuffer:64*1024*1024});
    const audio=new Float32Array(bytes.buffer,bytes.byteOffset,bytes.byteLength/4);
    // Match the marker search in 05-transport-io. MP3 padding at the
    // far end of a part need not be the same as its start displacement.
    let at=mark;
    for(let i=mark-3000;i<mark+3000;i++)if(Math.abs(audio[i])>Math.abs(audio[at]))at=i;
    assert.ok(Math.abs(audio[at])>.01);
    offsets[part]={shift:at-mark,extra:audio.length-frames};
    const entry={audio,shift:at-mark};
    files.set(part,entry);
    return entry;
  }
  let mapped=0;
  for(const [key,{str,root}] of positions){
    const zones=instrument.zones.filter(z=>z.str===str&&z.root===root).sort((a,b)=>a.vlo-b.vlo);
    assert.equal(zones.length,3,name+' '+key);
    assert.equal(zones[0].vlo,0);
    assert.ok(zones[2].vhi>1);
    for(const [layer,z] of zones.entries()){
      if(layer)assert.equal(zones[layer-1].vhi,z.vlo);
      assert.ok(z.start>=0&&z.start+z.len<=parts[z.part].frames);
      mapped++;
      if(!held.includes(key))continue;
      const speed=2**(z.tune/1200);
      const seconds=(z.len-3)/sr/speed;
      const row={string:6-str,layer,seconds:+seconds.toFixed(4)};
      // Upper limit before attack trimming, with no extra release reserve.
      for(const bpm of [68,76,92])row[bpm]=seconds>=360/bpm;
      if(process.argv[2]){
        const {audio:x,shift}=pcm(z.part);
        const start=z.start+shift;
        assert.ok(start>=0&&start+z.len<=x.length);
        const energy=(a,b)=>{
          let sum=0;
          for(let i=start+a;i<start+b;i++)sum+=x[i]*x[i];
          return sum/(b-a);
        };
        const ref=energy(0,sr/4);
        assert.ok(ref>1e-10);
        const end=Math.min(z.len,Math.floor(360/76*sr*speed));
        row.endDb=+(10*Math.log10(energy(end-sr/10,end)/ref)).toFixed(1);
      }
      rows.push(row);
    }
  }
  return {name,positions:positions.size,mapped,offsets,rows};
}
for(const name of ['acoustic-hd','nylon-hd'])console.log(JSON.stringify(inspect(name)));
