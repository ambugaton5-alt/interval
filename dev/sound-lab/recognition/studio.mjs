// Five independent turns. Print the actual answers through the studio
// instruments. Only the monitoring path and mix differ from live play.
import assert from 'node:assert/strict';
import {writeFileSync,readFileSync} from 'node:fs';
import {out,readClip} from './clips.mjs';
import {follow} from './follow.mjs';
import {hammers} from '../pianist/hammer.mjs';
import {record} from '../grand/recording.mjs';
import {playBass} from '../tidal/players.mjs';
import {renderKit} from '../pressure/drums.mjs';
import {level,mix,mono} from '../dialogue/studio.mjs';
import {rate,ff,sha} from '../pressure/common.mjs';
import {measure} from '../../tools/loudness.mjs';
import {wav} from '../song/wave.mjs';

const album='Interval Sessions 11 · Listen and Reply',title='The Other Ending';
const credits=[
  album+'. '+title+'. Original studies by Interval.',
  'FreePats FSBS Electric Guitar Direct and Karoryfer Samples Black And Blue Basses (CC0).',
  'Salamander Grand Piano V3 by Alexander Holm https://github.com/sfzinstruments/SalamanderGrandPiano (CC BY 3.0 https://creativecommons.org/licenses/by/3.0/).',
  'Guitar-TECHS P1 by Hegel Pedroza, Wallace Abreu, Ryan M. Corey and Iran R. Roman https://zenodo.org/records/14963133.',
  'EG-IPT v1 by Marco Fiorini, Nicolas Brochec, Joakim Borg and Riccardo Pasini https://zenodo.org/records/15205644. SG palm mutes and estimated amp, cabinet and SM57 responses.',
  'DRSKit by Lars Muldjord, Bent Bisballe Nyeng and Jes Eiler of DRSDrums https://github.com/sfzinstruments/DrumGizmo.DRSKit.',
  'Dixon Studio Theatre by Ben Lavin, Darren Robinson and Ya-Hsin Chou, Audiolab, University of York via OpenAIR.',
  'Guitar-TECHS, EG-IPT, DRSKit and room under CC BY 4.0 https://creativecommons.org/licenses/by/4.0/.',
  'Recordings selected, trimmed, retuned, damped, sequenced and mixed with shaped attacks and filtered room. Reamped with RiffSmith Clean and Distorted by Matt Hartman (MIT).'
].join(' ');

const report=[],events=[],drums=[];
let frames=0;
for(const id of ['stone','stranger','water','arc','rain']){
  const {actions,log}=follow(readClip(id,'dry'));
  assert.equal(actions.length,1,id);
  const [a]=actions;
  assert.equal(a.type,'reply');
  const start=frames/rate,answer=start+a.at;
  const count=log.filter(e=>e.k==='on').length;
  console.log(id,start.toFixed(2),answer.toFixed(2),a.match.title,count,a.style,a.bpm.toFixed(2));
  report.push({id,start,answer,count,decision:a});
  for(const e of a.events){
    const frame=Math.round((answer+e.b*60/a.bpm)*rate);
    if(e.part==='drums')drums.push({lane:e.lane,v:e.vel,frame});
    else events.push({role:e.part,id:'event'+events.length,n:e.midi,v:e.vel,frame,
      endFrame:frame+Math.round(e.d*60/a.bpm*rate)});
  }
  frames+=Math.ceil((a.end+(id==='rain'?1.24:.61))*rate);
}
const score={events,drums,rate,frames,pedals:[]};
const call=new Float32Array(frames),trim={};
for(const take of report)call.set(readClip(take.id,'amp'),Math.round(take.start*rate));
const pcm=await mix([
  [level(mono(call),-20.5,trim,'guitar'),.47],
  [level(record(score,hammers(score)).pcm,-23.6,trim,'grand'),.63],
  [level(mono(playBass(score).pcm),-25.8,trim,'bass'),.13],
  [level(renderKit(drums,frames),-25.8,trim,'kit'),.36]
],trim,-20.6);
const path=out+'01 - '+title;
writeFileSync(path+'.wav',wav(pcm,title,credits));
ff(['-y','-i',path+'.wav','-map_metadata','-1','-metadata','comment='+credits,'-metadata','title='+title,
  '-metadata','album='+album,'-metadata','artist=Interval','-metadata','track=1',
  '-codec:a','libmp3lame','-b:a','320k',path+'.mp3']);
const bytes=readFileSync(path+'.mp3');
assert.ok(bytes.includes(credits));
const raw=ff(['-i',path+'.mp3','-f','f32le','-']);
assert.equal(raw.length,frames*8);
const x=new Float32Array(raw.buffer,raw.byteOffset,raw.length/4);
const decoded=pcm.map((ch,c)=>ch.map((_,i)=>x[i*2+c]));
const fidelity=decoded.map((ch,c)=>{
  let xy=0,xx=0,yy=0;
  for(let i=0;i<frames;i++){
    const a=ch[i],b=pcm[c][i];
    xy+=a*b;xx+=a*a;yy+=b*b;
  }
  return xy/Math.sqrt(xx*yy);
});
const check=measure(decoded,rate);
console.log(frames/rate,bytes.length,check.integratedLUFS,check.truePeakDBTP,check.monoDeltaLU,fidelity);
assert.ok(Math.abs(check.monoDeltaLU)<1.5&&check.truePeakDBTP< -1&&fidelity.every(v=>v>.998));
writeFileSync(path+'.json',JSON.stringify({report,trim,check,fidelity,bytes:bytes.length,sha:sha(bytes)},null,2));
