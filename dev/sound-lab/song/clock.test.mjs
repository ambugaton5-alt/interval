import test from 'node:test';
import assert from 'node:assert/strict';
import {createBand} from '../live/clock.mjs';

const start={bpm:120,first:0,last:3,revision:1,variant:0};
const channels=n=>Array.from({length:5},()=>new Float32Array(n));
const pcm=(v,n=3000)=>new Float32Array(n).fill(v);

// Three one-beat bars. A strum crosses an early bass and snare. The
// pickup and its resolution share keys between versions of the score.
function fixture(){
  const samples=[
    ...[28,30,31,34,35].map(root=>({root,trim:1,contact:0,layer:1,left:pcm(.1)})),
    {lane:'S',left:pcm(.1),right:pcm(-.1)},
    ...[[2,50,.25],[3,55,.125],[2,52,.0625],[2,50,.2]].map(([str,root,v])=>
      ({str,root,art:'ring',trim:1,left:pcm(v,36000)}))
  ];
  const commands=[];
  for(let version=0;version<4;version++){
    const base=3*version, variant=version>>1, pass=version%2;
    function add(key,beat,fields){commands.push({key,id:'note'+key,beat:base+beat,...fields});}
    function bass(key,beat,group){
      add(key,beat,{lane:'bass',group,n:samples[group].root,velocity:1,duration:.1});
    }
    function pluck(key,beat,takes,duration,offsetMs=0){
      const {str,root:n,art}=samples[takes[0]];
      add(key,beat,{lane:'guitar',str,n,art,takes,velocity:1,duration,offsetMs});
    }
    pluck(0,0,[6,9],.9);
    pluck(1,0,[7],1.2,15);
    bass(2,.005,0);
    add(3,.024,{lane:'S',gain:1,sample:5});
    pluck(4,.25,[8],.125);
    bass(5,pass?1.5:1.75,variant?3:1);
    bass(6,2,variant?4:2);
  }
  return {rate:48000,bpm:120,beats:1,bars:[{},{},{}],versions:4,resolution:2,
    samples,commands,groups:[[0],[1],[2],[3],[4]]};
}

function run(rate=48000,options=start){
  const bank=fixture(),trace=[];
  const band=createBand(bank,rate,(e,frame,s,hold,pass)=>{
    trace.push({key:e.key,n:e.n,frame,sample:bank.samples.indexOf(s),hold,pass});
  });
  assert.ok(band.start(options));
  function render(n,blocks=[n]){
    const out=channels(n);
    for(let i=0,j=0;i<n;j++){
      const size=blocks[j%blocks.length];
      band.render(...out.map(c=>c.subarray(i,i+size)));
      i+=size;
    }
    return out;
  }
  return {trace,band,render};
}

for(const rate of [44100,48000]) test(rate+' Hz · the two passes and five outputs survive block changes',()=>{
  const options={...start,bpm:113,variant:1};
  const length=Math.round(rate*60/113*6);
  const a=run(rate,options), b=run(rate,options);
  const ref=a.render(length,[128]), irregular=b.render(length,[1,64,512,7,83,297]);
  for(const [i,x] of ref.entries()){
    assert.ok(x.some(v=>v!==0));
    assert.equal(x.findIndex((v,j)=>v!==irregular[i][j]),-1,'first difference on channel '+i);
  }
  assert.deepEqual(a.trace,b.trace);
  assert.deepEqual(a.trace.filter(t=>t.key===0).map(t=>t.sample),[6,9]);
  assert.deepEqual(a.trace.filter(t=>t.key===5).map(t=>[t.pass,t.n,t.frame]),
    [1.75,4.5].map((beat,i)=>[i,34,Math.round(beat*rate*60/113)]));
});

test('a spread chord never delays an earlier bass note or snare, even after a tempo change',()=>{
  const {trace,band,render}=run(48000,{...start,last:1,bpm:76});
  render(1000);
  assert.ok(band.queue({...start,last:1,bpm:124,revision:2}));
  render(38000);
  const origin=48000*60/76;
  const expected=[];
  for(const [at,bpm] of [[0,76],[origin,124]]){
    const beat=48000*60/bpm;
    expected.push(...[[0,at],[1,at+720],[2,at+.005*beat],[3,at+.024*beat],[4,at+.25*beat]]
      .filter(([,frame])=>frame<39000).sort((a,b)=>a[1]-b[1]).map(([key,f])=>[key,Math.round(f)]));
  }
  assert.deepEqual(trace.map(t=>[t.key,t.frame]),expected);
});

test('restriking one string retires its former pitch and leaves its neighbour across a bar',()=>{
  const {trace,render}=run();
  const strings=render(35000)[4];
  assert.equal(strings[500],.25);
  assert.equal(strings[1200],.25+.125);
  assert.equal(strings[6800],.0625+.125);
  assert.equal(strings[12000],.125);
  assert.equal(strings[26000],.125);
  assert.equal(strings[34000],0);
  const second=trace.find(t=>t.key===1);
  assert.equal(second.frame+second.hold,28800);
});

test('a late change preserves the played pickup and resolution until the next pass',()=>{
  for(const late of [false,true]){
    const {trace,band,render}=run();
    const request=late?44000:23000;
    render(request);
    assert.ok(band.queue({...start,variant:1,revision:3}));
    assert.equal(band.queue({...start,revision:2}),false);
    assert.equal(band.queue({...start,variant:2,revision:4}),false);
    render(48001-request);
    assert.equal(band.status.variant,late?0:1);
    assert.equal(band.status.revision,3);
    render(72000);
    assert.deepEqual(trace.filter(t=>t.key>=5).map(t=>t.n),late?[30,31,34,35]:[34,35,34,35]);
  }
});

test('seek onto a new inversion bypasses the pickup and finite playback ends in zeroes',()=>{
  const {trace,band,render}=run();
  assert.equal(band.queue({...start,seek:3,revision:2}),false);
  assert.ok(band.queue({...start,seek:2,bpm:100,variant:1,once:true,revision:2}));
  const out=render(53000,[512]);
  assert.deepEqual(trace.filter(t=>t.key>=5).map(t=>[t.frame,t.n]),[[24000,35]]);
  assert.equal(band.status.frame,24000+28800);
  assert.equal(band.status.playing,false);
  assert.equal(band.status.done,true);
  assert.ok(out.every(c=>c.subarray(52800).every(x=>x===0)));
  assert.ok(band.start({...start,revision:3}));
  assert.equal(band.status.done,false);
});

test('Stop clears a queued seek, active strings, filters and take history',()=>{
  const {render,band}=run();
  const ref=render(75000);
  assert.ok(band.queue({...start,seek:2,variant:1,revision:2}));
  band.stop();
  const out=channels(256).map(c=>c.fill(1));
  band.render(...out);
  assert.ok(out.every(c=>c.every(x=>x===0)));
  assert.equal(band.start({...start,revision:2}),false);
  assert.ok(band.start({...start,revision:3}));
  assert.deepEqual(render(75000),ref);
});

test('reject missing or mismatched positions in the alternate arrangement before playback',()=>{
  for(const takes of [[],[99],[7],[6,8]]){
    const bank=fixture();
    bank.commands.findLast(e=>e.key===0).takes=takes;
    assert.throws(()=>createBand(bank,48000),/guitar/);
  }
});
