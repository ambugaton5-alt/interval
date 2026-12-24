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

const makePhysical = (rate, late = false) => {
  const env = vm.createContext({window:{}, Int16Array, Float32Array, Float64Array, Math});
  const load = () => vm.runInContext(read('synth.js'),env);
  if (!late) load();
  vm.runInContext(read('dev/src/page/blocks/08-iv-band-engine.js'),env);
  const engine = new (env.window.__makeBandProcessor(rate))();
  const config = () => engine.port.onmessage({data:{type:'config',voices:{gtr:'heavy'}}});
  if (late) { config(); assert.ok(!engine.wires); load(); }
  config();
  return {engine, S:env.IVSynth};
};
const energy = data => data.reduce((e,x)=>e+x*x,0);

for (const rate of [44100,48000]) {
  test('Jam physical string at '+rate+' Hz, both hands, live and export, stops and bank fallback',()=>{
    for(const [id,root] of [['heavy-riff-pocket',35],['thrash-80s',40],['thall-cataclysm',23]]) {
      const t = JSON.parse(read('dev/src/band/tracks-v2.json')).tracks.find(x=>x.id==='v2:'+id);
      const song=B.buildTrackV2Song(t);
      const score=()=>events(song,{only:t.previewSection,ending:true});
      const ordinary=structuredClone(score());
      assert.ok(!ordinary.some(e=>'wire' in e),'Jam must default to recorded guitar');
      // Loading the module for another player must never change the guitar.
      const sound=makePhysical(rate).engine;
      for(const name of ['electric','strokes']){
        const bank=JSON.parse(read('inst/'+name+'.json'));
        sound.port.onmessage({data:{...bank,type:'inst',id:name,pcm:new Int16Array(32),ch:1}});
      }
      for(const who of ['gtr','gtr2']){
        const first=ordinary.find(e=>e.inst===who&&e.s===0&&e.stroke);
        sound.trigger(first);
        assert.equal(sound.slots[who][0].z.id, first.stroke);
        assert.ok(!sound.wires[who].active);
      }
      let list;
      ctx.IntervalBrain.physicalStrings=true;
      try { list=structuredClone(score()); }
      finally { ctx.IntervalBrain.physicalStrings=false; }
      assert.equal(list.length,ordinary.length);
      list.forEach(({wire,...e},i)=>assert.deepEqual(e,ordinary[i],id+' event '+i));
      const hits=list.filter(e=>e.wire!=null);
      if(root===23){assert.equal(hits.length,0);continue;}
      assert.ok(hits.length>20 && hits.every(e=>!e.s && e.n===root+e.fr));
      assert.ok(hits.some(e=>!(e.wire&1)));
      if(root===40) assert.ok(hits.some(e=>e.wire&1));
      const prints=[false,true].map(late=>{
        const {engine}=makePhysical(rate,late);
        const start=inst=>{
          const e=hits.find(x=>x.inst===inst);
          engine.trigger({...e,scoreAttack:5});
          assert.equal(engine.slots[inst][0],engine.wires[inst]);
          assert.equal(engine.wires[inst].note,root);
          assert.ok(!engine.instVoices.some(v=>v.active));
        };
        start('gtr'); start('gtr2');
        const output=new Float32Array(1024);
        for(let i=0;i<1024;i+=128){
          engine.bus.gtr.fill(0);engine.bus.gtr2.fill(0);
          engine.renderVoices(0,128);
          output.set(engine.bus.gtr.subarray(0,128),i);
        }
        assert.ok(energy(output)>.001);
        assert.notDeepEqual(engine.bus.gtr,engine.bus.gtr2);
        engine.trigger({inst:'gtr',s:0,k:'damp',scoreAttack:4,relMs:8});
        assert.equal(engine.slots.gtr[0],engine.wires.gtr);
        engine.trigger({inst:'gtr',s:0,k:'damp',scoreAttack:5,relMs:8});
        for(let i=0;i<4;i++)engine.renderVoices(0,128);
        assert.equal(engine.wires.gtr.active,false);
        assert.equal(engine.wires.gtr2.active,true);
        engine.silence(3);
        for(let i=0;i<2;i++)engine.renderVoices(0,128);
        assert.equal(engine.wires.gtr2.active,false);
        return output;
      });
      assert.deepEqual(...prints);
    }
  });
  test('Physical trial respects the written palm hold without changing the pick at '+rate+' Hz',()=>{
    const {S}=makePhysical(rate);
    for(const n of [35,40]){
      const play=(mute,hold)=>{
        const w=new S.LowString(),gtr=new Float32Array(Math.ceil(.08*rate));
        w.start({n,fr:0,wire:18,v:.85,mute,touch:{hold}});
        w.render({gtr},0,gtr.length);
        return gtr;
      };
      const early=play(.91,.015),late=play(.91,.035);
      const attack=Math.floor(.015*rate),tail=Math.ceil(.055*rate);
      assert.deepEqual(early.slice(0,attack),late.slice(0,attack));
      assert.ok(energy(early.subarray(tail))<.65*energy(late.subarray(tail)));
      assert.deepEqual(play(0,.015),play(0,.035));
    }
  });
  test('Loaded bridge circuit matches the analog network at '+rate+' Hz',()=>{
    const {S}=makePhysical(rate);
    function response(hot,cap,volume,tone,hz) {
      const p=new S.BridgeCircuit(hot,cap,volume,tone);
      const t=2*Math.PI*hz/rate;
      let r=0,i=0;
      for(let j=0;j<rate/2;j++){
        const y=p.run(+!j);
        r+=y*Math.cos(t*j);i-=y*Math.sin(t*j);
      }
      // Independent complex impedance at the bilinear transform's mapped frequency.
      const w=2*rate*Math.tan(t/2);
      const inv=([x,y])=>[x/(x*x+y*y),-y/(x*x+y*y)];
      const sum=(...args)=>args.reduce(([a,b],[c,d])=>[a+c,b+d]);
      const mul=([a,b],[c,d])=>[a*c-b*d,a*d+b*c];
      const z=[hot?14800:8500,w*(hot?7.5:4.25)];
      const load=inv([1e-6+1/Math.max(.01,500000*volume),w*(cap+32e-12)]);
      const divider=sum(load,[500000*(1-volume),0]);
      const y=sum([1/560000,w*(hot?125:103)*1e-12],inv([500000*tone,-1/(w*22e-9)]),inv(divider));
      const H=mul(mul(load,inv(divider)),inv(sum([1,0],mul(z,y))));
      assert.ok(Math.hypot(r-H[0]*(hot?1.32:1),i-H[1]*(hot?1.32:1))<1e-7);
      return Math.hypot(r,i);
    }
    for(const f of [62,700,3000,8200]){
      response(false,370e-12,1,1,f);
      response(true,430e-12,.7,.2,f);
    }
    assert.ok(response(false,370e-12,1,1,3000)>response(false,770e-12,1,1,3000));
    assert.ok(response(false,370e-12,1,0,3000)<.1);
  });
}

test('Low B retains motion across a return, loses energy under a firm palm and resets on seek',()=>{
  const {S}=makePhysical(48000), e={n:35,fr:0,v:.9,wire:16};
  const render=(w,hit,n)=>{
    w.start(hit);
    const gtr=new Float32Array(n);
    w.render({gtr},0,n);
    assert.ok(gtr.every(Number.isFinite));
    return gtr;
  };
  const w=new S.LowString(), muted=new S.LowString(), second={...e,wire:19,v:.68};
  const a=render(w,e,5000);
  const b=render(muted,{...e,mute:.91},5000);
  assert.ok(energy(b.subarray(3200))<.08*energy(a.subarray(3200)));
  const moving=render(w,second,3000);
  const still=render(new S.LowString(),second,3000);
  assert.notDeepEqual(moving,still);
  w.kill(4);
  assert.deepEqual(render(w,second,3000),still);
  const fresh=render(new S.LowString(),e,5000);
  assert.deepEqual(fresh,a);
});

const strokes=JSON.parse(read('inst/strokes.json'));
const contacts=new Map(strokes.zones.map(z=>[z.id,z]));
test('The Jam contact bank has separate in-bounds cuts and corrections for the sounding pitch',()=>{
  assert.equal(contacts.size,90);
  assert.equal(strokes.zones.filter(z=>z.art==='pick').length,16);
  assert.ok(!strokes.zones.some(z=>z.art==='picked mute'));
  let end=strokes.mark;
  for(const z of strokes.zones){
    assert.ok(z.start>=end && (z.art==='pick'?z.len===832:z.len>9000) && z.start+z.len<=strokes.parts[z.part].frames,z.id);
    assert.ok(Math.abs(z.tune)<95);
    end=z.start+z.len;
  }
  assert.equal(contacts.get('low-35').root,35);
  assert.equal(contacts.get('eight-2').root,28);
});

for(const [id,n,min] of [['heavy-riff-pocket',35,4],['thrash-80s',40,4],['thall-cataclysm',23,2]]){
  test(id+' plays distinct recorded attacks on both sides, then falls back without losing pitch',()=>{
    const env={window:{},Int16Array};
    vm.runInNewContext(read('dev/src/page/blocks/08-iv-band-engine.js'),env);
    const engine=new (env.window.__makeBandProcessor(48000))();
    const send=data=>engine.port.onmessage({data});
    send({type:'config',voices:{gtr:'heavy'}});
    for(const name of ['electric','chug','lowgtr','strokes'])
      send({...JSON.parse(read('inst/'+name+'.json')),type:'inst',id:name,pcm:new Int16Array(32),ch:1});
    const t=JSON.parse(read('dev/src/band/tracks-v2.json')).tracks.find(x=>x.id==='v2:'+id);
    const s=B.buildTrackV2Song(t),opt={only:t.previewSection,ending:true};
    const score=events(s,opt);
    const sets=['gtr','gtr2'].map(who=>{
      const hand=guitar(score,who);
      const pedal=hand.filter(e=>e.n===n && e.s===0 && e.mute>=.7);
      const ids=new Set(pedal.map(e=>e.stroke));
      assert.ok(pedal.length>=8 && ids.size>=min);
      for(const [i,e] of pedal.entries()){
        assert.notEqual(e.stroke,pedal[i-1]?.stroke);
        if(n===40)assert.equal(contacts.get(e.stroke).root,40);
        if(n===35)assert.ok(e.stroke.startsWith('low-'));
        assert.ok(e.touch.id.startsWith(who==='gtr'?'bridge-pick-':'neck-pick-'));
      }
      for(const e of hand.filter(e=>e.stroke)){
        const z=contacts.get(e.stroke);
        assert.equal(z.pm,+(e.mute>=.7));
        assert.ok(Math.abs(e.n-z.root)<=5);
        engine.trigger(e);
        const voice=engine.slots[who][e.s];
        assert.equal(voice.z.id,z.id);
        if(z.pm)assert.equal(voice.pick.id,e.touch.id);
        assert.equal(voice.n,e.n);
      }
      return ids;
    });
    for(const x of sets[0])assert.ok(!sets[1].has(x),x);
    send({type:'dropInst',id:'strokes'});
    const e=guitar(score).find(e=>e.stroke);
    engine.trigger(e);
    const voice=engine.slots.gtr[e.s];
    assert.equal(voice.n,e.n);
    assert.equal(voice.z.id,undefined);
    assert.ok(e.low!=null?voice.z.root===e.low:voice.z.fret===e.take);
  });
}

test('Contact follows the previous stroke on the same hand and string, then resets after a rest',()=>{
  const s=riff(),plan=ctx.IntervalBrain.heavyHands(s,s.band,.125,11);
  function pick(t,inst='gtr',up=false,s=0){
    const e={t,inst,k:'pluck',s,n:35,v:.81,mute:.86,fr:0};
    if(up)e[Symbol.for('interval.ink.upstroke')]=true;
    plan.take(e);
    return e.touch;
  }
  const first=pick(0);
  assert.equal(pick(.02,'gtr2').gain,first.gain);
  assert.equal(pick(.04,'gtr',false,1).gain,first.gain);
  const next=pick(.085),back=pick(.17,'gtr',true);
  assert.ok(first.gain>next.gain && next.gain>back.gain);
  assert.ok(first.hold>next.hold && next.body>first.body);
  assert.equal(pick(.75).gain,first.gain);
});

for(const sr of [44100,48000]){
  test('Heavy guitar at '+sr+' keeps the contact speed through retuning and honours a stop within the palm hold',()=>{
    const env={window:{},Int16Array};
    vm.runInNewContext(read('dev/src/page/blocks/08-iv-band-engine.js'),env);
    const engine=new (env.window.__makeBandProcessor(sr))();
    const send=data=>engine.port.onmessage({data});
    send({type:'config',voices:{gtr:'heavy'}});
    send({type:'inst',id:'electric',sr,ch:1,zones:[],pcm:new Int16Array(32)});
    const evt=guitar(events(riff())).find(e=>e.touch && e.s===0);
    const pick=contacts.get(evt.touch.id),body=contacts.get(evt.stroke);
    const pcm=new Int16Array(strokes.parts[0].frames);
    // A pulse 10 ms into pick-only PCM should arrive at the same frame
    // under both pitches. Test one continuous block and split renders.
    pcm[pick.start+320]=16000;
    send({...strokes,type:'inst',id:'strokes',pcm,ch:1});
    function render(n,split){
      engine.trigger({...evt,n});
      const v=engine.slots.gtr[0],x=new Float32Array(Math.floor(sr*.03));
      v.gain=1/32768; // isolate timing from the existing ±3% gain variation
      if(split)for(let i=0;i<x.length;i+=128)v.render(x,x,i,Math.min(x.length,i+128));
      else v.render(x,x,0,x.length);
      assert.ok(x.some(a=>a>0));
      return x;
    }
    const x=render(35,false);
    assert.deepEqual(render(40,true),x);
    const peak=x.indexOf(Math.max(...x));
    assert.ok(Math.abs(peak-.01*sr)<=1);
    pcm.fill(9000,body.start,body.start+body.len);
    engine.trigger(evt);
    const v=engine.slots.gtr[0], y=new Float32Array(2048);
    v.render(y,y,0,256);
    assert.ok(v.rel && v.relHold>0);
    engine.trigger({inst:'gtr',k:'damp',s:0,fast:true,relMs:22});
    v.render(y,y,256,y.length);
    assert.ok(y.every(Number.isFinite) && y.slice(256,500).some(a=>a!==0));
    assert.ok(y.slice(258+Math.ceil(sr*.022)).every(a=>a===0));
    assert.equal(v.active,false);
    assert.equal(engine.slots.gtr[0],null);
    // A reused sampler slot must not inherit the pick or filter history.
    v.start(engine.insts.strokes,body,evt.n,.8,{pan:0});
    assert.equal(v.pick,null);
    assert.equal(v.low,0);
  });
}

test('A lighter return and a driven pick use distinct recorded dynamics at the same pitch',()=>{
  const s=riff();
  const stroke=up=>{
    const e={inst:'gtr',k:'pluck',v:.74,mute:0,n:35,s:0,fr:0};
    if(up)e[Symbol.for('interval.ink.upstroke')]=true;
    ctx.IntervalBrain.heavyHands(s,s.band,.125,11).take(e);
    return contacts.get(e.stroke);
  };
  assert.equal(stroke(false).art,'hard');
  assert.equal(stroke(true).art,'soft');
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

