import {createHash} from 'node:crypto';
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {wav} from '../song/wave.mjs';
import {measure,loudness} from '../../tools/loudness.mjs';

export const rate=48000,beat=rate*60/112,frames=Math.round(80*beat)+rate*2;
export const out='dev/sound-lab/out/06/pressure/',base=out+'Interval-Pressure';
export const sha=b=>createHash('sha256').update(b).digest('hex');
export const db=v=>10**(v/20);
export const lu=pcm=>loudness(pcm,rate).integratedLUFS;
export const mul=(x,g)=>x.map(v=>v*g);
export const normalize=(pcm,level)=>{const g=db(level-lu(pcm));return pcm.map(x=>mul(x,g));};
export function rms(x,from=0,length=x.length-from){
  let power=0;const end=Math.min(x.length,from+length);
  for(let i=from;i<end;i++)power+=x[i]*x[i];
  return Math.sqrt(power/(end-from));
}
export const credits='Interval Sessions 06. Pressure. Original arrangement and processing. FreePats FSBS Electric Guitar Direct, Karoryfer Samples Growlybass and Black And Blue Basses, CC0. Guitar-TECHS, Hegel Pedroza, Wallace Abreu, Ryan M. Corey and Iran R. Roman, https://zenodo.org/records/14963133. P1 Ibanez PF300 direct takes trimmed, retuned and layered with low strings for modelled extended guitar. DRSKit by Lars Muldjord, Bent Bisballe Nyeng and Jes Eiler of DRSDrums, close mics edited and mixed. Dixon Studio Theatre by Ben Lavin, Darren Robinson and Ya-Hsin Chou, Audiolab, University of York via OpenAIR, shaped response. Guitar-TECHS, DRSKit and room CC BY 4.0 https://creativecommons.org/licenses/by/4.0/.';
export function save(name,pcm,title=name){
  mkdirSync(out,{recursive:true});
  const m=measure(pcm,rate);
  console.log(name,m.integratedLUFS.toFixed(2),m.truePeakDBTP.toFixed(2),m.monoDeltaLU.toFixed(2));
  writeFileSync(out+name+'.wav',wav(pcm,title,credits));
  return m;
}
export function ff(args){
  const f=spawnSync(process.env.FFMPEG||'ffmpeg',['-v','error',...args],{windowsHide:true,maxBuffer:80000000});
  if(f.error)throw f.error;
  if(f.status)throw Error(f.stderr.toString());
  return f.stdout;
}
export const inputHashes={};
export function input(file){
  const b=readFileSync(file);
  inputHashes[file]=sha(b);
  return b;
}
