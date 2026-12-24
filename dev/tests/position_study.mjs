// Five frets. Check the late module against an independent search by
// ascending pitch, using the real instrument at every physical window.
import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const app = {document:{createElement:()=>({}),head:{append(){}}}};
app.window = app;
for (const src of ['page/blocks/05-iv-instruments.js','library/practice-session.js']) {
  runInNewContext(readFileSync(new URL('../src/'+src,import.meta.url),'utf8'),app);
}
const { triadPath } = app.IVStudy({ivTools:{grip:()=>null}});
const I = app.IntervalInstruments;
const setup = (tuning,capo=0) => I.current({tuning,instrument:I.tuning(tuning).instrument,capo});
const guitar = setup('standard');
const loop = [0,9,5,2,7,4].map((root,j)=>({root,minor:!!(j%2)}));
const chart = Array.from({length:24},(_,j)=>({root:j>>1,minor:!!(j%2)}));
const pitches = path => Array.from(path,bar=>Array.from(bar.line,n=>n.midi));
const sig = notes => notes.map(p=>p.s+'/'+p.f+'/'+p.midi).join(' ');
const pcs = notes => notes.map(n=>n%12).sort((a,b)=>a-b).join('/');
const shapes = new Map(chart.map(({root,minor},j)=>[pcs([root,root+(minor?3:4),root+7]),j]));

function expected(inst,lo,s) {
  const cells = [], result = chart.map(()=>({lines:new Set(),grips:new Set()}));
  for (let row=s; row<s+3; row++) for (let f=lo; f<=lo+4; f++) {
    if (f<inst.capo || f<inst.starts[row] || f>inst.frets) continue;
    cells.push({s:row,f,midi:inst.open[row]+f-inst.starts[row]});
  }
  cells.sort((a,b)=>a.midi-b.midi);
  for (let i=0;i<cells.length;i++) for (let j=i+1;j<cells.length;j++) for (let k=j+1;k<cells.length;k++) {
    const a=cells[i], b=cells[j], c=cells[k], e=result[shapes.get(pcs([a.midi,b.midi,c.midi]))];
    if (!e) continue;
    if (a.s!==b.s && b.s!==c.s && c.s!==a.s) e.grips.add(sig([a,b,c]));
    if (c.midi-a.midi<12 && Math.abs(a.s-b.s)<=1 && Math.abs(b.s-c.s)<=1) e.lines.add(sig([a,b,c]));
  }
  return result;
}

test('A two-string line cannot ring as a three-string grip',()=>{
  const pair=triadPath(guitar,7,2,[{root:2,minor:true},{root:10,minor:false}]);
  assert.deepEqual(pitches(pair),[[57,62,65],[58,62,65]]);
  assert.equal(sig(pair[0].line),'2/7/57 3/7/62 3/10/65');
  assert.ok(pair.every(x=>!x.grips.length));
});

test('Price the return to C, respect an exact anchor, and break continuity over a rest',()=>{
  const repeat=triadPath(guitar,0,0,loop);
  assert.deepEqual(pitches(repeat),[[43,48,52],[45,48,52],[45,48,53],[45,50,53],[43,47,50],[43,47,52]]);
  assert.deepEqual(triadPath(guitar,0,0,loop),repeat);
  const once=triadPath(guitar,0,0,[...loop,null]);
  assert.deepEqual(pitches(once)[0],[40,43,48]);
  assert.equal(once[6].line.length+once[6].grips.length,0);
  const pinned=triadPath(guitar,0,0,loop,{s:0,f:0});
  assert.deepEqual(pitches(pinned)[0],[40,43,48]);
  assert.deepEqual(triadPath(guitar,0,0,loop,{s:2,f:18}),repeat);
});

test('Every factory tuning, every full window, all 24 qualities and capo boundaries',t=>{
  let n=0;
  for (const {id} of I.TUNINGS) for (const capo of [0,3]) {
    const inst=setup(id,capo);
    assert.equal(inst.tuning.id,id);
    for (let s=0;s<=inst.strings-3;s++) for (let lo=0;lo<=(capo?3:inst.frets-4);lo++) {
      const path=triadPath(inst,lo,s,chart), matches=expected(inst,lo,s);
      assert.equal(path.length,24);
      if (id==='standard' && !capo) assert.equal(path.filter(b=>b.line.length).length,24);
      for (const [j,{line,grips}] of path.entries()) {
        const where=[id,capo,s,lo,j].join(' '), e=matches[j];
        assert.ok(e.lines.size ? e.lines.has(sig(line)) : !line.length,where);
        assert.deepEqual(Array.from(grips,sig).sort(),[...e.grips].sort(),where);
      }
      n++;
    }
  }
  t.diagnostic(I.TUNINGS.length+' tunings, '+n+' windows including capo checks');
});

test('Out-of-range, missing and unsupported chords never invent a finger',()=>{
  assert.equal(triadPath(guitar,0,0,[]).length,0);
  for (const [lo,s] of [[-1,0],[0,4],[0,-1],[1.5,0],[guitar.frets+1,2]]) {
    assert.ok(triadPath(guitar,lo,s,loop).every(x=>!x.line.length && !x.grips.length));
  }
  assert.ok(triadPath(guitar,0,0,[null,{}, {root:12},{root:-1}]).every(x=>!x.line.length && !x.grips.length));
});

test('All six roots move independently of the three parent scales in every key',()=>{
  const {fivePlan}=app.IVStudy({});
  for(const tuning of ['standard','bassStandard','ukuleleHighG','dropD','banjoOpenG']) {
    const inst=setup(tuning);
    for(let tonic=0;tonic<12;tonic++) for(let s=0;s<inst.strings-2;s++){
      const rows=fivePlan(inst,{lo:5,row:s},tonic);
      const physical=parent=>{
        const ids=[];
        for(let r=s;r<s+3;r++) for(let f=5;f<=9;f++) {
          if(!inst.playable(r,f)) continue;
          const n=inst.pitch(r,f);
          if([0,2,4,7,9].some(d=>(d+parent)%12===n%12)) ids.push(r+'/'+f+'/'+n);
        }
        return ids.join(' ');
      };
      for(let i=0;i<rows.length;i++){
        const b=rows[i], parent=(tonic+[0,0,5,5,7,7][i])%12;
        assert.equal(b.root,(tonic+loop[i].root)%12);
        assert.equal(b.parent,parent);
        assert.equal(sig(b.shift),physical(parent));
        assert.equal(sig(b.fixed),physical(tonic));
        if(b.move){
          const {from,to}=b.move;
          assert.equal(to.midi-from.midi,i<4?5:-5);
          assert.equal(to.s-from.s,i<4?1:-1);
          assert.equal(from.midi%12,tonic);
          assert.equal(to.midi%12,parent);
          assert.equal(to.f-from.f,to.midi-from.midi-(inst.midi[to.s]-inst.midi[from.s]));
        }
      }
    }
  }
});

test('The B-string shift preserves register and F minor cannot use F major pentatonic',()=>{
  const {fivePlan}=app.IVStudy({});
  const q={lo:5,row:2}, [,,f,,g]=fivePlan(guitar,q);
  assert.equal(sig([f.move.from,f.move.to]),'3/5/60 4/6/65');
  assert.equal(sig([g.move.from,g.move.to]),'3/5/60 2/5/55');
  const [fm]=fivePlan(guitar,q,0,[{root:5,minor:true}]);
  assert.equal(fm.parent,undefined);
  assert.equal(fm.move,undefined);
  assert.ok(fm.shift.length);
  assert.ok(fm.shift.every(n=>[5,8,0].includes(n.midi%12)));
});
