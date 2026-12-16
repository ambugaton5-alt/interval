// Repository-only counts. Run from the Interval root. No corpus or generated app writes.
const fs=require('node:fs'), vm=require('node:vm'), path=require('node:path'), crypto=require('node:crypto');
const read=f=>fs.readFileSync(f,'utf8'), json=f=>JSON.parse(read(f+'.json'));
const {readings,collections}=json('content'),{examples,bodies}=json('content-text');
const rows=readings.map(({id,kind})=>{
  const blocks=bodies[id].blocks;
  return {id,kind,first:blocks.findIndex(b=>['figure','tool','lab','lens'].includes(b.t)),figures:blocks.filter(b=>b.t==='figure').map(b=>b.example)};
});
const contacts={events:0,positioned:0,mismatches:[],variants:0,timed:0,legacy:0,unspecified:0};
for(const [id,e] of Object.entries(examples))for(const v of e.variants){
  contacts.variants++;
  if(v.duration!=null&&(v.bpm||v.tempo))contacts.timed++;
  else if(e.bpm)contacts.legacy++;
  else contacts.unspecified++;
  const tuning=(v.setup||e.setup).tuning;
  for(const n of v.score){
    contacts.events++;
    if(!n.contact)continue;
    contacts.positioned++;
    const {string:s,fret:f}=n.contact;
    const start=e.instrument==='banjo'&&tuning.length===5&&s===5?5:0;
    if(f<start||tuning[s-1]+f-start!==n.midi)contacts.mismatches.push([id,v.id]);
  }
}
const dir='dev/src/page/', units={};
for(const d of ['module','band','blocks'])for(const f of fs.readdirSync(dir+d)){
  if(!/\.(css|js)$/.test(f)||['08-iv-band-engine.js','09-iv-band.js','16-module.js'].includes(f))continue;
  const key=d+'/'+f, code=read(dir+key);
  units[key]={lines:code.split(/\r?\n/).length,bytes:Buffer.byteLength(code)};
}
const window={};vm.runInNewContext(read(dir+'blocks/15-fw-icons.js'),{window});
const icons=Object.fromEntries(Object.entries(window.IntervalIcons).map(([id,bank])=>[id,Object.fromEntries(Object.entries(bank).map(([k,v])=>[k,crypto.createHash('sha256').update(v).digest('hex').slice(0,12)]))]));
const figures=rows.flatMap(r=>r.figures);
const data={counts:{readings:readings.length,collections:collections.length,examples:Object.keys(examples).length,
  terms:Object.keys(json('terms').t).length,facts:json('facts').cards.length,licks:Object.keys(json('licks').licks).length,
  tracks:json('tracks-v2').tracks.length,progressions:json('band-catalogue').progressions.length},
  contacts,figures:figures.length,broken:figures.filter(f=>!examples[f]),late:rows.filter(r=>r.first>5),none:rows.filter(r=>r.first<0),units,icons};
console.log(data.counts,contacts,data.late.length,data.broken);
fs.writeFileSync(path.join(__dirname,'source.json'),JSON.stringify(data,null,2)+'\n');
