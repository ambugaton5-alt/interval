import assert from 'node:assert/strict';
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {wav} from '../song/wave.mjs';
import {sha} from '../pressure/common.mjs';
import {measure} from '../../tools/loudness.mjs';
import {rate} from '../living/clock.mjs';
export const out='dev/sound-lab/out/returns/';

const album='Interval Sessions 12 · The Long Way Home';
const common='Salamander Grand Piano V3 by Alexander Holm, https://github.com/sfzinstruments/SalamanderGrandPiano (CC BY 3.0 https://creativecommons.org/licenses/by/3.0/). Karoryfer Samples Black And Blue Basses finger bass (CC0). DRSKit by Lars Muldjord, Bent Bisballe Nyeng and Jes Eiler of DRSDrums, https://github.com/sfzinstruments/DrumGizmo.DRSKit. jRhodes3d by Jeff Learman, https://github.com/sfzinstruments/jlearman.jRhodes3d. Dixon Studio Theatre by Ben Lavin, Darren Robinson and Ya-Hsin Chou, Audiolab, University of York via OpenAIR.';
const guitars='FreePats FSBS Electric Guitar Direct (CC0). Guitar-TECHS P1 by Hegel Pedroza, Wallace Abreu, Ryan M. Corey and Iran R. Roman, https://zenodo.org/records/14963133. EG-IPT v1 by Marco Fiorini, Nicolas Brochec, Joakim Borg and Riccardo Pasini, https://zenodo.org/records/15205644, estimated clean amp, cabinet and SM57 response. RiffSmith Clean by Matt Hartman (MIT).';
const license='DRSKit, jRhodes3d and room under CC BY 4.0 https://creativecommons.org/licenses/by/4.0/. Recordings selected, tuned, trimmed, damped, sequenced and mixed with shaped attacks and filtered room.';
const ff=args=>execFileSync(process.env.FFMPEG,['-v','error',...args],{maxBuffer:200000000,windowsHide:true});
export function print(pcm,index,title,report,strings=true){
  mkdirSync(out+'phone/',{recursive:true});
  const rhythm=report.heavy?' EG-IPT SG palm mute and Guitar-TECHS P1 palm mutes retuned. RiffSmith Distorted by Matt Hartman (MIT).':'';
  const credits=[album+'. '+title+'.',common,strings?guitars+' Guitar-TECHS and EG-IPT CC BY 4.0, processed and reamped.'+rhythm:'',license].join(' ');
  const path=out+'phone/0'+index+' - '+title+'.mp3';
  const source=wav(pcm,title,credits);
  const master=out+index+'.wav';
  writeFileSync(master,source);
  ff(['-y','-i',master,'-map_metadata','-1','-metadata','comment='+credits,'-metadata','title='+title,
    '-metadata','album='+album,'-metadata','artist=Interval','-metadata','track='+index,
    '-c:a','libmp3lame','-b:a','320k',path]);
  const data=readFileSync(path);
  assert.ok(data.includes(credits));
  const raw=ff(['-i',path,'-f','f32le','-']);
  const n=pcm[0].length;
  assert.equal(raw.length,n*8);
  const src=new Float32Array(raw.buffer,raw.byteOffset,n*2);
  const decoded=pcm.map((ch,c)=>{
    const result=new Float32Array(n);
    for(let i=0;i<n;i++)result[i]=src[i*2+c];
    return result;
  });
  const check=measure(decoded,rate);
  const fidelity=pcm.map((ch,c)=>{
    let xy=0,xx=0,yy=0;
    for(let i=0;i<n;i++){
      const x=ch[i],y=decoded[c][i];
      xy+=x*y;xx+=x*x;yy+=y*y;
    }
    return xy/Math.sqrt(xx*yy);
  });
  console.log(title,check.integratedLUFS,check.truePeakDBTP,check.monoDeltaLU,fidelity);
  assert.ok(Math.abs(check.monoDeltaLU)<1.6 && check.truePeakDBTP< -1 && fidelity.every(v=>v>.998));
  writeFileSync(out+index+'.json',JSON.stringify({title,bytes:data.length,hash:sha(data),
    source:sha(source),check,fidelity,report},null,2));
}
