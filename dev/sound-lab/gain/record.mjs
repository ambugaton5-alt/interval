import assert from 'node:assert/strict';
import {writeFileSync,readFileSync} from 'node:fs';
import {render} from '../connected/hand.mjs';
import {room} from '../connected/studio.mjs';
import {eq} from '../pressure/amp.mjs';
import {normalize,ff,sha,rate,lu,db,inputHashes} from '../pressure/common.mjs';
import {measure} from '../../tools/loudness.mjs';
import {wav} from '../song/wave.mjs';
import {score,start,frames} from './slow-burn.mjs';
import {second,extended} from './pair.mjs';
import {drive,voices} from './drive.mjs';
import {out} from './speaker.mjs';

const title='Slow Burn',file=out+'06-Slow-Burn';
const credits='Interval Sessions 06. Slow Burn. Original guitar composition. FreePats FSBS Electric Guitar Direct and Karoryfer Samples Growlybass (CC0). Guitar-TECHS, Hegel Pedroza, Wallace Abreu, Ryan M. Corey and Iran R. Roman, https://zenodo.org/records/14963133, player 1 Ibanez PF300. EG-IPT v1 by Marco Fiorini, Nicolas Brochec, Joakim Borg and Riccardo Pasini, https://zenodo.org/records/15205644, SG bridge direct samples and estimated clean amplifier, cabinet and SM57 response. Samples trimmed, retuned, articulated and reamped. Low F sharp derived. Dixon Studio Theatre by Ben Lavin, Darren Robinson and Ya-Hsin Chou, Audiolab, University of York via OpenAIR, shaped stereo response. Guitar-TECHS, EG-IPT and room CC BY 4.0 https://creativecommons.org/licenses/by/4.0/. RiffSmith Clean by Matt Hartman (MIT).';
const music=score(),main=render(music),sg=second(),low=[extended(0),extended(1)];
const lane=()=>new Float32Array(frames);
const dry=[lane(),lane()],send=lane();
const first=Math.round((start-.1)*rate);
function add(track,at,level,pan,depth){
  const left=Math.sqrt(1-pan)*level,right=Math.sqrt(1+pan)*level;
  for(let j=0;j<track.length&&at+j<frames;j++){
    dry[0][at+j]+=left*track[j];
    dry[1][at+j]+=right*track[j];
    send[at+j]+=depth*level*track[j];
  }
}

const stages=[];
for(const [i,name] of voices.entries()){
  const at=first+i*10*rate;
  const input=main.di.slice(at,at+10.27*rate);
  if(i<5){
    assert.ok(input.subarray(10*rate-240,10*rate+240).every(v=>Math.abs(v)<.0001));
    input.fill(0,10*rate);
  }
  const lines=i===5?low.map(x=>x.di):i===4?[input,sg.di]:[input];
  const width=[0,0,0,0,.81,.87][i],roomLevel=[1,.91,.51,1.02,.44,.32][i];
  const level=[-22.3,-21.8,-21,-21.3,-20.9,-20.8][i];
  for(const [side,line] of lines.entries()){
    const y=await drive(line,name,side?-.94:0);
    const trim=db(level-lu([y,y]))/Math.sqrt(lines.length);
    add(y,at,trim,side?width:-width,roomLevel);
    const echo=[0,.078,.04,.18,0,0][i];
    if(echo){
      const tap=eq(y,['hp',280,.66],['lp',2850,.68]);
      const delay=Math.round([0,.061,.088,.364,0,0][i]*rate);
      add(tap,at+delay,echo*trim,-.43,.81);
      if(i===3)add(tap,at+2*delay,echo*.46*trim,.6,.64);
    }
    stages.push({name,side,at,trim,peak:y.reduce((p,v)=>Math.max(p,Math.abs(v)),0),di:sha(Buffer.from(line.buffer))});
  }
  console.log(name,lines.length);
}
const wet=normalize(await room(eq(send,['hp',174,.7],['lp',6200,.69])),-34.8);
const mix=normalize(dry.map((x,c)=>x.map((v,i)=>v+wet[c][i])),-20.5);
const master=measure(mix,rate);
assert.ok(master.truePeakDBTP< -1.2);
const data=wav(mix,title,credits);
writeFileSync(file+'.wav',data);
ff(['-y','-i',file+'.wav','-map_metadata','0','-metadata','album=Interval Sessions 06',
  '-codec:a','libmp3lame','-b:a','320k',file+'.mp3']);
const mp3=readFileSync(file+'.mp3');
assert.ok(mp3.includes(credits));
const bytes=ff(['-i',file+'.mp3','-f','f32le','-']);
assert.equal(bytes.length,8*frames);
const raw=new Float32Array(bytes.buffer,bytes.byteOffset,bytes.length/4);
const decoded=mix.map((ch,c)=>ch.map((_,i)=>raw[2*i+c]));
const phone=measure(decoded,rate);
const sections=[];
for(const [i,voice] of voices.entries()){
  const from=i*10*rate,end=i===5?frames:from+10*rate;
  const section=measure(decoded.map(x=>x.subarray(from,end)),rate);
  const {integratedLUFS:l,monoDeltaLU:fold,truePeakDBTP:p}=section;
  console.log(voice,l,p,fold);
  if(i)assert.ok(Math.abs(l-sections.at(-1).integratedLUFS)<3);
  assert.ok(fold> -1.6&&p< -1);
  sections.push({voice,...section});
}
const response=JSON.parse(readFileSync(out+'response.json'));
writeFileSync(out+'slow-burn.json',JSON.stringify({stages,sections,inputs:inputHashes,response,
  left:main.notes,hands:music.hands,right:sg.notes,extended:low.map(x=>x.ledger),
  master:{...master,sha:sha(data)},phone:{...phone,bytes:mp3.length,sha:sha(mp3)}},null,2));
console.log('Phone',phone.integratedLUFS,phone.truePeakDBTP,phone.monoDeltaLU,mp3.length,sha(mp3));
