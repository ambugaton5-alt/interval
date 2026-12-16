import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const read = path => readFileSync(new URL('../../' + path, import.meta.url), 'utf8');
const src = f => read('dev/src/page/band/' + f);
const ctx = { URL, Blob, performance, addEventListener(){}, setTimeout(){}, clearTimeout(){},
  document: { baseURI: 'http://localhost/', createElement: () => ({}), head: { appendChild(){} } } };
ctx.window = ctx;
vm.createContext(ctx);
vm.runInContext(read('music-brain.js'), ctx);
vm.runInContext(src('ORDER.txt').trim().split(/\r?\n/).map(src).join('\n'), ctx);
const B = ctx.IntervalBand;
const track = JSON.parse(read('dev/src/band/tracks-v2.json')).tracks.find(x => x.id === 'v2:heavy-riff-pocket');
const song = opts => B.buildTrackV2Song(track, opts);
const riff = opts => {
  const s = song(opts);
  s.sections = [s.sections[track.previewSection]];
  return s;
};
const events = (s, opts) => Array.from(B.mods.arranger.arrange(s, opts).events);
const guitar = (list, who = 'gtr') => list.filter(e => e.inst === who && e.k === 'pluck');
const bass = list => list.filter(e => e.inst === 'bass' && e.k === 'on');
// The flat seventh moves to the next string. Count one root per stroke.
const roots = (list, who) => guitar(list, who).filter((e,i,a) => !i || e.t-a[i-1].t > .03);

test('Jam heavy pair plays distinct real contacts, with pressure changes, stops and two answers', () => {
  const s = riff(), a = events(s);
  assert.deepEqual(a, events(s));
  const zones = JSON.parse(read('inst/chug.json')).zones;
  const pair = [roots(a), roots(a,'gtr2')];
  for (const hand of pair) {
    const mutes = hand.filter(e => e.n === 35 && e.mute >= .7);
    assert.ok(mutes.length >= 8);
    assert.ok(new Set(mutes.map(e => e.take)).size >= 2);
    assert.ok(new Set(mutes.map(e => e.mute)).size >= 5);
    assert.deepEqual(hand.slice(0,7).map(e=>e.n), [35,35,35,38,35,35,36]);
    assert.deepEqual(hand.filter(e=> e.t >= 7.96).slice(0,7).map(e=>e.n), [35,35,35,40,35,35,38]);
    for (const e of hand) {
      assert.equal(e.n, 35 + 5*e.s + e.fr);
      assert.ok(Math.abs(e.fr-e.take) <= 3);
      assert.ok(zones.some(z=>z.fret===e.take && z.str===e.s && !!z.pm===(e.mute>=.7)));
    }
    assert.ok(a.some(e=>e.inst===hand[0].inst && e.s===0 && e.k==='damp' && e.t>7 && e.t<7.5));
  }
  for (const [i,e] of pair[0].entries()) assert.notEqual(e.take, pair[1][i].take);
});

test('Djent stays on the kick across practice tempos, including when a player sits out', () => {
  for (const tempo of [86,120,164]) {
    const s = riff({tempo}), a = events(s);
    const stamp = e => Math.round(e.t * tempo / 15);
    const kicks = a.filter(e=>e.p==='K').map(stamp);
    assert.deepEqual(roots(a).map(stamp),kicks);
    assert.ok(bass(a).length < kicks.length);
    assert.ok(bass(a).every(e=>kicks.includes(stamp(e))));
    assert.equal(bass(a)[0].n,23);
    s.band.drums.on=false;
    assert.deepEqual(roots(events(s)).map(stamp),kicks);
  }
  for (const [roleId,player] of [['bass-pocket',bass],['own-rhythm-gtr',guitar]]) {
    assert.equal(player(events(riff({roleId}),{ending:true})).length,0);
  }
});

test('Djent transposes, honours beat edits and keeps note offs paired through the ending', () => {
  const s = riff({keepKey:true,tonic:'E'});
  assert.equal(roots(events(s))[0].n,40);
  assert.equal(bass(events(s))[0].n,28);
  s.patterns.riff.lanes.K.s = 'X.......x.......'.repeat(4);
  assert.deepEqual(roots(events(s)).slice(0,2).map(e=>e.n),[40,40]);
  assert.equal(roots(events(s)).length,16);
  const a = events(song(),{ending:true});
  assert.deepEqual(bass(a).map(e=>e.n),a.filter(e=>e.inst==='bass'&&e.k==='off').map(e=>e.n));
  assert.ok(bass(a).every(e=>e.n>=23&&e.n<=34));
  assert.equal(bass(a).at(-1).n,23);
  assert.ok(a.every(e=>Number.isFinite(e.t)&&e.t>=0));
});

test('The B riff uses distinct low-string picks across the stereo pair and keeps real palm mutes',()=>{
  const a=events(riff());
  const left=roots(a),right=roots(a,'gtr2');
  assert.equal(left.length,right.length);
  for(const hand of [left,right]){
    const low=hand.filter(e=>e.low!=null);
    assert.ok(low.some(e=>e.mute>=.7) && low.some(e=>e.mute<.7));
    assert.ok(hand.some(e=>e.s===0 && e.mute>.8 && e.low==null));
    assert.ok(low.every(e=>e.s===0 && Math.abs(e.n-e.low)<=3 && e.low>=30 && e.low<=39));
    assert.ok(new Set(low.filter(e=>e.n===35).map(e=>e.low)).size>=2);
  }
  for(const [i,e] of left.entries())if(e.low!=null)assert.notEqual(e.low,right[i].low);
  assert.ok(bass(a).filter(e=>e.low && e.n===23).length>=8);
  assert.ok(!guitar(events(riff({keepKey:true,tonic:'E'}))).some(e=>e.low!=null));
  const finger=riff();
  finger.band.bass.voice='finger';
  assert.ok(!bass(events(finger)).some(e=>e.low));
});

test('Jam plays the intended guitar layer, rotates low bass dynamics and recovers when optional packs unload',()=>{
  const env={window:{},Int16Array};
  vm.runInNewContext(read('dev/src/page/blocks/08-iv-band-engine.js'),env);
  const engine=new (env.window.__makeBandProcessor(48000))();
  const send=data=>engine.port.onmessage({data});
  send({type:'config',voices:{kit:'punch',gtr:'heavy',bass:'pick'}});
  for(const id of ['electric','chug','pick','lowgtr','lowpick']){
    const bank=JSON.parse(read('inst/'+(id==='pick'?'pick-hd':id)+'.json'));
    send({...bank,type:'inst',id,pcm:new Int16Array(32),ch:1});
  }
  const a=events(riff()),pluck=guitar(a).find(e=>e.low===35),hit=bass(a).find(e=>e.low && e.n===23);
  for(let n=30;n<=39;n++)for(const pm of [0,1]){
    engine.trigger({...pluck,n,low:n,mute:pm});
    const z=engine.slots.gtr[0].z;
    assert.equal(z.root,n);
    assert.equal(z.pm,pm);
  }
  for(let n=23;n<=34;n++)for(const v of [.67,.95]){
    const takes=engine.insts.lowpick.byKey[n].filter(z=>v>=z.vlo && v<z.vhi);
    assert.equal(takes.length,3);
    let prev;
    for(let i=0;i<6;i++){
      engine.trigger({...hit,n,v});
      const z=engine.bassVoice.z;
      assert.ok(takes.includes(z) && Math.abs(z.root-n)<=1);
      assert.notEqual(z.start,prev);
      prev=z.start;
    }
  }
  for(const id of ['lowgtr','lowpick'])send({type:'dropInst',id});
  engine.trigger(pluck);
  assert.equal(engine.slots.gtr[0].z.fret,pluck.take);
  engine.trigger(hit);
  assert.ok(engine.insts.pick.byKey[23].includes(engine.bassVoice.z));
});

