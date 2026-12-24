import assert from 'node:assert/strict';
import {readFileSync as read,writeFileSync as write} from 'node:fs';
import {frames,at} from '../groove/score.mjs';
import {rate,lu,normalize,db,sha} from '../pressure/common.mjs';
import {eq} from '../pressure/amp.mjs';
import {wav} from '../song/wave.mjs';
import {pcm} from '../fault-motion/render.mjs';
import {encode} from '../fault-ab/render.mjs';
import {measure} from '../../tools/loudness.mjs';
import {out,kitCredit} from './kit.mjs';
import {drums,bass,trim,finish,join,level} from './desk.mjs';
const stem=name=>[0,1].map(c=>{
  const b=read(out+name+c+'.f32');
  assert.equal(b.length,4*frames);
  return new Float32Array(b.buffer,b.byteOffset,frames);
});
const ref=JSON.parse(read(out+'stems.json'));
const credits=ref.credits+' Rebalance. '+kitCredit+
  ' Optional recorded SG and P1 palm mutes retuned and shaped with an alternate rhythm setting.';
const original=pcm('dev/sound-lab/out/low-strings/01 Dead Stop - Low strings.wav');
const guitar=stem('rhythm'),foot=stem('drums'),low=stem('bassTrack'),lead=stem('lead'),wet=stem('wet');
const rebalance=join([trim(guitar,-5.3),foot,trim(low,-1.4),trim(lead,-4),trim(wet,-4)]);
const newKit=drums(pcm(out+'07 Kit.wav'));
const bottom=bass(low);
const melody=trim(lead,-1.8);
const backing=join([newKit,bottom,melody]);
const left=at(3),right=at(11);
const section=x=>level(x,left,right);
const ride=x=>x.map(ch=>ch.map((v,i)=>v*(i<at(3,-.2)?db(-1.7):1)));
const g1=ride(trim(guitar,-4.05));
const fresh=pcm(out+'05 Hands.wav').map(ch=>ch.map((v,i)=>v*(i>=at(11,-.2)&&i<at(19,-.2)?db(-1.95):1)));
const g2=trim(fresh,section(g1)-section(fresh));
const full=[finish([backing,g1]),finish([backing,g2])];
const report={control:ref.error,levels:[guitar,foot,low,g1,g2,newKit,bottom].map(section),prints:{}};
console.log(report.levels);
const print=(name,x,note)=>{
  const info=credits+' '+note;
  if(process.argv.includes('--draft')){
    write(out+name+'.wav',wav(x,name,info));
  }else report.prints[name]=encode(name,x,info,out,'Dead Stop');
};
print('01 Dead Stop - New backing',full[0],'20.4 guitar, drum and bass revision.');
print('02 Dead Stop - New hands',full[1],'Revised guitar over exactly the same backing.');
function reel(name,clips,a,n,target,note){
  const stride=n+rate*.5,y=[0,1].map(()=>new Float32Array(clips.length*stride));
  report[name]=clips.map((x,j)=>{
    const z=normalize(x.map(ch=>ch.slice(a,a+n).map((v,i)=>v*Math.min(1,i/480,(n-i-1)/1440))),target);
    z.forEach((ch,c)=>y[c].set(ch,j*stride));
    return lu(z);
  });
  console.log(name,report[name],measure(y,rate).truePeakDBTP);
  print(name,y,note);
}
reel('03 Dead Stop - Four mixes',[original,rebalance,...full],at(3)-4800,9*rate,-23,
  'Original low strings, faders only, new drum and bass mix, revised guitar.');
reel('04 Dead Stop - Rhythm section',[[...join([foot,low])],join([newKit,bottom])],
  at(7)-4800,9*rate,-23,'Bass and drums before then after.');
if(!process.argv.includes('--draft'))write(out+'results.json',JSON.stringify(report,null,2));
