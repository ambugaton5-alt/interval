// Rebuild the player independently of rendering or assigning the blind round.
import fs from 'node:fs';
import path from 'node:path';
import { out } from './browser.mjs';

export function pack(second=false){
  const listen=path.join(out,second?'round2':'','listen');
  const letters=second?'DEF':'ABC';
  let template = fs.readFileSync(path.join(import.meta.dirname,'player.html'),'utf8');
  if(second) template=template
    .replace('BLIND LISTEN','BLIND LISTEN 02')
    .replace('One more chorus · Interval','Blues 02 · Interval')
    .replaceAll('Blues.html','Blues-2.html')
    .replace("['A','B','C']",JSON.stringify([...letters]));
  const sources = [...letters].map(letter=>{
    const wav = fs.readFileSync(path.join(listen,letter+'.wav'));
    return 'data:audio/wav;base64,'+wav.toString('base64');
  });
  const page = template.replace('/* audio */[]',()=>JSON.stringify(sources));
  if(page===template || (second && !page.includes(JSON.stringify([...letters]))))
    throw Error('Missing player template placeholder');
  fs.writeFileSync(path.join(listen,second?'Blues-2.html':'Blues.html'),page);
}

if(import.meta.main) pack(process.argv.includes('--round2'));
