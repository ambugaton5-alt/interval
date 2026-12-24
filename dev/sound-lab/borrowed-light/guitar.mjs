import assert from 'node:assert/strict';
import {plan,frame,open} from '../connected/hand.mjs';
import {travel,contact} from '../connected/contact.mjs';
import {bank,recorded} from '../pressure/pickup.mjs';
import {rate,rms} from '../pressure/common.mjs';
import {filter,eq} from '../pressure/amp.mjs';
import {motion} from './motion.mjs';
import {resonance} from './coupling.mjs';

const ease=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
const recordings=new Map();
function data(id){
  if(!recordings.has(id)){
    const [layer,part,start]=id.split('/');
    const z=bank(layer).zones.find(z=>z.part===+part&&z.start===+start);
    assert.ok(z&&bank(layer).sr===rate,id);
    recordings.set(id,recorded(layer,z));
  }
  return recordings.get(id);
}

function sample(src,cursor){
  const j=Math.floor(cursor),u=cursor-j;
  const a=src[j-1]??src[j],b=src[j],c=src[j+1],d=src[j+2];
  return b+.5*u*(c-a+u*(2*a-5*b+4*c-d+u*(3*(b-c)+d-a)));
}

// The picked waveform never restarts. A left-hand attack also feeds in
// the body of the destination fret, taken well beyond the original pick.
// Match the phase near the landing to avoid hollowing out the fundamental.
function excitation(e,m,src,cursor){
  const z=bank('lead').zones.find(z=>z.str===e.s&&z.fret===m.to&&!z.pm);
  assert.ok(z);
  const id=['lead',z.part,z.start].join('/');
  const other=data(id);
  const start=other.start+frame(.096);
  const period=rate/(440*2**((z.root-69)/12));
  const sourceRate=2**((m.to-e.f+e.tune/100)/12);
  const step=2**(z.tune/1200);
  let offset=0,best=-Infinity;
  for(let lag=0;lag<period;lag+=2){
    let xy=0,yy=0;
    for(let i=0;i<period;i+=3){
      const x=sample(src,cursor+i*sourceRate);
      const y=sample(other.src,start+lag+i*step);
      xy+=x*y;yy+=y*y;
    }
    const corr=xy/Math.sqrt(yy+1e-12);
    if(corr>best){best=corr;offset=lag;}
  }
  const size=rms(other.src,start,frame(.06));
  assert.ok(size>1e-6);
  return {id,src:other.src,cursor:start+offset,step,level:e.body/size};
}

function technique(e){
  const moves=[];
  let f=e.f;
  for(const m of e.move??[]){
    const kind=m.kind;
    assert.ok(['hammer','pull','slide'].includes(kind)&&Number.isInteger(m.to)&&m.to!==f);
    if(kind==='slide')assert.ok(f>0&&m.to>0);
    else assert.ok(Math.abs(m.to-f)<=5&&(kind==='hammer')===(m.to>f));
    moves.push({...m,from:f,a:frame(m.at),b:frame(m.end)});
    f=m.to;
  }
  let last=-1;
  const points=e.bend??[];
  for(const [time,cents] of points){
    assert.ok(time>last&&time<=(e.off-e.at)/rate&&Number.isFinite(cents)&&cents>=0&&cents<=350);
    last=time;
  }
  if(points.length)assert.ok(!e.bendIndex&&e.f>0&&!e.palm&&points[0][0]===0);
  let vibrato;
  if(e.shake){
    const {after,depth,speed=1}=e.shake;
    const duration=(e.off-e.at)/rate-after;
    assert.ok(!e.palm&&!e.vibrato&&duration>.1&&after>=0&&f>0&&depth>0&&depth<110&&speed>0);
    assert.ok(!moves.length||moves.at(-1).b<=e.at+frame(after));
    const {cents,...meta}=motion(e.s,e.shake.atFret??f,duration*speed);
    vibrato={...meta,after,speed,width:depth,cents};
  }
  function bend(t){
    if(!points.length)return 0;
    for(let j=1;j<points.length;j++){
      const [end,y]=points[j];
      if(t<end){
        const [start,x]=points[j-1];
        return x+(y-x)*ease((t-start)/(end-start));
      }
    }
    return points.at(-1)[1];
  }
  function pitch(t){
    const base=bend(t);
    if(!vibrato||t<vibrato.after)return base;
    const age=t-vibrato.after;
    const wave=vibrato.cents(age*vibrato.speed)/vibrato.depth;
    const offset=base>40||e.bendIndex?wave:Math.max(0,wave+.32);
    return base+vibrato.width*offset*ease(age/.125);
  }
  return {pitch,moves,vibrato,finalFret:f};
}

function play(e,out,articulate){
  const {src}=data(e.id);
  const {pitch,moves,vibrato,finalFret}=technique(e);
  const {at,off,start,end}=e;
  const direct=e.layer==='electric-hd',soft=e.v<.59;
  const body=filter('low',Math.min(950,e.hz*1.62),.74,direct?(soft?1.2:4):6.4);
  const colour=filter('high',Math.min(2400,e.hz*3.21),.76,(direct&&soft?-1.7:-5.1)-(e.finger?3.8:0));
  const edge=filter('lp',(e.finger?2620:4350)+2200*e.v,.7);
  const force=.044+.956*e.v**1.26;
  const gain=.087/e.body*(direct?(soft?.96:.88):.74)*force*(e.palm?.77:e.take==='run'?.88:1);
  const pickDepth=e.finger?.09:(e.up?.54:.32)+.27*e.v;
  const release=Math.min(off-frame(e.fade??0),end-frame(e.palm?.014:.009));
  const ratio=2**((e.tune+(e.cents??0))/1200);
  const touch=articulate?.(e,release,src.length);
  let cursor=e.contact-(at-start),damped=0,glow=0,move=0,fret=e.f,pressure=1;
  let aux,landing=0,kind;
  const contacts=[];
  for(let i=start;i<end;i++){
    const t=Math.max(0,i-at)/rate;
    let target=fret,loss=0;
    const m=moves[move];
    if(m&&i>=m.a){
      const u=(i-m.a)/(m.b-m.a);
      if(i===m.a){
        if(m.kind!=='slide'){
          aux=excitation(e,m,src,cursor);landing=i;kind=m.kind;
        }
        contacts.push({at:i,end:m.b,kind:m.kind,from:fret,to:m.to,v:m.v,
          body:m.kind==='slide'?undefined:aux.id});
      }
      if(m.kind==='slide'){
        const position=fret+(m.to-fret)*ease(u);
        target=position-.117*Math.sin(2*Math.PI*position);
        loss=.12*Math.sin(Math.PI*position)**2;
      }else{
        // The new fret stops the string almost immediately. The pick
        // stays out of the way while the pressure settles.
        target=fret+(m.to-fret)*ease((u-.08)*2.5);
        loss=(m.kind==='hammer'?.34:.23)*Math.sin(Math.PI*u)**2;
      }
      if(i>=m.b){move++;fret=m.to;}
    }
    const press=moves[move-1]?.v??e.v;
    pressure+=(Math.min(1.42,Math.max(.52,press/e.v))-pressure)*.004;
    if(cursor<0||cursor+3>=src.length)throw Error('Short contact '+e.id+' at '+at/rate);
    const shift=2**(pitch(t)/1200);
    let x=sample(src,cursor);
    if(aux){
      const age=(i-landing)/rate;
      const k=(kind==='pull'?.58:.43)*ease(age/.007)*Math.exp(-age/.165);
      x=x*(1-.48*k)+sample(aux.src,aux.cursor)*aux.level*k;
      aux.cursor+=aux.step*shift;
      if(age>.48||aux.cursor+3>=aux.src.length)aux=null;
    }
    const round=colour(body(x));
    const pick=pickDepth*Math.exp(-t/(e.up?.009:.017));
    const y=edge(round+(x-round)*pick);
    glow+=.093*(y-glow);
    const attack=(y-glow)*(e.up?.12:-.07)*Math.exp(-t/.027);
    const stop=ease((i-release)/(end-release));
    const cut=e.palm?695+5500*Math.exp(-t/.026):11500-10900*stop;
    damped+=(y+attack-damped)*(1-Math.exp(-2*Math.PI*cut/rate));
    const env=ease((i-start)/52)*(1-stop)*(1-loss)*pressure;
    const voiced=touch?touch.sample(damped,i,e.hz*shift*2**((target-e.f)/12)):damped;
    out[i]+=voiced*gain*env*(e.palm?Math.exp(-t*3.7):1);
    cursor+=ratio*shift*2**((target-e.f)/12);
  }
  assert.equal(move,moves.length);
  for(const m of moves)if(m.kind==='slide')travel(e,m,m.from,out);
  const {cents,...shake}=vibrato??{};
  return {label:e.label,s:e.s,f:e.f,finalFret,at,off,start,end,source:e.id,take:e.take,
    position:e.position??'recorded',pick:e.finger?'finger':e.up?'up':'down',v:e.v,
    palm:!!e.palm,contacts,bendIndex:e.bendIndex,bend:e.bend,shake:vibrato?shake:undefined,
    ...(touch?{touch:touch.log}:{})};
}

export function render({events,seconds,free=[],hands=[]},{prepare,articulate}={}){
  const len=frame(seconds),strings=open.map(()=>new Float32Array(len));
  const notes=plan(events,seconds,{expressive:true});
  prepare?.(notes);
  const log=notes.map(e=>play(e,strings[e.s],articulate));
  const {ring,bridge,log:modes}=resonance(strings,notes,free);
  for(const hit of hands)contact(hit,bridge);
  const di=eq(bridge.map((v,i)=>v+ring[i]),['hp',45,.7]);
  assert.ok(di.every(Number.isFinite));
  return {di,strings,ring,log,modes};
}
