import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import test from 'node:test';
import {plan} from '../connected/hand.mjs';
import {contacts} from '../lines/guitar.mjs';
import {common} from '../ensemble/common.mjs';
import {quartet} from '../pocket/quartet.mjs';
import {interpretGuitar} from './guitar.mjs';

const scores=[common().piece,quartet()];
const part=piece=>piece.events.filter(e=>e.part==='guitar');
const pitches=notes=>notes.map(n=>n.midi);
const mean=(notes,f)=>notes.reduce((sum,n)=>sum+f(n),0)/notes.length;
const offset=n=>n.b-Math.round(4*n.b)/4;
const bySlot=(notes,i)=>notes.filter(n=>Math.round(n.b*4)%4===i);
const release=n=>n.b+n.d;

for(const piece of scores)test(piece.title+' keeps the same notes and cadences under two pairs of hands',()=>{
  const original=part(piece),snapshot=structuredClone(original);
  const play=id=>interpretGuitar(original,{id},piece.bpm);
  const iris=play('iris'),kit=play('kit');
  assert.deepEqual(original,snapshot);
  assert.deepEqual(play('iris'),iris);
  for(const line of [iris,kit]){
    assert.deepEqual(pitches(line),pitches(original));
    for(const [i,n] of line.entries()){
      const slot=Math.round(original[i].b*4);
      if(slot%16===0)assert.equal(n.b,slot/4);
      assert.ok(n.vel>0&&n.vel<=1&&n.b>=0&&n.d>0);
      assert.ok(release(n)<=(line[i+1]?.b??piece.bars*4)+1e-9);
      if(n.art==='join'){
        assert.ok(Math.abs(release(line[i-1])-n.b)<1e-9);
        assert.ok(Math.abs(n.midi-line[i-1].midi)<=4);
      }
      if(original[i].d>2)assert.ok(Math.abs(release(n)-release(original[i]))<.001);
    }
  }
  assert.ok(mean(bySlot(iris,2),offset)>.09&&mean(bySlot(kit,2),offset)<0);
  assert.ok(mean(bySlot(iris,3),offset)>.04&&mean(bySlot(kit,3),offset)<0);
  assert.ok(mean(iris,n=>n.d)>mean(kit,n=>n.d)*1.2);
  assert.ok(mean(kit,n=>n.vel)>mean(iris,n=>n.vel)+.08);
  const count=(notes,art)=>notes.filter(e=>e.art===art).length;
  assert.ok(count(iris,'finger')>count(kit,'finger'));
  assert.ok(count(iris,'join')>count(kit,'join')&&count(kit,'join')>0);
});

const decoder=spawnSync(process.env.FFMPEG||'ffmpeg',['-version'],{windowsHide:true});
test('both guitarists have recorded contacts, playable moves and a ringing final note',
  {skip:decoder.status!==0&&'FFmpeg required to check local sample banks'},()=>{
    const rate=48000;
    for(const piece of scores)for(const id of ['iris','kit']){
      const {bpm,bars,meter}=piece;
      const frame=b=>Math.round(b*60*rate/bpm);
      const notes=interpretGuitar(part(piece),{id},bpm);
      const events=contacts(notes.map(e=>({
        frame:frame(e.b),endFrame:frame(release(e)),n:e.midi,v:e.vel,
        d:e.d*4,slot:Math.round(e.b*4),join:e.art==='join',finger:e.art==='finger'
      })),rate);
      const hand=plan(events,bars*meter*60/bpm);
      assert.equal(hand.length+hand.flatMap(e=>e.move).length,notes.length);
      assert.equal(hand.at(-1).take,'vib');
      for(const [i,e] of hand.entries()){
        assert.ok(e.off<=(hand[i+1]?.at??frame(bars*meter)));
        assert.ok(e.off-e.at>=rate*.09);
      }
    }
  });
