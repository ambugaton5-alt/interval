import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {chart} from '../crosswalk/chart.mjs';
import {out} from './compare.mjs';
import support from './support.cjs';

const rows=chart();
const backing=a=>a.filter(e=>!e.inst.startsWith('gtr'));
const plucks=a=>a.filter(e=>e.k==='pluck');
function check(take,events){
  const funk=take!=='pocket',spb=60/(funk?101:82);
  const inHand=new Map();
  for(const e of events){
    assert.ok(e.t>=0&&Number.isFinite(e.t));
    if(e.v!=null)assert.ok(e.v>0&&e.v<=1);
    if(e.k==='hit')continue;
    const id=e.inst+':'+(e.inst==='keys'?e.n:e.s??0);
    if(e.k==='on'||e.k==='pluck'){
      assert.ok(!inHand.has(id),id+' doubled at '+e.t);
      inHand.set(id,e);
      const row=rows.findLast(r=>r.position*4*spb<=e.t+1e-8);
      if(e.inst!=='bass')assert.ok(row.pcs.includes(e.n%12),row.name+' '+e.n);
      if(e.inst==='gtr')assert.ok([2,3,4].includes(e.s)&&e.n<=64);
    }else{
      const a=inHand.get(id);
      assert.ok(a&&a.t<e.t,id+' released at '+e.t);
      if(e.inst==='bass')assert.equal(e.n,a.n);
      inHand.delete(id);
    }
  }
  assert.equal(inHand.size,0);
  if(take==='comp'){
    assert.equal(plucks(events).length,12);
    assert.equal(new Set(plucks(events).map(e=>Math.floor(e.t/(4*spb)))).size,6);
  }else assert.deepEqual(events,backing(events));
  if(take==='pocket'){
    const middle=events.filter(e=>e.inst==='keys'&&e.n===62&&e.t/spb>=32&&e.t/spb<44);
    assert.deepEqual(middle.map(e=>e.k),['on','off']);
    assert.ok(middle[1].t-middle[0].t>10*spb);
    assert.ok(events.every(e=>e.t<64*spb));
  }
}
for(const part of ['trio','comp','pocket']){
  const style=part==='pocket'?'neosoul':'funk',spb=60/(style==='funk'?101:82);
  // No recordings or browser required to check chord coverage, releases,
  // the preserved backing or a foreground rest.
  const score=rows.flatMap(r=>{
    const t=spb*r.position*4,off=t+spb;
    return [{t,k:'hit',inst:'drums',p:'K',v:.72},
      ...['keys','bass'].flatMap(inst=>{
        const n=inst==='keys'?60+r.pcs[0]:36+r.bassPc;
        return [{t,k:'on',inst,n,v:.6},{t:off,k:'off',inst,n}];
      }),{t,k:'pluck',inst:'gtr',n:74,s:5,v:.8}];
  });
  const arrange=foreground=>{
    const events=structuredClone(score);
    support(events,{style,spb,t0:0,rows,foreground},part);
    return events.sort((a,b)=>a.t-b.t);
  };
  const events=arrange([]);
  check(part,events);
  if(style==='funk')assert.deepEqual(backing(events),backing(score).sort((a,b)=>a.t-b.t));
  if(part==='comp')assert.equal(plucks(arrange([{b:0,d:64}])).length,0);
  if(process.argv.includes('--prints')){
    const read=take=>JSON.parse(readFileSync(out+style+'-responsive-'+take+'.json','utf8')).events;
    const played=read(part);
    check(part,played);
    if(style==='funk')assert.deepEqual(backing(played),backing(read('band')));
    console.log(part,played.length,'events,',plucks(played).length,'guitar strings');
  }
}
console.log('19.4 accompaniment checks passed');
