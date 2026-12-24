import assert from 'node:assert/strict';
import {beat,rate,ff,input,rms} from './common.mjs';

const meta=new Map(),cache=new Map();
export function bank(name){
  if(!meta.has(name))meta.set(name,JSON.parse(input('inst/'+name+'.json')));
  return meta.get(name);
}
export function recorded(name,z){
  const b=bank(name),part=b.parts[z.part],file='inst/'+part.file;
  if(!cache.has(file)){
    input(file);
    const raw=ff(['-i',file,'-f','f32le','-']);
    const x=new Float32Array(raw.buffer,raw.byteOffset,raw.length/4);
    assert.ok(Math.abs(x.length-part.frames)<1200,file);
    cache.set(file,x);
  }
  const src=cache.get(file).subarray(z.start,z.start+z.len);
  assert.equal(src.length,z.len);
  // Locate the start using 0.5 ms of energy. Keep a little pick travel.
  const step=b.sr/2000;
  const power=Array.from({length:210},(_,i)=>rms(src,i*step,step));
  const peak=Math.max(...power);
  const contact=power.findIndex(x=>x>=peak*.12)*step;
  const start=Math.max(0,contact-step*3);
  assert.ok(peak>.00001&&contact>=0);
  return {src,start};
}
export function read(name,z,n,length,cents=0,pull=0){
  const {src,start}=recorded(name,z);
  const b=bank(name);
  const ratio=b.sr/rate*2**((n-z.root+((z.tune||0)+cents)/100)/12);
  const x=new Float32Array(length);
  let t=start;
  for(let i=0;i<length;i++){
    const j=Math.floor(t),w=t-j;
    if(j>=src.length-2)break;
    const a=src[j?j-1:j],b=src[j],c=src[j+1],d=src[j+2];
    const sample=b+.5*w*(c-a+w*(2*a-5*b+4*c-d+w*(3*(b-c)+d-a)));
    x[i]=sample*Math.min(1,i/24,(src.length-j-2)/256);
    // Strike tension settles during the first 60 ms.
    t+=ratio*(1+pull*Math.exp(-i/2700));
  }
  const gain=.075/rms(x,0,4608);
  assert.ok(Number.isFinite(gain));
  for(let i=0;i<x.length;i++)x[i]*=gain;
  return x;
}
function take(name,n,side,turn,art,velocity){
  const zones=bank(name).zones;
  if(name==='lead'){
    if(art==='palm'){
      // Different physical takes on the two sides, rotating through
      // neighbouring frets on the low E. Restore the intended pitch.
      const fret=(side?[1,3,5]:[2,0,4])[turn%3];
      return zones.find(z=>z.str===0&&z.fret===fret&&z.pm);
    }
    return zones.find(z=>z.root===n&&!z.pm);
  }
  const root=zones.reduce((r,z)=>Math.abs(z.root-n)<Math.abs(r-n)?z.root:r,zones[0].root);
  const pool=zones.filter(z=>z.root===root&&z.rr%2===side&&z.v>=.8);
  const strong=pool.filter(z=>name!=='pick-hd'||(turn%4<2?z.v===1:z.v<1));
  const items=strong.length?strong:pool;
  if(velocity<.58&&name==='electric-hd'){
    const soft=zones.filter(z=>z.root===root&&z.rr%2===side&&z.v<.8);
    if(soft.length)return soft[turn%soft.length];
  }
  assert.ok(items.length,name+' '+n);
  return items[turn%items.length];
}

export function pickup(section,side,region=1,options={}){
  const length=Math.round(section.beats*beat)+2*rate;
  const di=new Float32Array(length),hand=new Float32Array(length),palm=new Float32Array(length);
  const counts=new Map(),ledger=[];
  const clean=region===2,events=section.events;
  for(const [index,e] of events.entries()){
    const {n,beat:pos,str,v}=e,muted=e.art==='palm';
    const key=n+'-'+muted;
    const turn=counts.get(key)||0;
    counts.set(key,turn+1);
    const start=Math.round(pos*beat+e.offsetMs*48);
    const next=events.slice(index+1).find(q=>q.str===str);
    const until=next?Math.round(next.beat*beat+next.offsetMs*48):length;
    const hold=Math.round((pos+e.duration)*beat)-start;
    const final=pos+e.duration>=15.5;
    const lift=final?(region===4?1.77:.29):clean?.17:muted?.113:.105;
    // The fretting hand stops the whole heavy grip before the next pick.
    // Do not let a lifted high string bleed into a palm on a lower one.
    const change=clean?null:events.slice(index+1).find(q=>q.beat>pos);
    const stop=change?Math.round(change.beat*beat)-start-165:length-start;
    const size=Math.min(hold+Math.round(rate*lift),until-start,stop);
    assert.ok(hold>0&&start>=0&&size>0);
    const release=Math.min(Math.round(rate*lift),Math.round(size*(final?.77:muted?.48:.23)));
    const pitch=(side?2.4:-2.1)+1.9*Math.sin(8.1*index+side*1.37);
    const layers=[];
    function get(name,z,target,pull=0){
      assert.ok(z,name+' '+n);
      layers.push({name,start:z.start,part:z.part,root:z.root,target});
      return read(name,z,target,size,pitch,pull);
    }
    const legible=clean&&side===0&&str>=2;
    const main=legible?bank('lead').zones.find(z=>z.fret===e.fr&&z.str===str-2&&!z.pm):
      take('electric-hd',n,side,turn,e.art,v);
    const string=get(legible?'lead':'electric-hd',main,n,(muted?.016:.004)*v);
    const thump=n<36&&!clean?get('pick-hd',take('pick-hd',n,side,turn,e.art,v),n,.011*v):null;
    const mute=muted?get('lead',take('lead',n,side,turn,e.art,v),n,.013*v):null;
    const spread=Math.sin(index*2.39+side*.82);
    const tone=muted?.020+.025*v+.003*spread:.020;
    const ease=(options.mute??.78)*(e.up?1.14:1);
    let wood=0,meat=0,attack=0,dull=0;
    const level=v**1.32*(muted?1.22:1);
    for(let i=0;i<size;i++){
      const t=i/rate,open=Math.exp(-t/tone);
      const tail=i<size-release?1:.5+.5*Math.cos(Math.PI*(i-size+release)/release);
      wood+=.058*(string[i]-wood);
      if(thump)meat+=.036*(thump[i]-meat);
      let body=string[i]-(thump?.36:0)*wood;
      if(mute){
        attack+=.064*(mute[i]-attack);
        const bite=mute[i]-.33*attack;
        dull+=(.075+.42*open)*(body-dull);
        body=.7*dull+ease*bite*(.66+.48*open);
        if(thump)body+=(options.low??.81)*(meat+.45*(thump[i]-meat));
        body*=Math.exp(-t*(6.8-3.9*v));
      }else if(thump)body+=.72*meat;
      const gate=tail*Math.min(1,i/55);
      di[start+i]+=body*level*gate;
      const intensity=muted?.82+1.08*(v-.68):.92+.57*(v-.72);
      const follow=gate*intensity*(muted?.83+.38*open:1.03-.13*i/size+.09*open);
      hand[start+i]=Math.max(hand[start+i],follow);
      if(muted)palm[start+i]=Math.max(palm[start+i],gate*(1-.70*open));
    }
    ledger.push({side,region,index,start,size,str,n,muted,v,layers});
  }
  return {di,hand,palm,ledger};
}
