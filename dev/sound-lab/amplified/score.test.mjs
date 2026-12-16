import test from 'node:test';
import assert from 'node:assert/strict';
import {electric,bars,sections} from './score.mjs';
import {rhythm} from './rhythm.mjs';
import {createBand} from '../live/clock.mjs';

test('one playable guitar, a higher return, a three-note pickup and the recorded bend',()=>{
  const {tab,events}=electric();
  assert.equal(new Set(events.map(e=>e.id)).size,events.length);
  assert.equal(tab.length,33);
  assert.equal(sections.at(-1).last,tab.length);
  for(const [i,row] of tab.entries()){
    const until=new Array(6).fill(0);
    for(const {str,fr,at,duration} of row){
      assert.ok(fr>=0&&fr<=9);
      assert.ok(until[str]<=at,'overlap '+(i+1));
      until[str]=at+duration;
      assert.ok(until[str]<=4||i===31);
    }
  }
  const note=(b,t)=>events.find(e=>e.beat===4*(b-1)+t).n;
  for(const t of [0,.75,2.5,3,3.5])assert.equal(note(17,t)-note(1,t),12);
  assert.deepEqual([3.25,3.5,3.75].map(t=>note(8,t)),[55,56,57]);
  assert.equal(tab[9][0].art,'bend');
  assert.equal(note(10,0),62);
  assert.equal(tab[32].length,0);
});

test('study 5 matches all 53 strokes and 89 contacts including the closing sixteenths',()=>{
  const expected=['EmmmGmmm','EmmA-mG-','EmmmGmmm','C---D--r','EmmmGmmm','EmmA-mG-','Emmmmmmmmmmm','CrDrE---'];
  const grips={E:[40,47,52],G:[43,50,55],A:[45,52,57],C:[48,55,60],D:[50,57,62],m:[40]};
  for(const pass of [0,1]){
    const guitar=electric(null,pass).events.filter(e=>e.beat>=96);
    assert.equal(guitar.length,89);
    assert.equal(guitar.filter(e=>e.art==='palm').length,35);
    expected.forEach((row,b)=>[...row].forEach((letter,k)=>{
      const at=b===6&&k>=4?2+(k-4)/4:k/2;
      const group=guitar.filter(e=>e.beat===96+4*b+at);
      assert.deepEqual(group.map(e=>e.n),grips[letter]??[]);
      if(group.length===3){
        assert.ok(group.every((e,i)=>e.art==='ring'&&e.dir==='down'&&(!i||e.str===group[i-1].str+1)));
        assert.ok(group[2].offsetMs-group[0].offsetMs<4);
      }else if(letter==='m'){
        const e=group[0];
        assert.equal(e.art,'palm');
        assert.equal(e.dir,b===6&&k>3&&k%2?'up':'down');
        assert.ok(e.duration<(b===6&&k>3?.25:.5)-.04);
      }
    }));
    const ramp=guitar.filter(e=>e.beat>=122&&e.beat<124);
    assert.equal(ramp.length,8);
    assert.ok(ramp.every((e,i)=>!i||e.duration>ramp[i-1].duration));
    for(const [i,e] of guitar.entries()){
      const next=guitar.find(x=>x.beat>e.beat);
      const tail=e.art==='palm'?.017:e.duration>=1?.035:.023;
      if(next)assert.ok(e.beat+e.duration+tail*124/60<=next.beat,'cut '+i);
      if(i&&e.art==='palm')assert.notEqual(e.v,guitar[i-1].v);
    }
  }
});

test('all instruments leave every written stop clear on both passes',()=>{
  for(const pass of [0,1]){
    const all=[...rhythm(pass),...electric(null,pass).events];
    for(const [i,b] of bars.entries())for(const [a,z] of b.stops)
      assert.ok(!all.some(e=>e.beat>=4*i+a&&e.beat<4*i+z));
  }
});

test('the room gate follows a non-integer tempo, a seek and Stop across block boundaries',()=>{
  const score={bars:[{stops:[[3,4]]},{stops:[[.5,1],[1.5,2]]}],amplified:true,electric:true,
    beats:4,rate:48000,bpm:100,commands:[],samples:[],groups:[],versions:2};
  for(const rate of [44100,48000]){
    const b=createBand(score,rate),p={bpm:103,first:0,last:2,revision:1};
    assert.ok(b.start(p));
    const start=Math.round(4*rate*60/103);
    const read=n=>{
      const data=Array.from({length:6},()=>new Float32Array(n));
      b.render(...data);
      return data[5];
    };
    read(start-15);
    assert.ok(b.queue({...p,bpm:117,revision:2,seek:1}));
    const y=read(2*rate);
    assert.ok(y.subarray(0,15).every(x=>x===0));
    assert.equal(y[155],1);
    for(const [a,z] of score.bars[1].stops){
      const i=15+Math.round(a*rate*60/117);
      const j=15+Math.round(z*rate*60/117);
      assert.ok(y.subarray(i+1,j).every(x=>x===0));
      assert.equal(y[j+140],1);
    }
    b.stop();
    assert.ok(read(127).every(x=>x===0));
  }
});
