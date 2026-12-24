import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {song} from './score.mjs';
import {electric} from './strings.mjs';
import {createGuitarSelector} from '../guitar.mjs';
const get=file=>JSON.parse(readFileSync(new URL('../../../inst/'+file+'.json',import.meta.url)));
const lookup=createGuitarSelector(get('lead'));
const runs=get('lead-takes').zones.filter(z=>z.kind==='run');
const pc={Em7:[4,7,11,2],A7:[9,1,4,7],Gmaj7:[7,11,2,6],'F#m7':[6,9,1,4],
  Bm7:[11,2,6,9],Dmaj7:[2,6,9,1],Cmaj7:[0,4,7,11],Am7:[9,0,4,7]};

test('both performances resolve every contact to a chord tone at its physical position',()=>{
  for(const pass of [0,1]){
    const part=song(0,pass),line=electric(part,pass);
    const ids=new Set();
    assert.deepEqual(line,electric(song(1,pass),pass));
    assert.equal(line.positions.length,48);
    for(const e of line.events){
      const bar=Math.floor(e.beat/4);
      assert.ok(pc[part.bars[bar].name.split('/')[0]].includes(e.n%12),e.id);
      assert.equal(line.positions[bar][e.str],e.fr);
      assert.ok(!ids.has(e.id));
      ids.add(e.id);
      assert.ok(e.duration>e.offsetMs*124/60000 && e.v>0 && e.v<=1);
      if(e.art==='run'){
        assert.ok(runs.filter(z=>z.root===e.n && z.str===e.str && z.fret===e.fr &&
          z.len/48000>e.duration*60/76+.083).length>=2);
      }else assert.ok(lookup(e,e.art).ok,e.id);
    }
  }
});

test('the break sustains three shared strings while the high B gives way to A',()=>{
  const {events}=electric(song());
  const held=events.filter(e=>e.beat<116 && e.beat+e.duration>116);
  assert.deepEqual(held.map(e=>e.n),[55,60,64]);
  assert.equal(events.find(e=>e.beat===116).n,69);
  assert.ok(events.every(e=>e.beat>=8 && e.beat+e.duration<192));
});

test('a downstroke and an upstroke cross the strings in opposite physical order',()=>{
  const {events}=electric(song());
  for(let i=1;i<events.length;i++){
    const a=events[i-1],b=events[i];
    if(a.beat===b.beat){
      assert.equal(a.dir,b.dir);
      assert.equal(b.str-a.str,a.dir==='down'?1:-1);
      assert.ok(b.offsetMs>a.offsetMs);
    }
  }
  assert.equal(events.filter(e=>e.beat===188).length,6);
});

test('a one or two fret shift keeps the shape and coverage, impossible shifts fail',()=>{
  const part=song(),original=electric(part).events;
  for(const shift of [1,2]){
    const line=electric(part,0,shift);
    for(const [i,e] of line.events.entries()){
      assert.equal(e.n,original[i].n+shift);
      assert.equal(e.str,original[i].str);
      if(e.art==='run') assert.ok(runs.some(z=>z.root===e.n&&z.str===e.str));
      else assert.ok(lookup(e,e.art).ok);
    }
  }
  assert.throws(()=>electric(part,0,-1),/Unplayable/);
  assert.throws(()=>electric(part,0,18),/Unplayable/);
  part.bars[3].name='F13';
  assert.throws(()=>electric(part,0,0),/voicing/);
});
