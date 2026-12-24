// Local checks only. Use the already approved Guitar-TECHS P3 control
// in memory. Never write audio, annotations or a learned reference.
import {existsSync} from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {json,samples,out} from '../source-study/listen.mjs';
import {catalogue} from './book.mjs';
import {Rehearsal} from './session.mjs';
import {follow} from './follow.mjs';

const ready=existsSync(out+'phrase.json')&&existsSync(out+'02-directinput.f32');
test('notes on a second string under a ringing first string in the local performance control',
  {skip:!ready&&'Local source study needed'},t=>{
    const dry=samples('02-directinput').subarray(0,10.6*48000);
    const band=new Rehearsal(catalogue());
    const {log,actions}=follow(dry,band);
    const actual=log.filter(e=>e.k==='on');
    // Earlier string-MIDI review found 54 sustained notes with measurable
    // fundamentals. Starts are annotations, not precise pick timestamps.
    const notes=json('phrase').rows.filter(n=>n.cents!==null);
    let i=0,matched=0,pitched=0;
    for(const n of notes){
      while(i<actual.length&&actual[i].t*48000<n.start-1920)i++;
      if(i>=actual.length||actual[i].t*48000>n.start+1920)continue;
      matched++;
      if(actual[i].midi===n.n)pitched++;
      i++;
    }
    t.diagnostic(JSON.stringify({labelled:notes.length,detected:actual.length,matched,pitched}));
    assert.equal(notes.length,54);
    assert.ok(matched>=49&&pitched>=45&&actual.length-matched<=6);
    assert.equal(actions.length,1);
    assert.equal(actions[0].match.title,null);
    // Varispeed changes time and pitch together. This is a repeat of
    // one recording, so it does not measure recognition across players.
    const taught=band.remember();
    for(const shift of [-2,-1,1,2]){
      const ratio=2**(shift/12);
      const shifted=Float32Array.from({length:Math.floor(dry.length/ratio)},(_,j)=>{
        const position=j*ratio,i=Math.floor(position);
        return dry[i]+(position-i)*((dry[i+1]??0)-dry[i]);
      });
      const {actions}=follow(shifted,band);
      assert.equal(actions.length,1);
      assert.equal(actions[0].match.id,taught.id);
      assert.equal(actions[0].match.shift,shift);
    }
    band.forget();
  });
const pairs=Array.from({length:12},(_,i)=>out+String(i+1).padStart(2,'0')+'-directinput.f32');
test('unrelated performances receive no catalogue title when the band enters',
  {skip:!(existsSync(out+'pairs.json')&&pairs.every(p=>existsSync(p)))&&'Local source study needed'},t=>{
    let seconds=0,answers=0;
    for(const row of json('pairs')){
      const dry=samples(row.tag+'-directinput');
      seconds+=dry.length/48000;
      for(const a of follow(dry).actions){
        if(a.type!=='reply')continue;
        assert.equal(a.match.title,null);
        answers++;
      }
    }
    assert.ok(answers>=12);
    t.diagnostic(JSON.stringify({seconds,answers}));
  });
