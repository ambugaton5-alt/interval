import assert from 'node:assert/strict';
import test from 'node:test';
import {existsSync,readFileSync} from 'node:fs';
import {Exchange} from '../ensemble/players.mjs';
import {exchange} from '../ensemble/live.mjs';
import {Rehearsal} from '../recognition/session.mjs';
import {follow} from '../recognition/follow.mjs';
import {rehearsalBook} from '../human/book.mjs';
import {lineup,groups} from './band.mjs';
import {interpret,leadSheet} from './score.mjs';

const roles=['bass','drums','guitar','piano'];
const chart=leadSheet();
const play=(id,options)=>interpret(chart,lineup(id),options);
const by=(result,role)=>result.piece.events.filter(e=>e.part===role);
const melody=events=>events.map(e=>e.midi);
const foot=result=>by(result,'drums').filter(e=>e.lane==='K'&&e.reply&&e.slot<40).map(e=>e.slot);

function playable(events,bpm){
  const limb={K:'kick',P:'pedal',S:'left',F:'left',H:'right',R:'right',B:'right',T:'right'};
  const free=new Map();
  for(const e of events){
    const voice=e.part==='piano'?'key'+e.midi:limb[e.lane]??e.part;
    assert.ok(e.b>=0&&e.vel>0&&e.vel<=1&&e.d>0);
    assert.ok(e.b+1e-7>=(free.get(voice)??0),voice+' at '+e.b+' is busy until '+free.get(voice));
    free.set(voice,e.b+(e.lane?.105*bpm/60:e.d));
    if(e.art==='ghost')assert.ok([28,30,31,33,35].includes(e.midi));
  }
}

test('same score, melody and tempo with four independently interchangeable players',()=>{
  for(const score of [chart,leadSheet('moving')]){
    const base=structuredClone(score);
    for(const id of ['low','high']){
      const band=lineup(id),a=interpret(score,band);
      const other=id==='low'?'high':'low';
      assert.deepEqual(a,interpret(score,band));
      assert.equal(a.piece.bpm,score.bpm);
      assert.equal(a.piece.bars,score.bars.length);
      assert.equal(a.piece.meter,4);
      assert.deepEqual(melody(by(a,'guitar')),melody(score.melody));
      playable(a.piece.events,a.piece.bpm);
      for(const role of roles){
        const swap=lineup(id,{[role]:groups[other][role]});
        for(const seat of roles)assert.equal(swap[seat]===band[seat],seat!==role);
        const b=interpret(score,swap);
        assert.deepEqual(melody(by(b,'guitar')),melody(score.melody));
        assert.notDeepEqual(by(b,role),by(a,role));
        playable(b.piece.events,b.piece.bpm);
      }
    }
    assert.deepEqual(score,base);
  }
  assert.throws(()=>lineup('low',{bass:'alma'}));
  assert.throws(()=>lineup('high',{horn:'lou'}));
});

test('Theo hears piano, Ren hears snare, and the drummer hears the result one bar later',()=>{
  const silence=part=>({mute:s=>s>=12&&s<16?[part]:[]});
  const a=play('low'),b=play('high');
  assert.deepEqual(foot(a),[19,22,34,38]);
  assert.deepEqual(foot(b),[18,22,35,38]);
  for(const [id,partner,other,shift] of [['low','piano','drums',35],['high','drums','piano',34]]){
    const original=play(id),muted=play(id,silence(partner));
    assert.deepEqual(foot(original),foot(play(id,silence(other))));
    assert.equal(foot(muted)[2],shift);
    assert.ok(by(muted,'bass').some(e=>e.slot===shift-16));
    const prefix=p=>p.piece.events.filter(e=>e.slot<12);
    assert.deepEqual(prefix(original),prefix(muted));
    for(const d of original.trace.flatMap(x=>x.decisions)){
      assert.ok(d.from.every(e=>e.b<d.heardAt&&e.slot<d.s));
    }
  }
});

test('a missing last D cancels the solo, and a silent pianist cannot cause a rhythm section break',()=>{
  const take=(id,mute)=>play(id,{mute});
  const run=r=>by(r,'piano').filter(e=>e.motif);
  const response=r=>r.trace.flatMap(x=>x.decisions).filter(d=>d.choice==='anchor the piano run');
  for(const id of ['low','high']){
    const all=play(id);
    assert.deepEqual(melody(run(all)).slice(0,3),id==='low'?[62,64,67]:[69,65,62]);
    assert.ok(response(all).length>0);
    const broken=take(id,s=>s===152?['guitar']:[]);
    assert.equal(run(broken).length,0);
    assert.equal(response(broken).length,0);
    const noSolo=take(id,s=>s>=165&&s<192?['piano']:[]);
    assert.equal(response(noSolo).length,0);
    assert.notDeepEqual(by(noSolo,'drums'),by(all,'drums'));
  }
});

test('both quartets clear hands, strings and feet at the range of rehearsal tempos',()=>{
  for(const id of ['low','high'])for(const bpm of [55,94,120,135,150,190]){
    for(let key=0;key<12;key++)for(const third of [3,4]){
      const group=new Exchange({players:lineup(id),key,third,bpm});
      const events=Array.from({length:64},(_,s)=>group.play(s)).flat().sort((a,b)=>a.b-b.b);
      playable(events,bpm);
      assert.ok(events.every(e=>e.b+e.d<=17&&e.part!=='guitar'));
      assert.equal(events.findLast(e=>e.part==='bass').midi%12,key);
    }
  }
});

const dryPath='dev/sound-lab/out/harmony/take-dry.f32';
test('recorded input, handoff and original option stay identical until the four-bar exchange',
  {skip:!existsSync(dryPath)&&'Prepare the Session 14 guitar'},()=>{
  const bytes=readFileSync(dryPath);
  const dry=new Float32Array(bytes.buffer,bytes.byteOffset,bytes.length/4);
  function rehearsal(id){
    const band=new Rehearsal(rehearsalBook(),{timing:'ensemble',style:'soul',bpm:108},
      args=>exchange({...args,players:id&&lineup(id)}));
    const {log,actions}=follow(dry,band);
    const head=actions.find(a=>a.type==='reply');
    const cutoff=head.at+head.pickup*60/head.bpm;
    const before=actions.filter(a=>a.type!=='reply'&&a.at<cutoff);
    const after=actions.filter(a=>a.at>=cutoff);
    assert.ok(head.rolling&&after.length>20&&after.every(a=>a.type==='slice'));
    assert.equal(band.group,null);
    return {before:{log,before,cutoff},after};
  }
  const base=rehearsal(),a=rehearsal('low'),b=rehearsal('high');
  assert.deepEqual(a.before,base.before);
  assert.deepEqual(b.before,base.before);
  assert.notDeepEqual(a.after,b.after);
});
