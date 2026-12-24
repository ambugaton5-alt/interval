import test from 'node:test';
import assert from 'node:assert/strict';
import { session } from '../tools/sound_audit.mjs';
import { createMirBus } from '../src/band/v2/mir-bus.mjs';
import { planBluesReply } from '../src/band/v2/blues-reply.mjs';
await import('../src/band/band-v2-entry.js');
const v2 = globalThis.IntervalBandV2;
const {band, tracks} = await session({engine:v2});
const texas = tracks.find(t => t.id === 'v2:blues-shuffle');
const song = () => band.buildTrackV2Song(texas);
const call = (start=0, root=57, third=3) => [
  [start+0.31, root, 0.38, 0.84],
  [start+1.02, root+third, 0.24, 0.52],
  [start+1.673, root, 0.63, 0.71],
];
const events = notes => notes.flatMap(([beat,midi,dur,vel]) => [
  {type:'noteOn',beat,midi,vel}, {type:'noteOff',beat:beat+dur,midi,vel},
]);
const near = (a,b) => assert.ok(Math.abs(a-b)<0.0001, a+' vs '+b);
let send;
test('quiet frames delayed past releases cannot break one call into single notes',()=>{
  const bus=createMirBus({tempo:114});
  for(const e of events(call())){
    bus.pushListenEvent(e);
    bus.pushListenEvent({type:'frame',beat:e.beat+.02,midi:-1,rms:0,silenceSec:20});
  }
  assert.equal(bus.getPhrases().length,0);
  bus.tickSilence(3.3);
  assert.deepEqual(bus.getLatestPhrase().pitches,[57,60,57]);
});
globalThis.window = {IntervalListen:{getDiagnostics:()=>({active:true}),subscribe(fn){send=fn;return ()=>{};}}};
function rehearsal(options={},keys=false,variation=1,s=song()) {
  s.band.keys.on=keys;
  if(options.tempo) s.tempo=options.tempo;
  const sr=48000, spb=60/s.tempo;
  let frame=0;
  const tr={playing:true,sr,startFrame:0,cycle:0,nowFrame:()=>frame,scheduleFrame:()=>frame+1440};
  window.IntervalBand={transport:tr};
  v2.resetPartner();
  v2.onTransportStart(s);
  v2.attachListen();
  send({type:'state',active:true,status:'listening'});
  const choice={mode:'responsive',space:1,variation};
  const build=()=>band.mods.arranger.arrange(s,{engine:'v2',realtime:true,ending:false,
    ensemble:{jam:{choice},pass:0},...options});
  tr.arr=build();
  assert.equal(tr.arr.engine,'v2');
  const rows=[], reports=[];
  const tick=(beat,stop=false)=>{
    frame=Math.round(beat*spb*sr);
    const scheduled=stop?[]:v2.scheduleReplies(tr,[]);
    v2.observeTransport(scheduled,frame,stop);
    for(const e of scheduled) {
      const time=e.f/(sr*spb);
      rows.push({...e,beat:time});
      if(e.k==='pluck'||e.k==='on') {
        assert.ok(e.f>frame && e.f<=frame+sr*0.146);
        assert.ok(scheduled.some(r=>r.f>e.f&&['off','damp'].includes(r.k)));
        reports.push(v2.status().lastReport.intent);
      }
    }
  };
  const play=(from,to,queue=[])=>{
    const input=[...queue].sort((a,b)=>a.beat-b.beat);
    for(let beat=from;beat<=to;beat+=0.09/spb){
      while(input.length&&input[0].beat<=beat)send(input.shift());
      tick(beat);
    }
  };
  return {s,tr,play,tick,build,rows,reports,attacks:()=>rows.filter(e=>['pluck','on'].includes(e.k))};
}

test('Dorian funk clips the answer to the pocket, lands the sixth and leaves beat four',()=>{
  const entry=tracks.find(t=>t.id==='v2:funk-pocket');
  for (const tempo of [86,106,128]) {
    const r=rehearsal({tempo},true,1,band.buildTrackV2Song(entry));
    const phrase=call(0,59);
    phrase[2][2]=1.1;
    r.play(0,8,events(phrase));
    const line=r.attacks();
    assert.equal(line.length,3);
    assert.ok(line.every(e=>e.inst==='gtr2' && e.mute>0));
    near(line[1].beat-line[0].beat,.71);
    assert.equal(line[2].n%12,1);
    const notes=r.tr.arr.scheduledReplies,spb=60/tempo;
    assert.ok(notes.every(n=>n.t>=4*spb-1/r.tr.sr && n.end<=7*spb+1/r.tr.sr && n.end-n.t<=.39*spb),
      JSON.stringify(notes.map(n=>[n.t/spb,n.end/spb])));
    assert.ok(r.tr.arr.events.some(e=>e.inst==='gtr' && e.k==='pluck' && e.t>4*spb && e.t<7*spb));
    r.tick(8,true);
  }
});

test('Slow minor blues bends from below into D7, releases on return and keeps the last bar in time',()=>{
  const entry=tracks.find(t=>t.id==='v2:blues-slow-128');
  for (const tempo of [46,58,76]) {
    const s=band.buildTrackV2Song(entry),r=rehearsal({tempo},true,1,s);
    const chart=v2.buildChartFromMarks(s,r.tr.arr);
    near(chart.totalSeconds,96*60/tempo);
    near(chart.bars.at(-1).spb,60/tempo);
    r.play(32,38.6,events([[32.31,62,.41,.71],[33.02,60,.29,.5],[33.67,65,1.2,.69]]));
    const line=r.attacks(),last=line.at(-1);
    assert.equal(line.length,3);
    assert.equal(last.inst,'gtr2');
    assert.equal(last.n%12,6);
    assert.equal(last.preBendSemi,-1);
    assert.equal(last.lead.move,1);
    assert.deepEqual([last.s,last.fr],[3,11]);
    assert.ok(last.lead.duration>=.65);
    const note=r.tr.arr.scheduledReplies.at(-1);
    const sent=[];r.tr.post=e=>sent.push(e);
    r.play(38.61,39,events([[38.64,55,.6,.8]]));
    assert.ok(sent.some(e=>e.type==='yieldReply'));
    assert.ok(note.end<39*60/tempo);
    r.tick(39,true);
  }
});

test('Twin Gallop leaves the top line open and Partner sings the call over the pedal',()=>{
  const entry=tracks.find(t=>t.id==='v2:nwobhm-gallop');
  for(const tempo of [124,154,182]){
    const r=rehearsal({tempo},false,1,band.buildTrackV2Song(entry));
    const harmony=r.tr.arr.events.filter(e=>e.t>=64*60/tempo && e.k==='pluck');
    assert.ok(harmony.some(e=>e.inst==='rhythm' && e.mute>=.7));
    assert.ok(!harmony.some(e=>e.lead));
    r.play(64,67);
    assert.equal(r.attacks().length,0);
    const phrase=call(68,47);
    phrase[2][2]=1.27;
    r.play(67,77,events(phrase));
    const line=r.attacks();
    assert.equal(line.length,3);
    assert.ok(line.every(e=>e.inst==='gtr2' && e.lead && e.fr>=8 && e.fr<=15 && e.n>=57));
    near(line[1].beat-line[0].beat,.71);
    near(line[2].beat-line[1].beat,.653);
    assert.ok(line[2].lead.duration>.43);
    assert.ok(line[0].beat>phrase[2][0]+phrase[2][2]);
    assert.equal(r.tr.arr.scheduledReplies.length,3);
    r.tick(77,true);
  }
});

const pocket = tracks.find(t=>t.id==='v2:heavy-riff-pocket');
const lowSong = () => band.buildTrackV2Song(pocket);

test('Low B carries sixteen groups of seven into a held C5 with quiet quarters in both arrangers',()=>{
  const pattern=Array.from({length:112},(_,i)=>i).filter(i=>[0,2,3].includes(i%7));
  for(const tempo of [86,120,164]) for(const engine of ['classic','v2']){
    const s=lowSong();s.tempo=tempo;
    const a=band.mods.arranger.arrange(s,{engine,ending:false});
    const step=e=>Math.round(e.t*tempo/15)-176;
    const passage=Array.from(a.events).filter(e=>step(e)>=0 && step(e)<112);
    const hits=(part,kind)=>passage.filter(e=>e.inst===part && e.k===kind);
    const kit=hits('drums','hit');
    assert.deepEqual(kit.filter(e=>e.p==='K').map(step),pattern);
    assert.deepEqual(kit.filter(e=>e.p==='R').map(step),Array.from({length:28},(_,i)=>4*i));
    assert.deepEqual(kit.filter(e=>e.p==='S').map(step),[8,24,40,56,72,88,104]);
    for(const hand of ['gtr','gtr2']){
      const picks=hits(hand,'pluck');
      assert.deepEqual([...new Set(picks.map(step))],pattern);
      assert.ok(new Set(picks.filter(e=>e.stroke).map(e=>e.stroke)).size>3);
    }
    assert.deepEqual(hits('bass','on').map(step),pattern.filter(i=>i%7!==2));
    // The first B sustains over the lighter kick and clears the firm pick.
    const release=hits('bass','off').find(e=>e.t>hits('bass','on')[0].t);
    assert.ok(release.t*tempo/15>178 && release.t*tempo/15<179);
    const stop=Array.from(a.events).filter(e=>step(e)>=112 && step(e)<128);
    const ride=stop.filter(e=>e.p==='R');
    assert.deepEqual(ride.map(step),[116,120,124]);
    assert.ok(ride.every(e=>e.v<.56));
    assert.ok(!stop.some(e=>e.k==='choke'));
    const end=e=>e.t*tempo/60-72;
    assert.ok(stop.some(e=>e.k==='off'&&e.inst==='bass'&&end(e)>1.8&&end(e)<2.1));
    assert.ok(stop.some(e=>e.k==='damp'&&end(e)>1.25&&end(e)<1.65));
    assert.ok(stop.filter(e=>['pluck','hit','on'].includes(e.k)&&e.p!=='R').every(e=>step(e)===112));
    assert.deepEqual(stop.filter(e=>e.k==='on'||e.k==='pluck').map(e=>e.n).sort(),[24,36,43]);
    assert.equal(a.marks.find(m=>m.bar===19).name,'Gmaj7');
  }
});

test('Low B lets each player sit out without moving the other parts or doubling a string',()=>{
  for(const mute of ['drums','bass','gtr','keys']){
    const s=lowSong();
    s.band[mute].on=false;
    const arr=band.mods.arranger.arrange(s,{engine:'v2',ending:false});
    const part=Array.from(arr.events).filter(e=>e.t>21.96 && e.t<37.95);
    const attacks=part.filter(e=>e.k==='hit'||e.k==='pluck'||e.k==='on');
    const plucks=attacks.filter(e=>e.k==='pluck');
    const who=e=>e.inst==='gtr2'?'gtr':e.inst;
    assert.ok(!attacks.some(e=>who(e)===mute),mute);
    const stamp=e=>Math.round((e.t-22)*8);
    const expected=Array.from({length:113},(_,i)=>i).filter(i=>[0,2,3].includes(i%7));
    if(mute!=='drums')assert.deepEqual(attacks.filter(e=>e.p==='K').map(stamp),expected);
    if(mute!=='bass')assert.deepEqual(attacks.filter(e=>e.inst==='bass').map(stamp),expected.filter(i=>i%7!==2));
    if(mute!=='gtr'){
      assert.deepEqual([...new Set(plucks.map(stamp))],expected);
      assert.equal(new Set(plucks.map(e=>[e.inst,e.s,stamp(e)].join('/'))).size,plucks.length);
    }
  }
});

test('Low B answers only the last call in the middle register, slides on G and leaves beat four empty',()=>{
  for(const tempo of [86,120,164]){
    const r=rehearsal({tempo},true,1,lowSong());
    r.play(55,80,events([...call(56,48),...call(68,47)]));
    const line=r.attacks();
    assert.deepEqual(line.map(e=>e.n),[55,57,55]);
    assert.equal(line[2].preBendSemi,2);
    assert.ok(line[2].swellMs>0 && line[2].bendMs<=85);
    assert.ok(line[2].v>.56 && line.every(e=>e.v<.9 && e.lv===.42));
    assert.ok(line.every(e=>e.s>=1 && e.s<=3));
    assert.ok(line.every(e=>e.inst==='gtr2'));
    near(line[0].beat,73);
    near(line[1].beat-line[0].beat,.71);
    near(line[2].beat-line[1].beat,.653);
    assert.ok(r.rows.every(e=>e.beat<75));
    assert.deepEqual(r.tr.arr.scheduledReplies.map(e=>e.n),[55,57,55]);
    assert.ok(r.tr.arr.events.some(e=>e.inst==='gtr2'&&e.k==='pluck'&&e.t<72*60/tempo));
  }
});

test('Low B follows the transposed chorus and repeats only the current pass’s call',()=>{
  for(const [pc,tonic] of 'C D♭ D E♭ E F F♯ G A♭ A B♭ B'.split(' ').entries()){
    const s=lowSong();
    s.key.tonic=tonic;
    s.sections=s.sections.slice(2,5);
    for(const tempo of [86,120,164]){
      const r=rehearsal({tempo},true,1,s);
      for(let cycle=0;cycle<8;cycle++){
        if(cycle)nextPass(r);
        const from=68*cycle, count=r.attacks().length;
        r.play(from+27,from+37,events(call(from+28,48+pc)));
        const line=r.attacks().slice(count);
        assert.equal(line.length,3,tonic);
        assert.equal(line[0].f,r.tr.startFrame+Math.round(33*60/tempo*r.tr.sr));
        assert.equal(line[2].n%12,(pc+8)%12,tonic);
        assert.equal(r.tr.arr.scheduledReplies.length,3);
      }
    }
  }
});

test('Low B listens through a held note, edited stop and muted guitar. Re-entry withdraws the answer',()=>{
  for(const mode of ['held','edit','mute','return']){
    const s=lowSong(),line=call(68,47);
    if(mode==='held')line.at(-1)[2]=2.6;
    if(mode==='edit')s.patterns.cut.lanes.K.s='X.......x.......';
    if(mode==='mute')s.band.gtr.on=false;
    const r=rehearsal({},true,1,s),sent=[];
    r.tr.post=m=>sent.push(m);
    const input=events(line);
    if(mode==='return')input.push({type:'onset',beat:73.23,rms:.1,poly:true});
    r.play(67,79,input);
    const count=mode==='return'?1:0;
    assert.equal(r.attacks().length,count,mode);
    assert.equal(sent.filter(m=>m.type==='yieldReply').length,count,mode);
    assert.equal(r.tr.arr.scheduledReplies?.length??0,count,mode);
  }
});

test('Open pedal remembers a completed exchange after a different phrase, with one guitarist free',()=>{
  for(const condition of ['return','no second phrase','interrupt first','playing','input off','pickup']){
    const s=lowSong();
    if(condition==='pickup')s.patterns.verse.lanes.K.s=s.patterns.verse.lanes.K.s.slice(0,-1)+'x';
    const r=rehearsal({},true,1,s);
    const start=events(call(68,47));
    if(condition==='interrupt first')start.push({type:'onset',beat:73.18,rms:.1,poly:true});
    r.play(67,78,start);
    if(condition==='input off') {
      send({type:'state',active:false,status:'off'});
      send({type:'state',active:true,status:'listening'});
    }
    const middle=condition==='no second phrase'?[]:events(call(88,55,5));
    r.play(87,94,middle);
    r.play(165,173,condition==='playing'?events([[167,62,3,.8]]):[]);
    const score=r.tr.arr.scheduledReplies;
    const recalls=score.filter(n=>n.intent==='recall');
    if(condition!=='return'){ assert.equal(recalls.length,0,condition); continue; }
    assert.deepEqual(recalls.map(n=>n.n),[57,55,57]);
    assert.equal(recalls[0].reference.id,score[0].reference.id);
    const line=r.attacks().slice(3);
    near(line[0].beat,169);
    near(line[1].beat-line[0].beat,.71);
    near(line[2].beat-line[1].beat,.653);
    assert.ok(!r.tr.arr.events.some(e=>e.inst==='gtr2' && e.k==='pluck' && e.t>84.45 && e.t<85.97));
    assert.ok(r.tr.arr.events.some(e=>e.inst==='gtr' && e.k==='pluck' && e.t>84.45 && e.t<85.97));
  }
});

test('Texas all keys, both choruses and turnaround retain the call’s rhythm and resolve to the sounding chord',()=>{
  for(const tempo of [84,114,144]) for(const [pc,tonic] of 'C D♭ D E♭ E F F♯ G A♭ A B♭ B'.split(' ').entries()){
    const s=song();
    s.key.tonic=tonic;s.tempo=tempo;
    const arr=band.mods.arranger.arrange(s,{engine:'classic',ending:false});
    const chart=v2.buildChartFromMarks(s,arr);
    assert.equal(chart.bars.length,24);
    for(const idx of [1,8,9,11,13,20,21,23]){
      const bus=createMirBus({tempo});
      for(const e of events(call((idx-1)*4,60+pc)))bus.pushListenEvent(e);
      const phrase=bus.tickSilence(idx*4-0.2);
      const d=planBluesReply(chart,phrase,{origin:0,earliest:idx*4-0.17,inst:'gtr'});
      const [a,b,c]=d.notes;
      near(a.t,idx*240/tempo);
      near((b.t-a.t)*tempo/60,0.71);
      near((c.t-b.t)*tempo/60,0.653);
      assert.ok(a.vel>c.vel&&c.vel>b.vel);
      assert.equal(a.midi%12,pc);
      assert.ok(chart.bars[idx].spans[0].guideTones.includes(c.midi%12));
      assert.ok(c.globalBeat+c.durBeats<=idx*4+3.401);
    }
  }
});

test('One guitar answer on D7, then space. No extra swing and no speculative score attacks',()=>{
  const r=rehearsal();
  assert.equal(r.tr.arr.events.filter(e=>e.partner).length,0);
  assert.ok(r.tr.arr.events.some(e=>e.inst==='gtr' && e.k==='pluck'));
  assert.deepEqual(r.tr.arr.scheduledReplies,[]);
  r.play(0,16,events(call()));
  const [a,b,c]=r.attacks();
  assert.ok(r.attacks().every(e=>e.inst==='gtr2'));
  assert.deepEqual(r.tr.arr.scheduledReplies.map(n=>n.n),r.attacks().map(e=>e.n));
  for (const [i,note] of r.tr.arr.scheduledReplies.entries()) {
    near(note.t,r.attacks()[i].f/r.tr.sr);
    assert.ok(note.end>note.t);
  }
  assert.deepEqual(r.attacks().map(e=>e.n%12),[9,0,6]);
  near(a.beat,4);near(b.beat-a.beat,.71);near(c.beat-b.beat,.653);
  assert.equal(v2.status().oracle.phraseCount,2);
});

test('Texas echoes short, connected and softly picked notes without moving the attacks',()=>{
  for (const tempo of [84,114,144]) {
    const r=rehearsal({tempo});
    const phrase=[[.31,57,.17,.14],[1.02,60,.6,.88],[1.673,57,.63,.71]];
    r.play(0,7,events(phrase));
    const [ghost,open,end]=r.attacks();
    const [clip,ring,land]=r.rows.filter(e=>e.k==='damp');
    assert.ok(ghost.v<.4 && ghost.mute>.45 && clip.fast && clip.relMs<40);
    assert.ok(!open.mute && !ring.fast && ring.relMs>110 && open.v>end.v);
    assert.ok(!end.mute && !land.fast && land.relMs>90);
    near(open.beat-ghost.beat,.71);
    near(end.beat-open.beat,.653);
    assert.ok(land.beat<7.4);
  }
});

test('A fretted bend has a pick before the rise and clears before the next note',()=>{
  const glides=[];
  for(const duration of [.43,.69]){
    const r=rehearsal();
    const notes=events([[.2,69,duration,.8],[1.1,72,.25,.6],[1.7,69,.55,.64]]);
    notes[1].bendSemis=.8;
    r.play(0,7,notes);
    const [pick,release,bend]=r.rows;
    assert.equal(bend.k,'bend');
    assert.equal(bend.semi,.5);
    assert.equal(bend.semitones,bend.semi);
    assert.equal(bend.s,pick.s);
    assert.ok(Number.isFinite(bend.glide) && bend.glide>0);
    assert.equal(pick.mute,0);
    assert.ok(bend.f>pick.f && bend.f+bend.glide*.001*r.tr.sr<release.f);
    glides.push(bend.glide);
  }
  assert.ok(glides[1]>glides[0]);
});

test('A strum cancels a queued answer before pitch locks, with no phantom score or memory',()=>{
  for(const keys of [false,true]){
    const r=rehearsal({},keys);
    r.play(0,3.7,events(call()));
    r.tick(3.9);
    assert.equal(r.tr.arr.scheduledReplies.length,1);
    const sent=[];
    r.tr.post=m=>sent.push(m);
    send({type:'onset',poly:true,rms:.09,beat:3.9});
    assert.equal(sent[0].type,'yieldReply');
    assert.equal(sent[0].owner,r.attacks()[0].owner);
    assert.equal(sent[1].type,'rhythm');
    assert.deepEqual(r.tr.arr.scheduledReplies,[]);
    r.play(4,9);
    assert.equal(v2.status().oracle.phraseCount,1);
    assert.equal(v2.status().lastReport.intent,'listen');
  }
});

test('Returning over the last F♯ shortens the visible gate immediately and leaves the pulse alone',()=>{
  const r=rehearsal();
  r.play(0,5.5,events(call()));
  r.tick(5.56);
  const last=r.tr.arr.scheduledReplies.at(-1),sent=[],gains=[];
  assert.equal(last.n%12,6);
  const original=last.end;
  r.tr.post=m=>sent.push(m);
  r.tr.session={makeRoom:(gain,beat)=>gains.push([gain,beat])};
  v2.pushPlayerNote({type:'onset',beat:5.56,rms:.08});
  send({type:'noteOn',beat:5.56,midi:62,vel:.85});
  assert.deepEqual(sent.map(m=>m.type),['yieldReply']);
  assert.ok(last.end<original && last.end>last.t);
  near(last.end,r.tr.nowFrame()/r.tr.sr);
  assert.equal(gains.length,1);
  assert.ok(gains[0][0]>.69 && gains[0][0]<.88);
  near(gains[0][1],60/r.s.tempo);
  r.tick(5.72);
  assert.equal(v2.status().oracle.phraseCount,2);
});

test('A phrase across the bottom of the neck keeps its ascending minor third',()=>{
  const r=rehearsal();
  r.play(0,8,events(call(0,49)));
  const [a,b]=r.attacks();
  assert.equal(b.n-a.n,3);
  assert.equal(a.n,61);
});

test('Variation keeps the opening, changes repeated answers, then opens the second chorus',()=>{
  for(const variation of [0,1,2]){
    const r=rehearsal({},false,variation);
    r.play(0,24,events([...call(),...call(16)]));
    assert.deepEqual(r.attacks().map(e=>e.n),[57,60,54,...(variation?[69,72,66]:[57,60,54])]);
    const lift=rehearsal({},false,variation);
    lift.play(48,56,events(call(48)));
    assert.deepEqual(lift.attacks().map(e=>e.n),variation===2?[69,72,66]:[57,60,54]);
  }
});

test('A sustained last note, an isolated sound, an unpitched strum and a practice rest all leave the bar empty',()=>{
  const held=call();held[2][2]=6;
  for(const input of [events(held),events(call().slice(0,1)),[{type:'onset',beat:2,rms:.5}]]){
    const r=rehearsal();
    r.play(0,12,input);assert.equal(r.rows.length,0);
    assert.deepEqual(r.tr.arr.scheduledReplies,[]);
  }
  const rest=rehearsal({gap:{play:1,rest:1}});
  rest.play(0,12,events(call()));assert.equal(rest.rows.length,0);
});

test('Re-entry withdraws the unsent suffix and only the sounded prefix becomes a memory',()=>{
  const r=rehearsal();
  r.play(0,9,[...events(call()),{type:'noteOn',beat:4.13,midi:62,vel:.7}]);
  assert.equal(r.attacks().length,1);
  assert.equal(r.tr.arr.scheduledReplies.length,1);
  assert.equal(v2.status().oracle.stateCount,5);
  assert.equal(v2.status().lastReport.intent,'listen');
  assert.ok(v2.sessionCue(r.tr));
});

test('Two heard answers earn a later callback with the original spacing, on keys too',()=>{
  const r=rehearsal({},true);
  const other=[[8.5,64,.24,.7],[8.94,62,.5,.66]];
  r.play(0,24,events([...call(),...other,...other.map(([t,...n])=>[t+8,...n])]));
  assert.deepEqual(r.reports,['echo','echo','echo','echo','echo','recall','recall','recall']);
  const trace=r.tr.arr.scheduledReplies;
  assert.deepEqual(trace.map(n=>n.intent),r.reports);
  assert.equal(trace.at(-1).reference.id,trace[0].reference.id);
  assert.notEqual(trace.at(-1).reference.id,trace[3].reference.id);
  assert.deepEqual(trace.at(-1).reference.notes.map(n=>n.midi),[57,60,57]);
  const tail=r.attacks().slice(-3);
  near(tail[1].beat-tail[0].beat,.71);
  near(tail[2].beat-tail[1].beat,.653);
  assert.equal(tail[0].inst,'keys');
  assert.deepEqual(tail.slice(0,2).map(e=>e.n),[57,60]);
  assert.equal(tail[2].n,62,'come home to D after the first answer landed on F♯');
  assert.equal(v2.status().oracle.phraseCount,6);
});

test('A muted strum after a line ends the invitation. Keep its time, never invent a pitch',()=>{
  const r=rehearsal();
  r.play(0,3.82,[...events(call()),{type:'onset',beat:3.05,rms:.22,conf:.18,poly:true}]);
  assert.ok(v2.sessionCue(r.tr)?.busy);
  r.play(3.85,8);
  assert.equal(r.attacks().length,0);
  assert.equal(v2.status().oracle.phraseCount,0);
  r.play(8,16,events(call(8)));
  assert.equal(r.attacks().length,3);
});

test('A pitch that loses support still makes room in the band without supplying a tune',()=>{
  for(const confidence of [[.21,.32,.1],[.1,.91,.85]]){
    const r=rehearsal();
    const frames=confidence.map((conf,i)=>({type:'frame',beat:1.77+i*.1,conf,rms:.11,midi:57,silenceSec:0}));
    r.play(0,3,[...events(call()),...frames]);
    assert.ok(v2.sessionCue(r.tr)?.busy);
    r.play(3.02,9);
    assert.equal(r.attacks().length,confidence[1]>.65?3:0);
  }
});

test('Uncertain bass stays rhythmic, reuses its onset and leaves no pitch or activity after reset',()=>{
  for(const onset of [false,true]){
    const r=rehearsal();
    const input=[
      ...(onset?[{type:'onset',beat:1.65,vel:.85,midi:40}]:[]),
      ...events([[1.66,40,.46,.85]]),
      ...[1.72,1.81,1.91].map(beat=>({type:'frame',beat,midi:40,conf:.3,rms:.12,poly:true})),
    ];
    r.play(0,3.78,input);
    const cue=v2.sessionCue(r.tr,4);
    assert.equal(cue.caughtAccentBeat,1.667);
    assert.equal(cue.playsBass,false);
    assert.equal(v2.status().liveAdapt.onsetsHeard,1);
    assert.equal(v2.status().liveAdapt.notesHeard,0);
    send({type:'state',status:'off',active:false});
    assert.equal(v2.status().mir.isPoly,false);
    assert.equal(v2.sessionCue(r.tr),null);
  }
});

test('A held line cannot seed a later callback',()=>{
  const r=rehearsal();
  const held=call();held.at(-1)[2]=3.6;
  r.play(0,8,events(held));
  assert.equal(r.attacks().length,0);
  assert.equal(v2.status().oracle.phraseCount,0);
});

test('A repeated pick can shed a high partial without losing its timing or a deliberate upper note',()=>{
  const phrase=(high,split,rest,tail,repeat=59)=>{
    const bus=createMirBus({tempo:120});
    const note=(midi,t,dur)=>{
      bus.pushListenEvent({type:'noteOn',beat:t*2,t,midi,source:'audio',vel:.6});
      bus.pushListenEvent({type:'noteOff',beat:(t+dur)*2,t:t+dur,startSec:t,dur,midi,vel:.5});
    };
    note(repeat,.1,.14);
    note(62,.4,.14);
    note(high,.7,split);
    note(59,.7+split+rest,tail);
    bus.tickSilence(5);
    assert.equal(bus.getAllNotes().length,4);
    return bus.getLatestPhrase();
  };
  for (const [high,split,tail] of [[83,.384,.053],[87,.053,.139]]) {
    const line=phrase(high,split,0,tail);
    assert.deepEqual(line.pitches,[59,62,59]);
    near(line.notes[2].startBeat,1.4);
    near(line.notes[2].durBeats,(split+tail)*2);
  }
  assert.deepEqual(phrase(83,.18,0,.15).pitches,[59,62,83,59]);
  assert.deepEqual(phrase(83,.2,.08,.053).pitches,[59,62,83,59]);
  assert.deepEqual(phrase(83,.2,0,.053,60).pitches,[60,62,83,59]);
  assert.deepEqual(phrase(71,.2,0,.053).pitches,[59,62,71,59]);
});

test('Very short pick harmonics still mark time but stay out of the remembered melody',()=>{
  for(const tempo of [86,120,182]) {
    const bus=createMirBus({tempo});
    const send=(type,t,midi,detail)=>bus.pushListenEvent({type,t,beat:t*tempo/60,midi,...detail});
    send('onset',.1,87,{rms:.08});
    send('noteOn',.1,87);
    assert.ok(bus.getLiveState(.1*tempo/60).playerActive);
    send('noteOff',.121,87,{startSec:.1,dur:.03});
    send('noteOn',.121,59);
    send('noteOff',.32,59,{startSec:.121,dur:.199});
    send('noteOn',.39,62);
    send('noteOff',.45,62,{startSec:.39,dur:.06});
    bus.tickSilence(5);
    assert.equal(bus.getLiveState(5).onsetCount,1);
    assert.deepEqual(bus.getLatestPhrase().notes.map(n=>n.midi),[59,62]);
    assert.deepEqual(bus.getAllNotes().map(n=>n.midi),[59,62]);
  }
});

test('A two-note Texas pickup retrieves the matching later idea after an intervening phrase',()=>{
  for(const match of [true,false]){
    const r=rehearsal();
    const quote=[[12.12,62,.3,.66],[12.68,67,.3,.8],[13.21,65,.34,.65]];
    const prompt=[[32.25,55,.24,.65],[match?32.82:33.1,60,.29,.7]];
    r.play(0,40,events([...call(),...quote,...call(24,64),...prompt]));
    const notes=r.tr.arr.scheduledReplies;
    assert.equal(notes.at(-1).intent,'recall');
    assert.equal(notes.at(-1).reference.id,notes[match?3:0].reference.id);
    if(match)near((notes.at(-1).t-notes.at(-2).t)*114/60,.53);
  }
});

test('Three spaced invitations in the lifted chorus vary register and then shorten',()=>{
  const r=rehearsal({},false,2);
  r.play(48,89,events([48,64,80].flatMap(t=>call(t))));
  const notes=r.tr.arr.scheduledReplies;
  assert.deepEqual(notes.slice(0,6).map(e=>e.n),[69,72,66,57,60,54]);
  assert.deepEqual(notes.slice(6).map(e=>e.intent),['complement','complement']);
});

test('A fresh idea takes precedence. The opening rhythm comes back in the lift',()=>{
  const r=rehearsal();
  const phrase=[[16.18,64,.24,.72],[16.75,62,.38,.63],[17.44,60,.32,.8]];
  r.play(0,24,events([...call(),...call(8,59),...phrase]));
  const trace=r.tr.arr.scheduledReplies;
  assert.deepEqual(trace.slice(-3).map(n=>n.intent),['echo','echo','echo']);
  assert.deepEqual(trace.at(-1).reference.notes.map(n=>n.midi),[64,62,60]);
  r.play(24.04,56,events(call(48,64)));
  assert.equal(trace.at(-1).intent,'recall');
  assert.equal(trace.at(-1).reference.id,trace[0].reference.id);
  near(trace.at(-1).t-trace.at(-2).t,.653*60/114);
  assert.deepEqual(trace.slice(-3).map(n=>n.n%12),[9,0,2]);
  assert.equal(trace[2].n%12,6);
  assert.equal(r.attacks().at(-1).inst,'gtr2');
});

test('Busy runs draw a short answer. Keep the final interval of time and turn against the line',()=>{
  const r=rehearsal();
  const line=[[.1,57],[.52,60],[1,62],[1.5,63],[1.92,64],[2.51,67]].map(([b,n])=>[b,n,.25,.72]);
  r.play(0,8,events(line));
  const reply=r.attacks();
  assert.equal(reply.length,2);
  assert.ok(reply[0].n>reply[1].n);
  near(reply[1].beat-reply[0].beat,.59);
  near(reply[0].beat,4+2/3);
  assert.deepEqual(r.tr.arr.scheduledReplies[0].reference.notes.map(n=>n.midi),[64,67]);
});

test('Repeated invitations vary the answer and earn a breath without losing the next entrance',()=>{
  const r=rehearsal();
  r.play(0,40,events([0,8,16,24,32].flatMap(t=>call(t))));
  const perPair=Array.from({length:5},(_,i)=>r.attacks().filter(e=>Math.floor(e.beat/8)===i).length);
  assert.deepEqual(perPair,[3,3,2,0,3]);
  assert.equal(r.reports.includes('recall'),false);
});

test('Unplugging the input also clears the old instrument’s motif and turn count',()=>{
  const r=rehearsal();
  r.play(0,8,events(call()));
  assert.equal(v2.status().oracle.phraseCount,2);
  send({type:'state',active:false,status:'disconnected'});
  assert.equal(v2.status().oracle?.phraseCount??0,0);
  send({type:'state',active:true,status:'listening'});
  const pair=[[8.5,64,.24,.7],[8.94,62,.5,.66]];
  r.play(8.1,24,events([...pair,...pair.map(([b,...n])=>[b+8,...n])]));
  assert.equal(r.attacks().length,7);
  assert.ok(!r.reports.includes('recall'));
});

test('The session leaves the next bass pickup free for a low player',()=>{
  const r=rehearsal();
  r.play(0,3.68,events(call(0,38)));
  const cue=v2.sessionCue(r.tr,4);
  assert.ok(cue.busy);
  assert.equal(cue.playsBass,true);
});

test('The session recognizes the swung pickup on its actual beat, even late in the bar',()=>{
  const r=rehearsal();
  r.play(0,3.53,events([[.22,59,.3,.52],[1+2/3,64,.28,.96],[3.13,62,.2,.55]]));
  assert.equal(v2.sessionCue(r.tr,4).caughtAccentBeat,1.667);
  nextPass(r);
  r.play(96,99.72,events([[96+2/3,62,.25,.9],[97.5,64,.27,.5]]));
  assert.equal(v2.sessionCue(r.tr,100).caughtAccentBeat,.667);
});

function nextPass(r) {
  const {tr}=r;
  tr.prevStart=tr.startFrame;
  tr.prevArr=tr.arr;
  tr.startFrame+=Math.round(tr.arr.length*tr.sr);
  tr.cycle++;
  tr.arr=r.build();
}

test('A call across lookahead belongs to the new pass. Stop before the first attack records no reply',()=>{
  const r=rehearsal();
  r.play(92,94.85,events(call(92)));
  nextPass(r);
  r.play(94.92,95.98);
  assert.equal(r.attacks().length,1);
  near(r.attacks()[0].beat,96);
  r.tick(95.99,true);
  assert.equal(v2.status().oracle.phraseCount,1);
});

test('The last answer releases on its original clock when the next chorus is queued',()=>{
  const r=rehearsal();
  r.play(88,94.86,events([[88.1,57,.4,.7],[89.04,60,.4,.55],[89.93,62,.4,.61],[90.68,64,.4,.8]]));
  assert.equal(r.attacks().length,4);
  assert.equal(v2.status().lastReport.intent,'echo');
  nextPass(r);
  r.play(94.93,97);
  assert.equal(v2.status().lastReport.intent,'listen');
  assert.equal(r.attacks().length,4);
  assert.equal(v2.status().oracle.phraseCount,2);
});

test('Eight Texas loops at each tempo. No lost replies, held-note collisions or carried score entries',()=>{
  for (const tempo of [84,114,144]) {
    const r=rehearsal({tempo},false,2);
    for(let cycle=0;cycle<8;cycle++){
      if(cycle) nextPass(r);
      const start=cycle*96, first=r.attacks().length;
      const held=call(start+24);held.at(-1)[2]=4.75;
      const prompt=call(start+8,64).slice(0,2);
      r.play(start,start+95.7,events([...call(start),...prompt,...held,...call(start+48,62)]));
      const sounded=r.attacks().slice(first);
      const score=r.tr.arr.scheduledReplies;
      assert.deepEqual(score.map(e=>e.n),sounded.map(e=>e.n));
      assert.deepEqual(score.map(e=>e.intent),['echo','echo','echo','echo','echo','recall','recall','recall']);
      assert.equal(score[5].reference.id,score[0].reference.id);
      assert.equal(score[5].n,69);
      for(const [i,beat] of [[0,4],[3,12],[5,52]]) near(sounded[i].beat-start,beat);
    }
  }
});

test('Continuous rehearsal retains a bounded working set without reusing a phrase id',()=>{
  const bus=createMirBus({});
  for(let i=0;i<350;i++){
    for(const e of events(call(i*4)))bus.pushListenEvent(e);
    bus.tickSilence(i*4+3.5);
  }
  assert.equal(bus.getAllNotes().length,256);
  assert.equal(bus.getPhrases().length,32);
  assert.equal(bus.getLatestPhrase().id,350);
});

test('A repaint can delay input callbacks without straightening the heard rhythm',()=>{
  const r=rehearsal();
  const delayed=events(call()).map((e,i)=>{
    const start=call()[Math.floor(i/2)][0];
    return {...e,beat:e.beat+[0,.15,.07][Math.floor(i/2)],startSec:start*60/114};
  });
  r.play(0,8,delayed);
  const [a,b,c]=r.attacks();
  near(b.beat-a.beat,.71);near(c.beat-b.beat,.653);
  assert.equal(v2.status().lastReport.intent,'listen');
});

test('The trio keeps its score on input. A repeated line gets a register change and replay forgets stale input',()=>{
  const r=rehearsal();
  r.play(0,3,events(call()));
  assert.equal(v2.maybeRefreshLiveTurn(r.s,{arr:r.tr.arr,nowSec:1.5,cycle:0,prepared:true}),null);
  r.play(3.08,24,events(call(16)));
  const notes=r.attacks().map(e=>e.n);
  assert.deepEqual(notes,[57,60,54,69,72,66]);
  v2.onTransportStart(r.s);
  r.tr.arr=r.build();
  r.play(0,10);
  assert.equal(r.attacks().length,6);
  assert.equal(v2.status().oracle.phraseCount,0);
});

test('A note sustained just over the change, ambiguous harmony, a muted section and a missed deadline never trigger a late answer',()=>{
  const held=call();held[2][2]=2.4;
  const r=rehearsal();
  r.play(0,10,events(held));assert.equal(r.rows.length,0);
  const p=rehearsal();
  p.play(0,10,[...events(call()),{type:'frame',beat:.4,poly:true,rms:.11},{type:'frame',beat:2.5,rms:.001}]);
  assert.equal(p.rows.length,0);
  const m=rehearsal();
  m.s.sections[0].mute={gtr:true};
  m.tr.arr=m.build();
  m.play(0,10,events(call()));assert.equal(m.rows.length,0);
  const late=rehearsal();
  late.play(0,3.3,events(call()));
  late.play(5.1,10);
  assert.equal(late.rows.length,0);
});

function fourChords(mode,{turn=2, style='pop', duet=false, tempo=92, bars=['I','V','vi','IV']}={}) {
  const s=band.loopSong({style,tonic:{letter:0,acc:0},scale:'major',tempo,
    bars,players:band.defaultBand(style),spice:0});
  // loopSong normally doubles a three-chord progression to six bars.
  s.sections[0].bars=bars.length;
  s.seed=11;
  s.band.keys.on=true;
  s.band.keys.part='pad';
  const sr=48000, spb=60/s.tempo;
  const tr={playing:true,sr,startFrame:0,cycle:0,nowFrame:()=>frame,scheduleFrame:()=>frame+1440};
  let frame=0;
  window.IntervalBand={transport:tr};
  v2.resetPartner();
  v2.onTransportStart(s);
  v2.attachListen();
  send({type:'state',active:true,status:'listening'});
  const build=(pass,variation=1,space=1)=>band.mods.arranger.arrange(s,{engine:'v2',realtime:true,
    only:0,ending:false,chorus:pass,ensemble:{cycle:pass,pass,duet,jam:{choice:{mode,turn,space,variation}}}});
  tr.arr=build(0);
  assert.equal(tr.arr.marks[0].response.partnerInst,'keys');
  return {tr,build,setBeat:b=>{frame=Math.round(b*spb*sr)}};
}

test('four-chord Trade keeps the keys out of both Player bars and answers after loop lookahead',()=>{
  const {tr,build,setBeat}=fourChords('trade');
  const line=arr=>arr.events.filter(e=>e.inst==='keys' && e.k==='on');
  const check=arr=>{
    const lead=line(arr);
    assert.ok(lead.length>=2);
    assert.ok(lead.every(e=>e.partner && e.t<arr.barSec*2));
    assert.ok(arr.events.some(e=>e.inst==='bass' && e.k==='on' && e.t>arr.barSec*2));
    return lead.map(e=>e.n);
  };
  const first=check(tr.arr);
  for(const e of events(call(8,60,4))) send(e);
  setBeat(15.2);
  tr.prevArr=tr.arr;
  tr.prevStart=0;
  tr.startFrame=Math.round(tr.arr.length*tr.sr);
  tr.cycle=1;
  tr.arr=build(1);
  near(v2.computeCurrentTransportBeat(tr),15.2);
  assert.notDeepEqual(check(tr.arr),first);
  assert.equal(v2.status().mir.phraseCount,1);
  assert.deepEqual(check(build(1)),check(tr.arr));
});

test('Short replies hands a ringing guitar phrase to Keys after release, including late in the bar',()=>{
  const bars=['I','vi','IV','V','I','vi','IV','V'];
  for(const release of [3.9,4,4.7,5.2,5.8,6.4,7.6]){
    const {tr,setBeat}=fourChords('responsive',{bars,duet:true,tempo:94});
    const call=[[2.3,40,.35,.8],[2.9,43,.35,.7],[3.5,45,release-3.5,.76]];
    const queue=events(call);
    for(let beat=0;beat<16;beat+=.12){
      setBeat(beat);
      while(queue.length && queue[0].beat<=beat)send(queue.shift());
      const due=v2.scheduleReplies(tr,[]);
      v2.observeTransport(due,tr.nowFrame());
      if(beat<release)assert.equal(tr.arr.scheduledReplies.length,0);
    }
    const line=tr.arr.scheduledReplies,at=line.map(e=>e.t/tr.arr.secPerBeat);
    assert.equal(line.length,3,'release '+release);
    assert.ok(at[0]>=release+.74 && at[0]<=release+2.5,JSON.stringify(at));
    assert.deepEqual(line.slice(0,2).map(e=>e.n),[52,55]);
    near(at[1]-at[0],.6);near(at[2]-at[1],.6);
    assert.ok((at[2]<8?[9,0,4]:[5,9,0]).includes(line[2].n%12));
  }
});

test('Spacing the picks just beyond the phrase threshold never strands three isolated notes',()=>{
  const {tr,setBeat}=fourChords('responsive',{duet:true,tempo:94});
  const queue=events([[1.1,40,.18,.7],[2.2,43,.18,.72],[3.3,45,.18,.8],[9,40,.2,.8]]);
  for(let beat=0;beat<15;beat+=.08){
    setBeat(beat);
    while(queue.length && queue[0].beat<=beat)send(queue.shift());
    const due=v2.scheduleReplies(tr,[]);
    v2.observeTransport(due,tr.nowFrame());
  }
  const line=tr.arr.scheduledReplies;
  assert.equal(line.length,3);
  assert.deepEqual(line[0].reference.notes.map(n=>n.midi),[40,43,45]);
  assert.ok(line[0].t/tr.arr.secPerBeat>4);
  near((line[1].t-line[0].t)/tr.arr.secPerBeat,1.1);
  near((line[2].t-line[1].t)/tr.arr.secPerBeat,1.1);
});

test('Keys can answer in an early gap and a fresh pick immediately takes the floor',()=>{
  const {tr,setBeat}=fourChords('responsive',{duet:true});
  const queue=events([[.2,40,.17,.7],[.56,43,.22,.74]]);
  for(let beat=0;beat<8;beat+=.08){
    setBeat(beat);
    while(queue.length && queue[0].beat<=beat)send(queue.shift());
    if(beat>2.15 && beat<2.23)send({type:'onset',beat,rms:.2});
    const due=v2.scheduleReplies(tr,[]);
    v2.observeTransport(due,tr.nowFrame());
  }
  assert.deepEqual(tr.arr.scheduledReplies.map(e=>e.n),[52]);
  assert.ok(tr.arr.scheduledReplies[0].t<3*tr.arr.secPerBeat);
});

test('live pop waits in silence, answers a finished call once and leaves a held note alone',()=>{
  const {tr,setBeat,build}=fourChords('responsive');
  assert.equal(tr.arr.events.filter(e=>e.inst==='keys' && e.k==='on').length,0);
  const line=[],input=events([...call(),...call(8)]);input.at(-1).beat=14;
  for(let beat=0;beat<16;beat+=.08) {
    setBeat(beat);
    while(input.length && input[0].beat<=beat) send(input.shift());
    const due=v2.scheduleReplies(tr,[]);
    v2.observeTransport(due,tr.nowFrame());
    line.push(...due.filter(e=>e.k==='on'));
  }
  assert.equal(line.length,3);
  assert.deepEqual(line.slice(0,2).map(e=>e.n),[57,60]);
  assert.deepEqual(tr.arr.scheduledReplies.map(e=>e.n),line.map(e=>e.n));
  const pattern=a=>a.events.filter(e=>e.inst==='drums'&&e.p==='K').map(e=>Math.round(e.t/a.secPerBeat*4));
  assert.notDeepEqual(pattern(build(0,1)),pattern(build(1,1)));
  assert.deepEqual(pattern(build(0,0)),pattern(build(1,0)));
});

test('Trade fours hears the first bar of the player turn across two loop boundaries',()=>{
  const {tr,setBeat,build}=fourChords('trade',{turn:4});
  const lead=()=>tr.arr.events.filter(e=>e.partner && e.k==='on');
  const pass=n=>{
    setBeat(n*16-.8);
    tr.prevArr=tr.arr;
    tr.prevStart=tr.startFrame;
    tr.startFrame+=Math.round(tr.arr.length*tr.sr);
    tr.cycle=n;
    tr.arr=build(n);
    assert.ok(tr.arr.marks.every(m=>m.response.turn===(n%2?'Player':'Keys')));
  };
  const play=()=>{
    const attacks=lead();
    v2.observeTransport(attacks.map(e=>({...e,f:tr.startFrame+Math.round(e.t*tr.sr)})),tr.nowFrame());
    setBeat(tr.cycle*16+15);
    v2.observeTransport([],tr.nowFrame());
    return attacks.map(n=>n.n);
  };
  const lines=[play()];
  for(const n of [1,3]){
    pass(n);
    assert.equal(lead().length,0);
    for(const e of events([[.4,40,.25,.8],[.95,43,.22,.8],[1.7,45,.4,.7]])){
      e.beat+=n*16;
      setBeat(e.beat);
      send(e);
    }
    pass(n+1);
    const attacks=lead();
    assert.deepEqual(attacks.slice(0,2).map(e=>e.n),[52,55]);
    near((attacks[1].t-attacks[0].t)/tr.arr.secPerBeat,.55);
    near((attacks[2].t-attacks[1].t)/tr.arr.secPerBeat,.75);
    assert.ok([0,4,7].includes(attacks[2].n%12));
    lines.push(play());
  }
  assert.notDeepEqual(lines[0],lines[1]);
  assert.notEqual(lines[1][2],lines[2][2]);
});

test('A three-bar loop never restarts a two or four-bar call in the middle of the exchange',()=>{
  for (const turn of [2,4]){
    const {build}=fourChords('trade',{turn,bars:['I','V','IV']});
    for(let pass=0;pass<8;pass++){
      const arr=build(pass);
      const attacks=arr.events.filter(e=>e.partner && e.k==='on');
      for(const m of arr.marks){
        const bar=pass*3+m.bar;
        assert.equal(m.response.turn,Math.floor(bar/turn)%2?'Player':'Keys');
        if (bar%(turn*2)===0) assert.ok(attacks.some(e=>e.t>=m.t && e.t<m.t+arr.barSec));
      }
      for (const e of attacks) {
        const at=pass*3+Math.floor((e.t+.001)/arr.barSec);
        assert.equal(Math.floor(at/turn)%2,0,'partner in a Player bar');
      }
    }
  }
});

test('Live Short replies waits for a fresh phrase in multiple styles and yields on the next pick',()=>{
  for(const style of ['funk','jazz','rock','neosoul']){
    const {tr,setBeat}=fourChords('responsive',{style});
    assert.deepEqual(tr.arr.scheduledReplies,[],style);
    assert.equal(tr.arr.events.some(e=>e.partner),false);
    const input=events(call(0,40)), heard=[];
    for(let beat=0;beat<15.9;beat+=.08){
      setBeat(beat);
      while(input.length && input[0].beat<=beat)send(input.shift());
      const due=v2.scheduleReplies(tr,[]);
      v2.observeTransport(due,tr.nowFrame());
      heard.push(...due.filter(e=>e.k==='on'));
      if (beat>4.1 && beat<4.18) send({type:'onset',beat,rms:.2});
    }
    assert.deepEqual(heard.map(n=>n.n),[52],style);
    assert.equal(tr.arr.scheduledReplies.length,1);
  }
});

test('A pushed guitar entrance still waits for the full two Player bars',()=>{
  for(const id of ['post-metal-drop','nwobhm-gallop','swedish-death','crimson-seven-prog']){
    const s=band.buildTrackV2Song(tracks.find(t=>t.id==='v2:'+id));
    const ensemble={cycle:0,pass:0,jam:{choice:{mode:'trade',turn:2,space:1,variation:2}}};
    const {tr:{arr}}=rehearsal({only:0,chorus:0,ensemble},s.band.keys.on,2,s);
    const bars=arr.marks.filter(m=>!m.seg);
    const lead=arr.events.filter(e=>e.partner && e.k==='pluck');
    assert.ok(lead.length>0,id);
    for (const e of lead) {
      const bar=bars.findLast(m=>m.t<=e.t);
      assert.equal(bar?.response.turn,'Guitar',id+' at '+e.t);
    }
  }
});

test('Duet answers in the guitar gap even before a written stop, but respects the player mute',()=>{
  for(const make of [lowSong,song]){
    const s=make(),ensemble={duet:true,jam:{choice:{mode:'responsive',space:1,variation:2}}};
    s.sections[0].mute={gtr:true};
    const r=rehearsal({ensemble},false,2,s);
    r.play(0,15,events(call(0,40)));
    const line=r.attacks();
    assert.equal(line.length,3,s.trackV2Id);
    assert.ok(line.every(e=>e.partner && e.k==='pluck' && e.n>=50));
    near(line[0].beat,4);
    near(line[1].beat-line[0].beat,.71);
    near(line[2].beat-line[1].beat,.653);
    s.band.gtr.on=false;
    const muted=rehearsal({ensemble},false,2,s);
    muted.play(0,15,events(call(0,40)));
    assert.equal(muted.attacks().length,0);
  }
});

test('Duet passes the count-in and trade solo only. Prepared stems and written pickups stay out',()=>{
  const tr=new band.mods.transport.Transport();
  const choice={mode:'trade',turn:2,space:1,variation:1};
  tr.opts={response:{duet:true,jam:{choice}}};
  tr.session={schedule(){assert.fail('prepared trio played over a duet')}};
  tr.arr={countIn:2};
  const rows=[
    {inst:'click',k:'tick',t:1}, {inst:'drums',k:'hit',t:1.75},
    {inst:'click',k:'tick',t:2}, {inst:'bass',k:'on',t:2}, {inst:'gtr',k:'pluck',t:2},
    {inst:'keys',k:'on',t:2}, {inst:'synth',k:'on',t:2},
    ...['pluck','bend','damp'].map((k,i)=>({inst:'gtr2',partner:true,k,t:2+i*.1}))
  ];
  assert.deepEqual(tr.scheduleSession(3,rows),[rows[0],...rows.slice(-3)]);
  choice.mode='responsive';
  assert.deepEqual(tr.scheduleSession(3,rows),[rows[0]]);
  tr.opts.response.duet=false;
  tr.session=null;
  assert.equal(tr.scheduleSession(3,rows),rows);
});
