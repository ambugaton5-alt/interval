import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
const { model, kit, waits, 'play-it/page':{playIt} }=await createRequire(import.meta.url)('../tools/engines.cjs').load('model','waits','play-it/page');

let next, bar=0, stopped=0, restored=0, note, off=0, play, order, pending;
globalThis.requestAnimationFrame = f => (next=f, 1);
globalThis.cancelAnimationFrame = () => { next=null; };
const el=(tag,props,...body)=>({tag,...props,body});
const state=model.clean({tonic:'D',scale:'dorian',inst:'guitar'});
const backing={
  round:r=>{order=r;},
  play:doc=>{play=doc;return pending||true;},
  where:()=>({bar}), playing:()=>true, stop:()=>stopped++
};
const P={el,backing,state:()=>state,instrument:()=>model.instrument(state),
  board:()=>({wake(){}}), redraw(){}, playing(){}, startBand(){}, restoreBand(){restored++;},
  notes:async f=>{note=f;return {stop:()=>off++};}};
const make=()=>playIt(P,{sing(){}},{tonic:'D',scale:'dorian',from:'Mode ruler'});
const button=(p,k)=>p.words().flatMap(x=>[x,...x.body||[]]).find(n=>n['data-k']===k).on();
const hand=p=>p.scene(state).notes;
const player=make(), live=new Float32Array(512);
const read=waits.ear();
let t=0;
const levels=p=>{live.fill(.9);p.handLevels(live);return read(live,++t);};
const verify=p=>assert.deepEqual(levels(p),[],'the backing filled in a waiting note');
assert.throws(()=>verify({handLevels(){}}));
await player.play();
assert.equal(order.gaps,'12,4');
assert.equal(play.bpm,84);
for(const i of [0,1,2,3]){bar=i;next();assert.equal(hand(player).filter(n=>n.solid).length,3);}
bar=4;next();
assert.equal(hand(player).filter(n=>n.waits).length,2);
verify(player);
const [,f,b]=hand(player);
player.touch(f.s,f.f,true);verify(player);
player.touch(f.s,f.f,false);assert.deepEqual(levels(player),[kit.keyOf(f.s,f.f)]);verify(player);
await button(player,'listen-it');
note(b.midi-12);verify(player);
note(b.midi);assert.deepEqual(levels(player),[kit.keyOf(b.s,b.f)]);verify(player);
for(const i of [8,9,10,11]){bar=i;next();assert.equal(hand(player).length,0);note(f.midi);verify(player);}
bar=0;next();assert.equal(hand(player).length,3);
player.end();assert.equal(stopped,1);assert.equal(off,1);assert.equal(restored,1);assert.equal(next,null);
// Find can put away a playing page, then give back the very same object.
await player.play();bar=4;next();player.touch(f.s,f.f,false);
assert.deepEqual(levels(player),[kit.keyOf(f.s,f.f)]);
player.stop();assert.equal(hand(player).length,3);
let done, plugged;
pending=new Promise(r=>{done=r;});
P.notes=()=>new Promise(r=>{plugged=r;});
const late=make();
const starting=late.play(), opening=button(late,'listen-it');
late.end(); done(true); plugged({stop:()=>off++});
await Promise.all([starting,opening]);
assert.equal(next,null);assert.equal(off,2);assert.equal(restored,3);
P.notes=async()=>{throw Error('no device');};
const fail=make();await button(fail,'listen-it');
assert.match(JSON.stringify(fail.words()),/Check the input/);
pending=Promise.reject(Error('no sound'));
await fail.play();assert.equal(fail.busy,false);
assert.match(JSON.stringify(fail.words()),/could not start/);
console.log('Three turns, waits.ear, stale starts, late mic, denied input, band failure and planted band bleed passed');
// The band can spell the same pitch differently. Follow the ruler for the chord's root.
function checkLabel(p,chord) {
  const line=p.words().find(n=>n.tag==='p.it-band');
  assert.equal(line.body[0],chord+' · Funk');
}
for(const [tonic,scale,chord] of [['Fs','lydian','F♯maj7'],['Ab','minor','A♭m7'],['D','dorian','Dm7']]) {
  const p=playIt(P,{sing(){}},{tonic,scale,from:'Mode ruler'});
  checkLabel(p,chord);
  assert.throws(()=>checkLabel(p,'WRONG'),assert.AssertionError);
}
console.log('Ruler and chord spellings agree, including F♯ Lydian and A♭ minor');
