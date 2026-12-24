import test from 'node:test';
import assert from 'node:assert/strict';
import {song,timeline} from './chart.mjs';
import {arrange} from './arrange.mjs';
import {bridge} from './bridges.mjs';

const take=arrange(),guest=arrange({mode:'play'});
const on=(s,role,bar)=>s.events.filter(e=>e.role===role&&(bar===undefined||e.bar===bar));
const pcs=es=>es.map(e=>e.n%12);
const plain=e=>[e.bar,e.slot,e.n,e.d,e.v];
const range=xs=>xs.length?Math.max(...xs)-Math.min(...xs):0;
function playable(s){
  const occupied=new Map(),ids=new Set();
  for(const e of [...s.events,...s.drums]){
    assert.ok(!ids.has(e.id),'duplicate '+e.id);
    ids.add(e.id);
    assert.ok(e.v>0&&e.v<=1&&e.frame>=0&&e.frame<s.frames);
    if(e.lane)continue;
    assert.ok(Number.isInteger(e.n)&&e.endFrame<=s.frames&&e.endFrame-e.frame>.03*s.rate);
    const guitar=e.role==='lead'||e.role==='rhythm';
    if(guitar){
      assert.equal(e.n,[40,45,50,55,59,64][e.s]+e.f);
      assert.ok(e.f>=0&&e.f<=22);
    }
    if(e.role==='bass')assert.ok(e.n>=28&&e.n<=52);
    const key=e.role==='rhythm'?e.role+e.s:guitar||e.role==='bass'?e.role:e.role+e.n;
    assert.ok((occupied.get(key)??0)<=e.frame,e.id+' overlaps prior strike');
    occupied.set(key,e.endFrame);
  }
}

test('The same opening survives a lead change and the missing eighth',()=>{
  const theme=on(take,'piano',1).filter(e=>e.kind==='theme');
  assert.deepEqual(theme.map(e=>e.n),[71,74,69]);
  for(const notes of [theme,on(take,'lead',17),on(take,'lead',37),on(take,'bass',25),on(take,'rhythm',29)]){
    assert.deepEqual(pcs(notes),[11,2,9]);
    assert.deepEqual(notes.map(e=>e.slot),[0,6,10]);
  }
  for(let i=25;i<=28;i++)assert.ok(take.events.filter(e=>e.bar===i).every(e=>e.role==='bass'));
  const phrase=on(take,'tines',29).filter(e=>e.kind==='counter');
  assert.ok(phrase.at(-1).endFrame>take.cues.find(e=>e.bar===30).frame);
  assert.deepEqual(on(take,'piano',48).slice(1).map(e=>e.n),[69,74,71]);
});

test('Change borrowed iv to first inversion IV. The preceding bass and sounding voices follow',()=>{
  const chart=structuredClone(song);
  chart.sections[6][1][6]='Cadd9/E';
  const alt=arrange({chart});
  assert.deepEqual(take.drums,alt.drums);
  assert.deepEqual(take.cues.map(x=>x.frame),alt.cues.map(x=>x.frame));
  assert.equal(alt.cues.find(x=>x.bar===43).name,'Cadd9/E');
  for(const [s,third,root,approach] of [[take,63,36,35],[alt,64,28,29]]){
    assert.equal(on(s,'bass',42).at(-1).n,approach);
    assert.equal(on(s,'bass',43)[0].n,root);
    assert.equal(on(s,'lead',43)[0].n,third+12);
    for(const role of ['tines','rhythm'])assert.ok(on(s,role,43).some(e=>e.n===third));
    playable(s);
  }
  assert.deepEqual(on(alt,'lead',37).map(plain),on(take,'lead',37).map(plain));
});

test('Guest passages stay empty above the rhythm parts until the hand-back',()=>{
  assert.deepEqual(guest.cues,take.cues);
  assert.deepEqual(guest.drums,take.drums);
  for(const r of ['piano','bass','rhythm'])assert.deepEqual(on(guest,r),on(take,r));
  assert.ok(on(guest,'tines',37)[0].v<on(take,'tines',37)[0].v);
  const at=bar=>guest.cues.find(e=>e.bar===bar).frame;
  for(const [start,end] of [[9,13],[37,45]]){
    assert.ok(on(guest,'lead').every(e=>e.endFrame<at(start)-.1*take.rate||e.frame>=at(end)));
    assert.ok(on(guest,'lead',end).length>1);
  }
  assert.deepEqual(on(take,'bass',16).map(e=>e.slot),[0,6]);
  assert.ok(take.events.filter(e=>e.bar===16&&e.role!=='lead').every(e=>e.endFrame<at(16)+take.rate*120/105));
});

test('Answers fit written rests. The last approach belongs to the next bass',()=>{
  for(const role of ['bass','tines']){
    const calls=on(take,role).filter(e=>e.kind==='answer');
    assert.ok(calls.length);
    for(const a of calls)assert.ok(on(take,'lead').every(e=>e.frame>=a.endFrame||e.endFrame<=a.frame));
  }
  const bass=on(take,'bass');
  const pickups=bass.filter(e=>e.kind==='approach');
  assert.equal(pickups.length,7);
  for(const e of pickups){
    const next=bass[bass.indexOf(e)+1];
    assert.equal(next.bar,e.bar+1);
    assert.equal(Math.abs(next.n-e.n),1);
  }
});

test('All keys remain playable at both sample rates. Absolute beat edges include both meter changes',()=>{
  for(let transpose=-6;transpose<=6;transpose++){
    let reference;
    for(const rate of [44100,48000]){
      const s=arrange({rate,transpose});
      playable(s);
      const fingerprint=s.events.map(e=>[e.id,e.n,e.beat]);
      if(reference)assert.deepEqual(fingerprint,reference);
      reference=fingerprint;
      for(const {frets} of s.grips)assert.ok(range(frets.filter(Boolean))<=3);
      for(const c of timeline(song,{rate,transpose}).changes){
        const triad=on(s,'tines',c.bar).filter(e=>e.kind==='voicing'&&e.slot===c.slot);
        if(triad.length){
          assert.deepEqual(pcs(triad).sort(),c.guide.slice().sort());
          assert.ok(range(triad.map(e=>e.n))<=11);
        }
      }
      let eighth=8;
      const chart=s.cues.filter(e=>e.offset===0);
      for(const bar of chart){
        assert.equal(bar.frame,Math.round(eighth*rate*30/105));
        eighth+=bar.groups.reduce((a,b)=>a+b);
      }
      assert.equal(s.frames,Math.round(eighth*rate*30/105)+2*rate);
    }
  }
});

test('Two bridges keep the pitch class of each of 24 notes, pulse, destination and chords across roles and grouping',()=>{
  for(const rate of [44100,48000]){
    const pop=bridge('pop',{rate}),prog=bridge('prog',{rate});
    playable(pop);playable(prog);
    assert.deepEqual(pop.cues.map(c=>c.name),prog.cues.map(c=>c.name));
    assert.equal(pop.tempo,prog.tempo);
    assert.equal(pop.resolution,Math.round(32*60*rate/pop.tempo));
    assert.equal(prog.resolution,Math.round(28*60*rate/prog.tempo));
    assert.deepEqual(on(pop,'piano',33).map(plain),on(prog,'piano',33).map(plain));
    const motif=s=>s.events.filter(e=>e.kind==='hook').map(e=>[e.bar,e.slot,e.n%12]);
    assert.equal(motif(pop).length,24);
    assert.deepEqual(motif(pop),motif(prog));
    for(const [s,slots] of [[pop,[4,12]],[prog,[6]]]){
      const snare=s.drums.filter(e=>e.bar===25&&e.lane==='S'&&e.v>.5);
      assert.deepEqual(snare.map(e=>e.slot),slots);
    }
  }
});

test('Reject unsupported edits before scheduling',()=>{
  for(const [section,cell] of [[0,['C','G','D']],[4,['Bm7','A']],[4,'not a chord']]){
    const chart=structuredClone(song);
    chart.sections[section][1][0]=cell;
    assert.throws(()=>arrange({chart}),/Unsupported chord/);
  }
  assert.throws(()=>arrange({mode:'ghost'}));
  assert.throws(()=>bridge('jazz'));
});
