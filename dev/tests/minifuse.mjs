import {test} from 'node:test';
import assert from 'node:assert/strict';
import {ListenDSP} from '../../listen-worklet.js';
import {createMirBus, clearCall} from '../src/band/v2/mir-bus.mjs';

function feed(dsp, seconds, signal = () => 0) {
  const events = [];
  const block = new Float32Array(128);
  for (let i=0; i<seconds*dsp.sr; i+=block.length) {
    for (let j=0; j<block.length; j++) block[j]=signal((i+j)/dsp.sr);
    for (const e of dsp.pushBlock(block)) {
      if (e.type !== 'frame' || dsp.sampleClock % (dsp.hopSize*3) < 128) events.push(e);
    }
  }
  return events;
}
const tone = (hz,amp) => t => amp*Math.sin(2*Math.PI*hz*t);
const pluck = (hz,amp) => t => {
  const x=2*Math.PI*hz*t;
  return amp*Math.min(1,t/.004)*Math.exp(-3*t)*(Math.sin(x)+.38*Math.sin(2*x)+.21*Math.sin(3*x));
};

test('Clean pitches that move the meter below the transient threshold reach the band at Med',()=>{
  for (const sr of [44100,48000]) for (const level of [.004,.012]) {
    const dsp=new ListenDSP(sr), mir=createMirBus({tempo:114});
    const events=feed(dsp,.35);
    for (const hz of [220,261.626,220]) {
      events.push(...feed(dsp,.21,pluck(hz,level)),...feed(dsp,.13));
    }
    events.push(...feed(dsp,.6));
    const frames=events.filter(e=>e.type==='frame');
    assert.ok(frames.some(e=>Math.round(e.rms*420)>0));
    assert.ok(frames.every(e=>e.rms<.014));
    for (const type of ['noteOn','noteOff','onset']) {
      assert.deepEqual(events.filter(e=>e.type===type).map(e=>e.midi),[57,60,57],sr+'/'+level+' '+type);
    }
    events.forEach(e=>mir.pushListenEvent(e));
    const phrase=mir.getLatestPhrase();
    assert.ok(clearCall(phrase));
    assert.deepEqual(phrase.pitches,[57,60,57]);
    assert.equal(mir.getLiveState().playerActive,false);
  }
});

test('A quiet first note needs no calibration silence or second attack',()=>{
  const dsp=new ListenDSP(48000);
  const events=feed(dsp,.25,tone(220,.003));
  assert.deepEqual(events.filter(e=>e.type==='noteOn').map(e=>e.midi),[57]);
});

test('A ringing string can swell slightly without sending repeated attacks to the partner',()=>{
  const dsp=new ListenDSP(48000);
  const string=tone(220,.18);
  const events=feed(dsp,1,t=>string(t)*(1+.1*Math.sin(50*t)));
  assert.equal(events.filter(e=>e.type==='onset').length,1);
  assert.equal(events.filter(e=>e.type==='noteOn').length,1);
  const next=feed(dsp,.3,tone(220,.38));
  assert.equal(next.filter(e=>e.type==='onset').length,1);
});

test('Sustained input stays one note and releases back to the idle noise floor',()=>{
  const dsp=new ListenDSP(48000);
  let seed=7;
  const noise=()=>.00065*((seed=seed*16807%2147483647)/1073741824-1);
  const events=feed(dsp,.5,noise);
  const guitar=pluck(82.407,.009);
  events.push(...feed(dsp,.48,t=>guitar(t)+noise()),...feed(dsp,.42,noise));
  const notes=events.filter(e=>e.type==='noteOff');
  assert.deepEqual(notes.map(n=>n.midi),[40]);
  assert.ok(notes[0].dur>.38 && notes[0].dur<.55);
  assert.equal(dsp.active,null);
});

test('An interface at double or quadruple rate retains the low E period and real time',()=>{
  for (const sr of [88200,96000,176400,192000]) {
    const dsp=new ListenDSP(sr);
    const e=[...feed(dsp,.25),...feed(dsp,.3,tone(82.407,.007)),...feed(dsp,.2)];
    const notes=e.filter(e=>e.type==='noteOff');
    assert.deepEqual(notes.map(n=>n.midi),[40],String(sr));
    assert.ok(Math.abs(notes[0].dur-.3)<.035);
    assert.ok(Math.abs(e.at(-1).t-.75)<.04);
  }
});

test('A soft note releases into steady unpitched interference without blocking the next reply',()=>{
  const dsp=new ListenDSP(48000);
  let seed=23;
  const events=[...feed(dsp,.4),...feed(dsp,.32,tone(220,.007)),
    ...feed(dsp,.5,()=>.003*((seed=seed*16807%2147483647)/1073741824-1))];
  assert.deepEqual(events.filter(e=>e.type==='noteOff').map(n=>n.midi),[57]);
  assert.equal(dsp.active,null);
});

test('The quiet pitch path ignores idle mains hum, broadband noise and a brief click',()=>{
  for (const sr of [44100,48000]) for (const hz of [50,60]) {
    const dsp=new ListenDSP(sr,{sensitivity:1.55});
    let seed=9;
    const hum=tone(hz,.005),harmonic=tone(hz*3,.0015);
    const events=[...feed(dsp,.4),...feed(dsp,.4,t=>hum(t)+harmonic(t)),...feed(dsp,.2),
      ...feed(dsp,.4,()=>.008*((seed=seed*16807%2147483647)/1073741824-1)),
      ...feed(dsp,.3,t=>t<.001?.015:0)];
    assert.deepEqual(events.filter(e=>e.type!=='frame'),[],sr+'/'+hz);
  }
});

test('A low string changing fret between picks resets pitch even when its level never closes the gate',()=>{
  for (const sr of [44100,48000,96000]) for(const level of [.009,.09]){
    const dsp=new ListenDSP(sr), events=[];
    const line=[40,41,42,43,45,43,42,41,40,40];
    for (const midi of line) {
      const hz=440*2**((midi-69)/12), signal=pluck(hz,level);
      events.push(...feed(dsp,.144,signal),...feed(dsp,.008));
    }
    events.push(...feed(dsp,.1));
    for(const type of ['noteOn','noteOff']) assert.deepEqual(
      events.filter(e=>e.type===type).map(e=>e.midi),line,sr+'/'+level+' '+type);
  }
});

test('A whole-step bend on low E stays one note through a smooth rise and return',()=>{
  const dsp=new ListenDSP(48000);
  let phase=0;
  const events=[...feed(dsp,1,t=>{
    phase+=2*Math.PI*82.407*2**((1-Math.cos(2*Math.PI*t))/12)/dsp.sr;
    return .07*(Math.sin(phase)+.4*Math.sin(phase*2));
  }),...feed(dsp,.2)];
  const notes=events.filter(e=>e.type==='noteOff');
  assert.deepEqual(notes.map(e=>e.midi),[40]);
  assert.ok(notes[0].bendSemis>1.8);
});

// Preserve the actual spacing within blocks, including picks that begin
// before the previous 43 ms analysis window has emptied.
function playLine(sr, notes) {
  const dsp = new ListenDSP(sr);
  const strings = notes.map(([midi,at,dur,amp]) => {
    const hz = 440*2**((midi-69)/12);
    return {at,dur,sound:pluck(hz,amp)};
  });
  const end = Math.max(...strings.map(s=>s.at+s.dur));
  const events = feed(dsp,end+.65,t=>{
    let sum=0;
    for (const s of strings) {
      const dt=t-s.at;
      if (dt>=0 && dt<s.dur) sum+=s.sound(dt)*Math.min(1,(s.dur-dt)/.009);
    }
    return sum;
  });
  for (const type of ['noteOn','noteOff']) {
    assert.deepEqual(events.filter(e=>e.type===type).map(e=>e.midi),notes.map(n=>n[0]),sr+' '+type);
  }
  assert.equal(dsp.active,null);
  return events;
}

test('Quick frets and repeated picks each reach the listener once',()=>{
  for(const sr of [44100,48000,96000]) for(const amp of [.009,.08]) {
    for (const line of [[64,65,67,69,67,65,64],[57,57,57,57,57,57],[40,40,40,40,40,40]]) {
      const step=line[0]===40 ? .088 : .074;
      const events=playLine(sr,line.map((n,i)=>[n,.10+step*i,step-.004,amp]));
      const picks=events.filter(e=>e.type==='noteOn');
      picks.forEach((e,i)=>assert.ok(Math.abs(e.t-(.1+step*i))<.09,sr+' late pick '+i));
    }
  }
});

test('Hammer-ons and pull-offs without an amplitude gap follow adjacent frets',()=>{
  for (const sr of [44100,48000,96000]) for(const root of [40,57,64]) {
    const line=[0,1,3,1,0,2,0].map(n=>n+root);
    let phase=0;
    const events=feed(new ListenDSP(sr),.9,t=>{
      const midi=line[Math.floor(t/.09)];
      if (!midi) return 0;
      phase+=2*Math.PI*440*2**((midi-69)/12)/sr;
      return .05*(Math.sin(phase)+.38*Math.sin(2*phase)+.21*Math.sin(3*phase));
    });
    assert.deepEqual(events.filter(e=>e.type==='noteOn').map(e=>e.midi),line,String(sr));
  }
});

test('A quieter run above a held low E reaches the band without re-picking the bass on release',()=>{
  for (const sr of [44100,48000,96000]) for(const amp of [.009,.08]) {
    const run=[57,60,62,64];
    const events=playLine(sr,[[40,.1,1.12,amp],...run.map((n,i)=>[n,.408+.088*i,.084,.65*amp])]);
    const mir=createMirBus({tempo:94});
    events.forEach(e=>mir.pushListenEvent(e));
    const phrase=mir.getLatestPhrase();
    assert.ok(clearCall(phrase),sr+' '+amp);
    assert.deepEqual(phrase.pitches,[40,...run]);
  }
});

test('Picked strings in an arpeggio can ring through the following notes',()=>{
  for (const sr of [44100,48000,96000]) {
    playLine(sr,[40,47,52,55,59,64].map((n,i)=>[n,.10+i*.1,.92-i*.1,.05]));
  }
});

test('A long fading note does not retrigger below its initial release level',()=>{
  for(const n of [40,57,64]) playLine(48000,[[n,.1,1.8,.09]]);
});
