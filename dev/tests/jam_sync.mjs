// Deterministic companion to the live GPU test in dev/performance/pc/jam.cjs.
// Use the actual stroke dispatcher, event listener and board methods. Only
// replace the DOM, animation driver and transport clock.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { runInNewContext } from 'node:vm';

const read = path => readFileSync(new URL(path, import.meta.url), 'utf8');
const script = read('../src/page/blocks/19-fw-script.js');
test('The playable page requests the matching stroke dispatcher',()=>{
  const version=createHash('sha256').update(read('../../moments.js')).digest('hex').slice(0,10);
  assert(read('../../index.html').includes('moments.js?v='+version), 'Rebuild the page with the current moments.js');
});
function section(from, to) {
  const a = script.indexOf(from), b = script.indexOf(to,a);
  assert(a >= 0 && b > a, from);
  return script.slice(a,b);
}
const source = [
  read('../../moments.js'),
  section('class Surface {','const guideInk ='),
  section('const jamCueSeconds=', 'function jamGate('),
  section('function lightStop(', 'function strikeString('),
  section('class Board extends Surface {','class Staff extends Surface'),
  'class Chart {} let lastAud;',
  section("window.addEventListener('ivl-notes', (ev)", "if (!off) document.addEventListener('pointerdown'"),
  'Board'
].join('\n');

function fixture(sr=48000) {
  let now=1000, send;
  const clock={sr,gen:1,nowFrame:()=>now*sr/1000};
  const surfaces=[], pulses=[], timers=[];
  const ctx={
    window:{IntervalBand:{transport:clock},addEventListener:(_,fn)=>{send=fn}},
    surfaces, NL:6, tuning:()=>[40,45,50,55,59,64], performance:{now:()=>now},
    CustomEvent:class { constructor(_,options){this.detail=options.detail} },
    dispatchEvent:e=>{pulses.push(e.detail);send(e)},
    setTimeout:fn=>timers.push(fn)
  };
  const Board=runInNewContext(source,ctx);
  const board=Object.assign(Object.create(Board.prototype),{
    ready:true, jam:{classList:{contains:()=>true}}, schedule(){},
    t0:new Map(), tOff:new Map(), amp:new Map(), tau:new Map()
  });
  surfaces.push(board);
  const show=(...ids)=>{board.marks=ids.map(id=>{
    const [s,f]=id.split(':');
    return {id,chord:true,el:{dataset:{s,f},classList:{contains:()=>false}}};
  })};
  show('1:0','2:7','3:2','4:6'); // A2, two A3s, F4
  return {clock,board,show,pulses,timers,lightStop:ctx.lightStop,
    play:(notes,inst='gtr')=>ctx.window.IntervalMoments.heard(clock,
      notes.map(([n,ms])=>({n,f:Math.round(ms*sr/1000),inst,k:inst==='gtr'?'pluck':'on',v:.65}))),
    tick:ms=>{now=ms;board.tick(ms)}
  };
}

for (const sr of [44100,48000]) test('Upstroke, unisons and repeated positions at '+sr,()=>{
  const {play,tick,board,pulses}=fixture(sr);
  play([[65,1000],[57,1010],[57,1020],[45,1040]]);
  assert.equal(pulses.length,1);
  tick(1004);
  assert.deepEqual([...board.t0.keys()],['4:6']);
  assert(Math.abs(board.t0.get('4:6')-1000)<1e-9);
  tick(1030);
  assert.equal(board.t0.get('2:7'),1010);
  assert.equal(board.t0.get('3:2'),1010);
  assert(!board.t0.has('1:0'));
  tick(1050);
  assert.equal(board.t0.get('1:0'),1040);
  assert.equal(board.strokes.length,0);
});

for(const sr of [44100,48000])test('Delayed cue cannot reclaim a restruck note at '+sr,()=>{
  const {board,clock,play,tick,lightStop}=fixture(sr);
  const first={at:1,s:3,f:2,pitch:57,v:.8,mute:0,start:1000,gate:1};
  const second={...first,at:1.11,start:1110};
  board.nib={clock,gen:clock.gen,voices:new Map([[3,second]]),queue:[]};
  lightStop(board,first,1000);
  lightStop(board,second,1110);
  play([[57,1000]]);
  tick(1233);
  assert.deepEqual([...board.t0],[['3:2',1110]]);
  assert.equal(board.drives.get('3:2'),second.drive);
  // The same sample is available to a new generation without a named string.
  board.nib=null;
  clock.gen++;
  play([[57,1000]]);
  tick(1234);
  assert.equal(board.t0.get('2:7'),1000);
});

test('Jam counts elapsed release time before the first draw of a new grip',()=>{
  const {board}=fixture();
  const fixed=Array.from({length:5},(_,i)=>({k:{id:'held'+i},I:1}));
  const old={k:{id:'leaving'},I:.9},fresh={k:{id:'new'},I:.7};
  const draw=now=>board.project(board.faces.slice(0,6),now);
  board.faces=[...fixed,old];
  draw(990);
  board.faces.push(fresh);
  board.drives=new Map([['leaving',{transfer:true}]]);
  board.tOff.set('leaving',1000);
  const fading=draw(1024);
  assert.equal(fading.find(a=>a.k===old.k).I,.45);
  const after=draw(1072);
  assert.equal(after.find(a=>a.k===fresh.k).I,.35);
  assert(!after.some(a=>a.k===old.k));
  assert(fixed.every(a=>after.includes(a)));
  assert.equal(fresh.I,.7);
  assert.equal(old.I,.9);
  assert(draw(1096).includes(fresh));
});

test('A damped bass yields before a later replacement on a full Jam grip',()=>{
  const {board}=fixture();
  const face=(id,I)=>({k:{id},I});
  const low=face('low',.78),held=face('held',1),high=face('high',.20);
  const next=face('new',1.10),rest=[face('a',1.13),face('b',1.14),face('c',1.12)];
  const draw=now=>board.project(board.faces.slice(0,6),now);
  board.faces=[low,held,high,...['x','y','z'].map(id=>face(id,.8))];
  draw(970);
  board.drives=new Map([['low',{}],['high',{transfer:true}],['held',{}]]);
  board.tOff.set('low',988);
  board.tOff.set('high',1034);
  board.faces=[...rest,next,held,low,high];
  const shown=draw(1080);
  assert(shown.some(a=>a.k===next.k && a.I>0));
  assert(!shown.some(a=>a.k===low.k));
  assert(shown.includes(held) && shown.includes(high));
  assert.equal(low.I,.78);
  assert.equal(shown.length,6);
});

test('A newly measured chord starts at its actual attack on the first eligible draw',()=>{
  const {play,tick,show,board}=fixture();
  play([[56,1000],[65,1010]]);
  tick(1015);
  assert.equal(board.t0.size,0);
  show('3:1','4:6');
  tick(1035);
  assert.deepEqual([...board.t0],[['3:1',1000],['4:6',1010]]);
});

test('If the exact octave is outside the diagram, use the played pitch class',()=>{
  const {play,tick,show,board}=fixture();
  show('1:0','4:6');
  play([[57,1000],[77,1010]]);
  tick(1020);
  assert.deepEqual([...board.t0],[['1:0',1000],['4:6',1010]]);
});

test('Stop or tempo replacement cancels queued, waiting and half-played strokes',()=>{
  const {play,tick,clock,board,timers,pulses}=fixture();
  play([[65,1000],[45,1030],[57,1100]]);
  tick(1010);
  play([[56,1010]]);
  tick(1020);
  clock.gen++;
  tick(1120);
  assert.equal(timers.length,1);
  timers[0]();
  assert.equal(pulses.length,2);
  assert.equal(board.strokes.length,0);
  assert.deepEqual([...board.t0],[['4:6',1000]]);
  play([[45,1120]]);
  tick(1135);
  assert.equal(board.t0.get('1:0'),1120);
});

test('A stale draw cannot relight the neck after a long pause',()=>{
  const {play,tick,board}=fixture();
  play([[57,1000]]);
  tick(1600);
  assert.equal(board.t0.size,0);
  assert.equal(board.strokes.length,0);
});

test('Keys retain the existing diagram sweep and a tap retains its own lamp',()=>{
  const {play,board,pulses}=fixture();
  play([[65,1000],[45,1001]],'keys');
  assert.equal(pulses[0].frames,undefined);
  assert.deepEqual([...board.t0],[['1:0',1000],['4:6',1014]]);
  board.strike(['4:6'],{tap:true});
  assert(board.tapIds.has('4:6'));
  assert.equal(board.t0.get('4:6'),1000);
});
