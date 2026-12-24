import assert from 'node:assert/strict';
import {test} from 'node:test';
import {createRequire} from 'node:module';
import {session} from '../tools/sound_audit.mjs';

const {planPianoExpression:interpret}=createRequire(import.meta.url)('../../music-brain.js');
const {band,tracks}=await session();
const theory=band.mods.theory;
const key={tonic:'F',mode:'major'};
function rows(symbols) {
  return symbols.split(' ').map(symbol=>{
    const chord=theory.parseChord(symbol,key);
    const pcs=Array.from(theory.chordPcs(chord,key));
    return {pcs,bassPc:chord.bass==null ? pcs[0] : (chord.bass+5)%12};
  });
}
const read=(symbols,style='ballad',opts={})=>interpret(rows(symbols),{key:{tonic:5,mode:'major'},style,...opts});

test('The same dominant points to three different arrivals with the same soprano',()=>{
  const direct=read('Gm9 C13 Fmaj9 F6/9');
  const delayed=read('Gm9 C13 Fmaj9/A F6/9');
  const away=read('Gm9 C13 Dm9 F6/9');
  assert.equal(direct[1].path,'ii-V-I');
  assert.equal(delayed[1].path,'inverted-arrival');
  assert.equal(away[1].path,'diverted-ii-V');
  assert.ok(direct[2].weight<delayed[2].weight);
  assert.ok(direct[2].slope<away[2].slope);
  assert.equal(new Set([direct,delayed,away].map(p=>p[0].weight)).size,3);
});

test('Trace actual inner lines, including a borrowed sixth and the chromatic bossa approach',()=>{
  const borrowed=read('Bbmaj9 Bbm6 F6/9','neosoul');
  assert.deepEqual(borrowed[1].thread,[2,1,0]);
  assert.equal(borrowed[1].path,'minor-plagal-line');
  assert.ok(borrowed[1].focus.includes(1));
  assert.equal(read('Bbmaj7 Bbm7 Am7')[1].path,'descending-thirds');
  const bossa=read('Gm7 Gb7 Fmaj7','bossa');
  assert.equal(bossa[1].path,'chromatic-ii-V-I');
  assert.ok(bossa[1].moves.some(([a,b])=>a===10&&b===9));
  assert.ok(bossa[2].common.includes(4));
  assert.equal(read('G7 Gm7')[1].enter,'lower-third');
  assert.equal(read('Fmaj7 F7 F6/9')[1].path,'line-cliche');
});

test('Genre, mode and evidence distinguish superficially similar chord motion',()=>{
  const finite=read('F7 Bb7 F7','shuffle');
  assert.equal(finite[1].path,'quick-change');
  assert.equal(read('F7 Bb7 F7','jazz')[0].leave,'dominant-chain');
  assert.equal(read('F7 Bbmaj7','jazz')[0].leave,'applied-dominant');
  assert.equal(read('C7 Bb7 F7','shuffle')[1].path,'blues-return');
  assert.equal(read('F Bb F')[0].leave,'change');
  assert.equal(read('Ebm7 Ab7 Dbmaj7','jazz')[1].path,'ii-V-I');
  assert.equal(read('Em7b5 A7b9 Dm9','jazz')[1].path,'minor-ii-V-i');
  assert.equal(read('Bbm7 Eb7 Fmaj7','jazz')[1].path,'backdoor-ii-V');
  assert.equal(read('C7sus4 C7 F6/9')[1].path,'suspended-dominant');
  assert.equal(read('G7 C7 Fmaj7')[1].path,'cycle-of-fifths');
  assert.equal(read('C7 Dbmaj7','ballad',{key:{tonic:5,mode:'minor'}})[0].leave,'deceptive');
  assert.notEqual(read('Bbm6 Fm','ballad',{key:{tonic:5,mode:'minor'}})[0].leave,'minor-plagal');
  assert.ok(read('Bbmaj7 Bbm7 Am7','ballad')[1].weight>read('Bbmaj7 Bbm7 Am7','bossa')[1].weight);
});

test('A rest or a written stop breaks prediction. A requested loop alone joins the seam',()=>{
  const list=rows('Gm7 C7 Fmaj7'),opts={key:{tonic:5},style:'jazz'};
  list[1].rest=true;
  const gaps=interpret(list,opts);
  assert.equal(gaps[1],null);
  assert.equal(gaps[0].leave,'stop');
  assert.equal(gaps[2].enter,'start');
  list[1].rest=false;
  list[1].phraseEnd=true;
  assert.equal(interpret(list,opts)[1].leave,'stop');
  assert.equal(read('Fmaj7 Gm7 C7').at(-1).leave,'stop');
  assert.equal(read('Fmaj7 Gm7 C7','jazz',{loop:true}).at(-1).path,'ii-V-I');
});

test('An interval reading and its dynamics survive all twelve transpositions',()=>{
  const score=rows('Bbmaj9 Bbm6 Am7 D7b9 Gm7 C7 F/A F6/9');
  const project=plans=>plans.map(p=>[p.enter,p.leave,p.path,p.weight,p.slope,p.inversion]);
  const result=project(interpret(score,{key:{tonic:5},style:'neosoul'}));
  for(let d=1;d<12;d++){
    const shift=p=>(p+d)%12;
    assert.deepEqual(project(interpret(score.map(r=>({pcs:r.pcs.map(shift),bassPc:shift(r.bassPc)})),
      {key:{tonic:shift(5)},style:'neosoul'})),result);
  }
});

function rehearse(symbols,style,topNotes){
  const song=band.buildTrackV2Song(tracks[0]);
  Object.assign(song,{style,tempo:85,key,meter:'4/4',seed:86});
  song.band.bass.on=style==='bossa';
  song.band.gtr.on=song.band.drums.on=song.band.synth.on=false;
  Object.assign(song.band.keys,{voice:'piano',part:style==='bossa'?'comp':'ballad',on:true});
  const chords=symbols.split(' ').map(x=>[theory.parseChord(x,key)]);
  song.sections=[{bars:chords.length,name:'A',energy:3,chords}];
  const a=band.mods.arranger.arrange(song,{ensemble:{memory:true,topNotes},ending:true});
  const notes=a.events.filter(e=>e.inst==='keys'&&e.k==='on');
  return Array.from(a.marks,(m,i)=>Array.from(notes.filter(e=>e.t>=m.t&&e.t<(a.marks[i+1]?.t??a.barSec*a.bars))));
}

test('The sixth and ninth sound during the bar itself, before the appended ending',()=>{
  for(const [style,top] of [['bossa',65],['ballad',72]]){
    const part=rehearse('Gm7 C7 Fmaj7 F6/9',style,[70,67,69,top]).at(-1);
    const played=part.map(e=>e.n%12);
    for(const pc of [9,2,7])assert.ok(played.includes(pc),style+' missing '+pc);
    assert.equal(Math.max(...part.map(e=>e.n)),top);
  }
});

test('Changing only the destination alters actual touch before the harmony changes',()=>{
  const parts=['Fmaj9','Fmaj9/A','Dm9'].map(chord=>
    rehearse('Gm9 C13 '+chord+' F6/9','ballad',[70,67,69,72]));
  const attacks=parts.map(p=>p[1].find(e=>e.n===67));
  assert.equal(new Set(attacks.map(e=>e.t)).size,1);
  assert.equal(new Set(attacks.map(e=>e.v)).size,3);
  assert.ok(attacks[0].v>attacks[2].v);
});
