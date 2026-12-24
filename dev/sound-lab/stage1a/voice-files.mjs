import fs from 'node:fs';
import path from 'node:path';
import { deflateSync,inflateSync } from 'node:zlib';
import { createHash } from 'node:crypto';
import { predict } from '../../src/band/shuffle-pcm.mjs';

export function voiceBytes(folder,f){
  const file=path.join(folder,f.name);
  const bytes=f.packed?Buffer.from(predict(inflateSync(fs.readFileSync(file+'.z'),{maxOutputLength:f.size}),true)):
    fs.readFileSync(file);
  if(bytes.length!==f.size||createHash('sha256').update(bytes).digest('hex')!==f.sha256)
    throw Error('Voice checksum mismatch '+file);
  return bytes;
}

// A manifest switches only after all six files round-trip byte for byte.
export function compress(file){
  const m=JSON.parse(fs.readFileSync(file));
  if(!/^voices-[a-zA-Z0-9_-]+$/.test(m.folder)) throw Error('Unknown voice folder');
  const folder=path.join(path.dirname(file),m.folder);
  const files=m.renders.flatMap(r=>r.files);
  for(const f of files){
    if(!/^(full|space)-(bass|drums|guitar)\.wav$/.test(f.name)) throw Error('Unknown voice');
    if(!f.packed){
      const bytes=voiceBytes(folder,f);
      const packed=deflateSync(predict(bytes),{level:3});
      fs.writeFileSync(path.join(folder,f.name+'.z'),packed,{flush:true});
      f.packed=packed.length;
    }
    voiceBytes(folder,f);
  }
  const temp=path.join(folder,'packed.json');
  fs.writeFileSync(temp,JSON.stringify(m,null,2),{flush:true});
  fs.renameSync(temp,file);
  // Only discard our redundant PCM staging files after publication and a
  // second byte comparison against the compressed audio actually on disk.
  if(process.argv.includes('--compact')){
    const root=path.resolve(import.meta.dirname,'../out/stage1a');
    if(fs.realpathSync(folder)!==path.join(root,m.folder)) throw Error('Unexpected staging folder');
    for(const f of files){
      const wav=path.join(folder,f.name);
      if(!fs.existsSync(wav)) continue;
      if(!fs.lstatSync(wav).isFile()||!fs.lstatSync(wav+'.z').isFile()||
          !voiceBytes(folder,f).equals(fs.readFileSync(wav))) throw Error('Keep unverified PCM '+wav);
      fs.unlinkSync(wav);
    }
  }
  return files.reduce((n,f)=>n+f.packed,0);
}
