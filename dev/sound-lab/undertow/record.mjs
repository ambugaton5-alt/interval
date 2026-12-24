// Offline stereo performance. Run amps.mjs after any guitar score change.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {playBass} from './bass.mjs';
import {kitScore} from './kit.mjs';
import {frame,slotOf,frames,rate,beat} from './clock.mjs';
import {guitars} from './guitars.mjs';
import {room} from '../connected/studio.mjs';
import {renderKit} from '../pressure/drums.mjs';
import {eq} from '../pressure/amp.mjs';
import {ff,sha,db,lu,normalize,inputHashes} from '../pressure/common.mjs';
import {measure} from '../../tools/loudness.mjs';
import {wav} from '../song/wave.mjs';

const reamp=process.argv.includes('--gain');
const out=reamp?'dev/sound-lab/out/06/gain/':'dev/sound-lab/out/06/undertow/';
const file=out+(reamp?'05-Undertow-Reamped':'04-Undertow');
const credits='Interval Sessions 06. Undertow. Original music. FreePats FSBS Electric Guitar Direct and Karoryfer Samples Black And Blue Basses finger bass (CC0). Guitar-TECHS, Hegel Pedroza, Wallace Abreu, Ryan M. Corey and Iran R. Roman, https://zenodo.org/records/14963133, player 1 Ibanez PF300. EG-IPT v1 by Marco Fiorini, Nicolas Brochec, Joakim Borg and Riccardo Pasini, https://zenodo.org/records/15205644, SG bridge palm. Direct samples trimmed, tuned, articulated and reamped. DRSKit by Lars Muldjord, Bent Bisballe Nyeng and Jes Eiler of DRSDrums, close mics edited and mixed. Dixon Studio Theatre by Ben Lavin, Darren Robinson and Ya-Hsin Chou, Audiolab, University of York via OpenAIR, shaped response. Guitar-TECHS, EG-IPT, DRSKit and room CC BY 4.0 https://creativecommons.org/licenses/by/4.0/. RiffSmith Clean by Matt Hartman (MIT).';
const {scoreHash,programs,takes,inputHashes:ampInputs}=JSON.parse(readFileSync(out+'amps.json'));
const score=guitars();
assert.equal(sha(JSON.stringify(score)),scoreHash,'Run amps.mjs for this score');
const band=playBass(),hits=[];
const kit=renderKit(kitScore(),frames,hit=>hits.push(hit));
const stereo=()=>[new Float32Array(frames),new Float32Array(frames)];
const guitarsOut=stereo(),bass=normalize([band.pcm,band.pcm],-28.3);
const drums=normalize(kit,-26.7);
const send=new Float32Array(frames);
const parts={
  // level relative to the single amp calibration, pan, room send, echo
  opening:[-.6,-.05,.73,.06],riff:[-.95,-.28,.31,0],
  answer:[-3.8,.47,.59,.135],rise:[-2.4,-.16,.69,.085],
  chords:[-4.4,-.47,.39,0],lead:[-1.65,.14,.81,.18],
  close:[-.68,0,.88,.072]
};

function place(x,start,level,pan,depth){
  for(let c=0;c<2;c++){
    const gain=level*Math.sqrt(1+(2*c-1)*pan);
    const lane=guitarsOut[c];
    for(let i=0;i<x.length&&start+i<frames;i++)lane[start+i]+=gain*x[i];
  }
  for(let i=0;i<x.length&&start+i<frames;i++)send[start+i]+=level*depth*x[i];
}
for(const {name,start,digest} of programs){
  const raw=readFileSync(out+name+'.f32');
  assert.equal(sha(raw),digest);
  const x=new Float32Array(raw.buffer,raw.byteOffset,raw.length/4);
  const [trim,pan,depth,echo]=parts[name];
  place(x,start,db(trim),pan,depth);
  if(echo){
    const tap=eq(x,['hp',298,.7],['lp',2970,.68]);
    place(tap,start+Math.round(.75*beat*rate),db(trim)*echo,-.64,.6);
    place(tap,start+Math.round(1.5*beat*rate),db(trim)*echo*.45,.71,.5);
  }
}

for(let i=0;i<frames;i++)send[i]+=.23*(drums[0][i]+drums[1][i])+.095*bass[0][i];
const wet=normalize(await room(eq(send,['hp',175,.69],['lp',6300,.69])),-33.5);
const stems=[guitarsOut,bass,drums,wet];
const sections=[['Opening',1],['Bass in',5],['Riff',9],['Answer',13],['Rise',17],
  ['Return',21],['Crest',25],['Release',28.5]];
const full=stereo().map((x,c)=>x.map((_,i)=>stems.reduce((v,s)=>v+s[c][i],0)));
const mix=normalize(full,-20.5);
const master=wav(mix,reamp?'Undertow (Reamped)':'Undertow',credits+
  (reamp?' Reamp includes a linear response estimated from paired EG-IPT DI and close SM57 audio, including the clean amplifier and cabinet.':''));
const m=measure(mix,rate);
assert.ok(m.truePeakDBTP< -1.25&&m.monoDeltaLU> -1.5);
writeFileSync(file+'.wav',master);
ff(['-y','-i',file+'.wav','-map_metadata','0','-metadata','album=Interval Sessions 06',
  '-codec:a','libmp3lame','-b:a','320k',file+'.mp3']);
const mp3=readFileSync(file+'.mp3');
assert.ok(mp3.includes(credits));
const bytes=ff(['-i',file+'.mp3','-f','f32le','-']);
assert.equal(bytes.length,8*frames);
const raw=new Float32Array(bytes.buffer,bytes.byteOffset,bytes.length/4);
const decoded=mix.map((ch,c)=>ch.map((_,i)=>raw[2*i+c]));
const correlation=mix.map((ch,c)=>{
  let aa=0,bb=0,ab=0;
  for(let i=0;i<frames;i++){
    const a=ch[i],b=decoded[c][i];
    aa+=a*a;bb+=b*b;ab+=a*b;
  }
  return ab/Math.sqrt(aa*bb);
});
const phone=measure(decoded,rate);
assert.ok(correlation.every(x=>x>.995)&&phone.truePeakDBTP< -1&&phone.monoDeltaLU> -1.5);
const report={inputs:{...ampInputs,...inputHashes},takes,hands:score.map(x=>x.hands),bass:band.notes,hits,
  master:{...m,sha:sha(master)},phone:{...phone,sha:sha(mp3),bytes:mp3.length,correlation},sections:[]};
let prior;
for(const [i,[name,bar]] of sections.entries()){
  const start=i===0?0:frame(slotOf(bar));
  const end=i+1===sections.length?frames:frame(slotOf(sections[i+1][1]));
  const excerpt=pcm=>pcm.map(x=>x.subarray(start,end));
  const metrics=measure(excerpt(decoded),rate);
  const level=metrics.integratedLUFS;
  const change=i?level-prior:0;
  const levels=stems.map(s=>lu(excerpt(s)));
  console.log(name,(start/rate).toFixed(2),level.toFixed(2),change.toFixed(2),levels.map(x=>x?.toFixed(1)??'silent').join(' '));
  if(Math.abs(change)>3)console.warn('Check entry at '+name);
  assert.ok(metrics.monoDeltaLU> -1.5);
  report.sections.push({name,start,end,metrics,change,levels});
  prior=level;
}
writeFileSync(out+'session.json',JSON.stringify(report,null,2));
console.log('Phone',phone.integratedLUFS,phone.truePeakDBTP,phone.monoDeltaLU,correlation,mp3.length,sha(mp3));
