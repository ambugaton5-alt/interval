// Render the score from instrument recordings only. No performance
// reference clips, timing files, or chord stems in this export.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {score,sections} from './score.mjs';
import {render,frame} from './hand.mjs';
import {clean,rhythm,room} from './studio.mjs';
import {tone} from '../source-study/tone.mjs';
import {inputHashes,rate,ff,normalize,mul,lu,db,sha} from '../pressure/common.mjs';
import {eq} from '../pressure/amp.mjs';
import {wav} from '../song/wave.mjs';
import {measure} from '../../tools/loudness.mjs';

const out='dev/sound-lab/out/06/connected/';
mkdirSync(out,{recursive:true});
const credits='Interval Sessions 06. Night Shift. Original solo guitar arrangement. FreePats FSBS Electric Guitar Direct (CC0). Guitar-TECHS, Hegel Pedroza, Wallace Abreu, Ryan M. Corey and Iran R. Roman, https://zenodo.org/records/14963133, player 1 Ibanez PF300. EG-IPT v1 by Marco Fiorini, Nicolas Brochec, Joakim Borg and Riccardo Pasini, https://zenodo.org/records/15205644, SG bridge palm mute. Direct samples trimmed, tuned, arranged, articulated and reamped. Dixon Studio Theatre by Ben Lavin, Darren Robinson and Ya-Hsin Chou, Audiolab, University of York via OpenAIR, shaped stereo response. Guitar-TECHS, EG-IPT and room CC BY 4.0 https://creativecommons.org/licenses/by/4.0/. RiffSmith Clean by Matt Hartman (MIT).';
const music=score();
const {di,notes}=render(music);
const file=out+'03-Night-Shift';
const report={inputs:inputHashes,notes,hands:music.hands};
const diPrint=normalize([di,di],-22);
writeFileSync(out+'Guitar-DI.wav',wav(diPrint,'Night Shift DI',credits));
if(process.argv.includes('--dry'))process.exit(0);

// Change the amp only inside a written rest. Each processor keeps its
// tail and both feed the same acoustic space throughout the piece.
const dry=new Float32Array(di.length),send=dry.slice();
const cuts=[0,10.025,19.95,29.95,42].map(frame);
report.sections=[];
for(const [i,name] of sections.entries()){
  const start=cuts[i],end=cuts[i+1];
  const x=di.slice(start,Math.min(di.length,end+frame(.17)));
  if(i<3){
    assert.ok(x.subarray(end-start-240,end-start+240).every(v=>Math.abs(v)<.0001),name+' needs a clear changeover');
    x.fill(0,end-start);
  }
  const y=i===1?await tone(x,false):i===2?await rhythm(x):await clean(x);
  const gain=db([-22,-21.8,-20.5,-22.3][i]-lu([y,y]));
  for(let j=0;j<y.length;j++){
    dry[start+j]+=y[j]*gain;
    send[start+j]+=y[j]*gain*[1,.57,.31,1.13][i];
  }
  report.sections.push({name,start,end,gain});
}
const wet=await room(eq(send,['hp',188,.7],['lp',6400,.65]));
const depth=db(-34-lu(wet));
const mix=normalize(wet.map(x=>mul(x,depth).map((v,i)=>dry[i]+v)),-21);
const master=wav(mix,'Night Shift',credits);
const metrics=measure(mix,rate);
console.log('Master',metrics.integratedLUFS,metrics.truePeakDBTP,metrics.monoDeltaLU,depth);
assert.ok(metrics.truePeakDBTP< -1.2&&metrics.monoDeltaLU> -1.5);
writeFileSync(file+'.wav',master);
report.master={sha:sha(master),metrics,depth};
ff(['-y','-i',file+'.wav','-map_metadata','0','-metadata','album=Interval Sessions 06',
  '-codec:a','libmp3lame','-b:a','320k',file+'.mp3']);
const mp3=readFileSync(file+'.mp3');
assert.ok(mp3.includes(credits));
const decoded=ff(['-i',file+'.mp3','-f','f32le','-']);
assert.equal(decoded.length,8*di.length);
const raw=new Float32Array(decoded.buffer,decoded.byteOffset,decoded.length/4);
const stereo=mix.map((ch,c)=>ch.map((_,i)=>raw[2*i+c]));
const correlation=mix.map((ch,c)=>{
  let a=0,b=0,ab=0;
  for(let i=0;i<ch.length;i++){
    const x=ch[i],y=stereo[c][i];
    a+=x*x;b+=y*y;ab+=x*y;
  }
  return ab/Math.sqrt(a*b);
});
const phone=measure(stereo,rate);
for(const s of report.sections){
  const pair=stereo.map(x=>x.subarray(s.start,s.end));
  const m=measure(pair,rate);
  console.log(s.name,m.integratedLUFS,m.truePeakDBTP,m.monoDeltaLU);
  assert.ok(m.monoDeltaLU> -1.5&&Math.abs(m.integratedLUFS+21)<3);
  s.phone=m;
}
assert.ok(correlation.every(x=>x>.995)&&phone.truePeakDBTP< -1);
report.phone={sha:sha(mp3),bytes:mp3.length,phone,correlation};
writeFileSync(out+'session.json',JSON.stringify(report,null,2));
console.log('Phone',phone.integratedLUFS,phone.truePeakDBTP,correlation,sha(mp3));
