// Run after generation. Reads built-in content only. No player profile or network.
const fs=require('node:fs'), path=require('node:path'), vm=require('node:vm');
const {createHash}=require('node:crypto'), assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../../../..');
const rd=f=>fs.readFileSync(path.join(root,f),'utf8');
const json=f=>JSON.parse(rd(f));
const hash=f=>createHash('sha256').update(rd(f)).digest('hex');
const local=f=>fs.readFileSync(path.join(__dirname,f),'utf8');
const g={URL,Blob,crypto,navigator:{},structuredClone,performance,TextEncoder,addEventListener(){},setTimeout(){return 1},clearTimeout(){},setInterval(){},clearInterval(){},IntervalStore:{get:()=>null,setJSON:()=>true,remove(){}}};
g.window=g;
vm.runInNewContext(rd('dev/src/page/blocks/09-iv-band.js'),g);
const B=g.IntervalBand;
const {readings,collections}=json('content.json'),{bodies,examples}=json('content-text.json');
const {cards}=json('facts.json'),{t:terms}=json('terms.json'),{tracks}=json('tracks-v2.json');
const {progressions}=json('dev/src/band/progressions.json'),licks=json('licks.json');
const {cuts,corrections}=JSON.parse(local('decisions.json'));
for(const line of local('partner.md').split(/\r?\n/).filter(l=>l.startsWith('| [`'))){
  const cells=line.split('|').slice(1,-1).map(s=>s.trim()),id=cells[0].split('`')[1];
  const [reason,idea]=cells.slice(-2);
  if(cells.length===4)cuts.push(['Partner',id,reason,idea,cells[1]]);
  else corrections.push(['Partner',id,reason,idea.replace(/<br>/g,' · ').replace(/`(about|line|try|quip)`/g,(_,k)=>({about:'Explanation',line:'Phrase',try:'Exercise',quip:'Quip'})[k]+' —')]);
}
assert.equal(cuts.length,32);
assert.equal(new Set(cuts.map(row=>row[3])).size,cuts.length);
for(const row of cuts)assert(row.length===5&&row.every(Boolean),row[1]);
assert.equal(corrections.length,103);
for(const row of corrections){
  const [area,id,,value]=row;
  if(area==='Stand')assert.equal(value,cards.find(x=>x.id===id)?.t,id);
  if(area==='Reading')assert.equal(value,bodies[id].blocks.find(x=>x.t==='quote')?.html,id);
  if(area==='Progression')assert.equal(value,progressions.find(x=>x.id===id)?.why,id);
  if(area==='Jam invitation'){
    const track=tracks.find(x=>x.id==='v2:'+id);
    assert.equal(value,track?.invitation.template,id);
    row[3]=B.formatInvitation(track,track.key.tonic,track.key.mode);
  }
}
const all=[],counts={},ids=new Set();
function keep(area,id,name,use,notes=''){
  assert(id&&name,JSON.stringify([area,id,name]));
  assert(!ids.has(area+'/'+id),id);
  ids.add(area+'/'+id);
  all.push([area,id,name,use||'',notes]);
  counts[area]=(counts[area]||0)+1;
}
const refs=new Map();
const blocks=Object.values(bodies).flatMap(b=>b.blocks);
for(const row of readings){
  const b=bodies[row.id].blocks;
  for(const x of b.filter(b=>b.t==='figure')){
    assert(examples[x.example],x.example);
    if(!refs.has(x.example))refs.set(x.example,new Set());
    refs.get(x.example).add(row.id);
  }
  const work=b.filter(x=>['check','checkpoint','lab','tool','lens','figure'].includes(x.t));
  const first=work.find(x=>x.title)?.title||work.find(x=>x.ex)?.ex;
  keep('Reading',row.id,row.title,row.summary||row.topic,[row.kind,b.length+' blocks',work.length+' interactive or check blocks',first].filter(Boolean).join(' · '));
}
for(const c of collections){
  const missing=c.items.filter(x=>!bodies[x]);
  keep('Collection',c.id,c.title,c.items.join(' → '),missing.length?'Review links '+missing.join(' '):c.items.length+' readings');
}
let events=0;
for(const [id,e] of Object.entries(examples)){
  const where=refs.get(id),status=where?'In '+[...where].join(', '):'No direct figure placement';
  keep('Example',id,e.title||id,e.instrument||'Score',status);
  for(const [i,v] of e.variants.entries()){
    events+=v.score.length;
    keep('Variation',id+'/'+(v.id||i),v.label||e.title,v.description||e.instrument||'Score',v.score.length+' events · '+status);
  }
}
for(const [id,v] of Object.entries(terms))keep('Term',id,v.n,v.s,[v.c,v.h?'Has sound field':'No sound field'].join(' · '));
for(const c of cards)keep('Home card',c.id,c.k,c.t,c.go?c.go[1]:c.tags.join(' · '));
const file='dev/src/page/module/07-library-stand-practice.js',px=rd(file).replaceAll('\r\n','\n');
const drills=vm.runInNewContext(px.slice(px.indexOf('PX3 = [')+6,px.indexOf(',\n  PX3_BY =')).trim());
for(const d of drills)for(const [i,lv] of d.lv.entries())keep('Practice level',d.id+'/'+(i+1),d.title,lv,d.purpose);
const lens=n=>rd('dev/src/lenses/engine/'+n+'.js');
for(const line of lens('exercises').split('\n').filter(s=>/id: 'E\d\d', group:/.test(s))){
  const x=vm.runInNewContext('({'+line+'})');
  keep('Lens exercise',x.id,x.title,x.objective,x.group);
}
for(const line of lens('lenses').split('\n').filter(s=>/id: .*plan: .*short:/.test(s))){
  const x=vm.runInNewContext('({'+line+'})');
  keep('Lens',x.id,x.title,x.short,x.plan);
}
const demos=vm.runInNewContext(lens('content').slice(lens('content').indexOf('const DEMOS'),lens('content').indexOf('const KEY ='))+';({DEMOS,PROGRAMS})',{P:(s,f)=>[s,f]});
for(const d of demos.DEMOS)keep('Demonstration',d.id,d.title,d.question,d.steps.length+' steps');
for(const p of demos.PROGRAMS)keep('Program',p.id,p.title,p.outcome,p.sessions.map(s=>s.t).join(' · '));
const practiceSteps=drills.length;
for(const [key,group] of [['licks','Phrase'],['dev','Development'],['notes','Instrument note']]){
  for(const [id,v] of Object.entries(licks[key]))keep(group,({dev:'dev:',notes:'note:'}[key]||'')+id,v.name,v.try||v.about,v.about===v.try?'':v.line?.join(' ')||'');
}
for(const p of progressions)keep('Progression',p.id,p.name||p.roman,p.why,[p.mode,p.meter||'4/4',p.style,p.tempo+' bpm'].join(' · '));
const repeated=Object.values(Object.groupBy(progressions,p=>p.mode+' '+p.roman)).filter(a=>a.length>1);
for(const group of repeated)assert.equal(new Set(group.map(p=>p.style+'/'+p.meter)).size,group.length);
let bars=0,sections=0;
for(const t of tracks){
  assert(!B.barIssue(t));
  let len=0;
  for(const s of t.sections){
    assert.equal(s.roman.trim().split(/\s+/).length,s.bars,t.id);
    len+=s.bars; sections++;
  }
  bars+=len;
  for(const m of t.invitation.template.matchAll(/\{[rc](\d+)\}/g))assert(+m[1]<len,t.id);
  const invitation=B.formatInvitation(t,t.key.tonic,t.key.mode);
  assert(!/\{[cr]\d+\}/.test(invitation));
  keep('Jam track',t.id,t.title,invitation,[t.family,t.key.tonic,t.metre,t.tempo+' bpm',len+' bars'].join(' · '));
}
for(const t of B.TEMPLATES)keep('Template',t.id,t.name,t.desc,t.genre);
const groove=new Set();
for(const r of B.RHYTHMS){
  const signature=JSON.stringify([r.meter,r.lanes,r.ext,r.groups,r.bars,r.steps]);
  assert(!groove.has(signature),r.id);groove.add(signature);
  keep('Rhythm',r.id,r.name,r.note||jsonNotes(r.id),r.meter+' · '+r.genre);
}
function jsonNotes(id){return json('bandtext.json').note[id]||'Pattern only';}
for(const [id,x] of Object.entries(B.STYLES))keep('Style',id,x.name,x.desc,x.meters.join(' · '));
for(const [key,group] of Object.entries({KITS:'Kit',GTR_VOICES:'Guitar voice',BASS_VOICES:'Bass voice',KEYS_VOICES:'Keyboard voice',GTR_PARTS:'Guitar part',KEYS_PARTS:'Keyboard part'})){
  for(const [id,n] of Object.entries(B[key]))keep(group,id,n,'Compare the same phrase with a different '+group.toLowerCase()+'.');
}
for(const [id,x] of Object.entries(json('rig/rigs.json').rigs))keep('Rig',id,x.name,x.tags?.join(' · ')||x.family,x.voice);
for(const [id,x] of Object.entries(json('bassrigs.json').rigs))keep('Bass mix',id,id,x.split?'Compare low and high band balance.':'Listen for changes in bass tone.',x.split?x.split+' Hz crossover':'Full-band processing');
for(const row of all)assert(!row.join(' ').includes('undefined'),row[1]);
assert(!cards.some(x=>['slow','locrian-rare'].includes(x.id)));
assert.equal(examples['uke-u10'].variants.length,6);
const countsByKind=Object.fromEntries(Object.entries(Object.groupBy(blocks,x=>x.t)).map(([k,v])=>[k,v.length]));
const release=json('release.json');
const evidence={page:hash('index.html'),counts,events,blocks:blocks.length,countsByKind,practiceSteps,bars,sections,
  analysisFiles:Object.fromEntries(['content-text.json','terms.json','facts.json','licks.json','tracks-v2.json','bandtext.json','band-catalogue.json','rig/rigs.json','bassrigs.json','tour.js'].map(f=>[f,hash(f)])),
  withoutDirectPlacement:Object.keys(examples).filter(id=>!refs.has(id)),
  sharedHarmony:repeated.map(group=>group.map(p=>[p.id,p.style,p.meter||'4/4'])),
  localHashes:Object.fromEntries(Object.keys(release.sha256).map(f=>[f,hash(f)])),
  differsFromRelease:Object.keys(release.sha256).filter(f=>hash(f)!==release.sha256[f])};
console.log(evidence.page,counts,blocks.length,events,bars,sections,evidence.withoutDirectPlacement.length);
const render=require('./render.cjs');
for(const [name,content] of Object.entries({'inventory.json':JSON.stringify(evidence,null,2)+'\n','index.html':render({cuts,corrections,all,evidence})})){
  const p=path.join(__dirname,name);
  if(process.argv.includes('--check'))assert.equal(fs.readFileSync(p,'utf8')===content,true,name+' is out of date');
  else fs.writeFileSync(p,content);
}
