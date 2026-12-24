// Original score and previously printed rhythm section. No P3 audio.
import {readFileSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {beat,frames,normalize,rate,ff,sha,lu,db} from '../pressure/common.mjs';
import {performance} from './native.mjs';
import {tone} from './tone.mjs';
import {wav} from '../song/wave.mjs';
import {decodeWav,measure} from '../../tools/loudness.mjs';
import {open,readStereo} from '../voices/render.mjs';
import {out} from './listen.mjs';

const credit='Interval Sessions 06. Pressure, six-string study. Original arrangement. Guitar-TECHS player 1, Ibanez PF300 bridge notes, scales and vibrato selected by string and fret, tuned and arranged. Hegel Pedroza, Wallace Abreu, Ryan M. Corey and Iran R. Roman, https://zenodo.org/records/14963133. Karoryfer Samples Black And Blue Basses (CC0). DRSKit by Lars Muldjord, Bent Bisballe Nyeng and Jes Eiler of DRSDrums, edited close mics. Dixon Studio Theatre by Ben Lavin, Darren Robinson and Ya-Hsin Chou, Audiolab, University of York via OpenAIR, shaped stereo response. Guitar-TECHS, room and drums CC BY 4.0 https://creativecommons.org/licenses/by/4.0/. RiffSmith Clean by Matt Hartman (MIT).';
const dir='dev/sound-lab/out/06/pressure/';
const backingFile=readFileSync(dir+'Interval-Pressure-Backing.wav');
const proof=JSON.parse(readFileSync(dir+'phone.json'));
assert.equal(sha(backingFile),proof['-Backing'].wav);
const backing=decodeWav(backingFile).channels;
const room=JSON.parse(readFileSync(dir+'session.json')).room;
const {di,rows}=performance();
writeFileSync(out+'notes.json',JSON.stringify(rows,null,2));
const first=Math.round(32*beat),last=Math.round(48*beat);
const rhythm=await tone(di.map((v,i)=>i>=first&&i<last?0:v),true);
const lead=await tone(di.map((v,i)=>i>=first&&i<last?v:0),false);
const lift=db(-24-lu([lead,lead]));
const push=db(-22-lu([rhythm,rhythm]));
const dry=rhythm.map((v,i)=>v*push+lead[i]*lift);
const send=dry.map((v,i)=>v*(i>=first&&i<last?.73:.42));
const browser=await open();
let wet;
try{
  const page=await browser.newPage({offline:true});
  const src=Buffer.from(send.buffer).toString('base64');
  await page.evaluate(async({room,src,frames})=>{
    const ctx=new OfflineAudioContext(2,frames,48000);
    const ir=ctx.createBuffer(4,Uint8Array.fromBase64(room[0].pcm).length/2,48000);
    room.forEach(({pcm,scale},c)=>ir.copyToChannel(Float32Array.from(new Int16Array(Uint8Array.fromBase64(pcm).buffer),v=>v*scale),c));
    const buffer=ctx.createBuffer(1,frames,48000);
    buffer.copyToChannel(new Float32Array(Uint8Array.fromBase64(src).buffer),0);
    const cv=new ConvolverNode(ctx,{normalize:false});
    cv.normalize=false;cv.buffer=ir;
    const input=new AudioBufferSourceNode(ctx,{buffer});
    input.connect(new BiquadFilterNode(ctx,{type:'highpass',frequency:164,Q:-3})).connect(cv).connect(ctx.destination);
    input.start();
    window.audio=await ctx.startRendering();
  },{src,room,frames});
  wet=await readStereo(page,{pre:0,frames});
}finally{await browser.close();}
const guitar=wet.map(ch=>ch.map((v,i)=>v+dry[i]));
const section=normalize(backing,-22.8);
const combined=normalize(section.map((ch,c)=>ch.map((v,i)=>v+guitar[c][i])),-21);
const report={backing:sha(backingFile),contacts:rows.length};
for(const [name,channels] of [['Pressure-Six',combined],['Six-Guitar',normalize(guitar,-22)],['Six-DI',normalize([di,di],-22)]]){
  const m=measure(channels,rate);
  const file=out+name;
  console.log(name,m.integratedLUFS,m.truePeakDBTP,m.monoDeltaLU);
  assert.ok(m.truePeakDBTP< -1&&m.monoDeltaLU> -1.5);
  const bytes=wav(channels,name,credit);
  writeFileSync(file+'.wav',bytes);
  report[name]={m,sha:sha(bytes)};
  if(name==='Pressure-Six'){
    ff(['-y','-i',file+'.wav','-map_metadata','0','-metadata','album=Interval Sessions 06',
      '-codec:a','libmp3lame','-b:a','320k',file+'.mp3']);
    const mp3=readFileSync(file+'.mp3');
    assert.ok(mp3.includes(credit));
    const b=ff(['-i',file+'.mp3','-f','f32le','-']);
    assert.equal(b.length,frames*8);
    const xy=new Float32Array(b.buffer,b.byteOffset,b.length/4);
    const decoded=channels.map((x,c)=>x.map((_,j)=>xy[2*j+c]));
    const correlation=decoded.map((x,c)=>{
      let a=0,b=0,ab=0;
      const y=channels[c];
      for(let j=0;j<x.length;j++){a+=x[j]*x[j];b+=y[j]*y[j];ab+=x[j]*y[j];}
      return ab/Math.sqrt(a*b);
    });
    const stats=measure(decoded,rate);
    console.log('Phone',stats.truePeakDBTP,correlation);
    assert.ok(correlation.every(x=>x>.995)&&stats.truePeakDBTP< -1);
    report.phone={stats,correlation,sha:sha(mp3)};
  }
}
writeFileSync(out+'band.json',JSON.stringify(report,null,2));
