import assert from 'node:assert/strict';
import {rate,rms} from '../pressure/common.mjs';
import {bank,recorded} from '../pressure/pickup.mjs';
import {eq} from '../pressure/amp.mjs';
import {read,pitch} from './bank.mjs';
import {guitar} from '../groove/players.mjs';
import {frames,strokes} from '../groove/score.mjs';

const hz=m=>440*2**((m-69)/12);
const contact=(x,j)=>{
  const bins=Array.from({length:80},(_,i)=>rms(x,j+48*i,48));
  return j+48*bins.findIndex(v=>v>=.3*Math.max(...bins));
};
const takes=new Map();
function take(id){
  if(takes.has(id))return takes.get(id);
  const fallback=id.startsWith('C');
  let x,root,offset,sr=rate;
  if(fallback){
    const z=bank('electric-hd').zones.find(z=>z.root===36&&z.v>.8&&z.rr===Number(id.slice(1)));
    x=recorded('electric-hd',z).src;
    sr=bank('electric-hd').sr;
    root=36;offset=0;
  }else{
    root=id==='Fs1'?30:28;
    x=read(root===30?'Fs1':'E1');
    offset=Math.round(rate*({E0:0,E1:1.15,E2:3.35,E3:4.6,Fs1:0,shortA:2.51,shortB:2.88}[id]));
  }
  const j=contact(x,offset),y=eq(x,['hp',31,.71],['lp',320,.72]);
  const [estimate,confidence]=pitch(y,j+48*82,110);
  const z=fallback?bank('electric-hd').zones.find(z=>z.root===36&&z.v>.8&&z.rr===Number(id.slice(1))):null;
  if(!fallback)assert.ok(confidence>.86);
  const f=fallback?hz(root-z.tune/100):estimate;
  const result={x,j,sr,root,f,confidence:fallback?null:confidence,
    end:Math.round(sr*({E0:.79,E1:2.5,E2:4.23,E3:5.94,Fs1:2.39,shortA:2.81,shortB:3.22}[id]??x.length/sr))};
  takes.set(id,result);
  return result;
}

// Tune once at the body of the note. Keep the attack pitch excursion,
// picking noise and falling string tension in the source recording.
export function strike(dst,note,id){
  const {start,stop,n,cents=0,force=1,slide}=note;
  const {x,j,sr,root,f,end,confidence}=take(id);
  const ratio=sr/rate*hz(n+cents/100)/f;
  const lead=Math.min(144,Math.floor(j/ratio));
  const release=slide?480:Math.min(2160,Math.floor((stop-start)*.29));
  const amp=.08*force/rms(x,j,Math.round(.092*sr));
  assert.ok(start>=lead&&stop<=dst.length);
  let p=j-lead*ratio;
  for(let i=start-lead;i<stop;i++){
    const a=Math.floor(p),u=p-a;
    assert.ok(a>=0&&a+1<end,id+' boundary '+a);
    const v=x[a]+u*(x[a+1]-x[a]);
    const t=Math.min(1,(i-start+lead)/32,(stop-1-i)/release);
    dst[i]+=v*amp*t*t*(3-2*t);
    const q=slide?Math.max(0,Math.min(1,(i-slide.start)/(slide.end-slide.start))):0;
    p+=ratio*2**((slide?.by??0)*q*q*(3-2*q)/12);
  }
  return {...note,id,root,contact:j,fromHz:f,confidence,shift:12*Math.log2(ratio*rate/sr),sourceEnd:p};
}

export function arrange(side,source,events=strokes()){
  const changes=[];
  const result=guitar(side,events,frames,(pcm,note)=>{
    const {bar,i,s}=note;
    const call=[1,3,5,7,9,21,23].indexOf(bar);
    const answer=call>=0&&[12,14].includes(i)&&side===call%2;
    const stop=(bar===10||bar===20)&&i===6&&side===Number(bar===20);
    if(!answer&&!stop)return;
    if(s)return [];
    const id=source==='recorded'?(i===12?'Fs1':'E'+(stop?(bar===10?1:3):call%4)):
      'C'+((bar+side+(i===14?2:0))%4);
    const played=strike(pcm,{...note,n:note.n-12},id);
    changes.push(played);
    return [played];
  });
  return {...result,changes};
}
