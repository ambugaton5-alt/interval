import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeVoicing} from '../../corpus/theory.mjs';
import {chart,electric,T,beat} from './chart.mjs';
import {performance} from './performance.mjs';

const styles=['neosoul','funk'];
const grid=(row,spb=beat,swing=0)=>Array.from({length:1+16*row.width},(_,i)=>
  spb*(4*row.position+i/4+(i%2?swing:0)));
const hear=(style,i,band=[],opts={})=>{
  const rows=chart();
  return electric.perform(electric.plan(style,rows),i,{grid:grid(rows[i]),band,...opts});
};
const stroke=(result,job)=>result.notes.find(n=>n.job===job);

for(const style of styles)test(style+' · both resolutions stay on one string in all twelve keys',()=>{
  for(const tonic of T.TONICS){
    const rows=chart(tonic);
    const {active,parts}=electric.plan(style,rows);
    assert.ok(active,tonic);
    for(const [i,{grip:{notes}}] of parts.entries()){
      assert.ok([2,3].includes(notes.length));
      const frets=notes.map(n=>n.f);
      assert.ok(Math.max(...frets)-Math.min(...frets)<=3);
      const neck=analyzeVoicing({contacts:Array.from(notes,x=>[6-x.s,x.f])});
      assert.ok(neck.ok);
      assert.equal(neck.notes.length,notes.length);
      for(const [j,n] of notes.entries()){
        assert.equal(n.n,neck.notes[j].midi);
        assert.ok(rows[i].pcs.includes(n.pc));
        if(j&&style==='funk')assert.equal(n.s,notes[j-1].s+1);
      }
    }
    const line=(i,iv,steps)=>{
      const from=parts[i].grip.notes.find(n=>n.iv===iv);
      steps.forEach((d,j)=>assert.ok(parts[i+j+1].grip.notes.some(n=>
        n.s===from.s&&n.n===from.n+d),tonic+' · '+rows[i].name));
    };
    assert.equal(parts[1].link,'dominant');
    line(1,4,[1]);
    assert.equal(parts[9].link,'minor change');
    assert.equal(parts[10].link,'minor plagal');
    line(9,4,[-1,-2]);
  }
});

test('listen to the actual keyboard, kick, bass and snare before answering',()=>{
  const line=[7,9,11].map(t=>({inst:'keys',k:'on',t:t*beat/4,n:69}));
  assert.ok(stroke(hear('neosoul',0),'answer'));
  const where=hear('neosoul',0,line);
  assert.equal(stroke(where,'answer'),undefined);
  assert.ok(where.decisions.some(d=>d.reason==='piano line'));
  const kick={inst:'drums',p:'K',t:beat*5.5};
  const bass={inst:'bass',k:'on',t:beat*4.75};
  const slot=(b,job)=>hear('funk',1,b).decisions.filter(d=>d.job===job).at(-1).t;
  assert.equal(slot([],'cut'),10);
  assert.equal(slot([],'chord'),6);
  assert.equal(slot([kick],'chord'),7);
  assert.equal(hear('funk',1,[bass]).decisions.find(d=>d.job==='cut').t,2);
  assert.equal(hear('funk',1,[]).decisions.find(d=>d.job==='cut').t,3);
  const late=hear('neosoul',0,[{inst:'drums',p:'X',t:beat+.020}]);
  const lag=late.notes[0].at-hear('neosoul',0).notes[0].at;
  assert.ok(lag>.009&&lag<.012);
});

test('leave the foreground alone, including the second chord of a split bar',()=>{
  for(const style of styles){
    const foreground=[{b:30,d:2}];
    assert.ok(hear(style,7,[],{foreground}).notes.length);
    assert.equal(hear(style,8,[],{foreground}).notes.length,0);
    assert.equal(hear(style,0,[],{foreground:[{b:0,d:4}]}).notes.length,0);
  }
});

test('a rest breaks the chain, unsupported parts decline and a loop sees home',()=>{
  const rows=chart();
  rows[2].guitar=false;
  const p=electric.plan('funk',rows,true);
  assert.equal(p.parts[1].link,'end');
  assert.equal(p.parts[2],null);
  assert.equal(p.parts.at(-1).link,'connect');
  assert.equal(electric.plan('rock',rows).active,false);
  assert.equal(electric.plan('neosoul',[{guitar:true,pcs:[2,9]}]).reason,'voicing');
});

test('each string lifts before reuse on straight and swung grids, including fast split bars',()=>{
  for(const style of styles)for(const spb of [.25,beat,1])for(const swing of [0,.084]){
    const rows=chart(),p=electric.plan(style,rows),last=Array(6).fill(0);
    for(const [i,row] of rows.entries()){
      const times=grid(row,spb,swing);
      const {notes}=electric.perform(p,i,{grid:times,band:[]});
      for(const n of notes){
        assert.ok(n.at>=last[n.s]&&n.at<n.off&&n.off<=times.at(-1),JSON.stringify({style,i,n,last}));
        last[n.s]=n.off;
        assert.ok(row.pcs.includes(T.mod12(T.STANDARD_TUNING[n.s]+n.f)));
        for(const m of n.move){
          assert.ok(n.at<=m.at&&m.at<m.end&&m.end<n.off);
          assert.ok(row.pcs.includes(T.mod12(T.STANDARD_TUNING[n.s]+m.to)));
        }
      }
    }
  }
});

test('same hand decisions reach Jam events and the studio player',()=>{
  for(const style of styles){
    const {score,slots}=performance(style);
    const notes=slots.flat(),events=[];
    electric.schedule(notes,e=>events.push(e),style);
    const moves=notes.flatMap(n=>n.move);
    assert.equal(events.filter(e=>e.k==='damp').length,notes.length);
    assert.equal(events.filter(e=>e.k==='pluck').length,score.events.length+score.hands.length+moves.length);
    assert.equal(events.filter(e=>e.mute===1).length,score.hands.length);
    assert.equal(events.some(e=>e.mute===1),style==='funk');
    assert.equal(events.some(e=>e[Symbol.for('interval.ink.upstroke')]),true);
    assert.equal(moves.length>0,style==='neosoul');
    for(const n of score.events){
      assert.ok(events.some(e=>e.s===n.s&&e.t===n.at&&e.n===T.STANDARD_TUNING[n.s]+n.f));
      assert.ok(events.some(e=>e.s===n.s&&e.t===n.off&&e.k==='damp'));
    }
  }
});
