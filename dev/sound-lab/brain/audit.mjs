// Catalogue review in a disposable VM, reading current arranger sources.
// Run from root: node dev/sound-lab/brain/audit.mjs [--save] [--check] [--seed=21]
// This measures emitted events, not instrument playback or preference.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {mkdirSync,writeFileSync,realpathSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {session} from '../../tools/sound_audit.mjs';

const defaultSeed=21;
const hash=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex');
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const pc=n=>((n%12)+12)%12;
const unique=a=>[...new Set(a)];
const filter=(score,inst)=>score.events.filter(e=>e.inst===inst);
const starts=(score,inst)=>filter(score,inst).filter(e=>e.k==='on'||e.k==='pluck'||e.k==='hit');
const count=()=>({played:0,missingGuide:0,extended:0,missingColour:0,guitarSupplies:0});

function observe(row,metric){
  metric.played++;
  if(row.missing.length)metric.missingGuide++;
  if(row.colour!==null){
    metric.extended++;
    if(!row.intervals.includes(row.colour)){
      metric.missingColour++;
      if(row.guitarIntervals.includes(row.colour))metric.guitarSupplies++;
    }
  }
}

function notes(score,song,theory,end){
  const trackComp=count(),sectionComp=count(),chords=[],fifths=[];
  const keys=starts(score,'keys'),bass=starts(score,'bass'),guitar=starts(score,'gtr');
  // Ignore the extra two-bar tag. A 30 ms allowance assigns early
  // attacks to the following mark. Tied notes are not new attacks.
  for(const [i,m] of score.marks.entries()){
    const a=m.t-.030,b=(score.marks[i+1]?.t??end)-.030;
    const span=lane=>lane.filter(e=>e.t>=a&&e.t<b).map(e=>e.n);
    const {q,root}=m.chord;
    const rel=n=>pc(n-theory.tonicPc(song.key)-root);
    const iv=theory.QUALITIES[q].iv;
    const bar=m.bar+1,name=m.name,seg=m.seg+1;
    if(q==='m7b5'){
      const pitches=span(bass),intervals=pitches.map(rel);
      fifths.push({bar,seg,name,pitches,intervals,flat:intervals.filter(x=>x===6).length,
        natural:intervals.filter(x=>x===7).length});
    }
    const guide=iv.filter(x=>[3,4,10,11].includes(x));
    if(guide.length!==2)continue;
    const part=song.sections[m.si].parts?.keys??song.band.keys.part;
    const pitches=unique(span(keys));
    if(!pitches.length)continue;
    const intervals=pitches.map(rel);
    const row={bar,seg,name,part,pitches,intervals,guitarIntervals:unique(span(guitar).map(rel)),
      bassAttacks:span(bass).length,missing:guide.filter(x=>!intervals.includes(x)),
      colour:iv.length>=5?pc(iv[4]):null};
    // Track defaults include section overrides. Report both populations.
    if(song.band.keys.part==='comp')observe(row,trackComp);
    if(part==='comp')observe(row,sectionComp);
    if(song.band.keys.part==='comp'||part==='comp')chords.push(row);
  }
  return {trackComp,sectionComp,chords,fifths};
}

function validate(score,song,env,ending){
  const problems=[],zero=[],pending=new Map();
  const meter=env.band.mods.styles.METERS[song.meter||'4/4'];
  const bar=meter.beats*60/song.tempo*(meter.scale||1);
  if(score.beatsPerBar!==meter.beats||Math.abs(bar-score.barSec)>1e-8||
     Math.abs((score.bars+(ending?2:0))*bar-score.length)>1e-7)problems.push('meter');
  if(!score.marks.length||score.marks.some((m,i)=>m.t<(i?score.marks[i-1].t:0)||
    !(m.t>=bar*m.bar-1e-7&&m.t<bar*(m.bar+1))))problems.push('marks');
  let last=0;
  for(const e of score.events){
    if(!Number.isFinite(e.t)||e.t<last||Object.values(e).some(x=>typeof x==='number'&&!Number.isFinite(x)))
      problems.push('time or non-finite event');
    last=e.t;
    if(e.k==='hit'||e.k==='on'||e.k==='pluck'){
      if(!(e.v>0&&e.v<=1&&e.t<score.length))problems.push('velocity or attack');
      if(e.k!=='hit'&&!(Number.isInteger(e.n)&&e.n>=0&&e.n<=127))problems.push('pitch');
    }
    // Pair releases by instrument, note and exact source time when
    // present. Sorting puts zero-length offs before the matching on.
    if(e.k!=='on'&&e.k!=='off')continue;
    const key=e.inst+'/'+e.n;
    if(!pending.has(key))pending.set(key,{on:[],off:[]});
    pending.get(key)[e.k].push(e);
  }
  for(const [key,{on,off}] of pending){
    for(const e of off){
      const i=e.t0===undefined?0:on.findIndex(x=>x.t===e.t0);
      if(i<0||!on.length){problems.push(key+' orphan off');continue}
      const [attack]=on.splice(i,1);
      if(e.t===attack.t)zero.push({key,t:e.t});
      if(e.t<attack.t)problems.push(key+' release before attack');
    }
    if(on.length)problems.push(key+' missing off');
  }
  if(ending&&score.brain.ensemble){
    const sec=song.sections.at(-1);
    for(const role of Object.keys(song.band)){
      if(!sec.mute?.[role]&&sec.parts?.[role]!=='none')continue;
      if(starts(score,role).some(e=>e.t>=bar*score.bars-1e-7))problems.push(role+' reenters in muted ending');
    }
  }
  const finalSection=song.sections.at(-1);
  const silentBass=finalSection.mute?.bass||finalSection.parts?.bass==='none';
  if(ending&&song.band.bass.on&&!(score.brain.ensemble&&silentBass)){
    const ch=score.marks.at(-1).chord;
    const tag=starts(score,'bass').find(e=>Math.abs(e.t-bar*score.bars)<1e-7);
    const expected=pc(env.band.mods.theory.tonicPc(song.key)+(ch.bass??ch.root));
    if(!tag||pc(tag.n)!==expected)problems.push('ending bass');
  }
  return {problems:unique(problems),zero};
}

function compare(base,candidate,song,ending){
  const changes={};
  for(const inst of unique([...base.events,...candidate.events].map(e=>e.inst))){
    // A formerly muted player may no longer re-enter on the final hit.
    // Compare their entire written performance, and check the tag above.
    const last=song.sections.at(-1);
    const omitTag=ending&&(last.mute?.[inst]||last.parts?.[inst]==='none');
    const written=score=>omitTag?{events:score.events.filter(e=>e.t<base.barSec*base.bars-1e-7)}:score;
    const a=starts(written(base),inst),b=starts(written(candidate),inst);
    const signature=x=>x.map(e=>[e.t,e.k,e.p]);
    changes[inst]={sameEvents:same(filter(written(base),inst),filter(written(candidate),inst)),
      sameAttacks:same(signature(a),signature(b)),
      samePitches:same(a.map(e=>e.n),b.map(e=>e.n)),before:a.length,after:b.length};
  }
  return {chart:same(base.marks,candidate.marks)&&base.length===candidate.length&&
    base.bars===candidate.bars&&base.barSec===candidate.barSec,changes};
}

function summarize(rows){
  const stats={trackComp:count(),sectionComp:count(),flat:0,natural:0,zero:0,problems:0};
  for(const r of rows){
    for(const k of ['trackComp','sectionComp'])for(const n of Object.keys(stats[k]))stats[k][n]+=r[k][n];
    for(const f of r.fifths){stats.flat+=f.flat;stats.natural+=f.natural}
    stats.zero+=r.zero.length;
    stats.problems+=r.problems.length;
  }
  return stats;
}

export async function audit(seed=defaultSeed){
  assert.ok(Number.isSafeInteger(seed)&&seed>0,'Use a positive integer seed');
  const env=await session(),rows=[],failures=[];
  const {theory,arranger}=env.band.mods;
  for(const track of env.tracks){
    const song=env.band.buildTrackV2Song(track);
    song.seed=seed;
    const id=track.id;
    for(const ending of [false,true]){
      const label=id+(ending?' ending':' loop');
      const arrange=opts=>arranger.arrange(structuredClone(song),opts);
      const opts=ending?{ending:true}:{};
      const base=arrange(opts);
      const full=arrange({...opts,ensemble:true});
      const fixed=arrange({...opts,ensemble:{form:false}});
      const profile=score=>{
        const check=validate(score,song,env,ending);
        const bass=starts(score,'bass').map(e=>e.n);
        const bassFloor=env.band.mods.styles.STYLES[song.style]?.bassLo??28;
        if(bass.some(n=>n<bassFloor))check.problems.push('below bass floor');
        const shapes=score.brain.ensemble?.keys??[];
        if(shapes.some(v=>v?.some(n=>n<52||n>79)))check.problems.push('keyboard solver range');
        const jumps=bass.slice(1).map((n,i)=>Math.abs(n-bass[i]));
        return {hash:hash(score.events),...check,bassLeapsOverOctave:jumps.filter(n=>n>12).length,
          ...notes(score,song,theory,score.barSec*score.bars)};
      };
      const row={id,ending,meter:song.meter||'4/4',marks:base.marks.length,
        base:profile(base),full:profile(full),fixed:profile(fixed),
        ensemble:compare(base,full,song,ending),noForm:compare(base,fixed,song,ending)};
      rows.push(row);
      for(const [name,change] of [['ensemble',row.ensemble],['noForm',row.noForm]]){
        if(!change.chart)failures.push(label+' '+name+' chart changed');
        for(const inst of ['drums','bass','synth']){
          const lane=change.changes[inst];
          if(!lane)continue;
          if(!lane.sameAttacks)failures.push(label+' '+name+' '+inst+' timing');
          if(name==='noForm'&&inst!=='bass'&&!lane.sameEvents)failures.push(label+' '+name+' '+inst+' events');
        }
        if(name==='noForm')for(const inst of ['gtr','gtr2']){
          if(change.changes[inst]?.sameAttacks===false)failures.push(label+' '+name+' '+inst+' timing');
        }
        const sample=name==='ensemble'?row.full:row.fixed;
        if(sample.problems.length)failures.push(label+' '+name+' '+sample.problems.join(', '));
        if(sample.zero.length>row.base.zero.length)failures.push(label+' '+name+' new zero-length notes');
      }
    }
  }
  const summary={};
  for(const ending of [false,true]){
    const sample=rows.filter(r=>r.ending===ending);
    const result={tracks:sample.length,meters:unique(sample.map(r=>r.meter)).sort(),
      marks:sample.reduce((n,r)=>n+r.marks,0)};
    for(const key of ['base','full','fixed'])result[key]=summarize(sample.map(r=>r[key]));
    for(const key of ['ensemble','noForm']){
      result[key]={changedCharts:sample.filter(r=>!r[key].chart).length};
      for(const inst of ['drums','bass','keys','gtr','gtr2','synth']){
        const lanes=sample.map(r=>r[key].changes[inst]).filter(Boolean);
        result[key][inst]={active:lanes.length,changedEvents:lanes.filter(e=>!e.sameEvents).length,
          changedAttacks:lanes.filter(e=>!e.sameAttacks).length,changedPitches:lanes.filter(e=>!e.samePitches).length};
      }
    }
    summary[ending?'ending':'loop']=result;
  }
  return {seed,sourceHash:env.sourceHash,summary,failures,rows};
}

if(process.argv[1]&&realpathSync(process.argv[1])===fileURLToPath(import.meta.url)){
  const arg=process.argv.find(x=>x.startsWith('--seed='));
  const result=await audit(arg===undefined?defaultSeed:Number(arg.slice(7)));
  const {seed,summary,sourceHash,failures}=result;
  console.log('Current sources',sourceHash,'seed',seed);
  for(const [mode,s] of Object.entries(summary)){
    console.log(mode,s.tracks,'tracks',s.marks,'marks',s.meters.join(' '));
    for(const name of ['base','full','fixed']){
      const x=s[name],missing=m=>m.missingGuide+'/'+m.played+' guide, '+m.missingColour+'/'+m.extended+
        ' colour ('+m.guitarSupplies+' on guitar)';
      console.log(name,'missing by default comp',missing(x.trackComp),'by section comp',missing(x.sectionComp),
        'm7b5 bass flat/natural',x.flat+'/'+x.natural,'zero',x.zero,'other issues',x.problems);
    }
    const {changedCharts,...lanes}=s.ensemble;
    console.log('Changed charts',changedCharts);
    console.table(lanes);
  }
  if(process.argv.includes('--save')){
    const folder=new URL('../out/brain/',import.meta.url);
    mkdirSync(folder,{recursive:true});
    writeFileSync(new URL('audit.json',folder),JSON.stringify(result,null,2)+'\n');
  }
  if(failures.length)console.error(failures);
  if(process.argv.includes('--check')){
    assert.deepEqual(failures,[]);
    for(const s of Object.values(summary)){
      assert.ok(s.tracks>0&&s.base.trackComp.extended>0&&s.base.natural>0);
      for(const r of [s.full,s.fixed]){
        for(const k of ['trackComp','sectionComp']){
          assert.equal(r[k].played,s.base[k].played,'Recheck changed keyboard coverage');
          assert.equal(r[k].extended,s.base[k].extended,'Recheck changed extension coverage');
          assert.equal(r[k].missingGuide,0,'Review omitted third or seventh');
          assert.equal(r[k].missingColour,r[k].guitarSupplies,'Missing ensemble colour');
        }
        assert.equal(r.sectionComp.missingColour,0,'Comping extension omitted');
        assert.equal(r.natural,0,'Review natural fifth over m7b5');
        assert.equal(r.flat,s.base.flat+s.base.natural,'Review missing m7b5 bass');
        assert.equal(r.zero,0,'Review zero-length notes');
      }
    }
  }
}
