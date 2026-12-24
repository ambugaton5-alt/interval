import assert from 'node:assert/strict';
import test from 'node:test';
import {Finder} from '../recognition/match.mjs';
import {ballad} from './ballad.mjs';
import {funk} from './funk.mjs';

const songs=[ballad(),funk()];
const part=(s,name,start=0,end=4*s.bars)=>s.events.filter(e=>e.part===name&&e.b>=start&&e.b<end);
const pitches=notes=>notes.map(n=>n.midi);
const ms=(s,beats)=>beats*60000/s.bpm;

for(const [i,s] of songs.entries()){
  test(s.title+' is reproducible, with room to release every picked note and bass attack',()=>{
    assert.deepEqual(s,[ballad,funk][i]());
    const parts=new Set(['guitar','bass','drums','piano']);
    assert.deepEqual(new Set(s.events.map(e=>e.part)),parts);
    assert.equal(s.meter,4);
    let prev=0;
    for(const e of s.events){
      assert.ok(e.b>=prev&&e.d>0&&e.b+e.d<=4*s.bars);
      assert.ok(e.vel>0&&e.vel<=1);
      prev=e.b;
    }
    for(const [name,lo,hi] of [['guitar',46,76],['bass',28,53]]){
      let last;
      const notes=part(s,name);
      for(const n of notes){
        assert.ok(Number.isInteger(n.midi)&&n.midi>=lo&&n.midi<=hi);
        assert.ok(ms(s,n.d)>=110);
        const gap=last&&ms(s,n.b-last.b-last.d);
        if(last)assert.ok(gap>=25,name+' release at '+n.b);
        if(n.art==='join'){
          assert.equal(name,'guitar');
          assert.ok(n.b>=16&&last&&!last.art&&gap<65);
          assert.ok(Math.abs(n.midi-last.midi)>=1&&Math.abs(n.midi-last.midi)<=4);
        }else if(n.art){
          assert.equal(name,'bass');
          assert.equal(n.art,'ghost');
          assert.ok([28,30,31,33,35].includes(n.midi)&&n.vel<.45);
        }
        last=n;
      }
      if(name==='guitar')assert.ok(notes.some(n=>n.art==='join'));
    }
  });

  test(s.title+' keeps the kit within reach and never asks a held key to strike again',()=>{
    const times=new Map();
    for(const {lane,b} of part(s,'drums')){
      const limb={K:'foot',P:'other foot',H:'right',R:'right',C0:'right',C1:'right',
        S:'left',T:'left',M:'left',F:'left'}[lane];
      assert.ok(limb);
      if(times.has(limb))assert.ok(ms(s,b-times.get(limb))>110,lane+' recovery at '+b);
      times.set(limb,b);
    }
    const keys=part(s,'piano');
    for(const n of keys){
      const held=keys.filter(e=>e.b<=n.b&&e.b+e.d>n.b);
      const sounding=pitches(held).sort((a,b)=>a-b);
      assert.equal(new Set(sounding).size,held.length);
      assert.ok(sounding.some((v,i)=>i<5&&sounding.length-i<=6&&
        v-sounding[0]<=12&&(i===sounding.length-1||sounding.at(-1)-sounding[i+1]<=12)));
    }
    let lift=0;
    for(const p of s.pedals??[]){
      assert.ok(p.b>=lift&&p.d>0&&p.b+p.d<=4*s.bars);
      lift=p.b+p.d;
    }
  });
}

test('both guitar openings remain distinct after a key, pulse and attack placement change',()=>{
  const refs=songs.map((s,i)=>({id:s.id,title:s.title,bpm:s.bpm,meter:s.meter,root:i?57:50,
    style:i?'funk':'soul',notes:part(s,'guitar',0,16)}));
  const finder=new Finder(refs);
  for(const r of refs){
    assert.ok(r.notes.length>=12);
    for(const [speed,shift] of [[1.16,-2],[.88,3]]){
      const bpm=r.bpm*speed;
      const heard=r.notes.map(({b,midi},i)=>({midi:midi+shift,t:.34+b*60/bpm+(i%3-1)*.008}));
      const found=finder.find(heard);
      assert.equal(found.id,r.id);
      assert.equal(found.root,r.root+shift);
      assert.ok(Math.abs(found.bpm-bpm)<.5);
    }
  }
});

test('Orchard Road gives the piano the last word before a quieter return',()=>{
  const s=songs[0];
  const head=part(s,'guitar',0,4),back=part(s,'guitar',64,68);
  assert.deepEqual(pitches(head),[57,62,64,66,69,64]);
  assert.deepEqual(pitches(back),pitches(head));
  assert.ok(back.every((e,i)=>e.vel<head[i].vel));
  assert.equal(part(s,'guitar',62.5,64).length,0);
  assert.deepEqual(pitches(part(s,'piano',62.5,64)),[59,57]);
  assert.equal(part(s,'drums',72).length,0);
  assert.deepEqual(pitches(part(s,'bass',72)),[31,34,33,38]);
  assert.equal(part(s,'guitar').at(-1).midi,62);
});

test('Side Door passes the riff through three registers and leaves space for bass',()=>{
  const s=songs[1];
  const head=part(s,'guitar',0,4);
  assert.deepEqual(pitches(head),[64,69,67,60,62,63,64]);
  assert.deepEqual(pitches(part(s,'guitar',64,68)),pitches(head));
  for(const [name,b,shift] of [['piano',16,12],['bass',48,-24]]){
    const answer=part(s,name,b+.5,b+4).filter(e=>e.art!=='ghost');
    assert.deepEqual(pitches(answer),pitches(head).map(n=>n+shift));
    assert.ok(answer.every((e,i)=>Math.abs(ms(s,e.b-b-head[i].b))<=12));
    assert.equal(part(s,'guitar',b+.5,b+4).length,0);
  }
  assert.ok(part(s,'bass').filter(e=>e.art==='ghost').length>=8);
  assert.deepEqual(pitches(part(s,'guitar',76)),[57,60,64,69]);
});
