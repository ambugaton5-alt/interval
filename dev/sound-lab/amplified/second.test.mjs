import test from 'node:test';
import assert from 'node:assert/strict';
import {bars,electric} from './score.mjs';
import {second} from './second.mjs';

const contact=({beat,str,fr,n,art,dir})=>[beat,str,fr,n,art,dir];
const first=pass=>electric(null,pass).events.filter(e=>e.beat>=96);
const strokes=part=>Object.values(Object.groupBy(part,e=>e.beat)).sort((a,b)=>a[0].beat-b[0].beat);

test('89 contacts agree with the written study and stay within the 13 approved source positions',()=>{
  assert.throws(()=>second(-1));
  assert.throws(()=>second(.5));
  for(const pass of [0,1]){
    const part=second(pass);
    assert.equal(part.length,89);
    assert.deepEqual(part.map(contact),first(pass).map(contact));
    assert.equal(new Set(part.map(e=>e.id)).size,89);
    assert.ok(part.every(e=>e.id.startsWith('r/')&&e.inst==='guitar'));
    const map=new Set(part.map(e=>[e.str,e.fr,e.art].join('/')));
    assert.equal(map.size,13);
    assert.ok(map.has('0/0/palm'));
    [[0,3],[0,2,3,5],[2,5,7],[2,5,7]].forEach((frets,str)=>{
      for(const fr of frets)assert.ok(map.has(str+'/'+fr+'/ring'));
    });
    assert.equal(part.filter(e=>e.art==='palm').length,35);
  }
});

test('independent accents and sweeps put both players alternately ahead without flams',()=>{
  assert.notDeepEqual(second(),second(1));
  assert.deepEqual(second(),second(2));
  for(const pass of [0,1]){
    const left=first(pass),right=second(pass),groups=strokes(right);
    assert.equal(groups.length,53);
    const delta=right.map((e,i)=>e.offsetMs-left[i].offsetMs);
    assert.ok(delta.every(x=>Math.abs(x)<4));
    assert.ok(delta.some(x=>x< -1)&&delta.some(x=>x>1));
    assert.ok(right.every(e=>e.v>0&&e.v<=1&&e.offsetMs>=0));
    assert.ok(right.filter((e,i)=>Math.abs(left[i].v-e.v)>.01).length>50);
    assert.ok(right.filter((e,i)=>Math.abs(left[i].duration-e.duration)>.005).length>60);
    for(const row of groups.filter(row=>row.length===3)){
      assert.ok(row[0].offsetMs<row[1].offsetMs&&row[1].offsetMs<row[2].offsetMs);
      assert.ok(row[2].offsetMs-row[0].offsetMs<4);
    }
    const palms=right.filter(e=>e.art==='palm');
    assert.ok(palms.every((e,i)=>!i||e.v!==palms[i-1].v));
    const climb=palms.filter(e=>e.beat>=122);
    assert.equal(climb.length,8);
    assert.ok(climb.every((e,i)=>!i||e.duration>climb[i-1].duration));
    assert.ok(climb.every((e,i)=>i%2===0||e.v<climb[i-1].v));
  }
});

test('even with pick offsets and releases, each hand clears at 124 bpm before the next stroke or stop',()=>{
  const stops=bars.flatMap((bar,i)=>bar.stops.map(([a])=>4*i+a)).filter(beat=>beat>96);
  assert.deepEqual(stops,[111.5,124.5,125.5]);
  for(const pass of [0,1]){
    const groups=strokes(second(pass));
    for(const [i,row] of groups.entries()){
      const beat=row[0].beat;
      const end=Math.min(groups[i+1]?.[0].beat??132,stops.find(a=>a>beat)??132);
      for(const e of row){
        const tail=e.art==='palm'?.017:e.duration>=1?.035:.023;
        assert.ok(e.duration>0&&beat+e.duration+(e.offsetMs/1000+tail)*124/60<=end,e.id);
        if(e.art==='palm')assert.ok(e.duration<=(beat>=122?.19:.27));
        if(beat===126)assert.ok(e.duration>5&&e.duration<=5.76);
      }
    }
  }
});
