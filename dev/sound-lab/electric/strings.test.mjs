import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {song} from './score.mjs';
import {electric,chart} from './strings.mjs';
import {takes,inspect} from './takes.mjs';
import {createGuitarSelector} from '../guitar.mjs';

const get=file=>JSON.parse(readFileSync(new URL('../../../inst/'+file+'.json',import.meta.url)));
const lead=get('lead'),runs=get('lead-takes'),select=createGuitarSelector(lead);
const pcs={Bm7:[11,2,6,9],G6:[7,11,2,4],Gm6:[7,10,2,4],Dmaj7:[2,6,9,1],
  A7:[9,1,4,7],Em7:[4,7,11,2],'F#m7':[6,9,1,4],'D/F#':[2,6,9],D6:[2,6,9,11]};
const bars=[16,30,40,45];

test('all twelve guitar transpositions are playable with the recorded string and articulation',()=>{
  for(const v of [0,1])for(const pass of [0,1]){
    const score=song(v,pass);
    const base=electric(score,pass).events;
    assert.equal(new Set(base.map(e=>e.id)).size,base.length);
    for(let shift=0;shift<12;shift++){
      const {events,positions}=electric(score,pass,shift);
      for(const [i,e] of events.entries()){
        const b=Math.floor(e.beat/4);
        assert.ok(pcs[score.bars[b].name].includes((e.n-shift)%12),e.id);
        assert.equal(e.n,base[i].n+shift);
        assert.equal(e.fr,positions[b].frets[e.str]);
        assert.equal(e.str,base[i].str);
        assert.ok(e.duration*60000/124>e.offsetMs && e.v>0 && e.v<=1);
        if(e.art==='vib')assert.ok(runs.zones.some(z=>z.kind==='vib'&&z.str===e.str&&z.fret===e.fr));
        else assert.ok(select(e,e.art).ok,e.id);
      }
    }
  }
  for(const shift of [-1,.5,16])assert.throws(()=>electric(song(),0,shift),/Unplayable/);
});

test('only the top voice changes over three continuing strings at every editable downbeat',()=>{
  const display=chart(song().bars);
  assert.deepEqual(display.flatMap((b,i)=>b.edit!=null?[i+1]:[]),bars);
  for(const [j,b] of bars.entries()){
    assert.equal(display[b-1].edit,j);
    assert.equal(display[b-1].shape,'xx5756');
    assert.equal(display[b-1].alternateShape,'xx5757');
    for(const v of [0,1])for(const pass of [0,1]){
      const {events}=electric(song(v,pass),pass);
      const beat=(b-1)*4;
      const tied=events.filter(e=>e.beat===beat&&e.tie);
      assert.deepEqual(tied.map(e=>e.n),[55,62,64]);
      assert.deepEqual(events.filter(e=>!e.tie&&e.beat===beat).map(e=>e.n),[70+v]);
      for(const t of tied){
        const earlier=events.findLast(e=>e.str===t.str&&e.beat<beat);
        assert.ok(earlier.carry && earlier.beat+earlier.duration===beat);
        assert.equal(earlier.extend,t.duration);
        assert.equal(earlier.n,t.n);
      }
    }
  }
});

test('right-hand order, shaped left-hand ends and space for a changed fret are independent',()=>{
  for(const p of [0,1]){
    const {events}=electric(song(0,p),p);
    const last=new Map();
    let strokes=0;
    for(const [i,e] of events.entries()){
      const prev=last.get(e.str);
      if(prev&&!e.tie){
        const gap=e.beat-prev.beat-prev.duration;
        assert.ok(gap>=(e.n===prev.n?.023:.091),e.id);
      }
      if(e.depth>1&&e.offsetMs>0&&!e.carry&&!e.tie){
        const before=events[i-1];
        assert.equal(before.beat,e.beat);
        assert.equal(e.str-before.str,e.dir==='down'?1:-1);
        assert.ok(e.offsetMs>before.offsetMs);
        assert.notEqual(e.duration,before.duration);
        if(e.dir==='up')strokes++;
      }
      last.set(e.str,e);
    }
    assert.ok(strokes>70);
    for(const b of [28,47])assert.ok(events.filter(e=>Math.floor(e.beat/4)===b-1)
      .every(e=>e.beat+e.duration<(b-1)*4+2.5));
  }
});

test('short, contaminated or mismatched attacks cannot fill an alternate slot',()=>{
  const e=electric(song()).events.find(e=>e.fr===7&&e.str===5&&e.duration<.4);
  const zone=runs.zones.find(z=>z.str===e.str&&z.fret===e.fr&&z.kind==='run');
  const z={...zone,start:0};
  const pcm=new Int16Array(24000).fill(800);
  const choices={zones:[z,{...z,len:5000},{...z,str:4},{...z,root:z.root+1}],pcm};
  assert.equal(takes(e,select,choices).length,2);
  pcm.fill(2400,0,96);
  assert.equal(takes(e,select,choices).length,1);
  assert.deepEqual(takes({...e,art:'dead'},select,choices),[]);
  assert.equal(takes({...e,art:'palm',duration:.14},select,choices)[0].pm,1);
  assert.deepEqual(takes({...e,art:'vib'},select,choices),[]);
  assert.throws(()=>inspect({left:new Float32Array(24000),contact:80},z,.3),/Unstable/);
});
