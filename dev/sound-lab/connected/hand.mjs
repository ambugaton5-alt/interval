// A contact list for a single electric guitar. Times are in seconds.
// Each string has its own sounding length and a single point of release.
import assert from 'node:assert/strict';
import {bank,recorded} from '../pressure/pickup.mjs';
import {filter,eq} from '../pressure/amp.mjs';
import {rate,rms,ff,sha,input} from '../pressure/common.mjs';
import {contact,travel} from './contact.mjs';

export const open=[40,45,50,55,59,64];
export const frame=t=>Math.round(t*rate);
const hz=n=>440*2**((n-69)/12);
const clamp=x=>Math.max(0,Math.min(1,x));
const curve=x=>{const t=clamp(x);return t*t*(3-2*t)};
const key=(layer,z)=>[layer,z.part,z.start].join('/');
const takes=new Map();

function prepare(layer,z){
  const id=key(layer,z);
  if(takes.has(id))return takes.get(id);
  let src;
  if(layer==='EG-IPT'){
    const file='dev/sound-lab/out/06/eg/6-0-palm.wav';
    assert.equal(sha(input(file)),'59b786f269782962e8ee7f64e8dbbe0a8f8e6dfc25d1b55bb27cdb2064a92943');
    const b=ff(['-i',file,'-ar','48000','-ac','1','-f','f32le','-']);
    src=new Float32Array(b.buffer,b.byteOffset,b.length/4);
  }else{
    assert.equal(bank(layer).sr,rate);
    src=recorded(layer,z).src;
  }
  // Separate the approach of the pick from the onset of vibration.
  // In particular, don't put 40 ms of approach AFTER a written beat.
  const bins=Array.from({length:95},(_,i)=>rms(src,i*48,144));
  const peak=Math.max(...bins);
  const onset=bins.findIndex((v,i)=>v>.44*peak&&
    rms(src,i*48,624)>.34*peak);
  assert.ok(onset>=0,id);
  const contact=48*(onset+1);
  const body=rms(src,contact+336,4320);
  assert.ok(body>.0001&&Number.isFinite(body));
  const row={id,layer,z,src,contact,body};
  takes.set(id,row);
  return row;
}

// Scale recordings retain the direction and string of the previous note.
// A pull-off changes the starting point for the next pick. A rest or a
// simultaneous chord tone supplies no reliable melodic approach.
function approach(e,runs,phrase,turn){
  const from=phrase.from;
  if(!from||e.at<from.off||e.at-from.off>.2)return;
  const direction=Math.sign(open[e.s]+e.f-from.pitch);
  if(!direction)return;
  const matching=runs.filter(t=>t.z.dir===direction);
  const hand=matching.filter(t=>!!t.z.same===(from.s===e.s));
  const choices=hand.length?hand:matching;
  if(!choices.length)return;
  const i=turn%choices.length;
  return choices[i].id===phrase.last?choices[(i+1)%choices.length]:choices[i];
}

function select(e,turn,last,phrase){
  const n=open[e.s]+e.f;
  const same=z=>z.str===e.s&&z.fret===e.f&&z.root===n;
  const lead=bank('lead').zones.find(z=>same(z)&&!!z.pm===!!e.palm);
  assert.ok(lead,'Missing position '+e.s+'/'+e.f);
  if(e.palm&&e.s===0&&!e.f&&e.sg&&turn%4===2){
    return prepare('EG-IPT',{part:0,start:0,tune:3.5,root:40,take:'palm'});
  }
  if(e.palm&&(!e.sg||turn%2===0))return prepare('lead',lead);
  const plain=prepare('lead',lead);
  const duration=e.off-e.at;
  const room=t=>t.src.length-t.contact>frame(duration+.065)*2**(Math.max(0,...(e.move??[]).map(m=>m.to-e.f))/12);
  if(e.bendIndex!==undefined){
    const z=bank('lead-takes').zones[e.bendIndex];
    assert.ok(z?.kind==='bend'&&z.root===n&&!e.palm&&!e.move?.length,'Check recorded bend');
    const bend=prepare('lead-takes',z);
    assert.ok(room(bend)&&duration>(z.rel??z.rise),'Allow time for the bend');
    // The original cut retained pitch, but not the played string.
    return bend;
  }
  if(e.vibrato&&(!phrase||!e.move?.length)){
    const z=bank('lead-takes').zones.find(z=>same(z)&&z.kind==='vib');
    // Let the hand actually reach the recorded vibrato. Save a broad
    // excursion for longer notes and alternate repeated landings.
    if(z&&(!phrase||duration>=z.von+(z.width>40?.4:.2)&&key('lead-takes',z)!==phrase.last)){
      const vib=prepare('lead-takes',z);
      if(room(vib))return vib;
    }
  }
  const runs=()=>bank('lead-takes').zones.filter(z=>same(z)&&z.kind==='run')
    .map(z=>prepare('lead-takes',z)).filter(room);
  const scale=phrase&&runs();
  if(phrase){
    const picked=approach(e,scale,phrase,turn);
    if(picked)return picked;
  }
  // The FSBS take names count strings from the low E. Require a real
  // recording of this position. Do not borrow G from a fretted D string.
  const direct=bank('electric-hd').zones.filter(z=>z.root===n&&z.take.includes('_s'+(e.s+1)+'_'));
  const soft=e.v<.59;
  const group=direct.filter(z=>(z.v<.7)===soft).map(z=>prepare('electric-hd',z)).filter(room);
  // A fretted moving bass has picked-in-time scale attacks available
  // in addition to sustained takes. Leave open strings on their own bank.
  if(group.length&&!(e.f>0&&e.s===1&&e.v>.59)){
    const index=(turn+Math.floor(turn/group.length)+(e.up?1:0))%group.length;
    const t=group[index];
    return t.id!==last?t:group[(index+1)%group.length];
  }
  const list=[...(scale??runs()),plain];
  const t=list[turn%list.length];
  return t.id!==last?t:list[(turn+1)%list.length];
}

export function plan(events,seconds,{expressive=false}={}){
  const order=events.map(e=>({...e})).sort((a,b)=>a.at-b.at||a.s-b.s);
  const history=new Map(),previous=new Map();
  const positions=new Map();
  let from;
  return order.map((e,index)=>{
    assert.ok(Number.isInteger(e.s)&&e.s>=0&&e.s<6);
    assert.ok(Number.isInteger(e.f)&&e.f>=0&&e.f<=22);
    assert.ok(e.v>0&&e.v<=1&&e.at>=0&&e.off-e.at>=.03&&e.off<=seconds);
    const next=order.slice(index+1).find(n=>n.s===e.s);
    const at=frame(e.at),off=frame(e.off);
    const stop=next?frame(next.at):frame(seconds);
    assert.ok(off<=stop,'Two fretted positions on one string at '+e.off);
    let prior=e.at;
    for(const m of e.move??[]){
      assert.ok(m.at>=prior&&m.end>m.at&&m.end<=e.off&&m.to>=0&&m.to<=22);
      if(expressive&&m.v!==undefined)assert.ok(Number.isFinite(m.v)&&m.v>=0&&m.v<=1,'Invalid fretting pressure');
      prior=m.end;
    }
    const pos=e.s+'/'+e.f+'/'+(e.palm?'mute':e.v<.59?'soft':'full');
    const turn=history.get(pos)??0;
    const position=e.s+'/'+e.f;
    if(expressive&&e.palm)assert.ok(e.bendIndex===undefined&&!e.move?.length,'Separate a palm stroke from a bend or slur');
    const take=select(e,turn,previous.get(e.s),expressive?{from,last:positions.get(position)}:null);
    previous.set(e.s,take.id);
    history.set(pos,turn+1);
    const {id,layer,z,contact,body}=take;
    const start=Math.max(0,at-contact);
    const end=Math.min(stop,off+frame(e.palm?.024:e.f?.036:.048));
    if(expressive){
      // Include the release and the maximum playback speed. The sample
      // reader needs two following samples even on the final frame.
      const rise=Math.max(0,...(e.move??[]).map(m=>m.to-e.f));
      const speed=2**((rise*100+(z.tune??0)+(e.cents??0))/1200);
      assert.ok(contact+(end-at)*speed+3<take.src.length,'Short recording '+id+' at '+e.at);
      positions.set(position,id);
      const target=e.move?.at(-1)?.to??e.f;
      const bend=z.kind==='bend'&&z.rel===undefined?z.step:0;
      from={s:e.s,pitch:open[e.s]+target+bend,off:e.off};
    }
    return {...e,index,at,off,start,end,turn,id,layer,contact,body,
      ...(z.kind==='bend'?{position:'suggested',rise:z.rise,rel:z.rel,size:z.size}:{}),
      hz:hz(z.root),root:z.root,tune:z.tune??0,take:z.take??z.kind??(z.pm?'palm':'plain')};
  });
}

function sample(x,t){
  const j=Math.floor(t),u=t-j;
  const a=x[j-1]??x[j],b=x[j],c=x[j+1],d=x[j+2];
  return b+.5*u*(c-a+u*(2*a-5*b+4*c-d+u*(3*(b-c)+d-a)));
}

function renderNote(e,y,expressive){
  const {src}=takes.get(e.id);
  const {start,at,off,end,hz:f}=e;
  const first=e.contact-(at-start);
  const p1=e.layer!=='electric-hd';
  const soft=e.v<.59;
  const finger=e.finger??false;
  const body=filter('low',Math.min(830,1.55*f),.71,p1?6.8:soft?1:4.5);
  const edge=filter('high',Math.min(2350,f*3.35),.71,(p1?-6.7:soft?-1.7:-5.5)+2*(e.v-.66)-(finger?2.8:0));
  const warm=filter('high',590,.71,e.warm?-5.8:0);
  const bright=filter('lp',(finger?3300:5500)+2600*e.v,.72);
  // Correct level differences between recording sessions, keeping the
  // first few ms and the changing level within each note intact.
  // The thumb carries the bass while the fingers brush the open strings.
  const balance=e.finger?(e.s<2?1.09:e.s===3?.93:1):1;
  // A plain P1 bass note falls away faster than the running takes.
  // Retain the weight of sustained notes and the dip on ghost strokes.
  const held=e.take==='plain'&&e.s<2?1.21:1;
  const force=e.finger?.046+.954*e.v**1.32:.085+.915*e.v**1.21;
  const level=.085/e.body*balance*held*(p1?.71:soft?.96:.88)*force*(e.up?.97:1)
    *(e.palm?1.53:1);
  const ratio=2**((e.tune+(e.cents??0))/1200);
  let pos=first,pitch=0,damped=0;
  // The fretting hand can change the strength of a continuing note.
  // Ease into that pressure without restarting the recorded attack.
  const moves=(e.move??[]).map(m=>({
    a:frame(m.at),b:frame(m.end),delta:m.to-e.f,
    pressure:expressive&&m.v!==undefined?1+Math.max(-.18,Math.min(.15,.6*(m.v-e.v))):null
  }));
  const close=e.palm?frame(.014):frame(.009);
  const release=Math.min(off,end-close);
  for(let i=start;i<end;i++){
    if(pos>=src.length-3)throw Error('Short recording '+e.id+' at '+e.at);
    const t=Math.max(0,i-at)/rate;
    const x=sample(src,pos);
    const round=warm(edge(body(x)));
    const mix=(finger?.14:.38+.21*e.v)*Math.exp(-t/.014);
    const v=bright(round+(x-round)*mix);
    // Hand contact damps upper partials before killing the fundamental.
    const loss=curve((i-release)/Math.max(1,end-release));
    const cutoff=e.palm?770+6700*Math.exp(-t/(.024+e.v*.012)):12800-12300*loss;
    damped+=(v-damped)*(1-Math.exp(-2*Math.PI*cutoff/rate));
    const envelope=(1-loss)*curve((i-start)/45)*curve((end-1-i)/96);
    pitch=0;
    let strength=1;
    for(const m of moves){
      const travel=curve((i-m.a)/(m.b-m.a));
      if(m.pressure!==null)strength+=(m.pressure-strength)*curve((i-m.a)/(m.b-m.a+frame(.012)));
      // A sliding fingertip crosses discrete fret crowns under tension.
      const path=pitch+(m.delta-pitch)*travel;
      pitch=path-.092*Math.sin(2*Math.PI*path);
    }
    y[i]+=damped*level*envelope*(e.palm?Math.exp(-t*3):1)*strength;
    pos+=ratio*2**(pitch/12);
  }
}

export function render(score){
  const {events,seconds,hands=[]}=score;
  const notes=plan(events,seconds,score);
  const strings=open.map(()=>new Float32Array(frame(seconds)));
  for(const e of notes)renderNote(e,strings[e.s],score.expressive);
  const mono=new Float32Array(frame(seconds));
  for(const x of strings)for(let i=0;i<mono.length;i++)mono[i]+=x[i];
  for(const e of notes){
    let fret=e.f;
    for(const m of e.move??[]){
      travel(e,m,fret,mono);
      fret=m.to;
    }
  }
  for(const hit of hands)contact(hit,mono);
  const di=eq(mono,['hp',39,.66]);
  assert.ok(di.every(Number.isFinite));
  return {di,notes,strings};
}
