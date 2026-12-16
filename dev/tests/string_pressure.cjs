'use strict';
// Inspect the live printer's path at a single exposure. No browser or sound bank.
const test=require('node:test'), assert=require('node:assert/strict');
const {readFileSync}=require('node:fs'), {join}=require('node:path');
const {runInNewContext}=require('node:vm');
const src=readFileSync(join(__dirname,'../src/page/blocks/19-fw-script.js'),'utf8');
const {nibModes,strikeString,stringRibbon}=runInNewContext(
  src.slice(src.indexOf('function nibModes('),src.indexOf('function vectorString('))+
  '\n({nibModes,strikeString,stringRibbon})',{inkHz:12});
const low=require('../render/ink/flipbook/sound/score.json').events[0];
const close=(a,b)=>assert(Math.abs(a-b)<1e-6,a+' vs '+b);

test('a repeated pick catches the held drawing, a missed exposure catches up',()=>{
  const e={at:1,s:0,f:3,slot:0,dir:1,v:.5,mute:0};
  for(const tick of [12,13,15]){
    const b={geometry:{n:6}},track={voices:new Map()};
    strikeString(track,e,b);
    const a=track.voices.get(0),held=nibModes(a,0);
    const s={nibPoses:new Map([[0,{...held,a,t:12,f:3}]])};
    const dt=tick===12?.05:tick===13?.10:.26;
    strikeString(track,{...e,dir:-1,at:1+dt},b,s,1000+dt*1000,tick);
    const picked=track.voices.get(0);
    const expected=tick===15?nibModes(a,dt):held;
    nibModes(picked,0).modes.forEach((v,i)=>close(v,expected.modes[i]));
    assert.notDeepEqual(nibModes(picked,1/12).modes,expected.modes);
  }
});

function stroke({j=0,compact=false,vert=false,mirror=false,gap=44,len=980,width=2.44,
                 f=low.fret,s=6-low.string,v=low.velocity,dir=1,mute=0,instrument}={}) {
  const g={n:instrument?.widths.length??6,m:{compact},ss:gap,wire:k=>k*55,lane:k=>(5-k)*gap,
    P(a,c){return vert?{x:c,y:a}:{x:mirror?-a:a,y:c}}};
  const centre=g.lane(s), start=g.wire(f), end=g.P(start+len,centre), nut=g.P(0,centre);
  const track={voices:new Map()};
  strikeString(track,{at:low.at,v,s,f,slot:s,dir,mute},{geometry:g,instrument});
  const a=track.voices.get(s), sample=nibModes(a,j/12);
  const path=stringRibbon({shape:[nut.x,nut.y,end.x,end.y],width,lane:s},
    {...sample,g,f,a,grain:a.seed+j*31},true);
  const pts=path.slice(1,-1).split('L').map(p=>p.split(',').map(Number));
  const pairs=pts.slice(0,pts.length/2).map((p,i)=>{
    const q=pts.at(-i-1), along=vert?1:0, across=1-along;
    close(p[along],q[along]);
    const x=Math.abs(p[along])-start;
    return {x,z:x/len,d:(q[across]+p[across])/2-centre,w:q[across]-p[across]-width};
  });
  for(const p of [pairs[0],pairs[f?1:0],pairs.at(-1)]){close(p.d,0);close(p.w,0)}
  return {pairs,peak:pairs.reduce((a,b)=>Math.abs(a.d)>Math.abs(b.d)?a:b),
    maxAdded:Math.max(...pairs.map(p=>p.w)),
    balance:pairs.reduce((n,p)=>n+p.z*p.w,0)/pairs.reduce((n,p)=>n+p.w,0)};
}

test('the short pluck and recoil carry pressure across the span',()=>{
  const attack=stroke(), rebound=stroke({j:2});
  assert(attack.peak.z>.60 && attack.peak.z<.70 && attack.peak.d>4.5 && attack.peak.d<5.6);
  assert(rebound.peak.z>.31 && rebound.peak.z<.42 && rebound.peak.d< -2 && rebound.peak.d> -3);
  assert(attack.balance>.55 && rebound.balance<.48);
  assert(attack.maxAdded>1 && attack.maxAdded<1.8 && rebound.maxAdded<.65);
  assert.deepEqual(stroke(),attack);
});

test('a fresh pick after the string straightens gets its full first drawing',()=>{
  const e={at:0,s:0,f:3,slot:0,dir:1,v:.8,mute:0};
  const b={geometry:{n:6}},track={voices:new Map()};
  strikeString(track,e,b);
  const old=track.voices.get(0),first=nibModes(old,0);
  const s={nibPoses:new Map([[0,{...nibModes(old,1),a:old,t:12,f:3}]])};
  strikeString(track,{...e,at:1},b,s,1000,12);
  assert.deepEqual(nibModes(track.voices.get(0),0).modes,first.modes);
});

test('three paired silhouettes, changing width, then a straight sustain on every string',()=>{
  for(const s of [0,1,2,3,4,5])for(const dir of [1,-1]){
    const frames=Array.from({length:8},(_,j)=>stroke({s,dir,j}));
    for(const j of [0,2,4,6]){
      const a=frames[j],b=frames[j+1];
      // Compare the centre of the line along its entire length.
      a.pairs.forEach((p,i)=>close(p.d,b.pairs[i].d));
      assert(a.maxAdded>b.maxAdded);
    }
    const [pull,,back,,tail,,rest]=frames.map(o=>o.peak.d*dir);
    assert(pull>3 && pull<5.6);
    assert(back<-.42*pull && back>-.58*pull);
    assert(tail>.12*pull && tail<.25*pull);
    close(rest,0);
    assert(frames[6].maxAdded<.1);
  }
});

test('close inspection and zoom keep the pick small and the contact registered',()=>{
  for(const gap of [22,44,90])for(const dir of [-1,1]){
    const opt={v:1,gap,dir,compact:true};
    const first=stroke(opt);
    assert(first.peak.d*dir>2);
    for(const j of [0,1,2,4,7,12]){
      const {peak}=stroke({...opt,j});
      assert(Math.abs(peak.d)<=Math.min(gap*.13,7.02));
      if(j>=7)close(peak.d,0);
    }
  }
});

test('the compact turn stays close to the wire and leaves the distant crest alone',()=>{
  for(const j of [0,2]){
    const regular=stroke({j}), compact=stroke({j,compact:true});
    const delta=compact.pairs.map((p,k)=>Math.abs(p.d)-Math.abs(regular.pairs[k].d));
    assert(Math.max(...delta)>.5 && Math.max(...delta)<1.2);
    compact.pairs.forEach((p,k)=>{if(p.x>160)close(delta[k],0)});
    assert.deepEqual(compact.peak,regular.peak);
    assert.deepEqual(stroke({j,compact:true,mirror:true}),compact);
    assert.deepEqual(stroke({j,compact:true,vert:true}),compact);
  }
  for(const opt of [{len:260},{f:0}])assert.deepEqual(stroke(opt),stroke({...opt,compact:true}));
});

test('the nib loads near the wire and at the crest, then lifts on the return',()=>{
  const {pairs,peak}=stroke(),compact=stroke({compact:true});
  const near=pairs.findIndex(p=>p.x>48);
  assert(compact.pairs[near].w>pairs[near].w+.1);
  assert(peak.w>pairs[81].w*1.7);
  assert(stroke({dir:-1}).maxAdded<stroke().maxAdded);
  assert.deepEqual(stroke({j:2,mirror:true}),stroke({j:2}));
});

test('the high G and short drone have a lighter stroke than the next string',()=>{
  for(const widths of [[1.1,1.57,1.3,1],[.9,1.97,1.56,1.27,1.12]]){
    const instrument={reentrant:true,widths};
    const f=widths.length===5?5:0;
    const high=stroke({instrument,f,s:0}),low=stroke({instrument,f,s:1});
    assert(high.peak.d<low.peak.d*.85);
    assert(high.maxAdded<low.maxAdded);
    assert.deepEqual(high,stroke({instrument,f,s:0,vert:true}));
  }
});

test('pick force, direction and mute change the attack and decay',()=>{
  const soft=stroke({v:.2}), mute=stroke({mute:.75}), normal=stroke();
  assert(soft.maxAdded<mute.maxAdded && mute.maxAdded<normal.maxAdded);
  assert(soft.peak.d<normal.peak.d/2 && stroke({dir:-1}).peak.d< -4.5);
  assert(stroke({j:4,mute:.75}).peak.d<.1 && stroke({j:4,v:.2}).peak.d>.35);
  const treble=stroke({s:5,width:.75,v:.74});
  assert(treble.peak.d>3 && treble.peak.d<3.7);
});

test('even the broadest gauge and hard attacks leave a gap',()=>{
  for(const s of [0,5])for(const width of [.75,3.8])for(const j of [0,1,2,4]){
    const {pairs}=stroke({s,width,j,compact:true,v:1,gap:22});
    for(const p of pairs)assert(Math.abs(p.d)+(p.w+width)/2<=22*.43);
  }
});
