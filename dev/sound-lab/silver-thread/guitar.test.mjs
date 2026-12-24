import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {rate,rms,lu} from '../pressure/common.mjs';
import {frame,open} from '../connected/hand.mjs';
import {song,beat,barTime} from './song.mjs';
import {guitar} from './touch.mjs';
import {answer,band} from './band.mjs';
import {inflection} from './bend.mjs';
import {countIn,compare} from './studio.mjs';

const local={skip:spawnSync(process.env.FFMPEG||'ffmpeg',['-version'],{windowsHide:true}).status!==0&&'Set FFMPEG'};
let result;
function take(){return result??=guitar(song())}

// Fit the fundamental of the actual rendered string in a 60 ms window.
// No bend, fret or sample tuning metadata enters this measurement.
function pitch(x,start,midi){
  let peak=0,error;
  const n=frame(.06);
  const y=Float64Array.from({length:n},(_,j)=>x[start+j]*(1-Math.cos(2*Math.PI*j/n)));
  for(let cents=-90;cents<=90;cents++){
    const hz=440*2**((midi-69+cents/100)/12),k=2*Math.cos(2*Math.PI*hz/rate);
    let u=0,v=0;
    for(let j=0;j<n;j++){const w=y[j]+k*u-v;v=u;u=w;}
    const power=u*u+v*v-k*u*v;
    if(power>peak){peak=power;error=cents;}
  }
  assert.ok(peak>1e-4);
  return error;
}

test('one voice per string, including pick approach, travel and release',local,()=>{
  const {log,di,strings}=take();
  assert.equal(log.length,103);
  assert.ok(di.every(v=>Math.abs(v)<1));
  assert.equal(rms(di,di.length-rate),0);
  assert.equal(log.filter(e=>e.shake).length,6);
  assert.ok(log.every(e=>!e.shake?.repeated));
  assert.deepEqual(['hammer','pull','slide'].map(k=>log.flatMap(e=>e.contacts).filter(c=>c.kind===k).length),[21,18,9]);
  for(const [s,x] of strings.entries()){
    let end=0;
    for(const e of log.filter(e=>e.s===s)){
      assert.ok(e.start>=end&&e.at>=e.start&&e.end>=e.off,e.label);
      assert.ok(e.touch.from>e.at&&e.touch.from<e.end);
      assert.ok(x.subarray(end,e.start).every(v=>v===0));
      assert.ok(rms(x,e.at,e.off-e.at)>.001);
      end=e.end;
    }
    assert.ok(x.subarray(end).every(v=>v===0));
  }
});

test('the inner G sharp A G sharp B moves under a single E across the bar',local,()=>{
  const {strings,log}=take();
  const e=log.find(n=>n.label==='1.0.5'),inside=log.find(n=>n.label==='1.0.3');
  assert.ok(e.off>frame(barTime(2)+beat));
  const high=log.filter(n=>n.s===5&&n.at<frame(barTime(3)));
  assert.equal(high.length,1);
  for(const [time,note] of [[.12,56],[.6,57],[1.04,56],[1.4,59]]){
    assert.ok(Math.abs(pitch(strings[3],inside.at+frame(time),note))<13);
    assert.ok(Math.abs(pitch(strings[5],inside.at+frame(time),64))<9);
  }
  const later=frame(barTime(2)+.33);
  assert.ok(Math.abs(pitch(strings[5],later,64))<9);
  // Muting a moving voice leaves the other string's actual waveform alone.
  const {events,seconds}=song();
  const without=guitar({events:events.filter(n=>n.s===5&&n.bar<=2),seconds});
  assert.deepEqual(without.strings[5].subarray(0,e.end),strings[5].subarray(0,e.end));
});

test('a named D-string pluck rises a tone and returns on two measured shapes',local,()=>{
  const {strings,log}=take();
  for(const [bar,index] of [[3,573],[19,574]]){
    const e=log.find(n=>n.label===bar+'.0.2');
    assert.equal(e.touch.transfer.index,index);
    assert.equal(e.position,'recorded');
    assert.equal(open[e.s]+e.f,54);
    assert.match(e.source,/^lead\//);
    for(const [t,midi] of [[.11,54],[.8,56],[1.43,54]]){
      assert.ok(Math.abs(pitch(strings[e.s],e.at+frame(t),midi))<14);
    }
  }
  assert.throws(()=>inflection(123,200,1));
  assert.throws(()=>inflection(573,300,1));
});

test('the high bend gains sustain without a new attack or an extra tail',local,()=>{
  const e=song().events.find(n=>n.label==='15.6.4');
  const play=hold=>guitar({seconds:3,events:[{...e,at:.12,off:.12+e.off-e.at,hold}]}).strings[e.s];
  const a=play(0),b=play(1);
  assert.deepEqual(a.subarray(0,frame(.18)),b.subarray(0,frame(.18)));
  const late=x=>rms(x,frame(2.12),frame(.05));
  const dB=20*Math.log10(late(b)/late(a));
  assert.ok(dB>6&&dB<10);
  for(const x of [a,b]){
    assert.equal(rms(x,frame(2.62)),0);
    assert.ok(Math.abs(pitch(x,frame(2.08),76))<38);
  }
});

test('release choices preserve the attack and close before the next pick',local,()=>{
  const e={at:.12,off:.45,s:3,f:2,v:.71};
  const play=release=>guitar({events:[{...e,release}],seconds:1}).strings[e.s];
  const a=play('stop'),b=play('lift');
  assert.deepEqual(a.subarray(0,frame(.45)),b.subarray(0,frame(.45)));
  assert.equal(rms(a,frame(.464)),0);
  assert.ok(rms(b,frame(.464),frame(.01))>.0005);
  assert.equal(rms(b,frame(.486)),0);
  const {log}=guitar({seconds:1,events:[{...e,release:'lift'},{...e,at:.45,off:.8,release:'stop'}]});
  assert.equal(log[0].end,log[1].start);
  const bad=spec=>guitar({seconds:4,events:[{...e,release:'lift',...spec}]});
  assert.throws(()=>bad({off:3.37,bend:[[0,310]]}),/headroom/);
  assert.throws(()=>bad({release:'missing'}));
  assert.throws(()=>bad({hold:2}));
  assert.throws(()=>bad({palm:true,hold:1}));
});

test('the piano hears a direction and waits for the last contact to lift',()=>{
  const {events}=song();
  const cue=events.find(e=>e.label==='4.0.4');
  const changed=fields=>events.map(n=>n===cue?{...n,...fields}:n);
  const upward=answer(4,events),downward=answer(8,events);
  assert.equal(upward[0].from.previous,57);
  assert.equal(upward[0].from.midi,59);
  assert.notDeepEqual(upward.map(e=>e.midi),downward.map(e=>e.midi));
  assert.deepEqual(answer(4,changed({s:3,f:1})).map(e=>e.midi),downward.map(e=>e.midi));
  assert.ok(answer(4,changed({off:cue.off+.19}))[0].t>upward[0].t+1);
  assert.equal(answer(4,changed({off:cue.off+beat})).length,0);
  assert.equal(answer(4,events.filter(n=>n!==cue)).length,0);
  const trace=band({guitar:events}).trace.filter(t=>t.from[0].part==='guitar');
  assert.equal(trace.length,10);
  assert.ok(trace.every(e=>e.b>e.from[0].b));
});

test('four counts, two soft guides and the downbeat align to the frame',()=>{
  const {offset,hits}=countIn();
  assert.equal(hits.length,6);
  assert.equal(hits[3].frame,offset);
  assert.equal(hits[4].frame,offset+frame(barTime(1)));
  assert.equal(hits.at(-1).frame+frame(beat),offset+frame(beat*band().events[0].b));
});

test('the amp edit uses exactly the same regions at matched integrated level',()=>{
  const x=Float32Array.from({length:frame(barTime(17))},(_,i)=>.06*Math.sin(i*.062));
  const {pcm,pairs}=compare({clean:x,driven:x.map(v=>v*3)});
  const [a,b,c,d]=pairs;
  const spans=arr=>arr.map(({a,b})=>[a,b]);
  assert.deepEqual(spans([a,b]),spans([c,d]));
  assert.equal(c.at-a.at,d.at-b.at);
  assert.equal(c.at,frame(13.5));
  assert.equal(pcm[0].length,frame(27));
  for(const i of [0,1]){
    const seg=pcm.map(ch=>ch.subarray(c.at*i,c.at*(i+1)));
    assert.ok(Math.abs(lu(seg)+20)<.01);
  }
});
