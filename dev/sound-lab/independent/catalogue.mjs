// Check that this is a source change across the actual catalogue. Use the
// previous candidate's music-brain.js with the same unchanged scoring code.
import {readFileSync as bytes} from 'node:fs';
import assert from 'node:assert/strict';
import {join} from 'node:path';
import vm from 'node:vm';
const read = p => bytes(p,'utf8');
const src = f => read('dev/src/page/band/'+f);
const page = src('ORDER.txt').trim().split(/\r?\n/).map(src).join('\n');
function library(dir) {
  const c={URL,Blob,performance,addEventListener(){},setTimeout(){},clearTimeout(){},
    document:{baseURI:'http://localhost/',createElement:()=>({}),head:{appendChild(){}}}};
  c.window=c;
  vm.createContext(c);
  vm.runInContext(read(join(dir,'music-brain.js')),c);
  vm.runInContext(page,c);
  const b=c.IntervalBand;
  return t=>{
    const s=b.buildTrackV2Song(t);
    s.seed=8088;
    return b.mods.arranger.arrange(s,{ending:true}).events;
  };
}
const current=library('.'),previous=process.argv[2] && library(process.argv[2]);
const tracks=JSON.parse(read('dev/src/band/tracks-v2.json')).tracks;
const bank=new Map(JSON.parse(read('inst/strokes.json')).zones.map(z=>[z.id,z]));
const strip=events=>JSON.stringify(events.map(e=>{
  if(e.k!=='pluck' || !e.inst.startsWith('gtr'))return e;
  const {stroke,low,touch,...score}=e;
  return score;
}));
let total=0, changed=0, pairs=0, triggered=0, maximum=0;
const ids=new Set();
for(const t of tracks){
  const a=current(t);
  if(previous)assert.ok(strip(previous(t))===strip(a),t.id+' score changed');
  const notes=a.filter(e=>e.stroke);
  total+=a.length;
  if(!notes.length)continue;
  changed++;
  const right=notes.filter(e=>e.inst==='gtr2');
  for(const e of notes){
    triggered++;
    ids.add(e.stroke);
    const z=bank.get(e.stroke);
    assert.equal(z.pm,+(e.mute>=.7),t.id);
    if(z.pm)assert.equal(bank.get(e.touch.id).art,'pick',t.id);
    maximum=Math.max(maximum,Math.abs(z.root-e.n));
    if(e.inst==='gtr')for(const other of right){
      if(e.s===other.s&&e.n===other.n&&Math.abs(e.t-other.t)<.026){
        pairs++;
        assert.notEqual(e.stroke,other.stroke,t.id);
      }
    }
  }
  console.log(t.id,notes.length);
}
console.log({tracks:tracks.length,total,changed,pairs,triggered,maximum,distinct:ids.size,compared:!!previous});
